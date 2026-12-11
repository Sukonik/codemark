#!/usr/bin/env python3
"""v0.30 Lienhoa (DRAFT): a lantern town in a river delta, inspired by Vietnam, east of the Twelve Isles. Idempotent. Run BEFORE tools/build_world.py.
The map (island, canals, terraces, floating market, buildings, piers) is in tools/build_world.py. This file writes the data: items, shops, housing plots and
two unique blueprints, ten people plus a land agent, sea zone, trees, one hidden box and the lore registry.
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
# ---------- items ----------
ij = load("data/items.json"); I = ij["items"]
for it in [
 {"id": "noodle_soup", "name": "Rice noodle soup", "value": 9, "color": "#e8c878", "use": {"heal": 28, "label": "Eat"}, "blurb": "Clear broth, rice noodles, herbs and lime. It tastes like someone has been up since four.", "icon": "mug", "cat": "food"},
 {"id": "banh_mi", "name": "Crusty banh mi", "value": 6, "color": "#d8a860", "use": {"heal": 20, "label": "Eat"}, "blurb": "A crackling roll stuffed with pickles, herbs and something savory. Eat it standing up.", "icon": "pile", "cat": "food"},
 {"id": "egg_coffee", "name": "Egg coffee", "value": 8, "color": "#c89a58", "use": {"heal": 14, "label": "Drink"}, "blurb": "Dark coffee under a cloud of whisked egg cream. It sounds wrong and it is not.", "icon": "mug", "cat": "drink"},
 {"id": "lotus_tea", "name": "Lotus tea", "value": 6, "color": "#e8c8d0", "use": {"heal": 12, "label": "Drink"}, "blurb": "Green tea scented overnight inside a lotus flower. Quiet in a cup.", "icon": "mug", "cat": "drink"},
 {"id": "fish_sauce", "name": "Fish sauce", "value": 7, "color": "#a8602a", "blurb": "Amber, salty and bold. A little goes a very long way.", "icon": "pile", "cat": "material"},
 {"id": "lotus_seed", "name": "Lotus seeds", "value": 5, "color": "#e8e0c0", "blurb": "Pale seeds from the pond. Good in soup, better in sweets.", "icon": "pile", "cat": "material"},
 {"id": "silk_bolt", "name": "Bolt of silk", "value": 45, "color": "#c8402a", "blurb": "Soft, bright and woven by hand on the loom at the back of the shop.", "icon": "pile", "cat": "material"},
 {"id": "paper_lantern", "name": "Paper lantern", "value": 18, "color": "#f0a830", "blurb": "Folded paper, thin bamboo and a wish for the wick.", "icon": "pile", "cat": "treasure"},
 {"id": "conical_hat", "name": "Conical hat", "value": 20, "color": "#d8b068", "blurb": "A palm-leaf cone, light as a breath. Shade, rain cover and a very good bowl.", "icon": "pile", "cat": "treasure"},
 {"id": "pineapple", "name": "Pineapple", "value": 6, "color": "#e8c030", "use": {"heal": 10, "label": "Eat"}, "blurb": "Sweet enough to apologize for the spikes.", "icon": "pile", "cat": "food"},
 {"id": "dragon_fruit", "name": "Dragon fruit", "value": 9, "color": "#d8408a", "use": {"heal": 12, "label": "Eat"}, "blurb": "Bright pink outside, speckled white inside, and not nearly as fierce as it sounds.", "icon": "pile", "cat": "food"}]:
    upsert(I, it)
save("data/items.json", ij)
# ---------- shops ----------
bj = load("data/businesses.json"); SH = bj["shops"]
SH["lh_steam_pot"] = {"keeper": "Bui Thi Lan", "greeting": "Sit anywhere there is a stool. The broth is hot and the noodles do not wait for anyone, not even you.", "proposed": True,
  "buys": ["rice", "egg", "fish_sauce", "mackerel", "snapper", "sea_salt", "lotus_seed"],
  "sells": [{"id": "buy_noodle_soup", "name": "Rice noodle soup", "price": 12, "give": {"noodle_soup": 1}}, {"id": "buy_banh_mi", "name": "Crusty banh mi", "price": 8, "give": {"banh_mi": 1}}, {"id": "buy_lotus_tea", "name": "Lotus tea", "price": 7, "give": {"lotus_tea": 1}}],
  "rooms": [{"id": "rest", "name": "A stool by the window", "kind": "rest", "fee": 3, "blurb": "Rest an hour and heal fully."}]}
SH["lh_egg_coffee"] = {"keeper": "Pham Minh Chau", "greeting": "One egg coffee. Do not ask what is in it until you have finished. Then ask. I love explaining.", "proposed": True,
  "buys": ["egg", "honey", "tea_leaves", "coconut", "black_tea", "lotus_tea"],
  "sells": [{"id": "buy_egg_coffee", "name": "Egg coffee", "price": 10, "give": {"egg_coffee": 1}}, {"id": "buy_lotus_tea", "name": "Lotus tea", "price": 7, "give": {"lotus_tea": 1}}, {"id": "buy_banh_mi", "name": "Crusty banh mi", "price": 8, "give": {"banh_mi": 1}}],
  "rooms": [{"id": "night", "name": "A room above the shop", "kind": "night", "fee": 10, "after": 18, "blurb": "Sleep until 6 am. Open after 6 pm."}]}
SH["lh_silk_lanterns"] = {"keeper": "Le Thu Ha", "greeting": "Silk by the bolt, lanterns by the wish. Touch the silk. Everyone does. It is allowed.", "proposed": True,
  "buys": ["silk_bolt", "paper_lantern", "conical_hat", "wool", "bamboo"],
  "sells": [{"id": "buy_silk_bolt", "name": "Bolt of silk", "price": 60, "give": {"silk_bolt": 1}}, {"id": "buy_paper_lantern", "name": "Paper lantern", "price": 24, "give": {"paper_lantern": 1}}, {"id": "buy_conical_hat", "name": "Conical hat", "price": 26, "give": {"conical_hat": 1}}]}
SH["lh_market_hall"] = {"keeper": "Vo Van Tam", "greeting": "Rice, salt, sauce and seeds. Bring me what the delta grows and I will pay a fair price. I have all day.", "proposed": True,
  "buys": ["rice", "fish_sauce", "lotus_seed", "egg", "honey", "sea_salt", "mackerel", "snapper", "bamboo"],
  "sells": [{"id": "buy_rice", "name": "Rice", "price": 6, "give": {"rice": 1}}, {"id": "buy_fish_sauce", "name": "Fish sauce", "price": 9, "give": {"fish_sauce": 1}}, {"id": "buy_lotus_seed", "name": "Lotus seeds", "price": 7, "give": {"lotus_seed": 1}}, {"id": "buy_salt", "name": "Sea salt", "price": 9, "give": {"sea_salt": 1}}]}
SH["lh_boat_fruit"] = {"keeper": "Ngo Thi Mai", "greeting": "Pineapple, dragon fruit, green coconut. Pick one. Bring small change. I will know if you did not.", "proposed": True,
  "buys": ["pineapple", "dragon_fruit", "coconut", "lotus_seed"],
  "sells": [{"id": "buy_pineapple", "name": "Pineapple", "price": 8, "give": {"pineapple": 1}}, {"id": "buy_dragon_fruit", "name": "Dragon fruit", "price": 12, "give": {"dragon_fruit": 1}}, {"id": "buy_coconut", "name": "Fresh coconut", "price": 6, "give": {"coconut": 1}}]}
SH["lh_boat_craft"] = {"keeper": "Hoang Van Khoa", "greeting": "A hat for a story, or a hat for coins. I prefer the story but the boat prefers the coins.", "proposed": True,
  "buys": ["conical_hat", "bamboo", "silk_bolt", "paper_lantern", "lotus_seed"],
  "sells": [{"id": "buy_conical_hat", "name": "Conical hat", "price": 26, "give": {"conical_hat": 1}}, {"id": "buy_bamboo", "name": "Bamboo", "price": 6, "give": {"bamboo": 1}}, {"id": "buy_paper_lantern", "name": "Paper lantern", "price": 24, "give": {"paper_lantern": 1}}]}
save("data/businesses.json", bj)
# ---------- housing: two unique blueprints (Lienhoa only) and six plots ----------
lj = load("data/land.json")
for b in [
 {"id": "lienhoa_stilt", "name": "Canal Stilt House", "sizes": ["small", "medium"], "level": 1, "roof": "#7a5a3a", "look": "stilt", "places": ["lienhoa"],
  "blurb": "A thatched house on tall posts above the canal, with a plank porch and a boat tied at the step. Rest and sleep here with the water talking under the floor.",
  "stages": [{"name": "Posts", "needs": {"logs": 6, "stone": 2}, "xp": 40, "minutes": 90}, {"name": "Floor and walls", "needs": {"logs": 4, "plank": 8}, "xp": 60, "minutes": 120}, {"name": "Thatch roof", "needs": {"plank": 8, "logs": 4}, "xp": 80, "minutes": 120}]},
 {"id": "ochre_shophouse", "name": "Ochre Shophouse", "sizes": ["medium"], "level": 2, "roof": "#7a4a2a", "look": "ochre", "places": ["lienhoa"],
  "blurb": "A narrow, tall house in warm yellow with green shutters, a tiled roof and a lantern over the door. Rest and sleep here, and sit on the step to watch the street go by.",
  "stages": [{"name": "Foundation", "needs": {"stone": 10, "logs": 4}, "xp": 50, "minutes": 120}, {"name": "Walls and shutters", "needs": {"stone": 8, "plank": 10}, "xp": 80, "minutes": 150}, {"name": "Tile roof and lantern", "needs": {"plank": 10, "stone": 6, "logs": 4}, "xp": 110, "minutes": 180}]}]:
    upsert(lj["blueprints"], b)
S = "Hoang Thi Nga"
for p in [
 {"id": "lh_canal1", "name": "Canal Lot 1", "place": "lienhoa", "rect": [538, 619, 5, 4], "size": "small", "price": 480, "seller": S, "blurb": "On the south bank of the long canal, next to the avenue bridge. The boats go past all morning and wave."},
 {"id": "lh_canal2", "name": "Canal Lot 2", "place": "lienhoa", "rect": [551, 619, 5, 4], "size": "small", "price": 500, "seller": S, "blurb": "A quiet bank on the east side of the avenue. Frogs sing here after the rain."},
 {"id": "lh_canal3", "name": "Canal Lot 3", "place": "lienhoa", "rect": [557, 619, 5, 4], "size": "small", "price": 520, "seller": S, "blurb": "The last lot on the canal, where the delta opens out into the sea."},
 {"id": "lh_house1", "name": "Lotus Street Shophouse", "place": "lienhoa", "rect": [530, 578, 6, 5], "size": "medium", "price": 1450, "seller": S, "blurb": "A tall narrow lot north of the pagoda pond. Ground floor for a shop, upper floor for a bed and a balcony."},
 {"id": "lh_house2", "name": "Ferry Hill Shophouse", "place": "lienhoa", "rect": [523, 584, 6, 5], "size": "medium", "price": 1400, "seller": S, "blurb": "A lot by the water on the west side, with the ferry bell in the morning and no other noise."},
 {"id": "lh_terrace_farm", "name": "Terrace Farm", "place": "lienhoa", "rect": [556, 577, 6, 4], "size": "medium", "price": 900, "seller": S, "blurb": "Farm land at the top of the rice terraces, with a ditch of clean water and a barn to build. It pays a little rice money every morning."}]:
    upsert(lj["plots"], p)
save("data/land.json", lj)
# ---------- people ----------
P = [
 ("tran_quoc_hung", "Tran Quoc Hung", "Ferry house clerk", "Lienhoa", 52, 0, 523, 602,
  ["Tran Quoc Hung. I write down the boats. The delta has more boats than people and exactly the same number of opinions about them.", "The ferry runs between the Twelve Isles and our landing. Forty gold, no haggling. I tried haggling once and the ferry left without me.", "If you are lost, follow the lanterns. They all lead to the square, or to dinner. Both are good."],
  look("male", "lean", "short", "none", "mature", "calm", "coat", "scroll", "none", "grounded", "scarf", "#3a6a8a", "#e8e0c8", "#1a2a3a", "#8a5a38", "#a8a8a8", "#3a2a1a")),
 ("bui_thi_lan", "Bui Thi Lan", "Noodle cook", "Lienhoa", 48, 1, 532, 602,
  ["Bui Thi Lan. The broth is the whole shop. The rest is a table and a smile.", "Bring me eggs, rice and fish and I will turn them into breakfast. You will not even need to say please.", "People ask for the recipe. I give them a bowl. It is the same thing, but warmer."],
  look("female", "stocky", "updo", "headwrap", "round", "warm", "apron", "ladle", "rolled sleeve", "grounded", "sash", "#7a4a2a", "#f0d890", "#2a1a14", "#8a5a38", "#14100e", "#3a2418")),
 ("pham_minh_chau", "Pham Minh Chau", "Coffee house owner", "Lienhoa", 39, 2, 560, 602,
  ["Pham Minh Chau. Egg coffee. Yes, egg. Trust me for exactly one cup.", "Coffee in the morning, tea in the afternoon, and in between, I whisk. My wrist has opinions.", "If you bring me honey, I will put it in something. I do not promise it will be a good idea, but it will be sweet."],
  look("male", "athletic", "short", "none", "warm", "smile", "tunic", "mug", "rolled sleeve", "graceful", "scarf", "#2a6a5a", "#f0e0b0", "#1a3a3a", "#8a5a38", "#14100e", "#3a2418")),
 ("le_thu_ha", "Le Thu Ha", "Silk weaver and lantern maker", "Lienhoa", 44, 3, 569, 602,
  ["Le Thu Ha. I weave and I fold. A lantern takes an hour and a wish takes the rest of the evening.", "Silk comes off the loom a thread at a time. You cannot hurry it, and you would not want the kind of silk that let you.", "Hold a lantern up to your face. See? Everyone looks kinder in lantern light. It is the whole reason I do this."],
  look("female", "lean", "braid", "none", "calm", "smile", "dress", "lantern", "none", "graceful", "scarf", "#8a3a2a", "#f0c860", "#2a1a14", "#8a5a38", "#14100e", "#3a2418")),
 ("thay_minh_tue", "Thay Minh Tue", "Keeper of the Lotus Pillar", "Lienhoa", 67, 4, 544, 593,
  ["Thay Minh Tue. I keep the pagoda, the bell and the pond. The pond is the more difficult of the three.", "A lotus grows out of mud and never seems embarrassed about it. I try to learn from that, a little more each season.", "Ring the bell once, softly. It carries over the whole delta, and every boat hears it a little differently."],
  look("male", "lean", "buzz", "none", "mature", "calm", "robe", "scroll", "none", "grounded", "sash", "#c88a1a", "#f4e0a0", "#3a2a1a", "#9a6a42", "#a8a8a8", "#3a2a1a")),
 ("nguyen_hoang_yen", "Nguyen Hoang Yen", "Water puppet troupe leader", "Lienhoa", 51, 5, 526, 612,
  ["Nguyen Hoang Yen. We make dragons dance on a pond. The puppeteers stand in the water to their waists, and not one of them has ever complained. They are very well paid in applause.", "The stories are old. A dragon, a fisher, a buffalo boy and a very smug fish. The fish always wins, and it never gets less funny.", "If you hear drums at dusk, come early. The front row gets splashed. It is considered an honor."],
  look("female", "athletic", "updo", "none", "mature", "smile", "robe", "scroll", "none", "graceful", "scarf", "#a8402a", "#f0d070", "#2a1a14", "#8a5a38", "#14100e", "#3a2418")),
 ("vo_van_tam", "Vo Van Tam", "Market hall keeper", "Lienhoa", 58, 6, 539, 612,
  ["Vo Van Tam. I keep the hall. Rice from the terraces, fish sauce from the barrels, seeds from the pond. All of it is fair.", "A market is a conversation with a scale in the middle. Bring me what you have and we will talk about what it weighs.", "The first stall opens at four, when the boats come in. By seven the shouting is the finest music in the delta."],
  look("male", "stocky", "buzz", "straw hat", "round", "warm", "apron", "basket", "rolled sleeve", "grounded", "sash", "#c8a050", "#e8d8a0", "#2a1a14", "#7a4a2e", "#a8a8a8", "#3a2a1a")),
 ("dang_van_bao", "Dang Van Bao", "Head weaver of the basket cooperative", "Lienhoa", 46, 7, 559, 612,
  ["Dang Van Bao. I lead the weavers. A good basket knows exactly what it is carrying, and a bad one finds out the hard way.", "The round boats we make are called thung chai in the old tongue, and they spin in circles when you paddle them badly. You will paddle them badly. We all did.", "Bamboo, always bamboo. If you have some, bring it. We never have enough and we will never say so."],
  look("male", "lean", "short", "straw hat", "mature", "calm", "tunic", "basket", "rolled sleeve", "grounded", "sash", "#3a6a8a", "#e8d098", "#1a2a3a", "#7a4a2e", "#a8a8a8", "#3a2a1a")),
 ("ngo_thi_mai", "Ngo Thi Mai", "Fruit boat seller", "Lienhoa", 36, 8, 539, 637,
  ["Ngo Thi Mai. The first rule of the floating market is you hear it before you see it. The second is bring small change.", "I sell what grows around the delta. Pineapple, dragon fruit, coconut. If I run out, I shout until a boat brings me more.", "Wave at the boats. They wave back. It is how you know you are not in a dream."],
  look("female", "athletic", "braid", "headwrap", "warm", "smile", "dress", "basket", "none", "graceful", "scarf", "#c8802a", "#f0e0a0", "#2a1a14", "#8a5a38", "#14100e", "#3a2418")),
 ("hoang_van_khoa", "Hoang Van Khoa", "Hat and paper seller", "Lienhoa", 61, 9, 552, 637,
  ["Hoang Van Khoa. A hat for a story, or a hat for coins. I will take either, but the boat prefers the coins.", "I have been up and down the delta forty years. The river changes every year. It does not tell me the plan.", "The best price for a conical hat is a good argument. I have never lost one. Not once. Please try."],
  look("male", "lean", "buzz", "straw hat", "mature", "calm", "tunic", "fish", "none", "grounded", "sash", "#8a6a3a", "#e8d8a0", "#2a1a14", "#7a4a2e", "#d8d8d8", "#3a2a1a")),
 ("hoang_thi_nga", "Hoang Thi Nga", "Land agent for Lienhoa", "Lienhoa", 49, 10, 552, 602,
  ["Hoang Thi Nga. I sell the lots on the canal, the shophouses by the pond and the farm on the terraces. All of them have a view and a story.", "Stilt houses go on the canal and ochre shophouses go on the pond streets. Build either and the neighbors will bring you tea.", "A shophouse is a shop below and a bed above. It is the tidiest idea a town ever had."],
  look("female", "lean", "braid", "none", "calm", "smile", "coat", "scroll", "none", "graceful", "scarf", "#2a6a5a", "#f0d890", "#1a3a3a", "#8a5a38", "#14100e", "#3a2418")),
]
nj = load("data/npcs.json"); N = nj["npcs"]; sj = load("data/sprites.json")
for pid, name, role, home, age, k, x, y, lines, L in P:
    upsert(N, {"id": pid, "name": name, "x": x, "y": y, "cloak": L["primary"], "skin": L["skin"], "role": role, "where": "Lienhoa", "lines": lines, "proposed": True,
      "bio": f"{role}, from {home}. PROPOSED character, DRAFT lines.", "likes": ["bread"], "tags": "original fantasy RPG Lienhoa character"})
    r = rec(pid, name, age, 30100 + k, L); r["kingdom"] = "Lienhoa (Gate Isles)"; r["variant"] = "exp1_lienhoa_" + pid
    sj["people"][pid] = r
save("data/npcs.json", nj); save("data/sprites.json", sj)
# ---------- sea zone ----------
zj = load("data/seazones.json")
upsert(zj["zones"], {"id": "sz_delta", "name": "The Lotus Delta Waters", "rect": [484, 552, 589, 648], "level": 2, "blurb": "Warm, brown-green water full of boats and herons. Turtles, octopus and the odd jellyfish drift past the floating market."})
zj["zones"].sort(key=lambda q: {"sz_rift": 0, "sz_trench": 1, "sz_lagoon": 2, "sz_outer_reef": 3, "sz_delta": 4}.get(q["id"], 5))
save("data/seazones.json", zj)
# ---------- trees ----------
tj = load("data/trees.json")
for b in tj["biomes"]:
    if b["id"] == "islands" and "lienhoa" not in b["places"]: b["places"].append("lienhoa")
upsert(tj["groves"], {"place": "lienhoa", "on": "n", "n": 24, "mix": {"coconut_palm": 5, "banana_plant": 2, "beach_almond": 1, "mango_tree": 1}}, key="place")
save("data/trees.json", tj)
# ---------- one hidden box by the lotus pond ----------
tj2 = load("data/treasure.json")
upsert(tj2["boxes"], {"id": "sb_lienhoa", "place": "lienhoa", "x": 535, "y": 587, "reward": {"gold": 120, "items": {"lotus_seed": 3, "paper_lantern": 1}}, "rumor": "Thay Minh Tue says a purple box rests on the west bank of the lotus pond, where the lilies are thickest."})
save("data/treasure.json", tj2)
# ---------- registry ----------
ch = load("docs/lore/characters.json")
grp = ch["people"].setdefault("Gate Isles: Lienhoa (proposed)", [])
for pid, name, role, home, age, k, x, y, lines, L in P:
    upsert(grp, {"name": name, "where": "Lienhoa", "who": f"{role}, age {age}, from {home}.", "unique": "Lives and works in Lienhoa.",
      "design": {"appearance": f"{L['hairstyle'].capitalize()} hair, {L['outfit']}, {L['prop']}.", "signature": L["prop"], "hook": f"From {home}."}, "setting": "Gate Isles", "kingdom": "Gate Isles", "design_status": "draft", "proposed": True}, key="name")
save("docs/lore/characters.json", ch, 2)
print("lienhoa: 11 items, 6 shops, 6 plots, 2 blueprints, 1 sea zone, 1 hidden box,", len(P), "people")
