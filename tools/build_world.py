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
# Rest & Land Update: Saltby is wider (the sea moved 12 tiles east) so buildings have room.
EXT2 = 44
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
SEA = 118
rect(SEA, 2, W - 1, H - 3, "~")           # the sea
rect(SEA - 2, 2, SEA - 1, H - 3, ".")     # sandy shore
rect(81, 9, SEA - 3, 33, ".")             # keep the town clear of trees
rect(OLD_W - 3, 21, SEA - 3, 21, ":")      # road east
rect(94, 9, 94, 33, ":")                   # harbor road north to south
rect(90, 18, 98, 24, "P")                  # market plaza
rect(SEA - 1, 21, SEA + 6, 21, "=")        # pier into the sea
saltby_buildings = [
    {"id": "saltby_market", "name": "Saltby Market", "kind": "shop", "x": 82, "y": 14, "w": 5, "h": 4, "roof": "#2f6b5d", "door": [84, 18]},
    {"id": "saltby_fish", "name": "Calderon's Fish Market", "kind": "shop", "x": 89, "y": 14, "w": 4, "h": 4, "roof": "#3f7a86", "door": [90, 18]},
    {"id": "wayfinders", "name": "The Wayfinders' Lodge", "kind": "guild", "guild": "wayfinders", "x": 96, "y": 14, "w": 4, "h": 4, "roof": "#6b5a2f", "door": [97, 18],
     "keeper": "Ines Calloway", "lines": ["The Wayfinders chart roads other people fear. Three roads on the map is enough for a charter.", "Wren used to hold the ledger on that wall. Nobody has moved it."]},
    {"id": "saltby_tavern", "name": "The Briny Cup", "kind": "shop", "x": 103, "y": 14, "w": 5, "h": 4, "roof": "#6b3a5d", "door": [105, 18]},
    {"id": "saltby_baths", "name": "Tidewater Baths", "kind": "shop", "x": 111, "y": 14, "w": 4, "h": 3, "roof": "#3f7a7a", "door": [112, 17]},
    {"id": "twinfangs", "name": "Twin Fangs Hall", "kind": "guild", "guild": "twinfangs", "x": 83, "y": 26, "w": 5, "h": 4, "roof": "#7a2f3f", "door": [85, 30],
     "keeper": "Kaia Marlowe", "lines": ["Dual blades hang on every wall. Kaia sizes up every visitor before saying hello.", "Fast, dirty fighting learned on the docks. Sign the book and mind the floor, it is slippery."]},
    {"id": "harborwatch", "name": "Harbor Watch", "kind": "shop", "x": 98, "y": 26, "w": 4, "h": 3, "roof": "#3f4a6b", "door": [99, 29],
     "keeper": "Tamsin Wells"},
    {"id": "saltby_forge", "name": "Tidewell Forge", "kind": "blacksmith", "x": 90, "y": 26, "w": 4, "h": 3, "roof": "#5a3a2f", "door": [91, 29]},
    {"id": "rochefort", "name": "Rochefort Warehouse", "kind": "hall", "x": 105, "y": 26, "w": 4, "h": 3, "roof": "#5a4a3a", "door": [106, 29],
     "keeper": "Bastien Rochefort", "lines": ["My deed for this warehouse is older than the dock records. Nobody has ever made that argument stick.", "I sell lots to people who plan to stay. Look for the signposts, or open your Construction menu inside Saltby.", "No charter needed here. I answer to nobody's guild."]},
]
for b in saltby_buildings:
    rect(b["x"], b["y"], b["x"] + b["w"] - 1, b["y"] + b["h"] - 1, ".")
buildings += saltby_buildings

# ---- Cairn Update: the hills road runs south from Saltby to the mining town of Cairn. ----
# Rows are appended at the bottom (the map grows taller, never reshaped), with its own seed.
# New cliff tile 'H' (solid, no resource) walls the hills in so only the road and the town are open.
# Rest & Land Update: the town bowl is wider (x 70 to 118) so buildings have room.
EXT3 = 34
rnd3 = random.Random(17)
OLD_H = H
for _ in range(EXT3):
    g.append(["H"] * W)
H += EXT3
def clear(x0, y0, x1, y1, ch="."):
    for y in range(y0, y1 + 1):
        for x in range(x0, x1 + 1):
            g[y][x] = ch
clear(92, OLD_H - 2, 96, OLD_H + 6, ".")      # open the old southern border forest at the road
clear(88, OLD_H + 7, 100, OLD_H + 9, ".")
clear(70, 50, 118, 74, ".")                    # the town bowl
for y in range(OLD_H + 10, 50):                # the hills road narrows and winds
    off = 2 if (y // 4) % 2 else -1
    clear(93 + off - 1, y, 93 + off + 2, y, ".")
for y in range(34, OLD_H + 10):
    g[y][94] = ":"
for y in range(OLD_H + 10, 50):
    off = 2 if (y // 4) % 2 else -1
    clear(93 + off, y, 93 + off + 1, y, ":")
    if (y // 4) % 2 != ((y - 1) // 4) % 2:
        clear(93 - 1, y, 93 + 2, y, ":")
for _ in range(30):                             # rock outcrops flank the road
    x, y = rnd3.randrange(88, 102), rnd3.randrange(OLD_H + 2, 50)
    if g[y][x] == ".": g[y][x] = "R"
rect(94, 50, 94, 73, ":")                       # main street
rect(70, 61, 118, 61, ":")                      # cross street
rect(89, 57, 99, 65, "P")                       # town plaza
cairn_buildings = [
    {"id": "cairn_stonebound", "name": "The Stonebound", "kind": "guild", "guild": "stonebound", "x": 72, "y": 52, "w": 5, "h": 4, "roof": "#5a5f66", "door": [74, 56],
     "keeper": "Orrin Slate", "lines": ["Stone, mortar and a ledger of every plot in Cairn. The Stonebound build roads, houses and bridges.", "A scale model of the Emberwell bridge sits on the table. Orrin built the real one."]},
    {"id": "cairn_yard", "name": "Stonebound Yard", "kind": "shop", "x": 79, "y": 52, "w": 4, "h": 4, "roof": "#7a6a4a", "door": [80, 56]},
    {"id": "cairn_inn", "name": "The Deep Seam Inn", "kind": "shop", "x": 85, "y": 52, "w": 5, "h": 4, "roof": "#7a4a2f", "door": [87, 56]},
    {"id": "cairn_redaxe", "name": "The Red Axe", "kind": "guild", "guild": "redaxe", "x": 97, "y": 52, "w": 5, "h": 4, "roof": "#8a2f2a", "door": [99, 56],
     "keeper": "Tova Grimsdottir", "lines": ["Axes everywhere, from felling axes to a cracked miner's pick with a red handle. Nobody touches the one over the door.", "Tova says it felled a Gloomwild beast with one swing. The scar on the doorframe is the evidence."]},
    {"id": "cairn_canteen", "name": "Copperpot Canteen", "kind": "shop", "x": 104, "y": 52, "w": 5, "h": 4, "roof": "#b86a2a", "door": [106, 56]},
    {"id": "cairn_dorm", "name": "Stonebound Dormitory", "kind": "shop", "x": 111, "y": 52, "w": 5, "h": 4, "roof": "#5a5f66", "door": [113, 56]},
    {"id": "cairn_tools", "name": "Second Edge Tools", "kind": "shop", "x": 76, "y": 67, "w": 4, "h": 4, "roof": "#3f5a6b", "door": [77, 71]},
    {"id": "cairn_hive", "name": "Kettering Hives", "kind": "shop", "x": 83, "y": 67, "w": 4, "h": 4, "roof": "#c9a02a", "door": [84, 71]},
    {"id": "cairn_forge", "name": "Deepfire Forge", "kind": "blacksmith", "x": 89, "y": 67, "w": 4, "h": 4, "roof": "#5a2f2a", "door": [90, 71]},
    {"id": "cairn_shafthouse", "name": "Mine Gate", "kind": "hall", "x": 97, "y": 67, "w": 5, "h": 4, "roof": "#4a4a52", "door": [99, 71],
     "keeper": "Edric Stone", "lines": ["The lower seams are sealed. Gorran braces the upper tunnels every dawn, and nobody goes below on his word alone.", "A board lists the shifts. One line in Esther Flint's hand says: ask about the old seam."]},
]
for b in cairn_buildings:
    rect(b["x"], b["y"], b["x"] + b["w"] - 1, b["y"] + b["h"] - 1, ".")
buildings += cairn_buildings
for _ in range(40):                             # the copper seam: rocks to mine below the town
    x, y = rnd3.randrange(76, 114), rnd3.randrange(73, 75)
    g[y][x] = "R"

# ---- v0.10: the open sea, three islands, the pier and the sea monsters' homes ----
# The map grows east only (columns are appended, nothing existing moves), with its own seed.
EXT4 = 76
rnd4 = random.Random(23)
OLD_W4 = W
for y, row in enumerate(g):
    row.extend("T" * EXT4 if (min(y, H - 1 - y) < 2) else "~" * EXT4)
W += EXT4
rect(OLD_W4 - 6, 44, OLD_W4 - 1, H - 3, "H")           # keep the Cairn cliffs closed where the new sea opens beside them
for y in range(42, 44):
    for x in range(OLD_W4, W):
        g[y][x] = "~"                                    # the border forest rows below Saltby become open water too
rect(117, 21, 131, 21, "=")                             # the pier is longer now: it reaches out to open water

def island(cx, cy, rx, ry, seed):
    r = random.Random(seed)
    for y in range(cy - ry - 2, cy + ry + 3):
        for x in range(cx - rx - 2, cx + rx + 3):
            d = ((x - cx) / (rx + 0.5)) ** 2 + ((y - cy) / (ry + 0.5)) ** 2 + r.uniform(-0.08, 0.08)
            if d <= 0.64: g[y][x] = "." if r.random() < 0.8 else ","
            elif d <= 1.0: g[y][x] = "n"                 # sand ring
    return

island(150, 12, 9, 6, 31)      # Isla Brisa
island(176, 28, 8, 5, 32)      # Cayo Coral
island(152, 56, 13, 9, 33)     # Port Marisol
for cx, cy, rx, ry, k in [(150, 12, 8, 5, 3), (176, 28, 7, 4, 4), (152, 56, 12, 8, 6)]:   # palms and a few rocks, kept off the middle
    for _ in range(k * 6):
        x, y = cx + rnd4.randint(-rx, rx), cy + rnd4.randint(-ry, ry)
        if g[y][x] in ".," and abs(x - cx) + abs(y - cy) > 4 and rnd4.random() < 0.9:
            g[y][x] = "T" if rnd4.random() < 0.8 else "R"
rect(184, 3, 197, 9, "H")                                # the sea cave's cliff
rect(134, 56, 140, 56, "=")                              # Port Marisol's own dock
marisol_buildings = [
    {"id": "marisol_inn", "name": "The Low Tide Inn", "kind": "shop", "x": 143, "y": 51, "w": 5, "h": 4, "roof": "#2f7a8a", "door": [145, 55]},
    {"id": "riddim_hall", "name": "Riddim Hall", "kind": "guild", "guild": "ska_bards", "x": 150, "y": 51, "w": 6, "h": 4, "roof": "#c9402a", "door": [152, 55],
     "keeper": "Maribel Riddim", "lines": ["Horns, guitars and a washboard hang on every wall. The floor is worn smooth from dancing.", "A sign says: Ska is the sound of everybody being allowed to be late, together."]},
    {"id": "marisol_forge", "name": "Saltglass Smithy", "kind": "blacksmith", "x": 157, "y": 51, "w": 4, "h": 4, "roof": "#6a3a2f", "door": [158, 55]},
    {"id": "brisa_stage", "name": "Brisa Bandstand", "kind": "hall", "x": 147, "y": 8, "w": 5, "h": 4, "roof": "#d9a933", "door": [149, 12],
     "keeper": "Sunny Pellegrin", "lines": ["A little island with a big stage. Coconut shells hang from the rafters as chimes.", "Sunny plays here every morning, and every afternoon when the tide lets her."]},
    {"id": "coral_hut", "name": "Tobias's Tide Hut", "kind": "hall", "x": 173, "y": 25, "w": 4, "h": 3, "roof": "#5a6a5a", "door": [174, 28],
     "keeper": "Tobias Brine", "lines": ["Lobster pots, an old accordion, and a lamp that has not gone out in nine years.", "A note: 'If the sea goes quiet, stay in. The quiet is not for you.'"]},
]
for b in marisol_buildings:
    rect(b["x"], b["y"], b["x"] + b["w"] - 1, b["y"] + b["h"] - 1, ".")
buildings += marisol_buildings
SEA_CHESTS = [   # four per island, away from doors, people and plots
    {"id": "ch_brisa_1", "x": 143, "y": 12}, {"id": "ch_brisa_2", "x": 156, "y": 10}, {"id": "ch_brisa_3", "x": 152, "y": 16}, {"id": "ch_brisa_4", "x": 145, "y": 15},
    {"id": "ch_coral_1", "x": 170, "y": 29}, {"id": "ch_coral_2", "x": 182, "y": 27}, {"id": "ch_coral_3", "x": 177, "y": 31}, {"id": "ch_coral_4", "x": 178, "y": 25},
    {"id": "ch_marisol_1", "x": 150, "y": 49}, {"id": "ch_marisol_2", "x": 145, "y": 60}, {"id": "ch_marisol_3", "x": 162, "y": 57}, {"id": "ch_marisol_4", "x": 157, "y": 62},
]
for c in SEA_CHESTS: rect(c["x"], c["y"], c["x"], c["y"], ".")
rect(139, 56, 141, 56, "=")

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
        {"id": "sunken_ship", "name": "The Sunken Ship", "x": 181, "y": 58, "w": 6, "h": 3, "water": True},
    ],
    "caves": [{"id": "serpent_cave", "name": "The Sea Cave", "x": 188, "y": 8, "w": 2, "h": 2, "mouth": [189, 11]}, {"id": "troll_cave", "name": "The Troll's Cave", "x": 90, "y": 45, "w": 2, "h": 2, "mouth": [92, 46]}],
    "chests": [   # two per town, away from doors, people and plots (tools/test_spacing.mjs checks it)
        {"id": "ch_emberwell_1", "x": 11, "y": 10}, {"id": "ch_emberwell_2", "x": 22, "y": 28},
        {"id": "ch_saltby_1", "x": 84, "y": 12}, {"id": "ch_saltby_2", "x": 105, "y": 24},
        {"id": "ch_cairn_1", "x": 73, "y": 59}, {"id": "ch_cairn_2", "x": 115, "y": 63},
        *SEA_CHESTS,
    ],
    "caches": [   # romance quest search spots; each is far from doors, people, plots and chests (tools/test_spacing.mjs checks it)
        {"id": "cache_tova", "name": "Mine rubble", "x": 102, "y": 72},
        {"id": "cache_orrin", "name": "Old hillside site", "x": 72, "y": 71},
        {"id": "cache_ines", "name": "Harbor overlook post", "x": 116, "y": 12},
        {"id": "cache_kaia", "name": "East dock edge", "x": 116, "y": 22},
    ],
    "fires": [[69, 22]],
    "tents": camp_tents,
    "places": [
        {"id": "emberwell", "name": "Emberwell", "rect": [6, 3, 31, 33]},
        {"id": "camp", "name": "Wayfarers' Rest", "rect": [64, 15, 77, 27]},
        {"id": "saltby", "name": "Saltby", "rect": [81, 9, 117, 33]},
        {"id": "cairn", "name": "Cairn", "rect": [70, 50, 118, 74]},
        {"id": "isla_brisa", "name": "Isla Brisa", "rect": [139, 5, 161, 19]},
        {"id": "cayo_coral", "name": "Cayo Coral", "rect": [166, 22, 186, 34]},
        {"id": "port_marisol", "name": "Port Marisol", "rect": [137, 46, 167, 66]},
    ],
    "docks": [   # where you can board or land a boat. launch is the open-water tile you set out from.
        {"id": "saltby_pier", "name": "Saltby Pier", "rect": [117, 21, 131, 21], "launch": [133, 21]},
        {"id": "marisol_dock", "name": "Port Marisol Dock", "rect": [134, 56, 140, 56], "launch": [133, 56]},
    ],
    "sea": {
        "serpent_cave": {"x": 188, "y": 8, "w": 2, "h": 2, "mouth": [189, 11]},
        "sunken_ship": {"x": 181, "y": 58, "w": 6, "h": 3, "center": [184, 60]},
        "lagoon": [162, 34, 190, 46],
    },
    "lamps": [[13, 19], [23, 19], [13, 23], [23, 23], [10, 18], [26, 18], [11, 29], [26, 28], [90, 19], [98, 19], [90, 23], [98, 23], [84, 19], [90, 19], [97, 19], [105, 19], [112, 18], [85, 31], [99, 30], [106, 30], [114, 21], [94, 34], [94, 51], [74, 57], [80, 57], [87, 57], [99, 57], [106, 57], [113, 57], [88, 57], [100, 57], [77, 72], [84, 72], [99, 72]],
    "spawns": [
        {"enemy": "slime", "rect": [40, 11, 58, 31], "max": 7},
        {"enemy": "orange_slime", "rect": [92, 37, 96, 43], "max": 3, "roam": 3},   # the hills road; they sometimes wander further
        {"enemy": "troll", "rect": [92, 36, 96, 49], "max": 1, "night": True, "cave": "troll_cave"},
        # the sea (v0.10): spawns happen on water only, and only while you are sailing nearby
        {"enemy": "foamy", "rect": [125, 3, 198, 74], "max": 6, "sea": True},
        {"enemy": "sea_serpent", "rect": [175, 4, 198, 24], "max": 1, "sea": True, "night": True, "dusk": 18, "cave": "serpent_cave"},
        {"enemy": "mermaid", "rect": [162, 34, 190, 46], "max": 3, "sea": True},
        {"enemy": "kraken", "rect": [172, 50, 196, 70], "max": 1, "sea": True, "kraken": True, "ship": "sunken_ship"},   # out at sunset and at night, never in a village
    ],
}
out = pathlib.Path(__file__).resolve().parent.parent / "data" / "world.json"
out.write_text(json.dumps(world, indent=1))
print("wrote", out)
