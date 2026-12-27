#!/usr/bin/env python3
"""v0.46.17 Kingdom 10: the land (DRAFT). Run AFTER build_isles.py. Idempotent on a fresh data checkout.
A new continental region carved into the empty south of the map (x 292 to 912, y 649 to 906), reached by sea along its north coast and by ferry from the two islands.
  Markmel (30 percent), the Central Territories with six independent towns and three open battlefields (35), Zelt (18) and Fau (17).
Geography, roads, settlements and people first; the war campaign comes later. All names are our own or Nate's established names; lore is DRAFT. Player text: no em dashes."""
import json, pathlib, random, math, heapq, copy, sys
R = pathlib.Path(__file__).resolve().parent.parent
sys.path.insert(0, str(R / "tools"))
from k10_people import LEADERS, GENERALS
load = lambda p: json.loads((R / p).read_text()); save = lambda p, o, ind=1: (R / p).write_text(json.dumps(o, indent=ind, ensure_ascii=False) + "\n")
def upsert(lst, o, key="id"):
    for i, x in enumerate(lst):
        if x.get(key) == o[key]: lst[i] = o; return
    lst.append(o)
WJ = load("data/world.json"); PJ = load("data/platinum.json"); NJ = load("data/npcs.json"); BZ = load("data/businesses.json"); IJ = load("data/items.json")
WD = load("data/wardrobe.json"); SZ = load("data/seazones.json"); MJ = load("data/worldmap.json"); CJ = load("docs/lore/characters.json"); SP = load("data/sprites.json")
rows = [list(r) for r in WJ["rows"]]
rng = random.Random(4710)
BOX = (292, 649, 912, 906)
# ---- 1. the sea around the new land (it joins the existing sea band along y 648)
for y in range(BOX[1], BOX[3] + 1):
    for x in range(BOX[0], BOX[2] + 1):
        assert rows[y][x] in "H~", (x, y, rows[y][x]); rows[y][x] = "~"
# ---- 2. the land mask: an irregular continent with two harbor bays on the north coast
CX, CY, RX, RY = 600, 778, 260, 106
PH = [rng.uniform(0, 6.28) for _ in range(5)]
def rad(th): return 1 + .06 * math.sin(2 * th + PH[0]) + .05 * math.sin(3 * th + PH[1]) + .035 * math.sin(5 * th + PH[2]) + .028 * math.sin(8 * th + PH[3]) + .02 * math.sin(13 * th + PH[4])
BAYS = [(402, 676, 12), (640, 676, 9), (846, 742, 10)]
land = set()
for y in range(BOX[1] + 10, BOX[3] - 10):
    for x in range(BOX[0] + 10, BOX[2] - 10):
        dx, dy = (x - CX) / RX, (y - CY) / RY
        if dx * dx + dy * dy <= rad(math.atan2(dy, dx)) ** 2 and not any((x - bx) ** 2 + (y - by) ** 2 <= br * br for bx, by, br in BAYS): land.add((x, y))
# ---- 3. the four regions: a weighted Voronoi tuned to the planned shares
SEEDS = {"M": [(430, 735)], "C": [(650, 718), (590, 796)], "Z": [(470, 852)], "F": [(765, 846)]}; TARGET = {"M": 0.38, "C": 0.27, "Z": .18, "F": .17}; GOAL = {"M": .30, "C": .35, "Z": .18, "F": .17}
w = {k: 0.0 for k in SEEDS}; KS = list(SEEDS)
D2 = {p: [min((p[0] - sx) ** 2 + (p[1] - sy) ** 2 for sx, sy in SEEDS[k]) for k in KS] for p in land}
def assign(): return {p: KS[min(range(4), key=lambda i: d[i] - w[KS[i]])] for p, d in D2.items()}
for _ in range(100):
    reg = assign(); cnt = {k: 0 for k in SEEDS}
    for r_ in reg.values(): cnt[r_] += 1
    for k in SEEDS: w[k] += (TARGET[k] - cnt[k] / len(land)) * 60000
reg = assign()
def ash_x(y): return 528 + round(7 * math.sin((y - 668) / 19) + 3 * math.sin((y - 668) / 7))
for (x, y), r_ in list(reg.items()):                       # the Ash River is the border between Markmel and the Central Territories
    if y < 812 and r_ in "MC" and abs(x - ash_x(y)) < 60: reg[(x, y)] = "M" if x < ash_x(y) else "C"
SHARE = {k: round(sum(1 for v in reg.values() if v == k) / len(land), 3) for k in SEEDS}
RN = {"M": "markmel", "C": "central", "Z": "zelt", "F": "fau"}
import os
if os.environ.get("K10DEBUG"):
    from PIL import Image
    im = Image.new("RGB", (BOX[2] - BOX[0] + 1, BOX[3] - BOX[1] + 1), (50, 110, 190)); col = {"M": (140, 90, 190), "C": (90, 170, 80), "Z": (220, 190, 60), "F": (150, 160, 190)}
    for (x, y), r_ in reg.items(): im.putpixel((x - BOX[0], y - BOX[1]), col[r_])
    im.save("/tmp/k10reg.png"); print(SHARE, len(land)); raise SystemExit
# ---- 4. the ground: grass and groves by region, beaches on every shore
def near_sea(x, y, d):
    return any((x + i, y + j) not in land for i in range(-d, d + 1) for j in range(-d, d + 1))
TR = {"M": [("N", .045), ("e", .02), ("c", .025), ("Z", .018), ("\u03c0", .012)], "C": [("N", .02), ("w", .012), ("x", .008)], "Z": [("S", .02), ("c", .03), ("\u03bb", .02), ("\u03c0", .015)], "F": [("x", .06), ("v", .03), ("d", .025)]}
for (x, y), r_ in reg.items():
    ch = "n" if near_sea(x, y, 2) else ("," if rng.random() < (.55 if r_ == "F" else .25) else ".")
    if ch in ".,":
        q = rng.random(); acc = 0
        for t, p in TR[r_]:
            acc += p
            if q < acc: ch = t; break
    rows[y][x] = ch
# forests (dense groves that give the central lands cover without blocking the open grassland)
FORESTS = [(606, 698, 16, 11, "w"), (556, 758, 13, 10, "x"), (716, 698, 11, 7, "N"), (380, 770, 20, 12, "e"), (790, 800, 17, 11, "x")]
for fx, fy, frx, fry, tc in FORESTS:
    for y in range(fy - fry, fy + fry + 1):
        for x in range(fx - frx, fx + frx + 1):
            if (x, y) in land and rows[y][x] not in "n~" and ((x - fx) / frx) ** 2 + ((y - fy) / fry) ** 2 <= 1 and rng.random() < .6: rows[y][x] = tc
# ---- 5. rivers and lakes
def river(pts, wd=2):
    out = []
    for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
        n = max(abs(x1 - x0), abs(y1 - y0))
        for i in range(n + 1): out.append((round(x0 + (x1 - x0) * i / n), round(y0 + (y1 - y0) * i / n)))
    for x, y in out:
        for i in range(wd):
            for j in range(wd):
                if (x + i, y + j) in land and rows[y + j][x + i] not in "H": rows[y + j][x + i] = "~"
    return out
ASH = [(ash_x(y), y) for y in range(660, 812, 3)]
river(ASH, 3)
river([(700, 806), (722, 790), (748, 776), (782, 768), (818, 756), (850, 744)], 2)
LAKES = [(702, 738, 13, 8), (472, 708, 6, 4), (730, 712, 6, 4), (672, 722, 5, 3), (744, 764, 7, 4), (690, 702, 4, 3)]
for lx, ly, lrx, lry in LAKES:
    for y in range(ly - lry, ly + lry + 1):
        for x in range(lx - lrx, lx + lrx + 1):
            if ((x - lx) / lrx) ** 2 + ((y - ly) / lry) ** 2 <= 1 and (x, y) in land: rows[y][x] = "~"
wet = lambda x, y: rows[y][x] == "~"
def blob(cx, cy, rx, ry, fn):
    for y in range(cy - ry, cy + ry + 1):
        for x in range(cx - rx, cx + rx + 1):
            if (x, y) in land and ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1 and rows[y][x] not in "n": fn(x, y)
def marsh(x, y):                                           # the Amber Marshes: pools, reeds and wet grass
    q = rng.random(); rows[y][x] = "~" if q < .2 else ("," if q < .62 else ("\u0192" if q < .7 else "."))
def highland(x, y):                                        # the Golden Highlands: stony, tawny grass with rock outcrops
    q = rng.random(); rows[y][x] = "H" if q < .06 else ("," if q < .8 else rows[y][x])
def silverwood(x, y):                                      # the Silverwood Forest: dense pine, spruce and fir
    q = rng.random(); rows[y][x] = rng.choice("xvdwx") if q < .72 else ("," if q < .85 else ".")
blob(588, 848, 38, 20, marsh); blob(505, 815, 32, 16, highland); blob(690, 790, 26, 20, silverwood)
# ---- 6. settlements: sites, streets and buildings
BLOCK = set(); RESERVED = []; DOORS = {}; GATES = {}; BUILD = []; NEED = []
def region_at(x, y): return reg.get((x, y))
def site_ok(x0, y0, x1, y1):
    return all((x, y) in land and rows[y][x] not in "~H" and not wet(x, y) for y in range(y0, y1 + 1) for x in range(x0, x1 + 1)) and not any(not (x1 < a or x0 > c or y1 < b or y0 > d) for a, b, c, d in RESERVED)
def B(i, nm, look, roof, kind="shop", w=5, h=4, stock="general", keeper=None, flav="", hours=None): return dict(id=i, name=nm, look=look, roof=roof, kind=kind, w=w, h=h, stock=stock, keeper=keeper, flav=flav, hours=hours)
def town(tid, name, cx, cy, specs, want, plaza=True):
    """Two streets (doors on each), a 4 wide gap in the middle for the spine. Row A faces street y=cy; row B faces street y=cy+8."""
    a = specs[0::2]; b = specs[1::2]
    def groups(lst): return lst[: (len(lst) + 1) // 2], lst[(len(lst) + 1) // 2:]
    def ext(lst):
        l, r = groups(lst); f = lambda g: sum(s["w"] for s in g) + 2 * max(0, len(g) - 1) + 2
        return f(l), f(r)
    half = max(max(ext(lst)) for lst in (a, b) if lst) + 3
    maxh = max(s["h"] for s in specs)
    cand = sorted(((dx * dx + dy * dy, cx + dx, cy + dy) for dx in range(-70, 71) for dy in range(-45, 46)), key=lambda c: c[0])
    for _, sx, sy in cand:
        x0, x1, y0, y1 = sx - half - 2, sx + half + 2, sy - maxh - 2, sy + 8 + 3
        if region_at(sx, sy) == want and site_ok(x0, y0, x1, y1): break
    else: raise SystemExit("no site for " + tid)
    cx, cy = sx, sy
    RESERVED.append((x0, y0, x1, y1))
    for y in range(y0, y1 + 1):
        for x in range(x0, x1 + 1):
            if rows[y][x] not in "~H": rows[y][x] = "."
    for (lst, street) in ((a, cy), (b, cy + 8)):
        left, right = groups(lst)
        for side, grp in ((-1, left), (1, right)):
            x = cx - 2 if side < 0 else cx + 2
            seq = grp if side > 0 else list(reversed(grp))
            for s in seq:
                bx = x if side > 0 else x - s["w"]
                s["x"], s["y"] = bx, street - s["h"]; s["door"] = [bx + s["w"] // 2, street]
                x = bx + s["w"] + 2 if side > 0 else bx - 2
                for yy in range(s["y"], s["y"] + s["h"]):
                    for xx in range(s["x"] - 1, s["x"] + s["w"] + 1): BLOCK.add((xx, yy)); rows[yy][xx] = "."
                s["town"] = tid; BUILD.append(s); DOORS[s["id"]] = tuple(s["door"])
        for xx in range(cx - half + 1, cx + half):
            if rows[street][xx] not in "~H": rows[street][xx] = ":"
    for yy in range(cy, cy + 9):
        for xx in (cx, cx + 1): rows[yy][xx] = ":"
    for yy in range(cy, cy + 3):
        for xx in range(cx - 1, cx + 2):
            if plaza: rows[yy][xx] = "P"
    gates = [(cx - half + 1, cy), (cx + half - 1, cy), (cx - half + 1, cy + 8), (cx + half - 1, cy + 8), (cx, cy - 1), (cx, cy + 9)]
    GATES[tid] = dict(name=name, cx=cx, cy=cy, rect=[x0, y0, x1, y1], gates=gates)
    return GATES[tid]
LK = ["machiya", "shoin", "sukiya", "lodge", "teahouse", "forum", "quayhouse", "pagoda", "walawwa", "gassho", "redhall"]
def K(i, nm, g, age, hair, hc, outfit, prop, prim, acc, **kw): return dict(id=i, name=nm, gender=g, age=age, hair=hair, hc=hc, outfit=outfit, prop=prop, prim=prim, acc=acc, kw=kw)
# --- the specs. Each keeper is a proposed person. 'flav' is one line of the keeper's own.
MARKMEL = [
 B("mk_palace", "Markmel Royal Palace", "wardhall", "#6a3a8a", "hall", 9, 6, None, K("steward_percy_vane", "Percy Vane", "male", 60, "buzz", "#9a9a9a", "formal_tabard", "none", "#5a2a7a", "#d8b858", face="mature", expr="calm"), "The palace came through the Rift without a cracked tile. Please do not be the first to crack one."),
 B("mk_inn", "The Crown Inn", "walawwa", "#a8402a", "shop", 6, 5, "inn", K("edda_brightwell", "Edda Brightwell", "female", 55, "braid", "#b8a8a0", "robe", "basket", "#a8402a", "#e8d098"), "The Crown Inn has been the kingdom's front room since before the Rift. Everyone ends up here sooner or later."),
 B("cl_markmel_cloth", "Melos Fashions", "forum", "#7a4a8a", "shop", 5, 4, "cloth", K("lena_hartwick", "Lena Hartwick", "female", 33, "waves", "#4a2a2a", "casual_tee", "none", "#7a4a8a", "#f0e8d8"), "Court cuts and country comfort, side by side. Open 9 am to 8 pm."),
 B("cl_markmel_swim", "Melos Bay Swim", "boathouse", "#2a8ac8", "shop", 5, 4, "swim", K("cade_seaborne", "Cade Seaborne", "male", 28, "swept", "#3a2a1a", "swim_board", "none", "#2a8ac8", "#f0e8d8", face="angular"), "The bay is gentle in the mornings and the royal beach is open to everyone. Open 9 am to 8 pm."),
 B("mk_armory", "Royal Armory", "redhall", "#4a4a6a", "blacksmith", 5, 4, "forge", K("brann_hammerfield", "Brann Hammerfield", "male", 50, "buzz", "#6a6058", "apron", "hammer", "#6a3a2a", "#d8c8a0", face="mature", body="broad"), "The armory lost half its stock in the Rift. We are making it again, slowly."),
 B("mk_market", "Crown Market", "lodge", "#7a5a3a", "shop", 5, 4, "market", K("olin_cartwright", "Olin Cartwright", "male", 44, "swept", "#5a4a3a", "apron", "satchel", "#7a5a3a", "#e8d098", face="mature"), "Orchard fruit, river fish and the best bread north of the Ash."),
 B("mk_champions", "Champions' Hall", "quayhouse", "#4a5a7a", "hall", 6, 4, None, K("captain_alda_stone", "Captain Alda Stone", "female", 41, "bob", "#3a3a3a", "warden", "spear", "#4a5a7a", "#d8d8e0", face="mature", expr="calm"), "The Royal Guard drills in the yard behind this hall. Visitors are welcome to watch and not to comment."),
 B("mk_council", "Council House", "forum", "#d8d0b0", "hall", 5, 4, None, K("rector_aldous_penn", "Rector Aldous Penn", "male", 58, "waves", "#8a8a8a", "formal_scholar", "book", "#5a6a8a", "#e8d8a0", face="mature"), "The Council House is where Markmel argues politely. It is a skill we have in abundance."),
]
HARBOR = [
 B("mh_office", "Melos Harbor Office", "dockshed", "#5a6a7a", "hall", 5, 4, None, K("josse_tidewell", "Josse Tidewell", "male", 49, "buzz", "#6a6a6a", "coat", "scroll", "#3a5a7a", "#d8c8a0", face="mature"), "Berths, tolls and the Southern Ferry timetable, all in the same drawer. Ask politely and I will find the right one."),
 B("mh_fish", "Brinewood Fish Stall", "dockshed", "#5a7a8a", "shop", 5, 4, "fish", K("nell_brinewood", "Nell Brinewood", "female", 38, "ponytail", "#3a2a1a", "apron", "fish", "#5a7a8a", "#e8d8b0"), "Whatever the boats brought in, fresh and cold. Ask what is best today and I will tell you the truth."),
 B("mh_ferry", "Southern Ferry House", "quayhouse", "#4a6a8a", "hall", 5, 4, None, K("tobin_oarsley", "Tobin Oarsley", "male", 57, "buzz", "#8a8a8a", "tunic", "none", "#4a6a8a", "#d8c8a0", face="mature"), "The ferry runs to Coralhearth and Moonbell when the weather is polite. I have never known it to be rude."),
]
TIDEWATCH = [
 B("tw_nets", "Tidewatch Net House", "stilt", "#5a6a7a", "shop", 5, 4, "fish", K("ansel_netter", "Ansel Netter", "male", 62, "buzz", "#aaaaaa", "tunic", "fish", "#5a6a7a", "#e8d8b0", face="mature", body="hunched"), "Nets, floats and a good view of every boat that has ever come home late."),
 B("tw_hall", "Tidewatch Hall", "gassho", "#8a6a4a", "hall", 5, 4, None, K("mara_shellcomb", "Mara Shellcomb", "female", 45, "bob", "#4a3a3a", "apron", "basket", "#8a6a4a", "#e8d098"), "Tidewatch Hall hosts every wedding, wake and argument in the village. Sometimes in one afternoon."),
]
ORCHARD = [
 B("oe_orchard", "Applegate Orchard", "sukiya", "#a84a3a", "shop", 5, 4, "farm", K("fern_applegate", "Fern Applegate", "female", 52, "braid", "#7a6a5a", "pasture", "basket", "#7a8a4a", "#e8c8a0"), "The apple trees came through the Rift fine. It was the bees we worried about, and they are back."),
 B("oe_barn", "Barleycorn Farm", "lodge", "#7a6a3a", "shop", 5, 4, "farm", K("wat_barleycorn", "Wat Barleycorn", "male", 47, "swept", "#6a4a2a", "pasture", "none", "#7a6a3a", "#e8d098", face="mature"), "Grain, milk and a rooster that has never been right about the time."),
]
NEUTRAL = {
 "greenford": ("Greenford", "Agricultural town: food and supplies", [
   B("gf_inn", "The Reed and Barley Inn", "walawwa", "#7a8a4a", "shop", 6, 5, "inn", K("dessa_greenleaf", "Dessa Greenleaf", "female", 36, "ponytail", "#5a3a2a", "apron", "basket", "#7a8a4a", "#f0e8d8"), "Greenford feeds half the territories. The other half pays us in compliments."),
   B("gf_granary", "Greenford Granary", "gassho", "#9a8a4a", "shop", 5, 4, "farm", K("hob_furrow", "Hob Furrow", "male", 54, "buzz", "#8a8a7a", "pasture", "none", "#9a8a4a", "#e8d098", face="mature"), "Every kingdom wants our grain and none of them wants to say please."),
   B("gf_reeve", "Reeve's House", "forum", "#d8d0b0", "hall", 5, 4, None, K("tam_reeve", "Tam Reeve", "male", 40, "swept", "#4a3a2a", "tunic", "scroll", "#5a6a4a", "#d8c8a0", face="angular"), "I keep the ledgers and the peace, in that order. Most days I do not have to choose.")]),
 "ashbridge": ("Ashbridge", "River crossing: transportation", [
   B("ab_inn", "The Stone Arch Inn", "walawwa", "#6a6a7a", "shop", 6, 5, "inn", K("ivy_rushton", "Ivy Rushton", "female", 39, "waves", "#3a3a3a", "apron", "basket", "#6a6a7a", "#e8d8b0"), "Everyone crosses the Ash here sooner or later. I have fed armies and I have fed ducks."),
   B("ab_toll", "Bridge Wardens' Lodge", "quayhouse", "#5a5a6a", "hall", 5, 4, None, K("joss_bridgewater", "Joss Bridgewater", "male", 51, "buzz", "#7a7a7a", "warden", "spear", "#5a5a6a", "#d8d8e0", face="mature"), "The bridge is free to anyone who minds their manners and their weapons. We say so on a sign."),
   B("ab_ferry", "Ashbridge Ferry and Barge", "dockshed", "#5a7a8a", "shop", 5, 4, "general", K("pol_ashworth", "Pol Ashworth", "male", 33, "swept", "#3a2a1a", "tunic", "none", "#5a7a8a", "#e8d8b0", face="angular"), "Barges, ropes and good advice about the current. The advice is free, the ropes are not.")]),
 "goldwick": ("Goldwick", "Merchant town: trade and financing", [
   B("gw_inn", "The Counting Table Inn", "walawwa", "#b89028", "shop", 6, 5, "inn", K("cora_pennywise", "Cora Pennywise", "female", 30, "bob", "#6a4a2a", "apron", "none", "#b89028", "#f0e0a0"), "Goldwick runs on credit, gossip and good beds. The beds are the honest part."),
   B("gw_exchange", "Goldwick Exchange", "forum", "#c8a838", "shop", 5, 4, "merchant", K("dov_tallyman", "Dov Tallyman", "male", 52, "waves", "#7a6a4a", "formal_scholar", "scroll", "#b89028", "#f0e0a0", face="mature"), "Zelt would like us in its pocket. We would like to remain a purse of our own."),
   B("gw_arcade", "Merchants' Arcade", "velvet", "#9a7a28", "shop", 5, 4, "merchant", K("sera_goldsby", "Sera Goldsby", "female", 46, "longpart", "#8a6a3a", "casual_tee", "satchel", "#9a7a28", "#f0e0a0"), "Silks, spices and rumors, all priced by the pound. The rumors are heavier.")]),
 "silverbrook": ("Silverbrook", "Craftsmen and smiths: military equipment", [
   B("sb_inn", "The Cold Anvil Inn", "walawwa", "#6a7a8a", "shop", 6, 5, "inn", K("wick_tinker", "Wick Tinker", "male", 29, "swept", "#4a3a2a", "apron", "none", "#6a7a8a", "#e8e8f0", face="angular"), "You can hear the hammers from the beds. After a night or two you stop noticing."),
   B("sb_smithy", "Silverbrook Smithy", "redhall", "#5a5a6a", "blacksmith", 5, 4, "forge", K("garrick_anvilson", "Garrick Anvilson", "male", 56, "buzz", "#8a8a8a", "apron", "hammer", "#5a5a6a", "#d8d8e0", face="mature", body="broad"), "Fau wants our steel and Zelt wants our prices. We would like to keep both."),
   B("sb_armorers", "Forgewright Armorers", "sukiya", "#7a7a8a", "shop", 5, 4, "general", K("hild_forgewright", "Hild Forgewright", "female", 42, "braid", "#5a4a3a", "apron", "hammer", "#7a7a8a", "#e8e8f0", face="mature"), "Plate, mail and straps. Everything fits someone, if you are patient.")]),
 "oakmere": ("Oakmere", "Rural settlement: recruitment", [
   B("om_inn", "The Lakeside Oak Inn", "walawwa", "#6a5a3a", "shop", 6, 5, "inn", K("bess_millpond", "Bess Millpond", "female", 50, "braid", "#6a5a4a", "apron", "basket", "#6a5a3a", "#e8d098"), "The lake is quiet, the fish are loud and the beds are warm."),
   B("om_muster", "Oakmere Muster Hall", "gassho", "#5a4a2a", "hall", 6, 4, None, K("ned_oakley", "Ned Oakley", "male", 45, "swept", "#5a4a3a", "warden", "spear", "#5a4a2a", "#d8c8a0", face="mature"), "When the horns blow, the farms of Oakmere become an army. Nobody enjoys that, but everybody knows their line."),
   B("om_mill", "Millpond Mill", "stilt", "#7a6a3a", "shop", 5, 4, "farm", K("tuck_hazel", "Tuck Hazel", "male", 26, "spiky", "#5a3a1a", "pasture", "none", "#7a6a3a", "#e8d098", face="angular"), "Flour, feed and every rumor that comes in on a farmer's boots.")]),
 "westhaven": ("Westhaven", "Travelers and merchants: commercial routes", [
   B("wh_inn", "The Wayfarer's Rest", "walawwa", "#7a5a4a", "shop", 6, 5, "inn", K("ruth_waymark", "Ruth Waymark", "female", 48, "waves", "#6a4a3a", "apron", "basket", "#7a5a4a", "#e8d8b0"), "Every road in the territories passes my door. I know all of them and recommend two."),
   B("wh_traders", "Westhaven Trading Post", "lodge", "#8a6a3a", "shop", 5, 4, "merchant", K("kit_packwell", "Kit Packwell", "male", 35, "swept", "#4a3a2a", "coat", "satchel", "#8a6a3a", "#e8d098", face="angular"), "Pack animals, packed goods and no questions about where either one has been."),
   B("wh_maps", "Roadwise Map Stall", "dockshed", "#6a5a4a", "shop", 5, 4, "maps", K("ola_roadwise", "Ola Roadwise", "female", 59, "bob", "#9a9a9a", "robe", "scroll", "#6a5a4a", "#e8d8b0"), "Maps of Kingdom 10, drawn by people who actually walked it. Some of them even came back.")]),
}
ZELT = [
 B("zc_hall", "The Gold Hall", "wardhall", "#c8a028", "hall", 9, 6, None, None, ""),
 B("zc_counting", "Zelt Counting House", "forum", "#b89028", "hall", 6, 4, None, None, ""),
 B("zc_inn", "The Gilded Lantern Inn", "walawwa", "#d8b858", "shop", 6, 5, "inn", K("odette_gilder", "Odette Gilder", "female", 41, "longpart", "#8a6a3a", "apron", "none", "#c8a028", "#f0e0a0"), "Zelt is the richest city in the territories. The inn is the only place in it where that does not matter."),
 B("zc_arcade", "The Velvet Arcade", "velvet", "#a87a38", "shop", 5, 4, "merchant", K("cosima_velvet", "Cosima Velvet", "female", 38, "bob", "#4a2a2a", "casual_tee", "satchel", "#a87a38", "#f0e0a0"), "Everything here is for sale, and the prices are printed in a smaller type than the names."),
 B("zc_siege", "The Siege Yard", "dockshed", "#8a6a28", "hall", 6, 4, None, None, ""),
 B("zc_barracks", "Gilded Barracks", "redhall", "#9a7a28", "hall", 6, 4, None, None, ""),
 B("zc_guard", "The Golden Guard Hall", "quayhouse", "#a88820", "hall", 6, 4, None, None, ""),
 B("zc_ledger", "Ledger and Co. Bank", "pagoda", "#b8a048", "shop", 5, 4, "merchant", K("fabian_ledger", "Fabian Ledger", "male", 47, "waves", "#6a5a3a", "formal_scholar", "scroll", "#b8a048", "#f0e0a0", face="mature"), "Zelt will lend to anyone. We are just very particular about getting it back."),
]
FAU = [
 B("fc_keep", "The Silver Keep", "wardhall", "#8a94a8", "hall", 9, 6, None, None, ""),
 B("fc_barracks", "Silver Barracks", "redhall", "#6a7488", "hall", 6, 4, None, None, ""),
 B("fc_academy", "The Silver Academy", "forum", "#a8b0c0", "hall", 6, 4, None, K("aldous_rampart", "Aldous Rampart", "male", 61, "waves", "#a8a8a8", "formal_scholar", "book", "#8a94a8", "#e8e8f0", face="mature"), "The Academy trains knights, strategists and, once in a while, a poet. The poets are our best officers."),
 B("fc_cavalry", "Cavalry Hall", "lodge", "#7a8498", "hall", 6, 4, None, None, ""),
 B("fc_council", "The Brotherhood Hall", "quayhouse", "#9aa4b8", "hall", 6, 4, None, None, ""),
 B("fc_camp", "Rough Rider Camp", "leanto", "#6a7a5a", "hall", 5, 4, None, None, ""),
 B("fc_inn", "The Silver Shield Inn", "walawwa", "#7a8aa0", "shop", 6, 5, "inn", K("gwen_stonehearth", "Gwen Stonehearth", "female", 50, "braid", "#7a7a7a", "apron", "basket", "#7a8aa0", "#e8e8f0", face="mature"), "Fau is a city of soldiers. At the inn we try to remember it is also a city."),
 B("fc_smithy", "Silver Forge", "redhall", "#5a6478", "blacksmith", 5, 4, "forge", K("dunstan_silverhand", "Dunstan Silverhand", "male", 54, "buzz", "#8a8a8a", "apron", "hammer", "#5a6478", "#e8e8f0", face="mature", body="broad"), "Fau steel is the best in the territories. I say it with the modesty of someone who made half of it."),
]
CHOICE = dict(mk=("markmel_city", "Markmel City", 412, 718, MARKMEL), mh=("melos_harbor", "Melos Harbor", 402, 692, HARBOR), tw=("tidewatch", "Tidewatch", 384, 752, TIDEWATCH), oe=("orchard_end", "Orchard End", 468, 728, ORCHARD))
NPOS = {"greenford": (612, 708), "ashbridge": (546, 738), "goldwick": (516, 818), "silverbrook": (694, 814), "oakmere": (688, 742), "westhaven": (566, 774)}
TOWNS = {}
for k, (tid, nm, cx, cy, specs) in CHOICE.items(): TOWNS[tid] = town(tid, nm, cx, cy, specs, "M")
for tid, (nm, ident, specs) in NEUTRAL.items(): TOWNS[tid] = town(tid, nm, *NPOS[tid], specs, "C")
TOWNS["zelt_city"] = town("zelt_city", "Zelt City", 458, 846, ZELT, "Z")
TOWNS["fau_city"] = town("fau_city", "Fau City", 770, 836, FAU, "F")
# ---- 7. the Crown Estates sites (reserved for the postwar slice) and the harbor piers
ESTATES = [("ce_zelt_manor", "Merchant's Manor", "Zelt", 420, 856), ("ce_zelt_vineyard", "Golden Vineyard", "Zelt", 520, 850), ("ce_zelt_coast", "Coastal Residence", "Zelt", 395, 828),
           ("ce_fau_commander", "Commander's Estate", "Fau", 735, 860), ("ce_fau_highland", "Highland Manor", "Fau", 815, 816), ("ce_fau_cavalry", "Cavalry Estate", "Fau", 800, 780)]
EST = []
for eid, enm, kg, ex, ey in ESTATES:
    want = "Z" if kg == "Zelt" else "F"
    for _, sx, sy in sorted(((dx * dx + dy * dy, ex + dx, ey + dy) for dx in range(-90, 91) for dy in range(-70, 71)), key=lambda c: c[0]):
        if region_at(sx, sy) == want and site_ok(sx - 3, sy - 6, sx + 9, sy + 4): break
    else: raise SystemExit("no estate site " + eid)
    RESERVED.append((sx - 3, sy - 6, sx + 9, sy + 4))
    for y in range(sy - 6, sy + 5):
        for x in range(sx - 3, sx + 10):
            if rows[y][x] not in "~H": rows[y][x] = "."
    b = dict(id=eid, name=f"Crown Estate: {enm}", look="gassho" if kg == "Fau" else "sukiya", roof="#8a94a8" if kg == "Fau" else "#c8a028", kind="hall", w=7, h=5, x=sx, y=sy - 5, door=[sx + 3, sy], keeper="The caretaker", town=eid, estate=True, kingdom=kg, enm=enm)
    for yy in range(b["y"], b["y"] + b["h"]):
        for xx in range(b["x"] - 1, b["x"] + b["w"] + 1): BLOCK.add((xx, yy))
    BUILD.append(b); DOORS[eid] = tuple(b["door"]); EST.append(b)
    TOWNS[eid] = dict(name=f"Crown Estate: {enm}", cx=sx + 3, cy=sy, rect=[sx - 3, sy - 6, sx + 9, sy + 4], gates=[(sx + 3, sy + 1)])
# piers: Melos Harbor (inside the western bay) and Greenford Landing
def pier(did, name, px, py_sea, ferry=None):
    py_land = next(y for y in range(py_sea, py_sea + 60) if (px, y) in land and (px + 1, y) in land and rows[y][px] != "~")
    for y in range(py_sea, py_land + 1):
        for x in (px, px + 1): rows[y][x] = "="
    return dict(id=did, name=name, rect=[px, py_sea, px + 1, py_land], launch=[px, py_sea - 2], rent=True, **({"ferry": ferry} if ferry else {}))
MELOS = pier("melos_harbor_pier", "Melos Harbor Pier", 402, 660, {"to": ["ch_pier", "mb_pier", "greenford_landing"], "fare": 30, "label": "Southern Ferry"})
GREENF = pier("greenford_landing", "Greenford Landing", 640, 662, {"to": ["melos_harbor_pier", "ch_pier", "mb_pier"], "fare": 30, "label": "Southern Ferry"})
# ---- 8. roads: A* between gates, bridges over water
def astar(a, b):
    def cost(x, y):
        if (x, y) in BLOCK: return None
        c = rows[y][x]
        if c == "H": return None
        if c in ":P=": return .35
        if c == "~": return 9
        if c in "NewxdScZ\u03bb\u03c0": return 5
        return 1
    seen = {a: 0}; pq = [(0, a)]; prev = {}
    while pq:
        d, p = heapq.heappop(pq)
        if p == b: break
        if d > seen.get(p, 1e9): continue
        for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            q = (p[0] + dx, p[1] + dy)
            if not (BOX[0] + 2 <= q[0] <= BOX[2] - 2 and BOX[1] + 2 <= q[1] <= BOX[3] - 2): continue
            if q not in land: continue
            c = cost(*q)
            if c is None: continue
            nd = d + c
            if nd < seen.get(q, 1e9): seen[q] = nd; prev[q] = p; heapq.heappush(pq, (nd, q))
    path = [b]
    while path[-1] != a: path.append(prev[path[-1]])
    return path
def lay(path):
    for x, y in path:
        for i, j in ((0, 0), (1, 0), (0, 1)):
            xx, yy = x + i, y + j
            if (xx, yy) in BLOCK: continue
            if rows[yy][xx] == "~": rows[yy][xx] = "="
            elif rows[yy][xx] not in "=P" and (xx, yy) in land: rows[yy][xx] = ":"
def link(t1, g1, t2, g2): lay(astar(tuple(TOWNS[t1]["gates"][g1]), tuple(TOWNS[t2]["gates"][g2])))
# gate indexes: 0 west street A, 1 east street A, 2 west street B, 3 east street B, 4 north, 5 south
LINKS = [("markmel_city", 4, "melos_harbor", 5), ("markmel_city", 1, "ashbridge", 0), ("markmel_city", 2, "tidewatch", 1), ("markmel_city", 3, "orchard_end", 0), ("orchard_end", 1, "ashbridge", 2),
         ("ashbridge", 1, "westhaven", 0), ("ashbridge", 4, "greenford", 0), ("greenford", 1, "oakmere", 0), ("westhaven", 1, "oakmere", 2), ("westhaven", 3, "goldwick", 1), ("oakmere", 3, "silverbrook", 4),
         ("goldwick", 3, "zelt_city", 4), ("silverbrook", 1, "fau_city", 4), ("zelt_city", 1, "fau_city", 0), ("westhaven", 5, "silverbrook", 0), ("greenford", 5, "westhaven", 4)]
for a, ga, b, gb in LINKS: link(a, ga, b, gb)
# the pier roads
lay(astar((402, MELOS["rect"][3] + 1), tuple(TOWNS["melos_harbor"]["gates"][4]))); lay(astar((640, GREENF["rect"][3] + 1), tuple(TOWNS["greenford"]["gates"][4])))
for e in EST:
    near = "zelt_city" if e["kingdom"] == "Zelt" else "fau_city"
    lay(astar((e["door"][0], e["door"][1] + 1), tuple(TOWNS[near]["gates"][5])))
roadset = {(x, y) for y in range(BOX[1], BOX[3] + 1) for x in range(BOX[0], BOX[2] + 1) if rows[y][x] in ":=P"}
# ---- 9. ridges on the southern and central borders (with gaps wherever a road crosses) and open battlefields
def nb(x, y): return [(x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)]
BORDER = {("C", "Z"), ("Z", "C"), ("C", "F"), ("F", "C"), ("Z", "F"), ("F", "Z")}
rr = random.Random(99)
NEAR = {(x + i, y + j) for x, y in roadset for i in range(-6, 7) for j in range(-6, 7)}
edge = {p for p, r_ in reg.items() if any(reg.get(q) and (r_, reg[q]) in BORDER for q in nb(*p))}
thick = {(x + i, y + j) for x, y in edge for i in (-1, 0, 1) for j in (-1, 0, 1)}
for (x, y) in thick:
    if (x, y) in reg and rows[y][x] not in ":=P~n" and (x, y) not in NEAR and (x, y) not in BLOCK and rr.random() < .75: rows[y][x] = "H"
BATTLE = {"west_grasslands": ("Western Grasslands", [598, 742, 660, 806], "Battle I, the Golden Offensive"), "east_plains": ("Eastern Plains", [746, 714, 804, 768], "Battle II, the Silver Advance"), "south_frontier": ("Southern Frontier", [624, 830, 704, 876], "Battle III, the Crown's Last Stand")}
for bid, (bn, (x0, y0, x1, y1), tag) in BATTLE.items():
    for y in range(y0, y1 + 1):
        for x in range(x0, x1 + 1):
            if (x, y) in land and rows[y][x] not in ":=P~" and (x, y) not in BLOCK: rows[y][x] = "." if rr.random() < .8 else ","
# ---- 10. buildings, shops and people
def mk_shop(b):
    k = b["stock"]; tid = b["town"]; first = b["keeper"]["name"].split()[0] if isinstance(b["keeper"], dict) else ""
    kn = b["keeper"]["name"] if isinstance(b["keeper"], dict) else "The keeper"
    def shop(i, keeper, greet, buys, sells, hours=None, **extra):
        s = {"keeper": keeper, "greeting": greet, "proposed": True, "buys": buys, "sells": [{"id": f"buy_{i}_{g}", "name": n, "price": p, "give": {g: 1}} for g, n, p in sells], **extra}
        if hours:
            a, c = hours; cl = lambda h: "noon" if h == 12 else f"{h if h <= 12 else h - 12} {'am' if h < 12 else 'pm'}"
            s["hours"] = [a % 24, c % 24]; s["closed"] = f"The shutters are down. {keeper} opens at {cl(a)} and closes at {cl(c)}."
        BZ["shops"][i] = s
    i = b["id"]
    if k == "general": shop(i, kn, f"Welcome to {b['name']}. Take your time.", ["honey", "rice"], [("bread", "Bread", 10), ("cheese", "Cheese", 24), ("rice", "Rice", 8), ("green_tea", "Green tea", 14)], (8, 19))
    elif k == "farm": shop(i, kn, f"Fresh from the fields. Welcome to {b['name']}.", ["rice", "honey", "berry_jam"], [("rice", "Rice", 8), ("honey", "Honey", 20), ("berry_jam", "Berry jam", 18), ("apple_tart", "Apple tart", 30)], (7, 18))
    elif k == "market": shop(i, kn, "Everything on the table is today's. Help yourself to a smell.", ["honey", "berry_jam"], [("bread", "Bread", 10), ("cheese", "Cheese", 24), ("honey", "Honey", 20), ("apple_tart", "Apple tart", 30)], (7, 19))
    elif k == "merchant": shop(i, kn, f"Welcome to {b['name']}. Everything has a price and I will tell you honestly what it is.", ["pearl", "silk_bolt", "honey"], [("silk_bolt", "Silk bolt", 70), ("sea_salt", "Sea salt", 8), ("green_tea", "Green tea", 14), ("herbal_tonic", "Herbal tonic", 30)], (9, 19))
    elif k == "fish": shop(i, kn, "Caught this morning, laid out on ice.", ["mackerel", "snapper", "smoked_fish", "pearl"], [("mackerel", "Mackerel", 14), ("snapper", "Snapper", 18), ("smoked_fish", "Smoked fish", 16), ("sea_salt", "Sea salt", 8)], (6, 15))
    elif k == "maps": shop(i, kn, "A chart is cheaper than getting lost. Usually.", [], [("herbal_tonic", "Herbal tonic", 30), ("green_tea", "Green tea", 14)], (8, 18))
    elif k == "forge": BZ["shops"][i] = {"forge": True, "keeper": kn, "greeting": f"Welcome to the {b['name']}. Bring coin and a story.", "proposed": True}
    elif k == "inn":
        BZ["shops"][i] = {"keeper": kn, "greeting": f"Welcome to {b['name']}. There is a hot meal and a soft bed for anyone with coin and manners.", "proposed": True, "buys": ["bread", "rice", "honey"],
                          "sells": [{"id": f"{i}_stew", "name": "Hearty stew (full heal)", "price": 12, "heal": 999}, {"id": f"buy_{i}_tea", "name": "Green tea", "price": 8, "give": {"green_tea": 1}}],
                          "rooms": [{"id": "rest", "name": "A seat by the fire", "kind": "rest", "fee": 3, "blurb": "Rest an hour and heal fully."}, {"id": "night", "name": "A room for the night", "kind": "night", "fee": 9, "after": 18, "blurb": "Sleep until 6 am. Open after 6 pm."}]}
KEEPER_NAME = {"zc_hall": "Prince Henri Mercant de Zelt", "fc_keep": "Prince Luke Urode de Fau", "zc_counting": "Heron Finch de Zelt", "zc_siege": "Reis Chat de Zelt", "zc_barracks": "Guy Luis de Zelt", "zc_guard": "Temar Thom de Zelt", "fc_barracks": "Firuz Afra de Fau", "fc_cavalry": "Bailian Ibel de Fau", "fc_council": "Godric Ibel de Fau", "fc_camp": "Renna Voss"}
FLAV_HALL = {"zc_hall": "Marble, mirrors and a throne that is somewhat too large for its owner.", "fc_keep": "Grey stone, long halls and a banner for every campaign.", "zc_counting": "Ledgers to the ceiling and a vault that nobody has seen open.", "zc_siege": "Cannon and trebuchet frames in every stage of repair.", "zc_barracks": "Polished boots, polished buckles and a smell of expensive horses.",
             "zc_guard": "Gold armor on stands, and a hall that goes quiet when the Guard walks in.", "fc_barracks": "Plain bunks, worn floors and the sound of soldiers who like each other.", "fc_cavalry": "Stalls, saddles and the best horses in the territories.", "fc_council": "A long table, eight chairs and no one sitting at the head.", "fc_camp": "Tents, picket lines and the smell of woodsmoke and gun oil."}
for b in BUILD:
    if b["id"] in FLAV_HALL: b["flav"] = FLAV_HALL[b["id"]]
    if b.get("estate"):
        WJ_b = {"id": b["id"], "name": b["name"], "kind": "hall", "look": b["look"], "x": b["x"], "y": b["y"], "w": b["w"], "h": b["h"], "roof": b["roof"], "door": b["door"], "keeper": "The caretaker",
                "lines": [f"A grand house in {b['kingdom']}, shuttered and swept. A brass plate on the door reads: Crown Estate, {b['enm']}.", "The caretaker says it is held for whoever wins the south. Nobody has won it yet."]}
        upsert(WJ["buildings"], WJ_b); continue
    kp = b["keeper"]; nm = kp["name"] if isinstance(kp, dict) else KEEPER_NAME.get(b["id"], "The keeper")
    lines = [f"{b['name']}, in {TOWNS[b['town']]['name']}.", (b["flav"] or "A busy, honest building.").split(". ")[0].rstrip(".") + "."]
    if b["id"].startswith("cl_") or b["hours"]: pass
    upsert(WJ["buildings"], {"id": b["id"], "name": b["name"], "kind": b["kind"], "look": b["look"], "x": b["x"], "y": b["y"], "w": b["w"], "h": b["h"], "roof": b["roof"], "door": b["door"], "keeper": nm, "lines": lines})
    if b["stock"]: mk_shop(b)
# ---- 11. clothing store and swim shop for Markmel, with a regional special each
STY = [("mk_harvest", "casual", "casual_tee", "any", "Melos Fashions harvest tee", 40, "#c8a838", "A soft tee in harvest gold, from Melos Fashions.", "markmel"), ("mk_rider", "casual", "casual_leather", "any", "Melos Fashions rider's leathers", 80, "#6a4a3a", "Worn leathers cut for long roads and short tempers.", "markmel"),
       ("mk_bay", "swim", "swim_trunks", "male", "Melos Bay trunks", 34, "#2a8ac8", "Swim trunks in bay blue, from Melos Bay Swim.", "markmel"), ("mk_wrap", "swim", "swim_wrap", "any", "Melos Bay beach wrap", 52, "#a05a8a", "A light wrap in royal plum.", "markmel")]
for sid, st, outfit, g, nm, price, col, blurb, hub in STY:
    upsert(WD["styles"], {"id": sid, "set": st, "name": nm, "outfit": outfit, "gender": g, "item": "wd_" + sid, "price": price, "color": col, "blurb": blurb, "only": hub})
    upsert(IJ["items"], {"id": "wd_" + sid, "name": nm, "value": 0, "color": col, "icon": "gem", "cat": "cosmetic", "blurb": blurb + " Open the Wardrobe tab to wear it. Never used up. DRAFT."})
def outfit_shop(i, keeper, greet, base, drop, mine, flag):
    sells = [o for o in BZ["shops"][base]["sells"] if not any(k.startswith(drop) for k in o.get("give", {}))] + [{"id": "buy_wd_" + s[0], "name": s[4] + " (wardrobe)", "price": s[5], "give": {"wd_" + s[0]: 1}} for s in mine]
    BZ["shops"][i] = {"keeper": keeper, "greeting": greet, "proposed": True, "buys": [], "sells": sells, flag: True, "hours": [9, 20], "closed": f"The shutters are down. {keeper} opens at 9 am and closes at 8 pm."}
    lst = WD["shops"]["clothing" if flag == "clothing" else "swimshop"]
    if i not in lst: lst.append(i)
outfit_shop("cl_markmel_cloth", "Lena Hartwick", "Court cuts and country comfort. Tap a look in the mirror to see it on you before you buy.", "cl_unimode_cloth", "wd_um_", [s for s in STY if s[1] == "casual"], "clothing")
outfit_shop("cl_markmel_swim", "Cade Seaborne", "The bay is gentle today. What are we swimming in?", "cl_shohan_swim", "wd_sh_", [s for s in STY if s[1] == "swim"], "swimshop")
# ---- 12. people: the established roster, the princes and generals, and the keepers
def person(pid, nm, x, y, role, where, gender, age, hair, hc, outfit, prop, prim, acc, body="lean", face=None, expr="smile", skin="#d8a878", headwear="none", lines=(), likes=("green_tea",)):
    face = face or ("soft" if gender == "female" else "mature")
    NJ["npcs"] = [n for n in NJ["npcs"] if n["id"] != pid]
    NJ["npcs"].append({"id": pid, "name": nm, "x": x, "y": y, "cloak": prim, "skin": skin, "role": role, "where": where, "lines": list(lines), "proposed": True, "still": True, "bio": role + ". PROPOSED character, DRAFT lines.", "likes": list(likes), "tags": "original fantasy RPG Kingdom 10"})
    r = copy.deepcopy(SP["people"]["bo_vesper" if gender == "male" else "lian_quill"])
    used = {q.get("seed") for q in SP["people"].values()}
    r.update(name=nm, variant="k10_" + pid, seed=next(s for s in range(52000 + 17 * len(SP["people"]), 10 ** 6) if s not in used), gender=gender, hairstyle=hair, hair=hc, headwear=headwear, body=body, face=face, expression=expr, outfit=outfit, prop=prop, asymmetry="rolled sleeve", pose="grounded", flow="sash", primary=prim, accent=acc, skin=skin, age=age, kingdom="Kingdom 10")
    r["preset"]["preset_name"] = "game_" + pid; SP["people"][pid] = r
def door(bid): return DOORS[bid]
POSITIONS = {}   # npc id -> (building id, dx)
def stand(pid, bid, dx=0): POSITIONS[pid] = (bid, dx)
WHERE = {"markmel": "Markmel Kingdom", "central": "the Central Territories", "zelt": "Zelt", "fau": "Fau"}
KEEPERS = []
for b in BUILD:
    kp = b.get("keeper")
    if isinstance(kp, dict):
        KEEPERS.append((b, kp)); stand(kp["id"], b["id"])
TOWNLINES = {  # a second line for each keeper that tells you what the town is watching
 "markmel_city": "The whole city is watching the south. We say nothing and sharpen everything.", "melos_harbor": "Every boat that comes in is a rumor with a hull. Most of the rumors are about the south.", "tidewatch": "The sea sends us the first news and the worst weather, usually together.", "orchard_end": "Orchards do not care about crowns. That is why we like them.",
 "greenford": "Markmel, Zelt and Fau each asked us to choose a side this year. We chose lunch.", "ashbridge": "A bridge belongs to whoever is crossing it. Remember that if anyone tries to claim it.", "goldwick": "We will trade with anyone who pays. Whether we will fight for anyone is a different price.", "silverbrook": "A smith sells the same sword to both sides and hopes they never meet. That hope is wearing thin.",
 "oakmere": "If the horns blow, we answer. The question is whose horns.", "westhaven": "Travelers talk. This season they talk about three armies and no road home.", "zelt_city": "Everything in Zelt has a price, and we have lately started to price each other.", "fau_city": "Fau trains soldiers. We do not train them to enjoy it."}
SEEN_T = {}
for b, kp in KEEPERS:
    tid = b["town"]; first = kp["name"].split()[0]; i = SEEN_T.get(tid, 0); SEEN_T[tid] = i + 1; tn = TOWNS[tid]["name"]
    VAR = [TOWNLINES[tid], f"Ask anyone in {tn} about the war and you get a different answer every time. Mine is: be ready, and be kind while you can.", f"I have kept the {b['name']} open through worse than this, and I plan to keep it open through whatever comes next.", f"{tn} is small, but it remembers who treated it well.",
           f"Stay a while in {tn}. Everyone here has a story, and most of them are quite short.", f"{first} is my name and the {b['name']} is my living. Between them they keep me out of trouble.", f"A little advice for {tn}: be polite to the guards and kinder to the cooks.", f"If you hear horns in {tn}, find a wall and stand behind it."]
    lines = [f"{first} here, at the {b['name']}. {b['flav']}", VAR[i % len(VAR)]]
    if len(lines[0]) < 20: lines[0] += " Welcome."
    kw = dict(kp["kw"]); person(kp["id"], kp["name"], 0, 0, f"Keeper of the {b['name']}" if b["kind"] != "hall" else f"Keeper of the {b['name']}", TOWNS[tid]["name"] + ", Kingdom 10", kp["gender"], kp["age"], kp["hair"], kp["hc"], kp["outfit"], kp["prop"], kp["prim"], kp["acc"], lines=lines, **kw)
# the leaders and generals
def leader(p, bid, dx=0, where=None):
    kw = dict(p["kw"]); person(p["id"], p["name"], 0, 0, p["role"], where or "Kingdom 10", p["gender"], p["age"], p["hair"], p["hc"], p["outfit"], p["prop"], p["prim"], p["acc"], lines=p["lines"], **kw); stand(p["id"], bid, dx)
L = {p["id"]: p for p in LEADERS}; G_ = {p["id"]: p for p in GENERALS}
leader(L["queen_mari_melos"], "mk_palace", 4, "Markmel Royal Palace, Markmel Kingdom"); leader(L["princess_malt_melos"], "mk_inn", 4, "Markmel City, Markmel Kingdom"); leader(L["reno_cutman"], "mk_champions", -3, "Markmel City, Markmel Kingdom"); leader(L["ivan_arowknee"], "mk_champions", 3, "Markmel City, Markmel Kingdom")
leader(L["talia_coontree"], "wh_inn", 4, "Westhaven, the Central Territories"); leader(L["rachel_greenstone"], "mk_council", 4, "Markmel City, Markmel Kingdom")
leader(L["prince_luke_urode"], "fc_keep", 0, "The Silver Keep, Fau City"); leader(L["prince_henri_mercant"], "zc_hall", 0, "The Gold Hall, Zelt City")
leader(G_["bailian_ibel"], "fc_cavalry", 0, "Cavalry Hall, Fau City"); leader(G_["tiberias_jeru"], "fc_camp", 0, "Rough Rider Camp, Fau City"); leader(G_["sibila_grey"], "fc_camp", 4, "Rough Rider Camp, Fau City"); leader(G_["firuz_afra"], "fc_barracks", 0, "Silver Barracks, Fau City"); leader(G_["odo_germa"], "fc_barracks", 4, "Silver Barracks, Fau City")
leader(G_["almaric_velbi"], "fc_academy", 4, "The Silver Academy, Fau City"); leader(G_["godric_ibel"], "fc_council", 0, "The Brotherhood Hall, Fau City"); leader(G_["hospin_thewel"], "fc_council", 4, "The Brotherhood Hall, Fau City")
leader(G_["reis_chat"], "zc_siege", 0, "The Siege Yard, Zelt City"); leader(G_["guy_luis"], "zc_barracks", 0, "Gilded Barracks, Zelt City"); leader(G_["temar_thom"], "zc_guard", 0, "The Golden Guard Hall, Zelt City"); leader(G_["heron_finch"], "zc_counting", 0, "Zelt Counting House, Zelt City")
RR = dict(id="renna_voss", name="Renna Voss", role="Rough Rider commander (working name)", gender="female", age=34, hair="sidetails", hc="#4a2a1a", outfit="ranger", prop="none", prim="#6a7a5a", acc="#d8c8a0", lines=["Renna Voss. I command the Rough Riders, and I answer to a better rule than the one we are riding for.", "Tiberias keeps us honest and Sibila keeps us laughing. Between them, I have stayed a decent person through this whole mess.", "If you ever want my guns, you will have to offer us something worth defecting for. Safety, mostly."], kw=dict(face="mature", expr="confident", skin="#c89468"))
leader(RR, "fc_camp", -4, "Rough Rider Camp, Fau City")
# positions: two tiles south of the door, spread by dx; nobody on a road
def spot(bid, dx):
    x, y = door(bid); x += dx; y += 2
    return x, y
for pid, (bid, dx) in POSITIONS.items():
    x, y = spot(bid, dx); n = next(q for q in NJ["npcs"] if q["id"] == pid); n["x"], n["y"] = x, y
    if rows[y][x] not in ".,": rows[y][x] = "."
# the estate caretakers are not named people; the six crown estates are signs only
# ---- 13. places, docks, zones, sea, spawns, fauna, markers
PL = []
for tid, T_ in TOWNS.items():
    if tid.startswith("ce_"): PL.append({"id": tid, "name": T_["name"], "rect": T_["rect"]}); continue
    PL.append({"id": tid, "name": T_["name"], "rect": T_["rect"]})
PL += [{"id": bid, "name": bn, "rect": r_, "wild": True} for bid, (bn, r_, tag) in BATTLE.items()]
BIOMES = {"verdant_plains": ("The Verdant Plains", [540, 690, 740, 810], True), "amber_marshes": ("The Amber Marshes", [548, 826, 628, 870], True), "silverwood": ("The Silverwood Forest", [662, 768, 718, 812], True),
          "golden_highlands": ("The Golden Highlands", [470, 798, 542, 834], True), "moonlit_lakes": ("The Moonlit Lakes", [660, 698, 762, 772], False)}
PL += [{"id": k, "name": v[0], "rect": v[1], **({"wild": True} if v[2] else {})} for k, v in BIOMES.items()]
bb = lambda k: (min(x for (x, y), r_ in reg.items() if r_ == k), min(y for (x, y), r_ in reg.items() if r_ == k), max(x for (x, y), r_ in reg.items() if r_ == k), max(y for (x, y), r_ in reg.items() if r_ == k))
PL += [{"id": "markmel", "name": "Markmel Kingdom", "rect": list(bb("M"))}, {"id": "central_territories", "name": "The Central Territories", "rect": list(bb("C")), "wild": True}, {"id": "zelt", "name": "Zelt", "rect": list(bb("Z"))}, {"id": "fau", "name": "Fau", "rect": list(bb("F"))},
       {"id": "kingdom_10", "name": "Kingdom 10", "rect": [BOX[0], BOX[1] + 1, BOX[2], BOX[3]]}]
for p in PL: upsert(WJ["places"], p)
for d in (MELOS, GREENF): upsert(WJ["docks"], d)
for did in ("ch_pier", "mb_pier"):
    d = next(x for x in WJ["docks"] if x["id"] == did); d["ferry"] = {"to": ["melos_harbor_pier", "greenford_landing"], "fare": 30, "label": "Southern Ferry"}
upsert(SZ["zones"], {"id": "sz_k10_north_coast", "name": "The Kingdom 10 coast", "rect": [262, 649, 912, 668], "level": 2, "blurb": "Open water off the north coast of Kingdom 10. Fishing boats and the Southern Ferry keep to the buoys."})
SPAWN = [{"enemy": "slime", "rect": [548, 700, 660, 742], "max": 4}, {"enemy": "wild_boar", "rect": [600, 746, 658, 800], "max": 3}, {"enemy": "slime", "rect": [748, 716, 802, 766], "max": 3}, {"enemy": "wild_boar", "rect": [750, 720, 800, 764], "max": 2},
         {"enemy": "mire_crocodile", "rect": [556, 838, 612, 866], "max": 2, "near": 640, "roam": 5}, {"enemy": "swamp_gator", "rect": [556, 836, 620, 866], "max": 2, "near": 640, "roam": 5}, {"enemy": "dire_wolf", "rect": [668, 772, 714, 806], "max": 3, "near": 640, "roam": 5}, {"enemy": "wild_boar", "rect": [668, 772, 714, 806], "max": 2},
         {"enemy": "dire_wolf", "rect": [478, 802, 536, 830], "max": 2, "near": 640, "roam": 5}, {"enemy": "wild_boar", "rect": [628, 832, 700, 872], "max": 3}]
WJ["spawns"] = [s for s in WJ["spawns"] if not (s["rect"][1] >= 649)] + SPAWN
FA = [("markmel", "sheep", [430, 690, 470, 712], 5), ("markmel", "cow", [440, 745, 480, 765], 4), ("markmel", "horse", [350, 730, 380, 750], 2), ("central", "deer", [560, 700, 600, 730], 4), ("central", "rabbit", [700, 770, 740, 790], 5), ("central", "white_stag", [668, 770, 690, 790], 1), ("zelt", "hen", [480, 822, 520, 840], 5), ("moonlit_lakes", "moonwater_duck", [690, 726, 716, 748], 5), ("moonlit_lakes", "duck", [726, 704, 740, 720], 4), ("fau", "horse", [730, 800, 790, 826], 5), ("fau", "goat", [800, 800, 840, 830], 4)]
WJ["fauna"] = [f for f in WJ["fauna"] if not (f["rect"][1] >= 649)] + [{"zone": z + "_pasture", "animal": a, "rect": r_, "max": m} for z, a, r_, m in FA]
for i, kind, major in (("markmel_city", "kingdom", True), ("melos_harbor", "port", True), ("zelt_city", "kingdom", True), ("fau_city", "kingdom", True), ("greenford", "town", False), ("ashbridge", "town", False), ("goldwick", "town", False), ("silverbrook", "town", False), ("oakmere", "town", False), ("westhaven", "town", False), ("tidewatch", "town", False), ("orchard_end", "town", False)):
    upsert(MJ["markers"], {"id": i, "icon": {"kingdom": "crown", "port": "anchor", "town": "tree"}[kind], "kind": "kingdom" if kind == "kingdom" else kind, "major": major})
upsert(MJ["kingdoms"], {"text": "Kingdom 10", "seat": "markmel_city", "x": 430, "y": 700}, "text"); MJ["kingdomNames"]["markmel_city"] = "Markmel"
MJ["atlas"] = [a for a in MJ["atlas"] if a["id"] != "kingdom_10"] + [{"id": "kingdom_10", "name": "Chart of Kingdom 10", "rect": [BOX[0], BOX[1], BOX[2], BOX[3]], "price": 120, "sold": ["wh_maps"], "blurb": "Markmel, the Central Territories, Zelt and Fau."}]
# ---- 14. data/k10.json
K10 = {"_note": "v0.46.17 Kingdom 10 land (DRAFT). Regions, neutral towns, battlefields, the royal rivals and the twelve generals. Alignments and specialties are proposals; names and relationships are Nate's. No war mechanics yet.",
 "shares": {"planned": {"markmel": .30, "central": .35, "zelt": .18, "fau": .17}, "actual": {RN[k]: v for k, v in SHARE.items()}},
 "regions": [{"id": "markmel", "name": "Markmel Kingdom", "seat": "markmel_city", "identity": "Royal capital, fertile countryside and coastal settlements"}, {"id": "central_territories", "name": "The Central Territories", "identity": "Independent towns, grasslands, forests and rivers"},
             {"id": "zelt", "name": "Zelt", "seat": "zelt_city", "identity": "Wealthy merchant settlements, farmland and aristocratic estates"}, {"id": "fau", "name": "Fau", "seat": "fau_city", "identity": "Fortifications, military academies, cavalry grounds and estates"}],
 "neutralTowns": [{"id": tid, "name": nm, "identity": ident.split(": ")[0], "importance": ident.split(": ")[1], "align": "neutral"} for tid, (nm, ident, specs) in NEUTRAL.items()],
 "villages": ["melos_harbor", "tidewatch", "orchard_end"],
 "crownlandsFrontier": [{"id": k, "name": v[0]} for k, v in BIOMES.items()],
 "battlefields": [{"id": bid, "name": bn, "rect": r_, "battle": tag} for bid, (bn, r_, tag) in BATTLE.items()],
 "crownEstates": [{"id": e["id"], "name": e["enm"], "kingdom": e["kingdom"], "status": "reserved"} for e in EST],
 "princes": {"fau": "prince_luke_urode", "zelt": "prince_henri_mercant"},
 "generals": {"fau": [{"id": g["id"]} for g in GENERALS if g["id"] in ("bailian_ibel", "tiberias_jeru", "sibila_grey", "firuz_afra", "odo_germa", "almaric_velbi", "godric_ibel", "hospin_thewel")], "zelt": [{"id": g["id"]} for g in GENERALS if g["id"] in ("reis_chat", "guy_luis", "temar_thom", "heron_finch")]},
 "ferry": {"docks": ["melos_harbor_pier", "greenford_landing", "ch_pier", "mb_pier"], "fare": 30}}
save("data/k10.json", K10)
# ---- 15. the island gate message now points to the ferry
for g in WJ["gates"]:
    if g["id"] == "k10_lane_gate": g["msg"] = "Heavy chain and black buoys close the south end of the sea. A Maritime Guild board reads: No passage south by private boat. The Southern Ferry runs from the island piers to Melos Harbor in Kingdom 10."
# ---- 16. registry, write
grp = CJ["people"].setdefault("Kingdom 10 (proposed)", [])
for n in NJ["npcs"]:
    if n.get("where", "").endswith("Kingdom 10") or n["id"] in {p["id"] for p in LEADERS + GENERALS} | {"renna_voss"}:
        upsert(grp, {"name": n["name"], "where": n["where"], "who": n["role"] + ".", "unique": "A person of the three territories and the two southern powers.", "design": {"appearance": "See sprite recipe.", "signature": "Their own manner", "hook": "Kingdom 10"}, "setting": "Kingdom 10", "proposed": True}, "name")
WJ["rows"] = ["".join(r_) for r_ in rows]
save("data/world.json", WJ); save("data/npcs.json", NJ); save("data/businesses.json", BZ); save("data/items.json", IJ); save("data/wardrobe.json", WD); save("data/seazones.json", SZ); save("data/worldmap.json", MJ)
(R / "docs/lore/characters.json").write_text(json.dumps(CJ, indent=1, ensure_ascii=False) + "\n")
txt = (R / "data/sprites.json").read_text(); a_ = txt.index('\n "people": '); b_ = txt.index('\n "mobs": ')
(R / "data/sprites.json").write_text(txt[:a_] + '\n "people": ' + json.dumps(SP["people"], indent=1, ensure_ascii=False).replace("\n", "\n ") + "," + txt[b_:])
print("K10 land built:", len(land), "land tiles, shares", SHARE, "buildings", len(BUILD), "people", len(POSITIONS))
