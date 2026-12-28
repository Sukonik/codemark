#!/usr/bin/env python3
"""v0.46.30 Gold, Blood and Honor (DRAFT). Run AFTER build_markmel_champions.py. Idempotent.
House Goldleaf (Knight Ona, Merchant Pri; Goldwick) and House Ivycourt (Baronesses Cana and Romina; Silverbrook) get their estates on the sites reserved in v0.46.23, a trade road joins them, and a Disputed Estate lies between.
A four-chapter questline (An Unwelcome Invitation, A Disputed Estate, The Ladies' Challenge, The Four Claims) ends in one of four outcomes (favor Goldleaf, favor Ivycourt, reconcile them, or buy the estate yourself); neither house is the villain.
Romina and Ona become recruitable after the Ladies' Challenge whatever you chose. Nothing starts the war or reveals The Curtain. Names are Nate's and Ari's. Lore is DRAFT. Player text: no em dashes. Art stays on V9."""
import json, pathlib, copy, sys, collections
R = pathlib.Path(__file__).resolve().parent.parent
sys.path.insert(0, str(R / "tools"))
from houses_followers import L as LINES
load = lambda p: json.loads((R / p).read_text()); save = lambda p, o, ind=1: (R / p).write_text(json.dumps(o, indent=ind, ensure_ascii=False) + "\n")
def upsert(lst, o, key="id"):
    for i, x in enumerate(lst):
        if x.get(key) == o[key]: lst[i] = o; return
    lst.append(o)
WJ = load("data/world.json"); PJ = load("data/platinum.json"); NJ = load("data/npcs.json"); QZ = load("data/quests.json"); FJ = load("data/followers.json"); LJ = load("data/land.json"); MJ = load("data/worldmap.json"); SP = load("data/sprites.json"); CJ = load("docs/lore/characters.json"); HS = load("data/k10houses.json"); RY = load("data/royal.json")
NPC = lambda i: next(n for n in NJ["npcs"] if n["id"] == i)
rows = [list(r) for r in WJ["rows"]]; TREES = set(WJ["treeChars"])
def put(sid, x, y, **kw): upsert(PJ["signs"], {"id": sid, "x": x, "y": y, **kw})
def say(sp, *ls): return [[sp, l] for l in ls]
def stage(npc, st):
    n = NPC(npc); key = lambda s: (tuple(s.get("atQuest", [])), tuple(s.get("if", [])), tuple(s.get("unless", [])), bool(s.get("choices")))
    n["stages"] = [s for s in n.get("stages", []) if key(s) != key(st)] + [st]
# ================= 1. the three estates (the sites reserved in v0.46.23) and the trade road =================
SITES = {s["id"]: s["rect"] for s in HS["sites"]}
IV, GL, DE = SITES["ivycourt_manor"], SITES["goldleaf_estate"], SITES["disputed_estate"]
def clear(r, keepx=()):
    for y in range(r[1], r[3] + 1):
        for x in range(r[0], r[2] + 1):
            if rows[y][x] in TREES or rows[y][x] in ",": rows[y][x] = "."
for r in (IV, GL, DE): clear(r)
def footprint(x, y, w, h):
    for yy in range(y - 1, y + h + 1):
        for xx in range(x - 1, x + w + 1):
            assert rows[yy][xx] in ".,:" or rows[yy][xx] in TREES, (x, y, xx, yy, rows[yy][xx]); rows[yy][xx] = "."
def bld(bid, nm, x, y, w, h, look, roof, door, keeper, lines):
    footprint(x, y, w, h); upsert(WJ["buildings"], {"id": bid, "name": nm, "kind": "hall", "look": look, "x": x, "y": y, "w": w, "h": h, "roof": roof, "door": list(door), "keeper": keeper, "lines": lines})
bld("ivy_manor", "Ivycourt Manor", 659, 810, 11, 6, "lodge", "#2a6a4a", (664, 816), "Romina Ivycourt", ["Ivycourt Manor, a long green-roofed house with a clipped hedge and a family crest of ivy over a gold ring. The windows are always polished.", "The Ivycourts have held this land for nine generations, and the portraits in the hall will tell you so at length."])
bld("ivy_council", "The Ivycourt Council Chamber", 672, 810, 6, 4, "wardhall", "#3a5a4a", (674, 814), "Cana Ivycourt", ["A small council chamber where House Ivycourt hears petitions from the Silverbrook craft guilds. The long table is oak and the chairs are not comfortable on purpose.", "A framed map of the district hangs on the wall, with the Disputed Estate outlined in two colors of ink."])
bld("ivy_servants", "Ivycourt Servants' Quarters", 659, 820, 7, 4, "longhouse", "#5a6a4a", (662, 824), "Nobody", ["The servants' quarters of Ivycourt Manor. A row of narrow beds, a kitchen garden and a cat that is not supposed to be indoors.", "The household is loyal and underpaid by merchant standards, and says so only to each other."])
bld("ivy_guardhouse", "Ivycourt Guard House", 669, 820, 5, 4, "fort", "#4a5a5a", (671, 824), "Nobody", ["The manor guard house. Six private guards in green coats, a rack of halberds and a very good kettle.", "They are polite to everyone and gloomy about merchants."])
bld("gold_house", "Goldleaf Estate House", 548, 804, 10, 5, "redhall", "#8a6a2a", (552, 809), "Pri Goldleaf", ["The Goldleaf Estate house, new gold paint and an old red tile roof. A ledger lies open by the door and a bowl of apples sits on every windowsill.", "Pri Goldleaf built this house from the income of three trees. She likes to remind visitors of the three trees."])
bld("gold_warehouse", "Goldleaf Warehouse", 560, 804, 8, 4, "dockshed", "#6a5a3a", (563, 808), "Nobody", ["The Goldleaf warehouse, stacked with barrels of cider, crates of apples and sacks of dried pears. A chalk board lists what leaves for Goldwick each morning.", "The padlocks are new and well oiled. Ona's doing."])
bld("gold_stalls", "Goldleaf Market Stalls", 548, 813, 8, 3, "leanto", "#aa7a3a", (551, 816), "Pri Goldleaf", ["Merchant stalls under striped awnings: apples, pears, pressed cider and small pots of honey. A price board hangs from every post.", "Everything is priced fairly and written down twice."])
for (x0, y0, x1, y1) in ((558, 811, 569, 819),):   # the orchard: rows of apple trees with a lane between each row
    for y in range(y0, y1 + 1, 2):
        for x in range(x0, x1 + 1, 2): rows[y][x] = "c"
for y in range(817, 821):
    for x in range(545, 554): rows[y][x] = "."
# the Disputed Estate: a farmhouse, a pond, a vineyard, fields and the trade road
bld("disputed_farmhouse", "The Disputed Farmhouse", 603, 810, 8, 5, "lodge", "#6a6a5a", (606, 815), "Nobody", ["The farmhouse of the Disputed Estate, grey stone with a green-streaked roof. Somebody keeps the shutters oiled, so it is not abandoned, only unclaimed.", "Over the door a carved lintel shows a leaf and a gold coin. Both the Goldleaves and the Ivycourts have said that it is theirs."])
for y in range(820, 824):
    for x in range(617, 622): rows[y][x] = "~"
for y in range(819, 825):
    for x in range(616, 623):
        if rows[y][x] == ".": rows[y][x] = "n"
for y in range(811, 818, 2):
    for x in range(612, 625, 2): rows[y][x] = "\u03c9"       # the vineyard: vines in rows
for y in range(824, 826, 2):
    for x in range(604, 614, 2): rows[y][x] = "\u03be"       # a field of cabbages
for y in range(809, 817):
    for x in range(629, 637): rows[y][x] = "."       # open ground for the plot
# the roads: Goldwick to the Goldleaf Estate to the Disputed Estate to Ivycourt Manor to Silverbrook (BFS paths around rock and water)
def road(a, b):
    q = collections.deque([a]); prev = {a: None}
    while q:
        x, y = q.popleft()
        if (x, y) == b: break
        for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            nx, ny = x + dx, y + dy
            if (nx, ny) not in prev and 530 <= nx <= 700 and 790 <= ny <= 830 and rows[ny][nx] not in "~HQRn": prev[(nx, ny)] = (x, y); q.append((nx, ny))
    p = b
    while p: 
        if rows[p[1]][p[0]] in ".,nZc\u03c9\u03be" or rows[p[1]][p[0]] in TREES: rows[p[1]][p[0]] = ":"
        p = prev[p]
road((550, 800), (550, 810)); road((552, 810), (552, 811)); road((560, 810), (572, 816)); road((572, 816), (599, 816)); road((605, 816), (606, 817)); road((600, 816), (627, 816)); road((627, 816), (654, 818)); road((654, 818), (667, 818)); road((667, 818), (667, 817)); road((664, 817), (664, 817)); road((682, 818), (690, 818))
for yy in range(808, 812):
    for xx in range(672, 678): pass
# ================= 2. people: Ona, Romina, a notary and two residents (all proposed) =================
chk = lambda nm: not any(n["name"] == nm for n in NJ["npcs"])
for nm in ("Ona Goldleaf", "Romina Ivycourt"): pass
def person(pid, nm, x, y, role, where, gender, age, hair, hc, outfit, prop, prim, acc, skin, body, face, expr, iris, lines, species="human", base="lian_quill"):
    NJ["npcs"] = [n for n in NJ["npcs"] if n["id"] != pid]
    NJ["npcs"].append({"id": pid, "name": nm, "x": x, "y": y, "cloak": prim, "skin": skin, "role": role, "where": where, "proposed": True, "still": True, "bio": role + ". PROPOSED character, DRAFT lines.", "likes": ["green_tea"], "tags": "original fantasy RPG Kingdom 10 Central Territories", "lines": lines})
    r = copy.deepcopy(SP["people"][base]); used = {q.get("seed") for q in SP["people"].values() if q.get("name") != nm}
    r.update(name=nm, variant="k10_" + pid, seed=next(s for s in range(58900, 10 ** 6) if s not in used), gender=gender, species=species, hairstyle=hair, hair=hc, headwear="none", body=body, face=face, expression=expr, outfit=outfit, prop=prop, primary=prim, accent=acc, skin=skin, age=age, iris=iris, kingdom="Kingdom 10"); r["preset"]["preset_name"] = "game_" + pid; SP["people"][pid] = r
    upsert(CJ["people"].setdefault("Kingdom 10 (proposed)", []), {"name": nm, "where": where, "who": role + ".", "unique": "A person of the Central Territories.", "design": {"appearance": "See sprite recipe.", "signature": "Their own manner", "hook": "Gold, Blood and Honor"}, "setting": "Kingdom 10", "proposed": True}, "name")
for pid, sur in (("hollis_sealwright", "Sealwright"), ("perrin_vinecrest", "Vinecrest"), ("ada_hollowell", "Hollowell")): assert not any(n["name"].split()[-1] == sur and n["id"] != pid for n in NJ["npcs"]), sur
person("ona_goldleaf", "Ona Goldleaf", 549, 819, "Knight of House Goldleaf", "Goldleaf Estate, Central Territories", "female", 28, "braid", "#e8c868", "silverknight", "sword", "#2a4aa8", "#c8d0e0", "#e4b48c", "athletic", "angular", "confident", "#6a6ac8", LINES["ona_goldleaf"]["npc"])
person("romina_ivycourt", "Romina Ivycourt", 666, 819, "Baroness of House Ivycourt", "Ivycourt Manor, Central Territories", "female", 29, "ponytail", "#8a3a22", "leather", "sword", "#2a2a30", "#c8283a", "#e4b48c", "athletic", "angular", "smirk", "#a8742a", LINES["romina_ivycourt"]["npc"])
person("hollis_sealwright", "Hollis Sealwright", 607, 817, "Notary of the Central Territories", "The Disputed Estate", "male", 51, "swept", "#8a8a92", "formal_scholar", "scroll", "#5a4a3a", "#e8d8a0", "#d8a878", "lean", "mature", "calm", "#3a2418", ["Hollis Sealwright, Notary of the Central Territories. I record who owns what, and I record it twice.", "Two houses and one estate. I have been asked to settle it at least a dozen times, and I have declined every time. I prefer to be asked by someone fair.", "If you want a deed read honestly, bring it to me. If you want it read in your favor, bring it to the other notary. There is not one."])
person("perrin_vinecrest", "Perrin Vinecrest", 619, 814, "Vintner of the Disputed Estate", "The Disputed Estate", "male", 47, "buzz", "#6a4a2a", "apron", "herb", "#5a3a5a", "#d8b8d8", "#c89468", "broad", "mature", "smile", "#3a2418", ["Perrin Vinecrest. I tend the vines on the Disputed Estate, whoever owns it. A vine does not read deeds.", "The grapes do not care for houses and crests. They care for rain and for someone who loves them. I do both.", "Nobody has told me whom to sell the wine to, so I sell it to whoever is thirsty."])
person("ada_hollowell", "Ada Hollowell", 610, 821, "Farmer of the Disputed Estate", "The Disputed Estate", "female", 58, "buns", "#c8c8cc", "pasture", "basket", "#6a7a4a", "#e8d8a0", "#e0b898", "lean", "mature", "calm", "#3a2418", ["Ada Hollowell. I farm the cabbages on the Disputed Estate, and my mother farmed them before me.", "My family worked this land when the old baroness was alive. We never signed anything. Nobody asked us to.", "If you are here about the deeds, I have an old tin box. It is under the farmhouse floor, and it is not nobody's business."], base="reno_cutman")
# Cana and Pri keep their ids and follower data; their looks follow the new references (platinum bob with a side braid and emerald; golden hair with rose ends, ivory and navy)
SP["people"]["cana_ivycourt"].update(hairstyle="bob", hair="#e8dcb0", iris="#4a7ab8", outfit="formal_jade", primary="#2f7a5a", accent="#d8b858", shade="#14141a", skin="#e4b48c", body="lean", face="mature", age=33)
SP["people"]["pri_goldleaf"].update(hairstyle="long", hair="#e8c868", hairStreak="#e89aa8", iris="#4a8a5a", outfit="tunic", primary="#2a3a6a", accent="#f4f0e8", shade="#1a1a2a", skin="#d8a878", body="lean", face="soft", age=31)
NPC("cana_ivycourt")["role"] = "Baroness of House Ivycourt and noble diplomat of the Markmel court"; NPC("pri_goldleaf")["role"] = "Orchard merchant, entrepreneur and estate owner of House Goldleaf"
# Cana keeps Markmel by day; once the houses' business opens she spends her evenings at the Manor
NPC("cana_ivycourt")["sched"] = [{"from": 6, "to": 16, "x": 420, "y": 732, "where": "Markmel City, Markmel Kingdom"}, {"from": 16, "to": 6, "x": 668, "y": 819, "where": "Ivycourt Manor, Silverbrook", "needFlag": "gbhOpen"}]
NPC("cana_ivycourt")["sched"][0]["needFlag"] = "gbhOpen"
# ================= 3. followers: Romina and Ona (after the Ladies' Challenge, whatever you chose) =================
def f(pid, label, weapon, hit, ms, perk, perktext, buff, buffx):
    d = LINES[pid]; first = pid.split("_")[0].capitalize()
    upsert(FJ["followers"], {"id": pid, "needsFlag": "challengeResolved", "needsWhy": "Finish the Ladies' Challenge first (Gold, Blood and Honor)", "perk": perk, "perkText": f"{first} {perktext}", "role": "combat", "roleLabel": label, "weapon": weapon, "hit": hit, "everyMs": ms, "join": d["join"][0], "advice": [], "buffName": buff, "buffText": f"{first} {buffx}",
        "talk": {"join": d["join"], "kinship": d["kin"], "romance": d["rom"], "later": {"any": d["later"], "kinship": d["later_kin"], "romance": d["later_rom"]}}})
f("romina_ivycourt", "Agile noble warrior", "sword", 7, 780, {"meleeDmg": 2, "defense": 1}, "hits 2 harder in melee and takes 1 less damage. She loves a counterattack.", "Ruby Counter", "answers every blow with a quicker one.")
f("ona_goldleaf", "Heavy swordswoman and knight", "sword", 7, 880, {"swordDmg": 2, "defense": 3}, "hits 2 harder with a sword and takes 3 less damage.", "A Knight's Guard", "stands in front and guards the party with her longsword.")
FJ["pairs"] = [p for p in FJ["pairs"] if not ({p["a"], p["b"]} in ({"romina_ivycourt", "ona_goldleaf"}, {"pri_goldleaf", "cana_ivycourt"}))] + [
  {"a": "romina_ivycourt", "b": "ona_goldleaf", "talks": [[["Romina", "Does your armor ever come off, Ona?"], ["Ona", "Does your mouth ever close, Romina?"], ["Romina", "Only for tournaments."]], [["Ona", "You are standing in my lane."], ["Romina", "It is a wide lane."], ["Ona", "It has a sword in it."]]]},
  {"a": "pri_goldleaf", "b": "cana_ivycourt", "talks": [[["Pri", "Cana has inherited three estates. I am working on my fourth."], ["Cana", "She counts them every morning."], ["Pri", "Somebody has to."]], [["Cana", "Technically, this is how they negotiate."], ["Pri", "Ladies, we are meant to be negotiating."], ["Cana", "We are. Out loud."]]]}]
# ================= 4. the questline, in four chapters =================
G_ = "gold_blood_honor"
def st(text, flag=None, targets=None, again=None, dialog=None):
    s = {"text": text}
    if dialog: s["dialog"] = dialog
    if flag: s["wait"] = {"flag": flag}; s["mapTargets"] = targets; s["again"] = again
    return s
upsert(QZ["quests"], {"id": G_, "title": "Gold, Blood and Honor", "giver": "pri_goldleaf", "kind": "chain", "mapPin": True, "appearsWhen": [{"type": "discovered", "id": "goldwick"}],
 "hint": "Pri Goldleaf and her sister Ona have been invited to Ivycourt Manor, and they would like a fair witness.", "done": [["Pri Goldleaf", "Whatever the deed says, the Territories have seen what you did. I think that matters more. Come and see us at the estate, any time."]],
 "reward": {"gold": 0, "flags": {"housesAftermath": True}},
 "steps": [
  st("Chapter I, An Unwelcome Invitation: hear Pri and Ona out at the Goldwick Exchange.", dialog=say("Pri Goldleaf", "You are the one Ray Mercer speaks of? Good. Come in. Ona and I have a problem, and we would like a fair witness.") + say("Ona Goldleaf", "Pri, she is not here to be recruited. Not yet.") + say("Pri Goldleaf", "Cana Ivycourt has invited us to Ivycourt Manor. She proposes a commercial agreement that would give her family a great deal of influence over our business. I find the terms unreasonable.") + say("Ona Goldleaf", "I find them insulting. It is the aristocracy undermining us again, in a very good hat.") + say("Pri Goldleaf", "Go to the Manor and hear them. Tell us what you think. Start with Romina, the one who manages the gate. She will not make you wait.")),
  st("Chapter I: hear Romina Ivycourt at Ivycourt Manor.", "gbhInvite", [{"npc": "romina_ivycourt"}], say("Pri Goldleaf", "Ivycourt Manor is outside Silverbrook, on the green-roofed hill. Romina keeps the gate.")),
  st("Chapter I: hear Baroness Cana Ivycourt (Markmel by day, the Manor in the evening).", "gbhCana", [{"npc": "cana_ivycourt"}], say("Pri Goldleaf", "Cana divides her time between Markmel City and the Manor. She is at the Manor in the evenings.")),
  st("Chapter II, A Disputed Estate: speak to the vintner Perrin Vinecrest and the farmer Ada Hollowell.", "dpResidents", [{"npc": "perrin_vinecrest"}, {"npc": "ada_hollowell"}], say("Ona Goldleaf", "The Disputed Estate lies between our land and theirs. Two people work it. Ask them what they have seen.")),
  st("Chapter II: find the proof (three clues at the estate, or Ray Mercer's help in Markmel).", "deedProof", [{"xy": [606, 816], "name": "The Disputed Farmhouse"}], say("Ona Goldleaf", "Look at the boundary stone, the well and the lintel. Or ask Ray Mercer, if he is in Markmel. He knows how to read an old deed.")),
  st("Chapter III, The Ladies' Challenge: Romina has challenged Ona. Hear her out at Ivycourt Manor.", "challengeResolved", [{"npc": "romina_ivycourt"}], say("Pri Goldleaf", "Romina has challenged Ona to a duel over the estate. Please do not let my sister be killed, and please do not let her kill anyone.")),
  st("Chapter IV, The Four Claims: decide the estate with Notary Hollis Sealwright at the Disputed Farmhouse.", "disputeResolved", [{"npc": "hollis_sealwright"}], say("Hollis Sealwright", "I will read the deed aloud and record whatever you decide. I will do it twice, as is my habit.")),
  st("Hear what the houses make of it.", dialog=say("Pri Goldleaf", "Whatever the deed says, you were fair to both of us. Ona will tell you the same, though more gruffly.") + say("Ona Goldleaf", "I would stand beside you in a fight. That is the best compliment I know."))]})
NPC("pri_goldleaf")["quest"] = G_
stage("romina_ivycourt", {"atQuest": [G_, 1], "set": ["gbhInvite", "gbhOpen"], "lines": say("Romina Ivycourt", "The Goldleaf mouse and her tin knight sent a witness. Welcome to Ivycourt Manor. I am Romina, the cousin who is allowed to be rude.", "Cana's proposal is simple. A partnership. House Ivycourt provides land and a seal, House Goldleaf provides apples. In ten years the apples are ours and the seal is theirs. I think it is rather clever. I also think I would not sign it.", "Speak to Cana, in the evening. She will say it better. She will say it worse, too.")})
stage("cana_ivycourt", {"atQuest": [G_, 2], "set": ["gbhCana"], "lines": say("Cana Ivycourt", "You are Pri's witness. Please sit. I find that having enough gold to purchase an estate does not mean one knows how to govern it.", "The Disputed Estate has been Ivycourt land since my grandmother's time. A merchant's receipts do not outweigh a century of tenancy. I propose that the Goldleaves farm it under our seal, for a fair share. Is that so unreasonable?", "Go and look at the estate yourself. I am confident the records will say what I said.")})
stage("perrin_vinecrest", {"atQuest": [G_, 3], "if": ["dpAda"], "set": ["dpPerrin", "dpResidents"], "lines": say("Perrin Vinecrest", "Ada told you, then. Good. Both houses say they own it. In twenty years, I have paid rent to neither. Read the tin box.")})
stage("ada_hollowell", {"atQuest": [G_, 3], "if": ["dpPerrin"], "set": ["dpAda", "dpResidents"], "lines": say("Ada Hollowell", "Perrin said the same? Good. My mother told me the land was a gift to the family that worked it, with a document that was never recorded. Read the tin box.")})
stage("perrin_vinecrest", {"atQuest": [G_, 3], "set": ["dpPerrin"], "lines": say("Perrin Vinecrest", "Both houses say they own it. In twenty years, I have paid rent to neither. The old baroness took a handshake and a cask of wine each autumn.", "Ask Ada. Her family worked the fields before mine.")})
stage("ada_hollowell", {"atQuest": [G_, 3], "set": ["dpAda"], "lines": say("Ada Hollowell", "My mother told me the land was a gift to the family that worked it. A gift, not a loan. There was a document, but it was never recorded.", "It is in a tin box under the farmhouse floor, if the damp has not eaten it. I have never had the heart to read it. You do it.")})
for sid, (dx, dy), title, need, setf, lines in (
  ("sign_gbh_stone", (601, 812), "The boundary stone", "dpResidents", "dpClue1", ["A grey boundary stone with two sets of marks cut into it: a leaf for Goldleaf and an ivy sprig for Ivycourt. The ivy is newer, cut over a smoother patch where something older was chiseled off.", "Under the ivy, a pair of faint initials: M.G."]),
  ("sign_gbh_well", (615, 813), "The well plaque", "dpClue1", "dpClue2", ["A bronze plaque bolted to the old well: Dug in the year of the long frost by the family of Hollowell, at the charge of the late Baroness M. Ivycourt and the late Alder Goldleaf, in equal share.", "Both names. In equal share. Nobody mentioned this when the dispute began."]),
  ("sign_gbh_lintel", (606, 816), "The farmhouse lintel and the tin box", "dpClue2", "deedProof", ["Under the farmhouse floor, a tin box: a deed signed by both the late Baroness and the late Alder, leaving the estate to the Hollowell family to farm in perpetuity, with half the profit to each house.", "Neither house knew it existed, and each house's own copy is missing the last page."])):
    put(sid, dx, dy, title=title, needFlag=need, needText="Something has been recorded here. You should hear the residents first.", setFlag=setf, toast="A new clue is recorded in your MarkBook.", lines=lines)
stage("ray_mercer", {"atQuest": [G_, 4], "set": ["deedProof", "rayHouseHelp"], "lines": say("Ray Mercer", "The Disputed Estate? Old Alder Goldleaf and Baroness Ivycourt did business together. I have read both families' copies. The ownership page is missing from each. Which tells me one thing: neither house wrote it. The Hollowells did.", "Tell Pri and Ona that the old deed splits the profit, and gives the land to whoever works it. They will hate it. They will also be fair.")})
stage("romina_ivycourt", {"atQuest": [G_, 5], "unless": ["challengeResolved"], "prompt": "Romina has challenged Ona to a duel. What will you do?", "lines": say("Romina Ivycourt", "I am challenging Ona Goldleaf to a formal duel for the Disputed Estate. Not to the death. To the first blow that cannot be argued away.", "A knight protecting a merchant. How charming. Does your sister pay you by the hour, Ona? You are here to witness. Or to bet. Choose.") + say("Cana Ivycourt", "She is going to do it whether we like it or not. Please keep it civilized."),
  "choices": [
   {"id": "ona", "label": "Stand for Ona", "sub": "Back the knight in the duel", "set": ["challengeResolved", "duelSide_ona", "houseGoldleafFavor"], "log": "Backed Ona Goldleaf in the Ladies' Challenge", "lines": say("Ona Goldleaf", "You will watch my flank? Then I cannot lose.") + say("Romina Ivycourt", "Bold of you to stand in the way of my sword.") + [["", "The duel is short and loud. Ona's guard holds, Romina's counter lands a half-second late, and both women end up on the grass laughing."], ["Ona Goldleaf", "Good. I owe you one."], ["Romina Ivycourt", "I would like a rematch. And an apology from your face."]]},
   {"id": "romina", "label": "Stand for Romina", "sub": "Back the baroness in the duel", "set": ["challengeResolved", "duelSide_romina", "houseIvycourtFavor"], "log": "Backed Romina Ivycourt in the Ladies' Challenge", "lines": say("Romina Ivycourt", "A second at last. Watch my back, and watch her sword.") + [["", "The duel is quick and bright. Romina's counter lands first, Ona's blade catches the ruby armguard, and both women step back with a laugh."], ["Romina Ivycourt", "Next time, bring a bigger sword."], ["Ona Goldleaf", "Next time, bring a shorter temper."]]},
   {"id": "peace", "label": "Propose a negotiated settlement", "sub": "Stop the duel and open talks", "set": ["challengeResolved", "duelPeace"], "log": "Stopped the Ladies' Challenge and proposed a settlement", "lines": say("Romina Ivycourt", "You want us to talk. At a time like this. Fine. Ona, I will lower my sword if you lower yours.") + say("Ona Goldleaf", "Pri will be relieved. So will my temper. Say your terms.") + [["", "The women put away their swords. For the first time in a year, nobody wins and nobody bleeds."]]}]})
stage("hollis_sealwright", {"atQuest": [G_, 6], "unless": ["disputeResolved"], "prompt": "Who gets the Disputed Estate?", "lines": say("Hollis Sealwright", "I have read the deed aloud twice. It leaves the estate to the Hollowell family to farm forever, with half the profit to each house. The houses never knew. Both of them tore out the last page.", "Neither house is lying. Both are wrong. It falls to you to put it right, and I will record it however you decide."),
  "choices": [
   {"id": "goldleaf", "label": "Favor House Goldleaf", "sub": "Pri and Ona hold the estate", "set": ["disputeResolved", "claim_goldleaf", "houseGoldleafFavor", "housePolitics_goldleaf"], "reward": 500, "log": "The Disputed Estate was settled in favor of House Goldleaf", "toast": "House Goldleaf holds the Disputed Estate. +500 gold.", "lines": say("Hollis Sealwright", "Recorded: House Goldleaf holds the estate, and the Hollowell family keep their fields.") + say("Pri Goldleaf", "You did not have to do that. I will not forget it. My stalls will give you a fair price any day.") + say("Cana Ivycourt", "I disagree. I will remember that you argued fairly, which is more than most do.")},
   {"id": "ivycourt", "label": "Favor House Ivycourt", "sub": "Cana and Romina hold the estate", "set": ["disputeResolved", "claim_ivycourt", "houseIvycourtFavor", "housePolitics_ivycourt"], "reward": 500, "log": "The Disputed Estate was settled in favor of House Ivycourt", "toast": "House Ivycourt holds the Disputed Estate. +500 gold.", "lines": say("Hollis Sealwright", "Recorded: House Ivycourt holds the estate, and the Hollowell family keep their fields.") + say("Cana Ivycourt", "A sensible ruling. I will see that you are welcome in every house in the Territories.") + say("Pri Goldleaf", "I am disappointed. But you were fair, and my sister thinks well of you.")},
   {"id": "reconcile", "label": "Reconcile the houses", "sub": "A joint charter: the profit is shared as the old deed says", "if": ["deedProof"], "set": ["disputeResolved", "claim_both", "housesReconciled", "houseGoldleafFavor", "houseIvycourtFavor", "housePolitics_joint"], "reward": 800, "log": "Reconciled House Goldleaf and House Ivycourt over the Disputed Estate", "toast": "The houses are reconciled. +800 gold.", "lines": say("Hollis Sealwright", "Recorded: a joint charter. The Hollowell family farm the land. Half the profit goes to each house. Both houses sign.") + say("Cana Ivycourt", "Technically, this is how they negotiate. I find that I do not mind.") + say("Pri Goldleaf", "Ladies, I think we may have finished negotiating.") + say("Ona Goldleaf", "Romina, I will not insult you today. I will try, anyway.")},
   {"id": "buy", "label": "Buy the estate yourself", "sub": "2,500 gold; the Hollowells keep their fields", "if": ["deedProof"], "needGold": 2500, "set": ["disputeResolved", "claim_player", "disputeOwned", "housePolitics_player"], "grantPlot": "dm_disputed_estate", "log": "Bought the Disputed Estate from both houses", "toast": "The Disputed Estate is yours.", "lines": say("Hollis Sealwright", "Recorded: the estate passes to you, with the Hollowell family's right to farm it and a fair share of the profit to each house. I have been asked to settle this a dozen times. You are the first who paid for it.") + say("Pri Goldleaf", "I did not expect that. I will not say it was a bad idea.") + say("Cana Ivycourt", "A bold choice. Do not forget you now owe both of us a courtesy.")}]})
# the Disputed Estate as a plot (granted only if you buy it), with a blueprint
upsert(LJ["plots"], {"id": "dm_disputed_estate", "name": "The Disputed Estate", "place": "central_territories", "rect": [630, 811, 6, 4], "size": "medium", "price": 0, "seller": "Hollis Sealwright", "prebuilt": "disputed_farmstead", "grant": "disputeOwned", "needFlag": "disputeOwned", "unique": True, "furnish": True, "blurb": "The farmstead between the Goldleaf Estate and Ivycourt Manor: fertile fields, a small vineyard, a pond and the trade road. Yours if you bought it from both houses. The Hollowell family still farm it."})
upsert(LJ["blueprints"], {"id": "disputed_farmstead", "name": "The Disputed Farmstead", "sizes": ["medium"], "level": 2, "roof": "#6a7a5a", "site": "dm_disputed_estate", "blurb": "A grey-stone farmhouse with a green roof, a vineyard, a pond and fields. Rest and sleep here.", "stages": [{"name": "Finished and kept", "needs": {}, "xp": 0, "minutes": 0}]})
# ================= 5. places, atlas markers, the houses' future influence (data) and household statuses (data) =================
def place(pid, nm, rect):
    upsert(WJ["places"], {"id": pid, "name": nm, "rect": rect}); p = WJ["places"].pop(next(i for i, q in enumerate(WJ["places"]) if q["id"] == pid)); WJ["places"].insert(0, p)
place("ivycourt_manor_land", "Ivycourt Manor", IV); place("goldleaf_estate_land", "Goldleaf Estate", GL); place("disputed_estate_land", "The Disputed Estate", DE)
for pid, icon in (("ivycourt_manor_land", "house"), ("goldleaf_estate_land", "apple"), ("disputed_estate_land", "tree")):
    if not any(m["id"] == pid for m in MJ["markers"]): MJ["markers"].append({"id": pid, "icon": icon, "kind": "town", "major": False})
HS["built"] = {"v0.46.30": ["ivy_manor", "ivy_council", "ivy_servants", "ivy_guardhouse", "gold_house", "gold_warehouse", "gold_stalls", "disputed_farmhouse"]}
HS["outcomes"] = {"goldleaf": ["claim_goldleaf", "houseGoldleafFavor"], "ivycourt": ["claim_ivycourt", "houseIvycourtFavor"], "reconcile": ["housesReconciled", "houseGoldleafFavor", "houseIvycourtFavor"], "buy": ["disputeOwned"]}
HS["futureInfluence"] = ["Central Territory town allegiances", "military recruitment and supplies", "royal treasury and commerce", "political endorsements", "estate ownership", "alternative royal household candidates"]
HS["queenCandidates"] = {"cana_ivycourt": "The Emerald Queen", "romina_ivycourt": "The Ruby Queen", "ona_goldleaf": "The Knight Queen", "pri_goldleaf": "The Golden Queen", "_note": "All four stay eligible through the established romance and royal ascension systems. Their allegiance in the continental war will depend on their relationship with the player and the estate outcome."}
RY["householdStatuses"] = {"_note": "Political and household classifications only (the same framework in Markmel, Fau and Zelt). Planned for the royal releases; not active yet.", "mistress": {"loyalty": "the player personally", "privileges": ["royal protection", "estate ownership eligibility"], "rank": 2}, "courtesan": {"loyalty": "the court and the sovereign", "privileges": ["palace accommodation", "limited royal privileges"], "rank": 1},
                          "royal_advisor": {"loyalty": "the government", "privileges": ["Council participation"]}, "noblewoman": {"loyalty": "independent", "privileges": ["property without royal authority"]}, "exile": {"loyalty": "independent", "privileges": ["relocation outside the kingdom"]}}
WJ["rows"] = ["".join(r) for r in rows]
save("data/world.json", WJ); save("data/platinum.json", PJ); save("data/npcs.json", NJ); save("data/quests.json", QZ); save("data/followers.json", FJ); save("data/land.json", LJ); save("data/worldmap.json", MJ); save("data/k10houses.json", HS); save("data/royal.json", RY)
txt = (R / "data/sprites.json").read_text(); a_ = txt.index('\n "people": '); b_ = txt.index('\n "mobs": ')
(R / "data/sprites.json").write_text(txt[:a_] + '\n "people": ' + json.dumps(SP["people"], indent=1, ensure_ascii=False).replace("\n", "\n ") + "," + txt[b_:])
(R / "docs/lore/characters.json").write_text(json.dumps(CJ, indent=1, ensure_ascii=False) + "\n")
print("houses built:", len(WJ["buildings"]), "buildings in the world")
