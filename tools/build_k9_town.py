#!/usr/bin/env python3
"""v0.45.9 Kingdom 9: estate staff, local people and the Platinum Commons shops (DRAFT). Run AFTER build_k9_followers.py. Idempotent.
- Estate staff: the permanent household of every manor (85 people in all), placed on the grounds around each manor and spaced out.
- Local people: tea pickers, farmers, fishers, harbor hands and guides in every district.
- Shops: a kennel, a cattery, an aviary, an aquarium, a clothier and a swim shop, each with a keeper, built beside the roads of the island.
- New clothing and swimwear only sold here (regional styles), shown in the fitting mirror.
All names, lines and prices are our own and DRAFT. Player text: no em dashes."""
import json, pathlib, copy, random, math
R = pathlib.Path(__file__).resolve().parent.parent
load = lambda p: json.loads((R / p).read_text()); save = lambda p, o, ind=1: (R / p).write_text(json.dumps(o, indent=ind, ensure_ascii=False) + "\n")
def upsert(lst, o, key="id"):
    for i, x in enumerate(lst):
        if x.get(key) == o[key]: lst[i] = o; return
    lst.append(o)
rng = random.Random(9047)
WJ = load("data/world.json"); PJ = load("data/platinum.json"); NJ = load("data/npcs.json"); SP = load("data/sprites.json"); BZ = load("data/businesses.json"); IJ = load("data/items.json"); WD = load("data/wardrobe.json"); CJ = load("docs/lore/characters.json")
rows = [list(r) for r in WJ["rows"]]
TREES = set(WJ["treeChars"].keys())
SOLID = set("κ^~TRQHJVAYGKb")
EXIST = {n["id"] for n in NJ["npcs"]}
# ---- 1. new regional clothing and swimwear (existing outfit art in new colors; sold only on the island)
STYLES = [("pt_casual_orchid", "casual", "casual_tee", "any", "Orchid silk shirt", 70, "#b070d8", "A soft silk shirt in orchid purple, from the Platinum Arcade district."), ("pt_casual_harbor", "casual", "casual_sporty", "any", "Harbor linen set", 65, "#f4f0e8", "Cream linen for the island's warm streets."),
 ("pt_swim_orchid", "swim", "swim_wrap", "any", "Orchid Coast wrap set", 75, "#d8a0e0", "A beach wrap in orchid pink over simple swimwear."), ("pt_swim_pearl", "swim", "swim_pearl", "any", "Platinum pearl swimsuit", 90, "#f4f0e8", "A pearl-white swimsuit with a platinum shimmer."),
 ("pt_swim_emerald", "swim", "swim_trunks", "male", "Emerald Coast trunks", 55, "#1f9a7a", "Deep green trunks named for the cliffs."), ("pt_swim_coast", "swim", "swim_halter", "female", "Coral halter set", 60, "#ff8070", "A coral halter two-piece for the southern beaches."),
 ("pt_formal_society", "formal", "formal", "any", "Platinum Society formal", 160, "#e8e8f0", "Silver-white formal wear for the manor gatherings."), ("pt_night_moon", "night", "night_silk", "any", "Moonwater silk pajamas", 80, "#4a6ab0", "Midnight blue silk for the lakeside nights.")]
for sid, st, outfit, g, nm, price, col, blurb in STYLES:
    upsert(WD["styles"], {"id": sid, "set": st, "name": nm, "outfit": outfit, "gender": g, "item": "wd_" + sid, "price": price, "color": col, "blurb": blurb, "only": "platinum"})
    upsert(IJ["items"], {"id": "wd_" + sid, "name": nm, "value": 0, "color": col, "icon": "gem", "cat": "cosmetic", "blurb": blurb + " Open the Wardrobe tab to wear it. Never used up. DRAFT."})
# ---- 2. site planner
occ = set(); sites = PJ["sites"]
def mark(x0, y0, x1, y1, m=1):
    for y in range(y0 - m, y1 + m + 1):
        for x in range(x0 - m, x1 + m + 1): occ.add((x, y))
for b in WJ["buildings"]:
    if 200 <= b["x"] <= 285 and 110 <= b["y"] <= 300: mark(b["x"], b["y"], b["x"] + b["w"], b["y"] + b["h"], 2)
for s in sites: mark(*s["rect"], 2)
for y in range(110, 300):
    for x in range(200, 285):
        if rows[y][x] in ":P=~HJ" or rows[y][x] in "jCDEFI": occ.add((x, y))
OKG = set(".,n") | TREES
def foot_ok(x, y, w, h): return all((xx, yy) not in occ and rows[yy][xx] in OKG for yy in range(y - 1, y + h + 2) for xx in range(x - 1, x + w + 1))
def find_site(anchor, w, h, rmax=40):
    for r in range(0, rmax, 1):
        cands = [(anchor[0] + dx, anchor[1] + dy) for dx in range(-r, r + 1) for dy in range(-r, r + 1) if max(abs(dx), abs(dy)) == r]; rng.shuffle(cands)
        for x, y in cands:
            if foot_ok(x, y, w, h): return x, y
    raise SystemExit("no site near %s" % (anchor,))
road = {(x, y) for y in range(110, 300) for x in range(200, 285) if rows[y][x] in ":P="}
BUILD = set()
def carve_to_road(start):
    seen = {start: None}; q = [start]; cur = start
    while q:
        cur = q.pop(0)
        if cur in road: break
        for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            n = (cur[0] + dx, cur[1] + dy)
            if n in seen or not (204 <= n[0] <= 282 and 118 <= n[1] <= 296) or rows[n[1]][n[0]] in "~HJjCDEFI": continue
            seen[n] = cur; q.append(n)
    p = cur
    while p is not None:
        if p not in road and rows[p[1]][p[0]] not in "P=": rows[p[1]][p[0]] = ":"; road.add(p)
        p = seen[p]
SHOPS = [  # id, name, look, roof, anchor, keeper (id, name, gender, age, hair, primary, role, lines), shop config
 ("pc_kennel", "Golden Leash Kennel", "lodge", "#a0703a", (236, 214), ("tali_brightwater", "Tali Brightwater", "female", 36, "ponytail", "#a0703a", "Kennel keeper", ["Tali Brightwater. Every dog here has a name, a past and a very firm opinion about the treats.", "Dogs find things. Collectibles, mostly, and the odd glove. Pick the one that picks you.", "Please do not feed the Pomeranian. She will remember."]), {"keeper": "Tali Brightwater", "greeting": "Island dogs know the way to everything. They will find you things worth finding.", "dogs": True}),
 ("pc_cattery", "Whisker Court", "teahouse", "#6a4a8a", (252, 212), ("neve_ashgrove", "Neve Ashgrove", "female", 31, "bob", "#6a4a8a", "Cattery keeper", ["Neve Ashgrove. The cats allow visitors. They do not allow touching without an invitation.", "Cats explore homes and find small things. Dogs find big ones. I keep both sorts of friends.", "The grey one is called Verdict. He has not yet ruled on you."]), {"keeper": "Neve Ashgrove", "greeting": "Come in quietly. Someone is asleep on the till.", "pets": "cat"}),
 ("pc_aviary", "Highperch Aviary", "perch", "#3a6a7a", (222, 172), ("hugo_marlow", "Hugo Marlow", "male", 45, "short", "#3a6a7a", "Falconer", ["Hugo Marlow, falconer. An eagle picks its person. I only hold the door.", "The highland updrafts are the best in the Nine Kingdoms. The eagles know it and are smug.", "Mind the gloves. The leather is old and so is my patience."]), {"keeper": "Hugo Marlow", "greeting": "Wind from the highlands, wings from the aviary. Which eagle looked at you first?", "pets": "eagle"}),
 ("pc_aquarium", "Pearl Tank Aquarium", "boathouse", "#2a6a9a", (236, 218), ("mira_oakridge", "Mira Oakridge", "female", 39, "bun", "#2a6a9a", "Fish keeper", ["Mira Oakridge. The tanks are lit by lake light. The fish think it is sunrise all day and are very good-tempered about it.", "Bold fish fight for you. Calm ones bring you little treasures. Both are better company than most people.", "Please do not tap the glass. It is rude, and the big one holds grudges."]), {"keeper": "Mira Oakridge", "greeting": "Every tank in here is a small sea. Take one home.", "pets": "fish"}),
 ("cl_platinum_cloth", "Silk and Sea Clothiers", "velvet", "#8a4a7a", (252, 190), ("priya_rowan", "Priya Rowan", "female", 44, "updo", "#8a4a7a", "Clothier", ["Priya Rowan, clothier. Silk from the highlands, linen from the plains, thread from three kingdoms.", "Try anything. Tap a look in the mirror and see it on you, or on whoever you brought along.", "Orchid purple is this season's color. It is also last season's. It does not go out of fashion."]), {"keeper": "Priya Rowan", "greeting": "Tap a look in the mirror to see it on you before you buy. The silk is honest, and so am I.", "clothing": True}),
 ("cl_platinum_swim", "Orchid Tide Swimwear", "stilt", "#2a9aa0", (258, 228), ("rafe_sedgewick", "Rafe Sedgewick", "male", 33, "waves", "#2a9aa0", "Swim shop owner", ["Rafe Sedgewick. Swim shop, boat shed, shoulder shrug. The water is warm, the sun is warm, and the prices are a little warm.", "The Orchid Coast has the calmest beaches in the nine kingdoms. Pick a set and go and prove it.", "Swimwear counts toward your swimming bonus. I do not make the rules, I just sell the trunks."]), {"keeper": "Rafe Sedgewick", "greeting": "Sun is up, water is warm. What are we swimming in today? Tap a look to see it first.", "swimshop": True})]
SIGNIN = []
CLSELL = BZ["shops"]["cl_kingsreach_cloth"]["sells"]; SWSELL = BZ["shops"]["cl_kingsreach_swim"]["sells"]
RESTRICTED = {st["item"] for st in WD["styles"] if st.get("only") and st["only"] != "platinum"}
def offers(set_, ids_extra):
    return [o for o in (CLSELL if set_ == "clothing" else SWSELL) if not (set(o.get("give", {})) & RESTRICTED)] + [{"id": "buy_wd_" + sid, "name": nm + " (wardrobe)", "price": price, "give": {"wd_" + sid: 1}} for sid, st, outfit, g, nm, price, col, blurb in STYLES if (st in ("casual", "formal", "night") if set_ == "clothing" else st == "swim")]
for sid, nm, look, roof, anchor, keeper, cfg in SHOPS:
    w, h = 6, 4; x, y = find_site(anchor, w, h); door = [x + w // 2, y + h]
    for yy in range(y, y + h + 1):
        for xx in range(x - 1, x + w + 1): rows[yy][xx] = "."
    mark(x, y, x + w, y + h, 2); carve_to_road((door[0], door[1] + 1))
    upsert(WJ["buildings"], {"id": sid, "name": nm, "kind": "shop", "look": look, "x": x, "y": y, "w": w, "h": h, "roof": roof, "door": door, "keeper": keeper[1], "lines": [f"{nm}. {keeper[7][0]}"]})
    shop = {**cfg, "proposed": True, "buys": [], "sells": []}
    if cfg.get("clothing"): shop["sells"] = offers("clothing", None); WD["shops"]["clothing"].append(sid) if sid not in WD["shops"]["clothing"] else None
    if cfg.get("swimshop"): shop["sells"] = offers("swim", None); WD["shops"]["swimshop"].append(sid) if sid not in WD["shops"]["swimshop"] else None
    BZ["shops"][sid] = shop
    # keeper standing beside the door
    kid, knm, kg, kage, khair, kprim, krole, klines = keeper
    base = SP["people"]["lian_quill" if kg == "female" else "bo_vesper"]; r = copy.deepcopy(base); r.update(name=knm, variant="exp1_platinum_" + kid, seed=49000 + kage, gender=kg, hairstyle=khair, primary=kprim, age=kage, outfit="apron", face="mature" if kg == "female" else "round", kingdom="Platinum (Kingdom 9)"); SP["people"][kid] = r
    kx, ky = next(((door[0] + dx, door[1] + dy) for dy in (1, 2, 3, 0) for dx in (3, -3, 4, -4, 2, -2, 5, -5) if rows[door[1] + dy][door[0] + dx] in ".," and (door[0] + dx, door[1] + dy) not in road), (door[0] + 3, door[1] + 1))
    upsert(NJ["npcs"], {"id": kid, "name": knm, "x": kx, "y": ky, "cloak": kprim, "skin": "#d8a878", "role": krole, "where": f"{nm}, Kingdom 9", "lines": klines, "proposed": True, "still": True, "bio": krole + ". PROPOSED character, DRAFT lines.", "likes": ["green_tea"], "tags": "original fantasy RPG Kingdom 9 character"})
    grp = CJ["people"].setdefault("Platinum shops and staff (proposed)", []); upsert(grp, {"name": knm, "where": f"{nm}, Kingdom 9", "who": krole + f", age about {kage}.", "unique": "Runs one of the island's companion or clothing shops.", "design": {"appearance": "See sprite recipe.", "signature": nm, "hook": krole}, "setting": "Kingdom 9", "proposed": True}, "name")
# ---- 3. estate staff and local people
FN_F = ["Lin", "Mei", "Suki", "Rhea", "Noor", "Tali", "Wren", "Yara", "Isla", "Kaia", "Neve", "Odessa", "Priya", "Quinn", "Rosa", "Sana", "Thea", "Uma", "Vera", "Zoe", "Mira", "Hana", "Lena", "Dara", "Elsa", "Fia", "Gwen", "Ines", "Juno", "Kira"]
FN_M = ["Arlo", "Bram", "Cyrus", "Dev", "Emil", "Felix", "Gael", "Hugo", "Ivo", "Joss", "Leo", "Milo", "Nico", "Orin", "Pavel", "Rafe", "Sol", "Tobias", "Ugo", "Wes"]
SN = ["Brightwater", "Ashgrove", "Fernhill", "Marlow", "Oakridge", "Pellam", "Quillon", "Rowan", "Sedgewick", "Thornby", "Underhill", "Vale", "Winslow", "Yarrow", "Hartwell", "Lindgren", "Maddox", "Norwood", "Pryor", "Reeve", "Stroud", "Tamsin", "Voss", "Whitlock", "Ashby", "Bellamy", "Carrow", "Dunmore", "Eldridge", "Finch"]
ROLES = {"Butler": ("coat", "male", ["Good day. The household is at your service.", "Tea is on the terrace, or in the library, or wherever you are standing. Say the word."]), "Housekeeper": ("apron", "female", ["Welcome to {manor}. Please mind the floors. They have feelings.", "If something is missing, I know where it is. If something is broken, I know who did it."]),
 "Cook": ("apron", "female", ["Dinner is at eight. Breakfast is whenever the cook is in a good mood. The cook is me, and I am in a good mood.", "Try the plum cake. It is not on the menu. That is how you know."]), "Groundskeeper": ("tunic", "male", ["The grounds take a hundred hands. I have six. The rest is stubbornness.", "Stay on the paths if you can. The grass has been told."]),
 "Driver": ("coat", "male", ["If you need to go anywhere on the island, I know a quicker way. Possibly two.", "The cart is polished. The horse is not. The horse refuses."]), "Waiter": ("coat", "female", ["May I bring you something? The lemonade is very good today.", "Everything is on the house if you are a guest of the house. If you are not, it is still on the house, but I look at you more."]),
 "Gardener": ("tunic", "female", ["These are heirloom orchids. If you hear them whisper, it is only the wind.", "Please do not pick the blue ones. They are the owner's favorites and mine."]), "Security": ("leather", "male", ["Move along nicely and nothing will happen. Stay nicely and something nice will.", "I am here to be seen. If I am doing it right, nothing else happens."]),
 "Valet": ("coat", "male", ["Your coat, sir, madam? I am excellent at coats.", "I will have everything ready by the time you want it. That is the whole job."]), "Stable hand": ("tunic", "female", ["The horses know everything about everyone. They are very discreet.", "If you plan to ride, ask me. If you plan to feed, definitely ask me."])}
RLIST = list(ROLES)
HAIR_F = ["braid", "ponytail", "long", "bob", "waves", "bun", "updo", "short", "pixie"]; HAIR_M = ["short", "swept", "waves", "slick", "buzz"]
def slug(n): return "".join(c if c.isalnum() else "_" for c in n.lower())
used = set(); 
def person(role_gender):
    for _ in range(200):
        g = role_gender; fn = rng.choice(FN_F if g == "female" else FN_M); sn = rng.choice(SN); nm = f"{fn} {sn}"; i = slug(nm)
        if i not in used and i not in EXIST: used.add(i); return i, nm, g
    raise SystemExit("names")
def stand_ok(x, y, taken, doors):
    if (x, y) in occ or rows[y][x] not in ".,n": return False
    if any(math.hypot(x - a, y - b) < 3.2 for a, b in taken): return False
    if any(math.hypot(x - a, y - b) < 2.2 for a, b in doors): return False
    return True
taken = [(n["x"], n["y"]) for n in NJ["npcs"] if 195 <= n["x"] <= 290 and 100 <= n["y"] <= 300]
doors = [tuple(b["door"]) for b in WJ["buildings"] if 195 <= b["x"] <= 290 and 100 <= b["y"] <= 300] + [(s["x"], s["y"]) for s in PJ["signs"]]
staff_total = 0
def spot_near(cx, cy, rmin, rmax):
    cands = [(cx + dx, cy + dy) for dx in range(-rmax, rmax + 1) for dy in range(-rmax, rmax + 1) if rmin <= math.hypot(dx, dy) <= rmax]; rng.shuffle(cands)
    for x, y in cands:
        if 205 <= x <= 281 and 120 <= y <= 250 and stand_ok(x, y, taken, doors): return x, y
    return None
# staff stand on the grounds (outside the pad building, the pad edge and the road), spaced out
for s in sites:
    x0, y0, x1, y1 = s["rect"]; cx, cy = (x0 + x1) // 2, (y0 + y1) // 2; staff = []
    # temporarily free the pad's building footprint from 'occ'? occ marks buildings with a margin, so staff stand beyond that margin on open ground
    for k in range(s["staff"]):
        role = RLIST[(k + int(s["id"])) % len(RLIST)]; outfit, g0, lines = ROLES[role]
        g = "female" if (k + int(s["id"])) % 3 else "male"; sp = spot_near(cx, cy, 6, 12) or spot_near(cx, cy, 4, 16)
        if not sp: continue
        i, nm, gg = person(g); age = rng.randint(22, 58); hair = rng.choice(HAIR_F if gg == "female" else HAIR_M)
        base = SP["people"]["lian_quill" if gg == "female" else "bo_vesper"]; r = copy.deepcopy(base); r.update(name=nm, variant="exp1_staff_" + i, seed=50000 + len(used) * 7, gender=gg, hairstyle=hair, outfit=outfit, headwear="hat" if role == "Groundskeeper" else "none", primary=next((b["roof"] for b in WJ["buildings"] if b["id"] == "pt_manor_" + s["id"]), "#4a4a5a"), accent="#e8d8a8", age=age, face="mature" if gg == "female" else "round", kingdom="Platinum (Kingdom 9)"); SP["people"][i] = r
        upsert(NJ["npcs"], {"id": i, "name": nm, "x": sp[0], "y": sp[1], "cloak": r["primary"], "skin": "#d8a878", "role": f"{role} at {s['manor']}", "where": f"{s['manor']}, Kingdom 9", "lines": [l.replace("{manor}", s["manor"]) for l in lines], "proposed": True, "still": True, "bio": f"{role} on the staff of the {s['manor']}. PROPOSED character, DRAFT lines.", "likes": ["green_tea"], "tags": "original fantasy RPG Kingdom 9 staff", "estate": s["id"], "staffRole": role})
        taken.append(sp); staff.append(i); staff_total += 1
    s["staffIds"] = staff
# local people
LOCALS = [("harbor", "Dockhand", "tunic", [226, 134, 266, 156], ["The harbor never sleeps. I do, on alternate Tuesdays.", "Crates in, crates out. The sea does the rest."]), ("harbor", "Fishmonger", "apron", [226, 134, 266, 156], ["Fresh this morning. The fish disagree, but I have the receipt.", "The Shared Sea is the calmest water I have ever worked."]),
 ("highlands", "Tea picker", "apron", [212, 160, 240, 188], ["Two leaves and a bud. Anything more is greed.", "The oolong up here is why the island does not need a harbor opinion."]), ("highlands", "Forest guide", "ranger", [212, 160, 240, 188], ["Boars on the ridge. Stags on the slope. Bears everywhere else, politely.", "Take a camera. The bear does not mind, as long as you are quiet."]),
 ("central", "Street musician", "tunic", [246, 158, 268, 194], ["The plaza hums on its own. I just keep time.", "Musicians come from the manors to practice here. I charge nothing and take requests."]), ("central", "Courier", "coat", [246, 158, 268, 194], ["Letters, parcels and gossip. Priced in that order.", "If a house needs you, I will know before you do."]),
 ("emerald", "Cliff walker", "ranger", [268, 160, 280, 204], ["The cliffs hold the island together. I check on them.", "Macaques on the ledge. They are watching you. Say hello."]), ("plains", "Orchard hand", "tunic", [206, 193, 230, 232], ["Mandarins and pears. The pears argue. The mandarins just glow.", "Pheasant on the field edge. You are welcome to shoot one. You are also welcome not to."]),
 ("plains", "Farmer", "apron", [206, 193, 230, 232], ["The soil on the plains is gentle and well-fed. It forgives mistakes.", "Rice, soy and cabbage. A small farm on a great island."]), ("moonwater", "Fisher", "tunic", [232, 194, 268, 222], ["Carp in the lake. Quiet fish. Quiet work.", "Come at dusk. The lanterns on the water light the whole shore."]),
 ("moonwater", "Boatwright", "tunic", [232, 194, 268, 222], ["I build rowboats for people who say they will not row.", "The ducks on the lake are not mine, but they act as if they are."]), ("orchid", "Beach vendor", "apron", [212, 226, 278, 250], ["Coconut water, fresh. Pineapple, fresher.", "The beaches here are the calmest anywhere. We tell the tourists it is magic. It is partly magic."]),
 ("orchid", "Lifeguard", "ranger", [212, 226, 278, 250], ["I watch the water. If you are drowning, wave. If you are not, wave anyway.", "Pools at the manors, sea at the beach. Two ways to be wet."]), ("orchid", "Jungle scout", "ranger", [212, 226, 278, 250], ["The jungle trails bend twice. After that you are on your own.", "I never talk about the path in the middle. It is not there."])]
loc_total = 0
for dist, role, outfit, rect, lines in LOCALS:
    for k in range(2 if dist in ("harbor", "orchid", "highlands", "moonwater") and role == LOCALS[0][1] else 1):
        sp = spot_near((rect[0] + rect[2]) // 2, (rect[1] + rect[3]) // 2, 0, max(rect[2] - rect[0], rect[3] - rect[1]) // 2) 
        if not sp: continue
        g = "female" if rng.random() < 0.6 else "male"; i, nm, gg = person(g); age = rng.randint(21, 62); hair = rng.choice(HAIR_F if gg == "female" else HAIR_M)
        base = SP["people"]["lian_quill" if gg == "female" else "bo_vesper"]; r = copy.deepcopy(base); r.update(name=nm, variant="exp1_local_" + i, seed=51000 + len(used) * 5, gender=gg, hairstyle=hair, outfit=outfit, primary=rng.choice(["#4a7a5a", "#7a5a3a", "#3a5a8a", "#8a4a5a", "#5a6a3a"]), accent="#e8d8a8", age=age, face="mature" if gg == "female" else "round", kingdom="Platinum (Kingdom 9)"); SP["people"][i] = r
        upsert(NJ["npcs"], {"id": i, "name": nm, "x": sp[0], "y": sp[1], "cloak": r["primary"], "skin": "#d8a878", "role": role, "where": "Island of Platinum, Kingdom 9", "lines": lines, "proposed": True, "still": True, "bio": role + " on the island of Platinum. PROPOSED character, DRAFT lines.", "likes": ["green_tea"], "tags": "original fantasy RPG Kingdom 9 local"})
        taken.append(sp); loc_total += 1
WJ["rows"] = ["".join(r) for r in rows]
save("data/world.json", WJ); save("data/platinum.json", PJ); save("data/npcs.json", NJ); save("data/businesses.json", BZ); save("data/items.json", IJ); save("data/wardrobe.json", WD)
txt = (R / "data/sprites.json").read_text(); a = txt.index('\n "people": '); b = txt.index('\n "mobs": ')
(R / "data/sprites.json").write_text(txt[:a] + '\n "people": ' + json.dumps(SP["people"], indent=1, ensure_ascii=False).replace("\n", "\n ") + "," + txt[b:])
(R / "docs/lore/characters.json").write_text(json.dumps(CJ, indent=1, ensure_ascii=False) + "\n")
print("staff", staff_total, "locals", loc_total, "shops", len(SHOPS), "styles", len(STYLES))
