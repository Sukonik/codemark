#!/usr/bin/env python3
"""v0.47.5 Fau and Zelt capitals (DRAFT). Run AFTER build_goldstone_gate.py. Idempotent.
Fau (silver, soldiers, cavalry) and Zelt (gold and crimson, merchants) each get: a paved promenade, five landmark halls (descriptive text, no new people), one unique tree, shrubs in the open lots.
Design ideas only (long boulevards, a parade square and a bazaar row, as in many 2D town layouts); nothing is copied from anyone's art or maps."""
import json, pathlib, hashlib
R = pathlib.Path(__file__).resolve().parent.parent
load = lambda p: json.loads((R / p).read_text()); save = lambda p, o, ind=1: (R / p).write_text(json.dumps(o, indent=ind, ensure_ascii=False) + "\n")
WJ = load("data/world.json"); NJ = load("data/npcs.json"); PJ = load("data/platinum.json"); TJ = load("data/trees.json"); MJ = load("data/worldmap.json")
rows = [list(r) for r in WJ["rows"]]; H = len(rows); Wd = len(rows[0]); TC = WJ["treeChars"]
NEWT = [("silver_birch", "The Silver Birch of Fau", "tall", "#d8d8e0", "#b8c4d8", "#dce4f0", "#c8d4ee", "Ξ"), ("gilded_plum", "The Gilded Plum of Zelt", "blossom", "#6a4a2a", "#e0a83a", "#f2cf6a", "#f0c040", "Π")]
for tid, nm, shape, trunk, leaf, leaf2, glow, ch in NEWT:
    e = {"id": tid, "name": nm, "zone": "temperate", "shape": shape, "trunk": trunk, "leaf": leaf, "leaf2": leaf2, "fruit": None, "item": "logs", "label": "Chop", "xp": 40, "respawn": 240, "chance": 0.9, "drops": [{"item": "logs", "chance": 1.0}, {"item": "plant_fiber", "chance": 0.6}], "unique": True, "glow": glow}
    TJ["trees"] = [t for t in TJ["trees"] if t["id"] != tid] + [e]; TC[ch] = [tid, 0]
PASS = {t["id"] for t in TJ["trees"] if t.get("pass")}; UNI = {t["id"] for t in TJ["trees"] if t.get("unique")}
SHRUB = ["ƒ", "σ", "ψ"]
roll = lambda x, y, salt="": int(hashlib.md5(f"{x},{y},{salt}".encode()).hexdigest()[:6], 16) / 0xFFFFFF
FOREST = {t["id"] for t in TJ["trees"] if not t.get("fruit") and t.get("item") == "logs" and t["id"] not in PASS and t["id"] not in UNI}
HARD = {c for c, (tid, g) in TC.items() if g == 0 and tid in FOREST}
ROAD = set(":nP=")
HALL_IDS = {"fau_silver_armory", "fau_hall_of_banners", "fau_riding_hall", "fau_gate_watch", "fau_chapel", "zelt_grand_bazaar", "zelt_gold_exchange", "zelt_gilded_theatre", "zelt_lion_court", "zelt_embassy_row"}
fixed = set(); old = set()
for b in WJ["buildings"]:
    for y in range(b["y"] - 1, b["y"] + b["h"] + 1):
        for x in range(b["x"] - 1, b["x"] + b["w"] + 1):
            fixed.add((x, y))
            if b["id"] not in HALL_IDS: old.add((x, y))
pset = {(int(n["x"]), int(n["y"])) for n in NJ["npcs"]}
for n in NJ["npcs"]:
    for s in n.get("sched", []): pset.add((s["x"], s["y"]))
for s in PJ["signs"]: pset.add((s["x"], s["y"]))
def free(x, y, w, h):
    for yy in range(y, y + h):
        for xx in range(x, x + w):
            if not (0 <= yy < H and 0 <= xx < Wd): return False
            if (rows[yy][xx] not in ".,ƒσψ" and rows[yy][xx] not in HARD) or (xx, yy) in fixed or (xx, yy) in pset: return False
    return True
def place(rect, bid, nm, w, h, look, roof, keeper, lines, anchor):
    x0, y0, x1, y1 = rect; ax, ay = anchor
    for x, y in sorted(((x, y) for y in range(y0, y1 - h + 1) for x in range(x0, x1 - w + 1)), key=lambda p: (p[0] - ax) ** 2 + (p[1] - ay) ** 2):
        if not free(x, y, w, h): continue
        for yy in range(y - 1, y + h + 1):
            for xx in range(x - 1, x + w + 1):
                if 0 <= yy < H and (xx, yy) not in pset and rows[yy][xx] in HARD: rows[yy][xx] = "."
        door = [x + w // 2, y + h]; py = door[1]
        while py < H and rows[py][door[0]] not in ROAD and py < door[1] + 8:
            if rows[py][door[0]] in HARD: rows[py][door[0]] = "."
            rows[py][door[0]] = ":"; py += 1
        b = {"id": bid, "name": nm, "kind": "hall", "look": look, "x": x, "y": y, "w": w, "h": h, "roof": roof, "door": door, "keeper": keeper, "lines": lines}
        WJ["buildings"] = [q for q in WJ["buildings"] if q["id"] != bid] + [b]
        for yy in range(y - 1, y + h + 1):
            for xx in range(x - 1, x + w + 1): fixed.add((xx, yy))
        return b
    return None
have = {b["id"] for b in WJ["buildings"]}
CITIES = {
 "fau": dict(rect=(738, 822, 808, 868), road_rows=(838, 839), tree=("Ξ", 770, 835), halls=[
   ("fau_silver_armory", "Silver Armory", 8, 5, "fort", "#8a8a98", "Armorer Brannoch Vey", ["The Silver Armory, rack after rack of polished plate with the Fau hawk stamped on every pauldron.", "A sign by the door: Inspection at dawn. Dust is a court-martial offense."], (756, 846)),
   ("fau_hall_of_banners", "Hall of Banners", 9, 5, "wardhall", "#b8c4d8", "Keeper Ilsa Greywater", ["The Hall of Banners, a long gallery of regimental flags, each with the date of the battle it came home from.", "The last bay is empty and kept clean. The keeper says it is for a flag nobody has earned yet."], (785, 846)),
   ("fau_riding_hall", "Royal Riding Hall", 8, 4, "lodge", "#6a5a4a", "Master of Horse Dunmar Crake", ["The Royal Riding Hall, a covered school where Fau's cavalry learn to fall off a horse correctly before they learn to stay on.", "The sand floor is raked after every lesson. The horses judge the riders from their stalls."], (790, 840)),
   ("fau_gate_watch", "Silver Gate Watch", 5, 5, "tower", "#a8a8b8", "Watch Sergeant Tam Orrel", ["The Silver Gate Watch, a four-storey tower with a silver lantern that burns all night.", "Travelers are asked their business and their horse's name. The second answer is the one the guards remember."], (747, 840)),
   ("fau_chapel", "Chapel of the Fallen", 6, 5, "pagoda", "#7a8aa8", "Warden Oswin Hale", ["The Chapel of the Fallen, small and plain, a white stone for every soldier Fau has lost in living memory.", "Fresh flowers appear on the same three stones every morning. Nobody admits to leaving them."], (792, 832))]),
 "zelt": dict(rect=(444, 822, 514, 848), road_rows=(839, 840), tree=("Π", 478, 837), halls=[
   ("zelt_grand_bazaar", "Grand Bazaar", 10, 5, "forum", "#b8312a", "Bazaarmaster Corvin Dusk", ["The Grand Bazaar of Zelt, awnings in gold and crimson over two hundred stalls. Nothing here has a fixed price except the price of entry.", "A saying painted over the arch: Bargain hard, pay in full."], (470, 847)),
   ("zelt_gold_exchange", "Gold Exchange", 7, 5, "pagoda", "#d8a830", "Exchange Clerk Ottoline Reave", ["The Gold Exchange, where the price of everything from saffron to ship timber is chalked on a board the size of a barn door.", "The clerks change the numbers with long poles. They do not look up while they do it."], (494, 846)),
   ("zelt_gilded_theatre", "Gilded Theatre", 8, 5, "velvet", "#8a2a3a", "Impresario Lucan Fairweather", ["The Gilded Theatre, gold leaf on every balcony and a curtain that cost more than the roof.", "Tickets are cheap. The programs are not. Everyone buys the program."], (458, 846)),
   ("zelt_lion_court", "Lion Fountain Court", 6, 4, "forum", "#c8a040", "Court Steward Maro Hale", ["The Lion Fountain Court, a round pool with a gold lion spitting coins of water into a crimson basin.", "Merchants sign contracts on the fountain's rim. The lion has heard every lie told there."], (478, 832)),
   ("zelt_embassy_row", "Embassy Row House", 7, 5, "redhall", "#7a2a2a", "Attache Renn Coldharbor", ["Embassy Row House, where visiting envoys from Markmel and Fau are lodged and watched in equal measure.", "The guest book has no signatures, only wax seals. The wax is three colors."], (500, 832))])}
added = []
for key, c in CITIES.items():
    for (bid, nm, w, h, look, roof, keeper, lines, anchor) in c["halls"]:
        if bid in have: continue
        if place(c["rect"], bid, nm, w, h, look, roof, keeper, lines, anchor): added.append(bid)
    x0, y0, x1, y1 = c["rect"]
    for y in c["road_rows"]:
        for x in range(x0, x1 + 1):
            if rows[y][x] in ".,ƒσψ" and (x, y) not in fixed and (x, y) not in pset: rows[y][x] = "n"
    ch, ax, ay = c["tree"]
    if not any(rows[y][x] == ch for y in range(y0, y1 + 1) for x in range(x0, x1 + 1)):
        for x, y in sorted(((x, y) for y in range(y0, y1) for x in range(x0, x1)), key=lambda p: (p[0] - ax) ** 2 + (p[1] - ay) ** 2):
            if free(x, y, 1, 1) and rows[y][x] in ".,": rows[y][x] = ch; fixed.add((x, y)); break
    for y in range(y0, y1):
        for x in range(x0, x1):
            if rows[y][x] == "." and (x, y) not in fixed and (x, y) not in pset and not any(0 <= y + dy < H and rows[y + dy][x + dx] in ROAD for dy in (-1, 0, 1) for dx in (-1, 0, 1)) and roll(x, y, "lot") < 0.05: rows[y][x] = SHRUB[int(roll(x, y, "s") * 977) % 3]
WJ["rows"] = ["".join(r) for r in rows]
save("data/world.json", WJ); save("data/trees.json", TJ)
print("fau and zelt built:", added)
