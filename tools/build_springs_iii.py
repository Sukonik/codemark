#!/usr/bin/env python3
"""v0.43.3 Springs III (DRAFT). Run AFTER build_bathhouses.py and BEFORE build_v041.py. Idempotent.
Bottled spring water and the spring canteen (either in the bag keeps the desert heat from hurting you), spring tea, the Springkeepers quest with Maren Brook,
the Springkeeper's Pendant, the private spring home upgrade. (Mineral and hidden springs live in build_springs.py.) Player text: no em dashes. All lore is DRAFT."""
import json, pathlib, copy
R = pathlib.Path(__file__).resolve().parent.parent
load = lambda p: json.loads((R / p).read_text()); save = lambda p, o, ind=1: (R / p).write_text(json.dumps(o, indent=ind, ensure_ascii=False) + "\n")
def upsert(lst, o, key="id"):
    for i, x in enumerate(lst):
        if x.get(key) == o[key]: lst[i] = o; return
    lst.append(o)
SJ = load("data/springs.json"); XY = {s["id"]: s["drinkTile"] for s in SJ["springs"]}
IJ = load("data/items.json"); it = IJ["items"]
upsert(it, {"id": "spring_water", "name": "Bottled spring water", "value": 8, "color": "#9ad4f0", "use": {"heal": 6, "label": "Drink"}, "icon": "mug", "cat": "drink", "heatWard": True,
            "blurb": "A cold bottle of clean spring water. Keep one in your bag in the Barren Reach and the desert heat cannot hurt you. Drinking it uses it up. DRAFT."})
upsert(it, {"id": "spring_canteen", "name": "Spring canteen", "value": 220, "color": "#5aa8d0", "icon": "mug", "cat": "gear", "heatWard": True,
            "blurb": "A brass-banded canteen that never runs dry. Keep it in your bag in the Barren Reach and the desert heat cannot hurt you, and you can carry 40 more water. It is never used up. DRAFT."})
upsert(it, {"id": "spring_tea", "name": "Spring tea", "value": 14, "color": "#bfe0a0", "use": {"heal": 14, "label": "Drink"}, "icon": "mug", "cat": "drink", "blurb": "Tea brewed with spring water. Clearer and sweeter than any other. DRAFT."})
save("data/items.json", IJ)
GJ = load("data/gear.json")
upsert(GJ["gear"], {"id": "springkeeper_pendant", "name": "Springkeeper's Pendant", "slot": "jewelry", "tier": "super", "color": "#5aa8d0", "stat": {"waterResist": 25, "maxHp": 10}, "buff": {"kind": "resist", "base": 8, "step": 2}, "unique": True, "blurb": "A blue glass drop on a green cord, given to keepers of springs. Take less damage and swim steady."})
save("data/gear.json", GJ)
RJ = load("data/recipes.json"); upsert(RJ["recipes"], {"id": "r_spring_tea", "station": "teatable", "name": "Spring tea", "level": 1, "needs": {"tea_leaves": 3, "spring_water": 1}, "makes": {"spring_tea": 2}, "xp": 14}); save("data/recipes.json", RJ)
LJ = load("data/land.json"); upsert(LJ["upgrades"], {"id": "private_spring", "name": "Private Spring", "level": 2, "price": 600, "needs": {"stone": 10, "plank": 4}, "gives": {"spring_water": 2}, "blurb": "A small stone-ringed spring in the grounds, with a bench for soaking. Two bottles of clean spring water every morning."}); save("data/land.json", LJ)
BZ = load("data/businesses.json")
for sh in ("saltby_market", "lantern_market"):
    for o in ({"id": "buy_spring_canteen", "name": "Spring canteen", "price": 220, "give": {"spring_canteen": 1}}, {"id": "buy_spring_water", "name": "Bottled spring water", "price": 10, "give": {"spring_water": 1}}):
        sl = BZ["shops"][sh]["sells"]
        for i, x in enumerate(sl):
            if x["id"] == o["id"]: sl[i] = o; break
        else: sl.append(o)
save("data/businesses.json", BZ)
# --- Maren Brook, the springkeeper, at Millrace Seep
W = load("data/world.json"); N0 = len(W["north"]["rows"]); rows = W["north"]["rows"] + W["rows"]
NJ = load("data/npcs.json"); sx, sy = XY["emberwell_seep"]; spot = next((x, y) for x, y in ((sx - 1, sy), (sx + 1, sy), (sx, sy - 1), (sx, sy + 1), (sx - 2, sy), (sx + 2, sy)) if rows[y + N0][x] in ".,n")
NJ["npcs"] = [n for n in NJ["npcs"] if n["id"] != "maren_brook"]
NJ["npcs"].append({"id": "maren_brook", "name": "Maren Brook", "x": spot[0], "y": spot[1], "cloak": "#4a7a5a", "skin": "#e8c8a8", "role": "Springkeeper", "where": "Millrace Seep, Emberwell",
  "lines": ["Maren Brook, springkeeper. I sweep the reeds, light the lanterns and listen to the water. Mostly the water has opinions about the weather.", "Every spring has a character. The cold ones are honest, the hot ones are generous, and the mineral ones will make you feel terrible about last week and then better.", "A canteen of good spring water is the best thing to carry in a desert. The heat will not touch you if you have one in your pack. That is not a rumor, that is a keeper's promise."],
  "doing": ["Raking reeds off the water."], "quest": "springkeepers", "proposed": True, "bio": "Springkeeper of the Frontier. Proposed character. DRAFT lines.", "likes": ["green_tea"], "tags": "original fantasy RPG springs character"})
save("data/npcs.json", NJ)
SP = load("data/sprites.json"); r = copy.deepcopy(SP["people"]["ilsa_brightvein"])
r.update(name="Maren Brook", variant="exp1_springs_maren_brook", seed=29001, gender="female", body="athletic", hairstyle="ponytail", headwear="hat", face="mature", expression="smile", outfit="leather", prop="staff", primary="#4a7a5a", accent="#d8c070", shade="#2a3a2e", skin="#e8c8a8", hair="#8a5a2a", iris="#3a6a4a", age=36, kingdom="The Frontier")
SP["people"]["maren_brook"] = r; txt = (R / "data/sprites.json").read_text(); a = txt.index('\n "people": '); b = txt.index('\n "mobs": ')
(R / "data/sprites.json").write_text(txt[:a] + '\n "people": ' + json.dumps(SP["people"], indent=1, ensure_ascii=False).replace("\n", "\n ") + "," + txt[b:])
QZ = load("data/quests.json")
upsert(QZ["quests"], {"id": "springkeepers", "title": "The Springkeepers", "giver": "maren_brook", "kind": "chain", "mapPin": True, "appearsWhen": [{"type": "flag", "id": "springs3Found"}], "hint": "Maren Brook, springkeeper at Millrace Seep near Emberwell, will make you a keeper if you learn the springs.",
  "done": [["Maren Brook", "Keeper. Say it out loud, it sounds good. Here, a canteen and a pendant. Go and keep some springs."]], "reward": {"gold": 600, "give": {"spring_canteen": 1}, "gear": "springkeeper_pendant", "flags": {"springkeeper": True}},
  "steps": [{"text": "Hear Maren Brook out at Millrace Seep.", "dialog": [["Maren Brook", "You have found a few springs, I hear. Good. Springs like being found."], ["Maren Brook", "A keeper knows three things: what the water cures, what the water warms, and where the water hides. Learn all three."]]},
   {"text": "Drink from three mineral springs, which cure poison.", "wait": {"flag": "minerals3Drunk"}, "mapTargets": [{"xy": XY["snagwood_ironwell"], "name": "Ironwell"}, {"xy": XY["eastern_saltlick"], "name": "Saltlick Spring"}, {"xy": XY["lyceria_limewater"], "name": "Limewater Pool"}], "again": [["Maren Brook", "Ironwell, Saltlick, Limewater, Mosswell, Sulfur Hollow. The mineral ones taste like medicine and work like it. Three, drunk from the stone."]]},
   {"text": "Soak in a hot spring for half a minute.", "wait": {"flag": "firstSoak"}, "mapTargets": [{"xy": XY["yuhold_cinder_pools"], "name": "Cinder Hot Pools"}, {"xy": XY["teahaven_moonsteam"], "name": "Moonsteam Pool"}], "again": [["Maren Brook", "Step into hot water and stand still. Thirty seconds. Do not fidget. The water can tell."]]},
   {"text": "Find every spring in one kingdom.", "wait": {"flag": "springsKingdomDone"}, "mapTargets": [{"xy": XY["emberwell_seep"], "name": "Millrace Seep"}, {"xy": XY["saltby_driftwood"], "name": "Driftwood Spring"}], "again": [["Maren Brook", "Pick a land and find all of its springs. The Frontier has five. Some hide. A friend who senses water, like Kou, will find them for you."]]},
   {"text": "Tell Maren you are ready.", "dialog": [["Maren Brook", "Three things learned. You are a keeper. I mean it. Come back whenever you like, I will leave the lantern lit."]]}]})
save("data/quests.json", QZ)
CH = load("docs/lore/characters.json"); grp = CH["people"].setdefault("Springkeepers (proposed)", [])
upsert(grp, {"name": "Maren Brook", "where": "Millrace Seep, Emberwell", "who": "Springkeeper of the Frontier, age about 36.", "unique": "Teaches the Springkeepers' lore and gives the keeper's canteen and pendant.", "design": {"appearance": "A brown ponytail under a keeper's hat, green leather and a staff.", "signature": "Reed rake", "hook": "The springs."}, "setting": "The Frontier", "proposed": True}, "name")
(R / "docs/lore/characters.json").write_text(json.dumps(CH, indent=1, ensure_ascii=False) + "\n")
print("Springs III built.")
