#!/usr/bin/env python3
"""v0.47.14 Siara Amberglow and Yu Ashmark (DRAFT). Idempotent; run after build_v04713_rune_women.py.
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
setf("sia_ambergale", {"rangedDmg": {"per": 1, "every": 40, "max": 2}, "springSense": {"per": 1, "every": 30, "max": 2}},
  {"at": 60, "gear": "siara_amber_quiver", "text": "Siara unbuckles a worn amber quiver strap and hands it over. 'It has never missed a quiet shot. Try not to make it loud.'"},
  [dict(id="quiet_step", name="Quiet Step", days=5, text="Siara moves without a sound and senses springs 2 tiles further.", perk={"springSense": 2}),
   dict(id="amber_eye", name="Amber Eye", days=12, text="She picks the target before you see it. Ranged hits 1 harder.", perk={"rangedDmg": 1}),
   dict(id="trail_sense", name="Trail Sense", days=25, text="The Dark Elf trail lore wakes up. Luck rises and springs show from farther away.", perk={"luckPct": 2, "springSense": 2}),
   dict(id="night_volley", name="Night Volley", days=40, text="Her best shots come in the dark. Ranged hits 2 harder and night hits 1 harder.", perk={"rangedDmg": 2, "nightDmg": 1})],
  ("Amber Archer", "Siara hits 3 harder at range and senses springs 4 tiles further. Her talents awaken as you travel together, and her bond makes her sharper."))
setf("yu_ashmark", {"swordDmg": {"per": 1, "every": 40, "max": 2}, "defense": {"per": 1, "every": 50, "max": 1}},
  {"at": 60, "gear": "yu_rune_pin", "text": "Yu takes a small silver pin from his collar, etched with a rune you have not seen. 'Guild founder's mark. It means you vouch for us, and we vouch for you.'"},
  [dict(id="steady_hand", name="Steady Hand", days=5, text="Yu's rune casting settles. He hits 1 harder with a sword.", perk={"swordDmg": 1}),
   dict(id="runecraft", name="Runecraft", days=12, text="He shapes his enchantments with less effort. Defense rises by 1.", perk={"defense": 1}),
   dict(id="silver_guard", name="Silver Guard", days=25, text="The silver runes on his armor finally answer to him. Melee hits 1 harder and luck rises.", perk={"meleeDmg": 1, "luckPct": 2}),
   dict(id="spellblade_unbound", name="Spellblade Unbound", days=40, text="Sword and spell move as one. Sword hits 2 harder and melee hits 1 harder.", perk={"swordDmg": 2, "meleeDmg": 1})],
  ("Rune Enchantments", "Yu casts four timed enchantments in turn during a fight: Power Surge, Guardian Enchantment, Swiftstep and Arcane Blade. His talents awaken as you travel together, and his bond makes him steadier."))
OUT = [
 ("siara_ranger", "sia_ambergale", "Siara's amber ranger leathers", "#d8b858", "female", dict(top="tunic", shoulders="covered", sleeves="short", skirt="tunic", legs="stockings", boots="tall", cloak="short", extras=["bracers", "quiver"], col=col(top="#1f2c4a", skirt="#1f2c4a", legs="#3a3a52", boots="#3a2a1a", cloak="#2a4a32", sleeves="#1f2c4a", trim="#d8b858"))),
 ("siara_midnight", "sia_ambergale", "Siara's midnight cloak", "#2a2a4a", "female", dict(top="robe", shoulders="covered", sleeves="long", skirt="long", legs="none", boots="tall", cloak="long", extras=["circlet", "pendant"], col=col(top="#2a2a4a", skirt="#1f2c4a", legs="#1f2c4a", boots="#1a1a26", cloak="#3a3a6a", sleeves="#2a2a4a", trim="#e6e2f2"))),
 ("siara_gown", "sia_ambergale", "Siara's amber evening gown", "#d8a830", "female", dict(top="bodice", shoulders="covered", sleeves="none", skirt="long", legs="none", boots="short", cloak="none", extras=["choker", "gems", "ribbon"], col=col(top="#d8a830", skirt="#b88a20", legs="#b88a20", boots="#2a1a1a", cloak="#2a1a1a", sleeves="#d8a830", trim="#f4e4a0"))),
 ("siara_casual", "sia_ambergale", "Siara's market day wear", "#7a9a6a", "female", dict(top="tunic", shoulders="covered", sleeves="short", skirt="overskirt", legs="stockings", boots="short", cloak="none", extras=["flower", "ribbon"], col=col(top="#7a9a6a", skirt="#5a4a3a", legs="#e6e2f2", boots="#5a3a22", cloak="#2a2a32", sleeves="#7a9a6a", trim="#d8b858"))),
 ("yu_formal", "yu_ashmark", "Yu's guild formal coat", "#1f2c58", "male", dict(top="robe", shoulders="covered", sleeves="long", skirt="tunic", legs="none", boots="tall", cloak="none", extras=["pendant", "obi"], col=col(top="#1f2c58", skirt="#1f2030", legs="#1f2030", boots="#1a1418", cloak="#2a2a3a", sleeves="#1f2c58", trim="#c8d4e8"))),
 ("yu_traveler", "yu_ashmark", "Yu's traveler's jacket", "#5a6a7a", "male", dict(top="tunic", shoulders="covered", sleeves="long", skirt="tunic", legs="none", boots="tall", cloak="short", extras=["bracers"], col=col(top="#5a6a7a", skirt="#3a3a44", legs="#3a3a44", boots="#3a2a1a", cloak="#2f56a8", sleeves="#5a6a7a", trim="#c8d4e8"))),
 ("yu_casual", "yu_ashmark", "Yu's rest day shirt", "#efe6d2", "male", dict(top="tunic", shoulders="covered", sleeves="short", skirt="tunic", legs="none", boots="short", cloak="none", extras=["bandages"], col=col(top="#efe6d2", skirt="#3a5a8a", legs="#3a5a8a", boots="#5a3a22", cloak="#2a2a32", sleeves="#efe6d2", trim="#c8b898"))),
 ("yu_winter", "yu_ashmark", "Yu's winter coat", "#3a4a6a", "male", dict(top="robe", shoulders="covered", sleeves="long", skirt="tunic", legs="none", boots="tall", cloak="long", extras=["headband"], col=col(top="#3a4a6a", skirt="#2a3a5a", legs="#2a3a5a", boots="#1a1418", cloak="#cfd8e8", sleeves="#3a4a6a", trim="#c8d4e8"))),
]
for sid, who, name, color, gender, costume in OUT:
    upsert(WD["styles"], {"id": sid, "set": "casual", "name": name, "outfit": "custom", "gender": gender, "item": "wd_" + sid, "price": 0, "color": color, "blurb": name + ". A private wardrobe piece, free once they travel with you. DRAFT.", "free": True, "exclusiveTo": who, "costume": costume})
    upsert(IT["items"], {"id": "wd_" + sid, "name": name, "value": 0, "color": color, "icon": "gem", "cat": "cosmetic", "blurb": name + ". Open the Wardrobe tab to wear it."})
upsert(GJ["gear"], {"id": "siara_amber_quiver", "name": "Siara's Amber Quiver Strap", "slot": "jewelry", "tier": "epic", "stat": {"damage": 1, "maxHp": 6}, "color": "#d8b858", "blurb": "A worn amber strap that has never missed a quiet shot, given as a gift. DRAFT."})
upsert(GJ["gear"], {"id": "yu_rune_pin", "name": "Yu's Rune Pin", "slot": "ring", "tier": "epic", "stat": {"maxHp": 10, "defense": 1}, "color": "#c8d4e8", "blurb": "A silver guild founder's pin, given as a gift. DRAFT."})
for f, o in (("data/followers.json", FJ), ("data/wardrobe.json", WD), ("data/items.json", IT), ("data/gear.json", GJ)): save(f, o)
print("v0.47.14 built: 2 followers enhanced, 8 outfits, 8 latent talents, 2 gifts")
