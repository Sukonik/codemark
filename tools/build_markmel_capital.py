#!/usr/bin/env python3
"""v0.46.28 Markmel: The Royal Capital (DRAFT). Run AFTER build_rune_reborn.py. Idempotent.
The palace grows into a compound on a new Royal Promontory (west block and east block either side of the Melos Harbor ferry channel, joined by the Palace Courtyard), with a throne room (the existing palace), a council chamber, archives,
gardens, dining hall, chambers, guest rooms, treasury and war room; Markmel City gets Champions', Merchant, Garden, Residential, Temple and Military districts, new roads and signposts, daily routines for Mari, Malt, Rachel, Reno and Ivan,
three new court officials and the six proposed Markmel companions as ordinary people (no follower cards yet). Nothing triggers coronation, the Southern Ultimatum or the identity of The Curtain.
Names are Nate's and Ari's. Lore is DRAFT. Player text: no em dashes."""
import json, pathlib, copy
R = pathlib.Path(__file__).resolve().parent.parent
load = lambda p: json.loads((R / p).read_text()); save = lambda p, o, ind=1: (R / p).write_text(json.dumps(o, indent=ind, ensure_ascii=False) + "\n")
def upsert(lst, o, key="id"):
    for i, x in enumerate(lst):
        if x.get(key) == o[key]: lst[i] = o; return
    lst.append(o)
WJ = load("data/world.json"); PJ = load("data/platinum.json"); NJ = load("data/npcs.json"); MJ = load("data/worldmap.json"); SP = load("data/sprites.json"); CJ = load("docs/lore/characters.json")
NPC = lambda i: next(n for n in NJ["npcs"] if n["id"] == i)
rows = [list(r) for r in WJ["rows"]]; TREES = set(WJ["treeChars"])
def carve(x0, y0, x1, y1, keep=lambda x, y: False):   # sea to land with a sand rim
    cells = {(x, y) for y in range(y0, y1 + 1) for x in range(x0, x1 + 1) if rows[y][x] in "~n" and not keep(x, y)}
    for (x, y) in cells: rows[y][x] = "."
    for (x, y) in cells:
        if any(rows[y + dy][x + dx] == "~" for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))): rows[y][x] = "n"
def fill(x0, y0, x1, y1, ch, only=".,nZcπ"):
    for y in range(y0, y1 + 1):
        for x in range(x0, x1 + 1):
            if rows[y][x] in only or rows[y][x] in TREES: rows[y][x] = ch
# ---- 1. the Royal Promontory (the ferry pier x 402 to 403 and the channel x 404 to 409 stay as they are)
carve(380, 699, 399, 712); carve(380, 713, 399, 714); carve(410, 699, 433, 712); carve(435, 699, 450, 712)
for y in range(699, 715):
    for x in (402, 403): assert rows[y][x] in "=:n.", (x, y, rows[y][x])
for y in range(690, 713): assert rows[y][404] in "~n" or y >= 711, (404, y, rows[y][404])
assert rows[707][405] == "~", "the ferry launch is still open water"
# ---- 2. the buildings: id, name, footprint x y w h, look, kind, roof, door, keeper, lines, closed (restricted until royal progress)
SILV = "#aab8d0"
BLD = [
 ("mk_royal_chambers", "Royal Chambers", 381, 700, 8, 6, "wardhall", "hall", "#6a3a8a", (384, 706), "Percy Vane", ["The Royal Chambers, the private rooms of the sovereign of Markmel. Silk hangings, a library, a long balcony over the bay and a door the guards will not discuss.", "Queen Mari keeps her own rooms across the gardens for now. These are kept ready for whoever wears the crown."], "royalChambersOpen", "The Royal Chambers are the sovereign's. A guard bows and says they open only when a crown is worn in Markmel."),
 ("mk_guest_rooms", "Royal Guest Rooms", 381, 708, 8, 4, "lodge", "hall", "#7a5a9a", (384, 712), "Percy Vane", ["The Royal Guest Rooms, where visiting nobles and envoys are lodged. Fresh linen, a view of the bay and a bell that rings to the steward.", "Percy Vane keeps a list of who is staying and who is overdue."], None, None),
 ("mk_council_chamber", "Royal Council Chamber", 411, 700, 8, 6, "forum", "hall", "#4a5a9a", (414, 706), "Rachel Greenstone", ["The Royal Council Chamber, a round table under a high ceiling and a map of the whole kingdom under glass. The Council meets here on the first of the month.", "After the Palace Conspiracy the Rector sits at the foot of the table, and Ivan Arowknee sits behind him."], None, None),
 ("mk_archives", "Royal Archives", 421, 700, 8, 6, "wardhall", "hall", "#5a6a8a", (424, 706), "Odilia Quillmark", ["The Royal Archives, shelves to the ceiling and a reading room that smells of dust and lamp oil. Charters, tax rolls, the Rift Cataclysm accounts and a very long list of who sat where.", "The Royal Historian will help anyone who asks politely and puts the books back."], None, None),
 ("mk_treasury", "Royal Treasury", 411, 708, 6, 4, "wardhall", "hall", "#7a6a2a", (413, 712), "Corliss Coinwright", ["The Royal Treasury, a squat stone building with iron doors and two guards who count everybody in and out.", "The kingdom's ledgers are kept here. The vault will matter more when there is a crown to pay for."], "treasuryOpen", "The Royal Treasury is closed to visitors. The Royal Treasurer can show you the ledgers once there is a sovereign to answer to."),
 ("mk_war_room", "The War Room", 421, 708, 6, 4, "fort", "hall", "#5a4a4a", (423, 712), "Captain Alda Stone", ["The War Room, a stone hall with a long table and a great map of the south on the wall. Nothing is pinned to it yet.", "Captain Alda Stone says it will be used for orders, not for worry."], "warRoomOpen", "The War Room is locked. Captain Alda Stone says it will open when there is a war to plan, and she hopes there never is."),
 ("mk_dining_hall", "Royal Dining Hall", 428, 708, 6, 4, "longhouse", "hall", "#8a5a3a", (430, 712), "Percy Vane", ["The Royal Dining Hall, a long table that seats forty and a kitchen that is always smoking at one end.", "Percy Vane says the Queen eats here with the court on festival days and in the kitchen on every other day."], None, None),
 ("mk_barracks", "Royal Barracks", 440, 715, 8, 5, "fort", "hall", "#6a5a4a", (443, 721), "Captain Alda Stone", ["The Royal Barracks of the Markmel Guard: bunks for a hundred, an armory annex and a drill yard behind.", "The Guard is small. Captain Stone says it is good, and has opinions about everyone who says otherwise."], None, None),
 ("mk_stables", "Royal Stables", 450, 715, 6, 5, "longhouse", "hall", "#7a5a3a", (452, 721), "Captain Alda Stone", ["The Royal Stables, twenty stalls and a farrier's corner. Mounted couriers and the Guard's few cavalry horses live here.", "A saddled horse is always kept ready by the east door, in case the Queen needs a messenger in a hurry."], None, None),
 ("mk_counting_house", "Markmel Counting House", 403, 733, 5, 4, "redhall", "hall", "#3a5a8a", (405, 737), "Corliss Coinwright", ["The Markmel Counting House, the capital's bank. A long counter, a ledger on a stand and a brass bell for the clerk.", "The Royal Treasurer audits it every quarter, and says so loudly."], None, None),
 ("mk_jeweler", "The Royal Jeweler", 409, 733, 4, 4, "velvet", "hall", "#8a3a5a", (411, 737), "Syna Threadwell", ["The Royal Jeweler, a narrow shop with a glass counter and a velvet curtain. Rings, pendants and a very small crown on a very large cushion.", "The shopkeeper only shows the best pieces to people who ask nicely."], None, None),
 ("mk_garden_pavilion", "The Garden Pavilion", 421, 734, 6, 4, "teahouse", "hall", "#5a8a6a", (423, 738), "Nobody", ["The Garden Pavilion, an open-sided summer house with benches, a tea urn and a roof covered with climbing roses.", "Folk meet here in the evenings. The pavilion has heard more secrets than the Council House."], None, None),
 ("mk_residence_a", "Greenstone Townhouse", 391, 733, 5, 4, "machiya", "hall", "#6a7a5a", (393, 737), "Rachel Greenstone", ["A narrow townhouse with a green door and a window full of rolled maps. Rachel Greenstone keeps her private study here.", "The knocker is shaped like a small owl."], None, None),
 ("mk_residence_b", "Noble Residence", 397, 733, 5, 4, "lodge", "hall", "#7a5a6a", (399, 737), "Cana Ivycourt", ["A noble residence kept by the Ivycourt household when its Baroness is at court. Gold-leaf trim, a clipped hedge and a footman who does not smile.", "Baroness Cana Ivycourt stays here when the court is in session."], None, None),
 ("mk_residence_c", "The Weaver's House", 391, 739, 5, 4, "machiya", "hall", "#8a6a4a", (393, 743), "Lena Hartwick", ["A tall, narrow house with a loom in the window and a sign: Melos Fashions, work done on the premises.", "Lena Hartwick sews the court's ceremonial coats on this floor, and sleeps on the one above."], None, None),
 ("mk_residence_d", "The Captain's House", 397, 739, 5, 4, "lodge", "hall", "#6a6a7a", (399, 743), "Captain Alda Stone", ["A plain stone house with a spear rack by the door, home of the Captain of the Guard. A kettle is always on the stove.", "Alda Stone says she lives here so the Guard knows where to find her. The Guard says she lives here so nobody else can."], None, None),
 ("mk_healing_house", "The Healing House", 433, 733, 8, 5, "redhall", "hall", "#3a7a6a", (436, 738), "Elric Salvewick", ["The Healing House, a white-walled infirmary with a herb garden and eight clean beds. The Royal Physician runs it, and the temple's old books are on the shelves.", "Anyone is treated here, rich or poor, as long as they remove their boots."], None, None)]
for bid, nm, x, y, w, h, look, kind, roof, door, keeper, lines, flag, closed in BLD:
    for yy in range(y - 1, y + h + 1):
        for xx in range(x - 1, x + w + 1):
            assert rows[yy][xx] in ".,nZcπ:P" or rows[yy][xx] in TREES, (bid, xx, yy, rows[yy][xx])
            rows[yy][xx] = "."
    upsert(WJ["buildings"], {"id": bid, "name": nm, "kind": kind, "look": look, "x": x, "y": y, "w": w, "h": h, "roof": roof, "door": list(door), "keeper": keeper, "lines": lines, **({"lockedUnless": flag, "closedText": closed} if flag else {})})
# ---- 3. roads and paving: the courtyard and promenade, the gardens' lanes, the districts' avenues and the roads out of the city
fill(404, 713, 418, 717, "P"); fill(384, 713, 394, 714, ":", "~.,nZcπ"); fill(404, 713, 433, 714, ":", ".,nZcπ"); fill(380, 713, 399, 714, ":", "~.,n")
for (x0, y0, x1, y1) in ((385, 706, 398, 707), (410, 706, 433, 707), (390, 700, 391, 714), (419, 699, 420, 714), (435, 699, 436, 721), (404, 713, 405, 721), (412, 714, 414, 721), (413, 731, 414, 745), (396, 731, 396, 744), (415, 722, 448, 722), (434, 726, 449, 727)): fill(x0, y0, x1, y1, ":", ".,nZcπ")
fill(412, 718, 414, 721, "P")   # the avenue meets the old plaza
for y in range(699, 722):
    for x in (419, 420): assert rows[y][x] in ":.,nP", (x, y)
# gardens (royal and public): clear lawn with a few trees and flowers (never on a path)
def garden(x0, y0, x1, y1, seed):
    import random; rr = random.Random(seed)
    fill(x0, y0, x1, y1, ".", "ZcπnN,")
    for y in range(y0, y1 + 1):
        for x in range(x0, x1 + 1):
            if rows[y][x] == "." and (x in (x0, x1) or y in (y0, y1)) and rr.random() < 0.28: rows[y][x] = rr.choice("cZ\u03c8\u0192")
garden(392, 700, 398, 712, 11); garden(416, 733, 431, 741, 12)
# the pier road, the Orchard End road and the Barracks spur stay joined to the existing roads (checked by the tests)
# ---- 4. the places (districts) and map markers
DIST = [("royal_district", "Royal District", [380, 698, 434, 716]), ("champions_district", "Champions' District", [420, 715, 452, 721]), ("merchant_district", "Merchant District", [402, 731, 414, 745]), ("garden_district", "Garden District", [415, 732, 432, 745]),
        ("residential_district", "Residential District", [390, 731, 401, 745]), ("temple_district", "Temple District", [432, 731, 441, 745]), ("military_district", "Military District", [436, 700, 457, 721])]
for pid, nm, rect in DIST:
    upsert(WJ["places"], {"id": pid, "name": nm, "rect": rect}); p = WJ["places"].pop(next(i for i, q in enumerate(WJ["places"]) if q["id"] == pid)); WJ["places"].insert(next(i for i, q in enumerate(WJ["places"]) if q["id"] == "markmel_city"), p)
for mid, kind in (("royal_district", "landmark"), ("champions_district", "landmark")):
    pass
# ---- 5. the people
def person(pid, nm, x, y, role, where, gender, age, species, hair, hc, outfit, prop, prim, acc, skin, body, face, expr, lines, bio, base="reno_cutman", seedbase=57400, headwear="none"):
    NJ["npcs"] = [n for n in NJ["npcs"] if n["id"] != pid]
    NJ["npcs"].append({"id": pid, "name": nm, "x": x, "y": y, "cloak": prim, "skin": skin, "role": role, "where": where, "proposed": True, "still": True, "bio": bio + " PROPOSED character, DRAFT lines.", "likes": ["green_tea"], "tags": "original fantasy RPG Kingdom 10 Markmel", "lines": lines})
    r = copy.deepcopy(SP["people"][base]); used = {q.get("seed") for q in SP["people"].values() if q.get("name") != nm}
    r.update(name=nm, variant="k10_" + pid, seed=next(s for s in range(seedbase, 10 ** 6) if s not in used), gender=gender, species=species, hairstyle=hair, hair=hc, headwear=headwear, body=body, face=face, expression=expr, outfit=outfit, prop=prop, primary=prim, accent=acc, skin=skin, age=age, kingdom="Kingdom 10"); r["preset"]["preset_name"] = "game_" + pid; SP["people"][pid] = r
    grp = CJ["people"].setdefault("Kingdom 10 (proposed)", []); upsert(grp, {"name": nm, "where": "Markmel City", "who": role + ".", "unique": "A person of Markmel.", "design": {"appearance": "See sprite recipe.", "signature": "Their own manner", "hook": "Markmel"}, "setting": "Kingdom 10", "proposed": True}, "name")
NEW = [  # id, name, role, gender, age, species, hairstyle, hair, outfit, prop, primary, accent, skin, body, face, expr, (x,y), lines
 ("elric_salvewick", "Elric Salvewick", "Royal Physician", "male", 52, "human", "swept", "#6a6a72", "robe", "herb", "#3a7a6a", "#e8e8e0", "#d8a878", "lean", "mature", "calm", (437, 740), ["Elric Salvewick, Royal Physician. If it bleeds, aches or itches, I have an opinion.", "The Healing House is open to everyone. The only rule is that I get to be right about the tea.", "Mind the herbs by the gate. One of them is a salve and one of them is an unpleasant surprise. I would rather you did not test which."]),
 ("corliss_coinwright", "Corliss Coinwright", "Royal Treasurer", "female", 46, "human", "longpart", "#4a3a2a", "formal_scholar", "scroll", "#7a6a2a", "#e8d098", "#d8a878", "lean", "mature", "calm", (417, 712), ["Corliss Coinwright, Royal Treasurer. I count what Markmel has and what Markmel owes, and the second number is always bigger.", "A kingdom is a ledger with a flag on it. Nobody likes the ledger, and everybody likes the flag.", "If you ever find a coin in the palace that is not in my books, kindly bring it to me. It will be a very interesting day."]),
 ("odilia_quillmark", "Odilia Quillmark", "Royal Historian", "female", 63, "human", "buns", "#c8c8cc", "formal_scholar", "book", "#5a6a8a", "#d8d0a0", "#e0b898", "lean", "mature", "smile", (427, 710), ["Odilia Quillmark, Royal Historian. I write down what happened, which is quite different from what people remember.", "The Rift Cataclysm filled four volumes. The shelf by the door holds the volume nobody has asked for yet.", "History is not what the victors say. It is what the clerks kept, and I keep everything."]),
 ("ela_veyrune", "Ela Veyrune", "Royal Knight and sword instructor", "female", 34, "human", "sideponytail", "#a8563a", "silverknight", "sword", "#3a4a7a", "#d0d8e8", "#e0b898", "athletic", "angular", "confident", (434, 716), ["Ela Veyrune, Royal Knight. I teach the Guard the sword, and anyone else who can stand still long enough.", "A sword is not about strength. It is about the half-second before the other person has decided. I teach the half-second.", "If you want a duel, say so plainly. If you want a lesson, bring your own bandages."]),
 ("sada_tidebreaker", "Sada Tidebreaker", "Coastal beastfolk warrior", "female", 27, "beastfolk", "longpart", "#3a6a8a", "leather", "spear", "#2a6a8a", "#e8d098", "#8a9aa8", "athletic", "angular", "smile", (408, 712), ["Sada Tidebreaker. I come from the cold coast, where you swim before you can walk and fight before you can swim.", "A spear and a strong current will do more than a ship's captain with a speech. Ask me about the reefs, if you like.", "The bay is calm now, but I have seen it go grey in a quarter of an hour. Never trust still water."]),
 ("fal_whiteclaw", "Fal Whiteclaw", "Tigerfolk martial artist", "male", 36, "tigerfolk", "spiky", "#f0e4c8", "battle", "none", "#8a5a2a", "#e8d8a8", "#d8a060", "broad", "angular", "fierce", (445, 725), ["Fal Whiteclaw. I fight with my hands and my feet, and I fight for my family. That is the whole list.", "My sister heals people. I make sure they do not need it more than once. We make a good pair.", "Do not mistake the quiet for peace. I am only waiting for someone who will make me stand up."]),
 ("asha_whiteclaw", "Asha Whiteclaw", "Tigerfolk healer", "female", 29, "tigerfolk", "waves", "#f0e4c8", "vestal", "staff", "#3a7a6a", "#f0f0e0", "#d8a060", "lean", "soft", "calm", (441, 739), ["Asha Whiteclaw, healer. Fal is my older brother, and the loudest of my patients.", "A ward is a small, kind wall around somebody. I have built a great many of them.", "If you are hurt, sit. If you are tired, sit. If you are fine, sit anyway. Nobody here is that fine."]),
 ("syna_threadwell", "Syna Threadwell", "Rune tailor and magical artisan", "female", 33, "human", "twinlow", "#5a3a6a", "hexweave", "scroll", "#5a3a8a", "#d8b8f0", "#e0b898", "lean", "soft", "smile", (409, 741), ["Syna Threadwell. I sew a charm into every hem, and the best charms are the ones that nobody notices.", "A coat that keeps the cold off is craft. A coat that keeps the cold off and the worry off is magic. I do both for the same price.", "Bring me thread, bring me a good idea and a little patience. I will bring the needle."]),
 ("oma_hengen", "Oma Hengen", "Veteran martial arts instructor", "male", 61, "human", "buzz", "#d8d8dc", "battle", "none", "#6a5a4a", "#c8b898", "#d8a878", "lean", "mature", "calm", (420, 742), ["Oma Hengen. I have been hitting things and being hit since before your grandmother was born. It is a long and bruised career.", "The fist is the last argument. The first is a calm face and open hands. I have never lost a calm face.", "Come to the gardens at dawn. I am doing my forms there, and I will correct yours for free if you are wrong. You will be wrong."])]
for pid, nm, role, g, age, sp, hair, hc, outfit, prop, prim, acc, skin, body, face, expr, (x, y), lines in NEW:
    assert not any(n["name"] == nm and n["id"] != pid for n in NJ["npcs"]), nm
    assert nm.endswith("Whiteclaw") or not any(n["name"].split()[-1] == nm.split()[-1] and n["id"] != pid for n in NJ["npcs"]), "surname clash " + nm
    person(pid, nm, x, y, role, "Markmel City, Markmel Kingdom", g, age, sp, hair, hc, outfit, prop, prim, acc, skin, body, face, expr, lines, role + " of Markmel.", seedbase=57400 + 7 * len(SP["people"]) % 3000)
for pid in ("ela_veyrune", "sada_tidebreaker", "fal_whiteclaw", "asha_whiteclaw", "syna_threadwell", "oma_hengen"): NPC(pid)["prospect"] = True   # a future Markmel companion: an ordinary person for now, recruitment arrives in v0.46.29
# ---- 6. routines for the principal characters, and Rector Penn after the Palace Conspiracy
def sched(pid, entries): NPC(pid)["sched"] = [{"from": a, "to": b, "x": x, "y": y, "where": w} for a, b, x, y, w in entries]
sched("queen_mari_melos", [(8, 19, 401, 724, "The Throne Room, the Royal Palace"), (19, 8, 395, 705, "The Royal Gardens")])
sched("princess_malt_melos", [(8, 17, 405, 732, "The Crown Inn"), (17, 8, 424, 740, "The public gardens")])
sched("rachel_greenstone", [(8, 17, 428, 732, "The Council House"), (17, 8, 431, 703, "The Palace Archives")])
sched("reno_cutman", [(6, 12, 422, 724, "The Champions' Hall"), (12, 18, 438, 718, "The Royal Training Grounds"), (18, 6, 422, 724, "The Champions' Hall")])
sched("ivan_arowknee", [(6, 18, 442, 709, "The Archery Grounds"), (18, 6, 428, 724, "The Champions' Hall")])
penn = NPC("rector_aldous_penn"); penn["stages"] = [s for s in penn.get("stages", []) if s.get("if") != ["palPenn"]] + [{"if": ["palPenn"], "unless": ["palaceConspiracyKnownDone"], "lines": [["Rector Aldous Penn", "I sit at the foot of the table now, and Ivan Arowknee sits behind me. I deserve it. I vote on nothing that touches the Guard or the harbor."], ["Rector Aldous Penn", "The Queen has not dismissed me. I do not know whether to be grateful or afraid. I try to be useful, which is the only thing left that is mine."]]}]
# ---- 7. signposts and notices
def put(sid, x, y, **kw): upsert(PJ["signs"], {"id": sid, "x": x, "y": y, **kw})
put("sign_mk_roads_w", 387, 721, title="Roads out of Markmel: west", lines=["Painted arms on a post: WEST to Melos Harbor and the Southern Ferry. SOUTH to Tidewatch. NORTH-EAST to the Royal Palace.", "A cart lane runs beside the road for wagons. Please keep the footpath clear for the Guard."])
put("sign_mk_roads_e", 437, 725, title="Roads out of Markmel: east", lines=["Painted arms on a post: EAST to Orchard End. NORTH to the Barracks and the Royal Stables. WEST to the city.", "A note tacked below: Orchard End cider, by the barrel. Ask at the barn."])
put("sign_mk_districts", 414, 725, title="The districts of Markmel", lines=["A carved map by the plaza: ROYAL DISTRICT to the north, the Palace and its gardens. CHAMPIONS' DISTRICT to the east, with the training grounds and the Guard. MERCHANT and GARDEN districts to the south. RESIDENTIAL to the south-west. The TEMPLE DISTRICT and the Healing House to the south-east.", "The Palace Courtyard is the wide paved square just north of the plaza. Please do not park carts there."])
put("sign_mk_training", 437, 719, title="The Royal Training Grounds", lines=["A broad yard of beaten earth with practice posts, a sparring ring marked in chalk and a rack of wooden swords. A board reads: Instruction by Ela Veyrune. Reno Cutman and the Guard practice here in the afternoons.", "Anyone is welcome to watch. Fighters are asked to bandage their own wounds."])
put("sign_mk_archery", 443, 711, title="The Archery Grounds", lines=["Straw targets at forty, sixty and eighty paces and a bench for the archers. Ivan Arowknee keeps the range.", "A small notice: Retrieve your own arrows. Ivan will know if you do not."])
put("sign_mk_fountain", 418, 737, title="The Garden fountain", lines=["A round stone fountain with a bronze lion that has lost its tail, which the children say it did to a dragon.", "Coins in the basin are collected each spring for the Healing House."])
put("sign_mk_royal_gardens", 395, 704, title="The Royal Gardens", lines=["Clipped hedges, a rose walk and a fountain in the middle of a stone lawn. The Queen walks here in the evenings, and the guards pretend not to see when she takes off her shoes.", "A small brass plaque: This garden belongs to everyone who treats it kindly."])
put("sign_mk_courtyard", 403, 715, title="The Palace Courtyard", lines=["A wide paved court between the palace and the Council wing. Banners are hung here for festivals and the Guard parades here at dawn.", "The stones around the middle are paler than the rest. Old Percy says that is where kings are crowned, and where, long ago, a rebel once stood on a barrel."])
# ---- 8. the map: royal district and champions marker (labels only; no new region)
WJ["rows"] = ["".join(r) for r in rows]
save("data/world.json", WJ); save("data/platinum.json", PJ); save("data/npcs.json", NJ); save("data/worldmap.json", MJ)
txt = (R / "data/sprites.json").read_text(); a_ = txt.index('\n "people": '); b_ = txt.index('\n "mobs": ')
(R / "data/sprites.json").write_text(txt[:a_] + '\n "people": ' + json.dumps(SP["people"], indent=1, ensure_ascii=False).replace("\n", "\n ") + "," + txt[b_:])
(R / "docs/lore/characters.json").write_text(json.dumps(CJ, indent=1, ensure_ascii=False) + "\n")
print("markmel capital built:", len(BLD), "buildings,", len(NEW), "people")

D = NPC("dalan_wrenfield"); D["sched"][0].update(x=411, y=719); D["x"], D["y"] = 411, 719
save("data/npcs.json", NJ)
