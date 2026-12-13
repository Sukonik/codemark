#!/usr/bin/env python3
"""v0.36.15: forges sell the ranged pack. Data only (data/weapons.json "rack"). Every line is DRAFT until Nate reviews it.
Run any time after tools/build_ranged_pack.py. Idempotent."""
import json
p = "data/weapons.json"; d = json.load(open(p))
d["rack"] = {"title": "Marksman's Rack", "size": 5,
  "weights": {"common": 50, "uncommon": 30, "rare": 15, "epic": 5},
  "prices": {"common": 160, "uncommon": 420, "rare": 1100, "epic": 3200},
  "closed": "The smith has a rack of throwing and shooting gear, but nobody here knows what to do with it yet. Once you have found Yuhold, they will stock it.",
  "note": "Stock changes every day and legendary pieces are never sold, only found. Power comes from the weapon, never the price.",
  "empty": "You own everything on today's rack. Come back tomorrow."}
open(p, "w").write(json.dumps(d, indent=1, ensure_ascii=False) + "\n")
print("rack ok")
