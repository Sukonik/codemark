#!/usr/bin/env python3
"""v0.24.5: paper-cut recipes for the desert wildlife and the twelve Gobi mobs.
Clones existing Sprite Studio v6 recipes in data/sprites.json (animals and mobs) and recolors them.
Idempotent: safe to run again. Edit this file, not the output."""
import json, zlib, pathlib
root = pathlib.Path(__file__).resolve().parent.parent
p = root / "data" / "sprites.json"
S = json.loads(p.read_text())
A, M = S["animals"], S["mobs"]

def clone(src, vid, name, primary, accent, **over):
    r = json.loads(json.dumps(src["recipe"]))
    r.update({"variant": over.pop("newvar", None) or r["variant"], "name": name, "primary": primary, "accent": accent, "seed": zlib.crc32(vid.encode())})
    for k in ("build", "horns", "wings", "tail", "armor", "element", "rank", "eyes"):
        if k in over: r[k] = over.pop(k)
    r["preset"]["preset_name"] = "base_combatant_desert_" + vid   # the engine draws by variant, so a clone keeps its source variant (cats are the exception: new breeds live in cats.js)
    out = {"recipe": r, "size": over.get("size", src["size"]), "px": src["px"], "face": src.get("face", -1)}
    return out

NPC = 42   # an NPC is 42 px tall: 200% = 84, 60% = 25, 50% = 21, 30% = 13
animals = {  # huntable and harmless desert animals (data/animals.json)
    "galah_cockatoo": clone(A["hen"], "galah_cockatoo", "Galah Cockatoo", "#e8a0b0", "#b8b8c0", size=22),
    "sahara_frog": clone(A["rabbit"], "sahara_frog", "Sahara Frog", "#7a9a4a", "#d8d890", size=16),
    "gazelle": clone(A["deer"], "gazelle", "Gazelle", "#c8955a", "#f4ecd8", size=46),
    "fennec_fox": clone(A["fox"], "fennec_fox", "Fennec Fox", "#e8c890", "#f8f0e0", size=32),
    "horned_viper": clone(M["sea_serpent"], "horned_viper", "Horned Viper", "#c8a868", "#6a4a2a", size=24, horns="small"),
    "ibex_male": clone(A["goat"], "ibex_male", "Nubian Ibex (male)", "#a8845a", "#3a2a22", size=46, horns="large", build="massive"),
    "ibex_female": clone(A["goat"], "ibex_female", "Nubian Ibex (female)", "#b8946a", "#4a3a2e", size=40, horns="small"),
    "ibex_kid": clone(A["goat"], "ibex_kid", "Nubian Ibex (kid)", "#c8a478", "#5a4a3a", size=24, build="lean"),
}
mobs = {  # the twelve Gobi mobs, sized as a share of an NPC (data/items.json enemies)
    "death_worm": clone(M["sea_serpent"], "death_worm", "Death Worm", "#b86a4a", "#e8d090", size=round(NPC * 2), element="poison", rank="boss"),
    "gobi_bear": clone(M["black_bear"], "gobi_bear", "Gobi Bear", "#7a6a5a", "#d8c8a8", size=round(NPC * 2), rank="boss", build="massive"),
    "snow_leopard": clone(M["saber_cat"], "snow_leopard", "Snow Leopard", "#e8ecf0", "#6a7a8a", size=round(NPC * .6), rank="elite"),
    "saiga_antelope": clone(A["deer"], "saiga_antelope", "Saiga Antelope", "#c8b898", "#8a7a5a", size=round(NPC * .6)),
    "bone_vulture": clone(A["eagle_steppe"], "bone_vulture", "Bone Vulture", "#d8d0b8", "#5a4a3a", size=round(NPC * .6), rank="elite", armor="plated"),
    "dune_viper": clone(M["sea_serpent"], "dune_viper", "Dune Viper", "#d8c088", "#7a5a2a", size=round(NPC * .3), element="poison"),
    "shadow_cat": clone(A["cat_savannah"], "shadow_cat", "Shadow Cat", "#4a4a52", "#9a9aa8", size=round(NPC * .3)),
    "argali_ram": clone(A["goat"], "argali_ram", "Argali Ram", "#a89878", "#e8e0c8", size=round(NPC * .6), rank="elite", horns="large", build="massive"),
    "sand_jerboa": clone(A["rabbit"], "sand_jerboa", "Sand Jerboa", "#d8b078", "#f4e8d0", size=round(NPC * .3)),
    "dune_wraith": clone(M["evil_pixy"], "dune_wraith", "Dune Wraith", "#d8c8a0", "#9ab8d8", size=round(NPC * 2), rank="boss", element="wind"),
    "saxaul_treant": clone(M["vine_lurker"], "saxaul_treant", "Saxaul Treant", "#7a6a3a", "#c8b058", size=round(NPC * 2), rank="boss", element="lightning"),
    "sand_stalker": clone(M["velociraptor"], "sand_stalker", "Sand Stalker", "#c8a068", "#8a5a3a", size=round(NPC * .5), rank="elite"),
}
cats = {  # v0.24.6 the desert cats: (breed id) -> recolors of the savannah cat, sized adult and teen
    "cat_cheetah": clone(A["cat_savannah"], "cat_cheetah", "Cheetah", "#e2b868", "#3a2a1a", size=40, build="lean", newvar="cat_cheetah"),
    "cat_cheetah_teen": clone(A["cat_savannah"], "cat_cheetah_teen", "Cheetah (teen)", "#e8c27a", "#3a2a1a", size=30, build="lean", newvar="cat_cheetah_teen"),
    "cat_lion_male": clone(A["cat_maine_coon"], "cat_lion_male", "African Lion (male)", "#c8964e", "#5a3a1a", size=58, build="massive", newvar="cat_lion_male"),
    "cat_lion_female": clone(A["cat_maine_coon"], "cat_lion_female", "African Lion (female)", "#d4a862", "#6a4a2a", size=48, newvar="cat_lion_female"),
    "cat_leopard": clone(A["cat_savannah"], "cat_leopard", "African Leopard", "#d8a850", "#2a1e14", size=42, newvar="cat_leopard"),
    "cat_leopard_teen": clone(A["cat_savannah"], "cat_leopard_teen", "African Leopard (teen)", "#dcb060", "#2a1e14", size=32, newvar="cat_leopard_teen"),
    "cat_serval": clone(A["cat_savannah"], "cat_serval", "Serval", "#d8b068", "#2a2018", size=36, build="lean", newvar="cat_serval"),
    "cat_serval_teen": clone(A["cat_savannah"], "cat_serval_teen", "Serval (teen)", "#dcb874", "#2a2018", size=28, build="lean", newvar="cat_serval_teen"),
    "cat_caracal": clone(A["cat_abyssinian"], "cat_caracal", "Caracal", "#b8744a", "#1a1410", size=32, build="lean", newvar="cat_caracal"),
    "cat_caracal_teen": clone(A["cat_abyssinian"], "cat_caracal_teen", "Caracal (teen)", "#c0805a", "#1a1410", size=25, build="lean", newvar="cat_caracal_teen"),
    "cat_sand_cat": clone(A["cat_abyssinian"], "cat_sand_cat", "Sand Cat", "#e8d4a8", "#a88a5a", size=20, newvar="cat_sand_cat"),
    "cat_golden_cat": clone(A["cat_abyssinian"], "cat_golden_cat", "African Golden Cat", "#d09a3a", "#7a4a1a", size=34, element="light", newvar="cat_golden_cat"),
}
A.update(animals); M.update(mobs); A.update(cats)
p.write_text(json.dumps(S, indent=1, ensure_ascii=False) + "\n")
print("desert sprites:", len(animals), "animals,", len(mobs), "mobs,", len(cats), "cats")
