#!/usr/bin/env python3
"""v0.24.7: points the desert creatures at their hand-drawn paper-cut art (js/desertart.js).
Idempotent. Sets "art", size, px, face in data/sprites.json; the code draws the frames, so no recipes are needed."""
import json, pathlib
p = pathlib.Path(__file__).resolve().parent.parent / "data" / "sprites.json"
S = json.loads(p.read_text())
A, M = S["animals"], S["mobs"]
animals = {  # id: size in px (horses and camels vary by build, cats are as large as they are in life)
    "horse_dromedary": 66, "horse_bactrian": 62, "horse_przewalski": 54, "horse_mongolian": 50, "horse_andalusian": 62, "horse_friesian": 66,
    "horse_lipizzaner": 60, "horse_shire": 64, "horse_criollo": 56, "horse_paso_fino": 56, "horse_peruvian_paso": 60, "horse_mangalarga": 62,
    "cat_cheetah": 56, "cat_cheetah_teen": 42, "cat_lion_male": 72, "cat_lion_female": 60, "cat_leopard": 56, "cat_leopard_teen": 44, "cat_panther": 52,
    "cat_serval": 44, "cat_serval_teen": 38, "cat_caracal": 38, "cat_caracal_teen": 34, "cat_sand_cat": 34, "cat_golden_cat": 46,
    "galah_cockatoo": 22, "sahara_frog": 16, "gazelle": 46, "fennec_fox": 32, "horned_viper": 24, "ibex_male": 46, "ibex_female": 40, "ibex_kid": 24,
}
# Mob sizes are set by what the player sees (tools/art_bounds.json, from tools/measure_art.mjs), one size per row.
# An NPC is 42 px: bosses draw at 180% (76), elites at 80% (34), commons at 60% (25). Tall figures use their height, the rest their longest side.
ROWS = {"boss": (76, ["death_worm", "gobi_bear", "dune_wraith", "saxaul_treant", "cinder_wyrm", "slag_golem"]),
        "elite": (34, ["snow_leopard", "bone_vulture", "argali_ram", "sand_stalker", "magma_hound", "basalt_bear", "ember_ram"]),
        "common": (25, ["saiga_antelope", "dune_viper", "shadow_cat", "sand_jerboa", "magma_snake", "ember_goat", "ash_weasel"])}
TALL = {"death_worm", "dune_wraith", "saxaul_treant", "cinder_wyrm", "slag_golem"}
bounds = json.loads((p.parent.parent / "tools" / "art_bounds.json").read_text()) if (p.parent.parent / "tools" / "art_bounds.json").exists() else {}
mobs = {}
for target, ids in ROWS.values():
    for i in ids:
        b = bounds.get(i); m = (b["h"] if i in TALL else max(b["w"], b["h"])) if b else 60
        mobs[i] = round(target * 96 / m)
for table, ids in ((A, animals), (M, mobs)):
    for i, size in ids.items():
        e = table.get(i, {}); e.pop("recipe", None); e.update({"art": i, "size": size, "px": 96, "face": -1}); table[i] = e
p.write_text(json.dumps(S, indent=1, ensure_ascii=False) + "\n")
print("desert art:", len(animals), "animals and horses,", len(mobs), "mobs")
