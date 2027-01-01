#!/usr/bin/env python3
"""v0.47.15 Rift Guild grounds (DRAFT). Run AFTER build_keep_art.py. Idempotent. Owns area "rift_guild" in data/props.json.
A sand training ring, drill dummies and racks, guild banners along the plaza and braziers by the hall. Draw kinds live in js/props.js."""
import json, pathlib
R = pathlib.Path(__file__).resolve().parent.parent
load = lambda p: json.loads((R / p).read_text()); save = lambda p, o, ind=1: (R / p).write_text(json.dumps(o, indent=ind, ensure_ascii=False) + "\n")
PR = load("data/props.json"); WJ = load("data/world.json"); PJ = load("data/platinum.json"); NJ = load("data/npcs.json")
AREA = "rift_guild"
PR["floors"] = [f for f in PR["floors"] if f.get("area") != AREA]; PR["props"] = [p for p in PR["props"] if p.get("area") != AREA]
taken = {(s["x"], s["y"]) for s in PJ["signs"]} | {(int(n["x"]), int(n["y"])) for n in NJ["npcs"]}
for n in NJ["npcs"]:
    for s in n.get("sched", []): taken.add((s["x"], s["y"]))
foot = {(x, y) for b in WJ["buildings"] for y in range(b["y"], b["y"] + b["h"] + 1) for x in range(b["x"], b["x"] + b["w"])}
def prop(k, x, y, **kw):
    while ((x, y) in taken or (x, y) in foot) and x < 400: x += 1      # nudge along if a sign, person or building is there
    PR["props"].append({"area": AREA, "k": k, "x": x, "y": y, **kw})
PR["floors"].append({"area": AREA, "rect": [237, 433, 250, 438], "kind": "sand", "color": "#d2bd8e"})
PR["floors"].append({"area": AREA, "rect": [251, 433, 262, 438], "kind": "cobble", "color": "#a8a8b8", "alpha": 0.55})
for x, y in ((238, 434), (238, 437), (248, 434), (248, 437), (241, 436)): prop("dummy", x, y)
for x in (240, 246): prop("rack", x, 433)
for x in (238, 244, 250, 255, 262, 268, 274): prop("banner", x, 432, color="#2f56a8", trim="#e06a9a")
for x in (251, 263): prop("brazier", x, 433)
prop("flagpole", 281, 427, color="#2f56a8", trim="#e06a9a"); prop("gate_lamp", 281, 431)
prop("well", 264, 437); prop("barrel", 264, 434); prop("crate", 275, 436)
PR["floors"].sort(key=lambda f: (f.get("area", ""), f.get("z", 0), f["rect"]))
save("data/props.json", PR); print("rift art:", sum(1 for p in PR["props"] if p["area"] == AREA), "props")
