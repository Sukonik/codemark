#!/usr/bin/env python3
"""v0.46.5 Kingdom 9: water paths, piers, the Platinum Ferry and the Koso Kusen Shop (DRAFT). Run AFTER build_k9_beachtown.py. Idempotent on a fresh data checkout.
- Bridges and boardwalks are marked `underpass`: boats and swimmers pass beneath them, so the Terrace channel, the pier lane and the island coast join one sea you can sail all the way round.
- New piers: Resort Pier (by Hamayoko), Emerald Pier (east coast), Orchid Pier (south coast) and Kagemori Landing (jungle coast). A paid ferry links all of them with the harbor and the Terrace pier.
- Rentals at piers (speedboat and jet ski, one day). The Koso Kusen Shop sells two speedboats and two jet skis (2x to 3x speed, hull soak, damage bonus against sea mobs).
All names and prices are our own and DRAFT. Player text: no em dashes."""
import json, pathlib, math, copy
from collections import deque
R = pathlib.Path(__file__).resolve().parent.parent
load = lambda p: json.loads((R / p).read_text()); save = lambda p, o, ind=1: (R / p).write_text(json.dumps(o, indent=ind, ensure_ascii=False) + "\n")
def upsert(lst, o, key="id"):
    for i, x in enumerate(lst):
        if x.get(key) == o[key]: lst[i] = o; return
    lst.append(o)
WJ = load("data/world.json"); BJ = load("data/boats.json"); BZ = load("data/businesses.json"); NJ = load("data/npcs.json"); PJ = load("data/platinum.json")
rows = [list(r) for r in WJ["rows"]]
UNDER = [[281, 186, 293, 187], [297, 251, 298, 263], [314, 251, 315, 263]]
WJ["underpass"] = UNDER
def inU(x, y): return any(a <= x <= c and b <= y <= d for a, b, c, d in UNDER)
def water(x, y): return rows[y][x] == "~" or inU(x, y)
# ---- piers
def vplank(x, y0, y1, w=2):
    for y in range(y0, y1 + 1):
        for xx in range(x, x + w): rows[y][xx] = "="
def hplank(x0, x1, y, h=2):
    for yy in range(y, y + h):
        for x in range(x0, x1 + 1): rows[yy][x] = "="
DOCKS = []
# Resort Pier: planks from the strip into the lane
for y in (280, 281): rows[y][313] = "n"
hplank(308, 312, 280); assert rows[280][307] == "~" and rows[281][307] == "~"
DOCKS.append(("resort_pier", "Resort Pier", [308, 280, 312, 281], [306, 280]))
def find_h(xs, ys):                       # land on the west, water to the east
    for y in ys:
        for x in xs:
            if rows[y][x] in "n." and rows[y + 1][x] in "n." and all(rows[yy][xx] == "~" for yy in (y, y + 1) for xx in range(x + 1, x + 8)): return x, y
def find_v(xs, ys):                       # land to the north, water to the south
    for x in xs:
        for y in ys:
            if rows[y][x] in "n." and rows[y][x + 1] in "n." and all(rows[yy][xx] == "~" for xx in (x, x + 1) for yy in range(y + 1, y + 8)): return x, y
e = find_h(range(276, 286), range(168, 184)); assert e, "emerald"
hplank(e[0] + 1, e[0] + 4, e[1]); DOCKS.append(("emerald_pier", "Emerald Pier", [e[0] + 1, e[1], e[0] + 4, e[1] + 1], [e[0] + 6, e[1]]))
def find_w(xs, ys):                       # land to the east, water to the west
    for y in ys:
        for x in xs:
            if rows[y][x] in "n." and rows[y + 1][x] in "n." and all(rows[yy][xx] == "~" for yy in (y, y + 1) for xx in range(x - 7, x)): return x, y
o = find_w(range(205, 222), range(240, 252)); assert o, "orchid"
hplank(o[0] - 4, o[0] - 1, o[1]); DOCKS.append(("orchid_pier", "Orchid Pier", [o[0] - 4, o[1], o[0] - 1, o[1] + 1], [o[0] - 6, o[1]]))
def find_v5(xs, ys):
    for x in xs:
        for y in ys:
            if rows[y][x] in "n." and rows[y][x + 1] in "n." and all(rows[yy][xx] == "~" for xx in (x, x + 1) for yy in range(y + 1, y + 6)): return x, y
k = find_v5(range(236, 252), range(286, 296)); assert k, "kagemori"
vplank(k[0], k[1] + 1, k[1] + 3); DOCKS.append(("kagemori_landing", "Kagemori Landing", [k[0], k[1] + 1, k[0] + 1, k[1] + 3], [k[0], k[1] + 5]))
WJ["rows"] = ["".join(r) for r in rows]
# ---- the sea is one network (with the underpass): every launch tile must be reachable from the harbor
start = (279, 141); seen = {start}; q = deque([start])
while q:
    x, y = q.popleft()
    for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
        a, b = x + dx, y + dy
        if 190 <= a <= 345 and 100 <= b <= 300 and (a, b) not in seen and water(a, b): seen.add((a, b)); q.append((a, b))
for did, nm, rect, launch in DOCKS: assert tuple(launch) in seen, (did, launch)
assert (306, 268) in seen
# ---- docks and the Platinum Ferry
RING = ["platinum_pier", "emerald_pier", "orchid_pier", "kagemori_landing", "terrace_pier", "resort_pier"]
for did, nm, rect, launch in DOCKS: upsert(WJ["docks"], {"id": did, "name": nm, "rect": rect, "launch": launch})
for d in WJ["docks"]:
    if d["id"] in RING:
        d["ferry"] = {"to": [t for t in RING if t != d["id"]], "fare": 20, "label": "Platinum Ferry"}
        if d["id"] in ("platinum_pier", "terrace_pier", "resort_pier", "orchid_pier"): d["rent"] = True
BJ["ferry"]["k9note"] = "The Platinum Ferry links the harbor, the east coast, the south coast, the jungle coast, the Terrace and the Resort for a flat 20 gold each way."
# ---- boats: four for sale, two for rent
ART = lambda hull, trim, shape: {"hull": hull, "trim": trim, "shape": shape}
BOATS = [
 {"id": "kk_marlin", "name": "Marlin Speedboat", "speed": 2.2, "reduce": 0.35, "blurb": "A white fiberglass runabout with a red stripe. The first boat that makes the sea feel small.", "needs": None, "price": 2400, "town": "koso_kusen", "perk": {"ram": 0.25, "text": "Fast and sturdy. Your hits land 25% harder while you ride it."}, "art": ART("#f2f2f6", "#d03a3a", "speed")},
 {"id": "kk_kaisei", "name": "Kaisei Cruiser", "speed": 2.6, "reduce": 0.45, "blurb": "A long, low cruiser with twin engines and a windshield that has opinions about spray.", "needs": None, "price": 3800, "town": "koso_kusen", "perk": {"ram": 0.4, "text": "Twin engines and a reinforced bow. Your hits land 40% harder while you ride it."}, "art": ART("#1f3a5a", "#e8c040", "speed")},
 {"id": "kk_shibuki", "name": "Shibuki Jet Ski", "speed": 3.0, "reduce": 0.2, "blurb": "Spray, speed and a seat that is mostly a suggestion.", "needs": None, "price": 2600, "town": "koso_kusen", "perk": {"ram": 0.2, "evade": 0.1, "text": "Light and quick. Three times walking speed, a small chance to skip a hit, and your hits land 20% harder."}, "art": ART("#2ab8c8", "#f4f4f8", "jet")},
 {"id": "kk_nami", "name": "Nami GP Jet Ski", "speed": 3.0, "reduce": 0.25, "blurb": "The racing model. Narrow, loud and very pleased with itself.", "needs": None, "price": 3400, "town": "koso_kusen", "perk": {"ram": 0.3, "evade": 0.15, "text": "Race tuned. Three times walking speed, a fair chance to skip a hit, and your hits land 30% harder."}, "art": ART("#c83a8a", "#f4f4f8", "jet")},
 {"id": "kk_rent_speed", "name": "Rental Speedboat", "speed": 2.0, "reduce": 0.25, "blurb": "A day-hire runabout with a Koso Kusen decal. Bring it back dry.", "needs": None, "rental": True, "fee": 120, "perk": {"ram": 0.15, "text": "Rented. Your hits land 15% harder."}, "art": ART("#e8e8f0", "#3a7ac8", "speed")},
 {"id": "kk_rent_jet", "name": "Rental Jet Ski", "speed": 2.6, "reduce": 0.15, "blurb": "A day-hire jet ski. The deposit is mostly in your pride.", "needs": None, "rental": True, "fee": 90, "perk": {"ram": 0.1, "text": "Rented. Your hits land 10% harder."}, "art": ART("#e8a020", "#f4f4f8", "jet")}]
for b in BOATS: upsert(BJ["boats"], b)
BJ["rental"] = {"_note": "v0.46.5 (DRAFT). Rent at any pier marked `rent`: pay the fee, keep the boat for one game day (24 hours), then it goes back. Edit here.", "minutes": 1440, "lines": {"ok": "The dock hand hands over the key. Back within a day, please.", "poor": "You cannot cover the fee.", "have": "You already have a rental. Finish with it first.", "back": "Your rental has been returned to the pier.", "owned": "You already own that kind of boat."}}
# ---- the Koso Kusen Shop (beside Resort Pier, on the strip west of the promenade)
x0 = 314; NPC = [(n["x"], n["y"]) for n in NJ["npcs"]]; DOORS = [tuple(b["door"]) for b in WJ["buildings"] if 300 <= b["x"] <= 345 and 260 <= b["y"] <= 325] + [(s["x"], s["y"]) for s in PJ["signs"]]
spot = (x0, 271); y0 = 271; foot = (x0 - 1, y0 - 1, x0 + 4, y0 + 4)
inside = lambda n: foot[0] <= n["x"] <= foot[2] and foot[1] <= n["y"] <= foot[3]
for n in [n for n in NJ["npcs"] if inside(n)]:               # nudge the people who stand there to open sand elsewhere on the strip
    old = (n["x"], n["y"]); cand = [(x, y) for x in range(314, 336) for y in range(266, 301) if rows[y][x] == "n" and not (foot[0] <= x <= foot[2] and foot[1] - 1 <= y <= foot[3] + 1)]
    cand.sort(key=lambda c: abs(c[1] - old[1]) + abs(c[0] - old[0]))
    for c in cand:
        if all(math.hypot(c[0] - m["x"], c[1] - m["y"]) >= 3.0 for m in NJ["npcs"] if m is not n) and all(math.hypot(c[0] - a, c[1] - b) >= 2.4 for a, b in DOORS + [(spot[0] + 2, y0 + 3)]):
            n["x"], n["y"] = c
            for q in n.get("sched", []):
                if (q["x"], q["y"]) == old: q["x"], q["y"] = c
            break
    else: raise SystemExit("nowhere for " + n["id"])
for y in range(y0, y0 + 4):
    for x in range(x0 - 1, x0 + 5):
        if rows[y][x] not in ":P": rows[y][x] = "n"
WJ["rows"] = ["".join(r) for r in rows]
assert spot, "no room for the shop"
upsert(WJ["buildings"], {"id": "koso_kusen", "name": "Koso Kusen Shop", "kind": "shop", "look": "boathouse", "x": spot[0], "y": y0, "w": 4, "h": 3, "roof": "#d03a3a", "door": [spot[0] + 2, y0 + 3], "keeper": "Ayame", "lines": ["Koso Kusen Shop. Speedboats and jet skis, lined up in the window like candy.", "Ayame sells them and rents them at the piers. She will tell you the engines are quiet. They are not."]})
BZ["shops"]["koso_kusen"] = {"keeper": "Ayame", "greeting": "Welcome to Koso Kusen. Two speedboats, two jet skis, one rule: wave at the gulls, not the rocks. Rentals are at the piers if you want to try first.", "buys": [], "sells": [], "boatyard": True, "fleet": True, "yardNote": "Koso Kusen Shop: speedboats and jet skis, sold nowhere else. Two to three times walking speed, and they soak hits and hit back.", "proposed": True}
upsert(WJ["places"], {"id": "pt_resort_pier", "name": "Resort Pier", "rect": [306, 278, 313, 283]})
upsert(PJ["signs"], {"id": "sign_resort_pier", "x": 314, "y": 284, "title": "Resort Pier", "lines": ["Resort Pier. Rentals: speedboats and jet skis for a day. The Platinum Ferry stops here for 20 gold.", "The Koso Kusen Shop is just up the strip. Walk the pier and ask for the key."]})
PJ["watercraft"] = {"_note": "v0.46.5 (DRAFT). Piers with rentals and the ferry ring.", "ring": RING, "shop": "koso_kusen", "rent": [d["id"] for d in WJ["docks"] if d.get("rent") and d["id"] in RING]}
save("data/npcs.json", NJ); save("data/world.json", WJ); save("data/boats.json", BJ); save("data/businesses.json", BZ); save("data/platinum.json", PJ)
print("docks", [d[0] for d in DOCKS], "shop at", spot)
