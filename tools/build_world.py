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
NORTH_H = 40                                     # v0.21.6.1: rows above row 0 (y = -40 .. -1) for Teahaven's own territory. Old coordinates never move.
north = [["T"] * 200 for _ in range(NORTH_H)]
class Grid(list):                                # g[-1] is the row just above row 0, so existing code can write north of the old map
    def __getitem__(self, i):
        if isinstance(i, int) and -NORTH_H <= i < 0: return north[NORTH_H + i]
        return super().__getitem__(i)
g = Grid([["." for _ in range(W)] for _ in range(H)])

def rect(x0, y0, x1, y1, ch):
    for y in range(y0, y1 + 1):
        for x in range(x0, x1 + 1):
            if 0 <= x < W and -NORTH_H <= y < H:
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
    {"id": "brewers_hall", "name": "The Brewers' Hall", "kind": "guild", "guild": "brewers_hall", "x": 14, "y": 25, "w": 4, "h": 4, "roof": "#8a5a2a", "door": [15, 29],
     "keeper": "Gwen Barleycote", "lines": ["Barrels stacked to the rafters, each one chalked with a tavern's name. Every licensed tavern buys through this hall.", "Your brewery can join. Gwen says the first thing you learn is that patience is an ingredient.", "A map of every tavern the hall supplies hangs by the door. Emberwell is where the pins started, and where the Frontier first heard about the black seal."]},
    {"id": "home",    "name": "Your Hall",         "kind": "home",    "x": 24, "y": 25, "w": 4, "h": 3, "roof": "#3e4a35", "door": [25, 28]},
]
# ---- v0.13.1: the bakery and the named smiths, along the south of Emberwell (kept clear of the brewery door and its path) ----
buildings += [
    {"id": "bakery",       "name": "The Rising Loaf Bakery", "kind": "shop",       "x": 8,  "y": 35, "w": 5, "h": 3, "roof": "#a0683a", "door": [10, 38]},
    {"id": "glens_smithy", "name": "Glen's Smithy",          "kind": "shop",       "x": 13, "y": 35, "w": 4, "h": 3, "roof": "#5a3a2f", "door": [14, 38]},
    {"id": "sams_weapons", "name": "Sam's Weapons",          "kind": "blacksmith", "x": 20, "y": 35, "w": 4, "h": 3, "roof": "#6a2f2f", "door": [21, 38]},
    {"id": "igors_armor",  "name": "Igor's Armor",           "kind": "blacksmith", "x": 26, "y": 35, "w": 4, "h": 3, "roof": "#3f4a5a", "door": [27, 38]},
]
for _b in buildings[-4:]:
    rect(_b["door"][0] - 1, _b["door"][1], _b["door"][0] + 1, _b["door"][1] + 2, ".")   # a clear doorstep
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
    # v0.21.8: the Boathouse, next to the pier (the boatyard used to be a tab in the pier menu only)
    {"id": "saltby_boathouse", "name": "Saltby Boathouse", "kind": "shop", "look": "boathouse", "x": 109, "y": 22, "w": 6, "h": 3, "roof": "#3f6a8a", "door": [111, 25],
     "keeper": "Nils Ottar", "lines": ["A plank shed on stilts with a boat door wide enough for a ship. Hulls in every stage of becoming boats lean on the racks.", "Nils builds bigger boats here from the materials you bring. The pier is just next door."]},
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
    {"id": "marisol_stables", "name": "The Paso Paddock", "kind": "shop", "x": 151, "y": 58, "w": 5, "h": 4, "roof": "#9a5a2a", "door": [153, 62],
     "keeper": "Elena Marisol Ortiz", "lines": ["A sunny paddock with a whitewashed barn. Paso horses prance in the ring, and the cattle horses doze in the shade."]},
    {"id": "marisol_inn", "name": "The Low Tide Inn", "kind": "shop", "x": 143, "y": 51, "w": 5, "h": 4, "roof": "#2f7a8a", "door": [145, 55]},
    {"id": "riddim_hall", "name": "Riddim Hall", "kind": "guild", "guild": "ska_bards", "x": 150, "y": 51, "w": 6, "h": 4, "roof": "#c9402a", "door": [152, 55],
     "keeper": "Maribel Riddim", "lines": ["Horns, guitars and a washboard hang on every wall. The floor is worn smooth from dancing.", "A sign says: Ska is the sound of everybody being allowed to be late, together."]},
    {"id": "quiet_door", "name": "The Quiet Door", "kind": "guild", "guild": "quietknives", "x": 146, "y": 58, "w": 5, "h": 4, "roof": "#3a3a52", "door": [148, 62],
     "keeper": "Odessa Moreau", "lines": ["There is no sign. The door is oiled, so it never creaks. Somebody always knows you are there.", "Duelists, bodyguards and, some say, assassins. The Quiet Knives deny the last part, politely.", "Some of their clients came back from Lyceria with stewards who stood too still. Odessa keeps a list of those names. DRAFT."]},
    {"id": "marisol_forge", "name": "Saltglass Smithy", "kind": "blacksmith", "x": 157, "y": 51, "w": 4, "h": 4, "roof": "#6a3a2f", "door": [158, 55]},
    {"id": "brisa_stage", "name": "Brisa Bandstand", "kind": "hall", "x": 147, "y": 8, "w": 5, "h": 4, "roof": "#d9a933", "door": [149, 12],
     "keeper": "Sunny Pellegrin", "lines": ["A little island with a big stage. Coconut shells hang from the rafters as chimes.", "Sunny plays here every morning, and every afternoon when the tide lets her."]},
    {"id": "coral_hut", "name": "Tobias's Tide Hut", "kind": "hall", "x": 173, "y": 25, "w": 4, "h": 3, "roof": "#5a6a5a", "door": [174, 28],
     "keeper": "Tobias Brine", "lines": ["Lobster pots, an old accordion, and a lamp that has not gone out in nine years.", "A note: 'If the sea goes quiet, stay in. The quiet is not for you.'"]},
    # v0.22.2: boathouses of other shapes in every sea-access town (5 standard boats each, plus 2 unique local ones)
    {"id": "marisol_boathouse", "name": "Marisol Slipway", "kind": "shop", "look": "slipway", "x": 159, "y": 59, "w": 4, "h": 3, "roof": "#a8323a", "door": [160, 62],
     "keeper": "Cassia Veyra", "lines": ["A little slipway with a hull on a cradle and a tide table chalked on the wall."]},
    {"id": "brisa_boathouse", "name": "Brisa Dock Shed", "kind": "shop", "look": "dockshed", "x": 154, "y": 12, "w": 5, "h": 3, "roof": "#3aa0a8", "door": [156, 15],
     "keeper": "Ilario Brisa", "lines": ["A long low shed hung with painted ribbons. Every boat here has been named by a bard."]},
    {"id": "coral_boathouse", "name": "Coral Rope Loft", "kind": "shop", "look": "ropeloft", "x": 180, "y": 27, "w": 5, "h": 3, "roof": "#d8c070", "door": [182, 30],
     "keeper": "Pua Kalani", "lines": ["Thatch, rope and one outrigger hung from the ridge. The loft smells of tar and mango."]},
    {"id": "gateway_boathouse", "name": "Gateway Quay House", "kind": "shop", "look": "quayhouse", "x": 107, "y": 161, "w": 5, "h": 3, "roof": "#6a6a74", "door": [109, 164],
     "keeper": "Orrin Dacre", "lines": ["A stone quay house with a toll board. Aldermark inspects every hull that leaves its river."]},
]
for b in marisol_buildings:
    rect(b["x"], b["y"], b["x"] + b["w"] - 1, b["y"] + b["h"] - 1, ".")
buildings += marisol_buildings

# v0.22.3: Porto Arsenale, the shipwright island: Venice canals and bridges with a Roman forum, an arcaded arsenal and a regatta arena.
AR = [133, 24, 157, 43]
rect(AR[0], AR[1], AR[2], AR[3], "n")
rect(AR[0] + 1, AR[1] + 1, AR[2] - 1, AR[3] - 1, ".")
rect(145, 27, 146, 43, "~")                       # the Grand Canal, open to the south sea
rect(135, 33, 155, 34, "~")                       # the cross canal
for _bx, _by, _bw, _bh in [(145, 30, 2, 1), (145, 37, 2, 1), (139, 33, 1, 2), (151, 33, 1, 2)]: rect(_bx, _by, _bx + _bw - 1, _by + _bh - 1, "=")
rect(136, 26, 143, 31, "P")                       # the Forum plaza
AR_BUILDINGS = [
    {"id": "arsenale_forum", "name": "Forum of the Shipwrights", "kind": "hall", "look": "forum", "x": 135, "y": 25, "w": 7, "h": 4, "roof": "#b8503a", "door": [138, 29],
     "keeper": "Livia Corsini (DRAFT)", "lines": ["Columns and a pediment, and in front of them a plaza where shipwrights argue about keels.", "Porto Arsenale was laid out like a lagoon city with a Roman forum stuck on the front. Nobody has ever agreed which half came first."]},
    {"id": "arsenale_yard", "name": "The Corsair Arsenal", "kind": "shop", "look": "arsenal", "x": 148, "y": 25, "w": 8, "h": 4, "roof": "#2f4a6a", "door": [152, 29],
     "keeper": "Zara Quillon (DRAFT)", "boat": "fleet"},
    {"id": "arsenale_rialto", "name": "Rialto Chandlery", "kind": "shop", "look": "quayhouse", "x": 135, "y": 36, "w": 5, "h": 3, "roof": "#8a6a3a", "door": [137, 39],
     "keeper": "Tiberio Marin (DRAFT)"},
    {"id": "arsenale_arena", "name": "Regatta Arena", "kind": "hall", "look": "quayhouse", "x": 149, "y": 36, "w": 6, "h": 3, "roof": "#a8322a", "door": [151, 39],
     "keeper": "Livia Corsini (DRAFT)", "lines": ["A round stone arena built for boat races. Every spring the canals are the track and the whole island is the crowd.", "Pirates are welcome to race. They are not welcome to win by cannon."]},
]
for b in AR_BUILDINGS:
    rect(b["x"], b["y"], b["x"] + b["w"] - 1, b["y"] + b["h"] - 1, ".")
buildings += AR_BUILDINGS
SEA_CHESTS = [   # four per island, away from doors, people and plots
    {"id": "ch_brisa_1", "x": 143, "y": 12}, {"id": "ch_brisa_2", "x": 156, "y": 10}, {"id": "ch_brisa_3", "x": 152, "y": 16}, {"id": "ch_brisa_4", "x": 145, "y": 15},
    {"id": "ch_coral_1", "x": 170, "y": 29}, {"id": "ch_coral_2", "x": 171, "y": 25}, {"id": "ch_coral_3", "x": 177, "y": 31}, {"id": "ch_coral_4", "x": 178, "y": 25},
    {"id": "ch_marisol_1", "x": 150, "y": 49}, {"id": "ch_marisol_2", "x": 153, "y": 65}, {"id": "ch_marisol_3", "x": 162, "y": 57}, {"id": "ch_marisol_4", "x": 157, "y": 62},
]
for c in SEA_CHESTS: rect(c["x"], c["y"], c["x"], c["y"], ".")
rect(139, 56, 141, 56, "=")

# ---- v0.11 The Gloomwild: the Rot, south of Cairn, through the Mine Gate road ----
# Rows are appended at the bottom (the map grows taller, never reshaped), with its own seed.
# New tiles: j jungle floor, k dark Deep Rot floor, J jungle tree, V vine wall, B canopy bush. All three plants drop logs.
import math
EXT5 = 70
rnd5 = random.Random(29)
OLD_H5 = H
for _ in range(EXT5):
    g.append(["H"] * W)
H += EXT5
GX0, GY0, GX1, GY1 = 34, 80, 160, 143          # the jungle bowl
EDGE_END = 100                                    # rows above are the Edge, below the Deep Rot
rect(GX0, GY0, GX1, GY1, "j")
clear(92, 75, 96, 79, ".")                       # open the Cairn cliffs where the road leaves town
road = set()
for y in range(74, EDGE_END + 1):
    road.update([(94, y), (95, y)])
for y in range(EDGE_END + 1, 141):                # the Gate road winds south through the Deep Rot
    cx = 94 + int(round(6 * math.sin(y / 7.0)))
    road.update([(cx, y), (cx + 1, y)])
camps = [("gloom_edge_camp", "Edge Camp", [88, 82, 100, 89], (94, 86)), ("gloom_deep_camp", "Deep Camp", [88, 116, 100, 123], (94, 119))]
shrines5 = [
    {"id": "ms_frost", "name": "Frost Mark Shrine", "x": 52, "y": 108, "spell": "red.iceshot", "tint": "#9fd8ff"},
    {"id": "ms_tide", "name": "Tide Mark Shrine", "x": 136, "y": 108, "spell": "red.waterbarrier", "tint": "#5fc8c0"},
    {"id": "ms_storm", "name": "Storm Mark Shrine", "x": 52, "y": 134, "spell": "red.thunderclap", "tint": "#ffe46a"},
    {"id": "ms_steel", "name": "Steel Mark Shrine", "x": 140, "y": 134, "spell": "red.steelclaw", "tint": "#c9d2da"},
]
caves5 = [   # [id, name, x, y, mouth]  caves sit in the cliff wall; the mouth is the open floor tile in front
    ("fang_den", "The Fang Den", 32, 98, (34, 99)),
    ("bear_hollow", "Bear Hollow", 161, 98, (160, 99)),
    ("canopy_crag", "Canopy Crag", 66, 78, (67, 80)),
    ("glade_gate", "Glade Gate", 32, 124, (34, 125)),
    ("mossback_rock", "Mossback Rock", 161, 126, (160, 127)),
    ("silk_hollow", "Silk Hollow", 92, 144, (93, 143)),
]
GLOOM_CHESTS = [
    {"id": "ch_gloom_1", "x": 60, "y": 86}, {"id": "ch_gloom_2", "x": 128, "y": 90}, {"id": "ch_gloom_3", "x": 76, "y": 106}, {"id": "ch_gloom_4", "x": 114, "y": 104},
    {"id": "ch_gloom_5", "x": 58, "y": 122}, {"id": "ch_gloom_6", "x": 130, "y": 122}, {"id": "ch_gloom_7", "x": 74, "y": 138}, {"id": "ch_gloom_8", "x": 116, "y": 138},
]
GLOOM_BOXES = [(40, 86), (154, 137)]
ARENA = [62, 124, 78, 136]                          # the Rot Mother's hollow, a cleared dark clearing in the Deep Rot
gloom_huts = [   # two simple huts (hammock, outdoor spring) with torches. yard = the safe clearing around each.
    {"id": "gloom_outpost", "name": "The Research Outpost", "kind": "shop", "x": 104, "y": 90, "w": 5, "h": 4, "roof": "#5c6b3a", "door": [106, 94], "yard": [101, 87, 111, 97]},
    {"id": "gloom_hut", "name": "Fern's Hut", "kind": "shop", "x": 101, "y": 128, "w": 5, "h": 4, "roof": "#3f6b55", "door": [103, 132], "yard": [98, 125, 108, 135]},
]
HUT_LAMPS = [[104, 95], [108, 95], [101, 133], [105, 133], [99, 131]]
HUT_FIRES = [[110, 93], [107, 134]]
keep = set()                                       # tiles that must stay open: spots, camps, trails
def keep_rect(x0, y0, x1, y1):
    for y in range(y0, y1 + 1):
        for x in range(x0, x1 + 1): keep.add((x, y))
for c in camps: keep_rect(*c[2])
keep_rect(*ARENA)
for hb in gloom_huts: keep_rect(*hb["yard"])
for c in GLOOM_CHESTS: keep_rect(c["x"] - 1, c["y"] - 1, c["x"] + 1, c["y"] + 1)
for (bx, by) in GLOOM_BOXES: keep_rect(bx - 1, by - 1, bx + 1, by + 1)
for sh in shrines5: keep_rect(sh["x"] - 2, sh["y"] - 2, sh["x"] + 3, sh["y"] + 3)
for (_i, _n, cx, cy, m) in caves5: keep_rect(m[0] - 1, m[1] - 1, m[0] + 1, m[1] + 1)
def trail(a, b):                                   # a 2 wide, slightly bent path so nothing is walled in
    (x0, y0), (x1, y1) = a, b
    x, y = x0, y0
    while (x, y) != (x1, y1):
        if abs(x1 - x) > abs(y1 - y) or (abs(x1 - x) == abs(y1 - y) and rnd5.random() < 0.5): x += 1 if x1 > x else -1
        else: y += 1 if y1 > y else -1
        for dx in (0, 1):
            for dy in (0, 1): keep.add((x + dx, y + dy))
hubs = [(94, 98), (94, 112), (94, 128)]
trail((104, 96), (96, 96)); trail((103, 134), (97, 134)); trail((79, 130), (94, 128))   # the huts open onto the Gate road
for c in GLOOM_CHESTS: trail((c["x"], c["y"]), min(hubs, key=lambda h: abs(h[0] - c["x"]) + abs(h[1] - c["y"])))
for (bx, by) in GLOOM_BOXES: trail((bx, by), min(hubs, key=lambda h: abs(h[0] - bx) + abs(h[1] - by)))
for sh in shrines5: trail((sh["x"] + 1, sh["y"] + 3), min(hubs, key=lambda h: abs(h[0] - sh["x"]) + abs(h[1] - sh["y"])))
for (_i, _n, cx, cy, m) in caves5: trail(m, min(hubs + [(94, 84)], key=lambda h: abs(h[0] - m[0]) + abs(h[1] - m[1])))
for y in range(GY0, GY1 + 1):                     # plants and dark floor
    for x in range(GX0, GX1 + 1):
        if (x, y) in keep or (x, y) in road: continue
        deep = y > EDGE_END
        r = rnd5.random()
        # plants are real sprites (each one is a draw), so the density is kept modest; the Deep Rot gets its gloom from a darker floor tile (k) instead
        if r < (0.17 if deep else 0.11): g[y][x] = "J"
        elif r < (0.20 if deep else 0.13): g[y][x] = "V"
        elif r < (0.26 if deep else 0.18): g[y][x] = "B"
        elif r < 0.42: g[y][x] = "k" if deep else ","
        elif deep: g[y][x] = "k"
for (x, y) in road: g[y][x] = ":"
rect(*ARENA, "k")
for hb in gloom_huts:
    x0, y0, x1, y1 = hb["yard"]; rect(x0, y0, x1, y1, "j")
    rect(hb["x"], hb["y"], hb["x"] + hb["w"] - 1, hb["y"] + hb["h"] - 1, ".")
buildings += [{k: v for k, v in hb.items() if k != "yard"} for hb in gloom_huts]
for c in camps:
    x0, y0, x1, y1 = c[2]; rect(x0, y0, x1, y1, "j"); rect(x0 + 5, y0 + 2, x0 + 7, y0 + 4, "P")
    camp_tents.append({"x": x0 + 1, "y": y0 + 1, "w": 3, "h": 2, "color": "#3f5a43"}); camp_tents.append({"x": x1 - 3, "y": y0 + 1, "w": 3, "h": 2, "color": "#5a3f2a"})
for (_i, _n, cx, cy, m) in caves5: rect(m[0], m[1], m[0], m[1], "j")
for (cx, cy, n) in [(62, 104, 8), (118, 130, 8), (96, 108, 6)]:   # buzzstone seams (the Gloomwilds mining bonus)
    for _ in range(n):
        x, y = cx + rnd5.randint(-3, 3), cy + rnd5.randint(-2, 2)
        if (x, y) not in keep and (x, y) not in road and g[y][x] in "j,kJVB": g[y][x] = "R"
for c in GLOOM_CHESTS: rect(c["x"], c["y"], c["x"], c["y"], "j")
for (bx, by) in GLOOM_BOXES: rect(bx, by, bx, by, "j")
for sh in shrines5: rect(sh["x"], sh["y"], sh["x"] + 1, sh["y"] + 1, "j")


# ---- v0.11.4 The Gate and the sea road: the Gate road leaves the Rot and ends at the Aldermark Gateway; a river from the sea runs to its dock ----
EXT6 = 32
for _ in range(EXT6):
    g.append(["H"] * W)
H += EXT6
GATE = [84, 150, 112, 177]                        # the gateway: a safe, walled town where the Gate road ends
rect(174, 75, 177, 166, "~")                      # the Gate river, cut through the jungle's eastern cliffs (the sea road)
rect(113, 164, 177, 166, "~")
rect(GATE[0], GATE[1], GATE[2], GATE[3], ".")
rect(99, 141, 100, 153, ":")                      # the Gate road comes out of the Rot and into the gateway
rect(90, 154, 106, 170, "P")                      # plaza
rect(100, 154, 100, 170, ":")
rect(109, 165, 112, 165, "=")                     # the gateway dock
gate_buildings = [
    {"id": "gateway_inn", "name": "The Last Lantern", "kind": "shop", "x": 86, "y": 156, "w": 5, "h": 4, "roof": "#8a5a2f", "door": [88, 160]},
    {"id": "gateway_forge", "name": "Gatehouse Armory", "kind": "blacksmith", "x": 104, "y": 156, "w": 4, "h": 4, "roof": "#4a4f5a", "door": [105, 160]},
    {"id": "tidelove_blades", "name": "Tidelove Blades", "kind": "blacksmith", "x": 94, "y": 156, "w": 4, "h": 4, "roof": "#1f4a7a", "door": [95, 160]},
    {"id": "aldermark_gate", "name": "The Aldermark Gate", "kind": "hall", "x": 92, "y": 171, "w": 16, "h": 4, "roof": "#6a6f7a", "door": [100, 175],
     "keeper": "Captain Marguerite Voss", "lines": ["Beyond this gate lies Aldermark, the first kingdom. The gate is closed for now. To be continued.", "The road went quiet the day the Rot Mother woke. Whoever calms her will be the first through when it opens."], "openFlag": "aldermarkOpen", "openLines": ["The gate stands open. Go through, and mind the king's road: it runs south to Fort Dunmore.", "House {house} is on the rolls now. In Aldermark, that is worth more than a sword."]},
]
for b in gate_buildings: rect(b["x"], b["y"], b["x"] + b["w"] - 1, b["y"] + b["h"] - 1, ".")
buildings += gate_buildings
GATE_LAMPS = [[88, 161], [93, 160], [106, 161], [96, 166], [104, 166], [99, 154], [101, 154], [97, 174], [103, 174]]
GATE_FIRES = [[100, 158]]


# ---- v0.12 The Gate Opens: the Marches, a settled border country beyond the Aldermark Gate, and Fort Dunmore ----
EXT12 = 44
for _ in range(EXT12):
    g.append(["H"] * W)
H += EXT12                                        # the map is now 224 rows tall
MARCH = [58, 178, 150, 222]                       # the Marches: calm, settled, mostly open farmland
rect(MARCH[0], MARCH[1], MARCH[2], MARCH[3], ".")
rect(84, 177, 112, 177, ".")                      # the gate yard (the gate barrier sits on this row)
rect(99, 175, 100, 205, ":")                      # the king's road runs south from the gate to Fort Dunmore
rect(60, 204, 148, 205, ":")
rect(67, 203, 67, 203, ":")                      # the Archive path                      # and a cross road runs east and west past the fort
FORT = [78, 196, 122, 220]                        # Fort Dunmore, the border fort town
rect(FORT[0], FORT[1], FORT[2], FORT[3], ".")
rect(90, 198, 110, 214, "P")                      # fort square
rect(99, 175, 100, 214, ":")
mrng = random.Random(12)                          # a separate generator, so nothing earlier in the map moves
for _ in range(260):                              # a scatter of trees and some rocks, away from roads and the fort
    x, y = mrng.randint(MARCH[0] + 1, MARCH[2] - 1), mrng.randint(MARCH[1] + 6, MARCH[3] - 1)
    if FORT[0] - 2 <= x <= FORT[2] + 2 and FORT[1] - 2 <= y <= FORT[3] + 2: continue
    if 97 <= x <= 102 or 203 <= y <= 206: continue
    g[y][x] = "T" if mrng.random() < 0.8 else "R"
march_buildings = [
    {"id": "dunmore_inn", "name": "The Sleepless Hearth", "kind": "shop", "x": 82, "y": 200, "w": 5, "h": 4, "roof": "#7a4a2a", "door": [84, 204]},
    {"id": "dunmore_forge", "name": "Dunmore Forge", "kind": "blacksmith", "x": 112, "y": 200, "w": 4, "h": 4, "roof": "#4a4f5a", "door": [113, 204]},
    {"id": "alder_archive", "name": "The Alder Archive", "kind": "hall", "x": 64, "y": 198, "w": 8, "h": 4, "roof": "#4a5a7a", "door": [67, 202],
     "keeper": "The Alder Archive", "lines": ["A plaque by the door: Every crest ever made is kept within. House Ashcombe, honest keepers. Speak with Benedict Ashcombe outside.", "Your house is entered on the rolls here, in plain ink."]},
    {"id": "dunmore_ward", "name": "The Dunmore Wardhouse", "kind": "hall", "x": 92, "y": 215, "w": 16, "h": 4, "roof": "#5a5f6a", "door": [100, 219],
     "keeper": "Warden Isaura Dunmore", "lines": ["Fort Dunmore holds the border for the king. Welcome to Aldermark.", "My family does not sleep more than an hour a night, so the fort has never once been caught off guard. We do not recommend it.", "The king's road south leads to Kingsreach, the capital. The road is open, and the king receives those the Marches speak well of."]},
]
rect(112, 179, 131, 187, ".")                       # v0.16.3: a cleared lot on the king's road for the Silver Mansion and the vacant Silver Shop
march_buildings.append({"id": "silver_shop", "name": "Silver Shop", "kind": "shop", "x": 123, "y": 180, "w": 5, "h": 4, "roof": "#9aa4b4", "door": [125, 184]})
march_buildings.append({"id": "dog_shop", "name": "Dog Shop", "kind": "shop", "x": 86, "y": 150, "w": 5, "h": 4, "roof": "#8a5a3a", "door": [88, 154]})   # v0.17.1: the Aldermark Dog Shop, north of the Gateway inn
march_buildings.append({"id": "bird_shop", "name": "Bird Shop", "kind": "shop", "x": 101, "y": 150, "w": 5, "h": 4, "roof": "#5a7a8a", "door": [103, 154]})   # v0.18.4: eagles, east of the king's road
march_buildings.append({"id": "cat_shop", "name": "Cat Shop", "kind": "shop", "x": 107, "y": 150, "w": 5, "h": 4, "roof": "#9a6a7a", "door": [109, 154]})   # v0.18.4: cats
for b in march_buildings: rect(b["x"], b["y"], b["x"] + b["w"] - 1, b["y"] + b["h"] - 1, ".")
buildings += march_buildings
MARCH_LAMPS = [[66, 203], [68, 203], [64, 206], [72, 206], [88, 205], [93, 202], [106, 202], [96, 210], [104, 210], [99, 198], [101, 198], [97, 214], [103, 214], [99, 180], [101, 190]]
MARCH_FIRES = [[100, 206]]



# ---- v0.12.6 Paper Design: a ranch, farm fields and two woods in the calm Marches, home to the paper-cut animals ----
frng = random.Random(126)
for x in range(62, 147):                          # clear the scatter trees from the ranch and fields
    for y in range(180, 197):
        if g[y][x] in "TR" and not (97 <= x <= 102): g[y][x] = "."
WOODS = [[58, 207, 76, 221], [124, 207, 149, 221]]
for (x0, y0, x1, y1) in WOODS:
    for y in range(y0, y1 + 1):
        for x in range(x0, x1 + 1):
            if g[y][x] == "." and frng.random() < 0.34: g[y][x] = "T"
# v0.16.4: cleared lots for the Aldermark houses and castles (data/land.json draws the buildings once they are bought)
for _x, _y, _w, _h in [(128, 216, 7, 5), (85, 174, 6, 4), (115, 191, 7, 5), (112, 210, 6, 4), (128, 233, 7, 5), (72, 182, 12, 6), (137, 236, 12, 6), (59, 210, 6, 4)]:
    rect(_x - 1, _y - 1, _x + _w, _y + _h, ".")
ranch_buildings = [
    {"id": "hartfield_barn", "name": "Hartfield Ranch", "kind": "hall", "x": 63, "y": 181, "w": 6, "h": 4, "roof": "#8a4a3a", "door": [65, 185],
     "keeper": "Ranch hand", "lines": ["Hartfield Ranch keeps sheep, cows, horses and goats. Walk up to one on your own land and tend it once a day.", "Own a plot first. The Royal Market in Kingsreach buys wool, milk and the rest."]},
    {"id": "ashcombe_farmhouse", "name": "Ashcombe Fields", "kind": "hall", "x": 106, "y": 181, "w": 5, "h": 4, "roof": "#7a6a3a", "door": [108, 185],
     "keeper": "Farmhand", "lines": ["Hens, roosters, ducks and pigs live in the Ashcombe Fields. Eggs, feathers and the odd truffle, if you own land and come by daily.", "The woods to the south are the Wardwood. Deer, rabbits, foxes, minks and skunks live there, and you may hunt them."]},
]
for b in ranch_buildings: rect(b["x"], b["y"], b["x"] + b["w"] - 1, b["y"] + b["h"] - 1, ".")
buildings += ranch_buildings
FAUNA = [   # animals wander inside these rects (tiles). Farm animals are tended; wild ones can be hunted.
    {"zone": "hartfield", "animal": "sheep", "rect": [64, 188, 94, 196], "max": 5}, {"zone": "hartfield", "animal": "cow", "rect": [64, 188, 94, 196], "max": 4},
    {"zone": "hartfield", "animal": "horse", "rect": [64, 188, 94, 196], "max": 2}, {"zone": "hartfield", "animal": "goat", "rect": [64, 188, 94, 196], "max": 3},
    {"zone": "ashcombe", "animal": "hen", "rect": [108, 188, 146, 196], "max": 6}, {"zone": "ashcombe", "animal": "rooster", "rect": [108, 188, 146, 196], "max": 2},
    {"zone": "ashcombe", "animal": "duck", "rect": [108, 188, 146, 196], "max": 4}, {"zone": "ashcombe", "animal": "pig", "rect": [108, 188, 146, 196], "max": 4},
    {"zone": "wardwood_w", "animal": "deer", "rect": [58, 207, 76, 221], "max": 3}, {"zone": "wardwood_w", "animal": "rabbit", "rect": [58, 207, 76, 221], "max": 5},
    {"zone": "wardwood_w", "animal": "fox", "rect": [58, 207, 76, 221], "max": 2}, {"zone": "wardwood_w", "animal": "mink", "rect": [58, 207, 76, 221], "max": 2},
    {"zone": "wardwood_e", "animal": "deer", "rect": [124, 207, 149, 221], "max": 3}, {"zone": "wardwood_e", "animal": "rabbit", "rect": [124, 207, 149, 221], "max": 5},
    {"zone": "wardwood_e", "animal": "skunk", "rect": [124, 207, 149, 221], "max": 3}, {"zone": "wardwood_e", "animal": "fox", "rect": [124, 207, 149, 221], "max": 2},
]

# ---- v0.12.2 The Capital: Kingsreach (DRAFT name), a walled royal city south of Fort Dunmore, and the road to it ----
EXT13 = 58
for _ in range(EXT13):
    g.append(["H"] * W)
H += EXT13                                        # the map is now 282 rows tall
rect(58, 223, 150, 229, ".")                      # the Marches run on south, toward the city
CAP = [64, 230, 154, 279]                         # Kingsreach, inside its walls
rect(CAP[0], CAP[1], CAP[2], CAP[3], ".")
rect(CAP[0], CAP[1], CAP[2], CAP[1], "H")         # the north wall, with a gate gap at x108 to x111
rect(108, CAP[1], 111, CAP[1], ".")
rect(109, 206, 110, 229, ":")                     # the Kingsreach road, east of the Wardhouse
rect(109, 230, 110, 236, ":")                     # the city gate avenue
rect(92, 236, 126, 278, "P")                      # the market square
rect(109, 230, 110, 236, ":")
cap_buildings = [
    {"id": "kingsreach_inn", "name": "The Crowned Stag", "kind": "shop", "x": 96, "y": 240, "w": 5, "h": 4, "roof": "#7a3a2a", "door": [98, 244]},
    {"id": "kingsreach_forge", "name": "Oathbound Smithy", "kind": "blacksmith", "x": 122, "y": 240, "w": 4, "h": 4, "roof": "#4a4f5a", "door": [123, 244]},
    {"id": "kingsreach_stables", "name": "The Royal Mews", "kind": "shop", "x": 103, "y": 240, "w": 5, "h": 4, "roof": "#5a4a7a", "door": [105, 244],
     "keeper": "Hollis Wren", "lines": ["A long stone mews with brass nameplates over every stall. Four old European lines are kept here, and each one knows its pedigree."]},
    {"id": "kingsreach_market", "name": "The Royal Market", "kind": "shop", "x": 96, "y": 252, "w": 6, "h": 4, "roof": "#8a6a2f", "door": [99, 256]},
    {"id": "oath_hall", "name": "The Oathhall", "kind": "hall", "x": 66, "y": 268, "w": 8, "h": 4, "roof": "#4a5a8a", "door": [69, 272],
     "keeper": "Galen Ashford", "lines": ["The Order of the Oath trains knights who are trusted by Aldermark. Speak with Galen Ashford outside.", "Three trials: the drill, the duel and the oath ward. Then the king knights you himself."]},
    {"id": "silver_edge", "name": "The Silver Edge", "kind": "guild", "guild": "silveredge", "x": 136, "y": 270, "w": 8, "h": 4, "roof": "#8a909a", "door": [139, 274],
     "keeper": "Valeria Stormcrest", "lines": ["The most respected sword school in the seven kingdoms. Duelists train here, and one of them will test you.", "Odette Laine takes the duels. Valeria Stormcrest has never lost one."]},
    {"id": "power_hall", "name": "The Thunderhall", "kind": "guild", "guild": "power_metal_bards", "x": 84, "y": 244, "w": 6, "h": 4, "roof": "#4a2a5a", "door": [86, 248],
     "keeper": "Dagny Ironvoice", "lines": ["The Power Metal Bard Guild plays here. Join, then play Dagny a duet. Rowan Valcrest runs the Silver Lute Tournament from it."]},
    {"id": "valcrest_keep", "name": "The Valcrest Keep", "kind": "hall", "x": 99, "y": 271, "w": 22, "h": 5, "roof": "#5a4a7a", "door": [109, 276],
     "keeper": "King Aldric Valcrest", "lines": ["The king receives those the Marches speak well of. Speak with him in the square when your name is known.", "The Valcrest banner hangs over every door in Kingsreach. Below it, the people go about their day."]},
]
for b in cap_buildings: rect(b["x"], b["y"], b["x"] + b["w"] - 1, b["y"] + b["h"] - 1, ".")
buildings += cap_buildings
CAP_LAMPS = [[68, 273], [71, 273], [138, 275], [141, 275], [108, 232], [111, 232], [108, 238], [111, 238], [97, 246], [124, 246], [100, 258], [104, 262], [114, 262], [98, 270], [121, 270], [109, 268], [92, 252], [126, 252]]
CAP_FIRES = [[109, 250]]

# ---- v0.18.5 The Orchard Road (DRAFT): the road south from Kingsreach to Applewick (DRAFT name) and, later, Lyceria ----
# Rows are inserted BEFORE the dungeon blocks, so the dungeons slide down by OR_ROWS (js/state.js MIGRATIONS shifts any save that was standing inside one).
OR_ROWS = 64
OR_Y0 = H                                         # first Orchard Road row (280)
for _ in range(OR_ROWS):
    g.append(["H"] * W)
H += OR_ROWS
orng = random.Random(1805)                        # its own seed, so nothing older moves
OR = [60, OR_Y0, 148, OR_Y0 + OR_ROWS - 3]         # the open country, x60 to 148, y280 to 341
rect(OR[0], OR[1], OR[2], OR[3], ".")
rect(104, 279, 105, OR_Y0, ":")                    # from the Kingsreach plaza through the south wall onto the road
rect(104, OR[1], 105, OR[3] + 2, ":")             # the Orchard Road itself, straight south to the Lyceria gate
def grove(x0, y0, x1, y1, ch, sx=2, sy=2):        # rows of fruit trees or vines, with walking lanes between
    for y in range(y0, y1 + 1, sy):
        for x in range(x0, x1 + 1, sx): g[y][x] = ch
grove(62, 284, 86, 298, "A", 2, 2)                # the apple orchard
grove(62, 322, 86, 336, "Y", 2, 2)                # the pear orchard
for y in range(284, 299, 3):                      # the vineyard: long rows of vines, a lane between each
    for x in range(124, 147): g[y][x] = "G"
for y in range(322, 331, 3):                      # kiwi vines on trellises
    for x in range(124, 136): g[y][x] = "K"
rect(124, 332, 146, 340, "W")                     # a big single-crop wheat farm
rect(62, 302, 86, 318, ",")                       # the ranch pasture (darker grass); animals live here
APPLE = [86, 296, 123, 324]                        # Applewick, inside the open country
rect(86, 302, 122, 303, "P"); rect(86, 320, 122, 321, "P")      # the paved strips in front of the shop doors
rect(104, 302, 105, 321, ":")
or_buildings = [
    {"id": "applewick_kennel", "name": "Applewick Kennel", "kind": "shop", "x": 88, "y": 298, "w": 5, "h": 4, "roof": "#8a5a3a", "door": [90, 302]},
    {"id": "applewick_cattery", "name": "Applewick Cattery", "kind": "shop", "x": 95, "y": 298, "w": 5, "h": 4, "roof": "#9a6a7a", "door": [97, 302]},
    {"id": "applewick_aviary", "name": "Applewick Aviary", "kind": "shop", "x": 110, "y": 298, "w": 5, "h": 4, "roof": "#5a7a8a", "door": [112, 302]},
    {"id": "applewick_stables", "name": "Applewick Stables", "kind": "shop", "x": 117, "y": 298, "w": 6, "h": 4, "roof": "#7a4a2a", "door": [119, 302]},
    {"id": "red_mansion", "name": "The Red Mansion", "kind": "shop", "x": 91, "y": 326, "w": 7, "h": 4, "roof": "#a83a3a", "door": [94, 330]},
    {"id": "windfall_inn", "name": "The Windfall Inn", "kind": "shop", "x": 88, "y": 316, "w": 6, "h": 4, "roof": "#7a3a2a", "door": [90, 320]},
    {"id": "cider_house", "name": "The Cider House", "kind": "hall", "x": 96, "y": 316, "w": 5, "h": 4, "roof": "#a8742f", "door": [98, 320],
     "keeper": "Tamsin Orchardson", "lines": ["The press runs from the first apple to the last frost. Apples in, cider out.", "Pick apples in the orchard west of the road and bring a basket to the market."]},
    {"id": "applewick_market", "name": "Applewick Farm Market", "kind": "shop", "x": 110, "y": 316, "w": 6, "h": 4, "roof": "#8a6a2f", "door": [112, 320]},
]
for b in or_buildings: rect(b["x"], b["y"], b["x"] + b["w"] - 1, b["y"] + b["h"] - 1, ".")
buildings += or_buildings
for _ in range(240):                              # oak and pine woods, kept off the road, the town, the groves and the fields
    x, y = orng.randint(OR[0] + 1, OR[2] - 1), orng.randint(OR[1] + 2, OR[3] - 1)
    if 100 <= x <= 109: continue
    if 84 <= x <= 124 and 294 <= y <= 324: continue
    if 61 <= x <= 87 and (283 <= y <= 299 or 321 <= y <= 337 or 301 <= y <= 319): continue
    if 123 <= x <= 147 and (283 <= y <= 299 or 321 <= y <= 341): continue
    if g[y][x] == ".": g[y][x] = "T"
# ---- v0.18.6 Applewick rescue sites (DRAFT): the bandit lodge, the rebel camp, the cossack and viking camps, and the Gold Mansion ----
rect(124, 300, 147, 321, ".")                                # the open east meadow: lodge, rebel camp
rect(88, 326, 123, 341, ".")                                 # the open south meadow: cossack and viking camps
for y in range(281, 285):                                    # the Gold Mansion's hunting woods, north-west of the road
    for x in range(84, 100):
        if orng.random() < 0.55 and g[y][x] == ".": g[y][x] = "T"
rect(93, 281, 97, 283, "~")                                  # its own fishing spring
grove(136, 315, 146, 320, "A", 2, 2)                          # the Apple Fort's own orchard, behind the rebel camp
for _ in range(34):                                          # the lodge's hunting grounds: woods on its west and north edges
    x, y = orng.randint(124, 137), orng.randint(300, 321)
    if 125 <= x <= 134 and 303 <= y <= 311: continue
    if x >= 130 and 311 <= y <= 314: continue
    if g[y][x] == ".": g[y][x] = "T"
rect(89, 285, 95, 288, ".")                                  # the mansion's yard
rect(104, 326, 105, OR[3] + 2, ":")                          # the road runs on through the south meadow
OR_LAMPS = [[90, 304], [98, 304], [108, 304], [114, 304], [120, 304], [90, 319], [98, 319], [108, 319], [114, 319], [103, 300], [106, 300], [103, 296], [106, 296], [103, 288], [106, 288], [103, 330], [106, 330]]
OR_FIRES = [[104, 311]]   # v0.20.3: the old camp fires moved out with their bases (data/bases.json)
OR_FAUNA = [
    {"zone": "orchard_ranch", "animal": "cow", "rect": [62, 303, 86, 317], "max": 4}, {"zone": "orchard_ranch", "animal": "horse", "rect": [62, 303, 86, 317], "max": 4},
    {"zone": "orchard_ranch", "animal": "sheep", "rect": [62, 303, 86, 317], "max": 5}, {"zone": "orchard_ranch", "animal": "goat", "rect": [62, 303, 86, 317], "max": 3},
    {"zone": "orchard_farm", "animal": "hen", "rect": [100, 322, 123, 330], "max": 4}, {"zone": "orchard_farm", "animal": "pig", "rect": [124, 322, 146, 331], "max": 3},
    {"zone": "orchard_woods_w", "animal": "deer", "rect": [60, 284, 70, 340], "max": 5}, {"zone": "orchard_woods_w", "animal": "rabbit", "rect": [60, 284, 70, 340], "max": 6},
    {"zone": "lodge_grounds", "animal": "deer", "rect": [124, 300, 137, 321], "max": 4}, {"zone": "lodge_grounds", "animal": "rabbit", "rect": [124, 300, 137, 321], "max": 4}, {"zone": "lodge_grounds", "animal": "fox", "rect": [124, 300, 137, 321], "max": 2},
    {"zone": "gold_woods", "animal": "deer", "rect": [84, 280, 99, 284], "max": 3}, {"zone": "gold_woods", "animal": "rabbit", "rect": [84, 280, 99, 284], "max": 3},
    {"zone": "orchard_woods_e", "animal": "deer", "rect": [137, 284, 148, 340], "max": 4}, {"zone": "orchard_woods_e", "animal": "fox", "rect": [137, 284, 148, 340], "max": 3},
]

# ---- v0.19.0 Lyceria, the Arcanum (DRAFT): Kingdom 2, south of the Orchard Road gate ----
# Rows are inserted BEFORE the dungeon blocks again, so the dungeons slide down by LY_ROWS (js/state.js MIGRATIONS shifts saves standing inside one).
LY_ROWS = 96
LY_Y0 = H                                         # first Lyceria row (344)
for _ in range(LY_ROWS):
    g.append(["H"] * W)
H += LY_ROWS
lrng = random.Random(1900)                        # its own seed, so nothing older moves
LY = [60, LY_Y0, 148, LY_Y0 + LY_ROWS - 3]         # the open country, x60 to 148, y344 to 437
rect(LY[0], LY[1], LY[2], LY[3], ".")
rect(104, LY[1], 105, LY[3] + 2, ":")             # the road runs on through the city
rect(88, 351, 120, 372, "P")                       # the city plaza and its paved streets
rect(104, 351, 105, 372, ":")
ly_buildings = [
    {"id": "lyceria_palace", "name": "The Sahrani Palace", "kind": "hall", "x": 93, "y": 346, "w": 9, "h": 5, "roof": "#c9a43a", "door": [97, 351],
     "keeper": "Rasheed Sahrani", "lines": ["The Sahrani family has ruled Lyceria since the caravans first met the academies. The court receives visitors in the plaza, not in here.", "Speak to the royals standing in the plaza. They like a long conversation."]},
    {"id": "lyceria_arcanum", "name": "The Arcanum", "kind": "hall", "x": 109, "y": 346, "w": 8, "h": 5, "roof": "#4a5aa8", "door": [112, 351],
     "keeper": "Ysolde Sahrani", "lines": ["The academies teach frost and healing magic. Lectures are open to anyone who can sit still for an hour.", "The Arcanum is coming into its own. More of what it teaches arrives in later updates."]},
    {"id": "lamplit_cup", "name": "The Lamplit Cup", "kind": "shop", "x": 90, "y": 364, "w": 6, "h": 4, "roof": "#a86a2a", "door": [92, 368]},
    {"id": "frost_clinic", "name": "The Free Clinic", "kind": "shop", "x": 98, "y": 364, "w": 6, "h": 4, "roof": "#5a8aa8", "door": [100, 368]},
    {"id": "order_hall", "name": "The Hall of the Black Beast", "kind": "hall", "x": 108, "y": 376, "w": 8, "h": 4, "roof": "#1a1a24", "door": [111, 380],
     "keeper": "Elodie March", "lines": ["A black beast on a gold seal is carved above the door. The hall stands behind the spice market, and nobody lingers near it.", "The door is shut. Whoever holds the Order's letter is expected to speak to the Grand Matron outside first."]},
    {"id": "hawkline_lodge", "name": "The Hawkline Lodge", "kind": "guild", "guild": "hawkline", "x": 123, "y": 347, "w": 5, "h": 4, "roof": "#b8894a", "door": [125, 351],
     "keeper": "Zainab Qadir", "lines": ["Targets hang at every distance, and every one of them is full of arrows. A sandbag fan blows across the practice yard.", "Archers who train against the desert wind. They say a Hawkline shot never misses, only the wind does.", "Hawkline scouts on the ridges have seen servants walk the Lyceria roads at night who never blink and never answer. Zainab says to ask who they belong to. DRAFT."]},
    {"id": "lantern_exchange", "name": "The Lantern Exchange", "kind": "guild", "guild": "lantern_exchange", "x": 123, "y": 367, "w": 6, "h": 4, "roof": "#c98a2a", "door": [125, 371],
     "keeper": "Saffi Morad", "lines": ["A wall of price boards, chalked and rubbed out and chalked again. The lantern seal over the door opens a stall in any market.", "Merchants and traders. They set the prices across the seven kingdoms, and they never let you forget it.", "A ledger page is pinned face down. Saffi says coin has been leaving the spice market for a hall nobody will name. DRAFT."]},
    # v0.21.6 Lyceria Guilds (DRAFT): three more halls on the east side of the city
    {"id": "long_spear_hall", "name": "The Long Spear Caravan Hall", "kind": "guild", "guild": "longspear", "x": 131, "y": 349, "w": 6, "h": 4, "roof": "#9a6a3a", "door": [133, 353],
     "keeper": "Tariq Mansour", "lines": ["Wagon wheels lean against every wall and a long rack holds more spears than any one person could count. A map of the spice road is pinned by the door, every well marked.", "Caravan guards who fight in formation. They say the Long Spear has never lost a convoy, and they say it every day.", "Tariq's old home hall is in Barren Reach, far out in the desert. It comes in a later update. DRAFT."]},
    {"id": "spark_wands_annex", "name": "The Spark Wands Annex", "kind": "guild", "guild": "sparkwands", "x": 131, "y": 358, "w": 6, "h": 4, "roof": "#4a6ac8", "door": [133, 362],
     "keeper": "Vera Lindt", "lines": ["Blue sparks jump between copper rods along the ceiling. A practice dummy in the corner has been drawn on, quickly, about two hundred times.", "Duelists who cast faster than a sword can swing. This is only their chapter at the Arcanum; the main hall is in Voltgard.", "A kettle sits on the sill, trading wards for tea. DRAFT."]},
    {"id": "saffron_table", "name": "The Saffron Table", "kind": "guild", "guild": "saffron_table", "x": 132, "y": 367, "w": 6, "h": 4, "roof": "#c8782a", "door": [134, 371],
     "keeper": "Hadiya Rahim", "lines": ["Pots the size of washtubs steam on a long iron range. Strings of dried chilies hang over every doorway and somebody is always stirring.", "The cooks of the spice market. They trade recipes, argue about cardamom and feed half the city.", "A hand-written menu board lists a dish called Loud Goat Stew. Nobody will say why. DRAFT."]},
    # v0.21.7 The Three Brothers (DRAFT): the custom bike, motorcycle and car garage, east side of the city
    {"id": "three_brothers", "name": "The Three Brothers Garage", "kind": "shop", "look": "longhouse", "x": 140, "y": 358, "w": 7, "h": 5, "roof": "#4a5a6a", "door": [143, 363],
     "keeper": "Enzo", "lines": ["Wheels hang from every rafter and the floor is black with honest oil. A hand-painted sign says: bikes, motorcycles, cars, ask Enzo.", "The brothers renamed themselves after Alex told them about famous makers. The names stay a wink, never a logo."]},
    {"id": "lantern_market", "name": "The Lantern Market", "kind": "shop", "x": 108, "y": 364, "w": 7, "h": 4, "roof": "#8a5a8a", "door": [110, 368]},
]
for b in ly_buildings: rect(b["x"], b["y"], b["x"] + b["w"] - 1, b["y"] + b["h"] - 1, ".")
buildings += ly_buildings
for _ in range(420):                              # pine and juniper woods, off the road, the city and the lairs
    x, y = lrng.randint(LY[0] + 1, LY[2] - 1), lrng.randint(LY[1] + 2, LY[3] - 1)
    if 100 <= x <= 109: continue
    if 84 <= x <= 128 and 344 <= y <= 376: continue
    if 104 <= x <= 120 and 374 <= y <= 389: continue
    if 60 <= x <= 74 and 352 <= y <= 364: continue
    if (130 <= x <= 147 and 378 <= y <= 408) or (106 <= x <= 130 and 416 <= y <= 434) or (60 <= x <= 78 and 402 <= y <= 420): continue
    if g[y][x] == ".": g[y][x] = "T"
LY_FIRES = [[139, 392], [139, 405], [118, 432], [69, 417]]                 # v0.19.1: the ninja camps between the keep and the temple
LY_LAMPS = [[89, 352], [97, 352], [111, 352], [119, 352], [89, 363], [97, 363], [107, 363], [115, 363], [103, 356], [106, 356], [103, 372], [106, 372], [103, 390], [106, 390], [103, 410], [106, 410]]
LY_FAUNA = [
    {"zone": "lyceria_pasture", "animal": "cow", "rect": [62, 378, 82, 398], "max": 4}, {"zone": "lyceria_pasture", "animal": "sheep", "rect": [62, 378, 82, 398], "max": 4},
    {"zone": "lyceria_woods_w", "animal": "deer", "rect": [60, 376, 80, 440], "max": 4}, {"zone": "lyceria_woods_w", "animal": "rabbit", "rect": [60, 376, 80, 440], "max": 5},
    {"zone": "lyceria_woods_e", "animal": "fox", "rect": [128, 344, 148, 440], "max": 3}, {"zone": "lyceria_woods_e", "animal": "deer", "rect": [128, 344, 148, 440], "max": 3},
]

# ---- v0.20.3.4 Teahaven (DRAFT): the friendly Blue Goblin village north-east of Emberwell, past the river and the bridge ----
DY = -34                                                  # v0.21.6.1: Teahaven moved north into its own territory; the old pass (rows 2 to 20) is meadow again
def trect(x0, y0, x1, y1, ch): rect(x0, y0 + DY, x1, y1 + DY, ch)
def _shift(b): b["y"] += DY; b["door"][1] += DY
rect(36, -38, 80, -3, ".")                                # the northern meadow
rect(33, -40, 35, -1, "~")                                # the river runs on up the west side
rect(36, -40, 80, -39, "T")
_nr = random.Random(2021)
for _ in range(180):                                      # a scatter of trees and dark grass round the edges, never inside the village
    x, y = _nr.randint(37, 79), _nr.randint(-37, -4)
    if not (38 <= x <= 77 and -34 <= y <= -12): g[y][x] = "T" if _nr.random() < 0.6 else ","
for y in range(-10, 2):                                    # the bamboo forest: a green wall between the pass and Teahaven, with one road through it
    for x in range(38, 78):
        g[y][x] = "b" if _nr.random() < 0.82 else ","
rect(56, -16, 57, 21, ":")                                # the Bamboo Road: from the old pass (the shrine road) north to the village
rect(54, -3, 59, 1, ".")                                  # a small clearing at the foot of the road
rect(56, -16, 57, 21, ":")
TH_ROAD = [(49, 9, 49, 21), (38, 18, 61, 18), (54, 9, 69, 9), (54, 13, 64, 13)]
trect(44, 9, 54, 12, "P")                                  # the Pagoda square
for x0, y0, x1, y1 in TH_ROAD: trect(x0, min(y0, 18) if x0 == 49 else y0, x1, min(y1, 18) if x0 == 49 else y1, ":")
trect(38, 8, 43, 12, "s")                                  # terrace banks
trect(39, 9, 43, 11, "~")                                  # flooded rice paddies
trect(55, 10, 61, 11, "W")                                 # golden grain slope
trect(60, 5, 62, 8, "~")                                   # the tea house garden pond
trect(73, 3, 75, 8, "~")                                   # the onsen's steaming pools
for _x in range(50, 54):
    for _y in (6, 7): g[_y + DY][_x] = ","                     # tea bushes
TH_BUILDINGS = [
    {"id": "th_pagoda", "name": "Teahaven Pagoda", "kind": "shop", "look": "pagoda", "x": 46, "y": 3, "w": 6, "h": 5, "roof": "#3a5a8a", "door": [49, 8],
     "keeper": "Elder Oto Bluefen", "lines": ["A tower of five roofs, each one smaller than the last. The Trade Elder watches the roads from the top.", "Contracts are pinned inside. The Elder remembers every one.", "Carved over the door: Weigh the risk, then do an Alex."]},
    {"id": "teahaven_teahouse", "name": "Heron Pond Tea House", "kind": "shop", "look": "sukiya", "x": 55, "y": 3, "w": 5, "h": 5, "roof": "#4a7a5a", "door": [57, 8],
     "keeper": "Sachi Ferncup", "lines": ["An open veranda over a garden pond. A heron stands in it and does not move, ever.", "Carved on the beam: Relax, have a cup. The clouds are not in a hurry."]},
    {"id": "th_farm", "name": "Bluefen Farmstead", "kind": "hall", "look": "gassho", "x": 39, "y": 3, "w": 5, "h": 4, "roof": "#b89a52", "door": [41, 7],
     "keeper": "Pip Mudsock", "lines": ["A steep thatched roof, built to shed snow. Racks in the attic hold drying tea and grain.", "Pip says the paddies are older than the village.", "Carved on the gate: Maybe do not bite the customer."]},
    {"id": "teahaven_tea", "name": "Haru's Tea Stall", "kind": "shop", "look": "machiya", "x": 39, "y": 14, "w": 4, "h": 4, "roof": "#6a3a3a", "door": [41, 18]},
    {"id": "teahaven_rice", "name": "Tomo's Rice Stall", "kind": "shop", "look": "machiya", "x": 44, "y": 14, "w": 4, "h": 4, "roof": "#8a6a3a", "door": [46, 18]},
    {"id": "teahaven_kiwi", "name": "Kiku's Kiwi Stall", "kind": "shop", "look": "machiya", "x": 51, "y": 14, "w": 4, "h": 4, "roof": "#4a7a3a", "door": [53, 18]},
    {"id": "th_guildhall", "name": "Teahaven Merchant Guildhall", "kind": "shop", "look": "shoin", "x": 56, "y": 14, "w": 5, "h": 4, "roof": "#5a4a6a", "door": [58, 18]},
    {"id": "th_garden", "name": "The Raked Garden", "kind": "hall", "look": "sandgarden", "x": 62, "y": 10, "w": 6, "h": 3, "roof": "#c9c4b4", "door": [64, 13],
     "keeper": "Old Raku Moss", "lines": ["Pale sand raked into waves around five grey stones. Nobody walks on it. It is not a rule, it is a manner.", "A sign in tidy script: Look until you see the island."]},
    {"id": "th_onsen", "name": "Moonsteam Hot Spring", "kind": "shop", "look": "onsen", "x": 66, "y": 3, "w": 7, "h": 5, "roof": "#7a6a5a", "door": [69, 8],
     "keeper": "Mizu Steamwick", "lines": ["Steam rolls over a bamboo fence. Inside, stone pools sit at three temperatures. The sign says: rinse first."]},
]
for b_ in TH_BUILDINGS: _shift(b_)
for b_ in TH_BUILDINGS: rect(b_["x"], b_["y"], b_["x"] + b_["w"] - 1, b_["y"] + b_["h"] - 1, ".")
buildings += TH_BUILDINGS
TH_BUILDINGS.append({"id": "th_sakagura", "name": "Teahaven Sakagura", "kind": "shop", "look": "sakagura", "x": 70, "y": 10, "w": 6, "h": 3, "roof": "#3a3a46", "door": [72, 13],
     "keeper": "Toji Gen Kasumi", "lines": ["A white storehouse with black-and-white lattice walls and a ball of cedar boughs over the door. The ball turns brown when the new sake is ready.", "A sign in tidy script: Doing an Alex is allowed. Doing it without measuring is not."]})
_shift(TH_BUILDINGS[-1])
trect(70, 10, 75, 12, ".")
trect(54, 13, 72, 13, ":")
buildings.append(TH_BUILDINGS[-1])
TH_LAMPS = [[x, y + DY] for x, y in [[44, 8], [54, 8], [44, 13], [49, 20], [41, 19], [58, 19], [62, 9], [68, 9], [66, 13]]]

# ---------- v0.20.3 Enemy bases (DRAFT) ----------
# Bases are real buildings with their own look. Gameplay lives in data/bases.json; this block only finds each base a free spot,
# carves the flank lands (open ground in the mountain wall, east and west of Kingdom 1, Applewick and Kingdom 2, reached by a
# path from the existing map) and writes the building. Nothing existing moves: the flanks sit in solid rock that was empty.
import json as _json, os as _os
_here = _os.path.dirname(_os.path.abspath(__file__))
BASES = _json.load(open(_os.path.join(_here, "..", "data", "bases.json")))
brng = random.Random(2003)
FLANKS = BASES["flanks"]
for fl in FLANKS:                                  # open ground, a path in from the old map, a few trees
    x0, y0, x1, y1 = fl["rect"]
    rect(x0, y0, x1, y1, ".")
    for (px0, py0, px1, py1) in fl["paths"]: rect(px0, py0, px1, py1, ":")
    for _ in range(int((x1 - x0) * (y1 - y0) * 0.05)):
        x, y = brng.randint(x0 + 1, x1 - 1), brng.randint(y0 + 1, y1 - 1)
        if g[y][x] == "." and not any(px0 - 2 <= x <= px1 + 2 and py0 - 2 <= y <= py1 + 2 for (px0, py0, px1, py1) in fl["paths"]): g[y][x] = "T"

# ---------- v0.20.3.7 Snagwood (DRAFT): the Goober Goblin forward camp, a tangled thicket in the mountains southwest of Emberwell ----------
# A dirt path leaves Emberwell's south road and climbs through a mountain pass into a pocket of thicket. A lane runs east from the thicket
# to the Cairn road (the old trade route) and a rough track runs south to the edge of the Gloomwild, where the main clan lives.
SW_POCKET = (8, 50, 33, 72)
rect(*SW_POCKET, ".")
for _ in range(int((SW_POCKET[2] - SW_POCKET[0]) * (SW_POCKET[3] - SW_POCKET[1]) * 1.4)):   # a thick tangle (v0.21.4: denser) of trees and brush
    x, y = brng.randint(SW_POCKET[0], SW_POCKET[2]), brng.randint(SW_POCKET[1], SW_POCKET[3])
    if g[y][x] == ".": g[y][x] = "T"
rect(13, 62, 29, 71, ".")                         # the camp clearing (the base and its yard sit inside it)
rect(17, 35, 18, 51, ":")                          # the pass, off Emberwell's south road
rect(18, 52, 18, 60, ":")                          # the track down into the thicket
rect(18, 60, 70, 61, ":")                          # the Cairn lane
rect(30, 62, 31, 82, ":"); rect(31, 82, 34, 83, ":")   # the south track to the Gloomwild's western edge
# ---------- v0.22 Hawkfall (DRAFT): the first Lyceria beastfolk town, hawk-folk, on Sunscar Ridge east of the city ----------
# The old pass (row 410, x146 to 154) is gated until you are a Hawkline archer or have freed two captives (hawk_warden, data/npcs.json).
HF = [154, 384, 186, 399]                                  # the town's rect (a place, so monsters stay out)
rect(156, 394, 157, 411, ":")                              # the road up from the pass
rect(156, 393, 181, 394, ":")                              # the high street
for yy in range(HF[1] + 1, HF[3]):                          # no stray trees inside the town
    for xx in range(HF[0] + 1, HF[2]):
        if g[yy][xx] == "T": g[yy][xx] = "."
rect(163, 391, 178, 395, "P")                              # the plaza
HF_BUILDINGS = [
    {"id": "hawk_updraft", "name": "The Updraft Inn", "kind": "shop", "look": "perch", "x": 158, "y": 386, "w": 6, "h": 4, "roof": "#a8743a", "door": [160, 390],
     "keeper": "Marek Ashwing", "lines": ["Wide perches on the roof, a long table inside, and a warm smell of honey tea. A sign says: rooms, soup, no archery at the table."]},
    {"id": "hawk_eyrie", "name": "The Hawkfall Eyrie", "kind": "shop", "look": "eyrie", "x": 167, "y": 385, "w": 8, "h": 5, "roof": "#8a6a3a", "door": [170, 390],
     "keeper": "Elder Tahira Vane", "lines": ["The tallest tower on the ridge, with a ring of perches at the top. The Elder hears requests at its foot.", "Hawk-folk keep their own counsel and their own watch. A guest who brings honest goods is welcome."]},
    {"id": "hawk_feather", "name": "Feather and String", "kind": "shop", "look": "perch", "x": 178, "y": 386, "w": 6, "h": 4, "roof": "#6a7a8a", "door": [180, 390],
     "keeper": "Dalia Pennywing", "lines": ["Bundles of fletching feathers hang from every beam, sorted by wing and by wind. A bowyer's bench sits under the window."]},
]
HF_BUILDINGS += [
    {"id": "hawk_perch_house", "name": "The Perch House", "kind": "hall", "look": "perch", "x": 160, "y": 397, "w": 6, "h": 3, "roof": "#9a7a4a", "door": [162, 400],
     "keeper": "Kit Swiftwing", "lines": ["A long, low house with a perch rail along every wall. Cloaks hang by the door, all of them a little feathery.", "Families share it in winter, when the ridge wind is too cold for the high perches."]},
    {"id": "hawk_watch", "name": "The Windward Watch", "kind": "hall", "look": "eyrie", "x": 181, "y": 396, "w": 4, "h": 3, "roof": "#7a6a5a", "door": [183, 399],
     "keeper": "Warden Kessa Ardwin", "lines": ["A narrow lookout tower with a signal lantern at the top. From here you can see the whole pass and the road to Lyceria.", "The watch changes every four hours, on the dot, because a hawk-folk guard never needs the bell."]},
]
for b in HF_BUILDINGS: rect(b["x"], b["y"], b["x"] + b["w"] - 1, b["y"] + b["h"] - 1, ".")
buildings += HF_BUILDINGS
HF_LAMPS = [[159, 392], [165, 392], [171, 392], [177, 392], [157, 400], [157, 406]]
# ---------- v0.22.1 Foxhollow (DRAFT): the second Lyceria beastfolk town, fox-folk, a lantern night market on Dustwind Plain west of the city ----------
# The west pass (rows 430 to 431, x54 to 62) is gated (fox_gatekeeper, data/npcs.json). The Wanderers' Road below joins the two beastfolk towns through Lyceria.
FH = [12, 395, 50, 410]
for yy in range(FH[1] + 1, FH[3]):
    for xx in range(FH[0] + 1, FH[2]):
        if g[yy][xx] == "T": g[yy][xx] = "."
rect(44, 430, 53, 431, ":")                                # the road in from the pass
rect(44, 404, 45, 429, ":")                                # north up the plain to the town
rect(14, 402, 48, 403, "P")                                # the lantern alley
rect(30, 404, 31, 407, "P")                                # a side lane
FH_BUILDINGS = [
    {"id": "fox_lanternburrow", "name": "The Lantern Burrow", "kind": "shop", "look": "burrow", "x": 15, "y": 397, "w": 6, "h": 4, "roof": "#7a5a3a", "door": [17, 401],
     "keeper": "Wick Tamsin", "lines": ["A grassy mound with a round door and paper lanterns strung along its roof. Inside it is warm, low and smells of roasted chestnuts."]},
    {"id": "fox_moot", "name": "The Hollow Moot", "kind": "shop", "look": "burrow", "x": 27, "y": 396, "w": 8, "h": 5, "roof": "#6a4a2a", "door": [30, 401],
     "keeper": "Elder Orsa Fennimore", "lines": ["The biggest mound in the hollow, with a wide round door and a bell that is never rung after dark."]},
    {"id": "fox_fence", "name": "Fennec's Fence", "kind": "shop", "look": "burrow", "x": 40, "y": 397, "w": 6, "h": 4, "roof": "#8a5a3a", "door": [42, 401],
     "keeper": "Fennec Rook", "lines": ["A low mound with a counter built into the hill. Pelts hang in rows and nobody asks where they came from."]},
    {"id": "fox_stash", "name": "The Quiet Stash", "kind": "hall", "look": "burrow", "x": 17, "y": 405, "w": 6, "h": 3, "roof": "#5a4a3a", "door": [19, 408],
     "keeper": "Pip Sorrel's cousin", "lines": ["A mound with a door painted the same green as the grass. If you can see it, someone wanted you to.", "Fox-folk keep what they take from the Order here, until the people it belongs to come to claim it."]},
    {"id": "fox_nightwatch", "name": "The Moonlit Watch", "kind": "hall", "look": "burrow", "x": 38, "y": 405, "w": 6, "h": 3, "roof": "#4a4a5a", "door": [40, 408],
     "keeper": "Gatekeeper Rue Tamsin", "lines": ["A mound with a moon carved over the door and a rope bell inside. The watch changes at sunset, when the market wakes.", "Nobody sleeps through the market, and the watch never needs to."]},
]
for b in FH_BUILDINGS: rect(b["x"], b["y"], b["x"] + b["w"] - 1, b["y"] + b["h"] - 1, ".")
buildings += FH_BUILDINGS
FH_LAMPS = [[x, 404] for x in range(16, 48, 5)] + [[x, 400] for x in (22, 26, 36, 47)] + [[44, 410], [44, 418], [44, 426]]
# ---------- v0.23 Voltgard (DRAFT): Kingdom 3, the bright city carved out of the cliffs south of Lyceria ----------
# The road south of Lyceria (x104 to 105, row 441) runs on through a ward-checked gate (Ilse Werner, data/npcs.json) into the city. The rebels' quarter lies at the back, behind a number-code door.
VG_ROWS = 68                                               # the map grows south by 68 rows; the dungeon blocks below it move down with it (a save migration shifts anyone saved inside one)
for _ in range(VG_ROWS): g.append(["H"] * W)
H += VG_ROWS
VG = [70, 450, 140, 509]
def crect(x0, y0, x1, y1, ch):   # the grid is taller than H here (H lags behind len(g)), so carve straight into g
    for yy in range(y0, y1 + 1):
        for xx in range(x0, x1 + 1):
            if 0 <= xx < W and 0 <= yy < len(g): g[yy][xx] = ch
crect(71, 451, 139, 498, ".")                               # the city floor
crect(104, 442, 105, 451, ":")                              # the road from Lyceria through the cliff
crect(104, 451, 105, 498, ":")                              # the avenue
crect(72, 470, 138, 471, ":")                               # the cross street
crect(96, 462, 113, 469, "P")                               # the Lamp Plaza
crect(86, 500, 124, 508, ".")                               # the back of the city
crect(104, 499, 105, 505, ":")                              # the way to the Number Door
VG_BUILDINGS = [
    {"id": "vg_gatehouse", "name": "Lightguard Gatehouse", "kind": "hall", "look": "quayhouse", "x": 95, "y": 453, "w": 6, "h": 4, "roof": "#3a4a6a", "door": [98, 457],
     "keeper": "Bastian Krol", "lines": ["A grey stone watchhouse with a lightning blade over the door. Lightguard knights drill in the yard and take their precision very seriously.", "Voltgard claims no crime. The Lightguard would like that to stay true on paper."]},
    {"id": "vg_mill", "name": "Kessler Lightning Mill", "kind": "hall", "look": "voltmill", "x": 76, "y": 453, "w": 10, "h": 6, "roof": "#d9a933", "door": [81, 459],
     "keeper": "Magda Voss", "lines": ["Copper coils, glass spheres and a hum you feel in your teeth. House Kessler owns the mills; Magda Voss keeps them running, mostly alone.", "Half of Voltgard's lamps are lit from this room."]},
    {"id": "vg_wardhall", "name": "The Radiant Grid", "kind": "hall", "look": "wardhall", "x": 108, "y": 453, "w": 8, "h": 5, "roof": "#e8e4d8", "door": [112, 458],
     "keeper": "Mila Ehlert", "lines": ["A white hall wrapped in a faint hexagon grid of light. This is where Voltgard's wards are taught, tested and renewed.", "A plaque: Purification before power. Order before comfort."]},
    {"id": "vg_lampworks", "name": "First Lightning Lamp Works", "kind": "shop", "look": "ropeloft", "x": 120, "y": 455, "w": 6, "h": 4, "roof": "#c8a060", "door": [122, 459],
     "keeper": "Lio Fenwick"},
    {"id": "vg_kitchen", "name": "The Lightning Kitchen", "kind": "shop", "look": "dockshed", "x": 76, "y": 474, "w": 6, "h": 4, "roof": "#3a7a8a", "door": [78, 478],
     "keeper": "Odo Brisk"},
    {"id": "vg_wands", "name": "The Spark Wands Hall", "kind": "guild", "guild": "sparkwands", "look": "slipway", "x": 120, "y": 474, "w": 7, "h": 4, "roof": "#6a3a8a", "door": [123, 478],
     "keeper": "Vera Lindt", "lines": ["A narrow hall with a violet roof and a line of scorched practice dummies. Nobody here has ever beaten Vera Lindt's draw.", "The Spark Wands duel for speed. A sign says: Wasted motion is the only real enemy."]},
    {"id": "vg_numberdoor", "name": "The Number Door", "kind": "hall", "look": "burrow", "x": 100, "y": 502, "w": 8, "h": 4, "roof": "#5a3a3a", "door": [104, 506],
     "keeper": "Saskia Kessler", "lines": ["A plain door with a keypad of brass numbers. The rebels of Voltgard meet here, in the back of the bright city where the wards are thinnest.", "They say black magic is hidden in this quarter. They say a lot of things."]},
    {"id": "vg_shack1", "name": "Back Alley Workshop", "kind": "hall", "look": "burrow", "x": 88, "y": 503, "w": 5, "h": 3, "roof": "#4a4a5a", "door": [90, 506],
     "keeper": "Rebel workshop", "lines": ["Wire, solder and a door that stays shut. The soldering iron is still warm."]},
    {"id": "vg_shack2", "name": "Smugglers' Store", "kind": "hall", "look": "burrow", "x": 116, "y": 503, "w": 5, "h": 3, "roof": "#4a3a2a", "door": [118, 506],
     "keeper": "Rebel store", "lines": ["Crates stamped with Kessler marks that are not quite right."]},
]
for b in VG_BUILDINGS: crect(b["x"], b["y"], b["x"] + b["w"] - 1, b["y"] + b["h"] - 1, ".")
VG_BUILDINGS += [
    {"id": "vg_inn", "name": "The Lamplight Inn", "kind": "shop", "x": 128, "y": 455, "w": 6, "h": 4, "roof": "#d9a933", "door": [130, 459]},
    {"id": "vg_velvet", "name": "The Velvet Room", "kind": "shop", "look": "velvet", "x": 130, "y": 475, "w": 6, "h": 4, "roof": "#4a2a5a", "door": [132, 479],
     "keeper": "Helga Kessler", "lines": ["Plum velvet, gold trim and a table set for people who will not say their own names. House Kessler pays for every candle.", "Nothing sinister happens here. Mostly seating charts. Mostly."]},
]
for b in VG_BUILDINGS[-2:]: crect(b["x"], b["y"], b["x"] + b["w"] - 1, b["y"] + b["h"] - 1, ".")
crect(127, 473, 138, 473, "H"); crect(127, 483, 138, 483, "H"); crect(127, 473, 127, 483, "H"); crect(138, 473, 138, 483, "H")   # the Velvet Room's walled yard
crect(132, 483, 133, 483, ".")                              # its one entrance, behind the invite gate
VG_BUILDINGS += [
    {"id": "vg_workshop", "name": "The Quiet Workshop", "kind": "hall", "look": "voltmill", "x": 112, "y": 488, "w": 7, "h": 4, "roof": "#5a7a8a", "door": [115, 492],
     "keeper": "Konrad Ehlert", "lines": ["A plain workshop with the lights turned low. The king of Voltgard likes it quiet, and the benches are covered in small half-finished machines.", "On the high shelf sits a small glass case. The glyphs inside it glow cyan when nobody is looking."]},
    {"id": "vg_puppets", "name": "Caspar's Puppet Stage", "kind": "hall", "look": "velvet", "x": 88, "y": 480, "w": 6, "h": 4, "roof": "#8a3a2a", "door": [90, 484],
     "keeper": "Caspar Wynn", "lines": ["A little stage with a painted curtain and a row of puppets with very sharp eyes. Every puppet has been dressed to look like somebody in Voltgard.", "Caspar sells his shows cheap and his silences expensive."]},
    {"id": "vg_glowink", "name": "The Glow Ink", "kind": "hall", "look": "burrow", "x": 109, "y": 503, "w": 5, "h": 3, "roof": "#2a5a6a", "door": [111, 506],
     "keeper": "Lin Sato", "lines": ["A narrow studio with a bright lamp and a needle that hums. Every wall is hung with Codemark sketches, and a few of the inks glow in the dark.", "Lin Sato inks Codemarks. Nobody has yet explained why some of them glow."]},
]
for b in VG_BUILDINGS[-3:]: crect(b["x"], b["y"], b["x"] + b["w"] - 1, b["y"] + b["h"] - 1, ".")
VG_BUILDINGS += [
    {"id": "vg_techno", "name": "The Techno Bard Guild", "kind": "hall", "look": "voltmill", "x": 96, "y": 490, "w": 7, "h": 4, "roof": "#c040a0", "door": [99, 494],
     "keeper": "Juno Vance", "lines": ["Neon strips, a wall of enchanted speakers and a floor that thumps. The Techno Bard Guild plays techno, house and trance, and every instrument in here is enchanted.", "Two bard mages run the room. They will teach you a groove if you can hold the count."]},
]
for b in VG_BUILDINGS[-1:]: crect(b["x"], b["y"], b["x"] + b["w"] - 1, b["y"] + b["h"] - 1, ".")
buildings += VG_BUILDINGS
# v0.24.7 The Gate Roster (DRAFT): five combat guild halls, carved after everything else so no older seed moves.
# Kingdom 1 (Kingsreach): Gale and Monk. Kingdom 2 (Lyceria): Gator and Titan. Kingdom 3 (Voltgard): Tikkun. Kingdom 4 (Yuhold) is not built yet; Cobra and Moon wait for it.
GR_BUILDINGS = [
    {"id": "gale_hall", "name": "The Gale Guild Hall", "kind": "guild", "guild": "gale", "look": "slipway", "x": 83, "y": 238, "w": 7, "h": 4, "roof": "#3a62c0", "door": [86, 242],
     "keeper": "Ceci Veyrane", "lines": ["Blue pennants snap on a long practice yard. A longsword leans against the door, and somebody has already tripped over it.", "Traditional melee fighters who train like the wind: wide, fast and clean. A sign says: Ask before you borrow the big sword."]},
    {"id": "monk_hall", "name": "The Monk Guild Hall", "kind": "guild", "guild": "monk", "look": "ropeloft", "x": 81, "y": 265, "w": 7, "h": 4, "roof": "#d8c070", "door": [84, 269],
     "keeper": "Dami Solvane", "lines": ["A white hall with a gold roof and a row of shields hung like windows. It is very quiet inside.", "Holy warriors who guard first. A sign says: Stand well, and the strike will follow."]},
    {"id": "gator_hall", "name": "The Gator Guild Hall", "kind": "guild", "guild": "gator", "look": "dockshed", "x": 117, "y": 396, "w": 7, "h": 4, "roof": "#7a2a3a", "door": [120, 400],
     "keeper": "Rev Kestrel", "lines": ["A bounty board covers one whole wall, and half of it is crossed out. Someone has painted a grinning gator over the door.", "Mercenaries and bounty hunters. A sign says: No credit. No refunds. No quiet."]},
    {"id": "titan_hall", "name": "The Titan Guild Hall", "kind": "guild", "guild": "titan", "look": "burrow", "x": 90, "y": 416, "w": 7, "h": 4, "roof": "#2a3a5a", "door": [93, 420],
     "keeper": "Chris Ironvale", "lines": ["The doorway is wider than it needs to be and the practice weights are bigger than a cart wheel.", "Heavy weapons, strength and a front line that does not move. A sign says: Bring a friend to lift that."]},
    {"id": "tikkun_hall", "name": "The Tikkun Guild Hall", "kind": "guild", "guild": "tikkun", "look": "slipway", "x": 87, "y": 486, "w": 7, "h": 4, "roof": "#8a2a2a", "door": [90, 490],
     "keeper": "Jish Arclayne", "lines": ["A narrow red hall with three seats at the long table and a lot of open maps. A bow hangs over each seat.", "Three founders, one elite guild: archery, stealth, magic and tactics. A sign says: Applications are read once."]},
]
for b in GR_BUILDINGS[:4]: rect(b["x"], b["y"], b["x"] + b["w"] - 1, b["y"] + b["h"] - 1, ".")
for b in GR_BUILDINGS[4:]: crect(b["x"], b["y"], b["x"] + b["w"] - 1, b["y"] + b["h"] - 1, ".")
buildings += GR_BUILDINGS

VG_LAMPS = [[x, 452 + i * 6] for i in range(0, 8) for x in (103, 106)] + [[x, 470] for x in range(76, 138, 8)] + [[103, 500], [106, 500], [103, 504], [106, 504], [129, 460], [133, 460], [131, 484], [134, 484], [95, 494], [103, 494]]
_npcs = _json.load(open(_os.path.join(_here, "..", "data", "npcs.json")))
_npcs = _npcs["npcs"] if isinstance(_npcs, dict) else _npcs
_land = _json.load(open(_os.path.join(_here, "..", "data", "land.json")))["plots"]
_hostages = {r.get("hostage") for r in _json.load(open(_os.path.join(_here, "..", "data", "rescues.json")))["rescues"] if r.get("base")}   # placed by place_hostages.py AFTER the bases, so they must not push the bases around
_taken = [(n["x"], n["y"], 1, 1) for n in _npcs if n.get("x") is not None and n.get("y") is not None and n.get("id") not in _hostages]
_taken += [tuple(pl["rect"]) for pl in _land if pl.get("rect")]
_taken += [(b["x"], b["y"] - 1, b["w"], b["h"] + 2) for b in buildings]
_taken += [(f[0], f[1], 1, 1) for f in [*OR_FIRES, *LY_FIRES, *MARCH_FIRES, *CAP_FIRES, *OR_LAMPS, *LY_LAMPS]]
def _clash(x, y, w, h):
    for (tx, ty, tw, th) in _taken:
        if x - 3 < tx + tw and tx < x + w + 3 and y - 2 < ty + th and ty < y + h + 5: return True   # a walking margin all round, more below for the yard
    return False
def _ground(x, y, w, h, bd=None):
    if bd and not (bd[0] + 1 <= x and x + w <= bd[2] - 1 and bd[1] + 3 <= y and y + h + 4 <= bd[3]): return False
    return all(0 <= yy < H and 0 <= xx < W and g[yy][xx] in ".,T" for yy in range(y - 1, y + h + 5) for xx in range(x - 6, x + w + 6))
base_buildings, base_fires = [], []
for bd in BASES["bases"]:
    if bd.get("late"): continue                     # v0.25.4.1: the Three Crowns camps are laid later, in the Barren Reach sand
    w, h = bd["size"]; nx, ny = bd["near"]; spot = None
    for r in range(0, 40):                         # spiral outward from the wanted spot until something fits
        cand = [(nx + dx, ny + dy) for dx in range(-r, r + 1) for dy in range(-r, r + 1) if max(abs(dx), abs(dy)) == r]
        cand.sort(key=lambda c: (abs(c[0] - nx) + abs(c[1] - ny), c))
        for (x, y) in cand:
            if _ground(x, y, w, h, bd.get("bounds")) and not _clash(x, y, w, h): spot = (x, y); break
        if spot: break
    assert spot, "no room for base " + bd["id"]
    x, y = spot
    rect(x, y, x + w - 1, y + h - 1, ".")
    for yy in range(y + h, y + h + 5):             # the yard in front of the door stays open: guards and hostages stand here
        for xx in range(x - 6, x + w + 6):
            if g[yy][xx] in "T,": g[yy][xx] = "."
    base_buildings.append({"id": "base_" + bd["id"], "name": bd["name"], "kind": "base", "base": bd["id"], "look": bd["look"], "x": x, "y": y, "w": w, "h": h, "roof": bd["roof"], "door": [x + w // 2, y + h]})
    _taken.append((x - 4, y - 1, w + 8, h + 6))
    base_fires.append([x - 1, y + h + 1]); _taken.append((x - 1, y + h + 1, 1, 1))
buildings += base_buildings
# v0.22.1 the Wanderers' Road: Foxhollow's pass, east through the city's south, to Hawkfall's pass (laid after the bases so none of them move)
for (rx0, ry0, rx1, ry1) in [(62, 430, 104, 431), (106, 419, 147, 420), (146, 410, 147, 420)]:
    for yy in range(ry0, ry1 + 1):
        for xx in range(rx0, rx1 + 1):
            if g[yy][xx] in ".T,": g[yy][xx] = ":"
BASE_FIRES = base_fires

# ---------- v0.14.1 dungeons: walk-in torchlit chambers ----------
# Each dungeon is a block of stone appended below the world (rows after the Kingsreach map). A door on the surface leads in
# (entrance), a door inside leads out (exit). Geometry lives here; boss rules live in data/bosses.json.
DUN_W = 30
def carve_dungeon(i, spec, oy0=None):
    ox, oy = 10, (H + 2 + i * 24 if oy0 is None else oy0)                     # block origin; 24 rows each, 2 rows of rock between blocks
    for _ in range(spec.get("rows", 24)): g.append(["H"] * W)
    def fl(x0, y0, x1, y1, ch="P"):
        for y in range(y0, y1 + 1):
            for x in range(x0, x1 + 1): g[oy + y][ox + x] = ch
    fl(2, 14, 9, 20)                                  # entry hall
    fl(10, 16, 16, 18)                                # corridor east
    fl(15, 6, 17, 18)                                 # corridor north (the trial)
    ax0, ay0, ax1, ay1 = spec.get("arena", (9, 1, 28, 11))                       # v0.36.10: the Hoard is the largest dungeon (bigger arena, side chambers)
    fl(ax0, ay0, ax1, ay1)                            # boss arena
    for (a, b, c2, e) in spec.get("extra", []): fl(a, b, c2, e)
    for (px, py) in spec["pillars"]: g[oy + py][ox + px] = "H"
    d = {"id": spec["id"], "name": spec["name"], "entrance": spec["entrance"],
         "enter": [ox + 5, oy + 19], "exit": [ox + 5, oy + 20], "arena": [ox + ax0, oy + ay0, ox + ax1, oy + ay1], "bossAt": [ox + (ax0 + ax1 + 1) // 2, oy + ay0 + (ay1 - ay0) // 2 - 1],
         "arenaDoor": [ox + 16, oy + ay1], "origin": [ox, oy],
         "torches": [[ox + a, oy + b] for a, b in spec["torches"]],
         "traps": [{**tr, "x": ox + tr["x"], "y": oy + tr["y"]} for tr in spec.get("traps", [])],
         "lava": [[ox + a, oy + b, ox + c, oy + dd] for a, b, c, dd in spec.get("lava", [])],
         "valve": [ox + spec["valve"][0], oy + spec["valve"][1]] if spec.get("valve") else None,
         "pillarGlyphs": [[ox + a, oy + b] for a, b in spec.get("glyphs", [])],
         "chest": [ox + 26, oy + 2]}
    if spec.get("walkIn"): d["walkIn"] = True                                  # v0.38.4: a dungeon with no boss fight yet (Alex's lair); the encounters come in a later slice
    if spec.get("size"): d["size"] = spec["size"]                              # blocks wider or taller than 30 x 22 report their real size
    if spec.get("marks"): d["marks"] = {k: [ox + a, oy + b] for k, (a, b) in spec["marks"].items()}
    return d
def surface_door(ex, ey):                            # a cleared yard in front of the door and a path to the nearest road
    for y in range(ey - 1, ey + 3):
        for x in range(ex - 1, ex + 2):
            if g[y][x] not in "~=:": g[y][x] = "."
    best = None
    for y in range(max(0, ey - 30), min(OLD_H, ey + 30)):
        for x in range(max(0, ex - 30), min(OLD_W, ex + 30)):
            if g[y][x] in ":P=":
                dd = abs(x - ex) + abs(y - ey)
                if best is None or dd < best[0]: best = (dd, x, y)
    _, rx, ry = best
    x, y = ex, ey + 2
    while (x, y) != (rx, ry):
        if x != rx: x += 1 if rx > x else -1
        elif y != ry: y += 1 if ry > y else -1
        for dx in (0, 1):
            for dy in (0, 1):
                if 0 <= y + dy < OLD_H and g[y + dy][x + dx] in "TRH,.sW": g[y + dy][x + dx] = "."
DUNGEON_SPECS = [
    {"id": "drowned_quay", "name": "The Drowned Quay", "entrance": [85, 37], "pillars": [(13, 4), (13, 8), (24, 4), (24, 8), (19, 8)],
     "torches": [(3, 15), (8, 15), (3, 19), (8, 19), (12, 17), (16, 15), (16, 10), (10, 3), (27, 3), (10, 10), (27, 10)]},
    {"id": "bleak_stone_barrow", "name": "The Bleak-Stone Barrow", "entrance": [74, 39], "pillars": [(12, 3), (12, 9), (26, 3), (26, 9), (19, 9), (22, 6)],
     "glyphs": [(12, 3), (12, 9), (26, 3), (26, 9)],
     "traps": [{"kind": "blade", "x": 16, "y": 14, "axis": "x", "range": 1, "ms": 1900, "dmg": 3}, {"kind": "blade", "x": 16, "y": 12, "axis": "x", "range": 1, "ms": 1500, "dmg": 3}, {"kind": "blade", "x": 16, "y": 9, "axis": "x", "range": 1, "ms": 1700, "dmg": 3}],
     "torches": [(3, 15), (8, 15), (3, 19), (8, 19), (12, 17), (14, 12), (18, 12), (10, 3), (27, 3), (10, 10), (27, 10)]},
    {"id": "cinder_cavern", "name": "The Cinder Cavern", "entrance": [40, 17], "pillars": [(14, 4), (24, 4), (14, 9), (24, 9)],
     "lava": [[15, 12, 17, 14], [10, 6, 12, 7], [26, 6, 28, 7]], "valve": (7, 16),
     "torches": [(3, 15), (8, 15), (3, 19), (8, 19), (12, 17), (14, 11), (18, 11), (10, 3), (27, 3), (10, 10), (27, 10)]},
]
dungeons = []
for _i, _s in enumerate(DUNGEON_SPECS):
    surface_door(*_s["entrance"])
    dungeons.append(carve_dungeon(_i, _s))
# v0.22.4: the far sea. 60 more columns of open water east of the old edge (nothing existing moves), with six uninhabited Caribbean-style islands:
# three medium (Isla Tortuga, Cayo Hueso, Isla Calavera) and three small (Cayo Perla, Isla Ron, Roca Negra). Some are for a house, some for a fort.
EXT5 = 60
OLD_W5 = W
for y, row in enumerate(g):
    row.extend("T" * EXT5 if y < 2 else ("~" * EXT5 if y <= 100 else "H" * EXT5))
for _r in north: _r.extend("T" * EXT5)                  # the north band grows with it
W += EXT5
# ---------- v0.24 The Barren Reach (DRAFT): the hot glass-dune desert east of Voltgard, on the rock that was already there. It is carved after the far-sea columns are added (the map is 260 wide), so no rows or columns move ----------
# An East Gate in Voltgard's wall leads onto a caravan road across the sand. Heat drains your water by day; an oasis, an inn and a glassworks lie along it.
BR = [142, 450, 258, 509]
crect(142, 452, 256, 506, "n")                              # the sand ('n' is the sand tile; 's' is dock planking)
crect(139, 470, 256, 471, ":")                              # the East Gate corridor and the caravan road
import random as _rnd
_r = _rnd.Random(2400)
for _ in range(46):                                         # rock outcrops and glass-dune ridges (solid), kept off the road and the oasis
    ox, oy = _r.randint(146, 252), _r.randint(454, 504); ow, oh = _r.randint(2, 5), _r.randint(1, 3)
    if oy <= 472 and oy + oh >= 460: continue               # the building strip north of the road stays open
    if 468 <= oy + oh and oy <= 473: continue
    if 184 <= ox <= 202 and 476 <= oy <= 490: continue      # the oasis
    crect(ox, oy, ox + ow - 1, oy + oh - 1, "H")
crect(186, 479, 200, 488, "n"); crect(188, 481, 198, 486, "~")   # the great oasis pond
for _x, _y in [(187, 480), (199, 480), (187, 487), (199, 487), (192, 479), (195, 488), (186, 483), (200, 484)]: g[_y][_x] = "T"   # palms
crect(194, 472, 195, 478, ":")                              # the track down to the water
BR_BUILDINGS = [
    {"id": "br_oasis_inn", "name": "The Oasis Rest", "kind": "shop", "x": 176, "y": 462, "w": 6, "h": 4, "roof": "#2f8a7a", "door": [178, 466],
     "keeper": "Ama Owusu", "lines": ["A long low inn of baked brick with a green awning. Cool water in clay jars stands in every window, and nobody is turned away from the shade.", "Ama Owusu keeps the great oasis. She says the water belongs to whoever is thirsty."]},
    {"id": "br_glassworks", "name": "The Dune Glassworks", "kind": "shop", "look": "ropeloft", "x": 214, "y": 462, "w": 7, "h": 4, "roof": "#6ab8c8", "door": [217, 466],
     "keeper": "Rosa Lindqvist", "lines": ["A furnace the size of a cart, fed with desert sand until it runs gold and then clear. Shelves of bottles, lamps and little glass animals catch the sun.", "Rosa Lindqvist blows glass from the dunes. She sells what the heat made, and she keeps a few pieces she will not sell."]},
    {"id": "br_caravan", "name": "The Sahrani Caravan Stop", "kind": "shop", "look": "leanto", "x": 198, "y": 462, "w": 6, "h": 4, "roof": "#c89a3a", "door": [200, 466],
     "keeper": "Tarek Basma", "lines": ["Striped awnings, stacked crates and a line of patient camels. A slate by the door lists today's rates for dates, gum, spice and glass.", "Tarek Basma buys what the land grows and carries it where it pays. The Sahrani house lends its name to the sign."]},
    {"id": "br_dune_stables", "name": "The Dune Stables", "kind": "shop", "look": "leanto", "x": 206, "y": 462, "w": 6, "h": 4, "roof": "#b08a52", "door": [208, 466],
     "keeper": "Nasrin Qadir", "lines": ["Shaded pens of woven reed and sailcloth, a water trough as long as a boat, and camels that look at you like you owe them money.", "Nasrin Qadir keeps desert mounts: camels and the tough horses of the Gobi."]},
    {"id": "br_riders", "name": "The Dune Riders' Post", "kind": "hall", "look": "leanto", "x": 158, "y": 462, "w": 6, "h": 4, "roof": "#b8483a", "door": [160, 466],
     "keeper": "Tobias Penhallow", "lines": ["A shaded post of red sailcloth with a starting banner out front and a board of route times inside. Horse tack hangs from every beam.", "Tobias Penhallow keeps the Dune Riders' race route across the Barren Reach. The fastest times are chalked on the board."]},
    {"id": "br_sandglass", "name": "The Sandglass Guild Hall", "kind": "guild", "guild": "sandglass", "look": "dockshed", "x": 186, "y": 462, "w": 7, "h": 4, "roof": "#c8873a", "door": [189, 466],
     "keeper": "Zeyna Kessar", "lines": ["A low sandstone hall with a giant hourglass of dune glass over the door and a water jar on every sill. Nobody walks in thirsty.", "Caravan wardens and dune scouts. A sign says: Count your water twice, count your friends once."]},
    {"id": "br_camp", "name": "Darius's Lone Camp", "kind": "hall", "look": "leanto", "x": 236, "y": 462, "w": 5, "h": 3, "roof": "#8a6a3a", "door": [238, 465],
     "keeper": "Darius Kane", "lines": ["A lean-to of sailcloth and dune-glass, one bedroll and a very clean sword. Everything out here is arranged so one person can reach it in the dark.", "Darius Kane keeps no visitors' chair. He keeps the coals warm anyway."]},
]
for b in BR_BUILDINGS:
    crect(b["x"], b["y"], b["x"] + b["w"] - 1, b["y"] + b["h"] - 1, "n")
    crect(b["door"][0], b["door"][1], b["door"][0] + 1, 469, ":")   # a short path down to the road
buildings += BR_BUILDINGS
# v0.25 Yuhold (DRAFT), Kingdom 4: a mountain forge city carved into the rock south of the Barren Reach, behind the South Gate. Laid after everything else so no older seed moves.
# '%' is basalt floor and '^' is lava (solid, glowing). Streets are ':' and the plaza is 'P'.
YH = [150, 512, 250, 574]
crect(231, 507, 232, 512, ":")                                  # the South Gate corridor through the Reach's rock
crect(151, 513, 249, 573, "%")                                  # the basalt floor of the forge city
crect(231, 513, 232, 547, ":")                                  # the avenue from the gate down to the Magma Fields
crect(162, 530, 247, 530, ":"); crect(162, 542, 247, 542, ":")  # the Hammer Row and the Slag Row
crect(224, 516, 240, 527, "P")                                  # Anvil Plaza
crect(151, 548, 249, 551, "^")                                  # the magma river
crect(229, 548, 234, 551, "=")                                  # the Cinder Bridge
crect(231, 552, 232, 566, ":")                                  # the stair road toward Hammerdeep
YH_BUILDINGS = [
    {"id": "cobra_hall", "name": "The Cobra Guild Hall", "kind": "guild", "guild": "cobra", "look": "dockshed", "x": 170, "y": 521, "w": 7, "h": 4, "roof": "#2a6a4a", "door": [173, 525],
     "keeper": "Asu Vexley", "lines": ["A low green hall with a coiled iron snake over the door and a heavy sword hung like a sign. Nobody here asks who sent you.", "Independent fighters who answer to nobody. A sign says: Strike first, apologise never, pay your own rent."]},
    {"id": "moon_hall", "name": "The Moon Guild Hall", "kind": "guild", "guild": "moon", "look": "slipway", "x": 182, "y": 521, "w": 7, "h": 4, "roof": "#3a5ab0", "door": [185, 525],
     "keeper": "Nora Valcrest", "lines": ["A blue and silver hall with a crescent over the door and banners that always lean the same way, as if a wind lives inside.", "Royal knights and elite guards. A sign says: Keep pace. The wind does not wait, and neither does the commander."]},
    {"id": "brannoch_hall", "name": "Brannoch Hall", "kind": "hall", "look": "ropeloft", "x": 194, "y": 521, "w": 7, "h": 4, "roof": "#8a2a2a", "door": [197, 525],
     "keeper": "Aren Brannoch", "lines": ["A forge-lord's hall with a silver hammer on crimson over the lintel. Every smith in the building is paid double and knows it.", "House Brannoch refuses bound labor. They will help anyone who breaks the Order."]},
    {"id": "forgewrights_hall", "name": "The Forgewrights' Hall", "kind": "hall", "look": "burrow", "x": 206, "y": 521, "w": 7, "h": 4, "roof": "#5a4a3a", "door": [209, 525],
     "keeper": "Brunna Halvek", "lines": ["A long hall of black brick with a ring of anvils for a fence. The smell is coal and hot iron.", "The Forgewrights, smiths and armorers. The only guild allowed to trade with the dwarves of Hammerdeep."]},
    {"id": "yh_forge", "name": "Hammer Row Forge", "kind": "blacksmith", "x": 170, "y": 534, "w": 5, "h": 4, "roof": "#6a2f2f", "door": [172, 538],
     "keeper": "Jin Yun", "lines": ["Prince Jin Yun forges blades for commoners for free, and keeps a very full order book because of it.", "The anvil rings from before dawn. Oathbound steel, not-quite-royal prices."]},
    {"id": "high_forge", "name": "The High Forge", "kind": "hall", "look": "burrow", "x": 182, "y": 534, "w": 8, "h": 4, "roof": "#b8483a", "door": [186, 538],
     "keeper": "Haldor Yun", "lines": ["The forge-king's own hall. A great anvil sits in the middle of the floor like a throne, and the king's hands are burned to leather.", "Haldor Yun still works his own anvil every morning, loudly, with the door open."]},
    {"id": "slag_tap", "name": "The Slag Tap", "kind": "hall", "look": "dockshed", "x": 196, "y": 534, "w": 7, "h": 4, "roof": "#7a4a2a", "door": [199, 538],
     "keeper": "Innkeeper", "lines": ["A smoky tavern built around a working stove. The tables are anvil-stone, the stew is hot and the stools are bolted down for a reason.", "Smiths drink here at the end of a shift and tell the same three stories."]},
    {"id": "mountain_lodge", "name": "The Climbers' Lodge", "kind": "hall", "look": "leanto", "x": 209, "y": 534, "w": 7, "h": 4, "roof": "#6a7a8a", "door": [212, 538],
     "keeper": "Ayumi Takahara", "lines": ["A timber lodge with rope on every hook and a rack of ice axes by the stove. A refuge for climbers who came down hurt.", "Ayumi Takahara keeps the beds warm and the maps honest."]},
    {"id": "builders_hall", "name": "The Builders' Hall", "kind": "hall", "look": "ropeloft", "x": 222, "y": 534, "w": 7, "h": 4, "roof": "#9a8a6a", "door": [225, 538],
     "keeper": "Mei Yun", "lines": ["The master builder's studio: roof models, joinery samples and a drawing table the size of a boat.", "Mei Yun designed Yuhold's great halls and an abandoned sea castle somebody could still buy."]},
    {"id": "magma_study", "name": "The Magma Study", "kind": "hall", "look": "slipway", "x": 236, "y": 534, "w": 7, "h": 4, "roof": "#c8400f", "door": [239, 538],
     "keeper": "Oskar Brandt", "lines": ["A hall with a floor of black glass and a slow glow coming up through the cracks. Everything is slightly warmer than it should be.", "Oskar Brandt melts ore without a furnace and lets visitors watch if they are polite."]},
]
for b in YH_BUILDINGS:
    crect(b["x"], b["y"], b["x"] + b["w"] - 1, b["y"] + b["h"] - 1, "%")
    crect(b["door"][0], b["door"][1], b["door"][0] + 1, 530 if b["y"] < 530 else 542, ":")   # a short path from each door down to its street
buildings += YH_BUILDINGS
# v0.25.4 Anvil Plaza market stalls (DRAFT): four small stalls on the plaza, on the plaza edges, clear of the avenue (x231-232), the lamps and the people who stand there. Their shops are in data/businesses.json (tools/build_anvil_plaza.py).
AP_STALLS = [
    {"id": "ap_spice", "name": "Nneka's Spice and Indigo Stall", "kind": "shop", "look": "leanto", "x": 225, "y": 516, "w": 3, "h": 2, "roof": "#c8601a", "door": [226, 518], "keeper": "Nneka Obuya", "lines": ["Sacks of spice and cloth the color of deep water."]},
    {"id": "ap_tea", "name": "Dorje's Tea and Wool Stall", "kind": "shop", "look": "leanto", "x": 236, "y": 516, "w": 3, "h": 2, "roof": "#7a2a2a", "door": [237, 518], "keeper": "Dorje Tashi", "lines": ["A kettle that never goes cold and wool in every shade of brown."]},
    {"id": "ap_lantern", "name": "Haruka's Lantern Stall", "kind": "shop", "look": "leanto", "x": 225, "y": 525, "w": 3, "h": 2, "roof": "#a8325a", "door": [226, 527], "keeper": "Haruka Mori", "lines": ["Paper lanterns and glass chimes that ring in the forge heat."]},
    {"id": "ap_pastry", "name": "Lucia's Pastry Stall", "kind": "shop", "look": "leanto", "x": 236, "y": 525, "w": 3, "h": 2, "roof": "#e0a040", "door": [237, 527], "keeper": "Lucia Marron", "lines": ["Warm pastries under a cloth, and a queue that starts at dawn."]},
]
buildings += AP_STALLS
# v0.26.7 Yuhold Springs (DRAFT): a bathhouse, a black sand garden and a tea pavilion on the quiet south shore of the Cinder Bridge, joined to the stair road by a street at y562.
YH_SPRINGS = [
    {"id": "yh_baths", "name": "Cinder Steam Baths", "kind": "shop", "look": "onsen", "x": 204, "y": 553, "w": 7, "h": 5, "roof": "#5a4a4a", "door": [207, 558],
     "keeper": "The bathhouse keeper (DRAFT)", "lines": ["Steam rises off a basalt basin that the mountain keeps hot for free. Three pools sit at three temperatures, and a lava glow turns the steam copper.", "A sign in tidy script: Rinse first. The mountain is generous, not clean."]},
    {"id": "yh_garden", "name": "The Black Sand Garden", "kind": "shop", "look": "sandgarden", "x": 214, "y": 555, "w": 6, "h": 3, "roof": "#2a2a30", "door": [216, 558],
     "keeper": "The garden keeper (DRAFT)", "lines": ["Black sand raked into slow waves around five red stones. Nobody walks on it. The lava glow does the rest.", "A sign: Sit. Look until the stones become islands."]},
    {"id": "yh_teahouse", "name": "Ember Tea Pavilion", "kind": "shop", "look": "sukiya", "x": 222, "y": 554, "w": 6, "h": 4, "roof": "#8a3a2a", "door": [224, 558],
     "keeper": "The tea pavilion keeper (DRAFT)", "lines": ["A little open pavilion with a kettle that has never gone cold. The tea is hot, the floor is warmer."]},
]
for b in YH_SPRINGS:
    crect(b["x"], b["y"], b["x"] + b["w"] - 1, b["y"] + b["h"] - 1, "%")
crect(207, 559, 208, 562, ":"); crect(216, 559, 217, 562, ":"); crect(224, 559, 225, 562, ":"); crect(207, 562, 233, 562, ":")   # doors to the street, and the street to the stair road
buildings += YH_SPRINGS
# v0.26.8 Yuhold Harbor and the Ironhewn (DRAFT). A sea-cliff inlet cut into the rock east of the stair road: a quay street at y564, a harbor master's lodge, a fish market and a pier over the water ('~' lets you fish).
# The Ironhewn greatsword guild hall stands at the end of the guild row (x214 to 220), door to the Hammer Row.
crect(247, 554, 258, 572, "~")                                   # the inlet, open to the sea beyond the cliff
crect(233, 564, 245, 564, ":")                                   # the quay street, joined to the stair road
crect(246, 563, 253, 565, "=")                                   # the pier
YH_HARBOR = [
    {"id": "yh_harbor_lodge", "name": "The Harbor Master's Lodge", "kind": "hall", "look": "slipway", "x": 234, "y": 556, "w": 6, "h": 4, "roof": "#4a6a8a", "door": [236, 560],
     "keeper": "The harbor master (DRAFT)", "lines": ["A narrow lodge with a ship's bell over the door and a tide table chalked on a slate. Every window faces the water.", "The harbor master logs every boat that comes up the inlet, which is not many, and every one gets a name in the book."]},
    {"id": "yh_fishmarket", "name": "Cliffside Fish Market", "kind": "shop", "look": "dockshed", "x": 241, "y": 556, "w": 5, "h": 4, "roof": "#5a7a6a", "door": [243, 560],
     "keeper": "The fishmonger (DRAFT)", "lines": ["Crates of ice-packed catch and a cold stone counter. Gulls are not welcome and they come anyway.", "Rods for lending, fish for buying, and a pier that is open from first light."]},
    {"id": "ironhewn_hall", "name": "The Ironhewn Hall", "kind": "guild", "guild": "ironhewn", "look": "ropeloft", "x": 214, "y": 521, "w": 7, "h": 4, "roof": "#9aa8b8", "door": [217, 525],
     "keeper": "Sigrun Bjorn", "lines": ["A tall pale hall with a frost-white roof and a greatsword taller than the door leaned against the wall. The floor is scuffed in long arcs.", "The Ironhewn do not duel. A sign says: Swing big, finish it, and eat something afterwards."]},
]
for b in YH_HARBOR:
    crect(b["x"], b["y"], b["x"] + b["w"] - 1, b["y"] + b["h"] - 1, "%")
crect(236, 560, 237, 563, ":"); crect(243, 560, 244, 563, ":"); crect(217, 525, 218, 530, ":")   # door paths
buildings += YH_HARBOR
# v0.27.3 Sailing out of Yuhold Harbor (DRAFT): the inlet opens into a sea lane that runs south along the east cliff to the Gate Pier, where the harbor ferry stops.
# The Gate Pier is a ferry stop only (no road reaches it). The Gate Isles beyond it come in v0.27.4.
YH_PIER_LAMPS = [[252, 635], [252, 637]]
YH_LAMPS = [[x, y] for y in (516, 524, 532, 540, 546) for x in (229, 234)] + [[206, 563], [218, 563], [226, 563], [235, 565], [245, 565]] + [[x, 529] for x in (179, 191, 203, 215)] + [[x, 541] for x in (179, 193, 206, 219, 232, 245)]
# v0.25.1 Hammerdeep (DRAFT): the dwarf kingdom under Yuhold. The map grows south by 70 rows (below the dungeon blocks, so nothing moves), and the stair road
# from Yuhold's Cinder Bridge goes down through the Deep Gate. '%' is basalt floor, ':' streets, 'P' plazas, '~' the deep lake.
for _ in range(70): g.append(["H"] * W)
crect(231, 567, 232, 579, ":")                                  # the stair, from the Magma Fields down
crect(151, 580, 249, 640, "%")                                  # the cavern floor
crect(231, 580, 232, 626, ":")                                  # the Deep Avenue
crect(162, 596, 247, 596, ":"); crect(162, 608, 247, 608, ":")  # the Anvil Street and the Gem Street
crect(224, 582, 240, 592, "P")                                  # Deepstone Plaza
crect(238, 616, 248, 628, "~")                                  # the deep lake
HD = [150, 578, 250, 640]
crect(221, 614, 232, 615, ":"); crect(233, 622, 246, 622, "=")      # v0.25.5: the dock road and the pier out over the deep lake
# v0.27.3 (carved here because the Hammerdeep rows only exist from this point): the Yuhold sea lane runs from the inlet south along the east cliff to the Gate Pier
crect(252, 573, 258, 640, "~")                                   # the sea lane, cut through the cliff (x250 to 251 and x259 stay rock)
crect(252, 634, 254, 638, "=")                                   # the Gate Pier
# ---- v0.27.4 The Gate Isles (DRAFT): the map grows 110 columns east and the Yuhold sea lane opens into a strait. Maravel is a beach town, inspired by Sri Lanka. ----
# Nothing moves: the new columns are appended on the right, below row 545 they are open sea and above it cliff.
EXT6 = 110
OLD_W6 = W
for _yy, _row in enumerate(g):
    _row.extend(("~" if 550 <= _yy < len(g) - 3 else "H") * EXT6)
for _r in north: _r.extend("T" * EXT6)
W += EXT6
crect(OLD_W6 - 1, 573, OLD_W6 - 1, 640, "~")                     # the lane's east wall opens into the strait
import math as _m
def _blob(cx, cy, rx, ry, ch, ph=0.0):
    for yy in range(int(cy - ry * 1.2), int(cy + ry * 1.2) + 1):
        for xx in range(int(cx - rx * 1.2), int(cx + rx * 1.2) + 1):
            a = _m.atan2((yy - cy) / ry, (xx - cx) / rx); k = 1 + 0.07 * _m.sin(3 * a + ph) + 0.05 * _m.sin(5 * a + 1 + ph)
            if (((xx - cx) / rx) ** 2 + ((yy - cy) / ry) ** 2) <= k * k and 0 <= xx < W and 0 <= yy < len(g): g[yy][xx] = ch
_D = -22                                                           # the island sits 22 rows north of its first sketch (the sea band ends at y648)
MV = (322, 622 + _D)
def _cy(x0, y0, x1, y1, ch): crect(x0, y0 + _D, x1, y1 + _D, ch)

_blob(MV[0], MV[1], 31, 33, "n")                                  # Maravel: the beach ring
_blob(MV[0], MV[1], 26, 28, ".")                                  # and the green inside it
_cy(297, 621, 346, 622, ":"); _cy(300, 632, 345, 633, ":"); _cy(321, 604, 322, 652, ":")   # the main street, the south street and the long avenue
_cy(314, 615, 330, 628, "P")                                    # the Maravel Square, with the main street and the avenue crossing it
_cy(321, 621, 322, 622, ":"); _cy(300, 621, 313, 622, ":"); _cy(331, 621, 346, 622, ":")
_cy(287, 621, 296, 622, "=")                                    # Maravel Landing, the arrival pier
_cy(321, 653, 322, 662, "=")                                    # the Fishers' Dock
_cy(334, 602, 352, 616, "s")                                    # the paddies and fields, north-east
for _yy in range(603, 616, 2): _cy(335, _yy, 351, _yy, "W")
for _yy in range(604, 616, 4): _cy(336, _yy, 350, _yy, "~")     # irrigation ditches
MV_BUILDINGS = [
    {"id": "mv_harbor_office", "name": "Maravel Harbor Office", "kind": "hall", "look": "quayhouse", "x": 300, "y": 616, "w": 6, "h": 4, "roof": "#8a3a2a", "door": [302, 620],
     "keeper": "Kasun Perera (DRAFT)", "lines": ["A whitewashed office with a red tile roof and a ledger on every sill. The sign says: Every boat is welcome. Every boat is written down.", "Kasun logs each arrival from the ferry and the strait. He does it with the calm of a man who has seen every kind of weather and a few kinds of storm."]},
    {"id": "mv_tea_terrace", "name": "The Tea Terrace", "kind": "shop", "look": "teahouse", "x": 309, "y": 615, "w": 6, "h": 5, "roof": "#5a7a4a", "door": [311, 620],
     "keeper": "Dilini Fernando", "lines": ["Three tiers of green tea terrace painted on the wall and a kettle that has not gone cold since breakfast. The sign says: Sit. The tea will wait for you.", "Dilini grows the leaves in the hills of the main island and carries them down in baskets. She says the best cup is the one you did not hurry."]},
    {"id": "mv_spice_market", "name": "Maravel Spice Market", "kind": "shop", "look": "ropeloft", "x": 324, "y": 616, "w": 6, "h": 4, "roof": "#c8a050", "door": [326, 620],
     "keeper": "Amara Jayasinghe", "lines": ["Sacks of cinnamon bark, cloves and cardamom, and a smell that stays on your coat for a day. Coconut shells hang from the rafters as scoops.", "Amara sells spice and buys almost anything that came off a tree or out of the sea."]},
    {"id": "mv_gantry", "name": "The Gantry", "kind": "guild", "guild": "robot_guild", "look": "gantry", "x": 333, "y": 614, "w": 8, "h": 6, "roof": "#c8c8d4", "door": [337, 620],
     "keeper": "Damon Cash", "lines": ["A tall open hangar with a steel gantry crane, a painted fist over the door and a practice floor chalked in circles. Six tall frames stand along the wall, each wearing a banner.", "The Robot Guild trains pilots of walking frames. The sign says: Fists first, frames second, manners always."]},
    {"id": "mv_lagoon_inn", "name": "The Blue Lagoon Inn", "kind": "shop", "look": "walawwa", "x": 301, "y": 626, "w": 7, "h": 6, "roof": "#a8402a", "door": [304, 632],
     "keeper": "Priya Nadarajah", "lines": ["A long red-tiled house with a deep pillared verandah and a courtyard in the middle. The rooms open onto the water.", "Priya runs the inn with her sisters. The fish curry is a family secret and the verandah is for everyone."]},
    {"id": "mv_fishers_coop", "name": "Fishers' Cooperative", "kind": "shop", "look": "dockshed", "x": 312, "y": 627, "w": 6, "h": 5, "roof": "#3a6a8a", "door": [314, 632],
     "keeper": "Ravi Selvaraj", "lines": ["Nets on racks, ice in crates and a chalkboard of the day's catch. A stilt-fisher's pole leans in the corner, polished by a lot of hands.", "Ravi speaks for the fishers of Maravel. He sets the price fairly and he settles every argument before lunch."]},
    {"id": "mv_dagoba", "name": "The Dagoba of Quiet Waves", "kind": "hall", "look": "dagoba", "x": 318, "y": 606, "w": 7, "h": 6, "roof": "#f4f0e8", "door": [321, 612],
     "keeper": "Bhante Sumana (DRAFT)", "lines": ["A white bell-shaped dome on a round terrace with a gold spire and a ring of oil lamps. The sand around it is raked every dawn.", "Bhante Sumana keeps the shrine. He says the sea is the oldest teacher and it only ever repeats one lesson: let go, then come back."]},
]
for b in MV_BUILDINGS:
    b["y"] += _D; b["door"][1] += _D
    crect(b["x"], b["y"], b["x"] + b["w"] - 1, b["y"] + b["h"] - 1, "%")
buildings += MV_BUILDINGS
_cy(302, 620, 302, 620, ":"); _cy(311, 620, 311, 620, ":"); _cy(326, 620, 326, 620, ":"); _cy(337, 620, 337, 620, ":")
_cy(321, 612, 322, 613, ":")
_cy(304, 632, 304, 632, ":"); _cy(314, 632, 314, 632, ":")
MV_LAMPS = [[x, y + _D] for x, y in [[x, 620] for x in (299, 308, 316, 328, 340, 344)] + [[x, 634] for x in (302, 310, 318, 326, 334, 342)] + [[320, y] for y in (606, 614, 626, 640, 648)] + [[323, y] for y in (606, 640, 648)] + [[289, 620], [294, 620], [320, 656], [323, 656]]]
# Housing along the water: stilt homes on the beaches and long walawwa houses on the east shore. Plot data is in tools/build_gate_isles.py (the pads are cut here so every plot stands on land).
MV_PADS = [(294, 602, 5, 4), (294, 608, 5, 4), (296, 640, 5, 4), (299, 645, 5, 4), (308, 594, 5, 4), (314, 592, 5, 4), (347, 625, 7, 5), (347, 632, 7, 5), (340, 642, 7, 5), (339, 596, 6, 4)]
for _px, _py, _pw, _ph in MV_PADS:
    _py += _D
    crect(_px - 1, _py - 1, _px + _pw, _py + _ph + 1, "n")

# ---- v0.29 TWELVE ISLES (DRAFT, Maldives inspired): the map grows 110 more columns east. A ring of twelve small isles round a calm lagoon, a ferry from Maravel's east pier, and a small hub village on Bodu Cay. ----
EXT7 = 110
for _yy, _row in enumerate(g):
    _row.extend(("~" if 550 <= _yy < 649 else "H") * EXT7)
for _r in north: _r.extend("T" * EXT7)
W += EXT7
TI = [   # id, name, cx, cy, rx, ry, kind
    ("ti_bodu", "Bodu Cay", 396, 600, 12, 9, "hub"), ("ti_kuda", "Kuda Cay", 418, 584, 5, 4, "cay"), ("ti_thila", "Thila Reef Cay", 432, 572, 5, 4, "cay"),
    ("ti_faru", "Faru Ring", 448, 580, 7, 5, "ring"), ("ti_giri", "Giri Rock", 462, 592, 5, 5, "cay"), ("ti_hithi", "Hithi Cay", 470, 610, 5, 4, "cay"),
    ("ti_muli", "Muli Shoal", 458, 626, 6, 4, "cay"), ("ti_raa", "Raa Lantern", 440, 636, 6, 5, "lantern"), ("ti_nolhi", "Nolhi Cay", 422, 628, 5, 4, "cay"),
    ("ti_sandy", "Sandy Kuda", 408, 642, 4, 3, "cay"), ("ti_velaa", "Velaa Spit", 432, 606, 4, 3, "cay"), ("ti_dhoni", "Dhoni Cay", 414, 612, 5, 4, "cay")]
for _id, _nm, _cx, _cy2, _rx, _ry, _k in TI:
    _blob(_cx, _cy2, _rx, _ry, "n", ph=_cx * 0.37)
    if _k == "ring": _blob(_cx, _cy2, _rx - 3, _ry - 2, "~", ph=1.3)
    elif _rx >= 5: _blob(_cx, _cy2, _rx - 2, _ry - 1.5, ".", ph=_cx * 0.21)
crect(380, 599, 384, 600, "=")                                   # Bodu Cay Pier (ferry from Maravel's east pier)
crect(355, 599, 362, 600, "=")                                   # Maravel East Pier
TI_CHESTS = [{"id": "ch_" + _id, "x": _cx + (5 if _id == "ti_faru" else 0), "y": _cy2} for (_id, _nm, _cx, _cy2, _rx, _ry, _k) in TI if _id not in ("ti_bodu", "ti_raa")]
TI_NOTE_TEXT = {   # v0.29.2: the Diver's Logbook, ten loose pages left on the isles by Zahir the Counter (a PROPOSED character, DRAFT)
    "ti_kuda": ["Page 1. Kuda Cay. 212 shells counted on the east beach before breakfast. Nobody asked me to count them. That is how you know it matters.", "I leave this page weighted with a conch so the wind cannot read it first."],
    "ti_thila": ["Page 2. Thila Reef Cay. The water drops away here like a held breath. Dive in the morning, when the light comes down in ropes.", "A pearl lives in about one oyster in a thousand. I am not good at odds. I am good at mornings."],
    "ti_faru": ["Page 3. Faru Ring. A circle of sand with a pool in the middle, and the pool is deeper than the sea around it. I dropped a line and ran out of line.", "Whatever is down there, it is polite about it."],
    "ti_giri": ["Page 4. Giri Rock. Gulls own this place. I pay rent in crumbs. They accepted the first payment and raised the price.", "I hid something under the flat stone in the middle of the isle. Not treasure. A box of my best finds. You may need to look twice."],
    "ti_hithi": ["Page 5. Hithi Cay. The quietest isle. I came here to think and found out I had nothing to think about, which was a relief.", "The tide leaves long ripples in the sand, like a page the sea is still writing."],
    "ti_muli": ["Page 6. Muli Shoal. Too shallow for a boat and too deep for a nap. Dive from the north edge and mind the turtles. They have the right of way.", "Black pearls hide here, the kind that need a steady hand and a little experience."],
    "ti_nolhi": ["Page 7. Nolhi Cay. Palms, a fallen dhoni mast and a note from a fisher I never met: 'Thank you for the fish.' I wrote back. I hope the sea delivers.", "My second box is under the mast. Look on the sheltered side."],
    "ti_sandy": ["Page 8. Sandy Kuda. The smallest isle. It is mostly a sandbar with opinions. I stood on it at low tide and felt like a lighthouse with no light.", "Come at dusk. The whole lagoon turns the colour of the inside of a shell."],
    "ti_velaa": ["Page 9. Velaa Spit. A finger of sand pointing at the lighthouse, as if to say: that one, ask that one. Hassan Didi has been keeping the lamp since before I was counting.", "He keeps my tea warm and does not ask where I have been."],
    "ti_dhoni": ["Page 10. Dhoni Cay. Home. Ibrahim built my boat here and charged me in stories. I am good for the money, he says, but not for the stories.", "If you have read all ten pages, you have walked the whole lagoon. Take the pearl I left for whoever does. Tell Aishath that Zahir is well, and still counting."],
}
TI_NOTES = [{"id": "note_" + _id, "place": _id, "x": _cx + (-5 if _id == "ti_faru" else -2), "y": _cy2, "title": "A page of the Diver's Logbook", "lines": TI_NOTE_TEXT[_id]} for (_id, _nm, _cx, _cy2, _rx, _ry, _k) in TI if _id in TI_NOTE_TEXT]
TI_BUILDINGS = [
    {"id": "ti_pearl_hut", "name": "The Pearl Diver's Hut", "kind": "shop", "look": "stilt", "x": 390, "y": 594, "w": 5, "h": 3, "roof": "#c8a050", "door": [392, 597],
     "keeper": "Aishath Naseem", "lines": ["A little hut on stilts with a drying rack of nets and a bowl of seawater in the doorway. Pearls the size of peas sit in the bowl, each one on a square of blue cloth.", "Aishath Naseem has dived this lagoon since she was nine. She will not tell you where the good oysters are, but she will tell you where they are not."]},
    {"id": "ti_boatyard", "name": "The Dhoni Boatyard", "kind": "hall", "look": "boathouse", "x": 398, "y": 594, "w": 7, "h": 4, "roof": "#8a5a3a", "door": [401, 598],
     "keeper": "Ibrahim Rasheed", "lines": ["A long shed open to the water, with a half-built dhoni on the slip and ropes coiled like sleeping snakes. The hull planks are bent by steam and patience.", "Ibrahim Rasheed builds boats the old way, with coconut rope and no nails. He says nails are for people who do not trust the sea. He is not wrong."]},
    {"id": "ti_reef_cafe", "name": "The Reef Cafe", "kind": "shop", "look": "quayhouse", "x": 390, "y": 603, "w": 7, "h": 4, "roof": "#2a8a9a", "door": [393, 607],
     "keeper": "Mariyam Shifa", "lines": ["Tables on a deck over the lagoon, with a fish drying line and a chalkboard that only says: tuna. Everything else is a surprise.", "Mariyam Shifa serves what the boats bring in. The breakfast is a tuna and coconut mash with flatbread. Do not ask what it is called. Ask for more."]},
    {"id": "ti_raa_light", "name": "The Raa Lantern", "kind": "hall", "look": "tower", "x": 438, "y": 631, "w": 4, "h": 4, "roof": "#f0ece0", "door": [440, 635],
     "keeper": "Hassan Didi", "lines": ["A white tower on a spit of sand, with a red lamp room and a ladder that goes up and up. At night the beam sweeps the whole lagoon.", "Hassan Didi has kept the lamp lit for thirty years. He says the lagoon is calm because the lamp is always on. He knows that is not how it works. He keeps it lit anyway."]},
]
for b in TI_BUILDINGS:
    crect(b["x"], b["y"], b["x"] + b["w"] - 1, b["y"] + b["h"] - 1, "%")
    crect(b["door"][0], b["door"][1], b["door"][0], b["door"][1], ":")
buildings += TI_BUILDINGS
crect(392, 597, 392, 602, ":"); crect(392, 602, 401, 602, ":"); crect(385, 599, 401, 599, ":"); crect(401, 598, 401, 599, ":")   # little paths between the hut, cafe, boatyard and pier
TI_LAMPS = [[386, 599], [392, 600], [400, 599], [440, 636]]

# ---- v0.30 LIENHOA (DRAFT, Vietnam inspired): the map grows 110 more columns east. A lantern town in a river delta: a lotus pond and pagoda, canals with bridges, rice terraces, a floating market, and a ferry from Hithi Cay. ----
EXT8 = 110
for _yy, _row in enumerate(g):
    _row.extend(("~" if 550 <= _yy < 649 else "H") * EXT8)
for _r in north: _r.extend("T" * EXT8)
W += EXT8
LH = (546, 600)
_blob(LH[0], LH[1], 30, 28, "n"); _blob(LH[0], LH[1], 25, 23, ".", ph=0.8)      # the delta island: sand ring, green inside
crect(476, 610, 483, 611, "=")                                                  # Hithi Cay East Pier
crect(506, 610, 519, 611, "=")                                                  # Lienhoa Landing
crect(519, 600, 574, 601, ":")                                                  # Lantern Street
crect(519, 610, 574, 611, ":")                                                  # the south street
crect(546, 586, 547, 626, ":")                                                  # the Lotus Avenue
crect(538, 591, 555, 608, "P")                                                  # Lotus Square
crect(546, 600, 547, 601, ":")
crect(537, 583, 542, 589, "~"); crect(551, 583, 556, 589, "~")                  # the lotus ponds either side of the pagoda
crect(520, 616, 574, 617, "~")                                                  # the long canal
for _bx in (527, 546, 566): crect(_bx, 616, _bx + 1, 617, "=")                  # bridges over it (the avenue crosses at 546)
crect(556, 582, 565, 590, "s")                                                  # rice terraces, north-east
for _yy in range(583, 591, 2): crect(557, _yy, 564, _yy, "W")
crect(546, 626, 547, 636, "=")                                                  # the boardwalk down to the floating market
crect(530, 636, 563, 637, "=")                                                  # the floating market boardwalk
LH_PADS = [(538, 619, 5, 4), (551, 619, 5, 4), (557, 619, 5, 4), (561, 612, 0, 0)][:3] + [(530, 578, 6, 5), (523, 584, 6, 5), (556, 577, 6, 4)]
for _px, _py, _pw, _ph in LH_PADS:
    for _yy in range(_py - 1, _py + _ph + 1):
        for _xx in range(_px - 1, _px + _pw + 1):
            if g[_yy][_xx] in "n.": g[_yy][_xx] = "."
LH_BUILDINGS = [
    {"id": "lh_ferry_house", "name": "Lienhoa Ferry House", "kind": "hall", "look": "quayhouse", "x": 521, "y": 595, "w": 6, "h": 5, "roof": "#3a6a8a", "door": [523, 600],
     "keeper": "Tran Quoc Hung", "lines": ["A blue-roofed office at the head of the landing, with a ferry board chalked in two languages and a brass bell for latecomers. A paper lantern hangs in every window.", "Tran Quoc Hung writes down every boat. He says the delta has more boats than people and that only the people complain."]},
    {"id": "lh_steam_pot", "name": "The Steam Pot", "kind": "shop", "look": "ochre", "x": 529, "y": 594, "w": 6, "h": 6, "roof": "#7a4a2a", "door": [531, 600],
     "keeper": "Bui Thi Lan", "lines": ["A narrow ochre shophouse with a big pot on the step. The steam smells of star anise, ginger and charred onion before you can read the sign.", "Bui Thi Lan has made the broth since before sunrise. She says the secret is the first hour, and she will not say which hour that is."]},
    {"id": "lh_lotus_pagoda", "name": "The Lotus Pillar Pagoda", "kind": "hall", "look": "lotus", "x": 543, "y": 584, "w": 7, "h": 6, "roof": "#c8402a", "door": [546, 590],
     "keeper": "Thay Minh Tue", "lines": ["A small red-roofed shrine on a single stone pillar, standing in a pond of pink lotus. A stone path crosses the water to a bell and a bowl of incense.", "Thay Minh Tue keeps the pagoda. He says the lotus grows out of mud and never seems embarrassed about it."]},
    {"id": "lh_egg_coffee", "name": "The Egg Coffee House", "kind": "shop", "look": "ochre", "x": 557, "y": 594, "w": 6, "h": 6, "roof": "#2a6a5a", "door": [559, 600],
     "keeper": "Pham Minh Chau", "lines": ["A tall, slim shophouse with low stools on the pavement and a copper pot on every table. The whole street smells of dark coffee and sweet cream.", "Pham Minh Chau whisks the cream until it holds a spoon. He swears the recipe came from a winter with no milk and a great deal of imagination."]},
    {"id": "lh_silk_lanterns", "name": "Silk and Lantern Works", "kind": "shop", "look": "ochre", "x": 565, "y": 593, "w": 7, "h": 7, "roof": "#8a3a2a", "door": [568, 600],
     "keeper": "Le Thu Ha", "lines": ["A workshop ceiling hung with a hundred paper lanterns in every color, and a loom clacking at the back. The light in here is the color of a late afternoon that never ends.", "Le Thu Ha weaves the silk and folds the lanterns. She says a lantern is a wish with a wick."]},
    {"id": "lh_puppet_theatre", "name": "The Water Puppet Theatre", "kind": "hall", "look": "boathouse", "x": 521, "y": 603, "w": 8, "h": 6, "roof": "#a8402a", "door": [524, 609],
     "keeper": "Nguyen Hoang Yen", "lines": ["A pavilion standing in a shallow pond, with a painted gate and a curtain of bamboo. The puppets dance on the water and the puppeteers stand hidden waist-deep behind the screen.", "Nguyen Hoang Yen leads the troupe. The stories are old: a dragon, a fisher, a buffalo boy and a very smug fish. The fish always wins."]},
    {"id": "lh_market_hall", "name": "Lienhoa Market Hall", "kind": "shop", "look": "ropeloft", "x": 534, "y": 604, "w": 7, "h": 6, "roof": "#c8a050", "door": [537, 610],
     "keeper": "Vo Van Tam", "lines": ["A covered hall of baskets and sacks, with rice stacked to the rafters and a smell of fish sauce, lime and fresh herbs. Every stall has a scale and a stool.", "Vo Van Tam keeps the hall. He buys what the delta grows and sells what the delta needs, and he is never, ever, in a hurry."]},
    {"id": "lh_baskets", "name": "The Net and Basket Cooperative", "kind": "hall", "look": "dockshed", "x": 554, "y": 604, "w": 7, "h": 6, "roof": "#3a6a8a", "door": [557, 610],
     "keeper": "Dang Van Bao", "lines": ["A shed of woven baskets, fish traps and round coracle boats stacked on end. The weavers sit in a row, and a radio plays something slow.", "Dang Van Bao leads the weavers. He says a good basket knows exactly what it is carrying."]},
    {"id": "lh_boat_fruit", "name": "The Fruit Boat", "kind": "shop", "look": "dockshed", "x": 532, "y": 632, "w": 6, "h": 4, "roof": "#c8802a", "door": [534, 636],
     "keeper": "Ngo Thi Mai", "lines": ["A long wooden boat tied to the boardwalk, heaped with pineapple, lotus seed pods and green coconut. A pole at the bow holds up a sample of everything for sale.", "Ngo Thi Mai says the first rule of the floating market is that you can hear it before you see it. The second rule is bring small change."]},
    {"id": "lh_boat_craft", "name": "The Conical Hat Boat", "kind": "shop", "look": "dockshed", "x": 555, "y": 632, "w": 6, "h": 4, "roof": "#8a6a3a", "door": [557, 636],
     "keeper": "Hoang Van Khoa", "lines": ["A flat boat piled with woven hats, rice paper and bundled incense, shaded by a tilted cone of palm leaf. Everything on it is for sale and everything on it is also a little bit of an umbrella.", "Hoang Van Khoa trades hats for stories. He says the best price for a conical hat is a good argument."]},
]
for b in LH_BUILDINGS:
    crect(b["x"], b["y"], b["x"] + b["w"] - 1, b["y"] + b["h"] - 1, "%")
    crect(b["door"][0], b["door"][1], b["door"][0], b["door"][1], ":" if b["door"][1] < 628 else "=")
buildings += LH_BUILDINGS
crect(524, 609, 524, 610, ":")
LH_CHESTS = [{"id": "ch_lienhoa_1", "x": 531, "y": 586}, {"id": "ch_lienhoa_2", "x": 570, "y": 606}]
LH_LAMPS = [[x, 599] for x in (521, 527, 534, 541, 552, 558, 564, 572)] + [[x, 612] for x in (520, 530, 541, 553, 563, 573)] + [[545, y] for y in (590, 604, 614, 624)] + [[548, y] for y in (590, 604, 614, 624)] + [[512, 609], [483, 609], [534, 638], [545, 638], [557, 638]]

# ---- v0.31 THE TIDEGATE (DRAFT, Indonesia inspired): the map grows 110 more columns east. A harbor island with customs and a lighthouse, a chained sea gate, and Coral Gate Landing beyond it. The link to Kingdom 5. ----
EXT9 = 110
for _yy, _row in enumerate(g):
    _row.extend(("~" if 550 <= _yy < 649 else "H") * EXT9)
for _r in north: _r.extend("T" * EXT9)
W += EXT9
TG = (624, 600)
_blob(TG[0], TG[1], 22, 24, "n", ph=0.4); _blob(TG[0], TG[1], 17, 18, ".", ph=1.1)
crect(575, 600, 586, 601, "=")                                                  # Lienhoa East Pier
crect(594, 600, 604, 601, "=")                                                  # Tidegate Pier
crect(603, 600, 644, 601, ":"); crect(603, 610, 644, 611, ":"); crect(623, 586, 624, 625, ":")   # the street, the south street, the stair avenue
crect(664, 550, 667, 648, "H"); crect(664, 596, 667, 603, "~")                  # the sea wall of the Tidegate, with its one opening (the chain)
_blob(686, 600, 9, 11, "n", ph=0.7); _blob(686, 600, 6, 8, ".", ph=0.3)         # Coral Gate Landing, beyond the gate
crect(676, 600, 681, 601, "=")                                                  # Coral Gate Dock
TG_BUILDINGS = [
    {"id": "tg_harbor_office", "name": "The Harbor Master's Office", "kind": "hall", "look": "quayhouse", "x": 604, "y": 594, "w": 6, "h": 6, "roof": "#2a6a8a", "door": [606, 600],
     "keeper": "Wayan Suryadi", "lines": ["A teak office over the quay with a wall of tide tables and a brass bell. A map of the east coast is pinned beside the door, with one corner held down by a very old teacup.", "Wayan Suryadi keeps the Tidegate. He says the chain is not there to keep people out. It is there to make sure someone knows who is coming in."]},
    {"id": "tg_customs", "name": "Customs and Pearl Exchange", "kind": "shop", "look": "ropeloft", "x": 612, "y": 594, "w": 7, "h": 6, "roof": "#c8a050", "door": [615, 600],
     "keeper": "Sari Lestari", "lines": ["A busy hall of scales, stamps and little velvet trays. Pearls, cloves and rolled cloth change hands under a hanging lamp with a very patient moth.", "Sari Lestari weighs everything and writes it down twice. She says honest scales make everyone friends, eventually."]},
    {"id": "tg_lighthouse", "name": "The Tidegate Light", "kind": "hall", "look": "tower", "x": 622, "y": 594, "w": 5, "h": 6, "roof": "#f0ece0", "door": [624, 600],
     "keeper": "Ketut Arimbawa", "lines": ["A white tower with a green lamp room, so ships from the east know this is the right gate and not the dangerous one. A ladder runs up inside, and every rung has a name scratched into it.", "Ketut Arimbawa lights the lamp at dusk and talks to it until dawn. It listens better than most people."]},
    {"id": "tg_envoy", "name": "The Envoy's Pavilion", "kind": "hall", "look": "joglo", "x": 630, "y": 592, "w": 8, "h": 8, "roof": "#7a3a2a", "door": [633, 600],
     "keeper": "Dewi Anggraini", "lines": ["An open timber pavilion under a tall stepped roof, with carved posts, a gold-leaf ceiling and a table laid with tea. A cushion is set out for every visitor, and the one at the head of the room is not for you.", "Dewi Anggraini speaks for Thalassor at the Tidegate. She says the sea is a long road and a short conversation."]},
    {"id": "tg_inn", "name": "The Tidegate Inn", "kind": "shop", "look": "walawwa", "x": 606, "y": 604, "w": 7, "h": 6, "roof": "#8a3a2a", "door": [609, 610],
     "keeper": "Bagus Pratama", "lines": ["A wide house with a pillared verandah, a courtyard of frangipani and a smell of fried rice that stops sailors in the street. Rooms open onto a view of the chain.", "Bagus Pratama keeps the inn. He feeds anyone who arrives at the gate, whether they are cleared or not."]},
    {"id": "tg_coral_watch", "name": "The Coral Gate Watch", "kind": "hall", "look": "stilt", "x": 683, "y": 592, "w": 5, "h": 4, "roof": "#7a5a3a", "door": [685, 596],
     "keeper": "Made Wirawan", "lines": ["A small watchhouse on stilts at the edge of the reef, with a flag of the sea kingdom snapping over it. The ladder is down, and a very polite lantern hangs by the door.", "Made Wirawan greets arrivals from the west. The coast beyond is Thalassor, and the next chapter of the road starts here."]},
]
for b in TG_BUILDINGS:
    crect(b["x"], b["y"], b["x"] + b["w"] - 1, b["y"] + b["h"] - 1, "%")
    crect(b["door"][0], b["door"][1], b["door"][0], b["door"][1], ":")
buildings += TG_BUILDINGS
crect(685, 596, 685, 600, ":"); crect(682, 600, 685, 600, ":")
TG_CHESTS = [{"id": "ch_tidegate_1", "x": 611, "y": 587}, {"id": "ch_tidegate_2", "x": 638, "y": 616}]
TG_LAMPS = [[x, 599] for x in (603, 611, 620, 628, 640)] + [[x, 612] for x in (604, 615, 628, 640)] + [[622, y] for y in (590, 606, 618)] + [[625, y] for y in (590, 606, 618)] + [[593, 599], [662, 594], [662, 605], [669, 594], [669, 605], [675, 599]]

# ---- v0.32 TIRTANA (DRAFT, Indonesia inspired): the map grows 110 more columns east. The first town of Kingdom 5 (Thalassor): joglo halls, a spice exchange, batik dye works, a jewel enchanters' hall and rice terraces, joined to Coral Gate Landing by a boardwalk. ----
EXT10 = 110
for _yy, _row in enumerate(g):
    _row.extend(("~" if 550 <= _yy < 649 else "H") * EXT10)
for _r in north: _r.extend("T" * EXT10)
W += EXT10
TH = (748, 600)
_blob(TH[0], TH[1], 34, 30, "n", ph=0.9); _blob(TH[0], TH[1], 29, 25, ".", ph=1.7)
crect(690, 600, 716, 601, "=")                                                  # the Kingdom 5 boardwalk from Coral Gate Landing
crect(715, 600, 783, 601, ":"); crect(715, 612, 783, 613, ":"); crect(745, 588, 746, 628, ":")   # the street, the south street, the Raja's Avenue
crect(736, 590, 755, 609, "P")                                                  # Pendopo Square
crect(745, 600, 746, 601, ":")
crect(765, 580, 777, 590, "s")                                                  # rice terraces, north-east
for _yy in range(581, 591, 2): crect(766, _yy, 776, _yy, "W")
TH_PADS = [(738, 620, 5, 4), (752, 620, 5, 4), (722, 582, 7, 5), (755, 582, 7, 5)]
for _px, _py, _pw, _ph in TH_PADS:
    for _yy in range(_py - 1, _py + _ph + 1):
        for _xx in range(_px - 1, _px + _pw + 1):
            if g[_yy][_xx] in "n.": g[_yy][_xx] = "."
TH_BUILDINGS = [
    {"id": "tir_harbor_house", "name": "Tirtana Harbor House", "kind": "hall", "look": "quayhouse", "x": 719, "y": 594, "w": 6, "h": 6, "roof": "#2a8a8a", "door": [721, 600],
     "keeper": "Gede Santika", "lines": ["A teal-roofed office at the foot of the boardwalk, with a tide board in three scripts and a brass compass nailed to the doorpost. Spice crates are stacked waist high in the doorway.", "Gede Santika keeps the harbor book. He says Tirtana has welcomed ships since before it had a name, and that the name came later, mostly as an argument."]},
    {"id": "tir_spice_exchange", "name": "The Spice Exchange", "kind": "shop", "look": "ropeloft", "x": 727, "y": 593, "w": 7, "h": 7, "roof": "#b8602e", "door": [730, 600],
     "keeper": "Ni Luh Purnama", "lines": ["A tall loft of sacks and scales and little brass spoons. Cloves hang in bundles, vanilla pods lie in a bed of cloth and the whole room smells like the best part of a holiday.", "Ni Luh Purnama prices the coast's spice every morning. She says a good price is one that makes both sides a little unhappy and very well fed."]},
    {"id": "tir_kopi_house", "name": "The Kopi House", "kind": "shop", "look": "teahouse", "x": 757, "y": 595, "w": 6, "h": 5, "roof": "#5a3a2a", "door": [759, 600],
     "keeper": "Agus Widodo", "lines": ["A small terrace house with low tables, glass cups and a coal brazier going all day. Satay smoke drifts from the stall at the corner.", "Agus Widodo brews coffee thick enough to hold a spoon upright. He says you let the grounds settle, and so do your opinions."]},
    {"id": "tir_batik_works", "name": "The Batik Dye Works", "kind": "shop", "look": "dockshed", "x": 765, "y": 594, "w": 7, "h": 6, "roof": "#3a4a8a", "door": [768, 600],
     "keeper": "Ratna Sumarni", "lines": ["An open shed hung with long cloths drying on bamboo poles, blue and brown and white, patterned like water and flowers. A little copper pen sits on every bench, steaming with hot wax.", "Ratna Sumarni draws the patterns with wax and dips them in dye. She says a mistake is just a new pattern that nobody planned."]},
    {"id": "tir_pendopo", "name": "The Raja's Pendopo", "kind": "hall", "look": "joglo", "x": 738, "y": 580, "w": 9, "h": 8, "roof": "#6a3a2a", "door": [742, 588],
     "keeper": "Raden Hartono", "lines": ["A grand open pavilion under a stepped roof on carved teak posts, with a gamelan set waiting in the shade. Governors have been receiving guests here for as long as the posts have been dark.", "Raden Hartono is the steward. He sets the cushions, pours the tea and knows exactly who sits where. He says a pavilion is mostly a promise that the roof will be there."]},
    {"id": "tir_inn", "name": "The Frangipani Inn", "kind": "shop", "look": "walawwa", "x": 721, "y": 606, "w": 7, "h": 6, "roof": "#a8402a", "door": [724, 612],
     "keeper": "Ibu Siti Rahayu", "lines": ["A long pillared house around a courtyard of frangipani, with a verandah that catches every breeze. Rooms open onto the water.", "Ibu Siti Rahayu runs the inn. She says a guest is a relative who has not yet been fed."]},
    {"id": "tir_jewel_hall", "name": "The Jewel Enchanters' Hall", "kind": "shop", "look": "joglo", "x": 730, "y": 604, "w": 8, "h": 8, "roof": "#8a2a4a", "door": [734, 612],
     "keeper": "Kadek Sudarma", "lines": ["A joglo hall with silver filigree hung in the rafters like frozen rain. A row of workbenches faces the sea, and every bench has a lamp and a small velvet tray.", "Kadek Sudarma sets stones and sings to them while he works. He says Thalassor's best white magic is the kind you wear on your hand."]},
    {"id": "tir_boatwrights", "name": "Joko's Yard", "kind": "shop", "look": "boathouse", "x": 760, "y": 606, "w": 8, "h": 6, "roof": "#7a5a3a", "door": [763, 612],
     "keeper": "Joko Prasetyo", "lines": ["A long shed open to the water with a half-built prahu on the slip, her outrigger resting against the wall. The planks are joined with wooden pegs and nothing else.", "Joko Prasetyo builds boats for the fleet and makes it look like carpentry and feel like a conversation."]},
]
for b in TH_BUILDINGS:
    crect(b["x"], b["y"], b["x"] + b["w"] - 1, b["y"] + b["h"] - 1, "%")
    crect(b["door"][0], b["door"][1], b["door"][0], b["door"][1], ":")
buildings += TH_BUILDINGS
TH_CHESTS = [{"id": "ch_tirtana_1", "x": 726, "y": 590}, {"id": "ch_tirtana_2", "x": 772, "y": 618}]
TH_LAMPS = [[x, 599] for x in (716, 723, 732, 740, 752, 760, 770, 780)] + [[x, 614] for x in (718, 730, 742, 754, 768, 780)] + [[744, y] for y in (590, 604, 618, 626)] + [[747, y] for y in (590, 604, 618, 626)] + [[694, 599], [702, 599], [710, 599]]
# ---------- v0.33 Coral Square (DRAFT): the underwater region east of Tirtana. Reached only by diving; walls close the surface sea. ----------
EXT11 = 110
for _yy, _row in enumerate(g):
    _row.extend(("~" if 550 <= _yy < 649 else "H") * EXT11)
for _r in north: _r.extend("T" * EXT11)
W += EXT11
crect(800, 550, 919, 648, "H")                                                   # the surface sea ends here; below it is the reef
crect(784, 606, 791, 607, "=")                                                   # the dive pier on Tirtana's east shore
_blob(838, 600, 26, 44, "n", ph=0.5)                                             # the Coral Wilds seabed
crect(866, 556, 869, 644, "H"); crect(866, 596, 869, 603, "n")                   # the reef wall, with the Coral Gate
_blob(893, 600, 25, 40, "n", ph=1.3)                                             # Coral Square seabed
crect(868, 596, 872, 603, "n")
crect(884, 592, 901, 608, "P"); crect(870, 600, 917, 601, ":"); crect(870, 613, 917, 614, ":"); crect(870, 630, 917, 631, ":"); crect(893, 572, 894, 634, ":")
CS_BUILDINGS = [
    {"id": "cs_pinisi_armory", "name": "The Floating Pinisi Armory", "kind": "shop", "look": "boathouse", "x": 872, "y": 582, "w": 8, "h": 7, "roof": "#7a4a2a", "door": [875, 589], "keeper": "Daeng Rahim",
     "lines": ["The air-trapped hull of an old pinisi schooner, anchored under a reef ledge with its masts pointing at the floor. Racks of web-tendon cuffs and gill collars hang where the cargo used to be.", "Daeng Rahim keeps it. The hull still creaks when a current passes, and he says that means it is happy."]},
    {"id": "cs_warung_arus", "name": "Warung Arus", "kind": "shop", "look": "teahouse", "x": 904, "y": 584, "w": 6, "h": 5, "roof": "#b8602e", "door": [906, 589], "keeper": "Mbok Wati",
     "lines": ["A cozy counter over a warm vent, with pressure tubes hissing softly and squeeze-gourds lined up like little green bells. It smells of ginger, turmeric and tamarind.", "Mbok Wati pours jamu for everyone, the cold-blooded and the brave alike."]},
    {"id": "cs_inverted_bale", "name": "The Inverted Bale", "kind": "hall", "look": "joglo", "x": 884, "y": 576, "w": 8, "h": 8, "roof": "#6a3a2a", "door": [888, 584], "keeper": "Gusti Ayu",
     "lines": ["A bale pavilion with a high curved roof that traps a clear pocket of air. Divers sit on woven rattan above the waterline with their gill collars unclipped, swapping reef rumors in dry voices.", "Gusti Ayu hosts it. She asks for one rumor from every guest, and keeps a very good book of them."]},
    {"id": "cs_taman_cahaya", "name": "Taman Cahaya", "kind": "hall", "look": "lotus", "x": 876, "y": 576, "w": 6, "h": 5, "roof": "#5a8a8a", "door": [880, 581], "keeper": "Bu Lestari",
     "lines": ["A current-free coral nursery lit by glowing sponges and sea pens, with woven hammocks hung between the frames. Manta rays glide overhead and nobody is in a hurry.", "Bu Lestari tends the garden. She says the sponges glow brighter when you speak kindly to them, and that she has tested this."]},
    {"id": "cs_thatch_inn", "name": "The Thatch Inn", "kind": "shop", "look": "walawwa", "x": 897, "y": 576, "w": 8, "h": 8, "roof": "#8a5a3a", "door": [900, 584], "keeper": "Old Pell",
     "lines": ["The main inn of Coral Square, a wide house with a thatched roof that shrugs off the current. Divers come in wet and leave warm.", "Old Pell keeps the keys. Three young divers wait out front and will join you if you ask."]},
    {"id": "cs_ketak_guild", "name": "The Ketak Guild", "kind": "guild", "guild": "ketak", "look": "tower", "x": 905, "y": 576, "w": 6, "h": 5, "roof": "#2a6a8a", "door": [910, 581], "keeper": "Oren Vale",
     "lines": ["A narrow hall of charts and diving slates, right beside the Thatch Inn. The Ketak Guild maps the reef, trades finds and trains divers.", "Oren Vale leads it. The notice board is full of survey jobs."]},
    {"id": "cs_fish_shop", "name": "Finwise Fish Shop", "kind": "shop", "look": "stilt", "x": 882, "y": 592, "w": 5, "h": 5, "roof": "#3a8a9a", "door": [884, 597], "keeper": "Nyi Ratih",
     "lines": ["A little shop of glass bowls and bubbling coral tanks, lit by glow sponges. Fish of every color drift in the windows and watch you back.", "Nyi Ratih keeps it. Bold fish fight for you and calm ones fetch treasures."]},
    {"id": "cs_vent_spring", "name": "The Vent Spring", "kind": "shop", "look": "onsen", "x": 888, "y": 564, "w": 6, "h": 5, "roof": "#7a6a5a", "door": [893, 569], "keeper": "Dewa Bakti",
     "lines": ["A hot spring fed by a warm vent under the reef, ringed with pale coral stone. The water rolls up in slow golden bubbles and the whole pool smells faintly of rain on rock.", "Dewa Bakti taps the vent and keeps the pool. He says it sighs twice an hour and that you get used to it."]},
    {"id": "cs_sand_garden", "name": "The Coral Sand Garden", "kind": "hall", "look": "sandgarden", "x": 894, "y": 564, "w": 7, "h": 5, "roof": "#d8d0c0", "door": [894, 569], "keeper": "Wulan Karang",
     "lines": ["White coral sand raked into slow rings around seven dark stones, with a single sea fan standing in the middle like a lantern. Nobody hurries here. The current is raked in too, a little.", "Wulan Karang tends it between graftings. She says the rings are not a pattern, they are a conversation."]},
    {"id": "cs_pasar_terapung", "name": "Pasar Terapung", "kind": "shop", "look": "dockshed", "x": 873, "y": 621, "w": 9, "h": 7, "roof": "#2a6a8a", "door": [877, 628], "keeper": "Hajar Latif",
     "lines": ["A floating market of tethered outrigger canoes hovering in a calm lagoon, every one piled with pearls, sea-silk nets and weights. The merchants barter from the decks.", "Hajar Latif runs the center canoe. She never raises her voice and has never lost a bargain."]},
    {"id": "cs_balai_gamelan", "name": "Balai Gamelan", "kind": "shop", "look": "joglo", "x": 903, "y": 621, "w": 8, "h": 7, "roof": "#c8a050", "door": [906, 628], "keeper": "Rangga Wibisono",
     "lines": ["An open bamboo and coral pavilion hung with bronze gongs and chimes. The notes carry through the water in long, slow rings and make your ribs hum.", "Rangga Wibisono tunes the whole place. He swears the gongs are happiest at dusk."]},
    {"id": "cs_anemone_inn", "name": "The Anemone Inn", "kind": "shop", "look": "walawwa", "x": 883, "y": 620, "w": 7, "h": 8, "roof": "#a8402a", "door": [886, 628], "keeper": "Ibu Marlina",
     "lines": ["A wide house with anemone gardens in every window, swaying gently in the current. The beds are hammocks and nobody has ever had a bad night.", "Ibu Marlina keeps the keys. She says the anemones tell her who is coming."]},
    {"id": "cs_tidepool_lodge", "name": "The Tidepool Lodge", "kind": "shop", "look": "stilt", "x": 897, "y": 621, "w": 6, "h": 7, "roof": "#4a7a5a", "door": [899, 628], "keeper": "Pak Anwar",
     "lines": ["A small lodge on coral stilts above a warm tidepool. The rooms are cozy, the tea is free and the pool is full of very polite crabs.", "Pak Anwar runs it with his daughter. They argue about everything except the guests."]},
    {"id": "cs_gamelan_bowl", "name": "Batu Gamelan Amphitheater", "kind": "hall", "look": "dagoba", "x": 872, "y": 603, "w": 9, "h": 8, "roof": "#6a6a7a", "door": [876, 611], "keeper": "Laksmi Dewi",
     "lines": ["A basalt bowl carved into the reef slope. When the bronze plays here the sound comes up through your boots and out through your teeth, four times as fast as it does on land.", "Laksmi Dewi leads the evening circle. Passing current-pilots always stop for one song and stay for three."]},
    {"id": "cs_pos_jaga", "name": "Pos Jaga Selat", "kind": "hall", "look": "tower", "x": 905, "y": 603, "w": 7, "h": 8, "roof": "#7a5a3a", "door": [908, 611], "keeper": "Arga Samudra",
     "lines": ["A stilted watchtower tavern at the edge of a roaring current channel, with a mission board by the door and a rack of bladder-flasks full of palm nectar.", "Arga Samudra keeps the board. Drift-race bets are settled on the porch, and he keeps the stakes in a very old jar."]},
]
for b in CS_BUILDINGS:
    crect(b["x"], b["y"], b["x"] + b["w"] - 1, b["y"] + b["h"] - 1, "%")
    crect(b["door"][0], b["door"][1], b["door"][0], b["door"][1], ":")
buildings += CS_BUILDINGS
for _b in CS_BUILDINGS:
    _dx, _dy = _b["door"]
    if _dy < 600: crect(_dx, _dy, _dx, 600, ":")
    elif _dy < 613: crect(_dx, _dy, _dx, 613, ":")
    else: crect(_dx, _dy, _dx, 630, ":")
crect(813, 598, 816, 602, "n")
CORAL_PLACES = [{"id": "coral_wilds", "name": "The Coral Wilds", "rect": [811, 553, 866, 647], "underwater": True, "wild": True},
                {"id": "coral_square", "name": "Coral Square", "rect": [870, 562, 918, 638], "underwater": True}]
UNLIT_GATE = {"id": "unlit_road_gate", "name": "The North Gate", "rect": [750, 257, 882, 257], "back": [818, 262], "flag": "k7RoadOpen", "msg": "The north gate of Merienda Green is barred. Warden Pia Lacson, just this side of it, opens it only for guides' blessing and the Lamplit Folio. Kapitan Ramon Abiad in Lumot starts that road."}   # v0.36.20: the Unlit Road, the way to Kingdom 7 (not built yet)
CORAL_GATE = {"id": "coral_gate_wall", "name": "The Coral Gate", "rect": [866, 596, 869, 603], "back": [864, 600], "flag": "coralSquareOpen", "msg": "The reef wall is shut. The Coral Gate warden will open it for a town key."}
# ---------- v0.36.2 Shademere (DRAFT, Kingdom 6, Philippines inspired): a swamp-and-lagoon country north of Tirtana. A sea lane runs north from Tirtana's north pier into a gulf, and Kawayan, a stilt-and-boardwalk town, stands on its south shore. The rest of the arm (x 700-919, y 300-540) stays void for the next slices. ----------
crect(746, 470, 774, 551, "~")                                                   # the sea lane north from Tirtana
_blob(815, 448, 95, 55, "~")                                                     # the Shademere gulf
_blob(815, 420, 72, 28, "n", ph=0.8); _blob(815, 420, 66, 23, ".", ph=1.6)       # the south shore of Shademere
crect(748, 569, 749, 571, "=")                                                   # Tirtana's north pier
crect(815, 443, 816, 453, "=")                                                   # Kawayan's pier
crect(782, 432, 850, 433, ":"); crect(797, 418, 833, 419, ":"); crect(815, 419, 816, 442, ":")   # the street, the north street and the pier road
crect(810, 434, 821, 441, "P")                                                   # the Plaza of Lamps
SH_BUILDINGS = [
    {"id": "kw_harbor_house", "name": "Kawayan Harbor House", "kind": "hall", "look": "quayhouse", "x": 782, "y": 426, "w": 6, "h": 6, "roof": "#2a7a6a", "door": [785, 432],
     "keeper": "Tonyo Dimaculangan", "lines": ["A bamboo office on stilts at the foot of the pier, with a tide slate, a brass bell and a net hung to dry across the rail.", "Tonyo Dimaculangan keeps the harbor and counts every outrigger in and out. He says the gulf has a mood and he has learned to read it."]},
    {"id": "kw_palengke", "name": "The Palengke", "kind": "shop", "look": "ropeloft", "x": 790, "y": 426, "w": 7, "h": 6, "roof": "#c8802a", "door": [793, 432],
     "keeper": "Liway Sumulong", "lines": ["An open market under a patched awning. Baskets of calamansi, bangus on ice, bundles of abaca rope and a tray of sticky rice cakes wrapped in banana leaf.", "Liway Sumulong runs the stalls and knows every price in Kawayan. She will haggle with you for sport and charge the fair price either way."]},
    {"id": "kw_lit_lamp", "name": "The Lit Lamp Archive", "kind": "hall", "look": "shoin", "x": 799, "y": 426, "w": 7, "h": 6, "roof": "#4a5a3a", "door": [802, 432],
     "keeper": "Tala Mangubat", "lines": ["A low house of weathered boards with a single lamp that has not been out in living memory. Inside, shelf after shelf of old books, swollen with damp and kept anyway.", "Tala Mangubat keeps the lamp and the books. She says the swamp keeps everything, so someone should keep the swamp's notes."]},
    {"id": "kw_inn", "name": "The Bahay Kubo Inn", "kind": "shop", "look": "stilt", "x": 806, "y": 426, "w": 6, "h": 6, "roof": "#8a6a3a", "door": [809, 432],
     "keeper": "Bayani Cruzado", "lines": ["A cool nipa-thatch house on tall posts, with a wide verandah, hammocks and a ladder that creaks in a friendly way.", "Bayani Cruzado keeps the inn. He says a guest who is too tired to talk is the best kind, and a guest who talks is the second best."]},
    {"id": "kw_carinderia", "name": "Aling Nena's Carinderia", "kind": "shop", "look": "teahouse", "x": 820, "y": 426, "w": 6, "h": 6, "roof": "#a8402a", "door": [823, 432],
     "keeper": "Nena Bautista", "lines": ["A little food house with three big pots on the counter, a bench along the wall and a smell that pulls people in off the boardwalk.", "Aling Nena Bautista points at a pot and says what is in it. She says if you do not like the first one, the second is better, and the third is a secret."]},
    {"id": "kw_weavers", "name": "The Piña Weavers", "kind": "shop", "look": "dockshed", "x": 828, "y": 426, "w": 7, "h": 6, "roof": "#c8b060", "door": [831, 432],
     "keeper": "Marikit Lumbera", "lines": ["An open loom shed where fine pale cloth is woven from pineapple leaf fiber, so light it moves when anybody breathes.", "Marikit Lumbera weaves the piña. She says it takes a leaf, a week and a great deal of patience to make one sleeve."]},
    {"id": "kw_init_spring", "name": "The Init Spring", "kind": "shop", "look": "onsen", "x": 797, "y": 411, "w": 7, "h": 7, "roof": "#7a6a5a", "door": [800, 418],
     "keeper": "Isko Malabanan", "lines": ["A volcanic hot spring ringed with dark stones and wrapped in warm mist. The water is cloudy, mineral and just short of too hot.", "Isko Malabanan tends the pool. He says the mountain heats it and he only adds the towels."]},
    {"id": "kw_balay", "name": "The Balay of the Datu", "kind": "hall", "look": "walawwa", "x": 805, "y": 411, "w": 8, "h": 7, "roof": "#6a3a2a", "door": [808, 418],
     "keeper": "Hamin Salonga", "lines": ["A long timber house raised on carved posts, with a broad stair and a gong by the door. This is where Kawayan settles its arguments over food.", "Datu Hamin Salonga leads the town. He says a datu is just the person everybody complains to, politely, until something gets done."]},
    {"id": "kw_sand_garden", "name": "The White Sand Garden", "kind": "hall", "look": "sandgarden", "x": 821, "y": 411, "w": 8, "h": 7, "roof": "#d8d0b8", "door": [824, 418],
     "keeper": "Luningning Pastor", "lines": ["A court of pale sand raked into long tide lines around three black stones and one low frangipani. Everything about it is still on purpose.", "Luningning Pastor rakes the sand each dawn. She says the lines are the sea, the stones are the islands, and you are the weather."]},
]
for b in SH_BUILDINGS:
    crect(b["x"], b["y"], b["x"] + b["w"] - 1, b["y"] + b["h"] - 1, "%")
    crect(b["door"][0], b["door"][1], b["door"][0], b["door"][1], ":")
buildings += SH_BUILDINGS
SH_CHESTS = [{"id": "ch_kawayan_1", "x": 778, "y": 438}, {"id": "ch_kawayan_2", "x": 848, "y": 424}]
SH_LAMPS = [[x, 431] for x in (784, 792, 801, 808, 822, 830, 842)] + [[x, 417] for x in (799, 807, 823, 831)] + [[814, y] for y in (422, 428, 438)] + [[817, y] for y in (422, 428, 438)]
SH_PLACES = [{"id": "kawayan", "name": "Kawayan", "rect": [778, 406, 852, 456]}, {"id": "shademere_shore", "name": "The Shademere Shore", "rect": [744, 386, 888, 446], "wild": True}]
SH_DOCKS = [{"id": "tir_north_pier", "name": "Tirtana North Pier", "rect": [748, 569, 749, 570], "launch": [748, 567], "ferry": {"to": "kw_pier"}},
            {"id": "kw_pier", "name": "Kawayan Pier", "rect": [815, 450, 816, 452], "launch": [815, 455], "ferry": {"to": "tir_north_pier"}}]
SH_SPAWNS = [{"enemy": "swamp_gator", "rect": [748, 390, 776, 440], "max": 3}, {"enemy": "swamp_gator", "rect": [852, 392, 884, 430], "max": 2}, {"enemy": "orangutan_crab", "rect": [746, 420, 776, 444], "max": 3},
             {"enemy": "wild_boar", "rect": [852, 400, 884, 438], "max": 2}, {"enemy": "swamp_gator", "rect": [760, 388, 800, 404], "max": 1},
             {"enemy": "aegis_sea_turtle", "rect": [748, 474, 772, 551], "max": 2, "sea": True}, {"enemy": "harmony_dugong", "rect": [770, 458, 860, 488], "max": 2, "sea": True}, {"enemy": "topaz_octopus", "rect": [748, 490, 772, 540], "max": 2, "sea": True}]
# ---------- v0.36.4 The Shademere swamp and Lumot (DRAFT): a boardwalk runs north from Kawayan through a mangrove swamp of jungle floor, pools and thick trees to Lumot, a hill town of rice terraces. ----------
_blob(815, 366, 88, 26, "n", ph=0.4); _blob(815, 366, 84, 23, "j", ph=1.1)        # the swamp (jungle floor), joined to the south shore
for _px, _py, _rx, _ry in [(780, 366, 9, 6), (850, 358, 10, 7), (798, 350, 7, 5), (838, 378, 8, 5), (768, 380, 6, 4), (866, 376, 6, 4)]: _blob(_px, _py, _rx, _ry, "~", ph=0.7)   # pools (a hunter can see across; nobody can wade)
_rs = random.Random(3606)
for _ in range(190):                                                              # thick mangrove and jungle trees: drawn as J, swapped for real trees by data/trees.json
    _x, _y = _rs.randint(735, 895), _rs.randint(344, 391)
    if abs(_x - 815.5) < 6 or g[_y][_x] != "j" or any(g[_y + dy][_x + dx] not in "jJ" for dx in (-1, 0, 1) for dy in (-1, 0, 1)): continue
    g[_y][_x] = "J"
_blob(815, 318, 64, 20, "n", ph=1.9); _blob(815, 318, 58, 16, ".", ph=0.2)        # Lumot's hill
crect(815, 337, 816, 391, "=")                                                   # the swamp boardwalk
crect(815, 392, 816, 417, ":"); crect(815, 314, 816, 336, ":")                   # the road on the shore and Lumot's spine
crect(770, 314, 862, 315, ":"); crect(770, 326, 848, 327, ":")                   # the two streets
crect(762, 316, 774, 332, "s")                                                   # rice terraces
for _yy in range(317, 332, 2): crect(763, _yy, 773, _yy, "W")
LM_BUILDINGS = [
    {"id": "lm_post", "name": "Lumot Trading Post", "kind": "shop", "look": "ropeloft", "x": 780, "y": 308, "w": 7, "h": 6, "roof": "#a8602a", "door": [783, 314],
     "keeper": "Doray Villaflor", "lines": ["A tall plank store with bundles of rope and dried fish on the rafters and a counter polished by a hundred years of elbows.", "Doray Villaflor trades everything the swamp makes for everything the lowlands brings. She says a good swap leaves both people thinking they won."]},
    {"id": "lm_granary", "name": "The Rice Granary", "kind": "hall", "look": "longhouse", "x": 789, "y": 308, "w": 8, "h": 6, "roof": "#8a6a3a", "door": [792, 314],
     "keeper": "Berting Ocampo", "lines": ["A long raised barn with rat guards on every post and a thatch roof that comes down to your shoulders. Inside, row on row of drying rice bundles.", "Berting Ocampo keeps the harvest. He says the terraces feed Lumot and the rope holds the terraces, so everybody is quietly in debt to the ropemakers."]},
    {"id": "lm_mask", "name": "The Mask Carvers", "kind": "shop", "look": "dockshed", "x": 798, "y": 308, "w": 7, "h": 6, "roof": "#6a4a2a", "door": [801, 314],
     "keeper": "Lando Makiling", "lines": ["An open workshop full of pale wood shavings and a wall of unfinished faces. Some are grinning, some are sleeping and one is clearly offended.", "Lando Makiling carves festival masks. He says you carve what the wood already has in it, and sometimes it has a complaint."]},
    {"id": "lm_herbalist", "name": "The Herbalist's Hut", "kind": "shop", "look": "leanto", "x": 806, "y": 308, "w": 6, "h": 6, "roof": "#4a6a3a", "door": [809, 314],
     "keeper": "Dalisay Soriano", "lines": ["A little house of woven walls under a garden roof, hung with bundles of leaves, roots and bark. Every jar has a label in three kinds of handwriting.", "Inay Dalisay Soriano heals with what grows here. She says the swamp is a pharmacy with bad manners."]},
    {"id": "lm_inn", "name": "The Hillside Inn", "kind": "shop", "look": "stilt", "x": 821, "y": 308, "w": 7, "h": 6, "roof": "#8a5a3a", "door": [824, 314],
     "keeper": "Carding Bayabas", "lines": ["A hill house on posts with a long window facing the terraces, so the beds catch the sunrise whether you want it or not.", "Carding Bayabas runs the inn. He says the view is the room and the bed is a bonus."]},
    {"id": "lm_organ", "name": "The Bamboo Organ Hall", "kind": "hall", "look": "pagoda", "x": 830, "y": 308, "w": 8, "h": 6, "roof": "#c8b868", "door": [833, 314],
     "keeper": "Pilar Cabrera", "lines": ["A gabled hall with a great organ of bamboo pipes along one wall. When the wind comes up the whole building hums a very low note.", "Pilar Cabrera tunes the pipes. She says the organ plays itself whenever it rains and she only helps."]},
    {"id": "lm_lodge", "name": "The Swamp Guides' Lodge", "kind": "guild", "guild": "swamp_guides", "look": "lodge", "x": 840, "y": 308, "w": 7, "h": 6, "roof": "#3a5a3a", "door": [843, 314],
     "keeper": "Ramon Abiad", "lines": ["A log lodge with a wall of hand-drawn swamp maps, a rack of poles and a very tired boardwalk lantern by the door.", "Kapitan Ramon Abiad leads the guides. He says the swamp does not hate travelers. It is simply not paying attention."]},
    {"id": "lm_kapehan", "name": "Pacita's Kapehan", "kind": "shop", "look": "teahouse", "x": 790, "y": 320, "w": 6, "h": 6, "roof": "#5a3a2a", "door": [793, 326],
     "keeper": "Pacita Dimagiba", "lines": ["A narrow coffee house on the terrace edge, with a charcoal stove, cracked cups and a long bench facing the hill.", "Aling Pacita Dimagiba brews strong barako coffee. She says it should look like trouble and taste like a hug."]},
    {"id": "lm_scriptorium", "name": "The Drowned Scriptorium", "kind": "hall", "look": "shoin", "x": 836, "y": 320, "w": 8, "h": 6, "roof": "#3a4a4a", "door": [840, 326],
     "keeper": "Sising Lacsamana", "lines": ["A stone-footed reading house whose lower shelves are always a hand's width underwater. The books on the upper shelves are the ones still allowed to be read.", "Sising Lacsamana keeps the damp library. She says the swamp took the old books and she is slowly negotiating them back."]},
]
for b in LM_BUILDINGS:
    crect(b["x"], b["y"], b["x"] + b["w"] - 1, b["y"] + b["h"] - 1, "%")
    crect(b["door"][0], b["door"][1], b["door"][0], b["door"][1], ":")
buildings += LM_BUILDINGS
LM_CHESTS = [{"id": "ch_swamp_1", "x": 790, "y": 372}, {"id": "ch_swamp_2", "x": 842, "y": 366}, {"id": "ch_swamp_3", "x": 770, "y": 358}, {"id": "ch_lumot_1", "x": 776, "y": 306}, {"id": "ch_lumot_2", "x": 862, "y": 322}]
LM_LAMPS = [[x, 313] for x in (784, 793, 802, 810, 825, 834, 844)] + [[x, 325] for x in (794, 842)] + [[814, y] for y in (330, 336, 346, 358, 370, 382, 394, 406)] + [[817, y] for y in (330, 336, 346, 358, 370, 382, 394, 406)]
LM_PLACES = [{"id": "lumot", "name": "Lumot", "rect": [758, 298, 872, 338]}, {"id": "shademere_swamp", "name": "The Shademere Swamp", "rect": [727, 340, 903, 395], "wild": True}]
LM_SPAWNS = [{"enemy": "swamp_gator", "rect": [736, 344, 780, 388], "max": 4}, {"enemy": "swamp_gator", "rect": [852, 344, 892, 388], "max": 4}, {"enemy": "orangutan_crab", "rect": [740, 360, 790, 392], "max": 3},
             {"enemy": "wild_boar", "rect": [850, 350, 892, 390], "max": 3}, {"enemy": "orangutan_crab", "rect": [846, 366, 892, 392], "max": 2}, {"enemy": "swamp_gator", "rect": [790, 372, 840, 392], "max": 2}]
# ---------- v0.36.6 Merienda Green, home of the Tea Party Guild (DRAFT): a town on the outer (north) border of Kingdom 6, just beyond Lumot's hill. ----------
_blob(815, 277, 74, 23, "n", ph=2.3); _blob(815, 277, 70, 20, ".", ph=0.9)          # the green, joined to Lumot's hill from the north
crect(815, 290, 816, 313, ":")                                                    # the road down to Lumot
crect(762, 270, 868, 270, ":"); crect(762, 286, 868, 286, ":")                     # the two streets
crect(764, 271, 842, 279, "P")                                                    # the Duel Garden plaza
TP_BUILDINGS = [
    {"id": "tp_inn", "name": "The Merienda Inn", "kind": "shop", "look": "stilt", "x": 768, "y": 264, "w": 7, "h": 6, "roof": "#b8704a", "door": [771, 270],
     "keeper": "Ate Merced Valdez", "lines": ["A pretty inn with window boxes and a ribbon over every bed. The beds are made so tightly that you feel a little rude getting into them.", "Ate Merced Valdez runs the inn. She says every guest is a guest of the Tea Party until they prove otherwise, and nobody has managed to prove otherwise yet."]},
    {"id": "tp_teahouse", "name": "The Long Table", "kind": "shop", "look": "teahouse", "x": 778, "y": 264, "w": 7, "h": 6, "roof": "#a8483a", "door": [781, 270],
     "keeper": "Tito Manalo", "lines": ["A teahouse with one very long table under a striped awning. Nobody is allowed to sit at the end by themselves.", "Tito Manalo pours the tea. He says tea is only an excuse, and that cake is the excuse for the excuse."]},
    {"id": "tp_loft", "name": "The Costume Loft", "kind": "shop", "look": "velvet", "x": 788, "y": 264, "w": 7, "h": 6, "roof": "#8a5a8a", "door": [791, 270],
     "keeper": "Pining Ocampo", "lines": ["A loft of ribbons, mismatched gloves and capes on hooks. Every outfit in the Tea Party was sewn or altered here, and every one of them argued about it.", "Pining Ocampo says a good outfit is a first sentence. The member then has to live up to it."]},
    {"id": "tp_hall", "name": "The Tea Party Guildhall", "kind": "hall", "look": "pagoda", "x": 800, "y": 264, "w": 11, "h": 6, "roof": "#c8a050", "door": [805, 270],
     "keeper": "Mang Ruben Castillo", "lines": ["A wide, warm hall with seven cushions around a low table. Each cushion has a little mark stitched on it. One is a ledger, one is a door, one is a bird.", "A chalkboard by the stairs says: no one joins by signing. You join by being met. Win a fair duel on the Green and you will be heard."]},
    {"id": "tp_sand", "name": "The Quiet Sand Garden", "kind": "hall", "look": "sandgarden", "x": 823, "y": 264, "w": 8, "h": 6, "roof": "#d8d0b8", "door": [826, 270],
     "keeper": "Lola Basyang", "lines": ["A raked garden behind a low wall. Seven rocks stand in the sand, each with its own ripple, and the pattern changes when the wind changes its mind.", "Lola Basyang rakes it. She says a duel is just a very noisy way of sitting still."]},
    {"id": "tp_spring", "name": "The Teapot Spring", "kind": "shop", "look": "onsen", "x": 833, "y": 264, "w": 7, "h": 6, "roof": "#7a6a5a", "door": [836, 270],
     "keeper": "Kuya Boyet Salazar", "lines": ["A hot spring in a steaming copper basin shaped like a teapot, with a bench, a bucket and a sign that says Rinse First (It Is Not A Suggestion).", "Kuya Boyet Salazar tends the water. He says everyone leaves a duel stiff and a spring is the only honest apology."]},
    {"id": "tp_market", "name": "The Merienda Market", "kind": "shop", "look": "ropeloft", "x": 776, "y": 280, "w": 7, "h": 6, "roof": "#c8802a", "door": [779, 286],
     "keeper": "Mareng Tess Gatchalian", "lines": ["A market stall grown into a shop, selling snack boxes, tea tins and everything you would want for a picnic in the middle of a very long journey.", "Mareng Tess Gatchalian sells by the box. She says it is not about the food. It is about being expected."]},
    {"id": "tp_registry", "name": "The Roll of Seven", "kind": "hall", "look": "shoin", "x": 790, "y": 280, "w": 8, "h": 6, "roof": "#3a4a5a", "door": [793, 286],
     "keeper": "Binibining Sol Arceo", "lines": ["A quiet record room with a long scroll on the wall. It has seven names and a lot of empty space beside each one.", "The scroll fills in when someone is truly met. The Tea Party does not collect names. They collect the people who stay."]},
]
for b in TP_BUILDINGS:
    crect(b["x"], b["y"], b["x"] + b["w"] - 1, b["y"] + b["h"] - 1, "%")
    crect(b["door"][0], b["door"][1], b["door"][0], b["door"][1], ":")
buildings += TP_BUILDINGS
TP_LAMPS = [[x, 270] for x in (766, 776, 786, 797, 812, 822, 832, 842, 850)] + [[x, 286] for x in (774, 788, 800, 812, 826, 840)] + [[815, y] for y in (292, 298, 304, 310)] + [[818, y] for y in (292, 298, 304, 310)]
TP_PLACES = [{"id": "merienda", "name": "Merienda Green", "rect": [750, 252, 882, 297]}]
# ---------- v0.37.0 Oriomark, Kingdom 7 (DRAFT, Australia inspired, hidden): the Unlit Road and the sealed road. Chart rect [700, -40, 919, 248] (v0.35.3). ----------
# The road runs straight north from Merienda Green's north gate (y257) through a corridor, then a vast red-dust kingdom, to Alex's walled lair at the top. Four seals cross it; each is opened by relighting the lamp post just south of it (world.lampPosts, flag k7LitN).
# Slice 1 is terrain, the road, the seals and the lair's front gate only. The four towns, the Bush Wilds mobs, the lair dungeon and the story come in later slices (docs/plans/kingdom-7-oriomark-story.md). Own RNG, so nothing built before or after moves.
_OR = random.Random(7007)
def _orect(x0, y0, x1, y1, ch):
    for yy in range(y0, y1 + 1):
        for xx in range(x0, x1 + 1):
            if 0 <= xx < W and -NORTH_H <= yy < len(g): g[yy][xx] = ch
def _oblob(cx, cy, rx, ry, ch, ph=0.0):
    for yy in range(int(cy - ry * 1.2), int(cy + ry * 1.2) + 1):
        for xx in range(int(cx - rx * 1.2), int(cx + rx * 1.2) + 1):
            a = _m.atan2((yy - cy) / ry, (xx - cx) / rx); k = 1 + 0.07 * _m.sin(3 * a + ph) + 0.05 * _m.sin(5 * a + 1 + ph)
            if (((xx - cx) / rx) ** 2 + ((yy - cy) / ry) ** 2) <= k * k and 0 <= xx < W and -NORTH_H <= yy < len(g): g[yy][xx] = ch
_K7_OLD = {(xx, yy): north[yy + NORTH_H][xx] for yy in range(-NORTH_H, 0) for xx in range(700, 920) if north[yy + NORTH_H][xx] in ("T", "J")}   # the old tree tiles this overwrites: the tree re-skin below still burns their picks, so no other tree moves
_orect(700, -40, 919, 251, "H")                                   # start from solid rock (this also clears the old desert strip above row 0)
_orect(790, 214, 842, 255, "n"); _orect(794, 214, 838, 255, ".")  # the corridor: the first mile of the Unlit Road
_oblob(810, 100, 105, 128, "n", ph=1.1); _oblob(810, 100, 98, 120, ".", ph=2.0)   # the vast red-dust kingdom, with scrub inside it
for _ in range(34):                                                # dark scrub patches
    _oblob(_OR.randint(725, 895), _OR.randint(-8, 205), _OR.randint(5, 13), _OR.randint(4, 10), ",", ph=_OR.random() * 6)
for _ in range(16):                                                # red dust flats
    _oblob(_OR.randint(725, 895), _OR.randint(-8, 205), _OR.randint(6, 15), _OR.randint(5, 11), "n", ph=_OR.random() * 6)
for _cx, _cy2, _rx, _ry in [(770, 175, 6, 5), (855, 120, 5, 4), (790, 52, 7, 5), (840, 28, 6, 4), (760, 8, 5, 4)]:
    _oblob(_cx, _cy2, _rx + 2, _ry + 2, "n"); _oblob(_cx, _cy2, _rx, _ry, "~")   # freshwater billabongs, with a sandy rim
for _cx, _cy2, _rx, _ry in [(800, 160, 5, 7), (845, 190, 6, 5), (775, 70, 6, 8), (860, 60, 5, 6), (815, 15, 6, 5)]:
    _oblob(_cx, _cy2, _rx, _ry, "H", ph=_OR.random() * 6)         # rock outcrops
_oblob(742, 108, 38, 50, "j", ph=0.7)                              # the Bush Wilds, off to the west side
_orect(898, -12, 919, 205, "~"); _orect(892, -12, 897, 205, "n")   # the east coast: beach, then shallow sea and reef (not a diving sea)
_orect(704, -20, 780, 6, "n")                                      # the dry ground behind the Wilds, where the inland towns will go
_orect(815, -9, 816, 256, ":")                                     # the road, from Merienda Green's north gate to the lair
_orect(784, -38, 848, -10, "H"); _orect(788, -35, 844, -14, "P")   # the walled lair: wall ring and the court inside
_orect(813, -13, 818, -10, ":")                                    # the lair's front gate gap
ORIO_POSTS = [{"id": "k7_lamp1", "name": "The First Lamp Post", "x": 812, "y": 233, "flag": "k7Lit1", "tint": "#e0b050"},
              {"id": "k7_lamp2", "name": "The Second Lamp Post", "x": 812, "y": 201, "flag": "k7Lit2", "tint": "#e0b050"},
              {"id": "k7_lamp3", "name": "The Third Lamp Post", "x": 812, "y": 145, "flag": "k7Lit3", "tint": "#e0b050"},
              {"id": "k7_lamp4", "name": "The Fourth Lamp Post", "x": 812, "y": 89, "flag": "k7Lit4", "tint": "#e0b050"}]
for _p in ORIO_POSTS: g[_p["y"]][_p["x"]] = "."
ORIO_SEALS = [{"id": f"k7_seal{i + 1}", "name": f"Seal {i + 1} of the Unlit Road", "rect": [700, _y, 919, _y], "back": [816, _y + 4], "flag": f"k7Lit{i + 1}",
               "msg": "The road is sealed here. Something has laid a dark span across it. Relight the lamp post just behind you with the Lamplit Folio and the way will open."}
              for i, _y in enumerate((228, 196, 140, 84))]
ORIO_LAIR_GATE = {"id": "k7_lair_gate", "name": "The Lair Gate", "rect": [813, -12, 818, -12], "back": [816, -8], "flag": "k7LairOpen", "needSpells": ["shademere", "oriomark"],
                  "msg": "The walls of the lair stand shut. A quiet hum comes from behind them. The spells of Shademere and Oriomark are said to open it. Mayumi Dalangin in Kawayan and Hari Dimasalang in Lumot teach them."}
ORIO_PLACES = [{"id": "unlit_road", "name": "The Unlit Road", "rect": [700, 197, 919, 251], "wild": True},
               {"id": "oriomark_lair", "name": "Alex's Lair", "rect": [780, -40, 852, -10]},
               {"id": "bush_wilds", "name": "The Bush Wilds", "rect": [700, 58, 782, 160], "wild": True},
               {"id": "oriomark_coast", "name": "The Oriomark Coast", "rect": [880, -12, 919, 196], "wild": True},
               {"id": "oriomark", "name": "Oriomark", "rect": [700, -40, 919, 196], "wild": True}]
ORIO_SPAWNS = [{"enemy": "sand_jerboa", "rect": [794, 214, 838, 250], "max": 3}, {"enemy": "dune_viper", "rect": [794, 214, 838, 250], "max": 2},
               {"enemy": "dune_viper", "rect": [720, 100, 880, 190], "max": 4}, {"enemy": "wild_boar", "rect": [720, 100, 880, 190], "max": 3},
               {"enemy": "thornback_boar", "rect": [706, 62, 780, 158], "max": 4}, {"enemy": "jungle_dog", "rect": [706, 62, 780, 158], "max": 3},
               {"enemy": "dire_wolf", "rect": [720, -6, 880, 80], "max": 3}, {"enemy": "sand_stalker", "rect": [720, -6, 880, 80], "max": 3}]
# ---------- v0.38.0 Oriomark's four towns (DRAFT): two on the coast, two past the Bush Wilds. Alex's AIs guard them; their keepers and people come from tools/build_oriomark_towns.py ----------
# Each town is a row of five buildings above one street, with a spur road back to the Unlit Road. Redshore sits between Seals 2 and 3, Bluepier and the two inland towns past Seal 4.
OT_TOWNS = [  # id, name, ox, oy, buildings (suffix, name, kind, look, roof, keeper, lines)
 ("redshore", "Redshore", 860, 150, [
  ("lighthouse", "The Stilt-Pier Lighthouse", "hall", "tower", "#b8402a", "Keeper Odalys Pryce", ["A white and red lighthouse on tall legs at the end of the pier. The lamp turns slowly and the whole town sleeps better for it.", "Odalys Pryce keeps the light. She says Alex's AI guards cover the land, but the sea has only her."]),
  ("saltgarden", "The Salt Pan Garden", "hall", "sandgarden", "#e4d4b4", "Rake-Keeper Imre Dunmore", ["A garden of raked white salt and red sand, with stones set out like islands. Nobody is allowed to walk on it, and everybody wants to.", "Imre Dunmore rakes it every dawn. He says it is the only job where tidy is the whole point."]),
  ("provisions", "Redshore Provisions", "shop", "quayhouse", "#9a6a3a", "Ness Calloway", ["A pier-side shop of salt fish, rope, rusks and tinned peaches that have never once been opened by mistake.", "Ness Calloway sells to every boat that ties up. She says the town loves Alex, and that Alex's guards are very good at carrying crates."]),
  ("tidewatch", "The Tidewatch Inn", "shop", "boathouse", "#3f6a8a", "Hollis Marrow", ["An inn built out over the shallows, with a bed that rocks very slightly when the tide turns.", "Hollis Marrow keeps the rooms. He says the demonfolk who stay here are the best guests, because they tip in advance."]),
  ("dockwatch", "The Dozor Dock", "hall", "ropeloft", "#6a7a8a", "Dozor Katya", ["A tidy dock office with a charging cradle and a single comfortable chair. The sign says AI guards welcome, and nobody has ever pointed out that the sign is for them.", "Dozor Katya says each guard learns a town by walking it. This one has walked Redshore four thousand times, and it still notices new gulls."])]),
 ("bluepier", "Bluepier", 860, 34, [
  ("pierhall", "The Bluepier Exchange", "shop", "quayhouse", "#3a6a9a", "Quill Atherton", ["A wide trading hall on the pier, with a chalkboard of prices that changes every time a boat comes in.", "Quill Atherton runs the exchange. She says the reef water here is shallow and kind, and she would like to keep it that way."]),
  ("reefwatch", "The Reef Watch", "hall", "perch", "#4a8a8a", "Warden Bram Ostler", ["A watch tower of driftwood with a brass spyglass and a very detailed chart of every sandbar.", "Bram Ostler counts the boats in and the boats out. He says they always match, and he is a little proud and a little suspicious about it."]),
  ("kelpkitchen", "The Kelp and Ember Kitchen", "shop", "teahouse", "#a8483a", "Marit Sloane", ["A smoky kitchen that grills whatever the nets bring in and serves it on flat bread with a sour green relish.", "Marit Sloane cooks. She says the gentle demonfolk who live here helped her build the fire pit, and it has never once gone out."]),
  ("lanternworks", "The Lantern Works", "hall", "velvet", "#8a5a8a", "Ilsa Wyndham", ["Glass lanterns hang from every beam, each one tinted a different shade of blue. At dusk the whole pier glows.", "Ilsa Wyndham is an elf who came here to learn glass. She says the sea light bends in ways no forest ever taught her."]),
  ("strazhpost", "The Strazh Post", "hall", "fort", "#5a6a7a", "Strazh Misha", ["A small guard post with a roof of solar glass. Everything inside is spotless, which is easy when the staff does not eat.", "Strazh Misha says Alex sends new software every season. The new Misha is a little braver, and a little more polite."])]),
 ("ironbark", "Ironbark Rest", 706, -14, [
  ("hotspring", "The Ironbark Hot Spring", "shop", "onsen", "#7a6a5a", "Soak-Keeper Dorian Vale", ["A hot spring cut into the red rock, with a rim of smooth stones and a roof of bark shingles. The water is the color of weak tea and works like magic.", "Dorian Vale is a gentle demonfolk who keeps the springs. He says Alex lets his people live here in peace, and the town has never forgotten it."]),
  ("barklodge", "The Ironbark Lodge", "shop", "lodge", "#6a4a2a", "Josephine Tarrant", ["A long lodge of dark bark logs, with a bed for everyone and a fire that is always the right size.", "Josephine Tarrant keeps the lodge. She says the town sleeps soundly because the guards never do."]),
  ("timberyard", "The Ironbark Timber Yard", "hall", "ropeloft", "#8a6a3a", "Foreman Callum Reeve", ["A yard of stacked red timber, with a saw that sings and a cat that sleeps on the warm stacks.", "Callum Reeve says Ironbark is slow to cut and slower to burn. The town is built like the tree: stubborn and kind."]),
  ("coolcellar", "The Stone Cooler", "hall", "burrow", "#5a5a5a", "Wren Ashcombe", ["A cellar dug into the cliff, cool even at noon. Barrels, cheeses and one very proud jar of something nobody has named.", "Wren Ashcombe is an elf who brews. She says the cellar was a gift from the cliff, and she has been thanking it ever since."]),
  ("shchitpost", "The Shchit Watch House", "hall", "fort", "#4a5a6a", "Shchit Vanya", ["A watch house with the newest of Alex's AI guards, quieter and smoother than the older models.", "Shchit Vanya says the Bush Wilds are close, but the line of lamps and shields holds. It is proud of that line."])]),
 ("wattle", "Wattle Hollow", 744, -14, [
  ("sandgarden", "The Wattle Sand Garden", "hall", "sandgarden", "#d8c8a4", "Gardener Fenn Hartley", ["A garden of red sand raked in long curves around three tall stones. The marks change with the wind, and nobody rakes the same pattern twice.", "Fenn Hartley rakes the garden. He says it is not about the pattern. It is about the quiet it makes in your head."]),
  ("teahall", "The Elders' Tea Hall", "shop", "teahouse", "#a87a3a", "Auntie Bridie Lowe", ["A low hall with a long table and a pot that is never empty. The wattle blossom in the cups is gold and a little sweet.", "Bridie Lowe pours. She says the elves and the demonfolk and the people all argue here, and she wouldn't have it any other way."]),
  ("hollowinn", "The Hollow Inn", "shop", "leanto", "#7a5a3a", "Tobias Merrin", ["A cozy inn dug half into a hill, with round windows and a door too short for tall travelers.", "Tobias Merrin keeps the inn. He says the Hollow loves Alex because Alex sent guards, not walls."]),
  ("seedlibrary", "The Seed Library", "hall", "shoin", "#3a5a4a", "Librarian Thessaly Brook", ["Shelves of paper envelopes, each one labeled in neat handwriting and holding a different seed. You can borrow a seed. You are asked to return one.", "Thessaly Brook is an elf who collects seeds. She says half of the red-dust flowers around here began in this library."]),
  ("mayakpost", "The Mayak Beacon House", "hall", "tower", "#8a8a9a", "Mayak Zhenya", ["A beacon house with a tall white mast. The newest AI guards charge here, and the mast hums when they do.", "Mayak Zhenya says the mast lights up when a mob strays near town. The guards walk out. The mob usually walks away."])]),
]
OT_PLACES = []; OT_LAMPS = []; OT_BUILDINGS = []
for _id, _nm, _ox, _oy, _bs in OT_TOWNS:
    _orect(_ox - 1, _oy - 1, _ox + 32, _oy + 13, "n")                 # the town floor
    _orect(_ox, _oy + 8, _ox + 31, _oy + 8, ":")                       # the street
    for _k, (_sfx, _bn, _kind, _look, _roof, _keeper, _lines) in enumerate(_bs):
        _bx = _ox + 1 + _k * 6
        _b = {"id": f"ot_{_id}_{_sfx}", "name": _bn, "kind": _kind, "look": _look, "x": _bx, "y": _oy + 2, "w": 5, "h": 4, "roof": _roof, "door": [_bx + 2, _oy + 6], "keeper": _keeper, "lines": _lines}
        _orect(_bx, _oy + 2, _bx + 4, _oy + 5, "%"); _orect(_bx + 2, _oy + 6, _bx + 2, _oy + 7, ":")
        OT_BUILDINGS.append(_b)
    OT_LAMPS += [[_ox + 4 + 8 * _j, _oy + 9] for _j in range(4)]
    OT_PLACES.append({"id": _id, "name": _nm, "rect": [_ox - 1, _oy - 1, _ox + 32, _oy + 13]})
_orect(817, 158, 859, 158, ":"); _orect(817, 42, 859, 42, ":")                 # the coast spurs
_orect(706, -6, 814, -6, ":")                                                   # the inland spur, past the Bush Wilds
buildings += OT_BUILDINGS
ORIO_PLACES[:0] = OT_PLACES                                                     # towns first, so they win over the wide Oriomark rect
ORIO_SPAWNS += [{"enemy": "rot_hound", "rect": [706, 62, 780, 158], "max": 4}, {"enemy": "vine_lurker", "rect": [706, 62, 780, 158], "max": 3},   # v0.38.1: the Bush Wilds hold more, and they mutate (data/items.json adaptations.regions)
                {"enemy": "saber_cat", "rect": [706, 62, 780, 158], "max": 2, "hours": [19, 6]}, {"enemy": "velociraptor", "rect": [706, 62, 780, 158], "max": 2, "hours": [6, 19]}]
ORIO_SPAWNS[:] = [x if x["enemy"] not in ("dire_wolf", "sand_stalker") else {**x, "rect": [790, 12, 856, 80]} for x in ORIO_SPAWNS]   # fewer strays near the towns
# ---------- v0.38.2 The Red Heart (DRAFT): the central kingdom's six regions. Own RNG, painted after the towns so nothing earlier moves. Trees are re-skinned by place later (data/trees.json biomes, built by tools/build_red_heart.py) ----------
_RH = random.Random(3838)
RH_REGIONS = [("ghost_gum_woods", "The Ghost Gum Woods", [722, 12, 806, 52]), ("sandstone_gorge", "The Sandstone Gorge", [835, 5, 890, 28]), ("boab_plain", "The Boab Plain", [830, 55, 892, 100]),
              ("billabong_reach", "Billabong Reach", [836, 102, 892, 146]), ("spinifex_flats", "The Spinifex Flats", [722, 164, 858, 205]), ("ember_rock", "Ember Rock", [784, 80, 812, 130])]
_RHR = {k: r for k, _, r in RH_REGIONS}
def _rh_trees(key, n, avoid=()):
    x0, y0, x1, y1 = _RHR[key]; placed = 0
    for _ in range(n * 12):
        if placed >= n: break
        xx, yy = _RH.randint(x0, x1), _RH.randint(y0, y1)
        if abs(xx - 815.5) < 4 or any(a[0] - 3 <= xx <= a[2] + 3 and a[1] - 3 <= yy <= a[3] + 3 for a in avoid): continue
        if _tile(xx, yy) in (".", ","): _orect(xx, yy, xx, yy, "T"); placed += 1
def _tile(x, y):
    return g[y][x] if -NORTH_H <= y < len(g) else "H"
_TOWN_RECTS = [p["rect"] for p in OT_PLACES]
_rh_trees("ghost_gum_woods", 120, _TOWN_RECTS); _rh_trees("boab_plain", 34, _TOWN_RECTS); _rh_trees("billabong_reach", 40, _TOWN_RECTS); _rh_trees("spinifex_flats", 30, _TOWN_RECTS); _rh_trees("sandstone_gorge", 26, _TOWN_RECTS)
_oblob(798, 105, 12, 9, "n"); _oblob(798, 105, 9, 7, "H", ph=0.4); _orect(792, 111, 794, 113, "n")        # Ember Rock: a great red outcrop with a sandy skirt
_orect(838, 12, 888, 13, "H"); _orect(838, 21, 888, 22, "H"); _orect(838, 14, 888, 20, "n")             # the Sandstone Gorge: two long walls and a dusty floor
for _cx in (850, 866, 880): _oblob(_cx, 17, 3, 2, "~")                                                   # the rock pools along the floor
_orect(836, 17, 838, 17, "n"); _orect(889, 17, 890, 17, "n")                                              # the gorge mouths
_oblob(745, 190, 14, 7, "n"); _oblob(745, 190, 11, 5, "~")                                                # a pale salt lake among the flats
for _ in range(10): _oblob(_RH.randint(730, 850), _RH.randint(170, 200), _RH.randint(5, 9), _RH.randint(3, 6), ",", ph=_RH.random() * 6)   # spinifex tufts
for _ in range(7): _oblob(_RH.randint(842, 884), _RH.randint(108, 142), _RH.randint(3, 5), _RH.randint(2, 4), "~")                       # reed-ringed billabongs
RH_PLACES = [{"id": i_, "name": n_, "rect": r_} for i_, n_, r_ in RH_REGIONS]
RH_CHESTS = [{"id": "ch_rh_1", "x": 760, "y": 40}, {"id": "ch_rh_2", "x": 870, "y": 66}, {"id": "ch_rh_3", "x": 838, "y": 128}, {"id": "ch_rh_4", "x": 790, "y": 186}, {"id": "ch_rh_5", "x": 856, "y": 24}, {"id": "ch_rh_6", "x": 806, "y": 90}]
for _c in RH_CHESTS: _orect(_c["x"], _c["y"], _c["x"], _c["y"], ".")
RH_SPAWNS = [{"enemy": "bone_vulture", "rect": [722, 12, 806, 52], "max": 3}, {"enemy": "wild_boar", "rect": [722, 12, 806, 52], "max": 3}, {"enemy": "dune_viper", "rect": [722, 12, 806, 52], "max": 3},
             {"enemy": "argali_ram", "rect": [830, 55, 892, 100], "max": 3}, {"enemy": "wild_boar", "rect": [830, 55, 892, 100], "max": 4}, {"enemy": "sand_stalker", "rect": [830, 55, 892, 100], "max": 2},
             {"enemy": "dune_viper", "rect": [836, 102, 892, 146], "max": 3}, {"enemy": "jungle_dog", "rect": [836, 102, 892, 146], "max": 4}, {"enemy": "vine_lurker", "rect": [836, 102, 892, 146], "max": 2},
             {"enemy": "sand_jerboa", "rect": [722, 164, 858, 205], "max": 5}, {"enemy": "sand_jerboa", "rect": [722, 164, 858, 205], "max": 4}, {"enemy": "gobi_bear", "rect": [722, 164, 858, 205], "max": 1},
             {"enemy": "thornback_boar", "rect": [784, 80, 812, 130], "max": 3}, {"enemy": "dire_wolf", "rect": [784, 80, 812, 130], "max": 2}, {"enemy": "rot_hound", "rect": [784, 80, 812, 130], "max": 2},
             {"enemy": "saber_cat", "rect": [835, 5, 890, 28], "max": 2, "hours": [19, 6]}, {"enemy": "saxaul_treant", "rect": [835, 5, 890, 28], "max": 1}, {"enemy": "snow_leopard", "rect": [835, 5, 890, 28], "max": 0}]
RH_SPAWNS = [s_ for s_ in RH_SPAWNS if s_["max"] > 0]
ORIO_PLACES[:0] = RH_PLACES                                                     # regions first (towns are listed ahead of these, so a town wins inside its own rect)
ORIO_SPAWNS += RH_SPAWNS
# ---------- v0.38.3 Hollowrock Canyon (DRAFT): a semi-wild hunting canyon with tall stone formations (Kings Canyon style, our own), north-west of the lair. A small outpost inn, a farmland tract and a vacant large home sit at its east end. Own RNG, painted last in Oriomark. ----------
_HC = random.Random(3840)
_orect(706, -38, 778, -18, "n")                                                   # the canyon floor
_orect(706, -40, 778, -39, "H"); _orect(779, -40, 779, -18, "H")                  # the north rim and the lair side
for _ in range(14):                                                              # tall stone formations: towers, domes and wide mesas, thick in the wild west end
    _fx = _HC.randint(708, 742); _fy = _HC.randint(-37, -20)
    if _HC.random() < 0.55: _oblob(_fx, _fy, _HC.randint(2, 3), _HC.randint(4, 6), "H", ph=_HC.random() * 6)        # a tall tower
    else: _oblob(_fx, _fy, _HC.randint(4, 6), _HC.randint(2, 3), "H", ph=_HC.random() * 6)                          # a wide dome or mesa
for _fx, _fy in [(746, -38), (758, -38), (770, -38), (748, -19), (772, -19)]: _oblob(_fx, _fy, 2, 3, "H", ph=_HC.random() * 6)   # a few formations frame the outpost
_orect(744, -37, 778, -20, "n")                                                   # the outpost flat is kept clear
_orect(706, -23, 709, -17, "n")                                                     # a footpath keeps the west lane open
for _fx, _fy in [(746, -38), (758, -38), (770, -38)]: _oblob(_fx, _fy, 2, 2, "H", ph=_HC.random() * 6)
_orect(744, -22, 778, -22, ":"); _orect(777, -22, 777, -6, ":")                 # the outpost street, and the road down to Wattle Hollow's street
HC_BUILDINGS = [
  {"id": "rr_inn", "name": "The Rimrock Outpost Inn", "kind": "shop", "look": "lodge", "x": 748, "y": -28, "w": 6, "h": 4, "roof": "#a8603a", "door": [751, -24], "keeper": "Abel Thornwick",
   "lines": ["A small stone-and-timber inn at the mouth of the canyon, with a lantern on a long pole and a very good view of the tall rock.", "Abel Thornwick keeps the beds and the fire. He says hunters come in at dusk with their stories, and the stories get taller than the rock by midnight."]},
  {"id": "rr_notice", "name": "The Hunters' Notice Hall", "kind": "hall", "look": "ropeloft", "x": 757, "y": -28, "w": 5, "h": 4, "roof": "#7a5a3a", "door": [759, -24],
   "keeper": "Ranger Pippa Strand", "lines": ["A one-room hall with a wall of pinned notes: tracks seen, hunters lost and found, and the best shade for an afternoon.", "Pippa Strand guides the hunting parties. She says the canyon is a good teacher: the stone never lies, and the tracks only lie a little."]}]
for _b in HC_BUILDINGS:
    _orect(_b["x"], _b["y"], _b["x"] + _b["w"] - 1, _b["y"] + _b["h"] - 1, "%"); _orect(_b["door"][0], _b["door"][1], _b["door"][0], _b["door"][1] + 1, ":")
buildings += HC_BUILDINGS
HC_PLACES = [{"id": "rimrock_outpost", "name": "Rimrock Outpost", "rect": [744, -38, 779, -18]}, {"id": "hollowrock_canyon", "name": "Hollowrock Canyon", "rect": [704, -40, 779, -17], "wild": True}]
HC_CHESTS = [{"id": "ch_hc_1", "x": 716, "y": -22}, {"id": "ch_hc_2", "x": 733, "y": -34}]
for _c in HC_CHESTS: _orect(_c["x"] - 1, _c["y"] - 1, _c["x"] + 1, _c["y"] + 1, "n")
HC_SPAWNS = [{"enemy": "wild_boar", "rect": [706, -38, 742, -18], "max": 3}, {"enemy": "dune_viper", "rect": [706, -38, 742, -18], "max": 3}, {"enemy": "sand_stalker", "rect": [706, -38, 742, -18], "max": 2},
             {"enemy": "bone_vulture", "rect": [706, -38, 742, -18], "max": 3}, {"enemy": "argali_ram", "rect": [706, -38, 742, -18], "max": 2}, {"enemy": "dire_wolf", "rect": [706, -38, 742, -18], "max": 1, "hours": [19, 6]}]
ORIO_PLACES[:0] = HC_PLACES; ORIO_SPAWNS += HC_SPAWNS
CORAL_DIVES = [{"id": "tirtana_dive", "name": "the Tirtana dive pier", "rect": [790, 606, 791, 607], "to": [814, 600], "msg": "You slip under. The Coral Wilds open below you."}]
CORAL_SURFACES = [{"id": "wilds_surface", "name": "Surface", "rect": [812, 598, 813, 602], "to": [789, 606], "msg": "You rise to the Tirtana pier and take a breath."}]
CORAL_CHESTS = [{"id": "ch_wilds_1", "x": 826, "y": 572}, {"id": "ch_wilds_2", "x": 846, "y": 630}, {"id": "ch_wilds_3", "x": 830, "y": 612}, {"id": "ch_wilds_4", "x": 858, "y": 612},
                {"id": "ch_square_1", "x": 873, "y": 598}, {"id": "ch_square_2", "x": 911, "y": 596}]
CORAL_LAMPS = [[x, 599] for x in (874, 882, 904, 912)] + [[x, 615] for x in (874, 888, 900, 912)] + [[x, 629] for x in (880, 892, 908)] + [[816, 600], [826, 600], [838, 600], [850, 600], [863, 600]]
CORAL_SPAWNS = [  # land mobs: the reef is peaceful unless you strike first; hunters keep to their hours or hunt key-bearers
    {"enemy": "reef_parrotfish", "rect": [812, 560, 862, 640], "max": 5}, {"enemy": "napoleon_wrasse", "rect": [812, 560, 862, 640], "max": 3},
    {"enemy": "coral_trout", "rect": [812, 560, 862, 640], "max": 6}, {"enemy": "reef_manta", "rect": [812, 560, 862, 640], "max": 3},
    {"enemy": "giant_clam", "rect": [814, 566, 860, 636], "max": 5}, {"enemy": "orangutan_crab", "rect": [812, 560, 862, 640], "max": 4},
    {"enemy": "spine_veil_dancer", "rect": [830, 560, 862, 600], "max": 3}, {"enemy": "mirage_octopus", "rect": [814, 600, 860, 644], "max": 2},
    {"enemy": "giant_trevally", "rect": [812, 560, 862, 640], "max": 4, "hours": [6, 19]}, {"enemy": "great_barracuda", "rect": [812, 560, 862, 640], "max": 4, "hours": [19, 6]},
    {"enemy": "abyssal_krait", "rect": [814, 604, 860, 644], "max": 3, "hours": [19, 6]}, {"enemy": "ledge_lurker", "rect": [814, 560, 860, 640], "max": 3},
    {"enemy": "cavitation_striker", "rect": [836, 600, 862, 644], "max": 2, "hours": [6, 19]}, {"enemy": "key_snatcher_crab", "rect": [814, 560, 862, 640], "max": 4},
    {"enemy": "scarlet_octopus", "rect": [836, 562, 856, 582], "max": 1},
    {"enemy": "current_weaver", "rect": [812, 560, 862, 640], "max": 3, "hours": [6, 19]}, {"enemy": "siren_cuttlefish", "rect": [812, 560, 862, 640], "max": 3, "hours": [19, 6]},
    {"enemy": "bore_worm_bastion", "rect": [814, 566, 860, 636], "max": 3}, {"enemy": "crown_spore_matriarch", "rect": [836, 604, 860, 644], "max": 1},
    {"enemy": "pistol_snapper_swarm", "rect": [814, 560, 862, 640], "max": 5, "hours": [6, 19]}, {"enemy": "nautilus_anchor_drifter", "rect": [814, 566, 860, 640], "max": 2},
    {"enemy": "coral_trout", "rect": [872, 562, 916, 638], "max": 4}, {"enemy": "reef_manta", "rect": [872, 562, 916, 638], "max": 2}, {"enemy": "orangutan_crab", "rect": [872, 562, 916, 638], "max": 3}]
for _x, _y in [(155, 616), (158, 620), (156, 626), (161, 632), (166, 628), (170, 618), (174, 634), (180, 628), (200, 630), (205, 618), (208, 634), (213, 626), (216, 618), (212, 636), (166, 612), (246, 636), (240, 632)]:
    g[_y][_x] = "Q"                                                  # v0.25.5: gem seams in the deep rock (Q: a rock on basalt)
HD_BUILDINGS = [
    {"id": "deepstone_hall", "name": "The Deepstone Hall", "kind": "hall", "look": "burrow", "x": 170, "y": 590, "w": 7, "h": 4, "roof": "#5a5a6a", "door": [173, 594],
     "keeper": "Borin Deepstone", "lines": ["The dwarf king's hall is cut straight from the rock, with a throne of raw granite and a ceiling nobody has ever seen the top of.", "Borin Deepstone has never seen the sun, and he is very polite about it."]},
    {"id": "thunder_anvil_hall", "name": "The Thunder Anvil Hall", "kind": "guild", "guild": "thunderanvil", "look": "ropeloft", "x": 182, "y": 590, "w": 7, "h": 4, "roof": "#6a4a2a", "door": [185, 594],
     "keeper": "Bolverk Stonefist", "lines": ["A hammer guild's hall. The doors are struck, not opened, and the whole building rings like thunder when someone lands one.", "Bolverk Stonefist heads the hammer guild. His hammer rings like thunder when it lands."]},
    {"id": "gem_cutters_hall", "name": "The Gem Cutters' Hall", "kind": "shop", "look": "slipway", "x": 194, "y": 590, "w": 7, "h": 4, "roof": "#6a4a8a", "door": [197, 594],
     "keeper": "Gilda Deepstone", "lines": ["A bright hall that sparkles through every window, with a long bench of tiny saws and a bowl of rejected rubies.", "Gilda Deepstone cut the stones in Thalassor's crown."]},
    {"id": "deep_lake_dock", "name": "The Deep Lake Dock", "kind": "shop", "look": "dockshed", "x": 219, "y": 611, "w": 7, "h": 3, "roof": "#4a6a7a", "door": [221, 614],
     "keeper": "Rolf Emberstone", "lines": ["A plank shed at the head of a pier that runs out over the black water. Lanterns hang from every post, and the lake gives back every one of them.", "Rolf Emberstone lends rods and sells cave bait. He says the fish down here have never seen a hook, and are very polite about it."]},
    {"id": "tunnel_keepers", "name": "The Tunnel Keepers' Office", "kind": "hall", "look": "dockshed", "x": 206, "y": 590, "w": 7, "h": 4, "roof": "#4a5a4a", "door": [209, 594],
     "keeper": "Hildra Deepstone", "lines": ["A map room of chalk lines and rolled charts. Every passage under the seven kingdoms is on the wall, and some are crossed out in a hurry.", "Hildra Deepstone keeps every dwarven tunnel. She knows more passages than anyone should."]},
    {"id": "hd_forge", "name": "The Deepstone Forge", "kind": "blacksmith", "x": 170, "y": 602, "w": 6, "h": 4, "roof": "#7a3a2a", "door": [173, 606],
     "keeper": "Durik Deepstone", "lines": ["A forge fed from a vein of magma that comes up through the floor. The miner prince can smell ore through stone and he has the sniffles to prove it.", "Durik Deepstone sells dwarven steel and tells you which ore it came from."]},
    {"id": "flintbraid_oven", "name": "Flintbraid's Oven", "kind": "hall", "look": "dockshed", "x": 183, "y": 602, "w": 7, "h": 4, "roof": "#c8904a", "door": [186, 606],
     "keeper": "Yrsa Flintbraid", "lines": ["A bakery with a stone oven that never needs wood. The residual forge heat from the street above rises right through the floor.", "Yrsa Flintbraid is a retired dwarven baker. She still bakes at four in the morning out of spite."]},
    {"id": "lens_works", "name": "The Lens Works", "kind": "hall", "look": "ropeloft", "x": 196, "y": 602, "w": 7, "h": 4, "roof": "#7a8a9a", "door": [199, 606],
     "keeper": "Dagna Flintvein", "lines": ["A workshop of ground glass and brass frames, with a wall of eye charts for people who work in the dark.", "Dagna Flintvein grinds lenses for miners with poor sight."]},
    {"id": "deep_air_hall", "name": "The Deep Air Hall", "kind": "hall", "look": "burrow", "x": 209, "y": 602, "w": 7, "h": 4, "roof": "#5a7a8a", "door": [212, 606],
     "keeper": "Pavel Deepwell", "lines": ["A hall of bellows, pipes and little paper streamers that flutter to show where the air is going. It hums.", "Pavel Deepwell designs mine air systems for public benefit. He does it for free and takes tea as thanks."]},
    {"id": "emberstone_stair", "name": "The Emberstone Stair House", "kind": "hall", "look": "leanto", "x": 222, "y": 602, "w": 7, "h": 4, "roof": "#8a4a3a", "door": [225, 606],
     "keeper": "Rolf Emberstone", "lines": ["A tidy house at the foot of a public stairway the freeholder pays for himself. The handrail is polished from use.", "Rolf Emberstone keeps the stair free for everyone and takes no credit. He takes tea."]},
    {"id": "hd_market", "name": "The Deep Market", "kind": "shop", "look": "ropeloft", "x": 235, "y": 602, "w": 7, "h": 4, "roof": "#9a7a3a", "door": [238, 606],
     "keeper": "Ketta Deepstone", "lines": ["A covered market lit by glowing moss. Half the stalls sell what came up from the surface in secret, and nobody mentions it.", "Ketta Deepstone trades with Yuhold's markets in secret, and she is very curious about sunlight."]},
]
for b in HD_BUILDINGS:
    crect(b["x"], b["y"], b["x"] + b["w"] - 1, b["y"] + b["h"] - 1, "%")
    crect(b["door"][0], b["door"][1], b["door"][0] + 1, 596 if b["y"] < 596 else 608, ":")
buildings += HD_BUILDINGS
HD_LAMPS = [[x, y] for y in (584, 592, 600, 612, 620) for x in (229, 234)] + [[x, 595] for x in (179, 191, 203, 215)] + [[x, 607] for x in (180, 193, 206, 219, 232, 245)]

FAR_ISLANDS = [   # id, name, cx, cy, rx, ry, seed, trees
    ("isla_tortuga", "Isla Tortuga", 214, 16, 8, 5, 41, 4), ("cayo_hueso", "Cayo Hueso", 238, 30, 8, 5, 42, 4), ("isla_calavera", "Isla Calavera", 250, 62, 8, 5, 43, 3),
    ("cayo_perla", "Cayo Perla", 222, 48, 4, 3, 44, 2), ("isla_ron", "Isla Ron", 240, 84, 4, 3, 45, 2), ("roca_negra", "Roca Negra", 212, 78, 4, 3, 46, 1),
]
rndf = random.Random(47)
for _id, _n, cx, cy, rx, ry, sd, k in FAR_ISLANDS:
    island(cx, cy, rx, ry, sd)
    for _ in range(k * 5):
        x, y = cx + rndf.randint(-rx, rx), cy + rndf.randint(-ry, ry)
        if g[y][x] in ".," and abs(x - cx) + abs(y - cy) > 3 and rndf.random() < 0.9: g[y][x] = "T" if rndf.random() < 0.8 else "R"
FAR_CHESTS = [{"id": "ch_" + i[0], "x": i[2] - i[4] // 2 - 1, "y": i[3] + i[5] // 2} for i in FAR_ISLANDS]
for c in FAR_CHESTS: rect(c["x"], c["y"], c["x"], c["y"], ".")
# v0.25.4.1 The Three Crowns (DRAFT): three camps in the Barren Reach sand, laid after the desert exists. Same shape as the other bases (data/bases.json, "late": true).
def _sand_ok(x, y, w, h):
    return all(0 <= yy < len(g) and g[yy][xx] in "n" for yy in range(y - 1, y + h + 5) for xx in range(x - 6, x + w + 6)) and not any(x - 3 < tx + tw and tx < x + w + 3 and y - 2 < ty + th and ty < y + h + 5 for (tx, ty, tw, th) in _taken)
for bd in BASES["bases"]:
    if not bd.get("late"): continue
    w, h = bd["size"]; nx, ny = bd["near"]; spot = None
    for r in range(0, 60):
        cand = sorted([(nx + dx, ny + dy) for dx in range(-r, r + 1) for dy in range(-r, r + 1) if max(abs(dx), abs(dy)) == r], key=lambda c: (abs(c[0] - nx) + abs(c[1] - ny), c))
        spot = next((c for c in cand if _sand_ok(c[0], c[1], w, h)), None)
        if spot: break
    assert spot, "no room for base " + bd["id"]
    x, y = spot
    base_buildings.append({"id": "base_" + bd["id"], "name": bd["name"], "kind": "base", "base": bd["id"], "look": bd["look"], "x": x, "y": y, "w": w, "h": h, "roof": bd["roof"], "door": [x + w // 2, y + h]})
    buildings.append(base_buildings[-1]); _taken.append((x - 4, y - 1, w + 8, h + 6))
    BASE_FIRES.append([x - 1, y + h + 1]); _taken.append((x - 1, y + h + 1, 1, 1))
# v0.25.5 Hammerdeep depths (DRAFT): the Gem Vault dungeon, carved last so no earlier row moves. Its door is in the cavern's south wall.
GEM_VAULT = {"id": "gem_vault", "name": "The Gem Vault", "entrance": [190, 624], "pillars": [(13, 4), (13, 8), (24, 4), (24, 8), (19, 8), (19, 3)],
             "glyphs": [(13, 4), (13, 8), (24, 4), (24, 8)],
             "traps": [{"kind": "blade", "x": 16, "y": 14, "axis": "x", "range": 1, "ms": 1700, "dmg": 3}, {"kind": "blade", "x": 16, "y": 10, "axis": "x", "range": 1, "ms": 1400, "dmg": 3}],
             "torches": [(3, 15), (8, 15), (3, 19), (8, 19), (12, 17), (14, 12), (18, 12), (10, 3), (27, 3), (10, 10), (27, 10)]}
crect(186, 618, 194, 623, "%"); crect(190, 612, 191, 623, ":")      # a gem-street spur south to the vault door
for _yy in range(624, 627):
    for _xx in range(189, 192): g[_yy][_xx] = "%"
_gv_oy = len(g) + 2
dungeons.append(carve_dungeon(len(dungeons), GEM_VAULT, _gv_oy))
# v0.36.8 The Moon-Drinker's Hollow (DRAFT): Shademere's first dungeon, a mangrove undercroft in the swamp west of the boardwalk. Carved last so no earlier row moves.
crect(801, 368, 807, 377, "j")                                                # a cleared yard (the swamp trees stay away from the door)
crect(804, 372, 814, 372, "=")                                               # a plank spur off the boardwalk
crect(803, 373, 805, 375, "%")                                               # the root-door (entrance is the middle of its top edge)
MOON_HOLLOW = {"id": "moon_hollow", "name": "The Moon-Drinker's Hollow", "entrance": [804, 373], "pillars": [(13, 3), (13, 9), (24, 3), (24, 9), (19, 9), (19, 3), (16, 6)],
               "glyphs": [(13, 3), (13, 9), (24, 3), (24, 9)],
               "traps": [{"kind": "blade", "x": 16, "y": 14, "axis": "x", "range": 1, "ms": 1800, "dmg": 3}, {"kind": "blade", "x": 16, "y": 10, "axis": "x", "range": 1, "ms": 1500, "dmg": 3}, {"kind": "blade", "x": 16, "y": 8, "axis": "x", "range": 1, "ms": 1300, "dmg": 3}],
               "torches": [(3, 15), (8, 15), (3, 19), (8, 19), (12, 17), (14, 12), (18, 12), (10, 3), (27, 3), (10, 10), (27, 10)]}
dungeons.append(carve_dungeon(len(dungeons), MOON_HOLLOW, len(g) + 2))
# v0.36.10 Shademere's four dungeons (DRAFT): the Moon-Drinker's Hollow (above), the Hollow Balete (Kapre), the Wrong-Way Trail (Tikbalang) and Urulok's Hoard, the largest. Carved last so no earlier row moves.
crect(764, 404, 770, 409, ".")                                                # a cleared yard
crect(766, 406, 768, 408, "%")                                                # the balete root-door (entrance is the middle of its top edge)
BALETE = {"id": "hollow_balete", "name": "The Hollow Balete", "entrance": [767, 406], "pillars": [(13, 3), (13, 9), (24, 3), (24, 9), (19, 9), (19, 3)],
          "glyphs": [(13, 3), (13, 9), (24, 3), (24, 9)], "traps": [{"kind": "blade", "x": 16, "y": 14, "axis": "x", "range": 1, "ms": 1700, "dmg": 3}, {"kind": "blade", "x": 16, "y": 9, "axis": "x", "range": 1, "ms": 1400, "dmg": 3}],
          "torches": [(3, 15), (8, 15), (3, 19), (8, 19), (12, 17), (14, 12), (18, 12), (10, 3), (27, 3), (10, 10), (27, 10)]}
dungeons.append(carve_dungeon(len(dungeons), BALETE, len(g) + 2))
crect(836, 402, 842, 407, ".")                                                # a cleared yard
crect(838, 404, 840, 406, "%")                                                # the crooked-trail door
TIKBALANG = {"id": "wrong_way_trail", "name": "The Wrong-Way Trail", "entrance": [839, 404], "pillars": [(13, 3), (13, 9), (24, 3), (24, 9), (16, 6), (21, 6)],
          "glyphs": [(13, 3), (24, 9)], "traps": [{"kind": "blade", "x": 16, "y": 14, "axis": "x", "range": 1, "ms": 1600, "dmg": 3}, {"kind": "blade", "x": 16, "y": 8, "axis": "x", "range": 1, "ms": 1300, "dmg": 3}],
          "torches": [(3, 15), (8, 15), (3, 19), (8, 19), (12, 17), (14, 12), (18, 12), (10, 3), (27, 3), (10, 10), (27, 10)]}
dungeons.append(carve_dungeon(len(dungeons), TIKBALANG, len(g) + 2))
# v0.36.9/10 Urulok's Hoard (DRAFT): the Great Fire Drake's lair, the largest dungeon in Shademere: a scorched rock-door east of Lumot's hill road, a huge arena and two hoard chambers.
crect(858, 316, 868, 322, ".")                                                # a cleared scorched yard
crect(862, 317, 864, 319, "%")                                                # the rock-door (entrance is the middle of its top edge)
URULOK = {"id": "urulok_hoard", "name": "Urulok's Hoard", "entrance": [863, 317], "rows": 34, "size": [44, 34], "arena": (12, 1, 42, 21), "extra": [(2, 2, 9, 9), (5, 10, 6, 13), (2, 23, 9, 30), (5, 21, 6, 22), (12, 24, 30, 30), (20, 22, 22, 23)],
          "pillars": [(14, 3), (14, 19), (26, 3), (26, 19), (38, 3), (38, 19), (20, 7), (20, 15), (32, 7), (32, 15), (26, 11)],
          "glyphs": [(14, 3), (14, 19), (38, 3), (38, 19)],
          "traps": [{"kind": "blade", "x": 16, "y": 14, "axis": "x", "range": 1, "ms": 1700, "dmg": 3}, {"kind": "blade", "x": 16, "y": 10, "axis": "x", "range": 1, "ms": 1400, "dmg": 3}],
          "torches": [(3, 15), (8, 15), (3, 19), (8, 19), (12, 17), (14, 12), (18, 12), (4, 4), (8, 4), (4, 26), (8, 26), (16, 26), (26, 26), (13, 3), (13, 20), (27, 3), (27, 20), (41, 3), (41, 20)]}
dungeons.append(carve_dungeon(len(dungeons), URULOK, len(g) + 2))
# v0.38.4 Alex's Lair (DRAFT): the expanded lair dungeon, entered by a rock-door in the lair courtyard like any dungeon. Over twice the floor of Urulok's Hoard, but the road to Alex is short and straight.
_orect(814, -33, 816, -31, "%")                                               # the rock-door in the north wall of the lair courtyard (entrance is the middle of its top edge)
ALEX_LAIR = {"id": "alex_lair", "name": "Alex's Lair", "entrance": [815, -33], "rows": 48, "walkIn": True, "size": [78, 44],
             "arena": (12, 1, 62, 23),
             "extra": [(2, 2, 9, 9), (5, 10, 6, 13), (2, 23, 9, 34), (5, 21, 6, 22), (36, 24, 38, 26), (12, 27, 62, 40), (10, 28, 11, 30), (63, 6, 65, 8), (66, 2, 76, 12), (63, 18, 65, 20), (66, 16, 76, 30), (63, 33, 65, 35), (66, 32, 76, 42)],
             "pillars": [(20, 4), (20, 20), (30, 4), (30, 20), (44, 4), (44, 20), (54, 4), (54, 20), (37, 8), (37, 14), (24, 12), (50, 12), (24, 32), (36, 32), (48, 32), (60, 32)],
             "glyphs": [(20, 4), (20, 20), (54, 4), (54, 20)],
             "marks": {"alex": (37, 11), "jon": (71, 7)},
             "torches": [(3, 15), (8, 15), (3, 19), (8, 19), (12, 17), (14, 12), (18, 12), (4, 4), (8, 4), (4, 30), (8, 30), (16, 4), (26, 4), (40, 4), (50, 4), (60, 4), (16, 22), (26, 22), (48, 22), (60, 22), (68, 4), (74, 4), (68, 18), (74, 28), (68, 34), (74, 40), (20, 29), (36, 29), (52, 29), (60, 39)]}
dungeons.append(carve_dungeon(len(dungeons), ALEX_LAIR, len(g) + 2))
H = len(g)

world = {
    "name": "Emberwell Vale",
    "region": "Frontier",
    "tile": 32,
    "width": W,
    "height": H,
    "spawn": [18, 21],
    "north": {"note": "rows y = -N to -1, above row 0 (v0.21.6.1)", "rows": ["".join(r) for r in north]},
    "rows": ["".join(r) for r in g],
    "buildings": buildings,
    "pois": [
        {"id": "shrine", "name": "Shrine of the First Mark", "x": 58, "y": 20, "w": 2, "h": 2},
        {"id": "sunken_ship", "name": "The Sunken Ship", "x": 181, "y": 58, "w": 6, "h": 3, "water": True},
    ],
    "markShrines": shrines5,
    "gates": [{"id": "aldermark_gate", "name": "The Aldermark Gate", "rect": [84, 177, 112, 177], "back": [100, 176], "flag": "aldermarkOpen", "msg": "The gate is shut. Speak with Captain Voss at the gate."},
              {"id": "lyceria_gate", "name": "The Lyceria Gate", "rect": [104, OR[3], 105, OR[3]], "back": [104, OR[3] - 2], "flag": "lyceriaOpen", "msg": "Lyceria's gate is shut. Captain Kofi Mensah, just this side of it, wants proof you help people: free someone first."},
              {"id": "foxhollow_gate", "name": "The Foxhollow Pass", "rect": [55, 430, 59, 431], "back": [62, 430], "flag": "foxhollowOpen", "msg": "The pass to Foxhollow is shut tight. Gatekeeper Rue Tamsin, just this side of it, only opens it for friends of Hawkfall or the Quiet Knives."},
              {"id": "reach_gate", "name": "The East Gate", "rect": [140, 470, 140, 471], "back": [135, 470], "flag": "reachOpen", "msg": "The East Gate is barred and the road beyond is white with heat. Gate sentry Samira Vale, just inside, decides who goes out into the Barren Reach."},
              {"id": "hammerdeep_gate", "name": "The Deep Gate", "rect": [231, 576, 232, 576], "back": [231, 571], "flag": "hammerdeepOpen", "msg": "A great round door of iron stands shut at the foot of the stair. Forge Warden Yuna Ishikawa, just above it, will open it for friends of the Forgewrights."},
              {"id": "yuhold_gate", "name": "The South Gate", "rect": [231, 509, 232, 509], "back": [231, 505], "flag": "yuholdOpen", "msg": "A forge-warden's gate in the Reach's southern rock. Warm air rolls up the stair. Forge Warden Ragnar Holt, just this side of it, decides who goes down to Yuhold."},
              {"id": "voltgard_gate", "name": "The Voltgard Ward Gate", "rect": [104, 446, 105, 446], "back": [104, 440], "flag": "voltgardOpen", "msg": "The Ward Gate hums shut. Warden Ilse Werner, just this side of it, runs a ward check on every visitor before she lets them into the bright city."},
              {"id": "velvet_gate", "name": "The Velvet Door", "rect": [132, 483, 133, 483], "back": [132, 486], "flag": "kesslerInvite", "msg": "A footman in plum livery blocks the door of the walled yard. 'Invitation only, I'm afraid.' Somebody in Voltgard hands out the codeword, if they like your manners."},
              {"id": "rebel_gate", "name": "The Number Door Passage", "rect": [104, 499, 105, 499], "back": [104, 496], "flag": "rebelCode", "msg": "A brass keypad blocks the passage to the back of the city. You need a number code. Somebody in Voltgard hands them out, quietly."},
              {"id": "hawkfall_gate", "name": "The Hawkfall Pass", "rect": [149, 410, 151, 410], "back": [145, 410], "flag": "hawkfallOpen", "msg": "The pass to Hawkfall is watched. Warden Kessa Ardwin, just this side of it, lets in Hawkline archers and friends of the captives."},   # v0.12: closed until your crest is registered
              {"id": "tidegate", "name": "The Tidegate Chain", "rect": [664, 596, 667, 603], "back": [661, 600], "flag": "tidegateOpen", "msg": "A great chain is drawn across the Tidegate and a harbor boat turns you back. A sign reads: Passage to the Thalassor coast needs the Writ of the Tides. Ask Wayan Suryadi in the Tidegate, then give the envoy Dewi Anggraini three lagoon pearls or one black pearl. Dive for pearls at Thila Reef Cay, Faru Ring or Muli Shoal in the Twelve Isles."}],   # v0.31
    "tolls": [{"id": "gate_river", "name": "The Gate Toll", "rect": [174, 80, 177, 80], "gold": 15, "minutes": 240}],   # the sea road to the gateway costs a small toll
    "spore": [[GX0, EDGE_END + 1, GX1, GY1]],      # toxic air: slow poison unless you wear a Filter Mask (roads and camps are clear)
    "dungeons": dungeons,
    "caves": [{"id": "serpent_cave", "name": "The Sea Cave", "x": 188, "y": 8, "w": 2, "h": 2, "mouth": [189, 11]}, {"id": "troll_cave", "name": "The Troll's Cave", "x": 90, "y": 45, "w": 2, "h": 2, "mouth": [92, 46]},
              *[{"id": i, "name": n, "x": x, "y": y, "w": 2, "h": 2, "mouth": list(m)} for (i, n, x, y, m) in caves5]],
    "chests": [   # two per town, away from doors, people and plots (tools/test_spacing.mjs checks it)
        {"id": "ch_emberwell_1", "x": 11, "y": 10}, {"id": "ch_emberwell_2", "x": 22, "y": 28},
        {"id": "ch_saltby_1", "x": 84, "y": 12}, {"id": "ch_saltby_2", "x": 105, "y": 24},
        {"id": "ch_cairn_1", "x": 73, "y": 59}, {"id": "ch_cairn_2", "x": 115, "y": 63},
        *SEA_CHESTS,
        *FAR_CHESTS,
        *GLOOM_CHESTS,
        *TI_CHESTS,   # v0.29.2: one on each of the ten smaller isles
        *LH_CHESTS,   # v0.30: two in Lienhoa
        *TG_CHESTS,   # v0.31: two on the Tidegate
        *TH_CHESTS,   # v0.32: two in Tirtana
        *SH_CHESTS,   # v0.36.2: two in Kawayan
        *LM_CHESTS,   # v0.36.4: three in the swamp, two in Lumot
    ],
    "notes": TI_NOTES,   # v0.29.2: readable logbook pages
    "caches": [   # romance quest search spots; each is far from doors, people, plots and chests (tools/test_spacing.mjs checks it)
        {"id": "cache_tova", "name": "Mine rubble", "x": 102, "y": 72},
        {"id": "cache_orrin", "name": "Old hillside site", "x": 72, "y": 71},
        {"id": "cache_ines", "name": "Harbor overlook post", "x": 116, "y": 12},
        {"id": "cache_kaia", "name": "East dock edge", "x": 116, "y": 22},
    ],
    "fires": [[69, 22], [94, 87], [94, 120], *HUT_FIRES, *GATE_FIRES, *MARCH_FIRES, *CAP_FIRES, *OR_FIRES, *LY_FIRES, *BASE_FIRES],
    "tents": camp_tents,
    "places": [
        {"id": "emberwell", "name": "Emberwell", "rect": [6, 3, 31, 33]},
        {"id": "applewick", "name": "Applewick", "rect": [APPLE[0], APPLE[1], APPLE[2], APPLE[3]]},
        {"id": "orchard_road", "name": "The Orchard Road", "rect": [OR[0], OR[1] - 1, OR[2], OR[3] + 2]},
        {"id": "lyceria", "name": "Lyceria, the Arcanum", "rect": [LY[0], LY[1], LY[2], LY[3] + 2]},
        {"id": "voltgard", "name": "Voltgard", "rect": VG},
        {"id": "barren_reach", "name": "The Barren Reach", "rect": BR, "wildRects": [[146, 476, 256, 506]]},
        {"id": "yuhold", "name": "Yuhold", "rect": YH},
        {"id": "maravel", "name": "Maravel", "rect": [286, 568, 354, 642]},   # v0.27.4
        {"id": "lienhoa", "name": "Lienhoa", "rect": [514, 570, 578, 640]},
        {"id": "tidegate", "name": "The Tidegate", "rect": [596, 574, 652, 626]},
        *ORIO_PLACES,   # v0.37.0: Oriomark (Kingdom 7), north of Merienda Green
        *TP_PLACES,   # v0.36.6: Merienda Green (Tea Party Guild)
        *LM_PLACES,   # v0.36.4: the swamp and Lumot sit before the shore (the first match wins)
        *SH_PLACES,   # v0.36.2: Shademere (Kingdom 6), before Tirtana: the first match wins
        {"id": "tirtana", "name": "Tirtana", "rect": [712, 568, 786, 634]},   # v0.32: the first town of Kingdom 5 (DRAFT, Indonesia inspired)   # v0.31: harbor island and customs
        {"id": "coral_gate", "name": "Coral Gate Landing", "rect": [674, 588, 698, 612]},   # v0.31: the first landfall of Kingdom 5   # v0.30: the delta town (DRAFT, Vietnam inspired)
        *[{"id": _id, "name": _nm, "rect": [_cx - _rx - 2, _cy2 - _ry - 2, _cx + _rx + 2, _cy2 + _ry + 2]} for (_id, _nm, _cx, _cy2, _rx, _ry, _k) in TI],   # v0.29: the Twelve Isles
        {"id": "hammerdeep", "name": "Hammerdeep", "rect": HD},
        {"id": "hawkfall", "name": "Hawkfall", "rect": HF},
        {"id": "foxhollow", "name": "Foxhollow", "rect": FH},             # before dustwind_plain               # before sunscar_ridge: placeOfTile returns the first match
        {"id": "teahaven", "name": "Teahaven", "rect": [38, -32, 63, -15]},
        {"id": "teahaven_gardens", "name": "Teahaven Gardens", "rect": [64, -32, 76, -21]},
        {"id": "bamboo_forest", "name": "The Bamboo Hollow", "rect": [38, -10, 77, 1], "wild": True},
        {"id": "camp", "name": "Wayfarers' Rest", "rect": [64, 15, 77, 27]},
        {"id": "saltby", "name": "Saltby", "rect": [81, 9, 117, 33]},
        {"id": "cairn", "name": "Cairn", "rect": [70, 50, 118, 74]},
        {"id": "arsenale", "name": "Porto Arsenale", "rect": AR},
        *[{"id": i[0], "name": i[1], "rect": [i[2] - i[4] - 2, i[3] - i[5] - 2, i[2] + i[4] + 2, i[3] + i[5] + 2], "wild": True} for i in FAR_ISLANDS],
        {"id": "isla_brisa", "name": "Isla Brisa", "rect": [139, 5, 161, 19]},
        {"id": "cayo_coral", "name": "Cayo Coral", "rect": [166, 22, 186, 34]},
        {"id": "port_marisol", "name": "Port Marisol", "rect": [137, 46, 167, 66]},
        {"id": "gloom_edge_camp", "name": "Edge Camp", "rect": camps[0][2]},       # camps first: placeOfTile returns the first match
        {"id": "gloom_deep_camp", "name": "Deep Camp", "rect": camps[1][2]},
        {"id": "gloom_outpost_yard", "name": "The Research Outpost", "rect": gloom_huts[0]["yard"]},
        {"id": "gloom_hut_yard", "name": "Fern's Hut", "rect": gloom_huts[1]["yard"]},
        {"id": "gateway", "name": "Aldermark Gateway", "rect": GATE},
        {"id": "alder_archive", "name": "The Alder Archive", "rect": [60, 196, 76, 210]},
        {"id": "kingsreach", "name": "Kingsreach", "rect": CAP},
        {"id": "fort_dunmore", "name": "Fort Dunmore", "rect": FORT},
        {"id": "hartfield_ranch", "name": "Hartfield Ranch", "rect": [62, 180, 95, 197]},
        {"id": "ashcombe_fields", "name": "Ashcombe Fields", "rect": [104, 180, 147, 197]},
        {"id": "wardwood_west", "name": "The Wardwood", "rect": WOODS[0]},
        {"id": "wardwood_east", "name": "The Wardwood", "rect": WOODS[1]},
        {"id": "marches", "name": "The Marches", "rect": MARCH},
        *[{"id": fl["id"], "name": fl["name"], "rect": fl["rect"]} for fl in FLANKS],
        {"id": "snagwood", "name": "Snagwood", "rect": [8, 50, 34, 72], "wild": True},
        {"id": "snagwood_pass", "name": "The Snagwood Pass", "rect": [15, 35, 20, 51], "wild": True},
        {"id": "cairn_lane", "name": "The Cairn Lane", "rect": [35, 59, 69, 62], "wild": True},
        {"id": "gloomwilds", "name": "The Gloomwild", "rect": [GX0, GY0, GX1, GY1], "wild": True},   # wild: monsters may roam here
    ],
    "docks": [   # where you can board or land a boat. launch is the open-water tile you set out from.
        {"id": "saltby_pier", "name": "Saltby Pier", "rect": [117, 21, 131, 21], "launch": [133, 21]},
        {"id": "marisol_dock", "name": "Port Marisol Dock", "rect": [134, 56, 140, 56], "launch": [133, 56]},
        {"id": "gateway_dock", "name": "Gateway Dock", "rect": [109, 165, 112, 165], "launch": [113, 165]},
        {"id": "yh_harbor_pier", "name": "Yuhold Harbor Pier", "rect": [246, 563, 253, 565], "launch": [254, 564], "ferry": {"to": "yh_gate_pier"}},   # v0.27.3
        {"id": "yh_gate_pier", "name": "The Gate Pier", "rect": [252, 634, 254, 638], "launch": [256, 636], "ferry": {"to": ["yh_harbor_pier", "mv_landing"]}},
        {"id": "mv_landing", "name": "Maravel Landing", "rect": [287, 599, 296, 600], "launch": [286, 599], "ferry": {"to": ["yh_gate_pier"]}},   # v0.27.4
        {"id": "mv_east_pier", "name": "Maravel East Pier", "rect": [355, 599, 362, 600], "launch": [363, 599], "ferry": {"to": ["ti_pier"]}},   # v0.29
        {"id": "ti_pier", "name": "Bodu Cay Pier", "rect": [380, 599, 384, 600], "launch": [379, 599], "ferry": {"to": ["mv_east_pier", "ti_hithi_pier"]}},
        {"id": "ti_hithi_pier", "name": "Hithi Cay East Pier", "rect": [477, 610, 483, 611], "launch": [484, 610], "ferry": {"to": ["ti_pier", "lh_landing"]}},   # v0.30
        {"id": "lh_landing", "name": "Lienhoa Landing", "rect": [506, 610, 513, 611], "launch": [505, 610], "ferry": {"to": ["ti_hithi_pier"]}},   # v0.30: the delta town
        {"id": "lh_east_pier", "name": "Lienhoa East Pier", "rect": [578, 600, 586, 601], "launch": [587, 600], "ferry": {"to": ["tg_pier"]}},   # v0.31
        {"id": "tg_pier", "name": "Tidegate Pier", "rect": [594, 600, 601, 601], "launch": [593, 600], "ferry": {"to": ["lh_east_pier"]}},   # v0.31: the link to Kingdom 5
        {"id": "tg_coral_dock", "name": "Coral Gate Dock", "rect": [676, 600, 681, 601], "launch": [675, 600]},   # v0.31: beyond the gate
        {"id": "lh_floating_dock", "name": "Floating Market Dock", "rect": [546, 636, 547, 637], "launch": [546, 638]},   # v0.29: the Twelve Isles
        *SH_DOCKS,   # v0.36.2
        {"id": "mv_fishers_dock", "name": "Fishers' Dock", "rect": [321, 631, 322, 640], "launch": [321, 641]},
    ],
    "sea": {
        "serpent_cave": {"x": 188, "y": 8, "w": 2, "h": 2, "mouth": [189, 11]},
        "sunken_ship": {"x": 181, "y": 58, "w": 6, "h": 3, "center": [184, 60]},
        "lagoon": [162, 34, 190, 46],
    },
    "lamps": [[13, 19], [23, 19], [13, 23], [23, 23], [10, 18], [26, 18], [11, 29], [26, 28], [90, 19], [98, 19], [90, 23], [98, 23], [84, 19], [90, 19], [97, 19], [105, 19], [112, 18], [85, 31], [99, 30], [106, 30], [114, 21], [94, 34], [94, 51], [74, 57], [80, 57], [87, 57], [99, 57], [106, 57], [113, 57], [88, 57], [100, 57], [77, 72], [84, 72], [99, 72], *HUT_LAMPS, *GATE_LAMPS, *MARCH_LAMPS, *CAP_LAMPS, *OR_LAMPS, *LY_LAMPS, *TH_LAMPS, *HF_LAMPS, *FH_LAMPS, *VG_LAMPS, *YH_LAMPS, *YH_PIER_LAMPS, *MV_LAMPS, *HD_LAMPS, *TI_LAMPS, *LH_LAMPS, *TG_LAMPS, *TH_LAMPS, *SH_LAMPS, *LM_LAMPS, *TP_LAMPS],
    "fauna": FAUNA + OR_FAUNA + LY_FAUNA,
    "spawns": [
        {"enemy": "slime", "rect": [40, 11, 55, 31], "max": 7},
        {"enemy": "snow_monkey", "rect": [38, -10, 77, 1], "max": 3, "near": 640, "roam": 5},   # v0.21.6.1: the bamboo hollow between the pass and Teahaven
        {"enemy": "wild_boar", "rect": [38, -12, 77, -4], "max": 2, "near": 640, "roam": 5},
        {"enemy": "wild_boar", "rect": [40, 3, 55, 12], "max": 2, "near": 640, "roam": 5},
        # v0.20.3.7 Snagwood: while the camp stands, goobers loiter on the pass and the lanes and harass the trade routes (whileBase)
        {"enemy": "goober_goblin", "rect": [15, 36, 20, 50], "max": 2, "near": 640, "roam": 5, "whileBase": "snagwood_camp"},
        {"enemy": "goober_goblin", "rect": [35, 59, 69, 62], "max": 3, "near": 640, "roam": 6, "whileBase": "snagwood_camp"},
        {"enemy": "goober_goblin", "rect": [30, 64, 32, 81], "max": 2, "near": 640, "roam": 5, "whileBase": "snagwood_camp"},
        {"enemy": "orange_slime", "rect": [92, 37, 96, 43], "max": 3, "roam": 3},
        {"enemy": "rot_mother", "rect": ARENA, "max": 1, "roam": 2, "respawnMin": 720},   # the optional region boss, in her hollow in the Deep Rot
        {"enemy": "jellyspark_slime", "rect": [0, 0, 117, 143], "max": 2, "near": 640, "roam": 4, "respawnMin": 30},   # v0.11.3: an electric epic slime that turns up almost anywhere on land (never in a town)   # the hills road; they sometimes wander further
        {"enemy": "slime", "rect": [124, 207, 149, 221], "max": 2, "near": 640, "roam": 3},   # v0.12.6: the ranch and fields are mob-free now; two weak slimes stay in the east Wardwood
        {"enemy": "troll", "rect": [92, 36, 96, 49], "max": 1, "night": True, "cave": "troll_cave"},
        # the sea (v0.10): spawns happen on water only, and only while you are sailing nearby
        {"enemy": "foamy", "rect": [125, 3, 198, 74], "max": 6, "sea": True},
        {"enemy": "sea_serpent", "rect": [175, 4, 198, 24], "max": 1, "sea": True, "night": True, "dusk": 18, "cave": "serpent_cave"},
        {"enemy": "mermaid", "rect": [162, 34, 190, 46], "max": 3, "sea": True},
        {"enemy": "cinder_shark", "rect": [200, 3, 259, 30], "max": 2, "sea": True},
        {"enemy": "barnacle_crab", "rect": [125, 3, 140, 21], "max": 2, "sea": True},
        {"enemy": "razor_manta", "rect": [140, 20, 170, 45], "max": 2, "sea": True},
        {"enemy": "viper_skiff", "rect": [125, 60, 160, 75], "max": 2, "sea": True},
        {"enemy": "fog_siren", "rect": [200, 34, 259, 60], "max": 2, "sea": True},
        {"enemy": "spark_piranha", "rect": [168, 22, 199, 34], "max": 3, "sea": True},
        {"enemy": "phantom_jelly", "rect": [252, 574, 258, 634], "max": 2, "sea": True},   # v0.27.3: the Yuhold sea lane
        {"enemy": "bolt_triggerfish", "rect": [252, 590, 258, 633], "max": 2, "sea": True},
        {"enemy": "harmony_dugong", "rect": [252, 556, 258, 640], "max": 1, "sea": True},
        {"enemy": "phantom_jelly", "rect": [262, 553, 284, 646], "max": 2, "sea": True},   # v0.27.4: the strait to Maravel
        {"enemy": "bolt_triggerfish", "rect": [262, 580, 284, 646], "max": 2, "sea": True},
        {"enemy": "harmony_dugong", "rect": [262, 590, 290, 646], "max": 1, "sea": True},
        {"enemy": "harmony_dugong", "rect": [396, 578, 410, 588], "max": 2, "sea": True}, {"enemy": "phantom_jelly", "rect": [396, 614, 410, 624], "max": 2, "sea": True},   # v0.29: the calm lagoon
        {"enemy": "topaz_octopus", "rect": [386, 556, 400, 566], "max": 2, "sea": True}, {"enemy": "vortex_barracuda", "rect": [386, 636, 400, 646], "max": 2, "sea": True}, {"enemy": "aegis_sea_turtle", "rect": [462, 576, 467, 581], "max": 2, "sea": True},   # v0.29: the outer reef
        {"enemy": "harmony_dugong", "rect": [486, 586, 504, 600], "max": 2, "sea": True}, {"enemy": "aegis_sea_turtle", "rect": [486, 620, 504, 640], "max": 2, "sea": True}, {"enemy": "topaz_octopus", "rect": [490, 554, 574, 566], "max": 2, "sea": True}, {"enemy": "phantom_jelly", "rect": [580, 580, 588, 640], "max": 2, "sea": True},   # v0.30: the delta waters
        {"enemy": "aegis_sea_turtle", "rect": [596, 556, 660, 570], "max": 2, "sea": True}, {"enemy": "topaz_octopus", "rect": [596, 630, 660, 646], "max": 2, "sea": True}, {"enemy": "harmony_dugong", "rect": [668, 556, 698, 580], "max": 2, "sea": True}, {"enemy": "vortex_barracuda", "rect": [668, 620, 698, 646], "max": 2, "sea": True},   # v0.31: the strait and the approach
        {"enemy": "aegis_sea_turtle", "rect": [700, 556, 790, 568], "max": 2, "sea": True}, {"enemy": "topaz_octopus", "rect": [700, 634, 790, 646], "max": 2, "sea": True}, {"enemy": "harmony_dugong", "rect": [792, 580, 799, 620], "max": 2, "sea": True},   # v0.32: the spice coast waters
        {"enemy": "rift_hammerhead", "rect": [262, 552, 369, 566], "max": 2, "sea": True},   # v0.27.5: deep water around Maravel
        {"enemy": "vortex_barracuda", "rect": [262, 552, 369, 566], "max": 3, "sea": True},
        {"enemy": "cold_manta", "rect": [355, 568, 368, 646], "max": 2, "sea": True},
        {"enemy": "aegis_sea_turtle", "rect": [355, 568, 368, 646], "max": 1, "sea": True},
        {"enemy": "topaz_octopus", "rect": [262, 552, 330, 566], "max": 2, "sea": True},
        {"enemy": "abyssal_eel", "rect": [355, 568, 368, 646], "max": 2, "sea": True},
        {"enemy": "blaze_leviathan", "rect": [225, 62, 259, 98], "max": 1, "sea": True},
        {"enemy": "vault_guardian", "rect": [172, 50, 196, 70], "max": 1, "sea": True, "ship": "sunken_ship"},
        {"enemy": "blood_sawfish", "rect": [125, 44, 140, 60], "max": 2, "sea": True},
        {"enemy": "prism_swordfish", "rect": [125, 3, 199, 15], "max": 2, "sea": True},
        {"enemy": "scythe_thresher", "rect": [140, 45, 175, 75], "max": 2, "sea": True},
        {"enemy": "swamp_gator", "rect": [114, 164, 176, 166], "max": 2, "sea": True},
        {"enemy": "foamy", "rect": [200, 3, 259, 100], "max": 5, "sea": True},
        {"enemy": "kraken", "rect": [172, 50, 196, 70], "max": 1, "sea": True, "kraken": True, "ship": "sunken_ship"},   # out at sunset and at night, never in a village
        # the Gloomwild (v0.11). near: mobs only spawn within that many pixels of you and are dropped when you leave, so the Rot stays cheap.
        # common mobs live all over; epic mobs wander the Deep Rot; super mobs come out of their caves at set hours and stay away for a while after a fight.
        *[{"enemy": e, "rect": r, "max": n, "near": 640} for (e, r, n) in [
            ("spore_slime", [GX0, GY0, GX1, GY1], 5), ("horned_beetle", [GX0, GY0, GX1, EDGE_END], 3), ("creepy_moth", [GX0, GY0, GX1, GY1], 3),
            ("goober_goblin", [GX0, EDGE_END + 1, GX1, GY1], 3), ("green_monkey", [GX0, GY0, GX1, GY1], 3), ("spider_monkey", [GX0, EDGE_END + 1, GX1, GY1], 3), ("jungle_dog", [GX0, GY0, GX1, GY1], 4), ("evil_pixy", [GX0, EDGE_END + 1, GX1, GY1], 2)]],
        *[{"enemy": e, "rect": [GX0, EDGE_END + 1, GX1, GY1], "max": n, "roam": 14, "near": 700, "respawnMin": 60} for (e, n) in
            [("velociraptor", 2), ("saber_cat", 2), ("thornback_boar", 2), ("mire_crocodile", 1), ("vine_lurker", 3), ("rot_hound", 4), ("mire_archer", 2), ("bog_troll", 1)]],
        *[{"enemy": e, "rect": [max(GX0, m[0] - 16), max(GY0, m[1] - 16), min(GX1, m[0] + 16), min(GY1, m[1] + 16)], "max": 1, "roam": 6, "cave": cv, "hours": hrs, "respawnMin": 300}
          for (e, cv, hrs) in [("dire_wolf", "fang_den", [18, 6]), ("grand_spider", "silk_hollow", [20, 5]), ("black_bear", "bear_hollow", [4, 11]),
                               ("jungle_centaur", "glade_gate", [10, 17]), ("mossback_ogre", "mossback_rock", [12, 19]), ("canopy_wyvern", "canopy_crag", [15, 21])]
          for m in [next(c[4] for c in caves5 if c[0] == cv)]],
    ],
}
# ---- v0.24.1 More Trees and Plants: re-skin the plain tree tiles by region (data/trees.json says which tree grows where)
import random as _r, string as _s
_TR = json.loads((pathlib.Path(__file__).resolve().parent.parent / "data" / "trees.json").read_text())
_tid = {t["id"]: t for t in _TR["trees"]}
_used = set(ch for row in g for ch in row) | set(ch for row in north for ch in row)
_pool = [c for c in _s.ascii_letters + _s.digits if c not in _used] + [chr(c) for c in range(0x3b1, 0x3ca) if chr(c) not in _used]
_chmap = {}                                           # (tree id, ground) -> map character; ground 0 grass, 8 sand, 9 jungle floor
_GROUND = {"T": 0, ".": 0, "n": 8, "J": 9}
_BASE = {("tree", 0): "T", ("jtree", 9): "J"}
def _tc(tid, gr):
    k = (tid, gr)
    if k in _BASE: return _BASE[k]
    if k not in _chmap: _chmap[k] = _pool.pop(0)
    return _chmap[k]
_rng = _r.Random(2401)
_rhrng = _r.Random(3839)                              # v0.38.2: the Red Heart picks its trees from its own RNG so no later grove moves
def _pick(mix, rng=None): return (rng or _rng).choices(list(mix), weights=list(mix.values()))[0]
world["places"] += CORAL_PLACES; world["gates"].append(CORAL_GATE); world["gates"].append(UNLIT_GATE); world["gates"] += ORIO_SEALS + [ORIO_LAIR_GATE]; world["lampPosts"] = ORIO_POSTS; world["dives"] = CORAL_DIVES; world["surfaces"] = CORAL_SURFACES
world["chests"] += CORAL_CHESTS + RH_CHESTS + HC_CHESTS; world["lamps"] += CORAL_LAMPS + OT_LAMPS; world["spawns"] += CORAL_SPAWNS + SH_SPAWNS + LM_SPAWNS + ORIO_SPAWNS
_pl = {p["id"]: p["rect"] for p in world["places"]}
NN = len(north)
def _cell(x, y): return north[y + NN][x] if y < 0 else g[y][x]
def _set(x, y, ch):
    if y < 0: north[y + NN][x] = ch
    else: g[y][x] = ch
def _in(pid, x, y): r = _pl.get(pid); return bool(r) and r[0] <= x <= r[2] and r[1] <= y <= r[3]
for y in range(-NN, len(g)):
    for x in range(W):
        c = _cell(x, y)
        if c not in ("T", "J"):
            c0 = _K7_OLD.get((x, y))
            if c0:                                              # v0.37.0: a tree tile Oriomark overwrote; take the same pick it used to take
                for b in _TR["biomes"]:
                    if b["tile"] == c0 and (not b["places"] or any(_in(pid, x, y) for pid in b["places"])):
                        _tc(_pick(b["mix"]), 8 if b["id"] in ("oasis", "arid") else _GROUND[c0]); break
            continue
        for b in _TR["biomes"]:
            if b["tile"] == c and (not b["places"] or any(_in(pid, x, y) for pid in b["places"])):
                _set(x, y, _tc(_pick(b["mix"], _rhrng if b["id"].startswith("red_heart") else None), 8 if b["id"] in ("oasis", "arid") else _GROUND[c])); break
_busy = [(b["x"] - 1, b["y"] - 1, b["x"] + b["w"], b["y"] + b["h"]) for b in buildings]
_busy += [(b["door"][0] - 5, b["door"][1] - 1, b["door"][0] + 5, b["door"][1] + 6) for b in buildings if b.get("door")]   # keep every doorstep and base yard clear
_busy += [(q["rect"][0] - 1, q["rect"][1] - 1, q["rect"][0] + q["rect"][2], q["rect"][1] + q["rect"][3]) for q in json.loads((pathlib.Path(__file__).resolve().parent.parent / "data" / "land.json").read_text())["plots"] if q["place"] in ("maravel", "lienhoa", "kawayan", "lumot", "merienda")]   # v0.27.4 (and v0.30): no palms on the housing lots
_npcs = json.loads((pathlib.Path(__file__).resolve().parent.parent / "data" / "npcs.json").read_text())["npcs"]
_pts = [(n["x"], n["y"]) for n in _npcs if "x" in n and "y" in n] + [tuple(f) for f in world["fires"]] + [tuple(l) for l in world["lamps"]] + [(c["x"], c["y"]) for c in world["chests"]] + [(c["x"], c["y"]) for c in world["caches"]] + [(n["x"], n["y"]) for n in world["notes"]] + [(b["x"], b["y"]) for b in json.loads((pathlib.Path(__file__).resolve().parent.parent / "data" / "treasure.json").read_text())["boxes"]]
for gr in _TR["groves"]:
    r = _pl[gr["place"]]; on = gr["on"]; want = gr["n"]; tries = 0; planted = []
    while len(planted) < want and tries < 4000:
        tries += 1
        x = _rng.randint(r[0] + 2, r[2] - 2); y = _rng.randint(r[1] + 2, r[3] - 2)
        if _cell(x, y) != on or any(_cell(x + dx, y + dy) not in (on, ".", "~") for dx in (-1, 0, 1) for dy in (-1, 0, 1)): continue
        if any(bx0 <= x <= bx1 and by0 <= y <= by1 for bx0, by0, bx1, by1 in _busy): continue
        if any(abs(px - x) < 2 and abs(py - y) < 2 for px, py in _pts + planted): continue
        if gr["place"] == "barren_reach" and abs(y - 470.5) < 4: continue
        _set(x, y, _tc(_pick(gr["mix"]), _GROUND[on])); planted.append((x, y))
    print("grove", gr["place"], len(planted), "of", want)
# ---- v0.24.5 desert wildlife: huntable animals (by hours) and the twelve Gobi mobs, away from the road and the town strip
_DAY, _NIGHT = [6, 18], [18, 6]
world["fauna"] += [
    {"zone": "reach_oasis", "animal": "galah_cockatoo", "rect": [186, 474, 200, 490], "max": 4},
    {"zone": "reach_oasis", "animal": "sahara_frog", "rect": [187, 479, 199, 488], "max": 5},
    {"zone": "reach_plain", "animal": "gazelle", "rect": [160, 476, 200, 500], "max": 4, "hours": [5, 19]},
    {"zone": "reach_dunes", "animal": "fennec_fox", "rect": [150, 476, 250, 506], "max": 3, "hours": _NIGHT},
    {"zone": "reach_dunes", "animal": "horned_viper", "rect": [200, 480, 250, 505], "max": 3, "hours": [17, 8]},
    {"zone": "reach_crags", "animal": "ibex_male", "rect": [214, 490, 252, 506], "max": 2},
    {"zone": "reach_crags", "animal": "ibex_female", "rect": [214, 490, 252, 506], "max": 3},
    {"zone": "reach_crags", "animal": "ibex_kid", "rect": [214, 490, 252, 506], "max": 2},
]
_RB, _RS, _RE = [146, 476, 256, 508], [146, 492, 256, 508], [210, 476, 256, 506]
world["spawns"] += [{"enemy": e, "rect": r, "max": n, "near": 700, **({"roam": ro} if ro else {}), "hours": h, **({"respawnMin": rm} if rm else {})} for (e, r, n, ro, h, rm) in [
    ("death_worm", [200, 492, 256, 508], 1, 6, _DAY, 300), ("gobi_bear", [146, 492, 200, 508], 1, 6, [4, 11], 300),
    ("dune_wraith", [220, 476, 256, 508], 1, 6, [20, 5], 300), ("saxaul_treant", [146, 476, 182, 490], 1, 4, _DAY, 300),
    ("snow_leopard", _RE, 2, 10, [20, 8], 0), ("saiga_antelope", _RB, 3, 0, [6, 17], 0), ("bone_vulture", _RB, 2, 0, [8, 17], 0),
    ("dune_viper", _RB, 3, 0, [17, 7], 0), ("shadow_cat", _RB, 3, 0, [19, 5], 0), ("argali_ram", _RS, 2, 0, _DAY, 0),
    ("sand_jerboa", _RB, 3, 0, [20, 5], 0), ("sand_stalker", _RB, 2, 0, [17, 6], 0)]]
# ---- v0.25.1 Magma mobs: the Magma Fields south of Yuhold's bridge and the deep mines under Hammerdeep (the streets stay quiet by distance, not by rule)
_MF, _DM = [168, 553, 228, 572], [152, 630, 228, 640]
world["spawns"] += [{"enemy": e, "rect": r, "max": n, "near": 700, **({"roam": ro} if ro else {}), **({"hours": h} if h else {}), **({"respawnMin": rm} if rm else {})} for (e, r, n, ro, h, rm) in [
    ("cinder_wyrm", _MF, 1, 6, None, 300), ("slag_golem", _DM, 1, 4, None, 300),
    ("magma_hound", _MF, 2, 10, [18, 6], 0), ("basalt_bear", _DM, 2, 0, None, 0), ("ember_ram", _MF, 2, 0, [6, 18], 0),
    ("magma_snake", _MF, 3, 0, None, 0), ("ember_goat", _MF, 3, 0, None, 0), ("ash_weasel", _DM, 3, 0, None, 0), ("magma_snake", _DM, 2, 0, None, 0)]]
# ---- v0.28.5 Island land mobs: Maravel's beaches, paddies, groves and sunny stones. The town is not wild, so these rects are carved out as wildRects (streets and housing lots stay quiet).
_ISL = [("coco_crab", [307, 624, 338, 630], 3, [6, 19]), ("coco_crab", [321, 570, 336, 576], 2, [6, 19]), ("eclipse_fox_bat", [326, 579, 336, 590], 2, [19, 5]),
        ("mirage_heron", [338, 580, 354, 590], 2, [17, 9]), ("cinder_skink", [310, 613, 338, 621], 3, [7, 18])]
world["spawns"] += [{"enemy": e, "rect": r, "max": n, "near": 700, "hours": h} for (e, r, n, h) in _ISL]
for _pl in world["places"]:
    if _pl["id"] == "maravel": _pl["wildRects"] = [r for (_e, r, _n, _h) in _ISL]
world["rows"] = ["".join(r) for r in g]
world["north"]["rows"] = ["".join(r) for r in north]
# v0.37.0: the Bush Wilds' trees go in after the re-skin loop above, with Oriomark's own RNG, so they do not shift any other tree's pick
for _y in range(60, 160):
    for _x in range(704, 782):
        if g[_y][_x] == "j" and _OR.random() < 0.16 and not (813 <= _x <= 818): g[_y][_x] = "J"
world["treeChars"] = {c: [t, gr] for (t, gr), c in _chmap.items()}
print("trees: re-skinned,", len(_chmap), "tree/ground characters")
out = pathlib.Path(__file__).resolve().parent.parent / "data" / "world.json"
out.write_text(json.dumps(world, indent=1))
print("wrote", out)
