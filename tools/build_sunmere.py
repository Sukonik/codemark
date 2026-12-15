#!/usr/bin/env python3
"""v0.39.1 Tropical Frontier (DRAFT): Sunmere Isle, the large tropical island of the Jade Sea (Kingdom 8's nearest island). Idempotent only from a clean world.
Run AFTER tools/build_nanhai.py. Terrain only: coast, forest, grassland, lakes, a river, a hunting wood, a harbor, roads and EIGHT reserved estate clearings
(four manors, two wineries, a bee farm and a cattle ranch) recorded in data/heartland.json for the later builders. Names are our own DRAFT; player text has no em dashes."""
import json, pathlib, random, sys
R = pathlib.Path(__file__).resolve().parent.parent; sys.path.insert(0, str(R / "tools"))
from heartland_lib import Grid, blob, ellipse, road, river, flood
def load(p): return json.loads((R / p).read_text())
def save(p, o, ind=1): (R / p).write_text(json.dumps(o, indent=ind, ensure_ascii=False) + "\n")
W = load("data/world.json"); g = Grid(W); rng = random.Random(39)
CX, CY, RX, RY = 388, 218, 64, 54
for y in range(CY - RY - 6, CY + RY + 7):
    for x in range(CX - RX - 6, CX + RX + 7):
        assert g.get(x, y) in "~Hn.", (x, y, g.get(x, y))
land = blob(g, CX, CY, RX, RY, rng, wobble=0.015, sand=0.92, power=3.2)
# tropical cover: grass with dark-grass patches and jungle floor under the forests
for (x, y) in land:
    if g.get(x, y) == ".":
        v = rng.random()
        if v < 0.14: g.put(x, y, ",")
SITES = [  # id, name, kind, rect (x, y, w, h), fields, hands, price, owner role
 ("golden_pineapple", "Golden Pineapple Estate", "manor", (342, 180, 32, 14), "pineapple", 5, 7800),
 ("passion_valley", "Passion Valley Manor", "manor", (402, 180, 32, 14), "passion", 3, 5600),
 ("crimson_hibiscus", "Crimson Hibiscus Manor", "manor", (340, 208, 32, 14), "hibiscus", 2, 5000),
 ("sunset_winery", "Sunset Coast Winery", "winery", (406, 208, 32, 14), "pineapple", 3, None),
 ("mandarin_coast", "Mandarin Coast Estate", "manor", (340, 240, 32, 14), "mandarin", 4, 6800),
 ("crimson_flower_winery", "Crimson Flower Winery", "winery", (406, 240, 32, 14), "passion", 3, None),
 ("tropical_honey", "Tropical Honey Farm", "apiary", (376, 250, 26, 12), "hibiscus", 2, None),
 ("highland_cattle", "Highland Cattle Manor", "ranch", (376, 176, 28, 14), "pasture", 3, None)]
def clear(rect, ch="."):
    x, y, w, h = rect
    for j in range(y - 1, y + h + 2):
        for i in range(x - 1, x + w + 2):
            assert (i, j) in land, ("site off the island", rect, i, j)
            g.put(i, j, ch)
# lakes and the river first, so the clearings sit around them
ellipse(g, 388, 200, 9, 4, "~", only=".,n"); ellipse(g, 420, 229, 7, 3, "~", only=".,n"); ellipse(g, 356, 230, 5, 2, "~", only=".,n")
river(g, [(398, 204), (400, 216), (396, 228), (398, 246), (396, 232), (398, 250), (396, 262), (396, 276)], 2)
# forests and bamboo (placed before the clearings, which then cut them back)
def grove(x0, y0, x1, y1, chars, dens):
    for y in range(y0, y1 + 1):
        for x in range(x0, x1 + 1):
            if g.get(x, y) in ".," and rng.random() < dens:
                g.put(x, y, rng.choice(chars))
grove(330, 170, 446, 266, "gmtß", 0.10)                                       # the whole isle is lightly wooded
grove(334, 223, 376, 236, "gmtßmt", 0.42)                                       # the Mistwood hunting ground
grove(352, 192, 372, 206, "ßßg", 0.30); grove(402, 190, 440, 204, "mtg", 0.30)
for s in SITES: clear(s[3])
# jungle floor under the dense woods
for y in range(222, 238):
    for x in range(333, 378):
        if g.get(x, y) == ".": g.put(x, y, "j")
# fields: terraces for the farm half of each clearing, paddies and gardens beside lakes
for sid, name, kind, (x, y, w, h), crop, hands, price in SITES:
    fx0 = x + (w // 2 + 1 if kind in ("manor", "winery") else 0)
    for j in range(y + 1, y + h - 1):
        for i in range(fx0, x + w - 1):
            if kind in ("manor", "winery") and (i + j) % 7:
                g.put(i, j, "ρ" if crop == "hibiscus" and (j % 3 == 0) else "τ")
# roads: the spine, the harbor road, a branch to every door
spine = 380
road(g, [(spine, 172), (spine, 260)], wide=2)
HX = CX + RX - 4
road(g, [(spine, 223), (HX + 8, 223)], wide=2)
doors = {}
for sid, name, kind, (x, y, w, h), crop, hands, price in SITES:
    d = (x + 6, y + 8)                                            # the manor house stands at (x+2, y+3), 8x5, so its door is here
    doors[sid] = d; road(g, [d, (d[0], y + h + 1), (spine if d[0] < spine else spine + 1, y + h + 1)], wide=2)
# harbor: a pier east, sand and a landing
for x in range(CX + RX - 2, CX + RX + 4):
    for dy in (0, 1):
        if g.get(x, 223 + dy) in "~n.": g.put(x, 223 + dy, "=")
DOCK_X0 = CX + RX - 2
g.save()
# verify every door is reachable on foot from the pier
ok = lambda c: c not in "~H" and c != "κ" and c not in "TRQJVAYGKb" and not (c.isalpha() and c in "gmtß")
start = (DOCK_X0 + 1, 223); seen = flood(g, start, lambda c: c in ".,:n=jτρ")
for sid, d in doors.items(): assert d in seen or (d[0], d[1] - 1) in seen or (d[0], d[1] + 1) in seen, ("unreachable door", sid, d)
# data: places, dock, chests, spawns, tree chars, estate sites
W = g.W
W["treeChars"]["ß"] = ["bamboo_grove", 0]
rect = [CX - RX - 2, CY - RY - 2, CX + RX + 6, CY + RY + 2]
W["places"] = [p for p in W["places"] if not p["id"].startswith("sunmere")]
W["places"] += [{"id": "sunmere_mistwood", "name": "The Mistwood Hunting Ground", "rect": [333, 222, 378, 237], "wild": True}, {"id": "sunmere", "name": "Sunmere Isle", "rect": rect}]
W["docks"] = [d for d in W["docks"] if d["id"] != "sunmere_harbor"] + [{"id": "sunmere_harbor", "name": "Sunmere Harbor", "rect": [DOCK_X0, 223, DOCK_X0 + 5, 224], "launch": [DOCK_X0 + 9, 223]}]
def open_tile(x, y):
    for r in range(0, 8):
        for dy in range(-r, r + 1):
            for dx in range(-r, r + 1):
                if g.get(x + dx, y + dy) == "." and all(g.get(x + dx + i, y + dy + j) in ".,n" for i in (-1, 0, 1) for j in (-1, 0, 1)): return x + dx, y + dy
CH1, CH2 = open_tile(338, 202), open_tile(432, 258)
W["chests"] = [c for c in W["chests"] if not c["id"].startswith("ch_sunmere")] + [{"id": "ch_sunmere_1", "x": CH1[0], "y": CH1[1]}, {"id": "ch_sunmere_2", "x": CH2[0], "y": CH2[1]}]
W["spawns"] = [s for s in W["spawns"] if not (s.get("enemy") in ("wild_boar", "mist_deer") and s["rect"][0] >= 330 and s["rect"][2] <= 450 and 170 <= s["rect"][1] <= 266)]
W["spawns"] += [{"enemy": "wild_boar", "rect": [335, 224, 376, 236], "max": 3}, {"enemy": "mist_deer", "rect": [335, 224, 376, 236], "max": 4}, {"enemy": "mist_deer", "rect": [352, 192, 372, 206], "max": 2}]
for s in W["spawns"]:
    if s.get("enemy") == "tide_warden": s["rect"] = [425, 262, 470, 296]
save("data/world.json", W)
HL = {}
try: HL = load("data/heartland.json")
except Exception: HL = {}
HL["_note"] = "DRAFT. v0.39.1. Estate sites of Kingdom 8 and its large island. Manor prices run 5000 to 8000 by size (Nate's note). Built by tools/build_sunmere.py and tools/build_jade_countryside.py."
HL["sites"] = [s for s in HL.get("sites", []) if s["region"] != "sunmere"] + [
 {"id": sid, "name": name, "kind": kind, "region": "sunmere", "rect": list(r), "door": list(doors[sid]), "crop": crop, "hands": hands, "price": price} for sid, name, kind, r, crop, hands, price in SITES]
save("data/heartland.json", HL)
mu = load("data/music.json")
for t in mu["tracks"]:
    if t["id"] == "lunar_drift" and "sunmere" not in t["places"]: t["places"] += ["sunmere", "sunmere_mistwood"]
save("data/music.json", mu)
print("Sunmere Isle built:", len(land), "land tiles")
