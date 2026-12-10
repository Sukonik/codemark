#!/usr/bin/env python3
"""v0.26.3 Yuhold housing II (DRAFT): four more plots, three furnishing sets, four neighbors who move in and a block party.
Idempotent. Writes data/land.json, data/housing2.json, data/npcs.json, data/sprites.json, data/crest.json (two deeds) and docs/lore/characters.json.
Every neighbor is proposed (proposed: true) and every line is DRAFT until Nate reviews it. Player-facing text: conversational, no em dashes."""
import json, pathlib, sys
R = pathlib.Path(__file__).resolve().parent.parent
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
def load(p): return json.loads((R / p).read_text())
def save(p, o, ind=1): (R / p).write_text(json.dumps(o, indent=ind, ensure_ascii=False) + "\n")
def upsert(lst, o, key="id"):
    for i, x in enumerate(lst):
        if x.get(key) == o[key]: lst[i] = o; return
    lst.append(o)
import importlib.util
spec = importlib.util.spec_from_file_location("ap", R / "tools" / "build_anvil_plaza.py")
src = (R / "tools" / "build_anvil_plaza.py").read_text().split("# id, name, role, homeland")[0]   # reuse rec() and look() only
ns = {"__file__": str(R / "tools" / "build_anvil_plaza.py")}; exec(compile(src, "ap_head", "exec"), ns); rec, look = ns["rec"], ns["look"]
# ---------- plots ----------
lj = load("data/land.json")
for p in [
 {"id": "yh_slag_row_c", "name": "Slag Row Lot C", "place": "yuhold", "rect": [153, 528, 5, 4], "size": "small", "price": 540, "seller": "Marek Holtzen", "blurb": "The third of the basalt row lots. Close to the Slag Tap, which the seller calls a feature."},
 {"id": "yh_lantern_loft", "name": "Lantern Loft", "place": "yuhold", "rect": [159, 516, 4, 4], "size": "small", "price": 560, "seller": "Marek Holtzen", "blurb": "A narrow lot by the plaza road. Haruka Mori says it is the best place in Yuhold to hang a lantern."},
 {"id": "yh_anvil_terrace", "name": "Anvil Terrace", "place": "yuhold", "rect": [156, 538, 6, 3], "size": "medium", "price": 1450, "seller": "Aren Brannoch", "blurb": "A wide step above the street with room for a proper house and a long table."},
 {"id": "yh_ember_court", "name": "Ember Court", "place": "yuhold", "rect": [153, 533, 6, 4], "size": "medium", "price": 1300, "seller": "Aren Brannoch", "blurb": "A courtyard lot. The neighbors will want to meet you, and the courtyard is where they will do it."}]:
    upsert(lj["plots"], p)
save("data/land.json", lj)
# ---------- neighbors ----------
P = [
 ("mirela_costa", "Mirela Costa", "Glassblower", "Port Marisol", 37, "mirela", 166, 517, {"glass_beads": 1},
  ["Mirela Costa, glass. I took the empty lot because the glory hole in my old shop kept tripping the harbor inspector.", "In Yuhold the furnace is free if you ask nicely. I ask very nicely. I also bring cookies.", "If you ever need a window that does not melt, you know where I live now. Right next door, which is the nice part."],
  look("female", "athletic", "bun", "none", "warm", "smile", "apron", "herb", "rolled sleeve", "forward lean", "scarf", "#3a8a9a", "#f0d8a0", "#1a2a30", "#c89070", "#2a1a12", "#3a2a18")),
 ("hakon_ellefsen", "Hakon Ellefsen", "Charcoal burner", "the Northern Fjords", 58, "hakon", 166, 526, {"stone": 1},
  ["Hakon Ellefsen. I make charcoal. In Yuhold that is like selling water to a river, but the dwarves have excellent manners about it.", "I moved in next to you because you build quietly. I like quiet. I like it about as much as I like noise, to be honest.", "If you ever have a block party, tell me early. I will bring the good coals and I will not make a speech."],
  look("male", "stocky", "waves", "hat", "square", "calm", "leather", "satchel", "none", "grounded", "coat hem", "#4a4a52", "#c88a3a", "#1a1a20", "#d8a888", "#a8a8a8", "#4a6a8a")),
 ("soraya_mehr", "Soraya Mehr", "Clockmaker", "Lyceria", 44, "soraya", 166, 534, {"nails": 1},
  ["Soraya Mehr, clocks. Yuhold has so many anvils that every hour sounds like a surprise. I want to fix that.", "A good clock is a very small argument with time. Mine usually win by about a minute.", "I made one for the neighbor on the other side. It ticks in a friendly way. You can have one when you are done furnishing."],
  look("female", "lean", "braid", "none", "soft", "calm", "robe", "scroll", "none", "graceful", "sash", "#6a3a8a", "#e8c070", "#2a1a3a", "#a8683a", "#14100e", "#2a1a14")),
 ("tomas_okoro", "Tomas Okoro", "Basalt mason", "the Sunward Coast", 49, "tomas", 166, 545, {"stone": 1, "plank": 1},
  ["Tomas Okoro, mason. I cut basalt for half the street and I will cut some for you if you ask politely and bring lunch.", "This rock is wonderful. It is hard, warm and it never argues. I have been married to people who argued.", "A good wall is a promise to the next ten years. I try to make promises I can keep."],
  look("male", "broad", "buzz", "none", "kind", "smile", "tunic", "pick", "none", "grounded", "sash", "#8a5a2a", "#d8b060", "#2a1a10", "#5a3420", "#1a1410", "#2a1a10")),
]
nj = load("data/npcs.json"); N = nj["npcs"]; sj = load("data/sprites.json")
for i, (pid, name, role, home, age, tag, x, y, gift, lines, L) in enumerate(P):
    upsert(N, {"id": pid, "name": name, "x": x, "y": y, "cloak": L["primary"], "skin": L["skin"], "role": role, "where": "Yuhold, near your home", "lines": lines, "proposed": True, "needsFlag": f"yhNeighbor{i+1}", "bio": f"{role}, from {home}. PROPOSED character, DRAFT lines. Moves in beside you once you finish homes in Yuhold.", "likes": ["bread"], "tags": "original fantasy RPG Yuhold neighbor, proposed"})
    sj["people"][pid] = rec(pid, name, age, 28100 + i, L)
save("data/npcs.json", nj); save("data/sprites.json", sj)
# ---------- housing data ----------
hj = {"_note": "v0.26.3 Yuhold housing II (DRAFT). Neighbors move in when you have `homes` finished homes in Yuhold (they set the flag, and the NPC appears). A neighbor leaves a small gift every 3 days. Furnishing sets are bought per finished home, one of each. The block party needs neighbors and comfort.",
 "place": "yuhold",
 "neighbors": [{"id": p[0], "flag": f"yhNeighbor{i+1}", "homes": i + 1, "gift": p[8]} for i, p in enumerate(P)],
 "sets": [
  {"id": "forge_hearth", "name": "Forge Hearth Set", "blurb": "A basalt hearth with a warm iron grate. Leaves a few nails on the mantel every morning.", "price": 220, "needs": {"iron_bar": 2, "stone": 4}, "comfort": 2, "gives": {"nails": 1}},
  {"id": "basalt_comfort", "name": "Basalt Comfort Set", "blurb": "Heated stone benches, wool throws and a kettle that is always on. A warm honey tea waits each morning.", "price": 180, "needs": {"wool": 3, "plank": 4}, "comfort": 2, "gives": {"honey_tea": 1}},
  {"id": "lantern_gallery", "name": "Lantern Gallery Set", "blurb": "Paper lanterns along every wall. No daily gift, but it makes a party feel like one.", "price": 260, "needs": {"sun_lantern": 2, "plank": 2}, "comfort": 3, "gives": {}}],
 "party": {"name": "Block Party", "cost": {"gold": 80, "bread": 4}, "cooldownDays": 5, "minNeighbors": 2, "minComfort": 4, "goldPerNeighbor": 30, "goldPerComfort": 10, "standing": {"folk": 2},
  "lines": ["Lanterns up, tables out. Mirela brought glass cups, Hakon brought the coals and Tomas brought a very long ladle.", "The whole street comes. Somebody starts singing and somebody else knows the harmony. It is the best noise Yuhold has made all year."]}}
save("data/housing2.json", hj)
# ---------- deeds ----------
cj = load("data/crest.json")
def find_cat(o):
    if isinstance(o, dict):
        if isinstance(o.get("deeds"), list): return o["deeds"]
        for v in o.values():
            r = find_cat(v)
            if r is not None: return r
    return None
deeds = find_cat(cj)
upsert(deeds, {"id": "property:furnished", "category": "property", "name": "Home Comforts", "icon": "pick", "description": "Furnish a finished home in Yuhold with a set.", "when": {"type": "furnished", "count": 1}})
upsert(deeds, {"id": "property:good_neighbor", "category": "property", "name": "Good Neighbor", "icon": "crown", "description": "Host a block party for your Yuhold neighbors.", "when": {"type": "parties", "count": 1}})
save("data/crest.json", cj)
# ---------- registry ----------
ch = load("docs/lore/characters.json"); grp = ch["people"].setdefault("Yuhold neighbors (proposed)", [])
for pid, name, role, home, age, tag, x, y, gift, lines, L in P:
    upsert(grp, {"name": name, "where": "Yuhold, near your home", "who": f"{role}, age {age}, from {home}.", "unique": "Moves in beside you once you finish homes in Yuhold and comes to the block party.", "design": {"appearance": f"{L['hairstyle'].capitalize()} hair, {L['outfit']}, {L['prop']}.", "signature": L["prop"], "hook": f"From {home}."}, "setting": "Yuhold", "kingdom": "Yuhold", "design_status": "draft", "proposed": True}, key="name")
save("docs/lore/characters.json", ch, 2)
print("yuhold housing II: 4 plots,", len(P), "neighbors, 3 sets")
