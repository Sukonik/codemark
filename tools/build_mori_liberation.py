#!/usr/bin/env python3
"""v0.46.33 Liberation of Mori (DRAFT). Run AFTER build_rift_trials.py. Idempotent.
Zelt occupies Mori for EVERY player (about five days after you first see the Rift Guild, or a day after the sixth trial). Recruitment decides who helps you and who fights you, never whether it happens.
Chapters: I Mori Has Fallen, II The Free Mori Resistance, III The Southern Stronghold (real-time battles, followers welcome), IV A Free Mori. Headquarters: the Rune Keep if rebuilt, else the old Rune Guild Hall.
Local to Mori: needs no coronation, works for Knights, and leaves the Rising Silver Tiger and New Golden Lion paths open. Lore is DRAFT. Player text: no em dashes. V9 art."""
import json, pathlib, copy, sys
R = pathlib.Path(__file__).resolve().parent.parent
sys.path.insert(0, str(R / "tools"))
load = lambda p: json.loads((R / p).read_text()); save = lambda p, o, ind=1: (R / p).write_text(json.dumps(o, indent=ind, ensure_ascii=False) + "\n")
def upsert(lst, o, key="id"):
    for i, x in enumerate(lst):
        if x.get(key) == o[key]: lst[i] = o; return
    lst.append(o)
WJ = load("data/world.json"); NJ = load("data/npcs.json"); IJ = load("data/items.json"); QZ = load("data/quests.json"); SP = load("data/sprites.json"); CJ = load("docs/lore/characters.json"); RF = load("data/rift.json"); CR = load("data/crest.json"); RG = load("data/riftguild.json")
MINE = {"aldo_fenwick", "marta_rowe", "hobb_tarrant", "ines_calloway", "devin_kerr", "orla_pennick", "rurik_staines", "nell_hartwick", "teodor_brightmark", "jasper_seaguard", "emi_ferncrest"}
NJ["npcs"] = [n for n in NJ["npcs"] if n["id"] not in MINE]   # rebuilt below, so a rerun picks the same spots
rows = WJ["rows"]; NPC = lambda i: next(n for n in NJ["npcs"] if n["id"] == i)
say = lambda sp, *ls: [[sp, l] for l in ls]
# ---- 1. the stronghold place (wild: Zelt's garrison lives on the open battle ground), enemies and tier-scaled spawns
upsert(WJ["places"], {"id": "rift_stronghold", "name": "Zelt's Southern Stronghold", "rect": [214, 432, 236, 439], "wild": True}); p = WJ["places"].pop(next(i for i, q in enumerate(WJ["places"]) if q["id"] == "rift_stronghold")); WJ["places"].insert(0, p)
E_ = IJ["enemies"]; M = SP["mobs"]; SEEDS = {"zelt_soldier": 7783001, "zelt_pikeman": 7783002}
def enemy(eid, nm, hp, dmg, spd, xp, art, tallyN=None):
    E_[eid] = {"like": "bandit", "name": nm, "hp": hp, "damage": dmg, "speed": spd, "xp": xp, "rescue": False, "pilfer": None, "tactics": "tactical", "aggro": 220, "onKill": {"tally": {"key": "zelt_soldier", "n": 8, "flag": "moriGarrison", "label": "Zelt soldiers"}}}
    b0 = copy.deepcopy(M["bandit"]); b0["recipe"].update(name=nm, seed=SEEDS[eid], headwear="none", variant=eid, **art); M[eid] = b0
enemy("zelt_soldier", "Zelt Soldier", 34, 4, 56, 40, dict(primary="#b8892a", accent="#7a1a2a", outfit="armor", prop="sword"))
enemy("zelt_pikeman", "Zelt Pikeman", 48, 5, 50, 52, dict(primary="#a87a2a", accent="#7a1a2a", outfit="armor", prop="spear", body="broad"))
SPAWN = lambda e, mx, need, note: {"enemy": e, "rect": [215, 433, 235, 438], "max": mx, "hours": [0, 24], "roam": 5, "needFlag": need, "unlessFlag": "moriGarrison", "note": "mori " + note}
WJ["spawns"] = [s for s in WJ["spawns"] if not (s.get("note") or "").startswith("mori ")] + [SPAWN("zelt_soldier", 4, "moriStronghold", "garrison"), SPAWN("zelt_soldier", 3, "moriBig", "garrison big"), SPAWN("zelt_pikeman", 3, "moriFull", "garrison full")]
# ---- 2. people: the occupiers, the commander, and two of the island's own
def person(pid, nm, x, y, role, where, gender, age, hair, hc, outfit, prop, prim, acc, skin, face, expr, body="lean", iris="#3a2418", need=None, hide=None, lines=(), base="lian_quill"):
    NJ["npcs"] = [n for n in NJ["npcs"] if n["id"] != pid]
    n = {"id": pid, "name": nm, "x": x, "y": y, "cloak": prim, "skin": skin, "role": role, "where": where, "lines": list(lines), "proposed": True, "still": True, "bio": role + ". PROPOSED character, DRAFT lines.", "likes": ["green_tea"], "tags": "original fantasy RPG Kingdom 10 Mori occupation"}
    if need: n["needsFlag"] = need
    if hide: n["hideFlag"] = hide
    NJ["npcs"].append(n)
    r = copy.deepcopy(SP["people"][base]); used = {q.get("seed") for q in SP["people"].values() if q.get("name") != nm}
    r.update(name=nm, variant="k10_" + pid, seed=next(s for s in range(60100, 10 ** 6) if s not in used), gender=gender, species="human", hairstyle=hair, hair=hc, headwear="none", body=body, face=face, expression=expr, outfit=outfit, prop=prop, asymmetry="rolled sleeve", pose="grounded", flow="sash", primary=prim, accent=acc, skin=skin, age=age, iris=iris, kingdom="Kingdom 10"); r.pop("costume", None); r["preset"]["preset_name"] = "game_" + pid; SP["people"][pid] = r
    upsert(CJ["people"].setdefault("Kingdom 10 (proposed)", []), {"name": nm, "where": where, "who": role + ".", "unique": "A person of the Mori occupation.", "design": {"appearance": "See sprite recipe.", "signature": "Their own manner", "hook": "Liberation of Mori"}, "setting": "Kingdom 10", "proposed": True}, "name")
def clear(x, y, d=9):
    import math
    cands = sorted(((abs(dx) + abs(dy), x + dx, y + dy) for dy in range(-d, d + 1) for dx in range(-d, d + 1)))
    for _, xx, yy in cands:
        if rows[yy][xx] not in ".,n": continue
        if any(math.hypot(xx - b["door"][0], yy - b["door"][1]) <= 2.6 or (b["x"] - 1 <= xx <= b["x"] + b["w"] and b["y"] - 1 <= yy <= b["y"] + b["h"]) for b in WJ["buildings"]): continue
        if any(math.hypot(xx - n["x"], yy - n["y"]) < 4 for n in NJ["npcs"] if abs(n["y"] - yy) < 6 and abs(n["x"] - xx) < 6): continue
        if any(s["x"] == xx and s["y"] == yy for s in load("data/platinum.json")["signs"]): continue
        return xx, yy
    raise SystemExit(("no open ground", x, y))
OCC = [("aldo_fenwick", "Aldo Fenwick", 252, 396, "male", "buzz", "#5a3a22"), ("marta_rowe", "Marta Rowe", 255, 398, "female", "bob", "#3a2a1a"), ("hobb_tarrant", "Hobb Tarrant", 258, 402, "male", "swept", "#6a4a2a"), ("ines_calloway", "Ines Calloway", 249, 401, "female", "braid", "#2a1a12"), ("devin_kerr", "Devin Kerr", 262, 397, "male", "buzz", "#2a2018"),
       ("orla_pennick", "Orla Pennick", 276, 424, "female", "bob", "#7a4a2a"), ("rurik_staines", "Rurik Staines", 270, 422, "male", "swept", "#4a3a2a"), ("nell_hartwick", "Nell Hartwick", 266, 431, "female", "ponytail", "#8a5a2a")]
OCCL = [["Zelt garrison. Move along, citizen. The island is under the protection of the Crown of Zelt.", "Orders are orders. Please do not stand near the flag."], ["Garrison of Zelt. The harbor is under inspection until further notice.", "I am only doing my job. I did not choose this posting."], ["Zelt patrol. We are told it is for your own good. I hope somebody explains that to the locals.", "Papers, please. Everyone's papers."]]
for i, (pid, nm, x, y, g, hs, hc) in enumerate(OCC):
    xx, yy = clear(x, y); person(pid, nm, xx, yy, "Zelt soldier, occupying Mori", "Mori Island, under occupation", g, 20 + (i * 3) % 14, hs, hc, "armor", "spear" if i % 2 else "sword", "#b8892a", "#7a1a2a", "#d8a878" if i % 2 else "#e0b898", "angular" if g == "male" else "soft", "calm", body="athletic" if g == "male" else "lean", need="moriOccupied", hide="moriLiberated", lines=OCCL[i % 3])
person("teodor_brightmark", "Commander Teodor Brightmark", 226, 436, "Zelt's commander on Mori", "The Southern Stronghold, Mori", "male", 46, "swept", "#8a8a92", "armor", "sword", "#b8892a", "#7a1a2a", "#d8a878", "mature", "calm", body="broad", need="moriStronghold", hide="moriLiberated", lines=["Commander Teodor Brightmark, for the Crown of Zelt. I follow orders and I keep order. If you are here to take the island back, you may try.", "The Prince wants this shore quiet. I am quiet. It is the people who are loud.", "I admire a resistance. It makes my soldiers practice."])
for pid, nm, x, y, role, g, age, hs, hc, outfit, prop, prim, acc, face, lines in (
  ("jasper_seaguard", "Jasper Seaguard", 258, 394, "Harbor guard captain of Mori", "male", 44, "buzz", "#4a3a2a", "armor", "spear", "#2a5a7a", "#c8d0e0", "mature", ["Jasper Seaguard, harbor guard of Mori. I have kept this harbor for twenty years and no foreign flag has stood on my pier.", "Zelt's soldiers are polite. That is the worst of it.", "My guards are scattered. Some are watching, some are hiding. A few are waiting for someone to tell them it is safe to be brave."]),
  ("emi_ferncrest", "Emi Ferncrest", 246, 396, "Innkeeper of Mori Harbor", "female", 39, "buns", "#6a5a3a", "apron", "tankard", "#5a7a4a", "#e8d8a0", "soft", ["Emi Ferncrest, innkeeper. Rooms upstairs, soup on the stove and a cellar door I never discuss.", "Zelt pays me for rooms. I pay Mara for her silence on what I overhear. It evens out.", "If you hear a knock, two short and one long, that is a friend. Anything else, I never heard it."])):
    xx, yy = clear(x, y); person(pid, nm, xx, yy, role, "Mori Harbor, the Southern Sea", g, age, hs, hc, outfit, prop, prim, acc, "#d8a878", face, "calm", lines=lines)
# the Zelt officials leave when the island is free; ordinary residents stay
for pid in ("gareth_goldshore", "brin_aldermark", "pell_marrow", "tavi_rook"): NPC(pid)["hideFlag"] = "moriLiberated"
for gid in ("sakura_kikka", "miyuki_neko", "shio_pinku", "fani_juhoshu", "dina_mitsuri", "cam_pike"): NPC(gid)["hideFlag"] = "moriHostile_" + gid   # a Guardian who sides with Zelt leaves the courtyard for the stronghold
# ---- 3. rift.json: the occupation scenes, battle lines, the commander
GENERIC = lambda nm, intro, down, loss, divided=None: {"intro": intro, "down": down, "loss": loss, **({"divided": divided} if divided else {})}
BATTLE = {
 "sakura_kikka": GENERIC("Sakura Kikka", ["Sakura Kikka: So it is you. I was told to hold this ground, and I always do what I am told. Do not take it personally. I will not.", "Sakura Kikka: Same moves as the courtyard. Different stakes. Do your worst."], ["Sakura Kikka: Ha. Down, in a real fight. That is a lesson I will keep.", "Sakura Kikka: I stand down. The ledger will understand. I think I always knew whose side I wanted."], ["Sakura Kikka: Not this time. Get up. The garrison is behind me and they are not gentle."]),
 "miyuki_neko": GENERIC("Miyuki Neko", ["Miyuki Neko: Hold still. I would hate to have to stun you in front of the soldiers. Actually, I would not.", "Miyuki Neko: They pay well. You pay in promises. I am going to enjoy this."], ["Miyuki Neko: Hm. The lightning missed, for once. I am going to sit down. Do not look at me like that."], ["Miyuki Neko: Zap. Try again when the sparks fade."]),
 "shio_pinku": GENERIC("Shio Pinku", ["Shio Pinku: I am sorry. I serve Prince Henri. I will not stand aside, even for you.", "Shio Pinku: Please do not make me cast the big one."], ["Shio Pinku: My barrier broke. I am so sorry. And, um, I am so relieved."], ["Shio Pinku: I am sorry! Please get up. I can heal you, after, if you let me."]),
 "fani_juhoshu": GENERIC("Fani Juhoshu", ["Fani Juhoshu: The contract is a contract. Zelt paid for this shore, and I deliver. Nothing personal.", "Fani Juhoshu: Keep moving and keep your head down."], ["Fani Juhoshu: Out of ammunition and out of employers. That is a good day for a free woman."], ["Fani Juhoshu: Clean shot. Come back with a better plan."]),
 "dina_mitsuri": GENERIC("Dina Mitsuri", ["Dina Mitsuri: Um. Please do not make me do this. I do not want to. But they said I must.", "Dina Mitsuri: Please step out of the ring when it glows. Please."], ["Dina Mitsuri: Oh. I lost. I am so sorry. Please, I do not want to hurt anyone any more."], ["Dina Mitsuri: I am so sorry! Are you all right? Please try again, and please step out of the ring."], ["Dina Mitsuri: Cam is with you, is she? I thought she would be. I am not angry. I am just a little bit lost."]),
 "cam_pike": GENERIC("Cam Pike", ["Cam Pike: I heal the soldiers, I heal the islanders and now I stand in the way. Please be gentle. I will not be.", "Cam Pike: Dina, are you ready? Right. Here we go."], ["Cam Pike: I am done. Please sit. Let me heal that cut. I should have said yes the first time."], ["Cam Pike: Oh dear. Let me heal you, and then we can try again."], ["Cam Pike: Dina is with you, is she? I am happy for her. I am a little jealous. Let us finish this."]),
 "duo_dina": GENERIC("Dina and Cam", ["Dina Mitsuri: Cam and I are standing here together. We were told to. I am sorry in advance.", "Cam Pike: I will keep her steady. You keep your head."], ["Cam Pike: We are down, and I am glad. Dina, please sit. It is over.", "Dina Mitsuri: Thank you. I did not want to hurt anyone. I think I always wanted to be on your side."], ["Dina Mitsuri: We won this time, and I feel terrible. Please try again."]),
}
CMDR = {"name": "Commander Teodor Brightmark", "npc": "teodor_brightmark", "flee": "The commander lowers his sword. The battle is paused.", "def": {"jon": True, "paper": True, "human": True, "size": [44, 62], "mechanic": "duel", "meleeMult": 1.0, "id": "zelt_commander", "riftId": "commander", "name": "Commander Teodor Brightmark", "art": "teodor_brightmark", "hp": 780, "damage": 6, "speed": 64, "xp": 1500, "hitMs": 1200, "duel": {"waveEvery": 2600, "waveRange": 340, "waveDmg": 8, "waveColor": 0xffd040, "dashEvery": 4200, "dashRange": 240, "dashWindup": 420, "dashMult": 3.4, "dashDmg": 9, "comboN": 2, "guardMs": 1500, "openMs": 2100, "heavyEvery": 5400, "heavyRange": 100, "heavyMin": 14, "heavyMax": 26, "heavyRadius": 86, "heavyWindup": 760, "heavyKnock": 90, "shockEvery": 7200, "shockRadius": 110, "shockDmg": 12, "shockWindup": 800}},
        "intro": ["Commander Teodor Brightmark: You have cleared my garrison and my Guardians. I will not pretend that does not matter.", "Commander Teodor Brightmark: But the Prince gave me a shore to hold, and I will hold it with this blade. Come, then.", "Teodor draws a heavy sword. He dashes in pairs, hurls golden bolts and slams the ground with a ring of warning. Strike after his dashes."],
        "down": ["Commander Teodor Brightmark: The Prince will hear that Mori held. I will tell him myself.", "Commander Teodor Brightmark: Pull the banners down. My soldiers will leave on the evening tide. I will take them. No more blood, I give you my word."], "loss": ["Commander Teodor Brightmark: Not today. Rest. The shore will still be here."]}
RF["mori"] = {"_note": "v0.46.33 (DRAFT). Zelt occupies Mori for every player. Recruited Guardians never turn on you; the others hold the stronghold.", "proclaim": say("Gareth Goldshore", "People of Mori. By order of Prince Henri Mercant de Zelt, and for the safety of the island, the Crown of Zelt now holds the harbor, the south shore and the embassy grounds.", "Daily life continues. The harbor is open to peaceful trade. Gatherings are not. The Rift Trials are suspended until further notice.", "Anyone who obstructs the garrison will be treated as an enemy of the Crown. Anyone who assists it will be remembered kindly. Thank you for your cooperation."),
  "jinClosed": ["The Representative has closed the Ledger by order of the garrison. I am forbidden to register a trial. I will not forget the keys, though, and I will not hand them over.", "When the shore is free, come back. I will open the book in front of everyone."], "battle": BATTLE, "commander": CMDR,
  "liberated": say("Mara Irontown", "The banners are down. The ships are leaving on the tide. Mori is ours again, and the island will remember who did it.", "Jin has already unlocked the Ledger. And I hear some of the Guardians are willing to talk, now that nobody is giving them orders."), "tiers": {"ally": "All six Guardians stand with you: only Zelt's soldiers remain.", "limited": "Four or five Guardians stand with you: a little hostile Rift support.", "significant": "Two or three Guardians stand with you: significant hostile Rift support.", "full": "Zero or one Guardian stands with you: the full strength of the occupation."}}
save("data/rift.json", RF)
# ---- 4. the quest chain (Mara gives it; HQ is the Rune Keep if it was rebuilt, else the old hall)
QID = "liberation_of_mori"
def st(text, flag=None, targets=None, again=None, dialog=None):
    s = {"text": text}
    if dialog: s["dialog"] = dialog
    if flag: s["wait"] = {"flag": flag}; s["mapTargets"] = targets; s["again"] = again
    return s
upsert(QZ["quests"], {"id": QID, "title": "Liberation of Mori", "giver": "mara_ironpetal", "kind": "chain", "mapPin": True, "appearsWhen": [{"type": "flag", "id": "moriOccupied"}], "hint": "Zelt has taken Mori. Mara Irontown is organizing the resistance.",
 "done": [["Mara Irontown", "Mori is free because of you, and the island will not forget it. The guild, the harbor and the Ledger are open to you for as long as there is a Mori."]], "reward": {"gold": 1200, "flags": {"moriAftermath": True}},
 "steps": [
  st("Chapter I, Mori Has Fallen: read Mara's letter and come to the resistance headquarters.", dialog=say("Mara Irontown", "Zelt came in at dawn. They have the harbor, the embassy and the whole south shore. Jin's trials are closed.", "We are meeting at the Rune Keep if it stands, and the old Rune Guild Hall if it does not. Raina is already there. Find her.")),
  st("Chapter I: find Raina Bluesea at the resistance headquarters.", "moriHQ", [{"npc": "rai_bluewell"}], say("Mara Irontown", "Raina has the maps. She is at the headquarters.")),
  st("Chapter II, The Free Mori Resistance: ask Captain Jasper Seaguard for the harbor guard.", "moriJasper", [{"npc": "jasper_seaguard"}], say("Raina Bluesea", "Jasper Seaguard still has men. Ask him.")),
  st("Chapter II: ask Emi Ferncrest at the inn what she has heard.", "moriEmi", [{"npc": "emi_ferncrest"}], say("Jasper Seaguard", "Emi hears everything in that inn. Ask her.")),
  st("Chapter II: bring Siara Amberglow the news and the guard's maps.", "moriSia", [{"npc": "sia_ambergale"}], say("Emi Ferncrest", "Take what I told you to Siara. She will know how to use it.")),
  st("Chapter III, The Southern Stronghold: take Mara's plan and open the attack.", "moriStronghold", [{"npc": "mara_ironpetal"}], say("Siara Amberglow", "Mara has the final plan. Return to her.")),
  st("Chapter III: defeat eight of Zelt's soldiers on the open ground (southern Mori, west of the yards).", "moriGarrison", [{"xy": [225, 436], "name": "The Southern Stronghold"}], say("Mara Irontown", "The garrison is on the open battle ground, at the far western end of the south shore.")),
  st("Chapter III: defeat every Guardian who holds the stronghold.", "moriGuardsDown", [{"xy": [225, 436], "name": "The Southern Stronghold"}], say("Mara Irontown", "The Guardians who sided with Zelt will come out to meet you. Fight them as you would in the field. Your followers may help.")),
  st("Chapter III: defeat Commander Teodor Brightmark.", "moriCommanderDown", [{"npc": "teodor_brightmark"}], say("Mara Irontown", "The commander is the last. Take him.")),
  st("Chapter IV, A Free Mori: the banners are down. Mara is waiting.", dialog=say("Mara Irontown", "It is over. The Ledger is open, the courtyard is open and the harbor belongs to its people again. Thank you."))]})
NPC("mara_ironpetal")["questChain"] = ["the_broken_guild", QID]
def stage(npc, st_):
    n = NPC(npc); key = lambda s: (tuple(s.get("atQuest", [])), tuple(s.get("if", [])), tuple(s.get("unless", [])))
    n["stages"] = [s for s in n.get("stages", []) if key(s) != key(st_)] + [st_]
HQL = lambda who: say(who, "We hold the Rune Keep, the pale tower with the runes over the door. It is not much of a fortress, but it has a roof and a cellar.") 
stage("rai_bluewell", {"atQuest": [QID, 1], "if": ["moriHQKeep"], "set": ["moriHQ"], "lines": say("Raina Bluesea", "We have the Rune Keep, and thank every rune that we rebuilt it. The upper floor is our map room, and the cellar is a hospital.", "Zelt has the harbor and the shore. We have the walls and each other. Ask Jasper Seaguard at the harbor for his guard, and Emi at the inn for what Zelt is saying.")})
stage("rai_bluewell", {"atQuest": [QID, 1], "unless": ["moriHQKeep"], "set": ["moriHQ"], "lines": say("Raina Bluesea", "We are in the old Rune Guild Hall. It is small and crowded and it smells of chalk, but it has a door that locks.", "Zelt has the harbor and the shore. If we had rebuilt the guild, we would have a better fortress. Ask Jasper Seaguard for his guard, and Emi at the inn for what Zelt is saying.")})
stage("jasper_seaguard", {"atQuest": [QID, 2], "set": ["moriJasper"], "lines": say("Jasper Seaguard", "Raina sent you. Good. I have eleven guards left who will fight and two dozen who will watch. Tell Mara I will bring the eleven.", "I have a cousin on the Zelt supply boat. He tells me what the garrison eats and where it sleeps. Take that to Emi.")})
stage("emi_ferncrest", {"atQuest": [QID, 3], "set": ["moriEmi"], "lines": say("Emi Ferncrest", "Jasper sent you? Two short and one long. Good. Here is what I know.", "The garrison is eight to ten soldiers on the open ground at the west end of the shore, with whoever the Prince's Guardians are at the moment. The commander sleeps in a tent there and has dinner at six.", "Take this to Siara. She has the arrows and the nerve to use them.")})
stage("sia_ambergale", {"atQuest": [QID, 4], "set": ["moriSia"], "lines": say("Siara Amberglow", "Emi's note is good. The stronghold is lightly walled and heavily bored. We hit it in the middle of the day, when the soldiers are slow.", "Go to Mara. She has the plan and the nerve.")})
for tier, lns in (("ally", ["All six Rift Guardians are with us. That means the stronghold has only Zelt's soldiers and Commander Brightmark. That is the best odds we will ever have."]), ("limited", ["Four or five Rift Guardians are with us. One or two have chosen Zelt. They will come out to meet you, so expect a duel or two on the field."]), ("significant", ["Only two or three Rift Guardians are with us. The rest hold the stronghold with Zelt. Expect them to fight hard and fight together."]), ("full", ["Almost none of the Rift Guardians are with us. The stronghold has all of them, and Zelt's best soldiers. It is going to be the hardest fight of the island's life."])):
    stage("mara_ironpetal", {"atQuest": [QID, 5], "if": ["moriTier_" + tier], "set": ["moriStronghold"], "lines": say("Mara Irontown", "Here is the plan. The stronghold is on the open ground at the west end of the south shore. You go in with everyone who will follow you.", lns[0], "First the garrison, then the Guardians who stand with Zelt, then the commander. Nobody dies if we can help it. Go.")})
save("data/npcs.json", NJ); save("data/quests.json", QZ); save("data/items.json", IJ); save("data/world.json", WJ); save("data/sprites.json", SP) if False else None
# ---- 5. the deed
upsert(CR["deeds"], {"id": "quest:liberator_of_mori", "category": "quest", "name": "Liberator of Mori", "icon": "tower", "description": "Drive Zelt's garrison and its commander off Mori Island.", "text": "Liberator of Mori. The banners came down and the island was free again.", "when": {"type": "flag", "id": "moriLiberated"}})
RG["stage"] = 3; RG["occupation"] = {"state": "implemented v0.46.33", "stronghold": [214, 432, 236, 439], "hq": {"keep": "rune_keep", "fallback": "rune_guild_hall"}}
save("data/crest.json", CR); save("data/riftguild.json", RG); save("docs/lore/characters.json", CJ)
txt = (R / "data/sprites.json").read_text(); a_ = txt.index('\n "people": '); b_ = txt.index('\n "mobs": '); c_ = txt.index('\n "animals": ')
(R / "data/sprites.json").write_text(txt[:a_] + '\n "people": ' + json.dumps(SP["people"], indent=1, ensure_ascii=False).replace("\n", "\n ") + "," + '\n "mobs": ' + json.dumps(SP["mobs"], indent=1, ensure_ascii=False).replace("\n", "\n ") + "," + txt[c_:])
print("mori built")
