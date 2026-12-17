#!/usr/bin/env python3
"""v0.36.9 Urulok, the Great Fire Drake (DRAFT): Kingdom 6's key boss, in Urulok's Hoard east of Lumot. Idempotent.
Run AFTER tools/build_shademere_dungeon.py and BEFORE tools/build_world.py. The lair (door, yard, dungeon block) is in tools/build_world.py (URULOK); the art is in js/bossart.js.
Urulok is our own fire drake. The 'a dragon that hoards' idea is old folk-tale stock (inspiration noted in docs/plans only). Every line is DRAFT until Nate reviews it. Player-facing text: conversational, no em dashes."""
import json, pathlib
R = pathlib.Path(__file__).resolve().parent.parent
def load(p): return json.loads((R / p).read_text())
def save(p, o, ind=1): (R / p).write_text(json.dumps(o, indent=ind, ensure_ascii=False) + "\n")
def upsert(lst, o, key="id"):
    for i, x in enumerate(lst):
        if x.get(key) == o[key]: lst[i] = o; return
    lst.append(o)
gj = load("data/gear.json")
upsert(gj["gear"], {"id": "urulok_heartscale", "name": "Urulok's Heartscale", "slot": "ward", "tier": "super", "color": "#ff8a2a", "defense": 9, "stat": {"maxHp": 40, "fireResist": 20}, "unique": True,
  "source": {"kind": "boss", "hint": "Urulok, the Great Fire Drake, in Urulok's Hoard east of Lumot"}, "blurb": "One gold-edged scale from the bare patch over a drake's heart. It is still warm. DRAFT."})
save("data/gear.json", gj)
bs = load("data/bosses.json")
upsert(bs["bosses"], {"id": "urulok", "name": "Urulok - The Great Fire Drake", "dungeon": "urulok_hoard", "since": "v0.36.9", "flag": "urulokSlain", "hp": 3200, "damage": 11, "speed": 55, "xp": 4000, "hitMs": 1500, "meleeMult": 0.1,
  "mechanic": "drake", "art": "urulok", "size": [547, 350], "patch": [0.665, 0.53], "eye": [0.734, 0.276], "mouth": [0.75, 0.37], "nostril": [0.79, 0.33], "chest": [0.64, 0.5, 0.08, 0.1], "wings": [[0.47, 0.1], [0.3, 0.18]], "jonAfter": True,
  "fx": {"emberRate": 7, "glintMs": 420, "magmaEveryMs": 5200, "magmaEnragedMs": 3400, "magmaTiles": 3, "magmaWarnMs": 1000, "magmaDmg": 6, "magmaLingerMs": 5000, "magmaTickDmg": 2},
  "drake": {"regenPerSec": 2, "prowlMs": 1000, "rearEvery": 2, "rearIntervalMs": 5000, "rearMs": 4000, "stunMs": 8000, "exposedMult": 2.25, "bodyMult": 0.1, "rearBodyMult": 0.5, "fireAbsorb": 1, "recoverMs": 600, "ricochetDmg": 1, "ricochetCdMs": 700,
            "attacks": ["napalm", "dive", "gust", "gaze", "smoke"],
            "castMs": {"napalm": 1800, "dive": 1900, "gust": 1200, "gaze": 1900, "smoke": 1500},
            "napalm": {"pools": 6, "gap": 46, "dmg": 3, "lastMs": 4500}, "dive": {"warn": 1200, "radius": 84, "dmg": 12}, "gust": {"radius": 230, "push": 130, "dmg": 4},
            "gaze": {"range": 320, "gazeMs": 1400, "fearMs": 3000}, "smoke": {"hold": 4500}, "breath": {"range": 260, "dmg": 12}},
  "intro": [["", "The hoard glitters up to the rafters of the mountain. Then a hill of it stands up. Urulok opens one eye, gold on the inside, and the whole cavern gets a few degrees warmer."], ["", "His scales blunt your blows. Use non-fire ranged weapons or magic when his heart opens. Fire feeds him."]],
  "defeat": [["", "Urulok sinks onto his hoard with a sound like a forge being let go. The fire in his eyes goes down to coals, then to a gold warmth, then out. The scale over his heart comes loose in your hand, still warm."]],
  "gold": 2400, "respawnDays": 14, "drops": [{"since": "v0.36.9", "gear": "urulok_heartscale", "once": True}]})
save("data/bosses.json", bs)
wj = load("data/weapons.json")
for w in wj["weapons"]:
    if w["id"] == "jon_glyph_wand": w["source"]["hint"] = "Carried by Jon Saphir, who joins you after Urulok falls, if you say yes"
save("data/weapons.json", wj)
ch = load("docs/lore/characters.json")
grp = ch["people"].setdefault("Shademere: Urulok's Hoard (proposed)", [])
upsert(grp, {"name": "Urulok - The Great Fire Drake", "where": "Urulok's Hoard, east of Lumot", "who": "Kingdom 6's key boss: an enormous fire drake asleep on a hoard. Our own character.", "unique": "Armored against everything but one bare patch, and he regenerates faster than you can hurt him.", "design": {"appearance": "A crimson drake the size of a hill, gold plates over a belly crusted with gems, one patch over his heart hidden by shifting gold.", "signature": "The hidden patch and the gold eyes", "hook": "Rears back to breathe: that 1.5 second window is the only one. A stun stops his regen."}, "setting": "Shademere", "kingdom": "Shademere", "design_status": "draft", "proposed": True}, key="name")
save("docs/lore/characters.json", ch, 2)
print("urulok: boss, gear, lore")
