#!/usr/bin/env python3
"""v0.42.2 Clothing stores and swim shops (DRAFT). Run AFTER build_variants.py. Idempotent.
Every kingdom hub gets a clothing store and a swim shop (Kingdoms 1 to 8, Dragon's Reach and the Kingdom of Wisdom, plus Saltby and Cairn on the frontier). Each hub's shops carry the regular
outfits, a regional special that is sold only there, and a deal (a bundle or a discount). New buildings go into free ground inside the town, never over roads, trees, doors, chests or people.
Player text: no em dashes. Everything is DRAFT until Nate reviews it."""
import json, pathlib
R = pathlib.Path(__file__).resolve().parent.parent
load = lambda p: json.loads((R / p).read_text()); save = lambda p, o, ind=1: (R / p).write_text(json.dumps(o, indent=ind, ensure_ascii=False) + "\n")
W = load("data/world.json"); WD = load("data/wardrobe.json"); IJ = load("data/items.json"); BZ = load("data/businesses.json"); NJ = load("data/npcs.json"); LAND = load("data/land.json").get("plots", [])
# ---- new styles (regional specials) ----
NEW = [  # id, set, name, gender, price, blurb, only-sold-at hub
 ("casual_neon", "casual", "Neon trim jacket", "any", 95, "A dark tech jacket with glowing trim, from Voltgard's light shops.", "voltgard"),
 ("casual_forge", "casual", "Forge apron look", "any", 70, "A tee, jeans and a leather smith's apron, from Yuhold.", "yuhold"),
 ("formal_tabard", "formal", "Knight's tabard", "any", 160, "A crested tabard over steel gray, the formal wear of Aldermark.", "kingsreach"),
 ("formal_scholar", "formal", "Arcanum scholar robe", "any", 150, "A layered scholar's robe with a gold sash, from Lyceria.", "lyceria"),
 ("formal_jade", "formal", "Jade court dress", "any", 170, "A high-collar jade jacket-dress with frog buttons, from the Jade shops.", "nanhai"),
 ("formal_cloak", "formal", "Court cloak", "any", 200, "Court formal wear with a long cloak, from Oriomark.", "bluepier"),
 ("night_silk", "night", "Swamp-silk robe", "any", 90, "A long soft robe in pale swamp silk, from Shademere.", "lumot"),
 ("swim_pearl", "swim", "Pearl sarong set", "female", 70, "A halter set with a pearl-trimmed sarong, from Thalassor.", "tirtana"),
 ("swim_pearlshorts", "swim", "Pearl-trim trunks", "male", 55, "Trunks with a row of tiny pearls, from Thalassor.", "tirtana"),
 ("swim_drake", "swim", "Drake-scale suit", "female", 75, "A racerback suit with a scale pattern, from Dragon's Reach.", "dr_tangelo"),
 ("swim_drakeshorts", "swim", "Drake-scale jammers", "male", 60, "Jammers with a scale pattern, from Dragon's Reach.", "dr_tangelo"),
 ("swim_wrap", "swim", "Open robe cover-up", "any", 60, "A light open robe over trunks, from the Kingdom of Wisdom.", "ws_city"),
]
for sid, st, name, g, pr, bl, hub in NEW:
    if not any(x["id"] == sid for x in WD["styles"]):
        WD["styles"].insert(next(i for i, x in enumerate(WD["styles"]) if x["id"] == "night_sleep"), {"id": sid, "set": st, "name": name, "outfit": sid, "gender": g, "item": "wd_" + sid, "price": pr, "blurb": bl, "only": hub})
    if not any(i["id"] == "wd_" + sid for i in IJ["items"]): IJ["items"].append({"id": "wd_" + sid, "name": name, "value": 0, "color": "#5ac8e8", "icon": "gem", "cat": "cosmetic", "blurb": bl + " Open the Wardrobe tab to wear it. Never used up. DRAFT."})
STY = {s["id"]: s for s in WD["styles"]}
# ---- hubs: (place id, region name, clothing store name, swim shop name, deal) ----
HUBS = [
 ("kingsreach", "Aldermark", "The Crest and Cloth Tailor", "Kingsreach Riverside Swim", "bundle"),
 ("lyceria", "Lyceria", "Arcane Threads", "The Lyceria Lido Shop", "bundle"),
 ("voltgard", "Voltgard", "Neon Needle", "Glow Tide Swim Shop", "discount"),
 ("yuhold", "Yuhold", "The Hammered Hem", "Hotspring Swim Shop", "bundle"),
 ("tirtana", "Thalassor", "Batik and Brine", "Pearl Coast Swim Shop", "discount"),
 ("lumot", "Shademere", "Silk and Fen", "The Bright Edge Swim Shop", "bundle"),
 ("bluepier", "Oriomark", "First Mark Tailors", "Bluepier Swimwear", "discount"),
 ("nanhai", "Kingdom 8", "Nanhai Silks and Tailoring", "Nanhai Beach and Surf", "bundle"),
 ("dr_tangelo", "Dragon's Reach", "Tangelo Fashions", "Tangelo Surf Shack", "discount"),
 ("ws_city", "the Kingdom of Wisdom", "The Wordweave Tailor", "Sagewell Bath and Swim", "bundle"),
 ("saltby", "the frontier", "Saltby Outfitters", "Saltby Surf and Sun", "discount"),
 ("cairn", "the frontier", "Cairn Tailors", "Cairn Quay Swim", "bundle"),
]
TR = load("data/treasure.json")
POINTS = [(b["x"], b["y"]) for b in TR.get("boxes", [])] + [(m["x"], m["y"]) for m in W.get("markShrines", [])] + [(f[0], f[1]) for f in W.get("fires", [])] + [(t["x"] + i, t["y"] + j) for t in W.get("tents", []) for i in range(t.get("w", 1)) for j in range(t.get("h", 1))] + [(q["x"] + i, q["y"] + j) for q in W.get("pois", []) + W.get("caves", []) for i in range(q.get("w", 1)) for j in range(q.get("h", 1))]
RES = load("data/rescues.json")
RSITES = [tuple(r["site"]) for r in RES.get("rescues", []) if r.get("site")]
RECTS = [d["rect"] for d in W.get("dives", []) + W.get("surfaces", [])]
N0 = len(W["north"]["rows"]); rows = W["north"]["rows"] + W["rows"]
ground = lambda x, y: 0 <= y + N0 < len(rows) and 0 <= x < len(rows[0]) and rows[y + N0][x] in ".,%n"
walk = lambda x, y: 0 <= y + N0 < len(rows) and 0 <= x < len(rows[0]) and rows[y + N0][x] in ".,:%=n"
roadc = lambda x, y: 0 <= y + N0 < len(rows) and 0 <= x < len(rows[0]) and rows[y + N0][x] in ":%="
PL = {p["id"]: p for p in W["places"]}
W["buildings"] = [b for b in W["buildings"] if not b["id"].startswith("cl_")]
def blocked_by_stuff(x0, y0, x1, y1):
    for b in W["buildings"]:
        if not (x1 < b["x"] - 2 or x0 > b["x"] + b["w"] + 1 or y1 < b["y"] - 2 or y0 > b["y"] + b["h"] + 2): return True
    for c in W["chests"] + W.get("caches", []):
        if x0 - 1 <= c["x"] <= x1 + 1 and y0 - 1 <= c["y"] <= y1 + 1: return True
    for n in NJ["npcs"]:
        if x0 - 1 <= n["x"] <= x1 + 1 and y0 - 1 <= n["y"] <= y1 + 1: return True
    for pl in LAND:
        r = pl["rect"]; 
        if not (x1 < r[0] - 1 or x0 > r[0] + r[2] + 1 or y1 < r[1] - 1 or y0 > r[1] + r[3] + 2): return True
    if any(x0 - 1 <= a <= x1 + 1 and y0 - 1 <= b <= y1 + 1 for a, b in POINTS): return True
    if any(x0 - 5 <= a <= x1 + 5 and y0 - 5 <= b <= y1 + 5 for a, b in RSITES): return True   # rescue sites keep four tiles clear
    if any(not (x1 < r[0] - 1 or x0 > r[2] + 1 or y1 < r[1] - 1 or y0 > r[3] + 1) for r in RECTS): return True
    return False
def find_spot(place, w=7, h=4, pad=14):
    r = place["rect"]; cx, cy = (r[0] + r[2]) // 2, (r[1] + r[3]) // 2; best = None
    roads = [(x, y) for y in range(r[1], r[3] + 1) for x in range(r[0], r[2] + 1) if roadc(x, y)]
    if not roads: roads = [(cx, cy)]
    for y in range(r[1] - pad, r[3] - h + pad):
        for x in range(r[0] - pad, r[2] - w + pad):
            if not all(ground(i, j) for i in range(x, x + w) for j in range(y, y + h)): continue
            if not all(walk(i, j) for i in range(x - 1, x + w + 1) for j in range(y - 1, y + h + 2)): continue
            if blocked_by_stuff(x - 1, y - 1, x + w, y + h + 1): continue
            d = (x + w // 2, y + h + 1); dist = min(abs(d[0] - a) + abs(d[1] - b) for a, b in roads[::3])
            if dist > 48: continue
            score = dist * 3 + abs(x - cx) + abs(y - cy) * .5
            if best is None or score < best[0]: best = (score, x, y)
    return best and (best[1], best[2])
def mk(sty): return [{"id": "buy_" + s["item"], "name": s["name"] + " (wardrobe)", "price": s.get("_price", s["price"]), "give": {s["item"]: 1}} for s in sty]
placed = 0; report = []
for hub, region, cname, sname, deal in HUBS:
    place = PL.get(hub)
    if not place: report.append(("missing place", hub)); continue
    reg = [s for s in WD["styles"] if s.get("only") in (None, hub)]
    for kind, name, look, roof in (("cloth", cname, "longhouse", "#a8486a"), ("swim", sname, "teahouse", "#2a8ac8")):
        bw = 7; spot = find_spot(place, 7)
        for w2, pad in ((6, 14), (5, 14), (7, 26), (6, 26), (5, 26), (5, 36)):
            if spot: break
            spot = find_spot(place, w2, 4, pad); bw = w2
        if not spot: report.append(("no spot", hub, kind)); continue
        x, y = spot; bid = f"cl_{hub}_{kind}"
        W["buildings"].append({"id": bid, "name": name, "kind": "shop", "look": look, "x": x, "y": y, "w": bw, "h": 4, "roof": roof, "door": [x + bw // 2, y + 4], "keeper": "The owner",
            "lines": [f"{name}. Outfits and swimwear for {region}, and a few things you will not find anywhere else." if kind == "cloth" else f"{name}. Swimwear for every shape and every shore in {region}, with a rack of local specials."]})
        sets = ("casual", "formal", "night") if kind == "cloth" else ("swim",)
        mine = [dict(s) for s in reg if s["set"] in sets and s.get("item")]
        if deal == "discount":
            loc = [s for s in mine if "only" in s]
            for s in (loc or mine[:3]): s["_price"] = max(5, round(s["price"] * (0.85 if loc else 0.8)))   # 15 percent off the local special, or 20 percent off the first three racks
        sells = mk(mine)
        if deal == "bundle":
            if kind == "swim":
                sells.append({"id": "bundle_her_beach", "name": "Her beach bundle: one-piece, two-piece and sport set", "price": 100, "give": {"wd_swim_onepiece": 1, "wd_swim_twopiece": 1, "wd_swim_sport": 1}})
                sells.append({"id": "bundle_his_beach", "name": "His beach bundle: trunks, board shorts and sport set", "price": 90, "give": {"wd_swim_trunks": 1, "wd_swim_board": 1, "wd_swim_sport": 1}})
            else: sells.append({"id": "bundle_casual", "name": "Casual capsule: all five everyday looks", "price": 190, "give": {f"wd_{c}": 1 for c in ("casual_tee", "casual_flannel", "casual_sporty", "casual_leather", "casual_tank")}})
        BZ["shops"][bid] = {"keeper": "The owner", "greeting": ("Try anything on. The mirror is honest, and so am I." if kind == "cloth" else "Sun is up, water is warm. What are we swimming in today?") + (" Deal of the day: " + ("15 percent off the local special." if deal == "discount" and any("only" in x for x in mine) else "20 percent off the first three racks." if deal == "discount" else "ask about the bundles, three looks for the price of two.")), "buys": [], "sells": sells, "proposed": True}
        W["lamps"] = [l for l in W["lamps"] if not (x - 1 <= l[0] <= x + bw and y - 1 <= l[1] <= y + 4)]   # a lamp post never pokes through a shop
        placed += 1; report.append((hub, kind, x, y))
for x in WD["shops"]: pass
WD["shops"]["clothing"] = [f"cl_{h[0]}_cloth" for h in HUBS]; WD["shops"]["swimshop"] = [f"cl_{h[0]}_swim" for h in HUBS]
save("data/world.json", W); save("data/wardrobe.json", WD, 1); save("data/items.json", IJ); save("data/businesses.json", BZ)
print("Clothiers built:", placed, "shops;", [r for r in report if r[0] in ("missing place", "no spot")])
