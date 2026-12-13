#!/usr/bin/env python3
"""v0.36.2 Shademere, Kingdom 6, first slice (DRAFT; Philippines inspired). Idempotent. Run BEFORE tools/build_world.py.
The map (sea lane, gulf, shore, Kawayan, pier) is in tools/build_world.py (SH_*). This file writes the data: items, six shops, nine people, a welcome quest,
a sea zone, trees, a hidden box, the chart, the World Map entries and the lore registry.
Kingdom 6 is called Shademere in the canon notes (the swamp country; Jon Saphir is heading there for old books). Every character is proposed and every line is DRAFT until Nate reviews it.
Player-facing text: conversational, no em dashes."""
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
 {"id": "adobo", "name": "Chicken adobo", "value": 11, "color": "#6a3a22", "use": {"heal": 32, "label": "Eat"}, "blurb": "Chicken slow cooked in vinegar, soy, garlic and bay leaf. It tastes better the next day, so make extra.", "icon": "pile", "cat": "food"},
 {"id": "pancit", "name": "Pancit", "value": 9, "color": "#d8b060", "use": {"heal": 26, "label": "Eat"}, "blurb": "Stir fried noodles with vegetables and a squeeze of calamansi. Eaten at birthdays, for a long life.", "icon": "pile", "cat": "food"},
 {"id": "halo_halo", "name": "Halo-halo", "value": 10, "color": "#d8a8c8", "use": {"heal": 22, "label": "Eat"}, "blurb": "Shaved ice with sweet beans, fruit, jelly and milk. The name means mix-mix, and you really should.", "icon": "mug", "cat": "drink"},
 {"id": "calamansi", "name": "Calamansi", "value": 5, "color": "#c8d84a", "blurb": "A tiny sour green citrus. Squeeze it on everything.", "icon": "pile", "cat": "material"},
 {"id": "suman", "name": "Suman", "value": 6, "color": "#e8e0b8", "use": {"heal": 14, "label": "Eat"}, "blurb": "Sticky rice steamed in banana leaf. It travels well and disappears fast.", "icon": "pile", "cat": "food"},
 {"id": "abaca_rope", "name": "Abaca rope", "value": 12, "color": "#b8985a", "blurb": "Rope twisted from banana plant fiber. It is strong enough for a ship and soft enough for a hammock.", "icon": "pile", "cat": "material"},
 {"id": "pina_cloth", "name": "Piña cloth", "value": 60, "color": "#f0e8c8", "blurb": "Fine pale cloth woven from pineapple leaf fiber. Light as breath and worn on the best days.", "icon": "pile", "cat": "treasure"}]:
    upsert(I, it)
save("data/items.json", ij)
# ---------- shops ----------
bj = load("data/businesses.json"); SH = bj["shops"]
SH["kw_palengke"] = {"keeper": "Liway Sumulong", "greeting": "Fish, rice, calamansi and rope. Put what you have on the table. I will tell you what it is worth, then we will both argue about it.", "proposed": True,
  "buys": ["calamansi", "abaca_rope", "suman", "rice", "coconut", "egg", "sea_salt", "pina_cloth", "pearl"],
  "sells": [{"id": "buy_calamansi", "name": "Calamansi", "price": 6, "give": {"calamansi": 1}}, {"id": "buy_rope", "name": "Abaca rope", "price": 15, "give": {"abaca_rope": 1}}, {"id": "buy_suman", "name": "Suman", "price": 8, "give": {"suman": 1}}, {"id": "buy_coconut", "name": "Fresh coconut", "price": 6, "give": {"coconut": 1}}]}
SH["kw_carinderia"] = {"keeper": "Nena Bautista", "greeting": "Three pots, three prices. Point at one. If you do not like it, the next one is better.", "proposed": True,
  "buys": ["adobo", "pancit", "halo_halo", "suman", "rice", "egg", "calamansi"],
  "sells": [{"id": "buy_adobo", "name": "Chicken adobo", "price": 13, "give": {"adobo": 1}}, {"id": "buy_pancit", "name": "Pancit", "price": 11, "give": {"pancit": 1}}, {"id": "buy_halo", "name": "Halo-halo", "price": 12, "give": {"halo_halo": 1}}]}
SH["kw_inn"] = {"keeper": "Bayani Cruzado", "greeting": "A hammock, a ladder and a very long verandah. Take your boots off. The floor is cooler than it looks.", "proposed": True,
  "buys": ["adobo", "pancit", "suman", "rice", "coconut"],
  "sells": [{"id": "buy_suman2", "name": "Suman", "price": 8, "give": {"suman": 1}}, {"id": "buy_coconut2", "name": "Fresh coconut", "price": 6, "give": {"coconut": 1}}],
  "rooms": [{"id": "rest", "name": "A hammock on the verandah", "kind": "rest", "fee": 3, "blurb": "Rest an hour and heal fully."}, {"id": "night", "name": "A room above the water", "kind": "night", "fee": 10, "after": 18, "blurb": "Sleep until 6 am. Open after 6 pm."}]}
SH["kw_weavers"] = {"keeper": "Marikit Lumbera", "greeting": "Touch the finished ones. The ones on the loom, please admire from a distance. One breath too many and it is a different pattern.", "proposed": True,
  "buys": ["pina_cloth", "abaca_rope", "silk_bolt", "batik_cloth", "wool"],
  "sells": [{"id": "buy_pina", "name": "Piña cloth", "price": 72, "give": {"pina_cloth": 1}}, {"id": "buy_rope2", "name": "Abaca rope", "price": 15, "give": {"abaca_rope": 1}}]}
SH["kw_init_spring"] = {"keeper": "Isko Malabanan", "proposed": True, "greeting": "Rinse first, then in you go. The mountain heats it. I only add the towels.",
  "buys": ["calamansi", "halo_halo"], "sells": [{"id": "is_calamansi", "name": "Calamansi", "price": 6, "give": {"calamansi": 1}}, {"id": "is_halo", "name": "Halo-halo", "price": 12, "give": {"halo_halo": 1}}],
  "rooms": [{"id": "rest", "name": "A bench in the steam", "kind": "rest", "fee": 2, "blurb": "Rest an hour and heal fully."},
            {"id": "bath", "name": "The mineral pool", "kind": "bath", "fee": 6, "blurb": "A long soak in the volcanic water. Restores your mana."},
            {"id": "night", "name": "A mat by the warm stones", "kind": "night", "fee": 8, "after": 18, "blurb": "Sleep until 6 am. Open after 6 pm."}]}
save("data/businesses.json", bj)
# ---------- people ----------
P = [
 ("tonyo_dimaculangan", "Tonyo Dimaculangan", "Harbor master of Kawayan", "Kawayan", 55, 0, 784, 436,
  ["Tonyo Dimaculangan, harbor master. Welcome to Shademere. The gulf is calm when it likes you. Today it likes you. I would not push it.", "Boats come in from Tirtana all day. Pearls go south, rice and cloth come north. Nothing exciting, and that is exactly how I like a harbor.", "The swamp is north and the open water is south. Stay on the boardwalk and you will meet nothing worse than a very rude heron."],
  look("male", "stocky", "buzz", "straw hat", "mature", "calm", "coat", "scroll", "none", "grounded", "scarf", "#2a7a6a", "#e8e0c8", "#1a2a3a", "#8a5a38", "#a8a8a8", "#3a2a1a")),
 ("liway_sumulong", "Liway Sumulong", "Palengke trader", "Kawayan", 44, 1, 792, 436,
  ["Liway Sumulong. I run the market. Fish this morning, rope this afternoon and gossip all day. The gossip is free.", "Calamansi on everything. I mean it. The first time you will think I am joking. The second time you will bring your own.", "A fair price is one where nobody leaves the stall happy and nobody leaves the stall angry. I have worked on that for twenty years."],
  look("female", "athletic", "braid", "headwrap", "round", "smile", "apron", "basket", "none", "graceful", "scarf", "#c8802a", "#f0d060", "#3a2a1a", "#8a5a38", "#1a1410", "#3a2418")),
 ("tala_mangubat", "Tala Mangubat", "Keeper of the Lit Lamp", "Kawayan", 67, 2, 803, 436,
  ["Tala Mangubat. I keep the lamp and the books. The lamp has not been out since before my grandmother. I do not ask it why.", "The swamp keeps everything, so somebody should keep the swamp's notes. Old maps, old recipes, old arguments. They all end up here, a little damp.", "A traveler named Jon Saphir said he would come this way for the old books. If you see him, tell him the third shelf is dry now. He will know what I mean."],
  look("female", "lean", "updo", "none", "calm", "calm", "robe", "lantern", "none", "grounded", "sash", "#4a5a3a", "#e8e0b0", "#2a1a14", "#8a5a38", "#d8d8d8", "#3a2418")),
 ("bayani_cruzado", "Bayani Cruzado", "Innkeeper", "Kawayan", 50, 3, 809, 437,
  ["Bayani Cruzado. A room, a hammock or a bench, all with a view of the gulf. The view costs nothing. It has no choice.", "The ladder creaks. It is not broken. It is announcing you. That is a feature.", "If the night is hot, take the verandah. If the night is wet, take the verandah anyway. The rain sounds like applause."],
  look("male", "athletic", "short", "none", "warm", "smile", "tunic", "ladle", "rolled sleeve", "grounded", "sash", "#8a6a3a", "#f0d890", "#2a1a14", "#7a4a2e", "#14100e", "#3a2418")),
 ("nena_bautista", "Nena Bautista", "Carinderia owner", "Kawayan", 58, 4, 823, 437,
  ["Aling Nena. Three pots. Adobo, pancit and whatever Tuesday decided. Point and I will serve it.", "Everyone in Kawayan eats here at least once a day. The ones who say they do not are lying, and I know which ones.", "Vinegar and patience. That is adobo. The rest is a family argument about how much garlic."],
  look("female", "stocky", "updo", "none", "round", "warm", "apron", "ladle", "none", "grounded", "sash", "#a8402a", "#f0d890", "#2a1a14", "#7a4a2e", "#a8a8a8", "#3a2418")),
 ("marikit_lumbera", "Marikit Lumbera", "Piña weaver", "Kawayan", 41, 5, 832, 437,
  ["Marikit Lumbera. I weave piña, which is cloth from pineapple leaves. Yes, really. No, it does not smell like fruit.", "It takes a leaf, a week and a great deal of patience to make one sleeve. A shirt takes a month. A wedding dress takes a year and a few arguments.", "The finest thread is so thin that I weave in the humid hours. Dry air snaps it. This is why Shademere is good for something."],
  look("female", "lean", "braid", "none", "calm", "smile", "dress", "brush", "none", "graceful", "scarf", "#c8b060", "#f0e8c8", "#2a1a14", "#8a5a38", "#14100e", "#3a2418")),
 ("isko_malabanan", "Isko Malabanan", "Keeper of the Init Spring", "Kawayan", 62, 6, 800, 422,
  ["Isko Malabanan. The mountain heats the water. I only add the towels and a little advice, which is to get in slowly.", "Init means hot. It is a very honest name. It does not say warm, it does not say pleasant. It says hot.", "Soak for a while and the day gets smaller. I cannot say it fixes anything. It just makes everything a little farther away."],
  look("male", "stocky", "buzz", "none", "mature", "calm", "robe", "towel", "none", "grounded", "sash", "#7a6a5a", "#e8e0c8", "#2a1a14", "#7a4a2e", "#d8d8d8", "#3a2a1a")),
 ("hamin_salonga", "Hamin Salonga", "Datu of Kawayan", "Kawayan", 60, 7, 808, 422,
  ["Datu Hamin Salonga. A datu is the person everybody complains to, politely, until something gets done. I have been complained to for thirty years.", "Kawayan is small and it argues about food. This is the best kind of town. The big arguments are about the weather, and nobody wins those.", "Shademere has been quiet a long while. Quiet is good. But quiet places keep things, and you should ask the Lit Lamp what it has been keeping."],
  look("male", "athletic", "short", "none", "mature", "calm", "robe", "scroll", "none", "grounded", "sash", "#6a3a2a", "#e8c870", "#2a1a14", "#8a5a38", "#a8a8a8", "#3a2a1a")),
 ("luningning_pastor", "Luningning Pastor", "Raker of the White Sand Garden", "Kawayan", 36, 8, 824, 422,
  ["Luningning Pastor. I rake the sand at dawn. The lines are the sea, the stones are the islands and you are the weather.", "It is not a game and it is not a chore. It is an hour where nothing needs fixing. Come early and sit on the low bench.", "If you walk through the sand, I rake it again. I do not mind. That is the point. Things get walked through. Things get raked."],
  look("female", "lean", "updo", "none", "calm", "calm", "robe", "rake", "none", "graceful", "sash", "#d8d0b8", "#8a8a8a", "#2a1a14", "#8a5a38", "#14100e", "#3a2418")),
]
nj = load("data/npcs.json"); N = nj["npcs"]; sj = load("data/sprites.json")
for pid, name, role, home, age, k, x, y, lines, L in P:
    d = {"id": pid, "name": name, "x": x, "y": y, "cloak": L["primary"], "skin": L["skin"], "role": role, "where": "Kawayan", "lines": lines, "proposed": True,
         "bio": f"{role}, from {home}. PROPOSED character, DRAFT lines.", "likes": ["bread"], "tags": "original fantasy RPG Shademere character"}
    if pid == "tala_mangubat":
        d["quest"] = "lit_lamp"
        d["stages"] = [{"if": [], "unless": ["litLampFed"], "atQuest": ["lit_lamp", 1], "has": {"coconut": 4, "sea_glass": 1}, "take": {"coconut": 4, "sea_glass": 1}, "set": ["litLampFed"], "toast": "The Lit Lamp is fed", "log": "House {house} fed the Lit Lamp in Kawayan",
          "lines": ["Four coconuts for the oil and a piece of sea glass for the lens. The lamp is not out, but it was getting tired. There. Watch it brighten. That is as close to a thank you as a lamp gets."]}]
    upsert(N, d)
    r = rec(pid, name, age, 36200 + k, L); r["kingdom"] = "Kawayan (Shademere)"; r["variant"] = "exp1_kawayan_" + pid
    sj["people"][pid] = r
save("data/npcs.json", nj); save("data/sprites.json", sj)
# ---------- the quest ----------
qj = load("data/quests.json")
upsert(qj["quests"], {"id": "lit_lamp", "title": "Oil for the Lit Lamp", "giver": "tala_mangubat", "kind": "chain", "appearsWhen": [{"type": "day", "day": 2}],
  "hint": "Tala Mangubat, keeper of the Lit Lamp in Kawayan, needs four coconuts and a piece of sea glass to keep the lamp burning.",
  "done": [["Tala", "The lamp is brighter and the shelves are warmer. You are welcome in the Archive any hour. Welcome to Shademere."]],
  "steps": [
    {"text": "Hear Tala Mangubat out.", "dialog": [["Tala", "The lamp in this house has not been out since before my grandmother. It burns coconut oil, and the lens behind it is a piece of sea glass. Both are wearing thin."], ["Tala", "Four coconuts and one piece of sea glass. The Palengke sells the coconuts and Tirtana's jewel hall sells the glass. Either way, I will not ask where you got them."]]},
    {"text": "Bring Tala Mangubat four coconuts and a piece of sea glass.", "wait": {"flag": "litLampFed"}, "mapTargets": [{"npc": "tala_mangubat"}], "again": [["Tala", "Four coconuts and a piece of sea glass for the lamp. The Palengke sells coconuts, and the jewel hall in Tirtana sells the glass."]]},
    {"text": "Hear Tala's thanks.", "dialog": [["Tala", "Look at that. Brighter than it has been in years. A kingdom is a lot of people keeping small things lit. Thank you for keeping one."]]}],
  "reward": {"gold": 220, "flags": {"kawayanWelcomed": True}}})
save("data/quests.json", qj)
# ---------- sea zone ----------
zj = load("data/seazones.json")
upsert(zj["zones"], {"id": "sz_shademere_gulf", "name": "The Shademere Gulf", "rect": [700, 400, 919, 551], "level": 3, "blurb": "A warm, green gulf with mangrove shores and a long blue lane south. Turtles, dugongs and the odd octopus in the reeds."})
order = {"sz_rift": 0, "sz_trench": 1, "sz_lagoon": 2, "sz_outer_reef": 3, "sz_delta": 4, "sz_tidegate": 5, "sz_coral_approach": 6, "sz_spice_coast": 7, "sz_shademere_gulf": 8}
zj["zones"].sort(key=lambda q: order.get(q["id"], 9))
save("data/seazones.json", zj)
# ---------- trees ----------
tj = load("data/trees.json")
for b in tj["biomes"]:
    if b["id"] == "islands":
        for pl in ("kawayan", "shademere_shore"):
            if pl not in b["places"]: b["places"].append(pl)
upsert(tj["groves"], {"place": "kawayan", "on": ".", "n": 40, "mix": {"coconut_palm": 4, "banana_plant": 4, "mango_tree": 3, "beach_almond": 1}}, key="place")
upsert(tj["groves"], {"place": "shademere_shore", "on": ".", "n": 150, "mix": {"coconut_palm": 3, "banana_plant": 4, "mango_tree": 3, "sea_grape_tree": 2, "kapok_tree": 2}}, key="place")
save("data/trees.json", tj)
# ---------- hidden box ----------
tj2 = load("data/treasure.json")
upsert(tj2["boxes"], {"id": "sb_kawayan", "place": "kawayan", "x": 842, "y": 440, "reward": {"gold": 160, "items": {"abaca_rope": 3, "pina_cloth": 1}}, "rumor": "Tonyo says a purple box is buried on the east shore of Kawayan, where the first boat that ever found the gulf was pulled up and left."})
save("data/treasure.json", tj2)
# ---------- the chart and the World Map ----------
wm = load("data/worldmap.json")
upsert(wm["atlas"], {"id": "shademere", "name": "Chart of Shademere", "rect": [700, 300, 920, 540], "price": 200, "sold": ["kw_palengke"], "blurb": "The sea lane north, the gulf and Kawayan."})
upsert(wm["markers"], {"id": "kawayan", "icon": "palm", "kind": "kingdom", "major": True})
upsert(wm["markers"], {"id": "shademere_shore", "icon": "tree", "kind": "wild", "major": False})
wm["kingdomNames"]["kawayan"] = "Shademere"
for lab in wm["kingdoms"]:
    if lab["text"] == "Kingdom 6": lab.pop("unknown", None); lab["seat"] = "kawayan"; lab["x"] = 815; lab["y"] = 395
wm["plan"]["route"] = [[748, 566], [758, 500], [815, 452], [830, 400], [880, 300], [860, 150], [860, -10]]
save("data/worldmap.json", wm)
# ---------- registry ----------
ch = load("docs/lore/characters.json")
grp = ch["people"].setdefault("Shademere: Kawayan (proposed)", [])
for pid, name, role, home, age, k, x, y, lines, L in P:
    upsert(grp, {"name": name, "where": "Kawayan", "who": f"{role}, age {age}, from {home}.", "unique": "Lives and works in Kawayan.",
      "design": {"appearance": f"{L['hairstyle'].capitalize()} hair, {L['outfit']}, {L['prop']}.", "signature": L["prop"], "hook": f"From {home}."}, "setting": "Shademere", "kingdom": "Shademere", "design_status": "draft", "proposed": True}, key="name")
save("docs/lore/characters.json", ch, 2)
print("shademere: 7 items, 5 shops + 1 spring, 1 quest, 1 sea zone, 1 box, 1 chart,", len(P), "people")
