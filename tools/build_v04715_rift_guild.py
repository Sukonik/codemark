#!/usr/bin/env python3
"""v0.47.15 The Rift Guild Guardians (DRAFT). Idempotent; run after build_v04714_siara_yu.py.
Each gets four private outfits, a perk that grows with your bond, a gift at affection 60, and four LATENT TALENTS that only awaken while you travel together (days in party, see js/state.js talentStatus).
Perk keys are the ones partyPerk already understands. All lines are proposals; lore stays DRAFT. No em dashes."""
import json, pathlib
R = pathlib.Path(__file__).resolve().parent.parent
load = lambda p: json.loads((R / p).read_text()); save = lambda p, o, ind=1: (R / p).write_text(json.dumps(o, indent=ind, ensure_ascii=False) + "\n")
def upsert(lst, o, key="id"):
    for i, x in enumerate(lst):
        if x.get(key) == o[key]: lst[i] = o; return
    lst.append(o)
FJ = load("data/followers.json"); WD = load("data/wardrobe.json"); IT = load("data/items.json"); GJ = load("data/gear.json")
F = {f["id"]: f for f in FJ["followers"]}
col = lambda **k: k
def setf(fid, growth, gift, talents, buff=None):
    f = F[fid]; f["growth"] = growth; f["gift"] = gift; f["talents"] = talents
    if buff: f["buffName"], f["buffText"] = buff

def T(*rows): return [dict(id=i, name=n, days=d, text=t, perk=p) for i, n, d, t, p in rows]
setf("sakura_kikka", {"unarmedDmg": {"per": 1, "every": 35, "max": 2}, "meleeDmg": {"per": 1, "every": 60, "max": 1}},
  {"at": 60, "gear": "sakura_petal_wrap", "text": "Sakura unwinds a pale pink hand wrap and ties it around your wrist. 'Every fighter in the guild has one. Now you do too.'"},
  T(("rapid_combo", "Rapid Combination", 5, "Three quick strikes before anyone reacts. Unarmed hits 1 harder.", {"unarmedDmg": 1}), ("evasive_step", "Evasive Step", 12, "She slips away from strikes. Defense rises by 1.", {"defense": 1}), ("petal_storm", "Petal Storm", 25, "Her combinations bloom into a flurry. Melee hits 1 harder and unarmed 2 harder.", {"meleeDmg": 1, "unarmedDmg": 2}), ("guardian_fist", "Guardian Fist", 40, "A master of the guild's open hand. Unarmed hits 2 harder and luck rises.", {"unarmedDmg": 2, "luckPct": 2})))
setf("miyuki_neko", {"luckPct": {"per": 1, "every": 25, "max": 3}, "nightDmg": {"per": 1, "every": 45, "max": 1}},
  {"at": 60, "gear": "miyuki_spark_charm", "text": "Miyuki drops a little charm into your palm and it crackles. 'Static. It is lucky, I promise. Mostly it is just static.'"},
  T(("static_whiskers", "Static Whiskers", 5, "She senses trouble by the prickle in her fur. Luck rises a little.", {"luckPct": 2}), ("lightning_reflex", "Lightning Reflex", 12, "Faster than the flash. Defense rises by 1.", {"defense": 1}), ("storm_kunai", "Storm Kunai", 25, "Her kunai carry a charge after dark. Night hits 2 harder.", {"nightDmg": 2}), ("nine_lives", "Nine Lives", 40, "Lucky in ways that surprise even her. Luck rises and ranged hits 1 harder.", {"luckPct": 3, "rangedDmg": 1})))
setf("shio_pinku", {"rangedDmg": {"per": 1, "every": 40, "max": 2}, "defense": {"per": 1, "every": 60, "max": 1}},
  {"at": 60, "gear": "shio_pink_sigil", "text": "Shio slips a small rose-pink sigil into your hand. 'A ward for the road. Prince Henri would call it sentimental. I call it protocol.'"},
  T(("arcane_focus", "Arcane Focus", 5, "Her spells land cleaner. Ranged hits 1 harder.", {"rangedDmg": 1}), ("loyal_ward", "Loyal Ward", 12, "A shielding spell she keeps ready. Defense rises by 1.", {"defense": 1}), ("battle_mage", "Battle Mage Tempo", 25, "Spell and step in rhythm. Ranged hits 2 harder.", {"rangedDmg": 2}), ("rose_tempest", "Rose Tempest", 40, "Her full power, unleashed for a friend. Ranged hits 2 harder, night 1 harder, defense 1.", {"rangedDmg": 2, "nightDmg": 1, "defense": 1})))
setf("fani_juhoshu", {"rangedDmg": {"per": 1, "every": 35, "max": 2}, "luckPct": {"per": 1, "every": 50, "max": 1}},
  {"at": 60, "gear": "fani_brass_casing", "text": "Fani hands you a polished brass casing on a chain. 'My first shot that mattered. I think for myself, but I like to share.'"},
  T(("steady_aim", "Steady Aim", 5, "She breathes out and fires. Ranged hits 1 harder.", {"rangedDmg": 1}), ("plate_discipline", "Plate Discipline", 12, "Armored and unhurried. Defense rises by 1.", {"defense": 1}), ("ricochet", "Ricochet", 25, "A shot that finds a second target. Ranged hits 2 harder.", {"rangedDmg": 2}), ("independent_mind", "Independent Mind", 40, "Nobody orders Fani around, and it shows in her luck. Luck rises and ranged hits 2 harder.", {"luckPct": 3, "rangedDmg": 2})))
setf("dina_mitsuri", {"unarmedDmg": {"per": 1, "every": 30, "max": 2}, "defense": {"per": 1, "every": 50, "max": 1}},
  {"at": 60, "gear": "dina_iron_knuckle", "text": "Dina slides a heavy iron knuckle ring onto your finger. 'Do not punch walls. I have. It does not end well.'"},
  T(("heavy_hands", "Heavy Hands", 5, "Each blow lands like a falling anvil. Unarmed hits 1 harder.", {"unarmedDmg": 1}), ("stone_stance", "Stone Stance", 12, "Immovable. Defense rises by 1.", {"defense": 1}), ("earthshaker", "Earthshaker", 25, "A stomp you can feel three tiles away. Unarmed hits 2 harder and melee 1 harder.", {"unarmedDmg": 2, "meleeDmg": 1}), ("twin_guard", "Twin Guard", 40, "She and Cam fight as one. Defense rises by 2 and unarmed hits 2 harder.", {"defense": 2, "unarmedDmg": 2})))
setf("cam_pike", {"defense": {"per": 1, "every": 45, "max": 1}, "luckPct": {"per": 1, "every": 40, "max": 2}},
  {"at": 60, "gear": "cam_pike_locket", "text": "Cam closes your hand around a small silver locket. 'It keeps a little healing light. Dina has one too. Do not tell her I cried.'"},
  T(("soothing_light", "Soothing Light", 5, "A calm that settles over the party. Luck rises a little.", {"luckPct": 2}), ("mending_touch", "Mending Touch", 12, "Small wounds close quicker. Defense rises by 1.", {"defense": 1}), ("bright_ward", "Bright Ward", 25, "A ward that holds for a whole fight. Defense rises by 1 and luck rises.", {"defense": 1, "luckPct": 2}), ("lifebinder", "Lifebinder", 40, "Her best spell, finally yours. Defense rises by 2 and night hits 1 harder.", {"defense": 2, "nightDmg": 1})))
OUT = [
 ("sakura_gi", "sakura_kikka", "Sakura's pink training gi", "#f0b8c8", "female", dict(top="tunic", shoulders="covered", sleeves="short", skirt="tunic", legs="none", boots="short", cloak="none", extras=["headband", "bandages"], col=col(top="#f0b8c8", skirt="#f4f0e8", legs="#f4f0e8", boots="#3a2a2a", cloak="#2a2a32", sleeves="#f0b8c8", trim="#c84a7a"))),
 ("sakura_kimono", "sakura_kikka", "Sakura's festival kimono", "#e0708a", "female", dict(top="robe", shoulders="covered", sleeves="long", skirt="long", legs="none", boots="short", cloak="none", extras=["obi", "flower"], col=col(top="#e0708a", skirt="#e0708a", legs="#e0708a", boots="#3a2a2a", cloak="#2a2a32", sleeves="#f0b8c8", trim="#f4e4a0"))),
 ("miyuki_suit", "miyuki_neko", "Miyuki's storm ninja suit", "#2a2a4a", "female", dict(top="tunic", shoulders="covered", sleeves="long", skirt="none", legs="stockings", boots="short", cloak="short", extras=["ninjabelt", "headband"], col=col(top="#2a2a4a", skirt="#2a2a4a", legs="#1a1a2a", boots="#1a1a26", cloak="#f4d860", sleeves="#2a2a4a", trim="#f4d860"))),
 ("miyuki_casual", "miyuki_neko", "Miyuki's rooftop hoodie set", "#f4d860", "female", dict(top="tunic", shoulders="covered", sleeves="long", skirt="mini", legs="thighhigh", boots="short", cloak="none", extras=["ribbon"], col=col(top="#f4d860", skirt="#2a2a4a", legs="#2a2a4a", boots="#f4f0e8", cloak="#2a2a32", sleeves="#f4d860", trim="#2a2a4a"))),
 ("shio_battle", "shio_pinku", "Shio's rose battle robes", "#e06a9a", "female", dict(top="robe", shoulders="covered", sleeves="long", skirt="long", legs="none", boots="tall", cloak="short", extras=["circlet", "gems"], col=col(top="#e06a9a", skirt="#a83a6a", legs="#a83a6a", boots="#3a2030", cloak="#f4f0e8", sleeves="#e06a9a", trim="#f4e4a0"))),
 ("shio_court", "shio_pinku", "Shio's court gown", "#f0a0c0", "female", dict(top="bodice", shoulders="covered", sleeves="none", skirt="long", legs="none", boots="short", cloak="none", extras=["choker", "pendant", "ribbon"], col=col(top="#f0a0c0", skirt="#f0a0c0", legs="#f0a0c0", boots="#3a2030", cloak="#2a2a32", sleeves="#f0a0c0", trim="#d8b858"))),
 ("fani_plate", "fani_juhoshu", "Fani's gunner plate", "#8a8a98", "female", dict(top="corset", shoulders="covered", sleeves="short", skirt="overskirt", legs="thighhigh", boots="tall", cloak="none", extras=["pauldron", "bracers"], col=col(top="#8a8a98", skirt="#5a5a68", legs="#2a2a32", boots="#3a3a44", cloak="#2a2a32", sleeves="#8a8a98", trim="#d8a830"))),
 ("fani_offduty", "fani_juhoshu", "Fani's off-duty jacket", "#3a5a4a", "female", dict(top="tunic", shoulders="covered", sleeves="long", skirt="none", legs="stockings", boots="tall", cloak="none", extras=["pendant"], col=col(top="#3a5a4a", skirt="#3a3a44", legs="#2a2a32", boots="#3a2a1a", cloak="#2a2a32", sleeves="#3a5a4a", trim="#d8a830"))),
 ("dina_gear", "dina_mitsuri", "Dina's heavy fighter gear", "#c86a3a", "female", dict(top="tunic", shoulders="covered", sleeves="none", skirt="none", legs="stockings", boots="short", cloak="none", extras=["bracers", "bandages", "headband"], col=col(top="#c86a3a", skirt="#5a3a22", legs="#3a2a22", boots="#3a2a1a", cloak="#2a2a32", sleeves="#c86a3a", trim="#f4e4a0"))),
 ("dina_cozy", "dina_mitsuri", "Dina's cozy sweater", "#e8d0a8", "female", dict(top="tunic", shoulders="covered", sleeves="long", skirt="none", legs="stockings", boots="short", cloak="none", extras=["ruffles"], col=col(top="#e8d0a8", skirt="#e8d0a8", legs="#3a5a8a", boots="#5a3a22", cloak="#2a2a32", sleeves="#e8d0a8", trim="#c8a878"))),
 ("cam_robes", "cam_pike", "Cam's healer's robes", "#f4f0e8", "female", dict(top="robe", shoulders="covered", sleeves="long", skirt="long", legs="none", boots="short", cloak="none", extras=["circlet", "pendant"], col=col(top="#f4f0e8", skirt="#f4f0e8", legs="#f4f0e8", boots="#8a6a4a", cloak="#4a8a6a", sleeves="#f4f0e8", trim="#4a8a6a"))),
 ("cam_day", "cam_pike", "Cam's day dress", "#8ac8a8", "female", dict(top="bodice", shoulders="covered", sleeves="short", skirt="overskirt", legs="stockings", boots="short", cloak="none", extras=["flower"], col=col(top="#8ac8a8", skirt="#f4f0e8", legs="#f4f0e8", boots="#5a3a22", cloak="#2a2a32", sleeves="#8ac8a8", trim="#4a8a6a"))),
]
for sid, who, name, color, gender, costume in OUT:
    upsert(WD["styles"], {"id": sid, "set": "casual", "name": name, "outfit": "custom", "gender": gender, "item": "wd_" + sid, "price": 0, "color": color, "blurb": name + ". A private wardrobe piece, free once she travels with you. DRAFT.", "free": True, "exclusiveTo": who, "costume": costume})
    upsert(IT["items"], {"id": "wd_" + sid, "name": name, "value": 0, "color": color, "icon": "gem", "cat": "cosmetic", "blurb": name + ". Open the Wardrobe tab to wear it."})
GIFTS = [("sakura_petal_wrap", "Sakura's Petal Wrap", "wrist", {"damage": 1, "maxHp": 6}, "#f0b8c8"), ("miyuki_spark_charm", "Miyuki's Spark Charm", "jewelry", {"maxHp": 8, "speed": 4}, "#f4d860"), ("shio_pink_sigil", "Shio's Rose Sigil", "ring", {"maxHp": 10, "defense": 1}, "#e06a9a"), ("fani_brass_casing", "Fani's Brass Casing", "neck", {"damage": 1, "maxHp": 6}, "#d8a830"), ("dina_iron_knuckle", "Dina's Iron Knuckle", "ring", {"damage": 1, "maxHp": 8}, "#8a8a98"), ("cam_pike_locket", "Cam's Healing Locket", "neck", {"maxHp": 16}, "#c8d4e8")]
for gid, nm_, slot, stat, color in GIFTS:
    upsert(GJ["gear"], {"id": gid, "name": nm_, "slot": slot, "tier": "epic", "stat": stat, "color": color, "blurb": nm_ + ", given as a gift by a Rift Guild Guardian. DRAFT."})
for f, o in (("data/followers.json", FJ), ("data/wardrobe.json", WD), ("data/items.json", IT), ("data/gear.json", GJ)): save(f, o)
print("v0.47.15 built: 6 followers enhanced, %d outfits, 24 latent talents, 6 gifts" % len(OUT))
