#!/usr/bin/env python3
"""v0.46.16 The Two Islands (DRAFT). Run AFTER build_k9_kunai.py. Idempotent on a fresh data checkout.
The Southern Sea is carved into the rock south of the Southern Lane (x 206 to 311, y 299 to 448). Two islands lie in it, each with its own towns:
- Coralhearth (island one): Coralhearth Harbor and the hamlet of Hearthrow. Slow-life seaside, Dan Smithton's forge.
- Moonbell (island two): Moonbell Harbor and the hamlet of Silkwood. Flowers, silk and indigo, May Flowerbell's gardens.
Each island has an inn, a clothing store, a swim shop, regional food and regional wardrobe specials. The Southern Lane gate now opens with the Southern Charter
quest (flag islesOpen); a new gate at the south end of the sea keeps Kingdom 10 closed (flag k10Open).
All names, lines and prices are our own and DRAFT. Inspirations stay in docs. Player text: no em dashes."""
import json, pathlib, random, math, copy
R = pathlib.Path(__file__).resolve().parent.parent
load = lambda p: json.loads((R / p).read_text()); save = lambda p, o, ind=1: (R / p).write_text(json.dumps(o, indent=ind, ensure_ascii=False) + "\n")
def upsert(lst, o, key="id"):
    for i, x in enumerate(lst):
        if x.get(key) == o[key]: lst[i] = o; return
    lst.append(o)
WJ = load("data/world.json"); PJ = load("data/platinum.json"); NJ = load("data/npcs.json"); BZ = load("data/businesses.json"); IJ = load("data/items.json")
WD = load("data/wardrobe.json"); FJ = load("data/followers.json"); QZ = load("data/quests.json"); SZ = load("data/seazones.json"); MJ = load("data/worldmap.json"); CJ = load("docs/lore/characters.json")
rows = [list(r) for r in WJ["rows"]]
BASIN = [206, 299, 311, 448]
# ---- 1. the sea
for y in range(BASIN[1], BASIN[3] + 1):
    for x in range(BASIN[0], (311 if y < 340 else 294) + 1):          # the east coast of the Kingdom of Jade starts at x 298 below y 340
        assert rows[y][x] in "H~", (x, y, rows[y][x]); rows[y][x] = "~"
TREES_C = [("g", 0.06), ("\u03c8", 0.035), ("\u03c6", 0.03), ("m", 0.02)]          # island one: palms and groves
TREES_M = [("\u03bc", 0.09), ("\u03c0", 0.06), ("Z", 0.05), ("c", 0.03), ("g", 0.03)]  # island two: a dense soft forest
def island(cx, cy, rx, ry, seed, trees):
    r = random.Random(seed); land = {}
    for y in range(cy - ry - 2, cy + ry + 3):
        for x in range(cx - rx - 3, cx + rx + 4):
            a = math.atan2((y - cy) / ry, (x - cx) / rx); d = math.hypot((x - cx) / rx, (y - cy) / ry)
            w = 1 + 0.06 * math.sin(3 * a + seed) + 0.04 * math.sin(5 * a + 2 * seed)
            if d <= w: land[(x, y)] = d / w
    for (x, y), d in land.items():
        ch = "n" if d > 0.9 else ("," if r.random() < 0.3 else ".")
        if ch in ".," :
            q = r.random(); acc = 0
            for t, p in trees:
                acc += p
                if q < acc: ch = t; break
        rows[y][x] = ch
    return land
L1 = island(256, 340, 32, 22, 4701, TREES_C); L2 = island(252, 408, 34, 24, 4702, TREES_M)
def road(x0, y0, x1, y1, ch=":", force=False):
    for y in range(min(y0, y1), max(y0, y1) + 1):
        for x in range(min(x0, x1), max(x0, x1) + 1):
            if force or rows[y][x] != "~": rows[y][x] = ch
def clear(x0, y0, x1, y1, ch="."):
    for y in range(y0, y1 + 1):
        for x in range(x0, x1 + 1):
            if rows[y][x] != "~": rows[y][x] = ch
# a few rock outcrops on island one (away from the streets) and a pond in the forest of island two
for (rx_, ry_) in ((236, 322), (237, 323), (238, 322), (276, 354), (277, 355), (275, 355), (240, 354), (241, 354)):
    if rows[ry_][rx_] not in "~n": rows[ry_][rx_] = "H"
for (lx, ly, rx, ry) in ((232, 422, 4, 3), (272, 424, 3, 2)):
    for y in range(ly - ry, ly + ry + 1):
        for x in range(lx - rx, lx + rx + 1):
            if ((x - lx) / rx) ** 2 + ((y - ly) / ry) ** 2 <= 1 and rows[y][x] != "~": rows[y][x] = "~"
# ---- 2. streets, piers and the two towns
ISL = {
 "ch": dict(name="Coralhearth", pier=(252, 314, 318), streets=[(231, 283, 331), (233, 281, 339)], spine=(252, 318, 350), hamlet_street=(238, 270, 350)),
 "mb": dict(name="Moonbell", pier=(258, 380, 384), streets=[(227, 277, 394), (225, 281, 402)], spine=(258, 384, 418), hamlet_street=(236, 280, 418))}
for k, I in ISL.items():
    px, py0, py1 = I["pier"]
    for s in I["streets"]: road(s[0], s[2], s[1], s[2])
    road(I["hamlet_street"][0], I["hamlet_street"][2], I["hamlet_street"][1], I["hamlet_street"][2])
    road(px, I["spine"][1], px + 1, I["spine"][2])
    for y in range(py0, py1 + 1):
        for x in (px, px + 1): rows[y][x] = "="
    y = py1 + 1
    while rows[y][px] == "~" or rows[y][px + 1] == "~":                      # bridge any water between the pier and the shore
        for x in (px, px + 1): rows[y][x] = "="
        y += 1
    I["pier"] = (px, py0, y - 1)
# little plazas where the spine meets the first street
road(251, 329, 255, 333, "P"); road(256, 392, 262, 396, "P")
# ---- 3. buildings: (id, name, look, roof, x, y, keeper, lines)
def B(i, nm, look, roof, x, y, keeper, lines, kind="shop", w=5, h=4): return dict(id=i, name=nm, kind=kind, look=look, x=x, y=y, w=w, h=h, roof=roof, keeper=keeper, lines=lines)
BUILD = [
 # Coralhearth Harbor, row A (y 327, doors on street y 331)
 B("ch_diner", "Goya Table", "sukiya", "#b0452a", 236, 327, "Hiro Saltmarsh", ["Goya Table, on Harbor Street in Coralhearth.", "Bitter melon, island noodles and sea grapes. Open 11 am to 9 pm."]),
 B("cl_coralhearth_cloth", "Reef and Thread", "machiya", "#4a8a9a", 242, 327, "Maya Threadgold", ["Reef and Thread, on Harbor Street in Coralhearth.", "Clothes dyed in the island's own colors. Open 9 am to 8 pm."]),
 B("ch_inn", "The Sleeping Turtle Inn", "walawwa", "#a8402a", 258, 327, "Kana Hearthwell", ["The Sleeping Turtle Inn, by the plaza in Coralhearth.", "A red tile roof, a cool verandah and a very old turtle shell over the door."]),
 B("cl_coralhearth_swim", "Tideline Swim", "boathouse", "#2a8ac8", 264, 327, "Sora Waveley", ["Tideline Swim, on Harbor Street in Coralhearth.", "Swimwear for a lazy shore. Open 9 am to 8 pm."]),
 B("ch_forge", "Smithton Forge", "lodge", "#6a3a2f", 270, 327, "Dan Smithton", ["Smithton Forge, on Harbor Street in Coralhearth.", "Slow work done well. Dan opens when the tide is right, usually 8 am to 6 pm."], kind="blacksmith"),
 B("ch_sweets", "Cane Sugar Kitchen", "teahouse", "#c87a5a", 276, 327, "Rei Canefield", ["Cane Sugar Kitchen, on Harbor Street in Coralhearth.", "Brown sugar doughnuts, cane juice and island sweets."]),
 # row B (y 335, doors on street y 339)
 B("ch_fish", "Netley Fish Stall", "dockshed", "#5a6a7a", 240, 335, "Nami Netley", ["Netley Fish Stall, on Back Street in Coralhearth.", "The catch of the morning, laid out on ice and banana leaves."]),
 B("ch_hall", "Coralhearth Harbor Hall", "forum", "#d8c8a0", 262, 335, "Teru Netley", ["Coralhearth Harbor Hall. The town notice board hangs by the door.", "A card: Nobody here has ever been late. Time is not that kind of thing."], kind="hall"),
 # Hearthrow hamlet (y 346, doors on street y 350)
 B("ch_pottery", "Hearthrow Pottery", "gassho", "#8a5a3a", 246, 346, "Gen Claybrook", ["Hearthrow Pottery, in the hamlet of Hearthrow.", "Cups, bowls and wind chimes fired in a kiln older than the road."]),
 B("ch_canemill", "Hearthrow Cane Mill", "stilt", "#7a8a4a", 262, 346, "Aya Millward", ["Hearthrow Cane Mill, in the hamlet of Hearthrow.", "A slow wooden press and the sweet smell of cut cane."]),
 # Moonbell Harbor, row A (y 390, doors on street y 394)
 B("mb_tea", "Bell Tea Room", "teahouse", "#4a7a5a", 232, 390, "Poppy Steepwell", ["Bell Tea Room, on Harbor Street in Moonbell.", "Flower teas and rice balls, served slowly. Open 9 am to 9 pm."]),
 B("cl_moonbell_cloth", "Indigo and Ivy", "shoin", "#3a4a7a", 238, 390, "Wren Stitchley", ["Indigo and Ivy, on Harbor Street in Moonbell.", "Clothes dyed in deep blues and soft greens. Open 9 am to 8 pm."]),
 B("mb_inn", "The Lantern Moth Inn", "lotus", "#6a4a8a", 244, 390, "Noor Mothwing", ["The Lantern Moth Inn, by the plaza in Moonbell.", "Paper lanterns in every window, and the moths wait their turn."]),
 B("cl_moonbell_swim", "Mangrove Swim", "stilt", "#2a9a7a", 263, 390, "Fenn Tidewater", ["Mangrove Swim, on Harbor Street in Moonbell.", "Swimwear for the quiet green water. Open 9 am to 8 pm."]),
 B("mb_florist", "Flowerbell Gardens", "lodge", "#c85a8a", 269, 390, "May Flowerbell", ["Flowerbell Gardens, on Harbor Street in Moonbell.", "Cut flowers, bulbs and seedlings. May opens at 8 am and closes at 6 pm."]),
 # row B (y 398, doors on street y 402)
 B("mb_hall", "Moonbell Harbor Hall", "forum", "#d8d0b0", 236, 398, "Lio Marshby", ["Moonbell Harbor Hall. The harbor board hangs by the door.", "A card: Boats are welcome, hurry is not."], kind="hall"),
 B("mb_market", "Moonbell Market", "lodge", "#7a5a3a", 266, 398, "Cobb Marketfield", ["Moonbell Market, on Back Street in Moonbell.", "Bread, honey and whatever the forest sent down today."]),
 # Silkwood hamlet (y 414, doors on street y 418)
 B("mb_loom", "Silkwood Loom House", "gassho", "#8a4a6a", 240, 414, "Pip Loomsley", ["Silkwood Loom House, in the hamlet of Silkwood.", "A loom that has not stopped since breakfast."]),
 B("mb_dye", "Silkwood Indigo Dye House", "machiya", "#2a3a6a", 266, 414, "Asa Vatwright", ["Silkwood Indigo Dye House, in the hamlet of Silkwood.", "Blue hands at the door mean it is a good day."]),
]
for b in BUILD:
    b["door"] = [b["x"] + b["w"] // 2, b["y"] + b["h"]]
    clear(b["x"] - 1, b["y"], b["x"] + b["w"], b["y"] + b["h"] - 1)
    rows[b["door"][1]][b["door"][0]] = ":"
    if rows[b["door"][1] + 1][b["door"][0]] not in ".,:Pn": rows[b["door"][1] + 1][b["door"][0]] = "."
    upsert(WJ["buildings"], b)
# ---- 4. docks, places, gates, sea zone
for k, I in ISL.items():
    px, py0, py1 = I["pier"]
    upsert(WJ["docks"], {"id": k + "_pier", "name": I["name"] + " Pier", "rect": [px, py0, px + 1, py1], "launch": [px, py0 - 2], "rent": True})
PL = [("coralhearth", "Coralhearth", [222, 314, 291, 364]), ("coralhearth_harbor", "Coralhearth Harbor", [229, 319, 284, 341]), ("hearthrow", "Hearthrow", [236, 343, 274, 353]),
      ("moonbell", "Moonbell", [213, 380, 291, 434]), ("moonbell_harbor", "Moonbell Harbor", [224, 385, 282, 405]), ("silkwood", "Silkwood", [234, 411, 284, 421]),
      ("southern_sea", "The Southern Sea", [206, 299, 294, 448])]
for i, nm, r in PL: upsert(WJ["places"], {"id": i, "name": nm, "rect": r})
WJ["rows"] = ["".join(r) for r in rows]
NORTH = {"id": "isles_lane_gate", "name": "The Southern Lane gate", "rect": [300, 288, 312, 289], "back": [306, 283], "flag": "islesOpen",
         "msg": "A line of black buoys and an iron chain close the Southern Lane. A Maritime Guild notice: Closed to private craft. Charters are issued at the Terrace Pier by the Lane Warden, Pell Harrow."}
SOUTH = {"id": "k10_lane_gate", "name": "The Kingdom 10 gate", "rect": [206, 442, 294, 443], "back": [252, 436], "flag": "k10Open",
         "msg": "Heavy chain and black buoys close the water south of the islands. A Maritime Guild board reads: Kingdom 10 is not yet charted. Closed until further notice."}
upsert(WJ["gates"], NORTH); upsert(WJ["gates"], SOUTH)
assert WJ["rows"][283][306] == "~" and WJ["rows"][436][252] == "~"
upsert(SZ["zones"], {"id": "sz_southern_sea", "name": "The Southern Sea", "rect": BASIN, "level": 1, "blurb": "Calm, warm water between two quiet islands. Buoys with paper lanterns mark the lane."})
PJ["future"] = {"_note": "v0.46.16 (DRAFT). The Southern Lane gate (isles_lane_gate, flag islesOpen) opens with the Southern Charter quest. The gate k10_lane_gate (flag k10Open) at the south end of the Southern Sea stays closed until Kingdom 10 is built.",
                "lane": [300, 262, 312, 298], "sea": [206, 299, 294, 448], "gate": "k10_lane_gate", "flag": "k10Open", "opens": "isles_lane_gate"}
for i, kind, major in (("coralhearth", "island", True), ("moonbell", "island", True), ("coralhearth_harbor", "port", False), ("moonbell_harbor", "port", False), ("hearthrow", "town", False), ("silkwood", "town", False)):
    upsert(MJ["markers"], {"id": i, "icon": "anchor" if kind != "town" else "tree", "kind": kind, "major": major})
# ---- 5. signs
SIGNS = [
 ("sign_coralhearth_pier", 254, 318, "Coralhearth Pier", ["A weathered board: Coralhearth, the slow island. Harbor Street and the inn are straight ahead.", "Below, in chalk: Please do not run on the pier. The turtles have right of way."]),
 ("sign_coralhearth", 250, 332, "Coralhearth Harbor", ["Harbor Street: Goya Table, Reef and Thread, the Sleeping Turtle Inn, Tideline Swim, Smithton Forge and Cane Sugar Kitchen.", "Back Street: the fish stall and the Harbor Hall. South along the spine is the hamlet of Hearthrow."]),
 ("sign_hearthrow", 254, 349, "Hearthrow", ["Hearthrow, a hamlet of potters and cane growers. Pottery to the west, the cane mill to the east.", "A small board: The kiln is lit when it is lit."]),
 ("sign_moonbell_pier", 260, 384, "Moonbell Pier", ["A painted board: Moonbell, the island of flowers and silk. Harbor Street is straight ahead.", "Below, in white paint: Mind the moths at dusk. They are polite but numerous."]),
 ("sign_moonbell", 255, 395, "Moonbell Harbor", ["Harbor Street: Bell Tea Room, Indigo and Ivy, the Lantern Moth Inn, Mangrove Swim and Flowerbell Gardens.", "Back Street: the Harbor Hall and the market. South along the spine is the hamlet of Silkwood."]),
 ("sign_silkwood", 261, 417, "Silkwood", ["Silkwood, a hamlet of weavers and dyers. The loom house is to the west, the dye house to the east.", "A small board: Blue hands are welcome. Please keep them off the silk."]),
 ("sign_southern_gate", 252, 429, "The south chain", ["Heavy chain across the water, and a Maritime Guild board: Kingdom 10 is not yet charted.", "Someone has pinned a note beneath it: Soon, they say. They have said that for a while."])]
occ = {(bb["door"][0], bb["door"][1]) for bb in BUILD}
def spot(x, y):
    c = sorted(((abs(xx - x) + abs(yy - y), xx, yy) for yy in range(y - 5, y + 6) for xx in range(x - 5, x + 6) if rows[yy][xx] in ".," and not any(bb["x"] - 1 <= xx <= bb["x"] + bb["w"] and bb["y"] - 1 <= yy <= bb["y"] + bb["h"] for bb in BUILD)), key=lambda q: q[0])
    return c[0][1], c[0][2]
for i, x, y, t, ls in SIGNS:
    x, y = spot(x, y); upsert(PJ["signs"], {"id": i, "x": x, "y": y, "title": t, "lines": ls})
# ---- 6. food, drink and keepsakes (our own; every id is new)
def food(i, nm, col, icon, heal, kind, amt, mins, val, label="Eat", where="Coralhearth"):
    upsert(IJ["items"], {"id": i, "name": nm, "value": val, "color": col, "icon": icon, "cat": "food", "blurb": f"A specialty of {where}. DRAFT.", "use": {"heal": heal, "label": label, "meal": {"kind": kind, "amount": amt, "minutes": mins}}})
food("bitter_melon_stirfry", "Bitter melon stir-fry", "#7a9a4a", "bowl", 52, "guard", 6, 30, 14)
food("island_noodle_soup", "Island noodle soup", "#e0c890", "bowl", 62, "might", 3, 30, 16)
food("sea_grapes", "Sea grapes", "#7ac86a", "pile", 22, "swift", 6, 20, 8)
food("brown_sugar_donut", "Brown sugar doughnut", "#b8803a", "pile", 30, "swift", 6, 20, 8)
food("cane_juice", "Fresh cane juice", "#d8e888", "bottle", 24, "swift", 8, 20, 7, "Drink")
food("bellflower_tea", "Bellflower tea", "#a88ad8", "mug", 26, "guard", 5, 25, 9, "Drink", "Moonbell")
food("indigo_rice_ball", "Indigo rice ball", "#6a7ab8", "pile", 40, "guard", 6, 25, 10, "Eat", "Moonbell")
food("purple_yam_tart", "Purple yam tart", "#9a6ab8", "pile", 34, "swift", 7, 25, 12, "Eat", "Moonbell")
food("mangrove_honey", "Mangrove honey", "#e0a830", "bottle", 28, "might", 3, 25, 14, "Eat", "Moonbell")
for i, nm, col, bl in (("hearthrow_cup", "Hearthrow clay cup", "#b87a4a", "A little glazed cup from the Hearthrow kiln. A keepsake. DRAFT."), ("shell_chime", "Shell wind chime", "#8ac8d8", "A chime of shells and thin clay. It sounds like a slow tide. DRAFT."),
                      ("dried_bellflower", "Pressed bellflower", "#a88ad8", "A bellflower pressed flat between two pages. DRAFT."), ("indigo_ribbon", "Indigo silk ribbon", "#2a3a8a", "A silk ribbon dyed deep blue in Silkwood. DRAFT."),
                      ("dans_horseshoe", "Dan's lucky horseshoe", "#8a8a96", "A horseshoe Dan Smithton made slowly and kept for luck. Quest keepsake. DRAFT."), ("mays_bellflower", "May's first bloom", "#d88ab8", "A bellflower from May Flowerbell's first row, kept in a little glass. Quest keepsake. DRAFT."),
                      ("lane_charter", "Southern Lane Charter", "#c9a43a", "A Maritime Guild charter stamped for the Southern Lane. It lets you pass the iron chain into the Southern Sea. DRAFT.")):
    upsert(IJ["items"], {"id": i, "name": nm, "value": 0 if i in ("dans_horseshoe", "mays_bellflower", "lane_charter") else 12, "color": col, "icon": "gem", "cat": "keepsake" if i not in ("lane_charter",) else "trophy", "blurb": bl, **({"quest": True} if i in ("lane_charter",) else {})})
# ---- 7. shops
def shop(i, keeper, greet, buys, sells, hours=None, **extra):
    s = {"keeper": keeper, "greeting": greet, "proposed": True, "buys": buys, "sells": [{"id": f"buy_{i}_{g}", "name": n, "price": p, "give": {g: 1}} for g, n, p in sells], **extra}
    if hours:
        a, b = hours; clock = lambda h: "noon" if h == 12 else f"{h if h <= 12 else h - 12} {'am' if h < 12 else 'pm'}"
        s["hours"] = [a % 24, b % 24]; s["closed"] = f"The shutters are down. {keeper} opens at {clock(a)} and closes at {clock(b)}."
    BZ["shops"][i] = s
shop("ch_diner", "Hiro Saltmarsh", "Sit anywhere. The soup is ready when it is ready, and it is nearly ready.", ["smoked_fish", "mackerel", "rice"], [("bitter_melon_stirfry", "Bitter melon stir-fry", 22), ("island_noodle_soup", "Island noodle soup", 26), ("sea_grapes", "Sea grapes", 18), ("green_tea", "Green tea", 14)], (11, 21))
shop("ch_sweets", "Rei Canefield", "Doughnuts are warm. Cane juice is cold. That is the whole menu, and it is a good one.", ["honey", "coconut"], [("brown_sugar_donut", "Brown sugar doughnut", 12), ("cane_juice", "Fresh cane juice", 10), ("honey", "Honey", 20), ("coconut", "Coconut", 9)], (9, 19))
shop("ch_fish", "Nami Netley", "Caught this morning, cleaned this morning. Ask Teru how big the one that got away was. It grows.", ["mackerel", "snapper", "smoked_fish", "pearl"], [("mackerel", "Mackerel", 14), ("snapper", "Snapper", 18), ("smoked_fish", "Smoked fish", 16), ("sea_salt", "Sea salt", 8)], (6, 14))
shop("ch_pottery", "Gen Claybrook", "Careful, the cups are still thinking about being clay.", ["coral_shard", "stone"], [("hearthrow_cup", "Hearthrow clay cup", 24), ("shell_chime", "Shell wind chime", 30), ("coral_shard", "Coral shard", 14)], (9, 17))
shop("ch_canemill", "Aya Millward", "Press is turning. Walk slow and you can taste the morning in it.", ["coconut", "rice", "honey"], [("cane_juice", "Fresh cane juice", 9), ("coconut", "Coconut", 9), ("rice", "Rice", 8), ("honey", "Honey", 20)], (8, 17))
shop("mb_tea", "Poppy Steepwell", "One pot, three steeps, and no hurry at all. The flowers are from May's gardens.", ["tea_leaves", "honey"], [("bellflower_tea", "Bellflower tea", 14), ("indigo_rice_ball", "Indigo rice ball", 18), ("purple_yam_tart", "Purple yam tart", 22), ("green_tea", "Green tea", 14)], (9, 21))
shop("mb_market", "Cobb Marketfield", "Bread, honey and whatever the forest sent down today. Take your time, the bread will not mind.", ["honey", "berry_jam", "bread"], [("bread", "Bread", 10), ("mangrove_honey", "Mangrove honey", 24), ("berry_jam", "Berry jam", 18), ("dried_bellflower", "Pressed bellflower", 14)], (8, 19))
shop("mb_loom", "Pip Loomsley", "Mind the shuttle. It has opinions about fingers.", ["silk_bolt", "sea_silk"], [("silk_bolt", "Silk bolt", 70), ("indigo_ribbon", "Indigo silk ribbon", 26), ("sea_silk", "Sea silk", 36)], (9, 17))
shop("mb_dye", "Asa Vatwright", "Indigo takes a day to turn blue, and a lifetime to stop staining your hands.", ["silk_bolt", "tea_leaves"], [("indigo_ribbon", "Indigo silk ribbon", 24), ("indigo_rice_ball", "Indigo rice ball", 18)], (9, 17))
shop("mb_florist", "May Flowerbell", "Everything here was planted by someone who was in no hurry. That is the secret.", ["honey", "tea_leaves"], [("dried_bellflower", "Pressed bellflower", 14), ("bellflower_tea", "Bellflower tea", 14), ("mangrove_honey", "Mangrove honey", 24), ("herbal_tonic", "Herbal tonic", 30)], (8, 18))
BZ["shops"]["ch_forge"] = {"forge": True, "keeper": "Dan Smithton", "greeting": "Slow work, done well. Sit, have a cup. The iron will wait and so will I.", "proposed": True}
CLOTH = [("ch_denim", "casual_tee", "any", "Reef and Thread reef tee", 40, "#4a9aa8", "A soft tee dyed in reef teal, from Reef and Thread.", "coralhearth"), ("ch_smith", "casual_forge", "any", "Reef and Thread smith's apron", 52, "#8a5a3a", "A sturdy apron and rolled sleeves in the Coralhearth style.", "coralhearth"),
         ("mb_flannel", "casual_flannel", "any", "Indigo and Ivy indigo flannel", 54, "#3a4a8a", "A warm flannel dyed in Silkwood indigo, from Indigo and Ivy.", "moonbell"), ("mb_night", "night_silk", "female", "Indigo and Ivy moonbell silk", 70, "#6a4a9a", "Soft night silk in moonbell violet.", "moonbell")]
SWIM = [("ch_turtle", "swim_trunks", "male", "Tideline turtle trunks", 36, "#3a9a7a", "Swim trunks with a small turtle on the hip, from Tideline Swim.", "coralhearth"), ("ch_hibiscus", "swim_floral", "female", "Tideline hibiscus one-piece", 52, "#e86a7a", "A floral one-piece in hibiscus red.", "coralhearth"),
        ("mb_mangrove", "swim_sarong", "any", "Mangrove Swim sarong set", 48, "#2a8a6a", "A sarong set in mangrove green.", "moonbell"), ("mb_wing", "swim_wrap", "any", "Mangrove Swim moth wing wrap", 56, "#a88ad8", "A light wrap in soft moth lilac.", "moonbell")]
for lst in (CLOTH, SWIM):
    for sid, outfit, g, nm, price, col, blurb, hub in lst:
        st = "casual" if lst is CLOTH and outfit != "night_silk" else ("night" if outfit == "night_silk" else "swim")
        upsert(WD["styles"], {"id": sid, "set": st, "name": nm, "outfit": outfit, "gender": g, "item": "wd_" + sid, "price": price, "color": col, "blurb": blurb, "only": hub})
        upsert(IJ["items"], {"id": "wd_" + sid, "name": nm, "value": 0, "color": col, "icon": "gem", "cat": "cosmetic", "blurb": blurb + " Open the Wardrobe tab to wear it. Never used up. DRAFT."})
def outfit_shop(i, keeper, greet, base, drop, mine, flag, hours):
    sells = [o for o in BZ["shops"][base]["sells"] if not any(k.startswith(drop) for k in o.get("give", {}))] + [{"id": "buy_wd_" + sid, "name": nm + " (wardrobe)", "price": price, "give": {"wd_" + sid: 1}} for sid, outfit, g, nm, price, col, bl, hub in mine]
    BZ["shops"][i] = {"keeper": keeper, "greeting": greet, "proposed": True, "buys": [], "sells": sells, flag: True}
    a, b = hours; BZ["shops"][i]["hours"] = [a, b % 24]; BZ["shops"][i]["closed"] = f"The shutters are down. {keeper} opens at {a if a <= 12 else a - 12} am and closes at {b - 12} pm."
    lst = WD["shops"]["clothing" if flag == "clothing" else "swimshop"]
    if i not in lst: lst.append(i)
outfit_shop("cl_coralhearth_cloth", "Maya Threadgold", "Everything here is dyed in the reef colors. Tap a look in the mirror to see it on you before you buy.", "cl_unimode_cloth", "wd_um_", [c for c in CLOTH if c[7] == "coralhearth"], "clothing", (9, 20))
outfit_shop("cl_moonbell_cloth", "Wren Stitchley", "Indigo and ivy, and nothing in a hurry. Tap a look in the mirror to see it on you before you buy.", "cl_unimode_cloth", "wd_um_", [c for c in CLOTH if c[7] == "moonbell"], "clothing", (9, 20))
outfit_shop("cl_coralhearth_swim", "Sora Waveley", "Warm water, slow tide. What are we swimming in today?", "cl_shohan_swim", "wd_sh_", [c for c in SWIM if c[7] == "coralhearth"], "swimshop", (9, 20))
outfit_shop("cl_moonbell_swim", "Fenn Tidewater", "The water is green and quiet today. What are we swimming in?", "cl_shohan_swim", "wd_sh_", [c for c in SWIM if c[7] == "moonbell"], "swimshop", (9, 20))
ROOMS = [{"id": "rest", "name": "A cushion on the verandah", "kind": "rest", "fee": 3, "blurb": "Rest an hour and heal fully."}, {"id": "night", "name": "A room for the night", "kind": "night", "fee": 9, "after": 18, "blurb": "Sleep until 6 am. Open after 6 pm."}]
BZ["shops"]["ch_inn"] = {"keeper": "Kana Hearthwell", "greeting": "Soup is on, the verandah is cool and the room upstairs has a view of the harbor. Nobody has ever been in a hurry here.", "proposed": True, "buys": ["mackerel", "rice", "coconut", "bread"],
    "sells": [{"id": "ch_soup", "name": "Island noodle soup (full heal)", "price": 12, "heal": 999}, {"id": "buy_ch_inn_tea", "name": "Green tea", "price": 8, "give": {"green_tea": 1}}], "rooms": ROOMS}
BZ["shops"]["mb_inn"] = {"keeper": "Noor Mothwing", "greeting": "Lanterns are lit, tea is on and the moths are waiting in the garden. Come in, come in.", "proposed": True, "buys": ["honey", "bread", "tea_leaves"],
    "sells": [{"id": "mb_stew", "name": "Forest mushroom stew (full heal)", "price": 12, "heal": 999}, {"id": "buy_mb_inn_tea", "name": "Bellflower tea", "price": 10, "give": {"bellflower_tea": 1}}], "rooms": ROOMS}
# ---- 8. people (V9 recipes copied from a base and set with valid options)
SP = load("data/sprites.json")
HAIR = dict(swept="swept", braid="braid", ponytail="ponytail", waves="waves", buzz="buzz", long="long", bob="bob", spiky="spiky")
def person(pid, nm, x, y, role, where, gender, age, hair, hc, outfit, prop, prim, acc, body="lean", face="soft", expr="smile", skin="#d8a878", asym="rolled sleeve", pose="grounded", flow="sash", lines=(), likes=("green_tea",), **extra):
    upsert(NJ["npcs"], {"id": pid, "name": nm, "x": x, "y": y, "cloak": prim, "skin": skin, "role": role, "where": where, "lines": list(lines), "proposed": True, "still": True, "bio": role + ". PROPOSED character, DRAFT lines.", "likes": list(likes), "tags": "original fantasy RPG Kingdom 9 southern islands", **extra})
    r = copy.deepcopy(SP["people"]["bo_vesper" if gender == "male" else "lian_quill"])
    r.update(name=nm, variant="isles_" + pid, seed=next(s for s in range(48000 + 17 * len(SP["people"]), 10**6) if s not in {q.get("seed") for q in SP["people"].values()}), gender=gender, hairstyle=hair, hair=hc, headwear="none", body=body, face=face, expression=expr, outfit=outfit, prop=prop, asymmetry=asym, pose=pose, flow=flow, primary=prim, accent=acc, skin=skin, age=age, kingdom="The Southern Sea (Kingdom 9)")
    r["preset"]["preset_name"] = "game_" + pid; SP["people"][pid] = r
CH, MB = "Coralhearth, the Southern Sea", "Moonbell, the Southern Sea"
P = []
def add(*a, **k): P.append((a, k))
add("dan_smithton", "Dan Smithton", 272, 332, "Blacksmith of Coralhearth", CH, "male", 46, "swept", "#3a2a20", "apron", "hammer", "#8a4a2a", "#d8c8a0", body="broad", face="mature", expr="calm", skin="#c89468", lines=["Dan Smithton. I make horseshoes, hinges and the odd sword, in about that order of how often people ask.", "People think a forge is all fire and noise. Mostly it is waiting. You learn to like the waiting.", "Come by when the tide is out. The iron cools better then. I have no proof. It is a feeling."], likes=["green_tea", "bread"], quest="dans_slow_morning")
add("kana_hearthwell", "Kana Hearthwell", 260, 332, "Innkeeper of the Sleeping Turtle Inn", CH, "female", 58, "braid", "#b8b0a8", "robe", "basket", "#a8402a", "#e8d098", expr="smile", skin="#c89468", lines=["Kana Hearthwell. The turtle shell over the door belonged to a turtle named Sunday. She lived to be ninety.", "The beds are soft and the breakfast is late. Both are on purpose.", "If you cannot sleep, sit on the verandah. The harbor is better than counting sheep."])
add("maya_threadgold", "Maya Threadgold", 244, 332, "Keeper of Reef and Thread", CH, "female", 31, "waves", "#2a1a14", "casual_tee", "none", "#4a8a9a", "#f0e8d8", expr="smile", skin="#c89468", lines=["Maya Threadgold. Everything here is dyed in the reef colors, teal, coral and sand.", "I learned to dye from my grandmother. She said the sea teaches you color, if you are patient.", "Try anything on in the mirror. The only wrong choice is rushing."])
add("sora_waveley", "Sora Waveley", 266, 332, "Keeper of Tideline Swim", CH, "male", 27, "swept", "#2a2018", "swim_board", "none", "#2a8ac8", "#f0e8d8", body="athletic", expr="smile", skin="#b8845a", lines=["Sora Waveley. Tideline Swim, where nobody has ever been told to swim faster.", "The water here is warm and flat in the morning. I float until the shop opens.", "Pick something comfortable. A swimsuit you like is worth ten you do not."], face="angular")
add("hiro_saltmarsh", "Hiro Saltmarsh", 238, 332, "Cook at Goya Table", CH, "male", 49, "buzz", "#6a6058", "apron", "none", "#b0452a", "#f0e8d8", body="broad", expr="calm", skin="#c89468", lines=["Hiro Saltmarsh. The bitter melon is bitter on purpose. That is the whole joke.", "Soup takes the time it takes. I tried to make it faster once. It insulted me.", "Sit. Eat. Tell me what you taste. I like hearing it."], face="angular")
add("rei_canefield", "Rei Canefield", 278, 332, "Keeper of Cane Sugar Kitchen", CH, "female", 41, "ponytail", "#3a2418", "apron", "basket", "#c87a5a", "#f0e8d8", expr="smile", skin="#c89468", lines=["Rei Canefield. Brown sugar, cane juice and a bad habit of giving the first doughnut away.", "The cane comes down from Hearthrow every morning. My cousin Aya presses it.", "Take two. The second one is for whoever you are walking with."])
add("nami_netley", "Nami Netley", 242, 340, "Keeper of the Netley Fish Stall", CH, "female", 59, "bob", "#b0a8a0", "apron", "fish", "#5a6a7a", "#e8d8b0", expr="smile", skin="#c89468", lines=["Nami Netley. Today's fish was in the sea at dawn and in my hands at breakfast.", "My husband Teru says the big one got away. Teru has said that for forty years. The fish is now enormous.", "I do not rush the cleaning. A fish deserves some manners."])
add("teru_netley", "Teru Netley", 264, 340, "Harbormaster of Coralhearth", CH, "male", 63, "buzz", "#8a8480", "tunic", "fish", "#5a7a9a", "#e8d8b0", body="hunched", face="mature", expr="calm", skin="#b8845a", lines=["Teru Netley, Harbormaster, for want of anyone who wants the job. Boats tie up wherever there is rope.", "The big one got away in the year of the long calm. My wife says it was a minnow. She was not there.", "A good harbor is one where nothing happens, slowly. This is a very good harbor."])
add("gen_claybrook", "Gen Claybrook", 248, 351, "Potter of Hearthrow", "Hearthrow, Coralhearth", "male", 70, "buzz", "#c8c0b8", "apron", "none", "#8a5a3a", "#e8d098", body="hunched", face="mature", expr="calm", skin="#c89468", lines=["Gen Claybrook. Seventy years of clay and I still do not know what it wants. I just listen.", "The kiln is older than the road. I light it when the clay is ready, not before.", "A cup should feel like it has been in your hand before you pick it up."])
add("aya_millward", "Aya Millward", 264, 351, "Keeper of the Hearthrow Cane Mill", "Hearthrow, Coralhearth", "female", 36, "ponytail", "#2a1a14", "pasture", "basket", "#7a8a4a", "#f0e8d8", expr="smile", skin="#c89468", lines=["Aya Millward. The press turns slowly, and so do I. It saves the machinery.", "Rei makes the doughnuts from my sugar and takes all the credit. We trade jokes about it.", "Stand here a minute and smell the cane. Better than any perfume in the kingdoms."])
add("may_flowerbell", "May Flowerbell", 271, 396, "Florist of Moonbell", MB, "female", 34, "waves", "#7a4a3a", "pasture", "herb", "#6a8a5a", "#e8b8c8", expr="smile", skin="#d8a878", lines=["May Flowerbell. Everything here was planted by someone in no hurry. That is the whole secret.", "Flowers do not like being rushed or being watched. I pretend to look at the sky.", "Take a bellflower. They ring in the wind if you listen. Not out loud. More inside."], likes=["green_tea", "honey"], quest="mays_first_bloom")
add("noor_mothwing", "Noor Mothwing", 246, 396, "Innkeeper of the Lantern Moth Inn", MB, "female", 52, "braid", "#5a4a5a", "robe", "none", "#6a4a8a", "#e8d8f0", expr="calm", skin="#c89468", lines=["Noor Mothwing. The lanterns are for the moths. The moths are for the guests. The guests are for me.", "Please do not catch them. They come to see the lights, the same as you.", "The back rooms face the forest. At night you can hear it breathing."])
add("wren_stitchley", "Wren Stitchley", 240, 396, "Keeper of Indigo and Ivy", MB, "female", 29, "bob", "#2a2a3a", "casual_flannel", "none", "#3a4a7a", "#a8c8a0", expr="smile", skin="#d8a878", lines=["Wren Stitchley. Indigo from Silkwood, ivy from the forest edge, and thread from whoever has the patience.", "Blue is a slow color. It takes a day to turn. I like clothes that took their time.", "Try a few. The mirror in the corner is honest, but kind."])
add("fenn_tidewater", "Fenn Tidewater", 265, 396, "Keeper of Mangrove Swim", MB, "male", 33, "waves", "#3a2a1a", "swim_trunks", "none", "#2a9a7a", "#f0e8d8", body="athletic", expr="smile", skin="#c89468", lines=["Fenn Tidewater. The mangroves clean the water and the water cleans me. We have an arrangement.", "The water here is green and very still. I swim out to the roots at dawn.", "Take anything that fits the mood. The mood is always quiet."], face="angular")
add("poppy_steepwell", "Poppy Steepwell", 234, 396, "Keeper of the Bell Tea Room", MB, "female", 61, "bob", "#b8b0b8", "apron", "none", "#4a7a5a", "#e8d098", expr="smile", skin="#d8a878", lines=["Poppy Steepwell. The first steep is hello, the second is the story, the third is goodbye.", "May grows the flowers and I drink them. We call it a partnership.", "Bellflower tea tastes like a quiet afternoon. I cannot explain it better. Try it."])
add("lio_marshby", "Lio Marshby", 238, 404, "Harbormaster and mangrove guide of Moonbell", MB, "male", 29, "swept", "#2a2018", "ranger", "none", "#4a7a6a", "#e8d098", body="athletic", expr="smile", skin="#c89468", lines=["Lio Marshby. I tie boats up and I guide people through the mangroves, in whichever order they ask.", "The roots look like a maze, but they only go one way. You follow the water.", "If you see a moth bigger than your hand, that is just Moonbell saying hello."], face="angular")
add("cobb_marketfield", "Cobb Marketfield", 268, 404, "Keeper of Moonbell Market", MB, "male", 55, "buzz", "#8a8480", "apron", "basket", "#7a5a3a", "#e8d098", body="broad", face="mature", expr="calm", skin="#c89468", lines=["Cobb Marketfield. Bread at dawn, honey at noon, and the forest takes the rest of the day.", "Prices are fair and the bread is better. I keep both things simple.", "Ask me about the moths. I have a long story. It involves a pie."])
add("pip_loomsley", "Pip Loomsley", 242, 420, "Weaver of Silkwood", "Silkwood, Moonbell", "male", 39, "swept", "#4a3a2a", "tunic", "none", "#8a4a6a", "#e8d8b0", expr="calm", skin="#d8a878", lines=["Pip Loomsley. The loom has been running since I was a boy. I just keep it company.", "Silk is patient. You learn from it, or you tangle.", "Look at this one. Silver thread, blue border. Took me a month. Worth every day."], face="angular")
add("asa_vatwright", "Asa Vatwright", 268, 420, "Dyer of Silkwood", "Silkwood, Moonbell", "female", 45, "ponytail", "#2a2a3a", "apron", "none", "#2a3a6a", "#a8b8e8", expr="smile", skin="#d8a878", lines=["Asa Vatwright. See my hands? Blue to the wrist. It is not dirt, it is experience.", "Indigo is alive. You keep the vat warm, you talk to it, and it gives you blue.", "A good blue comes in layers. Do not rush a layer."])
for a, k in P: person(*a, **k)
# everyone stands two tiles south of their own door (never in a doorway, never on a road)
AT = {"dan_smithton": "ch_forge", "kana_hearthwell": "ch_inn", "maya_threadgold": "cl_coralhearth_cloth", "sora_waveley": "cl_coralhearth_swim", "hiro_saltmarsh": "ch_diner", "rei_canefield": "ch_sweets", "nami_netley": "ch_fish", "teru_netley": "ch_hall", "gen_claybrook": "ch_pottery", "aya_millward": "ch_canemill",
      "may_flowerbell": "mb_florist", "noor_mothwing": "mb_inn", "wren_stitchley": "cl_moonbell_cloth", "fenn_tidewater": "cl_moonbell_swim", "poppy_steepwell": "mb_tea", "lio_marshby": "mb_hall", "cobb_marketfield": "mb_market", "pip_loomsley": "mb_loom", "asa_vatwright": "mb_dye"}
for n in NJ["npcs"]:
    if n["id"] in AT:
        d = next(b for b in BUILD if b["id"] == AT[n["id"]])["door"]; n["x"], n["y"] = d[0], d[1] + 2
        if rows[n["y"]][n["x"]] not in ".,": rows[n["y"]][n["x"]] = "."
# the Lane Warden at the Terrace Pier
cand = [(x, y) for y in range(254, 262) for x in range(300, 313) if rows[y][x] in ".,"]
wx, wy = min(cand, key=lambda c: abs(c[0] - 308) + abs(c[1] - 259))
person("pell_harrow", "Pell Harrow", wx, wy, "Lane Warden of the Maritime Guild at the Terrace Pier", "Platinum Terrace Pier, Kingdom 9", "male", 52, "swept", "#8a8480", "coat", "scroll", "#2a4a6a", "#d8c8a0", body="athletic", face="mature", expr="calm", skin="#d8a878", asym="cross-body strap", pose="watchful", flow="coat hem",
       lines=["Pell Harrow, Lane Warden. The Southern Lane has been closed to private craft since before the pier was painted.", "Two quiet islands lie along it. The Guild never charted them, and nobody has complained, which is how you know they are good.", "If you want the charter, ask me about the Southern Charter. It is mostly stamps."], quest="southern_charter")
# ---- 9. quests
def step(text, npc, dialog, wait=None, **x):
    s = {"text": text, "trigger": {"type": "talk", "npc": npc}, "dialog": dialog, **x}
    if wait: s["wait"] = wait
    return s
upsert(QZ["quests"], {"id": "southern_charter", "title": "The Southern Charter", "giver": "pell_harrow", "mapPin": True, "appearsWhen": [{"type": "flag", "id": "k9AcrossSeaDone"}],
  "hint": "Pell Harrow, the Lane Warden at the Terrace Pier, can open the Southern Lane.",
  "steps": [step("Talk to Pell Harrow at the Terrace Pier.", "pell_harrow", [["Pell Harrow", "The Southern Lane is chained to private craft. A charter opens it, and a charter wants two stamps."], ["Pell Harrow", "The first from the Harbormaster of Northern Platinum, Ning Marlowe. The second from Wen Halloran at Customs. Take your time. Nobody here is rushing you."]]),
            step("Ask Ning Marlowe for the harbor stamp.", "ning_marlowe", [["Ning Marlowe", "Pell sent you? Then you are going south. The water there is quiet and the islands are quieter."], ["Ning Marlowe", "Stamped. The Harbor Office says the lane is yours as far as I am concerned. Do not feed the turtles. They know."]], [["Pell Harrow", "Ning Marlowe at the Northern Platinum Harbor Office first. The stamp is hers."]]),
            step("Ask Wen Halloran for the customs stamp.", "wen_halloran", [["Wen Halloran", "Anything to declare for the south? A mood? A rumor? Good, those are free."], ["Wen Halloran", "Stamped twice, for luck. Tell Pell I said hello, and that I still owe him a tea."]], [["Pell Harrow", "The customs stamp is Wen Halloran's, in Northern Platinum. He will want to know if you have anything to declare."]]),
            step("Bring both stamps back to Pell Harrow.", "pell_harrow", [["Pell Harrow", "Two stamps and a very patient face. That is all the Guild asks."], ["Pell Harrow", "The Southern Lane Charter. The chain is unhooked for you. Two islands lie ahead, Coralhearth and Moonbell. Go slowly. They would prefer it."]], [["Pell Harrow", "Both stamps, please. Ning Marlowe and Wen Halloran."]])],
  "reward": {"gold": 0, "give": {"lane_charter": 1}, "flags": {"islesOpen": True, "southernCharterDone": True}}})
upsert(QZ["quests"], {"id": "dans_slow_morning", "title": "Dan's Slow Morning", "giver": "dan_smithton", "mapPin": True, "appearsWhen": [{"type": "discovered", "id": "coralhearth"}],
  "hint": "Dan Smithton at the Smithton Forge in Coralhearth wants company for a slow morning.",
  "steps": [step("Talk to Dan Smithton at the forge.", "dan_smithton", [["Dan Smithton", "I have a horseshoe half done. I could finish it in an hour, or in a week. I want to finish it the slow way, and I want a witness."], ["Dan Smithton", "Walk the island first. Ask Teru Netley at the Harbor Hall about the big one that got away, then Gen Claybrook at Hearthrow how he knows when a cup is done."]]),
            step("Ask Teru Netley about the big one that got away.", "teru_netley", [["Teru Netley", "Dan sent you? He thinks I tell the story too often. I tell it exactly as often as it is true."], ["Teru Netley", "The big one was as long as my boat, and it looked at me, and it decided to let me live. I thanked it. That is the whole story. The rest is Nami being kind."]], [["Dan Smithton", "Teru Netley, at the Harbor Hall. Bring a stool."]]),
            step("Ask Gen Claybrook how he knows a cup is done.", "gen_claybrook", [["Gen Claybrook", "Dan wants to know? Tell him a cup is done when you stop wanting to fix it."], ["Gen Claybrook", "Seventy years of cups, and the best one is the one I stopped touching. Tell Dan that."]], [["Dan Smithton", "Gen Claybrook, in Hearthrow. Walk south along the spine. Do not run."]]),
            step("Tell Dan what you heard.", "dan_smithton", [["Dan Smithton", "So it is done when you stop wanting to fix it. Hm. I thought that was just me being lazy."], ["Dan Smithton", "Take this. I finished it while you were gone. It took the whole morning, which is exactly how long it should have taken."]], [["Dan Smithton", "Teru first, then Gen. There is no rush. I mean that."]])],
  "reward": {"gold": 400, "give": {"dans_horseshoe": 1}, "flags": {"coralhearthDone": True}}})
upsert(QZ["quests"], {"id": "mays_first_bloom", "title": "May's First Bloom", "giver": "may_flowerbell", "mapPin": True, "appearsWhen": [{"type": "discovered", "id": "moonbell"}],
  "hint": "May Flowerbell at Flowerbell Gardens in Moonbell has a bellflower that has not opened yet.",
  "steps": [step("Talk to May Flowerbell at the gardens.", "may_flowerbell", [["May Flowerbell", "See that bellflower, third row? It has been a bud for nine days. I have been told it will open when it is ready."], ["May Flowerbell", "Ask Poppy at the Bell Tea Room what she waits for, and Asa at the dye house how long blue takes to turn. Then come back and wait with me."]]),
            step("Ask Poppy Steepwell what she waits for.", "poppy_steepwell", [["Poppy Steepwell", "May sent you? I wait for the third steep. Nothing good happens before it."], ["Poppy Steepwell", "Tell her the bud is not late. It is early for the next thing."]], [["May Flowerbell", "Poppy Steepwell at the Bell Tea Room. Have the tea, it is part of the answer."]]),
            step("Ask Asa Vatwright how long blue takes to turn.", "asa_vatwright", [["Asa Vatwright", "A day for the first blue. A week for the good blue. A lifetime for the blue that makes people stop and look."], ["Asa Vatwright", "Tell May the bud is a week in. She is fine."]], [["May Flowerbell", "Asa Vatwright at the Silkwood Dye House, south along the spine."]]),
            step("Wait with May at the gardens.", "may_flowerbell", [["May Flowerbell", "Nine days, and then you walked in. Look. It opened."], ["May Flowerbell", "Take it. I pressed the first one for you. It rings if you hold it close, a little."]], [["May Flowerbell", "Poppy and Asa first. Then come and sit with me. We will see."]])],
  "reward": {"gold": 400, "give": {"mays_bellflower": 1}, "flags": {"moonbellDone": True}}})
# ---- 10. the two followers, with lines that are their own
def follower(fid, perk, ptext, role, weapon, hit, ms, lines):
    nm = next(n["name"] for n in NJ["npcs"] if n["id"] == fid); first = nm.split()[0]
    upsert(FJ["followers"], {"id": fid, "perk": perk, "perkText": first + " " + ptext, "role": "combat", "roleLabel": role, "weapon": weapon, "hit": hit, "everyMs": ms, "join": lines["join"][0], "advice": [], "buffName": first + "'s Way", "buffText": first + " " + ptext,
        "talk": {"join": lines["join"], "kinship": lines["kin"], "romance": lines["rom"], "later": {"any": lines["later"], "kinship": lines["later_kin"], "romance": lines["later_rom"]}}})
follower("dan_smithton", {"defense": 2, "xp_smithing": 15}, "takes 2 less damage and earns 15 percent more Smithing XP while he is with you. He works at his own pace and never loses a fight to impatience.", "Slow forge hammer", "hammer", 8, 1300, dict(
 join=["Dan Smithton. Take me along. I have never seen the rest of the kingdoms, and I do not plan to see them quickly.", "I carry a hammer and a lot of patience. The hammer is for the road. The patience is for you.", "If you find a good anvil, tell me. I can tell you its whole life from the sound.", "I fight slowly and I do not miss. Do not hurry me, and nobody gets hurt that did not have it coming.", "Keep your sword sharp. Not the edge, the thought. A dull thought chips on the first hit.", "I will walk behind you for the first mile and beside you after. Please do not read anything into that. I am just old and thinking.", "If a thing is worth making, it is worth making twice. The first time teaches you how.", "Right. Lead on, and walk a little slower than you want to. It is a good habit."],
 kin=["You do not rush the hammer. That is rare. Most people want the result without the work.", "I have not had a friend who listens to iron in years. You listen to me. It is nearly the same.", "I left the forge for you. I did not think I would. I did not mind.", "When you are tired, say so. I will find a good rock. We will sit. That is plenty."],
 rom=["I made you something. It is crooked. It is the crooked I meant. Please keep it.", "You make me want to finish things faster, and I have never wanted that before. I am confused and happy.", "Walk with me to the water. I do not need to say anything. I just want you there.", "I have been making horseshoes for luck for thirty years. I think it worked out.", "I am not good with words. I am good with iron. So here is a ring I forged, with no hurry at all, over a very long month.", "Stay. The forge is warm and the work will wait. I would rather you were here."],
 later=["Back at the forge, the iron is cool and the quiet is good. Come visit.", "The island is the same. Teru is still telling the story. Gen is still on cup one hundred.", "I kept your cup. It sits on the shelf and I say hello to it."],
 later_kin=["I made a bench by the forge. Two seats. The second is for you.", "Some mornings I wait for your footsteps. They are always late. I always forgive them."],
 later_rom=["I carved your name into the handle of the new hammer. Do not tell Teru. He will tell the story.", "The tide is slow tonight. So am I. Stay a little longer."]))
follower("may_flowerbell", {"xp_farming": 12, "luckPct": 3}, "earns 12 percent more Farming XP and a little luck. Flowers open near her, and so, quietly, do people.", "Garden staff caster", "staff", 5, 1100, dict(
 join=["May Flowerbell! Take me along, and I will pot a flower in every town. It will be a better world by the end.", "I bring a staff, a trowel and a very small kettle. All three are useful in the right hands.", "Slow is not a flaw. Slow is how you see the little things that matter, like the bud in the crack in the road.", "If you start to worry, say so. I will find something blooming. It always helps.", "I will fight if I have to. I do not enjoy it. I make a face. Please do not tell the flowers.", "I know the name of every plant I have ever met. It is a short list so far. Let us make it longer.", "When you rest, look up. People forget about the sky. It is the best garden there is.", "Right. Let us go. Walk slowly, and the road will give you things."],
 kin=["You noticed the bellflower. Most people only see the big flowers. You are quiet, like a good gardener.", "I have only had plants to talk to for years. You answer back, and I like it very much.", "I would have followed you without the staff, the trowel or the kettle. I want you to know that.", "If you are ever lost, find something blooming and follow the bees. They know where the sweet things are."],
 rom=["I pressed a flower for you. It is not a gift, exactly. It is a promise that I will remember the day.", "You make me feel like a bud that has been waiting. I think I am almost open.", "Sit with me under the willow. We do not need to talk. The flowers do that for us.", "I have grown a lot of things, and I think you are my favorite. Do not tell the roses.", "I planted a row for you in Moonbell. It will not bloom for a year. I do not mind. I like waiting for good things.", "Stay with me. Not forever, if that is too much. Just for the next bloom, and then the one after."],
 later=["The gardens are fine without me. They have your name in the third row.", "Moonbell is quiet. The moths ask about you. I tell them you are traveling.", "I kept the first bloom. It rings if you hold it close. I hold it close."],
 later_kin=["Poppy asks about you every morning. I tell her you will come back. She makes extra tea in case.", "I planted a little bench near the bellflowers. Sit whenever you like."],
 later_rom=["I wrote your name in the soil with a stick. By spring it will bloom the shape of your smile.", "The night is soft and the moths are out. I wish you were here to see them."]))
for n in NJ["npcs"]:
    if n["id"] in ("dan_smithton", "may_flowerbell"): n["lines"] = [x for x in n["lines"]]
# ---- 11. the Ning and Wen quest hooks need no stage; the lore registry
grp = CJ["people"].setdefault("The Southern Sea (proposed)", [])
for a, k in P:
    pid, nm, x, y, role, where = a[:6]
    upsert(grp, {"name": nm, "where": where + ", Kingdom 9", "who": role + ".", "unique": "Lives on one of the two quiet islands before Kingdom 10.", "design": {"appearance": "See sprite recipe.", "signature": "A slow, unhurried manner", "hook": "The Southern Sea"}, "setting": "Kingdom 9, the Southern Sea", "proposed": True}, "name")
upsert(grp, {"name": "Pell Harrow", "where": "Platinum Terrace Pier, Kingdom 9", "who": "Lane Warden of the Maritime Guild.", "unique": "Opens the Southern Lane with the Southern Charter.", "design": {"appearance": "See sprite recipe.", "signature": "Stamps", "hook": "The Southern Lane"}, "setting": "Kingdom 9", "proposed": True}, "name")
# ---- write everything
WJ["rows"] = ["".join(r) for r in rows]
save("data/world.json", WJ); save("data/platinum.json", PJ); save("data/npcs.json", NJ); save("data/businesses.json", BZ); save("data/items.json", IJ); save("data/wardrobe.json", WD)
save("data/followers.json", FJ); save("data/quests.json", QZ); save("data/seazones.json", SZ); save("data/worldmap.json", MJ)
(R / "docs/lore/characters.json").write_text(json.dumps(CJ, indent=1, ensure_ascii=False) + "\n")
txt = (R / "data/sprites.json").read_text(); a = txt.index('\n "people": '); b = txt.index('\n "mobs": ')
(R / "data/sprites.json").write_text(txt[:a] + '\n "people": ' + json.dumps(SP["people"], indent=1, ensure_ascii=False).replace("\n", "\n ") + "," + txt[b:])
print("islands built:", len(BUILD), "buildings,", len(P) + 1, "people")
