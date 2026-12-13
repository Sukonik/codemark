#!/usr/bin/env python3
"""v0.36.4 The Shademere swamp and Lumot, Kingdom 6, second slice (DRAFT; Philippines inspired). Idempotent. Run AFTER tools/build_shademere.py and BEFORE tools/build_world.py.
The map (swamp, pools, boardwalk, Lumot's hill and terraces) is in tools/build_world.py (LM_*). This file writes the data: five items, five shops, nine people, a rope quest linking
Kawayan and Lumot, housing (two blueprints, lots in Kawayan and Lumot), trees, two hidden boxes, World Map entries and the lore registry.
Every character is proposed and every line is DRAFT until Nate reviews it. Player-facing text: conversational, no em dashes."""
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
ij = load("data/items.json"); I = ij["items"]
for it in [
 {"id": "bibingka", "name": "Bibingka", "value": 8, "color": "#d8b878", "use": {"heal": 24, "label": "Eat"}, "blurb": "A rice cake baked between banana leaves with hot coals on top. Eat it warm, with a little salted egg.", "icon": "pile", "cat": "food"},
 {"id": "sinigang", "name": "Sinigang", "value": 12, "color": "#c8a050", "use": {"heal": 36, "label": "Eat"}, "blurb": "A sour tamarind broth with vegetables and fish. It is bright, it is brisk and it wakes you up from the inside.", "icon": "pile", "cat": "food"},
 {"id": "kapeng_barako", "name": "Barako coffee", "value": 8, "color": "#3a2418", "use": {"heal": 15, "label": "Drink"}, "blurb": "A strong, dark, slightly sour coffee from the hills. It should look like trouble and taste like a hug.", "icon": "mug", "cat": "drink"},
 {"id": "herbal_tonic", "name": "Herbal tonic", "value": 18, "color": "#5a8a4a", "use": {"heal": 45, "label": "Drink"}, "blurb": "Leaves, roots and bark steeped in swamp water that has been boiled twice. It tastes like a lawn. It works.", "icon": "mug", "cat": "drink"},
 {"id": "wooden_mask", "name": "Festival mask", "value": 55, "color": "#a8784a", "blurb": "A carved wooden face, painted for the harvest festival. Every one is a little bit alive.", "icon": "gem", "cat": "treasure"}]:
    upsert(I, it)
save("data/items.json", ij)
bj = load("data/businesses.json"); SH = bj["shops"]
SH["lm_post"] = {"keeper": "Doray Villaflor", "proposed": True, "greeting": "Rope, rice and dried fish. Put yours on the counter. I will give you a price that makes us both think we won.",
  "buys": ["abaca_rope", "rice", "calamansi", "suman", "wooden_mask", "pina_cloth", "bibingka", "herbal_tonic"],
  "sells": [{"id": "buy_rope", "name": "Abaca rope", "price": 14, "give": {"abaca_rope": 1}}, {"id": "buy_bibingka", "name": "Bibingka", "price": 10, "give": {"bibingka": 1}}, {"id": "buy_calamansi", "name": "Calamansi", "price": 6, "give": {"calamansi": 1}}]}
SH["lm_mask"] = {"keeper": "Lando Makiling", "proposed": True, "greeting": "Pick one up. If it looks back at you, it chose you. That is not my rule, it is the wood's.",
  "buys": ["wooden_mask", "logs", "plank"], "sells": [{"id": "buy_mask", "name": "Festival mask", "price": 68, "give": {"wooden_mask": 1}}]}
SH["lm_herbalist"] = {"keeper": "Dalisay Soriano", "proposed": True, "greeting": "Sit. Tell me where it hurts, then tell me where it actually hurts.",
  "buys": ["herbal_tonic", "calamansi", "sea_salt"], "sells": [{"id": "buy_tonic", "name": "Herbal tonic", "price": 22, "give": {"herbal_tonic": 1}}, {"id": "buy_calamansi2", "name": "Calamansi", "price": 6, "give": {"calamansi": 1}}]}
SH["lm_inn"] = {"keeper": "Carding Bayabas", "proposed": True, "greeting": "A bed with a hill view. The sunrise comes free. I cannot turn it off.",
  "buys": ["adobo", "sinigang", "bibingka", "rice"], "sells": [{"id": "buy_sinigang", "name": "Sinigang", "price": 14, "give": {"sinigang": 1}}, {"id": "buy_barako", "name": "Barako coffee", "price": 9, "give": {"kapeng_barako": 1}}],
  "rooms": [{"id": "rest", "name": "A mat by the window", "kind": "rest", "fee": 3, "blurb": "Rest an hour and heal fully."}, {"id": "night", "name": "A bed facing the terraces", "kind": "night", "fee": 10, "after": 18, "blurb": "Sleep until 6 am. Open after 6 pm."}]}
SH["lm_kapehan"] = {"keeper": "Pacita Dimagiba", "proposed": True, "greeting": "One cup. It will look like trouble. Drink it anyway.",
  "buys": ["kapeng_barako", "bibingka", "sinigang", "coconut"], "sells": [{"id": "buy_barako2", "name": "Barako coffee", "price": 9, "give": {"kapeng_barako": 1}}, {"id": "buy_bibingka2", "name": "Bibingka", "price": 10, "give": {"bibingka": 1}}]}
save("data/businesses.json", bj)
P = [
 ("doray_villaflor", "Doray Villaflor", "Owner of the Lumot Trading Post", "Lumot", 49, 0, 783, 317,
  ["Doray Villaflor. I trade the swamp's goods for the lowlands' goods. Rope, rice and dried fish for tools, cloth and news.", "A good swap leaves both people thinking they won. I have not met anyone who disagrees, mostly because they are busy counting.", "If you carry rope up from Kawayan, the granary will thank you. Berting says the terraces are held up by rope and optimism."],
  look("female", "athletic", "braid", "headwrap", "round", "smile", "apron", "basket", "none", "graceful", "scarf", "#a8602a", "#f0d060", "#3a2a1a", "#8a5a38", "#1a1410", "#3a2418")),
 ("berting_ocampo", "Berting Ocampo", "Keeper of the Rice Granary", "Lumot", 61, 1, 792, 317,
  ["Berting Ocampo. I keep the harvest. Every bundle in that barn has been counted twice and sworn at once.", "The terraces feed Lumot and the rope holds the terraces. When a lashing frays, a whole step slides. I would like fewer slides.", "Six lengths of abaca rope, if you are going to Kawayan anyway. The Palengke sells it. I will make it worth your trip."],
  look("male", "stocky", "buzz", "straw hat", "mature", "calm", "tunic", "scroll", "rolled sleeve", "grounded", "sash", "#8a6a3a", "#f0e0a0", "#2a1a14", "#7a4a2e", "#d8d8d8", "#3a2a1a")),
 ("lando_makiling", "Lando Makiling", "Festival mask carver", "Lumot", 47, 2, 801, 317,
  ["Lando Makiling. I carve masks. You do not decide what the wood becomes. You listen and then you remove everything that is not that.", "At the harvest festival everyone wears one. For one night the whole hill is somebody else. It is the best kind of honest.", "That grumpy one on the end was meant to be a smile. The wood had other ideas. I have learned to respect it."],
  look("male", "lean", "short", "none", "warm", "smile", "apron", "hammer", "rolled sleeve", "grounded", "scarf", "#6a4a2a", "#e0d0a0", "#2a1a14", "#8a5a38", "#14100e", "#3a2418")),
 ("dalisay_soriano", "Dalisay Soriano", "Herbalist", "Lumot", 66, 3, 809, 317,
  ["Inay Dalisay. The swamp is a pharmacy with bad manners. Everything you need is out there. It just does not want to be found.", "Bark for the fever, leaf for the cut, root for the grief. The roots are slower, but they are honest.", "I do not cure people. I make it easier for them to do it themselves. That is a different job and a better one."],
  look("female", "lean", "updo", "none", "calm", "calm", "robe", "basket", "none", "grounded", "sash", "#4a6a3a", "#e8e0b0", "#2a1a14", "#8a5a38", "#d8d8d8", "#3a2418")),
 ("carding_bayabas", "Carding Bayabas", "Innkeeper", "Lumot", 52, 4, 824, 317,
  ["Carding Bayabas. A bed with a hill view. The sunrise comes free. I have tried to turn it off.", "The terraces look different every hour. Green at noon, gold at dusk, silver after rain. Guests stay one more night to see the next one.", "If the night is cold, ask for the second blanket. If the night is warm, ask for the window. It is the same advice."],
  look("male", "athletic", "short", "none", "warm", "smile", "tunic", "ladle", "none", "grounded", "sash", "#8a5a3a", "#f0d890", "#2a1a14", "#7a4a2e", "#14100e", "#3a2418")),
 ("pilar_cabrera", "Pilar Cabrera", "Keeper of the Bamboo Organ", "Lumot", 43, 5, 833, 317,
  ["Pilar Cabrera. The organ is bamboo, every pipe cut by hand. It plays itself when it rains. I only help.", "The wind has a favorite note. I have tuned the pipes to it, and it sings along. The hill would be very quiet without it.", "Come when the weather turns. The whole hall hums. You will feel it in your teeth."],
  look("female", "lean", "braid", "none", "calm", "smile", "dress", "mallet", "none", "graceful", "scarf", "#c8b868", "#f0e8c8", "#2a1a14", "#8a5a38", "#14100e", "#3a2418")),
 ("ramon_abiad", "Ramon Abiad", "Kapitan of the Swamp Guides", "Lumot", 56, 6, 843, 317,
  ["Kapitan Ramon Abiad. The swamp does not hate travelers. It is simply not paying attention. That is why we exist.", "Stay on the boardwalk and you will meet nothing worse than a gator that wants to be left alone. Leave the boards and the swamp will become very interested.", "Some creatures out there have changed. Armor in the skin, fire in the blood, a shine you do not like. Test them from a distance before you commit."],
  look("male", "athletic", "short", "none", "mature", "calm", "coat", "scroll", "none", "grounded", "scarf", "#3a5a3a", "#e0d8b0", "#1a2a2a", "#8a5a38", "#a8a8a8", "#3a2a1a")),
 ("pacita_dimagiba", "Pacita Dimagiba", "Kapehan owner", "Lumot", 59, 7, 793, 329,
  ["Aling Pacita. One cup. It will look like trouble and taste like a hug. Drink it anyway.", "Barako is a hill coffee. It is strong, it is sour and it is not interested in your feelings. That is what makes it kind.", "Sit on the bench and watch the terraces. If you can still see the bottom of the cup, I will pour another."],
  look("female", "stocky", "updo", "none", "round", "warm", "apron", "mug", "none", "grounded", "sash", "#5a3a2a", "#f0d890", "#2a1a14", "#7a4a2e", "#a8a8a8", "#3a2418")),
 ("sising_lacsamana", "Sising Lacsamana", "Keeper of the Drowned Scriptorium", "Lumot", 38, 8, 840, 329,
  ["Sising Lacsamana. The lower shelves are underwater and the upper shelves are the ones still allowed to be read. I am slowly negotiating the others back.", "A traveler named Jon Saphir wrote to say he was coming for the old books. I told him the Lit Lamp in Kawayan keeps the dry half and I keep the wet half. He wrote back one word. 'Both.'", "Some pages float. Some sink. The ones that float are usually the ones that wanted to be found."],
  look("female", "lean", "braid", "none", "calm", "calm", "robe", "scroll", "none", "graceful", "sash", "#3a4a4a", "#d0d8d8", "#2a1a14", "#8a5a38", "#14100e", "#3a2418")),
]
nj = load("data/npcs.json"); N = nj["npcs"]; sj = load("data/sprites.json")
for pid, name, role, home, age, k, x, y, lines, L in P:
    d = {"id": pid, "name": name, "x": x, "y": y, "cloak": L["primary"], "skin": L["skin"], "role": role, "where": "Lumot", "lines": lines, "proposed": True,
         "bio": f"{role}, from {home}. PROPOSED character, DRAFT lines.", "likes": ["bread"], "tags": "original fantasy RPG Lumot character"}
    if pid == "berting_ocampo":
        d["quest"] = "rope_terraces"
        d["stages"] = [{"if": [], "unless": ["terraceRoped"], "atQuest": ["rope_terraces", 1], "has": {"abaca_rope": 6}, "take": {"abaca_rope": 6}, "set": ["terraceRoped"], "toast": "The terraces are re-lashed", "log": "House {house} brought rope up to the terraces of Lumot",
          "lines": ["Six lengths, tight and clean. We will lash the lower steps today. The hill thanks you, and it does not thank easily."]}]
    upsert(N, d)
    r = rec(pid, name, age, 36300 + k, L); r["kingdom"] = "Lumot (Shademere)"; r["variant"] = "exp1_lumot_" + pid
    sj["people"][pid] = r
save("data/npcs.json", nj); save("data/sprites.json", sj)
qj = load("data/quests.json")
upsert(qj["quests"], {"id": "rope_terraces", "title": "Rope for the Terraces", "giver": "berting_ocampo", "kind": "chain", "appearsWhen": [{"type": "day", "day": 2}],
  "hint": "Berting Ocampo, keeper of the Rice Granary in Lumot, needs six lengths of abaca rope to re-lash the rice terraces. Kawayan's Palengke sells it.",
  "done": [["Berting", "The lower steps are lashed and the rice is dry. Lumot owes you a bowl and a bed."]],
  "steps": [
    {"text": "Hear Berting Ocampo out.", "dialog": [["Berting", "The terraces are held together by rope and a great deal of hope. The lashings are fraying. Six lengths of abaca rope will do it."], ["Berting", "The Palengke in Kawayan sells it, and so does Doray at the Trading Post here. Either way is fine."]]},
    {"text": "Bring Berting Ocampo six lengths of abaca rope.", "wait": {"flag": "terraceRoped"}, "mapTargets": [{"npc": "berting_ocampo"}], "again": [["Berting", "Six lengths of abaca rope. The Palengke in Kawayan sells it, and Doray's Trading Post up here does too."]]},
    {"text": "Hear Berting's thanks.", "dialog": [["Berting", "Look at those steps. Tight as a drum. It will hold until the next big rain, and then we will do it again. That is farming."]]}],
  "reward": {"gold": 260, "flags": {"lumotWelcomed": True}}})
save("data/quests.json", qj)
tj = load("data/trees.json")
upsert(tj["biomes"], {"id": "swamp", "tile": "J", "places": ["shademere_swamp"], "mix": {"mango_tree": 3, "kapok_tree": 3, "banana_plant": 2, "cacao_tree": 1, "nutmeg_tree": 1}})
for b in tj["biomes"]:
    if b["id"] == "islands":
        for pl in ("lumot",):
            if pl not in b["places"]: b["places"].append(pl)
upsert(tj["groves"], {"place": "lumot", "on": ".", "n": 34, "mix": {"banana_plant": 4, "mango_tree": 3, "coconut_palm": 2}}, key="place")
save("data/trees.json", tj)
lj = load("data/land.json")
for b in [
 {"id": "kubo_house", "name": "Bahay Kubo", "sizes": ["small", "medium"], "level": 1, "roof": "#c8a868", "look": "stilt", "places": ["kawayan", "lumot"],
  "blurb": "A cool nipa-thatch house on posts, with a bamboo floor that lets the breeze through and a ladder you pull up at night. Rest and sleep here.",
  "stages": [{"name": "Posts", "needs": {"logs": 6, "stone": 2}, "xp": 40, "minutes": 90}, {"name": "Bamboo floor and walls", "needs": {"logs": 4, "plank": 8}, "xp": 60, "minutes": 120}, {"name": "Thatch roof", "needs": {"plank": 8, "logs": 4}, "xp": 80, "minutes": 120}]},
 {"id": "bato_house", "name": "Bahay na Bato", "sizes": ["medium"], "level": 2, "roof": "#8a3a2a", "look": "walawwa", "places": ["kawayan", "lumot"],
  "blurb": "A stone ground floor with a timber upper house above it, wide sliding windows and a tile roof. Cool in summer and calm in the rain. Rest and sleep here, and keep guests properly.",
  "stages": [{"name": "Stone ground floor", "needs": {"stone": 12, "logs": 4}, "xp": 50, "minutes": 120}, {"name": "Timber upper floor", "needs": {"logs": 6, "plank": 10}, "xp": 80, "minutes": 150}, {"name": "Tile roof", "needs": {"plank": 12, "stone": 6, "logs": 4}, "xp": 110, "minutes": 180}]}]:
    upsert(lj["blueprints"], b)
S = "Hamin Salonga"
for p in [
 {"id": "kw_kubo1", "name": "Shore Lot 1", "place": "kawayan", "rect": [840, 434, 5, 4], "size": "small", "price": 540, "seller": S, "blurb": "A dry lot east of the plaza, a short walk from the pier."},
 {"id": "kw_bato1", "name": "Lantern Lot", "place": "kawayan", "rect": [846, 426, 7, 5], "size": "medium", "price": 1600, "seller": S, "blurb": "A wide lot beside the weavers, with room for stone and timber both."},
 {"id": "lm_kubo1", "name": "Terrace Lot 1", "place": "lumot", "rect": [850, 318, 5, 4], "size": "small", "price": 560, "seller": S, "blurb": "A small lot on the eastern step of the hill, with a long view of the terraces."},
 {"id": "lm_bato1", "name": "Hilltop Lot", "place": "lumot", "rect": [850, 328, 7, 5], "size": "medium", "price": 1650, "seller": S, "blurb": "The best lot on the hill. The sunrise arrives here first."}]:
    upsert(lj["plots"], p)
save("data/land.json", lj)
tj2 = load("data/treasure.json")
upsert(tj2["boxes"], {"id": "sb_swamp", "place": "shademere_swamp", "x": 800, "y": 374, "reward": {"gold": 190, "items": {"herbal_tonic": 2, "abaca_rope": 2}}, "rumor": "Ramon says a purple box is half sunk on a dry hummock near the western pools, where a guide once rested and never came back for it."})
upsert(tj2["boxes"], {"id": "sb_lumot", "place": "lumot", "x": 768, "y": 310, "reward": {"gold": 170, "items": {"wooden_mask": 1, "bibingka": 2}}, "rumor": "Lando says a purple box is buried at the west end of the hill, under the last tree before the terraces."})
save("data/treasure.json", tj2)
wm = load("data/worldmap.json")
upsert(wm["markers"], {"id": "lumot", "icon": "house", "kind": "town", "major": True})
upsert(wm["markers"], {"id": "shademere_swamp", "icon": "tree", "kind": "wild", "major": False})
for a in wm["atlas"]:
    if a["id"] == "shademere": a["blurb"] = "The sea lane north, the gulf, Kawayan, the swamp boardwalk and Lumot."; a["sold"] = ["kw_palengke", "lm_post"]
wm["plan"]["route"] = [[748, 566], [758, 500], [815, 452], [815, 340], [830, 300], [880, 240], [860, 150], [860, -10]]
for lab in wm["kingdoms"]:
    if lab["text"] == "Kingdom 6": lab["y"] = 380
save("data/worldmap.json", wm)
ch = load("docs/lore/characters.json")
grp = ch["people"].setdefault("Shademere: Lumot (proposed)", [])
for pid, name, role, home, age, k, x, y, lines, L in P:
    upsert(grp, {"name": name, "where": "Lumot", "who": f"{role}, age {age}, from {home}.", "unique": "Lives and works in Lumot.",
      "design": {"appearance": f"{L['hairstyle'].capitalize()} hair, {L['outfit']}, {L['prop']}.", "signature": L["prop"], "hook": f"From {home}."}, "setting": "Shademere", "kingdom": "Shademere", "design_status": "draft", "proposed": True}, key="name")
save("docs/lore/characters.json", ch, 2)
print("lumot: 5 items, 5 shops, 9 people, 1 quest, 2 blueprints, 4 lots, 2 boxes, swamp trees")
