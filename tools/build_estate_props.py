#!/usr/bin/env python3
"""v0.39.8.2 Living Estates II (DRAFT): lime groves, baskets, sorting tables, troughs, fences, and upgrades you can see.
Run AFTER build_estate_fields.py (and after build_open_wilds.py). Idempotent. Writes data/estate_props.json (decorations only: nothing here changes income,
prices or what can be sold) and turns the pear band at Mandarin Coast into a lime grove. Props never block walking and never sit within a tile of a person.
`needs` = a venture upgrade id: the prop (or herd) appears once that upgrade is bought (Second hive yard adds hives, Second herd adds livestock,
Second cask room adds casks, Second harvest adds crates)."""
import json, pathlib
R = pathlib.Path(__file__).resolve().parent.parent
W = json.loads((R / "data/world.json").read_text()); H = json.loads((R / "data/heartland.json").read_text())["sites"]; NJ = json.loads((R / "data/npcs.json").read_text())["npcs"]
TR = json.loads((R / "data/trees.json").read_text()); N0 = len(W["north"]["rows"]); rows = [list(r) for r in W["north"]["rows"] + W["rows"]]
get = lambda x, y: rows[y + N0][x]
# lime grove: Mandarin Coast's pear band becomes limes
TR["trees"] = [t for t in TR["trees"] if t["id"] != "lime_tree"] + [{"id": "lime_tree", "name": "Lime tree", "zone": "warm", "shape": "round", "trunk": "#5a4630", "leaf": "#3f8a3a", "leaf2": "#6cb04a", "fruit": "#b6d84a",
    "item": "logs", "label": "Chop", "xp": 10, "respawn": 60, "chance": 0.5, "drops": [{"item": "plant_fiber", "chance": 0.3}], "estateCrop": True}]
W["treeChars"]["ℓ"] = ["lime_tree", 0]
mc = next(s for s in H if s["id"] == "mandarin_coast"); x0, y0, w, h = mc["rect"]; limes = 0
CROPCH = set("μπλσφψωξινĦℓ")
mpeople = [(n["x"], n["y"]) for n in NJ if n.get("manor") == "mandarin_coast" or n.get("hand") == "mandarin_coast"]
for j in range(y0 + 3, y0 + h - 1, 3):          # a lime grove on the orchard's soil, on its own 3 tile grid, never touching another crop
    for i in range(x0 + 17, x0 + w - 1, 3):
        i2 = i + 1
        near = [get(i2 + a, j + b) for a in range(-1, 2) for b in range(-1, 2)]
        if get(i2, j) in ".τ" and not any(c in CROPCH - {"ℓ"} for c in near) and not any(abs(i2 - px) <= 1 and abs(j - py) <= 1 for px, py in mpeople) and limes < 18:
            rows[j + N0][i2] = "ℓ"; limes += 1
W["rows"] = ["".join(r) for r in rows[N0:]]; W["north"]["rows"] = ["".join(r) for r in rows[:N0]]
(R / "data/world.json").write_text(json.dumps(W, indent=1, ensure_ascii=False) + "\n"); (R / "data/trees.json").write_text(json.dumps(TR, indent=1, ensure_ascii=False) + "\n")
walk = lambda c: c in ".,"
props, herds = [], []
for s in H:
    sid, kind = s["id"], s["kind"]; x, y, w, h = s["rect"]; fx0 = x + 17
    people = [(n["x"], n["y"]) for n in NJ if n.get("manor") == sid or n.get("hand") == sid]
    people += [tuple(n[k]) for n in NJ if n.get("manor") == sid for k in ("retireSpot", "visitSpot") if n.get(k)]
    used = set()
    def ok(i, j): return walk(get(i, j)) and (i, j) not in used and not any(abs(i - px) <= 1 and abs(j - py) <= 1 for px, py in people) and not (abs(i - s["door"][0]) <= 1 and abs(j - s["door"][1]) <= 1)
    def add(k, i, j, needs=None):
        if ok(i, j): used.add((i, j)); props.append({"site": sid, "kind": k, "x": i, "y": j, **({"needs": needs} if needs else {})}); return True
    def spots(cols, ys):
        for j in ys:
            for i in cols:
                if ok(i, j): yield i, j
    if kind in ("manor", "winery", "apiary"):
        for k, (i, j) in enumerate(spots(range(fx0 - 3, fx0 - 1), range(y + 2, y + h - 1, 3))):
            if k < 5: add("basket", i, j)
        for k, (i, j) in enumerate(spots(range(fx0 - 5, fx0 - 3), range(y + 3, y + h - 2, 5))):
            if k < 2: add("sorting_table", i, j)
    if kind == "manor":
        for k, (i, j) in enumerate(spots(range(fx0 - 2, fx0 + 3), range(y + h - 3, y + h))):
            if k < 6: add("crate", i, j, "oven")
    if kind == "winery":
        for k, (i, j) in enumerate(spots(range(x + 12, x + 16), range(y + 2, y + h - 1, 2))):
            if k < 5: add("cask", i, j, "oven")
    if kind == "apiary":
        for k, (i, j) in enumerate(spots(range(x + w - 8, x + w - 1), range(y + h - 5, y + h - 1, 2))):
            if k < 8: add("hive", i, j, "oven")
    if kind == "ranch":
        px0, py0, px1, py1 = x + 17, y + 2, x + w - 2, y + h - 3
        for i in range(px0 - 1, px1 + 2):
            add("fence", i, py0 - 1); add("fence", i, py1 + 1)
        for j in range(py0, py1 + 1): add("fence", px1 + 1, j)
        for (i, j) in list(spots(range(px0 + 2, px1 - 1, 4), range(py0 + 2, py1 - 1, 5)))[:3]: add("trough", i, j)
        herds.append({"site": sid, "zone": sid + "_herd2", "animal": "cow", "rect": [px0, py0, px1, py1], "max": 3, "needs": "oven"})
        herds.append({"site": sid, "zone": sid + "_herd2", "animal": "goat", "rect": [px0, py0, px1, py1], "max": 2, "needs": "oven"})
(R / "data/estate_props.json").write_text(json.dumps({"_note": "v0.39.8.2 decorations and upgrade herds for the estates. Built by tools/build_estate_props.py.", "props": props, "herds": herds}, indent=1, ensure_ascii=False) + "\n")
from collections import Counter
print("Estate props:", dict(Counter(p["kind"] for p in props)), "limes", limes, "herds", len(herds))
