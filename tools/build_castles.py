#!/usr/bin/env python3
"""v0.26.10 Castles (DRAFT): two new buildable castles in Yuhold (the Cinder Keep and the Tide Gate Castle) and the castle household
(castle-only upgrades). The Abandoned Sea Castle already exists (v0.25.1); finishing any castle now brings the Horse Stable and a dog.
Idempotent. Writes data/land.json. Sellers are existing registry names; no new characters. Player-facing text: conversational, no em dashes."""
import json, pathlib
R = pathlib.Path(__file__).resolve().parent.parent
lj = json.loads((R / "data/land.json").read_text())
def upsert(lst, o):
    for i, x in enumerate(lst):
        if x["id"] == o["id"]: lst[i] = o; return
    lst.append(o)
upsert(lj["plots"], {"id": "yh_cinder_keep", "name": "The Cinder Keep Grounds", "place": "yuhold", "rect": [170, 556, 12, 6], "size": "castle", "unique": True, "price": 14000, "seller": "Haldor Yun",
  "blurb": "A broad basalt shelf on the south bank of the magma river. Haldor Yun says a keep should be built where the heat keeps the walls dry, and he has the plans in a drawer."})
upsert(lj["plots"], {"id": "yh_tide_gate", "name": "The Tide Gate Grounds", "place": "yuhold", "rect": [235, 567, 11, 6], "size": "castle", "unique": True, "price": 16000, "seller": "Mei Yun",
  "blurb": "A flat of rock beside the harbor quay, with the sea wall already half drawn on Mei Yun's table. Whoever builds here guards the only gate the sea has into Yuhold."})
upsert(lj["blueprints"], {"id": "cinder_keep", "name": "Cinder Keep", "sizes": ["castle"], "level": 3, "roof": "#7a3a2a", "site": "yh_cinder_keep", "castle": True,
  "blurb": "A basalt keep with a lava-glass tower and a banner that never droops in the updraft. Rest and sleep here, and shelter people you have rescued. A Horse Stable and a kennel stand on the grounds.",
  "stages": [{"name": "Basalt footings", "needs": {"stone": 24, "logs": 8}, "xp": 90, "minutes": 180}, {"name": "Curtain walls", "needs": {"stone": 36, "plank": 12}, "xp": 130, "minutes": 240},
             {"name": "The glass tower", "needs": {"stone": 20, "plank": 16, "ore": 10}, "xp": 160, "minutes": 270}, {"name": "Gate and banner", "needs": {"plank": 18, "ore": 12, "logs": 8}, "xp": 180, "minutes": 240}]})
upsert(lj["blueprints"], {"id": "tide_gate_castle", "name": "Tide Gate Castle", "sizes": ["castle"], "level": 3, "roof": "#4a6a8a", "site": "yh_tide_gate", "castle": True,
  "blurb": "A sea-gate castle with a harbor chain, a lantern tower and a wall that faces the water. Rest and sleep here, and shelter people you have rescued. A Horse Stable and a kennel stand on the grounds.",
  "stages": [{"name": "Sea wall", "needs": {"stone": 30, "logs": 10}, "xp": 100, "minutes": 210}, {"name": "Gatehouse", "needs": {"stone": 26, "plank": 14}, "xp": 130, "minutes": 240},
             {"name": "Lantern tower", "needs": {"stone": 18, "plank": 14, "ore": 8}, "xp": 150, "minutes": 240}, {"name": "Chain and roof", "needs": {"plank": 18, "ore": 12, "logs": 8}, "xp": 170, "minutes": 240}]})
upsert(lj["upgrades"], {"id": "castle_kitchen", "name": "Castle Kitchen", "level": 3, "price": 400, "castle": True, "needs": {"stone": 8, "plank": 6}, "gives": {"bread": 3}, "blurb": "A long kitchen with a chimney you could stand in. Three loaves of bread are on the table every morning."})
upsert(lj["upgrades"], {"id": "great_hall", "name": "Great Hall", "level": 4, "price": 800, "castle": True, "needs": {"plank": 12, "stone": 12}, "income": 35, "blurb": "A hall with a long table and a banner for every friend. Guests and petitioners leave 35 gold in gifts every morning."})
upsert(lj["upgrades"], {"id": "garrison", "name": "Garrison Barracks", "level": 5, "price": 1200, "castle": True, "needs": {"stone": 16, "plank": 12, "ore": 6}, "income": 25, "guard": True, "blurb": "Quarters for a small garrison. Keeps trouble away, clears damage each dawn and earns 25 gold in tolls."})
lj["upgradeNote"] = lj.get("upgradeNote", "") + " Castles also have room for the Castle Kitchen, the Great Hall and the Garrison Barracks (v0.26.10)."
(R / "data/land.json").write_text(json.dumps(lj, indent=1, ensure_ascii=False) + "\n")
print("castles: 2 plots, 2 blueprints, 3 castle upgrades")
