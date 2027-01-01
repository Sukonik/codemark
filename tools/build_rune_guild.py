#!/usr/bin/env python3
"""v0.46.22 The Rune Guild, introductions and recruitment (DRAFT). Run AFTER build_k10_ash.py. Idempotent.
- A new flat meadow on Mori Island's north-east shore (x 261 to 293, y 365 to 389), reached by a road from Mori Harbor. The WHOLE future compound is laid out first (data/runeguild.json):
  the small Stage I guild stands on the southern edge, and the rest of the meadow is natural grass, a few trees and bushes, kept free of roads, homes, shops and quest objects until the Stage II expansion.
- Mara Irontown, Raina Bluesea and Siara Amberglow (NPC, V9 art, follower card each; Siara is a Dark Elf with a beret), their banter, and the first chapter, The Broken Guild.
- Benji Timberwell, Master Builder of Mori (introduced now; he runs the Stage II reconstruction later).
Names are Nate's. Lore is DRAFT. Player text: no em dashes."""
import json, pathlib, copy, math, random, sys
R = pathlib.Path(__file__).resolve().parent.parent
sys.path.insert(0, str(R / "tools"))
from rune_followers import L as LINES
from kunai_looks import cos
load = lambda p: json.loads((R / p).read_text()); save = lambda p, o, ind=1: (R / p).write_text(json.dumps(o, indent=ind, ensure_ascii=False) + "\n")
def upsert(lst, o, key="id"):
    for i, x in enumerate(lst):
        if x.get(key) == o[key]: lst[i] = o; return
    lst.append(o)
WJ = load("data/world.json"); PJ = load("data/platinum.json"); NJ = load("data/npcs.json"); IJ = load("data/items.json"); BZ = load("data/businesses.json"); FJ = load("data/followers.json"); QZ = load("data/quests.json"); MJ = load("data/worldmap.json"); CJ = load("docs/lore/characters.json"); SP = load("data/sprites.json")
rows = [list(r) for r in WJ["rows"]]
rng = random.Random(4722)
# ---- 1. the meadow: an irregular oval of flat grass joined to Mori's north shore
CX, CY, RX, RY = 277, 377, 16, 12
land = set()
for y in range(CY - RY - 2, CY + RY + 3):
    for x in range(CX - RX - 3, CX + RX + 4):
        d = math.hypot((x - CX) / RX, (y - CY) / RY); w = 1 + 0.05 * math.sin(3 * math.atan2(y - CY, x - CX) + 1.3)
        if d <= w and x >= 261: land.add((x, y))
for x in range(260, 269):                                           # a short land bridge from the island's north shore to the meadow
    for y in (388, 389):
        if rows[y][x] == "~": rows[y][x] = "n"
for (x, y) in land:
    assert rows[y][x] in "~n", (x, y, rows[y][x])
    edge = any((x + i, y + j) not in land for i in (-1, 0, 1) for j in (-1, 0, 1)) and y < 388
    rows[y][x] = "n" if edge else "."
RES = [262, 365, 292, 380]                                          # the reserved part: ordinary natural grass until the expansion
# ---- 2. Stage I buildings and the road. The same coordinates are reused by Stage II.
HALL = dict(id="rune_guild_hall", name="Rune Guild Hall", kind="hall", look="lodge", x=266, y=380, w=8, h=5, roof="#8a2a3a")
WORK = dict(id="rune_workshop", name="Rune Workshop", kind="shop", look="redhall", x=276, y=381, w=5, h=4, roof="#3a4a7a")
for b, kp, lines in ((HALL, "Mara Irontown", ["The Rune Guild Hall, on Mori's north-east meadow. A small hall, a crimson roof and a four-pointed gold star over the door.", "A card in the window: Independent adventurers. All welcome. Yu Ashmark, guild leader, is currently away. Ask Mara."]),
                     (WORK, "Raina Bluesea", ["The Rune Workshop, beside the guild hall. A bench of rune stones, a small forge for tempering and a row of chalk-marked tablets.", "Open when somebody is not asleep over a book."])):
    for yy in range(b["y"], b["y"] + b["h"]):
        for xx in range(b["x"] - 1, b["x"] + b["w"] + 1): rows[yy][xx] = "."
    b["door"] = [b["x"] + b["w"] // 2, b["y"] + b["h"]]; b["keeper"] = kp; b["lines"] = lines; upsert(WJ["buildings"], b)
# the guild yard and the road from Mori Harbor (up the east side of the pier, over the land bridge, to the yard)
for x in range(262, 284):
    for y in (386, 387): rows[y][x] = ":" if rows[y][x] != "~" else rows[y][x]
for y in range(388, 395):
    for x in (260, 261):
        if rows[y][x] in ".,nT~" or rows[y][x] not in ":P": rows[y][x] = ":"
for y in (386, 387):
    for x in (260, 261): rows[y][x] = ":"
for y in range(388, 392):
    for x in (260, 261): rows[y][x] = ":"
rows[385][270] = ":"; rows[385][271] = ":"; rows[385][278] = ":"; rows[385][279] = ":"
# decor: a few simple trees, bushes and flowers in the reserved grass, all removable later. Nothing within the Stage I yard.
STAGE2 = {"hall_expansion": [266, 375, 273, 379], "rune_keep": [271, 366, 279, 372], "rune_house": [282, 369, 288, 374], "ruin_office": [265, 370, 270, 374], "blacksmith": [283, 380, 288, 384], "courtyard": [274, 375, 283, 379]}
for k, (x0, y0, x1, y1) in STAGE2.items():
    for y in range(y0, y1 + 1):
        for x in range(x0, x1 + 1): assert (x, y) in land and rows[y][x] in ".n", (k, x, y, rows[y][x])
for rect_a, ka in ((HALL, "hall"), (WORK, "work")):
    ra = [rect_a["x"], rect_a["y"], rect_a["x"] + rect_a["w"] - 1, rect_a["y"] + rect_a["h"] - 1]
    for k, r in STAGE2.items(): assert r[2] < ra[0] or r[0] > ra[2] or r[3] < ra[1] or r[1] > ra[3], (ka, k)
decor = []
for (x, y) in sorted(land):
    if y < RES[1] + 1 or y > RES[3] - 2 or rows[y][x] != "." or rng.random() > 0.035: continue
    ch = rng.choice("cZ\u03c8\u0192\u0292"); rows[y][x] = ch; decor.append([x, y, ch])
# ---- 3. places, map marker and the guild's own data (Stage I now, Stage II planned on the same coordinates)
upsert(WJ["places"], {"id": "rune_guild", "name": "The Rune Guild Meadow", "rect": [260, 364, 294, 389]}); pl = WJ["places"]; pl.insert(next(i for i, p in enumerate(pl) if p["id"] == "moonbell"), pl.pop(next(i for i, p in enumerate(pl) if p["id"] == "rune_guild")))
upsert(MJ["markers"], {"id": "rune_guild", "icon": "anvil", "kind": "town", "major": False})
RG = {"_note": "v0.46.22 (DRAFT). The Rune Guild on Mori Island. One guild identity and one set of coordinates for both stages: Stage I (small guild) stands on the southern edge of the meadow; the reserved area stays natural grass and decor until the Stage II expansion (1,000 G, after Yu Ashmark is rescued). Planned footprints are x0,y0,x1,y1 tiles.",
      "id": "rune", "name": "The Rune Guild", "stage": 1, "meadow": [261, 365, 293, 389], "reserved": RES, "decor": decor,
      "stage1": {"hall": [HALL["x"], HALL["y"], HALL["x"] + HALL["w"] - 1, HALL["y"] + HALL["h"] - 1], "workshop": [WORK["x"], WORK["y"], WORK["x"] + WORK["w"] - 1, WORK["y"] + WORK["h"] - 1], "board": None, "sitting": None},
      "stage1Footprint": [266, 380, 280, 388], "stage2": STAGE2, "investment": 1000, "builder": "benji_timberwell", "founders": ["yu_ashmark", "mara_ironpetal", "rai_bluewell", "sia_ambergale"]}
# ---- 4. the three companions (Mara, Raina, Siara) and the builder
def person(pid, nm, x, y, role, where, gender, age, hair, hc, headwear, prop, prim, acc, skin, species, costume, face, expr, body="lean", iris=None, quest=None, relocate=None):
    NJ["npcs"] = [n for n in NJ["npcs"] if n["id"] != pid]
    n = {"id": pid, "name": nm, "x": x, "y": y, "cloak": prim, "skin": skin, "role": role, "where": where, "lines": LINES[pid]["npc"] if pid in LINES else [], "proposed": True, "still": True, "bio": role + ". PROPOSED character, DRAFT lines.", "likes": ["green_tea"], "tags": "original fantasy RPG Kingdom 10 Rune Guild"}
    if quest: n["quest"] = quest
    if relocate: n["relocate"] = relocate
    NJ["npcs"].append(n)
    r = copy.deepcopy(SP["people"]["lian_quill"]); used = {q.get("seed") for q in SP["people"].values()}
    r.update(name=nm, variant="k10_" + pid, seed=next(s for s in range(56000 + 17 * len(SP["people"]), 10 ** 6) if s not in used), gender=gender, species=species, hairstyle=hair, hair=hc, headwear=headwear, body=body, face=face, expression=expr, outfit="custom", costume=costume, prop=prop, asymmetry="rolled sleeve", pose="grounded", flow="sash", primary=prim, accent=acc, skin=skin, age=age, kingdom="Kingdom 10")
    if iris: r["iris"] = iris
    r["preset"]["preset_name"] = "game_" + pid; SP["people"][pid] = r
def spot(x, y, ch=".,"):
    c = sorted(((abs(xx - x) + abs(yy - y), xx, yy) for yy in range(y - 4, y + 5) for xx in range(x - 4, x + 5) if rows[yy][xx] in ch), key=lambda q: q[0]); return c[0][1], c[0][2]
INN = next(b for b in WJ["buildings"] if b["id"] == "mb_inn")["door"]
AT_INN = [spot(INN[0] + 5, INN[1] + 3), spot(INN[0] + 8, INN[1] + 5), spot(INN[0] + 4, INN[1] + 6)]
HD = HALL["door"]; AT_GUILD = [(270, 388), (273, 388), (276, 388)]
for gx, gy in AT_GUILD: assert rows[gy][gx] == ".", (gx, gy, rows[gy][gx])
person("mara_ironpetal", "Mara Irontown", *AT_INN[0], "The Crimson Blade of the Rune Guild", "Mori Harbor, the Southern Sea", "female", 24, "raisedtail", "#c8202a", "none", "sword", "#c8ccd8", "#c8202a", "#e0b898", "human",
       cos("bodice", "short", "mini", "thighhigh", "tall", ["pauldron"], top="#c8ccd8", sleeves="#c8ccd8", skirt="#b02a34", legs="#d0d4de", boots="#c0c4d0", trim="#d8b858"), "soft", "confident", iris="#d8a02a", quest="the_broken_guild",
       relocate={"flag": "runeRaiTalk", "x": AT_GUILD[0][0], "y": AT_GUILD[0][1], "where": "The Rune Guild, Mori Island"})
person("rai_bluewell", "Raina Bluesea", *AT_INN[1], "The Sapphire Mage of the Rune Guild", "Mori Harbor, the Southern Sea", "female", 25, "braid", "#b8d4ee", "none", "staff", "#cfe4f4", "#1f2c58", "#f0d8c0", "human",
       cos("robe", "long", "long", "none", "short", ["obi"], top="#cfe4f4", sleeves="#eef4fa", skirt="#cfe4f4", boots="#2a3a6a", cloak="#1f2c58", trim="#eef4fa"), "soft", "calm", iris="#a8c0b8",
       relocate={"flag": "runeRaiTalk", "x": AT_GUILD[1][0], "y": AT_GUILD[1][1], "where": "The Rune Guild, Mori Island"})
person("sia_ambergale", "Siara Amberglow", *AT_INN[2], "The Amber Archer of the Rune Guild", "Mori Harbor, the Southern Sea", "female", 27, "long", "#e6e2f2", "beret", "bow", "#1f2c4a", "#d8b858", "#c8a070", "elf",
       cos("corset", "none", "bloomers", "none", "short", ["armlets"], top="#1f2c4a", sleeves="#3a3a48", skirt="#f4f4f6", boots="#7a2a3a", trim="#d8b858"), "angular", "calm", iris="#d8a838", body="lean",
       relocate={"flag": "runeRaiTalk", "x": AT_GUILD[2][0], "y": AT_GUILD[2][1], "where": "The Rune Guild, Mori Island"})
BEN = (281, 388); assert rows[388][281] == "."
NJ["npcs"].append({"id": "benji_timberwell", "name": "Benji Timberwell", "x": BEN[0], "y": BEN[1], "cloak": "#8a6a3a", "skin": "#c89468", "role": "Master Builder of Mori", "where": "The Rune Guild, Mori Island", "proposed": True, "still": True, "bio": "Master Builder of Mori. PROPOSED character, DRAFT lines.", "likes": ["bread"], "tags": "original fantasy RPG Kingdom 10 builder",
                   "lines": ["Benji Timberwell, Master Builder of Mori. I built half this harbor, the guild hall and the bench you are looking at.", "Plenty of room on this meadow for more than one small hall. If the guild ever grows, I would be glad to be the one to raise it.", "Good timber, good stone and a patient crew. That is all a builder needs, and a customer who pays on the day they promise."]})
r = copy.deepcopy(SP["people"]["bo_vesper"]); r.update(name="Benji Timberwell", variant="k10_benji_timberwell", seed=next(s for s in range(56900, 10 ** 6) if s not in {q.get("seed") for q in SP["people"].values()}), gender="male", hairstyle="buzz", hair="#6a4a2a", headwear="none", body="broad", face="mature", expression="smile", outfit="apron", prop="hammer", asymmetry="rolled sleeve", pose="grounded", flow="sash", primary="#8a6a3a", accent="#e8d098", skin="#c89468", age=43, kingdom="Kingdom 10")
r["preset"]["preset_name"] = "game_benji_timberwell"; SP["people"]["benji_timberwell"] = r
# followers and the three friends' banter
def follower(fid, perk, ptext, label, weapon, hit, ms):
    nm = next(n["name"] for n in NJ["npcs"] if n["id"] == fid); first = nm.split()[0]; ln = LINES[fid]
    upsert(FJ["followers"], {"id": fid, "perk": perk, "perkText": first + " " + ptext, "role": "combat", "roleLabel": label, "weapon": weapon, "hit": hit, "everyMs": ms, "join": ln["join"][0], "advice": [], "buffName": first + "'s Way", "buffText": first + " " + ptext,
        "talk": {"join": ln["join"], "kinship": ln["kin"], "romance": ln["rom"], "later": {"any": ln["later"], "kinship": ln["later_kin"], "romance": ln["later_rom"]}}})
follower("mara_ironpetal", {"meleeDmg": 2, "defense": 1}, "hits 2 harder in melee and takes 1 less damage. She charges first and talks afterwards.", "Crimson swordswoman", "sword", 7, 850)
follower("rai_bluewell", {"luckPct": 3, "nightDmg": 1}, "brings a little luck and hits 1 harder after dark. She reads every rune before she trusts it.", "Sapphire elemental mage", "staff", 5, 1100)
follower("sia_ambergale", {"rangedDmg": 3, "springSense": 4}, "hits 3 harder at range and senses springs 4 tiles further. She finds the quiet way through.", "Amber arcane archer", "bow", 6, 950)
PAIRS = [("mara_ironpetal", "sia_ambergale", [[["Mara", "When we take Zelt, do I finally get my two hundred gold?"], ["Siara", "That is a very specific future."], ["Mara", "I am a very specific person."], ["Siara", "With interest, I would charge forty extra."]], [["Siara", "You are standing in my arrow lane again."], ["Mara", "I am standing in front. It is what a sword does."], ["Siara", "A sword that gets shot is a very loud sword."], ["Mara", "Then shoot more carefully."]]]),
         ("mara_ironpetal", "rai_bluewell", [[["Raina", "Please do not charge the gate. I have three alternatives and one of them does not involve a gate."], ["Mara", "Which one is the fun one?"], ["Raina", "None. They are alternatives."], ["Mara", "Then I will take the gate."]], [["Mara", "I bought a sword."], ["Raina", "I bought three books."], ["Mara", "Yu is going to ask where the treasury went."], ["Raina", "We will tell him it is invested."]]]),
         ("rai_bluewell", "sia_ambergale", [[["Raina", "That inscription is wrong. The third glyph is upside down."], ["Siara", "You can tell from here?"], ["Raina", "I can tell from anywhere. It is a gift and a curse."], ["Siara", "Mostly a curse. For the rest of us."]], [["Siara", "I found a new arrow today. It sings."], ["Raina", "May I see it?"], ["Siara", "No. It is shy."], ["Raina", "It is not shy. It is magic. I would like to look."]]])]
for a, b, talks in PAIRS: FJ["pairs"] = [p for p in FJ["pairs"] if not (p["a"] == a and p["b"] == b)] + [{"a": a, "b": b, "talks": talks}]
# ---- 5. the contract board and the guild signs, and the road signpost
BOARD = (268, 385); SIT = (283, 386)
PJ["signs"] = [s for s in PJ["signs"] if not s["id"].startswith("sign_rune_")]
PJ["signs"] += [{"id": "sign_rune_road", "x": 262, "y": 391, "title": "To the Rune Guild", "lines": ["A new painted board: The Rune Guild, independent adventurers, north-east meadow. Follow the road north from the harbor plaza.", "Beneath it, someone has added in smaller letters: We have cake. It is not very good cake. Mara baked it."]},
                {"id": "sign_rune_board", "x": BOARD[0], "y": BOARD[1], "title": "The Rune Guild contract board", "lines": ["A cork board with a single pinned note and many empty pins. The note reads: Find Yu Ashmark. Leader of the guild, imprisoned by Zelt. Reward: everything we have.", "Underneath, in a neat hand: Ruin survey contracts will return when the guild is whole. Raina Bluesea."]},
                {"id": "sign_rune_sitting", "x": SIT[0], "y": SIT[1], "title": "The guild fire circle", "lines": ["Four mismatched stumps around a ring of stones, with a battered kettle and one empty stump that nobody sits on. It is Yu's.", "Carved into the empty stump with a small knife: Come home soon. Underneath, in three different hands, three sets of initials."]}]
# ---- 6. Chapter I, The Broken Guild
def stage(npc, qid, step, flags, lines):
    n = next(x for x in NJ["npcs"] if x["id"] == npc); n["stages"] = [s for s in n.get("stages", []) if s.get("atQuest", [None])[0] != qid] + [{"atQuest": [qid, step], "set": flags, "lines": lines}]
stage("sia_ambergale", "the_broken_guild", 1, ["runeSia"], [["Siara Amberglow", "Siara Amberglow. I have been counting ferry crossings and walking the coasts for a week. Zelt will not let a boat near Goldstone Keep, and the roads on the mainland are tolled and watched."], ["Siara Amberglow", "I do not follow many people. Yu happens to be worth following. If you can help us find a way in, I will owe you something rare: a favor."], ["Siara Amberglow", "Talk to Raina next. She is the one who knows why Zelt wanted him."]])
stage("rai_bluewell", "the_broken_guild", 2, ["runeRaiTalk", "raiBluewellMet"], [["Raina Bluesea", "Raina Bluesea. I decoded the inscriptions in the Golden Highlands, and the king's scholars took the research, put their own names on it and translated the third line wrongly."], ["Raina Bluesea", "Yu refused to sign a false report. That is why he is in a prison, and it is also why our charter was revoked. We cannot go home, and we cannot ask for help from anyone with a royal seal."], ["Raina Bluesea", "We have a small guild hall on the north-east meadow, past the harbor plaza. It is empty without him, but it is ours. Come and see it. Mara will be there already, talking."]])
upsert(QZ["quests"], {"id": "the_broken_guild", "title": "The Broken Guild", "giver": "mara_ironpetal", "kind": "chain", "mapPin": True, "appearsWhen": [{"type": "discovered", "id": "moonbell"}],
 "hint": "Three adventurers outside Mori Harbor's inn are looking for their missing guild leader.",
 "done": [["Mara Irontown", "Welcome to the Rune Guild! Make yourself at home. We will find Yu. I have a very good idea, and four terrible ones."]],
 "reward": {"gold": 100, "flags": {"runeGuildJoined": True}},
 "steps": [{"text": "Hear the three adventurers out at Mori Harbor's inn.", "dialog": [["Mara Irontown", "Mara Irontown, Crimson Blade, and I am furious. Our guild leader, Yu Ashmark, is locked in a Zelt prison, and Raina wants a plan and Siara wants a map and I want to kick a door in."], ["Mara Irontown", "Yu believed in us before anyone else did. I am not leaving him behind! Talk to Siara and Raina. They will tell you what happened. Then come to the guild hall, on the north-east meadow. We cannot do this alone."]]},
   {"text": "Talk to Siara Amberglow, the archer, about the routes to Zelt.", "wait": {"flag": "runeSia"}, "mapTargets": [{"npc": "sia_ambergale"}], "again": [["Mara Irontown", "Siara is the one with the maps. She will not say much. Listen to the silences."]]},
   {"text": "Talk to Raina Bluesea, the mage, about why Zelt wanted Yu.", "wait": {"flag": "runeRaiTalk"}, "mapTargets": [{"npc": "rai_bluewell"}], "again": [["Mara Irontown", "Raina will explain it better than I will. I tend to just shout the part about the prince."]]},
   {"text": "Visit the Rune Guild hall on the north-east meadow and read the contract board.", "wait": {"flag": "runeBoardRead"}, "mapTargets": [{"xy": list(BOARD), "name": "The Rune Guild contract board"}], "again": [["Mara Irontown", "The guild is on the north-east meadow. Take the road north from the harbor plaza and you cannot miss us. I will be the loud one."]]},
   {"text": "Speak to Mara Irontown at the Rune Guild and join the guild.", "dialog": [["Mara Irontown", "You came! Welcome to the Rune Guild. It is small, but it is ours, and it has a very good hearth."], ["Mara Irontown", "We will find Yu. In the meantime you are one of us. Any of us can come with you if you like, and we will have jobs for you when the contract board fills."], ["Mara Irontown", "Take this for the road. It is a little gold from the guild jar. We are not rich. We are loyal."]]}]})
PJ["signs"] = [({**s, "needFlag": "runeRaiTalk", "needText": "A cork board with a single pinned note. You have not yet heard why the guild needs you.", "setFlag": "runeBoardRead", "toast": "You read the contract board."} if s["id"] == "sign_rune_board" else s) for s in PJ["signs"]]
# ---- 7. the shop
BZ["shops"]["rune_workshop"] = {"keeper": "Raina Bluesea", "greeting": "Rune stones, whetstones and a good deal of chalk. Take what you need.", "proposed": True, "buys": ["coral_shard", "stone"], "sells": [{"id": "buy_rune_whet", "name": "Whetstone", "price": 16, "give": {"whetstone": 1}}, {"id": "buy_rune_bar", "name": "Iron bar", "price": 8, "give": {"iron_bar": 1}}, {"id": "buy_rune_nails", "name": "Nails", "price": 5, "give": {"nails": 1}}], "hours": [9, 18], "closed": "The shutters are down. Raina opens at 9 am and closes at 6 pm."}
# ---- 8. registry and write
grp = CJ["people"].setdefault("Kingdom 10 (proposed)", [])
for pid, nm, role, where in (("mara_ironpetal", "Mara Irontown", "The Crimson Blade of the Rune Guild", "Mori Island"), ("rai_bluewell", "Raina Bluesea", "The Sapphire Mage of the Rune Guild", "Mori Island"), ("sia_ambergale", "Siara Amberglow", "The Amber Archer of the Rune Guild, a Dark Elf", "Mori Island"), ("benji_timberwell", "Benji Timberwell", "Master Builder of Mori", "Mori Island")):
    upsert(grp, {"name": nm, "where": where, "who": role + ".", "unique": "A person of Mori Island and the Rune Guild.", "design": {"appearance": "See sprite recipe.", "signature": "Their own manner", "hook": "The Lost Rune"}, "setting": "Kingdom 10", "proposed": True}, "name")
save("data/world.json", {**WJ, "rows": ["".join(r_) for r_ in rows]}); save("data/platinum.json", PJ); save("data/npcs.json", NJ); save("data/items.json", IJ); save("data/businesses.json", BZ); save("data/followers.json", FJ); save("data/quests.json", QZ); save("data/worldmap.json", MJ); save("data/runeguild.json", {**RG, "stage1": {**RG["stage1"], "board": list(BOARD), "sitting": list(SIT)}})
(R / "docs/lore/characters.json").write_text(json.dumps(CJ, indent=1, ensure_ascii=False) + "\n")
txt = (R / "data/sprites.json").read_text(); a_ = txt.index('\n "people": '); b_ = txt.index('\n "mobs": ')
(R / "data/sprites.json").write_text(txt[:a_] + '\n "people": ' + json.dumps(SP["people"], indent=1, ensure_ascii=False).replace("\n", "\n ") + "," + txt[b_:])
print("rune guild built:", AT_INN, AT_GUILD, BOARD, SIT, BEN, len(decor), "decor")
