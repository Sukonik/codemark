#!/usr/bin/env python3
"""v0.47.8 Mari and Malt as followers, with wardrobes (DRAFT). Idempotent. Run AFTER build_v0477_chains.py.
Queen Mari Melos joins after The Queen's Quiet Hour, Princess Malt Melos after The Tide Play. Each has 8 join lines, kinship and romance talk, a unique perk with growth (it rises with affection), four private outfits and an unlockable gift."""
import json, pathlib, sys
R = pathlib.Path(__file__).resolve().parent.parent
sys.path.insert(0, str(R / "tools"))
from mari_malt_lines import L
load = lambda p: json.loads((R / p).read_text()); save = lambda p, o, ind=1: (R / p).write_text(json.dumps(o, indent=ind, ensure_ascii=False) + "\n")
def upsert(lst, o, key="id"):
    for i, x in enumerate(lst):
        if x.get(key) == o[key]: lst[i] = o; return
    lst.append(o)
FJ = load("data/followers.json"); WD = load("data/wardrobe.json"); IT = load("data/items.json"); GJ = load("data/gear.json")
def fol(pid, label, role, weapon, hit, ms, perk, ptext, buff, growth, gift, flag, why, extra=None):
    ln = L[pid]; first = "Mari" if pid.startswith("queen") else "Malt"
    f = {"id": pid, "needsFlag": flag, "needsWhy": why, "perk": perk, "perkText": ptext, "role": role, "roleLabel": label, "join": ln["join"][0], "advice": [], "buffName": buff, "buffText": ptext, "growth": growth, "gift": gift,
         "talk": {"join": ln["join"], "kinship": ln["kin"], "romance": ln["rom"], "later": {"any": ln["later"], "kinship": ln["later_kin"], "romance": ln["later_rom"]}}}
    if weapon: f.update(weapon=weapon, hit=hit, everyMs=ms)
    if extra: f.update(extra)
    upsert(FJ["followers"], f)
fol("queen_mari_melos", "Queen of Markmel", "medic", "wand", 4, 1200, {"defense": 1, "luckPct": 2},
    "Mari brings royal calm: she heals you a little every ten seconds, takes 1 off every blow and draws a lucky crowd. Her calm grows with your bond.", "Royal Calm",
    {"defense": {"per": 1, "every": 40, "max": 2}, "luckPct": {"per": 1, "every": 25, "max": 3}},
    {"at": 60, "gear": "mari_signet_ring", "text": "Mari presses her signet ring into your hand. 'It opens doors in three kingdoms. Please use it mostly for good.'"},
    "mqDone", "Finish The Queen's Quiet Hour for Mari first", {"heal": {"everyMs": 10000, "amount": 4}})
fol("princess_malt_melos", "Princess and swordswoman", "combat", "sword", 7, 800, {"meleeDmg": 2, "nightDmg": 1},
    "Malt hits 2 harder in melee and 1 more after dark. Quick on the quay, quicker on a stage. Her edge grows with your bond.", "Harbor Light",
    {"meleeDmg": {"per": 1, "every": 35, "max": 3}, "luckPct": {"per": 1, "every": 30, "max": 2}},
    {"at": 60, "gear": "malt_tide_compass", "text": "Malt hands you a little brass compass. 'It points to the harbor, wherever you are. Mine is the one that works.'"},
    "mtDone", "Finish The Tide Play for Malt first")
# four private outfits each (paper-cut costume recipes; exclusive to her; free once she is yours)
col = lambda **k: k
OUT = [
 ("mari_gown", "queen_mari_melos", "Mari's purple gown and tiara", "#5a2a7a", dict(top="robe", shoulders="covered", sleeves="long", skirt="long", legs="none", boots="short", cloak="none", extras=["circlet", "gems", "pendant"], col=col(top="#5a2a7a", skirt="#4a2068", legs="#4a2068", boots="#2a1a3a", cloak="#2a1a3a", sleeves="#6a3a8a", trim="#e8c15a"))),
 ("mari_green", "queen_mari_melos", "Mari's simple green dress", "#3f8a5a", dict(top="tunic", shoulders="covered", sleeves="short", skirt="long", legs="none", boots="short", cloak="none", extras=["ribbon"], col=col(top="#3f8a5a", skirt="#3f8a5a", legs="#3f8a5a", boots="#5a3a22", cloak="#2a4a32", sleeves="#3f8a5a", trim="#e8e0c8"))),
 ("mari_gym", "queen_mari_melos", "Mari's grey and violet gym wear", "#8a8a94", dict(top="tunic", shoulders="covered", sleeves="short", skirt="none", legs="stockings", boots="short", cloak="none", extras=["headband"], col=col(top="#8a8a94", skirt="#8a8a94", legs="#7a4aa8", boots="#3a3a44", cloak="#2a2a32", sleeves="#8a8a94", trim="#7a4aa8"))),
 ("mari_sweater", "queen_mari_melos", "Mari's fluffy sweater and jeans", "#efe6d2", dict(top="tunic", shoulders="covered", sleeves="long", skirt="none", legs="stockings", boots="short", cloak="none", extras=["ruffles"], col=col(top="#efe6d2", skirt="#efe6d2", legs="#3a5a8a", boots="#5a3a22", cloak="#2a2a32", sleeves="#efe6d2", trim="#c8b898"))),
 ("malt_red", "princess_malt_melos", "Malt's red dress and gold jewelry", "#b8312a", dict(top="bodice", shoulders="covered", sleeves="none", skirt="long", legs="none", boots="short", cloak="none", extras=["pendant", "choker", "armlets", "gems"], col=col(top="#b8312a", skirt="#b8312a", legs="#b8312a", boots="#2a1a1a", cloak="#2a1a1a", sleeves="#b8312a", trim="#e8c15a"))),
 ("malt_silver", "princess_malt_melos", "Malt's silver armor and short skirt", "#c8ccd8", dict(top="bodice", shoulders="covered", sleeves="short", skirt="mini", legs="thighhigh", boots="tall", cloak="none", extras=["pauldron", "bracers"], col=col(top="#c8ccd8", skirt="#6a7a9a", legs="#2a2a3a", boots="#8a8a98", cloak="#2a3a5a", sleeves="#c8ccd8", trim="#e8c15a"))),
 ("malt_gold", "princess_malt_melos", "Malt's close-fit gold armor", "#d8a830", dict(top="corset", shoulders="covered", sleeves="short", skirt="none", legs="stockings", boots="tall", cloak="none", extras=["pauldron", "bracers", "gems"], col=col(top="#d8a830", skirt="#d8a830", legs="#b88a20", boots="#7a5a1a", cloak="#5a2a2a", sleeves="#d8a830", trim="#f4e4a0"))),
 ("malt_parlor", "princess_malt_melos", "Malt's black and white parlor outfit", "#f4f0e8", dict(top="bodice", shoulders="covered", sleeves="short", skirt="overskirt", legs="stockings", boots="short", cloak="none", extras=["ribbon"], col=col(top="#f4f0e8", skirt="#1a1a22", legs="#f4f0e8", boots="#1a1a22", cloak="#1a1a22", sleeves="#f4f0e8", trim="#1a1a22"))),
]
for sid, who, name, color, costume in OUT:
    upsert(WD["styles"], {"id": sid, "set": "casual", "name": name, "outfit": "custom", "gender": "female", "item": "wd_" + sid, "price": 0, "color": color, "blurb": name + ". A private wardrobe piece, free once she travels with you. DRAFT.", "free": True, "exclusiveTo": who, "costume": costume})
    upsert(IT["items"], {"id": "wd_" + sid, "name": name, "value": 0, "color": color, "icon": "gem", "cat": "cosmetic", "blurb": name + ". Open the Wardrobe tab to wear it."})
upsert(GJ["gear"], {"id": "mari_signet_ring", "name": "Mari's Signet Ring", "slot": "ring", "tier": "epic", "stat": {"maxHp": 12, "defense": 1}, "color": "#d8b858", "blurb": "The Queen of Markmel's own ring, given as a gift. DRAFT."})
upsert(GJ["gear"], {"id": "malt_tide_compass", "name": "Malt's Tide Compass", "slot": "jewelry", "tier": "epic", "stat": {"damage": 1, "maxHp": 6}, "color": "#b8903a", "blurb": "A brass compass that always points to Melos Harbor, given as a gift. DRAFT."})
for f, o in (("data/followers.json", FJ), ("data/wardrobe.json", WD), ("data/items.json", IT), ("data/gear.json", GJ)): save(f, o)
print("v0.47.8 built: two followers,", len(OUT), "outfits, two gifts")
