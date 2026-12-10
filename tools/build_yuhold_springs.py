#!/usr/bin/env python3
"""v0.26.7 Yuhold Springs (DRAFT): shop data for the Cinder Steam Baths, the Black Sand Garden and the Ember Tea Pavilion. The buildings are in tools/build_world.py.
Idempotent. Writes data/businesses.json. Keepers are unnamed (no new characters). Player-facing text: conversational, no em dashes."""
import json, pathlib
R = pathlib.Path(__file__).resolve().parent.parent
def load(p): return json.loads((R / p).read_text())
bj = load("data/businesses.json"); SH = bj["shops"]
V = {i["id"]: i["value"] for i in load("data/items.json")["items"]}
def name(i): return next(x["name"] for x in load("data/items.json")["items"] if x["id"] == i)
def sells(*ids): return [{"id": "buy_" + i, "name": name(i), "price": max(2, round(V[i] * 1.4)), "give": {i: 1}} for i in ids]
SH["yh_baths"] = {"keeper": "The bathhouse keeper (DRAFT)", "greeting": "The mountain heats it, I only keep it tidy. Towels by the door, and please rinse first.", "buys": ["green_tea", "honey_tea"], "sells": sells("green_tea"),
  "rooms": [{"id": "rest", "name": "A basalt bench by the steam", "kind": "rest", "fee": 2, "blurb": "Rest an hour and heal fully."},
            {"id": "bath", "name": "The ember-warmed basin", "kind": "bath", "fee": 6, "blurb": "A long soak with the glow on the water. Restores your mana."},
            {"id": "night", "name": "A warm-floored guest room", "kind": "night", "fee": 8, "after": 18, "blurb": "Sleep until 6 am on a floor the mountain keeps warm. Open after 6 pm."}], "proposed": True}
SH["yh_garden"] = {"keeper": "The garden keeper (DRAFT)", "greeting": "Sit anywhere that is not the sand. The stones will do the rest.", "buys": [], "sells": [],
  "rooms": [{"id": "sit", "name": "Sit among the stones", "kind": "bath", "fee": 3, "blurb": "Watch the sand ripple in the lava glow until your head clears. Restores your mana."}], "proposed": True}
SH["yh_teahouse"] = {"keeper": "The tea pavilion keeper (DRAFT)", "greeting": "Hot tea, warm floor. The kettle has never once gone cold, and I have stopped asking why.", "buys": ["tea_leaves", "honey", "green_tea"], "sells": sells("honey_tea", "green_tea", "tea_leaves"), "proposed": True}
(R / "data/businesses.json").write_text(json.dumps(bj, indent=1, ensure_ascii=False) + "\n")
print("yuhold springs: 3 shops")
