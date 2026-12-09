#!/usr/bin/env python3
"""v0.24.7: points the desert creatures at their hand-drawn paper-cut art (js/desertart.js).
Idempotent. Sets "art", size, px, face in data/sprites.json; the code draws the frames, so no recipes are needed."""
import json, pathlib
p = pathlib.Path(__file__).resolve().parent.parent / "data" / "sprites.json"
S = json.loads(p.read_text())
A, M = S["animals"], S["mobs"]
animals = {  # id: size in px (horses and camels vary by build, cats are as large as they are in life)
    "horse_dromedary": 72, "horse_bactrian": 68, "horse_przewalski": 54, "horse_mongolian": 50, "horse_andalusian": 62, "horse_friesian": 66,
    "horse_lipizzaner": 60, "horse_shire": 78, "horse_criollo": 56, "horse_paso_fino": 56, "horse_peruvian_paso": 60, "horse_mangalarga": 62,
    "cat_cheetah": 56, "cat_cheetah_teen": 42, "cat_lion_male": 80, "cat_lion_female": 66, "cat_leopard": 54, "cat_leopard_teen": 40,
    "cat_serval": 44, "cat_serval_teen": 33, "cat_caracal": 38, "cat_caracal_teen": 29, "cat_sand_cat": 30, "cat_golden_cat": 46,
    "galah_cockatoo": 22, "sahara_frog": 16, "gazelle": 46, "fennec_fox": 32, "horned_viper": 24, "ibex_male": 46, "ibex_female": 40, "ibex_kid": 24,
}
mobs = {"death_worm": 104, "gobi_bear": 92, "dune_wraith": 88, "saxaul_treant": 100, "snow_leopard": 38, "bone_vulture": 36, "argali_ram": 36, "sand_stalker": 34,
        "saiga_antelope": 32, "dune_viper": 20, "shadow_cat": 22, "sand_jerboa": 20}   # bosses towering, elites mid-size, commons small
for table, ids in ((A, animals), (M, mobs)):
    for i, size in ids.items():
        e = table.get(i, {}); e.pop("recipe", None); e.update({"art": i, "size": size, "px": 96, "face": -1}); table[i] = e
p.write_text(json.dumps(S, indent=1, ensure_ascii=False) + "\n")
print("desert art:", len(animals), "animals and horses,", len(mobs), "mobs")
