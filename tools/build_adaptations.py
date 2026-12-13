#!/usr/bin/env python3
"""v0.36.3 Adaptations (DRAFT). Idempotent. Run any time (it only touches items.json "adaptations" and the spell elements in magic.json).
A game-wide enemy variation: 30% of hostile spawns (never bosses or peaceful creatures) roll an Adaptation when they spawn: one or two mutations (armored, shielded, evasive,
regenerative, fortified, summoning, reflective) and/or one element (fire, water, ice, lightning, nature, earth, light, dark). Elemental enemies resist physical weapons;
a very few have Absolute Physical Resistance (physical does nothing). The element chart is the same for every creature. Player text: conversational, no em dashes."""
import json, pathlib
R = pathlib.Path(__file__).resolve().parent.parent
def load(p): return json.loads((R / p).read_text())
def save(p, o): (R / p).write_text(json.dumps(o, indent=1, ensure_ascii=False) + "\n")
ij = load("data/items.json")
ij["adaptations"] = {
 "_doc": "v0.36.3 Adaptations. chance is the share of eligible spawns that roll one (rolled once, at spawn). classes: adapted = 1 mutation, advanced = 1 mutation + element, dual = 2 mutations, exceptional = 2 mutations + element (and sometimes Absolute Physical Resistance). physical.elemental is the share of damage a physical weapon does to an elemental enemy; absolute enemies take none. Elemental hits follow the chart: weak 2x, resist 0.5x, immune 0x.",
 "chance": 0.30,
 "classes": {"adapted": {"weight": 40, "mutations": 1, "element": False, "label": "Adapted"}, "advanced": {"weight": 35, "mutations": 1, "element": True, "label": "Advanced"},
             "dual": {"weight": 15, "mutations": 2, "element": False, "label": "Dual"}, "exceptional": {"weight": 10, "mutations": 2, "element": True, "label": "Exceptional", "absoluteChance": 0.35}},
 "physical": {"elemental": 0.25},
 "mutations": {
  "armored": {"name": "Armored", "color": "#b8bcc4", "physical": 0.7, "blurb": "Hardened plates. Weapons do less."},
  "shielded": {"name": "Shielded", "color": "#6ab8ff", "shield": 0.4, "regenAfterMs": 6000, "spellBreak": 2, "blurb": "A barrier soaks the first blows. Spells break it faster."},
  "evasive": {"name": "Evasive", "color": "#b07ae8", "dodge": 0.25, "speed": 1.25, "blurb": "Quick, and hard to hit."},
  "regenerative": {"name": "Regenerative", "color": "#6ad87a", "pctPerSec": 0.03, "idleMs": 2000, "blurb": "Heals fast unless you keep hitting it."},
  "fortified": {"name": "Fortified", "color": "#e8c038", "hp": 1.5, "damage": 1.25, "blurb": "Tougher and hits harder."},
  "summoning": {"name": "Summoning", "color": "#e87ac8", "everyMs": 9000, "max": 2, "hp": 0.35, "blurb": "Calls smaller kin to fight for it."},
  "reflective": {"name": "Reflective", "color": "#e8f0ff", "chance": 0.35, "back": 0.15, "blurb": "Throws some ranged attacks back at you."}},
 "elements": {
  "fire": {"name": "Fire", "color": "#ff7a3a", "weak": ["water"], "resist": ["nature", "light"], "immune": ["fire"]},
  "water": {"name": "Water", "color": "#3a9aff", "weak": ["lightning", "nature"], "resist": ["fire", "ice"], "immune": ["water"]},
  "ice": {"name": "Ice", "color": "#9fe0ff", "weak": ["fire", "earth"], "resist": ["water", "nature"], "immune": ["ice"]},
  "lightning": {"name": "Lightning", "color": "#ffe46a", "weak": ["earth"], "resist": ["water", "light"], "immune": ["lightning"]},
  "nature": {"name": "Nature", "color": "#6ad86a", "weak": ["fire", "ice"], "resist": ["water", "earth"], "immune": ["nature"]},
  "earth": {"name": "Earth", "color": "#b8884a", "weak": ["water", "nature"], "resist": ["lightning", "fire"], "immune": ["earth"]},
  "light": {"name": "Light", "color": "#fff2b0", "weak": ["dark"], "resist": ["lightning", "nature"], "immune": ["light"]},
  "dark": {"name": "Dark", "color": "#8a5ad8", "weak": ["light"], "resist": ["nature", "ice"], "immune": ["dark"]}}}
save("data/items.json", ij)
mj = load("data/magic.json")
EL = {"red.flamewheel": "fire", "red.magmaburst": "fire", "tech.firewall": "fire", "red.iceshot": "ice", "red.thunderclap": "lightning", "red.stormcircuit": "lightning", "red.voltgardshock": "lightning",
      "tech.surge": "lightning", "tech.laser": "light", "tech.pulse": "light", "black.tether": "dark"}
n = 0
for s in mj["spells"]:
    if s["id"] in EL: s["element"] = EL[s["id"]]; n += 1
save("data/magic.json", mj)
print("adaptations: 7 mutations, 8 elements, 4 classes,", n, "spells tagged")
