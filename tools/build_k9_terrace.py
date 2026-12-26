#!/usr/bin/env python3
"""v0.46.1 Kingdom 9: the Platinum Terrace (DRAFT). Run AFTER build_k9_pavilions.py. Idempotent.
An island extension carved east of the island of Platinum and reached by a bridge over the sea channel. It adds room for more estate pool pavilions and a hamlet,
land staked out for future estate towns, and a pier on its south shore that leads down a sea lane toward Kingdom 10 and its two key islands (a gate keeps the lane closed for now).
All names, lines and prices are our own and DRAFT. Player text: no em dashes."""
import json, pathlib, random, math
R = pathlib.Path(__file__).resolve().parent.parent
load = lambda p: json.loads((R / p).read_text()); save = lambda p, o, ind=1: (R / p).write_text(json.dumps(o, indent=ind, ensure_ascii=False) + "\n")
def upsert(lst, o, key="id"):
    for i, x in enumerate(lst):
        if x.get(key) == o[key]: lst[i] = o; return
    lst.append(o)
rng = random.Random(9049)
WJ = load("data/world.json"); PJ = load("data/platinum.json"); NJ = load("data/npcs.json"); BZ = load("data/businesses.json"); SZ = load("data/seazones.json")
rows = [list(r) for r in WJ["rows"]]
CX, CY, RX, RY = 306, 212, 15, 48
def inE(x, y, k=1.0): return ((x - CX) / (RX * k)) ** 2 + ((y - CY) / (RY * k)) ** 2 <= 1
# 1. the sea channel and the lane (carved out of the rock between the island and Sunmere)
for y in range(160, 265):
    for x in range(290, 325): rows[y][x] = "~"
for y in range(262, 299):
    for x in range(300, 313): rows[y][x] = "~"                       # the southern lane toward Kingdom 10
# 2. the terrace land
TREES = {"north": ["Z", "a", "\u03c0"], "mid": ["\u03bc", "\u03c0", "Z", "c"], "south": ["g", "\u03c8", "\u03c6", "m"]}
for y in range(CY - RY, CY + RY + 1):
    for x in range(CX - RX - 1, CX + RX + 2):
        if not inE(x, y): continue
        ch = "n" if not inE(x, y, 0.92) else ("," if rng.random() < 0.35 else ".")
        if ch in ".," and rng.random() < 0.08: ch = rng.choice(TREES["north" if y < 190 else "mid" if y < 236 else "south"])
        rows[y][x] = ch
def road(x0, y0, x1, y1, ch=":", force=False):
    for y in range(min(y0, y1), max(y0, y1) + 1):
        for x in range(min(x0, x1), max(x0, x1) + 1):
            if force or rows[y][x] != "~": rows[y][x] = ch
road(306, 170, 306, 258)                      # the terrace spine
road(300, 184, 312, 191, "P")                 # the terrace plaza at the bridge
road(281, 186, 293, 187, "=", True)           # the bridge over the sea channel (two planks wide)
road(294, 186, 305, 187)                      # the road from the bridge to the plaza
for y in (193, 203, 213, 223, 233): road(296, y, 316, y)    # cross streets between the pavilion rows
# 3. the south pier and the lane gate
road(306, 259, 307, 266, "=", True)           # the pier (it stands in the water)
GATE = {"id": "k10_lane_gate", "name": "The Southern Lane gate", "rect": [300, 288, 312, 289], "back": [306, 283], "flag": "k10Open", "msg": "A line of black buoys and an iron chain close the Southern Lane. A Maritime Guild board reads: Closed to private craft. The two islands are not yet charted, and Kingdom 10 lies beyond them."}
upsert(WJ["gates"], GATE)
WJ["rows"] = ["".join(r) for r in rows]
upsert(WJ["docks"], {"id": "terrace_pier", "name": "Platinum Terrace Pier", "rect": [306, 262, 307, 266], "launch": [306, 268]})
# 4. places
PL = [("pt_terrace", "The Platinum Terrace", [291, 164, 321, 260]), ("pt_terrace_gardens", "Terrace Gardens", [293, 192, 319, 232]), ("pt_terrace_shore", "Terrace South Shore", [293, 234, 319, 260]), ("pt_terrace_bridge", "The Terrace Bridge", [281, 185, 293, 188])]
for i, n, r in PL: upsert(WJ["places"], {"id": i, "name": n, "rect": r})
upsert(SZ["zones"], {"id": "sz_terrace_lane", "name": "The Southern Lane", "rect": [300, 262, 312, 298], "level": 2, "blurb": "A straight sea lane south from the Platinum Terrace pier. A chain across it keeps private craft out for now."})
upsert(SZ["zones"], {"id": "sz_terrace_channel", "name": "The Terrace Channel", "rect": [290, 160, 324, 261], "level": 1, "blurb": "Calm water between the island of Platinum and its Terrace, spanned by a bridge."})
# keep the first-match order: the lane before the Shared Sea
SZ["zones"].sort(key=lambda z: 0 if z["id"] in ("sz_terrace_lane", "sz_terrace_channel") else 1)
save("data/seazones.json", SZ)
# 5. annex pool pavilions
occ = set(); NPALL = {(n["x"], n["y"]) for n in NJ["npcs"]}
POOL_ESTATES = ["01", "05", "10", "11", "12", "13", "15", "16"]
SLOTS = [(294, 194), (307, 194), (294, 204), (307, 204), (294, 214), (307, 214), (294, 224), (307, 224)]
sites = {s["id"]: s for s in PJ["sites"]}; rows = [list(r) for r in WJ["rows"]]; POOLS = [p for p in PJ["pools"] if not p.get("annex")]
for sid, (x, y) in zip(POOL_ESTATES, SLOTS):
    s = sites[sid]; W_, H_ = 12, 8
    for yy in range(y, y + H_):
        for xx in range(x, x + W_): rows[yy][xx] = "P"
    pool = [x + 1, y + 1, x + 6, y + 3]; tub = [x + 8, y + 1, x + 10, y + 3]
    for rect in (pool, tub):
        for yy in range(rect[1], rect[3] + 1):
            for xx in range(rect[0], rect[2] + 1): rows[yy][xx] = "~"
    staff = s["staffIds"]; att = next((i for i in staff if next(n for n in NJ["npcs"] if n["id"] == i).get("staffRole") in ("Waiter", "Butler", "Valet")), staff[0])
    side = 1 if x < 306 else 0
    for n in NJ["npcs"]:
        if n["id"] == att: n["x"], n["y"] = x + (9 if side else 3), y + 6; n["pavilion"] = "pool_" + sid
    POOLS = [p for p in POOLS if p["id"] != "pool_" + sid]
    POOLS.append({"id": "pool_" + sid, "estate": sid, "annex": True, "name": f"{s['manor']} Pool Pavilion", "deck": [x, y, x + W_ - 1, y + H_ - 1], "pool": pool, "tub": tub, "lounge": [x + 2, y + 5, x + 10, y + 6], "service": [x + 6, y + 6], "attendant": att, "loungers": [[x + 2, y + 5], [x + 4, y + 5], [x + 6, y + 5]], "umbrella": [x + 10, y + 5]})
    upsert(WJ["places"], {"id": "pool_" + sid, "name": f"{s['manor']} Pool Pavilion", "rect": [x, y, x + W_ - 1, y + H_ - 1]})
    # a short path from the deck's south edge to the cross street
    for yy in range(y + H_, y + H_ + 2): rows[yy][x + 6] = ":" if rows[yy][x + 6] != "~" else "~"
# 6. the Orchid Market Lane hamlet (it did not fit on the island)
HAM = ("16", "Orchid Market Lane", [("Orchid Nursery", "machiya", "#a050b0", {"buys": ["honey"], "sells": [{"id": "buy_ham_honey4", "name": "Honey", "price": 19, "give": {"honey": 1}}]}), ("Night Market Stall", "velvet", "#c0802a", {"buys": ["pearl", "smoked_fish"], "sells": [{"id": "buy_ham_tea4", "name": "Green tea", "price": 15, "give": {"green_tea": 1}}, {"id": "buy_ham_tart4", "name": "Apple tart", "price": 32, "give": {"apple_tart": 1}}]}), ("Lamp and Lute", "sukiya", "#8a4a6a", {"buys": [], "sells": [{"id": "buy_ham_bread4", "name": "Bread", "price": 11, "give": {"bread": 1}}]})])
ids = []
for k, ((nm, look, roof, cfg), x) in enumerate(zip(HAM[2], (296, 301, 309))):
    y, w, h = 238, 5, 4; bid = f"eh_16_{k + 1}"
    for yy in range(y, y + h + 1):
        for xx in range(x - 1, x + w + 1): rows[yy][xx] = "."
    door = [x + w // 2, y + h]; upsert(WJ["buildings"], {"id": bid, "name": nm, "kind": "shop", "look": look, "x": x, "y": y, "w": w, "h": h, "roof": roof, "door": door, "keeper": f"{nm} keeper", "lines": [f"{nm}, part of {HAM[1]}.", "A small business that lives off the manor's table and the island's visitors."]})
    BZ["shops"][bid] = {"keeper": f"{nm} keeper", "greeting": f"Welcome to {nm}. We are a short walk from the manor and the very long way from the harbor.", "buys": cfg["buys"], "sells": cfg["sells"], "proposed": True}; ids.append(bid)
for xx in range(294, 319): rows[243][xx] = ":" if rows[243][xx] != "~" else "~"
for k, x in enumerate((296, 301, 309)): rows[242][x + 2] = "P"
upsert(WJ["places"], {"id": "eh_16", "name": HAM[1], "rect": [294, 236, 316, 245]})
PJ["hamlets"] = [h for h in PJ["hamlets"] if h["id"] != "eh_16"] + [{"id": "eh_16", "estate": "16", "name": HAM[1], "shops": ids, "rect": [294, 236, 316, 245], "annex": True}]
# 7. land staked out for future estate towns, and the south landing
PJ["plots"] = [{"id": "terrace_plot_1", "rect": [298, 245, 304, 250], "note": "future estate town"}, {"id": "terrace_plot_2", "rect": [308, 245, 314, 250], "note": "future estate town"}]
for p in PJ["plots"]:
    r = p["rect"]
    for yy in range(r[1], r[3] + 1):
        for xx in range(r[0], r[2] + 1):
            if rows[yy][xx] in "n,.gmZ\u03c8\u03c6": rows[yy][xx] = "."
SIGNS = [{"id": "sign_terrace_plot_1", "x": 303, "y": 251, "title": "Terrace plot", "lines": ["Stakes and red cord mark out a wide plot on the south shore. A board: Reserved for an estate town. Surveyors expected.", "A smaller notice below: more land for the houses of Platinum. Not yet built."]},
         {"id": "sign_terrace_plot_2", "x": 309, "y": 251, "title": "Terrace plot", "lines": ["Stakes and red cord mark out a wide plot on the south shore. A board: Reserved for an estate town. Surveyors expected.", "A smaller notice below: more land for the houses of Platinum. Not yet built."]},
         {"id": "sign_terrace_pier", "x": 305, "y": 258, "title": "Terrace Pier", "lines": ["A weathered board: Platinum Terrace Pier. Sea lane south: closed to private craft.", "Maritime Guild notice: two islands lie along the lane, not yet charted. Kingdom 10 lies beyond them. Soon."]},
         {"id": "sign_terrace_bridge", "x": 280, "y": 185, "title": "The Terrace Bridge", "lines": ["A wide plank bridge over the channel, rails of red-lacquered wood.", "A brass plate: To the Platinum Terrace. Pavilions, gardens and the south pier."]}]
for sg in SIGNS: upsert(PJ["signs"], sg)
PJ["pools"] = POOLS
PJ["future"] = {"_note": "v0.46.1 (DRAFT). The Southern Lane leads from the Terrace pier toward the two key islands and Kingdom 10. The gate k10_lane_gate (flag k10Open) stays closed until those slices are built.", "lane": [300, 262, 312, 298], "gate": "k10_lane_gate", "flag": "k10Open"}
WJ["rows"] = ["".join(r) for r in rows]
save("data/world.json", WJ); save("data/platinum.json", PJ); save("data/npcs.json", NJ); save("data/businesses.json", BZ)
print("terrace built: pools", len(POOLS), "annex", sum(1 for p in POOLS if p.get("annex")))
