#!/usr/bin/env python3
"""v0.28.5 Island land mobs (DRAFT): four creatures for Maravel's beaches, groves and shallows. Idempotent.
Concepts came from Nate's Maldives mob list. Spawns are in tools/build_world.py, art in js/textures.js (makeSeaMobs).
Player-facing text: conversational, no em dashes."""
import json, pathlib
R = pathlib.Path(__file__).resolve().parent.parent
ij = json.loads((R / "data/items.json").read_text()); IT, EN = ij["items"], ij["enemies"]
def upsert(lst, o):
    for i, x in enumerate(lst):
        if x["id"] == o["id"]: lst[i] = o; return
    lst.append(o)
for i, n, v, c, b in [("coco_husk", "Coconut husk", 14, "#8a6a42", "A tough brown husk, good for rope and for scrubbing decks."),
                      ("eclipse_wing", "Eclipse wing", 26, "#5a4a78", "A velvety wing that is dark in the middle and bright at the edge, like a moon mid-eclipse."),
                      ("mirage_plume", "Mirage plume", 30, "#9ac8d8", "A long grey-blue feather. It looks a little further away than it is."),
                      ("cinder_tail", "Cinder tail", 18, "#c8602a", "A skink tail that still glows faintly. It grows back, so nobody minds.")]:
    upsert(IT, {"id": i, "name": n, "value": v, "color": c, "blurb": b})
COMMON = {"every": 10, "table": [{"kind": "ok", "w": 90}, {"kind": "epic", "w": 10}]}
ELITE = {"every": 4, "table": [{"kind": "ok", "w": 25}, {"kind": "epic", "w": 70}, {"kind": "super", "w": 5}]}
base = {"cutout": True, "desert": True}   # desert: spawn only while you are near the rect (shared with the Reach and Magma mobs)
EN["coco_crab"] = {**base, "name": "Coco Crab", "sprite": "sm_coco_crab", "scale": 0.6, "tier": "common", "hp": 16, "damage": 4, "speed": 34, "xp": 40, "aggro": 0, "hitMs": 1300, "drops": COMMON, "drop": "coco_husk", "dropChance": 0.6,
  "ambush": {"trigger": 80, "hideBeyond": 240}, "lunge": {"range": 80, "windup": 260, "ms": 320, "mult": 3, "cd": 3200}, "hours": [6, 19],
  "tip": "A Coco Crab. It buries itself in the sand by day and pinches whatever walks past. Watch for the little claws before you step."}
EN["eclipse_fox_bat"] = {**base, "name": "Eclipse Fox Bat", "sprite": "sm_eclipse_fox_bat", "scale": 0.62, "tier": "epic", "hp": 14, "damage": 3, "speed": 86, "xp": 90, "aggro": 220, "hitMs": 1000, "drops": ELITE, "drop": "eclipse_wing", "dropChance": 0.7,
  "erratic": 0.9, "drain": 2, "hours": [19, 5], "tip": "An Eclipse Fox Bat. It only flies after dark, swoops in a zigzag and nips at your mana. Keep your back to a wall."}
EN["mirage_heron"] = {**base, "name": "Mirage Heron", "sprite": "sm_mirage_heron", "scale": 0.66, "tier": "epic", "hp": 26, "damage": 5, "speed": 42, "xp": 110, "aggro": 250, "hitMs": 1500, "drops": ELITE, "drop": "mirage_plume", "dropChance": 0.8,
  "erratic": 0.4, "spit": {"range": 250, "keep": 170, "every": 2400, "speed": 150, "damage": 4, "ttl": 1700}, "hours": [17, 9],
  "tip": "A Mirage Heron. It waits in the shallows at dawn and dusk and spits jets of water from a distance. Close the gap and it loses its nerve."}
EN["cinder_skink"] = {**base, "name": "Cinder Skink", "sprite": "sm_cinder_skink", "scale": 0.55, "tier": "common", "hp": 11, "damage": 3, "speed": 64, "xp": 36, "aggro": 150, "hitMs": 1100, "drops": COMMON, "drop": "cinder_tail", "dropChance": 0.6,
  "erratic": 0.7, "lunge": {"range": 90, "windup": 200, "ms": 300, "mult": 3, "cd": 2800}, "hours": [7, 18],
  "tip": "A Cinder Skink. It basks on warm stones and darts away when you get close. Quick hands and a short blade work best."}
(R / "data/items.json").write_text(json.dumps(ij, indent=1, ensure_ascii=False) + "\n")
print("island mobs: 4, items: 4")
