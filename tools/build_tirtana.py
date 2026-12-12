#!/usr/bin/env python3
"""v0.32 Tirtana (DRAFT): the first town of Kingdom 5 (Thalassor), inspired by Indonesia. Idempotent. Run BEFORE tools/build_world.py.
The map (island, boardwalk, terraces, buildings) is in tools/build_world.py. This file writes the data: items, five shops, four housing plots and two unique
blueprints, ten people, a welcome quest, a sea zone, trees, one hidden box and the lore registry.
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
 {"id": "satay_skewer", "name": "Satay skewers", "value": 9, "color": "#b8703a", "use": {"heal": 26, "label": "Eat"}, "blurb": "Grilled meat on bamboo with a warm peanut sauce. Eat the first one before it cools, then admit you are on your third.", "icon": "pile", "cat": "food"},
 {"id": "kopi_tubruk", "name": "Kopi tubruk", "value": 7, "color": "#4a2a1a", "use": {"heal": 14, "label": "Drink"}, "blurb": "Coffee ground fine and steeped right in the glass. Let the grounds settle first. That is the whole trick.", "icon": "mug", "cat": "drink"},
 {"id": "sambal", "name": "Sambal", "value": 8, "color": "#c8302a", "blurb": "Crushed chili, shallot and lime. A little on the side, a lot on the brave.", "icon": "pile", "cat": "material"},
 {"id": "vanilla_pod", "name": "Vanilla pods", "value": 16, "color": "#3a2a20", "blurb": "Long dark pods that make the whole shelf smell like a very good dessert.", "icon": "pile", "cat": "material"},
 {"id": "black_pepper", "name": "Black pepper", "value": 12, "color": "#2a2a2e", "blurb": "Peppercorns from the coast. They were once worth their weight in gold, and the spice sellers have not forgotten.", "icon": "pile", "cat": "material"},
 {"id": "sandalwood", "name": "Sandalwood", "value": 38, "color": "#c8a070", "blurb": "Pale, sweet-smelling wood, carved into fans and beads. It keeps its scent for years.", "icon": "pile", "cat": "treasure"},
 {"id": "filigree_ring", "name": "Silver filigree ring", "value": 80, "color": "#d0d4dc", "blurb": "Fine silver wire wound into a lattice. It looks like lace and feels like a promise.", "icon": "gem", "cat": "treasure"}]:
    upsert(I, it)
save("data/items.json", ij)
# ---------- shops ----------
bj = load("data/businesses.json"); SH = bj["shops"]
SH["tir_spice_exchange"] = {"keeper": "Ni Luh Purnama", "greeting": "Cloves, nutmeg, pepper, vanilla. Put what you have on the scale. I will give you a price that makes us both a little unhappy.", "proposed": True,
  "buys": ["clove", "nutmeg", "black_pepper", "vanilla_pod", "sambal", "sandalwood", "sea_salt", "rice"],
  "sells": [{"id": "buy_clove", "name": "Cloves", "price": 14, "give": {"clove": 1}}, {"id": "buy_nutmeg", "name": "Nutmeg", "price": 18, "give": {"nutmeg": 1}}, {"id": "buy_pepper", "name": "Black pepper", "price": 15, "give": {"black_pepper": 1}}, {"id": "buy_vanilla", "name": "Vanilla pods", "price": 20, "give": {"vanilla_pod": 1}}]}
SH["tir_kopi_house"] = {"keeper": "Agus Widodo", "greeting": "Sit. Let the grounds settle. Everything else will settle too, if you give it a minute.", "proposed": True,
  "buys": ["kopi_tubruk", "satay_skewer", "egg", "coconut", "teh_manis", "sambal"],
  "sells": [{"id": "buy_kopi", "name": "Kopi tubruk", "price": 9, "give": {"kopi_tubruk": 1}}, {"id": "buy_satay", "name": "Satay skewers", "price": 11, "give": {"satay_skewer": 1}}, {"id": "buy_sambal", "name": "Sambal", "price": 10, "give": {"sambal": 1}}]}
SH["tir_batik_works"] = {"keeper": "Ratna Sumarni", "greeting": "Cloth, wax and dye. Touch the finished ones. The wet ones, please admire from a distance.", "proposed": True,
  "buys": ["batik_cloth", "silk_bolt", "wool", "sandalwood", "paper_lantern"],
  "sells": [{"id": "buy_batik", "name": "Batik cloth", "price": 50, "give": {"batik_cloth": 1}}, {"id": "buy_sandalwood", "name": "Sandalwood", "price": 46, "give": {"sandalwood": 1}}, {"id": "buy_silk", "name": "Bolt of silk", "price": 60, "give": {"silk_bolt": 1}}]}
SH["tir_jewel_hall"] = {"keeper": "Kadek Sudarma", "greeting": "Silver, stones and a little song. Bring me a pearl and I will tell you what it wants to be.", "proposed": True,
  "buys": ["pearl", "black_pearl", "sea_glass", "conch_shell", "cut_amethyst", "cut_emerald", "cut_sapphire", "cut_ruby", "filigree_ring"],
  "sells": [{"id": "buy_filigree", "name": "Silver filigree ring", "price": 105, "give": {"filigree_ring": 1}}, {"id": "buy_sea_glass", "name": "Sea glass", "price": 11, "give": {"sea_glass": 1}}]}
SH["tir_inn"] = {"keeper": "Ibu Siti Rahayu", "greeting": "Come in, come in. You look hungry. Everybody looks hungry. It is the best compliment I know.", "proposed": True,
  "buys": ["nasi_goreng", "satay_skewer", "rice", "egg", "kopi_tubruk", "teh_manis", "coconut"],
  "sells": [{"id": "buy_nasi", "name": "Nasi goreng", "price": 12, "give": {"nasi_goreng": 1}}, {"id": "buy_satay", "name": "Satay skewers", "price": 11, "give": {"satay_skewer": 1}}, {"id": "buy_teh", "name": "Sweet tea", "price": 7, "give": {"teh_manis": 1}}],
  "rooms": [{"id": "rest", "name": "A cushion in the courtyard", "kind": "rest", "fee": 3, "blurb": "Rest an hour and heal fully."}, {"id": "night", "name": "A room over the water", "kind": "night", "fee": 10, "after": 18, "blurb": "Sleep until 6 am. Open after 6 pm."}]}
save("data/businesses.json", bj)
# ---------- housing: two unique blueprints (Tirtana only) and four plots ----------
lj = load("data/land.json")
for b in [
 {"id": "tirtana_stilt", "name": "Harbor Stilt House", "sizes": ["small", "medium"], "level": 1, "roof": "#8a5a3a", "look": "stilt", "places": ["tirtana"],
  "blurb": "A teak house on tall posts over the harbor, with a wide porch for drying nets and a ladder straight to your boat. Rest and sleep here with the tide for company.",
  "stages": [{"name": "Posts", "needs": {"logs": 6, "stone": 2}, "xp": 40, "minutes": 90}, {"name": "Floor and frame", "needs": {"logs": 4, "plank": 8}, "xp": 60, "minutes": 120}, {"name": "Thatch roof", "needs": {"plank": 8, "logs": 4}, "xp": 80, "minutes": 120}]},
 {"id": "joglo_house", "name": "Joglo House", "sizes": ["medium"], "level": 2, "roof": "#6a3a2a", "look": "joglo", "places": ["tirtana"],
  "blurb": "A noble timber house under a tall stepped roof, with four carved posts at its heart and a deep verandah. Rest and sleep here, and receive guests in style.",
  "stages": [{"name": "Foundation and posts", "needs": {"stone": 10, "logs": 6}, "xp": 50, "minutes": 120}, {"name": "Frame and walls", "needs": {"logs": 6, "plank": 10}, "xp": 80, "minutes": 150}, {"name": "Stepped roof", "needs": {"plank": 12, "stone": 6, "logs": 4}, "xp": 110, "minutes": 180}]}]:
    upsert(lj["blueprints"], b)
S = "Nyoman Sari"
for p in [
 {"id": "tr_stilt1", "name": "Harbor Lot 1", "place": "tirtana", "rect": [738, 620, 5, 4], "size": "small", "price": 500, "seller": S, "blurb": "A shallow bay on the south shore, where the fishing prahus line up at dawn."},
 {"id": "tr_stilt2", "name": "Harbor Lot 2", "place": "tirtana", "rect": [752, 620, 5, 4], "size": "small", "price": 520, "seller": S, "blurb": "Next to the boatwrights, so you will always know what is being built and how well."},
 {"id": "tr_joglo1", "name": "Pendopo Hill Lot", "place": "tirtana", "rect": [722, 582, 7, 5], "size": "medium", "price": 1500, "seller": S, "blurb": "A wide lot on the rise west of the Raja's Pendopo. The postholes are measured out already."},
 {"id": "tr_joglo2", "name": "Terrace View Lot", "place": "tirtana", "rect": [755, 582, 7, 5], "size": "medium", "price": 1550, "seller": S, "blurb": "A lot looking east over the rice terraces. The evenings here come in gold."}]:
    upsert(lj["plots"], p)
save("data/land.json", lj)
# ---------- people ----------
P = [
 ("gede_santika", "Gede Santika", "Harbor master", "Tirtana", 54, 0, 722, 602,
  ["Gede Santika, harbor master. Tirtana welcomed ships before it had a name. The name came later, mostly as an argument.", "Spice goes out and silk comes in. Pearls go in both directions and nobody can agree which way is profit.", "If you want to know who is in port, ask me. If you want to know why, ask Ni Luh. She knows everyone's business and is polite about it."],
  look("male", "stocky", "short", "none", "mature", "calm", "coat", "scroll", "none", "grounded", "scarf", "#2a8a8a", "#e8e0c8", "#1a2a3a", "#8a5a38", "#a8a8a8", "#3a2a1a")),
 ("ni_luh_purnama", "Ni Luh Purnama", "Spice trader", "Tirtana", 46, 1, 731, 602,
  ["Ni Luh Purnama. Cloves, nutmeg, pepper, vanilla. Four words and a whole economy.", "A fair price makes both sides a little unhappy and very well fed. I have not found a better recipe.", "Bring me spice from the tidegate customs and I will tell you what the coast thinks of it. Usually that it is a little dry."],
  look("female", "athletic", "braid", "headwrap", "round", "smile", "apron", "basket", "none", "graceful", "scarf", "#b8602e", "#f0d060", "#3a2a1a", "#8a5a38", "#1a1410", "#3a2418")),
 ("agus_widodo", "Agus Widodo", "Coffee house owner", "Tirtana", 40, 2, 760, 602,
  ["Agus Widodo. Kopi tubruk. Grounds in the glass, hot water on top, and patience on the side.", "Let it settle. That is all the advice I have, and it works for coffee, arguments and most mistakes.", "The satay next door is not my business, but I send people there. We are neighbors in every sense that counts."],
  look("male", "athletic", "short", "none", "warm", "smile", "tunic", "mug", "rolled sleeve", "graceful", "scarf", "#5a3a2a", "#f0e0b0", "#1a3a3a", "#8a5a38", "#14100e", "#3a2418")),
 ("ratna_sumarni", "Ratna Sumarni", "Batik artist", "Tirtana", 52, 3, 769, 602,
  ["Ratna Sumarni. I draw with hot wax, then I dye what is left. The patterns are the places the dye did not go. That is the whole secret.", "Every pattern has a name. This one is rain on rice. That one is a crab who hates being photographed.", "A mistake is just a new pattern nobody planned. Some of my best cloths were mistakes. I will deny it if you quote me."],
  look("female", "lean", "updo", "none", "calm", "smile", "dress", "brush", "none", "graceful", "scarf", "#3a4a8a", "#f0d890", "#2a1a14", "#8a5a38", "#14100e", "#3a2418")),
 ("raden_hartono", "Raden Hartono", "Steward of the Raja's Pendopo", "Tirtana", 59, 4, 743, 591,
  ["Raden Hartono, steward of the Pendopo. I set the cushions, I pour the tea and I know exactly who sits where. It is the quietest power in the kingdom.", "The Raja receives guests in this hall. Not every day, and not every guest. If you bring something worth a good story, I will see that the story gets to the right ears.", "The Raja likes cloves and nutmeg in the tea, as a gesture. Five cloves, three nutmegs. I will not say who told you."],
  look("male", "lean", "buzz", "none", "mature", "calm", "robe", "scroll", "none", "grounded", "sash", "#6a3a2a", "#e8c870", "#2a1a14", "#8a5a38", "#a8a8a8", "#3a2a1a")),
 ("ibu_siti_rahayu", "Ibu Siti Rahayu", "Innkeeper", "Tirtana", 58, 5, 725, 614,
  ["Ibu Siti Rahayu. Come in. You look hungry. Everybody looks hungry. It is the best compliment I know.", "A guest is a relative who has not yet been fed. I treat everyone like family, and I charge accordingly.", "The frangipani blooms at night. It is the one time I let myself sit down."],
  look("female", "stocky", "updo", "none", "round", "warm", "dress", "ladle", "none", "grounded", "sash", "#a8402a", "#f0d890", "#2a1a14", "#7a4a2e", "#a8a8a8", "#3a2418")),
 ("kadek_sudarma", "Kadek Sudarma", "Jewel enchanter", "Tirtana", 48, 6, 735, 614,
  ["Kadek Sudarma. I set stones and I sing to them. Thalassor's best white magic is the kind you wear on your hand.", "An enchantment is a favor you ask the world to remember. Silver remembers best, and a pearl never forgets.", "Bring me a pearl and I will tell you what it wants to be. Sometimes it wants to be a pearl. I am not offended."],
  look("male", "lean", "short", "none", "mature", "smile", "tunic", "hammer", "none", "grounded", "scarf", "#8a2a4a", "#e0d0e8", "#2a1a14", "#8a5a38", "#14100e", "#3a2418")),
 ("joko_prasetyo", "Joko Prasetyo", "Prahu boatwright", "Tirtana", 56, 7, 764, 614,
  ["Joko Prasetyo, boatwright. A prahu is joined with wooden pegs and nothing else. Nails rust. Wood remembers.", "The outrigger is the clever part. It keeps the boat honest and the sailors humble.", "If you ever want your own boat, come and see me when the fleet is quiet. I build slowly and I build to last."],
  look("male", "stocky", "buzz", "straw hat", "round", "warm", "tunic", "hammer", "rolled sleeve", "grounded", "sash", "#7a5a3a", "#e8d098", "#2a1a14", "#7a4a2e", "#a8a8a8", "#3a2a1a")),
 ("laras_wulandari", "Laras Wulandari", "Gamelan player", "Tirtana", 33, 8, 741, 596,
  ["Laras Wulandari. Gamelan. Bronze gongs, bronze keys, and twelve people who must all breathe at the same time.", "No one plays it alone. If a gong sounds, the whole room answers. I love that. It is the opposite of a solo.", "We play at dusk by the pendopo. Come early and sit where you can feel the low gong in your chest."],
  look("female", "lean", "braid", "none", "calm", "smile", "dress", "mallet", "none", "graceful", "scarf", "#c8a050", "#f0e0a0", "#2a1a14", "#8a5a38", "#14100e", "#3a2418")),
 ("nyoman_sari", "Nyoman Sari", "Land agent for Tirtana", "Tirtana", 47, 9, 748, 604,
  ["Nyoman Sari. I sell the harbor lots and the hill lots. Stilt houses go on the bay and joglo houses go on the hill. A joglo needs four posts and four years of patience.", "A joglo house has a high stepped roof. People say it lets the heat out and the dignity in. I say it is simply very beautiful.", "Buy whichever lot you can see yourself waking up in. That is the only advice I charge nothing for."],
  look("female", "athletic", "braid", "none", "warm", "smile", "coat", "scroll", "none", "graceful", "scarf", "#8a5a3a", "#f0d890", "#1a3a3a", "#8a5a38", "#14100e", "#3a2418")),
]
nj = load("data/npcs.json"); N = nj["npcs"]; sj = load("data/sprites.json")
for pid, name, role, home, age, k, x, y, lines, L in P:
    d = {"id": pid, "name": name, "x": x, "y": y, "cloak": L["primary"], "skin": L["skin"], "role": role, "where": "Tirtana", "lines": lines, "proposed": True,
         "bio": f"{role}, from {home}. PROPOSED character, DRAFT lines.", "likes": ["bread"], "tags": "original fantasy RPG Tirtana character"}
    if pid == "raden_hartono":
        d["quest"] = "raja_table"
        d["stages"] = [{"if": [], "unless": ["rajaTable"], "atQuest": ["raja_table", 1], "has": {"clove": 5, "nutmeg": 3}, "take": {"clove": 5, "nutmeg": 3}, "set": ["rajaTable"], "toast": "A gift for the Raja's table", "log": "House {house} brought spice for the Raja's table",
          "lines": ["Five cloves and three nutmegs, the exact count. The Raja will taste it tonight and say nothing, which is how you will know it was perfect. Thank you. The Pendopo remembers its friends."]}]
    upsert(N, d)
    r = rec(pid, name, age, 32100 + k, L); r["kingdom"] = "Tirtana (Thalassor)"; r["variant"] = "exp1_tirtana_" + pid
    sj["people"][pid] = r
save("data/npcs.json", nj); save("data/sprites.json", sj)
# ---------- the quest ----------
qj = load("data/quests.json")
upsert(qj["quests"], {"id": "raja_table", "title": "A Gift for the Raja's Table", "giver": "raden_hartono", "kind": "chain", "appearsWhen": [{"type": "flag", "id": "kingdom5Linked"}],
  "hint": "Raden Hartono, steward of the Raja's Pendopo in Tirtana, wants five cloves and three nutmegs for the Raja's tea.",
  "done": [["Raden", "The Raja tasted it and said nothing. That is the highest praise this house gives. Welcome to Thalassor."]],
  "steps": [
    {"text": "Hear Raden Hartono out.", "dialog": [["Raden", "The Raja takes tea in the Pendopo each evening. A gift for the table is the custom for a newcomer: five cloves and three nutmegs, no more and no less."], ["Raden", "You can buy them at the Spice Exchange here, or at the customs hall at the Tidegate. Either will do. I will not ask which."]]},
    {"text": "Bring Raden Hartono five cloves and three nutmegs.", "wait": {"flag": "rajaTable"}, "mapTargets": [{"npc": "raden_hartono"}], "again": [["Raden", "Five cloves and three nutmegs, for the Raja's tea. The Spice Exchange sells them, as does the customs hall at the Tidegate."]]},
    {"text": "Hear Raden's thanks.", "dialog": [["Raden", "Tonight the Raja will taste the tea. I will let you know if there is a word. There will not be. That is how you will know."]]}],
  "reward": {"gold": 200, "flags": {"tirtanaWelcomed": True}}})
save("data/quests.json", qj)
# ---------- sea zone ----------
zj = load("data/seazones.json")
upsert(zj["zones"], {"id": "sz_spice_coast", "name": "The Spice Coast Waters", "rect": [696, 552, 809, 648], "level": 3, "blurb": "Warm, green-blue water along Thalassor's first coast. Turtles in the shallows, octopus in the reefs and prahus everywhere."})
zj["zones"].sort(key=lambda q: {"sz_rift": 0, "sz_trench": 1, "sz_lagoon": 2, "sz_outer_reef": 3, "sz_delta": 4, "sz_tidegate": 5, "sz_coral_approach": 6, "sz_spice_coast": 7}.get(q["id"], 8))
save("data/seazones.json", zj)
# ---------- trees ----------
tj = load("data/trees.json")
for b in tj["biomes"]:
    if b["id"] == "islands" and "tirtana" not in b["places"]: b["places"].append("tirtana")
upsert(tj["groves"], {"place": "tirtana", "on": "n", "n": 26, "mix": {"coconut_palm": 5, "banana_plant": 2, "beach_almond": 1, "mango_tree": 2}}, key="place")
save("data/trees.json", tj)
# ---------- hidden box ----------
tj2 = load("data/treasure.json")
upsert(tj2["boxes"], {"id": "sb_tirtana", "place": "tirtana", "x": 724, "y": 624, "reward": {"gold": 140, "items": {"vanilla_pod": 3, "sandalwood": 1}}, "rumor": "Gede says a purple box is buried on the south shore, where the first prahu ever built in Tirtana was pulled up and left to rest."})
save("data/treasure.json", tj2)
# ---------- registry ----------
ch = load("docs/lore/characters.json")
grp = ch["people"].setdefault("Thalassor: Tirtana (proposed)", [])
for pid, name, role, home, age, k, x, y, lines, L in P:
    upsert(grp, {"name": name, "where": "Tirtana", "who": f"{role}, age {age}, from {home}.", "unique": "Lives and works in Tirtana.",
      "design": {"appearance": f"{L['hairstyle'].capitalize()} hair, {L['outfit']}, {L['prop']}.", "signature": L["prop"], "hook": f"From {home}."}, "setting": "Thalassor", "kingdom": "Thalassor", "design_status": "draft", "proposed": True}, key="name")
save("docs/lore/characters.json", ch, 2)
print("tirtana: 7 items, 5 shops, 4 plots, 2 blueprints, 1 quest, 1 sea zone, 1 hidden box,", len(P), "people")
