#!/usr/bin/env python3
"""v0.38.3 Hollowrock Canyon and Rimrock Outpost (DRAFT). Idempotent. Run AFTER tools/build_world.py (positions come from data/world.json), then it never needs the map again.
A semi-wild hunting canyon with tall stone formations, and at its east end a small outpost inn, a farmland tract for sale and a vacant large home for sale.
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
# ---------- shop (the inn) ----------
bj = load("data/businesses.json"); IT = {i["id"] for i in load("data/items.json")["items"]}
sells = [("smoked_meat", 15, "Smoked meat"), ("bread", 10, "Bread"), ("cheese", 17, "Cheese"), ("miners_stew", 13, "Miner's stew"), ("cider", 8, "Cider")]
for i, _, _ in sells: assert i in IT, i
bj["shops"]["rr_inn"] = {"keeper": "Abel Thornwick", "proposed": True, "greeting": "Stew is on, the fire is warm and the beds are dry. Hunters eat first.", "buys": ["smoked_meat", "bread", "cheese", "miners_stew", "cider", "honey"],
  "sells": [{"id": "buy_" + i, "name": n, "price": p, "give": {i: 1}} for i, p, n in sells],
  "rooms": [{"id": "rest", "name": "A bench by the fire", "kind": "rest", "fee": 3, "blurb": "Rest an hour and heal fully."}, {"id": "night", "name": "A bunk in the rock", "kind": "night", "fee": 10, "after": 18, "blurb": "Sleep until 6 am. Open after 6 pm."}]}
save("data/businesses.json", bj)
# ---------- land: a farmland tract and a vacant large home ----------
lj = load("data/land.json")
upsert(lj["blueprints"], {"id": "canyon_homestead", "name": "Rimrock Homestead", "sizes": ["estate"], "level": 1, "roof": "#b8603a", "look": "ochre", "places": ["rimrock_outpost"], "gives": {"smoked_meat": 1},
  "blurb": "A big stone-and-timber home under the tall red rock, with a deep porch, a long table and room for a crowd. Rest and sleep here. Smoked meat waits in the larder each morning.",
  "stages": [{"name": "Moved in", "needs": {}, "xp": 0, "minutes": 0}]})
S = "Cormac Bellweather"
upsert(lj["plots"], {"id": "rr_farm_tract", "name": "Rimrock Farmland Tract", "place": "rimrock_outpost", "rect": [746, -36, 12, 5], "size": "medium", "price": 1800, "seller": S, "beds": 18,
  "blurb": "A broad, level tract of red soil at the foot of the canyon, watered by a seep in the rock. Eighteen garden beds instead of six. Nothing is built on it yet, which is the point."})
upsert(lj["plots"], {"id": "rr_homestead", "name": "The Rimrock Homestead", "place": "rimrock_outpost", "rect": [764, -35, 8, 5], "size": "estate", "price": 3600, "seller": S, "prebuilt": "canyon_homestead",
  "blurb": "A vacant large home the last hunting company left behind. The roof is sound, the table is huge and the view is the tallest rock for a hundred miles."})
save("data/land.json", lj)
# ---------- people ----------
HUM = "#c89068"
def L(g, b, h, hw, f, e, o, p, a, po, fl, pr, ac, sk, hc, ir="#3a2418"): return look(g, b, h, hw, f, e, o, p, a, po, fl, pr, ac, "#1a1418", sk, hc, ir)
P = [
 ("cormac_bellweather", "Cormac Bellweather", "Land agent for Rimrock Outpost", 49, 758, -20,
  ["Cormac Bellweather, land agent. I sell the farmland tract and the big house next to it. Both are honest dirt and honest stone.", "The tract has a seep in the rock that never dries. Eighteen beds instead of six. A farmer would weep at the price, and then pay it.", "The Homestead was left by a hunting company that moved on in a hurry. The larder still smells of smoke, and the table seats twenty."],
  L("male", "athletic", "swept", "hat", "mature", "confident", "coat", "scroll", "cross-body strap", "grounded", "coat hem", "#8a5a3a", "#e8d098", HUM, "#5a4a3a")),
 ("pippa_strand", "Pippa Strand", "Ranger and hunting guide", 34, 767, -20,
  ["Pippa Strand, ranger. I guide hunting parties through the canyon. The rule is simple: look up, then look down, then look up again.", "The tall stones throw long shadows. Things hide in them. Mostly boars, sometimes worse. Mutations run thick in the west end.", "Alex's guards do not patrol the canyon. They say the rock is its own guard. I think they are a little afraid of heights."],
  L("female", "athletic", "ponytail", "none", "angular", "confident", "leather", "bow", "slung pouch", "forward lean", "scarf", "#6a5a3a", "#d8b868", HUM, "#2a1a10")),
 ("abel_thornwick", "Abel Thornwick", "Innkeeper at Rimrock Outpost", 58, 752, -20,
  ["Abel Thornwick. I keep the inn. It is small on purpose. Big inns get loud, and loud scares the game.", "Hunters come in at dusk and the stories get taller than the rock by midnight. I charge extra for the tall ones.", "If you hear a howl from the west end, bolt the door. If you hear nothing at all, bolt it twice."],
  L("male", "broad", "buzz", "none", "mature", "smile", "apron", "ladle", "rolled sleeve", "grounded", "scarf", "#7a4a2a", "#e8c878", HUM, "#9a9a9a")),
]
nj = load("data/npcs.json"); N = nj["npcs"]; sj = load("data/sprites.json")
for pid, name, role, age, x, y, lines, Lk in P:
    upsert(N, {"id": pid, "name": name, "x": x, "y": y, "cloak": Lk["primary"], "skin": Lk["skin"], "role": role, "where": "Rimrock Outpost", "lines": lines, "proposed": True,
               "bio": f"{role}. PROPOSED character, DRAFT lines.", "likes": ["bread"], "tags": "original fantasy RPG Oriomark character"})
    r = rec(pid, name, age, 38500 + P.index((pid, name, role, age, x, y, lines, Lk)), Lk); r["kingdom"] = "Oriomark (Kingdom 7)"; r["variant"] = "exp1_oriomark_" + pid; r["species"] = "human"; sj["people"][pid] = r
save("data/npcs.json", nj); save("data/sprites.json", sj)
ch = load("docs/lore/characters.json"); grp = ch["people"].setdefault("Oriomark towns (proposed)", [])
for pid, name, role, age, x, y, lines, Lk in P:
    upsert(grp, {"name": name, "where": "Rimrock Outpost", "who": f"{role}, age {age}.", "unique": "Lives and works at Rimrock Outpost, Hollowrock Canyon.", "design": {"appearance": f"{Lk['hairstyle'].capitalize()} hair, {Lk['outfit']}, {Lk['prop']}.", "signature": Lk["prop"], "hook": "Hollowrock Canyon."},
      "setting": "Oriomark", "kingdom": "Oriomark (Kingdom 7)", "design_status": "draft", "proposed": True}, key="name")
save("docs/lore/characters.json", ch, 2)
# ---------- hidden box, music, adaptations ----------
tj = load("data/treasure.json")
upsert(tj["boxes"], {"id": "sb_hc_arch", "place": "hollowrock_canyon", "x": 708, "y": -30, "reward": {"gold": 280, "items": {"smoked_meat": 3, "pearl": 1}}, "rumor": "Pippa says a purple box is wedged between two tall stones in the west end, where the wind makes a note when it blows."})
save("data/treasure.json", tj)
mj = load("data/music.json")
for t in mj["tracks"]:
    if t["id"] == "penumbra":
        for p in ("hollowrock_canyon", "rimrock_outpost"):
            if p not in t["places"]: t["places"].append(p)
save("data/music.json", mj)
ij = load("data/items.json"); AR = ij["adaptations"]["regions"]; AR["hollowrock_canyon"] = {"mult": 2}; AR["rimrock_outpost"] = {"mult": 0.5}
save("data/items.json", ij)
print("canyon outpost: inn shop, 2 plots, 1 blueprint,", len(P), "people")
