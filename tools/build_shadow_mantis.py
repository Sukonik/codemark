#!/usr/bin/env python3
"""v0.46.36.6 The Shadow Mantis (DRAFT). Run AFTER build_silver_moon.py. Idempotent.
The Shadow Mantis Ninja Order (also the Kage Kamakiri Order) inside Markmel: 43 order members, in two estates that work as ordinary hotels with a teahouse and an outdoor onsen.
Hiyori's Eleven (royal loyalists, protect Queen Mari personally): Hiyori Tsukishiro, Chihiro Akamatsu, Kaito Kurogane and eight more, at Moonwater Onsen (east side).
Akito's Thirty-Two (defenders of Markmel): Akito Morikage, Gaku Sunahara, Kengo Karasawa and twenty-nine more, at Cedarveil Onsen (south-west side, beside the north-south road).
Public hotels first; the private wings are found through Tem's warning, Tsu's leads, the Curtain investigation or Kunai contacts. Two discovery quests. The Hollowglass Affair is NOT here (v0.46.36.7). Names approved; ages, looks, layouts are proposals. Lore is DRAFT. Player text: no em dashes."""
import json, pathlib, copy, math
R = pathlib.Path(__file__).resolve().parent.parent
load = lambda p: json.loads((R / p).read_text()); save = lambda p, o, ind=1: (R / p).write_text(json.dumps(o, indent=ind, ensure_ascii=False) + "\n")
def upsert(lst, o, key="id"):
    for i, x in enumerate(lst):
        if x.get(key) == o[key]: lst[i] = o; return
    lst.append(o)
WJ = load("data/world.json"); NJ = load("data/npcs.json"); QZ = load("data/quests.json"); SP = load("data/sprites.json"); CJ = load("docs/lore/characters.json"); PJ = load("data/platinum.json"); CR = load("data/crest.json"); MJ = load("data/worldmap.json"); MP = load("data/maps.json")
rows = [list(r) for r in WJ["rows"]]; TREES = set(WJ["treeChars"]); NPC = lambda i: next(n for n in NJ["npcs"] if n["id"] == i)
say = lambda sp, *ls: [[sp, l] for l in ls]
IDS = ["hiyori_tsukishiro", "chihiro_akamatsu", "kaito_kurogane", "akito_morikage", "gaku_sunahara", "kengo_karasawa", "ume_hashimoto", "riku_sasaki", "nori_aizawa", "fumi_tanabe", "mio_ishikawa", "taka_morino"]
NJ["npcs"] = [n for n in NJ["npcs"] if n["id"] not in IDS]
BIDS = ["mw_manor", "mw_guest", "mw_tea", "mw_inner", "mw_service", "mw_pavilion", "cv_manor", "cv_wing_a", "cv_wing_b", "cv_tea", "cv_residence", "cv_workshop", "cv_stables", "cv_gallery"]
WJ["buildings"] = [b for b in WJ["buildings"] if b["id"] not in BIDS]
PJ["signs"] = [s for s in PJ["signs"] if not s["id"].startswith(("sign_mw_", "sign_cv_"))]
for nm in ("Hiyori", "Akito", "Gaku", "Kengo", "Chihiro", "Kaito", "Ume", "Riku", "Nori", "Fumi", "Mio", "Taka"): assert not any(n["name"].split()[0] == nm for n in NJ["npcs"]), nm
# ---- 1. the two estates
def foot(x, y, w, h):
    for yy in range(y - 1, y + h + 1):
        for xx in range(x - 1, x + w + 1): assert rows[yy][xx] in ".,nc:" or rows[yy][xx] in TREES, (x, y, xx, yy, rows[yy][xx]); rows[yy][xx] = "."
def bld(bid, nm, x, y, w, h, look, roof, keeper, lines):
    foot(x, y, w, h); WJ["buildings"].append({"id": bid, "name": nm, "kind": "hall", "look": look, "x": x, "y": y, "w": w, "h": h, "roof": roof, "door": [x + w // 2, y + h], "keeper": keeper, "lines": lines}); return [x + w // 2, y + h]
def clear(x0, y0, x1, y1, ch="."):
    for y in range(y0, y1 + 1):
        for x in range(x0, x1 + 1):
            if rows[y][x] in ".,c" or rows[y][x] in TREES: rows[y][x] = ch
BLUE, LILAC = "#4a5a7a", "#6a5a8a"
MW = {}
clear(457, 741, 490, 765)
MW["manor"] = bld("mw_manor", "Moonwater Manor", 460, 744, 9, 5, "lodge", BLUE, "Moonwater staff", ["Moonwater Manor, a pale plaster hotel with dark timber and a blue-gray roof. Reception, a dining hall and a guest lounge open to travelers. A silver lotus is painted small on the lintel.", "A framed note by the desk: Quiet rooms, hot water, no questions. The staff are very good at the last part."])
MW["guest"] = bld("mw_guest", "Moonwater Guest Wing", 471, 744, 7, 4, "longhouse", BLUE, "Ume Hashimoto", ["The guest wing: six suites with paper screens and low beds. Fresh flowers in every room.", "Rooms are sixty gold a night. Ask at the desk."])
MW["tea"] = bld("mw_tea", "Moonwater Teahouse", 480, 744, 5, 4, "leanto", LILAC, "Riku Sasaki", ["The Moonwater Teahouse looks over the garden. Tea, rice cakes and quiet.", "A small card: Discreet meetings welcome. Please do not shout."])
MW["inner"] = bld("mw_inner", "Moonwater Inner Residence", 460, 753, 8, 4, "longhouse", "#3a4a6a", "Staff quarters", ["The inner residence: staff and proprietor quarters, with a heavy door and a bell that nobody rings.", "The shutters are always closed on this side, even in summer."])
MW["service"] = bld("mw_service", "Moonwater Service Courtyard", 471, 752, 6, 4, "dockshed", "#5a5a6a", "Chihiro Akamatsu", ["The kitchen, laundry and delivery yard. Crates, baskets and a very large pot. Someone is always cooking.", "A chalk list of every employee's name hangs by the door. It is well thumbed."])
MW["pavilion"] = bld("mw_pavilion", "Moonwater Wall Pavilion", 480, 752, 4, 3, "wardhall", LILAC, "Nobody", ["A scenic viewing terrace along the eastern boundary of the estate. Visitors say the sunsets are lovely.", "From the upper rail you can see the whole road to the Central Territories. A very useful view."])
for y in range(758, 762):      # the outdoor onsen: a landscaped spring with a sand rim
    for x in range(471, 479): rows[y][x] = "n"
for y in range(759, 761):
    for x in range(473, 477): rows[y][x] = "~"
for x in range(466, 470):
    for y in range(737, 744): rows[y][x] = ":"   # the entrance path from the east road
clear(461, 758, 469, 762, "n")
CVB = "#5a4a3a"
CV = {}
clear(398, 745, 432, 768)
CV["manor"] = bld("cv_manor", "Cedarveil Manor", 400, 748, 9, 5, "lodge", CVB, "Cedarveil staff", ["Cedarveil Manor: terracotta accents, cedar beams and stone paths. Reception, a banquet room and the owner's residence. The estate has been a hotel for four generations, they say.", "A carved cedar sign: Rooms, meals and a hot spring. Merchants welcome."])
CV["wing_a"] = bld("cv_wing_a", "Cedarveil East Wing", 411, 748, 6, 4, "longhouse", "#7a5a3a", "Fumi Tanabe", ["Five guest rooms in the east wing: merchants, couriers and the occasional diplomat. Tidy and quiet.", "A courier's leather satchel hangs unattended on a peg. Nobody touches it."])
CV["wing_b"] = bld("cv_wing_b", "Cedarveil West Wing", 419, 748, 6, 4, "longhouse", "#7a5a3a", "Fumi Tanabe", ["Five more guest rooms in the west wing, with a covered walk to the onsen.", "Rooms are fifty gold a night, with breakfast."])
CV["tea"] = bld("cv_tea", "Cedarveil Teahouse", 400, 757, 5, 4, "leanto", "#8a6a3a", "Mio Ishikawa", ["The Cedarveil Teahouse: public dining and private booths. Negotiations happen here, mostly over tea.", "The booths have thick paper walls and thin, very polite waiters."])
CV["residence"] = bld("cv_residence", "Cedarveil Residential Wings", 407, 757, 9, 4, "longhouse", "#4a3a2a", "Staff quarters", ["The residential wings: staff housing, long rooms, many bunks.", "A great many boots by the door, all in the same size order."])
CV["workshop"] = bld("cv_workshop", "Cedarveil Workshop", 418, 757, 5, 4, "dockshed", "#5a5a5a", "Kengo Karasawa", ["The workshop: repairs, hinges and curious wooden constructs on the benches. A sign: Mechanical demonstrations on request.", "A jointed wooden figure with a lantern for a head sits on the shelf. It watches the door."])
CV["stables"] = bld("cv_stables", "Cedarveil Stables and Stores", 425, 757, 5, 4, "leanto", "#6a5a3a", "Taka Morino", ["Horses, freight and provisions for the estate. Several more crates than a hotel should need.", "A chalk board lists emergency reserves. It has been updated recently."])
CV["gallery"] = bld("cv_gallery", "Cedarveil Wall Gallery", 427, 748, 4, 3, "wardhall", "#7a5a3a", "Nobody", ["A covered promenade along the estate's rear boundary. Guests walk it in the evenings and admire the city wall.", "The gallery has a door at the end, and the door has a lock."])
for y in range(762, 766):
    for x in range(399, 406): rows[y][x] = "n"
for y in range(763, 765):
    for x in range(400, 404): rows[y][x] = "~"
clear(409, 762, 424, 766, "n")
for y in range(742, 748):
    for x in (396, 397): pass
for x in range(396, 400):
    for y in range(752, 754): rows[y][x] = ":"
for place, nm, rect in (("moonwater_onsen", "Moonwater Onsen", [457, 741, 490, 765]), ("cedarveil_onsen", "Cedarveil Onsen", [398, 745, 432, 768])):
    WJ["places"] = [p for p in WJ["places"] if p["id"] != place]; WJ["places"].insert(0, {"id": place, "name": nm, "rect": rect})
    if not any(m["id"] == place for m in MJ["markers"]): MJ["markers"].append({"id": place, "icon": "house", "kind": "town", "major": False})
    if place not in MP["towns"]: MP["towns"].append(place)
# ---- 2. people
def free(x, y, d=8, used=[]):
    for _, xx, yy in sorted((abs(dx) + abs(dy), x + dx, y + dy) for dy in range(-d, d + 1) for dx in range(-d, d + 1)):
        if rows[yy][xx] not in ".,n:" or rows[yy][xx] == ":": continue
        if any(math.hypot(xx - b["door"][0], yy - b["door"][1]) <= 2.6 or (b["x"] - 1 <= xx <= b["x"] + b["w"] and b["y"] - 1 <= yy <= b["y"] + b["h"]) for b in WJ["buildings"]): continue
        if any(math.hypot(xx - n["x"], yy - n["y"]) < 4 for n in NJ["npcs"] if abs(n["x"] - xx) < 6 and abs(n["y"] - yy) < 6): continue
        if any(math.hypot(xx - ux, yy - uy) < 4 for ux, uy in used): continue
        if any(abs(s["x"] - xx) < 2 and abs(s["y"] - yy) < 2 for s in PJ["signs"]): continue
        used.append((xx, yy)); return xx, yy
    raise SystemExit(("no ground", x, y))
USED = []
def person(pid, nm, spots, role, where, gender, age, hair, hc, outfit, prop, prim, acc, skin, face, expr, body, iris, lines, sched=None, quest=None):
    x, y = spots[0]
    n = {"id": pid, "name": nm, "x": x, "y": y, "cloak": prim, "skin": skin, "role": role, "where": where, "lines": lines, "proposed": True, "still": True, "bio": role + ". PROPOSED character, DRAFT lines.", "likes": ["green_tea"], "tags": "original fantasy RPG Kingdom 10 Markmel Shadow Mantis"}
    if len(spots) > 1: n["sched"] = [{"from": a, "to": b, "x": sx, "y": sy, "where": where} for (a, b), (sx, sy) in zip(((6, 11), (11, 15), (15, 20), (20, 6)), (spots * 4)[:4])]
    NJ["npcs"].append(n)
    r = copy.deepcopy(SP["people"]["lian_quill"]); used = {q.get("seed") for q in SP["people"].values() if q.get("name") != nm}
    r.update(name=nm, variant="k10_" + pid, seed=next(s for s in range(64500, 10 ** 6) if s not in used), gender=gender, species="human", hairstyle=hair, hair=hc, headwear="none", body=body, face=face, expression=expr, outfit=outfit, prop=prop, asymmetry="rolled sleeve", pose="grounded", flow="sash", primary=prim, accent=acc, skin=skin, age=age, iris=iris, kingdom="Kingdom 10"); r.pop("costume", None); r["preset"]["preset_name"] = "game_" + pid; SP["people"][pid] = r
    grp = CJ["people"].setdefault("Kingdom 10 (proposed)", []); grp[:] = [c for c in grp if c["name"] != nm] + [{"name": nm, "where": where, "who": role + ".", "unique": "A person of Markmel's onsen estates (the Shadow Mantis Ninja Order)." if pid in IDS[:6] else "Ordinary hotel staff, not order personnel.", "design": {"appearance": "See sprite recipe.", "signature": "Their own manner", "hook": "The Shadow Mantis"}, "setting": "Kingdom 10", "proposed": True}]
def spots(*pts): return [free(x, y, 8, USED) for x, y in pts]
WM = "Moonwater Onsen, Markmel City"; WC = "Cedarveil Onsen, Markmel City"
person("hiyori_tsukishiro", "Hiyori Tsukishiro", spots((MW["manor"][0], MW["manor"][1] + 2), (MW["tea"][0] - 2, MW["tea"][1] + 3), (464, 761)), "Hotel proprietor and leader of Hiyori's Eleven (the Shadow Mantis)", WM, "female", 26, "longpart", "#2a2a5a", "formal", "none", "#e8e0f0", "#8a8aa8", "#e8d0c8", "soft", "calm", "lean", "#b8b8d0",
       ["Hiyori Tsukishiro, proprietor of Moonwater Onsen. I hope your room is comfortable. The water is very hot. Please be careful of the stones.", "I like running a hotel. It is orderly, it is kind, and it keeps my hands busy.", "If a guest ever seems troubled, I find it is best to bring tea and say nothing. They always speak, eventually."])
person("chihiro_akamatsu", "Chihiro Akamatsu", spots((MW["service"][0] + 1, MW["service"][1] + 1), (MW["manor"][0] + 3, MW["manor"][1] + 3)), "Steward and supplies master of Moonwater Onsen", WM, "male", 28, "bowl", "#6a4a2a", "apron", "none", "#8a3a3a", "#e8d8c0", "#d8a878", "mature", "smile", "broad", "#6a4a2a",
       ["Chihiro Akamatsu, steward. Nothing leaves this kitchen empty-handed. Try the rice cakes. Please.", "I know every employee by name and their mother's name too. It saves time at weddings.", "If anything happens, I know where every guest sleeps and the fastest way out of each room. It is a hotelier's habit. Mostly."])
person("kaito_kurogane", "Kaito Kurogane", spots((466, 757), (486, 750), (MW["inner"][0] + 2, MW["inner"][1] + 1)), "Groundskeeper of Moonwater Onsen", WM, "male", 23, "swept", "#14141c", "leather", "none", "#3a4a6a", "#8a8a98", "#d8b898", "angular", "calm", "athletic", "#6a6a72",
       ["Kaito Kurogane, grounds. I fix the fences and check the gates. I am not a talker.", "If you wander off the path, I will find you. That is not a threat. It is a service.", "Hiyori trusts everyone. Someone has to be careful for the both of us."])
person("akito_morikage", "Akito Morikage", spots((CV["manor"][0], CV["manor"][1] + 2), (CV["tea"][0] + 2, CV["tea"][1] + 3), (CV["wing_a"][0], CV["wing_a"][1] + 2)), "Proprietor of Cedarveil Onsen and leader of Akito's Thirty-Two (the Shadow Mantis)", WC, "male", 43, "swept", "#4a3a2a", "coat", "none", "#3a5a3a", "#8a8a7a", "#d8a878", "mature", "smile", "broad", "#6a4a2a",
       ["Akito Morikage, proprietor of Cedarveil. Welcome. Sit by the fire. The rooms are warm and the stew is honest.", "I have run this place for fifteen years. A good inn is a place where people can put down what they are carrying.", "If you hear boots on the stairs at night, it is only the staff. We keep irregular hours."])
person("gaku_sunahara", "Gaku Sunahara", spots((CV["tea"][0] + 1, CV["tea"][1] + 1), (CV["manor"][0] + 3, CV["manor"][1] + 3)), "Host of the Cedarveil Teahouse", WC, "male", 25, "swept", "#8a4a2a", "robe", "none", "#c8b080", "#8a3a2a", "#e8d8d0", "angular", "calm", "lean", "#4a8a7a",
       ["Gaku Sunahara. I pour the tea, which is a quiet sort of power. Please, sit.", "Most arguments are made of misunderstandings. I prefer to deal with the misunderstandings first.", "I am a patient man. You will find that I am patient at the very worst moments."])
person("kengo_karasawa", "Kengo Karasawa", spots((CV["workshop"][0] - 1, CV["workshop"][1] + 1), (CV["stables"][0], CV["stables"][1] + 2)), "Maintenance supervisor of Cedarveil Onsen", WC, "male", 28, "swept", "#4a3a2a", "apron", "hammer", "#3a3a3a", "#b86a3a", "#d8a878", "angular", "smirk", "lean", "#4a3a2a",
       ["Kengo Karasawa, maintenance. If it squeaks, I have already heard it. If it does not squeak, I am suspicious.", "Please do not touch the wooden figures on the shelf. They bite. Only sometimes.", "I fix hotels. It keeps me out of trouble. Mostly. A little."])
# ordinary staff (not order personnel)
person("ume_hashimoto", "Ume Hashimoto", spots((MW["guest"][0] - 1, MW["guest"][1] + 1)), "Receptionist of Moonwater Onsen", WM, "female", 31, "buns", "#4a3a3a", "apron", "none", "#c8b8c8", "#8a8aa8", "#e8d0c8", "soft", "smile", "lean", "#4a3a3a", ["Ume Hashimoto, front desk. A night in the guest wing is sixty gold, tea included. Shall I show you the suites?", "We have six suites and one very opinionated cat."])
person("riku_sasaki", "Riku Sasaki", spots((MW["tea"][0] + 1, MW["tea"][1] + 1)), "Tea server of Moonwater Onsen", WM, "male", 24, "bowl", "#2a2a2a", "apron", "none", "#a8a8b8", "#d8d8e8", "#d8a878", "mature", "calm", "lean", "#3a3a3a", ["Riku Sasaki, tea. Green, roasted or plum. Fifteen gold. I do not discuss other people's conversations.", "I have an excellent memory and a terrible habit of forgetting things when asked."])
person("nori_aizawa", "Nori Aizawa", spots((469, 760)), "Onsen attendant of Moonwater Onsen", WM, "female", 27, "braid", "#5a3a2a", "apron", "none", "#d8c8b8", "#a88a6a", "#e0b898", "soft", "smile", "athletic", "#3a2a2a", ["Nori Aizawa, onsen attendant. The spring is outside, past the garden. Thirty gold for a soak and a towel.", "It is very hot. Do not stay in too long. People fall asleep and I do not enjoy carrying them."])
person("fumi_tanabe", "Fumi Tanabe", spots((CV["wing_a"][0] + 3, CV["wing_a"][1] + 2)), "Innkeeper manager of Cedarveil Onsen", WC, "female", 36, "buns", "#6a5a4a", "apron", "none", "#8a6a4a", "#d8c8a8", "#d8b898", "mature", "calm", "lean", "#4a3a2a", ["Fumi Tanabe, rooms. Fifty gold a night with breakfast, a hot soak and clean sheets. Please do not smoke in the beds.", "Ten rooms, thirty-odd staff, and one very large kettle. I keep the lot in order."])
person("mio_ishikawa", "Mio Ishikawa", spots((CV["tea"][0] - 1, CV["tea"][1] + 2)), "Tea server of Cedarveil Onsen", WC, "female", 22, "twinlow", "#2a2a3a", "apron", "none", "#c8a888", "#8a6a4a", "#e8c8b0", "soft", "smile", "lean", "#3a3a4a", ["Mio Ishikawa, tea. Barley, roasted or cherry. Fifteen gold. The booths are very private. The walls are very thin. Please keep that in mind.", "I am here to serve tea. I hear nothing, I remember nothing and I enjoy my job."])
person("taka_morino", "Taka Morino", spots((CV["stables"][0] - 2, CV["stables"][1] + 2)), "Stable hand of Cedarveil Onsen", WC, "male", 19, "spiky", "#7a4a2a", "apron", "none", "#7a5a3a", "#c8a878", "#d8a878", "angular", "smile", "athletic", "#4a3a2a", ["Taka Morino, stables. The horses are good, the hay is clean and the crates are none of my business.", "Mr. Karasawa says the crates are emergency reserves. I did not know hotels had emergencies."])
# ---- 3. the public services: rooms, tea and the spring (fee, once a day each)
def put(sid, x, y, **kw): upsert(PJ["signs"], {"id": sid, "x": x, "y": y, **kw})
SV = [("sign_mw_suite", MW["guest"][0], MW["guest"][1] + 1, "Moonwater guest suite", {"fee": 60, "restore": True, "cure": True, "setFlag": "mwStay", "toast": "A night in a quiet suite restores you fully. 60 gold."}, ["A quiet suite with a low bed, a paper screen and fresh flowers. Sixty gold for the night.", "You sleep very well. A cat sits on the foot of the bed and judges you gently."]),
      ("sign_mw_onsen", 475, 761, "Moonwater outdoor onsen", {"fee": 30, "restore": True, "cure": True, "toast": "The hot spring restores you. 30 gold."}, ["A landscaped hot spring, ringed in sand and surrounded by blue-gray stones. Steam drifts over the garden wall.", "You soak until your fingers are wrinkled and your worries are small."]),
      ("sign_mw_tea", MW["tea"][0] + 2, MW["tea"][1] + 1, "Moonwater tea service", {"fee": 15, "train": {"skill": "stewardship", "xp": 40}, "toast": "A quiet cup of tea. Stewardship XP gained. 15 gold."}, ["A low table, a pot of plum tea and a view of the garden. Fifteen gold.", "You hear three conversations at once, and understand none of them, on purpose."]),
      ("sign_cv_suite", CV["wing_a"][0], CV["wing_a"][1] + 1, "Cedarveil guest room", {"fee": 50, "restore": True, "cure": True, "setFlag": "cvStay", "toast": "A night in a warm room restores you fully. 50 gold."}, ["A neat room with a cedar bed frame, a lamp and a bowl of oranges. Fifty gold, breakfast included.", "You sleep like a stone. At dawn, somebody has already swept the stairs."]),
      ("sign_cv_onsen", 402, 765, "Cedarveil outdoor onsen", {"fee": 30, "restore": True, "cure": True, "toast": "The hot spring restores you. 30 gold."}, ["A large spring under a cedar-beam veranda with a cooling bench. The water smells of pine and iron.", "You soak and look at the cedar branches. A very large cat watches from a rock."]),
      ("sign_cv_tea", CV["tea"][0] + 2, CV["tea"][1] + 1, "Cedarveil tea booth", {"fee": 15, "train": {"skill": "stewardship", "xp": 40}, "toast": "A private booth and a pot of barley tea. Stewardship XP gained. 15 gold."}, ["A private booth with thick paper walls. A pot of barley tea, two cups and a view of a very interesting door.", "You learn something about negotiation just by sitting still."])]
for sid, x, y, t, eff, lines in SV: put(sid, *free(x, y, 3, []), title=t, lines=lines, **eff)
# private wings: found through leads (Tem's warning, Tsu, Kuri, Ray after the Curtain), not by wandering in
PRIV = [("sign_mw_private", MW["inner"][0], MW["inner"][1] + 1, "Moonwater inner residence door", "leadTsukishiro", "mwSecret", ["Behind the screen, a narrow corridor and eleven pairs of sandals, lined up with great precision. Eleven pegs beside them carry eleven plain gray cloaks, each with a tiny embroidered mantis.", "A painted board on the wall reads: The Eleven. Beneath it, in careful letters: We keep the Queen. We keep the guests."]),
        ("sign_cv_private", CV["gallery"][0], CV["gallery"][1] + 1, "Cedarveil gallery door", "leadMorikage", "cvSecret", ["Behind the lock, a long room with thirty-two hooks along the wall and thirty-two training staves, each worn smooth in a different place. A mantis is carved into the lintel.", "A rule is painted above the door: We defend Markmel. We do not do other people's errands."])]
for sid, x, y, t, need, setf, lines in PRIV: put(sid, *free(x, y, 3, []), title=t, needFlag=need, needText="It is only a door to the staff rooms. You have no reason to open it yet.", setFlag=setf, toast="A new clue is recorded in your MarkBook.", lines=lines)
# ---- 4. discovery quests
def st(text, flag=None, targets=None, again=None, dialog=None):
    s = {"text": text}
    if dialog: s["dialog"] = dialog
    if flag: s["wait"] = {"flag": flag}; s["mapTargets"] = targets; s["again"] = again
    return s
def stage(npc, st_):
    n = NPC(npc); key = lambda s: (tuple(s.get("atQuest", [])), tuple(s.get("if", [])), tuple(s.get("unless", [])))
    n["stages"] = [s for s in n.get("stages", []) if key(s) != key(st_)] + [st_]
upsert(QZ["quests"], {"id": "mantis_moonwater", "title": "The Moonwater Eleven", "giver": "tsu_yakushi", "kind": "chain", "mapPin": True, "appearsWhen": [{"type": "flag", "id": "leadTsukishiro"}], "hint": "Tem warned of an order inside Markmel. One estate stands by the east road. Optional.",
 "done": [["Hiyori Tsukishiro", "Now you know what the Eleven are. We protect the Queen, and we protect her guests, and we are very tired of being accused of both. Come again for tea."]], "reward": {"gold": 400, "flags": {"mantisMoonwater": True, "hiyoriTrust": True}},
 "steps": [st("Hear Tsu: an estate by the east road may hide more than a hotel.", dialog=say("Tsu Yakushi", "Tem named an order inside Markmel. Two estates, east and south. Start with the one by the east road, Moonwater. Be a guest first, and an investigator second.")), st("Moonwater Onsen: stay a night in the guest wing.", "mwStay", [{"npc": "ume_hashimoto"}], say("Tsu Yakushi", "A hotel is the best cover for an order. Stay a night, and see what the staff do when they think nobody is looking.")), st("Find the door in the inner residence.", "mwSecret", [{"npc": "chihiro_akamatsu"}], say("Ume Hashimoto", "Hm. The inner residence is staff only. I would not go in there.")), st("Speak to Hiyori Tsukishiro, proprietor.", "mwHiyori", [{"npc": "hiyori_tsukishiro"}], say("Chihiro Akamatsu", "Hiyori is in the manor. She will want to speak to you.")), st("Tell Tsu what you found.", dialog=say("Tsu Yakushi", "The Eleven, loyal to the Queen herself. And a proprietor who prefers teapots to knives. That is a surprising answer."))]})
upsert(QZ["quests"], {"id": "mantis_cedarveil", "title": "The Cedarveil Thirty-Two", "giver": "tsu_yakushi", "kind": "chain", "mapPin": True, "appearsWhen": [{"type": "flag", "id": "leadMorikage"}], "hint": "A second estate, by the north-south road. Optional.",
 "done": [["Akito Morikage", "Kuri always said you would be careful. I did not expect you to be this careful. The Thirty-Two will remember it."]], "reward": {"gold": 400, "flags": {"mantisCedarveil": True, "akitoTrust": True}},
 "steps": [st("Hear Tsu: the second estate stands beside the south road.", dialog=say("Tsu Yakushi", "Cedarveil is the other one. An old friend of Kuri Seiren runs it. Be a guest first, and ask nothing at the desk.")), st("Cedarveil Onsen: stay a night in the east wing.", "cvStay", [{"npc": "fumi_tanabe"}], say("Tsu Yakushi", "The second estate stands beside the south road. Stay a night and listen to the stairs.")), st("Find the locked gallery door.", "cvSecret", [{"npc": "kengo_karasawa"}], say("Fumi Tanabe", "The gallery's lock is the proprietor's business. I would not ask.")), st("Speak to Akito Morikage, proprietor.", "cvAkito", [{"npc": "akito_morikage"}], say("Kengo Karasawa", "Akito is in the manor. He has been expecting a visitor.")), st("Tell Tsu what you found.", dialog=say("Tsu Yakushi", "Thirty-two defenders in a hotel, and an old friend of Kuri's at the head. They keep the city, and they do not like being used for errands."))]})
NPC("tsu_yakushi")["questChain"] = ["shadows_southern_crown", "mantis_moonwater", "mantis_cedarveil"]
stage("hiyori_tsukishiro", {"atQuest": ["mantis_moonwater", 3], "set": ["mwHiyori"], "lines": say("Hiyori Tsukishiro", "Tem Ogi warned you, or Tsu did. They are always careful. Close the door, please. I will make tea.", "We are the Shadow Mantis Ninja Order, the Kage Kamakiri, though I prefer the shorter name. In Markmel, we are eleven: myself, Chihiro, Kaito and eight others. We protect Queen Mari personally. That is the whole of it.", "There was a disagreement, not long ago, between this house and the other one across the city. Akito wanted something done that the Queen did not want done. I will not say more today. Come back when you trust me, and I will say it all.")})
stage("akito_morikage", {"atQuest": ["mantis_cedarveil", 3], "set": ["cvAkito"], "lines": say("Akito Morikage", "Kuri sent word you might come. An old friend and a careful one. Sit.", "We are the Shadow Mantis Ninja Order. In Markmel, we are thirty-two. We defend the kingdom and its walls. We do not run errands for the throne anymore. That was a rule I made, and I will not unmake it.", "There was a falling out with Hiyori and her people, over something the Queen asked and would not explain. Hiyori guards the Queen. I guard the city. Both are honorable. Neither is comfortable. Come back when you want the rest.")})
# a second way in: Ray, after the Curtain
stage("ray_mercer", {"if": ["curtainKnown"], "unless": ["raySaidMantis"], "set": ["raySaidMantis", "leadTsukishiro", "leadMorikage"], "lines": say("Ray Mercer", "One more thing about the Curtain. The Black Ledger's guards avoid two hotels in Markmel as if they were poisoned: Moonwater on the east road and Cedarveil on the south. I asked why. Nobody would say.", "I have a feeling the staff there are not only staff. Be polite. Bring your own tea.")})
# ---- 5. the roster: 11 and 32 are exact, and ordinary staff are never counted
ORDER = {"_note": "v0.46.36.6 (DRAFT). The Shadow Mantis Ninja Order (also the Kage Kamakiri Order). 43 order members only; hotel staff and guests are extra.", "names": ["The Shadow Mantis Ninja Order", "Kage Kamakiri Order", "Shadow Mantis"],
  "eleven": {"estate": "Moonwater Onsen", "oath": "protect Queen Mari personally", "named": ["hiyori_tsukishiro", "chihiro_akamatsu", "kaito_kurogane"], "unnamed": 8},
  "thirtyTwo": {"estate": "Cedarveil Onsen", "oath": "defend Markmel", "named": ["akito_morikage", "gaku_sunahara", "kengo_karasawa"], "unnamed": 29},
  "ordinaryStaff": ["ume_hashimoto", "riku_sasaki", "nori_aizawa", "fumi_tanabe", "mio_ishikawa", "taka_morino"], "total": 43,
  "estates": {"moonwater": {"place": "moonwater_onsen", "side": "east", "services": ["suite 60 G", "onsen 30 G", "tea 15 G"]}, "cedarveil": {"place": "cedarveil_onsen", "side": "south-west by the north-south road (the plan's west wall)", "services": ["room 50 G", "onsen 30 G", "tea 15 G"]}}}
save("data/shadowmantis.json", ORDER)
CR["deeds"] = [d for d in CR["deeds"] if d["id"] not in ("quest:mantis_both",)] + [{"id": "quest:mantis_both", "category": "quest", "name": "The Order in the Hotels", "icon": "tower", "description": "Learn who runs Moonwater and Cedarveil.", "text": "The Order in the Hotels. The Eleven and the Thirty-Two keep Markmel behind two polite hotels.", "when": {"type": "flag", "id": "mantisCedarveil"}}]
WJ["rows"] = ["".join(r) for r in rows]
save("data/world.json", WJ); save("data/npcs.json", NJ); save("data/quests.json", QZ); save("data/platinum.json", PJ); save("data/crest.json", CR); save("data/worldmap.json", MJ); save("data/maps.json", MP); save("docs/lore/characters.json", CJ)
txt = (R / "data/sprites.json").read_text(); a_ = txt.index('\n "people": '); b_ = txt.index('\n "mobs": ')
(R / "data/sprites.json").write_text(txt[:a_] + '\n "people": ' + json.dumps(SP["people"], indent=1, ensure_ascii=False).replace("\n", "\n ") + "," + txt[b_:])
print("shadow mantis built")
