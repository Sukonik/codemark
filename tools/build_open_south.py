#!/usr/bin/env python3
"""v0.47.0 Open Kingdoms (DRAFT). Run AFTER build_sea_routes.py. Idempotent.
1. The stone block either side of Melos Strait (x 244 to 345, y 449 to 549) becomes sand, beach and grass. The strait stays open water.
2. Boardwalks, piers and roads on both banks; Jade South Harbor on the east bank.
3. A three-way ferry between Jade South Harbor, Platinum Harbor and Melos Harbor, and an inn at each harbor.
Names, fares and layouts are proposals. Player text: no em dashes."""
import json, pathlib, math, collections
R = pathlib.Path(__file__).resolve().parent.parent
load = lambda p: json.loads((R / p).read_text()); save = lambda p, o, ind=1: (R / p).write_text(json.dumps(o, indent=ind, ensure_ascii=False) + "\n")
def upsert(lst, o, key="id"):
    for i, x in enumerate(lst):
        if x.get(key) == o[key]: lst[i] = o; return
    lst.append(o)
W = load("data/world.json"); PJ = load("data/platinum.json"); MJ = load("data/worldmap.json"); MP = load("data/maps.json")
rows = [list(r) for r in W["rows"]]; H = len(rows); WD = len(rows[0])
X0, X1, Y0, Y1 = 244, 345, 449, 549
TREES = set(W['treeChars'])
# ---- 1. the block becomes coast. The first run turns H into land; later runs find no H left and change nothing, and the dock and building steps below are upserts.
def erode():
    hs = [(x, y) for y in range(Y0, Y1 + 1) for x in range(X0, X1 + 1) if rows[y][x] == "H"]
    if not hs: return 0
    def near(x, y, pred, r):
        best = 99
        for dy in range(-r, r + 1):
            for dx in range(-r, r + 1):
                xx, yy = x + dx, y + dy
                if 0 <= xx < WD and 0 <= yy < H and pred(rows[yy][xx]): best = min(best, max(abs(dx), abs(dy)))
        return best
    plan = {}
    for x, y in hs:
        if near(x, y, lambda c: c != "H", 12) <= 12:
            dw = near(x, y, lambda c: c == "~", 6); plan[(x, y)] = "n" if dw <= 4 else ("," if (x * 7 + y * 13) % 11 == 0 else ".")
    for (x, y), c in plan.items(): rows[y][x] = c
    return len(plan)
changed = 0
while True:
    n = erode(); changed += n
    if not n: break
# ---- 2. the banks. The strait is the water carved by build_sea_routes: x 264 to 291. A boardwalk runs along each shore, piers reach into it, roads lead inland.
WE, EE = 263, 292
for y in range(456, 545):
    for x in (WE - 2, EE + 2):
        if rows[y][x] in ".,n": rows[y][x] = "P"
we, ee = WE, EE
for i in range(0, 4): rows[500][we + i] = "P"          # west landing (a plain pier for private boats)
for i in range(0, 4): rows[525][ee - i] = "P"          # east pier: Jade South Harbor
for x in range(we - 12, we - 1): rows[500][x] = ":" if rows[500][x] in ".,n" else rows[500][x]
for x in range(ee + 3, ee + 16): rows[525][x] = ":" if rows[525][x] in ".,n" else rows[525][x]
for y in range(505, 526): rows[y][ee + 15] = ":" if rows[y][ee + 15] in ".,n" else rows[y][ee + 15]
W["rows"] = ["".join(r) for r in rows]
hs = range(changed)
# ---- 3. docks
def dock(i, nm, rect, launch, ferry=None):
    d = {"id": i, "name": nm, "rect": rect, "launch": launch}
    if ferry: d["ferry"] = ferry
    upsert(W["docks"], d)
dock("strait_west_landing", "Melos Strait West Landing", [we, 500, we + 3, 500], [we + 5, 500])
dock("jade_south_pier", "Jade South Harbor Pier", [ee - 3, 525, ee, 525], [ee - 5, 525])
for pl in ({"id": "jade_south_harbor", "name": "Jade South Harbor", "rect": [ee - 8, 515, ee + 22, 540]}, {"id": "melos_strait_coast", "name": "The Strait Coast", "rect": [X0, Y0, X1, Y1]}): upsert(W["places"], pl)
if not any(m["id"] == "jade_south_harbor" for m in MJ["markers"]): MJ["markers"].append({"id": "jade_south_harbor", "icon": "anchor", "kind": "port", "major": False})
if "jade_south_harbor" not in MP["towns"]: MP["towns"].append("jade_south_harbor")
# ---- 4. inns, one at each of the three harbors
rows = [list(r) for r in W["rows"]]
def clear_ok(x, y, w, h): return all(0 <= xx < WD and 0 <= yy < H and (rows[yy][xx] in ".,n" or rows[yy][xx] in TREES) for yy in range(y - 1, y + h + 1) for xx in range(x - 1, x + w + 1)) and not any(b["x"] - 2 <= x + w and x - 2 <= b["x"] + b["w"] and b["y"] - 2 <= y + h and y - 2 <= b["y"] + b["h"] for b in W["buildings"] if b["id"] not in ("jade_coast_inn", "silver_anchor_inn", "melos_harbor_inn")) and not any(d["rect"][0] - 2 <= x + w and x - 2 <= d["rect"][2] and d["rect"][1] - 2 <= y + h and y - 2 <= d["rect"][3] for d in W["docks"])
def site(cx, cy, w=5, h=4, d=14):
    for _, x, y in sorted((abs(dx) + abs(dy), cx + dx, cy + dy) for dy in range(-d, d + 1) for dx in range(-d, d + 1)):
        if clear_ok(x, y, w, h): return x, y
    raise SystemExit(("no site", cx, cy))
W["buildings"] = [b for b in W["buildings"] if b["id"] not in ("jade_coast_inn", "silver_anchor_inn", "melos_harbor_inn")]
INNS = (("jade_coast_inn", "Jade Coast Inn", ee + 4, 521, "Jade South Harbor", "A salt-weathered inn of pale timber and jade-green shutters, steps from the pier. Hot baths, a long common table and rooms with a view of the strait.", "Fifty gold a night buys a bed, breakfast and a warm bath.", "sign_inn_jade"),
        ("silver_anchor_inn", "Silver Anchor Inn", 262, 144, "Platinum Harbor", "A tall white inn with a silver anchor hanging over the door. Merchants and ferry passengers fill the lower room all day.", "Fifty gold a night, with a quiet room above the water.", "sign_inn_silver_anchor"),
        ("melos_harbor_inn", "Melos Harbor Inn", 394, 702, "Melos Harbor", "A broad, lamplit inn beside the Melos pier, popular with sailors and with anyone arriving late.", "Fifty gold a night. The innkeeper keeps a lamp in the window until the last ferry is in.", "sign_inn_melos"))
PJ["signs"] = [s for s in PJ["signs"] if not s["id"].startswith("sign_inn_")]
for bid, nm, cx, cy, hb, desc, price, sid in INNS:
    x, y = site(cx, cy); b = {"id": bid, "name": nm, "kind": "hall", "look": "lodge", "x": x, "y": y, "w": 5, "h": 4, "roof": "#4a6a5a" if "jade" in bid else "#6a7a9a" if "silver" in bid else "#7a5a4a", "door": [x + 2, y + 4], "keeper": nm + " keeper", "lines": [desc, price]}
    W["buildings"].append(b)
    for yy in range(y - 1, y + 5):
        for xx in range(x - 1, x + 6): rows[yy][xx] = "." if (rows[yy][xx] in ",." or rows[yy][xx] in TREES) else rows[yy][xx]
    sx, sy = x + 2, y + 5
    while rows[sy][sx] not in ".,n:" and sy < y + 9: sy += 1
    upsert(PJ["signs"], {"id": sid, "x": sx + 1, "y": sy, "title": nm + " (a night)", "fee": 50, "restore": True, "cure": True, "toast": f"A night at the {nm} restores you fully. 50 gold.", "lines": [desc, "You sleep well, and wake to the sound of gulls."]})
W["rows"] = ["".join(r) for r in rows]
# ---- 5. the three-way ferry (and the existing island ferries stay as they are)
D = {d["id"]: d for d in W["docks"]}
FARE = {("jade_south_pier", "platinum_pier"): 20, ("platinum_pier", "melos_harbor_pier"): 25, ("jade_south_pier", "melos_harbor_pier"): 30}
for a, b in list(FARE):
    for s, t in ((a, b), (b, a)):
        f = D[s].setdefault("ferry", {"to": []}); f["to"] = [x for x in f["to"] if x != t] + [t]; f.setdefault("fares", {})[t] = FARE[(a, b)]; f.setdefault("labels", {})[t] = "Three Kingdoms Ferry"
save("data/world.json", W); save("data/platinum.json", PJ); save("data/worldmap.json", MJ); save("data/maps.json", MP)
print("open south built", len(hs), "tiles changed")
