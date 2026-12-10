#!/usr/bin/env python3
"""v0.27.3 Sailing out of Yuhold Harbor (DRAFT): three sea mobs and the harbor ferry fare. Idempotent.
Docks, the sea lane and the spawns are in tools/build_world.py. Player-facing text: conversational, no em dashes."""
import json, pathlib
R = pathlib.Path(__file__).resolve().parent.parent
def load(p): return json.loads((R / p).read_text())
def save(p, d): (R / p).write_text(json.dumps(d, indent=1, ensure_ascii=False) + "\n")
it = load("data/items.json"); E = it["enemies"]
# Damage is a multiple of the slime's 2: the jelly stings at 2x and stuns, the triggerfish zaps hard and the shock rebounds onto companions.
E["phantom_jelly"] = {"like": "slime", "name": "Phantom Jelly", "sprite": "sm_phantom_jelly", "cutout": True, "scale": 0.6, "sea": True, "hp": 12, "damage": 4, "speed": 40, "xp": 60, "aggro": 130, "hitMs": 1500,
  "stun": 1400, "phase": True, "dropChance": 0.4, "tier": "epic"}
E["bolt_triggerfish"] = {"like": "slime", "name": "Bolt Triggerfish", "sprite": "sm_bolt_triggerfish", "cutout": True, "scale": 0.6, "sea": True, "hp": 18, "damage": 14, "speed": 44, "xp": 110, "aggro": 150, "hitMs": 1500,
  "thunder": True, "rebound": True, "dropChance": 0.5, "tier": "epic"}
E["harmony_dugong"] = {"name": "Harmony Dugong", "sprite": "sm_harmony_dugong", "cutout": True, "scale": 0.7, "sea": True, "hp": 30, "damage": 3, "speed": 28, "xp": 70, "aggro": 0, "neutral": True, "cause": "dugong", "hitMs": 1600, "hum": True,
  "drops": {"every": 1, "table": [{"kind": "ok", "w": 40}, {"kind": "epic", "w": 45}, {"kind": "super", "w": 15}]}, "tier": "epic"}
save("data/items.json", it)
b = load("data/boats.json"); b["ferry"] = {"fare": 40, "note": "The harbor ferry runs between the Yuhold pier and the Gate Pier. A flat fare each way."}
b["sailHint"] = b["sailHint"]; save("data/boats.json", b)
print("sailing: 3 mobs, ferry fare", b["ferry"]["fare"])
