"""Builds data/world.json for the CODEMARK slice (Emberwell, Wayfarers' Rest, Saltby).

The map is plain text rows so it stays readable in Git diffs.
Legend:
  .  grass        ,  dark grass     :  road        P  plaza stone
  ~  water        =  bridge         s  tilled soil
  T  tree (woodcutting)   R  rock (mining)   W  wheat (farming)
Buildings, NPCs, spawns and points of interest live in their own lists,
so the game draws them on top of the terrain.

Run:  python3 tools/build_world.py
"""
import json, random, pathlib

W, H = 64, 44
random.seed(7)
g = [["." for _ in range(W)] for _ in range(H)]

def rect(x0, y0, x1, y1, ch):
    for y in range(y0, y1 + 1):
        for x in range(x0, x1 + 1):
            if 0 <= x < W and 0 <= y < H:
                g[y][x] = ch

# dark grass patches in the wilds
for _ in range(60):
    x, y = random.randrange(37, W), random.randrange(H)
    rect(x, y, x + random.randint(1, 3), y + random.randint(0, 2), ",")

# river with bridge
for y in range(H):
    wob = 1 if (y // 5) % 2 else 0
    rect(33 + wob, y, 35 + wob, y, "~")
rect(33, 20, 36, 22, "=")

# roads
rect(8, 21, 60, 21, ":")
rect(18, 4, 18, 21, ":")
rect(18, 21, 18, 34, ":")
rect(14, 18, 22, 24, "P")

# wheat fields north of town
rect(7, 4, 15, 9, "s")
rect(21, 4, 29, 9, "s")
for y in range(5, 9):
    for x in list(range(8, 15)) + list(range(22, 29)):
        g[y][x] = "W"

# border forest
for y in range(H):
    for x in range(W):
        edge = min(x, y, W - 1 - x, H - 1 - y)
        if edge < 2 and g[y][x] in ".,":
            g[y][x] = "T"

# western grove and southern woods
for _ in range(70):
    x, y = random.randrange(2, 6), random.randrange(10, 40)
    if g[y][x] == ".": g[y][x] = "T"
for _ in range(80):
    x, y = random.randrange(3, 31), random.randrange(35, 42)
    if g[y][x] == "." and abs(x - 18) > 1: g[y][x] = "T"

# scattered wild trees
for _ in range(60):
    x, y = random.randrange(38, 61), random.randrange(3, 41)
    if g[y][x] in ".," and abs(y - 21) > 2 and not (54 <= x <= 61 and 17 <= y <= 25):
        g[y][x] = "T"

# copper rocks: two outcrops
for (cx, cy, n) in [(45, 34, 16), (48, 7, 14)]:
    for _ in range(n):
        x, y = cx + random.randint(-4, 4), cy + random.randint(-3, 3)
        if g[y][x] in ".,": g[y][x] = "R"

# clear the shrine yard
rect(54, 17, 61, 25, ".")
rect(55, 21, 60, 21, ":")

buildings = [
    {"id": "tavern",  "name": "The Gilded Flagon", "kind": "tavern",  "x": 8,  "y": 13, "w": 5, "h": 4, "roof": "#7a2e2a", "door": [10, 17]},
    {"id": "store",   "name": "Mara's Goods",      "kind": "store",   "x": 24, "y": 13, "w": 5, "h": 4, "roof": "#2f5d6b", "door": [26, 17]},
    {"id": "brewery", "name": "Old Brewery",       "kind": "brewery", "x": 8,  "y": 25, "w": 5, "h": 4, "roof": "#5b4a2f", "door": [10, 29]},
    {"id": "home",    "name": "Your Hall",         "kind": "home",    "x": 24, "y": 25, "w": 4, "h": 3, "roof": "#3e4a35", "door": [25, 28]},
]
for b in buildings:  # keep footprints clear of resources
    rect(b["x"], b["y"], b["x"] + b["w"] - 1, b["y"] + b["h"] - 1, ".")

# ---- Emberwell Update: the road continues east to Wayfarers' Rest (a camp). ----
# The original 64x44 map above is kept exactly as generated; the new area is
# appended on the right using its own random seed so existing terrain never shifts.
EXT = 16
rnd = random.Random(11)
for row in g:
    row.extend("." * EXT)
W += EXT
rect(62, 19, 63, 23, ".")            # open a gap in the old border hedge
rect(61, 21, W - 3, 21, ":")         # road keeps going east
for y in range(H):                    # new border forest on the right, top and bottom
    for x in range(64, W):
        if min(x, y, W - 1 - x, H - 1 - y) < 2:
            g[y][x] = "T"
for _ in range(34):                   # trees around the camp, clear of the clearing
    x, y = rnd.randrange(64, W - 2), rnd.randrange(3, H - 3)
    if g[y][x] == "." and not (64 <= x <= 77 and 15 <= y <= 27):
        g[y][x] = "T"
rect(64, 15, 77, 27, ".")
rect(61, 21, W - 3, 21, ":")
rect(67, 20, 71, 22, "P")            # stone ring around the fire
camp_tents = [
    {"x": 65, "y": 17, "w": 3, "h": 2, "color": "#7a3f2a"},
    {"x": 72, "y": 17, "w": 3, "h": 2, "color": "#3f5a7a"},
]
for t in camp_tents:
    rect(t["x"], t["y"], t["x"] + t["w"] - 1, t["y"] + t["h"] - 1, ".")

# ---- Saltby Update: the road continues east to the harbor town of Saltby. ----
# Same rule as before: everything built so far is untouched; this strip is appended
# with its own seed so existing terrain never shifts.
EXT2 = 32
rnd2 = random.Random(13)
OLD_W = W
for row in g:
    row.extend("." * EXT2)
W += EXT2
rect(OLD_W - 2, 19, OLD_W - 1, 23, ".")   # open the old right-hand border forest by the road
for y in range(H):
    for x in range(OLD_W, W):
        if min(y, H - 1 - y) < 2:
            g[y][x] = "T"
for _ in range(60):                         # inland trees and a few rocks west of the town
    x, y = rnd2.randrange(OLD_W, 100), rnd2.randrange(3, H - 3)
    if g[y][x] == "." and abs(y - 21) > 2:
        g[y][x] = "T" if rnd2.random() < 0.85 else "R"
rect(104, 2, W - 1, H - 3, "~")           # the sea
rect(102, 2, 103, H - 3, ".")             # sandy shore
rect(OLD_W - 3, 21, 101, 21, ":")          # road east
rect(94, 9, 94, 33, ":")                   # harbor road north to south
rect(90, 18, 98, 24, "P")                  # market plaza
rect(103, 21, 109, 21, "=")                # pier into the sea
rect(84, 9, 102, 33, ".")                  # keep the town clear of trees
rect(OLD_W - 3, 21, 101, 21, ":")
rect(94, 9, 94, 33, ":")
rect(90, 18, 98, 24, "P")
rect(103, 21, 109, 21, "=")
saltby_buildings = [
    {"id": "saltby_market", "name": "Saltby Market", "kind": "shop", "x": 85, "y": 14, "w": 5, "h": 4, "roof": "#2f6b5d", "door": [87, 18]},
    {"id": "saltby_fish", "name": "Calderon's Fish Market", "kind": "shop", "x": 90, "y": 14, "w": 4, "h": 4, "roof": "#3f7a86", "door": [91, 18]},
    {"id": "wayfinders", "name": "The Wayfinders' Lodge", "kind": "hall", "x": 95, "y": 14, "w": 4, "h": 4, "roof": "#6b5a2f", "door": [96, 18],
     "keeper": "Ines Calloway", "lines": ["The Wayfinders chart roads other people fear. Membership comes later, once the map has more than one road on it.", "Wren used to hold the ledger on that wall. Nobody has moved it."]},
    {"id": "saltby_tavern", "name": "The Briny Cup", "kind": "shop", "x": 99, "y": 14, "w": 5, "h": 4, "roof": "#6b3a5d", "door": [101, 18]},
    {"id": "twinfangs", "name": "Twin Fangs Hall", "kind": "hall", "x": 86, "y": 25, "w": 5, "h": 4, "roof": "#7a2f3f", "door": [88, 29],
     "keeper": "Kaia Marlowe", "lines": ["Dual blades hang on every wall. Nobody here will spar with you yet. Come back when you can hold a blade.", "Guild lessons arrive in a later update."]},
    {"id": "harborwatch", "name": "Harbor Watch", "kind": "hall", "x": 96, "y": 25, "w": 4, "h": 3, "roof": "#3f4a6b", "door": [97, 28],
     "keeper": "Tamsin Wells", "lines": ["A ledger of boats in and out. One page is dated last week and has a torn corner.", "A guard's cot, a kettle, and a map with the smugglers' routes crossed out in three colors."]},
]
for b in saltby_buildings:
    rect(b["x"], b["y"], b["x"] + b["w"] - 1, b["y"] + b["h"] - 1, ".")
buildings += saltby_buildings

world = {
    "name": "Emberwell Vale",
    "region": "Frontier",
    "tile": 32,
    "width": W,
    "height": H,
    "spawn": [18, 21],
    "rows": ["".join(r) for r in g],
    "buildings": buildings,
    "pois": [
        {"id": "shrine", "name": "Shrine of the First Mark", "x": 58, "y": 20, "w": 2, "h": 2},
    ],
    "fires": [[69, 22]],
    "tents": camp_tents,
    "places": [
        {"id": "emberwell", "name": "Emberwell", "rect": [6, 3, 31, 33]},
        {"id": "camp", "name": "Wayfarers' Rest", "rect": [64, 15, 77, 27]},
        {"id": "saltby", "name": "Saltby", "rect": [84, 9, 108, 33]},
    ],
    "lamps": [[13, 19], [23, 19], [13, 23], [23, 23], [10, 18], [26, 18], [11, 29], [26, 28], [90, 19], [98, 19], [90, 23], [98, 23], [87, 19], [101, 19], [102, 21], [91, 19], [96, 19], [88, 30], [97, 29]],
    "spawns": [
        {"enemy": "slime", "rect": [40, 11, 58, 31], "max": 7},
        {"enemy": "slime", "rect": [80, 26, 92, 38], "max": 3},
    ],
}
out = pathlib.Path(__file__).resolve().parent.parent / "data" / "world.json"
out.write_text(json.dumps(world, indent=1))
print("wrote", out)
