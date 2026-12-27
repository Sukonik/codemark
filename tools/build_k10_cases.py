#!/usr/bin/env python3
"""v0.46.19 The Missing Ferry, Vera, May and Ray (DRAFT). Run AFTER build_k10_refine.py. Idempotent.
1. FIX: the three island quests (The Southern Charter, Dan's Slow Morning, May's First Bloom) are rewritten as chain quests with stages on the people you visit, so they can actually be finished.
2. New recruits (NPC, V9 art and follower card each): Ray Mercer (detective), Vera Ironspur de Fau (replaces the working name Renna Voss), May Coldstone de Fau, Pri Goldleaf, Cana Ivycourt.
   May has reunion scenes with Nora Valcrest and Lima Thorne; the three Moon Guild friends have banter.
3. Case I, The Missing Ferry: the first of the Southern Mysteries (a chain quest with clues, a MarkBook case entry and a smugglers' cove).
All names are Nate's or working names; lore is DRAFT. Player text: no em dashes."""
import json, pathlib, copy, sys
R = pathlib.Path(__file__).resolve().parent.parent
sys.path.insert(0, str(R / "tools"))
from k10_followers import L as LINES
load = lambda p: json.loads((R / p).read_text()); save = lambda p, o, ind=1: (R / p).write_text(json.dumps(o, indent=ind, ensure_ascii=False) + "\n")
def upsert(lst, o, key="id"):
    for i, x in enumerate(lst):
        if x.get(key) == o[key]: lst[i] = o; return
    lst.append(o)
WJ = load("data/world.json"); PJ = load("data/platinum.json"); NJ = load("data/npcs.json"); IJ = load("data/items.json"); FJ = load("data/followers.json"); QZ = load("data/quests.json"); CJ = load("docs/lore/characters.json"); SP = load("data/sprites.json")
NPC = lambda i: next(n for n in NJ["npcs"] if n["id"] == i)
# ---- 1. the island quests, as chain quests
def chain(qid, waits, stages_for):
    q = next(x for x in QZ["quests"] if x["id"] == qid)
    old = q["steps"]; steps = [{"text": old[0]["text"], "dialog": old[0]["dialog"]}]
    for i, (flag, npc) in enumerate(waits, start=1):
        o = old[i]; steps.append({"text": o["text"], "wait": {"flag": flag}, "mapTargets": [{"npc": npc}], "again": o["wait"]})
        n = NPC(npc); n["stages"] = [s for s in n.get("stages", []) if s.get("atQuest", [None])[0] != qid] + [{"atQuest": [qid, i], "set": [flag], "lines": [l if isinstance(l, list) else [n["name"], l] for l in o["dialog"]]}]
    last = old[-1]; steps.append({"text": last["text"], "dialog": last["dialog"]})
    q["kind"] = "chain"; q["steps"] = steps; q["done"] = [[last["dialog"][-1][0], last["dialog"][-1][1]]]
for qid, waits in (("southern_charter", [("charterNing", "ning_marlowe"), ("charterWen", "wen_halloran")]), ("dans_slow_morning", [("danTeru", "teru_netley"), ("danGen", "gen_claybrook")]), ("mays_first_bloom", [("mayPoppy", "poppy_steepwell"), ("mayAsa", "asa_vatwright")])): chain(qid, waits, None)
# ---- 2. the people
def door(bid): return next(b for b in WJ["buildings"] if b["id"] == bid)["door"]
def place_npc(pid, bid, dx):
    d = door(bid); x, y = d[0] + dx, d[1] + 2
    n = NPC(pid); n["x"], n["y"] = x, y
    row = WJ["rows"][y]
    if row[x] not in ".,": WJ["rows"][y] = row[:x] + "." + row[x + 1:]
def person(pid, nm, role, where, gender, age, hair, hc, outfit, prop, prim, acc, body="lean", face=None, expr="smile", skin="#d8a878", headwear="none", **extra):
    face = face or ("soft" if gender == "female" else "mature")
    NJ["npcs"] = [n for n in NJ["npcs"] if n["id"] != pid]
    NJ["npcs"].append({"id": pid, "name": nm, "x": 0, "y": 0, "cloak": prim, "skin": skin, "role": role, "where": where, "lines": LINES[pid]["npc"], "proposed": True, "still": True, "bio": role + ". PROPOSED character, DRAFT lines.", "likes": ["green_tea"], "tags": "original fantasy RPG Kingdom 10", **extra})
    r = copy.deepcopy(SP["people"]["bo_vesper" if gender == "male" else "lian_quill"]); used = {q.get("seed") for q in SP["people"].values()}
    r.update(name=nm, variant="k10_" + pid, seed=next(s for s in range(54000 + 17 * len(SP["people"]), 10 ** 6) if s not in used), gender=gender, hairstyle=hair, hair=hc, headwear=headwear, body=body, face=face, expression=expr, outfit=outfit, prop=prop, asymmetry="rolled sleeve", pose="grounded", flow="sash", primary=prim, accent=acc, skin=skin, age=age, kingdom="Kingdom 10")
    r["preset"]["preset_name"] = "game_" + pid; SP["people"][pid] = r
# Renna Voss (working name) is replaced by Vera Ironspur de Fau
NJ["npcs"] = [n for n in NJ["npcs"] if n["id"] != "renna_voss"]; SP["people"].pop("renna_voss", None)
person("vera_ironspur", "Vera Ironspur de Fau", "Commander of the Rough Riders of Fau", "Rough Rider Camp, Fau City", "female", 32, "sidetails", "#5a3a2a", "ranger", "none", "#6a7a5a", "#d8c8a0", face="mature", expr="confident", skin="#c89468")
person("may_coldstone", "May Coldstone de Fau", "The Frost Commander of Fau", "The Silver Academy, Fau City", "female", 29, "bob", "#a8d8f0", "vestal", "spear", "#7aa8d0", "#eef4fa", face="angular", expr="calm", skin="#eed2bc")
person("ray_mercer", "Ray Mercer", "Independent investigator", "Kairo Harbor, the Southern Sea", "male", 39, "swept", "#2a2018", "coat", "satchel", "#5a4a3a", "#d8c8a0", face="angular", expr="calm", skin="#d8a878", headwear="hat", quest="missing_ferry")
person("pri_goldleaf", "Pri Goldleaf", "Orchard merchant and entrepreneur", "Goldwick, the Central Territories", "female", 31, "waves", "#8a5a2a", "coat", "satchel", "#7a8a3a", "#f0e0a0", expr="smile", skin="#d8a878")
person("cana_ivycourt", "Cana Ivycourt", "Noble diplomat of the Markmel court", "Markmel City, Markmel Kingdom", "female", 33, "longpart", "#3a2a3a", "formal_jade", "scroll", "#4a7a5a", "#e8d8a0", face="mature", expr="calm", skin="#e4b48c")
NJ["npcs"].append({"id": "corin_palewick", "name": "Corin Palewick", "x": 0, "y": 0, "cloak": "#8a7a4a", "skin": "#d8a878", "role": "Merchant waiting for cargo", "where": "Kairo Harbor, the Southern Sea", "proposed": True, "still": True, "bio": "Merchant waiting for cargo. PROPOSED character, DRAFT lines.", "likes": ["bread"], "tags": "original fantasy RPG Kingdom 10 mystery",
                   "lines": ["Corin Palewick. I have forty crates of lamp oil somewhere out there on the sea, and a very short temper about it.", "I paid in full and in advance. The sea is not supposed to take deposits.", "If you find my oil, tell me. If you find the ferry, tell Ray. If you find the thief, tell no one and let me know first."]})
r = copy.deepcopy(SP["people"]["bo_vesper"]); r.update(name="Corin Palewick", variant="k10_corin_palewick", seed=next(s for s in range(54900, 10 ** 6) if s not in {q.get("seed") for q in SP["people"].values()}), gender="male", hairstyle="waves", hair="#6a5a3a", headwear="none", body="lean", face="mature", expression="calm", outfit="tunic", prop="satchel", asymmetry="rolled sleeve", pose="grounded", flow="sash", primary="#8a7a4a", accent="#e8d098", skin="#d8a878", age=44, kingdom="Kingdom 10")
r["preset"]["preset_name"] = "game_corin_palewick"; SP["people"]["corin_palewick"] = r
for pid, bid, dx in (("vera_ironspur", "fc_camp", -4), ("may_coldstone", "fc_academy", -4), ("ray_mercer", "ch_hall", -4), ("pri_goldleaf", "gw_exchange", 4), ("cana_ivycourt", "mk_council", -4), ("corin_palewick", "ch_fish", 4)): place_npc(pid, bid, dx)
for b in WJ["buildings"]:
    if b["id"] == "fc_camp": b["keeper"] = "Vera Ironspur de Fau"
# ---- the followers (their own lines) and the Moon Guild pairs
def follower(fid, perk, ptext, label, weapon, hit, ms):
    nm = NPC(fid)["name"]; first = nm.split()[0]; ln = LINES[fid]
    upsert(FJ["followers"], {"id": fid, "perk": perk, "perkText": first + " " + ptext, "role": "combat", "roleLabel": label, "weapon": weapon, "hit": hit, "everyMs": ms, "join": ln["join"][0], "advice": [], "buffName": first + "'s Way", "buffText": first + " " + ptext,
        "talk": {"join": ln["join"], "kinship": ln["kin"], "romance": ln["rom"], "later": {"any": ln["later"], "kinship": ln["later_kin"], "romance": ln["later_rom"]}}})
follower("ray_mercer", {"luckPct": 4, "nightDmg": 2}, "has a little luck and hits 2 harder after dark. He notices what everyone else walks past.", "Detective with a lantern and a knife", "dagger", 5, 900)
follower("vera_ironspur", {"rangedDmg": 3, "luckPct": 1}, "hits 3 harder at range. She shoots from the saddle and rarely misses twice.", "Mounted gunfighter", "slingshot", 5, 750)
follower("may_coldstone", {"meleeDmg": 2, "defense": 1}, "hits 2 harder in melee and takes 1 less damage. The air around her is always a little cooler.", "Frost spear commander", "spear", 7, 1000)
follower("pri_goldleaf", {"xp_commerce": 15, "luckPct": 2}, "earns 15 percent more Commerce XP and a little luck. She prices everything and remembers every kindness.", "Orchard merchant", "dagger", 4, 1000)
follower("cana_ivycourt", {"xp_stewardship": 15, "defense": 1}, "earns 15 percent more Stewardship XP and takes 1 less damage. Nobody argues with her twice.", "Court diplomat", "wand", 4, 1100)
PAIRS = [("may_coldstone", "nora_valcrest", [[["May", "Nora Valcrest. You still stand like you are balancing a cup of tea on your head."], ["Nora", "May Coldstone. You still look like you are about to freeze the room. Welcome back to the living."], ["May", "I missed the wind in your voice."], ["Nora", "I missed you being rude about it."]], [["Nora", "Do you remember the night we stole the practice lanterns?"], ["May", "I remember who got caught. It was not me."], ["Nora", "It was absolutely you. You laughed."], ["May", "I laughed because you were holding all five. It was a very good evening."]]]),
         ("may_coldstone", "lima_thorne", [[["Lima", "May. Your hair is still the color of a winter morning. You look well."], ["May", "Lima Thorne. You look like you still polish your blade before breakfast."], ["Lima", "I do. Some of us have standards."], ["May", "Some of us have an unbroken streak of cold tea. I will take mine."]], [["May", "Do you still sing when you clean armor?"], ["Lima", "Quietly. Why, do you want to join the chorus?"], ["May", "Only to correct your pitch."], ["Lima", "That is exactly what I was afraid of."]]])]
for a, b, talks in PAIRS:
    FJ["pairs"] = [p for p in FJ["pairs"] if not (p["a"] == a and p["b"] == b)] + [{"a": a, "b": b, "talks": talks}]
# May's reunion scenes (a stage fires when Nora or Lima is in your active party)
ST = [{"party": ["nora_valcrest", "lima_thorne"], "unless": ["mayReunionBoth"], "set": ["mayReunionBoth", "mayReunionNora", "mayReunionLima"], "lines": [["Nora Valcrest", "May Coldstone. We heard you were in Fau and did not believe it."], ["Lima Thorne", "We believed it. We just wanted to see your face when we turned up."], ["May Coldstone", "Both of you. In the same room. Yuhold must have gone very quiet."], ["May Coldstone", "I left because the Guild had begun to value discipline over people. I do not regret it. I miss you both every winter."], ["Nora Valcrest", "Then come back to us, even for a visit. The door is not locked."], ["May Coldstone", "I serve Fau and its people. Whatever happens, I will not forget the Moon. Thank you for finding me."]]},
      {"party": ["nora_valcrest"], "unless": ["mayReunionNora"], "set": ["mayReunionNora"], "lines": [["Nora Valcrest", "May Coldstone. I stood at the Moon Guild gate for a week after you left."], ["May Coldstone", "Nora. I know. I walked past on my way out and could not look at you. It was the worst winter of my life."], ["Nora Valcrest", "You could have told me where you were going."], ["May Coldstone", "I did not know. I only knew I could not stay. Now I do know, and it is Fau, and it suits me."], ["Nora Valcrest", "Then I am glad. Bring tea next time. And bring Lima."]]},
      {"party": ["lima_thorne"], "unless": ["mayReunionLima"], "set": ["mayReunionLima"], "lines": [["Lima Thorne", "May. You carry a spear now. It suits you far better than the training blade."], ["May Coldstone", "Lima Thorne. Still the one who noticed things first. How is the Guild?"], ["Lima Thorne", "Strict, proud and short of people like you."], ["May Coldstone", "Then I am sorry for the shortage, and I am not sorry for the road. Tell Nora I am well."], ["Lima Thorne", "Tell her yourself. She would like that more than anything."]]}]
NPC("may_coldstone")["stages"] = ST
# ---- 3. Case I: the Missing Ferry
def spot(x, y, ch="n"):
    c = sorted(((abs(xx - x) + abs(yy - y), xx, yy) for yy in range(y - 6, y + 7) for xx in range(x - 6, x + 7) if WJ["rows"][yy][xx] == ch), key=lambda q: q[0])
    return c[0][1], c[0][2]
PLANK = spot(246, 320); WRECK = spot(228, 350); COVE = spot(286, 347)
for i, nm, (x, y), t, need, setf, give, lines in (
 ("sign_ferry_plank", "A splintered plank", PLANK, "A piece of ship's planking washed up by the pier. The edge is straight and clean, not splintered by the sea.", "ferryCorin", "ferryPlank", None, ["A piece of planking from the ferry, washed up against the pier stones.", "The end is cut flat and clean, with fresh saw marks. Somebody took this off the hull on purpose. Ray would want to know.", "Tucked in the grain is a scrap of oilcloth stamped with a small gull and the word Errand."]),
 ("sign_ferry_wreck", "The Gull's Errand", WRECK, "The ferry lies on its side in the sand, stripped.", "ferryPlank", "ferryWreckFound", None, ["The Gull's Errand lies beached on a lonely stretch of the south-west coast. No crew, no cargo, no cargo marks left on the hull.", "The deck has been swept and the lanterns taken. Somebody planned this to look like a wreck, and did a tidy job.", "In the mud there are many boot prints, all leading east along the shore, toward the cove."]),
 ("sign_ferry_cache", "A smugglers' cache", COVE, "A hollow behind the rocks, hung with canvas.", "ferryWreckFound", "ferryLedger", {"smugglers_ledger": 1}, ["Behind the canvas is a damp cache: crates of lamp oil, rolled charts and a battered ledger tied in oilcloth.", "The ledger lists every crossing the Errand made this season, with a second set of figures in the margin. The margin names a buyer on Mori Island and a contact in Ashbridge.", "You take the ledger. Whoever runs this operation is bigger than a few boatmen."])):
    needText = {"ferryCorin": "Nothing here yet. You have not spoken to enough people to know what to look for.", "ferryPlank": "A lonely stretch of beach. You have no reason to search it yet.", "ferryWreckFound": "A dark hollow in the rocks. You are not sure why you would search it."}[need]
    upsert(PJ["signs"], {"id": i, "x": x, "y": y, "title": nm, "lines": lines, "needFlag": need, "needText": needText, "setFlag": setf, "toast": "A new clue is recorded in your MarkBook.", **({"give": give} if give else {})})
upsert(IJ["items"], {"id": "smugglers_ledger", "name": "Smugglers' ledger", "value": 0, "color": "#6a4a2a", "quest": True, "icon": "gem", "cat": "quest", "blurb": "A battered ledger tied in oilcloth. It lists the Errand's crossings and names a buyer on Mori and a contact in Ashbridge. DRAFT."})
# the cove is wild (smugglers), placed before the peaceful island so it wins the lookup
cx, cy = COVE
upsert(WJ["places"], {"id": "kairo_smuggler_cove", "name": "The Smugglers' Cove", "rect": [cx - 9, cy - 5, cx + 5, cy + 9], "wild": True})
WJ["places"].insert(0, WJ["places"].pop(next(i for i, p in enumerate(WJ["places"]) if p["id"] == "kairo_smuggler_cove")))
WJ["spawns"] = [s for s in WJ["spawns"] if s.get("note") != "ferry cove"] + [{"enemy": "bandit", "rect": [cx - 8, cy - 4, cx + 4, cy + 8], "max": 4, "near": 640, "roam": 5, "note": "ferry cove"}]
TEXT = "Ray Mercer"
upsert(QZ["quests"], {"id": "missing_ferry", "title": "The Missing Ferry", "giver": "ray_mercer", "kind": "chain", "case": True, "mapPin": True, "appearsWhen": [{"type": "discovered", "id": "coralhearth"}],
 "hint": "Ray Mercer, an independent investigator at Kairo Harbor, is looking into a ferry that never arrived.",
 "done": [["Ray Mercer", "Case closed, for now. The Southern Ferry is running as normal, and I have a ledger that says the Errand was only the first boat. Come and find me when you are ready for the next one."]],
 "reward": {"gold": 500, "flags": {"caseFerryDone": True}},
 "clues": [{"flag": "ferryTeru", "text": "Teru Netley: the Gull's Errand left at dusk with a single lantern lit, against harbor rules."}, {"flag": "ferryCorin", "text": "Corin Palewick: forty crates of lamp oil, paid for in full by a stranger who insisted on the Errand."}, {"flag": "ferryPlank", "text": "A plank cut cleanly from the hull, with an Errand scrap in the grain. It did not break; it was taken."}, {"flag": "ferryWreckFound", "text": "The Gull's Errand beached on the south-west coast, stripped, with many boot prints leading east."}, {"flag": "ferryLedger", "text": "A smugglers' ledger naming a buyer on Mori Island and a contact in Ashbridge."}],
 "suspects": [{"npc": "corin_palewick", "note": "Nervous, and the one who paid up front."}, {"npc": "teru_netley", "note": "Saw the ferry leave. Knows the coast."}],
 "steps": [{"text": "Hear Ray Mercer out at Kairo Harbor.", "dialog": [["Ray Mercer", "Ray Mercer, independent. A merchant ferry called the Gull's Errand left Kairo for Mori three nights ago and never arrived. The harbor office has already filed it as lost to the sea."], ["Ray Mercer", "The sea does not usually take boats that politely. Start with the harbormaster, Teru Netley, then talk to the merchants who are waiting on cargo. I will meet you at the pier."]]},
   {"text": "Interview the harbormaster, Teru Netley.", "wait": {"flag": "ferryTeru"}, "mapTargets": [{"npc": "teru_netley"}], "again": [["Ray Mercer", "Teru Netley, at the Harbor Hall. He sees every boat that leaves. Ask what he noticed."]]},
   {"text": "Speak with Corin Palewick, a merchant waiting for cargo at the fish stall.", "wait": {"flag": "ferryCorin"}, "mapTargets": [{"npc": "corin_palewick"}], "again": [["Ray Mercer", "A merchant named Corin Palewick is waiting on a cargo near the fish stall. Ask who booked the crossing."]]},
   {"text": "Inspect the recovered plank on the beach near the pier.", "wait": {"flag": "ferryPlank"}, "mapTargets": [{"xy": list(PLANK), "name": "The splintered plank"}], "again": [["Ray Mercer", "A plank washed up on the beach north-west of the pier. Look at it closely."]]},
   {"text": "Find the abandoned ferry along the south-west coast.", "wait": {"flag": "ferryWreckFound"}, "mapTargets": [{"xy": list(WRECK), "name": "The Gull's Errand"}], "again": [["Ray Mercer", "If the boat was left rather than lost, it is on the coast somewhere. The south-west shore is quiet enough to hide one."]]},
   {"text": "Search the smugglers' cove on the south-east coast. Expect company.", "wait": {"flag": "ferryLedger"}, "mapTargets": [{"xy": list(COVE), "name": "The smugglers' cache"}], "again": [["Ray Mercer", "The boot prints lead east to a cove. Those men will not be friendly. Mind yourself."]]},
   {"text": "Show Ray Mercer the ledger.", "dialog": [["Ray Mercer", "A ledger, an oilskin and a smuggler with a guilty conscience. This is the real thing."], ["Ray Mercer", "The margin names a buyer on Mori and a contact in Ashbridge. Whoever it is, they run more than one boat. I will work from the notes."], ["Ray Mercer", "Thank you. The ferry runs again, the merchants get their oil, and you have my gratitude and five hundred gold. I may have more work, if you care for it."]]}]})
for npc, step, flag, lines in (("teru_netley", 1, "ferryTeru", [["Teru Netley", "Ray sent you? Good. Somebody ought to ask. The Gull's Errand left at dusk three nights ago with a single lantern lit, which is against every rule I have ever enforced."], ["Teru Netley", "Her captain, a fellow named Hobb, was a careful man. He did not set out on a bad night. And he did not look at me when he cast off. Hobb always looked at me."], ["Teru Netley", "Ask the merchants. Someone booked that crossing, and someone paid well enough to make a careful man careless."]]),
                               ("corin_palewick", 2, "ferryCorin", [["Corin Palewick", "Ray's helper, is it? I will tell you what I told the harbor office, and they wrote down none of it."], ["Corin Palewick", "Forty crates of lamp oil, paid for in full by a stranger in a grey coat who insisted on the Errand and nothing else. Not the other ferries. The Errand."], ["Corin Palewick", "He had a bandage on his left hand and he never gave his name. Find that coat and you have found my oil."]])):
    n = NPC(npc); n["stages"] = [s for s in n.get("stages", []) if s.get("atQuest", [None])[0] != "missing_ferry"] + [{"atQuest": ["missing_ferry", step], "set": [flag], "lines": lines}]
# the three big regions are listed before the Central Territories so standing in Fau says Fau (the wild biomes and battlefields are listed earlier and stay wild)
pl = WJ["places"]; ct = next(p for p in pl if p["id"] == "central_territories"); pl.remove(ct); pl.insert(next(i for i, p in enumerate(pl) if p["id"] == "fau") + 1, ct)
# ---- registry and write
grp = CJ["people"].setdefault("Kingdom 10 (proposed)", [])
grp[:] = [p for p in grp if p["name"] != "Renna Voss"]
for pid, nm, role, where in (("vera_ironspur", "Vera Ironspur de Fau", "Commander of the Rough Riders of Fau", "Rough Rider Camp, Fau City"), ("may_coldstone", "May Coldstone de Fau", "The Frost Commander of Fau, a former Moon Guild trainee", "The Silver Academy, Fau City"), ("ray_mercer", "Ray Mercer", "Independent investigator", "Kairo Harbor, the Southern Sea"),
                              ("pri_goldleaf", "Pri Goldleaf", "Orchard merchant and entrepreneur", "Goldwick, the Central Territories"), ("cana_ivycourt", "Cana Ivycourt", "Noble diplomat of the Markmel court", "Markmel City, Markmel Kingdom"), ("corin_palewick", "Corin Palewick", "Merchant waiting for cargo", "Kairo Harbor, the Southern Sea")):
    upsert(grp, {"name": nm, "where": where, "who": role + ".", "unique": "A person of Kingdom 10.", "design": {"appearance": "See sprite recipe.", "signature": "Their own manner", "hook": "Kingdom 10"}, "setting": "Kingdom 10", "proposed": True}, "name")
save("data/world.json", WJ); save("data/platinum.json", PJ); save("data/npcs.json", NJ); save("data/items.json", IJ); save("data/followers.json", FJ); save("data/quests.json", QZ)
(R / "docs/lore/characters.json").write_text(json.dumps(CJ, indent=1, ensure_ascii=False) + "\n")
txt = (R / "data/sprites.json").read_text(); a_ = txt.index('\n "people": '); b_ = txt.index('\n "mobs": ')
(R / "data/sprites.json").write_text(txt[:a_] + '\n "people": ' + json.dumps(SP["people"], indent=1, ensure_ascii=False).replace("\n", "\n ") + "," + txt[b_:])
print("cases built:", PLANK, WRECK, COVE)
