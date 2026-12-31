#!/usr/bin/env python3
"""v0.47.3 The Capital Cities and Crownlands, phase 1 (DRAFT). Run AFTER build_golden_schools.py. Idempotent.
1. Thin the trees inside towns and around people: trees on plain ground near roads, buildings and people are cleared, most of the rest become walk-through young trees or shrubs (town borders keep their trees).
2. Markmel, the capital: a cleaner core, Crown Promenade, six new landmark halls, the Crown Oak and the Moonlit Willow, shrubs in the open lots.
3. Three people who were boxed in by trees are given room.
All new names and lines are proposals (DRAFT until Nate reviews)."""
import json, pathlib, hashlib
R = pathlib.Path(__file__).resolve().parent.parent
load = lambda p: json.loads((R / p).read_text()); save = lambda p, o, ind=1: (R / p).write_text(json.dumps(o, indent=ind, ensure_ascii=False) + "\n")
WJ = load("data/world.json"); NJ = load("data/npcs.json"); MP = load("data/maps.json"); TJ = load("data/trees.json"); PJ = load("data/platinum.json")
rows = [list(r) for r in WJ["rows"]]; H = len(rows); Wd = len(rows[0])
TC = WJ["treeChars"]
for _ch, _tid in (("ς", "young_oak"), ("ϰ", "young_pine"), ("ϱ", "young_birch"), ("ϑ", "young_maple"), ("Ω", "crown_oak"), ("Σ", "moon_willow")): TC[_ch] = [_tid, 0]   # walk-through young trees and two one-of-a-kind trees (data/trees.json)
PASS = {t["id"] for t in TJ["trees"] if t.get("pass")}; UNI = {t["id"] for t in TJ["trees"] if t.get("unique")}
FOREST = {t["id"] for t in TJ["trees"] if not t.get("fruit") and t.get("item") == "logs" and t["id"] not in PASS and t["id"] not in UNI}
HARD = {c for c, (tid, g) in TC.items() if g == 0 and tid in FOREST}   # plain forest trees only: no orchards, crops, fruit trees or reef plants
YOUNG = ["ς", "ϰ", "ϱ", "ϑ"]; SHRUB = ["ƒ", "σ", "ψ"]
roll = lambda x, y, salt="": int(hashlib.md5(f"{x},{y},{salt}".encode()).hexdigest()[:6], 16) / 0xFFFFFF
ROAD = set(":nP=")
HALL_IDS = {"mk_hall_of_crowns", "mk_royal_theatre", "mk_temple_of_tides", "mk_crown_market_hall", "mk_lantern_quay_cafe", "mk_knights_academy"}
bld = set(); fixed = set()   # bld: older buildings (what thinning looks at); fixed: everything, halls included (what paving and planting avoid)
for b in WJ["buildings"]:
    for y in range(b["y"] - 1, b["y"] + b["h"] + 1):
        for x in range(b["x"] - 1, b["x"] + b["w"] + 1):
            fixed.add((x, y))
            if b["id"] not in HALL_IDS: bld.add((x, y))
people = [(int(n["x"]), int(n["y"])) for n in NJ["npcs"]]
def near(x, y, r, pred):
    return any(0 <= y + dy < H and 0 <= x + dx < Wd and pred(x + dx, y + dy) for dy in range(-r, r + 1) for dx in range(-r, r + 1))
pset = set(people)
RG = load("data/riftguild.json")
for n in NJ["npcs"]:
    for s in n.get("sched", []): pset.add((s["x"], s["y"]))   # where people will stand later in the day
for s in PJ["signs"]: pset.add((s["x"], s["y"]))
for x, y, _c in RG.get("decor", []): pset.add((x, y))
for x, y in PJ.get("festival", {}).get("trees", []): pset.add((x, y))
for ry in RG.get("plan", {}).values(): pass
cleared = young = shrubs = 0
def thin(rect, border=5, keep_parks=()):
    global cleared, young, shrubs
    x0, y0, x1, y1 = rect
    for y in range(y0, y1 + 1):
        for x in range(x0, x1 + 1):
            c = rows[y][x]
            if c not in HARD: continue
            edge = min(x - x0, x1 - x, y - y0, y1 - y) < border
            if (x, y) in pset: continue
            if edge or any(a <= x <= c2 and b2 <= y <= d for a, b2, c2, d in keep_parks): continue
            close = (x, y) in bld or near(x, y, 2, lambda a, b: rows[b][a] in ROAD or (a, b) in bld or (a, b) in pset)
            r = roll(x, y)
            if close: rows[y][x] = "."; cleared += 1
            elif r < 0.45: continue
            elif r < 0.75: rows[y][x] = YOUNG[int(r * 997) % 4]; young += 1
            else: rows[y][x] = SHRUB[int(r * 991) % 3]; shrubs += 1
town_ids = [t for t in MP.get("towns", [])]
rects = {p["id"]: p["rect"] for p in WJ["places"]}
done = 0
for tid in town_ids:
    rc = rects.get(tid)
    if rc and (rc[2] - rc[0]) < 120 and (rc[3] - rc[1]) < 80 and tid not in ("markmel",): thin(rc, 4, keep_parks=[rects["garden_district"]] if tid == "markmel_city" else ()); done += 1
# a ring of two tiles around every named person
for (x, y) in people:
    for dy in range(-2, 3):
        for dx in range(-2, 3):
            xx, yy = x + dx, y + dy
            if 0 <= yy < H and 0 <= xx < Wd and rows[yy][xx] in HARD and (xx, yy) not in pset: rows[yy][xx] = "."; cleared += 1
# ---- Markmel: promenade, landmark halls, special trees, lots of shrubs
def free(x, y, w, h, margin=1):
    for yy in range(y - margin, y + h + margin):
        for xx in range(x - margin, x + w + margin):
            if not (0 <= yy < H and 0 <= xx < Wd): return False
            if (rows[yy][xx] not in ".,ƒσψςϰϱϑ" and rows[yy][xx] not in HARD) or (xx, yy) in fixed or (xx, yy) in pset: return False
    return True
def place(bid, nm, w, h, look, roof, keeper, lines, anchors):
    ax, ay = anchors[0]
    cand = sorted(((x, y) for y in range(699, 760) for x in range(382, 478)), key=lambda p: (p[0] - ax) ** 2 + (p[1] - ay) ** 2)
    for x, y in cand:
        if not free(x, y, w, h): continue
        for yy in range(y - 1, y + h + 1):
            for xx in range(x - 1, x + w + 1): rows[yy][xx] = "."
        door = [x + w // 2, y + h]; py = door[1]
        while py < H and rows[py][door[0]] not in ROAD and py < door[1] + 8: rows[py][door[0]] = ":"; py += 1
        b = {"id": bid, "name": nm, "kind": "hall", "look": look, "x": x, "y": y, "w": w, "h": h, "roof": roof, "door": door, "keeper": keeper, "lines": lines}
        WJ["buildings"] = [q for q in WJ["buildings"] if q["id"] != bid] + [b]
        for yy in range(y - 1, y + h + 1):
            for xx in range(x - 1, x + w + 1): fixed.add((xx, yy))
        return b
    return None
have = {b["id"] for b in WJ["buildings"]}
HALLS = [
 ("mk_hall_of_crowns", "Hall of Crowns", 9, 5, "wardhall", "#b8892a", "Curator Isolde Marrow", ["The Hall of Crowns, Markmel's museum of its monarchs. A long gallery of portraits, one empty frame left at the end.", "The curator keeps a ledger of every crown ever worn in the three southern kingdoms. The southern pages are written in a hurry."], [(400, 722), (432, 722)]),
 ("mk_royal_theatre", "Royal Theatre", 8, 5, "velvet", "#7a2a3a", "Impresario Corin Vale", ["The Royal Theatre, red velvet and brass, with a poster of the season's play pasted over last year's.", "A stagehand says the queen sits in the same box every opening night and never stays for the last act."], [(438, 722), (448, 726)]),
 ("mk_temple_of_tides", "Temple of the Tides", 7, 5, "pagoda", "#4a6a8a", "Tidewarden Neris", ["The Temple of the Tides, where Markmel gives thanks for safe harbor. A bowl of sea water stands at the door.", "Sailors leave a small coin and a ribbon. The ribbons on the east rail are older than the city walls."], [(436, 733), (440, 737)]),
 ("mk_crown_market_hall", "Crown Market Hall", 9, 5, "forum", "#6a7a3a", "Hallmaster Pia Venn", ["The Crown Market Hall, a covered market where every stall pays rent to the crown by weight, not by coin.", "Fish, silk, rope and rumors, sold in that order of reliability."], [(384, 718), (386, 744)]),
 ("mk_lantern_quay_cafe", "Lantern Quay Cafe", 6, 4, "sukiya", "#7a5a3a", "Owner Bessa Orr", ["The Lantern Quay Cafe, tea and honey cakes beside the ferry steps. Lanterns hang from every post on the quay.", "The owner reads the arrivals board aloud to anyone who looks lost."], [(376, 714), (370, 738)]),
 ("mk_knights_academy", "Royal Knights' Academy", 8, 5, "fort", "#6a5a4a", "Commandant Hale Brisk", ["The Royal Knights' Academy, grey stone and a parade yard. Recruits drill at dawn in the rain, because the queen once did.", "Visitors are welcome to watch from the gate. Visitors who offer advice are welcome to try the yard."], [(444, 700), (448, 704)]),
]
added = []
for bid, nm, w, h, look, roof, keeper, lines, anchors in HALLS:
    if bid in have: continue
    b = place(bid, nm, w, h, look, roof, keeper, lines, anchors)
    if b: added.append(bid)
have2 = {b["id"] for b in WJ["buildings"]}
# Crown Promenade: a paved cobble strip through the heart of the city
for y in (723, 724):
    for x in range(384, 455):
        if rows[y][x] in ".,ƒσψςϰϱϑ" and (x, y) not in fixed and (x, y) not in pset: rows[y][x] = "n"
# the Crown Oak on the promenade, the Moonlit Willow in the garden district
for (ax, ay, ch) in ((418, 725, "Ω"), (424, 739, "Σ")):
    if any(rows[y][x] == ch for y in range(H) for x in range(Wd)): continue   # one of each, ever
    for x, y in sorted(((x, y) for y in range(ay - 16, ay + 17) for x in range(ax - 16, ax + 17)), key=lambda p: (p[0] - ax) ** 2 + (p[1] - ay) ** 2):
        if free(x, y, 1, 1, margin=1 if ch == "Σ" else 0): rows[y][x] = ch; fixed.add((x, y)); break
# bushland in open lots of the city
for y in range(700, 746):
    for x in range(384, 456):
        if rows[y][x] == "." and (x, y) not in fixed and not near(x, y, 1, lambda a, b: rows[b][a] in ROAD or (a, b) in pset) and roll(x, y, "lot") < 0.05: rows[y][x] = SHRUB[int(roll(x, y, "s") * 977) % 3]
# ---- people boxed in by trees
for (x, y) in ((222, 179), (222, 184), (232, 163), (263, 377)):
    for dy in range(-2, 3):
        for dx in range(-2, 3):
            if rows[y + dy][x + dx] in HARD: rows[y + dy][x + dx] = "."
WJ["rows"] = ["".join(r) for r in rows]
save("data/world.json", WJ)
print(f"capital cities: towns thinned {done}, trees cleared {cleared}, young {young}, shrubs {shrubs}, halls {added}")
