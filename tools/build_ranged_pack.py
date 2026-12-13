#!/usr/bin/env python3
"""v0.36 Ranged Weapons Pack (DRAFT). Idempotent. Run any time before tools/build_world.py (it only touches weapons.json, chests.json and fxInfo).
27 new distance-weapon families (10 magic, 17 physical; the Throwing Axe and Sling already exist). Every one is a normal ranged weapon: no ammo, no limits, explosives included.
Each family has variants (rarity common to legendary). Magic weapons come in six elemental versions plus one legendary. After Kingdom 4 (Yuhold found) any of them can drop;
rarity and chest quality decide how often, never the kingdom. Power never depends on where you found it. Player text: conversational, no em dashes."""
import json, pathlib
R = pathlib.Path(__file__).resolve().parent.parent
def load(p): return json.loads((R / p).read_text())
def save(p, o): (R / p).write_text(json.dumps(o, indent=1, ensure_ascii=False) + "\n")
wj = load("data/weapons.json"); W = wj["weapons"]
ids = {w["id"] for w in W}
def upsert(o):
    for i, x in enumerate(W):
        if x["id"] == o["id"]: W[i] = o; return
    W.append(o)
# base: id, name, type (drives the icon), damage, cooldown, reach, colour, shot style, extra, blurb
# variants: (id, name, rarity, mult, tier, fx)  -- the base is the first rarity listed in `rar`
PHYS = [
 ("kunai", "Kunai Blades", "Kunai", 3, 220, 100, "#8a98a8", "dart", {}, "Balanced throwing blades. Fast and light.", "common",
  [("iron_kunai", "Iron Kunai", "uncommon", 1.2, "epic", {}), ("reinforced_kunai", "Reinforced Kunai", "rare", 1.5, "epic", {}), ("legendary_kunai", "Legendary Kunai", "legendary", 1.9, "super", {"chain": {"n": 1, "r": 80, "pct": 0.6}})]),
 ("darts", "Darts", "Darts", 2, 200, 100, "#c8a060", "dart", {}, "Quick little darts. They add up.", "common",
  [("steel_darts", "Steel Darts", "uncommon", 1.3, "epic", {}), ("barbed_darts", "Barbed Darts", "rare", 1.6, "epic", {"burn": {"ticks": 3, "dmg": 1}})]),
 ("blowgun", "Blowgun", "Blowgun", 2, 350, 150, "#7a8a4a", "dart", {}, "A hollow reed and a poisoned dart. Quiet and patient.", "uncommon",
  [("venom_blowgun", "Venom Blowgun", "rare", 1.4, "epic", {"poison": {"ticks": 4, "dmg": 1}}), ("viper_blowgun", "Viper Blowgun", "epic", 1.8, "super", {"poison": {"ticks": 5, "dmg": 2}})]),
 ("ninja_stars", "Ninja Stars", "Shuriken", 3, 260, 110, "#9aa4b0", "star", {}, "Spinning stars that skip to a second foe.", "uncommon",
  [("shadow_stars", "Shadow Stars", "rare", 1.3, "epic", {"chain": {"n": 1, "r": 80, "pct": 0.6}}), ("void_stars", "Void Stars", "epic", 1.7, "super", {"chain": {"n": 2, "r": 90, "pct": 0.6}})]),
 ("boomerang", "Boomerang", "Boomerang", 4, 500, 110, "#b88a4a", "boomerang", {"thrown": True}, "Out and back, and it hits twice.", "uncommon",
  [("ironwood_boomerang", "Ironwood Boomerang", "rare", 1.35, "epic", {"return": {"pct": 0.5}}), ("skyreaper", "Skyreaper", "epic", 1.75, "super", {"return": {"pct": 0.7}})]),
 ("crossbow", "Crossbow", "Crossbow", 6, 700, 180, "#8a6a3a", "bolt", {}, "A steady bolt for the nearest foe. No winding limit, no ammo.", "common",
  [("heavy_crossbow", "Heavy Crossbow", "uncommon", 1.3, "epic", {"pierce": {"pct": 0.6}}), ("marksman_crossbow", "Marksman Crossbow", "rare", 1.6, "epic", {"pierce": {"pct": 0.7}})]),
 ("longbow", "Longbow", "Longbow", 5, 480, 220, "#a8784a", "bolt", {}, "Tall, patient and long reaching.", "uncommon",
  [("yew_longbow", "Yew Longbow", "rare", 1.3, "epic", {}), ("windrunner_longbow", "Windrunner Longbow", "epic", 1.7, "super", {"multishot": {"n": 2, "pct": 0.6}})]),
 ("repeating_crossbow", "Repeating Crossbow", "Repeater", 3, 260, 170, "#7a5a32", "bolt", {}, "A crank and a magazine of bolts. Never needs reloading.", "rare",
  [("heavy_repeater", "Heavy Repeater", "epic", 1.5, "epic", {"multishot": {"n": 2, "pct": 0.5}})]),
 ("harpoon_launcher", "Harpoon Launcher", "Harpoon", 8, 900, 140, "#5a7a8a", "bolt", {}, "A spring gun for big harpoons. They go right through.", "rare",
  [("whalers_launcher", "Whaler's Launcher", "epic", 1.4, "epic", {"pierce": {"pct": 0.8}}), ("leviathan_harpoon", "Leviathan Harpoon", "legendary", 1.9, "super", {"pierce": {"pct": 0.9}, "slow": {"secs": 2}})]),
 ("pistol", "Pistol", "Pistol", 7, 600, 150, "#6a6a72", "bullet", {}, "A pistol shot at the nearest foe. No powder to count.", "rare",
  [("flintlock_pistol", "Flintlock Pistol", "rare", 1.2, "epic", {}), ("engraved_pistol", "Engraved Pistol", "epic", 1.6, "super", {})]),
 ("musket", "Musket", "Musket", 9, 900, 200, "#7a5a3a", "bullet", {}, "Slow, loud and long ranged.", "rare",
  [("hunting_musket", "Hunting Musket", "rare", 1.25, "epic", {}), ("long_range_musket", "Long-Range Musket", "epic", 1.6, "super", {"pierce": {"pct": 0.6}})]),
 ("hand_cannon", "Hand Cannon", "Hand cannon", 12, 1300, 140, "#4a4a52", "bullet", {"knock": 30}, "A small cannon you carry. The blast hits everything close to the target.", "epic",
  [("siege_hand_cannon", "Siege Hand Cannon", "epic", 1.3, "epic", {"splash": {"r": 56, "pct": 0.5}}), ("dragon_hand_cannon", "Dragon Hand Cannon", "legendary", 1.75, "super", {"splash": {"r": 64, "pct": 0.6}, "burn": {"ticks": 3, "dmg": 2}})]),
 ("abus_gun", "Abus Gun", "Abus gun", 14, 1500, 220, "#3a3a48", "bullet", {"knock": 34}, "A very long gun from a very old workshop. Shots punch through.", "epic",
  [("abus_mk2", "Abus Gun Mk II", "legendary", 1.4, "super", {"pierce": {"pct": 0.8}}), ("abus_last_word", "Abus, the Last Word", "legendary", 1.8, "super", {"pierce": {"pct": 0.9}, "chain": {"n": 1, "r": 90, "pct": 0.6}})]),
 ("humbara", "Humbara", "Grenade", 6, 900, 120, "#6a7a3a", "grenade", {}, "A lobbed grenade. The blast hurts everything close. Plenty more where it came from.", "uncommon",
  [("sticky_humbara", "Sticky Humbara", "rare", 1.3, "epic", {"splash": {"r": 56, "pct": 0.6}, "slow": {"secs": 2}}), ("thunder_humbara", "Thunder Humbara", "epic", 1.7, "super", {"splash": {"r": 70, "pct": 0.7}})]),
 ("fire_pot", "Fire Pot", "Fire pot", 5, 800, 110, "#c8602a", "grenade", {}, "A clay pot of lamp oil. It breaks and burns.", "common",
  [("oil_fire_pot", "Oil Fire Pot", "uncommon", 1.3, "epic", {"burn": {"ticks": 4, "dmg": 1}}), ("dragonfire_pot", "Dragonfire Pot", "rare", 1.7, "epic", {"burn": {"ticks": 5, "dmg": 2}, "splash": {"r": 56, "pct": 0.5}})]),
 ("smoke_bomb", "Smoke Bomb", "Smoke bomb", 2, 1000, 120, "#8a8a90", "grenade", {}, "A puff of thick smoke. Foes stumble about in it.", "uncommon",
  [("choking_smoke_bomb", "Choking Smoke Bomb", "rare", 1.5, "epic", {"slow": {"secs": 3}}), ("shadow_smoke_bomb", "Shadow Smoke Bomb", "epic", 2.0, "super", {"slow": {"secs": 4}, "splash": {"r": 60, "pct": 0.5}})]),
 ("returning_chakram", "Returning Chakram", "Chakram", 5, 520, 120, "#c8b060", "boomerang", {"thrown": True}, "A bladed ring that flies out and spins back to you.", "uncommon",
  [("twin_ring_chakram", "Twin-Ring Chakram", "rare", 1.35, "epic", {"return": {"pct": 0.6}}), ("sunblade_chakram", "Sunblade Chakram", "epic", 1.8, "super", {"return": {"pct": 0.8}, "burn": {"ticks": 3, "dmg": 1}})]),
]
ELEMENTS = [("ice", "Frost", "#9fd8ff", {"slow": {"secs": 3}}), ("fire", "Flame", "#ff8a3a", {"burn": {"ticks": 3, "dmg": 1}}), ("lightning", "Storm", "#ffe46a", {"chain": {"n": 1, "r": 90, "pct": 0.6}}),
            ("nature", "Thorn", "#7ad86a", {"poison": {"ticks": 4, "dmg": 1}}), ("light", "Radiant", "#fff2b0", {"splash": {"r": 50, "pct": 0.5}}), ("dark", "Shadow", "#8a5ad8", {"pierce": {"pct": 0.7}}),
            ("water", "Tide", "#3a9aff", {"slow": {"secs": 2}}), ("earth", "Stone", "#b8884a", {"splash": {"r": 44, "pct": 0.4}})]   # v0.36.3: water and earth join, for the elemental enemy chart
# magic: id, name, type, damage, cooldown, reach, shot style, blurb, class (basic / advanced / grand), legendary name
MAGIC = [
 ("arcane_wand", "Arcane Wand", "Arcane wand", 4, 400, 150, "orb", "A slim wand that throws a bolt of its element.", "basic", "Wand of the Archmage"),
 ("elemental_staff", "Elemental Staff", "Elemental staff", 5, 500, 150, "orb", "A tall staff with a bright head stone.", "basic", "Staff of the First Spring"),
 ("spirit_orb", "Spirit Orb", "Spirit orb", 4, 380, 140, "orb", "A floating orb that follows your hand and hits what you point at.", "basic", "Orb of Ten Thousand Voices"),
 ("arcane_tome", "Arcane Tome", "Arcane tome", 5, 480, 150, "orb", "A heavy book that casts straight off the page.", "basic", "The Unwritten Tome"),
 ("rune_launcher", "Rune Launcher", "Rune launcher", 6, 700, 170, "orb", "A carved tube that fires a glowing rune. It bursts on the target.", "advanced", "Runebreaker"),
 ("crystal_bow", "Crystal Bow", "Crystal bow", 5, 450, 190, "bolt", "A bow of crystal that makes its own arrows out of light.", "advanced", "Prism Bow of Dawn"),
 ("mystic_gauntlet", "Mystic Gauntlet", "Mystic gauntlet", 6, 460, 110, "orb", "A glove that throws what you gather in your fist.", "advanced", "Gauntlet of the Hundred Hands"),
 ("soul_lantern", "Soul Lantern", "Soul lantern", 4, 420, 140, "orb", "A lantern with a bright and restless light inside.", "advanced", "Lantern of the Last Light"),
 ("spell_cannon", "Spell Cannon", "Spell cannon", 9, 1100, 190, "orb", "A shoulder cannon that fires whole spells. The blast spreads.", "grand", "Cannon of Unmaking"),
 ("chakram_of_power", "Chakram of Power", "Power chakram", 5, 500, 120, "boomerang", "A ring of pure power that spins out and comes back to your hand.", "grand", "The Eternal Ring"),
]
RARITY = {"basic": ("uncommon", "rare"), "advanced": ("rare", "epic"), "grand": ("epic", "epic")}
COMMON_FX = {"orb": None}
def base(o): o.setdefault("ranged", True); o.setdefault("pack", "ranged"); upsert(o)
for (fid, name, typ, dmg, cd, reach, col, shot, extra, blurb, rar, vars_) in PHYS:
    b = {"id": fid, "name": name, "type": typ, "damage": dmg, "cooldown": cd, "reach": reach, "color": col, "shot": shot, "blurb": blurb, "tier": "ok", "rarity": rar, "source": {"kind": "drop"}}
    b.update(extra); base(b)
    for (vid, vname, vrar, mult, tier, fx) in vars_:
        v = {"id": vid, "name": vname, "family": fid, "tier": tier, "mult": mult, "rarity": vrar, "color": col, "source": {"kind": "drop"}, "pack": "ranged", "blurb": blurb.split(".")[0] + ". A better made one."}
        if fx: v["fx"] = fx
        base(v)
for (fid, name, typ, dmg, cd, reach, shot, blurb, cls, legend) in MAGIC:
    lo, hi = RARITY[cls]
    base({"id": fid, "name": name, "type": typ, "damage": dmg, "cooldown": cd, "reach": reach, "color": "#b8a8e8", "shot": shot, "blurb": blurb + " This plain one has no element yet.", "tier": "ok", "rarity": lo, "source": {"kind": "drop"}})
    for k, (el, adj, ecol, fx) in enumerate(ELEMENTS):
        base({"id": f"{fid}_{el}", "name": f"{adj} {name}", "family": fid, "tier": "ok", "mult": 1.15, "element": el, "rarity": lo if k < 4 else hi, "color": ecol, "fx": fx, "source": {"kind": "drop"}, "pack": "ranged",
              "blurb": f"{blurb.split('.')[0]}. Its element is {el}."})
    el, adj, ecol, fx = ELEMENTS[["basic", "advanced", "grand"].index(cls) * 2 % 6 + (1 if cls == "grand" else 0)]
    base({"id": f"{fid}_legendary", "name": legend, "family": fid, "tier": "super", "mult": 1.9, "element": el, "rarity": "legendary", "color": ecol, "fx": {**fx, "splash": {"r": 56, "pct": 0.5}} if "splash" not in fx else fx,
          "source": {"kind": "chest"}, "pack": "ranged", "blurb": f"{blurb.split('.')[0]}. A legendary one, tuned to {el}."})
# ---- v0.36.1 unique Epic and Super variants: one of each for every family, with their own name, colour and mix of effects. Same rule: power from the variant, never the kingdom. ----
F = lambda **k: k
UNI_PHYS = [  # family, (epic id, name, mult, fx, colour), (super id, name, mult, fx, colour)
 ("kunai", ("stormcall_kunai", "Stormcall Kunai", 1.6, F(chain={"n": 1, "r": 80, "pct": 0.6}), "#8ac8ff"), ("nightfang_kunai", "Nightfang Kunai", 2.2, F(chain={"n": 2, "r": 90, "pct": 0.7}, poison={"ticks": 4, "dmg": 1}), "#5a4a8a")),
 ("darts", ("emberthorn_darts", "Emberthorn Darts", 1.7, F(burn={"ticks": 3, "dmg": 1}, poison={"ticks": 3, "dmg": 1}), "#d8703a"), ("hornet_swarm_darts", "Hornet Swarm Darts", 2.2, F(multishot={"n": 3, "pct": 0.5}, poison={"ticks": 4, "dmg": 1}), "#e8c030")),
 ("blowgun", ("mangrove_blowgun", "Mangrove Blowgun", 1.7, F(poison={"ticks": 5, "dmg": 1}, slow={"secs": 2}), "#5a8a4a"), ("widowmaker_blowgun", "Widowmaker Blowgun", 2.3, F(poison={"ticks": 6, "dmg": 2}, pierce={"pct": 0.7}), "#3a3a3a")),
 ("ninja_stars", ("moonlit_stars", "Moonlit Stars", 1.6, F(chain={"n": 1, "r": 80, "pct": 0.6}, slow={"secs": 2}), "#c8d8f0"), ("eclipse_stars", "Eclipse Stars", 2.2, F(chain={"n": 3, "r": 100, "pct": 0.7}, pierce={"pct": 0.6}), "#2a2a4a")),
 ("boomerang", ("kapok_boomerang", "Kapok Boomerang", 1.6, F(**{"return": {"pct": 0.6}}, slow={"secs": 2}), "#e8d8a8"), ("stormwing_boomerang", "Stormwing Boomerang", 2.2, F(**{"return": {"pct": 0.8}}, chain={"n": 2, "r": 90, "pct": 0.6}), "#7ab8e8")),
 ("crossbow", ("rampart_crossbow", "Rampart Crossbow", 1.7, F(pierce={"pct": 0.7}, slow={"secs": 2}), "#8a8a8a"), ("kingsbane_crossbow", "Kingsbane Crossbow", 2.3, F(pierce={"pct": 0.9}, splash={"r": 56, "pct": 0.5}), "#c8a838")),
 ("longbow", ("hawkeye_longbow", "Hawkeye Longbow", 1.7, F(pierce={"pct": 0.6}), "#c89858"), ("dawnpiercer_longbow", "Dawnpiercer Longbow", 2.3, F(multishot={"n": 3, "pct": 0.6}, burn={"ticks": 3, "dmg": 1}), "#ffd870")),
 ("repeating_crossbow", ("gale_repeater", "Gale Repeater", 1.6, F(multishot={"n": 3, "pct": 0.4}), "#a8c8a8"), ("hailstorm_repeater", "Hailstorm Repeater", 2.2, F(multishot={"n": 4, "pct": 0.5}, slow={"secs": 2}), "#a8d8f0")),
 ("harpoon_launcher", ("tidebreaker_harpoon", "Tidebreaker Harpoon", 1.7, F(pierce={"pct": 0.8}, slow={"secs": 2}), "#4a8ab0"), ("kraken_scourge", "Kraken Scourge", 2.3, F(pierce={"pct": 0.9}, poison={"ticks": 5, "dmg": 2}), "#3a6a5a")),
 ("pistol", ("duelists_pistol", "Duelist's Pistol", 1.6, F(pierce={"pct": 0.5}), "#a89878"), ("ember_sovereign_pistol", "Ember Sovereign", 2.2, F(burn={"ticks": 4, "dmg": 2}, pierce={"pct": 0.6}), "#e86a2a")),
 ("musket", ("grenadier_musket", "Grenadier Musket", 1.7, F(splash={"r": 50, "pct": 0.5}), "#9a7a4a"), ("thunderline_musket", "Thunderline Musket", 2.3, F(chain={"n": 2, "r": 100, "pct": 0.7}, pierce={"pct": 0.7}), "#6a8ae8")),
 ("hand_cannon", ("bulwark_hand_cannon", "Bulwark Hand Cannon", 1.6, F(splash={"r": 60, "pct": 0.5}, slow={"secs": 2}), "#6a6a7a"), ("worldsplitter", "Worldsplitter", 2.3, F(splash={"r": 76, "pct": 0.7}, burn={"ticks": 4, "dmg": 2}), "#e84a3a")),
 ("abus_gun", ("old_forge_abus", "Old Forge Abus", 1.6, F(pierce={"pct": 0.8}, burn={"ticks": 3, "dmg": 1}), "#8a5a3a"), ("abus_requiem", "Abus Requiem", 2.3, F(pierce={"pct": 0.95}, splash={"r": 64, "pct": 0.6}), "#5a3a8a")),
 ("humbara", ("frostburst_humbara", "Frostburst Humbara", 1.7, F(splash={"r": 60, "pct": 0.6}, slow={"secs": 3}), "#9fd8ff"), ("cataclysm_humbara", "Cataclysm Humbara", 2.3, F(splash={"r": 80, "pct": 0.8}, burn={"ticks": 4, "dmg": 2}), "#e8502a")),
 ("fire_pot", ("hearthfire_pot", "Hearthfire Pot", 1.6, F(burn={"ticks": 5, "dmg": 1}, splash={"r": 50, "pct": 0.4}), "#e8803a"), ("phoenix_pot", "Phoenix Pot", 2.3, F(burn={"ticks": 6, "dmg": 2}, splash={"r": 70, "pct": 0.6}), "#ffb03a")),
 ("smoke_bomb", ("stinging_smoke_bomb", "Stinging Smoke Bomb", 1.8, F(slow={"secs": 3}, poison={"ticks": 4, "dmg": 1}), "#9aa86a"), ("nightveil_bomb", "Nightveil Bomb", 2.4, F(slow={"secs": 5}, splash={"r": 72, "pct": 0.6}), "#4a4a6a")),
 ("returning_chakram", ("lotus_chakram", "Lotus Chakram", 1.7, F(**{"return": {"pct": 0.7}}, poison={"ticks": 3, "dmg": 1}), "#e8a8c8"), ("solstice_chakram", "Solstice Chakram", 2.3, F(**{"return": {"pct": 0.9}}, burn={"ticks": 4, "dmg": 2}), "#ffe08a")),
]
for fid, ep, su in UNI_PHYS:
    fam = next(w for w in W if w["id"] == fid)
    for (vid, vname, mult, fx, col), tier, rar in ((ep, "epic", "epic"), (su, "super", "legendary")):
        base({"id": vid, "name": vname, "family": fid, "tier": tier, "mult": mult, "rarity": rar, "color": col, "fx": fx, "source": {"kind": "chest" if tier == "super" else "drop"}, "pack": "ranged", "unique": True,
              "blurb": fam["blurb"].split(".")[0] + (". A one of a kind make." if tier == "epic" else ". Only a few were ever made.")})
# magic: an Epic that blends two elements and a Super with its own name; neither is one single element
BLENDS = [("ice", "fire", "Steamveil", "#c8e0f0"), ("lightning", "ice", "Stormfrost", "#a8d8ff"), ("fire", "lightning", "Sunforge", "#ffb050"), ("nature", "light", "Dawnbloom", "#b8f0a0"), ("dark", "ice", "Gravewind", "#7a8ac8"),
          ("fire", "dark", "Cindershade", "#c8502a"), ("light", "lightning", "Halo-Spark", "#fff0a0"), ("nature", "dark", "Rotroot", "#6a8a4a"), ("fire", "nature", "Wildfire", "#e8702a"), ("light", "dark", "Eclipse", "#b8a0f0")]
SUPERS = ["Worldtree Heartwand", "Crown of the Storm Choir", "Orb of the Tidal Moon", "Tome of Seven Seasons", "Rune of the Broken Sky", "Starfall Bow", "Gauntlet of the Quiet Sun", "Lantern of the Drowned Stars", "Cannon of Falling Heavens", "Chakram of the Ninth Hour"]
EL = {e[0]: e for e in ELEMENTS}
for (fid, name, typ, dmg, cd, reach, shot, blurb, cls, legend), (e1, e2, adj, col), sname in zip(MAGIC, BLENDS, SUPERS):
    fx = {**EL[e1][3], **EL[e2][3]}
    base({"id": f"{fid}_{e1}_{e2}", "name": f"{adj} {name}", "family": fid, "tier": "epic", "mult": 1.6, "blend": [e1, e2], "rarity": "epic", "color": col, "fx": fx, "source": {"kind": "drop"}, "pack": "ranged", "unique": True,
          "blurb": f"{blurb.split('.')[0]}. It blends {e1} and {e2}."})
    fx2 = {**fx, "splash": {"r": 60, "pct": 0.6}} if "splash" not in fx else fx
    base({"id": f"{fid}_unique", "name": sname, "family": fid, "tier": "super", "mult": 2.2, "blend": [e1, e2], "rarity": "legendary", "color": col, "fx": fx2, "source": {"kind": "chest"}, "pack": "ranged", "unique": True,
          "blurb": f"{blurb.split('.')[0]}. One of a kind, and it blends {e1} and {e2}."})
wj["fxInfo"]["poison"] = {"name": "Poison", "text": "Poisons the target: {ticks} ticks of {dmg} damage."}
wj["rarities"] = {"order": ["common", "uncommon", "rare", "epic", "legendary"], "colors": {"common": "#b8c0bc", "uncommon": "#7ad89a", "rare": "#6ab0f0", "epic": "#b07ae8", "legendary": "#ffb03a"}, "labels": {"common": "Common", "uncommon": "Uncommon", "rare": "Rare", "epic": "Epic", "legendary": "Legendary"}}
save("data/weapons.json", wj)
cj = load("data/chests.json")
cj["pack"] = {"note": "v0.36: once Yuhold (Kingdom 4) is found, a chest or a kill can hold a distance weapon from the ranged pack. packChance is the share of chests; packDropChance the share of kills; quality picks the rarity by weight. Elite and boss kills use eliteQuality. Power never depends on the kingdom.",
  "packChance": 0.22, "packDropChance": 0.04, "quality": {"common": 52, "uncommon": 28, "rare": 12, "epic": 6, "legendary": 2}, "eliteQuality": {"rare": 30, "epic": 50, "legendary": 20}}
save("data/chests.json", cj)
print("ranged pack:", len([w for w in W if w.get("pack")]), "records")
