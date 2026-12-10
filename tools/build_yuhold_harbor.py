#!/usr/bin/env python3
"""v0.26.8 Yuhold Harbor (DRAFT): shop data for the Cliffside Fish Market. The buildings and the inlet are in tools/build_world.py.
Idempotent. Writes data/businesses.json. The keeper is unnamed (no new characters). Player-facing text: conversational, no em dashes."""
import json, pathlib
R = pathlib.Path(__file__).resolve().parent.parent
def load(p): return json.loads((R / p).read_text())
bj = load("data/businesses.json"); SH = bj["shops"]
items = {i["id"]: i for i in load("data/items.json")["items"]}
def sells(*ids): return [{"id": "buy_" + i, "name": items[i]["name"], "price": max(2, round(items[i]["value"] * 1.4)), "give": {i: 1}} for i in ids]
SH["yh_fishmarket"] = {"keeper": "The fishmonger (DRAFT)", "greeting": "Fresh off the pier. Rods are lent for a few coins, and anything you catch, I will buy.",
  "buys": ["mackerel", "snapper", "blind_cavefish", "pale_perch", "glow_eel", "moonscale_carp"],
  "sells": [{"id": "buy_fishing_rod", "name": "Fishing rod", "price": 40, "give": {"fishing_rod": 1}}] + sells("mackerel", "snapper"), "proposed": True}
(R / "data/businesses.json").write_text(json.dumps(bj, indent=1, ensure_ascii=False) + "\n")
print("yuhold harbor: 1 shop")
