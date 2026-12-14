#!/usr/bin/env python3
"""v0.38.1 The Bush Wilds (DRAFT): adapted and mutated mobs for Kingdom 7. Idempotent. Data only: items.json adaptations.regions.
Kingdom 7 doubles how often creatures adapt, the Bush Wilds mutate most (mostly dual and exceptional), and Alex's towns are calmer.
Run any time before tools/build_world.py (the extra Bush Wilds spawns are in build_world.py). Lore is DRAFT until Nate reviews it."""
import json, pathlib
R = pathlib.Path(__file__).resolve().parent.parent
p = R / "data" / "items.json"; j = json.loads(p.read_text()); A = j["adaptations"]
_old = A.get("regions", {})
A["regions"] = {
  "_doc": "v0.38.1. Per-place adaptation rules, keyed by place id. mult scales the base chance; chance sets it outright; weights replace class weights (adapted, advanced, dual, exceptional). Kingdom 7 doubles the base chance. The Bush Wilds mutate most. Alex's towns are calmer.",
  "unlit_road": {"mult": 2},
  "oriomark": {"mult": 2},
  "oriomark_coast": {"mult": 2},
  "oriomark_lair": {"mult": 2},
  "bush_wilds": {"chance": 0.85, "weights": {"adapted": 10, "advanced": 25, "dual": 30, "exceptional": 35}, "label": "Mutated"},
  "redshore": {"mult": 0.5}, "bluepier": {"mult": 0.5}, "ironbark": {"mult": 0.5}, "wattle": {"mult": 0.5}}
for _k, _v in _old.items(): A["regions"].setdefault(_k, _v)   # keep regions other builders added (the Red Heart)
p.write_text(json.dumps(j, indent=1, ensure_ascii=False) + "\n")
print("regions:", len(A["regions"]) - 1)
