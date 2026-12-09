#!/usr/bin/env python3
"""v0.25.5 Hammerdeep depths (DRAFT): gem cutting, gem seams, the Gem Vault boss, the deep lake docks and cave fishing. Idempotent.
The map (vault, pier, dock, seams) is in tools/build_world.py, the boss art in js/bossart.js. Registry dwarves only; lines are DRAFT until Nate reviews them."""
import json, pathlib
R = pathlib.Path(__file__).resolve().parent.parent
def load(p): return json.loads((R / p).read_text())
def save(p, o, ind=1): (R / p).write_text(json.dumps(o, indent=ind, ensure_ascii=False) + "\n")
def upsert(lst, o, key="id"):
    for i, x in enumerate(lst):
        if x.get(key) == o[key]: lst[i] = o; return
    lst.append(o)
# ---- skill
sj = load("data/skills.json")
upsert(sj["skills"], {"id": "gemcutting", "name": "Gem Cutting", "category": "Craft", "color": "#b078f0", "blurb": "Cut rough stones at the Gem Cutters' Hall in Hammerdeep. Gilda Deepstone teaches the saw; every stone you finish builds the skill."})
save("data/skills.json", sj)
# ---- items
ij = load("data/items.json"); IT = ij["items"]
GEMS = [("amethyst", "Amethyst", 1, 30, "#b078f0"), ("emerald", "Emerald", 2, 55, "#3ac88a"), ("sapphire", "Sapphire", 3, 80, "#3a78e0"), ("ruby", "Ruby", 4, 120, "#e03a4a"), ("diamond", "Diamond", 5, 200, "#e8f4ff")]
for i, n, lv, v, c in GEMS:
    upsert(IT, {"id": "rough_" + i, "name": "Rough " + n.lower(), "value": v, "color": c, "icon": "gem", "blurb": f"A dull lump of {n.lower()} in its rock coat. Gilda Deepstone says it is still thinking about what to be."})
    upsert(IT, {"id": "cut_" + i, "name": "Cut " + n.lower(), "value": round(v * 2.6), "color": c, "icon": "gem", "blurb": f"A {n.lower()} cut true. It throws the lamplight back with interest."})
FISH = [("blind_cavefish", "Blind cavefish", 14, "#d8d0c8", "A pale fish with no eyes and no worries."), ("glow_eel", "Glow eel", 30, "#7fe0c8", "An eel that lights up like a lantern when it is annoyed."),
        ("pale_perch", "Pale perch", 22, "#e8e0f0", "A ghost-white perch that tastes of cold stone and clean water."), ("moonscale_carp", "Moonscale carp", 90, "#a8c8f0", "A rare carp whose scales shine like little moons. Gem cutters pay well for them.")]
for i, n, v, c, b in FISH: upsert(IT, {"id": i, "name": n, "value": v, "color": c, "blurb": b})
upsert(IT, {"id": "cave_bait", "name": "Cave bait", "value": 4, "color": "#8a7a5a", "blurb": "Sour mushroom paste. Cave fish love it, and so do the cave mice."})
fj = ij["fishing"]
fj["places"] = {"hammerdeep": [{"item": "blind_cavefish", "w": 50}, {"item": "pale_perch", "w": 30, "minLevel": 2}, {"item": "glow_eel", "w": 14, "minLevel": 4}, {"item": "moonscale_carp", "w": 4, "minLevel": 6}, {"item": "old_boot", "w": 6}]}
seam = dict(ij["resources"]["R"]); seam.pop("bonus", None)   # Q: a gem seam, a rock on basalt
seam["bonus"] = [{"place": "hammerdeep", "item": ["rough_amethyst", "rough_amethyst", "rough_emerald", "rough_emerald", "rough_sapphire", "rough_ruby", "rough_diamond"], "chance": 0.3}]
ij["resources"]["Q"] = seam
save("data/items.json", ij)
# ---- gear: pendants cut at the bench
gj = load("data/gear.json")
PEND = [("amethyst", "Amethyst Pendant", "maxHp", 8), ("emerald", "Emerald Pendant", "maxHp", 12), ("sapphire", "Sapphire Pendant", "maxHp", 16), ("ruby", "Ruby Pendant", "damage", 1), ("diamond", "Diamond Pendant", "maxHp", 24)]
for i, n, k, v in PEND:
    upsert(gj["gear"], {"id": i + "_pendant", "name": n, "slot": "neck", "tier": "epic" if i != "diamond" else "super", "color": dict((g[0], g[4]) for g in GEMS)[i], "defense": 2 + (3 if i == "diamond" else 0), "stat": {k: v},
                        "crafted": True, "price": {"amethyst": 60, "emerald": 110, "sapphire": 160, "ruby": 240, "diamond": 400}[i], "source": {"kind": "craft", "hint": "Cut at the Gem Cutters' Hall"}, "blurb": f"A {i} on a thin dwarven chain, cut and set by your own hand. DRAFT."})
upsert(gj["gear"], {"id": "colossus_heartstone", "name": "Colossus Heartstone", "slot": "neck", "tier": "super", "color": "#e0a8ff", "defense": 5, "stat": {"maxHp": 30, "light": 1}, "unique": True,
                    "source": {"kind": "boss", "hint": "The Geode Colossus, in the Gem Vault"}, "blurb": "The amethyst eye of the Geode Colossus, still faintly lit. It lights the path in front of you. DRAFT."})
save("data/gear.json", gj)
# ---- the Gem Cutters' Hall shop, bench and recipes
bj = load("data/businesses.json")
bj["shops"]["gem_cutters_hall"] = {"keeper": "Gilda Deepstone", "greeting": "Rough stone on the bench, a clean saw in your hand, and nobody talks until the cut is done.", "buys": [x for g in GEMS for x in ("rough_" + g[0], "cut_" + g[0])],
                                   "sells": [{"id": "buy_rough_amethyst", "name": "Rough amethyst", "price": 38, "give": {"rough_amethyst": 1}}, {"id": "buy_rough_emerald", "name": "Rough emerald", "price": 70, "give": {"rough_emerald": 1}}]}
bj["shops"]["deep_lake_dock"] = {"keeper": "Rolf Emberstone", "greeting": "Rods for lending, bait for selling, and a pier that has never once been rushed.",
                                 "buys": ["blind_cavefish", "pale_perch", "glow_eel", "moonscale_carp", "mackerel", "snapper"], "sells": [{"id": "buy_cave_bait", "name": "Cave bait", "price": 6, "give": {"cave_bait": 1}}, {"id": "buy_fishing_rod", "name": "Fishing rod", "price": 40, "give": {"fishing_rod": 1}}]}
bj["shops"]["hd_market"]["buys"] = sorted(set(bj["shops"]["hd_market"]["buys"] + ["cut_amethyst", "cut_emerald", "cut_sapphire", "cut_ruby", "cut_diamond"]))
save("data/businesses.json", bj)
rj = load("data/recipes.json")
rj["stations"]["gembench"] = {"name": "Gem Bench", "skill": "gemcutting", "verb": "Cut", "blurb": "A long bench of tiny saws, a lap of wet felt and a bowl of rejected rubies. Gilda Deepstone will check your angle, and say nothing, loudly.", "shops": ["gem_cutters_hall"]}
for i, n, lv, v, c in GEMS:
    upsert(rj["recipes"], {"id": "r_cut_" + i, "station": "gembench", "name": "Cut " + n.lower(), "level": lv, "needs": {"rough_" + i: 1}, "makes": {"cut_" + i: 1}, "xp": 14 + 10 * lv})
for i, n, k, v in PEND:
    lv = {"amethyst": 2, "emerald": 3, "sapphire": 4, "ruby": 5, "diamond": 7}[i]
    upsert(rj["recipes"], {"id": "r_pendant_" + i, "station": "gembench", "name": n, "level": lv, "needs": {"cut_" + i: 1, "iron_bar": 1}, "makes": {}, "gear": i + "_pendant", "xp": 40 + 15 * lv})
save("data/recipes.json", rj)
# ---- the boss
bs = load("data/bosses.json")
upsert(bs["bosses"], {"id": "geode_colossus", "name": "The Geode Colossus", "dungeon": "gem_vault", "since": "v0.25.5", "flag": "vaultCleared", "hp": 760, "damage": 10, "speed": 34, "xp": 1600, "hitMs": 2000, "meleeMult": 0.1, "mechanic": "eye", "art": "geode_colossus", "size": [104, 118],
    "eye": {"kneelMs": 5200, "exposedMult": 1.5, "eyeCdMs": 7000, "slamEvery": 6200, "slamWarn": 900, "slamRadius": 130, "slamDmg": 11, "slamKnock": 90},
    "intro": [["", "The wall of the vault moves. A boulder split open like a geode unfolds on two stone legs, with violet crystal teeth in its belly and one amethyst eye. Your blade will skid off the rock. Aim for the eye."]],
    "defeat": [["", "The Geode Colossus folds in on itself. The amethyst eye drops free and rolls to your feet, still glowing."]],
    "gold": 450, "respawnDays": 7,
    "drops": [{"since": "v0.25.5", "gear": "colossus_heartstone", "once": True}, {"since": "v0.25.5", "item": "rough_sapphire", "n": 2}, {"since": "v0.25.5", "item": "rough_ruby", "n": 1}, {"since": "v0.25.5", "item": "rough_diamond", "n": 1}]})
save("data/bosses.json", bs)
# ---- stages and quests (Gilda teaches, Rolf's dock, Hildra's vault map)
nj = load("data/npcs.json"); N = nj["npcs"]; npc = lambda i: next(n for n in N if n["id"] == i)
def stage(npcid, st):
    n = npc(npcid); L = n.setdefault("stages", []); L[:] = [x for x in L if x.get("set") != st.get("set")]; L.insert(0, st)
D = lambda *a: [list(x) for x in a]
stage("gilda_deepstone", {"if": [], "unless": ["gildaRough"], "atQuest": ["rough_start", 1], "has": {"rough_amethyst": 3}, "take": {"rough_amethyst": 3}, "set": ["gildaRough"], "toast": "Gilda checks your stones", "log": "House {house} brought Gilda Deepstone three rough amethysts",
  "lines": ["Three amethysts, and not one of them has been hit with a hammer. You are either very careful or very lucky. Sit at the bench. I will show you the first cut."]})
stage("hildra_deepstone", {"if": ["gildaFriend"], "unless": ["vaultMapped"], "set": ["vaultMapped"], "toast": "Hildra marks the Gem Vault", "log": "Hildra Deepstone showed House {house} the way to the Gem Vault",
  "lines": ["Gilda says your hands are steady. Then you can have this. The old vault is a passage below the Gem Street spur, south of the cavern. Something in there has been growing for a thousand years. Please do not let it grow any further."]})
stage("rolf_emberstone", {"if": [], "unless": ["rolfCarp"], "atQuest": ["lake_lamp", 1], "has": {"moonscale_carp": 1}, "take": {"moonscale_carp": 1}, "set": ["rolfCarp"], "toast": "Rolf hangs a lantern", "log": "House {house} landed a moonscale carp for Rolf Emberstone",
  "lines": ["A moonscale carp. I have seen two in forty years and I caught neither. I will hang the lantern at the end of the pier tonight, and the lake will glow. Thank you."]})
npc("gilda_deepstone")["quest"] = "rough_start"; npc("rolf_emberstone")["quest"] = "lake_lamp"
save("data/npcs.json", nj)
qj = load("data/quests.json")
upsert(qj["quests"], {"id": "rough_start", "title": "Rough Start", "giver": "gilda_deepstone", "kind": "chain", "appearsWhen": [{"type": "flag", "id": "hammerdeepOpen"}], "hint": "Gilda Deepstone will teach gem cutting for three rough amethysts.",
  "done": D(("Gilda", "The bench is yours whenever the hall is open. Mind the felt.")),
  "steps": [{"text": "Hear Gilda Deepstone out.", "dialog": D(("Gilda", "Every apprentice starts with amethyst. It is forgiving, and it is purple, which helps morale."), ("Gilda", "Mine a stone seam in Hammerdeep with a pick. Rough gems come out of the rock sometimes. Bring me three amethysts."))},
            {"text": "Bring Gilda Deepstone three rough amethysts.", "wait": {"flag": "gildaRough"}, "mapTargets": [{"npc": "gilda_deepstone"}], "again": D(("Gilda", "Three rough amethysts. Swing a pick at the stone seams in the cavern."))},
            {"text": "Hear Gilda's thanks.", "dialog": D(("Gilda", "Welcome to the bench. Take this for your first saw blade, and for the second one, which you will break."))}],
  "reward": {"gold": 400, "flags": {"gildaFriend": True}}})
upsert(qj["quests"], {"id": "lake_lamp", "title": "A Lantern for the Lake", "giver": "rolf_emberstone", "kind": "chain", "appearsWhen": [{"type": "flag", "id": "hammerdeepOpen"}], "hint": "Rolf Emberstone wants a moonscale carp to light the end of the pier.",
  "done": D(("Rolf", "The lantern is lit. The water has gone silver. I may sit here until morning, whenever that is.")),
  "steps": [{"text": "Hear Rolf Emberstone out.", "dialog": D(("Rolf", "The old dock keepers say the lake keeps one fish that shines like a moon. I do not need to catch it, I only want to see it."), ("Rolf", "Take a rod and cave bait out on the pier. Level six fishing, or luck."))},
            {"text": "Bring Rolf Emberstone a moonscale carp.", "wait": {"flag": "rolfCarp"}, "mapTargets": [{"npc": "rolf_emberstone"}], "again": D(("Rolf", "A moonscale carp, from the deep lake. Rod and cave bait, off the end of the pier."))},
            {"text": "Hear Rolf's thanks.", "dialog": D(("Rolf", "Look at that. Take the pier lantern for your house. It is a little silver, a little blue, and entirely yours."))}],
  "reward": {"gold": 500, "flags": {"rolfFriend": True}}})
save("data/quests.json", qj)
# ---- deeds
cj = load("data/crest.json")
for d in [{"id": "depths:vault", "name": "Heart of the Vault", "icon": "hammer", "description": "Defeat the Geode Colossus in the Gem Vault.", "when": {"type": "flag", "id": "vaultCleared"}},
          {"id": "depths:cutter", "name": "A Steady Hand", "icon": "hammer", "description": "Reach gem cutting level 5.", "when": {"type": "skill", "skill": "gemcutting", "level": 5}},
          {"id": "depths:lake", "name": "Moon on the Water", "icon": "hammer", "description": "Land a moonscale carp for Rolf Emberstone.", "when": {"type": "flag", "id": "rolfFriend"}}]: upsert(cj["deeds"], d)
save("data/crest.json", cj)
print("depths: skill, 10 gems, 5 pendants, 4 fish, boss, 2 quests, 3 deeds")
