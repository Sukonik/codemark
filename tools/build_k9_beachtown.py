#!/usr/bin/env python3
"""v0.46.4 Kingdom 9: Hamayoko, the beachfront town (DRAFT). Run AFTER build_k9_beachlife.py. Idempotent (re-run on a fresh data checkout).
Carves a town out of the rock south of the Resort Beach: a Main Street adjacent to the sand (restaurants, a mixology bar, a night club), a shopping street
(UNIMODE clothing, SHOHAN SUN swimwear, an apothecary, dry goods, sweets), four vacant Japanese style homes for sale, shoppers and evening crowds,
and the Hamayoko Matsuri: every 10th day the Main Street is dressed with lanterns and carnival games.
All names, lines and prices are our own and DRAFT. Player text: no em dashes."""
import json, pathlib, copy, random, math
R = pathlib.Path(__file__).resolve().parent.parent
load = lambda p: json.loads((R / p).read_text()); save = lambda p, o, ind=1: (R / p).write_text(json.dumps(o, indent=ind, ensure_ascii=False) + "\n")
def upsert(lst, o, key="id"):
    for i, x in enumerate(lst):
        if x.get(key) == o[key]: lst[i] = o; return
    lst.append(o)
rng = random.Random(9052)
WJ = load("data/world.json"); PJ = load("data/platinum.json"); NJ = load("data/npcs.json"); SP = load("data/sprites.json"); BZ = load("data/businesses.json"); IJ = load("data/items.json"); WD = load("data/wardrobe.json"); LJ = load("data/land.json"); CJ = load("docs/lore/characters.json")
rows = [list(r) for r in WJ["rows"]]
COAST = {y: next((x for x in range(313, len(rows[y])) if rows[y][x] != "H"), 999) for y in range(296, 330)}
def xmax(y): return min(343, COAST[y] - 3)
# ---- land
for y in range(299, 322):
    for x in range(313, xmax(y) + 1): rows[y][x] = "."
for y in (299, 300):
    for x in range(313, 344): rows[y][x] = "n"
for x in range(313, 344): rows[306 + 1][x] = "P"; rows[306 + 2][x] = "P"      # Main Street (y 307, 308)
for y in (315, 321):
    for x in range(313, xmax(y) + 1): rows[y][x] = ":"
for y in range(298, 322):
    for x in (318, 319): rows[y][x] = ":" if rows[y][x] != "P" else "P"
for y in range(299, 322): rows[y][313] = "n"
# ---- buildings: rows A (food and fun, y 302), B (shops, y 310), C (homes, y 317); slots x 314 (w4), 321, 327, 333, 339 (w5)
SLOTS = [(314, 4), (321, 5), (327, 5), (333, 5), (339, 5)]
def pavilion(y0, h, slot): return SLOTS[slot][0], y0, SLOTS[slot][1], h
ROWA = [("hm_yakitori", "Kemuri Yakitori", "sukiya", "#b0452a", 0, {"buys": ["smoked_fish"], "sells": [("yakitori_skewers", "Yakitori skewers", 18), ("rice_crackers", "Rice crackers", 6), ("green_tea", "Green tea", 14)]}),
        ("hm_sushi", "Shio Sushi", "shoin", "#3a5a7a", 1, {"buys": ["smoked_fish", "pearl"], "sells": [("sushi_plate", "Sushi plate", 30), ("green_tea", "Green tea", 14), ("sea_salt", "Sea salt", 8)]}),
        ("hm_ramen", "Nami Ramen Bar", "machiya", "#8a3a3a", 2, {"buys": [], "sells": [("ramen_bowl", "Ramen bowl", 24), ("rice_crackers", "Rice crackers", 6), ("green_tea", "Green tea", 14)]}),
        ("hm_mixology", "Moonwake Mixology Bar", "sakagura", "#3a3a5a", 3, {"buys": ["honey", "tea_leaves"], "sells": [("tide_pool_fizz", "Tide Pool Fizz", 28), ("salt_plum_sour", "Salt and Plum Sour", 34), ("yuzu_spritz", "Midnight Yuzu Spritz", 36), ("mixology_flight", "Moonwake Tasting Flight", 95)]}),
        ("hm_club", "Neon Tide Club", "velvet", "#7a2a8a", 4, {"buys": [], "sells": [("tide_pool_fizz", "Tide Pool Fizz", 30), ("yuzu_spritz", "Midnight Yuzu Spritz", 38), ("rice_crackers", "Rice crackers", 7)]})]
ROWB = [("hm_apothecary", "Hamayoko Apothecary", "pagoda", "#4a8a6a", 0, {"buys": ["tea_leaves", "honey"], "sells": [("herbal_tonic", "Herbal tonic", 30), ("jamu_tonic", "Jamu tonic", 36), ("green_tea", "Green tea", 14)]}),
        ("cl_unimode_cloth", "UNIMODE", "forum", "#d8d8e0", 1, {"clothing": True}),
        ("hm_drygoods", "Hamayoko Dry Goods", "lodge", "#7a5a3a", 2, {"buys": ["coconut", "sea_salt"], "sells": [("bread", "Bread", 10), ("cheese", "Cheese", 24), ("coconut", "Coconut", 9), ("sea_salt", "Sea salt", 8)]}),
        ("hm_sweets", "Tsukimi Sweets and Gifts", "teahouse", "#c87a9a", 3, {"buys": ["honey", "berry_jam"], "sells": [("apple_tart", "Apple tart", 30), ("berry_jam", "Berry jam", 18), ("honey", "Honey", 20), ("matsuri_fan", "Paper fan", 14)]}),
        ("cl_shohan_swim", "SHOHAN SUN", "boathouse", "#e8a020", 4, {"swimshop": True})]
KEEPER = {"hm_yakitori": ("Goro", "male", 47), "hm_sushi": ("Haruka", "female", 39), "hm_ramen": ("Daichi", "male", 52), "hm_mixology": ("Reiko", "female", 34), "hm_club": ("Kenzo", "male", 31), "hm_apothecary": ("Mio", "female", 58), "cl_unimode_cloth": ("Yuna", "female", 28), "hm_drygoods": ("Satoru", "male", 61), "hm_sweets": ("Akemi", "female", 44), "cl_shohan_swim": ("Taro", "male", 36)}
GREET = {"hm_yakitori": "Skewers over charcoal, still crackling. Sit. Eat. Tell me which one was your favorite.", "hm_sushi": "Fresh from the cove this morning. Quiet fish, loud flavor.", "hm_ramen": "Counter seats only. The broth has been going since yesterday.", "hm_mixology": "No menu. I read your face and make something it would like. Sit.", "hm_club": "Doors open for the evening crowd. Bring your dancing shoes and your followers.", "hm_apothecary": "Tonics, teas and good advice. The advice is free.", "cl_unimode_cloth": "Simple clothes, made well. Tap a look in the mirror to see it on you before you buy.", "hm_drygoods": "Bread, cheese and sea salt. The whole beach lives off this shelf.", "hm_sweets": "Sweets for the beach and gifts for the manor. Fans for the festival.", "cl_shohan_swim": "Sun, salt and good fabric. Tap a look in the mirror to see it on you before you buy."}
STYLES = [("um_tee", "casual", "casual_tee", "any", "UNIMODE Everyday tee", 38, "#e8e8ee", "A plain, soft tee and easy trousers from UNIMODE. No logo, no fuss."), ("um_flannel", "casual", "casual_flannel", "any", "UNIMODE Easy flannel", 52, "#9a6a4a", "A warm checked shirt in soft cotton from UNIMODE."), ("um_sport", "casual", "casual_sporty", "any", "UNIMODE Active set", 48, "#4a8ac8", "Stretch layers for the dawn crew, from UNIMODE."), ("um_lounge", "night", "night_sleep", "any", "UNIMODE Lounge set", 44, "#b8b8d0", "Soft lounge wear for evenings in, from UNIMODE.")]
SWIM = [("sh_rash", "swim", "swim_longrash", "any", "SHOHAN Sun rash guard", 62, "#2a6aa8", "A long-sleeve rash guard that keeps the sun off, from SHOHAN SUN."), ("sh_board", "swim", "swim_board", "male", "SHOHAN Sun board shorts", 54, "#e8a020", "Quick-dry board shorts in sunrise orange."), ("sh_wrap", "swim", "swim_wrap", "any", "SHOHAN Sun wrap set", 66, "#e07a6a", "A light beach wrap over simple swimwear."), ("sh_halter", "swim", "swim_halter", "female", "SHOHAN Sun halter set", 60, "#2a9aa0", "A halter set in lagoon teal.")]
for lst, hub in ((STYLES, "unimode"), (SWIM, "shohan")):
    for sid, st, outfit, g, nm, price, col, blurb in lst:
        upsert(WD["styles"], {"id": sid, "set": st, "name": nm, "outfit": outfit, "gender": g, "item": "wd_" + sid, "price": price, "color": col, "blurb": blurb, "only": hub})
        upsert(IJ["items"], {"id": "wd_" + sid, "name": nm, "value": 0, "color": col, "icon": "gem", "cat": "cosmetic", "blurb": blurb + " Open the Wardrobe tab to wear it. Never used up. DRAFT."})
# ---- new foods, drinks and festival prizes
ITEMS = [("yakitori_skewers", "Yakitori skewers", "#c87a3a", "pile", {"heal": 40, "label": "Eat", "meal": {"kind": "might", "amount": 3, "minutes": 25}}, 14), ("sushi_plate", "Sushi plate", "#e87a6a", "bowl", {"heal": 36, "label": "Eat", "meal": {"kind": "swift", "amount": 10, "minutes": 25}}, 16), ("ramen_bowl", "Ramen bowl", "#d8a85a", "bowl", {"heal": 60, "label": "Eat", "meal": {"kind": "guard", "amount": 8, "minutes": 30}}, 14), ("rice_crackers", "Rice crackers", "#e8d8a8", "pile", {"heal": 12, "label": "Eat"}, 4),
         ("tide_pool_fizz", "Tide Pool Fizz", "#4ab8c8", "bottle", {"heal": 24, "label": "Drink", "meal": {"kind": "swift", "amount": 8, "minutes": 20}}, 14), ("salt_plum_sour", "Salt and Plum Sour", "#a84a6a", "bottle", {"heal": 30, "label": "Drink", "meal": {"kind": "guard", "amount": 6, "minutes": 25}}, 17), ("yuzu_spritz", "Midnight Yuzu Spritz", "#e8c840", "bottle", {"heal": 28, "label": "Drink", "meal": {"kind": "swift", "amount": 12, "minutes": 25}}, 18), ("mixology_flight", "Moonwake Tasting Flight", "#6a5aa8", "bottle", {"heal": 90, "label": "Drink", "meal": {"kind": "might", "amount": 4, "minutes": 40}}, 40),
         ("matsuri_fan", "Paper fan", "#e87a8a", "pile", None, 5), ("paper_goldfish", "Paper goldfish charm", "#f08a3a", "gem", None, 8)]
for iid, nm, col, icon, use, val in ITEMS:
    o = {"id": iid, "name": nm, "value": val, "color": col, "icon": icon, "cat": "food" if use else "trophy", "blurb": "Sold in Hamayoko, the beachfront town. DRAFT."}
    if use: o["use"] = use
    else: o["blurb"] = "A festival keepsake from the Hamayoko Matsuri. DRAFT."
    upsert(IJ["items"], o)
# ---- placement
def put(bid, nm, look, roof, slot, y0, h, cfg=None):
    x, w = SLOTS[slot]; door = [x + w // 2, y0 + h]
    for yy in range(y0, y0 + h + 1):
        for xx in range(x - 1, x + w + 1): rows[yy][xx] = "." if rows[yy][xx] not in ":P" else rows[yy][xx]
    rows[door[1]][door[0]] = "."; return x, w, door
KP = []; DOORS = []; OCC = []
for rowdef, y0, tag in ((ROWA, 302, "a"), (ROWB, 310, "b")):
    for bid, nm, look, roof, slot, cfg in rowdef:
        x, w, door = put(bid, nm, look, roof, slot, y0, 4); DOORS.append(tuple(door)); OCC.append((x, y0, w, 4))
        kn, kg, ka = KEEPER[bid]
        upsert(WJ["buildings"], {"id": bid, "name": nm, "kind": "shop", "look": look, "x": x, "y": y0, "w": w, "h": 4, "roof": roof, "door": door, "keeper": kn, "lines": [f"{nm}, on {'Main Street' if tag == 'a' else 'Shop Street'} in Hamayoko.", GREET[bid].split(". ")[0] + "."]})
        shop = {"keeper": kn, "greeting": GREET[bid], "proposed": True, "buys": cfg.get("buys", []), "sells": [{"id": f"buy_{bid}_{g}", "name": n, "price": p, "give": {g: 1}} for g, n, p in cfg.get("sells", [])]}
        if cfg.get("clothing") or cfg.get("swimshop"):
            base = BZ["shops"]["cl_platinum_cloth" if cfg.get("clothing") else "cl_platinum_swim"]; hub = "unimode" if cfg.get("clothing") else "shohan"
            shop["sells"] = [o for o in base["sells"] if not any(k.startswith("wd_pt_") for k in o.get("give", {}))] + [{"id": "buy_wd_" + sid, "name": nm2 + " (wardrobe)", "price": price, "give": {"wd_" + sid: 1}} for sid, st, outfit, g, nm2, price, col, blurb in (STYLES if cfg.get("clothing") else SWIM)]
            shop["clothing" if cfg.get("clothing") else "swimshop"] = True; lst = WD["shops"]["clothing" if cfg.get("clothing") else "swimshop"]
            if bid not in lst: lst.append(bid)
        BZ["shops"][bid] = shop
# trees for the festival lanterns, along the south edge of Main Street
TREES = [(320, 309), (326, 309), (332, 309), (338, 309), (316, 309)]
for x, y in TREES: assert rows[y][x] == ".", (x, y); rows[y][x] = "Z"
# ---- vacant Japanese style homes for sale (land plots with prebuilt blueprints)
BPS = [("jp_machiya", "Hamayoko Machiya", ["small"], "#6a4a3a", "machiya"), ("jp_sukiya", "Hamayoko Sukiya House", ["medium"], "#4a5a3a", "sukiya"), ("jp_shoin", "Hamayoko Shoin House", ["medium"], "#3a4a6a", "shoin"), ("jp_gassho", "Hamayoko Gassho House", ["small"], "#7a6a4a", "gassho")]
for bid, nm, sizes, roof, look in BPS: upsert(LJ["blueprints"], {"id": bid, "name": nm, "sizes": sizes, "level": 1, "roof": roof, "look": look, "blurb": "A Japanese style home, move-in ready. Rest and sleep here.", "stages": [{"name": "Finished building", "needs": {}, "xp": 0, "minutes": 0}]})
PRICES = [1800, 2600, 2800, 1700]; PLOTS = []
for k, ((bid, nm, sizes, roof, look), price) in enumerate(zip(BPS, PRICES)):
    x, w = SLOTS[k if k < 3 else 3]; x, w = ([(314, 4), (321, 5), (327, 5), (333, 4)][k]); y0, h = 316, 4; door = [x + w // 2, y0 + h]
    for yy in range(y0, y0 + h + 1):
        for xx in range(x - 1, x + w + 1):
            if rows[yy][xx] not in ":P": rows[yy][xx] = "."
    rows[door[1]][door[0]] = "."; DOORS.append(tuple(door)); DOORS.append((x, y0 + h)); OCC.append((x, y0, w, h))
    PLOTS.append({"id": f"hm_home_{k + 1}", "name": nm, "place": "hamayoko_homes", "rect": [x, y0, w, h], "size": sizes[0], "price": price, "seller": "Pat Fishman", "prebuilt": bid, "showBuilt": True, "vacantLine": f"{nm}. Shutters closed, a paper lantern unlit by the door. A sign: For sale, ask Pat Fishman of the Fishman Bay Resort.", "blurb": f"A vacant {look} style home steps from the beach."})
for p in PLOTS: upsert(LJ["plots"], p)
# ---- places, signs, festival data
for i, nm, r in (("hamayoko", "Hamayoko", [313, 299, 343, 321]), ("hamayoko_main", "Hamayoko Main Street", [313, 301, 343, 309]), ("hamayoko_shops", "Hamayoko Shop Street", [313, 310, 343, 315]), ("hamayoko_homes", "Hamayoko Homes", [313, 316, 343, 321])): upsert(WJ["places"], {"id": i, "name": nm, "rect": r})
upsert(PJ["signs"], {"id": "sign_hamayoko", "x": 316, "y": 300, "title": "Hamayoko", "lines": ["A lacquered sign: Hamayoko, the beachfront town. Food and music on Main Street, clothes and sundries on Shop Street, homes for sale at the south end.", "Below, in brush strokes: Hamayoko Matsuri every tenth day. Lanterns, games and fireworks of the mind."]})
upsert(PJ["signs"], {"id": "sign_hamayoko_homes", "x": 316, "y": 320, "title": "Homes for sale", "lines": ["Four vacant Japanese style homes face the street, each move-in ready.", "A notice: Prices are fair, the sea is free. Ask Pat Fishman of the Fishman Bay Resort for the deeds."]})
PJ["festival"] = {"_note": "v0.46.4 (DRAFT). The Hamayoko Matsuri runs on every 10th day (day % 10 == 0) from 9 am to midnight. Main Street gets lanterns and carnival games. Edit here.", "name": "Hamayoko Matsuri", "every": 10, "hours": [9, 24], "street": [313, 306, 343, 309],
  "lanterns": [[x, 306] for x in range(315, 343, 3)] + [[x, 309] for x in range(317, 343, 3)], "trees": [[x, y] for x, y in TREES],
  "games": [{"id": "ringtoss", "name": "Ring toss", "x": 322, "y": 308, "cost": 10, "label": "Play", "win": 0.4, "prizes": [["honey", 0.5], ["matsuri_fan", 0.4], ["pearl", 0.1]], "text": "You wind up and toss. {r}"},
            {"id": "kingyo", "name": "Goldfish scooping", "x": 328, "y": 308, "cost": 8, "label": "Play", "win": 0.55, "prizes": [["paper_goldfish", 0.8], ["matsuri_fan", 0.2]], "text": "You dip the paper scoop, slow and steady. {r}"},
            {"id": "shateki", "name": "Target shooting", "x": 334, "y": 308, "cost": 12, "label": "Play", "win": 0.45, "prizes": [["matsuri_fan", 0.6], ["berry_jam", 0.3], ["pearl", 0.1]], "text": "You line up the cork gun and squeeze. {r}"},
            {"id": "mochi", "name": "Mochi pounding", "x": 340, "y": 308, "cost": 5, "label": "Pound", "win": 1, "prizes": [["apple_tart", 1]], "bond": True, "text": "You and your party take turns with the heavy mallet while a very calm old man turns the mochi. {r}"}],
  "lines": {"open": "The Hamayoko Matsuri is on! Lanterns on the trees and games on Main Street.", "win": "A prize!", "lose": "No luck. The stall keeper pats your shoulder.", "poor": "You cannot cover the fee.", "closed": "The festival booths are shut. Come back on a festival day.", "bond": 2}}
# ---- people: shoppers by day, revelers by evening (V9 recipes), and a notice
FN_F = ["Aiko", "Chiyo", "Emi", "Hinata", "Kaede", "Misaki", "Noa", "Rin", "Sakura", "Tomoe", "Yui", "Fuyu"]; FN_M = ["Akira", "Haruto", "Itsuki", "Jiro", "Kaito", "Minato", "Ryo", "Shun", "Yamato", "Takumi"]; SN = ["Aoki", "Fujita", "Hayashi", "Inoue", "Kondo", "Maeda", "Nakano", "Ogawa", "Sakai", "Taniguchi", "Ueda", "Yoshida"]
HAIR_F = ["braid", "ponytail", "long", "bob", "waves", "bun", "updo", "short", "pixie"]; HAIR_M = ["short", "swept", "waves", "slick", "buzz"]
EXIST = {n["id"] for n in NJ["npcs"]}; slug = lambda n: "".join(c if c.isalnum() else "_" for c in n.lower()); used = set(); base_taken = [(n["x"], n["y"]) for n in NJ["npcs"] if 310 <= n["x"] <= 345 and 295 <= n["y"] <= 325]
STR = [(x, y) for x in range(314, 343) for y in (307, 308)]; ON = []
def base_spot():
    c = [(x, y) for x in range(313, 344) for y in list(range(299, 301)) + [306, 309, 314, 320] + list(range(302, 306)) + list(range(310, 314)) + list(range(316, 320))]; rng.shuffle(c)
    for x, y in c:
        if y <= 321 and x <= xmax(y) and rows[y][x] in ".n" and all(math.hypot(x - a, y - b) >= 3.2 for a, b in base_taken) and all(math.hypot(x - a, y - b) >= 2.4 for a, b in DOORS) and not any(bx <= x < bx + bw and by <= y <= by + bh for bx, by, bw, bh in OCC) and rows[y][x] != "Z": return x, y
def street_spot(pool):
    c = STR[:]; rng.shuffle(c)
    for x, y in c:
        if all(math.hypot(x - a, y - b) >= 2.0 for a, b in pool): return x, y
def crowd(role, outfit, lines, hrs, seed0, pool):
    g = "female" if rng.random() < 0.6 else "male"
    for _ in range(300):
        nm = f"{rng.choice(FN_F if g == 'female' else FN_M)} {rng.choice(SN)}"; i = slug(nm)
        if i not in used and i not in EXIST: used.add(i); break
    b = base_spot(); s = street_spot(pool); assert b and s, role; base_taken.append(b); pool.append(s); f, t = hrs
    r = copy.deepcopy(SP["people"]["lian_quill" if g == "female" else "bo_vesper"]); r.update(name=nm, variant="exp1_hama_" + i, seed=seed0 + len(used) * 13, gender=g, hairstyle=rng.choice(HAIR_F if g == "female" else HAIR_M), outfit=outfit, primary=rng.choice(["#c85a6a", "#4a7aa8", "#7a5a9a", "#d8984a", "#4a9a7a"]), accent="#f4ecd8", age=rng.randint(21, 56), face="mature" if g == "female" else "round", kingdom="Platinum (Kingdom 9)"); SP["people"][i] = r
    away = [{"from": f, "to": t, "x": s[0], "y": s[1], "where": "Hamayoko, Kingdom 9", "street": True, "lines": lines}, {"from": t % 24, "to": f, "x": b[0], "y": b[1], "where": "Hamayoko Shop Street, Kingdom 9"}]
    if t >= 24: away = [away[0], {**away[1], "from": 0}]
    upsert(NJ["npcs"], {"id": i, "name": nm, "x": b[0], "y": b[1], "cloak": r["primary"], "skin": "#d8a878", "role": role, "where": "Hamayoko Shop Street, Kingdom 9", "lines": ["Between shifts. Find me on Main Street " + ("in the daytime." if f < 12 else "after dark."), "Hamayoko keeps hours, and I keep them with it."], "proposed": True, "still": True, "bio": role + ". PROPOSED character, DRAFT lines.", "likes": ["green_tea", "coconut"], "tags": "original fantasy RPG Kingdom 9 hamayoko", "sched": away}); return i
DAYP = []; EVEP = []
DAY = [("Shopper", "coat", ["The tonic shop and the sweets shop are my whole personality.", "Check UNIMODE before you check anywhere else. Trust me."]), ("Shopper", "apron", ["I came for one shirt and left with a lantern and four skewers.", "Hamayoko is the only place on the island where the prices are honest."]), ("Street sweeper", "tunic", ["The sand follows me everywhere. I have stopped being offended.", "Festival days are my busiest. Confetti is very sticky."]), ("Delivery runner", "coat", ["Crates for the sushi bar, crates for the club. Never the same crate twice.", "Left at the pier, right at the ramen. I have a map in my legs."]), ("Fishmonger", "apron", ["Today's catch is in the cove. Today's price is in my head.", "The sushi bar buys the quiet fish. The loud ones go to the club kitchen."]), ("Street artist", "tunic", ["I sketch the beach for tourists and the tourists for me.", "Hold still. No, not that still. Be natural."])]
EVE = [("Diner", "coat", ["The yakitori here ruined every other skewer for me.", "Counter seats are the best seats. You can watch the fire."]), ("Reveler", "tunic", ["Hamayoko at night is a different island. A louder one.", "I have been to the club three nights in a row. Do not tell my butler."]), ("Reveler", "coat", ["The bar made me something purple. I did not ask. I loved it.", "If you hear music on Main Street, the answer is yes, you should dance."]), ("Bar hopper", "tunic", ["Mixology, then the club, then ramen. That is the order. It is a law.", "Do not mix the yuzu with the plum. I did. I am fine."]), ("Lantern seller", "apron", ["Lanterns for the street, lanterns for the trees, lanterns for your sorrows.", "Festival days I sell out by ten."]), ("Musician", "tunic", ["Shamisen by the sushi bar. Tips welcome, requests mostly.", "The best crowds clap off the beat. It makes me play better."])]
for role, outfit, lines in DAY: crowd(role, outfit, lines, (9, 18), 61000, DAYP)
for role, outfit, lines in EVE: crowd(role, outfit, lines, (18, 24), 62000, EVEP)
# ---- save
WJ["rows"] = ["".join(r) for r in rows]
save("data/world.json", WJ); save("data/platinum.json", PJ); save("data/npcs.json", NJ); save("data/businesses.json", BZ); save("data/items.json", IJ); save("data/wardrobe.json", WD); save("data/land.json", LJ)
txt = (R / "data/sprites.json").read_text(); a = txt.index('\n "people": '); b = txt.index('\n "mobs": ')
(R / "data/sprites.json").write_text(txt[:a] + '\n "people": ' + json.dumps(SP["people"], indent=1, ensure_ascii=False).replace("\n", "\n ") + "," + txt[b:])
print("buildings", len(ROWA) + len(ROWB), "homes", len(PLOTS), "crowd", len(DAY) + len(EVE))
