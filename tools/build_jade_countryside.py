#!/usr/bin/env python3
"""v0.39.2 The Kingdom of Jade (DRAFT): Kingdom 8's mainland countryside, carved from the south half of the sealed rock square. Idempotent only from a clean world.
Run AFTER tools/build_sunmere.py and BEFORE tools/build_manors.py. Terrain only: a landing, a central road, tea highlands (terraces), paddies, karst towers, bamboo forest, lotus lakes,
a river with bridges, a hunting wood, and EIGHT reserved estate clearings (four manors now; two wineries, a cattle ranch and an apiary in later builds), recorded in data/heartland.json.
Names are our own DRAFT; player text has no em dashes."""
import json, pathlib, random, sys
R = pathlib.Path(__file__).resolve().parent.parent; sys.path.insert(0, str(R / "tools"))
from heartland_lib import Grid, blob, ellipse, road, river, flood
def load(p): return json.loads((R / p).read_text())
def save(p, o, ind=1): (R / p).write_text(json.dumps(o, indent=ind, ensure_ascii=False) + "\n")
W = load("data/world.json"); g = Grid(W); rng = random.Random(392)
CX, CY, RX, RY = 485, 417, 184, 116
for y in range(CY - RY - 4, CY + RY + 5):
    for x in range(CX - RX - 4, CX + RX + 5):
        assert g.get(x, y) in "~Hn.", (x, y, g.get(x, y))
land = blob(g, CX, CY, RX, RY, rng, wobble=0.012, sand=0.97, power=3.4)
SITES = [  # id, name, kind, rect (x, y, w, h), crop, hands, price
 ("jadeleaf", "Jadeleaf Manor", "manor", (346, 328, 32, 14), "tea", 4, 6400),
 ("silver_blossom", "Silver Blossom Manor", "manor", (346, 386, 32, 14), "orchard", 4, 6600),
 ("imperial_rice_winery", "Imperial Rice Winery", "winery", (346, 444, 32, 14), "rice", 3, None),
 ("green_valley_ranch", "Green Valley Cattle Ranch", "ranch", (346, 492, 32, 14), "pasture", 3, None),
 ("golden_harvest", "Golden Harvest Manor", "manor", (584, 328, 32, 14), "rice", 5, 8000),
 ("emerald_fields", "Emerald Fields Manor", "manor", (584, 386, 32, 14), "veg", 3, 5400),
 ("silver_orchard_winery", "Silver Orchard Winery", "winery", (584, 444, 32, 14), "orchard", 3, None),
 ("golden_blossom_apiary", "Golden Blossom Apiary", "apiary", (584, 492, 32, 14), "flowers", 2, None)]
for sid, name, kind, (x, y, w, h), crop, hands, price in SITES:
    for j in range(y - 1, y + h + 2):
        for i in range(x - 1, x + w + 2): assert (i, j) in land, ("site off the land", sid, i, j)
def grove(x0, y0, x1, y1, chars, dens):
    for y in range(y0, y1 + 1):
        for x in range(x0, x1 + 1):
            if g.get(x, y) in ".," and rng.random() < dens: g.put(x, y, rng.choice(chars))
for (x, y) in land:                                                         # grass with dark patches
    if g.get(x, y) == "." and rng.random() < 0.14: g.put(x, y, ",")
# lakes and the river (before the clearings and roads, which bridge it)
for cx, cy, rx, ry in [(440, 352, 11, 5), (532, 372, 9, 4), (436, 470, 10, 4), (540, 482, 8, 4)]: ellipse(g, cx, cy, rx, ry, "~", only=".,n")
river(g, [(440, 358), (432, 380), (438, 410), (430, 440), (436, 466)], 2); river(g, [(532, 376), (540, 410), (534, 440), (540, 478)], 2)
# karst towers (solid) along the central road and scattered through the middle band, plus the cliffs flanking the Karst Gate
karst = set()
for _ in range(46):                                                         # towers: little clusters of limestone, thickest beside the central road and across the middle band
    cx, cy = rng.choice([rng.randint(392, 470), rng.randint(500, 578)]), rng.randint(312, 524)
    if abs(cy - 306) <= 6: continue
    rx, ry = rng.randint(1, 3), rng.randint(1, 3)
    for y in range(cy - ry, cy + ry + 1):
        for x in range(cx - rx, cx + rx + 1):
            if ((x - cx) / (rx + .5)) ** 2 + ((y - cy) / (ry + .5)) ** 2 <= 1 and g.get(x, y) in ".,": karst.add((x, y))
# forests: bamboo and temperate in the west, subtropical and bamboo in the east, the Bamboo Forest hunting wood in the south middle
grove(304, 304, 480, 530, "aZeNßßa", 0.09); grove(490, 304, 666, 530, "ßmtgßc", 0.09)
import math
for y in range(436, 526):
    for x in range(396, 574):
        edge = min(x - 396, 573 - x, y - 436, 525 - y)
        if g.get(x, y) in ".," and rng.random() < 0.42 * min(1.0, edge / 14): g.put(x, y, rng.choice("ßßßßßa"))
# the clearings, then fields: terraces for tea and orchard slopes, paddies for rice, plain rows for vegetables
for sid, name, kind, (x, y, w, h), crop, hands, price in SITES:
    for j in range(y - 1, y + h + 2):
        for i in range(x - 1, x + w + 2): g.put(i, j, ".")
for sid, name, kind, (x, y, w, h), crop, hands, price in SITES:
    if kind not in ("manor", "winery"): continue
    fx0 = x + w // 2 + 2 if kind == "manor" else x + w // 2 + 1
    for j in range(y + 1, y + h - 1):
        for i in range(fx0, x + w - 1):
            if crop == "rice": g.put(i, j, "ρ" if j % 4 else "τ")
            elif crop == "tea": g.put(i, j, "τ")
            elif crop == "orchard": g.put(i, j, "τ" if (i + j) % 5 else ".")
            else: g.put(i, j, "τ" if j % 2 else ".")
for sid, name, kind, (x, y, w, h), crop, hands, price in SITES:
    if crop == "tea":                                                          # the tea highlands: terraced slopes climbing above Jadeleaf
        for j in range(y - 21, y - 2):
            for i in range(x - 14, x + w + 24):
                if g.get(i, j) in ".,": g.put(i, j, "τ" if j % 3 else ".")
# roads: the central road from the landing, the east and west branches to every door
spine = 484
road(g, [(spine, 301), (spine, 528)], wide=2)
doors = {}
for sid, name, kind, (x, y, w, h), crop, hands, price in SITES:
    d = (x + 6, y + 8); doors[sid] = d
    ry = y + h + 1
    road(g, [d, (d[0], ry), (spine if d[0] < spine else spine + 1, ry)], wide=2)
# karst goes in last, never on a road, a door or a clearing
for (x, y) in karst:
    if g.get(x, y) in ".,": g.put(x, y, "κ")
# the landing: a pier into the Jade Sea at the north end of the road
for y in range(296, 301):
    for x in (spine, spine + 1):
        if g.get(x, y) in "~n.H": g.put(x, y, "=")
for x in range(spine - 3, spine + 5):
    for y in (301, 302):
        if g.get(x, y) in ".,H": g.put(x, y, "n")
g.save()
seen = flood(g, (spine, 297), lambda c: c in ".,:n=jτρ")
for sid, d in doors.items(): assert d in seen, ("unreachable door", sid, d)
W = g.W
W["treeChars"]["ß"] = ["bamboo_grove", 0]
W["places"] = [p for p in W["places"] if not p["id"].startswith("kjade")]
W["places"] += [{"id": "kjade_bamboo", "name": "The Bamboo Forest", "rect": [400, 440, 570, 522], "wild": True}, {"id": "kjade_tea", "name": "The Tea Highlands", "rect": [330, 304, 372, 330]},
                {"id": "kjade", "name": "Kingdom of Jade", "rect": [CX - RX, CY - RY, CX + RX, CY + RY]}]
W["docks"] = [d for d in W["docks"] if d["id"] != "kjade_landing"] + [{"id": "kjade_landing", "name": "Jade Landing", "rect": [spine, 296, spine + 1, 300], "launch": [spine, 293]}]
def open_tile(x, y):
    for r in range(0, 10):
        for dy in range(-r, r + 1):
            for dx in range(-r, r + 1):
                if g.get(x + dx, y + dy) == "." and all(g.get(x + dx + i, y + dy + j) in ".,n" for i in (-1, 0, 1) for j in (-1, 0, 1)): return x + dx, y + dy
C1, C2 = open_tile(400, 330), open_tile(570, 520)
W["chests"] = [c for c in W["chests"] if not c["id"].startswith("ch_kjade")] + [{"id": "ch_kjade_1", "x": C1[0], "y": C1[1]}, {"id": "ch_kjade_2", "x": C2[0], "y": C2[1]}]
W["spawns"] = [s for s in W["spawns"] if not (s.get("enemy") in ("wild_boar", "mist_deer") and s["rect"][0] >= 300 and s["rect"][1] >= 300 and s["rect"][2] <= 680)]
W["spawns"] += [{"enemy": "wild_boar", "rect": [402, 442, 568, 520], "max": 4}, {"enemy": "mist_deer", "rect": [402, 442, 568, 520], "max": 5}, {"enemy": "mist_deer", "rect": [380, 330, 440, 420], "max": 2}]
save("data/world.json", W)
HL = load("data/heartland.json")
HL["sites"] = [s for s in HL["sites"] if s["region"] != "jade"] + [{"id": sid, "name": name, "kind": kind, "region": "jade", "rect": list(r), "door": list(doors[sid]), "crop": crop, "hands": hands, "price": price} for sid, name, kind, r, crop, hands, price in SITES]
save("data/heartland.json", HL)
mu = load("data/music.json")
for t in mu["tracks"]:
    if t["id"] == "lunar_drift":
        for p in ("kjade", "kjade_bamboo", "kjade_tea"):
            if p not in t["places"]: t["places"].append(p)
save("data/music.json", mu)
print("Kingdom of Jade built:", len(land), "land tiles,", len(karst), "karst tiles")
