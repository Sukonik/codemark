#!/usr/bin/env python3
"""v0.39.7.4.1 Estate life (DRAFT): the fields of every estate show what is grown there (mandarin and pear orchards, kiwi and passion vines, pineapple rows, tea and hibiscus bushes, cabbage, beans and soy, beehives) and the ranches get cattle.
Idempotent. Run AFTER tools/build_manors.py. Crops are placed only on grass or terrace tiles in the field half of each estate, in rows and grids with open aisles, never within a tile of a person, and every person must still be reachable from the farmhouse door."""
import json, pathlib, sys
R = pathlib.Path(__file__).resolve().parent.parent; sys.path.insert(0, str(R / "tools"))
from heartland_lib import Grid, flood
def load(p): return json.loads((R / p).read_text())
def save(p, o, ind=1): (R / p).write_text(json.dumps(o, indent=ind, ensure_ascii=False) + "\n")
W = load("data/world.json"); g = Grid(W); HL = load("data/heartland.json"); NJ = load("data/npcs.json")["npcs"]
CH = {"mandarin_tree": "μ", "pear_tree": "π", "kiwi_arbor": "λ", "tea_bush": "σ", "pineapple_plant": "φ", "hibiscus_bush": "ψ", "passion_vine": "ω", "cabbage_patch": "ξ", "bean_poles": "ι", "soy_patch": "ν", "bee_hive": "Ħ"}
for sp, ch in CH.items(): W["treeChars"][ch] = [sp, 0]
PLAN = {
 "golden_pineapple": [("φ", "rows"), ("ω", "rows")], "passion_valley": [("ω", "rows"), ("λ", "rows")], "crimson_hibiscus": [("ψ", "rows"), ("σ", "rows")], "mandarin_coast": [("μ", "grid"), ("π", "grid")],
 "jadeleaf": [("σ", "rows")], "silver_blossom": [("π", "grid"), ("μ", "grid"), ("λ", "rows")], "golden_harvest": [("ξ", "rows")], "emerald_fields": [("ι", "rows"), ("ν", "rows")],
 "silver_orchard_winery": [("π", "grid"), ("μ", "grid")], "sunset_winery": [("φ", "rows"), ("ω", "rows")], "crimson_flower_winery": [("ω", "rows"), ("ψ", "rows")],
 "golden_blossom_apiary": [("Ħ", "hives"), ("ψ", "rows")], "tropical_honey": [("Ħ", "hives"), ("ψ", "rows")]}
CATTLE = {"green_valley_ranch": [("cow", 5)], "highland_cattle": [("cow", 4), ("goat", 3)]}
placed = {}
for s in HL["sites"]:
    sid = s["id"]; x, y, w, h = s["rect"]; fx0, fx1, y0, y1 = x + 17, x + w - 2, y + 1, y + h - 2
    people = [(n["x"], n["y"]) for n in NJ if n.get("manor") == sid or n.get("hand") == sid]
    people += [tuple(n[k]) for n in NJ if n.get("manor") == sid for k in ("retireSpot", "visitSpot") if n.get(k)]
    near = lambda i, j: any(abs(i - px) <= 1 and abs(j - py) <= 1 for px, py in people)
    if sid in PLAN:
        bands = PLAN[sid]; bw = max(1, (fx1 - fx0 + 1) // len(bands)); n = 0
        for b, (ch, mode) in enumerate(bands):
            bx0, bx1 = fx0 + b * bw, (fx1 if b == len(bands) - 1 else fx0 + (b + 1) * bw - 1)
            for j in range(y0, y1 + 1):
                for i in range(bx0, bx1 + 1):
                    if g.get(i, j) not in ".,τ" or near(i, j): continue
                    if mode == "rows": ok = (j - y0) % 2 == 0 and (i - bx0) % 3 != 2
                    elif mode == "grid": ok = (j - y0) % 3 == 1 and (i - bx0) % 3 == 1
                    else: ok = (j - y0) % 3 == 0 and (i - bx0) % 3 == 0
                    if ok: g.put(i, j, ch); n += 1
        placed[sid] = n
g.save(); W = g.W
# every person must still be reachable from their farmhouse door
walk = lambda c: c in ".,:n=jτρP"
for s in HL["sites"]:
    sid = s["id"]
    if sid not in PLAN and sid not in CATTLE: continue
    door = tuple(s["door"]); seen = flood(g, door, walk)
    for n in NJ:
        if n.get("manor") == sid or n.get("hand") == sid:
            for t in [(n["x"], n["y"])] + [tuple(n[k]) for k in ("retireSpot", "visitSpot") if n.get(k)]:
                assert t in seen or any((t[0] + a, t[1] + b) in seen for a in (-1, 0, 1) for b in (-1, 0, 1)), ("cut off by crops", sid, n["id"], t)
# cattle: farm animals in the pasture half of the ranches
W["fauna"] = [f for f in W["fauna"] if not f["zone"].endswith("_pasture")]
for s in HL["sites"]:
    for animal, nmax in CATTLE.get(s["id"], []):
        x, y, w, h = s["rect"]; W["fauna"].append({"zone": s["id"] + "_pasture", "animal": animal, "rect": [x + 17, y + 2, x + w - 2, y + h - 3], "max": nmax})
save("data/world.json", W)
print("Estate fields planted:", placed)
