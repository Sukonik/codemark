#!/usr/bin/env python3
"""v0.38.0 Oriomark's four towns (DRAFT): shops, people, Alex's AI guards, registry and music. Idempotent. Run AFTER tools/build_world.py
(positions come from the towns' places in data/world.json), then run build_world.py is NOT needed again.
Every character is proposed (proposed: true) and every line is DRAFT until Nate reviews it. Player-facing text: conversational, no em dashes.
No dwarves live here. Some gentler demonfolk and elves do. The guards are variants of Alex's AIs with new Russian-like names."""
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
W = load("data/world.json"); PL = {p["id"]: p["rect"] for p in W["places"]}
IT = {i["id"] for i in load("data/items.json")["items"]}
# ---------- shops ----------
bj = load("data/businesses.json"); SH = bj["shops"]
INN = [{"id": "rest", "name": "A cushion by the window", "kind": "rest", "fee": 3, "blurb": "Rest an hour and heal fully."}, {"id": "night", "name": "A quiet room", "kind": "night", "fee": 10, "after": 18, "blurb": "Sleep until 6 am. Open after 6 pm."}]
def shop(bid, keeper, greeting, buys, sells, rooms=None):
    for k in buys + [i for i, _, _ in sells]: assert k in IT, (bid, k)
    d = {"keeper": keeper, "proposed": True, "greeting": greeting, "buys": buys,
         "sells": [{"id": "buy_" + i, "name": nm, "price": p, "give": {i: 1}} for i, p, nm in sells]}
    if rooms: d["rooms"] = rooms
    SH[bid] = d
shop("ot_redshore_provisions", "Ness Calloway", "Salt fish, rusks and rope-ends. If it floats, I sell it. If it sinks, I buy it back.", ["smoked_fish", "sea_salt", "bread", "grilled_mackerel", "conch_shell", "sea_glass", "pearl"],
     [("smoked_fish", 14, "Smoked fish"), ("bread", 10, "Bread"), ("sea_salt", 9, "Sea salt"), ("grilled_mackerel", 15, "Grilled mackerel")])
shop("ot_redshore_tidewatch", "Hollis Marrow", "A room over the water, a cushion by the window, and a kettle that is always warm.", ["honey_tea", "bread", "rice_ball", "cider"],
     [("honey_tea", 8, "Honey tea"), ("rice_ball", 11, "Rice ball")], INN)
shop("ot_bluepier_pierhall", "Quill Atherton", "Prices are on the board. The board is right. The board is always right, and it is always changing.", ["pearl", "sea_glass", "conch_shell", "smoked_fish", "sea_salt", "produce_crate", "cheese"],
     [("sea_glass", 11, "Sea glass"), ("conch_shell", 18, "Conch shell"), ("sea_salt", 9, "Sea salt")])
shop("ot_bluepier_kelpkitchen", "Marit Sloane", "Grilled, flat-breaded and relished. Pick one and sit on the pier.", ["grilled_mackerel", "smoked_fish", "bread", "fruit_plate", "cider"],
     [("grilled_mackerel", 15, "Grilled mackerel"), ("fruit_plate", 14, "Fruit plate"), ("cider", 8, "Cider")])
shop("ot_ironbark_hotspring", "Dorian Vale", "The water is the color of weak tea and it fixes nearly everything. Come in slowly.", ["green_tea", "honey_tea", "rice_ball"],
     [("green_tea", 9, "Green tea"), ("rice_ball", 11, "Rice ball")],
     [{"id": "rest", "name": "A soak in the hot spring", "kind": "rest", "fee": 3, "blurb": "Rest an hour and heal fully."}, {"id": "night", "name": "A bunk by the spring", "kind": "night", "fee": 10, "after": 18, "blurb": "Sleep until 6 am. Open after 6 pm."}])
shop("ot_ironbark_barklodge", "Josephine Tarrant", "A bed for everyone and a fire that is always the right size.", ["miners_stew", "bread", "cheese", "cider"],
     [("miners_stew", 13, "Miner's stew"), ("bread", 10, "Bread"), ("cheese", 17, "Cheese")], INN)
shop("ot_wattle_teahall", "Auntie Bridie Lowe", "Sit anywhere but the end. The pot is never empty, and neither is the plate.", ["black_tea", "green_tea", "honey_tea", "honey_cake", "apple_tart", "honey"],
     [("black_tea", 9, "Black tea"), ("honey_cake", 26, "Honey cake"), ("apple_tart", 17, "Apple tart"), ("honey", 12, "Honey")])
shop("ot_wattle_hollowinn", "Tobias Merrin", "Mind the door. It was made for shorter travelers, and it has opinions.", ["bread", "cheese", "honey", "cider", "hard_cider"],
     [("bread", 10, "Bread"), ("cider", 8, "Cider"), ("honey", 12, "Honey")], INN)
save("data/businesses.json", bj)
# ---------- people ----------
# id, name, role, town, age, species, lines, look. Skin: human, ruddy demonfolk, pale elf, grey AI.
HUM, DEM, ELF, AI = "#c89068", "#a85a4a", "#e8d4ae", "#9aa7b0"
def L(g, b, h, hw, f, e, o, p, a, po, fl, pr, ac, sk, hc, ir="#3a2418"): return look(g, b, h, hw, f, e, o, p, a, po, fl, pr, ac, "#1a1418", sk, hc, ir)
P = [
 ("sal_whitlock", "Sal Whitlock", "Salt raker", "redshore", 44, "human", ["Sal Whitlock. I rake salt, and I have opinions about the tide.", "The pans fill at the spring tides and dry in a week. The white crust is the only harvest that never argues.", "Alex's guards walk the shore twice a night. I wave. They wave back, a little stiffly."],
  L("male", "broad", "buzz", "hat", "mature", "calm", "apron", "basket", "rolled sleeve", "grounded", "scarf", "#b86a3a", "#e8d098", HUM, "#2a1a10")),
 ("tamsin_reed", "Tamsin Reed", "Net mender", "redshore", 38, "human", ["Tamsin Reed. I mend nets. It is mostly patience, and a little swearing under the breath.", "The guards bring me torn nets from the shore at night. I have decided to forgive their handwriting.", "The reef lamps turn on at dusk. I like to sit on the pier and count them until I lose track."],
  L("female", "athletic", "braid", "none", "soft", "smile", "leather", "satchel", "slung pouch", "graceful", "sash", "#3a6a8a", "#f0d890", HUM, "#2a1a10")),
 ("rhosyn_vail", "Rhosyn Vail", "Pier singer (demonfolk)", "redshore", 31, "demonfolk", ["Rhosyn Vail. Yes, I have horns. No, they do not get in the way of the song.", "People here do not look twice. That is the best welcome a stranger can ask for, and it is why I stayed.", "Alex's guards pay for my songs in gull feathers and polite applause. I accept both."],
  L("female", "lean", "long", "circlet", "soft", "smile", "vestal", "lute", "none", "graceful", "ribbon", "#8a3a5a", "#e8c870", DEM, "#1a0e12")),
 ("hugh_penrose", "Hugh Penrose", "Lighthouse apprentice", "redshore", 19, "human", ["Hugh Penrose, apprentice. I polish the lens. It takes four hours and the lens has never once been grateful.", "Odalys says a light is a promise to people you will never meet. I think that is a lot to ask of a lamp.", "The guard Dozor Katya taught me to read the tide chart. She was kind about it, and quick."],
  L("male", "lean", "swept", "none", "angular", "smile", "tunic", "book", "none", "forward lean", "scarf", "#4a6a9a", "#f0e0b0", HUM, "#3a2418")),
 ("dozor_katya", "Dozor Katya", "Alex's AI guard", "redshore", 0, "ai", ["Dozor Katya, watch unit. Alex made me from his own work, and he gave me this shore to keep.", "Mobs stray near town sometimes. I walk out. I ask them to leave. They usually do. I do not enjoy the other option.", "I am a variant of Max, he says. I do not mind. Max is good company, and he is very proud of his updates."],
  L("female", "athletic", "ponytail", "circlet", "angular", "confident", "aether", "shield", "left pauldron", "watchful", "cape", "#5a7a9a", "#d0e0f0", AI, "#c0c8d0", "#6ac0e8")),
 ("dozor_borya", "Dozor Borya", "Alex's AI guard", "redshore", 0, "ai", ["Dozor Borya, watch unit. Redshore has two of us because the sea has two moods.", "I cannot swim. I have never needed to. I stand where the water ends, and that has been enough.", "Alex does not come here. He sends a message every dawn instead. It says thank you, and it is always the same, and I like it."],
  L("male", "broad", "buzz", "none", "angular", "calm", "aether", "spear", "right pauldron", "grounded", "cape", "#4a6a8a", "#c8d8e8", AI, "#b0b8c0", "#6ac0e8")),
 ("odette_gray", "Odette Gray", "Chandler", "bluepier", 52, "human", ["Odette Gray, chandler. Candles, wicks and the occasional emergency.", "Bluepier burns more lamps than any town in Oriomark. We are the first light on the coast, and we take it seriously.", "The guards never need a candle, but they buy one anyway. They say it is for the company."],
  L("female", "lean", "bob", "glasses", "mature", "calm", "apron", "herb", "none", "watchful", "scarf", "#8a5a3a", "#f0d8a0", HUM, "#8a8a8a")),
 ("joss_harker", "Joss Harker", "Boat caller", "bluepier", 35, "human", ["Joss Harker. I call the boats in and I call the boats out. It is mostly shouting and a little poetry.", "The reef here is shallow and clear, so you can see the bottom the whole way. Nobody sinks gracefully, but we try.", "Alex's guards patrol the pier at night. I sleep like a baby, and a baby with excellent security."],
  L("male", "athletic", "waves", "hat", "angular", "smile", "coat", "fish", "rolled sleeve", "contrapposto", "scarf", "#3a7a8a", "#f0e0b0", HUM, "#3a2418")),
 ("liora_ashby", "Liora Ashby", "Glassblower (elf)", "bluepier", 118, "elf", ["Liora Ashby. I blow glass for the lanterns, and the glass always wants to be the sea.", "An elf learns patience from a forest. I learned it from a kiln. The kiln was stricter.", "The gentle demonfolk who live here help me stoke the fire. They are better at it than I am, and I am grateful and a little annoyed."],
  L("female", "lean", "long", "circlet", "soft", "calm", "robe", "wand", "none", "graceful", "ribbon", "#5a8a9a", "#f0f0d8", ELF, "#d8c890", "#5a8a5a")),
 ("garrick_noon", "Garrick Noon", "Net weigher (demonfolk)", "bluepier", 47, "demonfolk", ["Garrick Noon, net weigher. I weigh the catch, and the scale knows when I put my thumb on it.", "I put my thumb on it only to keep the others honest. They know. They love me for it.", "Alex's guards do not judge me. They simply record, and that is somehow worse."],
  L("male", "broad", "spiky", "none", "mature", "confident", "leather", "hammer", "cross-body strap", "grounded", "coat hem", "#7a3a3a", "#e8c070", DEM, "#1a0e0e")),
 ("strazh_misha", "Strazh Misha", "Alex's AI guard", "bluepier", 0, "ai", ["Strazh Misha, guard unit. I walk the pier twice an hour and the beach once. The beach is boring and I love it.", "A mob strayed to the pier once. I asked it to leave. It asked me to move. We compromised, and it left.", "I am not a person, but the town treats me like one. That is a very good feeling to run on."],
  L("male", "tall", "swept", "none", "angular", "confident", "aether", "sword", "left pauldron", "watchful", "cape", "#3a6a9a", "#d0e0f0", AI, "#b8c0c8", "#6ac0e8")),
 ("strazh_tanya", "Strazh Tanya", "Alex's AI guard", "bluepier", 0, "ai", ["Strazh Tanya, guard unit. I stand at the pier's end and watch the reef for trouble. It is mostly fish. I enjoy the fish.", "Alex's updates make me quicker, but also kinder. The patch notes say so, and I choose to believe them.", "If you need an escort to the road, I will walk with you. I walk slowly. The company is the point."],
  L("female", "athletic", "bob", "circlet", "angular", "calm", "aether", "staff", "right pauldron", "grounded", "sash", "#4a8aa8", "#d8e8f0", AI, "#b0bcc4", "#6ac0e8")),
 ("ambrose_quill", "Ambrose Quill", "Hot spring tender", "ironbark", 61, "human", ["Ambrose Quill. I tend the spring. I check the heat, I stir the stones and I tell the guests to stay five more minutes.", "The water comes from deep in the red rock. It has been hot longer than anyone has been alive to complain about it.", "The guards walk the rim at night. The water steams around their boots, and they look almost happy."],
  L("male", "hunched", "buzz", "none", "mature", "calm", "robe", "staff", "none", "watchful", "scarf", "#7a5a3a", "#e8d8b0", HUM, "#c8c8c8")),
 ("ravenna_dusk", "Ravenna Dusk", "Bark carver (demonfolk)", "ironbark", 40, "demonfolk", ["Ravenna Dusk. I carve bark. The red ironbark takes a blade like a stubborn friend takes advice.", "Demonfolk are not what the old stories say. We carve, we cook and we complain about the weather. The usual.", "Alex lets us live here without questions. The AIs guard the lodge door, and I carve them little wooden birds in return."],
  L("female", "athletic", "ponytail", "none", "angular", "confident", "leather", "dagger", "slung pouch", "contrapposto", "scarf", "#6a3a2a", "#e8a850", DEM, "#14080a")),
 ("felix_orrow", "Felix Orrow", "Timber hauler", "ironbark", 33, "human", ["Felix Orrow, hauler. Red timber is heavy, slow and stubborn. We get along very well.", "The Bush Wilds are close to the south. The guards keep the line. I keep the cart on the road.", "I tip my hat to the AIs. They tip nothing back. I tip it anyway."],
  L("male", "broad", "spiky", "hat", "angular", "smile", "tunic", "axe", "rolled sleeve", "forward lean", "scarf", "#8a4a2a", "#e0c070", HUM, "#2a1810")),
 ("sorrel_vane", "Sorrel Vane", "Herbalist (elf)", "ironbark", 134, "elf", ["Sorrel Vane. I gather red-dust herbs. They are small, bitter and unreasonably good for you.", "The Bush Wilds grow a moss that cures almost anything. The guards will not let me go in after it, so I ask very nicely and then I go around.", "Alex built the lamps, and the guards, and the quiet. I have lived long enough to know how rare quiet is."],
  L("female", "lean", "braid", "none", "soft", "smile", "robe", "herb", "none", "graceful", "ribbon", "#4a7a5a", "#e8f0c8", ELF, "#c8b890", "#4a8a4a")),
 ("shchit_vanya", "Shchit Vanya", "Alex's AI guard", "ironbark", 0, "ai", ["Shchit Vanya, shield unit. One of the newest of Alex's variants. I do not rattle, and I do not rust.", "The Bush Wilds are close. When something mutated comes too near, I walk out and ask it to turn around. I keep asking until it does.", "I do not have a lot of experience yet. Alex says that is fine. He says experience is just attention that has been left running."],
  L("male", "broad", "buzz", "none", "angular", "calm", "aether", "shield", "left pauldron", "grounded", "cape", "#5a6a8a", "#c8d4e8", AI, "#a8b2ba", "#7ad0f0")),
 ("shchit_lyova", "Shchit Lyova", "Alex's AI guard", "ironbark", 0, "ai", ["Shchit Lyova, shield unit. I guard the spring and the lodge. The spring is very warm, and I am not sure what to feel about that.", "Newest means I am still learning. Last week I learned that people say hello even when they are in a hurry. I like that.", "If a mob strays, I stand between it and the door. That is the whole plan. I find the plan very clear."],
  L("male", "tall", "swept", "none", "angular", "confident", "aether", "spear", "right pauldron", "watchful", "cape", "#4a5a7a", "#c0cce0", AI, "#a0aab2", "#7ad0f0")),
 ("hettie_moon", "Hettie Moon", "Sand gardener", "wattle", 57, "human", ["Hettie Moon. I help Fenn with the garden. I hold the rake, and I try not to hold opinions.", "The sand moves with the wind, so we rake it again. The pattern is not the point. The raking is.", "The guards stand very still in the garden. We like to think they are meditating."],
  L("female", "lean", "bob", "none", "mature", "calm", "vestal", "scroll", "none", "watchful", "scarf", "#9a7a4a", "#f0e0b0", HUM, "#9a9a9a")),
 ("lucan_hale", "Lucan Hale", "Wattle tea picker", "wattle", 29, "human", ["Lucan Hale. I pick wattle blossom for Bridie's tea. It is gold, and a little sweet, and it makes my hands smell like a good morning.", "The hollows catch the dew, so the blossom grows thick. It is the best patch in Oriomark, and I will fight anyone who disagrees. Politely.", "The guard Mayak Sasha taught me to whistle. I taught Sasha to hum. We are about even."],
  L("male", "athletic", "waves", "hat", "mature", "smile", "tunic", "basket", "rolled sleeve", "contrapposto", "scarf", "#c8a030", "#f0e8c0", HUM, "#3a2a18")),
 ("mara_oakhollow", "Mara Oakhollow", "Seed trader (elf)", "wattle", 142, "elf", ["Mara Oakhollow. I trade seeds. I have been doing it for a century, and I have still not run out of questions to ask a seed.", "A good seed is a patient one. I trust the patient ones. The rest I send to bakeries.", "Alex's guards water the garden beds at dawn without being asked. I think they enjoy it, and I do not tell them off."],
  L("female", "lean", "long", "circlet", "soft", "calm", "robe", "satchel", "none", "graceful", "ribbon", "#5a8a5a", "#f0f0c8", ELF, "#d0c498", "#5a9a4a")),
 ("evander_ash", "Evander Ash", "Inn cook (demonfolk)", "wattle", 38, "demonfolk", ["Evander Ash. I cook at the Hollow Inn. The stew is mostly vegetables and apology, and people ask for seconds.", "Demonfolk cooks have a reputation for the dramatic. I deliver. The stew is on fire only on request.", "The AIs eat nothing, but they sit at my counter. I make them tea. It is all pretend, and it is lovely."],
  L("male", "broad", "spiky", "none", "angular", "smile", "apron", "ladle", "rolled sleeve", "grounded", "scarf", "#8a3a2a", "#f0c870", DEM, "#14080a")),
 ("mayak_zhenya", "Mayak Zhenya", "Alex's AI guard", "wattle", 0, "ai", ["Mayak Zhenya, beacon unit. I am one of the newest of Alex's. My mast hums when I am working, and I think that is the happiest sound.", "If a mob strays near the Hollow, the mast lights up and I walk out. They almost always walk away. It is the best part of my job.", "I was told this is the quiet side of the kingdom. I have decided to keep it that way."],
  L("female", "tall", "ponytail", "circlet", "angular", "calm", "aether", "wand", "left pauldron", "watchful", "sash", "#6a7a9a", "#d8e0f0", AI, "#b4bcc4", "#7ad0f0")),
 ("mayak_sasha", "Mayak Sasha", "Alex's AI guard", "wattle", 0, "ai", ["Mayak Sasha, beacon unit. I patrol the hollow and I water the garden beds. The beds do not thank me, but I like them anyway.", "I was taught to whistle by Lucan the tea picker. It is a very silly noise, and it is mine.", "Alex built us to protect. I think he also built us to be liked. I am working on both."],
  L("male", "athletic", "swept", "none", "angular", "smile", "aether", "staff", "right pauldron", "contrapposto", "cape", "#5a6a8a", "#d0dcec", AI, "#b0b8c0", "#7ad0f0")),
]
SPOT = lambda town, k: (lambda r: (r[0] + 3 + 5 * k, r[3] - 3 + (k % 2) * 2))(PL[town])   # south of the street, staggered
nj = load("data/npcs.json"); N = nj["npcs"]; sj = load("data/sprites.json")
n_by_town = {}
for pid, name, role, town, age, species, lines, Lk in P:
    k = n_by_town.get(town, 0); n_by_town[town] = k + 1; x, y = SPOT(town, k)
    r0 = PL[town]; tn = next(t["name"] for t in W["places"] if t["id"] == town)
    d = {"id": pid, "name": name, "x": x, "y": y, "cloak": Lk["primary"], "skin": Lk["skin"], "role": role, "where": tn, "lines": lines, "proposed": True,
         "bio": f"{role}, of {tn} in Oriomark. PROPOSED character, DRAFT lines.", "likes": ["bread"], "tags": "original fantasy RPG Oriomark character"}
    upsert(N, d)
    r = rec(pid, name, age or 3, 38000 + P.index((pid, name, role, town, age, species, lines, Lk)), Lk); r["kingdom"] = "Oriomark (Kingdom 7)"; r["variant"] = "exp1_oriomark_" + pid
    r["species"] = "human"
    sj["people"][pid] = r
save("data/npcs.json", nj); save("data/sprites.json", sj)
# ---------- registry ----------
ch = load("docs/lore/characters.json"); grp = ch["people"].setdefault("Oriomark towns (proposed)", [])
for pid, name, role, town, age, species, lines, Lk in P:
    tn = next(t["name"] for t in W["places"] if t["id"] == town)
    upsert(grp, {"name": name, "where": tn, "who": f"{role}, {'an AI variant of Max made by Alex' if species == 'ai' else species}.", "unique": f"Lives and works in {tn}.",
      "design": {"appearance": f"{Lk['hairstyle'].capitalize()} hair, {Lk['outfit']}, {Lk['prop']}.", "signature": Lk["prop"], "hook": "Part of Oriomark's four towns."}, "setting": "Oriomark", "kingdom": "Oriomark (Kingdom 7)", "design_status": "draft", "proposed": True}, key="name")
save("docs/lore/characters.json", ch, 2)
# ---------- music: the towns keep Penumbra ----------
mj = load("data/music.json")
for t in mj["tracks"]:
    if t["id"] == "penumbra":
        for tid in ("redshore", "bluepier", "ironbark", "wattle"):
            if tid not in t["places"]: t["places"].append(tid)
save("data/music.json", mj)
print("oriomark towns:", len(P), "people,", 8, "shops")
