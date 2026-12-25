#!/usr/bin/env python3
"""v0.45.3 Kingdom 9: the Island of Platinum, and how you get there (DRAFT). Run AFTER build_bank_owner.py. Idempotent (it only writes into the rock block west of the Heron Passage).
- The Shared Sea: a sea basin carved into the rock block west of the Jade Sea, joined to the Heron Passage (x 198 to 289, y 108 to 260).
- The Island of Platinum: an island of about 75 by 130 tiles with seven districts (harbor, highlands, central, emerald coast, plains, moonwater, orchid coast), roads, lakes, orchards, tea, beaches.
- Northern Platinum Harbor: a pier and four buildings with four proposed people.
- Access: the quest "Across the Shared Sea" (rumors from Oro Haji and Lian Quill, then Bo Vesper's route and the Heron Passage Charter) opens the Heron Passage gate (flag k9Open).
Inspirations are named in docs only; all names, lines and art in the game are our own and DRAFT. Player text: no em dashes."""
import json, pathlib, copy, random, math
R = pathlib.Path(__file__).resolve().parent.parent
load = lambda p: json.loads((R / p).read_text()); save = lambda p, o, ind=1: (R / p).write_text(json.dumps(o, indent=ind, ensure_ascii=False) + "\n")
def upsert(lst, o, key="id"):
    for i, x in enumerate(lst):
        if x.get(key) == o[key]: lst[i] = o; return
    lst.append(o)
rng = random.Random(9045)
WJ = load("data/world.json"); rows = [list(r) for r in WJ["rows"]]
BASIN = [198, 108, 289, 260]; CX, CY, RX, RY = 243, 184, 38, 66
def inside(x, y, k=1.0): return ((x - CX) / (RX * k)) ** 2 + ((y - CY) / (RY * k)) ** 2 <= 1
# 1. the sea
for y in range(BASIN[1], BASIN[3] + 1):
    for x in range(BASIN[0], BASIN[2] + 1): rows[y][x] = "~"
# 2. districts: (id, name, rect, blurb)
D = {"harbor": ("Northern Platinum Harbor", [224, 126, 264, 156]), "highlands": ("Jade Highlands", [210, 157, 242, 190]), "central": ("Central Imperial District", [243, 157, 266, 192]),
     "emerald": ("Eastern Emerald Coast", [267, 157, 282, 206]), "plains": ("Western Prosperity Plains", [204, 191, 230, 232]), "moonwater": ("Moonwater District", [231, 193, 266, 220]),
     "orchid": ("Southern Orchid Coast", [218, 221, 270, 252])}
def district(x, y):
    for k, (_, r) in D.items():
        if r[0] <= x <= r[2] and r[1] <= y <= r[3]: return k
    return "harbor" if y < 157 else ("central" if x > 242 else "plains")
land = {}
for y in range(BASIN[1], BASIN[3] + 1):
    for x in range(BASIN[0], BASIN[2] + 1):
        if inside(x, y): land[(x, y)] = district(x, y)
def edge(x, y): return not inside(x, y, 0.93)
TREES = {"harbor": [("Z", 0.012), ("g", 0.01)], "highlands": [("a", 0.17), ("\u03c3", 0.07), ("\u00df", 0.03), ("L", 0.02)], "central": [("Z", 0.03), ("\u03c0", 0.012)], "emerald": [("\u00df", 0.12), ("a", 0.05)],
         "plains": [("\u03bc", 0.07), ("\u03c0", 0.07), ("c", 0.04)], "moonwater": [("Z", 0.05), ("w", 0.03), ("\u00df", 0.03)], "orchid": [("g", 0.07), ("\u03c8", 0.04), ("\u03c6", 0.03), ("m", 0.025), ("\u2113", 0.02)]}
for (x, y), d in land.items():
    ch = "n" if edge(x, y) or (d == "orchid" and not inside(x, y, 0.84)) else ("," if d in ("highlands", "emerald") else ".")
    if ch in ".," and not edge(x, y):
        r = rng.random(); acc = 0
        for t, p in TREES[d]:
            acc += p
            if r < acc: ch = t; break
    if d == "orchid" and ch == "n" and rng.random() < 0.05: ch = "6"
    rows[y][x] = ch
# mountains: a ridge of rock in the highlands and cliffs on the emerald coast
for y in range(160, 188):
    for x in range(212, 240):
        if inside(x, y, 0.88) and (x * 3 + y * 5) % 11 in (0, 1) and abs((x - 226) + (y - 172) * 0.6) < 5: rows[y][x] = "H"
for y in range(160, 205):
    x = 280 - (y // 7) % 3
    if inside(x, y, 0.98) and y % 6 not in (0, 1): rows[y][x] = "H"
# lakes in the moonwater district
for (lx, ly, rx, ry) in [(240, 202, 7, 5), (256, 208, 5, 4), (232, 210, 4, 3)]:
    for y in range(ly - ry, ly + ry + 1):
        for x in range(lx - rx, lx + rx + 1):
            if ((x - lx) / rx) ** 2 + ((y - ly) / ry) ** 2 <= 1: rows[y][x] = "~"
for x in range(247, 257): rows[206][x] = "~"   # a stream between the two big lakes
# fields on the plains
for y in range(200, 226, 5):
    for x in range(208, 226):
        if rows[y][x] in ".,": rows[y][x] = "s"
# 3. roads and plazas (':' road, 'P' plaza). A spine, a harbor street, and branches to each district.
def road(x0, y0, x1, y1, ch=":", force=False):
    for y in range(min(y0, y1), max(y0, y1) + 1):
        for x in range(min(x0, x1), max(x0, x1) + 1):
            if force or rows[y][x] not in "~": rows[y][x] = ch
road(244, 134, 244, 244)            # the spine
road(226, 134, 270, 134)            # the harbor street
road(270, 134, 270, 142)            # down to the pier
for y in (172, 200, 232): road(212 if y != 172 else 226, y, 272 if y == 172 else 266, y)
road(226, 172, 226, 186); road(272, 172, 272, 196); road(214, 200, 214, 226); road(230, 232, 258, 232)
road(238, 128, 250, 133, "P"); road(238, 166, 250, 178, "P"); road(236, 226, 252, 234, "P")
road(271, 141, 277, 142, "=", True)       # the pier (it stands in the water)
WJ["rows"] = ["".join(r) for r in rows]
# 4. harbor buildings
BLD = [
 {"id": "pt_harbor_office", "name": "Platinum Harbor Office", "kind": "hall", "look": "redhall", "x": 226, "y": 129, "w": 6, "h": 4, "roof": "#9a3a2a", "keeper": "Ning Marlowe",
  "lines": ["A red-brick hall with a curved tile roof and a brass bell. Charts of the Shared Sea are pinned in the window.", "A card by the door: Berths, pilots and permits. Welcome to Platinum.", "Inside, a harbormaster ticks off ships on a long board with a tiny brush."]},
 {"id": "pt_customs", "name": "Platinum Customs House", "kind": "hall", "look": "quayhouse", "x": 234, "y": 129, "w": 6, "h": 4, "roof": "#3a4a6a", "keeper": "Wen Halloran",
  "lines": ["A grey harbor house with a stamp the size of a pie. Nothing leaves or arrives without a mark.", "A sign: Declare gifts, spices, secrets. Secrets are free."]},
 {"id": "pt_arcade", "name": "The Platinum Arcade", "kind": "shop", "look": "velvet", "x": 248, "y": 129, "w": 6, "h": 4, "roof": "#8a4a7a", "keeper": "Orla Sterling",
  "lines": ["Glass windows, velvet awnings and prices that do not appear in the windows on purpose."]},
 {"id": "pt_teahouse", "name": "Moon Gate Tea House", "kind": "shop", "look": "teahouse", "x": 255, "y": 129, "w": 6, "h": 4, "roof": "#4a7a5a", "keeper": "Suyin Plumlane",
  "lines": ["A round moon gate opens onto a courtyard of tea tables. Steam curls from every cup.", "A scroll: One pot, three steeps, no hurry."]},
 {"id": "pt_guest_hall", "name": "Society Guest Hall", "kind": "hall", "look": "forum", "x": 240, "y": 140, "w": 8, "h": 4, "roof": "#c9a43a", "keeper": "Orla Sterling",
  "lines": ["A grand courtyard hall with gold-leaf eaves. Invitations to the Platinum Society are handed out here, by appointment, with tea.", "A framed list of sixteen names hangs by the door. It is covered by a cloth."]}]
for b in BLD:
    b["door"] = [b["x"] + b["w"] // 2, b["y"] + b["h"]]; upsert(WJ["buildings"], b)
    for yy in range(b["y"], b["y"] + b["h"] + 1):    # clear the ground under and in front of each building
        for xx in range(b["x"] - 1, b["x"] + b["w"] + 1):
            if WJ["rows"][yy][xx] not in "~": r = list(WJ["rows"][yy]); r[xx] = "P" if yy == b["y"] + b["h"] else "."; WJ["rows"][yy] = "".join(r)
# 5. places, docks, sea zone
PL = [{"id": "platinum", "name": "Island of Platinum", "rect": [205, 118, 281, 250]}] + [{"id": "pt_" + k, "name": v[0], "rect": v[1]} for k, v in D.items()]
PL[1]["id"] = "platinum_harbor"
for p in PL: upsert(WJ["places"], p)
upsert(WJ["docks"], {"id": "platinum_pier", "name": "Platinum Harbor Pier", "rect": [272, 141, 277, 142], "launch": [279, 141]})
save("data/world.json", WJ)
SZ = load("data/seazones.json"); upsert(SZ["zones"], {"id": "sz_shared_sea", "name": "The Shared Sea", "rect": BASIN, "level": 1, "blurb": "Calm, bright water between the Jade Sea and the Island of Platinum. Lanterns on buoys mark the lanes."}); save("data/seazones.json", SZ)
# 6. people
NJ = load("data/npcs.json"); SP = load("data/sprites.json")
PEOPLE = [
 ("ning_marlowe", "Ning Marlowe", 233, 135, "Harbormaster of Northern Platinum Harbor", "female", "bob", "#9a3a2a", "#e8d098", 47,
  ["Ning Marlowe, Harbormaster. You came through the Heron Passage? Then you can read a chart and you are not afraid of a long quiet lane. Good.", "The island is called Platinum, and the people on it will tell you it is not a metaphor.", "Sixteen houses of influence keep their manors here. They will want to meet you. They will want you to pay for tea."] ),
 ("wen_halloran", "Wen Halloran", 241, 135, "Customs clerk", "male", "slick", "#3a4a6a", "#d8c8a0", 38,
  ["Wen Halloran, Customs. Anything to declare? Gifts? Spices? A bad mood?", "I stamp the papers and the harbor stays honest. The Jade Sea captains stamp back, usually with their elbows.", "If you carry a charter from the Maritime Guild, I will stamp it twice. For luck."] ),
 ("suyin_plumlane", "Suyin Plumlane", 257, 135, "Keeper of the Moon Gate Tea House", "female", "ponytail", "#4a7a5a", "#e8c878", 52,
  ["Suyin Plumlane. The first cup is the island saying hello. The second is for the road. The third is for the people who talk about you when you leave.", "The highlands grow the oolong, the plains grow the pears, and the harbor grows the opinions.", "Sit. The sixteen houses can wait. They are good at it."] ),
 ("orla_sterling", "Orla Sterling", 245, 146, "Greeter of the Society Guest Hall", "female", "bob", "#c9a43a", "#3a3a5a", 35,
  ["Orla Sterling, Guest Hall. Welcome to the island of Platinum. Please mind the floor; it is polished by people who are paid to be proud of it.", "The Society does not hold a door open for just anyone. It holds it open for someone who has been seen. You are being seen.", "Come back when you have walked the island. There is a list of names under that cloth. I am not allowed to say a word about it, so I will say fourteen."] ),
]
for pid, nm, x, y, role, gender, hair, prim, acc, age, lines in PEOPLE:
    upsert(NJ["npcs"], {"id": pid, "name": nm, "x": x, "y": y, "cloak": prim, "skin": "#d8a878", "role": role, "where": "Northern Platinum Harbor, Kingdom 9", "lines": lines, "proposed": True, "still": True, "bio": role + ". PROPOSED character, DRAFT lines.", "likes": ["green_tea"], "tags": "original fantasy RPG Kingdom 9 character"})
    base = SP["people"]["lian_quill"] if gender == "female" else SP["people"]["bo_vesper"]; r = copy.deepcopy(base)
    r.update(name=nm, variant="exp1_platinum_" + pid, seed=46000 + age, gender=gender, hairstyle=hair, primary=prim, accent=acc, age=age, face="mature" if gender == "female" else "round", kingdom="Platinum (Kingdom 9)"); SP["people"][pid] = r
# access: rumors at Kingdom 8 and the quest
def stage(npc, st):
    n = next(n for n in NJ["npcs"] if n["id"] == npc); n.setdefault("stages", [])
    if not any(s.get("set") == st["set"] for s in n["stages"]): n["stages"].append(st)
stage("oro_haji", {"if": ["k8LandingSeen"], "unless": ["k9RumorA"], "set": ["k9RumorA"], "lines": ["Oro Haji leans closer over the teapot. 'Between us, the oolong in my third row did not come from this sea.'", "'A trader brought a sack from an island west of the Third Sea. Hillsides of tea, rivers of money, sixteen great houses. She called it Platinum. I called her a liar. The tea said otherwise.'", "'Ask at the Exchange Bank. Lian Quill hears everything that has a price.'"], "toast": "Rumor: a tea island west of the Third Sea"})
stage("lian_quill", {"if": ["k9RumorA"], "unless": ["k9RumorB"], "set": ["k9RumorB"], "lines": ["Lian Quill lowers her voice. 'Platinum. Yes. Half the large deposits in my vault come from houses on that island, and not one of their owners has ever walked through my door.'", "'There is a lane west of the Third Sea, the Heron Passage. The Maritime Guild keeps it chained. The Guild clerk, Bo Vesper, can tell you what they want before they will unchain it.'"], "toast": "Rumor: the Heron Passage is chained by the Maritime Guild"})
for n in NJ["npcs"]:
    if n["id"] == "bo_vesper": n["quest"] = "across_shared_sea"
save("data/npcs.json", NJ)
txt = (R / "data/sprites.json").read_text(); a = txt.index('\n "people": '); b = txt.index('\n "mobs": ')
(R / "data/sprites.json").write_text(txt[:a] + '\n "people": ' + json.dumps(SP["people"], indent=1, ensure_ascii=False).replace("\n", "\n ") + "," + txt[b:])
IJ = load("data/items.json"); upsert(IJ["items"], {"id": "heron_charter", "name": "Heron Passage Charter", "value": 0, "color": "#c9a43a", "quest": True, "icon": "gem", "cat": "trophy", "blurb": "A Maritime Guild charter stamped for the Heron Passage. It lets you pass the iron chain into the Shared Sea. DRAFT."}); save("data/items.json", IJ)
QZ = load("data/quests.json")
upsert(QZ["quests"], {"id": "across_shared_sea", "title": "Across the Shared Sea", "giver": "bo_vesper", "kind": "chain", "mapPin": True, "appearsWhen": [{"type": "discovered", "id": "nanhai"}],
  "hint": "Bo Vesper at the Maritime Guild on Nanhai has heard talk of a lane west of the Third Sea.",
  "done": [["Bo Vesper", "Charter stamped, chain unhooked. The Heron Passage is yours. Mind the buoys, and remember you are a guest."]],
  "reward": {"gold": 0, "give": {"heron_charter": 1}, "flags": {"k9Open": True, "k9AcrossSeaDone": True}},
  "steps": [{"text": "Ask the Tea Master, Oro Haji, about the island people whisper about.", "dialog": [["Bo Vesper", "There is a chained lane off the Third Sea. The Guild keeps the key, and I keep the forms. The forms want a reason."], ["Bo Vesper", "Whispers say there is a land to the west. Ask Oro Haji at the Tea Gardens. The tea has been talking."]]},
   {"text": "Hear Oro Haji's rumor at the Tea Gardens on Nanhai.", "wait": {"flag": "k9RumorA"}, "mapTargets": [{"npc": "oro_haji"}], "again": [["Bo Vesper", "The Tea Gardens. Oro Haji. Do sit for a cup, it is how the rumors are paid."]]},
   {"text": "Hear Lian Quill's side of it at the Exchange Bank.", "wait": {"flag": "k9RumorB"}, "mapTargets": [{"npc": "lian_quill"}], "again": [["Bo Vesper", "The Exchange Bank, Lian Quill. Money has a better memory than tea."]]},
   {"text": "Tell Bo Vesper what you heard and take the charter.", "dialog": [["Bo Vesper", "Tea and money agree. That is rare enough that I will stamp it."], ["Bo Vesper", "The Heron Passage Charter. The chain is lifted for you. Sail the Third Sea to its west end and keep going."]]}]})
save("data/quests.json", QZ)
BZ = load("data/businesses.json")
BZ["shops"]["pt_arcade"] = {"keeper": "Orla Sterling", "greeting": "Everything here is for sale, except the mood.", "buys": ["pearl"], "sells": [{"id": "buy_green_tea_pt", "name": "Green tea", "price": 18, "give": {"green_tea": 1}}], "proposed": True}
BZ["shops"]["pt_teahouse"] = {"keeper": "Suyin Plumlane", "greeting": "One pot, three steeps. Sit.", "buys": ["tea_leaves"], "sells": [{"id": "buy_green_tea_pt2", "name": "Green tea", "price": 14, "give": {"green_tea": 1}}], "proposed": True}
save("data/businesses.json", BZ)
MJ = load("data/worldmap.json")
for m in ({"id": "platinum", "icon": "anchor", "kind": "island", "major": True}, {"id": "platinum_harbor", "icon": "anchor", "kind": "port", "major": False}): upsert(MJ["markers"], m)
save("data/worldmap.json", MJ)
CJ = load("docs/lore/characters.json"); grp = CH = CJ["people"].setdefault("Platinum Harbor (proposed)", [])
for pid, nm, x, y, role, *_ in PEOPLE:
    upsert(grp, {"name": nm, "where": "Northern Platinum Harbor, Kingdom 9", "who": role + ".", "unique": "Welcomes visitors to the Island of Platinum.", "design": {"appearance": "See sprite recipe.", "signature": "Harbor manners", "hook": "The sixteen houses."}, "setting": "Kingdom 9", "proposed": True}, "name")
(R / "docs/lore/characters.json").write_text(json.dumps(CJ, indent=1, ensure_ascii=False) + "\n")
print("K9 island built")
