#!/usr/bin/env python3
"""v0.36.10 Shademere's four bosses (DRAFT): the Bakunawa (Moon-Drinker's Hollow), the Old Kapre (Hollow Balete), the Tikbalang (Wrong-Way Trail) and Urulok (Urulok's Hoard, the largest dungeon, the key boss). Idempotent.
Run AFTER tools/build_urulok.py and BEFORE tools/build_world.py. Maps are in tools/build_world.py; art in js/bossart.js. The Kapre and the Tikbalang are folk-tale figures; these versions are our own. Every line is DRAFT until Nate reviews it. Player-facing text: conversational, no em dashes."""
import json, pathlib
R = pathlib.Path(__file__).resolve().parent.parent
def load(p): return json.loads((R / p).read_text())
def save(p, o, ind=1): (R / p).write_text(json.dumps(o, indent=ind, ensure_ascii=False) + "\n")
def upsert(lst, o, key="id"):
    for i, x in enumerate(lst):
        if x.get(key) == o[key]: lst[i] = o; return
    lst.append(o)
gj = load("data/gear.json")
upsert(gj["gear"], {"id": "ember_cigar_band", "name": "Ember Cigar Band", "slot": "ring", "tier": "super", "color": "#ff9a3a", "defense": 3, "stat": {"maxHp": 22, "light": 1}, "unique": True,
  "source": {"kind": "boss", "hint": "The Old Kapre, in the Hollow Balete"}, "blurb": "A paper band, still glowing at the edge, that the Old Kapre wore on his cigar for two hundred years. It smells of smoke and mangoes. DRAFT."})
upsert(gj["gear"], {"id": "wrongway_horseshoe", "name": "Wrong-Way Horseshoe", "slot": "feet", "tier": "super", "color": "#c8b08a", "defense": 4, "stat": {"speed": 10, "maxHp": 18}, "unique": True,
  "source": {"kind": "boss", "hint": "The Tikbalang, on the Wrong-Way Trail"}, "blurb": "A horseshoe worn on the wrong foot. You walk faster in it and somehow never get lost. DRAFT."})
save("data/gear.json", gj)
bs = load("data/bosses.json")
upsert(bs["bosses"], {"id": "kapre", "name": "The Old Kapre", "dungeon": "hollow_balete", "since": "v0.36.10", "flag": "kapreSlain", "hp": 760, "damage": 9, "speed": 36, "xp": 1700, "hitMs": 2000, "meleeMult": 0.12, "mechanic": "eye", "art": "kapre", "size": [120, 140],
  "eye": {"kneelMs": 5800, "exposedMult": 1.5, "eyeCdMs": 8000, "slamEvery": 6500, "slamWarn": 950, "slamRadius": 130, "slamDmg": 10, "slamKnock": 90},
  "intro": [["", "The balete tree has a lap, and a very large person is sitting in it, smoking something that glows like an ember. He looks at you for a while. Then he stands, and the roots stand with him."], ["", "Blows bounce off his legs. Hit the glowing ember on his chest with something ranged to make him kneel, then strike while he is down."]],
  "defeat": [["", "The Old Kapre sits back down in his tree with a long sigh. The ember goes out, then flickers on again, small and friendly. He nods once, and the roots let go of the path."]],
  "gold": 600, "respawnDays": 7, "drops": [{"since": "v0.36.10", "gear": "ember_cigar_band", "once": True}]})
upsert(bs["bosses"], {"id": "tikbalang", "name": "The Tikbalang", "dungeon": "wrong_way_trail", "since": "v0.36.10", "flag": "tikbalangSlain", "hp": 560, "damage": 8, "speed": 68, "xp": 1500, "hitMs": 1200, "meleeMult": 0.4, "mechanic": "duel", "art": "tikbalang", "size": [96, 130],
  "duel": {"waveEvery": 3800, "waveRange": 240, "waveDmg": 5, "dashEvery": 5200, "dashRange": 220, "dashWindup": 480, "dashMult": 3.4, "dashDmg": 9, "guardMs": 1500, "openMs": 2000},
  "intro": [["", "Every turn of the trail brings you back to the same fence post. Then a tall horse-headed figure steps out of the bamboo, walking on long legs, and tips an invisible hat. You were never lost. You were being walked in circles."], ["", "He guards his chest and dashes at you. After a dash, his guard drops. Strike then."]],
  "defeat": [["", "The Tikbalang trips over his own long legs and sits down in the trail. The fence post is a different fence post now. The way forward is finally forward."]],
  "gold": 560, "respawnDays": 7, "drops": [{"since": "v0.36.10", "gear": "wrongway_horseshoe", "once": True}]})
save("data/bosses.json", bs)
ch = load("docs/lore/characters.json")
grp = ch["people"].setdefault("Shademere: the four dungeons (proposed)", [])
upsert(grp, {"name": "The Old Kapre", "where": "The Hollow Balete", "who": "A giant who lives in a balete tree and smokes an ember. Folk-tale figure, our own version.", "unique": "Wears his cigar like a lantern.", "design": {"appearance": "A huge shaggy figure, bark-brown, sitting in a tree's lap with a glowing ember on his chest.", "signature": "The ember", "hook": "Hit the ember with a ranged or magic attack to make him kneel."}, "setting": "Shademere", "kingdom": "Shademere", "design_status": "draft", "proposed": True}, key="name")
upsert(grp, {"name": "The Tikbalang", "where": "The Wrong-Way Trail", "who": "A horse-headed trickster who walks travelers in circles. Folk-tale figure, our own version.", "unique": "Keeps the trail turning back on itself.", "design": {"appearance": "A tall horse-headed figure on long legs with a mane that looks like windblown grass.", "signature": "The long-legged stride", "hook": "A guard and dash duel: his guard drops right after a dash."}, "setting": "Shademere", "kingdom": "Shademere", "design_status": "draft", "proposed": True}, key="name")
save("docs/lore/characters.json", ch, 2)
print("four bosses: kapre, tikbalang")
