#!/usr/bin/env python3
"""v0.41 The 42 characters, batch one (DRAFT): the seventeen who live in the seven old kingdoms and on the frontier. Run LAST (after build_clothiers.py). Idempotent.
Kingdom 1 Aldermark, 2 Lyceria, 3 Voltgard, 4 Yuhold, 5 Thalassor, 6 Shademere, 7 Oriomark, plus Bali Rose and Becky Soma (Emberwell by day, Teahaven by night). Clara Wulff is held in the Voltguard Dungeon
in Kingdom 4 by a vampire lord; her daughters Emma and Luna in Lyceria give the rescue quest. Every character brings one unique perk while traveling with them (followers.json `perk`).
Inspirations live only in docs/plans/v0.41-character-allocation.md; names, looks and lines are our own. Art is V9. Player text: no em dashes. All lore is DRAFT until Nate reviews it."""
import json, pathlib, sys
R = pathlib.Path(__file__).resolve().parent.parent
load = lambda p: json.loads((R / p).read_text()); save = lambda p, o, ind=1: (R / p).write_text(json.dumps(o, indent=ind, ensure_ascii=False) + "\n")
def upsert(lst, o, key="id"):
    for i, x in enumerate(lst):
        if x.get(key) == o[key]: lst[i] = o; return
    lst.append(o)
head = (R / "tools" / "build_follower_lives.py").read_text().split("# id, name, species, kin, role, age, building, archetype, look, signature join line, life")[0]
hns = {"__file__": str(R / "tools" / "build_follower_lives.py")}
exec(compile(head.replace('subprocess.run([sys.executable, str(R / "tools" / "build_destinations_ii.py")], check=True, stdout=subprocess.DEVNULL)', "pass"), "lives_head", "exec"), hns)
BANKS, L, rec = hns["BANKS"], hns["L"], hns["rec"]
W = load("data/world.json"); NJ = load("data/npcs.json"); SJ = load("data/sprites.json"); FJ = load("data/followers.json"); QZ = load("data/quests.json"); CH = load("docs/lore/characters.json")
TREAS = load("data/treasure.json"); BZ = load("data/businesses.json"); IJ = load("data/items.json"); BS = load("data/bosses.json"); SW = load("data/swimming.json"); LAND = load("data/land.json").get("plots", [])
B = {b["id"]: b for b in W["buildings"]}; N0 = len(W["north"]["rows"]); rows = W["north"]["rows"] + W["rows"]
# ================= two dungeons for the Wulff story, both in Kingdom 4 =================
# Part 1, the Voltguard Dungeon (the cliff north of Yuhold): Lord Vexen Crimsonveil, NPC size, holds Emma and Luna in a large cell.
# Part 2, the Abyssal Dungeon (Deepstone, the dwarven town in Hammerdeep, the west wall left of the Gem Vault): Vesra Nightthorn, a vampire mage with black akitas, holds Clara.
class G_:  # tiny grid writer over the world rows
    def __init__(self): self.rows = [list(r) for r in W["north"]["rows"]] + [list(r) for r in W["rows"]]
    def put(self, x, y, ch): self.rows[y + N0][x] = ch
    def get(self, x, y): return self.rows[y + N0][x]
def carve(OX, OY, cell):
    g = G_()
    for y in range(OY - 1, OY + 25):
        for x in range(OX, OX + 40): assert g.get(x, y) in "HP", ("dungeon space is not free rock", x, y, g.get(x, y))
    def fl(x0, y0, x1, y1, ch="P"):
        for y in range(y0, y1 + 1):
            for x in range(x0, x1 + 1): g.put(OX + x, OY + y, ch)
    fl(0, 0, 38, 23, "H"); fl(2, 14, 9, 20); fl(10, 16, 16, 18); fl(15, 6, 17, 18); fl(9, 1, 28, 11); fl(17, 16, 19, 18); fl(20, 13, 28, 19)
    for px, py in [(13, 3), (13, 9), (24, 3), (24, 9), (19, 9), (19, 3), (16, 6)]: g.put(OX + px, OY + py, "H")
    W["rows"] = ["".join(r) for r in g.rows[N0:]]; W["north"]["rows"] = ["".join(r) for r in g.rows[:N0]]
    return {"enter": [OX + 5, OY + 19], "exit": [OX + 5, OY + 20], "arena": [OX + 9, OY + 1, OX + 28, OY + 11], "bossAt": [OX + 19, OY + 5], "arenaDoor": [OX + 16, OY + 11], "origin": [OX, OY],
      "torches": [[OX + a, OY + b] for a, b in [(3, 15), (8, 15), (3, 19), (8, 19), (12, 17), (16, 15), (16, 10), (10, 3), (27, 3), (10, 10), (27, 10), (21, 14), (27, 18)]], "traps": [], "lava": [], "valve": None,
      "pillarGlyphs": [[OX + 13, OY + 3], [OX + 13, OY + 9], [OX + 24, OY + 3], [OX + 24, OY + 9]], "chest": [OX + 26, OY + 2], "cell": {"bars": [OX + 25, OY + 13, OY + 19], "stand": [OX + 23, OY + 16], **cell}}
VX, VY = 56, 590; AX, AY = 56, 620; ENT_V = (200, 512); ENT_A = (158, 579); ENT = ENT_V
assert rows[ENT_V[1] + N0][ENT_V[0]] == "H" and rows[ENT_A[1] + N0][ENT_A[0]] == "H" and rows[ENT_A[1] + 1 + N0][ENT_A[0]] == "%", "dungeon doors must be rock tiles with open ground in front"
W["dungeons"] = [d for d in W["dungeons"] if d["id"] not in ("voltguard_dungeon", "abyssal_dungeon")]; W["places"] = [p for p in W["places"] if p["id"] not in ("voltguard_place", "abyssal_place")]
vcell = {"at": [VX + 27, VY + 16], "flag": "wulffSistersFreed", "key": "voltguard_cell_key", "npcs": ["emma_wulff", "luna_wulff"], "joins": True, "homeName": "the Crowned Stag in Aldermark", "log": "Freed Emma and Luna Wulff from the Voltguard Dungeon",
  "prisoners": [{"key": "npc_emma_wulff", "scale": 1.0, "flip": True, "at": [VX + 27, VY + 15]}, {"key": "npc_luna_wulff", "scale": 1.0, "flip": True, "at": [VX + 27, VY + 17]}],
  "hintLines": [["Emma Wulff", "Shh. Over here, behind the bars. I am Emma Wulff, and this is my sister Luna."], ["Luna Wulff", "Lord Vexen keeps the key on his belt. He is tall, pale, and very proud of his cape. Please be careful."]],
  "freeLines": [["", "The key turns, and the heavy bars swing open."], ["Emma Wulff", "Oh, thank you. Thank you. We were counting the stones. There were four thousand and eleven."], ["Luna Wulff", "We owe you everything. And there is more, I am sorry to say: our mother Clara was taken too. She is held somewhere else. Please help us find her."], ["Emma Wulff", "If we are not with you, we will wait for you at the Crowned Stag in Aldermark. Come and find us."]]}
acell = {"at": [AX + 27, AY + 16], "flag": "claraFreed", "key": "abyssal_cell_key", "npc": "clara_wulff", "joins": True, "homeName": "the inn in Deepstone", "log": "Freed Clara Wulff from the Abyssal Dungeon",
  "prisoner": {"key": "npc_clara_wulff", "scale": 1.0, "flip": True},
  "hintLines": [["Clara Wulff", "Shh. Over here, behind the bars. I am Clara Wulff, and my girls must be worried sick."], ["Clara Wulff", "The Vampire Mage keeps the key on her belt. She is lovely, and cold, and her dogs are black as ink. Please be careful."]],
  "freeLines": [["", "The key turns, and the heavy bars swing open."], ["Clara Wulff", "Oh, thank you. Thank you. I have been counting the stones for a month. There are four thousand and eleven. I will tell my daughters you were very brave."], ["Clara Wulff", "If you will have me, I will travel with you. If not, I will rest at the inn here in Deepstone until my daughters come. My family owes you everything."]]}
DUN_V = {"id": "voltguard_dungeon", "name": "The Voltguard Dungeon", "entrance": list(ENT_V), **carve(VX, VY, vcell)}; DUN_A = {"id": "abyssal_dungeon", "name": "The Abyssal Dungeon", "entrance": list(ENT_A), **carve(AX, AY, acell)}
rows = W["north"]["rows"] + W["rows"]
W["dungeons"] += [DUN_V, DUN_A]
W["places"] += [{"id": "voltguard_place", "name": "The Voltguard Dungeon", "rect": [ENT_V[0] - 4, ENT_V[1] - 3, ENT_V[0] + 4, ENT_V[1] + 5]}, {"id": "abyssal_place", "name": "The Abyssal Dungeon", "rect": [ENT_A[0] - 5, ENT_A[1] - 1, ENT_A[0] + 5, ENT_A[1] + 6]}]
upsert(IJ["items"], {"id": "voltguard_cell_key", "name": "Voltguard cell key", "value": 0, "color": "#c85a5a", "icon": "gem", "cat": "other", "blurb": "A cold iron key with a red ribbon. It opens the large cell in the Voltguard Dungeon, north of Yuhold. DRAFT."})
upsert(IJ["items"], {"id": "abyssal_cell_key", "name": "Abyssal cell key", "value": 0, "color": "#c85a5a", "icon": "gem", "cat": "other", "blurb": "A cold iron key with a red ribbon. It opens the large cell in the Abyssal Dungeon beneath Deepstone. DRAFT."})
# Lord Vexen Crimsonveil: a person at NPC size (a duelist who guards behind his cape and sends red waves)
upsert(BS["bosses"], {"id": "vexen", "name": "Lord Vexen Crimsonveil", "dungeon": "voltguard_dungeon", "since": "v0.41", "flag": "vexenSlain", "hp": 640, "damage": 8, "speed": 66, "xp": 1700, "hitMs": 1300, "meleeMult": 0.4, "mechanic": "duel", "art": "vexen", "paper": True, "npc": "vexen_crimsonveil", "size": [44, 62],
  "duel": {"waveEvery": 3600, "waveRange": 240, "waveDmg": 5, "dashEvery": 5200, "dashRange": 230, "dashWindup": 520, "dashMult": 3.2, "dashDmg": 9, "guardMs": 1500, "openMs": 2100},
  "intro": [["Lord Vexen", "Visitors. How rare. Do wipe your feet, the dungeon is mine, the cell is mine, and so are the two ladies in it."], ["", "A pale lord in a crimson-lined cape steps out of the dark, smiling with very sharp teeth."], ["", "He guards behind his cape and sends red waves. After a dash his guard drops. Strike then."]],
  "defeat": [["Lord Vexen", "Hm. Unexpected. Take the key, then, and mind the stairs. I am told they are steep."], ["", "Lord Vexen dissolves into a drift of red mist and the cell key drops to the stone."]],
  "gold": 450, "respawnDays": 7, "drops": [{"since": "v0.41", "item": "voltguard_cell_key", "n": 1}]})
# Vesra Nightthorn, the vampire mage (NPC size, a caster): purple arrows that steal health, a light regeneration, black akitas that bite for 4, strikes of 4 to 8
upsert(BS["bosses"], {"id": "vesra", "name": "Vesra Nightthorn, the Vampire Mage", "dungeon": "abyssal_dungeon", "since": "v0.42.4", "flag": "vesraSlain", "hp": 520, "damage": 6, "speed": 58, "xp": 1700, "hitMs": 1500, "meleeMult": 0.9, "mechanic": "duel", "art": "vesra", "paper": True, "npc": "vesra_nightthorn", "size": [44, 62],
  "duel": {"waveEvery": 3600, "waveRange": 280, "waveMin": 4, "waveMax": 8, "dashEvery": 9999999, "dashRange": 0, "dashWindup": 500, "dashMult": 1, "dashDmg": 0, "guardMs": 0, "openMs": 0,
    "arrowEvery": 2300, "arrowRange": 340, "arrowMin": 4, "arrowMax": 8, "arrowSteal": 0.5, "keepAway": 130, "regenPerSec": 1.2},
  "sovereignSummons": {"enabled": True, "rewards": "none", "cap": 3, "cooldownMs": 9000, "warnMs": 1000, "lifetimeMs": 30000, "zones": [[0.05, 0.05, 0.95, 0.95]], "waves": [{"below": 0.95, "count": 2, "mobs": ["black_akita"]}, {"below": 0.6, "count": 2, "mobs": ["black_akita"]}, {"below": 0.3, "count": 3, "mobs": ["black_akita"]}]},
  "intro": [["Vesra", "Oh, a guest, and with such sturdy boots. Do come in. Mind the dogs. They are very fond of boots."], ["", "A tall woman with black flowing hair and a black and red gown lifts a violin-slim bow. Purple arrows hang in the air beside her."], ["", "She strikes from range with spells and arrows that drink your health, and she mends a little as she fights. Her black akitas come in waves. Close in and cut her down."]],
  "defeat": [["Vesra", "Well. That was unkind. And rather good. Take the key, and give Clara my regards. Tell her the soup was not my fault."], ["", "Vesra fades into a drift of red petals, and the cell key rings on the stone."]],
  "gold": 450, "respawnDays": 7, "drops": [{"since": "v0.42.4", "item": "abyssal_cell_key", "n": 1}]})
upsert_enemy = lambda k, v: IJ["enemies"].__setitem__(k, v)
upsert_enemy("black_akita", {"name": "Black Akita", "sprite": "black_akita", "tier": "epic", "hp": 14, "damage": 4, "speed": 80, "xp": 0, "aggro": 220, "hitMs": 1000, "drops": {"every": 99, "table": [{"kind": "ok", "w": 100}]}})
# mobs on the path before each boss: kept with the dungeon (dungeon.mobs), not in the world spawn table
def path_mobs(OX, OY, kinds):
    return [{"enemy": kinds[0], "rect": [OX + 2, OY + 14, OX + 9, OY + 20], "max": 3}, {"enemy": kinds[1], "rect": [OX + 10, OY + 16, OX + 17, OY + 18], "max": 2}, {"enemy": kinds[2], "rect": [OX + 15, OY + 12, OX + 17, OY + 17], "max": 1}, {"enemy": kinds[0], "rect": [OX + 15, OY + 7, OX + 17, OY + 11], "max": 2}]
DUN_V["mobs"] = path_mobs(VX, VY, ("creepy_moth", "evil_pixy", "bone_vulture")); DUN_A["mobs"] = path_mobs(AX, AY, ("evil_pixy", "creepy_moth", "bone_vulture"))
for sp in W["spawns"]:   # Deepstone's ash weasels hunt a wider strip (Pavel's pelts) and drop pelts more often
    if sp["enemy"] == "ash_weasel" and sp["rect"][0] == 152: sp["rect"] = [152, 616, 228, 640]; sp["max"] = 4
IJ["enemies"]["ash_weasel"]["dropChance"] = 0.7
vesra_look = L("female", "tall", "waves", "none", "angular", "fierce", "custom", "bow", "none", "contrapposto", "cape", "#14101a", "#c02840", "#ecd8d8", "#16101c")
# ================= The Deepstone Rest: an inn for the dwarven town (Clara waits here if she does not travel with you) =================
dns = {"__file__": str(R / "tools" / "build_destinations.py")}; exec(compile((R / "tools" / "build_destinations.py").read_text().split("done = 0")[0], "dest_head", "exec"), dns)
W["buildings"] = [b for b in W["buildings"] if b["id"] != "hd_inn"]
W["buildings"].append({"id": "hd_inn", "name": "The Deepstone Rest", "kind": "shop", "look": "lodge", "x": 154, "y": 600, "w": 8, "h": 4, "roof": "#6a5a8a", "door": [158, 604], "keeper": "Brenna Hearthstone", "destination": "hotel",
  "lines": ["The Deepstone Rest. Stone beds, wool blankets and a hearth that has not gone out in three hundred years.", "Travelers from Yuhold say the quiet down here is the best part. The dwarves say the soup is."]})
B["hd_inn"] = W["buildings"][-1]
ITM = {i["id"]: i for i in load("data/items.json")["items"]}
BZ["shops"]["hd_inn"] = {"keeper": "Brenna Hearthstone", "greeting": dns["GREET"].get("hotel", "Welcome."), "buys": [], "sells": [{"id": "buy_" + i, "name": ITM[i]["name"], "price": max(3, round(ITM[i].get("value", 8) * 1.4)), "give": {i: 1}} for i in ("honey_tea", "green_tea", "herbal_tonic") if i in ITM], "destination": "hotel", "rooms": dns["ROOMS"]["hotel"](10), "proposed": True}
# ================= the people =================
perkOf = lambda **k: k
P = [  # id, name, species, kin, role, age, home (building id), look, lines, archetype, weapon, label, extra, perk, perkText, life, costume
 ("teo_coronado", "Teo Coronado", "human", "Human", "Sea lord of Great Blue", 33, "tir_harbor_house", L("male", "athletic", "swept", "none", "angular", "confident", "coat", "sword", "none", "contrapposto", "cape", "#1e4a9a", "#e8c040", "#e0b090", "#3a5ac8"),
  ["Teo Coronado, sea lord of Great Blue. My fleet is forty ships and my pride is forty-one.", "I was born on a deck. I am more comfortable on water than on a throne, and the throne knows it.", "Sail with me and the wind will behave. Mostly."], "captain", "sword", "Sea lord", dict(weapon="sword", hit=6, everyMs=1050),
  perkOf(sailPct=10), "Sails 10 percent faster in a boat while he is with you.", dict(milestones=[dict(id="m1", task="See 2 islands together", when=dict(islands=2), say=["Two islands behind us and a third on the horizon. This is the life.", "A gift from the Great Blue fleet. It sails better than it looks."], gift=dict(classes=["sword"]))]), None),
 ("silvia_melas", "Silvia Melas", "human", "Human", "Lady of the Rainbow House", 29, "oath_hall", L("female", "lean", "ponytail", "circlet", "soft", "smile", "custom", "wand", "none", "graceful", "ribbon", "#e86aa8", "#6ac8e8", "#f4dcc8", "#f4e8b8"),
  ["Silvia Melas, lady of the Rainbow House. Yes, the house really is painted in seven colors. It was my grandmother's idea.", "I collect small kindnesses. You would be surprised how quickly they add up.", "I hear you are going places. May I come? I bring excellent luck and a very large hat."], "bard", "wand", "Lady of luck", dict(weapon="wand", hit=4, everyMs=1100),
  perkOf(luckPct=3), "A little extra luck: 3 percent better drops and finds while she is with you.", dict(milestones=[dict(id="m1", task="See 3 towns together", when=dict(towns=3), say=["Three towns, three colors. I could paint a rainbow with this trip.", "Take this. A rainbow in a pouch."], gift=dict(gold=140))]),
  dict(top="bodice", shoulders="bare", sleeves="detached", skirt="overskirt", legs="stockings", boots="tall", cloak="none", extras=["ribbon", "flower"], col=dict(top="#e86aa8", skirt="#f4e8a0", legs="#ffffff", boots="#6a4a8a", cloak="#2a4a32", sleeves="#6ac8e8", trim="#6ac8e8"))),
 ("ayela_vesper", "Ayela Vesper", "human", "Human", "Swamp priestess, the Demon Goddess", 31, "lm_scriptorium", L("female", "tall", "long", "circlet", "angular", "fierce", "custom", "staff", "none", "contrapposto", "cape", "#2a1038", "#a02850", "#e8c8b8", "#3a1048"),
  ["Ayela Vesper. The swamp calls me the Demon Goddess. I never corrected them. It keeps the mosquitoes away.", "I am a priestess of the night, the mire and the long answer. Do not worry, I am only dramatic.", "Take me with you. I would like to see what the daylight does to people."], "chatter", "staff", "Swamp priestess", dict(weapon="staff", hit=5, everyMs=1100),
  perkOf(nightDmg=3), "Hits 3 damage harder after dark while she is with you.", dict(milestones=[dict(id="m1", task="Defeat Purslane", when=dict(flag="purslaneSlain"), say=["A goddess of green light beaten by a mortal. I will light a candle for her sister.", "Take this. It hums in the dark."], gift=dict(classes=["staff", "wand"]))]),
  dict(top="corset", shoulders="bare", sleeves="detached", skirt="long", legs="none", boots="tall", cloak="long", extras=["circlet", "gems"], col=dict(top="#2a1038", skirt="#3a1850", legs="#2a1038", boots="#1a0a20", cloak="#a02850", sleeves="#2a1038", trim="#c8a040"))),
 ("lasso_davidson", "Lasso Davidson", "human", "Human", "Captain of the Lion Watch", 38, "vg_gatehouse", L("male", "broad", "waves", "none", "mature", "confident", "armor", "sword", "none", "grounded", "cape", "#c8a040", "#8a2a2a", "#e0b090", "#e8b840"),
  ["Lasso Davidson, captain of the Lion Watch. They call me the Lion. I roar only when the soup is cold.", "My mane is real, my rank is earned and my dinner is overdue.", "A captain protects his own. Consider yourself my own."], "captain", "sword", "Lion captain", dict(weapon="sword", hit=7, everyMs=1100),
  perkOf(meleeDmg=1, defense=1), "Your melee hits for 1 more and you take 1 percent less damage while he is with you.", dict(milestones=[dict(id="m1", task="Defeat the Ape Tyrant", when=dict(flag="apeTyrantSlain"), say=["Beaten an ape in a leaf crown. I like the way you work.", "Take this. A lion keeps a spare."], gift=dict(classes=["sword", "greatsword"]))]), None),
 ("modi_spellwright", "Modi Spellwright", "human", "Human", "Master of Great Magic", 52, "lyceria_arcanum", L("male", "lean", "swept", "none", "mature", "calm", "robe", "staff", "none", "watchful", "cape", "#4a2a8a", "#e8c860", "#e0b8a0", "#c8c8d0"),
  ["Modi Spellwright, master of great magic. The magic is great. The paperwork is greater.", "I once turned a lecture into a bird. The students never recovered.", "I would like to see the world while I am still old enough to enjoy it and young enough to carry my own books."], "planner", "staff", "Arcanum master", dict(weapon="staff", hit=6, everyMs=1100),
  perkOf(xp_stewardship=15), "Earns 15 percent more Stewardship XP while he is with you.", dict(milestones=[dict(id="m1", task="Travel with a healer and an archer", when=dict(party=["healer", "archer"]), say=["Healer, archer and wizard. The oldest joke in the book, and it still works.", "A small spell in a bottle. Handle with respect."], gift=dict(classes=["staff", "wand"]))]), None),
 ("marina_duskwater", "Marina Duskwater", "human", "Human", "Night guide of the swamp", 27, "lm_lodge", L("female", "lean", "waves", "none", "angular", "calm", "custom", "dagger", "none", "watchful", "scarf", "#0e0e14", "#d8b040", "#e8d0c0", "#e8c868"),
  ["Marina Duskwater, night guide. I know every path in the swamp and every owl that disapproves of it.", "I walk when others sleep. The dark is a quiet friend.", "If you are traveling after sunset, I would be glad to come along. I see well in the dark. Not as well as I pretend."], "bard", "dagger", "Night guide", dict(weapon="dagger", hit=5, everyMs=900),
  perkOf(nightDmg=2, defense=1), "Hits 2 damage harder after dark and takes 1 percent less damage while she is with you.", dict(milestones=[dict(id="m1", task="Travel together for 3 days", when=dict(days=3), say=["Three days and three nights. You keep better hours than you let on.", "Take this. It shines in the dark."], gift=dict(classes=["dagger", "sword"]))]),
  dict(top="tunic", shoulders="covered", sleeves="short", skirt="mini", legs="thighhigh", boots="tall", cloak="short", extras=["choker", "pendant"], col=dict(top="#0e0e14", skirt="#0e0e14", legs="#16161e", boots="#0a0a10", cloak="#16161e", sleeves="#0e0e14", trim="#d8b040"))),
 ("lex_magnor", "Lex Magnor", "human", "Human", "Hero of the First Mark", 35, "ot_bluepier_strazhpost", L("male", "tall", "swept", "none", "angular", "confident", "armor", "sword", "none", "contrapposto", "cape", "#8a2a2a", "#e8c040", "#e0b090", "#d8a838"),
  ["Lex Magnor, the Great. Yes, they call me that. I do not stop them. It does wonders at the market.", "I have done great things, and I will tell you about all of them over a very long dinner.", "Lead on. I follow no one. Except you, on this occasion."], "captain", "sword", "The Great", dict(weapon="sword", hit=7, everyMs=1050),
  perkOf(meleeDmg=1, defense=1), "Your melee hits for 1 more and you take 1 percent less damage while he is with you.", dict(milestones=[dict(id="m1", task="Defeat Purslane", when=dict(flag="purslaneSlain"), say=["Defeated a goddess' sister. I will be telling this at dinner for a decade.", "Take this. A great man's sword."], gift=dict(classes=["sword", "greatsword"]))]), None),
 ("margi_cinderwheel", "Margi Cinderwheel", "human", "Human", "Spiral-flame forger", 34, "high_forge", L("female", "athletic", "ponytail", "none", "angular", "confident", "apron", "hammer", "none", "forward lean", "scarf", "#c8402a", "#e8a030", "#e0b090", "#d8402a"),
  ["Margi Cinderwheel. I forge with spiral flame. It burns hotter and wastes less. Do not touch it.", "My hair is red, my forge is redder and my temper is somewhere in the middle.", "Take me along. Half the world's metal is waiting for the right fire."], "smith", "hammer", "Spiral-flame forger", dict(weapon="hammer", hit=6, everyMs=1250),
  perkOf(xp_smithing=15), "Earns 15 percent more Smithing XP while she is with you.", dict(milestones=[dict(id="m1", task="Mine 20 rocks together", when=dict(mined=20), say=["Good ore, true and hungry for fire. I felt it hum.", "I made this while you were digging. Tell me it is lovely."], gift=dict(classes=["sword", "hammer", "axe"], odds=dict(ok=10, epic=50, super=40)))]), None),
 ("lau_truehand", "Lau Truehand", "human", "Human", "Squire, very loyal", 22, "oath_hall", L("female", "athletic", "bob", "none", "soft", "smile", "leather", "shield", "none", "grounded", "ribbon", "#6a4a2a", "#e8c878", "#f0d0b0", "#6a4a2a"),
  ["Lau Truehand, squire. Very loyal. It is on my sword belt. In small letters, so as not to boast.", "I carry the shield, I clean the armor and I never complain. Out loud.", "Take me with you. I promise to be useful. And early."], "captain", "sword", "Loyal squire", dict(weapon="sword", hit=4, everyMs=1000),
  perkOf(defense=2), "You take 2 percent less damage while she is with you.", dict(milestones=[dict(id="m1", task="Travel together for 3 days", when=dict(days=3), say=["Three days of loyalty and still no complaints. I am a little proud of that.", "I polished this for you. It is a good shield, if I say so."], gift=dict(classes=["sword", "shield"]))]), None),
 ("jake_goldsworth", "Jake Goldsworth", "human", "Human", "The great merchant", 41, "tir_spice_exchange", L("male", "athletic", "swept", "none", "mature", "smile", "coat", "satchel", "none", "grounded", "sash", "#c8a030", "#2a6a4a", "#d8a878", "#1a1418"),
  ["Jake Goldsworth, the Great Merchant. The title was a gift. I returned it, with interest.", "Everything has a price, and I know it. Mostly in advance.", "Hire me for the road and I will find you a bargain. Whether you want one or not."], "chatter", "dagger", "Merchant", dict(weapon="dagger", hit=4, everyMs=950),
  perkOf(xp_commerce=15, luckPct=2), "Earns 15 percent more Commerce XP and finds 2 percent better luck while he is with you.", dict(milestones=[dict(id="m1", task="See 3 towns together", when=dict(towns=3), say=["Three markets, three profits. The road is generous.", "A coin from my first sale. Keep it for luck."], gift=dict(gold=150))]), None),
 ("emma_wulff", "Emma Wulff", "human", "Werewolf", "Daughter of the Wulff clan", 21, "kingsreach_inn", L("female", "athletic", "waves", "none", "soft", "fierce", "custom", "dagger", "none", "forward lean", "scarf", "#8a6a4a", "#e0b43c", "#e8c0a0", "#8a8a98"),
  ["Emma Wulff. My family are werewolves, but it is a long story and I am hungry. Do you like the stew here? I love the stew here.", "You freed Luna and me from Lord Vexen. I will never forget the sound of that key. But our mother, Clara, is still trapped, deep under Yuhold in Deepstone. Please help us.", "I can fight, and I fight better under the moon. Take me with you if you want company."], "chatter", "dagger", "Werewolf daughter", dict(weapon="dagger", hit=5, everyMs=900),
  perkOf(nightDmg=2), "Hits 2 damage harder after dark while she is with you.", dict(milestones=[dict(id="m1", task="Free Clara Wulff", when=dict(flag="claraFreed"), say=["My mother is home. I will never be able to thank you enough. I will try every day.", "Take this. It is from the whole family."], gift=dict(classes=["dagger", "sword"], odds=dict(ok=10, epic=50, super=40)))]),
  dict(top="bodice", shoulders="bare", sleeves="none", skirt="mini", legs="none", boots="short", cloak="none", extras=["armlets", "pendant"], col=dict(top="#8a6a4a", skirt="#6a4a2a", legs="#8a6a4a", boots="#4a3220", cloak="#4a3220", sleeves="#8a6a4a", trim="#e0b43c"))),
 ("luna_wulff", "Luna Wulff", "human", "Werewolf", "Daughter of the Wulff clan", 19, "kingsreach_inn", L("female", "lean", "braid", "none", "soft", "smile", "custom", "bow", "none", "graceful", "ribbon", "#a89878", "#e0b43c", "#f0d0b8", "#c8c8d8"),
  ["Luna Wulff. I am the quiet one, which is funny, because my sister talks for both of us.", "You saved us from that cold cell, and I can breathe again. Our mother is still a prisoner, in a dark place under Deepstone. Can you save her too?", "I am the best shot in the clan, and I can see in the dark. Take me, and I will not miss."], "bard", "bow", "Werewolf archer", dict(weapon="bow", hit=5, everyMs=900),
  perkOf(rangedDmg=1, luckPct=2), "Your ranged hits do 1 more damage and your luck is 2 percent better while she is with you.", dict(milestones=[dict(id="m1", task="Free Clara Wulff", when=dict(flag="claraFreed"), say=["Mother is safe, and I can breathe again. Thank you for everything.", "I made you something. It is not very good, but I tried."], gift=dict(classes=["bow"]))]),
  dict(top="bodice", shoulders="bare", sleeves="detached", skirt="overskirt", legs="stockings", boots="short", cloak="short", extras=["flower", "pendant"], col=dict(top="#a89878", skirt="#8a7a5a", legs="#e8e0d0", boots="#5a4a32", cloak="#6a6a78", sleeves="#e8e0d0", trim="#e0b43c"))),
 ("clara_wulff", "Clara Wulff", "human", "Werewolf", "Mother of the Wulff clan", 45, "hd_inn", L("female", "athletic", "long", "none", "mature", "calm", "custom", "spear", "none", "grounded", "scarf", "#6a4a38", "#e0b43c", "#e8c0a0", "#9a9aa8"),
  ["Clara Wulff. Mother of two, protector of the clan and a very good cook. I will not say which of those is the hard one.", "I was taken by a vampire mage who talked about soup the whole time. I will never forget how patient you were.", "Take me with you, if you want an old wolf who still bites."], "captain", "spear", "Werewolf mother", dict(weapon="spear", hit=6, everyMs=1100),
  perkOf(defense=2, nightDmg=1), "You take 2 percent less damage and hit 1 harder after dark while she is with you.", dict(milestones=[dict(id="m1", task="Travel together for 3 days", when=dict(days=3), say=["Three days. You are a good traveler, and an excellent audience.", "My mother's brooch. I would like you to keep it."], gift=dict(gold=160))]),
  dict(top="robe", shoulders="covered", sleeves="long", skirt="long", legs="none", boots="short", cloak="short", extras=["pendant"], col=dict(top="#6a4a38", skirt="#5a3a28", legs="#6a4a38", boots="#3a2418", cloak="#4a3220", sleeves="#6a4a38", trim="#e0b43c"))),
 ("lisa_friedman", "Lisa Friedman", "human", "Human", "Court administrator of Yuhold", 28, "builders_hall", L("female", "lean", "long", "glasses", "soft", "calm", "coat", "scroll", "none", "watchful", "ribbon", "#2a5a8a", "#e8d8a0", "#f0d4bc", "#c8883a"),
  ["Lisa Friedman, court administrator. I keep the forge city's ledgers, and so far the ledgers have kept me.", "Nobody thinks of the clerk until the roof leaks. Then it is always the clerk.", "I would like to see how the rest of the world keeps its books. May I come?"], "planner", "staff", "Court administrator", dict(weapon="staff", hit=4, everyMs=1150),
  perkOf(xp_stewardship=15), "Earns 15 percent more Stewardship XP while she is with you.", dict(milestones=[dict(id="m1", task="See 3 towns together", when=dict(towns=3), say=["Three towns' worth of paperwork, and all of it fascinating.", "A very well-kept ledger. It is also a good paperweight."], gift=dict(gold=120))]), None),
 ("jean_light", "Jean Light", "human", "Human", "Lamp-keeper of Thalassor", 26, "tir_jewel_hall", L("female", "lean", "long", "circlet", "soft", "smile", "custom", "wand", "none", "graceful", "ribbon", "#f8f0c0", "#e8a030", "#f4dcc8", "#f4e8a0"),
  ["Jean Light, lamp-keeper. Every lighthouse on the coast has a little of my work in it, and a little of my bad jokes.", "I believe in lamps, tea and second chances, in that order.", "Take me with you. A dark road is just a road nobody has lit yet."], "bard", "wand", "Lamp-keeper", dict(weapon="wand", hit=4, everyMs=1100),
  perkOf(luckPct=3), "A warm light: 3 percent better luck while she is with you.", dict(milestones=[dict(id="m1", task="Reach the Kingdom of Wisdom's Sacred Forest", when=dict(places=["ws_forest"]), say=["A forest older than any lamp. I will remember it.", "A small lamp I made. It never goes out."], gift=dict(gold=130))]),
  dict(top="robe", shoulders="covered", sleeves="detached", skirt="overskirt", legs="stockings", boots="short", cloak="none", extras=["ribbon", "circlet"], col=dict(top="#f8f0c0", skirt="#f0e0a0", legs="#ffffff", boots="#8a6a3a", cloak="#2a4a32", sleeves="#f8f0c0", trim="#e8a030"))),
 ("bali_rose", "Bali Rose", "human", "Human", "Greatsword knight and swimmer", 24, "tavern", L("female", "athletic", "braid", "none", "angular", "smile", "armor", "sword", "left pauldron", "forward lean", "cape", "#3a62b8", "#c8d0e0", "#f0d0b0", "#f0d070"),
  ["Bali Rose! I love a big sword, I love the sea and I love a good argument with both. In that order. Maybe.", "If there is a lake, I am in it. If there is a sword, I am holding it. If there is cake, we have a deal.", "I am in Emberwell by day and Teahaven by night, with Becky, mostly. Take us, and we will make it fun."], "captain", "greatsword", "Greatsword knight", dict(weapon="greatsword", hit=8, everyMs=1250),
  perkOf(swordDmg=2, swimXpPct=5), "+2 damage with any sword and 5 percent more swimming XP while she is with you.", dict(milestones=[dict(id="m1", task="Swim together", when=dict(swim=1), say=["We swam! I felt like a dolphin. A well-armed dolphin.", "A little thing I found on the beach. It looks like you."], gift=dict(classes=["sword"]))]), None),
 ("becky_soma", "Becky Soma", "human", "Human", "Brawler and swimmer", 25, "tavern", L("female", "broad", "bob", "none", "soft", "smile", "custom", "none", "none", "forward lean", "scarf", "#c8322a", "#f4f0e8", "#a08e58", "#3a2418"),
  ["Becky Soma! I punch things. It is an honest living, and the things deserve it.", "I do not use a weapon. My fists are my weapon. And my elbows. And, once, a very sturdy ham.", "Bali and I swim every morning. Come along. You will lose, but happily."], "captain", "mystic_gauntlet", "Brawler", dict(weapon="mystic_gauntlet", hit=7, everyMs=800),
  perkOf(defense=2, unarmedDmg=3, swimXpPct=5), "You take 2 percent less damage, hit 3 harder with fists or glove weapons, and earn 5 percent more swimming XP while she is with you.", dict(milestones=[dict(id="m1", task="Swim together", when=dict(swim=1), say=["Swimming is just punching water. It never punches back. I like that.", "A spare pair of wraps. They have seen a lot of knuckles."], gift=dict(classes=["sword", "hammer"]))]),
  dict(top="tunic", shoulders="bare", sleeves="none", skirt="bloomers", legs="none", boots="short", cloak="none", extras=["bracers", "armlets"], col=dict(top="#c8322a", skirt="#c8322a", legs="#c8322a", boots="#c8322a", cloak="#c8322a", sleeves="#c8322a", trim="#f4f0e8"))),
]
# where (building door) each one stands; Bali and Becky keep a day and a night home
def free(bx, by, used):
    doors = [tuple(b["door"]) for b in W["buildings"]] + [(p["rect"][0], p["rect"][1] + p["rect"][3]) for p in LAND]; others = [(n["x"], n["y"]) for n in NJ["npcs"]] + [(c["x"], c["y"]) for c in W["chests"] + W.get("caches", [])] + [(t["x"], t["y"]) for t in TREAS["boxes"]] + list(used)
    for r in range(2, 18):
        for dx in range(-r, r + 1):
            for dy in range(-r, r + 1):
                if max(abs(dx), abs(dy)) != r: continue
                x, y = bx + dx, by + dy
                if not (0 <= y + N0 < len(rows) and 0 <= x < len(rows[0])) or rows[y + N0][x] not in ".,nj%": continue
                if any(b["x"] - 1 <= x <= b["x"] + b["w"] and b["y"] - 1 <= y <= b["y"] + b["h"] for b in W["buildings"]): continue
                if any(abs(x - a) < 2 and abs(y - c) < 2 for a, c in doors) or any(abs(x - a) < 3 and abs(y - c) < 3 for a, c in others): continue
                return x, y
    raise SystemExit(f"no free tile near {bx},{by}")
ids = {p[0] for p in P} | {"vesra_nightthorn", "vexen_crimsonveil"}
NJ["npcs"] = [n for n in NJ["npcs"] if n["id"] not in ids]; FJ["followers"] = [f for f in FJ["followers"] if f["id"] not in ids]
grp = CH["people"].setdefault("The 42, batch one (proposed)", []); used = []
for k, (pid, name, species, kin, role, age, home, Lk, lines, arch, weapon, label, extra, perk, perktxt, lf, costume) in enumerate(P):
    b = B[home]; bx, by = b["door"][0], b["door"][1] + 2; x, y = free(bx, by, used); used.append((x, y))
    npc = {"id": pid, "name": name, "x": x, "y": y, "cloak": Lk["primary"], "skin": Lk["skin"], "role": role, "where": b["name"], "lines": lines, "doing": [f"{role.split(' of ')[0]}, going about the day."], "proposed": True, "still": True,
        "bio": f"{kin}. {role}. PROPOSED character, DRAFT lines.", "likes": ["green_tea"], "tags": "original fantasy RPG the 42 character"}
    if pid == "clara_wulff": npc["needsFlag"] = "claraFreed"
    if pid in ("emma_wulff", "luna_wulff"): npc["needsFlag"] = "wulffSistersFreed"
    if pid in ("bali_rose", "becky_soma"):
        eb = B["tavern"]; tb = B["teahaven_teahouse"]
        if pid == "bali_rose": ex, ey = free(eb["door"][0], eb["door"][1] + 2, used); tx, ty = free(tb["door"][0], tb["door"][1] + 2, used); PAIR = (ex, ey, tx, ty)
        else: ex, ey = free(PAIR[0], PAIR[1] + 1, used); tx, ty = free(PAIR[2], PAIR[3] + 1, used)   # Becky stands right beside Bali, day and night
        used.append((ex, ey)); used.append((tx, ty))
        npc.update(x=ex, y=ey, where="Emberwell", sched=[{"from": 6, "to": 20, "x": ex, "y": ey, "where": "Emberwell"}, {"from": 20, "to": 6, "x": tx, "y": ty, "where": "Teahaven"}])
    NJ["npcs"].append(npc)
    r = rec(pid, name, age, 67000 + k, Lk); r["kingdom"] = "The 42"; r["variant"] = "exp1_the42_" + pid; r["species"] = "human"
    if costume: r["outfit"] = "custom"; r["costume"] = costume
    SJ["people"][pid] = r
    upsert(grp, {"name": name, "where": npc["where"], "who": f"{kin}. {role}, age {age}.", "unique": f"{role}. Perk: {perktxt}", "design": {"appearance": f"{Lk['hairstyle'].capitalize()} hair, {Lk['outfit']}.", "signature": Lk["prop"], "hook": "The 42."}, "setting": "The 42", "proposed": True}, "name")
    bk = BANKS[arch]; join = list(bk["join"]); join[0] = lines[0]; ex = dict(extra)
    fol = {"id": pid, "perk": perk, "perkText": perktxt, "role": "combat", "roleLabel": label, "weapon": weapon, "hit": 3, "everyMs": 1000, "join": join[0], "advice": [], "buffName": name.split()[0] + "'s Way",
        "buffText": perktxt, "talk": {"join": join, "kinship": bk["kin"], "romance": bk["rom"], "later": {"any": bk["lany"], "kinship": bk["lkin"], "romance": bk["lrom"]}}}
    fol.update({kk: ex[kk] for kk in ("weapon", "hit", "everyMs", "role", "heal") if kk in ex}); fol["life"] = lf; FJ["followers"].append(fol)
# Bali and Becky love the water
SW["chat"]["byId"]["bali_rose"] = ["Water! I knew it. A swimmer's heart never lies.", "A sword is a good friend on land. In the water I prefer to be unarmed and unbothered.", "Race you to the buoy. Do not look back. I will win."]
SW["chat"]["byId"]["becky_soma"] = ["Swimming is just punching the water in a very polite order.", "I would like it noted that I am winning. Quietly.", "If a fish gets in my way, we will have words."]
# Lord Vexen: a boss who exists only as a paper figure (his recipe lives with the people)
vexen_look = L("male", "tall", "swept", "none", "angular", "fierce", "formal_cloak", "none", "none", "contrapposto", "cape", "#2a0a14", "#c83a4a", "#e8e0e0", "#14101a")
vb = B["high_forge"]; vx0, vy0 = free(vb["door"][0], vb["door"][1] + 3, used); used.append((vx0, vy0))
NJ["npcs"].append({"id": "vexen_crimsonveil", "name": "Lord Vexen Crimsonveil", "x": vx0, "y": vy0, "cloak": "#2a0a14", "skin": "#e8e0e0", "role": "Vampire lord", "where": "The Voltguard Dungeon", "needsFlag": "vexenNeverShown", "lines": ["..."], "doing": ["Waiting in the dark."], "proposed": True, "bio": "A vampire lord who only appears as a boss. DRAFT.", "tags": "original fantasy RPG the 42 boss"})
r = rec("vexen_crimsonveil", "Lord Vexen Crimsonveil", 140, 67098, vexen_look); r["kingdom"] = "The 42"; r["variant"] = "exp1_the42_vexen"; r["species"] = "human"; r["outfit"] = "formal_cloak"; SJ["people"]["vexen_crimsonveil"] = r
upsert(grp, {"name": "Lord Vexen Crimsonveil", "where": "The Voltguard Dungeon", "who": "Vampire lord, age about 140.", "unique": "The boss of the Voltguard Dungeon; holds Emma and Luna Wulff.", "design": {"appearance": "Swept dark hair, a pale face and a crimson-lined court cloak.", "signature": "A long cloak", "hook": "The 42."}, "setting": "The 42", "proposed": True}, "name")
# Vesra Nightthorn: a boss who exists only as a paper figure (her recipe lives with the people; she never walks the world)
vb = B["lens_works"]; vx, vy = free(vb["door"][0], vb["door"][1] + 3, used); used.append((vx, vy))
NJ["npcs"].append({"id": "vesra_nightthorn", "name": "Vesra Nightthorn", "x": vx, "y": vy, "cloak": "#14101a", "skin": "#ecd8d8", "role": "Vampire mage", "where": "The Abyssal Dungeon", "needsFlag": "vesraNeverShown", "lines": ["..."], "doing": ["Waiting in the dark."], "proposed": True, "bio": "A vampire mage who only appears as a boss. DRAFT.", "tags": "original fantasy RPG the 42 boss"})
r = rec("vesra_nightthorn", "Vesra Nightthorn", 160, 67099, vesra_look); r["kingdom"] = "The 42"; r["variant"] = "exp1_the42_vesra"; r["species"] = "human"; r["outfit"] = "custom"
r["costume"] = dict(top="corset", shoulders="bare", sleeves="detached", skirt="long", legs="none", boots="tall", cloak="long", extras=["circlet", "gems"], col=dict(top="#16101c", skirt="#2a0e1a", legs="#16101c", boots="#10080c", cloak="#8a1228", sleeves="#16101c", trim="#c02840")); SJ["people"]["vesra_nightthorn"] = r
upsert(grp, {"name": "Vesra Nightthorn", "where": "The Abyssal Dungeon", "who": "Vampire mage, age about 160.", "unique": "The boss of the Abyssal Dungeon under Deepstone; holds Clara Wulff.", "design": {"appearance": "Long flowing black hair, a black and red gown, a red cloak.", "signature": "Purple arrows", "hook": "The 42."}, "setting": "The 42", "proposed": True}, "name")
# ================= the quest: The Wulff Mother =================
Q = "wulff_mother"; Q1 = "wulff_sisters"
for n in NJ["npcs"]:
    if n["id"] in ("emma_wulff", "luna_wulff"): n["quest"] = Q
    if n["id"] == "lasso_davidson": n["quest"] = Q1
quest1 = {"id": Q1, "title": "The Wulff Sisters", "giver": "lasso_davidson", "kind": "chain", "mapPin": True, "appearsWhen": [{"type": "discovered", "id": "voltgard"}], "hint": "Lasso Davidson at the Lightguard Gatehouse in Voltgard fears for Emma and Luna Wulff, two sisters he liked. A vampire lord took them to the Voltguard Dungeon, in the cliff north of Yuhold.",
  "done": [["Lasso Davidson", "The girls are safe. I am glad. They were the only two in this city who ever laughed at my jokes. Good work."]], "reward": {"gold": 500, "flags": {"wulffSistersDone": True}},
  "steps": [{"text": "Hear Lasso Davidson at the Lightguard Gatehouse in Voltgard.", "dialog": [["Lasso Davidson", "Emma and Luna Wulff used to buy lemon cakes by the gate every morning. They are good girls, both of them. I liked them. They have not been seen for a month."], ["Lasso Davidson", "A traveler says a vampire lord took two young women to a dungeon in the cliff north of Yuhold. Lord Vexen Crimsonveil. He keeps them in a large cell. I cannot leave my post. Will you go?"]]},
   {"text": "Find the Voltguard Dungeon, north of Yuhold, and defeat Lord Vexen.", "wait": {"flag": "vexenSlain"}, "mapTargets": [{"xy": [ENT_V[0], ENT_V[1] + 1], "name": "The Voltguard Dungeon"}], "again": [["Lasso Davidson", "The dungeon is in the cliff north of Yuhold. Vexen guards behind his cape, so wait for his guard to drop after a dash. He keeps the cell key on his belt."]]},
   {"text": "Open the large cell and free Emma and Luna Wulff.", "wait": {"flag": "wulffSistersFreed"}, "mapTargets": [{"xy": [ENT_V[0], ENT_V[1] + 1], "name": "The Voltguard Dungeon"}], "again": [["Lasso Davidson", "The key opens the cell at the back of the dungeon. They are waiting."]]},
   {"text": "Tell Lasso Davidson the sisters are safe.", "dialog": [["Lasso Davidson", "Safe, and probably hungry. If they are not with you, look for them at the Crowned Stag in Aldermark. That is where they said they would go."]]}]}
quest = {"id": Q, "title": "The Wulff Mother", "giver": "emma_wulff", "kind": "chain", "mapPin": True, "appearsWhen": [{"type": "flag", "id": "wulffSistersFreed"}], "hint": "Emma and Luna Wulff say their mother Clara is trapped too, in the Abyssal Dungeon in Deepstone, the dwarven town under Yuhold (Kingdom 4). A vampire mage guards her.",
  "done": [["Emma Wulff", "She is home. Thank you. I do not have the words, so here are the ones I have: you are family."]], "reward": {"gold": 600, "flags": {"wulffMotherDone": True}},
  "steps": [{"text": "Hear Emma and Luna Wulff's second plea.", "dialog": [["Emma Wulff", "Our mother, Clara, is held in a different place. We found it: Deepstone, the dwarven town in Hammerdeep under Yuhold. There is a dungeon in its west wall, the Abyssal Dungeon."], ["Luna Wulff", "A vampire mage keeps her in a large cell, and her dogs are black as ink. We cannot beat her. Please, will you help us once more?"]]},
   {"text": "Find the Abyssal Dungeon in Deepstone's west wall, and defeat Vesra Nightthorn.", "wait": {"flag": "vesraSlain"}, "mapTargets": [{"xy": [ENT_A[0], ENT_A[1] + 1], "name": "The Abyssal Dungeon"}], "again": [["Luna Wulff", "Deepstone is under Yuhold, through Hammerdeep. The dungeon door is in the west wall. She keeps the cell key on her belt, and she shoots purple arrows, so keep moving."]]},
   {"text": "Open the large cell and free Clara Wulff.", "wait": {"flag": "claraFreed"}, "mapTargets": [{"xy": [ENT_A[0], ENT_A[1] + 1], "name": "The Abyssal Dungeon"}], "again": [["Emma Wulff", "The key opens the cell at the back of the dungeon. Please hurry."]]},
   {"text": "Return to Emma and Luna Wulff.", "dialog": [["Luna Wulff", "Mother is safe. She is either at your side or resting at the inn in Deepstone. We will never forget this."]]}]}
QZ["quests"] = [q for q in QZ["quests"] if q["id"] not in (Q, Q1)] + [quest1, quest]
save("data/world.json", W); save("data/businesses.json", BZ); save("data/npcs.json", NJ); save("data/followers.json", FJ); save("data/quests.json", QZ); save("data/items.json", IJ); save("data/bosses.json", BS); save("data/swimming.json", SW); save("docs/lore/characters.json", CH, 2)
import copy
ak = copy.deepcopy(SJ["mobs"]["rot_hound"]); rc = ak["recipe"]; rc.update(name="Black Akita", variant="black_akita", primary="#12121a", accent="#9a50d8", shade="#0a0a10", hair="#0a0a10", seed=4260663901); rc["preset"]["preset_name"] = "base_combatant_fauna_black_akita"; SJ["mobs"]["black_akita"] = ak   # full black, purple eyes
txt = (R / "data/sprites.json").read_text(); a = txt.index('\n "people": '); b = txt.index('\n "mobs": '); c = txt.index('\n "animals": ')
(R / "data/sprites.json").write_text(txt[:a] + '\n "people": ' + json.dumps(SJ["people"], indent=1, ensure_ascii=False).replace("\n", "\n ") + "," + '\n "mobs": ' + json.dumps(SJ["mobs"], indent=1, ensure_ascii=False).replace("\n", "\n ") + "," + txt[c:])
print(f"The 42, batch one: {len(P)} people (+ Vesra), the Abyssal Dungeon, a quest, perks and schedules.")
