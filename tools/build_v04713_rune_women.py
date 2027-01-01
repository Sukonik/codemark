#!/usr/bin/env python3
"""v0.47.13 Mara Irontown and Raina Bluesea (DRAFT). Idempotent; run after build_v04712_names.py.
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
setf("mara_ironpetal", {"meleeDmg": {"per": 1, "every": 40, "max": 2}, "defense": {"per": 1, "every": 50, "max": 1}},
  {"at": 60, "gear": "mara_crimson_clasp", "text": "Mara unpins a crimson clasp from her cloak and presses it into your hand. 'Keep it. If anyone asks, I won it from a prince.'"},
  [dict(id="crimson_charge", name="Crimson Charge", days=5, text="Mara opens every fight with a charge and hits 1 harder in melee.", perk={"meleeDmg": 1}),
   dict(id="iron_temper", name="Iron Temper", days=12, text="She learned to stand still. Mara takes 1 less damage.", perk={"defense": 1}),
   dict(id="blade_dancer", name="Blade Dancer", days=25, text="Yu's old drills finally click. Mara hits 2 harder with a sword.", perk={"swordDmg": 2}),
   dict(id="crimson_vow", name="Crimson Vow", days=40, text="She fights for the guild and for you. Melee hits 2 harder and luck rises a little.", perk={"meleeDmg": 2, "luckPct": 2})],
  ("Crimson Blade", "Mara charges first and talks afterwards: she hits 2 harder in melee and takes 1 less damage. Her talents awaken as you travel together, and her bond makes her stronger."))
setf("rai_bluewell", {"luckPct": {"per": 1, "every": 25, "max": 3}, "nightDmg": {"per": 1, "every": 45, "max": 1}},
  {"at": 60, "gear": "raina_tidestone", "text": "Raina hands you a small blue stone on a cord. 'It hums when runes are near. I have another. Do not tell Mara it is sentimental.'"},
  [dict(id="rune_reader", name="Rune Reader", days=5, text="Raina reads the room before she casts. Luck rises a little.", perk={"luckPct": 2}),
   dict(id="sapphire_focus", name="Sapphire Focus", days=12, text="Her spells burn cleaner after dark. Hits 1 harder at night.", perk={"nightDmg": 1}),
   dict(id="tidecaller", name="Tidecaller", days=25, text="The Bluesea name means something on water. She senses springs further away and your sails fill faster.", perk={"springSense": 3, "sailPct": 5}),
   dict(id="deep_sapphire", name="Deep Sapphire", days=40, text="Her runes hold. Luck, night power and a little defense all rise.", perk={"luckPct": 2, "nightDmg": 2, "defense": 1})],
  ("Sapphire Mind", "Raina reads every rune before she trusts it: a little luck, and she hits 1 harder after dark. Her talents awaken as you travel together, and her bond makes her stronger."))
OUT = [
 ("mara_plate", "mara_ironpetal", "Mara's crimson plate", "#c8202a", dict(top="corset", shoulders="covered", sleeves="short", skirt="overskirt", legs="thighhigh", boots="tall", cloak="none", extras=["pauldron", "bracers"], col=col(top="#c8202a", skirt="#8a1a22", legs="#2a2a32", boots="#3a2a2a", cloak="#2a1a1a", sleeves="#c8ccd8", trim="#c8ccd8"))),
 ("mara_festival", "mara_ironpetal", "Mara's festival dress", "#d8a830", dict(top="bodice", shoulders="covered", sleeves="none", skirt="long", legs="none", boots="short", cloak="none", extras=["obi", "flower"], col=col(top="#c8202a", skirt="#c8202a", legs="#c8202a", boots="#3a2a2a", cloak="#2a1a1a", sleeves="#c8202a", trim="#e8c15a"))),
 ("mara_sparring", "mara_ironpetal", "Mara's sparring gear", "#8a8a94", dict(top="tunic", shoulders="covered", sleeves="short", skirt="none", legs="stockings", boots="short", cloak="none", extras=["headband", "bandages"], col=col(top="#8a8a94", skirt="#8a8a94", legs="#3a3a44", boots="#3a2a2a", cloak="#2a2a32", sleeves="#8a8a94", trim="#c8202a"))),
 ("mara_road", "mara_ironpetal", "Mara's road leathers", "#6a4a2a", dict(top="tunic", shoulders="covered", sleeves="long", skirt="tunic", legs="stockings", boots="tall", cloak="short", extras=["bracers", "pendant"], col=col(top="#6a4a2a", skirt="#54381e", legs="#3a2a22", boots="#3a2a1a", cloak="#8a1a22", sleeves="#6a4a2a", trim="#c8202a"))),
 ("raina_robe", "rai_bluewell", "Raina's sapphire robe", "#1f2c58", dict(top="robe", shoulders="covered", sleeves="long", skirt="long", legs="none", boots="short", cloak="none", extras=["circlet", "gems"], col=col(top="#1f2c58", skirt="#1f2c58", legs="#1f2c58", boots="#2a2a3a", cloak="#1f2c58", sleeves="#2f4a8a", trim="#cfe4f4"))),
 ("raina_scholar", "rai_bluewell", "Raina's scholar's vest", "#f4f0e8", dict(top="tunic", shoulders="covered", sleeves="long", skirt="overskirt", legs="stockings", boots="short", cloak="none", extras=["ribbon", "pendant"], col=col(top="#f4f0e8", skirt="#2f4a8a", legs="#f4f0e8", boots="#2a2a3a", cloak="#2a2a3a", sleeves="#f4f0e8", trim="#1f2c58"))),
 ("raina_seaside", "rai_bluewell", "Raina's seaside dress", "#4ab8c8", dict(top="bodice", shoulders="covered", sleeves="none", skirt="long", legs="none", boots="short", cloak="none", extras=["flower", "ribbon"], col=col(top="#4ab8c8", skirt="#7ad0d8", legs="#7ad0d8", boots="#c8b898", cloak="#2a4a5a", sleeves="#4ab8c8", trim="#f4f0e8"))),
 ("raina_winter", "rai_bluewell", "Raina's winter cloak", "#3a4a7a", dict(top="robe", shoulders="covered", sleeves="long", skirt="long", legs="stockings", boots="tall", cloak="long", extras=["choker"], col=col(top="#3a4a7a", skirt="#3a4a7a", legs="#1f2c58", boots="#3a2a22", cloak="#cfe4f4", sleeves="#3a4a7a", trim="#f4f0e8"))),
]
for sid, who, name, color, costume in OUT:
    upsert(WD["styles"], {"id": sid, "set": "casual", "name": name, "outfit": "custom", "gender": "female", "item": "wd_" + sid, "price": 0, "color": color, "blurb": name + ". A private wardrobe piece, free once she travels with you. DRAFT.", "free": True, "exclusiveTo": who, "costume": costume})
    upsert(IT["items"], {"id": "wd_" + sid, "name": name, "value": 0, "color": color, "icon": "gem", "cat": "cosmetic", "blurb": name + ". Open the Wardrobe tab to wear it."})
upsert(GJ["gear"], {"id": "mara_crimson_clasp", "name": "Mara's Crimson Clasp", "slot": "ring", "tier": "epic", "stat": {"damage": 1, "maxHp": 10}, "color": "#c8202a", "blurb": "A crimson clasp from the Crimson Blade's cloak, given as a gift. DRAFT."})
upsert(GJ["gear"], {"id": "raina_tidestone", "name": "Raina's Tidestone", "slot": "jewelry", "tier": "epic", "stat": {"maxHp": 8, "light": 10}, "color": "#4a7ad8", "blurb": "A small blue stone on a cord that hums near runes, given as a gift. DRAFT."})
for f, o in (("data/followers.json", FJ), ("data/wardrobe.json", WD), ("data/items.json", IT), ("data/gear.json", GJ)): save(f, o)
print("v0.47.13 built: 2 followers enhanced, 8 outfits, 8 latent talents, 2 gifts")
