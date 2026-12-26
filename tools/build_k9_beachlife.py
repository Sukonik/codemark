#!/usr/bin/env python3
"""v0.46.3 Kingdom 9: beach life by time of day, the Society on the beach, estate notices, beach wildlife, Tsu Yakushi and Kagemori people (DRAFT). Run AFTER build_k9_resort.py. Idempotent.
- Each of the sixteen Society members has a beach slot: dawn (5 to 10), noon (11 to 17) or evening (18 to 24). Outside it they are at home. While away, a notice stands by their estate.
- Dawn crew (exercise), a daytime crowd of vacationers, and an evening party crowd; a bonfire and string lights at night; dawn and evening activities.
- Beach wildlife with hours: terns, gulls, small crabs and sometimes a bald eagle (all photographable).
- Tsu Yakushi (blonde, jade ninja ropes, V9 recipe) and three villagers in Kagemori.
All names, lines and times are our own and DRAFT. Player text: no em dashes."""
import json, pathlib, copy, random, math
R = pathlib.Path(__file__).resolve().parent.parent
load = lambda p: json.loads((R / p).read_text()); save = lambda p, o, ind=1: (R / p).write_text(json.dumps(o, indent=ind, ensure_ascii=False) + "\n")
def upsert(lst, o, key="id"):
    for i, x in enumerate(lst):
        if x.get(key) == o[key]: lst[i] = o; return
    lst.append(o)
rng = random.Random(9051)
WJ = load("data/world.json"); PJ = load("data/platinum.json"); NJ = load("data/npcs.json"); SP = load("data/sprites.json"); CJ = load("docs/lore/characters.json"); AJ = load("data/animals.json")
rows = WJ["rows"]; EXIST = {n["id"] for n in NJ["npcs"]}; NPC = {n["id"]: n for n in NJ["npcs"]}
RS = PJ["resort"]; BEACH_WHERE = "Platinum Resort Beach, Kingdom 9"
SLOT = {"01": "dawn", "04": "dawn", "06": "dawn", "09": "dawn", "13": "dawn", "03": "noon", "05": "noon", "10": "noon", "11": "noon", "15": "noon", "02": "eve", "07": "eve", "08": "eve", "12": "eve", "14": "eve", "16": "eve"}
HRS = {"dawn": (5, 10), "noon": (11, 17), "eve": (18, 24)}
slug = lambda n: "".join(c if c.isalnum() else "_" for c in n.lower())
dec = [(d["x"], d["y"]) for d in RS["decor"]] + [(a["x"], a["y"]) for a in RS["activities"]]
EV_DECOR = [("bonfire", 324, 281), ("lights", 321, 266), ("lights", 321, 276), ("lights", 333, 266), ("lights", 333, 276), ("lights", 324, 296)]
NEWACT = [{"id": "workout", "name": "Dawn workout", "x": 327, "y": 268, "label": "Join", "hours": [5, 10], "hp": 0.15, "mana": 20, "bond": True, "text": "You join the dawn crew for stretches, a jog along the tide line and a very slow count of breaths. {who} keep pace. The sea is the color of pearl and nobody talks above a whisper.", "gold": 0},
          {"id": "dance", "name": "Dance by the bonfire", "x": 326, "y": 283, "label": "Dance", "hours": [18, 24], "hp": 0.1, "mana": 25, "bond": True, "text": "The band plays, the bonfire pops and the whole beach dances badly together. {who} dance until their feet give out.", "gold": 0}]
for a in NEWACT: upsert(RS["activities"], a)
RS["beachDay"]["need"] = 3
for kind, x, y in EV_DECOR: assert rows[y][x] == "n", (kind, x, y, rows[y][x])
for a in NEWACT: assert rows[a["y"]][a["x"]] == "n", a["id"]
taken = [(n["x"], n["y"]) for n in NJ["npcs"] if 290 <= n["x"] <= 340 and 240 <= n["y"] <= 300]
doors = [tuple(b["door"]) for b in WJ["buildings"] if 285 <= b["x"] <= 340 and 240 <= b["y"] <= 300] + [(s["x"], s["y"]) for s in PJ["signs"]]
DEC = list(dec) + [(x, y) for _, x, y in EV_DECOR]
BT = []; OT = []
def spot(rect, rmin=2.6, chars=".,n", pool=None):
    pool = taken if pool is None else pool
    c = [(x, y) for x in range(rect[0], rect[2] + 1) for y in range(rect[1], rect[3] + 1)]; rng.shuffle(c)
    for x, y in c:
        if rows[y][x] in chars and all(math.hypot(x - a, y - b) >= rmin for a, b in pool) and all(math.hypot(x - a, y - b) >= 1.8 for a, b in DEC) and all(math.hypot(x - a, y - b) >= 2.2 for a, b in doors): return x, y
BT.extend((NPC[v]["x"], NPC[v]["y"]) for v in RS["vacationers"]); SAND = [320, 266, 334, 284]; SAND2 = [320, 285, 325, 296]; STRIP = [314, 266, 317, 297]
def beach_spot(): return spot(SAND, 2.0, ".,n", BT) or spot(SAND2, 2.0, ".,n", BT)
def off_spot(base=False):
    rm, pl = (3.2, OT + taken) if base else (2.2, OT)
    return spot(STRIP, rm, ".,nP", pl) or spot([290, 264, 299, 297], rm, ".,nP", pl) or spot([314, 264, 319, 269], rm, "P", pl)
# ---- 1. the Society's beach slots
LINES = {"dawn": ["Dawn is the only time the beach belongs to nobody. I come before the staff can ask me anything.", "Ten laps of the cove, then tea. The day goes better when the sea has already said good morning.", "Do not tell the manor I am down here. They think I am in the study. I might be, spiritually."],
         "noon": ["Lunch and a lounger. The estate runs itself if I stay away long enough.", "The sun is high and the gossip is higher. Pull up some sand.", "I come at noon for the locals. They say the truest things between sandwiches."],
         "eve": ["The evenings here are the whole point of the island. Bonfire, music and no ledgers.", "If you hear a drum, follow it. If you hear my laugh, you have gone too far.", "The estates are for business. The beach at night is for everything else."]}
for sid_s in PJ["sites"]:
    s = sid_s; m = NPC[s["member"]]; slot = SLOT[s["id"]]; f, t = HRS[slot]; sp = beach_spot()
    BT.append(sp); home = {"x": m["x"], "y": m["y"], "where": f"{s['manor']}, Kingdom 9"}
    m["homeX"], m["homeY"] = m["x"], m["y"]
    lines = [l for l in LINES[slot]]; k = int(s["id"]) % 3; lines = lines[k:] + lines[:k]
    beach = {"from": f, "to": t, "x": sp[0], "y": sp[1], "where": BEACH_WHERE, "beach": True, "lines": lines}
    homeE = {"from": t % 24, "to": f, "x": home["x"], "y": home["y"], "where": home["where"]}
    m["sched"] = [beach, homeE] if t < 24 else [beach, {**homeE, "from": 0, "to": f}]
    s["beachSlot"] = slot
# ---- 2. estate notices (appear on the sign while the owner is at the beach)
NOTICES = []
for s in PJ["sites"]:
    x0, y0 = s["rect"][0], s["rect"][1]; dx, dy = x0 + 5, y0 + 5; m = NPC[s["member"]]; slot = s["beachSlot"]; f, t = HRS[slot]
    cand = [(dx + a, dy + b) for a in range(-4, 5) for b in range(-1, 4)]; cand.sort(key=lambda c: abs(c[0] - dx) + abs(c[1] - dy)); pos = None
    for (x, y) in cand:
        if rows[y][x] in ".," and all(math.hypot(x - n["x"], y - n["y"]) >= 2.2 for n in NJ["npcs"]) and all(math.hypot(x - b, y - c) >= 2.2 for b, c in doors + [(q["x"], q["y"]) for q in NOTICES]) and math.hypot(x - dx, y - dy) >= 2.2 and not any(b["x"] - 1 <= x <= b["x"] + b["w"] and b["y"] - 1 <= y <= b["y"] + b["h"] for b in WJ["buildings"]):
            pos = (x, y); break
    assert pos, s["id"]
    back = {"dawn": "late morning", "noon": "the evening", "eve": "tomorrow morning"}[slot]; when = {"dawn": "at dawn", "noon": "around noon", "eve": "for the evening"}[slot]
    n = {"id": "notice_" + s["id"], "x": pos[0], "y": pos[1], "away": s["member"], "title": f"Notice from {s['manor']}", "lines": [f"A neat card pinned to the post: {m['name']} has gone to the beach {when}. Back {back}.", "Below it, in smaller handwriting: Find us on the sand. Bring a towel."]}
    NOTICES.append(n); upsert(PJ["signs"], n)
PJ["notices"] = [n["id"] for n in NOTICES]
# ---- 3. dawn crew, day crowd and evening party crowd
FN_F = ["Anika", "Sora", "Ines", "Maren", "Talia", "Hana", "Leilani", "Briar", "Soleil", "Cleo", "Dara", "Mina"]; FN_M = ["Orin", "Kenji", "Luca", "Basil", "Theo", "Arlo", "Joss", "Rafa", "Elio", "Niko"]; SN = ["Saltmere", "Dawnbrook", "Harbour", "Ashby", "Lunden", "Moorfield", "Calloway", "Reyes", "Okafor", "Brandt", "Vance", "Takeda"]
HAIR_F = ["braid", "ponytail", "long", "bob", "waves", "bun", "updo", "short", "pixie"]; HAIR_M = ["short", "swept", "waves", "slick", "buzz"]
used = set()
def person(role, outfit, lines, slot, seed0):
    g = "female" if rng.random() < 0.6 else "male"
    for _ in range(300):
        nm = f"{rng.choice(FN_F if g == 'female' else FN_M)} {rng.choice(SN)}"; i = slug(nm)
        if i not in used and i not in EXIST: used.add(i); break
    sp = beach_spot(); off = off_spot(True); assert sp and off, role; BT.append(sp); OT.append(off); taken.append(off); f, t = slot
    r = copy.deepcopy(SP["people"]["lian_quill" if g == "female" else "bo_vesper"]); r.update(name=nm, variant="exp1_beach_" + i, seed=seed0 + len(used) * 11, gender=g, hairstyle=rng.choice(HAIR_F if g == "female" else HAIR_M), outfit=outfit, primary=rng.choice(["#4a8aa8", "#d8884a", "#8a5a9a", "#4a9a7a", "#c85a6a", "#e0c040"]), accent="#f4ecd8", age=rng.randint(21, 52), face="mature" if g == "female" else "round", kingdom="Platinum (Kingdom 9)"); SP["people"][i] = r
    sched = [{"from": f, "to": t, "x": sp[0], "y": sp[1], "where": BEACH_WHERE, "beach": True, "lines": lines}, {"from": t % 24, "to": f, "x": off[0], "y": off[1], "where": "Resort Promenade, Kingdom 9"}]
    if t >= 24: sched = [sched[0], {**sched[1], "from": 0}]
    upsert(NJ["npcs"], {"id": i, "name": nm, "x": off[0], "y": off[1], "cloak": r["primary"], "skin": "#d8a878", "role": role, "where": "Resort Promenade, Kingdom 9", "lines": ["Not on the sand right now. Come find me at " + {5: "dawn", 11: "noon", 18: "sundown"}.get(f, "the right hour") + ".", "The beach has hours, and I keep them."], "proposed": True, "still": True, "bio": role + ". PROPOSED character, DRAFT lines.", "likes": ["green_tea", "coconut"], "tags": "original fantasy RPG Kingdom 9 beach", "resort": True, "sched": sched}); return i
DAWN = [("Tai chi teacher", "tunic", ["Slow is a speed. The tide taught me that.", "Breathe in with the wave. Out with the wave. Do not argue with the wave."]), ("Dawn jogger", "ranger", ["Six laps before the gulls wake. Seven if I am angry at someone.", "The sand is firm at low tide. Come run with me, I will pretend not to race."]), ("Yoga leader", "apron", ["Face the sea, fold forward and forgive yourself for yesterday.", "The terns do the sun salutation better than I do."]), ("Early swimmer", "tunic", ["The cove is glass before eight. By nine it is soup.", "I swim out to the buoy and wave at nothing. It is perfect."])]
EVE = [("Fire dancer", "tunic", ["The bonfire does half the work. I do the half with fewer eyebrows.", "Stand back a little. Stand back a lot, actually."]), ("Beach DJ", "coat", ["Two drums, a steel guitar and a request list as long as the pier.", "If you ask for the slow song, I will pretend it was my idea."]), ("Party guest", "coat", ["I came for dinner and stayed for the dancing.", "The estate crowd is louder than you would think. They practice."]), ("Party guest", "tunic", ["Grab a lantern and a plate. The night has plenty of both.", "I danced with someone's butler. Best partner I have ever had."]), ("Torch bearer", "ranger", ["Lanterns on the sand by sundown. That is my whole job and I love it.", "Keep the fire where I can see it and I will keep you where I can see you."]), ("Night swimmer", "tunic", ["The cove is warm after dark and the stars come down to the water.", "Swim out slowly. The reflections are the best part."])]
for role, outfit, lines in DAWN: person(role, outfit, lines, HRS["dawn"], 58000)
for role, outfit, lines in EVE: person(role, outfit, lines, HRS["eve"], 59000)
# the existing eight vacationers keep to the daytime: on the sand 10 am to 8 pm, on the promenade otherwise
for vid in RS["vacationers"]:
    n = NPC[vid]; sp = (n["x"], n["y"]); off = off_spot(); OT.append(off)
    n["sched"] = [{"from": 10, "to": 20, "x": sp[0], "y": sp[1], "where": BEACH_WHERE, "beach": True}, {"from": 20, "to": 10, "x": off[0], "y": off[1], "where": "Resort Promenade, Kingdom 9"}]
# ---- 4. beach wildlife with hours
def clone(id_, nm, base, p, a, size, seed):
    r = copy.deepcopy(SP["animals"][base]); r["recipe"].update(name=nm, primary=p, accent=a, seed=seed) if "recipe" in r else r.update(name=nm, primary=p, accent=a, seed=seed); r["size"] = size; SP["animals"][id_] = r
WATCH = [("beach_gull", "Herring Gull", "duck", "#e8e8ee", "#8a9098", 30, 52001, "A loud grey-and-white gull that has opinions about your sandwich.", [320, 266, 334, 296], 4, [5, 12]),
         ("beach_tern", "Beach Tern", "hen", "#f4f4f8", "#d8602a", 26, 52002, "A slim white tern with a black cap and an orange bill, diving for tiny fish at dawn.", [320, 266, 334, 296], 3, [5, 11]),
         ("beach_crab", "Sand Crab", "skunk", "#d85a3a", "#f0a070", 18, 52003, "A small red crab that goes sideways with great confidence.", [320, 266, 334, 296], 4, [4, 12]),
         ("beach_bald_eagle", "Bald Eagle", "eagle_bald", None, None, 52, 52004, "A bald eagle on the tide line, watching the shallows like a patient fisherman.", [326, 286, 334, 297], 1, [6, 10])]
for id_, nm, base, p, a, size, seed, blurb, rect, mx, hrs in WATCH:
    A = SP["animals"][base]; r = copy.deepcopy(A); (r["recipe"] if "recipe" in r else r)["name"] = nm
    if p: (r["recipe"] if "recipe" in r else r).update(primary=p, accent=a, seed=seed)
    r["size"] = size; SP["animals"][id_] = r
    AJ["animals"][id_] = {"name": nm, "kind": "watch", "speed": 14, "photo": True, "blurb": blurb, "island": "platinum"}
    z = {"zone": "pt_" + id_, "animal": id_, "rect": rect, "max": mx, "hours": hrs}
    for i, x in enumerate(WJ["fauna"]):
        if x["zone"] == z["zone"]: WJ["fauna"][i] = z; break
    else: WJ["fauna"].append(z)
# ---- 5. data
PJ["beachlife"] = {"_note": "v0.46.3 (DRAFT). Time of day at the Platinum Resort Beach. Society members have slots (dawn 5 to 10, noon 11 to 17, evening 18 to 24); notices by their estates show while they are away. Decor has hours.",
  "slots": {k: list(v) for k, v in HRS.items()}, "members": {s["member"]: s["beachSlot"] for s in PJ["sites"]},
  "decor": [{"kind": k, "x": x, "y": y, "hours": [18, 24] if k != "lights" else [17, 24]} for k, x, y in EV_DECOR],
  "moods": [{"hours": [5, 10], "name": "Dawn", "text": "Quiet. Terns, gulls and small crabs on the sand; the dawn crew exercises by the water."}, {"hours": [10, 18], "name": "Day", "text": "Locals, vacationers and the estate crowd fill the beach."}, {"hours": [18, 24], "name": "Evening", "text": "A bonfire, string lights and the estate crowd come out to party."}]}
# ---- 6. Tsu Yakushi and three villagers in Kagemori
V = PJ["jungle"]["village"]; VR = V if isinstance(V, list) else V["rect"]
tk = [(n["x"], n["y"]) for n in NJ["npcs"] if VR[0] <= n["x"] <= VR[2] and VR[1] <= n["y"] <= VR[3]]
vdoors = [tuple(b["door"]) for b in WJ["buildings"] if b["id"].startswith("nv_")] + [(s["x"], s["y"]) for s in PJ["signs"]]
def vspot(): 
    c = [(x, y) for x in range(VR[0] + 2, VR[2] - 1) for y in range(VR[1] + 2, VR[3] - 1)]; rng.shuffle(c)
    for x, y in c:
        if rows[y][x] in ".,P" and all(math.hypot(x - a, y - b) >= 3.2 for a, b in tk) and all(math.hypot(x - a, y - b) >= 2.4 for a, b in vdoors) and not any(b["x"] - 1 <= x <= b["x"] + b["w"] and b["y"] - 1 <= y <= b["y"] + b["h"] for b in WJ["buildings"]): return x, y
KAGE = [("tsu_yakushi", "Tsu Yakushi", "female", 40, "Master healer and martial artist of Kagemori", "ranger", {"hairstyle": "ponytail", "hair": "#e6c25a", "iris": "#d8a02a", "primary": "#2f9a78", "accent": "#f4ecd8", "skin": "#e4b48c"}, ["Stand still and breathe. A healer who is out of breath is just another patient.", "The jade ropes are for balance, not decoration. Mostly.", "I throw kunai the way I stitch wounds: quickly, quietly and exactly where it is needed.", "Kagemori keeps its secrets. You found the stone. That means you listen. Good."]),
        ("elder_mori", "Elder Mori", "male", 71, "Elder of Kagemori", "coat", {"hairstyle": "buzz", "hair": "#c8c8c8", "primary": "#3a4a5a", "accent": "#d8c8a0"}, ["The village is old and the forest is older. We try not to argue with either.", "Tea first. Questions second. Weapons never, inside my house."]),
        ("sumi_tea", "Sumi", "female", 33, "Keeper of the Shadowleaf Tea House", "apron", {"hairstyle": "bun", "hair": "#2a2018", "primary": "#7a4a5a", "accent": "#f4ecd8"}, ["Shadowleaf tea is bitter at first. Give it a second cup.", "Everyone in this village listens. Here, they listen over tea."]),
        ("ren_yard", "Ren", "male", 28, "Trainer at the Training Yard", "ranger", {"hairstyle": "short", "hair": "#1a1410", "primary": "#2a3a4a", "accent": "#c8a860"}, ["Again. Slower. Now with your eyes closed. Now with the sun in them.", "Tsu says speed is patience in a hurry. I have not figured it out either."])]
grp = CJ["people"].setdefault("Kagemori (proposed)", [])
for i, nm, g, age, role, outfit, over, lines in KAGE:
    sp = vspot(); assert sp, i; tk.append(sp)
    r = copy.deepcopy(SP["people"]["lian_quill" if g == "female" else "bo_vesper"]); r.update(name=nm, variant="exp1_kage_" + i, seed=60001 + len(tk) * 3, gender=g, headwear="none", outfit=outfit, age=age, face="mature" if g == "female" else "round", kingdom="Platinum (Kingdom 9)", **over); SP["people"][i] = r
    upsert(NJ["npcs"], {"id": i, "name": nm, "x": sp[0], "y": sp[1], "cloak": r["primary"], "skin": r["skin"], "role": role, "where": "Kagemori, Kingdom 9", "lines": lines, "proposed": True, "still": True, "bio": role + ". PROPOSED character, DRAFT lines.", "likes": ["green_tea"], "tags": "original fantasy RPG Kingdom 9 ninja village"})
    upsert(grp, {"name": nm, "where": "Kagemori, Kingdom 9", "who": role + f", age {age}.", "unique": "A person of the Kunai Guild village." if i != "tsu_yakushi" else "Key character of the ninja village. Blonde, simple jade ninja ropes, throws kunai. Follower and Kunai weapon come later.", "design": {"appearance": "See sprite recipe (V9)." if i != "tsu_yakushi" else "Warm blonde ponytail, amber eyes, jade ropes with an ivory trim, V9 recipe.", "signature": nm, "hook": role}, "setting": "Kingdom 9", "proposed": True}, "name")
save("data/world.json", WJ); save("data/platinum.json", PJ); save("data/npcs.json", NJ); save("data/animals.json", AJ)
txt = (R / "data/sprites.json").read_text()
a = txt.index('\n "people": '); b = txt.index('\n "mobs": '); txt = txt[:a] + '\n "people": ' + json.dumps(SP["people"], indent=1, ensure_ascii=False).replace("\n", "\n ") + "," + txt[b:]
a = txt.index('\n "animals": '); b = txt.index('\n "source": '); txt = txt[:a] + '\n "animals": ' + json.dumps(SP["animals"], indent=1, ensure_ascii=False).replace("\n", "\n ") + "," + txt[b:]
(R / "data/sprites.json").write_text(txt); (R / "docs/lore/characters.json").write_text(json.dumps(CJ, indent=1, ensure_ascii=False) + "\n")
print("notices", len(NOTICES), "dawn", len(DAWN), "eve", len(EVE), "kagemori", len(KAGE))
