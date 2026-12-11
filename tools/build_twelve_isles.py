#!/usr/bin/env python3
"""v0.29 Ocean 2: The Twelve Isles, first slice (DRAFT). A ring of small isles inspired by the Maldives, east of Maravel. Idempotent.
Map pieces (the isles, piers, hub buildings) are in tools/build_world.py. This file writes the data: items, shops, four people, sea zones, trees and the lore registry.
Every character is proposed (proposed: true) and every line is DRAFT until Nate reviews it. Player-facing text: conversational, no em dashes."""
import json, pathlib
R = pathlib.Path(__file__).resolve().parent.parent
def load(p): return json.loads((R / p).read_text())
def save(p, o, ind=1): (R / p).write_text(json.dumps(o, indent=ind, ensure_ascii=False) + "\n")
def upsert(lst, o, key="id"):
    for i, x in enumerate(lst):
        if x.get(key) == o[key]: lst[i] = o; return
    lst.append(o)
src = (R / "tools" / "build_anvil_plaza.py").read_text().split("# id, name, role, homeland")[0]
ns = {"__file__": str(R / "tools" / "build_anvil_plaza.py")}; exec(compile(src, "ap_head", "exec"), ns); rec, look = ns["rec"], ns["look"]
ISLES = [("ti_bodu", "Bodu Cay"), ("ti_kuda", "Kuda Cay"), ("ti_thila", "Thila Reef Cay"), ("ti_faru", "Faru Ring"), ("ti_giri", "Giri Rock"), ("ti_hithi", "Hithi Cay"),
         ("ti_muli", "Muli Shoal"), ("ti_raa", "Raa Lantern"), ("ti_nolhi", "Nolhi Cay"), ("ti_sandy", "Sandy Kuda"), ("ti_velaa", "Velaa Spit"), ("ti_dhoni", "Dhoni Cay")]
# ---------- items ----------
ij = load("data/items.json"); I = ij["items"]
for it in [{"id": "pearl", "name": "Lagoon pearl", "value": 55, "color": "#f0ece4", "blurb": "A round, quiet pearl with a little blue in it.", "icon": "gem", "cat": "treasure"},
           {"id": "black_pearl", "name": "Black pearl", "value": 120, "color": "#3a3a48", "blurb": "A dark pearl that holds a whole sunset in one corner.", "icon": "gem", "cat": "treasure"},
           {"id": "conch_shell", "name": "Conch shell", "value": 14, "color": "#e8b890", "blurb": "Hold it to your ear and the sea says something polite.", "icon": "pile", "cat": "material"},
           {"id": "mas_huni", "name": "Mas huni", "value": 12, "color": "#e0a85a", "use": {"heal": 24, "label": "Eat"}, "blurb": "Smoked tuna, coconut, onion and chili with flatbread. Breakfast, lunch and the cure for most things.", "icon": "fish", "cat": "food"}]:
    upsert(I, it)
upsert(I, {"id": "dive_mask", "name": "Diver's mask", "value": 40, "color": "#6ab8c8", "blurb": "Glass, rubber and a strap that has seen things. Helps you find pearls.", "icon": "gem", "cat": "tool"})
upsert(I, {"id": "sea_glass", "name": "Sea glass", "value": 8, "color": "#8fd8c0", "blurb": "A bit of old bottle the sea has been polishing for years.", "icon": "gem", "cat": "treasure"})
ij["diving"] = {"gear": "dive_mask", "gearBonus": 0.15, "xp": 12, "chance": 0.5, "gapMs": 1600, "places": ["ti_thila", "ti_faru", "ti_muli"],
  "catch": [{"item": "conch_shell", "w": 40}, {"item": "sea_glass", "w": 22}, {"item": "pearl", "w": 26}, {"item": "black_pearl", "w": 7, "minLevel": 4}]}
save("data/items.json", ij)
# ---------- shops ----------
bj = load("data/businesses.json"); SH = bj["shops"]
SH["ti_pearl_hut"] = {"keeper": "Aishath Naseem", "greeting": "Pearls in the bowl, shells on the rack. Bring me what the lagoon gives you and I will tell you what it is worth.", "proposed": True,
  "buys": ["pearl", "black_pearl", "conch_shell", "sea_glass", "coconut", "mackerel", "snapper", "sea_salt"],
  "sells": [{"id": "buy_dive_mask", "name": "Diver's mask", "price": 60, "give": {"dive_mask": 1}}, {"id": "buy_conch", "name": "Conch shell", "price": 20, "give": {"conch_shell": 1}}, {"id": "buy_salt", "name": "Sea salt", "price": 9, "give": {"sea_salt": 1}}]}
SH["ti_reef_cafe"] = {"keeper": "Mariyam Shifa", "greeting": "Tuna, coconut and flatbread. If you wanted something else, the boats were not cooperating.", "proposed": True,
  "buys": ["mas_huni", "mackerel", "snapper", "coconut", "rice", "black_tea", "bread"],
  "sells": [{"id": "buy_mas_huni", "name": "Mas huni", "price": 14, "give": {"mas_huni": 1}}, {"id": "buy_coconut", "name": "Fresh coconut", "price": 5, "give": {"coconut": 1}}, {"id": "buy_black_tea", "name": "Island black tea", "price": 8, "give": {"black_tea": 1}}],
  "rooms": [{"id": "rest", "name": "A hammock on the deck", "kind": "rest", "fee": 3, "blurb": "Rest an hour and heal fully."}, {"id": "night", "name": "A room over the lagoon", "kind": "night", "fee": 10, "after": 18, "blurb": "Sleep until 6 am. Open after 6 pm."}]}
save("data/businesses.json", bj)
# ---------- people ----------
P = [
 ("aishath_naseem", "Aishath Naseem", "Pearl diver", "Bodu Cay", 38, 0, 388, 597,
  ["Aishath Naseem. I dive for pearls. I have never found two alike and I have stopped expecting to.", "The trick is the breath. You do not hold it. You lend it to the sea and the sea gives it back, a little sooner than you would like.", "Bring me pearls and shells. The lagoon only gives to people who say thank you, and I keep the receipts."],
  look("female", "lean", "braid", "none", "warm", "smile", "apron", "net", "none", "graceful", "scarf", "#2a8a9a", "#f0e0b0", "#1a3a3a", "#8a5a38", "#14100e", "#3a2418")),
 ("ibrahim_rasheed", "Ibrahim Rasheed", "Dhoni boatbuilder", "Bodu Cay", 57, 1, 405, 599,
  ["Ibrahim Rasheed. I build dhonis. No nails, only coconut rope and patience. The patience is the part people keep forgetting to bring.", "A boat is a promise to the sea that you will be back. I make the promise strong.", "The hull is the easy bit. The sail is where the arguing starts."],
  look("male", "stocky", "buzz", "none", "mature", "calm", "tunic", "hammer", "rolled sleeve", "grounded", "sash", "#8a5a3a", "#e8d8a0", "#2a1a14", "#7a4a2e", "#a8a8a8", "#3a2a1a")),
 ("mariyam_shifa", "Mariyam Shifa", "Reef cafe keeper", "Bodu Cay", 44, 2, 397, 607,
  ["Mariyam Shifa. The menu is tuna. The other menu is also tuna. It is a short book and a very good one.", "Sit on the deck and put your feet up. The water is a foot under the planks and it is the best seat on the island.", "If a storm comes, we pull the tables inside and sing. Nobody remembers the storm. Everyone remembers the singing."],
  look("female", "stocky", "updo", "none", "round", "warm", "dress", "ladle", "none", "grounded", "sash", "#2a8a9a", "#f0d890", "#2a1a14", "#7a4a2e", "#14100e", "#3a2418")),
 ("hassan_didi", "Hassan Didi", "Lighthouse keeper", "Raa Lantern", 66, 3, 440, 639,
  ["Hassan Didi. I keep the lamp. It does not need me. I need it, so we get on.", "From the top you can see all twelve isles at dusk, and they look like a necklace someone put down in a hurry.", "If the beam stops, come and get me. If the beam is on and I am not, I am asleep, and you can leave a note."],
  look("male", "lean", "buzz", "none", "mature", "calm", "coat", "lantern", "none", "grounded", "scarf", "#e8e0d0", "#c8302a", "#1a2a3a", "#8a5a38", "#d8d8d8", "#3a2a1a")),
]
nj = load("data/npcs.json"); N = nj["npcs"]; sj = load("data/sprites.json")
for pid, name, role, home, age, k, x, y, lines, L in P:
    upsert(N, {"id": pid, "name": name, "x": x, "y": y, "cloak": L["primary"], "skin": L["skin"], "role": role, "where": "The Twelve Isles", "lines": lines, "proposed": True,
      "bio": f"{role}, from {home}. PROPOSED character, DRAFT lines.", "likes": ["bread"], "tags": "original fantasy RPG Twelve Isles character"})
    r = rec(pid, name, age, 29100 + k, L); r["kingdom"] = "The Twelve Isles"; r["variant"] = "exp1_twelve_" + pid
    sj["people"][pid] = r
save("data/npcs.json", nj); save("data/sprites.json", sj)
# ---------- sea zones (the sea chip) ----------
zj = load("data/seazones.json")
for z in [{"id": "sz_lagoon", "name": "Twelve Isles Lagoon", "rect": [388, 578, 456, 632], "level": 1, "blurb": "Calm water inside the ring. Dugongs hum here, and the lighthouse watches."},
          {"id": "sz_outer_reef", "name": "The Outer Reef", "rect": [370, 552, 478, 648], "level": 2, "blurb": "The open water around the ring. Turtles, octopus and barracuda, so keep your hull in shape."}]:
    upsert(zj["zones"], z)
zj["zones"].sort(key=lambda q: {"sz_rift": 0, "sz_trench": 1, "sz_lagoon": 2, "sz_outer_reef": 3}.get(q["id"], 4))
save("data/seazones.json", zj)
# ---------- trees ----------
tj = load("data/trees.json")
for b in tj["biomes"]:
    if b["id"] == "islands":
        for i, _ in ISLES:
            if i not in b["places"]: b["places"].append(i)
for i, _ in ISLES:
    upsert(tj["groves"], {"place": i, "on": "n", "n": 6 if i != "ti_bodu" else 14, "mix": {"coconut_palm": 6, "banana_plant": 1, "beach_almond": 2}}, key="place")
save("data/trees.json", tj)
# ---------- registry ----------
ch = load("docs/lore/characters.json")
grp = ch["people"].setdefault("The Twelve Isles (proposed)", [])
for pid, name, role, home, age, k, x, y, lines, L in P:
    upsert(grp, {"name": name, "where": "The Twelve Isles", "who": f"{role}, age {age}, from {home}.", "unique": "Lives and works in the Twelve Isles.",
      "design": {"appearance": f"{L['hairstyle'].capitalize()} hair, {L['outfit']}, {L['prop']}.", "signature": L["prop"], "hook": f"From {home}."}, "setting": "The Twelve Isles", "kingdom": "The Twelve Isles", "design_status": "draft", "proposed": True}, key="name")
upsert(grp, {"name": "Zahir the Counter", "where": "The Twelve Isles", "who": "Wandering shell counter and pearl diver, age 61. Only met through his logbook pages.", "unique": "Counts everything and writes it down.",
  "design": {"appearance": "Weathered, barefoot, a satchel of shells.", "signature": "logbook", "hook": "Left ten pages across the isles."}, "setting": "The Twelve Isles", "kingdom": "The Twelve Isles", "design_status": "draft", "proposed": True}, key="name")
save("docs/lore/characters.json", ch, 2)
# ---------- v0.29.2 hidden purple boxes (no unique weapon: those are one per large region) ----------
tj2 = load("data/treasure.json"); B = tj2["boxes"]
HID = {   # id: (x, y, reward, rumor)  one hidden purple box on every small isle
 "ti_kuda": (421, 585, {"gold": 60, "items": {"conch_shell": 2}}, "Behind the palms on Kuda Cay, a purple box holds the shells Zahir counted first."),
 "ti_thila": (435, 573, {"gold": 80, "items": {"pearl": 1}}, "On Thila Reef Cay, up from the dive edge, Zahir left a box for divers who say thank you."),
 "ti_faru": (453, 583, {"gold": 90, "items": {"sea_glass": 3}}, "On the far side of Faru Ring's pool, a purple box sits where the sand is the softest."),
 "ti_giri": (465, 593, {"gold": 140, "items": {"black_pearl": 1}}, "Aishath says Zahir hid a box of his best finds on Giri Rock, under the flat stone in the middle of the isle."),
 "ti_hithi": (473, 611, {"gold": 70, "items": {"pearl": 1, "conch_shell": 1}}, "Hithi Cay is quiet, so a purple box there is easy to miss. Look where the ripples end."),
 "ti_muli": (461, 627, {"gold": 100, "items": {"pearl": 2}}, "Muli Shoal, south edge, where the turtles nap: Zahir tucked a box into the sand."),
 "ti_nolhi": (425, 629, {"gold": 120, "items": {"pearl": 2, "sea_glass": 3}}, "Somewhere on Nolhi Cay, on the sheltered side of a fallen mast, a second box is said to sit waiting for someone who read the page."),
 "ti_sandy": (411, 643, {"gold": 60, "items": {"sea_glass": 2}}, "Sandy Kuda is tiny, but a purple box is buried at the high-tide line."),
 "ti_velaa": (435, 607, {"gold": 75, "items": {"conch_shell": 2, "sea_glass": 1}}, "Follow Velaa Spit to its tip and look back toward the lighthouse. A purple box is there."),
 "ti_dhoni": (417, 613, {"gold": 110, "items": {"black_pearl": 1}}, "On Dhoni Cay, close to the boatyard, Ibrahim says there is a box he is not allowed to mention."),
}
for pid, (x, y, rw, rumor) in HID.items():
    upsert(B, {"id": "sb_" + pid[3:], "place": pid, "x": x, "y": y, "reward": rw, "rumor": rumor})
save("data/treasure.json", tj2)
print("twelve isles: 4 items, 2 shops, 2 sea zones,", len(P), "people,", len(ISLES), "isles")
