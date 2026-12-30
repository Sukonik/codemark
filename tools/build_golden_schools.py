#!/usr/bin/env python3
"""v0.47.1 The Golden Martial Schools (DRAFT). Run AFTER build_piers.py. Idempotent.
The Golden Quarter, a training district just south of Zelt City: Golden Martial Arts Academy, Stormbloom Dojo, Violetmist Training Grounds, Hearthblade Restaurant, Coincrest Merchant House and the Tournament Arena.
Instructors and the Golden Six (Ren Redcurrent, Aka Stormbloom, Shan Violetmist, Uki Hearthblade, Ryo Lostroad, Nabi Coincrest) are PROPOSED characters with DRAFT lines. School data is in data/schools.json."""
import json, pathlib, copy, sys
R = pathlib.Path(__file__).resolve().parent.parent
sys.path.insert(0, str(R / "tools"))
from golden_lines import L, PAIRS
from kunai_looks import cos
load = lambda p: json.loads((R / p).read_text()); save = lambda p, o, ind=1: (R / p).write_text(json.dumps(o, indent=ind, ensure_ascii=False) + "\n")
def upsert(lst, o, key="id"):
    for i, x in enumerate(lst):
        if x.get(key) == o[key]: lst[i] = o; return
    lst.append(o)
WJ = load("data/world.json"); PJ = load("data/platinum.json"); NJ = load("data/npcs.json"); MJ = load("data/worldmap.json"); SP = load("data/sprites.json"); CJ = load("docs/lore/characters.json"); MP = load("data/maps.json"); FJ = load("data/followers.json"); GJ = load("data/gear.json"); SC = load("data/schools.json")
rows = [list(r) for r in WJ["rows"]]
X0, Y0, X1, Y1 = 455, 849, 507, 865
for y in range(Y0, Y1 + 1):
    for x in range(X0, X1 + 1): rows[y][x] = "."
def floor(rect, ch="n"):
    for y in range(rect[1], rect[3] + 1):
        for x in range(rect[0], rect[2] + 1): rows[y][x] = ch
def bld(bid, nm, x, y, w, h, look, roof, keeper, lines):
    door = [x + w // 2, y + h]; upsert(WJ["buildings"], {"id": bid, "name": nm, "kind": "hall", "look": look, "x": x, "y": y, "w": w, "h": h, "roof": roof, "door": door, "keeper": keeper, "lines": lines}); return door
# road from Zelt City's south road down the middle of the quarter, and a cross road
for y in range(846, 864):
    for x in (477, 478): rows[y][x] = ":"
for x in range(459, 504):
    rows[861][x] = ":"
B = {}
B["academy"] = bld("golden_academy", "Golden Martial Arts Academy", 466, 851, 8, 5, "wardhall", "#b8892a", "Headmistress Ilse Vane", ["The Golden Martial Arts Academy, a gold-roofed hall with a crimson door. A bronze plaque reads: Discipline before glory.", "A line of wooden swords hangs by the entrance, each with a student's name burned into the hilt."])
B["dojo"] = bld("stormbloom_dojo", "Stormbloom Dojo", 483, 851, 6, 4, "gassho", "#6a3a3a", "Master Hale Stormbloom", ["The Stormbloom Dojo. Four generations of palm strikes have worn the floor to a shine. A sign: Not for sale.", "Shoes off at the door. Pride off at the step."])
B["merchant"] = bld("coincrest_house", "Coincrest Merchant House", 492, 851, 6, 4, "forum", "#5a6a3a", "Merchant Odo Coincrest", ["The Coincrest Merchant House. A brass scale, a ledger the size of a door, and a clerk who knows the price of your coat.", "Trade lessons are given in the back room. The first lesson is always: read the whole contract."])
B["restaurant"] = bld("hearthblade_kitchen", "Hearthblade Restaurant", 483, 857, 6, 3, "walawwa", "#7a4a2a", "Old Tomas Hearthblade", ["The Hearthblade Restaurant, where the cook carries a blade and a ladle. The smell reaches the road before the door does.", "A chalkboard: Soup of the day. Stew of the day. Argument settled over pie."])
B["grounds"] = bld("violetmist_hut", "Violetmist Training Grounds", 460, 857, 5, 3, "lodge", "#5a3a7a", "Elder Mirae Violetmist", ["A hill folk lodge beside a yard of beams, ropes and poles. No crest, only a violet ribbon on the gate.", "Everything here is meant to be climbed, jumped or hung from."])
B["arena"] = bld("golden_arena", "Golden Tournament Arena", 467, 857, 9, 4, "fort", "#8a2a2a", "Marshal Tobin Reeve", ["The Golden Tournament Arena, a round of sand ringed with benches. Banners for every school hang from the rail.", "The bracket board lists the next Golden Tournament. The champion's name is carved in the stone above the gate."])
floor([479, 848, 480, 860]); floor([458, 853, 464, 856], ":"); floor([490, 857, 499, 860], "n"); floor([459, 861, 504, 861], ":")
# ---- people (V9 recipes, proposed)
def person(pid, nm, x, y, role, where, gender, age, hair, hc, outfit, prop, prim, acc, skin, species, face, expr, body="lean", iris=None, costume=None, base="lian_quill", lines=None, bio=None):
    NJ["npcs"] = [n for n in NJ["npcs"] if n["id"] != pid]
    n = {"id": pid, "name": nm, "x": x, "y": y, "cloak": prim, "skin": skin, "role": role, "where": where, "lines": lines or ["..."], "proposed": True, "still": True, "bio": (bio or role) + ". PROPOSED character, DRAFT lines.", "likes": ["green_tea"], "tags": "original fantasy RPG Kingdom 10 Zelt Golden Martial Schools"}
    NJ["npcs"].append(n)
    r = copy.deepcopy(SP["people"][base]); used = {q.get("seed") for q in SP["people"].values() if q.get("name") != nm}
    r.update(name=nm, variant="k10_" + pid, seed=next(s for s in range(61300, 10 ** 6) if s not in used), gender=gender, species=species, hairstyle=hair, hair=hc, headwear="none", body=body, face=face, expression=expr, outfit=outfit, prop=prop, asymmetry="rolled sleeve", pose="grounded", flow="sash", primary=prim, accent=acc, skin=skin, age=age, kingdom="Kingdom 10")
    if costume: r["costume"] = costume
    else: r.pop("costume", None)
    if iris: r["iris"] = iris
    r["preset"]["preset_name"] = "game_" + pid; SP["people"][pid] = r
    upsert(CJ["people"].setdefault("Kingdom 10 (proposed)", []), {"name": nm, "where": where, "who": role + ".", "unique": "Proposed for the Golden Martial Schools plan (DRAFT until Nate reviews).", "design": {"appearance": "See sprite recipe.", "signature": "Their own manner", "hook": "The Golden Martial Schools"}, "setting": "Kingdom 10", "proposed": True}, "name")
WH = "Zelt, the Golden Quarter"
def d(k): return B[k]
person("ilse_vane", "Headmistress Ilse Vane", d("academy")[0] - 2, d("academy")[1], "Headmistress of the Golden Martial Arts Academy", WH, "female", 52, "buns", "#a8a8ac", "formal_scholar", "scroll", "#b8892a", "#7a1a2a", "#e0b898", "human", "mature", "calm", body="lean", lines=["Welcome to the Academy. We teach one thing above all: control. The swing is easy. The stopping is the art.", "Train at the sign by the door, once a day. Spar with me when you feel ready. Master the discipline and my best student, Ren Redcurrent, will want to walk with you."])
person("hale_stormbloom", "Master Hale Stormbloom", d("dojo")[0] - 2, d("dojo")[1], "Master of the Stormbloom Dojo", WH, "male", 58, "swept", "#4a4a52", "armor", "none", "#6a3a3a", "#d8b040", "#d8a878", "human", "angular", "calm", body="athletic", lines=["Stormbloom hands have held this door for four generations. Strike, breathe, strike. That is the whole of it.", "Master the dojo and my daughter Aka will have earned the right to choose her own road. She will choose yours, I suspect."])
person("mirae_violetmist", "Elder Mirae Violetmist", d("grounds")[0] - 2, d("grounds")[1], "Elder of the Violetmist hill folk", WH, "female", 55, "long", "#8a7aa8", "robe", "none", "#5a3a7a", "#c8a8e0", "#e0b898", "human", "mature", "smile", body="lean", lines=["We keep no school, only a yard. Climb it. Fall off it. Climb it again.", "When the yard stops frightening you, my daughter Shan will tell you she was waiting for you all along. She says that to everyone, but she means it about you."])
person("tomas_hearthblade", "Old Tomas Hearthblade", d("restaurant")[0] - 2, d("restaurant")[1], "Cook of the Hearthblade Restaurant", WH, "male", 61, "buzz", "#c8c8c8", "coat", "satchel", "#7a4a2a", "#e8d8a0", "#d8a878", "human", "mature", "smile", body="athletic", lines=["A warrior who cannot feed her army has already lost. That is the Hearthblade creed, and my niece Uki believes it harder than I do.", "Cook with us once a day. When the kitchen respects you, Uki will want to travel with you and cook along the way."])
person("odo_coincrest", "Merchant Odo Coincrest", d("merchant")[0] - 2, d("merchant")[1], "Head of the Coincrest Merchant House", WH, "male", 49, "swept", "#2a2018", "formal_tabard", "scroll", "#5a6a3a", "#d8b040", "#d8a878", "human", "mature", "smirk", body="lean", lines=["Every blade needs a budget. Every war needs a ledger. We teach the second kind of fighting here.", "Learn our trade and my cousin Nabi will see you as an equal partner, which is the highest rank we give."])
person("tobin_reeve", "Marshal Tobin Reeve", d("arena")[0] + 3, d("arena")[1] + 1, "Marshal of the Golden Tournament", WH, "male", 46, "buzz", "#3a2a1a", "armor", "spear", "#8a2a2a", "#d8b040", "#c89468", "human", "angular", "calm", body="athletic", lines=["The Golden Tournament runs a bracket once every seven days. Entry is 100 gold, and the winner takes the purse.", "Spar in the schools first. The arena is kind to those who prepared and honest with those who did not."])
GOLD = dict(
 ren_redcurrent=("Ren Redcurrent", "female", 22, "bob", "#7a2a2a", "#b8312a", "#e8c15a", "#e0b898", "soft", "smile", "athletic", "#7a2a2a", cos("tunic", "short", "mini", "stockings", "short", ["bracers", "headband"], top="#b8312a", sleeves="#b8312a", skirt="#2a1a1a", legs="#2a1a1a", boots="#2a1a1a", trim="#e8c15a"), "A swift student of the Golden Academy with two stances, Swift and Iron", "academy", ("Ren", "Student of the Golden Academy")),
 aka_stormbloom=("Aka Stormbloom", "female", 21, "longpart", "#2a2a4a", "#6a3a3a", "#d8b040", "#e0b898", "angular", "confident", "athletic", "#2a2a4a", cos("tunic", "short", "mini", "stockings", "short", ["bracers"], top="#6a3a3a", sleeves="#6a3a3a", skirt="#2a2a3a", legs="#2a2a3a", boots="#1a1a22", trim="#d8b040"), "A hand to hand fighter defending her family's dojo", "dojo", ("Aka", "Heir of the Stormbloom Dojo")),
 shan_violetmist=("Shan Violetmist", "female", 23, "sideponytail", "#7a5aa8", "#6a4a9a", "#e8d8f4", "#d8b090", "soft", "smirk", "lean", "#7a3a8a", cos("tunic", "short", "bloomers", "none", "short", ["armlets", "headband"], top="#6a4a9a", sleeves="#6a4a9a", skirt="#3a2a5a", boots="#2a1a3a", trim="#e8d8f4"), "An acrobatic dual blade fighter from an independent hill community", "grounds", ("Shan", "Acrobat of the Violetmist hill folk")),
 uki_hearthblade=("Uki Hearthblade", "female", 24, "buns", "#c8782a", "#7a4a2a", "#e8d8a0", "#e0b898", "soft", "smile", "athletic", "#7a4a2a", cos("tunic", "short", "mini", "stockings", "short", ["obi"], top="#f4f0e8", sleeves="#f4f0e8", skirt="#7a4a2a", legs="#e0b898", boots="#5a3a22", trim="#e8d8a0"), "A warrior chef, blade at one hip and ladle at the other", "restaurant", ("Uki", "Warrior chef of the Hearthblade Restaurant")),
 ryo_lostroad=("Ryo Lostroad", "male", 23, "spiky", "#3a2a1a", "#4a5a6a", "#d8b040", "#c89468", "angular", "calm", "athletic", "#4a5a6a", None, "A heavy fighter who is always lost", None, ("Ryo", "Heavy fighter who is always lost")),
 nabi_coincrest=("Nabi Coincrest", "male", 25, "swept", "#1a1a22", "#5a6a3a", "#d8b040", "#d8a878", "mature", "smirk", "lean", "#3a2a1a", None, "A merchant and strategist who reads a ledger like a battle map", "merchant", ("Nabi", "Merchant and strategist of Coincrest")),
)
SPOT = {"academy": (d("academy")[0] + 2, d("academy")[1]), "dojo": (d("dojo")[0] + 2, d("dojo")[1]), "grounds": (d("grounds")[0] + 2, d("grounds")[1]), "restaurant": (d("restaurant")[0] + 2, d("restaurant")[1]), "merchant": (d("merchant")[0] + 2, d("merchant")[1]), None: (501, 863)}
for pid, (nm, g, age, hair, hc, prim, acc, skin, face, expr, body, iris, costume, bio, school, (first, role)) in GOLD.items():
    x, y = SPOT[school]
    person(pid, nm, x, y, role, WH, g, age, hair, hc, "custom" if costume else ("coat" if pid == "nabi_coincrest" else "armor"), "none" if pid != "ryo_lostroad" else "sword", prim, acc, skin, "human", face, expr, body=body, iris=iris, costume=costume, bio=bio, lines=L[pid]["join"][:2])
# ---- followers (gated by mastery; Ryo by the tournament)
def fol(pid, label, role, weapon, hit, ms, perk, ptext, buff, flag, why, extra=None):
    nm = next(n["name"] for n in NJ["npcs"] if n["id"] == pid); first = nm.split()[0]; ln = L[pid]
    f = {"id": pid, "needsFlag": flag, "needsWhy": why, "perk": perk, "perkText": first + " " + ptext, "role": role, "roleLabel": label, "join": ln["join"][0], "advice": [], "buffName": buff, "buffText": first + " " + ptext,
         "talk": {"join": ln["join"], "kinship": ln["kin"], "romance": ln["rom"], "later": {"any": ln["later"], "kinship": ln["later_kin"], "romance": ln["later_rom"]}}}
    if weapon: f.update(weapon=weapon, hit=hit, everyMs=ms)
    if extra: f.update(extra)
    upsert(FJ["followers"], f)
fol("ren_redcurrent", "Academy student, two stances", "combat", None, 7, 750, {"meleeDmg": 3, "defense": 1}, "hits 3 harder in melee and takes 1 less damage. Swift Stance and Iron Stance in one fighter.", "Swift and Iron Stance", "goldenMaster_academy", "Master the Golden Martial Arts Academy first")
fol("aka_stormbloom", "Hand to hand fighter", "combat", None, 8, 800, {"unarmedDmg": 4, "defense": 1}, "hits 4 harder unarmed and takes 1 less damage. Palms, elbows and a family grudge.", "Stormbloom Palm", "goldenMaster_dojo", "Master the Stormbloom Dojo first")
fol("shan_violetmist", "Acrobatic dual blade fighter", "combat", "dagger", 6, 650, {"meleeDmg": 2, "nightDmg": 1, "luckPct": 2}, "hits 2 harder in melee, 1 more after dark, and tumbles into lucky finds. Quick on every beam.", "Violet Mist Step", "goldenMaster_grounds", "Master the Violetmist Training Grounds first")
fol("uki_hearthblade", "Warrior chef", "combat", "sword", 6, 900, {"meleeDmg": 1, "defense": 2, "springSense": 1}, "takes 2 off every blow with a full belly, hits 1 harder and always finds the best water. The party eats well.", "Hearthblade Feast", "goldenMaster_restaurant", "Master the Hearthblade Restaurant first")
fol("ryo_lostroad", "Heavy fighter, always lost", "combat", "sword", 9, 1300, {"meleeDmg": 4, "swordDmg": 1}, "hits 4 harder in melee and 1 more with swords. Slow, huge and usually in the wrong direction.", "Wrong Way Charge", "goldenChampion", "Win the Golden Tournament first")
fol("nabi_coincrest", "Merchant and strategist", "support", None, 0, 0, {"luckPct": 6, "defense": 1}, "brings a sharp eye for gold, more from fallen foes, and a ledger mind that steadies the party.", "Coincrest Ledger", "goldenMaster_merchant", "Master the Coincrest Merchant House first")
for (a, b), talks in PAIRS.items(): FJ["pairs"] = [p for p in FJ["pairs"] if not (p["a"] == a and p["b"] == b)] + [{"a": a, "b": b, "talks": talks}]
FJ["synergy"] = [s for s in FJ["synergy"] if s["name"] != "Golden Six"] + [{"ids": ["ren_redcurrent", "aka_stormbloom"], "name": "Golden Six", "perk": {"meleeDmg": 1, "defense": 1}, "text": "Ren and Aka, rival schools on one side: +1 melee damage and +1 defense while both are with you."}]
# NPC say-once stages when their gate opens
def stage(pid, st):
    n = next(x for x in NJ["npcs"] if x["id"] == pid); n["stages"] = [s for s in n.get("stages", []) if s.get("set") != st["set"]] + [st]
for pid, (nm, *_rest) in GOLD.items():
    flag = next(f["needsFlag"] for f in FJ["followers"] if f["id"] == pid)
    msg = {"ryo_lostroad": "You won the tournament? I was looking for the tournament. Ah. Well. Ask me to join you from the Followers menu and I will follow you, if I can find you.", }.get(pid, "You earned it. Ask me to join you from the Followers menu. I will say yes before you finish the sentence.")
    stage(pid, {"if": [flag], "unless": ["goldenSaid_" + pid], "set": ["goldenSaid_" + pid], "lines": [[nm, msg]]})
# ---- gear (school clothing)
GEAR = []
for s in SC["schools"]:
    for r in s["ranks"]:
        if r.get("gear"): GEAR.append(r["gear"])
GEAR.append(SC["tournamentGear"])
for g in GEAR: upsert(GJ["gear"], g)
# ---- signs
S = []
for s in SC["schools"]:
    b = B[s["building"]]; S.append({"id": "sign_school_" + s["id"], "x": b[0] + 2, "y": b[1], "title": s["name"] + ": training", "school": s["id"], "fee": s["fee"], "lines": [s["blurb"], "Train once a day. Spar with the instructor when you want a test of what you have learned."]})
S.append({"id": "sign_golden_tournament", "x": d("arena")[0] + 2, "y": d("arena")[1], "title": "Golden Tournament bracket", "tournament": True, "lines": ["A chalk bracket of eight names and a gold purse painted on the board. Entry is 100 gold. One bracket every seven days.", "The marshal checks the list and nods. Anyone may enter."]})
S.append({"id": "sign_golden_quarter", "x": 476, "y": 849, "title": "The Golden Quarter", "lines": ["Five schools and an arena, south of Zelt City. Gold and crimson banners line the road.", "Every school keeps its own way. Every school will tell you the others are wrong, politely."]})
PJ["signs"] = [s for s in PJ["signs"] if not s["id"].startswith("sign_school_") and s["id"] not in ("sign_golden_tournament", "sign_golden_quarter")] + S
# ---- place, marker, record
upsert(WJ["places"], {"id": "golden_quarter", "name": "The Golden Quarter", "rect": [455, 849, 507, 865]})
if not any(m["id"] == "golden_quarter" for m in MJ["markers"]): MJ["markers"].append({"id": "golden_quarter", "icon": "star", "kind": "town", "major": False})
if "golden_quarter" not in MP["towns"]: MP["towns"].append("golden_quarter")
WJ["rows"] = ["".join(r) for r in rows]
for p, o in (("data/world.json", WJ), ("data/platinum.json", PJ), ("data/npcs.json", NJ), ("data/worldmap.json", MJ), ("data/maps.json", MP), ("data/followers.json", FJ), ("data/gear.json", GJ)): save(p, o)
txt = (R / "data/sprites.json").read_text(); a_ = txt.index('\n "people": '); b_ = txt.index('\n "mobs": ')
(R / "data/sprites.json").write_text(txt[:a_] + '\n "people": ' + json.dumps(SP["people"], indent=1, ensure_ascii=False).replace("\n", "\n ") + "," + txt[b_:])
(R / "docs/lore/characters.json").write_text(json.dumps(CJ, indent=1, ensure_ascii=False) + "\n")
print("golden schools built")
