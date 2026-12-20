#!/usr/bin/env python3
"""v0.39.8.2 Open wilds: room for animals to roam, and trees that are spaced instead of piled up.
Run AFTER build_living_wilds.py (it reads the `lw_*` habitat zones). Idempotent.
 1. Habitats (and a 2 tile margin): almost all trees come out; low, walk-through shrubs (fern bush, beach shrub) take their place on open grass.
 2. Everything else on Sunmere and the Jade mainland, outside estates, towns and orchards: trees keep a minimum spacing (no more clumps).
 3. Mandarin Coast: the mango trees are cut back by about half.
Crop and orchard rows (estate fields) are never touched. Only data/world.json and data/trees.json change."""
import json, os, random
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
W = json.load(open(f"{ROOT}/data/world.json")); H = json.load(open(f"{ROOT}/data/heartland.json"))
TR = json.load(open(f"{ROOT}/data/trees.json"))
SHRUBS = {"ƒ": ("wild_fern_bush", "Wild fern bush", "#2c6a34", "#4f9a48"), "ʒ": ("beach_shrub", "Beach shrub", "#3f7a48", "#7aa85a")}
for ch, (tid, name, l1, l2) in SHRUBS.items():
    TR["trees"] = [t for t in TR["trees"] if t["id"] != tid] + [{"id": tid, "name": name, "zone": "warm", "shape": "shrub", "trunk": "#5a4a2a", "leaf": l1, "leaf2": l2, "fruit": None,
        "item": "plant_fiber", "label": "Pick", "xp": 4, "respawn": 40, "chance": 0.5, "drops": [{"item": "plant_fiber", "chance": 0.3}], "wildShrub": True}]
    W["treeChars"][ch] = [tid, 0]
CROPS = set("μπλσφψωξινĦCDEFIαβτρ"); N0 = len(W["north"]["rows"])
TREES = {c for c, v in W["treeChars"].items() if v[1] == 0 and c not in CROPS and c not in SHRUBS and c != "ß" and not v[0].startswith(("coral", "kelp"))} | {"ß"}
rows = [list(r) for r in W["north"]["rows"] + W["rows"]]
def get(x, y): return rows[y + N0][x]
def put(x, y, c): rows[y + N0][x] = c
REG = {"sunmere": (388, 218, 64, 54), "jade": (485, 417, 184, 116)}
sites = [(s["rect"][0] - 2, s["rect"][1] - 2, s["rect"][0] + s["rect"][2] + 2, s["rect"][1] + s["rect"][3] + 2, s["id"]) for s in H["sites"]]
town = [(p["rect"][0] - 2, p["rect"][1] - 2, p["rect"][2] + 2, p["rect"][3] + 2) for p in W["places"] if "rect" in p and (p["rect"][2] - p["rect"][0]) * (p["rect"][3] - p["rect"][1]) < 1500]
town += [(b["x"] - 2, b["y"] - 2, b["x"] + b["w"] + 2, b["y"] + b["h"] + 2) for b in W["buildings"]]
inside = lambda x, y, r: r[0] <= x <= r[2] and r[1] <= y <= r[3]
hab = [(z["rect"][0] - 2, z["rect"][1] - 2, z["rect"][2] + 2, z["rect"][3] + 2) for z in W["fauna"] if z["zone"].startswith("lw_")]
def rnd(x, y, salt):   # stable per tile, so running the builder again changes nothing
    return ((x * 73856093) ^ (y * 19349663) ^ (salt * 83492791)) % 10007 / 10007

st = {"cleared": 0, "thinned": 0, "shrubs": 0, "mango": 0}
def in_region(x, y):
    return any(((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1 for cx, cy, rx, ry in REG.values())
for y in range(-N0 + 1, len(rows) - N0 - 1):
    for x in range(1, len(rows[0]) - 1):
        c = get(x, y)
        if c not in TREES or not in_region(x, y) or any(inside(x, y, t) for t in town): continue
        if c == "m" and any(inside(x, y, (s[0] - 8, s[1] - 8, s[2] + 8, s[3] + 8)) for s in sites if s[4] == "mandarin_coast"):
            if rnd(x, y, 1) < 0.55: put(x, y, "."); st["mango"] += 1
            continue
        if any(inside(x, y, (s[0], s[1], s[2], s[3])) for s in sites): continue
        if any(inside(x, y, h) for h in hab):
            if rnd(x, y, 2) < 0.9: put(x, y, "."); st["cleared"] += 1
# spacing: in the wild country keep trees at least 3 tiles apart (Chebyshev), scanning in a fixed order so the result is stable
kept = set()
for y in range(-N0 + 1, len(rows) - N0 - 1):
    for x in range(1, len(rows[0]) - 1):
        c = get(x, y)
        if c not in TREES or not in_region(x, y) or any(inside(x, y, t) for t in town) or any(inside(x, y, (s[0], s[1], s[2], s[3])) for s in sites): continue
        if any((x + dx, y + dy) in kept for dx in range(-2, 3) for dy in range(-2, 3)): put(x, y, "."); st["thinned"] += 1
        else: kept.add((x, y))
# shrubs: low, walk-through cover on open grass inside habitats, so the animals have room and something to hide near
for h in hab:
    for y in range(h[1], h[3] + 1):
        for x in range(h[0], h[2] + 1):
            if get(x, y) == "." and rnd(x, y, 3) < 0.07: put(x, y, "ƒ" if rnd(x, y, 4) < 0.6 else "ʒ"); st["shrubs"] += 1
W["rows"] = ["".join(r) for r in rows[N0:]]; W["north"]["rows"] = ["".join(r) for r in rows[:N0]]
open(f"{ROOT}/data/world.json", "w").write(json.dumps(W, indent=1, ensure_ascii=False) + "\n")
open(f"{ROOT}/data/trees.json", "w").write(json.dumps(TR, indent=1, ensure_ascii=False) + "\n")
print("Open wilds built:", st)
