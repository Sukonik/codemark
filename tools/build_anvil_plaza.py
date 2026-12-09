#!/usr/bin/env python3
"""v0.25.4 Anvil Plaza (DRAFT): fourteen new people (twelve visitors from many homelands and two who talk about the compass), four market stalls and Market Day.
Idempotent. Writes data/npcs.json, data/sprites.json, data/businesses.json, data/market.json and docs/lore/characters.json. The stalls are buildings in tools/build_world.py.
Every character is proposed (proposed: true) and every line is DRAFT until Nate reviews it. Player-facing text: conversational, no em dashes."""
import json, pathlib
R = pathlib.Path(__file__).resolve().parent.parent
def load(p): return json.loads((R / p).read_text())
def save(p, o, ind=1): (R / p).write_text(json.dumps(o, indent=ind, ensure_ascii=False) + "\n")
def upsert(lst, o, key="id"):
    for i, x in enumerate(lst):
        if x.get(key) == o[key]: lst[i] = o; return
    lst.append(o)
def rec(pid, name, age, seed, L):
    return {"version": 6, "category": "npc", "variant": "exp1_anvilplaza_" + pid, "name": name, "seed": seed, "species": "human", **L, "border": True,
            "preset": {"preset_name": "game_" + pid, "canvas_size": "48x48", "perspective": "Top-Down 3/4", "head_to_body_ratio": "1:4", "outline_style": "Selective Colored (Sel-Out)", "palette_max_colors": 20, "shading_technique": "Soft Hue-Shifted",
                       "primary_silhouette_hook": f"{L['hairstyle']} hair, {L['headwear']}, {L['outfit']} with {L['flow']}", "animation_frames": {"idle": 4, "walk": 6, "action": 5}, "release_scope": "expansion", "evolves_from": None, "has_inferred_details": True},
            "age": age, "age_group": "Working adult", "age_inferred": True, "kingdom": "Yuhold (Anvil Plaza)"}
def look(g, b, h, hw, f, e, o, p, a, po, fl, pr, ac, sh, sk, hc, ir):
    return dict(gender=g, body=b, hairstyle=h, headwear=hw, face=f, expression=e, outfit=o, prop=p, asymmetry=a, pose=po, flow=fl, primary=pr, accent=ac, shade=sh, skin=sk, hair=hc, iris=ir)
# id, name, role, homeland, age, lines, look
P = [
 ("nneka_obuya", "Nneka Obuya", "Spice and indigo trader", "the Sunward Coast", 41,
  ["Nneka Obuya, from the Sunward Coast. Yes, the cloth is that blue. No, I will not tell you how many dips it took.", "Spice is a promise about dinner. Mine keep their promises, even in this heat.", "Market Day is my favorite day of the month. Everyone suddenly believes in saffron."],
  look("female", "stocky", "braid", "headwrap", "round", "smile", "dress", "basket", "none", "graceful", "sash", "#c8601a", "#2a4a8a", "#3a2a1a", "#7a4a2e", "#1a1410", "#3a2418")),
 ("dorje_tashi", "Dorje Tashi", "Tea and wool trader", "the Roof Passes", 52,
  ["Dorje Tashi. Tea and wool, from the roof of the world. Everything I own has crossed a pass that tried to stop it.", "The kettle stays hot because I never let it feel ignored. Sit. Have a cup. Nobody haggles well when they are cold.", "At home the wind is so thin you hear your own thoughts. Here the anvils are so loud I have started shouting mine."],
  look("male", "lean", "short", "hat", "kind", "calm", "coat", "satchel", "cross-body strap", "grounded", "scarf", "#7a2a2a", "#d8a030", "#2a1a14", "#c89068", "#1a1a1a", "#3a2a1a")),
 ("haruka_mori", "Haruka Mori", "Lantern maker", "the Paper Isles", 33,
  ["Haruka Mori. I make lanterns from paper and glass. In the forge heat the paper turns the color of toast, and I think it is lovely.", "A lantern is a small argument against the dark. I make the arguments very politely.", "If you hang one at your door, it will lean toward whoever is coming home. I cannot explain it. I stopped trying."],
  look("female", "lean", "bun", "none", "soft", "shy", "robe", "scroll", "none", "graceful", "ribbon", "#a8325a", "#f0d8a0", "#2a1a24", "#e8c8a8", "#14100e", "#2a1a14")),
 ("lucia_marron", "Lucia Marron", "Pastry baker", "Port Marisol", 29,
  ["Lucia Marron, pastry. I came up from Port Marisol with one oven and a very stubborn aunt's recipe book.", "The queue forms at dawn. I tell them to go home. They bring chairs.", "Anything warm tastes better in front of an anvil. Do not ask me why. I have a theory involving sparks."],
  look("female", "athletic", "ponytail", "none", "round", "warm", "apron", "basket", "rolled sleeve", "forward lean", "scarf", "#e0a040", "#a83a2a", "#3a2412", "#c89070", "#3a2012", "#4a2a18")),
 ("samir_haddad", "Samir Haddad", "Fruit and spice carrier", "Lyceria", 47,
  ["Samir Haddad, from Lyceria. I carry dates, figs and one very opinionated cousin's pickles.", "In Lyceria we say a guest is a gift from the road. In Yuhold they say a guest is someone who might buy a hammer. Both are true.", "Try a date. No charge. The second one costs, but the first one is how I make my living."],
  look("male", "broad", "waves", "headwrap", "mature", "smile", "robe", "herb", "none", "grounded", "sash", "#2a6a5a", "#e8c070", "#1a2a24", "#b88458", "#2a1a12", "#3a2a1a")),
 ("ingvar_holm", "Ingvar Holm", "Fish smoker", "the Northern Fjords", 55,
  ["Ingvar Holm. I smoke fish the way my grandfather did, over birch, and I talk to it the whole time. It helps.", "People say the south is warm. They are right. My fish has never been this dry. I take no responsibility.", "If the sea goes quiet before a storm, believe it. If a fish says otherwise, it is lying."],
  look("male", "tall", "waves", "none", "square", "calm", "leather", "fish", "none", "grounded", "coat hem", "#4a6a8a", "#d8d0b0", "#1a2430", "#e8c8b0", "#c8a060", "#4a6a8a")),
 ("anzor_beridze", "Anzor Beridze", "Knife and wine seller", "the Cloud Valleys", 44,
  ["Anzor Beridze, knives and wine. The wine is for guests and the knives are for supper. Do not mix them up, it ruins both.", "My valley has a saying: a toast is a short prayer with better manners.", "A knife should be sharp enough to be honest and dull enough to be trusted. Mine are somewhere in between."],
  look("male", "athletic", "spiky", "hat", "angular", "confident", "coat", "dagger", "slung pouch", "watchful", "cape", "#6a2a3a", "#d8b060", "#2a1a1a", "#d8a888", "#2a1a12", "#3a2a1a")),
 ("priya_venkat", "Priya Venkat", "Weaver and dyer", "the Spice Delta", 38,
  ["Priya Venkat. I weave in the old patterns, the ones with a story in every border. Ask me and I will read you one.", "Each color has a job. Red keeps watch, yellow keeps the peace and green is for someone coming home.", "The forge is so bright I had to dye my samples again. I regret nothing. The orange is incredible."],
  look("female", "lean", "long", "none", "kind", "kind smile", "dress", "basket", "none", "graceful", "scarf", "#8a2a6a", "#e8b838", "#2a1a2a", "#a8683a", "#14100e", "#2a1a14")),
 ("mateus_ferreira", "Mateus Ferreira", "Rope maker and sailor", "the Far Isles", 50,
  ["Mateus Ferreira. I made rope on the sea for thirty years and now I make it on land, which is the same, only nobody is seasick.", "A knot is a decision you can undo. Most decisions are not. That is why I like knots.", "They told me there is no sea in Yuhold. They are wrong. There is a very large sea of anvils. I am learning the tides."],
  look("male", "stocky", "short", "straw hat", "round", "smile", "tunic", "tankard", "none", "forward lean", "scarf", "#3a7a7a", "#e8d8a0", "#1a2a2a", "#b07848", "#3a2a1a", "#3a2a18")),
 ("oyuun_batbayar", "Oyuun Batbayar", "Horse trader", "the Wide Steppe", 40,
  ["Oyuun Batbayar, horses and fermented mare milk. Take the horse. Do not take the milk unless you are brave.", "A horse knows three things: where the grass is, who is afraid and who is lying. Mine are never wrong.", "In the steppe, a guest's horse is fed before the guest. I explained this to a dwarf. He was moved."],
  look("female", "athletic", "braid", "hat", "square", "confident", "leather", "bow", "none", "watchful", "sash", "#4a6a3a", "#d8a040", "#1a1a12", "#d0a070", "#14100e", "#2a1a12")),
 ("ayo_balogun", "Ayo Balogun", "Drummer and storyteller", "the Sunward Coast", 36,
  ["Ayo Balogun, drums and stories. Pay me in a good seat by the fire and I will tell you the one about the mountain that sneezed.", "A drum is only a conversation with the ground. The ground here has very strong opinions.", "The anvils keep time. I just add the part where it is on purpose."],
  look("male", "tall", "buzz", "none", "kind", "smile", "tunic", "lute", "none", "graceful", "sash", "#c88a2a", "#2a6a4a", "#1a1008", "#5a3420", "#1a1410", "#2a1a10")),
 ("kalani_akana", "Kalani Akana", "Island herbalist", "the Coral Isles", 45,
  ["Kalani Akana. I keep gardens where nothing wants to grow. It is very rewarding, mostly for the compost.", "Every leaf is a small cure and a small joke. I only know half of them.", "Warm rock is wonderful for ginger. I tell the dwarves, and they say they knew. They did not."],
  look("female", "athletic", "long", "none", "kind", "warm", "tunic", "herb", "none", "graceful", "ribbon", "#2a8a5a", "#e8d070", "#1a2a1a", "#a06a40", "#1a1410", "#2a1a10")),
 # the two compass people (v0.25.4): they talk about the Wayfinder's Compass in your bag and how to use it
 ("wren_tolliver", "Wren Tolliver", "Instrument maker", "Aldermark", 34,
  ["Wren Tolliver, instruments. Spyglasses, sextants, and now and then something with a needle. Is that a Wayfinder's Compass in your bag? Lovely. They are very well balanced.",
   "Open the Quest Compass from your bag, from the compass button, or from the menu. Pick something to track and the little ribbon on screen will point you there. Tap the ribbon any time to open the full page.",
   "Try the three styles. Minimal is just direction and distance. Classic has the ribbon. Detailed adds the place and the step. I use Minimal in town and Detailed the moment I get lost.",
   "The marker on the ribbon sits at the edge when your goal is behind you. Turn around and it slides toward the middle. When it sits under the tick, you are walking straight at it."],
  look("female", "lean", "bob", "glasses", "angular", "calm", "apron", "satchel", "off-center brooch", "watchful", "scarf", "#5a6a8a", "#d8b868", "#1a2030", "#e0b898", "#3a2a1a", "#4a5a7a")),
 ("teodor_sandvik", "Teodor Sandvik", "Retired wayfinder", "the Northern Fjords", 71,
  ["Teodor Sandvik. I was a wayfinder for forty years, and I never owned a compass as good as the one in your bag. Do not tell the compass I said so.",
   "A compass shows direction, not the road. When the arrow says go east and there is a cliff, trust the cliff. The compass will catch up. It says by the way when it has found a path for you.",
   "Place your own waypoint on the map, a camp, a good fishing spot, anywhere. Then track it and the compass leads you home. I marked every well I ever found and never once went thirsty.",
   "Quests change their destination as you finish each step, and the compass follows. You do not have to reset it. Check the page though. It tells you what to do when you arrive.",
   "If the little ribbon bothers you, hide it from the compass page. The Quest Compass can even be switched off in the menu under System, then AddOns. I would keep it. Old habits."],
  look("male", "hunched", "slick", "hat", "mature", "kind smile", "coat", "staff", "slung pouch", "grounded", "coat hem", "#4a5a4a", "#c8c0a0", "#1a2018", "#d8b090", "#d0d0d0", "#4a5a6a")),
]
nj = load("data/npcs.json"); N = nj["npcs"]; sj = load("data/sprites.json")
# place on the plaza: greedy spacing, clear of the stalls, the avenue, the lamps, Haldor and every existing NPC
wj = load("data/world.json"); taken = [(n["x"], n["y"]) for n in N if "x" in n]
blocked = set()
for b in wj["buildings"]:
    for yy in range(b["y"] - 1, b["y"] + b["h"] + 1):
        for xx in range(b["x"] - 1, b["x"] + b["w"] + 1): blocked.add((xx, yy))
    blocked.add(tuple(b["door"])); blocked.add((b["door"][0], b["door"][1] + 1))
lamps = {tuple(l) for l in wj.get("lamps", [])}
slots = []
doors = [tuple(b["door"]) for b in wj["buildings"]]
for y in range(517, 527):
    for x in range(224, 241):
        if (x, y) in blocked or (x, y) in lamps or x in (231, 232) or wj["rows"][y][x] != "P": continue
        if any(((x - d[0]) ** 2 + (y - d[1]) ** 2) ** 0.5 < 2.2 for d in doors): continue
        slots.append((x, y))
def far(c, pts, d): return all(((c[0] - p[0]) ** 2 + (c[1] - p[1]) ** 2) ** 0.5 >= d for p in pts)
mine = {p[0] for p in P}
existing = [(n["x"], n["y"]) for n in N if n["id"] not in mine and 220 <= n.get("x", 0) <= 245 and 512 <= n.get("y", 0) <= 530]
import random
best = []
for seed in range(4000):   # a seeded search for a spread of fourteen places, at least three tiles apart
    rnd = random.Random(seed); order = slots[:]; rnd.shuffle(order); chosen = []
    for c in order:
        if far(c, existing + chosen, 3.0): chosen.append(c)
    if len(chosen) > len(best): best = chosen
    if len(best) >= len(P): break
chosen = best[:len(P)]
assert len(chosen) == len(P), (len(chosen), len(slots))
chosen.sort(key=lambda c: (c[1], c[0]))
for i, ((pid, name, role, home, age, lines, L), (x, y)) in enumerate(zip(P, chosen)):
    tag = "compass" if pid in ("wren_tolliver", "teodor_sandvik") else "market"
    upsert(N, {"id": pid, "name": name, "x": x, "y": y, "cloak": L["primary"], "skin": L["skin"], "role": role, "where": "Anvil Plaza, Yuhold", "lines": lines, "proposed": True, "bio": f"{role}, from {home}. PROPOSED character, DRAFT lines.", "likes": ["bread"], "tags": f"original fantasy RPG Anvil Plaza {tag} visitor, proposed"})
    sj["people"][pid] = rec(pid, name, age, 27000 + i, L)
save("data/npcs.json", nj); save("data/sprites.json", sj)
# ---------- stalls: shops on the plaza ----------
ij = load("data/items.json"); V = {i["id"]: i["value"] for i in ij["items"]}
def sells(*ids): return [{"id": "buy_" + i, "name": next(x["name"] for x in ij["items"] if x["id"] == i), "price": max(2, round(V[i] * 1.4)), "give": {i: 1}} for i in ids]
bj = load("data/businesses.json"); SH = bj["shops"]
SH["ap_spice"] = {"keeper": "Nneka Obuya", "greeting": "Spice, salt and honey. Smell first, then decide.", "buys": ["honey", "sea_salt", "wool", "truffle"], "sells": sells("honey", "sea_salt")}
SH["ap_tea"] = {"keeper": "Dorje Tashi", "greeting": "Tea first, prices second. Sit.", "buys": ["tea_leaves", "green_tea", "wool", "hide"], "sells": sells("tea_leaves", "green_tea", "honey_tea", "wool")}
SH["ap_lantern"] = {"keeper": "Haruka Mori", "greeting": "A lantern for every door, and a chime for the wind that never comes.", "buys": ["dune_glass", "glass_beads", "sun_lantern", "wind_chime", "bamboo"], "sells": sells("sun_lantern", "wind_chime", "glass_beads")}
SH["ap_pastry"] = {"keeper": "Lucia Marron", "greeting": "Warm, sweet and the last one in the tray. The next tray is warmer.", "buys": ["berry_jam", "honey", "egg", "milk"], "sells": sells("bread", "apple_tart", "honey_cake", "berry_jam")}
save("data/businesses.json", bj)
save("data/market.json", {"_note": "v0.25.4 Market Day on Anvil Plaza (DRAFT). Every `every` days (when day % every == offset) the stalls sell `buy` cheaper and pay `sell` more.", "place": "Anvil Plaza", "every": 5, "offset": 0, "buy": 0.1, "sell": 0.1, "shops": ["ap_spice", "ap_tea", "ap_lantern", "ap_pastry"]})
# ---------- registry ----------
ch = load("docs/lore/characters.json"); grp = ch["people"].setdefault("Anvil Plaza (proposed)", [])
for pid, name, role, home, age, lines, L in P:
    upsert(grp, {"name": name, "where": "Anvil Plaza, Yuhold", "who": f"{role}, age {age}, from {home}.", "unique": ("Talks about the Wayfinder's Compass and how to use it." if pid in ("wren_tolliver", "teodor_sandvik") else "A visitor and trader on Anvil Plaza."), "teaches": None,
       "design": {"appearance": f"{L['hairstyle'].capitalize()} hair, {L['headwear']}, {L['outfit']}, {L['prop']}.", "signature": L["prop"], "hook": f"From {home}."}, "setting": "Yuhold", "kingdom": "Yuhold", "design_status": "draft", "proposed": True, "art": {"portrait_2d": None, "sprite_2d": None, "model_3d": None, "snapshot": None}}, key="name")
save("data/npcs.json", nj); save("docs/lore/characters.json", ch, 2)
print("anvil plaza:", len(P), "people,", 4, "stalls, market day every 5")
