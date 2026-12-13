#!/usr/bin/env python3
"""v0.34 Joko's Yard (DRAFT). Idempotent. Run after build_reef_factions.py, before build_world.py.
Joko Prasetyo's boatwrights hall in Tirtana becomes a boatyard with three local boats. He also runs Marine Research: three sample hand-ins,
each one a diving upgrade (swim speed and pearl-dive luck). Player-facing text: conversational, no em dashes."""
import json, pathlib
R = pathlib.Path(__file__).resolve().parent.parent
def load(p): return json.loads((R / p).read_text())
def save(p, o, ind=1): (R / p).write_text(json.dumps(o, indent=ind, ensure_ascii=False) + "\n")
def upsert(lst, o, key="id"):
    for i, x in enumerate(lst):
        if x.get(key) == o[key]: lst[i] = o; return
    lst.append(o)
SHOP = "tir_boatwrights"
bj = load("data/boats.json")
BOATS = [
 {"id": "tirtana_prahu", "name": "Tirtana Prahu", "speed": 1.3, "reduce": 0.2, "blurb": "A pegged outrigger with a woven sail. Joko builds it slowly and it lasts.", "needs": {"logs": 14, "plank": 12}, "price": 0, "town": SHOP,
  "art": {"hull": "#8a5a30", "trim": "#e8d098", "shape": "oars"}},
 {"id": "reef_tender", "name": "Reef Tender", "speed": 1.2, "reduce": 0.25, "blurb": "A broad, steady boat for divers, with a rack for tanks and nets.", "needs": None, "price": 1800, "town": SHOP,
  "perk": {"text": "A steady deck for dive days. Soaks a quarter of hits."}, "art": {"hull": "#3a8a9a", "trim": "#f0e0b0", "shape": "oars"}},
 {"id": "research_ketch", "name": "Research Ketch", "speed": 1.15, "reduce": 0.35, "blurb": "Joko's pride: a two-mast ketch with a chart table and a specimen tank.", "needs": {"plank": 18, "sea_silk": 4}, "price": 3200, "town": SHOP,
  "perk": {"text": "Tough and well stocked. Sea monsters find it harder to rattle.", "evade": 0.08, "loot": 1.15}, "art": {"hull": "#2a5a7a", "trim": "#e8d098", "shape": "sail", "flag": {"bg": "#1a3a5a", "fg": "#e8d098"}}},
]
for b in BOATS: upsert(bj["boats"], b)
FITS = [  # v0.34.1 ship fittings, bought at Joko's Yard
 {"id": "ironwood_keel", "name": "Ironwood keel", "blurb": "A straight, heavy keel that makes the boat hold its line.", "speed": 0.04, "price": 600, "needs": {"plank": 6}},
 {"id": "silk_sail", "name": "Sea-silk sail", "blurb": "Woven sea silk that catches the lightest breeze.", "speed": 0.08, "price": 500, "needs": {"sea_silk": 4}},
 {"id": "coral_plating", "name": "Coral plating", "blurb": "Living coral grafted along the hull. Teeth slide off it.", "reduce": 0.08, "price": 700, "needs": {"coral_shard": 6}},
 {"id": "outrigger_float", "name": "Outrigger float", "blurb": "A pegged float on a bamboo arm. Steadier in a swell and a touch quicker.", "speed": 0.03, "reduce": 0.05, "price": 900, "needs": {"logs": 10}}]
bj["fittings"] = FITS
save("data/boats.json", bj)
bz = load("data/businesses.json")
bz["shops"][SHOP] = {"keeper": "Joko Prasetyo (DRAFT)", "proposed": True, "greeting": "Come in out of the sun. Every boat here is pegged, not nailed. Tell me what you need to cross, and what you need to dive from.", "buys": [], "sells": [], "boatyard": True, "fittings": True}
save("data/businesses.json", bz)
ij = load("data/items.json")
for iid, name, col, bl in [("dive_fins", "Joko's swim fins", "#3a8a9a", "Teak-and-rubber fins fitted to your feet by a boatwright who says fins are just small boats."),
                           ("breath_collar", "Marine breath collar", "#e0a02a", "A gill-weave collar tuned by the yard's research. Longer breath, better finds."),
                           ("lamp_lens", "Deep lamp lens", "#e8e040", "A ground-glass lens that makes your reef lamp see farther down.")]:
    upsert(ij["items"], {"id": iid, "name": name, "value": 90, "color": col, "icon": "gem", "cat": "treasure", "blurb": bl})
save("data/items.json", ij)
nj = load("data/npcs.json"); N = nj["npcs"]
j = next(x for x in N if x["id"] == "joko_prasetyo")
j["quest"] = "marine_research"
j["lines"] = j["lines"][:3] + ["I also run the yard's Marine Research. Three sample runs. Each one gives you a better kit for diving, and a faster, luckier swim."]
j["stages"] = [
 {"if": [], "unless": ["marineRank1"], "has": {"coral_shard": 3, "sea_fan": 1}, "take": {"coral_shard": 3, "sea_fan": 1}, "set": ["marineRank1"], "give": {"dive_fins": 1}, "xp": {"fishing": 80}, "toast": "Diving upgrade: swim fins", "log": "Marine Research 1: swim fins",
  "lines": ["Three shards and a fan, clean and whole. Good samples. Here are fins I fitted myself. You will swim faster underwater."]},
 {"if": ["marineRank1"], "unless": ["marineRank2"], "has": {"sea_silk": 3, "pearl": 1}, "take": {"sea_silk": 3, "pearl": 1}, "set": ["marineRank2"], "give": {"breath_collar": 1}, "xp": {"fishing": 120}, "toast": "Diving upgrade: breath collar", "log": "Marine Research 2: breath collar",
  "lines": ["Silk and a pearl. The weave tells me a lot. Take this collar. Pearl dives will go your way a little more often."]},
 {"if": ["marineRank2"], "unless": ["marineRank3"], "has": {"sulfur_crystal": 2, "black_pearl": 1}, "take": {"sulfur_crystal": 2, "black_pearl": 1}, "set": ["marineRank3"], "give": {"lamp_lens": 1}, "xp": {"fishing": 200}, "toast": "Diving upgrade: deep lamp lens", "log": "Marine Research 3: deep lamp lens",
  "lines": ["Vent crystal and a black pearl. That is deep water work. The lens is yours. You swim faster and find more now. The research is done."]}]
save("data/npcs.json", nj)
qj = load("data/quests.json")
upsert(qj["quests"], {"id": "marine_research", "title": "Marine Research", "giver": "joko_prasetyo", "kind": "chain", "appearsWhen": [{"type": "day", "day": 2}],
  "hint": "Joko Prasetyo at Joko's Yard in Tirtana wants reef samples. Each run gives you a diving upgrade.",
  "done": [["Joko Prasetyo", "Three runs, three upgrades. The yard owes you a boat, and a good deal of thanks."]],
  "steps": [
    {"text": "Talk to Joko Prasetyo at his yard in Tirtana.", "dialog": [["Joko Prasetyo", "Three sample runs. First: 3 coral shards and a sea fan. Second: 3 sea silk and a pearl. Third: 2 sulfur crystals and a black pearl. Each one gets you a diving upgrade."]]},
    {"text": "Run 1: bring Joko 3 coral shards and a sea fan.", "wait": {"flag": "marineRank1"}, "mapTargets": [{"npc": "joko_prasetyo"}], "again": [["Joko Prasetyo", "Three coral shards and a sea fan. The reef off the Coral Wilds has plenty."]]},
    {"text": "Run 2: bring Joko 3 sea silk and a pearl.", "wait": {"flag": "marineRank2"}, "mapTargets": [{"npc": "joko_prasetyo"}], "again": [["Joko Prasetyo", "Three sea silk and a pearl. The Floating Market is a good place to ask."]]},
    {"text": "Run 3: bring Joko 2 sulfur crystals and a black pearl.", "wait": {"flag": "marineRank3"}, "mapTargets": [{"npc": "joko_prasetyo"}], "again": [["Joko Prasetyo", "Two sulfur crystals and a black pearl. Both live deep, near the vents."]]}],
  "reward": {"gold": 700, "flags": {"marineMaster": True}}})
save("data/quests.json", qj)
print("jokos yard: 3 boats, boatyard shop, 3 dive upgrades, marine research quest")
