#!/usr/bin/env python3
"""v0.39.8.1 Living Wilds: wild hunting habitat for Sunmere Isle and the Jade mainland.
Run LAST in the Kingdom 8 builder chain (after build_estate_talk.py). Idempotent: it removes its own `lw_*` fauna zones first.
Zones are wilderness only: never inside towns, estates, buildings or existing pastures, never on roads, fields or sand. Each zone carries a `region`
so tests and the Bestiary can count animals per region (Sunmere 40 to 60, Jade 100 to 150). Spawning is already proximity based (world.js spawnFaunaNear)."""
import json, random, math, os
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
W = json.load(open(f"{ROOT}/data/world.json")); H = json.load(open(f"{ROOT}/data/heartland.json"))
N0 = len(W["north"]["rows"]); rows = W["north"]["rows"] + W["rows"]
CROPS = set("μπλσφψωξινĦCDEFIαβτρ")          # orchard, field and hive tiles: estates, not wilds
TREES = {c for c, v in W["treeChars"].items() if v[1] == 0 and c not in CROPS and c != "ß"}
GROUND = set(".,jnƒʒ") | TREES | {"ß"}
BAD = set(":=P%H") | CROPS
REGIONS = {  # id: (cx, cy, rx, ry, target animals, profiles)
    "sunmere": (388, 218, 64, 54, 200, 9, 7),
    "jade": (485, 417, 184, 116, 500, 10, 8),
}
PROFILES = {
    "forest": [("deer", 2), ("rabbit", 2), ("fox", 1)],
    "meadow": [("rabbit", 2), ("gazelle", 2), ("galah_cockatoo", 1)],
    "brook": [("mink", 2), ("deer", 1), ("skunk", 1), ("galah_cockatoo", 1)],
    "grove": [("deer", 2), ("galah_cockatoo", 2), ("rabbit", 1)],
}
def tile(x, y):
    yy = y + N0
    return rows[yy][x] if 0 <= yy < len(rows) and 0 <= x < len(rows[0]) else "~"
blocked = []   # x0, y0, x1, y1 rectangles wild animals must stay out of
for s in H["sites"]: x, y, w, h = s["rect"]; blocked.append((x - 3, y - 3, x + w + 3, y + h + 3))
for b in W["buildings"]: blocked.append((b["x"] - 4, b["y"] - 4, b["x"] + b["w"] + 4, b["y"] + b["h"] + 4))
for p in W["places"]:
    if "rect" in p and (p["rect"][2] - p["rect"][0]) * (p["rect"][3] - p["rect"][1]) < 1500: x0, y0, x1, y1 = p["rect"]; blocked.append((x0 - 3, y0 - 3, x1 + 3, y1 + 3))
for p in W.get("docks", []): x0, y0, x1, y1 = p["rect"]; blocked.append((x0 - 4, y0 - 4, x1 + 4, y1 + 4))
W["fauna"] = [z for z in W["fauna"] if not z["zone"].startswith("lw_")]
for z in W["fauna"]: x0, y0, x1, y1 = z["rect"]; blocked.append((x0 - 3, y0 - 3, x1 + 3, y1 + 3))
def hit(a):
    return any(a[0] <= b[2] and a[2] >= b[0] and a[1] <= b[3] and a[3] >= b[1] for b in blocked)
def near(x, y, chars, r):
    return any(tile(x + dx, y + dy) in chars for dx in range(-r, r + 1) for dy in range(-r, r + 1))
rng = random.Random(3908)
out = []; summary = {}
for rid, (cx, cy, rx, ry, target, ww, wh) in REGIONS.items():
    cand = []
    for y in range(cy - ry, cy + ry - wh, 3):
        for x in range(cx - rx, cx + rx - ww, 3):
            r = (x, y, x + ww, y + wh)
            if ((x + ww / 2 - cx) / rx) ** 2 + ((y + wh / 2 - cy) / ry) ** 2 > 0.8 or hit(r): continue
            cells = [(a, b) for a in range(x, x + ww + 1) for b in range(y, y + wh + 1)]
            ok = sum(tile(a, b) in GROUND for a, b in cells)
            if ok < 0.6 * len(cells) or any(tile(a, b) in BAD for a, b in cells): continue
            cand.append(r)
    rng.shuffle(cand); chosen = []
    for r in cand:
        if any(abs(r[0] - c[0]) < ww * 0.55 and abs(r[1] - c[1]) < wh * 0.55 for c in chosen): continue   # keep habitats spread out
        chosen.append(r)
    chosen = chosen[:max(1, target // 3)]
    base = [PROFILES[rng.choice(list(PROFILES))] for _ in chosen]
    f = target / sum(mx for p in base for _, mx in p)       # scale herd sizes so the region reaches its target
    total = 0; n = 0; left = target
    for r, prof in zip(chosen, base):
        n += 1
        for animal, mx in prof:
            m = min(max(1, round(mx * f)), left)
            if m <= 0: break
            out.append({"zone": f"lw_{rid}_{n}", "animal": animal, "rect": list(r), "max": m, "region": rid}); total += m; left -= m
    summary[rid] = (n, total)
W["fauna"] += out
open(f"{ROOT}/data/world.json", "w").write(json.dumps(W, indent=1, ensure_ascii=False) + "\n")
print("Living Wilds built:", {k: f"{a} habitats, {b} animals" for k, (a, b) in summary.items()})
