#!/usr/bin/env python3
"""v0.34.2 Deep Dives (DRAFT). Idempotent. Run after build_reef_kitchen.py, before build_world.py.
Six glowing dive spots in the Coral Wilds, two each for shallow, mid and deep water. Each spot gives one search a day. Mid and deep spots need Marine Research diving upgrades (Joko's Yard). Player text: conversational, no em dashes."""
import json, pathlib
R = pathlib.Path(__file__).resolve().parent.parent
def load(p): return json.loads((R / p).read_text())
def save(p, o): (R / p).write_text(json.dumps(o, indent=1, ensure_ascii=False) + "\n")
def upsert(lst, o, key="id"):
    for i, x in enumerate(lst):
        if x.get(key) == o[key]: lst[i] = o; return
    lst.append(o)
ij = load("data/items.json")
for iid, name, col, val, bl in [("sunken_coin", "Sunken coin", "#c8a850", 35, "A green-crusted coin from a ship nobody remembers. Still worth something."),
                                ("vent_opal", "Vent opal", "#e8b0e0", 90, "A milky opal grown in the warm water by a vent. It flashes pink and green."),
                                ("abyss_pearl", "Abyss pearl", "#2a3a5a", 220, "A deep blue-black pearl from the trench. It is cold even in your warm hand.")]:
    upsert(ij["items"], {"id": iid, "name": name, "value": val, "color": col, "icon": "gem", "cat": "treasure", "blurb": bl})
ij["deepDive"] = {"xp": 15, "gapMs": 1400, "needMsg": "The water is too deep and dark here for your kit. Joko's Marine Research in Tirtana makes better diving gear.",
  "spots": [
    {"id": "dd_crate", "name": "A sunken crate", "x": 822, "y": 580, "tier": 0}, {"id": "dd_clams", "name": "A clam bed", "x": 850, "y": 590, "tier": 0},
    {"id": "dd_wreck", "name": "A listing wreck", "x": 820, "y": 625, "tier": 1}, {"id": "dd_shelf", "name": "A warm vent shelf", "x": 855, "y": 625, "tier": 1},
    {"id": "dd_trench", "name": "The black trench edge", "x": 832, "y": 560, "tier": 2}, {"id": "dd_abyss", "name": "The abyss ledge", "x": 845, "y": 640, "tier": 2}],
  "tiers": [
    {"need": 0, "catch": [{"item": "sunken_coin", "w": 40}, {"item": "coral_shard", "w": 30}, {"item": "sea_fan", "w": 20}, {"item": "pearl", "w": 10}]},
    {"need": 1, "catch": [{"item": "pearl", "w": 30}, {"item": "sea_silk", "w": 25}, {"item": "sunken_coin", "w": 25}, {"item": "vent_opal", "w": 15}, {"item": "black_pearl", "w": 5}]},
    {"need": 3, "catch": [{"item": "black_pearl", "w": 25}, {"item": "vent_opal", "w": 30}, {"item": "abyss_pearl", "w": 20}, {"item": "sulfur_crystal", "w": 25}]}]}
save("data/items.json", ij)
print("deep dives: 6 spots, 3 tiers, 3 treasures")
