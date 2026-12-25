#!/usr/bin/env python3
"""v0.42.6 Deepstone Castle and the jeweler (DRAFT). Run AFTER build_deepstone.py. Idempotent.
A large buyable dwarven manor, a jeweler across the street (Ilsa Brightvein, proposed registry character), the fort pays rent from her trade, King Borin thanks you (her royal contract is extended),
and Ilsa gifts unique enchanted jewelry every few days (data/jeweler.json). Player text: no em dashes."""
import json, pathlib
R = pathlib.Path(__file__).resolve().parent.parent
load = lambda p: json.loads((R / p).read_text()); save = lambda p, o: (R / p).write_text(json.dumps(o, indent=1, ensure_ascii=False) + "\n")
W = load("data/world.json"); LJ = load("data/land.json"); NJ = load("data/npcs.json"); QZ = load("data/quests.json"); GJ = load("data/gear.json"); BZ = load("data/businesses.json"); CH = load("docs/lore/characters.json")
def upsert(lst, o, key="id"):
    for i, x in enumerate(lst):
        if x[key] == o[key]: lst[i] = o; return
    lst.append(o)
MX, MY, MW, MH = 174, 611, 12, 6          # the fort, south of the Gem Street road (y 608)
JX, JY, JW, JH = 177, 602, 5, 4           # the jeweler, north of the road, straight across from the fort door
# ---- the jeweler's shop: kind shop, buys gems at a good price
upsert(W["buildings"], {"id": "hd_jeweler", "name": "Brightvein Jewelers", "kind": "shop", "look": "velvet", "x": JX, "y": JY, "w": JW, "h": JH, "roof": "#9a6ac0", "door": [JX + JW // 2, JY + JH], "keeper": "Ilsa Brightvein",
    "lines": ["A small shop with a very big window, and a lot of light for a town that has never seen the sun.", "Ilsa Brightvein sets stones for the king's table and for anyone she likes. She likes people who buy the fort across the street."]})
BZ["shops"]["hd_jeweler"] = {"keeper": "Ilsa Brightvein", "greeting": "Cut stones, set stones, and a quiet street. I have the first two. The third is up to you.", "buys": ["cut_amethyst", "cut_emerald", "cut_sapphire", "cut_ruby", "cut_diamond", "pearl", "black_pearl"],
    "sells": [{"id": "buy_cut_amethyst", "name": "Cut amethyst", "price": 95, "give": {"cut_amethyst": 1}}, {"id": "buy_cut_emerald", "name": "Cut emerald", "price": 170, "give": {"cut_emerald": 1}}], "proposed": True}
save("data/world.json", W); save("data/businesses.json", BZ)
# ---- unique pieces: each keeps the enchantment it was made with
PIECES = [
 ("ilsa_emberheart_ring", "Emberheart Ring", "ring", "#e0602a", {"kind": "lifesteal", "base": 10, "step": 3}, {"damage": 1}, "A ring of dull red gold. It drinks a little of every blow you land, and gives it back."),
 ("ilsa_deepwater_pendant", "Deepwater Pendant", "jewelry", "#4a9ac0", {"kind": "resist", "base": 8, "step": 2}, {"waterResist": 20}, "A blue stone from the deep lake, set in silver. It turns a little of every hit aside, and keeps you steady in water."),
 ("ilsa_lanternstone_circlet", "Lanternstone Circlet", "crown", "#f0d060", {"kind": "luck", "base": 12, "step": 4}, {"light": 30}, "A slim circlet with a stone that holds light. Dark places look kinder, and so do drop tables."),
 ("ilsa_hammerheart_brooch", "Hammerheart Brooch", "neck", "#c0c8d0", {"kind": "thorns", "base": 20, "step": 5}, {"maxHp": 12}, "A brooch shaped like a small hammer. Whoever hurts you feels it a little, and you feel sturdier."),
 ("ilsa_veinglass_bracelet", "Veinglass Bracelet", "wrist", "#a060d0", {"kind": "stun", "base": 5, "step": 1}, {"speed": 6}, "A bracelet of purple glass threaded with silver. It can stun a foe on a hit, and your feet feel light."),
 ("ilsa_mendstone_ring", "Mendstone Ring", "ring", "#60c080", {"kind": "heal", "base": 2, "step": 1}, {"maxHp": 8}, "A green ring that mends a little on every hit. Ilsa made it for a miner who never came back for it."),
 ("ilsa_kings_thanks_pendant", "King's Thanks Pendant", "jewelry", "#e0b040", {"kind": "oathWard", "base": 15, "step": 5}, {"maxHp": 15, "damage": 1}, "Made from the king's own gold, cut for the one who kept his jeweler's contract. Take less damage from every foe."),
 ("ilsa_deepsong_ring", "Deepsong Ring", "ring", "#f0f0ff", {"kind": "sporeWard", "base": 30, "step": 5}, {"light": 20, "damage": 1}, "A pale ring that hums in the dark and keeps spore air and poison from biting so hard."),
]
for gid, name, slot, color, buff, stat, text in PIECES: upsert(GJ["gear"], {"id": gid, "name": name, "slot": slot, "tier": "super", "color": color, "stat": stat, "buff": buff, "unique": True, "blurb": text})
save("data/gear.json", GJ)
GIFT_LINES = {"ilsa_emberheart_ring": "Warm, is it not? I set it with a coal from the king's own hearth.", "ilsa_deepwater_pendant": "I fished the stone out of the deep lake myself. Rolf was jealous.", "ilsa_lanternstone_circlet": "For the long dark. I made it while thinking of you.",
 "ilsa_hammerheart_brooch": "The dwarves wear these on feast days. Pin it on and look fierce.", "ilsa_veinglass_bracelet": "A new technique. I broke four before this one held.", "ilsa_mendstone_ring": "It was for a miner. He owes me nothing now. Wear it well.",
 "ilsa_kings_thanks_pendant": "This one is not from me. It is from Borin, through me. It is the best thing I have ever made.", "ilsa_deepsong_ring": "It hums in the right key. I checked. Do not ask how many keys there are."}
save("data/jeweler.json", {"_note": "v0.42.6 (DRAFT): Ilsa Brightvein gifts these in order, one every `everyDays` days once the Deepstone Castle is yours and the king has thanked you. After the last she gives a purse of gold. Each piece carries its own enchantment (data/gear.json: buff, stat).",
    "npc": "ilsa_brightvein", "plot": "hd_deepstone_manor", "everyDays": 6, "afterAll": {"gold": 150}, "pieces": [{"gear": gid, "text": GIFT_LINES[gid]} for gid, *_ in PIECES]})
# ---- the fort: a prebuilt estate that pays rent from the jeweler across the street
upsert(LJ["blueprints"], {"id": "deepstone_manor", "name": "Deepstone Castle", "sizes": ["estate"], "level": 1, "roof": "#5a5a62", "look": "c_albania", "places": ["hammerdeep"], "income": 70,
    "blurb": "A large dwarven castle in the Albanian stone-tower style, whitewashed above a heavy cut-stone base, with narrow windows and a copper door. Whoever holds it is known as the Lord of Deepstone. Rest and sleep here, and shelter people you rescue. Ilsa Brightvein's jewelry trade across the street pays you rent every morning.", "stages": [{"name": "Finished house", "needs": {}, "xp": 0, "minutes": 0}]})
upsert(LJ["plots"], {"id": "hd_deepstone_manor", "name": "Deepstone Castle", "place": "hammerdeep", "rect": [MX, MY, MW, MH], "size": "estate", "price": 6400, "seller": "Ilsa Brightvein", "prebuilt": "deepstone_manor", "showBuilt": True, "onBuy": ["hdManorBought", "lordOfDeepstone"], "title": "Lord of Deepstone",
    "requires": {"flag": "hammerdeepOpen", "hint": "Deepstone must be open to you first."}, "blurb": "A large dwarven castle of whitewashed stone, across the street from Brightvein Jewelers. Ilsa Brightvein holds the lease and wants it lived in. It pays rent, the king will be pleased, and the deed makes you the Lord of Deepstone."})
save("data/land.json", LJ)
# ---- Ilsa Brightvein and the king's thanks
IL = {"id": "ilsa_brightvein", "name": "Ilsa Brightvein", "x": JX + JW // 2 + 1, "y": JY + JH + 3, "cloak": "#9a6ac0", "skin": "#e8c8b0", "role": "Dwarven jeweler", "where": "Brightvein Jewelers, Hammerdeep",
  "lines": ["Ilsa Brightvein. I set stones for the king's table, and I have never once lost one. Do not make me start.", "The window is large on purpose. A jeweler in a mountain has to make her own daylight.", "A good stone is the same as a good friend. It is patient, and it costs more than it should.", "The castle across the way belonged to Lord Brannoch Stonevale. He expelled the invaders, then died holding the hall against vampires. Dwarves still go quiet when they walk past it."],
  "bio": "Dwarven jeweler under the king's royal contract. Proposed character. DRAFT lines.", "likes": ["bread"], "quest": "ilsa_manor", "proposed": True, "tags": "original fantasy RPG Hammerdeep character",
  "stages": [
    {"if": ["hdJewelerSet"], "every": {"key": "ilsaGift", "days": 6}, "jeweler": True, "lines": ["You are back. Good. I have been working on something, and it came out better than I expected.", "Here. Wear it in good health. And come again, I never run dry of ideas."], "log": "Visited Ilsa Brightvein"}],
  }
upsert(NJ["npcs"], IL)
borin = next(n for n in NJ["npcs"] if n["id"] == "borin_deepstone")
borin["stages"] = [s for s in borin.get("stages", []) if s.get("set") != ["ilsaContractExtended"]] + [{"if": ["hdManorBought"], "unless": ["ilsaContractExtended"], "set": ["ilsaContractExtended"], "gold": 400, "standing": 1,
  "lines": ["Borin Deepstone peers at you over a stack of letters.", "So it is you who bought the Deepstone Castle. Then you are the Lord of Deepstone, the first since Brannoch Stonevale fell. Ilsa came to me in tears of joy, which is rare for a dwarf and a jeweler.", "Her royal contract was ending this winter. A lived-in street keeps her shop alive, and I could not ask a better neighbor for her. I have extended her contract. The deep thanks you.", "Take this. It is not payment. It is a king being embarrassed that he did not think of it himself."], "toast": "The king thanks you", "log": "King Borin thanked me for buying Deepstone Castle"}]
save("data/npcs.json", NJ)
# ---- the quest: ask, buy, the king's thanks, then the gifts begin
Q = {"id": "ilsa_manor", "title": "The Street of Stones", "giver": "ilsa_brightvein", "kind": "chain", "mapPin": True, "appearsWhen": [{"type": "flag", "id": "hammerdeepOpen"}], "hint": "Ilsa Brightvein, the dwarven jeweler in Deepstone, wants you to buy the empty manor across the street.",
  "done": [["Ilsa Brightvein", "Now it is a proper street. Come by whenever you like. I never run out of ideas, and I will not let you leave empty-handed."]], "reward": {"gold": 0, "flags": {"hdJewelerSet": True}},
  "steps": [
   {"text": "Hear Ilsa Brightvein out, at Brightvein Jewelers.", "dialog": [["Ilsa Brightvein", "That manor across the street has been empty for years. A street without neighbors is a street without customers. My royal contract with King Borin ends this winter, and he will not renew it for a quiet street."], ["Ilsa Brightvein", "You look like someone with gold and good taste. Buy the Deepstone Castle, live in it, or do not, I do not mind. It pays you rent from my trade every morning, and I will make something for you now and then. You will like it."]]},
   {"text": "Buy the Deepstone Castle across the street.", "wait": {"flag": "hdManorBought"}, "mapTargets": [{"xy": [MX + MW // 2, MY + MH + 1], "name": "Deepstone Castle"}], "again": [["Ilsa Brightvein", "The fort is just across the street. The deed is there, and I am told it takes six thousand four hundred gold. A great deal. A fair deal."]]},
   {"text": "King Borin wants to thank you. Visit him in the Deepstone Hall.", "wait": {"flag": "ilsaContractExtended"}, "mapTargets": [{"npc": "borin_deepstone"}], "again": [["Ilsa Brightvein", "Go and see Borin. He will thank you, and he will pretend it was his idea."]]},
   {"text": "Tell Ilsa the news.", "dialog": [["Ilsa Brightvein", "He extended my contract? Ten years? Oh. Oh, that is good."], ["Ilsa Brightvein", "You should know whose castle you hold. The last Lord of Deepstone was Brannoch Stonevale. He drove off the invaders who came down the stair in my grandmother's time, and he held the gate for a whole winter."], ["Ilsa Brightvein", "Then the vampires came, pale things out of the dark under the old mines. Brannoch stood in the great hall and fought them until the doors held. He did not walk out of it. The castle has been empty ever since, and the title with it."], ["Ilsa Brightvein", "Now it is yours, and so is his name, Lord of Deepstone. Wear it better than the king's ministers wear theirs. Wait there, I have something for you."]]}]}
upsert(QZ["quests"], Q); save("data/quests.json", QZ)
grp = CH["people"].setdefault("Deepstone (proposed)", [])
upsert(grp, {"name": "Ilsa Brightvein", "where": "Brightvein Jewelers, Deepstone, Hammerdeep", "who": "Dwarven jeweler, age about 70 (a young woman for a dwarf).", "unique": "Holds the royal jeweler's contract with King Borin. Gifts unique enchanted jewelry.", "design": {"appearance": "A small, bright-eyed dwarven woman in a violet apron, with a jeweler's loupe on a chain.", "signature": "Gem loupe", "hook": "The fort across the street."}, "setting": "Hammerdeep", "proposed": True}, "name")
(R / "docs/lore/characters.json").write_text(json.dumps(CH, indent=1, ensure_ascii=False) + "\n")
print("Deepstone Castle and Ilsa Brightvein built.")
# ---- Ilsa's V9 recipe, built from Gilda's dwarven base
import copy
txt = (R / "data/sprites.json").read_text(); SJ = json.loads(txt)
r = copy.deepcopy(SJ["people"]["gilda_deepstone"]); r.update(name="Ilsa Brightvein", variant="exp1_hammerdeep_ilsa_brightvein", seed=26777, gender="female", body="lean", hairstyle="braid", headwear="glasses", face="soft", expression="smile", outfit="apron" if False else r.get("outfit"),
    primary="#9a6ac0", accent="#f0d060", shade="#3a2a52", skin="#e8c8b0", hair="#6a3a22", age=70, kingdom="Yuhold (Hammerdeep)")
r["prop"] = "none"; r["asymmetry"] = "none"; SJ["people"]["ilsa_brightvein"] = r
a = txt.index('\n "people": '); b = txt.index('\n "mobs": ')
(R / "data/sprites.json").write_text(txt[:a] + '\n "people": ' + json.dumps(SJ["people"], indent=1, ensure_ascii=False).replace("\n", "\n ") + "," + txt[b:])
print("Ilsa recipe added.")
