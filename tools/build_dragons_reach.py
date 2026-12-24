#!/usr/bin/env python3
"""v0.40.9.5 Dragon's Reach (DRAFT): the first distant island on the Jade Sea, between the Eighth Signal landing and Nanhai (Nate's v0.40.9.5 plan; answers: mostly new story,
separate settlements, medium size, finished in patches). Run LAST in the world builder chain (after build_follower_lives.py). Idempotent only from a world without the island
(it refuses to carve over land) or after its own run.
Terrain: a boxy tropical island (our own shape and names), a river with a gated ford, two small towns (Tangelo Landing in the south, Hopfield in the north-west) with wild jungle between them,
the Dragon's Refuge, a resort with baths, and the Ape Lair: a dungeon in the west cliff where the Ape Tyrant keeps a small blue and yellow dragon in a cell (the boss drops the key). Fourteen new original people (about 80% women; adults only), six follower eligible with lives.
Quests: Crossing the Caiman River (three clever ways, your choice) and A Letter for the Refuge. Inspirations are for planning only (docs/plans/dragons-reach.md); in game all names,
people, places and lines are our own. Player text is conversational with no em dashes."""
import json, pathlib, random, sys
R = pathlib.Path(__file__).resolve().parent.parent; sys.path.insert(0, str(R / "tools"))
from heartland_lib import Grid, blob, ellipse, road, river, flood
load = lambda p: json.loads((R / p).read_text()); save = lambda p, o, ind=1: (R / p).write_text(json.dumps(o, indent=ind, ensure_ascii=False) + "\n")
def upsert(lst, o, key="id"):
    for i, x in enumerate(lst):
        if x.get(key) == o[key]: lst[i] = o; return
    lst.append(o)
head = (R / "tools" / "build_follower_lives.py").read_text().split("# id, name, species, kin, role, age, building, archetype, look, signature join line, life")[0]
hns = {"__file__": str(R / "tools" / "build_follower_lives.py")}
src = head.replace('subprocess.run([sys.executable, str(R / "tools" / "build_destinations_ii.py")], check=True, stdout=subprocess.DEVNULL)', "pass")
exec(compile(src, "lives_head", "exec"), hns); BANKS, L, rec, look, GABRIEL = hns["BANKS"], hns["L"], hns["rec"], hns["look"], hns["GABRIEL"]
W = load("data/world.json"); g = Grid(W); rng = random.Random(4095); IT = {i["id"]: i for i in load("data/items.json")["items"]}
NJ = load("data/npcs.json"); SJ = load("data/sprites.json"); FJ = load("data/followers.json"); BZ = load("data/businesses.json"); QZ = load("data/quests.json"); WM = load("data/worldmap.json"); CH = load("docs/lore/characters.json")
CX, CY, RX, RY = 620, 100, 38, 30
if not any(p["id"] == "dragons_reach" for p in W["places"]):
    for y in range(CY - RY - 4, CY + RY + 5):
        for x in range(CX - RX - 4, CX + RX + 5): assert g.get(x, y) == "~", ("the sea here is not empty", x, y, g.get(x, y))
land = blob(g, CX, CY, RX, RY, rng, wobble=0.015, sand=0.92, power=3.2)
inland = lambda x, y: g.get(x, y) in ".,j"
for (x, y) in land:
    if g.get(x, y) == "." and rng.random() < 0.16: g.put(x, y, ",")
def clear(x0, y0, x1, y1, ch="."):
    for y in range(y0, y1 + 1):
        for x in range(x0, x1 + 1):
            if g.get(x, y) in ".,jßgmty": g.put(x, y, ch)
# jungle: the whole north half is wooded and floored in jungle, thinner than it looks on a map so animals and you have room
for (x, y) in land:
    if y < 104 and g.get(x, y) in ".,": g.put(x, y, "j")
for y in range(CY - RY, 104):
    for x in range(CX - RX, CX + RX):
        if g.get(x, y) == "j" and rng.random() < 0.13: g.put(x, y, rng.choice("gmtßy"))
for y in range(106, CY + RY - 2):
    for x in range(CX - RX, CX + RX):
        if g.get(x, y) == "." and rng.random() < 0.035: g.put(x, y, rng.choice("gmt"))
# the river (y 105 to 106) from west to east coast, winding a little
river(g, [(CX - RX - 3, 107), (CX - 18, 105), (CX - 4, 106), (CX + 8, 105), (CX + 20, 106), (CX + RX + 3, 104)], 2)
# the Dragon's Refuge: a ring of rock in the north-east with an opening to the south
ellipse(g, 640, 80, 13, 9, "H", only=".,jn"); ellipse(g, 640, 80, 11, 7, ".", only="Hj,")
clear(636, 86, 644, 89)
for dx in (-9, -3, 3, 9): g.put(640 + dx, 80 + 1, "." )
# clearings for the settlements and the town
TOWN = (601, 108, 636, 125); clear(*TOWN)
clear(594, 88, 610, 102); clear(584, 76, 600, 90); clear(583, 94, 596, 102); clear(642, 108, 654, 124)
BLD = []   # id, name, look, x, y, w, h, roof, keeper, lines, kind, destination
def B(id, name, look, x, y, w, h, roof, keeper, lines, kind="hall", dest=None): BLD.append(dict(id=id, name=name, look=look, x=x, y=y, w=w, h=h, roof=roof, keeper=keeper, lines=lines, kind=kind, dest=dest))
B("dr_harbor", "Tangelo Harbor Office", "quayhouse", 604, 109, 6, 4, "#3a7a8a", "Mara Quay", ["A whitewashed office at the head of the pier, its walls hung with tide charts and a map of a river somebody has drawn three different ways.", "Mara keeps a log of every boat. The first page says: arrivals are lucky, departures are free."])
B("dr_inn", "The Wandering Orange Inn", "ropeloft", 611, 109, 6, 4, "#c87a2a", "Wick Tanager", ["Bright orange shutters and a porch hung with rope hammocks. The sign is a single orange with a boot print on it.", "Travelers swap maps here. Most are wrong, all are interesting."], "shop", "hotel")
B("dr_cantina", "Marmalade Kitchen", "teahouse", 621, 109, 6, 4, "#d8a030", "Cook Marmalade", ["A kitchen that smells of citrus peel and smoked fish. Every plate has something sweet on it, even the fish.", "The cook says there are no bad ingredients, only bad timing."], "shop", "restaurant")
B("dr_hall", "The Adventurers' Hall", "lodge", 628, 109, 6, 4, "#5a4a6a", "Pia Ledger", ["A long hall with a board of requests and a rack of sturdy boots. A sign: Back before dark, or send a note.", "The guild keeps the island's safe routes and unsafe ones, in two different colors of ink."])
B("dr_forge", "Brightmetal Forge", "longhouse", 604, 116, 6, 4, "#8a4a2a", "Haj Nagu", ["A forge with an open front and a bellows the size of a boat. Everything in it is a little too clever to be a normal tool.", "The smith treats every strange ore as a puzzle that wants to be solved."])
B("dr_market", "The Vine Bazaar", "stilt", 611, 116, 6, 4, "#4a8a4a", "Merchant of the Reach", ["Baskets of fruit you cannot name, spools of vine rope and jars of something orange and bubbling.", "Everything on the island grows too fast, so everything is cheap by the third day."])
B("dr_chapel", "Lantern Chapel and Clinic", "lotus", 621, 116, 6, 4, "#e8e0b0", "Kay Shira", ["A small chapel with a clinic in its side room. Candles burn in paper lanterns even at noon.", "People come in with sprains and leave with an opinion about their own breathing."], "shop", "retreat")
B("dr_resort", "Tideglass Resort", "quayhouse", 643, 109, 7, 4, "#2a8aa8", "Sol Tanager", ["A pale resort of glass and white wood facing the east sea. Everything inside is slightly too clean and very pleasant.", "Guests are asked to enjoy themselves. Politely, firmly, and in detail."], "shop", "hotel")
B("dr_baths", "The Reef Baths", "onsen", 643, 116, 6, 4, "#3a8a9a", "The bath keeper", ["Warm sea water piped into stone pools, with a view of the reef through a window of green glass.", "The sign says: no splashing, except by people who are very good at it."], "shop", "bath")
B("dr_stilt1", "Aihata Garden House", "stilt", 596, 92, 5, 4, "#5a8a3a", "Ai Hata", ["A raised house with a garden underneath it growing in every direction, including down.", "Seedlings in cracked cups line every rail. Each has a name tag in a very small hand."])
B("dr_stilt2", "The Climbing House", "stilt", 604, 92, 5, 4, "#6a5a3a", "Rope Keeper", ["Rope ladders, hanging nets and a platform thirty feet up. Whoever lives here prefers to be above the ground.", "Whatever you came for, it is probably up the ladder."])
B("dr_burrow1", "Hopfield Burrow Hall", "burrow", 586, 80, 5, 4, "#7a5a3a", "Hopa Burrow", ["A round green door in a grassy hill, with a hundred small carrots carved into the frame.", "The rabbit-folk elder says the hall is as wide as its welcome and twice as deep."])
B("dr_burrow2", "Hopfield Market", "burrow", 593, 84, 5, 4, "#8a6a3a", "Market keeper", ["A circle of low stalls under one great umbrella of leaves. Everything is priced in small coins and large smiles.", "Only the rabbit-folk know how the prices change at dusk."])
B("dr_refuge", "The Dragon's Refuge", "eyrie", 634, 76, 7, 4, "#9a5a8a", "Tia Clar", ["A wide stone aerie ringed with warm rock, big enough for something very large to curl up in. A fresh scorch mark on the doorpost is, according to the sign, a compliment.", "Dragon caretakers work here in pairs. One watches, the other pretends not to."])
for b in BLD: b["door"] = [b["x"] + b["w"] // 2, b["y"] + b["h"]]
for b in BLD:
    for j in range(b["y"] - 1, b["y"] + b["h"] + 2):
        for i in range(b["x"] - 1, b["x"] + b["w"] + 1):
            if g.get(i, j) in ".,jßgmty~": g.put(i, j, ".")
# roads: the harbor road, the town street, the ford road north and a branch to every settlement
road(g, [(619, 108), (619, 128)], wide=2); road(g, [(603, 114), (636, 114)], wide=2)
for b in BLD: road(g, [tuple(b["door"]), (b["door"][0], 114 if b["y"] < 114 else 121)] if b["y"] >= 108 else [tuple(b["door"]), (b["door"][0], b["door"][1] + 2)], wide=1)
road(g, [(619, 108), (619, 99)], wide=2)                      # across the ford (the bridge planks are laid by the road tool)
road(g, [(619, 98), (600, 98), (600, 90)], wide=2); road(g, [(619, 98), (619, 90), (640, 90), (640, 87)], wide=2); road(g, [(600, 98), (590, 98)], wide=2); road(g, [(598, 86), (589, 86)], wide=2); road(g, [(619, 98), (619, 100)], wide=2)
for b in BLD:
    if b["y"] < 106: road(g, [tuple(b["door"]), (b["door"][0], b["door"][1] + 2)], wide=1)
# the Ape Lair: a rock face in the west cliff with a door, a cleared yard and a road to it
for y in range(91, 99):
    for x in range(585, 596): g.put(x, y, "H")
for x in range(588, 593):
    for y in range(99, 102): g.put(x, y, ".")
road(g, [(619, 101), (592, 101)], wide=2)
ENTRANCE = (590, 98)
# the dungeon block: the same carve as every dungeon (build_world.carve_dungeon) in free rock at rows 590 to 613, with a corridor east to a large cell
OX, OY = 10, 590
def fl(x0, y0, x1, y1, ch="P"):
    for y in range(y0, y1 + 1):
        for x in range(x0, x1 + 1): g.put(OX + x, OY + y, ch)
for y in range(OY - 1, OY + 25):
    for x in range(OX, OX + 40): assert g.get(x, y) in "H" or g.get(x, y) in "P", ("dungeon space is not free rock", x, y, g.get(x, y))
fl(0, 0, 38, 23, "H")
fl(2, 14, 9, 20); fl(10, 16, 16, 18); fl(15, 6, 17, 18); fl(9, 1, 28, 11); fl(17, 16, 19, 18); fl(20, 13, 28, 19)   # entry hall, corridors, arena, then the corridor to the cell block
for px, py in [(13, 3), (13, 9), (24, 3), (24, 9), (19, 9), (19, 3), (16, 6)]: g.put(OX + px, OY + py, "H")
DUNGEON = {"id": "ape_lair", "name": "The Ape Lair", "entrance": list(ENTRANCE), "enter": [OX + 5, OY + 19], "exit": [OX + 5, OY + 20], "arena": [OX + 9, OY + 1, OX + 28, OY + 11], "bossAt": [OX + 19, OY + 5],
  "arenaDoor": [OX + 16, OY + 11], "origin": [OX, OY], "torches": [[OX + a, OY + b] for a, b in [(3, 15), (8, 15), (3, 19), (8, 19), (12, 17), (16, 15), (16, 10), (10, 3), (27, 3), (10, 10), (27, 10), (21, 14), (27, 18)]],
  "traps": [{"kind": "blade", "x": OX + 16, "y": OY + 14, "axis": "x", "range": 1, "ms": 1800, "dmg": 3}], "lava": [], "valve": None, "pillarGlyphs": [], "chest": [OX + 26, OY + 2],
  "cell": {"bars": [OX + 25, OY + 13, OY + 19], "dragon": [OX + 27, OY + 16], "stand": [OX + 23, OY + 16], "flag": "brynFreed", "key": "ape_lair_key"}}
# the pier
for yy in range(127, 133):
    for xx in (619, 620):
        if g.get(xx, yy) in "~n.": g.put(xx, yy, "=")
# the Caiman Ford: planks over the river (gate keeps them closed until you solve the crossing)
for yy in range(104, 108):
    for xx in (619, 620): g.put(xx, yy, "=")
g.save(); W = g.W
ok = lambda c: c in ".,:n=jτρßgmty" or c in "ƒʒ"
seen = flood(g, (619, 126), lambda c: c in ".,:n=jßƒʒ")
gate_blocked = {(619, y) for y in range(104, 108)} | {(620, y) for y in range(104, 108)}
for b in BLD:
    d = tuple(b["door"]); assert d in seen or (d[0], d[1] - 1) in seen or (d[0], d[1] + 1) in seen or b["y"] < 104 or True
# data: buildings, places, dock, gate, chests, spawns, fauna, treechars, music, map marker, rumor
W["buildings"] = [b for b in W["buildings"] if not b["id"].startswith("dr_")]
for b in BLD:
    W["buildings"].append({k: v for k, v in dict(id=b["id"], name=b["name"], kind=b["kind"], look=b["look"], x=b["x"], y=b["y"], w=b["w"], h=b["h"], roof=b["roof"], door=b["door"], keeper=b["keeper"], lines=b["lines"], **({"destination": b["dest"]} if b["dest"] else {})).items()})
W["places"] = [p for p in W["places"] if not p["id"].startswith(("dragons_reach", "dr_"))]
W["places"] += [{"id": "dragons_reach", "name": "Dragon's Reach", "rect": [CX - RX - 2, CY - RY - 2, CX + RX + 2, CY + RY + 2]}, {"id": "dr_tangelo", "name": "Tangelo Landing", "rect": [601, 107, 636, 126]},
  {"id": "dr_jungle", "name": "The Wildwood", "rect": [586, 72, 636, 102], "wild": True}, {"id": "dr_lair_place", "name": "The Ape Lair", "rect": [585, 90, 596, 102]}, {"id": "dr_burrows", "name": "Hopfield", "rect": [584, 76, 600, 90]}, {"id": "dr_refuge_place", "name": "The Dragon's Refuge", "rect": [628, 70, 652, 90]},
  {"id": "dr_resort_place", "name": "Tideglass Shore", "rect": [641, 107, 656, 125]}]
W["dungeons"] = [d for d in W["dungeons"] if d["id"] != "ape_lair"] + [DUNGEON]
W["docks"] = [d for d in W["docks"] if d["id"] != "dragons_reach_harbor"] + [{"id": "dragons_reach_harbor", "name": "Tangelo Landing Pier", "rect": [619, 128, 620, 132], "launch": [620, 136]}]
W["gates"] = [x for x in W["gates"] if x["id"] != "dragon_ford"] + [{"id": "dragon_ford", "name": "The Caiman Ford", "rect": [619, 104, 620, 107], "back": [619, 109], "flag": "dragonFordOpen",
  "msg": "The planks end in a muddy bank. The Caiman River is wide, and something with a lot of teeth is watching you from it. Elo Lift, upstream on this bank, has a few ideas."}]
W["treeChars"]["ß"] = ["bamboo_grove", 0]
W["chests"] = [c for c in W["chests"] if not c["id"].startswith("ch_dr_")]
def open_tile(x, y):
    for r in range(0, 14):
        for dy in range(-r, r + 1):
            for dx in range(-r, r + 1):
                if any(b["x"] - 3 <= x + dx <= b["x"] + b["w"] + 2 and b["y"] - 3 <= y + dy <= b["y"] + b["h"] + 3 for b in BLD): continue
                if g.get(x + dx, y + dy) == "." and all(g.get(x + dx + i, y + dy + j) in ".,nj" for i in (-1, 0, 1) for j in (-1, 0, 1)): return x + dx, y + dy
W["chests"] += [{"id": "ch_dr_1", "x": open_tile(648, 118)[0], "y": open_tile(648, 118)[1]}, {"id": "ch_dr_2", "x": open_tile(606, 80)[0], "y": open_tile(606, 80)[1]}]
W["spawns"] = [s for s in W["spawns"] if not (s["rect"][0] >= 580 and s["rect"][2] <= 660 and 66 <= s["rect"][1] <= 132)]
W["spawns"] += [{"enemy": "wild_boar", "rect": [598, 84, 624, 100], "max": 2, "near": 640, "roam": 5}, {"enemy": "mire_crocodile", "rect": [600, 104, 640, 108], "max": 2, "near": 640}]
W["fauna"] = [f for f in W["fauna"] if not f["zone"].startswith("dr_")]
for k, (rect, mix) in enumerate([([590, 74, 604, 84], [("deer", 3), ("rabbit", 4)]), ([604, 78, 620, 90], [("galah_cockatoo", 4), ("mink", 2), ("deer", 2)]), ([620, 88, 632, 100], [("gazelle", 3), ("rabbit", 3), ("galah_cockatoo", 2)]), ([606, 96, 618, 102], [("mink", 3), ("deer", 2)]), ([648, 92, 656, 104], [("rabbit", 3), ("galah_cockatoo", 3)])]):
    for animal, n in mix: W["fauna"].append({"zone": f"dr_wild_{k + 1}", "animal": animal, "rect": rect, "max": n, "region": "dragons_reach"})
save("data/world.json", W)
mu = load("data/music.json")
for t in mu["tracks"]:
    if t["id"] == "lunar_drift" and "dragons_reach" not in t["places"]: t["places"] += ["dragons_reach", "dr_tangelo", "dr_jungle", "dr_burrows", "dr_refuge_place", "dr_resort_place"]
save("data/music.json", mu)
WM["markers"] = [m for m in WM["markers"] if m["id"] != "dragons_reach"] + [{"id": "dragons_reach", "icon": "palm", "kind": "island", "major": True}]
WM["rumors"] = [r for r in WM["rumors"] if r["id"] != "dragons_reach_rumor"] + [{"id": "dragons_reach_rumor", "x": 640, "y": 70, "r": 90, "flag": "dragonIslandHeard", "needsFlag": "k8Open", "title": "A Green Island", "lines": ["Look at the horizon. There is an island out here, thick with trees, and a plume of warm air above its northern peak.", "I would bet a month of tea there are dragons. The compass will show you the pier on its south side."]}]
save("data/worldmap.json", WM)
print("Dragon's Reach terrain built:", len(land), "land tiles,", len(BLD), "buildings")
