#!/usr/bin/env python3
"""v0.47.12 Goldstone Keep art pass (DRAFT). Run AFTER build_rune_rescue.py (and the rest of the chain). Idempotent.
Yu Ashmark's rescue keeps its story as it is. This only dresses the places around it: the surface compound (parade ground, flags, braziers, banners, drill yard) and the dungeon rooms (floors per room, racks, cots, chains, shelves, a rune circle).
Everything goes in data/props.json under area "goldstone_keep" (rerun-safe: only that area is replaced). Draw kinds live in js/props.js."""
import json, pathlib
R = pathlib.Path(__file__).resolve().parent.parent
load = lambda p: json.loads((R / p).read_text()); save = lambda p, o, ind=1: (R / p).write_text(json.dumps(o, indent=ind, ensure_ascii=False) + "\n")
try: PR = load("data/props.json")
except Exception: PR = {"note": "v0.47.12 (DRAFT). Set dressing: floors and props drawn by js/props.js. Each builder owns one area and replaces only its own entries.", "floors": [], "props": []}
WJ = load("data/world.json"); PJ = load("data/platinum.json"); rows = WJ["rows"]
AREA = "goldstone_keep"
PR["floors"] = [f for f in PR["floors"] if f.get("area") != AREA]; PR["props"] = [p for p in PR["props"] if p.get("area") != AREA]
taken = {(s["x"], s["y"]) for s in PJ["signs"]}
bfoot = set()
for b in WJ["buildings"]:
    for y in range(b["y"], b["y"] + b["h"] + 1):
        for x in range(b["x"], b["x"] + b["w"]): bfoot.add((x, y))
def floor(rect, kind, color, trim=None, z=0): PR["floors"].append({"area": AREA, "rect": rect, "kind": kind, "color": color, **({"trim": trim} if trim else {}), **({"z": z} if z else {})})
def prop(k, x, y, **kw):
    assert (x, y) not in taken and (x, y) not in bfoot, (k, x, y, "collides with a sign or building")
    PR["props"].append({"area": AREA, "k": k, "x": x, "y": y, **kw})
GOLD, CRIM = "#c9a25a", "#9a2a2a"
# ---------------- surface compound (walls 432..471 x 786..813; the road runs x 452..454; buildings stand west and east) ----------------
floor([444, 793, 459, 804], "cobble", "#a8a090")
floor([444, 806, 451, 810], "sand", "#cdb98a"); floor([455, 806, 466, 810], "sand", "#cdb98a")
for x in (449, 456): prop("flagpole", x, 811, color=GOLD, trim=CRIM); prop("gate_lamp", x, 812)
for x in (451, 455): prop("brazier", x, 789)
for x in (439, 446, 458, 465): prop("banner", x, 788, color=CRIM, trim=GOLD)
prop("well", 448, 799); prop("statue", 450, 795); prop("statue", 456, 795)
prop("cart", 444, 802)
for x, y in ((443, 796), (443, 797)): prop("crate", x, y)
prop("barrel", 436, 797); prop("barrel", 443, 803)
for x in (446, 448, 458, 461): prop("dummy", x, 808)
for x in (444, 463): prop("rack", x, 807)
# ---------------- the dungeon (origin 56, 650) ----------------
OX, OY = 56, 650
def F(r, *a, **k): floor([OX + r[0], OY + r[1], OX + r[2], OY + r[3]], *a, **k)
def P(kind, x, y, **kw): prop(kind, OX + x, OY + y, **kw)
F((2, 34, 15, 41), "cobble", "#8a8272"); F((28, 32, 39, 41), "planks", "#6a4a2a")
F((2, 24, 30, 27), "slate", "#56565e")
for c in ((2, 20, 5, 23), (8, 20, 11, 23), (14, 20, 17, 23)): F(c, "straw", "#b89a50")
F((34, 24, 44, 31), "slate", "#40404a"); F((48, 22, 56, 31), "carpet", "#26366a", trim="#6ab8ff"); F((46, 8, 56, 15), "planks", "#5a3a22")
F((39, 8, 43, 15), "straw", "#a88a46"); F((2, 2, 24, 13), "sand", "#c8b078")
# gate hall
for x in (5, 10): P("banner", x, 34, color=CRIM, trim=GOLD)
P("rack", 13, 34); P("table", 5, 39, color="#8a2a2a"); P("crate", 14, 40); P("barrel", 13, 40)
# armory: confiscated gear
for x in (29, 31, 33, 35, 37): P("rack", x, 32)
for x, y in ((38, 35), (39, 36), (38, 39)): P("crate", x, y, color="#c8a838")
for x in (29, 30): P("barrel", x, 40)
# prison corridor and cells
for x in (4, 12, 19, 27): P("chains", x, 24)
for x in (7, 15, 23): P("tally", x, 24)
P("bucket", 25, 27)
for x0, y0 in ((2, 20), (8, 20), (14, 20)):
    P("cot", x0 + 1, y0 + 2, color="#6a5a48"); P("bucket", x0 + 3, y0 + 3); P("chains", x0 + 2, y0)
# interrogation room
P("table", 37, 28, color="#8a2a2a"); P("table", 41, 29); P("brazier", 35, 30); P("brazier", 43, 30)
for x in (36, 42): P("chains", x, 24)
P("tally", 40, 24); P("bucket", 38, 30)
# research chamber
floor([OX + 51, OY + 27, OX + 53, OY + 29], "carpet", "#1a2450", trim="#6ab8ff", z=1)
P("rune_circle", 52, 28, color="#6ab8ff")
for x in (49, 51, 53, 55): P("shelf", x, 22)
P("lectern", 50, 30); P("desk", 55, 29); P("brazier", 48, 26)
# archive
for x in (47, 49, 51, 53, 55): P("shelf", x, 8)
P("desk", 52, 13); P("lectern", 54, 12); P("crate", 47, 14, color="#8a6a32")
# Yu's cell
P("cot", 40, 10, color="#5a6a8a"); P("desk", 42, 10); P("tally", 41, 8); P("chains", 40, 8); P("bucket", 42, 14)
# the arena
for x in (6, 10, 18, 22): P("banner", x, 2, color=CRIM, trim=GOLD)
P("statue", 3, 3); P("statue", 23, 12)
for x in (5, 20): P("rack", x, 13)
PR["floors"].sort(key=lambda f: (f.get("area", ""), f.get("z", 0), f["rect"])); 
save("data/props.json", PR)
print("keep art:", sum(1 for f in PR["floors"] if f["area"] == AREA), "floors,", sum(1 for p in PR["props"] if p["area"] == AREA), "props")
