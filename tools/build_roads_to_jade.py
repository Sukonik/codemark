#!/usr/bin/env python3
"""v0.39.8 The Eighth Signal: Roads to Jade (DRAFT). Idempotent.
1. Whispers Beyond the Western Wall: a second way through the Eighth Signal Gate for players who took Alex's or Jon's rewards (so the Unclaimed Fortune never appeared). Three keepers who were only names on their buildings become
   people (Tobias Merrin, Josephine Tarrant, Thessaly Brook, all proposed), and Mayak Zhenya, Shchit Vanya and Felix Orrow gain quest stages. Works on old saves: it is offered to anyone who reached Kingdom 7's road and has not opened the gate.
2. The Eighth Signal: a locator quest that starts by itself at Wattle Hollow or Ironbark Rest and always shows where the road to the sea begins (gate, landing, Nanhai, the Kingdom of Jade) with gold map pins.
Player text: conversational, no em dashes. Everything is DRAFT until Nate reviews it."""
import json, pathlib, sys
R = pathlib.Path(__file__).resolve().parent.parent
def load(p): return json.loads((R / p).read_text())
def save(p, o, ind=1): (R / p).write_text(json.dumps(o, indent=ind, ensure_ascii=False) + "\n")
def upsert(lst, o, key="id"):
    for i, x in enumerate(lst):
        if x.get(key) == o[key]: lst[i] = o; return
    lst.append(o)
src = (R / "tools" / "build_anvil_plaza.py").read_text().split("# id, name, role, homeland")[0]
ns = {"__file__": str(R / "tools" / "build_anvil_plaza.py")}; exec(compile(src, "ap_head", "exec"), ns); rec, look = ns["rec"], ns["look"]
W = load("data/world.json"); NJ = load("data/npcs.json"); SJ = load("data/sprites.json"); QZ = load("data/quests.json"); WM = load("data/worldmap.json"); CH = load("docs/lore/characters.json")
N0 = len(W["north"]["rows"]); rows = W["north"]["rows"] + W["rows"]; B = {b["id"]: b for b in W["buildings"]}
Q1, Q2 = "whispers_western_wall", "eighth_signal"
def free(x, y):
    for dy in range(2, 6):
        for dx in (0, 1, -1, 2, -2):
            if rows[y + dy + N0][x + dx] in ".n": return x + dx, y + dy
    raise SystemExit("no free tile near %d,%d" % (x, y))
def L(g, b, h, hw, f, e, o, p, a, po, fl, pr, ac, sk, hc, ir="#3a2418"): return look(g, b, h, hw, f, e, o, p, a, po, fl, pr, ac, "#1a1418", sk, hc, ir)
NEW = [  # id, name, role, age, building, look, lines
 ("tobias_merrin", "Tobias Merrin", "Keeper of the Hollow Inn", 54, "ot_wattle_hollowinn",
  ["Tobias Merrin. Mind the door, it was built for people who sit. The Hollow Inn has the warmest hill in the whole west.", "Folk who come in off the Unlit Road ask about the sea. Nobody here has seen it. But the old maps all agree there is one, past the Western Wall."],
  L("male", "stocky", "short", "none", "round", "warm", "apron", "ladle", "none", "grounded", "sash", "#7a5a3a", "#e8d098", "#c89068", "#6a5a4a")),
 ("josephine_tarrant", "Josephine Tarrant", "Keeper of the Ironbark Lodge", 49, "ot_ironbark_barklodge",
  ["Josephine Tarrant. The lodge is bark and good intentions, and so far both are holding. Have a bed, have a stew, have an opinion.", "The haulers talk about the west wall. They say the wind comes through the rock at night with salt on it. I never believed them. I do now."],
  L("female", "athletic", "braid", "none", "kind", "smile", "apron", "basket", "none", "grounded", "scarf", "#6a4a2a", "#e8c878", "#a87848", "#3a2a1a")),
 ("thessaly_brook", "Thessaly Brook", "Librarian of the Seed Library", 61, "ot_wattle_seedlibrary",
  ["Thessaly Brook, librarian. I collect seeds, and the stories that come wrapped around them. Borrow one. Return one. That is the whole religion.", "Half the red-dust flowers around here began in this library. The other half began in a survey nobody reads."],
  L("female", "lean", "bun", "none", "soft", "calm", "robe", "herb", "none", "graceful", "ribbon", "#3a5a4a", "#e8d8a0", "#e8c8a8", "#c8c8c0"))]
byb = lambda bid: B[bid]
for k, (pid, name, role, age, bid, lines, Lk) in enumerate(NEW):
    d = byb(bid)["door"]; x, y = free(d[0] - (3 if bid == "ot_wattle_seedlibrary" else 0), d[1] + 1)
    upsert(NJ["npcs"], {"id": pid, "name": name, "x": x, "y": y, "cloak": Lk["primary"], "skin": Lk["skin"], "role": role, "where": "Kingdom 7", "lines": lines, "proposed": True, "still": True,
        "bio": f"{role}. PROPOSED character, DRAFT lines.", "likes": ["green_tea"], "tags": "original fantasy RPG Kingdom 7 character", **({"quest": Q1} if pid != "thessaly_brook" else {})})
    r = rec(pid, name, age, 61000 + k, Lk); r["kingdom"] = "Kingdom 7 (Oriomark)"; r["variant"] = "exp1_k7keeper_" + pid; r["species"] = "human"; SJ["people"][pid] = r
grp = CH["people"].setdefault("Kingdom 7 keepers (proposed)", [])
for pid, name, role, age, bid, lines, Lk in NEW:
    upsert(grp, {"name": name, "where": "Kingdom 7", "who": f"{role}, age {age}.", "unique": "Keeper of a Kingdom 7 building who knows the story of the western sea.", "design": {"appearance": f"{Lk['hairstyle'].capitalize()} hair, {Lk['outfit']}, {Lk['prop']}.", "signature": Lk["prop"], "hook": "The Whispers Beyond the Western Wall."}, "setting": "Kingdom 7", "kingdom": "Kingdom 7", "design_status": "draft", "proposed": True}, key="name")
# link the existing three investigators (they get stages; they are not the quest giver)
def stage(step, flag, lines, **extra):
    return {"if": [], "unless": [flag], "atQuest": [Q1, step], "set": [flag], "lines": lines, **extra}
STG = {
 "thessaly_brook": [stage(1, "wbSurvey", ["Thessaly pulls a long, flat envelope from the bottom shelf. 'The Forgotten Survey. Nobody has opened it in a century.'", "'It is a coastline. A real one, west of here, behind the rock. The surveyors drew a signal station on it and wrote one word: unanswered.'", "'If you want to know who is still sending, ask the beacon house at Wattle Hollow, or the watch at Ironbark Rest. They hear things.'"], toast="The Forgotten Survey")],
 "mayak_zhenya": [stage(2, "wbSignal", ["Mayak Zhenya's mast hums, lower and slower than usual. 'You are asking about the west. I have been listening to it for a long time.'", "'A signal. Old. It does not come from here. It comes through the rock from a station nobody has answered in a hundred years. I can hear it. I just do not have the parts to answer.'"], toast="An Unanswered Signal"),
  {"if": [], "unless": ["wbPass"], "atQuest": [Q1, 3], "has": {"ore": 4, "logs": 4}, "take": {"ore": 4, "logs": 4}, "set": ["wbPass"], "toast": "The Eighth Signal Pass",
   "lines": ["Four ore, four logs. Mayak Zhenya turns them over with a careful hand. 'That is enough to rebuild the lower coil. Stand back.'", "The mast flares white and then settles into a clear, steady note. 'There. It is answering. The Watch House at Ironbark Rest keeps the way to the wall. Tell Shchit Vanya the pass is ready.'"]}],
 "shchit_vanya": [stage(2, "wbSignal", ["Shchit Vanya stands very straight. 'I check the wall at night. There is a place in the rock where the lamps lean toward it, as if the light wants out.'", "'A tunnel. Sealed from this side. I think a signal is trying to open it from the other.'"], toast="An Unanswered Signal"),
  {"if": [], "unless": ["wbPassage"], "atQuest": [Q1, 4], "set": ["k8Open", "wbPassage"], "toast": "The Western Passage is open",
   "lines": ["Shchit Vanya turns toward the wall. 'The beacon at Wattle answered. The lamps are leaning the right way now.'", "'I can open the Eighth Signal Gate. The tunnel runs west to the water. Take the stair at the end, and mind the first step. It is a long one.'"]}],
 "felix_orrow": [stage(2, "wbSignal", ["Felix Orrow wipes his hands on his apron. 'Red timber goes where the road goes, and the road goes west to a wall. I have hauled to it. There is a draught in the rock that tastes of salt.'", "'Ask the beacon. It knows more than I do, and it does not talk back.'"], toast="An Unanswered Signal")]}
for n in NJ["npcs"]:
    if n["id"] in STG: n["stages"] = [s for s in STG[n["id"]]] + [s for s in n.get("stages", []) if not (s.get("atQuest") and s["atQuest"][0] == Q1)]
# the quests
def link(npc, quest):
    for n in NJ["npcs"]:
        if n["id"] == npc: n["quest"] = quest
GATE, LANDING, NANHAI, JADE, SUNMERE = [708, 41], [686, 41], [510, 256], [484, 298], [459, 223]
q1 = {"id": Q1, "title": "Whispers Beyond the Western Wall", "giver": "tobias_merrin", "kind": "chain", "mapPin": True,
  "appearsWhen": [{"type": "flag", "id": "k7RoadOpen"}, {"type": "notFlag", "id": "k8Open"}], "requiresAll": True,
  "hint": "Tobias Merrin at the Hollow Inn or Josephine Tarrant at the Ironbark Lodge have heard talk of a sea behind the Western Wall. A second way through the Eighth Signal Gate, for anyone who never found the Unclaimed Fortune.",
  "done": [["Shchit Vanya", "The gate is open. The sea is waiting at the end of the tunnel."]], "reward": {"gold": 350, "flags": {"wbDone": True}},
  "steps": [
   {"text": "Hear the rumors of the western sea.", "dialog": [["Rumors", "Folk at the inn and the lodge keep returning to the same story: a sea behind the Western Wall, a signal nobody answers, and a gate in the rock that has never opened."], ["Rumors", "The old survey is in the Seed Library. Start there. The Hollow Inn and the Ironbark Lodge are happy to point you."]]},
   {"text": "Visit Thessaly Brook at the Seed Library to learn about the old western coastline.", "wait": {"flag": "wbSurvey"}, "mapTargets": [{"npc": "thessaly_brook"}], "again": [["Thessaly Brook", "The Forgotten Survey is on the bottom shelf. Ask, and I will find it."]]},
   {"text": "Investigate the unanswered signal with Mayak Zhenya, Shchit Vanya or Felix Orrow.", "wait": {"flag": "wbSignal"}, "mapTargets": [{"npc": "mayak_zhenya"}, {"npc": "shchit_vanya"}, {"npc": "felix_orrow"}], "again": [["Rumors", "The beacon house at Wattle Hollow, the Watch House at Ironbark Rest and the hauler Felix Orrow all hear the west wall at night. Any of them will talk."]]},
   {"text": "Repair the beacon: bring Mayak Zhenya four ore and four logs.", "wait": {"flag": "wbPass"}, "mapTargets": [{"npc": "mayak_zhenya"}], "again": [["Mayak Zhenya", "Four ore and four logs rebuild the lower coil. Then the mast can answer."]]},
   {"text": "Tell Shchit Vanya the pass is ready, and the Eighth Signal Gate opens.", "wait": {"flag": "k8Open"}, "mapTargets": [{"npc": "shchit_vanya"}, {"xy": GATE, "name": "The Eighth Signal Gate"}], "again": [["Shchit Vanya", "Say the word, and I will open the gate."]]}]}
q2 = {"id": Q2, "title": "The Eighth Signal", "giver": "tobias_merrin", "kind": "chain", "mapPin": True, "auto": True,
  "appearsWhen": [{"type": "flag", "id": "eighthSignalHeard"}], "hint": "Follow the road to the sea: the Eighth Signal Gate, the landing, Nanhai Island and the Kingdom of Jade.",
  "done": [["Lumen", "You crossed the whole Jade Sea. Nanhai, Sunmere and the Kingdom of Jade are all yours to wander."]], "reward": {"gold": 300, "flags": {"eighthSignalDone": True}},
  "steps": [
   {"text": "A new road.", "dialog": [["Lumen", "A road to the sea."]]},
   {"text": "Find the Eighth Signal Gate in the west wall of Kingdom 7.", "wait": {"flag": "k8GateFound"}, "mapTargets": [{"xy": GATE, "name": "The Eighth Signal Gate"}], "again": [["Lumen", "The gate is in the west rock wall, a short way from the end of the Unlit Road. Follow the gold marker."]]},
   {"text": "Open the Eighth Signal Gate: claim the Unclaimed Fortune in Alex's Lair, or follow the Whispers Beyond the Western Wall.", "wait": {"flag": "k8Open"}, "mapTargets": [{"xy": GATE, "name": "The Eighth Signal Gate"}, {"npc": "tobias_merrin"}, {"npc": "josephine_tarrant"}, {"xy": [815, -33], "name": "Alex's Lair"}], "again": [["Lumen", "Two ways to open it: the hidden cache in Alex's Lair if you turned down the reward, or the whispers the Hollow Inn and the Ironbark Lodge have heard."]]},
   {"text": "Reach Eighth Signal Landing, where a boat can launch into the Jade Sea.", "wait": {"flag": "k8LandingSeen"}, "mapTargets": [{"xy": LANDING, "name": "Eighth Signal Landing"}], "again": [["Lumen", "Through the tunnel and down the stair. The landing is where you can launch a boat."]]},
   {"text": "Cross the Jade Sea to Nanhai Island.", "wait": {"flag": "disc_nanhai"}, "mapTargets": [{"xy": NANHAI, "name": "Nanhai Harbor"}], "again": [["Lumen", "Sail south and west across the Jade Sea. Nanhai Island has the harbor town."]]},
   {"text": "Discover the Kingdom of Jade on the mainland. (Sunmere Isle, the big tropical island, is worth a visit on the way.)", "wait": {"flag": "disc_kjade"}, "mapTargets": [{"xy": JADE, "name": "Jade Landing"}, {"xy": SUNMERE, "name": "Sunmere Harbor (optional)"}], "again": [["Lumen", "The Kingdom of Jade is the mainland to the south of Nanhai. The landing is at the north end of its central road."]]}]}
QZ["quests"] = [x for x in QZ["quests"] if x["id"] not in (Q1, Q2)] + [q1, q2]
for n in NJ["npcs"]:
    if n["id"] in ("tobias_merrin", "josephine_tarrant"): n["quest"] = Q1
# rumors: Wattle Hollow and Ironbark Rest start The Eighth Signal; the gate approach and the landing set their flags
WM["rumors"] = [r for r in WM["rumors"] if r["id"] not in ("eighth_signal_wattle", "eighth_signal_ironbark", "eighth_gate_sight", "eighth_landing_sight")]
common = dict(flag="eighthSignalHeard", needsFlag="k7RoadOpen", start=Q2, quest=Q2, title="The Eighth Signal", r=22,
  lines=["Hold on. There is a signal in the rock, and the folk here all talk about a sea behind the Western Wall.", "I do not think it is a coincidence. I marked the gate on your compass, and the quest list: follow the gold marker."])
WM["rumors"] += [{"id": "eighth_signal_wattle", "x": 759, "y": -6, **common}, {"id": "eighth_signal_ironbark", "x": 718, "y": -6, **common},
  {"id": "eighth_gate_sight", "x": 708, "y": 41, "r": 12, "flag": "k8GateFound"}, {"id": "eighth_landing_sight", "x": 687, "y": 41, "r": 6, "flag": "k8LandingSeen"}]
save("data/quests.json", QZ); save("data/npcs.json", NJ); save("data/sprites.json", SJ); save("data/worldmap.json", WM); save("docs/lore/characters.json", CH, 2)
print("Roads to Jade built: 3 people, 2 quests, 4 triggers")
