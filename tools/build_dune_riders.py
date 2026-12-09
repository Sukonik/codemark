#!/usr/bin/env python3
"""v0.24.8 The Dune Riders (DRAFT): the Dune Riders' Post and its two timed races across the Barren Reach (Tobias Penhallow, new, proposed),
plus Darius Kane's exile and Ama Owusu's water stewardship quests. Idempotent. Writes data/races.json, npcs.json, quests.json, sprites.json,
crest.json and docs/lore/characters.json. The post itself is in tools/build_world.py. All lore is DRAFT until Nate reviews it."""
import json, pathlib
R = pathlib.Path(__file__).resolve().parent.parent
def load(p): return json.loads((R / p).read_text())
def save(p, o, ind=1): (R / p).write_text(json.dumps(o, indent=ind, ensure_ascii=False) + "\n")
def upsert(lst, o, key="id"):
    for i, x in enumerate(lst):
        if x.get(key) == o[key]: lst[i] = o; return
    lst.append(o)

# ---------- races ----------
races = {"_note": "v0.24.8 (DRAFT). Timed races from the Dune Riders' Post. Checkpoints are tiles in order; the last one is the post. Tiers are fastest first.",
 "radius": 52, "repeatGold": 15,
 "races": [
  {"id": "oasis_dash", "name": "The Oasis Dash", "giver": "tobias_penhallow", "needs": "reachOpen", "start": [166, 468], "limit": 45,
   "blurb": "Round the great oasis and back. Short, flat and fast. A horse or camel helps.",
   "checkpoints": [[186, 476], [204, 495], [215, 476], [166, 468]],
   "tiers": [{"name": "Gold", "max": 24, "gold": 300}, {"name": "Silver", "max": 32, "gold": 180}, {"name": "Bronze", "max": 45, "gold": 90}]},
  {"id": "glass_crags", "name": "The Glass Crags Run", "giver": "tobias_penhallow", "needs": "race_oasis_dash", "start": [166, 468], "limit": 80,
   "blurb": "The long loop out to Darius's camp and back through the crags. Bring water.",
   "checkpoints": [[150, 490], [204, 495], [232, 500], [246, 474], [215, 476], [166, 468]],
   "tiers": [{"name": "Gold", "max": 42, "gold": 700}, {"name": "Silver", "max": 58, "gold": 420}, {"name": "Bronze", "max": 80, "gold": 220}]}]}
save("data/races.json", races)

# ---------- people ----------
tobias = {"id": "tobias_penhallow", "name": "Tobias Penhallow", "x": 163, "y": 468, "cloak": "#b8483a", "skin": "#c89870", "role": "Dune Riders race marshal", "where": "The Dune Riders' Post, Barren Reach", "proposed": True,
 "lines": ["Tobias Penhallow, race marshal for the Dune Riders. Captain Kofi sends me the quick ones and I send back the ones who can still walk.", "The route is chalked on the board. Step up to the banner, press Start and the clock is yours. Pass every ring in order and finish at this post.", "A horse halves the time. A camel halves it and sulks. Fast boots help too, and so does not stopping to pet every cat.", "Gold pays the most the first time. After that the Riders only pay a little, so run for the board, not the purse."],
 "bio": "A hearty, wry race marshal who keeps the Dune Riders' route across the Barren Reach. Rides a Penhallow warhorse in the registry's family lines. DRAFT, proposed.", "likes": ["cider", "bread"],
 "quest": "oasis_routes", "tags": "original fantasy RPG Barren Reach character, proposed"}
nj = load("data/npcs.json"); N = nj["npcs"]
upsert(N, tobias)
def stage(npcid, st, front=False):
    n = next(x for x in N if x["id"] == npcid); L = n.setdefault("stages", [])
    L[:] = [x for x in L if x.get("set") != st.get("set")]
    L.insert(0, st) if front else L.append(st)
stage("samira_vale", {"if": [], "unless": ["dariusLetter"], "atQuest": ["darius_exile", 1], "set": ["dariusLetter"], "toast": "Samira reads Darius's letter", "log": "House {house} carried Darius Kane's letter to Samira Vale",
 "lines": ["That is his hand. I would know it anywhere. I served under Darius Kane before the order that sent him out here. He would not sign the one that closed a well to a thirsty village.", "Tell him the village drinks. Tell him that every year. And tell him the gate keeps a bed for him if he ever wants one."]}, front=True)
stage("samira_vale", {"if": [], "unless": ["dariusFlasks"], "atQuest": ["darius_exile", 3], "has": {"glass_flask": 2}, "take": {"glass_flask": 2}, "set": ["dariusFlasks"], "toast": "Samira sends the flasks on", "log": "House {house} brought Samira Vale two glass flasks from Darius Kane",
 "lines": ["Two flasks, for the well village. I will put them on the next caravan myself. He has not sent anything to anyone in six years. Tell him I said so."]}, front=True)
stage("rosa_lindqvist", {"if": [], "unless": ["amaGlass"], "atQuest": ["ama_water", 1], "has": {"dune_glass": 4}, "take": {"dune_glass": 4}, "set": ["amaGlass"], "toast": "Rosa melts a sight-glass", "log": "House {house} brought Rosa Lindqvist dune glass for Ama Owusu's sight-glass",
 "lines": ["Four pieces, and Ama wants to look under her pond. Give me an afternoon and a very clean furnace. There. Take it to her. Tell her to hold the lamp steady."]}, front=True)
stage("tarek_basma", {"if": [], "unless": ["amaSeal"], "atQuest": ["ama_water", 3], "has": {"dune_viper_scale": 3}, "take": {"dune_viper_scale": 3}, "set": ["amaSeal"], "toast": "Tarek mixes the seal", "log": "House {house} brought Tarek Basma viper scales for Ama Owusu's seal",
 "lines": ["Viper scale, caravan gum and a little wax. It swells wet and holds forever. Tell Ama it is on the house. Do not tell her I said that."]}, front=True)
stage("kofi_mensah", {"if": ["duneRider"], "unless": ["kofiRiderNote"], "set": ["kofiRiderNote"], "toast": "Kofi Mensah has heard of your ride", "log": "Captain Kofi Mensah praised House {house}'s Dune Rider times",
 "lines": ["Tobias sent word by a rider before you were back across the dunes. Both routes, both on the board. House {house}, the Dune Riders would take you without a test, and I do not say that often."]})
save("data/npcs.json", nj)

sj = load("data/sprites.json"); sj["people"]["tobias_penhallow"] = {"version": 6, "category": "npc", "variant": "exp1_reach_tobias_penhallow", "name": "Tobias Penhallow", "seed": 24801, "gender": "male", "species": "human", "body": "athletic", "hairstyle": "spiky", "headwear": "headwrap", "face": "square", "expression": "smile", "outfit": "leather", "prop": "satchel", "asymmetry": "slung pouch", "pose": "forward lean", "flow": "scarf", "primary": "#b8483a", "accent": "#e8c86a", "shade": "#6a2a22", "skin": "#c89870", "hair": "#2a1a14", "iris": "#5a3a22", "border": True,
 "preset": {"preset_name": "game_tobias_penhallow", "canvas_size": "48x48", "perspective": "Top-Down 3/4", "head_to_body_ratio": "1:4", "outline_style": "Selective Colored (Sel-Out)", "palette_max_colors": 20, "shading_technique": "Soft Hue-Shifted", "primary_silhouette_hook": "red headwrap, long scarf, slung pouch, forward lean", "animation_frames": {"idle": 4, "walk": 6, "action": 5}, "release_scope": "expansion", "evolves_from": None, "has_inferred_details": True}, "age": 34, "age_group": "Working adult", "age_inferred": False, "kingdom": "Voltgard"}
save("data/sprites.json", sj)

# ---------- quests ----------
D = lambda *a: [list(x) for x in a]
quests = [
 {"id": "oasis_routes", "title": "The Dune Riders' Routes", "giver": "tobias_penhallow", "kind": "chain", "appearsWhen": [{"type": "flag", "id": "reachOpen"}],
  "hint": "Tobias Penhallow wants two routes across the Barren Reach run and chalked on the board.",
  "done": D(("Tobias", "Both routes, both times on the board. Captain Kofi will hear about this, whether you like it or not.")),
  "steps": [
   {"text": "Hear Tobias Penhallow out.", "dialog": D(("Tobias", "Two routes. The Oasis Dash is short. The Glass Crags Run is the one riders lie about at the inn."), ("Tobias", "Run the Dash first. Any time under the limit counts. Step up to the banner and press Start. I will be here with the chalk."))},
   {"text": "Finish the Oasis Dash in time.", "wait": {"flag": "raceWin_oasis_dash"}, "again": D(("Tobias", "Banner out front, Start button, four rings, back to the post. Forty-five seconds is the limit."))},
   {"text": "Hear what Tobias says next.", "dialog": D(("Tobias", "Chalk is up. Now the long one. Out to Darius's camp and back through the crags. Take water. A full skin and a quick horse."))},
   {"text": "Finish the Glass Crags Run in time.", "wait": {"flag": "raceWin_glass_crags"}, "again": D(("Tobias", "Six rings, eighty seconds at the outside. Water first, heroics later."))},
   {"text": "Collect the Riders' thanks.", "dialog": D(("Tobias", "That is the board filled. A rider is a person who finishes. House {house}, you finish."), ("", "The Dune Riders name you one of their own."))}],
  "reward": {"gold": 400, "give": {"glass_flask": 1}, "flags": {"duneRider": True}}},
 {"id": "darius_exile", "title": "The Exile's Letter", "giver": "darius_kane", "kind": "chain", "appearsWhen": [{"type": "flag", "id": "reachOpen"}],
  "hint": "Darius Kane has a letter for the East Gate and will not say what is in it.",
  "done": D(("Darius", "I am not exiled. I am stationed. That is a better word, and you gave it to me.")),
  "steps": [
   {"text": "Hear Darius Kane out.", "dialog": D(("Darius", "I will not tell you whose knight I was. I will tell you I wrote a letter. It has been in my pack for six years."), ("Darius", "Take it to Samira Vale at the East Gate. She will know the hand. Do not read it. Do not look at it as if you want to."))},
   {"text": "Take Darius's letter to Samira Vale at the East Gate.", "wait": {"flag": "dariusLetter"}, "again": D(("Darius", "East Gate, Voltgard. Samira Vale. She counts everyone who goes out and everyone who comes back, and I would like her to count this."))},
   {"text": "Bring Samira's answer back to Darius.", "dialog": D(("Darius", "She read it, and then she said something. Tell me."), ("", "You repeat it: the village drinks, every year, and the gate keeps a bed."), ("Darius", "...Right. Right. That is more than I deserved."), ("Darius", "There is a village that still lacks good water. Two glass flasks from Rosa, carried to Samira at the gate, would go on the next caravan. That is the first thing I have sent anyone in years."))},
   {"text": "Take two glass flasks to Samira Vale at the East Gate.", "wait": {"flag": "dariusFlasks"}, "again": D(("Darius", "Rosa Lindqvist at the Dune Glassworks blows them. Two flasks, to Samira at the East Gate. I will pay in advice."))},
   {"text": "Hear Darius's decision.", "dialog": D(("Darius", "I will not go back to the gate. I will stay and keep the coals warm. A knight is whoever keeps the one who needs him dry."), ("", "He pins a small red mark on the lean-to pole."))}],
  "reward": {"gold": 500, "flags": {"dariusPardon": True}}},
 {"id": "ama_water", "title": "The Old Pond", "giver": "ama_owusu", "kind": "chain", "appearsWhen": [{"type": "flag", "id": "reachOpen"}],
  "hint": "Ama Owusu says the great oasis is dropping a hand each year, and the pond is older than the road.",
  "done": D(("Ama", "The pond is full. The secret is out, and I feel lighter for having shared it.")),
  "steps": [
   {"text": "Hear Ama Owusu out.", "dialog": D(("Ama", "The pond drops a hand a year. I have watched it for twelve. Nobody has found where it comes from, and I have stopped asking nicely."), ("Ama", "I want to see under it. Four pieces of dune glass, melted into a sight-glass by Rosa at the Glassworks, will do it. Take Rosa the glass, then come back to me."))},
   {"text": "Take four dune glass to Rosa Lindqvist for a sight-glass.", "wait": {"flag": "amaGlass"}, "again": D(("Ama", "Four pieces of dune glass to Rosa Lindqvist at the Dune Glassworks. She melts the sight-glass."))},
   {"text": "Hear what Ama saw.", "dialog": D(("Ama", "Old brick, in a ring, with a pipe running west. That is a cistern the Voltgard lamp builders sank when the road was only a rumor. The pipe has a crack."), ("Ama", "I need a seal, and Tarek at the caravan stop mixes the best. Take him three dune viper scales. They swell wet and hold forever. The vipers hunt the dunes by evening."))},
   {"text": "Take three dune viper scales to Tarek Basma at the Caravan Stop.", "wait": {"flag": "amaSeal"}, "again": D(("Ama", "Three viper scales, to Tarek Basma at the Caravan Stop. The horned vipers hunt the dunes once the sun is low."))},
   {"text": "Hear the pond's old secret.", "dialog": D(("Ama", "Listen. It stopped sinking. The pond was never a spring. It is a cistern, and somebody once cared enough to build one in the middle of nothing."), ("Ama", "I keep the water. I always did. Now I know why it keeps me. Take my thanks, and take a longer drink than you planned."), ("", "The oasis will hold twenty more water for you from now on."))}],
  "reward": {"gold": 400, "flags": {"oasisSteward": True, "pondSecret": True}}}]
qj = load("data/quests.json")
for q in quests: upsert(qj["quests"], q)
save("data/quests.json", qj)
for npc, qid in (("darius_kane", "darius_exile"), ("ama_owusu", "ama_water")): next(x for x in N if x["id"] == npc)["quest"] = qid
save("data/npcs.json", nj)

# ---------- deeds ----------
cj = load("data/crest.json")
for d in [{"id": "reach:rider", "name": "Dune Rider", "icon": "horse", "description": "Finish both Dune Riders' routes.", "when": {"type": "flag", "id": "duneRider"}},
          {"id": "reach:exile", "name": "The Exile's Friend", "icon": "sword", "description": "Carry Darius Kane's letter and finish his errand.", "when": {"type": "quest", "id": "darius_exile"}},
          {"id": "reach:steward", "name": "Oasis Steward", "icon": "bottle", "description": "Help Ama Owusu find the pond's old secret.", "when": {"type": "flag", "id": "oasisSteward"}}]:
    upsert(cj["deeds"], d)
save("data/crest.json", cj)

# ---------- registry ----------
ch = load("docs/lore/characters.json"); grp = ch["people"].setdefault("Barren Reach (proposed)", [])
upsert(grp, {"name": "Tobias Penhallow", "where": "The Dune Riders' Post, Barren Reach", "who": "Race marshal for the Dune Riders, age 34. Keeps the Oasis Dash and the Glass Crags Run.", "unique": "Runs two timed races and the board of best times.", "teaches": None,
 "design": {"appearance": "Hearty and wry. Red headwrap, long scarf, slung pouch, a forward-leaning stance. Tan skin, dark spiky hair.", "signature": "Chalk and a pocket watch", "hook": "A Penhallow who would rather time a race than win one."}, "setting": "Barren Reach", "kingdom": "Voltgard", "design_status": "draft", "proposed": True, "art": {"portrait_2d": None, "sprite_2d": None, "model_3d": None, "snapshot": None}}, key="name")
save("docs/lore/characters.json", ch, 2)
print("dune riders: 2 races, 3 quests, Tobias Penhallow")
