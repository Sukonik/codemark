#!/usr/bin/env python3
"""v0.45.7 Kingdom 8: the Jade Court (DRAFT). Run AFTER build_k9_estates.py. Idempotent.
A walled palace courtyard at the south end of the Jade mainland (where the central road meets the sea road), a gate that admits you once the guard has heard your business,
an empress's household of six, a standing system (gifts, deeds and titles), and the Eighth Signal's deeper mystery answered: the JumpDrive reads the Signal Archive and the Empress explains.
All names and lore are our own and DRAFT. Player text: no em dashes."""
import json, pathlib, copy
R = pathlib.Path(__file__).resolve().parent.parent
load = lambda p: json.loads((R / p).read_text()); save = lambda p, o, ind=1: (R / p).write_text(json.dumps(o, indent=ind, ensure_ascii=False) + "\n")
def upsert(lst, o, key="id"):
    for i, x in enumerate(lst):
        if x.get(key) == o[key]: lst[i] = o; return
    lst.append(o)
WJ = load("data/world.json"); rows = [list(r) for r in WJ["rows"]]
CT = [472, 511, 497, 528]   # the courtyard ring
for y in range(CT[1], CT[3] + 1):
    for x in range(CT[0], CT[2] + 1):
        rows[y][x] = "."
        edge = x in (CT[0], CT[2]) or y in (CT[1], CT[3])
        if edge and not (y == CT[1] and 483 <= x <= 486): rows[y][x] = "H"      # a stone wall with a gate gap in the north
for y in range(CT[1] + 1, CT[3]):
    for x in (484, 485): rows[y][x] = ":"                                        # the road runs in through the gate to the palace steps
for y in range(520, 528):
    for x in range(478, 492): rows[y][x] = "P"                                    # the courtyard plaza south of the palace
for y in range(509, 512):
    for x in (484, 485): rows[y][x] = ":"
WJ["rows"] = ["".join(r) for r in rows]
upsert(WJ["buildings"], {"id": "jc_palace", "name": "The Jade Palace", "kind": "hall", "look": "pagoda", "x": 477, "y": 513, "w": 16, "h": 6, "roof": "#b8352a", "keeper": "The Jade Court", "door": [485, 519],
  "lines": ["A great hall of red pillars, gold-edged roofs that curve like cupped hands, and a staircase of white stone. The court meets here, behind the guard's eye.", "Tea steams on every sill. Nobody in the courtyard is in a hurry, which is itself a kind of power."]})
upsert(WJ["buildings"], {"id": "jc_archive", "name": "The Signal Archive", "kind": "hall", "look": "shoin", "x": 474, "y": 521, "w": 4, "h": 3, "roof": "#2a4a6a", "keeper": "The Archivists", "door": [476, 524],
  "lines": ["A narrow archive of brass shelves and humming lamps. The first signal logs are kept here.", "A sign: Read with the device or not at all."]})
upsert(WJ["places"], {"id": "jade_palace", "name": "The Jade Palace", "rect": [472, 509, 497, 528]})
g = WJ["gates"]; GATE = {"id": "jade_palace_gate", "name": "The Jade Palace gate", "rect": [483, 510, 486, 510], "back": [484, 507], "flag": "jadeAdmitted", "msg": "Two palace guards cross their halberds. 'State your business with the Court. Speak to Captain Dao, at the gate.'"}
for i, x in enumerate(g):
    if x["id"] == GATE["id"]: g[i] = GATE; break
else: g.append(GATE)
save("data/world.json", WJ)
JJ = {"_note": "v0.45.7 (DRAFT). The Jade Court. Standing grows with gifts to the Chamberlain (one a day) and with deeds; titles come at set standing. Edit numbers here.",
 "tiers": [{"id": "visitor", "min": 0, "title": "Visitor"}, {"id": "friend", "min": 25, "title": "Friend of the Court", "gold": 300}, {"id": "guest", "min": 60, "title": "Guest of Honor", "gold": 800}, {"id": "merchant", "min": 100, "title": "Honored Merchant of Jade", "gold": 2000, "flag": "jadeHonored"}],
 "gifts": {"green_tea": 3, "tea_leaves": 1, "pearl": 6, "honey": 2, "cheese": 1}, "bonuses": {"bankOwned": 20, "bankMagnate": 20, "jadeEmpressTold": 15, "platinumSociety": 10, "k9AcrossSeaDone": 5},
 "text": {"menu": "The Chamberlain's desk. What would you like?", "gift": "Offer a gift", "standing": "Ask about my standing", "leave": "Not now", "gave": "Lady Fen accepts the {item} with a small bow. Standing +{n}.", "done": "Lady Fen has already accepted a gift from you today. The Court is patient, not insatiable.", "none": "You have nothing the Court would accept. Tea, pearls, honey and cheese are welcome.",
          "standing": "Standing at Court: {s}. Title: {t}.{next}", "next": " Next: {t} at {m}.", "top": " You have reached the highest title.", "tier": "The Court now calls you {t}.", "reward": "A purse of {n} gold comes with it."},
 "signs": [{"id": "sign_signal_archive", "x": 476, "y": 525, "title": "The Signal Archive", "setFlag": "eighthProof", "needFlag": "jumpDrive", "needText": "A brass cabinet of signal logs. Without a device that speaks its language, it is only brass.", "lines": ["Your JumpDrive hums against the cabinet and wakes. Rows of old signal logs unfold on your phone, dated and stamped in a script nobody here wrote.", "The oldest entry reads: Relay eight online. Origin: not Jon. Not Alex. Source unknown, signal strong. Someone else started this, long before either of them.", "A note in the margin, in Jade script: The towers answer anyone who listens. We only listened first."]}]}
save("data/jade.json", JJ)
NJ = load("data/npcs.json"); SP = load("data/sprites.json"); CJ = load("docs/lore/characters.json"); grp = CJ["people"].setdefault("The Jade Court (proposed)", [])
PEOPLE = [
 ("dao_meiren", "Captain Dao Meiren", 481, 509, "Captain of the Palace Guard", "female", "ponytail", "armor", "#2a3a5a", "#c8b070", 41, ["Captain Dao Meiren. This gate has been closed to more people than you have met.", "The Court admits those who have business. Tell me yours. Then tell me again, slower.", "Tea is permitted in the courtyard. Swords are permitted if you are very rude about them."]),
 ("yun_haolan", "Empress Yun Haolan", 485, 521, "Empress of the Jade Empire", "female", "updo", "gown", "#b8352a", "#f0d878", 52, ["Empress Yun Haolan. Please sit. Everyone stands for me, so I am delighted when someone does not.", "The Empire grows tea, silk, porcelain and quiet. We are good at the last one.", "A signal runs under this palace, under the tea fields, under the sea. We did not make it. We learned to listen to it."]),
 ("wen_zhiyuan", "Prince Consort Wen Zhiyuan", 489, 521, "Prince Consort", "male", "short", "coat", "#3a5a4a", "#e0c878", 54, ["Wen Zhiyuan. I married into the palace and discovered it has more staircases than rooms.", "The Empress rules. I pour the tea and remember her appointments. It is a fair division.", "If you need advice on gardens, I am very qualified. On politics, I am merely married."]),
 ("yun_tairan", "Princess Yun Tairan", 481, 523, "Heir of the Jade Empire", "female", "braid", "dress", "#8a4a7a", "#f0e0f0", 24, ["Princess Yun Tairan. I am the heir, which means I read twice as much and sleep half as much.", "My mother says a ruler listens first. I am practicing. This is me, listening.", "If you have been to the Island of Platinum, tell me everything. They send us tea and I would like to send them questions."]),
 ("mo_gaoyin", "Chancellor Mo Gaoyin", 488, 524, "Chancellor of the Jade Court", "male", "slick", "robe", "#2a4a6a", "#d8c890", 58, ["Chancellor Mo Gaoyin. I manage the Court's paper, which is most of the Court.", "A signal answered the day the Eighth Gate opened. I would like to know why. The Archive may say. Few can read it.", "The Court counts gifts, deeds and manners. We count them honestly, at least in public."]),
 ("fen_aoyue", "Lady Fen Aoyue", 479, 518, "Chamberlain of the Jade Court", "female", "bun", "robe", "#4a6a5a", "#e8d8a0", 46, ["Lady Fen Aoyue, Chamberlain. I keep the Court's standing in a book no one else is allowed to touch.", "A gift is a way of saying: I thought of you before I needed something. The Court notices.", "Tea, pearls, honey, cheese. One a day. Anything more is bribery and I will tell you so kindly."])]
for pid, nm, x, y, role, g_, hair, outfit, prim, acc, age, lines in PEOPLE:
    upsert(NJ["npcs"], {"id": pid, "name": nm, "x": x, "y": y, "cloak": prim, "skin": "#d8a878", "role": role, "where": "The Jade Palace, Kingdom 8", "lines": lines, "proposed": True, "still": True, "bio": role + ". PROPOSED character, DRAFT lines.", "likes": ["green_tea"], "tags": "original fantasy RPG Jade Empire character"})
    base = SP["people"]["lian_quill" if g_ == "female" else "bo_vesper"]; r = copy.deepcopy(base)
    r.update(name=nm, variant="exp1_jade_" + pid, seed=48000 + age, gender=g_, hairstyle=hair, headwear="crown" if pid == "yun_haolan" else "none", outfit=outfit, primary=prim, accent=acc, age=age, face="mature" if g_ == "female" else "round", kingdom="Jade Empire (Kingdom 8)"); SP["people"][pid] = r
    upsert(grp, {"name": nm, "where": "The Jade Palace, Kingdom 8", "who": role + f", age about {age}.", "unique": "Part of the Jade Court.", "design": {"appearance": "See sprite recipe.", "signature": "Court manners", "hook": role}, "setting": "Kingdom 8", "proposed": True}, "name")
def npc(i): return next(n for n in NJ["npcs"] if n["id"] == i)
npc("fen_aoyue")["jcourt"] = True; npc("mo_gaoyin")["quest"] = "signal_archive"; npc("dao_meiren")["stages"] = [{"if": ["k8LandingSeen"], "unless": ["jadeAdmitted"], "set": ["jadeAdmitted"], "lines": ["Captain Dao looks you over, then looks at the sea behind you.", "'You came through the Eighth Gate by sea. Not many do. The Court will see you, Visitor.'", "'Keep your hands visible, your tea warm and your questions short.' The halberds lift."], "toast": "The Palace gate is open to you"}]
for n in NJ["npcs"]:
    if n["id"] == "yun_haolan": n["stages"] = [{"if": ["eighthProof"], "unless": ["jadeEmpressTold"], "set": ["jadeEmpressTold"], "lines": ["Empress Yun Haolan listens while you describe the oldest log. She does not interrupt, which is how you know she is paying attention.", "'Not Jon. Not Alex. Someone older.' She looks out over the courtyard. 'My grandmothers heard the signal before there was a palace here. They built the towers to answer it.'", "'We do not know who started it. We know it is kind. That is enough to build an empire on. Thank you for reading what we could not.'"], "toast": "The Signal Archive: someone older than Jon and Alex began it"}]
save("data/npcs.json", NJ)
txt = (R / "data/sprites.json").read_text(); a = txt.index('\n "people": '); b = txt.index('\n "mobs": ')
(R / "data/sprites.json").write_text(txt[:a] + '\n "people": ' + json.dumps(SP["people"], indent=1, ensure_ascii=False).replace("\n", "\n ") + "," + txt[b:])
(R / "docs/lore/characters.json").write_text(json.dumps(CJ, indent=1, ensure_ascii=False) + "\n")
QZ = load("data/quests.json")
upsert(QZ["quests"], {"id": "signal_archive", "title": "The Oldest Log", "giver": "mo_gaoyin", "kind": "chain", "mapPin": True, "appearsWhen": [{"type": "flag", "id": "jadeAdmitted"}],
  "hint": "Chancellor Mo Gaoyin in the Jade Palace wants the oldest signal log in the Archive read.",
  "done": [["Chancellor Mo Gaoyin", "The Archive answers to you now. The Court will not forget who read it."]],
  "reward": {"gold": 2500, "flags": {"signalArchiveDone": True}},
  "steps": [{"text": "Hear Chancellor Mo Gaoyin out in the Jade Palace.", "dialog": [["Chancellor Mo Gaoyin", "A signal answered the day the Eighth Gate opened. It is in the Archive, in a script our scholars have never cracked."], ["Chancellor Mo Gaoyin", "You carry a device that speaks to old machines. Read the oldest log in the Signal Archive, in the courtyard's southwest corner."]]},
   {"text": "Read the oldest log in the Signal Archive with your JumpDrive.", "wait": {"flag": "eighthProof"}, "mapTargets": [{"xy": [476, 525], "name": "The Signal Archive"}], "again": [["Chancellor Mo Gaoyin", "The cabinet in the Archive, southwest of the courtyard. Hold your JumpDrive to it."]]},
   {"text": "Tell Empress Yun Haolan what the log said.", "wait": {"flag": "jadeEmpressTold"}, "mapTargets": [{"npc": "yun_haolan"}], "again": [["Chancellor Mo Gaoyin", "The Empress should hear it from you, in the courtyard. She will not ask twice, and she will not mind if you tell it badly."]]}]})
save("data/quests.json", QZ)
CR = load("data/crest.json")
upsert(CR["box"]["awards"], {"id": "story:oldest_log", "category": "story", "name": "The Oldest Log", "icon": "eye", "description": "You read the oldest signal log for the Jade Empress.", "when": {"type": "flag", "id": "jadeEmpressTold"}})
upsert(CR["box"]["awards"], {"id": "royal:jade_honored", "category": "royal", "name": "Honored Merchant of Jade", "icon": "crown", "description": "The Jade Court calls you an Honored Merchant.", "when": {"type": "flag", "id": "jadeHonored"}}); save("data/crest.json", CR)
print("jade court built")
