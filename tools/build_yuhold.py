#!/usr/bin/env python3
"""v0.25 Yuhold (DRAFT): Kingdom 4, the mountain forge city south of the Barren Reach. Idempotent. Writes npcs, sprites, followers, guilds, magic,
businesses, recipes, quests, crest and docs/lore/characters.json. The map is in tools/build_world.py. Registry people only; any invented line is
DRAFT until Nate reviews it. Also activates the Cobra and Moon guilds and the three Gate roster people (Asu, Nora, Lima) that waited in data/gate_wait.json."""
import json, pathlib
R = pathlib.Path(__file__).resolve().parent.parent
def load(p): return json.loads((R / p).read_text())
def save(p, o, ind=1): (R / p).write_text(json.dumps(o, indent=ind, ensure_ascii=False) + "\n")
def upsert(lst, o, key="id"):
    for i, x in enumerate(lst):
        if x.get(key) == o[key]: lst[i] = o; return
    lst.append(o)
def rec(pid, name, age, kingdom, seed, L):
    return {"version": 6, "category": "npc", "variant": "exp1_yuhold_" + pid, "name": name, "seed": seed, "species": "human", **L, "border": True,
            "preset": {"preset_name": "game_" + pid, "canvas_size": "48x48", "perspective": "Top-Down 3/4", "head_to_body_ratio": "1:4", "outline_style": "Selective Colored (Sel-Out)", "palette_max_colors": 20, "shading_technique": "Soft Hue-Shifted",
                       "primary_silhouette_hook": f"{L['hairstyle']} hair, {L['headwear']}, {L['outfit']} with {L['flow']}", "animation_frames": {"idle": 4, "walk": 6, "action": 5}, "release_scope": "expansion", "evolves_from": None, "has_inferred_details": True},
            "age": age, "age_group": "Working adult", "age_inferred": True, "kingdom": kingdom}
def look(g, b, h, hw, f, e, o, p, a, po, fl, pr, ac, sh, sk, hc, ir):
    return dict(gender=g, body=b, hairstyle=h, headwear=hw, face=f, expression=e, outfit=o, prop=p, asymmetry=a, pose=po, flow=fl, primary=pr, accent=ac, shade=sh, skin=sk, hair=hc, iris=ir)

# id, name, x, y, role, where, age, lines, look
P = [
 ("ragnar_holt", "Ragnar Holt", 228, 505, "Forge Warden", "The South Gate, Barren Reach", 45,
  ["Ragnar Holt, Forge Warden. I carry a greatsword King Haldor forged, and I use the door more than the sword.", "Down that stair is Yuhold, and Yuhold is hot. Bring water. Bring respect. Leave the cats up here.", "Forty foes in the field. Then the gate opens. That is not a rule, that is a courtesy: I would like you to come back up."],
  look("male", "tall", "buzz", "helm", "mature", "calm", "armor", "sword", "left pauldron", "grounded", "cape", "#6a2a22", "#d8a040", "#2a1a18", "#d8a888", "#3a2418", "#4a3020")),
 ("haldor_yun", "Haldor Yun", 227, 522, "Forge king of Yuhold", "Anvil Plaza, Yuhold", 58,
  ["HA! A visitor! Come, stand by the anvil. Not too close. These hands are burned, the rest of me is only sooty.", "I am Haldor Yun. I work my own anvil every morning, because a king who cannot hold a hammer is only a hat.", "The forge never sleeps in Yuhold. The magma is under every street. Treat it like a sleeping dog: affectionately, from a distance."],
  look("male", "broad", "buzz", "none", "square", "warm", "apron", "hammer", "rolled sleeve", "grounded", "sash", "#8a3a22", "#e0a040", "#3a2a22", "#d4a07a", "#b86a2a", "#5a3a22")),
 ("jin_yun", "Jin Yun", 176, 540, "Smith prince", "Hammer Row Forge, Yuhold", 28,
  ["Jin Yun. I forge blades for commoners and I do not charge. Do not tell my father about the ledger.", "A good blade is a conversation between the steel and the person who will need it. I try to listen to both.", "If you bring me ore and logs I will make something worth carrying. If you bring me kindness I will make it twice."],
  look("male", "athletic", "spiky", "headwrap", "angular", "confident", "leather", "hammer", "slung pouch", "forward lean", "scarf", "#a84a2a", "#f0c060", "#4a2a20", "#d0a078", "#2a1a14", "#5a3a22")),
 ("brunna_halvek", "Brunna Halvek", 213, 527, "Head of the Forgewrights", "The Forgewrights' Hall, Yuhold", 44,
  ["Brunna Halvek, Forgewrights. Half dwarf, all smith. Yes, I am shorter than my hammer. The hammer is also shorter than my temper.", "Only our guild trades with Hammerdeep. We keep the road open and the prices fair, and we are very serious about both.", "The dwarves taught us to listen to ore. Ore says more than people do."],
  look("female", "athletic", "braid", "none", "mature", "calm", "apron", "hammer", "off-center brooch", "grounded", "sash", "#4a3a30", "#c89a50", "#2a1e18", "#c8946a", "#6a3a22", "#6a4a2a")),
 ("aren_brannoch", "Aren Brannoch", 201, 527, "Forge-lord of Yuhold", "Brannoch Hall, Yuhold", 52,
  ["Aren Brannoch. House Brannoch pays its smiths double and sleeps well. I recommend it.", "We refuse bound labor. If someone is working for the Order against their will, send them to me. I will find them a door.", "A silver hammer on crimson is our crest. It means: we are not for sale, and we mean it politely."],
  look("male", "tall", "slick", "none", "mature", "calm", "coat", "key", "off-center brooch", "contrapposto", "cape", "#7a1e24", "#c0c8d0", "#2a1018", "#e0bc98", "#7a7a84", "#4a4a5a")),
 ("oskar_brandt", "Oskar Brandt", 242, 540, "Magma mage of the deep forges", "The Magma Study, Yuhold", 40,
  ["Oskar Brandt. I melt ore without a furnace. The trick is asking the rock very nicely and standing slightly to the left.", "Magma is not fire. Fire wants to leave. Magma wants to stay. That is a very Yuhold way to look at it.", "Watch your boots. The floor is warm today."],
  look("male", "lean", "waves", "none", "angular", "smile", "robe", "staff", "off-center brooch", "graceful", "ribbon", "#c8400f", "#ffcc3a", "#5a1a08", "#e0b890", "#8a2a1a", "#d06020")),
 ("ruo_lan", "Ruo Lan", 237, 520, "Builder-mage", "Anvil Plaza, Yuhold", 36,
  ["Ruo Lan. I bless foundations so they never crack. It is mostly patience and one very old word.", "Everything in Yuhold stands on something. I make sure it stands on the right thing.", "If you ever build something, ask me first. Houses remember who rushed them."],
  look("female", "lean", "bun", "headwrap", "soft", "kind smile", "robe", "staff", "off-center brooch", "graceful", "ribbon", "#9a8a6a", "#e8d8a0", "#5a4a30", "#e8c8a0", "#1a1814", "#4a3a28")),
 ("mei_yun", "Mei Yun", 228, 540, "Master builder of Yuhold's great halls", "The Builders' Hall, Yuhold", 47,
  ["Mei Yun, master builder. I drew most of what you can see and some of what you cannot.", "I designed an abandoned sea castle once. Somebody should buy it. It has a very good staircase.", "A good hall is mostly roof. Everything else is the roof's friends."],
  look("female", "athletic", "updo", "glasses", "mature", "confident", "tunic", "scroll", "rolled sleeve", "contrapposto", "sash", "#9a8a6a", "#c0504a", "#4a4234", "#e8c8a8", "#1e1814", "#3a2a1e")),
 ("ayumi_takahara", "Ayumi Takahara", 215, 540, "Mountain estate steward", "The Climbers' Lodge, Yuhold", 38,
  ["Ayumi Takahara. This lodge keeps a bed for anyone who came down the mountain hurt. Payment is optional. The soup is not.", "Climbers lie about how high they went. The rope does not. I check the rope.", "If you meet Kael Yun on a ledge, tell him dinner is at six."],
  look("female", "athletic", "ponytail", "headwrap", "soft", "kind smile", "coat", "satchel", "slung pouch", "forward lean", "scarf", "#6a7a8a", "#e8c860", "#3a4450", "#f0d4b4", "#1e1a18", "#3a2a22")),
 ("yuna_ishikawa", "Yuna Ishikawa", 228, 556, "Forge Warden", "The Hammerdeep stair, Yuhold", 31,
  ["Yuna Ishikawa. I guard the stair down to Hammerdeep. It is a very long stair and I have counted every step twice.", "The dwarves keep the deep gate. I keep the top of it. Nobody has complained, which is the whole job.", "The way down opens for anyone who has finished a quest. Do one, any one, and come back."],
  look("female", "athletic", "bob", "circlet", "angular", "calm", "armor", "spear", "right pauldron", "watchful", "cape", "#2a3a5a", "#b8bcc8", "#14161e", "#f0d4b8", "#14121a", "#3a3a4a")),
 ("kael_yun", "Kael Yun", 219, 545, "Mountaineer prince", "Hammer Row, Yuhold", 25,
  ["Kael Yun. I have climbed every peak in Yuhold. The last one was rude about it.", "A mountain is just a very slow conversation. You have to be willing to be wrong about the weather.", "If you see me hanging off a ledge, I am fine. That is the cheerful kind of hanging."],
  look("male", "athletic", "waves", "none", "square", "smile", "leather", "satchel", "rolled sleeve", "forward lean", "scarf", "#4a6a8a", "#e8d060", "#243444", "#e0b890", "#6a3a22", "#4a3a2a")),
 ("sigrun_bjorn", "Sigrun Bjorn", 205, 545, "Head of the Ironhewn greatsword guild", "Hammer Row, Yuhold", 41,
  ["Sigrun Bjorn, the Ironhewn. Yes, the greatsword is taller than I am. It has never complained about the view.", "We swing big and we mean it. The Ironhewn do not duel. We finish.", "Chris Ironvale of the Titan Guild writes me letters. They are mostly bragging. I write back with bigger bragging."],
  look("female", "athletic", "braid", "none", "square", "fierce", "armor", "sword", "left pauldron", "grounded", "cape", "#5a3a30", "#c89a50", "#2a1a18", "#d8a07a", "#c89a4a", "#5a3a22")),
]
nj = load("data/npcs.json"); N = nj["npcs"]; sj = load("data/sprites.json"); fj = load("data/followers.json")
for i, (pid, name, x, y, role, where, age, lines, L) in enumerate(P):
    upsert(N, {"id": pid, "name": name, "x": x, "y": y, "cloak": L["primary"], "skin": L["skin"], "role": role, "where": where, "lines": lines, "bio": f"{role}. Registry character. DRAFT lines.", "likes": ["bread"], "tags": "original fantasy RPG Yuhold character, from the lore registry"})
    sj["people"][pid] = rec(pid, name, age, "Yuhold", 25000 + i, L)
npc = lambda i: next(n for n in N if n["id"] == i)
def stage(npcid, st):
    n = npc(npcid); L = n.setdefault("stages", []); L[:] = [x for x in L if x.get("set") != st.get("set")]; L.insert(0, st)
stage("ragnar_holt", {"if": [], "unless": ["yuholdOpen"], "minKills": 40, "set": ["yuholdOpen"], "toast": "The South Gate is open", "log": "Forge Warden Ragnar Holt opened the South Gate to Yuhold for House {house}",
  "lines": ["Forty foes. Good arm, good legs. The South Gate is yours, House {house}. Mind the stair, it is warm and it is long, and the king will want to shake your hand. Do not let him. He has burned hands. He means well."]})
stage("oskar_brandt", {"if": ["yuholdOpen"], "unless": ["magmaTaught"], "set": ["magmaTaught"], "spell": "red.magmaburst", "toast": "Oskar taught you Magma Burst", "log": "Oskar Brandt taught House {house} Magma Burst",
  "lines": ["Hold your palm over the black glass. Feel the pull from below? Do not take it all. Ask for a little, and ask it to stay. That is Magma Burst. Do not point it at the cat."]})
stage("ruo_lan", {"if": ["yuholdOpen"], "unless": ["foundationTaught"], "set": ["foundationTaught"], "spell": "white.foundation", "toast": "Ruo Lan taught you Foundation", "log": "Ruo Lan taught House {house} Foundation",
  "lines": ["Put your feet apart. Imagine the floor is thinking about moving, and then tell it not to. That is Foundation. It does not make you stronger. It makes the ground stronger, which is better."]})
stage("jin_yun", {"if": [], "unless": ["jinOre"], "atQuest": ["anvil_and_ember", 1], "has": {"ore": 8, "logs": 4}, "take": {"ore": 8, "logs": 4}, "set": ["jinOre"], "toast": "Jin takes the ore", "log": "House {house} brought Jin Yun ore and logs for the commoners' blades",
  "lines": ["Eight ore, four logs. There it is. Twelve blades for twelve people who could not afford one. Tell my father I said you were useful. He will pretend he did not hear."]})
save("data/npcs.json", nj)
# the Gate roster people who waited for Yuhold
wait = load("data/gate_wait.json"); WX = {"asu_vexley": (177, 527), "nora_valcrest": (189, 527), "lima_thorne": (192, 528)}
for n in wait["npcs"]:
    n = dict(n); n["x"], n["y"] = WX[n["id"]]; n["where"] = {"cobra": "The Cobra Guild Hall, Yuhold", "moon": "The Moon Guild Hall, Yuhold"}["cobra" if n["id"] == "asu_vexley" else "moon"]; upsert(N, n)
for k, v in wait["people"].items(): sj["people"][k] = v
for f in wait["followers"]: upsert(fj["followers"], f)
save("data/npcs.json", nj); save("data/sprites.json", sj); save("data/followers.json", fj)
wait["_note"] = "v0.25: merged into npcs.json, sprites.json and followers.json by tools/build_yuhold.py. Kept for the record."; save("data/gate_wait.json", wait)
# guilds open
gj = load("data/guilds.json")
for g in gj["guilds"]:
    if g["id"] in ("cobra", "moon"): g.pop("locked", None)
save("data/guilds.json", gj)
# spells
mj = load("data/magic.json")
for s in [{"id": "red.magmaburst", "school": "red", "tier": 3, "name": "Magma Burst", "mana": 32, "cooldown": 18, "damage": 34, "radius": 110, "blurb": "Magma from Yuhold's deep forges. A ring of molten rock bursts around you and hits everything close."},
          {"id": "white.foundation", "school": "white", "tier": 3, "name": "Foundation", "mana": 26, "cooldown": 40, "brace": {"seconds": 30, "reduce": 0.55}, "blurb": "Construction magic from Yuhold's builders. The ground firms up under you and turns away more than half of every blow for thirty seconds."}]:
    upsert(mj["spells"], s)
save("data/magic.json", mj)
# the forge
bj = load("data/businesses.json"); bj["shops"]["yh_forge"] = {"forge": True, "keeper": "Jin Yun", "greeting": "Free blades for commoners, fair prices for everyone else. Mind the sparks."}; save("data/businesses.json", bj)
rj = load("data/recipes.json")
for st in rj.get("stations", rj).values() if isinstance(rj.get("stations", rj), dict) else []:
    if isinstance(st, dict) and st.get("name") == "Anvil" and "yh_forge" not in st["shops"]: st["shops"].append("yh_forge")
save("data/recipes.json", rj)
# quests
D = lambda *a: [list(x) for x in a]
qj = load("data/quests.json")
upsert(qj["quests"], {"id": "anvil_and_ember", "title": "Anvil and Ember", "giver": "haldor_yun", "kind": "chain", "appearsWhen": [{"type": "flag", "id": "yuholdOpen"}],
  "hint": "King Haldor Yun wants twelve blades forged for people who cannot pay.",
  "done": D(("Haldor", "Twelve blades. Twelve people. Not one invoice. Jin will never admit he is proud, so I will be proud for him.")),
  "steps": [{"text": "Hear Haldor Yun out.", "dialog": D(("Haldor", "My son Jin forges blades for commoners for free. I tell him it is a bad business. He tells me it is a good kingdom. He is right and I will deny it."), ("Haldor", "Take him eight ore and four logs. He will not ask for them. That is why you are bringing them."))},
            {"text": "Take Jin Yun eight ore and four logs.", "wait": {"flag": "jinOre"}, "again": D(("Haldor", "Eight ore, four logs, to Jin at Hammer Row. The ore sells in the market, the logs come off any tree."))},
            {"text": "Hear Haldor's thanks.", "dialog": D(("Haldor", "Jin says it was nothing. Jin says that about everything. Here, for the trouble. And House {house}, the forges of Yuhold are open to you."))}],
  "reward": {"gold": 600, "flags": {"forgeFriend": True}}})
save("data/quests.json", qj)
npc("haldor_yun")["quest"] = "anvil_and_ember"; save("data/npcs.json", nj)
# deeds
cj = load("data/crest.json")
for d in [{"id": "yuhold:gate", "name": "Down the South Gate", "icon": "hammer", "description": "Pass Ragnar Holt and descend into Yuhold.", "when": {"type": "flag", "id": "yuholdOpen"}},
          {"id": "yuhold:forge", "name": "Friend of the Forge", "icon": "hammer", "description": "Help King Haldor Yun and his son forge twelve blades.", "when": {"type": "flag", "id": "forgeFriend"}}]: upsert(cj["deeds"], d)
save("data/crest.json", cj)
# registry
ch = load("docs/lore/characters.json")
for g in ch["people"].get("Gate roster (proposed)", []):
    if "opens in v0.25" in g["where"]: g["where"] = g["where"].replace("Yuhold (opens in v0.25)", "Yuhold")
save("docs/lore/characters.json", ch, 2)
print("yuhold:", len(P), "people,", len(wait["npcs"]), "roster people placed, 2 spells, 1 forge, 1 quest")
