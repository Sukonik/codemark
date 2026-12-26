#!/usr/bin/env python3
"""v0.46 Kingdom 9: pool pavilions and estate hamlets (DRAFT). Run AFTER build_k9_town.py. Idempotent.
- Pool pavilions: nine estates get an outdoor in-ground pool and a hot tub with a stone deck, loungers and an umbrella, and an attendant from the estate staff. The water behaves like a spring
  (swim with your followers, soak in the hot tub) and the lounge has a relaxation menu: staff serve you and your followers.
- Estate hamlets: four estates have a small hamlet of shops and homes a short walk from the manor.
All names, lines and prices are our own and DRAFT. Player text: no em dashes."""
import json, pathlib, random, math, copy
R = pathlib.Path(__file__).resolve().parent.parent
load = lambda p: json.loads((R / p).read_text()); save = lambda p, o, ind=1: (R / p).write_text(json.dumps(o, indent=ind, ensure_ascii=False) + "\n")
def upsert(lst, o, key="id"):
    for i, x in enumerate(lst):
        if x.get(key) == o[key]: lst[i] = o; return
    lst.append(o)
rng = random.Random(9048)
WJ = load("data/world.json"); PJ = load("data/platinum.json"); NJ = load("data/npcs.json"); SP = load("data/sprites.json"); BZ = load("data/businesses.json"); CJ = load("docs/lore/characters.json")
rows = [list(r) for r in WJ["rows"]]; TREES = set(WJ["treeChars"].keys()); OKG = set(".,n") | TREES
occ = set(); NP = {(n["x"], n["y"]) for n in NJ["npcs"] if 195 <= n["x"] <= 290 and 100 <= n["y"] <= 300}
def mark(x0, y0, x1, y1, m=1):
    for y in range(y0 - m, y1 + m + 1):
        for x in range(x0 - m, x1 + m + 1): occ.add((x, y))
for b in WJ["buildings"]:
    if 200 <= b["x"] <= 285 and 110 <= b["y"] <= 300: mark(b["x"], b["y"], b["x"] + b["w"], b["y"] + b["h"], 1)
for s in PJ["sites"]: mark(*s["rect"], 1)
for y in range(110, 300):
    for x in range(200, 285):
        if rows[y][x] in ":P=~HJjCDEFI": occ.add((x, y))
for (x, y) in NP: mark(x, y, x, y, 0)
def foot_ok(x, y, w, h): return all((xx, yy) not in occ and rows[yy][xx] in OKG for yy in range(y, y + h) for xx in range(x, x + w))
def find(anchor, w, h, rmin=0, rmax=30, extra=None):
    for r in range(rmin, rmax):
        c = [(anchor[0] + dx - w // 2, anchor[1] + dy - h // 2) for dx in range(-r, r + 1) for dy in range(-r, r + 1) if max(abs(dx), abs(dy)) == r]; rng.shuffle(c)
        for x, y in c:
            if 205 <= x and x + w <= 281 and 120 <= y and y + h <= 257 and foot_ok(x, y, w, h) and (extra is None or extra(x, y, w, h)): return x, y
    return None
NPALL = {(n["x"], n["y"]) for n in NJ["npcs"]}
def npc_clear(x, y, w, h): return not any(x - 2 <= nx <= x + w + 2 and y - 2 <= ny <= y + h + 3 for (nx, ny) in NPALL)
road = {(x, y) for y in range(110, 300) for x in range(200, 285) if rows[y][x] in ":P="}
def carve(start):
    seen = {start: None}; q = [start]; cur = start
    while q:
        cur = q.pop(0)
        if cur in road: break
        for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            n = (cur[0] + dx, cur[1] + dy)
            if n in seen or not (204 <= n[0] <= 282 and 118 <= n[1] <= 296) or rows[n[1]][n[0]] in "~HJjCDEFI" or n in NPALL: continue
            seen[n] = cur; q.append(n)
    p = cur
    while p is not None:
        if p not in road and rows[p[1]][p[0]] not in "P=": rows[p[1]][p[0]] = ":"; road.add(p)
        p = seen[p]
# ---- pool pavilions
PAV = ["03", "14", "15", "16", "08", "05", "11", "12", "01", "10", "13", "02", "04", "06", "07", "09"]
POOLS = []
for sid in PAV:
    s = next(x for x in PJ["sites"] if x["id"] == sid); cx, cy = (s["rect"][0] + s["rect"][2]) // 2, (s["rect"][1] + s["rect"][3]) // 2
    if len(POOLS) >= 8: break
    W_, H_ = 12, 8; got = find((cx, cy), W_, H_, 4, 24)
    if not got: print("no room for a pavilion at estate", sid); continue
    x, y = got
    for yy in range(y, y + H_):
        for xx in range(x, x + W_): rows[yy][xx] = "P"                     # a stone deck
    pool = [x + 1, y + 1, x + 6, y + 3]; tub = [x + 8, y + 1, x + 10, y + 3]
    for rect in (pool, tub):
        for yy in range(rect[1], rect[3] + 1):
            for xx in range(rect[0], rect[2] + 1): rows[yy][xx] = "~"
    lounge = [x + 2, y + 5, x + 10, y + 6]; spot = (x + 6, y + 6)
    mark(x, y, x + W_ - 1, y + H_ - 1, 1); carve((x + 6, y + H_))
    staff = [n for n in s["staffIds"]]; att = next((i for i in staff if next(n for n in NJ["npcs"] if n["id"] == i)["staffRole"] in ("Waiter", "Butler", "Valet")), staff[0])
    for n in NJ["npcs"]:
        if n["id"] == att: n["x"], n["y"] = x + 8, y + 6; n["pavilion"] = "pool_" + sid; n["staffRole"] = n.get("staffRole", "Waiter")
    POOLS.append({"id": "pool_" + sid, "estate": sid, "name": f"{s['manor']} Pool Pavilion", "deck": [x, y, x + W_ - 1, y + H_ - 1], "pool": pool, "tub": tub, "lounge": lounge, "service": [x + 6, y + 6], "attendant": att, "loungers": [[x + 2, y + 5], [x + 4, y + 5], [x + 6, y + 5]], "umbrella": [x + 10, y + 5]})
NPALL = {(n["x"], n["y"]) for n in NJ["npcs"]}
WJ["rows"] = ["".join(r) for r in rows]
PJ["pools"] = POOLS
PJ["pavilion"] = {"_note": "v0.46 (DRAFT). The relaxation menu at a pool pavilion: the estate staff serve you and your followers. Prices are gold. You need to have met the owner of the house. Edit here.",
 "needMet": True, "bond": 2,
 "services": [{"id": "refreshments", "name": "Iced tea and fruit", "cost": 15, "hp": 0.15, "mana": 10, "buff": {"kind": "regen", "pct": 25, "minutes": 30, "label": "Refreshed"}, "text": "{att} brings iced tea and a fruit platter for {who}."},
              {"id": "towels", "name": "Cool towels and a foot rub", "cost": 30, "hp": 0.25, "mana": 20, "cure": True, "buff": {"kind": "regen", "pct": 40, "minutes": 45, "label": "Pampered"}, "text": "{att} and a maid bring cool towels and a gentle foot rub for {who}."},
              {"id": "massage", "name": "Shoulder massage", "cost": 60, "hp": 0.4, "mana": 40, "cure": True, "buff": {"kind": "regen", "pct": 60, "minutes": 60, "label": "Pampered"}, "text": "A masseuse comes out from the manor and works the knots out of {who}."},
              {"id": "full", "name": "Full pavilion service", "cost": 120, "hp": 1, "mana": 100, "cure": True, "buff": {"kind": "regen", "pct": 80, "minutes": 90, "label": "Pavilion service"}, "bond": True, "text": "The staff of the house serve {who} everything: tea, fruit, towels, a massage and a quiet corner. Nobody asks for anything."}],
 "lines": {"closed": "The pavilion is for guests of the house. Meet {owner} first, and the staff will be happy to serve you.", "poor": "You cannot cover that today.", "menu": "{att} bows. What would you like by the water?", "done": "You feel wonderful."}}
# ---- estate hamlets: small clusters of shops and homes a short walk from four manors
HAM = [("03", "Fishman Bay Boardwalk", [("Surf Shed", "stilt", "#3a8aa8", {"buys": ["pearl", "sea_salt", "smoked_fish"], "sells": [{"id": "buy_ham_coconut", "name": "Coconut", "price": 9, "give": {"coconut": 1}}, {"id": "buy_ham_salt", "name": "Sea salt", "price": 8, "give": {"sea_salt": 1}}]}), ("Bay Cafe", "teahouse", "#c89a5a", {"buys": ["honey"], "sells": [{"id": "buy_ham_tea1", "name": "Green tea", "price": 15, "give": {"green_tea": 1}}, {"id": "buy_ham_fruit1", "name": "Fruit plate", "price": 28, "give": {"fruit_plate": 1}}]}), ("Net and Rope", "dockshed", "#6a7a8a", {"buys": ["smoked_fish"], "sells": [{"id": "buy_ham_bread1", "name": "Bread", "price": 10, "give": {"bread": 1}}]})]),
       ("04", "Highland Tea Row", [("Oolong House", "teahouse", "#4a6a7a", {"buys": ["tea_leaves"], "sells": [{"id": "buy_ham_oolong", "name": "Green tea", "price": 16, "give": {"green_tea": 1}}]}), ("Sound Shed", "shoin", "#6a6a8a", {"buys": ["pearl"], "sells": [{"id": "buy_ham_honey2", "name": "Honey", "price": 20, "give": {"honey": 1}}]}), ("Fern Cottage", "lodge", "#5a7a4a", {"buys": ["honey", "cheese"], "sells": [{"id": "buy_ham_cheese2", "name": "Cheese", "price": 24, "give": {"cheese": 1}}]})]),
       ("05", "Goldhaven Workshop Row", [("Tinker's Bench", "forum", "#c9a43a", {"buys": ["pearl"], "sells": [{"id": "buy_ham_jam3", "name": "Berry jam", "price": 18, "give": {"berry_jam": 1}}]}), ("Lantern Maker", "pagoda", "#a04a2a", {"buys": ["honey"], "sells": [{"id": "buy_ham_tart3", "name": "Apple tart", "price": 30, "give": {"apple_tart": 1}}]}), ("Lakeside Kitchen", "teahouse", "#6a8a6a", {"buys": ["cheese"], "sells": [{"id": "buy_ham_fruit3", "name": "Fruit plate", "price": 26, "give": {"fruit_plate": 1}}]})]),
       ("16", "Orchid Market Lane", [("Orchid Nursery", "machiya", "#a050b0", {"buys": ["honey"], "sells": [{"id": "buy_ham_honey4", "name": "Honey", "price": 19, "give": {"honey": 1}}]}), ("Night Market Stall", "velvet", "#c0802a", {"buys": ["pearl", "smoked_fish"], "sells": [{"id": "buy_ham_tea4", "name": "Green tea", "price": 15, "give": {"green_tea": 1}}, {"id": "buy_ham_tart4", "name": "Apple tart", "price": 32, "give": {"apple_tart": 1}}]}), ("Lamp and Lute", "sukiya", "#8a4a6a", {"buys": [], "sells": [{"id": "buy_ham_bread4", "name": "Bread", "price": 11, "give": {"bread": 1}}]})])]
HAMLETS = []
for sid, hname, shops in HAM:
    s = next(x for x in PJ["sites"] if x["id"] == sid); cx, cy = (s["rect"][0] + s["rect"][2]) // 2, (s["rect"][1] + s["rect"][3]) // 2; ids = []
    for k, (nm, look, roof, cfg) in enumerate(shops):
        w, h = 5, 4; got = find((cx, cy), w, h + 1, 10, 56, npc_clear)
        if not got: print("no room for hamlet shop", sid, k); continue
        x, y = got; bid = f"eh_{sid}_{k + 1}"
        for yy in range(y, y + h + 1):
            for xx in range(x - 1, x + w + 1):
                if rows[yy][xx] not in "~": rows[yy][xx] = "."
        door = [x + w // 2, y + h]; mark(x, y, x + w, y + h, 2); carve((door[0], door[1] + 1))
        upsert(WJ["buildings"], {"id": bid, "name": nm, "kind": "shop", "look": look, "x": x, "y": y, "w": w, "h": h, "roof": roof, "door": door, "keeper": f"{nm} keeper", "lines": [f"{nm}, part of {hname}.", "A small business that lives off the manor's table and the island's visitors."]})
        BZ["shops"][bid] = {"keeper": f"{nm} keeper", "greeting": f"Welcome to {nm}. We are a short walk from the manor and the very long way from the harbor.", "buys": cfg["buys"], "sells": cfg["sells"], "proposed": True}; ids.append(bid)
    if len(ids) < 2: print("hamlet skipped", sid); continue
    bs = [b for b in WJ["buildings"] if b["id"] in ids]; r = [min(b["x"] for b in bs) - 2, min(b["y"] for b in bs) - 2, max(b["x"] + b["w"] for b in bs) + 2, max(b["y"] + b["h"] for b in bs) + 3]
    upsert(WJ["places"], {"id": f"eh_{sid}", "name": hname, "rect": r}); HAMLETS.append({"id": f"eh_{sid}", "estate": sid, "name": hname, "shops": ids, "rect": r})
PJ["hamlets"] = HAMLETS
WJ["rows"] = ["".join(r) for r in rows]
for p_ in POOLS: upsert(WJ["places"], {"id": p_["id"], "name": p_["name"], "rect": p_["deck"]})
save("data/world.json", WJ); save("data/platinum.json", PJ); save("data/npcs.json", NJ); save("data/businesses.json", BZ)
print("pools", len(POOLS), "hamlets", len(HAMLETS))
