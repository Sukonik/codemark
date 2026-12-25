#!/usr/bin/env python3
"""v0.45.4 Kingdom 9: Jade Highlands wildlife, space for the sixteen, the southern jungle and the Ninja Village (DRAFT). Run AFTER build_k9_island.py. Idempotent.
- The island grows south: the Orchid Coast widens, a jungle belt is added with two L-shaped trails (an entrance at each end), a stone glade and a Hidden Stone, and beyond it the Ninja Village (Kagemori).
- Sixteen estate sites are staked out (data/platinum.json); the last two border the two jungle entrances.
- Island wildlife: six huntable animals and four watch-only animals (photographed for the Wildlife Collection).
Inspirations are named in docs only. All names are DRAFT. Player text: no em dashes."""
import json, pathlib, copy, random, math
R = pathlib.Path(__file__).resolve().parent.parent
load = lambda p: json.loads((R / p).read_text()); save = lambda p, o, ind=1: (R / p).write_text(json.dumps(o, indent=ind, ensure_ascii=False) + "\n")
def upsert(lst, o, key="id"):
    for i, x in enumerate(lst):
        if x.get(key) == o[key]: lst[i] = o; return
    lst.append(o)
rng = random.Random(9046)
WJ = load("data/world.json"); rows = [list(r) for r in WJ["rows"]]
def inE(x, y, cx, cy, rx, ry): return ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1
ELL = {"orchid": (244, 246, 33, 15), "jungle": (244, 268, 37, 15), "village": (244, 286, 29, 8)}
# 1. the sea grows south
for y in range(248, 299):
    for x in range(198, 290): rows[y][x] = "~"
# 2. land: where the new ellipses are, rebuild the ground (old roads, plazas and the pier stay)
KEEP = set(":P=")
def land_at(x, y): return any(inE(x, y, *e) for e in ELL.values()) or (rows[y][x] != "~" and rows[y][x] != "H")
OLDLAND = {(x, y) for y in range(226, 252) for x in range(204, 282) if WJ["rows"][y][x] not in "~H"}
def zone(x, y):
    if inE(x, y, *ELL["village"]): return "village"
    if inE(x, y, *ELL["jungle"]) and y >= 254: return "jungle"
    return "orchid"
def edge(x, y):
    for e, k in ((ELL["village"], 0.86), (ELL["jungle"], 0.9), (ELL["orchid"], 0.9)):
        if inE(x, y, *e) and not inE(x, y, e[0], e[1], e[2] * k, e[3] * k): 
            others = [oe for oe in ELL.values() if oe != e and inE(x, y, *oe, ) and inE(x, y, oe[0], oe[1], oe[2] * 0.9, oe[3] * 0.9)]
            if not others: return True
    return False
cells = [(x, y) for y in range(232, 298) for x in range(204, 284) if any(inE(x, y, *e) for e in ELL.values())]
JT = ["C", "D", "E", "F", "I"]
for x, y in cells:
    old = rows[y][x]
    if old in KEEP: continue
    z = zone(x, y)
    if edge(x, y): rows[y][x] = "n"; continue
    if z == "orchid":
        if (x, y) in OLDLAND and old not in "~": 
            if old in "n.,": rows[y][x] = old
            continue
        r = rng.random(); rows[y][x] = "g" if r < 0.05 else "\u03c8" if r < 0.08 else "\u03c6" if r < 0.1 else "n" if (y > 252) else "."
    elif z == "jungle":
        r = rng.random(); rows[y][x] = "J" if r < 0.2 else rng.choice(JT) if r < 0.88 else "j"
    else:
        r = rng.random(); rows[y][x] = "\u00df" if r < 0.1 else "a" if r < 0.15 else "," if r < 0.5 else "."
# the old southern beach inside the widened orchid land: make it grass with a few palms
for y in range(236, 262):
    for x in range(208, 280):
        if rows[y][x] == "n" and inE(x, y, *ELL["orchid"]) and inE(x, y, 244, 246, 33 * 0.86, 15 * 0.78): rows[y][x] = "g" if rng.random() < 0.06 else "."
def fill(x0, y0, x1, y1, ch):
    for y in range(y0, y1 + 1):
        for x in range(x0, x1 + 1): rows[y][x] = ch
# 3. the two L-shaped trails, the stone glade, the corridor behind the Hidden Stone
fill(224, 252, 225, 260, "j"); fill(224, 259, 242, 260, "j")      # west entrance, down, then east (an L)
fill(263, 252, 264, 260, "j"); fill(249, 259, 264, 260, "j")      # east entrance, down, then west (an L)
fill(243, 257, 248, 263, "j")                                     # the stone glade where both trails meet
for x in range(240, 252): rows[264][x] = "J"                      # a wall of thick jungle on the glade's south side
rows[264][245] = ":"                                              # the Hidden Stone stands here (a stone sprite, solid until pushed)
fill(245, 265, 245, 271, ":"); fill(245, 272, 247, 272, ":"); fill(247, 273, 247, 283, ":")   # the path beyond: open air, a jog, then on to the village
for y in range(252, 254):
    for x in (224, 225, 263, 264): rows[y][x] = "."            # the two entrances sit on open ground
# 4. the village
fill(236, 284, 254, 289, "P")
# cliffs, not beaches, along the jungle: the only way to the village is through the jungle and the Hidden Stone
for y in range(254, 284):
    for x in range(204, 284):
        if rows[y][x] == "n" and not (222 <= x <= 266 and y >= 282): rows[y][x] = "H"
WJ["rows"] = ["".join(r) for r in rows]
VB = [
 {"id": "nv_hall", "name": "Kunai Guild Hall", "kind": "hall", "look": "pagoda", "x": 228, "y": 280, "w": 7, "h": 4, "roof": "#2a2a3a", "keeper": "The Kunai Guild", "lines": ["A dark-timbered hall with a roof like folded wings. The door is open but you did not see anyone open it.", "A plain board: The Kunai Guild. Visitors are watched, politely."]},
 {"id": "nv_tea", "name": "Shadowleaf Tea House", "kind": "shop", "look": "teahouse", "x": 236, "y": 280, "w": 5, "h": 4, "roof": "#3a5a4a", "keeper": "Shadowleaf Tea House", "lines": ["A small tea house with paper screens. The tea inside is very good and very quiet."]},
 {"id": "nv_elder", "name": "The Elder's House", "kind": "hall", "look": "machiya", "x": 250, "y": 280, "w": 5, "h": 4, "roof": "#4a3a2a", "keeper": "The Elder", "lines": ["A narrow house with a perfect little garden of raked sand. Someone has raked it very recently."]},
 {"id": "nv_dojo", "name": "The Training Yard", "kind": "hall", "look": "sandgarden", "x": 256, "y": 280, "w": 6, "h": 4, "roof": "#3a3a4a", "keeper": "The Training Yard", "lines": ["A raked yard with wooden posts, scarred with a thousand tiny cuts. Targets hang in the shade."]}]
for b in VB:
    b["door"] = [b["x"] + b["w"] // 2, b["y"] + b["h"]]; upsert(WJ["buildings"], b)
    r = WJ["rows"]
    for yy in range(b["y"], b["y"] + b["h"] + 1):
        row = list(r[yy])
        for xx in range(b["x"] - 1, b["x"] + b["w"] + 1): row[xx] = "P" if yy == b["y"] + b["h"] else "."
        r[yy] = "".join(row)
# 5. places and the sea zone
for p in ({"id": "pt_orchid", "name": "Southern Orchid Coast", "rect": [210, 221, 278, 262]}, {"id": "pt_jungle", "name": "The Southern Jungle", "rect": [207, 255, 281, 279]}, {"id": "pt_ninja", "name": "Kagemori Village", "rect": [224, 279, 266, 295]}):
    upsert(WJ["places"], p)
WJ["places"] = [p for p in WJ["places"]]
isl = next(p for p in WJ["places"] if p["id"] == "platinum"); isl["rect"] = [205, 118, 281, 296]
# 6. sixteen estate sites. Pads are 10 wide and 7 tall, cleared and edged, joined to the nearest road.
MEMBERS = [("01", "jon_timber", "Jon Timber", "central", "Timberlake Grand Manor", 5, [120, 180]), ("02", "sean_carnival", "Sean Carnival", "harbor", "Carnival Grand Palace", 8, [200, 300]),
 ("03", "pat_fishman", "Pat Fishman", "orchid", "Fishman Bay Resort", 6, [130, 200]), ("04", "gene_bowman", "Gene Bowman", "highlands", "Bowman Highland Estate", 4, [90, 140]),
 ("05", "nako_gold", "Nako Gold", "moonwater", "Goldhaven Grand Estate", 6, [180, 260]), ("06", "hank_bushman", "Hank Bushman", "plains", "Bushman Wilderness Lodge", 4, [85, 130]),
 ("07", "harold_scoot", "Harold Scoot", "emerald", "Thunderwave Palace", 7, [160, 240]), ("08", "benji_goldman", "Benji Goldman", "moonwater", "Goldsound Villa", 4, [100, 160]),
 ("09", "willow_moonvale", "Willow Moonvale", "highlands", "Moonvale Sanctuary", 3, [80, 120]), ("10", "amy_zandy", "Amy Zandy", "central", "Velvet Theatre Palace", 6, [150, 220]),
 ("11", "dia_valentine", "Dia Valentine", "harbor", "Diamond Court Estate", 6, [160, 240]), ("12", "alice_lucky", "Alice Lucky", "central", "Lucky Gold Palace", 7, [170, 250]),
 ("13", "ruby_rose", "Ruby Rose", "emerald", "Ruby Crown Villa", 5, [120, 180]), ("14", "jade_ash", "Jade Ash", "orchid", "Emerald Caribbean Palace", 5, [130, 200]),
 ("15", "ashley_luna", "Ashley Luna", "orchid", "Moonlight Caribbean Estate", 4, [110, 175]), ("16", "shani_lee", "Shani Lee", "orchid", "Golden Orchid Palace", 5, [150, 225])]
DR = {"harbor": [224, 146, 266, 158], "central": [246, 158, 270, 194], "highlands": [210, 158, 242, 190], "moonwater": [231, 190, 268, 222], "plains": [205, 192, 232, 232], "emerald": [266, 160, 280, 206], "orchid": [210, 224, 278, 250]}
PW, PH = 10, 7
rows = [list(r) for r in WJ["rows"]]
BUILD = {(x, y) for b in WJ["buildings"] for y in range(b["y"] - 1, b["y"] + b["h"] + 2) for x in range(b["x"] - 1, b["x"] + b["w"] + 1)}
GOOD = set(".,n") | set(WJ["treeChars"].keys())
def ok_pad(x0, y0):
    for y in range(y0, y0 + PH + 1):
        for x in range(x0, x0 + PW):
            if rows[y][x] not in GOOD or (x, y) in BUILD: return False
    return True
sites = {}
FORCED = {"15": (215, 244), "16": (264, 244)}
def place(mid, x0, y0):
    sites[mid] = [x0, y0, x0 + PW - 1, y0 + PH - 1]
    for y in range(y0, y0 + PH):
        for x in range(x0, x0 + PW): rows[y][x] = "."
    for x in range(x0, x0 + PW): rows[y0 + PH][x] = ","      # a low front garden edge
for mid, *_ in MEMBERS:
    if mid in FORCED: place(mid, *FORCED[mid])
for mid, pid, nm, dist, manor, staff, gold in MEMBERS:
    if mid in sites: continue
    r = DR[dist]; best = None; bs = -1
    for MIND in (14, 12, 10, 8):
      if best: break
      bs = -1
      for y0 in range(r[1], r[3] - PH, 2):
          for x0 in range(r[0], r[2] - PW, 2):
              if not ok_pad(x0, y0): continue
              cx, cy = x0 + PW / 2, y0 + PH / 2
              d = min([math.hypot(cx - (s[0] + PW / 2), cy - (s[1] + PH / 2)) for s in sites.values()] + [40])
              if d >= MIND and d > bs: bs, best = d, (x0, y0)
    assert best, f"no site for {mid} in {dist}"
    place(mid, *best)
# join each pad to the nearest road with a path of road tiles (through trees if need be)
road = {(x, y) for y in range(118, 297) for x in range(204, 282) if rows[y][x] in ":P="}
def connect(mid):
    x0, y0, x1, y1 = sites[mid]; start = (x0 + PW // 2, y1 + 1)
    seenp = {start: None}; q = [start]
    while q:
        cur = q.pop(0)
        if cur in road: break
        for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            nx, ny = cur[0] + dx, cur[1] + dy
            if (nx, ny) in seenp or not (204 <= nx <= 282 and 118 <= ny <= 296): continue
            if rows[ny][nx] in "~H" or (nx, ny) in BUILD: continue
            seenp[(nx, ny)] = cur; q.append((nx, ny))
    else: raise SystemExit("no way for " + mid)
    p = cur
    while p is not None:
        if p not in road and rows[p[1]][p[0]] not in "P=": rows[p[1]][p[0]] = ":"
        p = seenp[p]
    return start
SIGNS = []
for mid, pid, nm, dist, manor, staff, gold in MEMBERS:
    st = connect(mid); x0, y0, x1, y1 = sites[mid]
    SIGNS.append({"id": "sign_site_" + mid, "x": x0 + PW - 1, "y": y1 + 1, "title": f"Estate site {mid} of 16", "lines": ["Red cord and four stakes mark out a large plot. A carved board: Platinum Society estate site " + mid + ". Surveyors have been and gone.", "Nothing is built here yet. Whoever will live here has not arrived."]})
# 7. the Hidden Stone and the jungle signs
SIGNS.append({"id": "sign_jungle_w", "x": 223, "y": 252, "title": "The Southern Jungle", "lines": ["A weathered board: The Southern Jungle. The trail bends. Keep to it.", "Someone has scratched underneath: it ends somewhere. Look closer."]})
SIGNS.append({"id": "sign_jungle_e", "x": 265, "y": 252, "title": "The Southern Jungle", "lines": ["A weathered board: The Southern Jungle. The trail bends. Keep to it.", "Someone has scratched underneath: the other trail has the same joke."]})
SIGNS.append({"id": "sign_village", "x": 249, "y": 285, "title": "Kagemori Village", "lines": ["A small board at the village edge: Kagemori. Quiet feet.", "You did not hear anyone behind you. You are fairly sure someone is there."]})
WJ["rows"] = ["".join(r) for r in rows]
upsert(WJ["places"], {"id": "pt_ninja", "name": "Kagemori Village", "rect": [224, 279, 266, 295]})
SZ = load("data/seazones.json")
for z in SZ["zones"]:
    if z["id"] == "sz_shared_sea": z["rect"] = [198, 108, 289, 298]
save("data/seazones.json", SZ)
PL = {"_note": "v0.45.4 (DRAFT). Kingdom 9 planning data. The sixteen Platinum Society estate sites are staked out and empty; the members, manors, staff and gold per day are proposed and are built in later slices. Names are our own proposals. Edit here, not in code.",
 "sites": [{"id": mid, "member": pid, "name": nm, "district": dist, "manor": manor, "staff": staff, "gold": gold, "rect": sites[mid], "built": False, "proposed": True} for mid, pid, nm, dist, manor, staff, gold in MEMBERS],
 "signs": SIGNS,
 "stones": [{"id": "hidden_stone", "x": 245, "y": 264, "flag": "k9StoneMoved", "toast": "The stone grinds aside. A path runs on into the jungle.", "hint": "A grey stone sits in the wall of jungle, too neat to be an accident. Behind it, faintly, you can see a path."}],
 "jungle": {"entrances": [{"id": "west", "x": 224, "y": 252, "estate": "15"}, {"id": "east", "x": 263, "y": 252, "estate": "16"}], "glade": [243, 257, 248, 263], "village": [224, 279, 266, 295]}}
save("data/platinum.json", PL); save("data/world.json", WJ)
BZ = load("data/businesses.json"); BZ["shops"]["nv_tea"] = {"keeper": "Shadowleaf Tea House", "greeting": "Quiet tea for quiet people.", "buys": ["tea_leaves"], "sells": [{"id": "buy_green_tea_nv", "name": "Green tea", "price": 16, "give": {"green_tea": 1}}], "proposed": True}; save("data/businesses.json", BZ)
print("sites:", {k: v for k, v in sites.items()})
