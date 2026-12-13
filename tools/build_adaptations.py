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
 "unique": {
  "_doc": "Unique mutations (v0.36.5). Rare on ordinary adapted enemies (uniqueChance), and common on super-tier enemies (superUniqueChance), which also adapt more often (superChance). Dungeon bosses and the Rot Mother are not changed.",
  "uniqueChance": 0.03, "superUniqueChance": 0.5, "superChance": 0.6,
  "vampiric": {"name": "Vampiric", "color": "#c83a4a", "heal": 0.25, "blurb": "Heals a quarter of the damage it deals to you."},
  "enraged": {"name": "Enraged", "color": "#ff5a2a", "below": 0.4, "speed": 1.4, "damage": 1.3, "blurb": "Below 40% health it goes berserk: faster and harder hitting."},
  "thorned": {"name": "Thorned", "color": "#7ab84a", "back": 0.1, "blurb": "Melee attackers take a tenth of the damage they deal."},
  "splitting": {"name": "Splitting", "color": "#d8a8e8", "below": 0.5, "count": 2, "hp": 0.35, "blurb": "At half health it splits off two smaller kin."},
  "stalwart": {"name": "Stalwart", "color": "#c8a858", "cap": 0.15, "blurb": "No single hit can take more than 15% of its health."}},
 "elements": {
  "fire": {"name": "Fire", "color": "#ff7a3a", "weak": ["water"], "resist": ["nature", "light"], "immune": ["fire"]},
  "water": {"name": "Water", "color": "#3a9aff", "weak": ["lightning", "nature"], "resist": ["fire", "ice"], "immune": ["water"]},
  "ice": {"name": "Ice", "color": "#9fe0ff", "weak": ["fire", "earth"], "resist": ["water", "nature"], "immune": ["ice"]},
  "lightning": {"name": "Lightning", "color": "#ffe46a", "weak": ["earth"], "resist": ["water", "light"], "immune": ["lightning"]},
  "nature": {"name": "Nature", "color": "#6ad86a", "weak": ["fire", "ice"], "resist": ["water", "earth"], "immune": ["nature"]},
  "earth": {"name": "Earth", "color": "#b8884a", "weak": ["water", "nature"], "resist": ["lightning", "fire"], "immune": ["earth"]},
  "light": {"name": "Light", "color": "#fff2b0", "weak": ["dark"], "resist": ["lightning", "nature"], "immune": ["light"]},
  "dark": {"name": "Dark", "color": "#8a5ad8", "weak": ["light"], "resist": ["nature", "ice"], "immune": ["dark"]}}}
ij["adaptations"]["lumen"] = {
 "_doc": "Lumen's lines about adapted enemies. He admits he knows little about adaptations, mutations and magical resistances, and guesses for fun. first = the very first adapted enemy; each mutation and element has one guess, said the first time it is seen.",
 "first": ["That one looks different. Honestly, I know almost nothing about adaptations, mutations or magical resistances. I am a lamp. But I will guess out loud, and you can ignore all of it.",
           "Oh no, something about that one is off. I have no training in mutations or resistances. I am a very small lamp. Allow me some wild guesses."],
 "elements": {
  "fire": "Fire, I guess? My guess is it dislikes water. Or it likes water and that is the problem. I do not know.",
  "water": "Water. My guess: lightning bothers it. Also my guess: it is wet. That one I am sure about.",
  "ice": "Ice. I think fire helps? I am a lamp, so I am biased.",
  "lightning": "Lightning. My guess is something with rocks or earth grounds it. I got that from a kettle once.",
  "nature": "Nature. I would guess fire, because things that grow burn. Rude, but plausible.",
  "earth": "Earth. Water, maybe? Mud is basically earth that gave up. That is my entire theory.",
  "light": "Light. We are practically cousins. My guess is it hates the dark. So do I, honestly.",
  "dark": "Dark. I would try light, obviously. Look at me. I am the expert on light."},
 "mutations": {
  "armored": "Armored. I guess hitting it with something sharp does less. Maybe magic goes around it? Do not quote me.",
  "shielded": "Shielded. That glow is a barrier, I think. Spells might pop it faster. Or tickle it. Hard to say.",
  "evasive": "Evasive. It looks like it will dodge. That is not a guess, that is just watching.",
  "regenerative": "Regenerative. I think it heals if you give it a rest. So do not give it a rest. That is my best advice.",
  "fortified": "Fortified. Big, tough and annoyed. I do not know the science.",
  "summoning": "Summoning. It is probably going to call its friends. That is what I would do.",
  "reflective": "Reflective. Maybe it bounces things back? I would not throw anything you want to keep."},
 "unique": {
  "vampiric": "Vampiric. It probably drinks your health. I would say do not get hit, but that is the whole game.",
  "enraged": "Enraged. I think it gets angrier when it is losing. Relatable, honestly.",
  "thorned": "Thorned. My guess is hitting it up close hurts you back. Ranged might be kinder. Or I am wrong.",
  "splitting": "Splitting. It is going to turn into several of itself. I would panic early and save time.",
  "stalwart": "Stalwart. One huge hit will not do it. Many small ones, maybe. I am just a lamp."},
 "absolute": "That one shrugs off plain weapons completely. I have no idea why. Maybe it is the glow. Try an element, any element, and tell me what happens."}
save("data/items.json", ij)
mj = load("data/magic.json")
EL = {"red.flamewheel": "fire", "red.magmaburst": "fire", "tech.firewall": "fire", "red.iceshot": "ice", "red.thunderclap": "lightning", "red.stormcircuit": "lightning", "red.voltgardshock": "lightning",
      "tech.surge": "lightning", "tech.laser": "light", "tech.pulse": "light", "black.tether": "dark"}
n = 0
for s in mj["spells"]:
    if s["id"] in EL: s["element"] = EL[s["id"]]; n += 1
save("data/magic.json", mj)
print("adaptations: 7 mutations, 8 elements, 4 classes,", n, "spells tagged")
