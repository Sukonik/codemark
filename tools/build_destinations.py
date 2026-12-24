#!/usr/bin/env python3
"""v0.40.9.1 Travel Destinations (DRAFT, with Jon Saphir's influence): useful buildings instead of empty "Draft" halls.
Run LAST in the world builder chain (after build_estate_props.py). Idempotent.
 1. Cleans player-facing text: no "(DRAFT)" in names or "DRAFT." in lines, no raw "{unit}", and object labels ("Crate stack", "Shuttered house") stop pretending to be people.
 2. Converts a first batch of do-nothing halls into hotels, restaurants, entertainment venues, hot spring baths and merchant residences. They are plain shops in
    data/businesses.json (sells, rooms), so they use the existing Trade and Rooms sheet. No new behaviour, no new save state.
Foods are regional and come from items that already exist. Interiors with staff inside are a later slice (v0.40.9.3 and .4)."""
import json, pathlib, re
R = pathlib.Path(__file__).resolve().parent.parent
rd = lambda p: json.loads((R / p).read_text()); wr = lambda p, o: (R / p).write_text(json.dumps(o, indent=1, ensure_ascii=False) + "\n")
W = rd("data/world.json"); BZ = rd("data/businesses.json"); IT = {i["id"]: i for i in rd("data/items.json")["items"]}
B = {b["id"]: b for b in W["buildings"]}
OBJECT_KEEPERS = {"Crate stack", "Shuttered house", "A weathered signpost", "Harbor ledger", "Market board", "Brass plaque", "Tea tray", "Garden sign", "Guild notice", "Temple bell", "Spa menu", "Retreat sign", "Rebel workshop", "Rebel store"}
clean = lambda s: re.sub(r"\s*\(DRAFT\)", "", re.sub(r"\s*\bDRAFT\.?", "", s)).replace("{unit}", "baskets").strip() if isinstance(s, str) else s
for b in W["buildings"]:
    b["name"] = clean(b["name"])
    if b.get("keeper"): b["keeper"] = b["name"] if b["keeper"] in OBJECT_KEEPERS else clean(b["keeper"])
    if b.get("lines"): b["lines"] = [clean(l) for l in b["lines"]]
    if b.get("openLines"): b["openLines"] = [clean(l) for l in b["openLines"]]
# regional foods: first match on the place the building stands in
FOODS = [(("Voltgard",), ["bean_chili", "garlic_bread", "ale"]), (("Yuhold", "Hammerdeep"), ["miners_stew", "roast_venison", "ale"]),
 (("Maravel", "Bodu Cay", "Raa"), ["fish_curry", "black_tea", "coconut"]), (("Lienhoa", "Nanhai"), ["noodle_soup", "green_tea", "rice_ball"]),
 (("Tidegate", "Tirtana", "Coral"), ["nasi_goreng", "teh_manis", "satay_skewer"]), (("Kawayan", "Lumot", "Merienda"), ["adobo", "halo_halo", "kapeng_barako"]),
 (("Redshore", "Bluepier", "Ironbark", "Wattle"), ["shashlik", "honey_tea", "smoked_meat"]), (("Sunmere",), ["fruit_plate", "honey_cake", "hibiscus_tea"]),
 (("Teahaven",), ["genmaicha", "tea_mochi", "rice_ball"]), (("Hawkfall", "Foxhollow"), ["hunters_pie", "honey_tea", "roast_venison"]),
 (("Longwater", "Twinwake", "Whisper", "Discovery", "Lantern", "Crimson"), ["lotus_tea", "rice_ball", "tea_mochi"]), (("Applewick",), ["apple_tart", "hard_cider", "bread"])]
DEFAULT = ["bread", "veggie_soup", "apple_tart"]
places = [p for p in W["places"] if "rect" in p and (p["rect"][2] - p["rect"][0]) * (p["rect"][3] - p["rect"][1]) < 30000]
def place(b):
    best = None
    for p in places:
        x0, y0, x1, y1 = p["rect"]
        if x0 <= b["x"] <= x1 and y0 <= b["y"] <= y1 and (best is None or (x1 - x0) * (y1 - y0) < best[0]): best = ((x1 - x0) * (y1 - y0), p["name"])
    return best[1] if best else ""
def foods(b, n=3):
    pl = place(b); pick = next((f for keys, f in FOODS if any(k in pl for k in keys)), DEFAULT)
    return [{"id": "buy_" + i, "name": IT[i]["name"], "price": max(3, round(IT[i].get("value", 8) * 1.4)), "give": {i: 1}} for i in pick[:n] if i in IT]
ROOMS = {
 "hotel": lambda fee: [{"id": "rest", "name": "A chair by the fire", "kind": "rest", "fee": 3, "blurb": "Rest an hour and heal fully."}, {"id": "night", "name": "A room upstairs", "kind": "night", "fee": fee, "after": 18, "blurb": "Sleep until 6 am. Open after 6 pm."}],
 "residence": lambda fee: [{"id": "night", "name": "The guest room", "kind": "night", "fee": fee, "after": 18, "blurb": "A made bed and a quiet house. Sleep until 6 am. Open after 6 pm."}],
 "venue": lambda fee: [{"id": "show", "name": "A seat for the show", "kind": "rest", "fee": fee, "blurb": "Enjoy the performance. Rest an hour and heal fully."}],
 "bath": lambda fee: [{"id": "bath", "name": "The hot spring", "kind": "bath", "fee": fee, "blurb": "Soak and recover. Restores mana."}]}
GREET = {"hotel": "Come in out of the road. There is food on the table and a bed upstairs.", "restaurant": "Sit anywhere. The kitchen is warm and the plates are full.",
 "venue": "The show is about to begin. Find a seat.", "bath": "The water is hot and the towels are clean. Take your time.", "residence": "Guests are always welcome. Eat, rest, and tell me where you have been."}
CONVERT = {  # id: (type, room fee)
 "slag_tap": ("hotel", 10), "mountain_lodge": ("hotel", 10), "cs_pos_jaga": ("hotel", 10), "yh_harbor_lodge": ("hotel", 10), "hawk_perch_house": ("hotel", 10), "coral_hut": ("hotel", 10),
 "nh_house1": ("residence", 10), "nh_house2": ("residence", 10), "nh_house3": ("residence", 10), "kw_balay": ("residence", 10),
 "cider_house": ("restaurant", 0), "flintbraid_oven": ("restaurant", 0), "nh_tea": ("restaurant", 0), "jh_teahouse": ("restaurant", 0),
 "brisa_stage": ("venue", 5), "lh_puppet_theatre": ("venue", 5), "cs_gamelan_bowl": ("venue", 6), "lm_organ": ("venue", 5), "vg_puppets": ("venue", 5), "vg_techno": ("venue", 6), "arsenale_arena": ("venue", 6),
 "nh_spa": ("bath", 8), "jh_onsen": ("bath", 8)}
SERVANTS = {"nh_house1": "The house steward", "nh_house2": "The house steward", "nh_house3": "The house steward", "jh_teahouse": "The tea keeper", "jh_onsen": "The spring keeper"}
done = 0
for bid, (kind, fee) in CONVERT.items():
    b = B.get(bid)
    if not b: continue
    keeper = SERVANTS.get(bid) or (b["keeper"] if b.get("keeper") and b["keeper"] != b["name"] else "The keeper")
    cfg = {"keeper": keeper, "greeting": GREET[kind], "buys": [], "sells": foods(b, 3 if kind in ("restaurant", "hotel", "residence") else 2), "destination": kind, "proposed": True}
    if kind != "restaurant": cfg["rooms"] = ROOMS[kind](fee)
    if kind == "bath": cfg["sells"] = []
    b["kind"] = "shop"; BZ["shops"][bid] = cfg; b["destination"] = kind; done += 1
for f in ("data/npcs.json", "data/quests.json"):
    t = (R / f).read_text()
    if "{unit}" in t: (R / f).write_text(t.replace("{unit}", "baskets"))
wr("data/world.json", W); wr("data/businesses.json", BZ)
from collections import Counter
print("Destinations built:", dict(Counter(v[0] for v in CONVERT.values())), "converted", done)
