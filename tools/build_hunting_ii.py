#!/usr/bin/env python3
"""v0.44.4 Hunting II: Rare Game (DRAFT). Run AFTER build_deepstone_manor.py (it patches data/world.json, so re-run after build_world.py). Idempotent.
Five unique animals (a white stag, a moon stag, a golden hare, a silver fox, an ermine) that only show up some days in their own country, their trophies,
and the Master Hunter reward. Art is the existing deer, rabbit, fox and mink recipes in new colors. Player text: no em dashes. All names are DRAFT."""
import json, pathlib, copy
R = pathlib.Path(__file__).resolve().parent.parent
load = lambda p: json.loads((R / p).read_text()); save = lambda p, o, ind=1: (R / p).write_text(json.dumps(o, indent=ind, ensure_ascii=False) + "\n")
def upsert(lst, o, key="id"):
    for i, x in enumerate(lst):
        if x.get(key) == o[key]: lst[i] = o; return
    lst.append(o)
RARE = [
 # id, base art, name, colors, size, def, zone, rect, chance, hours, trophy item, trophy name, value, trophy blurb, journal hint
 dict(id="white_stag", base="deer", name="White Stag", primary="#f4f1ea", accent="#cfc8bb", size=58, seed=40411,
      d=dict(speed=26, flee=170, hp=22, dodge=0.0, xpMult=4, drops=[("venison", 4, None), ("hide", 2, None), ("white_antler", 1, None)]),
      zone="rare_wardwood", rect=[124, 207, 149, 221], chance=0.4, hours=None, hint="Eastern Wardwood, some days. It watches from far off, so come in quietly."),
 dict(id="moon_stag", base="deer", name="Moon Stag", primary="#9fb8e8", accent="#e6efff", size=58, seed=40412,
      d=dict(speed=28, flee=160, hp=20, dodge=0.0, xpMult=4, drops=[("venison", 3, None), ("hide", 2, None), ("moon_antler", 1, None)]),
      zone="rare_snagwood", rect=[8, 50, 34, 72], chance=0.4, hours=[20, 5], hint="Snagwood, after dark, some nights."),
 dict(id="golden_hare", base="rabbit", name="Golden Hare", primary="#e8b830", accent="#fff0b0", size=34, seed=40413,
      d=dict(speed=44, flee=210, hp=4, dodge=0.3, xpMult=4, drops=[("rabbit_meat", 2, None), ("golden_pelt", 1, None)]),
      zone="rare_downs", rect=[158, 182, 190, 274], chance=0.35, hours=None, hint="Eastern Downs, some days. Very quick. Arrows miss it a third of the time."),
 dict(id="silver_fox", base="fox", name="Silver Fox", primary="#a9b0b8", accent="#f2f4f6", size=44, seed=40414,
      d=dict(speed=34, flee=150, hp=12, dodge=0.15, xpMult=3, drops=[("raw_meat", 1, None), ("silver_pelt", 1, None)]),
      zone="rare_fells", rect=[10, 182, 54, 274], chance=0.35, hours=None, hint="Western Fells, some days."),
 dict(id="ermine", base="mink", name="Ermine", primary="#f2efe8", accent="#d8d2c4", size=34, seed=40415,
      d=dict(speed=38, flee=130, hp=5, dodge=0.25, xpMult=3, drops=[("ermine_pelt", 1, None)]),
      zone="rare_steppe", rect=[10, 292, 54, 336], chance=0.35, hours=None, hint="Western Steppe, some days. Small and fast."),
]
TROPHY = {"white_antler": ("White antler", 160, "#f4f1ea", "The antler of the White Stag. Pale as milk. A trophy hunters talk about. DRAFT."),
          "moon_antler": ("Moon antler", 190, "#9fb8e8", "A silvery antler from the Moon Stag that only walks at night. DRAFT."),
          "golden_pelt": ("Golden pelt", 150, "#e8b830", "The pelt of the Golden Hare. It shines like straw in the sun. DRAFT."),
          "silver_pelt": ("Silver pelt", 130, "#a9b0b8", "The pelt of a Silver Fox. Furriers pay well for it. DRAFT."),
          "ermine_pelt": ("Ermine pelt", 120, "#f2efe8", "A soft white ermine pelt, the kind that trims a noble's cloak. DRAFT.")}
IJ = load("data/items.json"); it = IJ["items"]
for k, (nm, val, col, bl) in TROPHY.items(): upsert(it, {"id": k, "name": nm, "value": val, "color": col, "cat": "trophy", "blurb": bl})
upsert(it, {"id": "hunters_horn", "name": "Hunter's horn", "value": 0, "color": "#c9a46a", "quest": True, "icon": "gem", "cat": "trophy", "blurb": "The Master Hunter's horn. You found every one of the rare game. DRAFT."})
save("data/items.json", IJ)
AJ = load("data/animals.json")
for r in RARE:
    d = r["d"]; AJ["animals"][r["id"]] = {"name": r["name"], "kind": "wild", "rare": True, "speed": d["speed"], "flee": d["flee"], "hp": d["hp"], "dodge": d["dodge"], "xpMult": d["xpMult"],
        "drops": [{"item": i, "n": n} for (i, n, _c) in d["drops"]], "hint": r["hint"]}
AJ["rareNote"] = "v0.44.4 (DRAFT). Rare game shows up only some days (chance per zone per day), leaves tracks you can find, and always drops its trophy. Journal in Skills."
AJ["tracks"] = {"range": 40, "text": "Fresh tracks! A {name} is near, to the {dir}.", "dayChance": "see world.json fauna zones (rare)"}
AJ["master"] = {"gold": 500, "item": "hunters_horn", "xp": 400, "text": "Master Hunter! You have found every rare animal. The Hunter's horn is yours."}
save("data/animals.json", AJ)
HJ = load("data/hunting.json")
if not any(p["id"] == "tracker" for p in HJ["perks"]):
    HJ["perks"].insert(4, {"level": 9, "id": "tracker", "name": "Tracker", "text": "You find rare game's tracks from 70 tiles away.", "trackRange": 70}); HJ["perks"].sort(key=lambda p: p["level"])
HJ["text"]["miss"] = "Missed"; HJ["text"]["rare"] = "Rare game!"
save("data/hunting.json", HJ)
SKJ = load("data/skills.json")
for s in SKJ["skills"]:
    if s["id"] == "hunting": s["blurb"] = "Grows by hunting wild animals with the Hunt button (H). Nine perks, from quieter steps to rare trophies. Five rare animals roam the lands some days; your Hunting Journal lists them."
save("data/skills.json", SKJ)
BZ = load("data/businesses.json")
for sh in ("store", "saltby_market"):
    b = BZ["shops"][sh]["buys"]
    for k in TROPHY:
        if k not in b: b.append(k)
save("data/businesses.json", BZ)
SP = load("data/sprites.json")
for r in RARE:
    base = copy.deepcopy(SP["animals"][r["base"]]); rc = base["recipe"]; rc.update(name=r["name"], primary=r["primary"], accent=r["accent"], seed=r["seed"]); base["size"] = r["size"]; SP["animals"][r["id"]] = base
txt = (R / "data/sprites.json").read_text(); a = txt.index('\n "animals": '); b = txt.index('\n "source": ')
(R / "data/sprites.json").write_text(txt[:a] + '\n "animals": ' + json.dumps(SP["animals"], indent=1, ensure_ascii=False).replace("\n", "\n ") + "," + txt[b:])
WJ = load("data/world.json"); fa = WJ["fauna"]
for r in RARE:
    z = {"zone": r["zone"], "animal": r["id"], "rect": r["rect"], "max": 1, "rare": r["chance"]}
    if r["hours"]: z["hours"] = r["hours"]
    for i, x in enumerate(fa):
        if x["zone"] == z["zone"] and x["animal"] == z["animal"]: fa[i] = z; break
    else: fa.append(z)
save("data/world.json", WJ)
print("rare game ok")
