#!/usr/bin/env python3
"""v0.28 Found Your House 2.0: the unified heraldry library (DRAFT). One library, grouped by what things are, never by release.
Writes shapes, divisions, tinctures and charges into data/crest.json (original ids and order kept first) and a history line for each new
charge and division into data/archive.json. Art lives in js/crest.js. Idempotent. Player-facing text: conversational, no em dashes."""
import json, pathlib
R = pathlib.Path(__file__).resolve().parent.parent
def load(p): return json.loads((R / p).read_text())
def save(p, d): (R / p).write_text(json.dumps(d, indent=1, ensure_ascii=False) + "\n")
c = load("data/crest.json")
c["shapes"] = ["heater", "round", "kite", "banner", "tower", "teardrop", "pavise", "ornate", "oval", "diamond", "scalloped", "hexagonal"]
c["divisions"] = ["plain", "per-pale", "per-fess", "per-bend", "quarterly", "per-bend-sinister", "chevron", "cross", "saltire", "chief", "base", "bordure", "tierced", "paly", "barry", "checkered", "gyronny"]
T = lambda i, n, h, g: {"id": i, "name": n, "hex": h, "group": g}
c["tinctures"] = [T("gules", "Crimson", "#b3262d", "heraldic"), T("azure", "Blue", "#2453a6", "heraldic"), T("vert", "Green", "#2e7d4a", "heraldic"), T("purpure", "Purple", "#6b3b8f", "heraldic"),
  T("sable", "Black", "#1d1d22", "heraldic"), T("or", "Gold", "#d9a933", "heraldic"), T("argent", "Silver", "#e9e7e1", "heraldic"),
  T("ruby", "Ruby", "#8a1c3c", "jewel"), T("amber", "Amber", "#e07a2a", "jewel"), T("emerald", "Emerald", "#0f7a5a", "jewel"), T("teal", "Teal", "#1f8a8c", "jewel"),
  T("sapphire", "Sapphire", "#3a68c8", "jewel"), T("amethyst", "Amethyst", "#a070d8", "jewel"), T("rosequartz", "Rose Quartz", "#e888b0", "jewel"),
  T("bronze", "Bronze", "#a8743a", "metal"), T("copper", "Copper", "#b8602e", "metal"), T("steel", "Steel", "#7a8694", "metal"), T("pewter", "Pewter", "#9a9aa0", "metal"),
  T("umber", "Umber", "#6a4a2e", "earth"), T("olive", "Olive", "#6a7a2e", "earth"), T("moss", "Moss", "#9ab050", "earth"), T("slate", "Slate", "#4a5560", "earth"),
  T("sand", "Sand", "#d8c08a", "earth"), T("sky", "Sky", "#9cc4e8", "pastel"), T("mint", "Mint", "#9ee0c0", "pastel"), T("lavender", "Lavender", "#c8b0e8", "pastel"),
  T("blush", "Blush", "#f0b8c0", "pastel"), T("butter", "Butter", "#f0e0a0", "pastel")]
CAT = {"Animals": ["lion", "wolf", "eagle", "stag", "bear", "fox", "raven", "dragon", "horse", "owl", "dolphin", "turtle", "heron", "serpent"],
  "Nature": ["tree", "leaf", "rose", "mountain", "wave", "feather", "flower", "wheat", "lotus", "palm", "shell", "bamboo"],
  "Celestial": ["star", "sun", "crescent", "moonstar", "comet", "spark"],
  "Royal": ["crown", "castle", "tower", "chalice", "sceptre", "fleur", "pagoda"],
  "Combat": ["hammer", "sword", "axe", "spear", "bow", "shield", "arrow", "dagger", "trident", "mace"],
  "Magic": ["flame", "lightning", "rune", "eye", "crystal", "orb", "knot", "wand", "staff"],
  "Commerce": ["key", "coin", "anvil", "scales", "barrel", "anchor", "tankard", "pick", "pearl", "boat"],
  "Knowledge": ["book", "compass", "quill", "scroll", "lantern", "bell"],
  "Technology": ["circuit", "terminal", "chip", "glyph", "power", "gear"]}
EMOJI = {"hammer":"🔨","star":"⭐","wave":"🌊","tree":"🌲","flame":"🔥","key":"🔑","crown":"👑","eye":"👁️","lion":"🦁","wolf":"🐺","eagle":"🦅","stag":"🦌","bear":"🐻","fox":"🦊","raven":"🐦‍⬛","dragon":"🐉","horse":"🐴","owl":"🦉",
  "leaf":"🍃","rose":"🌹","mountain":"⛰️","feather":"🪶","flower":"🌸","wheat":"🌾","sun":"☀️","crescent":"🌙","moonstar":"☪️","comet":"☄️","spark":"✨","castle":"🏰","tower":"🗼","chalice":"🏆","sceptre":"🪄","fleur":"⚜️",
  "sword":"🗡️","axe":"🪓","spear":"🔱","bow":"🏹","shield":"🛡️","arrow":"➡️","dagger":"🔪","trident":"🔱","lightning":"⚡","rune":"ᚱ","crystal":"💎","orb":"🔮","knot":"🪢","wand":"🪄","staff":"🦯",
  "coin":"🪙","anvil":"⚒️","scales":"⚖️","barrel":"🛢️","anchor":"⚓","tankard":"🍺","pick":"⛏️","book":"📖","compass":"🧭","quill":"🪶","scroll":"📜","lantern":"🏮","circuit":"🔌","terminal":"💻","chip":"🖥️","glyph":"🔣","power":"⏻","dolphin":"🐬","turtle":"🐢","heron":"🪿","serpent":"🐍","lotus":"🪷","palm":"🌴","shell":"🐚","bamboo":"🎍","pagoda":"🏯","mace":"🔨","pearl":"🦪","boat":"⛵","bell":"🔔","gear":"⚙️"}
NEWER = ["dolphin", "turtle", "heron", "serpent", "lotus", "palm", "shell", "bamboo", "pagoda", "mace", "pearl", "boat", "bell", "gear"]   # v0.30.1
NAME = {"moonstar": "Moon and Star", "fleur": "Fleur-de-lis", "wave": "Waves", "glyph": "Digital Rune", "chip": "Microchip", "power": "Power Symbol", "castle": "Castle", "sceptre": "Sceptre", "pick": "Pickaxe", "tankard": "Tankard"}
old = {x["id"]: x for x in c["charges"]}
ORIG = ["hammer", "star", "wave", "tree", "flame", "key", "crown", "eye"]
cat_of = {i: k for k, v in CAT.items() for i in v}
ids = ORIG + [i for v in CAT.values() for i in v if i not in ORIG]
c["charges"] = [{"id": i, "name": old.get(i, {}).get("name") or NAME.get(i) or i.replace("-", " ").title(), "cat": cat_of[i], "emoji": EMOJI.get(i, ""), "tags": [cat_of[i].lower(), i], "introducedIn": "v0.1" if i in ORIG else ("v0.30.1" if i in NEWER else "v0.28")} for i in ids]
c["categories"] = list(CAT)
save("data/crest.json", c)
A = load("data/archive.json")
LINE = {"Animals": "The {n} is a beast crest. The rolls give it to houses that wanted their courage worn where everyone could see it.",
  "Nature": "The {n} is a crest of the open country. The rolls say houses chose it when they wanted to be remembered as part of the land.",
  "Celestial": "The {n} is a crest of the sky. The old clerks gave it to families who looked up before they looked ahead.",
  "Royal": "The {n} is a crest of the high halls. The rolls say few houses earn it, and fewer keep it.",
  "Combat": "The {n} is a fighter's crest. The rolls say it was drawn by houses who preferred to be ready than to be asked.",
  "Magic": "The {n} is a crest of strange arts. The rolls say a house that carries it has seen something it cannot quite explain.",
  "Commerce": "The {n} is a trade crest. The rolls say it belongs to houses that kept the roads open and the ledgers honest.",
  "Knowledge": "The {n} is a scholar's crest. The rolls say houses with the {n} kept their records better than their coin.",
  "Technology": "The {n} is a crest from the newest rolls. Houses that carry it work with circuits and sparks, and the clerks are still deciding how to spell that."}
for x in c["charges"]:
    if x["id"] not in A["charges"]: A["charges"][x["id"]] = LINE[x["cat"]].replace("{n}", x["name"].lower())
DL = {"per-bend-sinister": "The shield is split on the opposite diagonal. The rolls read it as a house that came in the back way, and stayed.",
  "chevron": "A chevron rises across the shield like a roof beam. The rolls say a house with one built something and was proud of it.",
  "cross": "A cross divides the field in four. The clerks say it marks a house at a crossroads, in more ways than one.",
  "saltire": "A great X crosses the shield. The rolls say it belongs to houses that held a boundary against all comers.",
  "chief": "A broad band caps the shield. The rolls call it a chief, and say it marks a house with a headstrong founder.",
  "base": "A band anchors the bottom of the shield. The rolls say it marks a house that is rooted first and ambitious second.",
  "bordure": "A border runs around the whole shield. The rolls say it marks a house that has been kept safe, and keeps others safe in turn.",
  "tierced": "The shield is cut in three. The rolls read it as a house with three founders, none of whom ever lost an argument.",
  "paly": "The shield is striped from top to bottom. The rolls say it marks a house of many voices that sing in order.",
  "barry": "The shield is striped across. The rolls say it marks a house that kept its accounts in layers, and its secrets in more.",
  "checkered": "The shield is checkered. The rolls say it marks a house of traders and tacticians, who treat the world as a board.",
  "gyronny": "The shield spins in eight wedges around its heart. The rolls say it marks a house that never stopped turning toward the next thing."}
for k, v in DL.items(): A["divisions"].setdefault(k, v)
save("data/archive.json", A)
print("heraldry:", len(c["shapes"]), "shapes,", len(c["divisions"]), "fields,", len(c["tinctures"]), "colours,", len(c["charges"]), "symbols")
