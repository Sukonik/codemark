#!/usr/bin/env python3
"""v0.40.9.6 The Kingdom of Wisdom (DRAFT): the second distant island, west of Dragon's Reach on the Jade Sea. Nate's decisions: one big city with two districts (words and numbers),
medium size finished in patches, a Lionheart Guild with its Lion's Mane Inn, and a dungeon outside town. Run AFTER build_dragons_reach_people.py. Idempotent.
Terrain and buildings only (people, quests and the boss are in build_wisdom_isle_people.py). Inspirations (planning only, see docs/plans/v0.40.9.6-kingdom-of-wisdom.md): a children's tale where
ideas become places, and a fantasy anime about a guild of knights. In the game every name, place, person and line is our own. Player text: no em dashes."""
import json, pathlib, random, sys
R = pathlib.Path(__file__).resolve().parent.parent; sys.path.insert(0, str(R / "tools"))
from heartland_lib import Grid, blob, ellipse, road, river, flood
load = lambda p: json.loads((R / p).read_text()); save = lambda p, o, ind=1: (R / p).write_text(json.dumps(o, indent=ind, ensure_ascii=False) + "\n")
W = load("data/world.json"); g = Grid(W); rng = random.Random(7771)
CX, CY, RX, RY = 490, 122, 38, 30
if not any(p["id"] == "wisdom_isle" for p in W["places"]):
    for y in range(CY - RY - 4, CY + RY + 5):
        for x in range(CX - RX - 4, CX + RX + 5): assert g.get(x, y) == "~", ("the sea here is not empty", x, y, g.get(x, y))
land = blob(g, CX, CY, RX, RY, rng, wobble=0.015, sand=0.92, power=3.2)
for (x, y) in land:
    if g.get(x, y) == "." and rng.random() < 0.12: g.put(x, y, ",")
def clear(x0, y0, x1, y1, ch="."):
    for y in range(y0, y1 + 1):
        for x in range(x0, x1 + 1):
            if g.get(x, y) in ".,jßgmtyxvwde": g.put(x, y, ch)
# the Sacred Forest (north-west): sparse old trees with room to walk, and a clearing for the fountain
for y in range(CY - RY + 3, CY - 8):
    for x in range(CX - RX + 3, CX - 16):
        if g.get(x, y) in ".,": g.put(x, y, "j")
        if g.get(x, y) == "j" and rng.random() < 0.16: g.put(x, y, rng.choice("gmtw"))
for y in range(CY - 6, CY + RY - 4):                                       # fields and a few trees round the city
    for x in range(CX - RX + 2, CX + RX - 2):
        if g.get(x, y) == "." and rng.random() < 0.025: g.put(x, y, rng.choice("gmt"))
BLD = []
def B(id, name, look, x, y, w, h, roof, keeper, lines, kind="hall", dest=None, crest=None): BLD.append(dict(id=id, name=name, look=look, x=x, y=y, w=w, h=h, roof=roof, keeper=keeper, lines=lines, kind=kind, dest=dest, crest=crest))
# Crown Terrace (north-east): the castle
B("ws_castle", "The Royal Castle", "fort", 504, 100, 9, 5, "#7a5aa8", "Chamberlain Pru", ["A castle of pale stone with a roof the color of ripe plums. Every window has a scroll in it, and every scroll is a decree.", "The royal court is split down the middle: the Word side talks, the Number side counts. Both want the last word."])
# Lexicon Quarter (west): words
B("ws_wordmarket", "The Word Market", "longhouse", 458, 118, 8, 4, "#c8803a", "Tilly Inkwell", ["Stalls of letters in jars, phrases on strings, and one very rare adjective in a glass case. Everything is sold by the syllable.", "A sign: No haggling over punctuation. It is not for sale."], "shop")
B("ws_library", "The Grand Library", "forum", 458, 126, 8, 5, "#6a7aa8", "Librarian Sibyl", ["Shelves taller than the roof, and a ladder that goes up further than the ceiling does. The books rustle when you are not looking.", "The archive remembers every word ever said in the kingdom, which makes it very difficult to keep a secret here."])
B("ws_kitchen", "The Inkwell Kitchen", "teahouse", 458, 135, 7, 4, "#8a4a2a", "Cook Semi", ["A kitchen that serves soup in alphabetical order. The first course is always Alphabet.", "Every plate comes with a small card of the day's special words. The words are usually edible."], "shop", "restaurant")
# the heart of the city: the Lionheart Guild and its inn (center), the knights
B("ws_inn", "The Lion's Mane Inn", "lodge", 475, 118, 8, 4, "#d8a030", "Mel Lionheart", ["A golden lion's head is carved above the door, mane flowing across the whole front wall. The inn is warm, loud and smells like roast something.", "The guild's own inn. Rooms upstairs, a long bar downstairs and a rule that nobody is a stranger after the second drink."], "shop", "hotel", "lion")
B("ws_guild", "The Lionheart Guild", "fort", 475, 126, 8, 5, "#b83a2a", "Mel Lionheart", ["The same lion crest, in red, over a wide door. A notice reads: To become a god. Enquire within. Underneath, in smaller letters: Applicants will be teased.", "The guild keeps a table with seven chairs. Nobody sits in the seventh. Everybody looks at it."], "hall", None, "lion")
B("ws_knights", "Dawnshield Hall", "wardhall", 475, 135, 8, 4, "#3a6a9a", "Jeri Dawnshield", ["A hall of pale stone with a sunrise carved over the door. The knights of the Dawnshield train in the yard behind, in the open air, in full armor, whatever the weather.", "They keep the royal peace. They also keep an uneasy eye on the Lionheart Guild across the road."])
# Tally Hill (east): numbers
B("ws_tally", "Tally Hall", "redhall", 494, 118, 8, 4, "#4a8a6a", "Numa Tally", ["A hall of tall, narrow doors, each one numbered. The numbers are in the right order only when you are not looking.", "The Number District runs on ledgers. Whatever you add here, it comes out even by the end of the day."])
B("ws_counting", "The Counting House", "gantry", 494, 126, 8, 5, "#6a6a3a", "Clerk Dot", ["Long rows of tall desks and brass counting frames. The quiet clicking is the sound of the whole kingdom being added up.", "Every transaction in the city passes through here, and a copy of it goes into the mines."], "shop")
B("ws_stalls", "The Digit Stalls", "ropeloft", 494, 135, 7, 4, "#8a5a8a", "Stall keeper", ["Stalls of numbers in all sizes: little ones for pocket change and enormous ones for feasts. The sevens are the most popular.", "Everything is priced exactly. There is no discount, only a different number."], "shop")
B("ws_minegate", "The Number Mines Gate", "fort", 508, 128, 7, 4, "#5a5a6a", "Gate foreman", ["A heavy gate in the hillside, carved with a column of numbers that goes down further than anyone has read.", "The mines are closed for the survey. The foreman says they will open when the sums are right. A patch will open them."])
B("ws_fountain", "The Fairy Fountain", "lotus", 460, 102, 6, 4, "#7aa8d8", "Kei Lionheart", ["A round stone basin in the middle of the old forest, with water that is clear enough to read through. Tiny lights drift over it and do not like being counted.", "The fountain is older than the kingdom. Some of the guild say it is older than the gods."])
for b in BLD: b["door"] = [b["x"] + b["w"] // 2, b["y"] + b["h"]]
# the clearings and the town
clear(456, 98, 520, 147)
for b in BLD:
    for j in range(b["y"] - 1, b["y"] + b["h"] + 2):
        for i in range(b["x"] - 1, b["x"] + b["w"] + 1):
            if g.get(i, j) in ".,jßgmtywdexv~": g.put(i, j, ".")
# a rock face in the north cliff for the dungeon door, with a yard and a road
for y in range(99, 106):
    for x in range(480, 489): g.put(x, y, "H")
for x in range(482, 487):
    for y in range(106, 109): g.put(x, y, ".")
ENTRANCE = (484, 105)
# roads: harbor road, the main street across the city, the district streets, a road to the castle, to the sanctum and the fountain
road(g, [(487, 147), (487, 108)], wide=2); road(g, [(457, 124), (520, 124)], wide=2); road(g, [(457, 133), (520, 133)], wide=2); road(g, [(487, 108), (484, 108)], wide=2)
road(g, [(487, 110), (509, 110)], wide=2); road(g, [(509, 110), (509, 106)], wide=2); road(g, [(487, 112), (463, 112)], wide=2); road(g, [(463, 112), (463, 107)], wide=2)
for b in BLD: road(g, [tuple(b["door"]), (b["door"][0], 124 if b["y"] < 124 else 133 if b["y"] < 133 else 133)], wide=1)
for yy in range(147, 154):
    for xx in (487, 488):
        if g.get(xx, yy) in "~n.": g.put(xx, yy, "=")
# the dungeon block: the same carve as every dungeon, in free rock at rows 618 to 641
OX, OY = 10, 618
def fl(x0, y0, x1, y1, ch="P"):
    for y in range(y0, y1 + 1):
        for x in range(x0, x1 + 1): g.put(OX + x, OY + y, ch)
for y in range(OY - 1, OY + 25):
    for x in range(OX, OX + 40): assert g.get(x, y) == "H" or g.get(x, y) == "P", ("dungeon space is not free rock", x, y, g.get(x, y))
fl(0, 0, 38, 23, "H"); fl(2, 14, 9, 20); fl(10, 16, 16, 18); fl(15, 6, 17, 18); fl(9, 1, 28, 11)
for px, py in [(13, 3), (13, 9), (24, 3), (24, 9), (19, 9), (19, 3), (16, 6)]: g.put(OX + px, OY + py, "H")
DUNGEON = {"id": "green_light_sanctum", "name": "The Green Light Sanctum", "entrance": list(ENTRANCE), "enter": [OX + 5, OY + 19], "exit": [OX + 5, OY + 20], "arena": [OX + 9, OY + 1, OX + 28, OY + 11], "bossAt": [OX + 19, OY + 5],
  "arenaDoor": [OX + 16, OY + 11], "origin": [OX, OY], "torches": [[OX + a, OY + b] for a, b in [(3, 15), (8, 15), (3, 19), (8, 19), (12, 17), (16, 15), (16, 10), (10, 3), (27, 3), (10, 10), (27, 10)]],
  "traps": [], "lava": [], "valve": None, "pillarGlyphs": [[OX + 13, OY + 3], [OX + 13, OY + 9], [OX + 24, OY + 3], [OX + 24, OY + 9]], "chest": [OX + 26, OY + 2], "needsPartyTag": "lionheart",
  "needsPartyText": "The door hums green and will not open for one person. A member of the Lionheart Guild must come with you. Talk to the guild at the Lion's Mane Inn."}
g.save(); W = g.W
seen = flood(g, (487, 146), lambda c: c in ".,:njßƒʒgmtywde=")
for b in BLD: d = tuple(b["door"]); assert d in seen or (d[0], d[1] - 1) in seen or (d[0], d[1] + 1) in seen, ("unreachable door", b["id"], d)
assert (ENTRANCE[0], ENTRANCE[1] + 1) in seen, "the Sanctum door is reachable"
W["buildings"] = [b for b in W["buildings"] if not b["id"].startswith("ws_")]
for b in BLD: W["buildings"].append({k: v for k, v in dict(id=b["id"], name=b["name"], kind=b["kind"], look=b["look"], x=b["x"], y=b["y"], w=b["w"], h=b["h"], roof=b["roof"], door=b["door"], keeper=b["keeper"], lines=b["lines"], **({"destination": b["dest"]} if b["dest"] else {}), **({"crest": b["crest"]} if b["crest"] else {})).items()})
W["places"] = [p for p in W["places"] if not p["id"].startswith(("wisdom_isle", "ws_"))]
W["places"] += [{"id": "wisdom_isle", "name": "The Kingdom of Wisdom", "rect": [CX - RX - 2, CY - RY - 2, CX + RX + 2, CY + RY + 2]}, {"id": "ws_city", "name": "Sagewell", "rect": [456, 112, 522, 148]}, {"id": "ws_lexicon", "name": "The Lexicon Quarter", "rect": [456, 114, 472, 148]},
  {"id": "ws_tally_hill", "name": "Tally Hill", "rect": [492, 114, 522, 148]}, {"id": "ws_crown", "name": "Crown Terrace", "rect": [498, 96, 522, 112]}, {"id": "ws_forest", "name": "The Sacred Forest", "rect": [454, 94, 476, 112], "wild": True}, {"id": "ws_sanctum_place", "name": "The Green Light Sanctum", "rect": [478, 98, 492, 112]}]
W["dungeons"] = [d for d in W["dungeons"] if d["id"] != "green_light_sanctum"] + [DUNGEON]
W["docks"] = [d for d in W["docks"] if d["id"] != "wisdom_harbor"] + [{"id": "wisdom_harbor", "name": "Sagewell Harbor", "rect": [487, 148, 488, 152], "launch": [488, 156]}]
W["chests"] = [c for c in W["chests"] if not c["id"].startswith("ch_ws_")]
def open_tile(x, y):
    for r in range(0, 14):
        for dy in range(-r, r + 1):
            for dx in range(-r, r + 1):
                if any(b["x"] - 3 <= x + dx <= b["x"] + b["w"] + 2 and b["y"] - 3 <= y + dy <= b["y"] + b["h"] + 3 for b in BLD): continue
                if g.get(x + dx, y + dy) == "." and all(g.get(x + dx + i, y + dy + j) in ".,nj" for i in (-1, 0, 1) for j in (-1, 0, 1)): return x + dx, y + dy
c1, c2 = open_tile(520, 142), open_tile(470, 100)
W["chests"] += [{"id": "ch_ws_1", "x": c1[0], "y": c1[1]}, {"id": "ch_ws_2", "x": c2[0], "y": c2[1]}]
W["fauna"] = [f for f in W["fauna"] if not f["zone"].startswith("ws_")]
for k, (rect, mix) in enumerate([([456, 100, 474, 112], [("deer", 3), ("rabbit", 4), ("galah_cockatoo", 3)]), ([496, 96, 518, 108], [("rabbit", 3), ("gazelle", 2)]), ([458, 140, 476, 146], [("galah_cockatoo", 3), ("rabbit", 2)])]):
    for animal, n in mix: W["fauna"].append({"zone": f"ws_wild_{k + 1}", "animal": animal, "rect": rect, "max": n, "region": "wisdom_isle"})
save("data/world.json", W)
mu = load("data/music.json")
for t in mu["tracks"]:
    if t["id"] == "lunar_drift":
        for pid in ("wisdom_isle", "ws_city", "ws_lexicon", "ws_tally_hill", "ws_crown", "ws_forest", "ws_sanctum_place"):
            if pid not in t["places"]: t["places"].append(pid)
save("data/music.json", mu)
WM = load("data/worldmap.json")
WM["markers"] = [m for m in WM["markers"] if m["id"] != "wisdom_isle"] + [{"id": "wisdom_isle", "icon": "book", "kind": "island", "major": True}]
WM["rumors"] = [r for r in WM["rumors"] if r["id"] != "wisdom_isle_rumor"] + [{"id": "wisdom_isle_rumor", "x": 490, "y": 100, "r": 90, "flag": "wisdomIsleHeard", "needsFlag": "k8Open", "title": "A Gold Lion on the Horizon", "lines": ["There is an island out on the Jade Sea, and I can see a tower of books from here. Honestly, a tower of books.", "A guild there calls itself the Lionheart Guild. They say they are going to become gods. Possibly they are joking. Possibly they have a very good reason."]}]
save("data/worldmap.json", WM)
print("Kingdom of Wisdom terrain built:", len(land), "land tiles,", len(BLD), "buildings")
