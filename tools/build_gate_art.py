#!/usr/bin/env python3
"""v0.47.16 Gate and fort dressing (DRAFT). Run AFTER build_city_walls.py and build_rift_art.py. Idempotent. Owns areas "gate_dressing" and "frontier_palisade" in data/props.json.
A brazier beside every gate lever (so gates glow at night) and the inside of the wooden Frontier Palisade: tents, stores, a flagpole, a watch brazier and a training dummy."""
import json, pathlib
R = pathlib.Path(__file__).resolve().parent.parent
load = lambda p: json.loads((R / p).read_text()); save = lambda p, o, ind=1: (R / p).write_text(json.dumps(o, indent=ind, ensure_ascii=False) + "\n")
PR = load("data/props.json"); WJ = load("data/world.json"); PJ = load("data/platinum.json"); NJ = load("data/npcs.json"); CW = load("data/citywalls.json")
AREAS = ("gate_dressing", "frontier_palisade")
PR["floors"] = [f for f in PR["floors"] if f.get("area") not in AREAS]; PR["props"] = [p for p in PR["props"] if p.get("area") not in AREAS]
rows = WJ["rows"]
taken = {(s["x"], s["y"]) for s in PJ["signs"]} | {(int(n["x"]), int(n["y"])) for n in NJ["npcs"]}
for n in NJ["npcs"]:
    for s in n.get("sched", []): taken.add((s["x"], s["y"]))
foot = {(x, y) for b in WJ["buildings"] for y in range(b["y"], b["y"] + b["h"] + 1) for x in range(b["x"], b["x"] + b["w"])}
def add(area, k, x, y, **kw):
    if (x, y) in taken or (x, y) in foot or rows[y][x] not in ".,": return False
    taken.add((x, y)); PR["props"].append({"area": area, "k": k, "x": x, "y": y, **kw}); return True
n = 0
for c in CW["cities"]:
    for g in c["gates"]:
        if g.get("lever"):
            lx, ly = g["lever"]; ax, ay = (1, 0) if g["dir"] == "h" else (0, 1)
            if add("gate_dressing", "brazier", lx + ax, ly + ay) or add("gate_dressing", "brazier", lx - ax, ly - ay): n += 1
fort = next(c for c in CW["cities"] if c["id"] == "frontier_palisade"); x0, y0, x1, y1 = fort["ring"]
PR["floors"].append({"area": "frontier_palisade", "rect": [x0 + 1, y0 + 1, x1 - 1, y1 - 1], "kind": "sand", "color": "#b8a070", "alpha": 0.7})
for dx, dy in ((2, 2), (5, 2), (8, 2)): add("frontier_palisade", "tent", x0 + dx, y0 + dy, color="#b8a888", trim="#9a2a2a")
for dx, dy, k in ((10, 2, "crate"), (11, 3, "barrel"), (10, 4, "barrel"), (2, 6, "hay"), (3, 6, "hay"), (9, 6, "cart"), (6, 5, "brazier"), (1, 1, "flagpole"), (11, 7, "dummy"), (10, 7, "rack"), (5, 7, "table")):
    add("frontier_palisade", k, x0 + dx, y0 + dy, **({"color": "#8a2a2a", "trim": "#d8b858"} if k == "flagpole" else {}))
PR["floors"].sort(key=lambda f: (f.get("area", ""), f.get("z", 0), f["rect"]))
save("data/props.json", PR); print("gate art:", n, "braziers; fort props:", sum(1 for p in PR["props"] if p["area"] == "frontier_palisade"))
