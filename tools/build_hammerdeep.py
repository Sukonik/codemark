#!/usr/bin/env python3
"""v0.25.1 Hammerdeep, the Magma mobs and Yuhold housing (DRAFT). Idempotent. Writes npcs, sprites, items (enemies and drops), businesses, recipes,
quests, crest, land (plots and blueprints) and docs/lore/characters.json. The map and spawns are in tools/build_world.py, the art in js/desertart.js.
Registry characters only; invented lines are DRAFT until Nate reviews them."""
import json, pathlib, copy
R = pathlib.Path(__file__).resolve().parent.parent
def load(p): return json.loads((R / p).read_text())
def save(p, o, ind=1): (R / p).write_text(json.dumps(o, indent=ind, ensure_ascii=False) + "\n")
def upsert(lst, o, key="id"):
    for i, x in enumerate(lst):
        if x.get(key) == o[key]: lst[i] = o; return
    lst.append(o)
exec(open(R / "tools" / "build_yuhold.py").read().split("# id, name, x, y, role")[0].split("def rec(")[1].join(["def rec(", ""]) if False else "")
def rec(pid, name, age, kingdom, seed, L):
    return {"version": 6, "category": "npc", "variant": "exp1_hammerdeep_" + pid, "name": name, "seed": seed, "species": "human" if L.get("species") is None else L["species"], **{k: v for k, v in L.items() if k != "species"}, "border": True,
            "preset": {"preset_name": "game_" + pid, "canvas_size": "48x48", "perspective": "Top-Down 3/4", "head_to_body_ratio": "1:4", "outline_style": "Selective Colored (Sel-Out)", "palette_max_colors": 20, "shading_technique": "Soft Hue-Shifted",
                       "primary_silhouette_hook": f"{L['hairstyle']} hair, {L['headwear']}, {L['outfit']} with {L['flow']}", "animation_frames": {"idle": 4, "walk": 6, "action": 5}, "release_scope": "expansion", "evolves_from": None, "has_inferred_details": True},
            "age": age, "age_group": "Working adult", "age_inferred": True, "kingdom": kingdom}
def look(g, b, h, hw, f, e, o, p, a, po, fl, pr, ac, sh, sk, hc, ir):
    return dict(gender=g, body=b, hairstyle=h, headwear=hw, face=f, expression=e, outfit=o, prop=p, asymmetry=a, pose=po, flow=fl, primary=pr, accent=ac, shade=sh, skin=sk, hair=hc, iris=ir)

# ---------- items: the magma mobs ----------
ij = load("data/items.json"); IT, EN = ij["items"], ij["enemies"]
drops = [("cinder_scale", "Cinder scale", 90, "#5a3a3a", "A glossy black scale with an ember glowing along its edge."), ("slag_heart", "Slag heart", 110, "#ff7a1a", "A warm lump of slag that beats very slowly."),
         ("ember_fang", "Ember fang", 30, "#ffb040", "A dark fang with an orange tip, warm to the touch."), ("basalt_claw", "Basalt claw", 32, "#4a4448", "A claw of black stone that never chips."),
         ("ember_horn", "Ember horn", 28, "#d8a050", "A curled horn with a glowing seam."), ("magma_scale", "Magma scale", 10, "#c8400f", "A tiny red-hot scale."),
         ("ember_hair", "Ember hair", 9, "#ff9a3a", "A tuft of wiry hair that smells like a campfire."), ("ash_pelt", "Ash pelt", 11, "#8a8084", "A soft grey pelt, a little sooty.")]
for i, n, v, c, b in drops: upsert(IT, {"id": i, "name": n, "value": v, "color": c, "blurb": b})
def tier(kind, hp, dmg, spd, xp, aggro, hit, drop, chance, extra, tbl):
    return {"tier": kind, "hp": hp, "damage": dmg, "speed": spd, "xp": xp, "aggro": aggro, "hitMs": hit, "drops": tbl, "drop": drop, "dropChance": chance, "desert": True, **extra, "jungle": True}
BOSS = {"every": 1, "table": [{"kind": "epic", "w": 65}, {"kind": "super", "w": 35}]}; ELITE = {"every": 4, "table": [{"kind": "ok", "w": 25}, {"kind": "epic", "w": 70}, {"kind": "super", "w": 5}]}; COMMON = {"every": 10, "table": [{"kind": "ok", "w": 90}, {"kind": "epic", "w": 10}]}
M = {"cinder_wyrm": ("Cinder Wyrm", "super", 190, 11, 36, 520, 210, 1600, "cinder_scale", 1, {"spit": {"range": 280, "keep": 170, "every": 2300, "speed": 150, "damage": 5, "ttl": 2000, "poison": 0}, "thunder": True, "big": True}, BOSS),
     "slag_golem": ("Slag Golem", "super", 210, 13, 28, 540, 170, 2000, "slag_heart", 1, {"stomp": {"radius": 120, "every": 5800, "warn": 850, "damage": 11}, "regen": {"idleMs": 5000, "every": 1800, "amount": 3}, "big": True}, BOSS),
     "magma_hound": ("Magma Hound", "epic", 42, 7, 66, 150, 0, 1050, "ember_fang", 0.8, {"ambush": {"trigger": 120, "hideBeyond": 320}, "lunge": {"range": 150, "windup": 280, "ms": 420, "mult": 4, "cd": 3600}}, ELITE),
     "basalt_bear": ("Basalt Bear", "epic", 52, 8, 40, 160, 170, 1700, "basalt_claw", 0.8, {"stomp": {"radius": 80, "every": 7000, "warn": 800, "damage": 7}, "big": True}, ELITE),
     "ember_ram": ("Ember Ram", "epic", 40, 7, 50, 135, 170, 1500, "ember_horn", 0.8, {"lunge": {"range": 150, "windup": 420, "ms": 460, "mult": 4.5, "cd": 4200}}, ELITE),
     "magma_snake": ("Magma Snake", "common", 10, 3, 46, 28, 0, 1200, "magma_scale", 0.55, {"poison": 0, "ambush": {"trigger": 90, "hideBeyond": 260}, "lunge": {"range": 90, "windup": 220, "ms": 320, "mult": 3.5, "cd": 3200}}, COMMON),
     "ember_goat": ("Ember Goat", "common", 12, 3, 52, 26, 150, 1300, "ember_hair", 0.55, {"lunge": {"range": 100, "windup": 300, "ms": 380, "mult": 3, "cd": 3600}}, COMMON),
     "ash_weasel": ("Ash Weasel", "common", 7, 2, 78, 22, 150, 1300, "ash_pelt", 0.55, {"erratic": 0.8, "pilfer": [1, 4]}, COMMON)}
for i, (n, t, hp, dm, sp, xp, ag, hit, drop, ch, ex, tbl) in M.items():
    EN[i] = {"name": n, "sprite": i, **tier(t, hp, dm, sp, xp, ag, hit, drop, ch, ex, tbl)}
save("data/items.json", ij)

# ---------- people ----------
P = [  # id, name, x, y, role, where, age, lines, look
 ("borin_deepstone", "Borin Deepstone", 176, 595, "King of the dwarves under Yuhold", "The Deepstone Hall, Hammerdeep", 112,
  ["I am Borin Deepstone, king of Hammerdeep. I have never seen the sun and I hear it is very bright. Do not spoil it for me.", "We keep the deep and Yuhold keeps the heights, and between us there is a stair and a great many polite letters.", "A guest of the Forgewrights is a guest of my table. Bring an appetite. We bake loudly."],
  look("male", "broad", "waves", "crown", "square", "warm", "robe", "hammer", "left pauldron", "grounded", "cape", "#5a5a6a", "#d8b050", "#2a2a34", "#e0b896", "#c8c8d0", "#4a5a6a")),
 ("hildra_deepstone", "Hildra Deepstone", 212, 595, "Keeper of the dwarven tunnels", "The Tunnel Keepers' Office, Hammerdeep", 98,
  ["Hildra Deepstone. I know every passage under the seven kingdoms. Please do not ask me to draw them. The wall has enough.", "A tunnel is just a conversation the rock agreed to have. I keep the minutes.", "If you ever find a passage that is not on my map, tell me first. Then tell no one."],
  look("female", "athletic", "bun", "glasses", "mature", "calm", "robe", "scroll", "off-center brooch", "watchful", "sash", "#4a5a4a", "#c8b060", "#24302a", "#e4c4a0", "#a8a8b0", "#4a5a4a")),
 ("durik_deepstone", "Durik Deepstone", 176, 607, "Miner prince", "The Deepstone Forge, Hammerdeep", 64,
  ["Durik Deepstone, miner prince. I can smell ore through stone. Right now I smell iron, a little copper, and somebody's lunch.", "A pick should be an extension of your arm. Mine is an extension of my nose.", "The forge runs off a magma vein. Do not lean on the wall. It is warmer than it looks."],
  look("male", "broad", "spiky", "helm", "square", "smile", "apron", "hammer", "rolled sleeve", "forward lean", "scarf", "#7a3a2a", "#e0a050", "#3a2018", "#d8a880", "#8a4a22", "#5a3a22")),
 ("torvin_deepstone", "Torvin Deepstone", 228, 632, "Tunnel guard", "The deep gate, Hammerdeep", 72,
  ["Torvin Deepstone. I have held the deep gate alone. It was not as dramatic as it sounds. Mostly I stood there.", "Nothing has come up from below that I could not tell to leave. Politely, at first.", "The mines below are not for visitors. The slag golem has opinions."],
  look("male", "broad", "buzz", "helm", "mature", "calm", "armor", "sword", "left pauldron", "grounded", "cape", "#4a4a5a", "#b8a060", "#1a1a24", "#d8b898", "#6a6a74", "#3a3a4a")),
 ("gilda_deepstone", "Gilda Deepstone", 200, 595, "Gem cutter", "The Gem Cutters' Hall, Hammerdeep", 56,
  ["Gilda Deepstone, gem cutter. I cut the stones in Thalassor's crown. Yes, that crown. No, you cannot try it on.", "Every stone has a way it wants to break. The trick is to let it think it was its own idea.", "If you have a rough stone, bring it. If you have a smooth one, I am concerned."],
  look("female", "athletic", "braid", "circlet", "soft", "kind smile", "apron", "key", "off-center brooch", "graceful", "ribbon", "#6a4a8a", "#e8c8f0", "#34244a", "#e8c8a8", "#b86a2a", "#5a3a6a")),
 ("ketta_deepstone", "Ketta Deepstone", 241, 607, "Surface-curious princess", "The Deep Market, Hammerdeep", 44,
  ["Ketta Deepstone. I trade with Yuhold's markets in secret. It is the worst kept secret in Hammerdeep, so please keep it.", "Tell me about the sun. Is it truly the colour of a lamp? Is it truly as big as the stories?", "Someday I will walk to the surface and stand in it. I will bring a very large hat."],
  look("female", "lean", "pixie", "none", "soft", "smile", "tunic", "satchel", "slung pouch", "forward lean", "scarf", "#b8783a", "#f0d070", "#4a3018", "#e8c8a8", "#c05a2a", "#5a4a2a")),
 ("bolverk_stonefist", "Bolverk Stonefist", 188, 595, "Head of the Thunder Anvil hammer guild", "The Thunder Anvil Hall, Hammerdeep", 70,
  ["Bolverk Stonefist, the Thunder Anvil. My hammer rings like thunder when it lands. Everyone in the hall has stopped talking for it.", "A hammer is a very honest weapon. It has only one opinion and it is the last one in the room.", "Chris Ironvale of the Titans came to visit once. He carried a greatsword. I carried him out for dinner."],
  look("male", "broad", "waves", "none", "square", "fierce", "armor", "hammer", "left pauldron", "grounded", "cape", "#6a4a2a", "#d8a040", "#2a1c10", "#d8a880", "#b8641e", "#5a3a22")),
 ("dagna_flintvein", "Dagna Flintvein", 202, 607, "Dwarven lens grinder", "The Lens Works, Hammerdeep", 61,
  ["Dagna Flintvein. I grind lenses for miners with poor sight. It is a quiet trade until someone breaks a pair.", "Dark places need good eyes. Mine are very good. Do not hand me a map that says otherwise.", "A lens is a promise that the world is a little closer than it looks."],
  look("female", "lean", "updo", "glasses", "mature", "calm", "apron", "scroll", "rolled sleeve", "contrapposto", "sash", "#7a8a9a", "#e8e0c0", "#3a4450", "#e0c0a0", "#8a8a94", "#4a5a6a")),
 ("yrsa_flintbraid", "Yrsa Flintbraid", 189, 607, "Retired dwarven baker", "Flintbraid's Oven, Hammerdeep", 88,
  ["Yrsa Flintbraid, retired baker. I still bake at four in the morning out of spite. The oven warms itself off Yuhold's forges, which is cheating.", "Never knead angry. Knead tired. Tired bread forgives.", "Take a roll. It is warm, it is free, and it will cost you a story."],
  look("female", "athletic", "bun", "headwrap", "kind", "warm", "apron", "basket", "rolled sleeve", "grounded", "sash", "#c8904a", "#f0e0b0", "#5a3a18", "#e8c8a0", "#d8d8d8", "#5a4a2a")),
 ("pavel_deepwell", "Pavel Deepwell", 215, 607, "Dwarven ventilation engineer", "The Deep Air Hall, Hammerdeep", 66,
  ["Pavel Deepwell. I design mine air systems for public benefit. Breathe in. Notice that? That is my entire career.", "The deep stays breathable because somebody cares about the draught. Today it is me.", "If you find a dead patch of air, tell me. Do not stand in it and be brave."],
  look("male", "lean", "slick", "glasses", "angular", "calm", "coat", "satchel", "off-center brooch", "watchful", "scarf", "#5a7a8a", "#d0e0e8", "#2a3a44", "#e0c0a0", "#6a6a74", "#4a5a6a")),
 ("rolf_emberstone", "Rolf Emberstone", 228, 607, "Dwarven freeholder and tunnel vassal", "The Emberstone Stair House, Hammerdeep", 79,
  ["Rolf Emberstone. I keep the public stairway and I pay for it with my own earnings. Do not thank me. Just wipe your boots.", "A free stair is the best gift a city can give. Every step is a small yes.", "I hold a small seat in the tunnels. It is mostly a very good chair."],
  look("male", "athletic", "waves", "none", "mature", "kind smile", "coat", "key", "rolled sleeve", "grounded", "scarf", "#8a4a3a", "#e8c070", "#3a1c14", "#d8b090", "#8a8a94", "#5a3a2a")),

 ("marek_holtzen", "Marek Holtzen", 162, 523, "Timber and stone broker", "Basalt Row, Yuhold", 46,
  ["Marek Holtzen, timber and stone. I guarantee the origin of every load. If it came out of a mountain, I will tell you which one and how it felt about it.", "The lots on Basalt Row are small, warm and honest. The floor stays warm all year, which saves on boots.", "Own a lot, build a cottage, and I will sell you the stone. The stone is the only thing here I do not discount."],
  look("male", "athletic", "swept", "hat", "square", "smile", "coat", "scroll", "slung pouch", "contrapposto", "scarf", "#7a6a4a", "#d8c070", "#3a3020", "#e0b894", "#6a4a2a", "#4a3a2a")),
]
nj = load("data/npcs.json"); N = nj["npcs"]; sj = load("data/sprites.json")
for i, (pid, name, x, y, role, where, age, lines, L) in enumerate(P):
    upsert(N, {"id": pid, "name": name, "x": x, "y": y, "cloak": L["primary"], "skin": L["skin"], "role": role, "where": where, "lines": lines, "bio": f"{role}. Registry character. DRAFT lines.", "likes": ["bread"], "tags": "original fantasy RPG Hammerdeep character, from the lore registry"})
    sj["people"][pid] = rec(pid, name, age, "Yuhold" if pid == "marek_holtzen" else "Yuhold (Hammerdeep court)", 26000 + i, L)
npc = lambda i: next(n for n in N if n["id"] == i)
def stage(npcid, st):
    n = npc(npcid); L = n.setdefault("stages", []); L[:] = [x for x in L if x.get("set") != st.get("set")]; L.insert(0, st)
stage("yuna_ishikawa", {"if": ["forgeFriend"], "unless": ["hammerdeepOpen"], "set": ["hammerdeepOpen"], "toast": "The Deep Gate is open", "log": "Forge Warden Yuna Ishikawa opened the Deep Gate to Hammerdeep for House {house}",
  "lines": ["The king and his son both speak well of you. The Forgewrights said so too. The Deep Gate is open, House {house}. It is a very long stair. I counted it twice for you."]})
stage("ketta_deepstone", {"if": [], "unless": ["kettaGlass"], "atQuest": ["ketta_sunlight", 1], "has": {"dune_glass": 3}, "take": {"dune_glass": 3}, "set": ["kettaGlass"], "toast": "Ketta holds the glass to the light", "log": "House {house} brought Ketta Deepstone dune glass to catch the sun",
  "lines": ["Three pieces. They are warm! Is that the sun? Inside the glass? It is like a very small, very polite fire. Thank you. I am keeping this forever."]})
stage("pavel_deepwell", {"if": [], "unless": ["pavelPelts"], "atQuest": ["bad_air", 1], "has": {"ash_pelt": 6}, "take": {"ash_pelt": 6}, "set": ["pavelPelts"], "toast": "Pavel stitches the filters", "log": "House {house} brought Pavel Deepwell ash pelts for the air filters",
  "lines": ["Six pelts. Perfect. Soot-loving fur makes the best filter wool. I will line every vent on Gem Street. You have improved the air of an entire kingdom, and the air thanks you."]})
save("data/npcs.json", nj); save("data/sprites.json", sj)
# shops
bj = load("data/businesses.json")
bj["shops"]["hd_forge"] = {"forge": True, "keeper": "Durik Deepstone", "greeting": "Dwarven steel, and I will tell you which ore it came from."}
bj["shops"]["hd_market"] = {"keeper": "Ketta Deepstone", "greeting": "Moss-lit prices, and a little bit of secret trade. What came up from the surface today?", "buys": ["ore", "stone", "logs", "dune_glass", "glass_beads", "cinder_scale", "slag_heart", "ember_fang", "basalt_claw", "ember_horn", "magma_scale", "ember_hair", "ash_pelt"], "sells": [{"id": "buy_deep_bread", "name": "Flintbraid bread", "price": 12, "give": {"bread": 1}}, {"id": "buy_deep_ale", "name": "Deep ale", "price": 14, "give": {"ale": 1}}]}
save("data/businesses.json", bj)
rj = load("data/recipes.json")
for st in rj.get("stations", rj).values():
    if isinstance(st, dict) and st.get("name") == "Anvil" and "hd_forge" not in st["shops"]: st["shops"].append("hd_forge")
save("data/recipes.json", rj)
# quests
D = lambda *a: [list(x) for x in a]
qj = load("data/quests.json")
upsert(qj["quests"], {"id": "ketta_sunlight", "title": "A Little Sunlight", "giver": "ketta_deepstone", "kind": "chain", "appearsWhen": [{"type": "flag", "id": "hammerdeepOpen"}],
  "hint": "Ketta Deepstone has never seen the sun and wants a piece of it.",
  "done": D(("Ketta", "I held it up to the lamp last night and it glowed. I think it remembers.")),
  "steps": [{"text": "Hear Ketta Deepstone out.", "dialog": D(("Ketta", "I have heard that dune glass keeps the sun in it, the way a pot keeps soup warm. Is that true? Please say yes."), ("Ketta", "Three pieces would do it. Rosa Lindqvist blows them in the Barren Reach. I would go myself but I would need the hat."))},
            {"text": "Bring Ketta Deepstone three dune glass.", "wait": {"flag": "kettaGlass"}, "again": D(("Ketta", "Three pieces of dune glass, from Rosa Lindqvist in the Barren Reach. They are warm, I am told."))},
            {"text": "Hear Ketta's thanks.", "dialog": D(("Ketta", "I will keep the sun in a drawer and take it out when the market is quiet. House {house}, the Deep Market will always buy from you at a fair price."))}],
  "reward": {"gold": 500, "flags": {"kettaFriend": True}}})
upsert(qj["quests"], {"id": "bad_air", "title": "The Bad Air", "giver": "pavel_deepwell", "kind": "chain", "appearsWhen": [{"type": "flag", "id": "hammerdeepOpen"}],
  "hint": "Pavel Deepwell needs filter wool for the Gem Street vents.",
  "done": D(("Pavel", "The Gem Street air is clean again. Dwarves are breathing deeper and complaining less.")),
  "steps": [{"text": "Hear Pavel Deepwell out.", "dialog": D(("Pavel", "The vents on Gem Street clog with soot. I need filter wool, and the best wool comes from ash weasels. They live in the deep mines."), ("Pavel", "Six ash pelts would do the whole street. Be careful. They are quick, and the mines hold worse things."))},
            {"text": "Bring Pavel Deepwell six ash pelts.", "wait": {"flag": "pavelPelts"}, "again": D(("Pavel", "Six ash pelts from the ash weasels in the deep mines, south of the Gem Street."))},
            {"text": "Hear Pavel's thanks.", "dialog": D(("Pavel", "Breathe in. That is your work. Take this, for lungs well spent."))}],
  "reward": {"gold": 600, "flags": {"pavelFriend": True}}})
save("data/quests.json", qj)
npc("ketta_deepstone")["quest"] = "ketta_sunlight"; npc("pavel_deepwell")["quest"] = "bad_air"; save("data/npcs.json", nj)
# deeds
cj = load("data/crest.json")
for d in [{"id": "hammerdeep:gate", "name": "Under the Mountain", "icon": "hammer", "description": "Pass the Deep Gate into Hammerdeep.", "when": {"type": "flag", "id": "hammerdeepOpen"}},
          {"id": "hammerdeep:friend", "name": "Friend of the Deep", "icon": "hammer", "description": "Help Ketta Deepstone and Pavel Deepwell.", "when": {"type": "flag", "id": "pavelFriend"}}]: upsert(cj["deeds"], d)
save("data/crest.json", cj)
# housing: plots and blueprints
lj = load("data/land.json")
for p in [{"id": "yh_basalt_row_a", "name": "Basalt Row Lot A", "place": "yuhold", "rect": [153, 516, 5, 4], "size": "small", "price": 520, "seller": "Marek Holtzen", "blurb": "A small lot on warm basalt at the west end of Yuhold, steps from the Cobra hall. Marek Holtzen guarantees the origin of every stone."},
          {"id": "yh_basalt_row_b", "name": "Basalt Row Lot B", "place": "yuhold", "rect": [153, 522, 5, 4], "size": "small", "price": 520, "seller": "Marek Holtzen", "blurb": "A twin to Lot A, one street down. The floor is warm all year."},
          {"id": "yh_forge_terrace", "name": "Forge Terrace", "place": "yuhold", "rect": [156, 544, 6, 3], "size": "medium", "price": 1500, "seller": "Aren Brannoch", "blurb": "A terrace above the magma river, with the glow in every window. House Brannoch sells it to anyone who pays smiths fairly."},
          {"id": "yh_sea_castle", "name": "The Abandoned Sea Castle", "place": "yuhold", "rect": [153, 555, 10, 6], "size": "castle", "price": 9000, "seller": "Mei Yun", "damaged": True, "blurb": "Mei Yun designed it, the sea took its harbor and nobody has lived in it since. A very good staircase, and a view over the Magma Fields instead of the water. Restoration, not new building."}]: upsert(lj["plots"], p)
for b in [{"id": "basalt_cottage", "name": "Basalt Cottage", "sizes": ["small", "medium"], "level": 1, "roof": "#4a4048", "blurb": "A low cottage of warm black stone. Rest and sleep here.", "stages": [{"name": "Foundation", "needs": {"stone": 6, "logs": 2}, "xp": 30, "minutes": 90}, {"name": "Walls", "needs": {"stone": 8, "plank": 4}, "xp": 45, "minutes": 120}, {"name": "Roof", "needs": {"plank": 6, "ore": 2}, "xp": 60, "minutes": 120}]},
          {"id": "forge_lodge", "name": "Forge Lodge", "sizes": ["medium"], "level": 2, "roof": "#a8402a", "blurb": "A lodge with its own small forge fire, heated by the street. Rest and sleep here.", "stages": [{"name": "Foundation", "needs": {"stone": 10, "ore": 4}, "xp": 50, "minutes": 120}, {"name": "Hall", "needs": {"stone": 10, "plank": 8}, "xp": 80, "minutes": 150}, {"name": "Forge and roof", "needs": {"ore": 8, "plank": 8, "dune_glass": 2}, "xp": 110, "minutes": 180}]},
          {"id": "sea_castle_restore", "name": "Sea Castle", "sizes": ["castle"], "level": 2, "roof": "#5a6a8a", "restore": True, "castle": True, "blurb": "Restore the Abandoned Sea Castle: clear the harbor rubble, shore up the towers and raise a new roof. Rest and sleep here, and shelter people you have rescued. A Horse Stable and a kennel stand on the grounds.", "stages": [{"name": "Clear the rubble", "needs": {"logs": 6, "stone": 8}, "xp": 60, "minutes": 150}, {"name": "Shore up the towers", "needs": {"stone": 24, "plank": 10}, "xp": 110, "minutes": 210}, {"name": "New roof and gate", "needs": {"plank": 16, "stone": 14, "ore": 8}, "xp": 150, "minutes": 240}]}]: upsert(lj["blueprints"], b)
save("data/land.json", lj)
# registry: the dwarves are already there; note the people are placed
ch = load("docs/lore/characters.json"); save("docs/lore/characters.json", ch, 2)
print("hammerdeep:", len(P), "people,", len(M), "mobs,", len(drops), "drops, 4 plots, 3 blueprints, 2 quests")
