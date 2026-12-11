#!/usr/bin/env python3
"""v0.27.5 Deep-water sea mobs (DRAFT): six creatures for the open water around Maravel. Idempotent.
Concepts came from Nate's Maldives mob list. Spawns are in tools/build_world.py, art in js/textures.js (makeSeaMobs).
Player-facing text: conversational, no em dashes."""
import json, pathlib
R = pathlib.Path(__file__).resolve().parent.parent
it = json.loads((R / "data/items.json").read_text()); E = it["enemies"]
def drops(every, ok, epic, sup=0): return {"every": every, "table": [t for t in ({"kind": "ok", "w": ok}, {"kind": "epic", "w": epic}, {"kind": "super", "w": sup}) if t["w"]]}
base = {"cutout": True, "sea": True, "tier": "epic"}
E["rift_hammerhead"] = {**base, "name": "Rift Hammerhead", "sprite": "sm_rift_hammerhead", "scale": 0.7, "hp": 34, "damage": 12, "speed": 54, "xp": 160, "aggro": 190, "hitMs": 1700, "stun": 800, "drops": drops(4, 60, 36, 4),
  "tip": "A Rift Hammerhead. It slams with its whole head and the blow rings your skull for a moment. Keep moving and strike from the side."}
E["vortex_barracuda"] = {**base, "name": "Vortex Barracuda", "sprite": "sm_vortex_barracuda", "scale": 0.65, "hp": 22, "damage": 8, "speed": 82, "xp": 130, "aggro": 250, "hitMs": 900, "drops": drops(4, 65, 33, 2),
  "tip": "A Vortex Barracuda. It is the fastest thing in these waters and it bites often, but it does not take much to put down."}
E["cold_manta"] = {**base, "name": "Cold Manta", "sprite": "sm_cold_manta", "scale": 0.7, "hp": 28, "damage": 8, "speed": 50, "xp": 140, "aggro": 210, "hitMs": 1500, "chill": 3000, "drops": drops(4, 60, 36, 4),
  "tip": "A Cold Manta. Its touch chills you and slows your boat for a few seconds."}
E["aegis_sea_turtle"] = {**base, "name": "Aegis Sea Turtle", "sprite": "sm_aegis_sea_turtle", "scale": 0.7, "hp": 70, "damage": 4, "speed": 22, "xp": 90, "aggro": 0, "neutral": True, "cause": "turtle", "hitMs": 1800,
  "drops": drops(1, 35, 45, 20), "tip": "An Aegis Sea Turtle. It carries a shell like a shield and ignores you unless you hit it. A hit one is worth the effort, and so is leaving it alone."}
E["topaz_octopus"] = {**base, "name": "Topaz Octopus", "sprite": "sm_topaz_octopus", "scale": 0.65, "hp": 30, "damage": 6, "speed": 40, "xp": 150, "aggro": 170, "hitMs": 1400, "poison": 2, "drops": drops(4, 55, 40, 5),
  "tip": "A Topaz Octopus. Its ink is poison and it drifts just beyond reach. Wait for it to come in."}
E["abyssal_eel"] = {**base, "name": "Abyssal Eel", "sprite": "sm_abyssal_eel", "scale": 0.7, "hp": 26, "damage": 14, "speed": 62, "xp": 180, "aggro": 200, "hitMs": 1400, "drain": 4, "hours": [18, 8], "drops": drops(4, 55, 40, 5),
  "tip": "An Abyssal Eel. It only surfaces after dark, and its bite drains your mana along with your health."}
(R / "data/items.json").write_text(json.dumps(it, indent=1, ensure_ascii=False) + "\n")
print("deep sea: 6 mobs")
