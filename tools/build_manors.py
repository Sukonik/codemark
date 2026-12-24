#!/usr/bin/env python3
"""v0.39.1+ Established manors (DRAFT). Idempotent. Run AFTER tools/build_sunmere.py (and later tools/build_jade_countryside.py).
For every manor site in data/heartland.json that has an entry in MANORS: the farmhouse (a shop with rooms), a storehouse, a business (a venture on the brewery rules,
with a choice of crops and 2-5 field hands who stay on), the retiring owner standing outside doing a chore, the field hands working the rows, and registry entries.
Prices run 5000 to 8000 gold by size. Every person is proposed (proposed: true) and every line is DRAFT. Player text: conversational, no em dashes."""
import json, pathlib, random, sys, math
R = pathlib.Path(__file__).resolve().parent.parent; sys.path.insert(0, str(R / "tools"))
from heartland_lib import Grid
def load(p): return json.loads((R / p).read_text())
def save(p, o, ind=1): (R / p).write_text(json.dumps(o, indent=ind, ensure_ascii=False) + "\n")
def upsert(lst, o, key="id"):
    for i, x in enumerate(lst):
        if x.get(key) == o[key]: lst[i] = o; return
    lst.append(o)
src = (R / "tools" / "build_anvil_plaza.py").read_text().split("# id, name, role, homeland")[0]
ns = {"__file__": str(R / "tools" / "build_anvil_plaza.py")}; exec(compile(src, "ap_head", "exec"), ns); rec, look = ns["rec"], ns["look"]
W = load("data/world.json"); g = Grid(W); HL = load("data/heartland.json")
IT = load("data/items.json"); BZ = load("data/businesses.json"); VN = load("data/ventures.json"); NJ = load("data/npcs.json"); SJ = load("data/sprites.json"); CH = load("docs/lore/characters.json")
# ---- new crop items (values are balance placeholders) ----
NEW = [("cabbage", "Cabbage", 4, "#a8d070", "leaf"), ("soybeans", "Soybeans", 3, "#c8b060", "pile"), ("long_beans", "Long beans", 4, "#5a9a3a", "leaf"), ("passion_fruit", "Passion fruit", 8, "#7a3a8a", "pile"),
       ("mandarin", "Mandarins", 6, "#f0902a", "pile"), ("asian_pear", "Asian pears", 7, "#d8c860", "pile"), ("hibiscus", "Hibiscus flowers", 5, "#c82a4a", "leaf"),
       ("beeswax", "Beeswax", 7, "#e8d070", "pile"), ("floral_honey", "Floral honey", 15, "#e8a830", "jar"), ("hibiscus_honey", "Hibiscus honey", 16, "#c85a4a", "jar"), ("tropical_blossom_honey", "Tropical blossom honey", 18, "#f0b020", "jar"), ("butter", "Butter", 10, "#f0e080", "jar"), ("premium_milk", "Premium highland milk", 9, "#f4f4ec", "bottle")]
ids = {i["id"] for i in IT["items"]}
for iid, name, val, col, ic in NEW:
    if iid not in ids: IT["items"].append({"id": iid, "name": name, "value": val, "color": col, "icon": ic, "cat": "crop", "blurb": f"{name}, grown on the estates of Kingdom 8. DRAFT."})
for i in IT["items"]:
    if i["id"] in ("pineapple", "passion_fruit", "mandarin", "asian_pear", "kiwi", "hibiscus"): i["fruit"] = True   # v0.39.6: the fruit that bees pollinate
val = {i["id"]: i["value"] for i in IT["items"]}
M = {  # site id: owner, hands, look, roof, crops (first is the default), activity, theme words
 "golden_pineapple": dict(owner=("Kaimana Reyes-Hale", "female", 66), look="walawwa", roof="#c8902a", crops=["pineapple", "passion_fruit", "long_beans"], act="counts the pineapples", theme="pineapple rows", place="Sunmere Isle"),
 "passion_valley": dict(owner=("Dalu Okpara-Wen", "male", 61), look="joglo", roof="#7a3a8a", crops=["passion_fruit", "kiwi", "pineapple"], act="ties up the passion vines", theme="passion vines", place="Sunmere Isle"),
 "crimson_hibiscus": dict(owner=("Lehua Quan", "female", 58), look="ochre", roof="#c82a4a", crops=["hibiscus", "green_tea"], act="picks hibiscus blooms", theme="hibiscus hedges", place="Sunmere Isle"),
 "jadeleaf": dict(owner=("Master Liang Tao", "male", 71), look="sukiya", roof="#3a7a5a", crops=["green_tea", "bamboo"], act="inspects the tea leaves", theme="tea terraces", place="Kingdom 8"),
 "silver_blossom": dict(owner=("Madame Ilse Quan", "female", 62), look="teahouse", roof="#b8b8d0", crops=["asian_pear", "kiwi", "mandarin"], act="prunes a pear tree", theme="blossom orchards", place="Kingdom 8"),
 "golden_harvest": dict(owner=("Dowager Suyin Hale", "female", 64), look="longhouse", roof="#c8a030", crops=["rice", "cabbage", "soybeans"], act="walks the paddy edges", theme="rice paddies", place="Kingdom 8"),
 "emerald_fields": dict(owner=("Old Teo Abara", "male", 68), look="shoin", roof="#3a8a4a", crops=["soybeans", "long_beans", "cabbage"], act="ties up the bean poles", theme="bean fields", place="Kingdom 8"),
 "imperial_rice_winery": dict(kind="winery", price=7200, owner=("Elder Takumi Reyes", "male", 74), look="sakagura", roof="#c8b078", act="tastes the new rice wine", theme="rice cellars", place="Kingdom 8", wines=[("golden_rice_wine", "Golden Rice Wine", {"rice": 3}, "#e8c860"), ("imperial_reserve", "Imperial Reserve", {"rice": 7}, "#c89030")]),
 "silver_orchard_winery": dict(kind="winery", price=7800, owner=("Madame Calla Brightwater", "female", 66), look="machiya", roof="#9aa8c0", act="checks the pear barrels", theme="orchard casks", place="Kingdom 8", wines=[("asian_pear_wine", "Asian Pear Wine", {"asian_pear": 3}, "#d8d890"), ("mandarin_blossom_wine", "Mandarin Blossom Wine", {"mandarin": 3}, "#f0a040")]),
 "sunset_winery": dict(kind="winery", price=8400, owner=("Captain Raul Pemberton", "male", 63), look="stilt", roof="#e0703a", act="watches the sunset barrels", theme="sunset terraces", place="Sunmere Isle", wines=[("pineapple_wine", "Pineapple Wine", {"pineapple": 3}, "#f0d040"), ("tropical_gold_reserve", "Tropical Gold Reserve", {"pineapple": 4, "passion_fruit": 3}, "#e8a820")]),
 "crimson_flower_winery": dict(kind="winery", price=8800, owner=("Dame Hibiki Alvarado", "female", 60), look="lotus", roof="#b82a4a", act="arranges hibiscus petals", theme="flower presses", place="Sunmere Isle", wines=[("passion_fruit_wine", "Passion Fruit Wine", {"passion_fruit": 3}, "#a04a9a"), ("hibiscus_reserve", "Hibiscus Reserve", {"hibiscus": 5}, "#c82a4a")]),
 "golden_blossom_apiary": dict(kind="apiary", price=5000, owner=("Auntie Fenmei Rook", "female", 67), look="lodge", roof="#d8a830", crops=["floral_honey", "honey", "beeswax"], act="smokes the hives", theme="blossom hives", place="Kingdom 8", pollinates=["silver_blossom"]),
 "tropical_honey": dict(kind="apiary", price=5400, owner=("Uncle Maka Dellacroix", "male", 64), look="walawwa", roof="#c88a28", crops=["hibiscus_honey", "tropical_blossom_honey", "beeswax"], act="checks the hibiscus hives", theme="tropical hives", place="Sunmere Isle", pollinates=["passion_valley", "mandarin_coast", "crimson_hibiscus", "golden_pineapple"]),
 "green_valley_ranch": dict(kind="ranch", price=7200, owner=("Rancher Gudrun Alder", "female", 65), look="longhouse", roof="#5a8a4a", crops=["milk", "cheese", "butter"], act="brushes a calf", theme="green pastures", place="Kingdom 8"),
 "highland_cattle": dict(kind="ranch", price=7600, owner=("Old Hamish Strand", "male", 70), look="lodge", roof="#7a6a4a", crops=["premium_milk", "butter", "cheese"], act="counts the herd", theme="highland pastures", place="Sunmere Isle"),
 "mandarin_coast": dict(owner=("Bao Tideman", "male", 69), look="shoin", roof="#e07a2a", crops=["mandarin", "passion_fruit", "asian_pear"], act="sorts mandarins", theme="mandarin terraces", place="Sunmere Isle"),
}
FIRST = ["Anahi", "Tomas", "Wen", "Kofi", "Maile", "Ravi", "Suki", "Dao", "Lina", "Hoku", "Mirai", "Joss", "Pia", "Teo", "Nami", "Oren", "Zuri", "Kalani", "Bree", "Ilan", "Yara", "Ming", "Soa", "Tavi", "Elio", "Noa", "Ryo", "Fen", "Isa", "Kito"]
LAST = ["Marsh", "Tidewater", "Loomis", "Pell", "Anwar", "Delacroix", "Wu", "Fairweather", "Okoye", "Sato", "Bellamy", "Rook", "Tanaka", "Quill", "Moreau", "Haru", "Lindqvist", "Abara", "Ferreira", "Khan"]
ROLE = {"manor": "Field hand", "winery": "Cellar hand", "apiary": "Beekeeper", "ranch": "Ranch hand"}
WACT = ["rolls a barrel", "tastes a cask", "checks the bungs", "polishes bottles", "hauls crates", "stirs the must", "labels a case", "sweeps the cellar"]
BACT = ["tends a hive", "smokes the frames", "checks the comb", "fills the jars", "carries a super"]
RACT = ["brushes a calf", "forks hay", "mends the fence", "milks a cow", "feeds the herd"]
HACT = ["weeds a row", "carries a basket", "checks the leaves", "waters the beds", "ties the stakes", "hums to the crops", "sharpens a hoe", "stacks crates"]
rng = random.Random(391)
def hand_look(gender):
    return look(gender, rng.choice(["lean", "athletic", "stocky"]), rng.choice(["short", "braid", "bun", "ponytail", "bob"] if gender == "female" else ["short", "buzz", "slick", "swept"]), rng.choice(["hat", "headwrap", "hat", "none"]), rng.choice(["round", "kind", "soft", "mature"] if gender == "female" else ["round", "kind", "mature", "angular"]), rng.choice(["smile", "calm", "warm", "shy"]),
                rng.choice(["apron", "leather", "dress"] if gender == "female" else ["apron", "leather", "coat"]), rng.choice(["basket", "herb", "satchel", "ladle"]), "none", rng.choice(["grounded", "forward lean"]), rng.choice(["scarf", "sash"]),
                rng.choice(["#4a8a4a", "#8a6a3a", "#3a7a8a", "#a85a3a"]), "#e8d098", "#1a1418", rng.choice(["#7a4a2e", "#c89068", "#a87848", "#d8a878"]), rng.choice(["#1a1410", "#3a2a1a", "#6a6a6a"]), "#3a2418")
used = set(); people = []
def free_tile(rect, tiles, avoid):
    x0, y0, x1, y1 = rect
    for _ in range(1500):
        x, y = rng.randint(x0, x1), rng.randint(y0, y1)
        if g.get(x, y) in tiles and all(math.hypot(x - a, y - b) >= 3.6 for a, b in avoid): return (x, y)
    return None
W["buildings"] = [b for b in W["buildings"] if not b["id"].startswith("mn_") and not b["id"].startswith("ms_")]
for site in HL["sites"]:
    sid = site["id"]
    if sid not in M or site["kind"] not in ("manor", "winery", "apiary", "ranch"): continue
    rng.seed("manor-" + sid)                                       # each estate has its own stable cast
    m = M[sid]; x, y, w, h = site["rect"]; name = site["name"]; hands = site["hands"]; wine = m.get("kind") == "winery"; kind = m.get("kind", "manor"); unit, unit1 = {"apiary": ("jars", "jar"), "ranch": ("pails", "pail")}.get(kind, ("baskets", "basket"))
    if kind in ("apiary", "ranch"): site["price"] = m["price"]
    if wine: m["crops"] = list(dict.fromkeys(k for wn in m["wines"] for k in wn[2])); site["price"] = m["price"]
    price = site["price"]; crop0 = m["crops"][0]
    shop = "mn_" + sid; bx, by, bw, bh = x + 2, y + 3, 8, 5
    for j in range(by, by + bh):
        for i in range(bx, bx + bw): g.put(i, j, "%")
    door = [bx + bw // 2, by + bh]; assert g.get(*door) in ".:", (sid, g.get(*door))
    W["buildings"].append({"id": shop, "name": name + " Farmhouse", "kind": "shop", "look": m["look"], "x": bx, "y": by, "w": bw, "h": bh, "roof": m["roof"], "door": door, "keeper": m["owner"][0]})
    sx, sy = x + 12, y + 4
    for j in range(sy, sy + 3):
        for i in range(sx, sx + 5): g.put(i, j, "%")
    W["buildings"].append({"id": "ms_" + sid, "name": name + (" Cellar" if wine else " Honey House" if kind == "apiary" else " Dairy" if kind == "ranch" else " Storehouse"), "kind": "hall", "look": "leanto", "x": sx, "y": sy, "w": 5, "h": 3, "roof": "#8a6a3a", "door": [sx + 2, sy + 3], "keeper": "Crate stack",
        "lines": [f"Sacks, crates and {unit} of {', '.join(IT_N.lower() for IT_N in [next(i['name'] for i in IT['items'] if i['id'] == c) for c in m['crops']])}, stacked to the beams.", "A tally board by the door has a tidy column for every harvest this year.", f"The hands of {name} keep this place swept, and it shows."]})
    # the business: a venture on the brewery rules; output is set so a full crew pays the deed back in about 55 days (after wages)
    mult = 1 + 0.10 * hands; target = price / (50 if wine else 55) + hands * 6; choices = []
    if wine:   # a winery turns what the farms grow into wine; the wine's price is set so a full cellar pays the deed back in about 50 days (ingredients bought, wages paid)
        for wid, wname, needs, wcol in m["wines"]:
            cost = sum(val[k] * n for k, n in needs.items()); wv = math.ceil((target + 8 * cost) / (8 * mult)); val[wid] = wv
            if wid not in {i["id"] for i in IT["items"]}: IT["items"].append({"id": wid, "name": wname, "value": wv, "color": wcol, "icon": "bottle", "cat": "drink", "use": {"heal": 10, "label": "Drink"}, "blurb": f"{wname}, from {name}. A regional wine of Kingdom 8. DRAFT."})
            else: next(i for i in IT["items"] if i["id"] == wid)["value"] = wv
            choices.append({"id": wid, "label": wname, "needs": dict(needs), "makes": {wid: 1}})
        first = choices[0]; est = round(8 * val[first["makes"] and list(first["makes"])[0]] * mult - 8 * sum(val[k] * n for k, n in first["needs"].items()) - hands * 6)
    else:
        for c in m["crops"]:
            per = max(1, math.ceil(target / (8 * mult * val[c]))); choices.append({"id": c, "label": next(i["name"] for i in IT["items"] if i["id"] == c), "needs": {}, "makes": {c: per}})
        first = choices[0]; est = round(8 * first["makes"][crop0] * val[crop0] * mult - hands * 6)
    out0 = list(first["makes"])[0]
    V = {"id": sid, "name": name, "skill": "brewing" if wine else "farming", "seller": m["owner"][0], "deed": {"shop": shop, "cost": price}, "choices": choices, "needs": first["needs"], "makes": first["makes"], "minutes": 120, "capacity": first["makes"][out0] * 12, "xp": 6, "handXp": 14,
         "fieldHands": hands, "handWage": 6, "estDaily": est, "manager": {"cost": 300, "cutPct": 10, "batchesPerDay": 8}, "staff": {"cost": 60, "max": hands + 2, "bonusPct": 10},
         "pollinates": m.get("pollinates", []), "upgrades": [{"id": "oven", "name": "Second cask room" if wine else "Second hive yard" if kind == "apiary" else "Second herd" if kind == "ranch" else "Second harvest", "cost": 1000 if wine else 900, "desc": "Twice the casks a day." if wine else "Twice the honey a day: more hives in a second yard." if kind == "apiary" else "A second herd: twice the output a day." if kind == "ranch" else "A second planting cycle: twice the harvests a day."}],
         "blurb": (f"A regional winery on {m['place']}. The owner is ready to retire and the {hands} cellar hands stay on. Makes {', '.join(c['label'] for c in choices)} from the harvests of the estates (send a farm's harvest here, or let a managed farm supply it at dawn)." if wine else f"An established estate on {m['place']}. The owner is ready to retire and the {hands} field hands stay on. Fields of {', '.join(c['label'].lower() for c in choices)}.")}
    upsert(VN["ventures"], V)
    buys = sorted(set(m["crops"]) | {"honey", "logs", "grain"}); sells = [{"id": "buy_" + c, "name": next(i["name"] for i in IT["items"] if i["id"] == c), "price": val[c] * 2, "give": {c: 1}} for c in m["crops"]]
    if wine: sells = [{"id": "buy_" + wid, "name": wname, "price": val[wid] * 2, "give": {wid: 1}} for wid, wname, _, _ in m["wines"]] + sells[:1]
    BZ["shops"][shop] = {"keeper": m["owner"][0], "greeting": f"Welcome to {name}. " + ("Taste first, buy second, and mind the barrels." if wine else "Mind the dog, and take your boots off for the beds."), "buys": buys, "sells": sells,
        "rooms": [{"id": "rest", "name": "A cot on the veranda", "kind": "rest", "fee": 4, "freeWith": sid, "blurb": "Rest an hour and heal fully. Free for the owner."},
                  {"id": "night", "name": "The farmhouse bed", "kind": "night", "fee": 10, "after": 18, "freeWith": sid, "manaFull": True, "blurb": "Sleep until 6 am, heal fully and wake with your mana restored. Free for the owner. Open after 6 pm."}]}
    # the owner outside, then the field hands in the rows
    oname, og, oage = m["owner"]; pid = "mo_" + sid
    ox, oy = door[0] + 2, door[1] + 1
    while g.get(ox, oy) not in ".:": oy += 1
    L = hand_look(og); L["primary"] = m["roof"]
    crops_txt = ", ".join(c["label"].lower() for c in choices)
    ln = [f"{oname}. Forty years I have worked these {m['theme']}. The ground and I have an understanding, and it is mostly my knees that pay for it.",
          "I am not tired of the work. I am tired of the stairs. There is a difference, and my doctor does not accept it.", f"The {hands} hands know the fields better than I do now. Whoever takes over would be wise to listen to them."]
    npc = {"id": pid, "name": oname, "x": ox, "y": oy, "cloak": L["primary"], "skin": L["skin"], "role": f"Owner of {name}", "where": m["place"], "lines": ln, "proposed": True, "still": True, "act": m["act"],
           "manor": sid, "pitch": [ln[0], f"I am ready to retire, and I would like the place to go to someone who will keep the {hands} hands on. They stay either way. That is the one thing I will not bargain about."],
           "workers": [f"There are {hands} of them, and each one has a row they would defend with their life. They stay on whoever owns the estate.", "They are paid out of the sales, a fair wage, and they get the harvest feast. Treat them well and you will never hear a word of complaint."],
           "later": "Of course. I will be here, doing the same chore I have done every morning for forty years.",
           "sold": [f"Then it is yours. The keys are on the hook by the door, and the {hands} hands are in the fields.", "I will not go far. I will sit in the shade over there and criticise your pruning. Come and tell me how it is going.", "Thank you. Truly."],
           "retired": [f"I sit and watch the {m['theme']} grow. It is much more pleasant than the work.", "Your pruning is fine. A little more to the left. No, the other left.", "Some mornings I wander back to the farmhouse and forget it is not mine. The hands pretend not to notice."],
           "bio": f"Owner of {name}, ready to retire. PROPOSED character, DRAFT lines.", "likes": ["green_tea"], "tags": "original fantasy RPG Kingdom 8 character"}
    # v0.39.4 the Retirement Update: where they sit once retired, where they stroll on visit days, what they say, and The Last Harvest
    def open_near(cx, cy):
        for rr in range(0, 7):
            for dy in range(-rr, rr + 1):
                for dx in range(-rr, rr + 1):
                    if g.get(cx + dx, cy + dy) == "." and all(g.get(cx + dx + i, cy + dy + j) in ".,:τρ" for i in (-1, 0, 1) for j in (-1, 0, 1)): return [cx + dx, cy + dy]
        return [cx, cy]
    crop0n = next(i["name"] for i in IT["items"] if i["id"] == crop0).lower(); first = oname.split()[0] if not oname.split()[0] in ("Master", "Madame", "Dowager", "Old") else oname.split()[1]
    npc.update({"retireSpot": open_near(door[0] + 5, door[1] + 1), "visitSpot": open_near(sx + 2, sy + 4), "retiredAct": "sips tea on the bench",
        "tea": [f"{first} pours two cups. 'Sit. The farm runs fine without us for an hour.'", f"You talk about the {m['theme']}, the weather and nothing important. The tea goes cold and neither of you minds."],
        "tips": [f"A good {crop0n} year starts in the soil, not the calendar. Ask the hands which row is sulking.", "Pay the hands on time and on good days, a little early. Nothing grows faster than loyalty.", "Do not sell the whole crop on the first day of a rumor. Sell the second day, when everyone has calmed down."],
        "family": [f"{first} sets the cup down. 'I never had many visitors, before you.'", "'This farm kept me company for forty years. Now you do. If you will have an old farmer for family, I would be glad.'", "They squeeze your hand. 'Come by whenever. The bench is yours too.'"],
        "gifts": {"3": f"{first} presses a {unit1} of {crop0n} into your hands. 'From the best row. Do not tell the hands.'", "7": f"{first} slips you a small purse. 'A retirement gift is supposed to go the other way, but I insist.'", "12": f"{first} says quietly, 'The hands tell me the {m['theme']} look better than they have in years. Your estate earns a little extra, now: that is my blessing.'"}})
    lh = "last_harvest_" + sid
    npc["quest"] = lh
    npc["stages"] = [{"if": [], "unless": ["lhDone_" + sid], "atQuest": [lh, 1], "has": {crop0: 6}, "take": {crop0: 6}, "set": ["lhDone_" + sid], "toast": "The last harvest", "log": f"Helped {oname} bring in a last harvest",
        "lines": [f"Six {unit} of {crop0n}, and still warm from the sun. {first} turns one over in their hands. 'That is a good harvest. Thank you for letting an old farmer have one more.'", f"'I knew I could not leave the place on a poor note. If you buy {name}, I will take ten percent off the price. It is the least I can do.'"]}]
    QZ = load("data/quests.json")
    quest = {"id": lh, "title": f"The Last Harvest: {name}", "giver": pid, "kind": "chain", "appearsWhen": [{"type": "flag", "id": "lhOpen_" + sid}], "hint": f"{oname} would like one last harvest before retiring from {name}. Optional: it takes ten percent off the price.",
        "done": [[oname, "A good last harvest. The estate is in good hands, whoever buys it. If it is you, it comes cheaper."]], "reward": {"gold": 120, "flags": {"lastHarvest_" + sid: True}},
        "steps": [{"text": f"Hear {oname} out about one last harvest.", "dialog": [[oname, f"Every year I bring in the {m['theme']} and every year I think it is the last. This time it really is. I would like to do it properly."], [oname, f"Bring me six {unit} of {crop0n} and I will call it a harvest. Buy them at the farmhouse shop or the market, I will not ask where they came from."]]},
                  {"text": f"Bring {oname} six {crop0n} for the last harvest.", "wait": {"flag": "lhDone_" + sid}, "mapTargets": [{"npc": pid}], "again": [[oname, f"Six {unit} of {crop0n}. The farmhouse shop sells them if the fields cannot spare any."]]}]}
    QZ["quests"] = [x for x in QZ["quests"] if x["id"] != lh] + [quest]; save("data/quests.json", QZ)
    upsert(NJ["npcs"], npc); r = rec(pid, oname, oage, 52000 + len(people), L); r["kingdom"] = "Kingdom 8 (" + m["place"] + ")"; r["variant"] = "exp1_manor_" + pid; r["species"] = "human"; SJ["people"][pid] = r
    people.append((oname, f"Owner of {name}, age {oage}.", m["place"], L))
    avoid = [(ox, oy), tuple(door), (sx + 2, sy + 3)]; fx0 = x + w // 2 + 2
    for k in range(hands):
        hg = rng.choice(["female", "male"]); hn = f"{rng.choice(FIRST)} {rng.choice(LAST)}"
        while hn in used: hn = f"{rng.choice(FIRST)} {rng.choice(LAST)}"
        used.add(hn); hid = f"mh_{sid}_{k + 1}"; t = free_tile((fx0, y + 2, x + w - 2, y + h - 3), "τρ.", avoid) or (fx0, y + 2 + k); avoid.append(t)
        HL_ = hand_look(hg); act = (WACT if wine else BACT if kind == 'apiary' else RACT if kind == 'ranch' else HACT)[(k + len(sid)) % 5]
        hl = [f"{hn}, field hand. {crops_txt.split(',')[0].capitalize()} are mine this season. Ask me anything about the soil, and then ask me again, because I like explaining it.",
              f"Whoever owns {name}, I am staying. The rows know my hands. {'The new owner has been fair so far.' if False else 'That is the arrangement.'}", "The best part of the day is the hour before the sun is high, when everything smells of green."]
        upsert(NJ["npcs"], {"id": hid, "name": hn, "x": t[0], "y": t[1], "cloak": HL_["primary"], "skin": HL_["skin"], "role": (ROLE[kind] + " at ") + name, "where": m["place"], "lines": hl, "proposed": True, "still": True, "act": act, "hand": sid,
                            "bio": (ROLE[kind] + " at ") + name + ". PROPOSED character, DRAFT lines.", "likes": ["green_tea"], "tags": "original fantasy RPG Kingdom 8 character"})
        rr = rec(hid, hn, 24 + (k * 7 + len(sid)) % 30, 53000 + len(people), HL_); rr["kingdom"] = "Kingdom 8 (" + m["place"] + ")"; rr["variant"] = "exp1_manor_" + hid; rr["species"] = "human"; SJ["people"][hid] = rr
        people.append((hn, (ROLE[kind] + " at ") + name + ".", m["place"], HL_))
g.save(); W = g.W
save("data/world.json", W); save("data/heartland.json", HL); save("data/items.json", IT); save("data/businesses.json", BZ); save("data/ventures.json", VN); save("data/npcs.json", NJ); save("data/sprites.json", SJ)
grp = CH["people"].setdefault("Kingdom 8: estates (proposed)", [])
for nm, who, place, L in people:
    upsert(grp, {"name": nm, "where": place, "who": who, "unique": "Works on an established estate in Kingdom 8's countryside.", "design": {"appearance": f"{L['hairstyle'].capitalize()} hair, {L['outfit']}, {L['prop']}.", "signature": L["prop"], "hook": "An estate that changes owners and keeps its people."}, "setting": "Kingdom 8", "kingdom": "Kingdom 8", "design_status": "draft", "proposed": True}, key="name")
save("docs/lore/characters.json", CH, 2)
print("Manors built:", len([s for s in HL["sites"] if s["id"] in M]), "estates,", len(people), "people")
