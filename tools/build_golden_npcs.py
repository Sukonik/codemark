#!/usr/bin/env python3
"""v0.37.3 Golden Society in game (DRAFT). Idempotent. Puts the 16 members into their kingdoms as proposed NPCs with Royal Papercraft (v6) sprite records, built from the looks in
data/golden_society.json. Run AFTER tools/build_golden_society.py and BEFORE tools/build_world.py is not required (positions are found on the finished map). Every line is DRAFT."""
import json, pathlib, math
R = pathlib.Path(__file__).resolve().parent.parent
def load(p): return json.loads((R / p).read_text())
def save(p, o, ind=1): (R / p).write_text(json.dumps(o, indent=ind, ensure_ascii=False) + "\n")
src = (R / "tools" / "build_anvil_plaza.py").read_text().split("# id, name, role, homeland")[0]
ns = {"__file__": str(R / "tools" / "build_anvil_plaza.py")}; exec(compile(src, "ap_head", "exec"), ns); rec, look = ns["rec"], ns["look"]
G = load("data/golden_society.json")["members"]; W = load("data/world.json"); nj = load("data/npcs.json"); N = nj["npcs"]; sj = load("data/sprites.json")
# id: (town place id, npc "where", body, hairstyle, headwear, face, expression, outfit, prop, asymmetry, pose, flow, age, likes, lines)
S = {
 "gia_rosavelle": ("voltgard", "Voltgard", "athletic", "long", "none", "soft", "confident", "gown", "key", "off-center brooch", "graceful", "sash", 36, ["green_tea"],
   ["Gia Rosavelle. Jewelry and fashion, Rosegold Manor if you ever want to see the fountains. Emerald suits almost everyone, which is why I sell so much of it.", "A good necklace is a conversation you wear. Mine are mostly gossip.", "Come by the showroom. Looking is free. Leaving empty handed is very rare."]),
 "bella_kingsley": ("merienda", "Merienda Green", "athletic", "waves", "crown", "soft", "confident", "gown", "lute", "none", "grounded", "cape", 34, ["honey"],
   ["Bella Kingsley. Yes, the crown is real, and no, I will not take it off for a photograph. Music is discipline first and glory second.", "The Golden Crown Palace has a recording chamber and a long waiting list. You might skip it if you hum well.", "Alex wants to tell the Golden Society where we may live. I have opinions about that. Several. In harmony."]),
 "jenna_larkwood": ("lyceria", "Lyceria, the Arcanum", "athletic", "waves", "none", "soft", "smile", "dress", "scroll", "none", "contrapposto", "scarf", 31, ["apple_tart"],
   ["Jenna Larkwood. I run a small theatre in the woods. The audience is mostly squirrels, but they never heckle.", "I am friends with Jon, if you were wondering. He once laughed so hard at my comedy that he fell off a chair.", "Do you act? Everyone acts a little. I just charge for it."]),
 "rena_hartwell": ("lyceria", "Lyceria, the Arcanum", "lean", "bob", "none", "soft", "smile", "gown", "mug", "none", "graceful", "ribbon", 35, ["wine"],
   ["Rena Hartwell. I keep the Grand Inn, and the comedy room in the back. The beds are soft and the jokes are firm.", "Hospitality is mostly listening. The rest is soup.", "If you are tired of the road, there is a room with your name on it. If it is not, I will paint it on."]),
 "cora_kestrel": ("kingsreach", "Kingsreach", "lean", "bangs", "none", "soft", "smile", "dress", "basket", "slung pouch", "forward lean", "ribbon", 28, ["honey_cake"],
   ["Cora Kestrel. Collectibles! If you have it, I want to see it. If you do not, I probably have one.", "I keep a rare-item room at Kestrel House. Do not touch the third shelf. It bites.", "Everything on the roof terrace is for sale except the view. And the cat."]),
 "mya_thalia_storm": ("merienda", "Merienda Green", "tall", "long", "none", "angular", "fierce", "dress", "lute", "none", "forward lean", "sash", 33, ["sea_salt"],
   ["Mya Thalia Storm. Stormhall has a stage, a bonfire and a rule that nobody sits down. Keep up.", "I dance like I fight. Loud, fast and with a very good boot.", "Bella says I take up the whole stage. She is right. It is a big stage, and I am a big sound."]),
 "vera_highgarden": ("lyceria", "Lyceria, the Arcanum", "lean", "waves", "circlet", "round", "warm", "dress", "wand", "none", "graceful", "scarf", 30, ["honey_tea"],
   ["Vera Highgarden. I sing, I sew and I stitch a little magic into the hems. Please do not ask me to define the little.", "Moonflower Villa gets its best light after dark. So do I, honestly.", "My sister Stella is somewhere around here with a handbag and a plan. Say hi from me."]),
 "stella_highgarden": ("lyceria", "Lyceria, the Arcanum", "lean", "long", "none", "soft", "smile", "dress", "satchel", "slung pouch", "contrapposto", "ribbon", 27, ["honey_cake"],
   ["Stella Highgarden. Beauty and accessories. Everything I make is small, shiny and secretly very practical.", "Vera is my big sister. She sings, I accessorize. Between us we are nearly one whole person.", "Jon is a friend of ours. Honestly, someone should buy him a better hat."]),
 "gina_castellan": ("yuhold", "Anvil Plaza, Yuhold", "broad", "braid", "none", "square", "fierce", "armor", "hammer", "right pauldron", "grounded", "cape", 32, ["miners_stew"],
   ["Gina Castellan. Ironheart Keep has an arena, a forge and a very honest wall. I fight close, I fight hard and I do not enjoy being underestimated.", "A good grapple ends an argument faster than a speech. I have tried both.", "If you want to spar, ask nicely. If you want to lose, ask rudely."]),
 "priya_chandara": ("tirtana", "Tirtana", "athletic", "waves", "circlet", "round", "confident", "gown", "basket", "off-center brooch", "graceful", "sash", 37, ["rice_ball"],
   ["Priya Chandara. Silk and scent, from the Chandara Palace. A good perfume should arrive five seconds before you and leave five minutes after.", "My weavers say a pattern is only a promise the thread keeps. I hire the ones who keep it.", "Trade is diplomacy with receipts. Stay and I will show you."]),
 "kira_kingswell": ("voltgard", "Voltgard", "athletic", "slick", "none", "angular", "confident", "gown", "scroll", "none", "contrapposto", "sash", 38, ["cider"],
   ["Kira Kingswell. Fashion, and the money that follows it. I like ambition, in a person or a hemline.", "People say Alex is a rebel. I think he is simply early. I would not tell Jon that.", "Kingswell Grand Estate has more bedrooms than I have opinions. Close, though."]),
 "klea_kingswell": ("voltgard", "Voltgard", "tall", "ponytail", "none", "angular", "smile", "dress", "towel", "none", "forward lean", "scarf", 33, ["fruit_plate"],
   ["Klea Kingswell. Wellness, training, laughing at my sister Kira when she says rest is a strategy. Rest is a strategy. I just do not like losing to her.", "Golden Strength Manor has baths, weights and a very rude gong. I like Alex. Do not tell my sisters I said that, they already know.", "Stand up straight. Breathe. Now do it again, but meaner."]),
 "kora_kingswell": ("voltgard", "Voltgard", "lean", "bob", "none", "round", "warm", "dress", "herb", "none", "grounded", "scarf", 31, ["matcha"],
   ["Kora Kingswell. Herbs, food and hot springs. I am the short one, and I am the one who can cook.", "Emerald Sanctuary is quiet on purpose. If you must talk, talk about soup.", "Alex is interesting. Jon was rude about my kale. I remember these things."]),
 "madi_bellrose": ("kingsreach", "Kingsreach", "lean", "long", "none", "soft", "warm", "dress", "lute", "none", "graceful", "ribbon", 29, ["honey"],
   ["Madi Bellrose. I write songs and I sell the lipstick that goes with them. Both are made in the rose garden.", "Bellrose Villa has a tiny stage for friends. Tiny is the point. Big rooms swallow the quiet parts.", "If you write something, show me. I will tell you the truth, gently, with chords."]),
 "gala_goldshield": ("yuhold", "Anvil Plaza, Yuhold", "tall", "long", "circlet", "angular", "confident", "armor", "shield", "left pauldron", "watchful", "cape", 34, ["apple"],
   ["Gala Goldshield. Armor, shields and horses, in that order, most days. Sunshield Citadel has stables you could get lost in.", "A shield is not a wall. It is a conversation about where the blow lands.", "Gina and I train together. She hits harder. I outlast her. We are both fine with the arrangement."]),
 "dara_lyravale": ("kawayan", "Kawayan", "tall", "swept", "none", "angular", "confident", "dress", "lute", "none", "contrapposto", "scarf", 32, ["grilled_mackerel"],
   ["Dara Lyravale. Music, fashion from three continents and a house with a view of the sea. Azure Rhythm has a pavilion with excellent echo.", "I travel a lot. I always come back to the water. It never asks me to explain myself.", "The stars on my jewelry are not decoration. They are directions."]),
}

# v0.37.3: the Sprite Studio v9 engine only accepts its own option lists (anything else silently becomes the first entry), so these are the valid values, plus a custom costume per member.
OVR = {
 "gia_rosavelle": dict(body="athletic", hairstyle="long", headwear="none", face="soft", expression="confident", prop="key", asymmetry="off-center brooch", pose="graceful", flow="sash"),
 "bella_kingsley": dict(body="athletic", hairstyle="waves", headwear="crown", face="soft", expression="confident", prop="lute", asymmetry="off-center brooch", pose="grounded", flow="cape"),
 "jenna_larkwood": dict(body="athletic", hairstyle="waves", headwear="none", face="soft", expression="smile", prop="scroll", asymmetry="slung pouch", pose="contrapposto", flow="scarf"),
 "rena_hartwell": dict(body="lean", hairstyle="bob", headwear="none", face="mature", expression="smile", prop="tankard", asymmetry="off-center brooch", pose="graceful", flow="ribbon"),
 "cora_kestrel": dict(body="lean", hairstyle="long", headwear="none", face="soft", expression="smile", prop="basket", asymmetry="slung pouch", pose="contrapposto", flow="ribbon"),
 "mya_thalia_storm": dict(body="tall", hairstyle="long", headwear="none", face="angular", expression="fierce", prop="none", asymmetry="cross-body strap", pose="forward lean", flow="sash"),
 "vera_highgarden": dict(body="lean", hairstyle="waves", headwear="circlet", face="soft", expression="smile", prop="wand", asymmetry="slung pouch", pose="graceful", flow="scarf"),
 "stella_highgarden": dict(body="lean", hairstyle="waves", headwear="none", face="soft", expression="smile", prop="satchel", asymmetry="slung pouch", pose="contrapposto", flow="ribbon"),
 "gina_castellan": dict(body="broad", hairstyle="braid", headwear="none", face="angular", expression="fierce", prop="hammer", asymmetry="right pauldron", pose="grounded", flow="cape"),
 "priya_chandara": dict(body="athletic", hairstyle="waves", headwear="circlet", face="soft", expression="confident", prop="herb", asymmetry="off-center brooch", pose="graceful", flow="sash"),
 "kira_kingswell": dict(body="athletic", hairstyle="long", headwear="none", face="angular", expression="confident", prop="scroll", asymmetry="off-center brooch", pose="contrapposto", flow="sash"),
 "klea_kingswell": dict(body="tall", hairstyle="ponytail", headwear="none", face="angular", expression="smile", prop="none", asymmetry="rolled sleeve", pose="forward lean", flow="scarf"),
 "kora_kingswell": dict(body="lean", hairstyle="bob", headwear="none", face="soft", expression="calm", prop="herb", asymmetry="slung pouch", pose="grounded", flow="scarf"),
 "madi_bellrose": dict(body="lean", hairstyle="long", headwear="none", face="soft", expression="calm", prop="lute", asymmetry="cross-body strap", pose="graceful", flow="ribbon"),
 "gala_goldshield": dict(body="tall", hairstyle="braid", headwear="circlet", face="angular", expression="confident", prop="shield", asymmetry="left pauldron", pose="watchful", flow="cape"),
 "dara_lyravale": dict(body="tall", hairstyle="long", headwear="none", face="angular", expression="confident", prop="lute", asymmetry="cross-body strap", pose="contrapposto", flow="scarf"),
}
def C(*a, **col): return dict(zip(('top', 'shoulders', 'sleeves', 'skirt', 'legs', 'boots', 'cloak', 'extras'), a), col=col)
COST = {
 "gia_rosavelle": C("corset", "one", "detached", "overskirt", "stockings", "short", "none", ["pendant", "gems", "choker"], top="#3a3d44", skirt="#0f6b52", legs="#f3ead2", boots="#3a3d44", cloak="#1a1311", sleeves="#0f6b52", trim="#d8b04a"),
 "bella_kingsley": C("corset", "bare", "detached", "overskirt", "none", "tall", "none", ["gems", "ruffles", "pendant"], top="#e0b84a", skirt="#6a2f9a", legs="#6a2f9a", boots="#6a2f9a", cloak="#6a2f9a", sleeves="#f6efe0", trim="#e0b84a"),
 "jenna_larkwood": C("tunic", "covered", "long", "overskirt", "none", "short", "short", ["pendant", "ribbon"], top="#3f7aa8", skirt="#2f6a45", legs="#f4ecd8", boots="#6a4a2a", cloak="#2f6a45", sleeves="#f4ecd8", trim="#f4ecd8"),
 "rena_hartwell": C("robe", "bare", "detached", "long", "none", "short", "short", ["choker", "gems"], top="#7a1f35", skirt="#7a1f35", legs="#1a1416", boots="#1a1416", cloak="#d8b04a", sleeves="#1a1416", trim="#d8b04a"),
 "cora_kestrel": C("bodice", "bare", "detached", "mini", "stockings", "short", "none", ["ribbon", "ruffles", "flower"], top="#a98ad8", skirt="#f8f0f4", legs="#1c1820", boots="#f2a0c0", cloak="#a98ad8", sleeves="#f2a0c0", trim="#1c1820"),
 "mya_thalia_storm": C("corset", "bare", "detached", "mini", "thighhigh", "tall", "none", ["armlets", "gems", "choker"], top="#a3162e", skirt="#15101a", legs="#15101a", boots="#15101a", cloak="#a3162e", sleeves="#e0b040", trim="#e0b040"),
 "vera_highgarden": C("robe", "covered", "long", "long", "none", "short", "none", ["flower", "pendant", "ruffles"], top="#4b2a7a", skirt="#1b2250", legs="#7a1f35", boots="#5a3a22", cloak="#1b2250", sleeves="#7a1f35", trim="#e8b8f0"),
 "stella_highgarden": C("bodice", "bare", "short", "overskirt", "none", "short", "none", ["ribbon", "pendant", "gems"], top="#f4f6fa", skirt="#c4ccd8", legs="#f4f6fa", boots="#b3202e", cloak="#c4ccd8", sleeves="#9ac0e8", trim="#aeb6c6"),
 "gina_castellan": C("tunic", "covered", "none", "none", "none", "tall", "none", ["pauldron", "bracers", "armlets"], top="#17141a", skirt="#17141a", legs="#17141a", boots="#2a2a32", cloak="#b3202e", sleeves="#17141a", trim="#b3202e"),
 "priya_chandara": C("robe", "one", "long", "long", "none", "short", "short", ["gems", "pendant", "armlets"], top="#0e7c86", skirt="#b3243e", legs="#e8b83a", boots="#e8b83a", cloak="#e8b83a", sleeves="#e8b83a", trim="#f4d870"),
 "kira_kingswell": C("corset", "bare", "none", "long", "none", "tall", "none", ["choker", "gems", "pendant"], top="#efe3c8", skirt="#1a1517", legs="#1a1517", boots="#1a1517", cloak="#d8c8a8", sleeves="#efe3c8", trim="#d6aa44"),
 "klea_kingswell": C("bodice", "bare", "none", "bloomers", "none", "short", "none", ["armlets", "bracers"], top="#b4793a", skirt="#1a1514", legs="#f2e8d2", boots="#1a1514", cloak="#b4793a", sleeves="#f2e8d2", trim="#e0b848"),
 "kora_kingswell": C("robe", "covered", "short", "tunic", "none", "short", "none", ["flower", "pendant"], top="#1f5a3a", skirt="#15110f", legs="#f0e6cc", boots="#15110f", cloak="#1f5a3a", sleeves="#f0e6cc", trim="#f0e6cc"),
 "madi_bellrose": C("bodice", "bare", "detached", "mini", "stockings", "tall", "none", ["ribbon", "choker", "pendant"], top="#e87aa0", skirt="#17131a", legs="#d6dae4", boots="#d6dae4", cloak="#e87aa0", sleeves="#f6f0f4", trim="#d6dae4"),
 "gala_goldshield": C("tunic", "covered", "long", "overskirt", "none", "tall", "long", ["pauldron", "buckler", "gems"], top="#f4eddc", skirt="#7a1f35", legs="#f4eddc", boots="#c9a03c", cloak="#7a1f35", sleeves="#f4eddc", trim="#c9a03c"),
 "dara_lyravale": C("corset", "bare", "detached", "mini", "thighhigh", "tall", "short", ["gems", "pendant", "choker"], top="#1d4fa8", skirt="#14121a", legs="#14121a", boots="#c8ccd8", cloak="#1d4fa8", sleeves="#c8ccd8", trim="#c8ccd8"),
}
# find a tidy standing spot near each town's roads
rows, north = W["rows"], W["north"]["rows"]
def tile(x, y): return north[y + len(north)][x] if y < 0 else rows[y][x]
SOLID = set("^~TRQHJVAYGKb"); doors = [tuple(b["door"]) for b in W["buildings"]]
signs = [(p["rect"][0], p["rect"][1] + p["rect"][3]) for p in load("data/land.json")["plots"]]
pts = [(c["x"], c["y"]) for c in W["chests"]] + [(c["x"], c["y"]) for c in W.get("caches", [])]
bld = [(b["x"] - 1, b["y"] - 1, b["x"] + b["w"], b["y"] + b["h"]) for b in W["buildings"]]
taken = {n["id"]: (n["x"], n["y"]) for n in N if not n["id"] in S}
place = {p["id"]: p for p in W["places"]}
def ok(x, y, others):
    t = tile(x, y)
    if t in SOLID or t in ":~" or t == " ": return False
    if t not in ".n%": return False
    for d in doors + signs + pts:
        if math.hypot(x - d[0], y - d[1]) < 2.6: return False
    for b in bld:
        if b[0] <= x <= b[2] and b[1] <= y <= b[3]: return False
    for o in list(taken.values()) + others:
        if math.hypot(x - o[0], y - o[1]) < 3.4: return False
    return True
def near_road(x, y): return any(0 <= y + dy < len(rows) and tile(x + dx, y + dy) == ":" for dx in range(-3, 4) for dy in range(-3, 4))
spots = {}
for m in G:
    pid = m["id"]; town = place[S[pid][0]]; x0, y0, x1, y1 = town["rect"]; cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
    cand = sorted(((math.hypot(x - cx, y - cy), x, y) for y in range(y0 + 1, y1) for x in range(x0 + 1, x1) if near_road(x, y) and ok(x, y, list(spots.values()))))
    assert cand, pid
    spots[pid] = (cand[0][1], cand[0][2]); taken[pid] = spots[pid]
def upsert(lst, o, key="id"):
    for i, x in enumerate(lst):
        if x.get(key) == o[key]: lst[i] = o; return
    lst.append(o)
for m in G:
    pid = m["id"]; (_, where, body, hs, hw, face, expr, outfit, prop, asym, pose, flow, age, likes, lines) = S[pid]; L = m["look"]; fa, fb, ft = L["fit"]
    x, y = spots[pid]
    upsert(N, {"id": pid, "name": m["name"], "x": x, "y": y, "cloak": fa, "skin": L["skin"], "role": m["prof"], "where": where, "lines": lines, "proposed": True,
               "bio": f"{m['prof']}, owner of {m['estate']} in Kingdom {m['kingdom']}. A Golden Society member. PROPOSED character, DRAFT lines.", "likes": likes, "tags": "original fantasy RPG Golden Society character"})
    r = rec(pid, m["name"], age, 37200 + G.index(m), look("female", body, hs, hw, face, expr, outfit, prop, asym, pose, flow, fa, ft if ft != fa else fb, "#1a1418", L["skin"], L["hair"], L["eye"]))
    r.update(OVR[pid]); r["outfit"] = "custom"; r["costume"] = COST[pid]; r["preset"]["primary_silhouette_hook"] = f"{r['hairstyle']} hair, {r['headwear']}, custom {COST[pid]['top']} costume with {', '.join(COST[pid]['extras'][:2])}"
    r["kingdom"] = f"Kingdom {m['kingdom']} (Golden Society)"; r["variant"] = "exp1_goldensociety_" + pid
    sj["people"][pid] = r
save("data/npcs.json", nj); save("data/sprites.json", sj)
print("golden npcs:", {k: v for k, v in spots.items()})
