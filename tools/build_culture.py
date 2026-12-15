#!/usr/bin/env python3
"""v0.38.25 Cultural estate activities (DRAFT): adds one keepsake item per home to data/items.json from data/culture.json. The activity itself is a feature of each
interior (tools/build_estate_interiors.py reads culture.json too). Idempotent. Lines are DRAFT."""
import json, pathlib
R = pathlib.Path(__file__).resolve().parent.parent
C = json.loads((R / "data/culture.json").read_text()); I = json.loads((R / "data/items.json").read_text())
I["items"] = [x for x in I["items"] if not x["id"].startswith("ks_")]
for k, a in C["activities"].items():
    K = a["keepsake"]; I["items"].append({"id": K["id"], "name": K["name"], "value": 0, "color": "#e8c870", "quest": True, "icon": "gem", "cat": "keepsake", "blurb": K["blurb"]})
(R / "data/items.json").write_text(json.dumps(I, indent=1, ensure_ascii=False) + "\n")
print(len(C["activities"]), "keepsakes")
