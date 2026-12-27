#!/usr/bin/env python3
"""v0.46.18 The island renames (DRAFT). Run AFTER build_k10_land.py. Idempotent.
Coralhearth becomes Kairo Island and Moonbell becomes Mori Island. Only player-facing text changes: ids (coralhearth, moonbell, ch_*, mb_*, coralhearthDone, ...) stay as they are,
so old saves, the quests, the wardrobe hubs and the ferry routes keep working. Player text: no em dashes."""
import json, pathlib
R = pathlib.Path(__file__).resolve().parent.parent
FILES = ["data/world.json", "data/platinum.json", "data/npcs.json", "data/quests.json", "data/businesses.json", "data/items.json", "data/wardrobe.json", "data/followers.json", "data/worldmap.json", "data/k10.json", "docs/lore/characters.json"]
SUBS = [("Coralhearth Harbor", "Kairo Harbor"), ("Moonbell Harbor", "Mori Harbor"), ("Coralhearth", "Kairo"), ("Moonbell", "Mori"), ("Indigo and Ivy moonbell silk", "Indigo and Ivy Mori silk"), ("in moonbell violet", "in Mori violet")]
def fix(s):
    for a, b in SUBS: s = s.replace(a, b)
    return s
def walk(o):
    if isinstance(o, str): return fix(o)
    if isinstance(o, list): return [walk(x) for x in o]
    if isinstance(o, dict): return {k: walk(v) for k, v in o.items()}
    return o
n = 0
for f in FILES:
    p = R / f
    if not p.exists(): continue
    o = json.loads(p.read_text()); new = walk(o)
    if f == "data/world.json":
        for pl in new["places"]:
            if pl["id"] == "coralhearth": pl["name"] = "Kairo Island"
            if pl["id"] == "moonbell": pl["name"] = "Mori Island"
    if new != o: p.write_text(json.dumps(new, indent=1, ensure_ascii=False) + "\n"); n += 1
print("island names updated in", n, "files")
