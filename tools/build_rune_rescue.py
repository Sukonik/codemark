#!/usr/bin/env python3
"""v0.46.26 The Lost Rune: Yu Ashmark's rescue (DRAFT). Run AFTER build_k10_palace.py. Idempotent.
Chapters: The Forbidden Runes (a dig site on the Golden Highlands), A Guild Without a License (forged records at the Zelt Guild Registry), The Golden Prison (Goldstone Keep: a walled compound outside Zelt City, a guarded gate,
and a dungeon of prison cells, an interrogation room, an armory of confiscated gear, a research chamber, a restricted archive, a duel with Captain Viktor Lockward and Yu's cell), Four Together Again (the reunion), then Yu's letter to Benji Timberwell.
Yu Ashmark, The Silver Spellblade: black spiky hair, royal blue and silver armor with engraved silver runes; a follower whose rune enchantments (Power Surge, Guardian Enchantment, Swiftstep, Arcane Blade) never stack with themselves.
Names are Nate's and Ari's; Viktor Lockward is a proposed name checked against the game. Lore is DRAFT. Player text: no em dashes. The Curtain is not touched."""
import json, pathlib, copy, sys
R = pathlib.Path(__file__).resolve().parent.parent
load = lambda p: json.loads((R / p).read_text()); save = lambda p, o, ind=1: (R / p).write_text(json.dumps(o, indent=ind, ensure_ascii=False) + "\n")
def upsert(lst, o, key="id"):
    for i, x in enumerate(lst):
        if x.get(key) == o[key]: lst[i] = o; return
    lst.append(o)
WJ = load("data/world.json"); PJ = load("data/platinum.json"); NJ = load("data/npcs.json"); IJ = load("data/items.json"); QZ = load("data/quests.json"); BS = load("data/bosses.json"); WP = load("data/weapons.json"); FJ = load("data/followers.json"); SP = load("data/sprites.json"); CJ = load("docs/lore/characters.json")
NPC = lambda i: next(n for n in NJ["npcs"] if n["id"] == i)
rows = [list(r) for r in WJ["rows"]]
assert not any(n["name"].split()[-1] in ("Lockward", "Ashmark") and n["id"] not in ("viktor_lockward", "yu_ashmark") for n in NJ["npcs"])
def put(sid, x, y, **kw): upsert(PJ["signs"], {"id": sid, "x": x, "y": y, **kw})
def stage(npc, st):
    n = NPC(npc); key = (tuple(st.get("atQuest", [])), tuple(st.get("if", [])), tuple(st.get("unless", [])))
    n["stages"] = [s for s in n.get("stages", []) if (tuple(s.get("atQuest", [])), tuple(s.get("if", [])), tuple(s.get("unless", []))) != key] + [st]
# ================= 1. Goldstone Keep, the surface compound (x 430 to 473, y 784 to 815), clear ground outside Zelt City =================
SX0, SY0, SX1, SY1 = 430, 784, 473, 815
for y in range(SY0, SY1 + 1):
    for x in range(SX0, SX1 + 1):
        assert rows[y][x] in ".,:QH" or rows[y][x] in WJ["treeChars"], (x, y, rows[y][x])
        rows[y][x] = "."
WALL = [432, 786, 471, 813]; GATE = (450, 455); ARCH = (452, 787); PATH = (452, 454)
for y in range(WALL[1], WALL[3] + 1):
    for x in range(WALL[0], WALL[2] + 1):
        north, south = y in (786, 787), y in (812, 813); west, east = x in (432, 433), x in (470, 471)
        if north or south or west or east: rows[y][x] = "Q"
for y in (812, 813):
    for x in range(GATE[0], GATE[1] + 1): rows[y][x] = "."
rows[ARCH[1]][ARCH[0]] = "H"
for y in range(788, 828):
    for x in range(PATH[0], PATH[1] + 1):
        if y <= 811 or y >= 812: rows[y][x] = ":"
for y in range(812, 826):
    for x in range(GATE[0] + 3, GATE[0] + 5): rows[y][x] = ":"   # the road from the gate to the Zelt road (x 453 to 454)
assert rows[826][453] == ":" and rows[826][454] == ":", "the road meets the existing Zelt road"
for bid, nm, look, x, y, w, h, roof, lines in (
  ("gk_guardhouse", "Goldstone Guardhouse", "wardhall", 437, 804, 6, 4, "#6a5a2a", ["The gate guardhouse of Goldstone Keep. A rack of halberds, a kettle and a roster board with one name crossed out every week.", "The sergeants here have orders to turn away any adventurer who is not wearing the Zelt gold."]),
  ("gk_stores", "Goldstone Stores", "arsenal", 437, 793, 6, 4, "#5a4a3a", ["The Keep's stores. Crates stamped with the Zelt Army Stores mark are stacked to the rafters, and some of them hum faintly.", "Nobody here will tell you what the crates hold. The padlocks are new."]),
  ("gk_barracks", "Goldstone Barracks", "fort", 460, 798, 8, 5, "#7a6a2a", ["The barracks of the Goldstone garrison. Bunks for sixty, a drill yard and a banner of the Zelt crown over the door.", "Reis Chat de Zelt inspects the garrison twice a year and has never stayed for supper."])):
    for yy in range(y - 1, y + h + 1):
        for xx in range(x - 1, x + w + 1): rows[yy][xx] = "."
    upsert(WJ["buildings"], {"id": bid, "name": nm, "kind": "hall", "look": look, "x": x, "y": y, "w": w, "h": h, "roof": roof, "door": [x + w // 2, y + h], "keeper": "Nobody", "lines": lines})
for yy in range(786, 814):
    for xx in range(432, 472):
        if rows[yy][xx] == ":" and not (PATH[0] <= xx <= PATH[1]) and not (453 <= xx <= 454): rows[yy][xx] = "."
YARD = [435, 789, 468, 811]
upsert(WJ["places"], {"id": "goldstone_keep_yard", "name": "Goldstone Keep", "rect": YARD, "wild": True}); WJ["places"].insert(0, WJ["places"].pop(next(i for i, p in enumerate(WJ["places"]) if p["id"] == "goldstone_keep_yard")))
upsert(WJ["places"], {"id": "goldstone_approach", "name": "The Goldstone Road", "rect": [430, 784, 473, 828]}); WJ["places"].insert(1, WJ["places"].pop(next(i for i, p in enumerate(WJ["places"]) if p["id"] == "goldstone_approach")))
# ================= 2. the dungeon interior (58 by 44, in the rock west of the map) =================
OX, OY = 56, 650
for y in range(OY - 1, OY + 45):
    for x in range(OX, OX + 60): assert rows[y][x] in "HP", ("dungeon space is not free rock", x, y, rows[y][x])
def fl(x0, y0, x1, y1, ch="P"):
    for y in range(y0, y1 + 1):
        for x in range(x0, x1 + 1): rows[OY + y][OX + x] = ch
for y in range(0, 44):
    for x in range(0, 58): rows[OY + y][OX + x] = "H"
ROOMS = {"gate": (2, 34, 15, 41), "c_east": (16, 37, 27, 38), "armory": (28, 32, 39, 41), "c_north": (7, 28, 9, 33), "prison": (2, 24, 30, 27), "cell1": (2, 20, 5, 23), "cell2": (8, 20, 11, 23), "cell3": (14, 20, 17, 23),
         "c_arena": (20, 14, 22, 23), "arena": (2, 2, 24, 13), "c_int": (31, 25, 33, 26), "interrog": (34, 24, 44, 31), "c_res": (45, 27, 47, 28), "research": (48, 22, 56, 31), "c_arch": (51, 16, 53, 21), "archive": (46, 8, 56, 15), "yucell": (39, 8, 43, 15)}
for r in ROOMS.values(): fl(*r)
for px, py in ((8, 5), (14, 5), (20, 5), (8, 10), (14, 10), (20, 10), (49, 11), (53, 11), (38, 28), (41, 28), (52, 26), (31, 36), (36, 36), (9, 37), (5, 37), (26, 25), (16, 25)): rows[OY + py][OX + px] = "H" if (px, py) in ((14, 5), (14, 10)) else "P"   # two pillars in the arena
ENTER = [OX + 8, OY + 38]; EXIT = [OX + 8, OY + 39]
BARS = [OX + 44, OY + 9, OY + 14]; STAND = [OX + 45, OY + 12]; AT = [OX + 41, OY + 12]
for y in range(BARS[1], BARS[2] + 1): rows[y][BARS[0]] = "P"        # the bars sit on an open tile (the scene draws them and makes them solid until the cell is opened)
for y in (OY + 8, OY + 15):                                          # the cell has a wall above and below the bars
    pass
# the cell room (39..43) and the archive (46..56) must connect only through the bars: x=44 is the bars line, x=45 is the archive's west edge
fl(44, 8, 44, 15, "H"); fl(44, 9, 44, 14, "P")
fl(45, 8, 45, 15, "P")
# reachability check from the entrance, with the bars solid
seen = set(); stack = [tuple(ENTER)]
def floor(x, y): return rows[y][x] == "P" and not (x == BARS[0] and BARS[1] <= y <= BARS[2])
while stack:
    x, y = stack.pop()
    if (x, y) in seen or not floor(x, y): continue
    seen.add((x, y)); stack += [(x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)]
BOSSAT = [OX + 13, OY + 7]
for name, r in ROOMS.items():
    if name == "yucell": continue
    assert (OX + r[0], OY + r[1]) in seen and (OX + r[2], OY + r[3]) in seen, ("unreachable", name)
assert tuple(STAND) in seen and tuple(BOSSAT) in seen and (OX + 41, OY + 12) not in seen
ARENA = [OX + 2, OY + 2, OX + 24, OY + 13]
TORCHES = [[OX + a, OY + b] for a, b in ((3, 35), (14, 35), (3, 40), (14, 40), (18, 38), (26, 38), (30, 34), (38, 34), (8, 29), (3, 25), (28, 25), (21, 22), (4, 3), (23, 3), (4, 12), (23, 12), (36, 25), (43, 25), (49, 24), (55, 24), (48, 9), (55, 9), (40, 9), (42, 14))]
mobs = [{"enemy": "goldstone_warden", "rect": [OX + 3, OY + 35, OX + 14, OY + 40], "max": 2}, {"enemy": "goldstone_warden", "rect": [OX + 4, OY + 24, OX + 28, OY + 27], "max": 3}, {"enemy": "goldstone_warden", "rect": [OX + 35, OY + 25, OX + 43, OY + 30], "max": 2},
        {"enemy": "goldstone_warden", "rect": [OX + 29, OY + 33, OX + 38, OY + 40], "max": 2}, {"enemy": "goldstone_warden", "rect": [OX + 49, OY + 23, OX + 55, OY + 30], "max": 2}, {"enemy": "goldstone_warden", "rect": [OX + 47, OY + 9, OX + 55, OY + 14], "max": 2}]
KEYID = "goldstone_cell_key"
cell = {"bars": BARS, "stand": STAND, "at": AT, "flag": "yuFreed", "key": KEYID, "npc": "yu_ashmark", "joins": True, "homeName": "the Rune Guild on Mori Island", "log": "Freed Yu Ashmark from Goldstone Keep",
  "prisoner": {"key": "npc_yu_ashmark", "scale": 1.0, "flip": False},
  "hintLines": [["Yu Ashmark", "Quiet. Over here, behind the bars. I would shake your hand, but the bars have opinions."], ["Yu Ashmark", "The captain keeps the key on his belt. He is stiff, loyal to Zelt, and he thinks all guilds are a kind of rebellion. Be careful. He is good with a blade."]],
  "freeLines": [["", "The key turns, the bars swing open and a man in blue and silver plate steps out. Faint silver runes along his armor flicker as he straightens."], ["Yu Ashmark", "Yu Ashmark, Rune Guild. I am told you came for me. That was either very brave or very foolish. I am delighted either way."], ["Yu Ashmark", "My guild is on Mori Island. If you are not taking me along, I will make my own way home and wait for you there."]],
  "reunion": {"mara_ironpetal": [["Mara Irontown", "You took your time! We were starting to think we'd have to conquer Zelt ourselves."]], "rai_bluewell": [["Raina Bluesea", "Your notes survived. Most of them. I can explain the missing pages later."]], "sia_ambergale": [["Siara Amberglow", "Next time you disappear, leave a better trail."]]},
  "reunionEnd": [["Yu Ashmark", "I see nothing has changed. I'm very glad."]], "reunionFlag": "rune_reunion_"}
DUN = {"id": "goldstone_keep", "name": "Goldstone Keep", "size": [58, 44], "entrance": list(ARCH), "enter": ENTER, "exit": EXIT, "arena": ARENA, "bossAt": BOSSAT, "arenaDoor": [OX + 21, OY + 13], "origin": [OX, OY], "torches": TORCHES, "traps": [], "lava": [], "valve": None,
       "pillarGlyphs": [[OX + 14, OY + 4], [OX + 14, OY + 11]], "chest": [OX + 3, OY + 3], "cell": cell, "mobs": mobs}
WJ["dungeons"] = [d for d in WJ["dungeons"] if d["id"] != "goldstone_keep"] + [DUN]
upsert(WJ["places"], {"id": "goldstone_keep_inside", "name": "Goldstone Keep (inside)", "rect": [OX, OY, OX + 57, OY + 43]})
assert rows[ARCH[1]][ARCH[0]] == "H" and rows[ARCH[1] + 1][ARCH[0]] in ".:"
# ================= 3. the dig site on the Highlands and the Zelt Guild Registry =================
def free_rect(x, y, w, h, bad="~:P=Hn%QR"): return all(rows[yy][xx] not in bad for yy in range(y - 1, y + h + 1) for xx in range(x - 1, x + w + 1))
def blocked(x0, y0, x1, y1):
    return any(not (x1 < b["x"] - 2 or x0 > b["x"] + b["w"] + 1 or y1 < b["y"] - 2 or y0 > b["y"] + b["h"] + 1) for b in WJ["buildings"] if b["id"] != "zelt_registry") or any(x0 - 1 <= n["x"] <= x1 + 1 and y0 - 1 <= n["y"] <= y1 + 1 for n in NJ["npcs"]) or any(x0 - 1 <= s["x"] <= x1 + 1 and y0 - 1 <= s["y"] <= y1 + 1 for s in PJ["signs"] if not s["id"].startswith(("sign_dig_", "sign_registry_"))) or any(not (x1 < sp["rect"][0] or x0 > sp["rect"][2] or y1 < sp["rect"][1] or y0 > sp["rect"][3]) for sp in WJ["spawns"])
DIG = next((x, y) for y in range(790, 800) for x in range(482, 530) if free_rect(x, y, 12, 7) and not blocked(x, y, x + 11, y + 6) and not any(x - 1 <= bx <= x + 12 for bx in [0]))
for yy in range(DIG[1], DIG[1] + 7):
    for xx in range(DIG[0], DIG[0] + 12): rows[yy][xx] = "."
for xx in range(DIG[0] + 2, DIG[0] + 10): rows[DIG[1] + 2][xx] = ","; rows[DIG[1] + 4][xx] = ","            # a dug trench in two strips of darker earth
upsert(WJ["places"], {"id": "highland_dig", "name": "The Highland Excavation", "rect": [DIG[0] - 1, DIG[1] - 1, DIG[0] + 12, DIG[1] + 7]}); WJ["places"].insert(0, WJ["places"].pop(next(i for i, p in enumerate(WJ["places"]) if p["id"] == "highland_dig")))
REG = next((x, y) for y in range(826, 836) for x in range(438, 451) if free_rect(x, y, 6, 5) and not blocked(x, y, x + 5, y + 4))
for yy in range(REG[1] - 1, REG[1] + 6):
    for xx in range(REG[0] - 1, REG[0] + 7): rows[yy][xx] = "."
upsert(WJ["buildings"], {"id": "zelt_registry", "name": "Zelt Guild Registry", "kind": "hall", "look": "forum", "x": REG[0], "y": REG[1], "w": 6, "h": 5, "roof": "#8a6a2a", "door": [REG[0] + 3, REG[1] + 5], "keeper": "Nobody",
                         "lines": ["The Zelt Guild Registry, where every charter in the kingdom is kept. The doors are shut and the shutters are down.", "A clerk's note on the door: Closed for the review of unlicensed guilds. By order of the Crown."]})
def open_near(tx, ty, r=3):
    c = sorted(((abs(x - tx) + abs(y - ty), x, y) for y in range(ty - r, ty + r + 1) for x in range(tx - r, tx + r + 1) if rows[y][x] in ".,"), key=lambda q: q[0]); return c[0][1], c[0][2]
DS = [open_near(DIG[0] + 2, DIG[1] + 1), open_near(DIG[0] + 6, DIG[1] + 5), open_near(DIG[0] + 10, DIG[1] + 3)]
RS = [open_near(REG[0] + 1, REG[1] + 6), open_near(REG[0] + 3, REG[1] + 6), open_near(REG[0] + 5, REG[1] + 6)]
for i, ((x, y), title, need, setf, lines, alt, nt) in enumerate((
  (DS[0], "The sealed trench", "runeGuildJoined", "runeDig1", ["A trench cut deep in the Highland earth, edged with the cracked remains of an inscribed stone. The inscription is Raina's third line, the one she says the king's scholars translated wrongly.", "Fresh boot prints crowd the lip of the trench. Whoever took the stone left in a hurry, and they dragged it."], None, "A cut in the Highland earth, roped off. Nothing here concerns you yet."),
  (DS[1], "A scatter of broken tablets", "runeDig1", "runeDig2", ["Fragments of stone tablets are heaped in a corner of the dig, each marked with a chalk number and a place name. The numbers run from one to ninety. Only forty tablets remain.", "A tally board is nailed to a post: Rune Guild survey, signed Y. Ashmark. Below it, in someone else's hand: Collected by order of the Crown."], None, "The next part of the dig. You have not seen the trench yet."),
  (DS[2], "The empty crates", "runeDig2", "runeDigDone", ["Packing crates lie in a row beside the trench, empty, stamped with a gilt and tallow crest. Straw is scattered on the grass.", "The crates held relics from this dig. They were carried off in one night."], ["These are the same crates you saw in the Ash River warehouse. The relic numbers on the straw match the tablet numbers on the post: Gilt and Tallow carried the Rune Guild's excavation away to Ashbridge."], "The last stretch of the dig. You must see the tablets first."))):
    put(f"sign_dig_{i + 1}", x, y, title=title, lines=lines, needFlag=need, needText=nt, setFlag=setf, toast="A new clue is recorded in your MarkBook.", **({"altFlag": "crateB", "altLines": alt} if alt else {}))
for i, ((x, y), title, need, setf, lines, alt, nt) in enumerate((
  (RS[0], "The charter roll", "runeDigDone", "runeLic1", ["The Registry's window shows the charter roll, a long list of guild names in black ink. The Rune Guild is the last entry, struck through with a red line and a stamp: Revoked, unlicensed excavation.", "The stamp is three weeks newer than the charter. Somebody wrote the offense after they decided on the punishment."], None, "The Registry window. You have no reason to look yet."),
  (RS[1], "The complaint on file", "runeLic1", "runeLic2", ["A complaint is pinned inside the next window. Complainant: the Royal Scholars of Zelt. Accused: Yu Ashmark, founder of the Rune Guild. Charge: stealing the Crown's relics.", "Every date on the complaint falls after the dig was emptied. The Rune Guild could not have stolen what was already gone."], ["The complaint is endorsed at the foot with an approval: H.F. It is the same hand that approved the payments in the Golden Ledger."], "The next window. You have not read the roll."),
  (RS[2], "The arrest warrant", "runeLic2", "runeLic3", ["The warrant is plain: Yu Ashmark, to be held without hearing at Goldstone Keep until the Crown decides. Prison commander: Captain Viktor Lockward. Countersigned: R. Chat, Overseer of Royal Prisons.", "A smaller note below it: The guild's research is to be seized and delivered to the Keep for the Crown's use."], None, "The last window. You must read the complaint first."))):
    put(f"sign_registry_{i + 1}", x, y, title=title, lines=lines, needFlag=need, needText=nt, setFlag=setf, toast="A new clue is recorded in your MarkBook.", **({"altFlag": "ledgerA", "altLines": alt} if alt else {}))
# ================= 4. the Keep: gate notice, evidence rooms, a hidden word on the war =================
put("sign_keep_gate", 452, 809, title="Goldstone Keep notice", lines=["A painted board by the road: GOLDSTONE KEEP, A ROYAL PRISON. Visitors by writ of the Crown only. Overseer: R. Chat. Commander: Captain V. Lockward.", "The gate is watched by the garrison. The only other way in is the stair arch in the north wall of the courtyard, and there are sentries between you and it."], setFlag="keepSeen")
ib = lambda dx, dy: [OX + dx, OY + dy]
for sid, (px, py), title, lines, alt, setf, give in (
  ("sign_keep_cells", ib(8, 25), "The carved cell walls", ["The walls of the cells are covered in tally marks and short messages in a dozen hands. One reads: They say my guild is a crime. They have never met my guild.", "Another, in neat letters: Hold on. Yu."], None, None, None),
  ("sign_keep_interrogation", ib(39, 27), "The interrogation ledger", ["A ledger of questions and answers lies on the interrogator's table. Every page asks the same thing: where did the guild hide the stone? Every answer is the same: it was never ours.", "At the bottom of each page is a line for the prisoner's signature. It is blank every time."], None, "keepInterrog", None),
  ("sign_keep_armory", ib(33, 36), "Confiscated equipment", ["Racks of seized weapons and armor, each tagged with the owner's name. A cracked staff is tagged Bluesea. A bow with a scratched emblem is tagged Amberglow. A pair of silver bracers is tagged Irontown.", "A tag on the crate by the door reads Z.A.S., for the Zelt Army Stores, and a note: Study runed construction for issue to the infantry."], ["Z.A.S. again. Zelt Army Stores, the same mark you saw on the crates of weapons in the Ash River warehouse. The Crown does not only want the relics. It wants armies carrying them."], "keepArmory", None),
  ("sign_keep_research", ib(52, 26), "Raina's research folio", ["A locked-open desk holds a thick folio labeled Bluesea, Highland Inscriptions. Raina's neat hand fills the margins: three translations, each corrected by a second, bolder ink that gets the third line wrong.", "You take the folio. The pages are all there, though a few have been torn out and replaced with a note: Retained for the Crown's use."], ["The folio's catalog numbers match the relics from the Ash River crates. The research was seized, and the relics were moved: one team took the pages, the other took the stones."], "raiResearchFound", {"rai_research": 1}),
  ("sign_keep_archive", ib(50, 11), "The charge files", ["Files in a restricted archive, bound in grey ribbon. The first file is Yu Ashmark's: the charge, the sworn statements and the signatures. Every witness is a Royal Scholar. Every date is wrong.", "A second shelf holds the Crown's wish list: a rune-enhanced blade for every officer, rune plates for the infantry, and a map of every excavation site in the south."], ["Each file bears an approval stamp: H.F. And the supply list for the rune plates is addressed to Zelt Army Stores, the same line the Golden Ledger shows paid in gold."], "keepArchive", None)):
    put(sid, px, py, title=title, lines=lines, toast="You take note of what is here.", **({"altFlag": {"sign_keep_armory": "crateA", "sign_keep_research": "crateB", "sign_keep_archive": "ledgerA"}[sid], "altLines": alt} if alt else {}), **({"setFlag": setf} if setf else {}), **({"give": give} if give else {}))
# ================= 5. items, enemies, boss, weapon =================
upsert(IJ["items"], {"id": KEYID, "name": "Goldstone cell key", "value": 0, "color": "#c8a838", "quest": True, "icon": "gem", "cat": "quest", "blurb": "A heavy brass key with a gold tag from the belt of the Goldstone Keep commander. It opens the large cell. DRAFT."})
upsert(IJ["items"], {"id": "rai_research", "name": "Raina's research folio", "value": 0, "color": "#cfe4f4", "quest": True, "icon": "gem", "cat": "quest", "blurb": "Raina Bluesea's Highland inscription translations, taken back from the Keep's research chamber. DRAFT."})
E_ = IJ["enemies"]
E_["goldstone_sentry"] = {"like": "bandit", "name": "Goldstone Sentry", "hp": 26, "damage": 3, "speed": 50, "xp": 42, "rescue": False, "pilfer": None, "tactics": "defensive"}
E_["goldstone_warden"] = {"like": "bandit", "name": "Goldstone Warden", "hp": 36, "damage": 4, "speed": 52, "xp": 60, "aggro": 200, "rescue": False, "pilfer": None, "tactics": "tactical"}
M = SP["mobs"]
for mid, nm, var, prim, acc, seed in (("goldstone_sentry", "Goldstone Sentry", "sentry", "#6a5a2a", "#e0c868", 7781501), ("goldstone_warden", "Goldstone Warden", "warden", "#3a3a48", "#d8b838", 7781502)):
    b0 = copy.deepcopy(M["bandit"]); b0["recipe"].update(name=nm, variant=var, seed=seed, primary=prim, accent=acc, headwear="none"); M[mid] = b0
WJ["spawns"] = [s for s in WJ["spawns"] if s.get("note") != "goldstone yard"] + [{"enemy": "goldstone_sentry", "rect": [YARD[0] + 1, YARD[1] + 1, YARD[2] - 1, YARD[3] - 1], "max": 6, "hours": [0, 24], "near": 640, "roam": 5, "note": "goldstone yard"}]
upsert(WP["weapons"], {"id": "ashmark_runeblade", "name": "Ashmark Runeblade", "family": "sword", "tier": "super", "color": "#9fb8e8", "unique": True, "source": {"kind": "follower", "hint": "Carried by Yu Ashmark, founder of the Rune Guild"}, "blurb": "A silver-bladed sword with a line of runes down the fuller. The runes brighten when Yu casts his enchantments. DRAFT."})
SJ = SP["people"]
def person(pid, nm, age, rc):
    r = copy.deepcopy(SJ["reno_cutman"]); used = {q.get("seed") for q in SJ.values()}
    r.update(name=nm, variant="k10_" + pid, seed=next(s for s in range(57200, 10 ** 6) if s not in used), age=age, kingdom="Kingdom 10", **rc); r["preset"]["preset_name"] = "game_" + pid; SJ[pid] = r
person("yu_ashmark", "Yu Ashmark", 31, dict(gender="male", species="human", body="athletic", hairstyle="spiky", hair="#101018", headwear="none", face="angular", expression="confident", outfit="silverknight", prop="sword", primary="#2f56a8", accent="#c8d4e8", shade="#10162e", skin="#e0b898", iris="#4a5a8a"))
person("viktor_lockward", "Captain Viktor Lockward", 44, dict(gender="male", species="human", body="broad", hairstyle="buzz", hair="#4a4036", headwear="none", face="mature", expression="fierce", outfit="warden", prop="sword", primary="#4a4030", accent="#d8b838", shade="#14101a", skin="#c89468", iris="#3a2418"))
HALL = next(b for b in WJ["buildings"] if b["id"] == "rune_guild_hall"); YUS = (274, 383); assert rows[YUS[1]][YUS[0]] == "."
NJ["npcs"] = [n for n in NJ["npcs"] if n["id"] not in ("yu_ashmark", "viktor_lockward")]
NJ["npcs"] += [
 {"id": "yu_ashmark", "name": "Yu Ashmark", "x": YUS[0], "y": YUS[1], "cloak": "#2f56a8", "skin": "#e0b898", "role": "Founder of the Rune Guild, the Silver Spellblade", "where": "The Rune Guild, Mori Island", "needsFlag": "yuFreed", "proposed": True, "still": True, "bio": "Founder and leader of the Rune Guild, a human spellblade with black hair and blue and silver armor engraved with runes. PROPOSED character, DRAFT lines.", "likes": ["bread"], "tags": "original fantasy RPG Kingdom 10 Rune Guild",
  "lines": ["Yu Ashmark, founder of the Rune Guild. Thank you for coming to find us. I owe you a good deal more than a handshake.", "The Rune Guild was never about relics. It was about the people who read the old marks and kept them safe. We will rebuild it.", "Benji Timberwell can raise a hall faster than anyone I know. I have written to him. You will hear about it soon."]},
 {"id": "viktor_lockward", "name": "Captain Viktor Lockward", "x": 458, "y": 791, "cloak": "#4a4030", "skin": "#c89468", "role": "Commander of Goldstone Keep", "where": "Goldstone Keep", "needsFlag": "viktorNeverShown", "proposed": True, "still": True, "bio": "Loyal Zelt officer who commands Goldstone Keep and distrusts independent guilds. PROPOSED character, DRAFT lines.", "likes": ["bread"], "tags": "original fantasy RPG Kingdom 10 Zelt", "lines": ["..."]}]
upsert(BS["bosses"], {"id": "viktor_lockward", "name": "Captain Viktor Lockward", "dungeon": "goldstone_keep", "since": "v0.46.26", "flag": "viktorDefeated", "hp": 520, "damage": 7, "speed": 64, "xp": 1400, "hitMs": 1300, "meleeMult": 0.4, "mechanic": "duel", "art": "viktor_lockward", "paper": True, "npc": "viktor_lockward", "size": [44, 62],
  "duel": {"waveEvery": 3800, "waveRange": 230, "waveDmg": 5, "dashEvery": 5400, "dashRange": 220, "dashWindup": 560, "dashMult": 3.0, "dashDmg": 8, "guardMs": 1500, "openMs": 2100},
  "intro": [["Captain Viktor Lockward", "You are a long way inside my keep for someone who is not on my roster. Independent adventurers. A guild with no license, and now you."], ["Captain Viktor Lockward", "I do not hate you. I hate what a thousand of you could do to a kingdom that has finally learned to keep order. Put down your weapons and I will see you home."], ["", "He draws a heavy longsword and raises his shield. He guards behind a wall of steel and sends a shockwave along the floor. After a dash his guard drops. Strike then."]],
  "defeat": [["Captain Viktor Lockward", "Good steel. Better than I expected. Take the key. I will say this once: I follow the Crown's orders. I did not choose them."], ["", "The captain lowers his sword. The brass cell key hangs from his belt, and he unhooks it without a word."]],
  "gold": 400, "respawnDays": 7, "drops": [{"since": "v0.46.26", "item": KEYID, "n": 1}]})
# ================= 6. Yu as a follower (never gated), his banter and the quest chain =================
YU = {"join": ["Yu Ashmark, founder of the Rune Guild. If you are taking me with you, I will do what I do best: hit things with a sword and make everyone around me a little better at it.", "I cast enchantments in the middle of a fight. Please do not ask me to explain it during one.", "Power, protection, speed, and a sharper edge for my blade. I rotate through them. They never overlap, so you cannot hold me to a promise of more.", "Mara will tell you I always take a plan too seriously. Raina will tell you I never read the map. Siara will tell you both of them are right.", "The silver on my armor is real. The runes engraved in it are older than the guild. They glow when I cast, so you can always tell when to stand behind me.", "I was in Goldstone Keep for a long time. Thank you. That is all I can say about it, and I mean it more than I can say.", "I would like to see the Rune Guild whole again. Help me with that and I will help you with anything.", "Lead on. I will take the front, and I will keep my promises."],
      "kinship": ["Out here, nobody asks me for a speech. It is an unfamiliar kind of rest.", "You treat the guild as ours and not yours. That is the best thing a friend can do for a leader.", "I used to think the best defense was to be right. These days I am happier being near you.", "If I fall behind, shout. If I fall behind often, I will have a long talk with myself."],
      "romance": ["I wrote a line about you in my journal. Then I crossed it out. Then I wrote it again.", "Walk with me while the lamps come on. I would like to be unremarkable for an hour.", "My armor is full of runes. None of them are for this. I have nothing prepared.", "You make me braver without casting anything. I find that deeply unfair.", "I carry a sword and a great many spells. None of them are as useful as hearing your voice at the end of a long day.", "Stay close. When this is over, I would like to introduce you to the guild properly, as someone dear to me."],
      "later": {"any": ["The runes held through that fight. I think they enjoyed it.", "Mind the ground ahead. I have a feeling about the next stretch.", "Whatever the day brings, I am glad to be walking it."], "kinship": ["I still use the first lesson you taught me. Wait, that was not a lesson. That was a nap. It worked.", "If I fall in a trench, tell the others I was heroic."], "romance": ["I forgot what I was about to say. You do that to me.", "When the war is a story and the guild is a hall, I would like to be on that bench beside you."]}}
YU_NPC = ["Yu Ashmark. Mara talks about me too much, Raina talks about me too little, and Siara counts the days. They are good friends.", "The runes on my armor are older than the Rune Guild. They hum, a little, when we are near something that remembers.", "I will rebuild what Zelt took. It will not be quick. It will be ours."]
rn = {"power_surge": {"name": "Power Surge", "ms": 14000, "perk": {"meleeDmg": 3, "rangedDmg": 3}, "color": 13158640}, "guardian_enchantment": {"name": "Guardian Enchantment", "ms": 14000, "perk": {"defense": 8}, "color": 10927340},
      "swiftstep": {"name": "Swiftstep", "ms": 12000, "speedPct": 15, "color": 13165567}, "arcane_blade": {"name": "Arcane Blade", "ms": 10000, "perk": {"swordDmg": 3}, "color": 11588840}}
upsert(FJ["followers"], {"id": "yu_ashmark", "needsFlag": "yuFreed", "needsWhy": "Free Yu Ashmark from Goldstone Keep first", "perk": {"swordDmg": 1}, "perkText": "Yu hits 1 harder with a sword. His rune enchantments add more in a fight.", "role": "combat", "roleLabel": "Silver Spellblade", "weapon": "ashmark_runeblade", "hit": 8, "everyMs": 850, "join": YU["join"][0], "advice": [], "buffName": "Rune Enchantments",
  "buffText": "Yu casts four timed enchantments in turn during a fight: Power Surge (more damage), Guardian Enchantment (more defense), Swiftstep (faster movement) and Arcane Blade (a sharper sword). Each only refreshes itself, so none stacks with itself.",
  "power": {"kind": "rune", "everyMs": 6500, "radius": 240, "order": ["power_surge", "guardian_enchantment", "swiftstep", "arcane_blade"]}, "runes": rn,
  "talk": {"join": YU["join"], "kinship": YU["kinship"], "romance": YU["romance"], "later": YU["later"]}})
NPC("yu_ashmark")["lines"] = YU_NPC
PAIRS = [("yu_ashmark", "mara_ironpetal", [[["Mara", "I counted forty-one days. I kept a tally on the training post."], ["Yu", "The post will need a new coat of paint."], ["Mara", "I regret nothing."]], [["Yu", "You are standing in front of me in the fight again, Mara."], ["Mara", "Somebody has to take the first hit."], ["Yu", "That is what the armor is for."]]]),
         ("yu_ashmark", "rai_bluewell", [[["Raina", "The third inscription was wrong in every translation they made."], ["Yu", "And right in yours."], ["Raina", "Obviously."]], [["Yu", "You are reading while we walk again."], ["Raina", "I am walking while I read. It is different."], ["Yu", "Mind the trench."]]]),
         ("yu_ashmark", "sia_ambergale", [[["Siara", "You owe me a better trail than the one you left."], ["Yu", "They moved me in the night."], ["Siara", "I will accept that as an apology. Barely."]], [["Yu", "Your bow has a new string."], ["Siara", "It has a new owner. Me. Again."], ["Yu", "Good."]]])]
for a, b, talks in PAIRS: FJ["pairs"] = [p for p in FJ["pairs"] if not (p["a"] == a and p["b"] == b)] + [{"a": a, "b": b, "talks": talks}]
NPC("rai_bluewell")["questChain"] = ["the_lost_rune", "a_letter_for_benji"]
Q = "the_lost_rune"; G_ = rows
upsert(QZ["quests"], {"id": Q, "title": "The Lost Rune", "giver": "rai_bluewell", "kind": "chain", "mapPin": True, "appearsWhen": [{"type": "flag", "id": "runeGuildJoined"}],
 "hint": "Raina Bluesea wants to retrace Yu's last dig and find out why Zelt took him.",
 "done": [["Raina Bluesea", "The guild is whole again. Yu wrote a letter to Benji Timberwell. Go and read it. We have a lot of building to do."]],
 "reward": {"gold": 400, "flags": {"runeLostRuneDone": True, "yuRescued": True}},
 "steps": [{"text": "Hear Raina out at the Rune Guild hall on Mori.", "dialog": [["Raina Bluesea", "Yu was arrested after the last excavation. I have been through his notes a hundred times. Something is wrong with the story the Crown tells."], ["Raina Bluesea", "Start where he started. The dig site on the Golden Highlands. Look at the trench, the tablets and the crates. Then we will go to Zelt."]]},
   {"text": "The Forbidden Runes: look over the dig site on the Golden Highlands.", "wait": {"flag": "runeDigDone"}, "mapTargets": [{"xy": list(DS[1]), "name": "The Highland Excavation"}], "again": [["Raina Bluesea", "The dig is on the Golden Highlands, north of the Zelt road. Look at the trench, the tablets and the crates, in that order."]]},
   {"text": "A Guild Without a License: read the three windows of the Zelt Guild Registry.", "wait": {"flag": "runeLic3"}, "mapTargets": [{"xy": list(RS[1]), "name": "The Zelt Guild Registry"}], "again": [["Raina Bluesea", "The Zelt Guild Registry is on the west side of Zelt City. Read the roll, the complaint and the warrant."]]},
   {"text": "Ask Siara Amberglow what she has learned about Goldstone Keep.", "wait": {"flag": "runeSiaPlan"}, "mapTargets": [{"npc": "sia_ambergale"}], "again": [["Raina Bluesea", "Siara has been scouting the Keep. She is at the guild hall."]]},
   {"text": "The Golden Prison: enter Goldstone Keep, defeat Captain Viktor Lockward and free Yu Ashmark.", "wait": {"flag": "yuFreed"}, "mapTargets": [{"xy": [ARCH[0], ARCH[1] + 1], "name": "Goldstone Keep stair"}], "again": [["Raina Bluesea", "Goldstone Keep is north-west of Zelt City, on the Goldstone Road. The stair is in the north wall of the courtyard. The captain carries the cell key."]]},
   {"text": "Four Together Again: take Yu home to the Rune Guild on Mori.", "wait": {"flag": "runeHome"}, "mapTargets": [{"xy": [283, 386], "name": "The Rune Guild fire circle"}], "again": [["Raina Bluesea", "Bring him home. The guild hall is on the north-east meadow of Mori Island."]]},
   {"text": "Tell Raina the guild is whole again.", "dialog": [["Raina Bluesea", "Four of us at the hearth. I did not think I would see it. Thank you for everything."], ["Yu Ashmark", "The guild is ours again. Thank you. Whatever we build next, you have a place at the table."]]}]})
stage("sia_ambergale", {"atQuest": [Q, 3], "set": ["runeSiaPlan"], "lines": [["Siara Amberglow", "I scouted Goldstone Keep for nine days. A walled compound on the Goldstone Road, north-west of Zelt City. A guarded gate, a courtyard full of sentries and a stair arch in the north wall."], ["Siara Amberglow", "Under the courtyard are the cells, an interrogation room, an armory of confiscated gear, a research chamber and an archive. The commander is Captain Viktor Lockward. He keeps the cell key."], ["Siara Amberglow", "Reis Chat signs the warrants and never comes to the Keep. That is good news. We can win without starting a war. Bring the sword, and watch the corridors."]]})
stage("yu_ashmark", {"atQuest": [Q, 5], "set": ["runeHome"], "lines": [["Yu Ashmark", "The hearth. The stumps. The empty chair is mine, and for once it is not empty."], ["Yu Ashmark", "I have a lot to say. Most of it is thank you."]]})
put("sign_rune_yustump", 283, 386, title="The guild fire circle", needFlag="yuFreed", needText="Four mismatched stumps around a ring of stones, with a battered kettle. One stump is empty.", lines=["Four stumps around the fire, all of them in use at last. The one that was carved Come home soon has a kettle of tea steaming on it.", "Somebody has added a fifth set of initials to the stump. It is yours."], setFlag="runeHome", toast="The Rune Guild is together again.")
for pid, nm, line in (("mara_ironpetal", "Mara Irontown", "You took your time! We were starting to think we'd have to conquer Zelt ourselves."), ("rai_bluewell", "Raina Bluesea", "Your notes survived. Most of them. I can explain the missing pages later."), ("sia_ambergale", "Siara Amberglow", "Next time you disappear, leave a better trail.")):
    stage(pid, {"if": ["yuFreed"], "unless": ["rune_reunion_" + pid], "set": ["rune_reunion_" + pid], "lines": [["", f"{nm} sees Yu at last."], [nm, line], ["Yu Ashmark", "I see nothing has changed. I'm very glad."]]})
# Yu's letter and Benji (v0.46.27 builds the expansion): the plans are drawn, the payment is not taken yet
upsert(QZ["quests"], {"id": "a_letter_for_benji", "title": "A Letter for Benji", "giver": "rai_bluewell", "kind": "chain", "mapPin": True, "appearsWhen": [{"type": "flag", "id": "runeLostRuneDone"}],
 "hint": "Yu wrote a letter to Benji Timberwell, Master Builder of Mori.",
 "done": [["Raina Bluesea", "Benji is drawing the plans. When they are ready, the guild can grow."]],
 "reward": {"gold": 0, "flags": {"benjiPlansDrawn": True}},
 "steps": [{"text": "Read Yu Ashmark's letter.", "dialog": [["Yu Ashmark", "Benji, old friend. The guild hall is too small for the four of us, and it will be too small for the people who come next."], ["Yu Ashmark", "I want a larger hall, a keep for the guild's archive, a home for the four of us, a forge and an office for ruin recovery. I have written down what I think it will cost: one thousand gold."], ["Yu Ashmark", "I know it is a large sum for a young guild. The friend who brought me home has offered to invest. Speak to them. Draw the plans, and we will build together."]]},
   {"text": "Deliver the letter to Benji Timberwell at the Rune Guild yard.", "wait": {"flag": "benjiLetter"}, "mapTargets": [{"npc": "benji_timberwell"}], "again": [["Raina Bluesea", "Benji is in the guild yard. He has the best builder's hands on Mori."]]},
   {"text": "Tell Raina that Benji has the letter.", "dialog": [["Raina Bluesea", "Benji will draw the plans before the next season. Whatever the cost, Yu says the guild is worth it. We will let you know when it is time."]]}]})
stage("benji_timberwell", {"atQuest": ["a_letter_for_benji", 1], "set": ["benjiLetter"], "lines": [["Benji Timberwell", "A letter from Yu Ashmark? Give it here. Hmm. A bigger hall, a keep, a house, a forge and an office. On this meadow. Yes. That I can do."], ["Benji Timberwell", "One thousand gold, and a day to put it up once I have the timber. I will draw the plans first. Come back when your purse is ready and the drawings are finished."]]})
grp = CJ["people"].setdefault("Kingdom 10 (proposed)", []); upsert(grp, {"name": "Yu Ashmark", "where": "The Rune Guild, Mori Island", "who": "Founder of the Rune Guild, the Silver Spellblade.", "unique": "Casts rune enchantments mid-fight and never stacks them.", "design": {"appearance": "Black spiky hair, blue and silver plate armor with engraved silver runes.", "signature": "Glowing silver runes", "hook": "The Lost Rune"}, "setting": "Kingdom 10", "proposed": True}, "name")
upsert(grp, {"name": "Captain Viktor Lockward", "where": "Goldstone Keep", "who": "Commander of Goldstone Keep, a loyal Zelt officer.", "unique": "Considers independent guilds a threat to royal authority.", "design": {"appearance": "Broad, stern, in gold and umber.", "signature": "A shield and a heavy longsword", "hook": "The Lost Rune"}, "setting": "Kingdom 10", "proposed": True}, "name")
for g in CJ["people"].values():
    for c in g:
        if c["name"] == "Yu Ashmark": c["who"] = "Founder of the Rune Guild, the Silver Spellblade."
WJ["rows"] = ["".join(r) for r in rows]
save("data/world.json", WJ); save("data/platinum.json", PJ); save("data/npcs.json", NJ); save("data/items.json", IJ); save("data/quests.json", QZ); save("data/bosses.json", BS); save("data/weapons.json", WP); save("data/followers.json", FJ)
txt = (R / "data/sprites.json").read_text(); a_ = txt.index('\n "people": '); b_ = txt.index('\n "mobs": ')
(R / "data/sprites.json").write_text(txt[:a_] + '\n "people": ' + json.dumps(SP["people"], indent=1, ensure_ascii=False).replace("\n", "\n ") + "," + txt[b_:])
txt = (R / "data/sprites.json").read_text(); a_ = txt.index('\n "mobs": '); b_ = txt.index('\n "animals": ')
(R / "data/sprites.json").write_text(txt[:a_] + '\n "mobs": ' + json.dumps(M, indent=1, ensure_ascii=False).replace("\n", "\n ") + "," + txt[b_:])
(R / "docs/lore/characters.json").write_text(json.dumps(CJ, indent=1, ensure_ascii=False) + "\n")
print("rescue built:", DIG, REG, DS, RS, len(seen), "interior floor tiles")
