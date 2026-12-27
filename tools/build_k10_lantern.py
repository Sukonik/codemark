#!/usr/bin/env python3
"""v0.46.20 Case II, The Lantern at Midnight (DRAFT). Run AFTER build_k10_cases.py. Idempotent.
Mori Island at night: blue lanterns that only burn after dark, an abandoned watchtower with a hidden hatch, a courier who runs from you (catch them for a bonus; if they get away the case still closes),
and three night creatures (Moonlight Slime, Lantern Frog, Nightwood Wolf) that stay in Mori's wilds. Ray Mercer now gives a run of cases (npc.questChain).
All names are our own or Nate's; lore is DRAFT. Player text: no em dashes."""
import json, pathlib, random
R = pathlib.Path(__file__).resolve().parent.parent
load = lambda p: json.loads((R / p).read_text()); save = lambda p, o, ind=1: (R / p).write_text(json.dumps(o, indent=ind, ensure_ascii=False) + "\n")
def upsert(lst, o, key="id"):
    for i, x in enumerate(lst):
        if x.get(key) == o[key]: lst[i] = o; return
    lst.append(o)
WJ = load("data/world.json"); PJ = load("data/platinum.json"); NJ = load("data/npcs.json"); IJ = load("data/items.json"); QZ = load("data/quests.json"); CJ = load("docs/lore/characters.json")
NPC = lambda i: next(n for n in NJ["npcs"] if n["id"] == i)
rows = [list(r) for r in WJ["rows"]]
rng = random.Random(4720)
# ---- 1. the wilds of Mori: a denser forest in the west pocket and the south band (Silkwood and the harbor stay as they are)
WILD = [[219, 396, 233, 430], [234, 422, 262, 431]]
for x0, y0, x1, y1 in WILD:
    for y in range(y0, y1 + 1):
        for x in range(x0, x1 + 1):
            if rows[y][x] in ".," and rng.random() < .42: rows[y][x] = rng.choice("\u03bc\u03c0Zcg")
# ---- 2. the abandoned watchtower
TX, TY = 222, 405
for y in range(TY - 1, TY + 7):
    for x in range(TX - 2, TX + 8):
        if rows[y][x] not in "~n": rows[y][x] = "."
tower = {"id": "mori_watchtower", "name": "The Abandoned Watchtower", "kind": "hall", "look": "tower", "x": TX, "y": TY, "w": 5, "h": 4, "roof": "#4a5a6a", "door": [TX + 2, TY + 4], "keeper": "Nobody",
         "lines": ["An old stone watchtower on the west side of Mori, long out of use. The door is bricked up.", "Fresh candle wax on the step and a scrap of blue glass in the weeds say somebody still comes here."]}
upsert(WJ["buildings"], tower)
def spot(x, y):
    c = sorted(((abs(xx - x) + abs(yy - y), xx, yy) for yy in range(y - 4, y + 5) for xx in range(x - 4, x + 5) if rows[yy][xx] in ".,"), key=lambda q: q[0])
    return c[0][1], c[0][2]
L = [spot(246, 425), spot(238, 426), spot(231, 417), spot(228, 412)]
DOOR = spot(TX + 2, TY + 6); STONES = spot(TX + 7, TY + 2); HATCH = spot(TX + 1, TY - 2)
lan = [("sign_lantern_1", L[0], "lanternAsa", "lantern1", "A cold glass lantern hangs from a post at the edge of the forest. You have no reason to follow it yet."),
       ("sign_lantern_2", L[1], "lantern1", "lantern2", "A cold glass lantern on a post. Nothing about it matters yet."), ("sign_lantern_3", L[2], "lantern2", "lantern3", "A cold glass lantern on a post. It does not seem important yet."),
       ("sign_lantern_4", L[3], "lantern3", "lanternTrailEnd", "A cold glass lantern on a post. It means nothing to you yet.")]
LINES = {1: ["A blue glass lantern burns on its post, steady and pale. The glass is dyed with Silkwood indigo, you would swear to it.", "The flame never flickers in the wind. Another blue light glows to the south-west, deeper in the forest. This is a trail."],
         2: ["A second lantern, set at exactly the height of a rider's hand. Whoever hung it knew the path in the dark.", "Between the trees you can make out a third light to the west. The ground here is trodden flat, as if people pass often and quietly."],
         3: ["The third lantern hangs from a nail on a stump. Under it, in the soil, are the prints of boots, a cart wheel, and a small, hard-edged heel. A courier's boot.", "The next light is close. Past it you can see the black shape of an old tower."],
         4: ["The last lantern is a lamp with a shutter, set so it can be covered from the tower side. This is not a ghost story. It is a signal post.", "The tower looms just ahead, stones black against the sky. Somewhere in the dark, quick footsteps move away from you."]}
for i, (sid, (x, y), need, setf, needtext) in enumerate(lan, start=1):
    upsert(PJ["signs"], {"id": sid, "x": x, "y": y, "title": "A blue lantern", "lines": LINES[i], "needFlag": need, "needText": needtext, "night": True, "dayText": "The lantern hangs cold and unlit in the daylight. It looks like it only burns after dark. Come back at night.", "setFlag": setf, "toast": "You follow the blue lights deeper into the forest." if i < 4 else "The trail ends at an abandoned watchtower."})
for sid, (x, y), title, need, setf, give, lines, ntext in (
 ("sign_tower_door", DOOR, "The watchtower door", "lanternTrailEnd", "towerFound", None, ["The old watchtower stands in a clearing, its door bricked up and its windows boarded. The bricks are older than the mortar, and the mortar is fresh.", "Candle wax on the step. A scrap of blue glass in the weeds. Somebody uses this place and does not want anyone to know."], "A tower of old stone in the dark forest. You have not worked out why you would come here."),
 ("sign_tower_stones", STONES, "Loose stones", "towerFound", "towerHidden", None, ["Running your hand along the east wall you find one stone that is a little too clean. It gives under your thumb and a latch clicks inside the wall.", "A hidden hatch has opened at the foot of the tower, on the north side."], "Grey stone wall. Nothing about it looks unusual."),
 ("sign_tower_hatch", HATCH, "The hidden hatch", "towerHidden", "lanternLetter", {"encrypted_letter": 1}, ["Inside the hatch is a small signal room: a shuttered lamp, a table, a bundle of blue glass and a rack of folded papers. Whoever sat here counted the boats and sent word south.", "On the table lies a letter in a neat cipher, sealed with a mark you do not know. You take it. Ray might read it where you cannot."], "A low dark space under the wall. You have no idea how to open it.")):
    upsert(PJ["signs"], {"id": sid, "x": x, "y": y, "title": title, "lines": lines, "needFlag": need, "needText": ntext, "setFlag": setf, "toast": "A new clue is recorded in your MarkBook.", **({"give": give} if give else {})})
# ---- 3. the creatures (data): items, enemies, art
for iid, nm, val, bl, cat, quest in (("moon_gel", "Moon gel", 12, "Pale gel from a Moonlight Slime. It glows faintly in the dark. DRAFT.", "material", False), ("glow_gland", "Glow gland", 16, "The lure gland of a Lantern Frog. It keeps its light for a night. DRAFT.", "material", False),
                                     ("courier_pouch", "Courier's pouch", 0, "A sealed pouch taken from the unknown courier. DRAFT.", "quest", True), ("encrypted_letter", "Encrypted letter", 0, "A letter in a neat cipher, sealed with an unfamiliar mark. DRAFT.", "quest", True)):
    upsert(IJ["items"], {"id": iid, "name": nm, "value": val, "color": "#7ad8ff" if not quest else "#c8b878", "icon": "gem", "cat": cat, "blurb": bl, **({"quest": True} if quest else {})})
E = IJ["enemies"]
E["moonlight_slime"] = {"like": "slime", "name": "Moonlight Slime", "hp": 11, "damage": 2, "speed": 40, "xp": 30, "drop": "moon_gel", "dropChance": 0.7, "tier": "weak"}
E["lantern_frog"] = {"tactics": "defensive", "name": "Lantern Frog", "sprite": "lantern_frog", "tier": "common", "hp": 18, "damage": 3, "speed": 54, "xp": 44, "aggro": 150, "hitMs": 1300, "drop": "glow_gland", "dropChance": 0.6, "drops": {"every": 8, "table": [{"kind": "buzzstone", "w": 30}, {"kind": "ok", "w": 60}, {"kind": "epic", "w": 10}]}}
E["nightwood_wolf"] = {"tactics": "tactical", "name": "Nightwood Wolf", "sprite": "nightwood_wolf", "tier": "epic", "hp": 38, "damage": 5, "speed": 60, "xp": 120, "aggro": 220, "hitMs": 1300, "drops": {"every": 2, "table": [{"kind": "epic", "w": 60}, {"kind": "super", "w": 15}, {"kind": "buzzstone", "w": 25}]}}
E["unknown_courier"] = {"like": "bandit", "name": "Unknown Courier", "hp": 16, "damage": 1, "speed": 118, "xp": 60, "aggro": 240, "rescue": False, "pilfer": None, "tactics": "defensive", "flee": {"range": 320, "speedMul": 1},
                        "onKill": {"flags": ["courierCaught"], "give": {"courier_pouch": 1}, "toast": "You catch the courier. A sealed pouch hangs from the belt."}, "drops": {"every": 99, "table": [{"kind": "ok", "w": 100}]}}
SP = load("data/sprites.json"); M = SP["mobs"]
import copy
r = copy.deepcopy(M["slime"]); rc = r["recipe"]; rc.update(variant="moonlight", name="Moonlight Slime", palette="frost", seed=88, primary="#a8d8f0", accent="#f4fbff", shade="#4a78a8"); rc["preset"]["preset_name"] = "base_combatant_slimes_moonlight"; M["moonlight_slime"] = r
w = copy.deepcopy(M["dire_wolf"]); wc = w["recipe"]; wc.update(variant="nightwood", name="Nightwood Wolf", palette="forest", seed=123, primary="#2f4a52", accent="#cfe8f0", shade="#16282e"); wc["preset"]["preset_name"] = "base_combatant_wolves_nightwood"; w["size"] = 40; M["nightwood_wolf"] = w
b0 = copy.deepcopy(M["bandit"]); b0["recipe"].update(name="Unknown Courier", variant="courier", seed=7781333, primary="#3a4a5a", accent="#9ab0c0", headwear="hood"); M["unknown_courier"] = b0
M["lantern_frog"] = {"size": 30, "px": 96, "face": -1, "art": "lantern_frog"}
txt = (R / "data/sprites.json").read_text(); a_ = txt.index('\n "mobs": '); b_ = txt.index('\n "animals": ')
(R / "data/sprites.json").write_text(txt[:a_] + '\n "mobs": ' + json.dumps(M, indent=1, ensure_ascii=False).replace("\n", "\n ") + "," + txt[b_:])
# ---- 4. the wilds are not a town at night, and the creatures keep to their hours
isl = next(p for p in WJ["places"] if p["id"] == "moonbell"); isl["wildRects"] = WILD
WJ["spawns"] = [s for s in WJ["spawns"] if s.get("note") != "mori night"] + [
 {"enemy": "moonlight_slime", "rect": [219, 396, 233, 430], "max": 4, "hours": [20, 5], "near": 640, "roam": 4, "note": "mori night"}, {"enemy": "moonlight_slime", "rect": [234, 422, 262, 431], "max": 3, "hours": [20, 5], "near": 640, "roam": 4, "note": "mori night"},
 {"enemy": "lantern_frog", "rect": [226, 416, 233, 429], "max": 3, "hours": [19, 5], "near": 640, "roam": 4, "note": "mori night"}, {"enemy": "nightwood_wolf", "rect": [219, 398, 233, 418], "max": 2, "hours": [21, 5], "near": 640, "roam": 5, "note": "mori night"},
 {"enemy": "unknown_courier", "rect": [219, 398, 233, 414], "max": 1, "hours": [21, 5], "near": 640, "roam": 14, "needFlag": "lanternTrailEnd", "unlessFlag": "courierCaught", "note": "mori night"}]
# ---- 5. the people: Ray gives a run of cases; Lio and Asa answer at the right step; Ray pays a bonus for the courier
ray = NPC("ray_mercer"); ray["questChain"] = ["missing_ferry", "lantern_midnight"]
def stage(npc, qid, step, flag, lines):
    n = NPC(npc); n["stages"] = [s for s in n.get("stages", []) if s.get("atQuest", [None])[0] != qid] + [{"atQuest": [qid, step], "set": [flag], "lines": lines}]
stage("lio_marshby", "lantern_midnight", 1, "lanternLio", [["Lio Marshby", "The blue lanterns? Everyone on Mori has a story. Two weeks ago the first one appeared in the forest after dark, a pale light on a post that nobody put there."], ["Lio Marshby", "Three of our people tried to follow it. Every one of them lost the trail near the old west tower and came home ashamed and quiet. That tower was bricked up before my father was born."], ["Lio Marshby", "It is not a ghost. Ghosts do not need lamp oil, and the bottle I found in the weeds was recent. Ask in Silkwood. The dyers know blue better than anyone."]])
stage("asa_vatwright", "lantern_midnight", 2, "lanternAsa", [["Asa Vatwright", "Blue glass lanterns? Ray's helper, is it? Somebody has been buying my deepest indigo by the crate. Paid in Zelt-minted coin, no haggling, collected after dark."], ["Asa Vatwright", "The buyer never gave a name and never took off a cloak. I asked what the dye was for. They said signals. I laughed. They did not."], ["Asa Vatwright", "If you want to see what a signal looks like, walk the forest edge south of the hamlet after nightfall. The lanterns start there."]])
ray["stages"] = [s for s in ray.get("stages", []) if s.get("set") != ["courierBonusPaid"]] + [{"if": ["caseLanternDone", "courierCaught"], "unless": ["courierBonusPaid"], "set": ["courierBonusPaid"], "gold": 150, "lines": [["Ray Mercer", "You caught the courier? Then you have the pouch. I can read the courier's route from the wax alone."], ["Ray Mercer", "Take another hundred and fifty. Catching a runner on foot in the dark is worth a lot more than a ledger."]]}]
# ---- 6. Case II
upsert(QZ["quests"], {"id": "lantern_midnight", "title": "The Lantern at Midnight", "giver": "ray_mercer", "kind": "chain", "case": True, "mapPin": True, "appearsWhen": [{"type": "flag", "id": "caseFerryDone"}],
 "hint": "Ray Mercer has a new lead: the smugglers' ledger points to Mori Island, where blue lanterns burn in the forest at night.",
 "done": [["Ray Mercer", "The encrypted letter points to the Central Territories, and the work to be done there is bigger than one island. I will be in touch about Ashbridge."]],
 "reward": {"gold": 650, "flags": {"caseLanternDone": True, "southernIntel": True}},
 "clues": [{"flag": "lanternLio", "text": "Lio Marshby: the lights appeared two weeks ago; people who followed them lost the trail near an old, bricked-up tower."}, {"flag": "lanternAsa", "text": "Asa Vatwright: someone buys deep indigo by the crate, pays in Zelt-minted coin and collects after dark."}, {"flag": "lantern1", "text": "A blue lantern burns steady after dark, dyed with Silkwood indigo."}, {"flag": "lanternTrailEnd", "text": "The lanterns are signal posts that lead to an old watchtower in the west forest."}, {"flag": "towerHidden", "text": "A hidden latch in the tower wall opens a hatch into a signal room."}, {"flag": "lanternLetter", "text": "An encrypted letter in the signal room, sealed with an unknown mark."}, {"flag": "courierCaught", "text": "You caught the unknown courier and took their sealed pouch."}],
 "suspects": [{"npc": "asa_vatwright", "note": "Sold the indigo. Never saw the buyer's face."}, {"npc": "lio_marshby", "note": "Saw the lights first. Knows the forest."}],
 "steps": [{"text": "Hear Ray Mercer out at Kairo Harbor.", "dialog": [["Ray Mercer", "The ledger from the cove names a buyer on Mori. Mori's folk have their own tale: pale blue lanterns in the forest after dark, and nobody who follows them comes home with an answer."], ["Ray Mercer", "I think they are signals, placed on purpose. Take the Southern Ferry to Mori. Ask at the harbor, then in Silkwood. Go into the forest at night. Bring a weapon."]]},
   {"text": "Ask Lio Marshby, the harbormaster of Mori, about the lights.", "wait": {"flag": "lanternLio"}, "mapTargets": [{"npc": "lio_marshby"}], "again": [["Ray Mercer", "Lio Marshby at Mori Harbor will know who saw them first. Take the Southern Ferry from Kairo Pier."]]},
   {"text": "Ask Asa Vatwright at the Silkwood dye house about the blue glass.", "wait": {"flag": "lanternAsa"}, "mapTargets": [{"npc": "asa_vatwright"}], "again": [["Ray Mercer", "Blue glass comes from blue dye. The Silkwood dye house, south of the harbor."]]},
   {"text": "After dark, follow the blue lanterns from the forest south of Silkwood.", "wait": {"flag": "lanternTrailEnd"}, "mapTargets": [{"xy": list(L[0]), "name": "The first lantern"}], "again": [["Ray Mercer", "The lanterns only burn after dark. Start at the edge of the forest south of Silkwood and follow them. Watch for things that come out at night."]]},
   {"text": "Find a way into the abandoned watchtower. A courier may be about. Catch them if you can.", "wait": {"flag": "towerFound"}, "mapTargets": [{"xy": list(DOOR), "name": "The watchtower"}], "again": [["Ray Mercer", "The trail should end at an old tower on the west side. If someone runs from you, run after them."]]},
   {"text": "Look for a hidden way into the tower.", "wait": {"flag": "towerHidden"}, "mapTargets": [{"xy": list(STONES), "name": "The east wall"}], "again": [["Ray Mercer", "A bricked-up tower with fresh wax on the step has another way in. Check the walls."]]},
   {"text": "Search the signal room for evidence.", "wait": {"flag": "lanternLetter"}, "mapTargets": [{"xy": list(HATCH), "name": "The hidden hatch"}], "again": [["Ray Mercer", "Inside, find whatever they use to send word. Do not read the letter. I will. Bring it."]]},
   {"text": "Take the encrypted letter back to Ray Mercer at Kairo Harbor.", "dialog": [["Ray Mercer", "A signal room, a cipher and a courier who runs when found. That is not smuggling. That is a network, and it reaches the mainland."], ["Ray Mercer", "The letter is sealed with a stamp I have seen on toll papers at Ashbridge. Whoever sends these is coordinating the islands and the Central Territories from the south. I cannot tell who yet."], ["Ray Mercer", "Six hundred and fifty gold, and my thanks. You are very good at being in the dark, which is rarer than people think."]]}]})
for npc_, qid in (("ray_mercer", None),): pass
# ---- registry/write
save("data/world.json", {**WJ, "rows": ["".join(r_) for r_ in rows]}); save("data/platinum.json", PJ); save("data/npcs.json", NJ); save("data/items.json", IJ); save("data/quests.json", QZ)
print("lantern built:", L, DOOR, STONES, HATCH)
