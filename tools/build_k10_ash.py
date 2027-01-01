#!/usr/bin/env python3
"""v0.46.21 Case III, The Ash River Affair (DRAFT), and the lantern visuals. Run AFTER build_k10_lantern.py. Idempotent.
A different shape from Cases I and II: read falsified toll manifests in the Bridge Wardens' Lodge, wait out a caravan from a reed blind at night, fight the caravan guards and their captain for the warehouse key,
then open the warehouse and inspect three crates (weapons, magic crystals, runed relics). Evidence points to the Gilt and Tallow Trading Company of Goldwick and the initials H.F.
Player text: no em dashes. Names are our own; lore is DRAFT."""
import json, pathlib, copy
R = pathlib.Path(__file__).resolve().parent.parent
load = lambda p: json.loads((R / p).read_text()); save = lambda p, o, ind=1: (R / p).write_text(json.dumps(o, indent=ind, ensure_ascii=False) + "\n")
def upsert(lst, o, key="id"):
    for i, x in enumerate(lst):
        if x.get(key) == o[key]: lst[i] = o; return
    lst.append(o)
WJ = load("data/world.json"); PJ = load("data/platinum.json"); NJ = load("data/npcs.json"); IJ = load("data/items.json"); QZ = load("data/quests.json"); SP = load("data/sprites.json")
NPC = lambda i: next(n for n in NJ["npcs"] if n["id"] == i)
rows = [list(r) for r in WJ["rows"]]
# ---- 1. the blue lanterns look like lanterns now
for s in PJ["signs"]:
    if s["id"].startswith("sign_lantern_"): s["look"] = "lantern"
# ---- 2. the warehouse on the east bank of the Ash River, north of Ashbridge
def free(x0, y0, x1, y1): return all(rows[y][x] not in "~H:P=" for y in range(y0, y1 + 1) for x in range(x0, x1 + 1))
site = next((x, y) for y in range(708, 722) for x in range(538, 552) if free(x - 1, y - 1, x + 7, y + 6))
WX, WY = site
for y in range(WY - 1, WY + 7):
    for x in range(WX - 1, WX + 8): rows[y][x] = "."
upsert(WJ["buildings"], {"id": "ash_warehouse", "name": "Gilt and Tallow Warehouse", "kind": "hall", "look": "dockshed", "x": WX, "y": WY, "w": 6, "h": 4, "roof": "#6a5a3a", "door": [WX + 3, WY + 4], "keeper": "Nobody",
                         "lines": ["A river warehouse on the east bank of the Ash, painted with a faded gilt and tallow crest. The doors are barred and the loading lamps are dark.", "Heavy wheel ruts lead from the doors to the road. The grass around is trampled flat."]})
WJ["rows"] = ["".join(r) for r in rows]
YARD = [WX - 6, WY - 6, WX + 12, WY + 9]
def put(sid, x, y, **kw): upsert(PJ["signs"], {"id": sid, "x": x, "y": y, **kw})
def spot(x, y):
    c = sorted(((abs(xx - x) + abs(yy - y), xx, yy) for yy in range(y - 4, y + 5) for xx in range(x - 4, x + 5) if rows[yy][xx] in ".,"), key=lambda q: q[0]); return c[0][1], c[0][2]
LODGE = [3, 5, 8]; dl = next(b for b in WJ["buildings"] if b["id"] == "ab_toll")["door"]
MAN = [spot(dl[0] - 3, dl[1] + 3), spot(dl[0] + 1, dl[1] + 4), spot(dl[0] + 5, dl[1] + 3)]
BLIND = spot(536, 726)
DOOR = (WX + 3, WY + 5); CR = [spot(WX + 1, WY + 7), spot(WX + 4, WY + 8), spot(WX + 7, WY + 7)]
for sid, (x, y), title, need, setf, lines, nt in (
 ("sign_ash_manifest_1", MAN[0], "Toll manifest: first caravan", "ashPol", "manifestA", ["The Bridge Wardens' toll book, first caravan of the month. Cargo declared: forty sacks of barley, four wagons, signed Gilt and Tallow Trading, Goldwick.", "The wardens weighed the wagons at the bridge: three and a half tons each. Forty sacks of barley weigh a fraction of that. Somebody wrote the weight in a different hand."], "A shelf of toll books in the Bridge Wardens' Lodge. You have not been given a reason to read them yet."),
 ("sign_ash_manifest_2", MAN[1], "Toll manifest: second caravan", "manifestA", "manifestB", ["The second caravan, a fortnight later: orchard crates, apples and pears, five wagons, the same company. Declared weight is light, measured weight is very heavy.", "Beside each entry, in the margin, the clerk wrote the same two letters in pencil and later rubbed them out: 'no'. Somebody told the clerk not to ask."], "The next shelf of the toll books. Read the first one before you start here."),
 ("sign_ash_manifest_3", MAN[2], "Toll manifest: third caravan", "manifestB", "ashManifests", ["The third caravan: wool bales, six wagons. Wool is light, and this one rode so low that the axles scraped the bridge stones. All three are countersigned in the same ink with the initials H.F. and the stamp of the Zelt Counting House.", "Three caravans, three false cargos, one signature. Whatever crosses the Ash is not barley, apples or wool."], "The last of the toll books. Read the earlier ones first.")):
    put(sid, x, y, title=title, lines=lines, needFlag=need, needText=nt, setFlag=setf, toast="A new clue is recorded in your MarkBook.")
put("sign_ash_blind", *BLIND, title="A reed blind", lines=["A low screen of reeds on the east bank, high enough to hide a person lying down. From here you can watch the bridge road and the warehouse landing without being seen.", "Close to midnight a caravan crosses: five wagons, riding low, with no lamps. A guard whistles two notes. Someone at the warehouse whistles back. Then the doors open and the wagons roll in. You count at least three armed guards and a captain."], needFlag="manifestC" if False else "ashManifests", needText="A screen of reeds beside the river. You do not yet know what you would be watching for.", night=True, dayText="Reeds and mud and a quiet bridge. Whatever you came to watch only happens after dark.", setFlag="ashWatch", toast="You note the whistle signal and the guards.")
put("sign_ash_door", *DOOR, title="The warehouse doors", lines=["You use the captain's key. The bar lifts, the great doors swing, and the smell of oil, metal and old stone rolls out into the night.", "Inside are stacks of crates stamped with the gilt and tallow crest. Look in all three stacks."], needFlag="warehouseKey", needText="Barred and padlocked. The padlock is heavy and the key is nowhere near. The captain of the caravan guards would carry it.", setFlag="warehouseOpen", toast="The warehouse is open.")
for sid, (x, y), title, need, setf, lines, alt in (
 ("sign_ash_crate_1", CR[0], "Crates of weapons", "warehouseOpen", "crateA", ["Crates of crossbows, spears and rifles, packed in straw and labeled 'orchard tools'. A gilt tag on each reads 'Z.A.S.', for the Zelt Army Stores.", "Enchanted blades lie wrapped in oilcloth, each cut with a faint, glowing line along the fuller. Somebody is arming a lot of people quietly."], None),
 ("sign_ash_crate_2", CR[1], "Crates of crystals", "crateA", "crateB", ["Crates of raw magical crystals, unregistered and uncut, the size of fists. Each hums when you touch it. Kingdom law requires every such stone to be recorded at a guild hall. These have no record at all.", "A label in a clerk's hand reads: 'for the Highland works'. The Golden Highlands are a long way from any orchard."], None),
 ("sign_ash_crate_3", CR[2], "Crates of runed relics", "crateB", "ashEvidence", ["The last stack holds ancient relics wrapped in felt, stone tablets and bronze discs covered in runic inscriptions. Someone has recorded a number on each one and a place name: the Golden Highlands.", "These did not come out of a barn. They came out of a ruin. Somebody is digging up the old runes and sending them south."], ["The inscriptions are carefully cut, and you realize you have seen a few of these symbols in somebody else's notes. Raina Bluesea would recognize them in a heartbeat. Her missing research is here."])):
    put(sid, x, y, title=title, lines=lines, needFlag=need, needText="A stack of crates, not yet within your reach.", setFlag=setf, toast="A new clue is recorded in your MarkBook.", **({"altFlag": "raiBluewellMet", "altLines": alt} if alt else {}))
# ---- 3. the guards, the captain, the key
upsert(IJ["items"], {"id": "warehouse_key", "name": "Warehouse key", "value": 0, "color": "#a88820", "quest": True, "icon": "gem", "cat": "quest", "blurb": "A heavy iron key taken from the caravan captain. It opens the Gilt and Tallow warehouse on the Ash. DRAFT."})
E_ = IJ["enemies"]
E_["caravan_guard"] = {"like": "bandit", "name": "Caravan Guard", "hp": 24, "damage": 3, "speed": 50, "xp": 44, "rescue": False, "pilfer": None, "tactics": "defensive"}
E_["caravan_captain"] = {"like": "bandit", "name": "Caravan Captain", "hp": 70, "damage": 5, "speed": 52, "xp": 150, "aggro": 220, "rescue": False, "pilfer": None, "tactics": "tactical",
                         "onKill": {"flags": ["warehouseKey"], "give": {"warehouse_key": 1}, "toast": "The captain falls. A heavy iron key hangs from the belt."}, "drops": {"every": 1, "table": [{"kind": "epic", "w": 55}, {"kind": "super", "w": 10}, {"kind": "buzzstone", "w": 35}]}}
M = SP["mobs"]
for mid, nm, var, prim, acc, seed in (("caravan_guard", "Caravan Guard", "guard", "#5a5a48", "#c8b878", 7781401), ("caravan_captain", "Caravan Captain", "captain", "#4a3a28", "#d8b838", 7781402)):
    b0 = copy.deepcopy(M["bandit"]); b0["recipe"].update(name=nm, variant=var, seed=seed, primary=prim, accent=acc, headwear="hood"); M[mid] = b0
M["caravan_captain"]["size"] = max(M["caravan_captain"].get("size", 40), 44)
txt = (R / "data/sprites.json").read_text(); a_ = txt.index('\n "mobs": '); b_ = txt.index('\n "animals": ')
(R / "data/sprites.json").write_text(txt[:a_] + '\n "mobs": ' + json.dumps(M, indent=1, ensure_ascii=False).replace("\n", "\n ") + "," + txt[b_:])
upsert(WJ["places"], {"id": "ash_warehouse_yard", "name": "The Ash River Warehouse", "rect": YARD, "wild": True}); WJ["places"].insert(0, WJ["places"].pop(next(i for i, p in enumerate(WJ["places"]) if p["id"] == "ash_warehouse_yard")))
WJ["spawns"] = [s for s in WJ["spawns"] if s.get("note") != "ash yard"] + [{"enemy": "caravan_guard", "rect": [YARD[0] + 2, YARD[1] + 2, YARD[2] - 2, YARD[3] - 2], "max": 3, "hours": [20, 5], "near": 640, "roam": 4, "needFlag": "ashWatch", "unlessFlag": "warehouseKey", "note": "ash yard"},
                                                                    {"enemy": "caravan_captain", "rect": [YARD[0] + 4, YARD[1] + 4, YARD[2] - 4, YARD[3] - 4], "max": 1, "hours": [20, 5], "near": 640, "roam": 4, "needFlag": "ashWatch", "unlessFlag": "warehouseKey", "note": "ash yard"}]
save("data/world.json", WJ)
# ---- 4. the people
def stage(npc, qid, step, flag, lines):
    n = NPC(npc); n["stages"] = [s for s in n.get("stages", []) if s.get("atQuest", [None])[0] != qid] + [{"atQuest": [qid, step], "set": [flag], "lines": lines}]
stage("joss_bridgewater", "ash_river_affair", 1, "ashJoss", [["Joss Bridgewater", "Ray sent you about the toll books? Good. I have kept this bridge honest for eleven years and in the last two months I have been told, politely, to stop looking at weights."], ["Joss Bridgewater", "Three caravans, all Gilt and Tallow Trading of Goldwick, all declared as farm goods. All too heavy for what they claim. I wrote it down. The clerk who signs the book told me it was none of my concern."], ["Joss Bridgewater", "Talk to Pol Ashworth, who runs the barge. He hears the signals after dark. Then read the manifests in the lodge archive, at the back, on the east shelf."]])
stage("pol_ashworth", "ash_river_affair", 2, "ashPol", [["Pol Ashworth", "Joss told you to find me? I move barges along the Ash. I hear things at night I would rather not."], ["Pol Ashworth", "Every ten days a caravan comes down the east bank road after dark. No lamps. The guard whistles two notes, and a whistle answers from the old warehouse. Then the doors open, and the wagons go in."], ["Pol Ashworth", "I have never seen what is in there. The captain carries the key on his belt. If you go to look, go at night and bring friends."]])
# ---- 5. Case III
upsert(QZ["quests"], {"id": "ash_river_affair", "title": "The Ash River Affair", "giver": "ray_mercer", "kind": "chain", "case": True, "mapPin": True, "appearsWhen": [{"type": "flag", "id": "caseLanternDone"}],
 "hint": "Ray Mercer has traced the encrypted letter's seal to the toll papers at Ashbridge.",
 "done": [["Ray Mercer", "Gilt and Tallow Trading, a countersignature of H.F., and a cellar of weapons and runes. Whoever is behind this is shipping a quiet army through the neutral towns. I will chase the money next."]],
 "reward": {"gold": 800, "flags": {"caseAshDone": True, "ashbridgeContacts": True}},
 "clues": [{"flag": "ashJoss", "text": "Joss Bridgewater: three caravans from Gilt and Tallow Trading of Goldwick, declared as farm goods, far too heavy for their cargo."}, {"flag": "ashPol", "text": "Pol Ashworth: unlit caravans on the east bank road after dark, a two-note whistle, and a warehouse that answers."}, {"flag": "ashManifests", "text": "All three manifests are countersigned H.F., with the stamp of the Zelt Counting House."}, {"flag": "ashWatch", "text": "From the reed blind: a night caravan of five low wagons, three guards and a captain, going into the warehouse on the Ash."}, {"flag": "warehouseKey", "text": "The captain's iron key opens the warehouse."}, {"flag": "crateA", "text": "Crates of enchanted blades and rifles marked for the Zelt Army Stores."}, {"flag": "crateB", "text": "Unregistered magical crystals labeled 'for the Highland works'."}, {"flag": "ashEvidence", "text": "Runed relics from the Golden Highlands, with inscriptions that look like stolen research."}],
 "suspects": [{"npc": "joss_bridgewater", "note": "Honest warden. Told to stop checking weights."}, {"npc": "pol_ashworth", "note": "Bargeman. Hears the signals."}],
 "steps": [{"text": "Hear Ray Mercer out at Kairo Harbor.", "dialog": [["Ray Mercer", "The letter's seal matches a stamp I have seen on toll papers at Ashbridge. Whoever signs those papers is also running the lanterns. Ashbridge is where the river meets the road, so everything crosses it."], ["Ray Mercer", "Go to Ashbridge. Joss Bridgewater keeps the toll books at the Bridge Wardens' Lodge. Mind your questions. The people moving these goods have friends in strange places."]]},
   {"text": "Ask Joss Bridgewater about the toll books at the Bridge Wardens' Lodge in Ashbridge.", "wait": {"flag": "ashJoss"}, "mapTargets": [{"npc": "joss_bridgewater"}], "again": [["Ray Mercer", "Ashbridge, the Bridge Wardens' Lodge. Joss Bridgewater. Take the Southern Ferry to Greenford Landing, then the road west."]]},
   {"text": "Talk to Pol Ashworth, who runs the barge.", "wait": {"flag": "ashPol"}, "mapTargets": [{"npc": "pol_ashworth"}], "again": [["Ray Mercer", "The bargeman, Pol Ashworth, sits by the ferry house. People who work at night hear things."]]},
   {"text": "Read the three toll manifests in the lodge archive.", "wait": {"flag": "ashManifests"}, "mapTargets": [{"xy": list(MAN[1]), "name": "The toll books"}], "again": [["Ray Mercer", "The books are on the shelves behind the Wardens' Lodge. Read all three. The pattern is the point."]]},
   {"text": "After dark, watch the bridge road from the reed blind.", "wait": {"flag": "ashWatch"}, "mapTargets": [{"xy": list(BLIND), "name": "The reed blind"}], "again": [["Ray Mercer", "The caravans move at night. Wait in the reeds on the east bank and watch."]]},
   {"text": "Defeat the caravan captain at the warehouse and take the key.", "wait": {"flag": "warehouseKey"}, "mapTargets": [{"xy": [WX + 3, WY + 6], "name": "The warehouse yard"}], "again": [["Ray Mercer", "The captain has the key and his guards walk the yard at night. If you are beaten, rest and try again tomorrow night. They will be back."]]},
   {"text": "Open the warehouse and inspect the three stacks of crates.", "wait": {"flag": "ashEvidence"}, "mapTargets": [{"xy": list(DOOR), "name": "The warehouse doors"}], "again": [["Ray Mercer", "Open the doors with the key and look at every stack. I want to know what is in them."]]},
   {"text": "Tell Ray Mercer what you found.", "dialog": [["Ray Mercer", "Weapons, unregistered crystals and relics from the Highlands. That is not smuggling, that is a supply line for something large."], ["Ray Mercer", "Gilt and Tallow Trading, a Goldwick address and the initials H.F. I know where that trail goes: the money. Eight hundred gold for the night's work, and you now have friends among the neutral towns' wardens."]]}]})
n = NPC("ray_mercer"); n["questChain"] = ["missing_ferry", "lantern_midnight", "ash_river_affair"]
save("data/platinum.json", PJ); save("data/npcs.json", NJ); save("data/items.json", IJ); save("data/quests.json", QZ)
print("ash built:", site, MAN, BLIND, DOOR, CR)
