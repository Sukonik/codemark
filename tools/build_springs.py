#!/usr/bin/env python3
"""v0.43.1 Natural Springs (DRAFT). Run BEFORE build_v041.py (the four spring followers stand at their springs). Idempotent: earlier ponds are put back before new ones are stamped.
Twenty springs across the old kingdoms in different shapes (round, oval, stream, crescent, kidney, square, terraced, lagoon), each with its own use and a drinking stone.
Writes data/springs.json, stamps water tiles into data/world.json, adds spring_water and the exclusive swimwear. Player text: no em dashes. All lore is DRAFT."""
import json, math, pathlib
R = pathlib.Path(__file__).resolve().parent.parent
load = lambda p: json.loads((R / p).read_text()); save = lambda p, o, ind=1: (R / p).write_text(json.dumps(o, indent=ind, ensure_ascii=False) + "\n")
W = load("data/world.json"); N0 = len(W["north"]["rows"]); rows = [list(r) for r in W["north"]["rows"]] + [list(r) for r in W["rows"]]
old = (R / "data/springs.json"); prev = json.loads(old.read_text()) if old.exists() else {}
for x, y, ch in reversed(prev.get("stamped", [])): rows[y + N0][x] = ch          # put back what was there
NJ = load("data/npcs.json"); LJ = load("data/land.json"); TR = load("data/treasure.json")
OK = ".,n"; OKR = OK + "deackTtgmbBNXZ"   # open ground, plus trees, flowers and rocks that new land can replace
def circle(r, cx=0, cy=0): return {(dx + cx, dy + cy) for dx in range(-r - 1, r + 2) for dy in range(-r - 1, r + 2) if (dx) ** 2 + (dy) ** 2 <= r * r + r * 0.6}
def oval(rx, ry): return {(dx, dy) for dx in range(-rx - 1, rx + 2) for dy in range(-ry - 1, ry + 2) if (dx / (rx + 0.4)) ** 2 + (dy / (ry + 0.4)) ** 2 <= 1}
def stream(L, w, vertical=False):
    out = set()
    for i in range(L):
        off = round(math.sin(i / 2.6) * 1.6)
        for j in range(w): out.add((off + j - w // 2, i - L // 2) if vertical else (i - L // 2, off + j - w // 2))
    return out
def crescent(): return circle(5) - circle(3, 2, 0)
def kidney(): return circle(3, -2, 0) | circle(3, 2, 1)
def square(w, h): return {(dx, dy) for dx in range(-w // 2, w - w // 2) for dy in range(-h // 2, h - h // 2) if not (abs(dx) == w // 2 and abs(dy) == h // 2 and w > 4)}
def terraced(): return circle(3, 0, -4) | {(0, -1), (0, 0), (0, 1)} | circle(3, 1, 4)
SHAPES = {"tiny": lambda: circle(2), "round": lambda: circle(4), "small round": lambda: circle(3), "oval": lambda: oval(5, 3), "stream": lambda: stream(13, 3), "long stream": lambda: stream(15, 3, True), "crescent": crescent, "kidney": kidney, "square": lambda: square(7, 6), "terraced": terraced, "lagoon": lambda: oval(6, 4)}
# id, name, kingdom label, place, anchor (tile), shape, uses, effect, drink line, blurb
SPR = [
 ("emberwell_seep", "Millrace Seep", "The Frontier", "emberwell", (37, 16), "oval", ["swim", "drink", "wildlife"], dict(hp=6, buff=dict(kind="regen", pct=25, minutes=30, text="Refreshed: health comes back faster for a while.")), "Cold, sweet, and tastes faintly of the old mill.", "A quiet seep east of Emberwell where the herons stand about looking important."),
 ("saltby_driftwood", "Driftwood Spring", "The Frontier", "saltby", (104, 38), "lagoon", ["swim", "drink", "beach", "follower"], dict(hp=6, buff=dict(kind="swimSpeed", pct=10, minutes=30, text="Salt-fresh: you swim faster for a while.")), "Fresh water so close to the sea feels like a trick.", "A freshwater lagoon behind the dunes, where Cleo Petra spends her beach days."),
 ("cairn_deep_seam", "Deep Seam Pool", "The Frontier", "cairn", (76, 53), "tiny", ["swim", "drink", "miners"], dict(hp=8, buff=dict(kind="damage", flat=1, minutes=30, text="Stone-steady: +1 weapon damage for a while.")), "Cold as the rock it came out of.", "A crescent pool the Cairn miners wash in after a shift. The water is very cold and very good."),
 ("teahaven_heron", "Heron Spring", "The Frontier", "teahaven", (56, -6), "kidney", ["swim", "drink", "follower", "lore"], dict(hp=6, mana=15, buff=dict(kind="xp", pct=5, minutes=30, text="Calm: you learn a little faster for a while.")), "It tastes of green tea before anyone has made any.", "A kidney-shaped spring in the bamboo shade. Sara Pulso practices her sword here at dawn."),
 ("marches_mirror", "Marches Mirror", "Aldermark", "marches", (70, 192), "round", ["swim", "drink", "follower", "lore"], dict(hp=6, mana=10, buff=dict(kind="xp", pct=5, minutes=30, text="Clear-headed: you learn a little faster for a while.")), "So clear you can count the pebbles. Kou Heio did, twice.", "A perfectly round pool in the Marches that Kou Heio swears is the finest in the land."),
 ("ashcombe_runnel", "Ashcombe Runnel", "Aldermark", "ashcombe_fields", (142, 202), "stream", ["swim", "drink", "forage"], dict(hp=6, buff=dict(kind="regen", pct=30, minutes=30, text="Refreshed: health comes back faster for a while.")), "Sweet, with a note of clover.", "A long winding stream pool through the Ashcombe pastures. Cress grows on its banks."),
 ("applewick_cider", "Cider Spring", "Aldermark", "applewick", (106, 306), "square", ["swim", "drink", "orchard"], dict(hp=8, buff=dict(kind="regen", pct=35, minutes=30, text="Orchard-sweet: health comes back faster for a while.")), "Faintly sweet. The apple roots have been at it.", "A stone-lined pool in the Applewick orchards where the pickers cool their feet."),
 ("kingsreach_rill", "Kingsreach Rill", "Aldermark", "kingsreach", (118, 288), "terraced", ["swim", "drink", "lore"], dict(hp=6, buff=dict(kind="xp", pct=6, minutes=30, text="Royal calm: you learn a little faster for a while.")), "Cool, with the clean taste of a royal garden.", "Two terraced pools below the capital, joined by a thin rill the king's gardeners built."),
 ("lyceria_lantern", "Lantern Pool", "Lyceria", "lyceria", (100, 430), "oval", ["swim", "drink", "night"], dict(hp=6, mana=15, buff=dict(kind="damage", flat=1, minutes=30, text="Lantern-bright: +1 weapon damage for a while.")), "Bright and cold, like swallowing a small star.", "A glimmering oval pool south of Lyceria. Fireflies gather here after dark."),
 ("foxhollow_seep", "Foxhollow Seep", "Lyceria", "foxhollow", (32, 416), "small round", ["swim", "drink", "wildlife"], dict(hp=6, buff=dict(kind="regen", pct=25, minutes=30, text="Refreshed: health comes back faster for a while.")), "Earthy and cold, with a fox's idea of manners.", "A tiny hidden pool where the foxes drink at dusk."),
 ("starfall_basin", "Starfall Basin", "Voltgard", "voltgard", (100, 458), "tiny", ["swim", "drink", "follower", "night"], dict(hp=6, mana=20, buff=dict(kind="damage", flat=1, minutes=30, text="Starstruck: +1 weapon damage for a while.")), "Fizzy, as if something fell in and is still excited about it.", "A round basin that glows faintly at night. Wilma Portia says a star landed here once. Wilma says a lot of things."),
 ("voltgard_copper", "Copper Spring", "Voltgard", "voltgard", (124, 490), "tiny", ["swim", "drink", "forage"], dict(hp=6, buff=dict(kind="regen", pct=30, minutes=30, text="Bright-blooded: health comes back faster for a while.")), "A coin on the tongue, but a pleasant one.", "A green-stained crescent where the copper runs close to the surface."),
 ("yuhold_snowmelt", "Snowmelt Tarn", "Yuhold", "yuhold", (200, 504), "small round", ["swim", "drink", "view"], dict(hp=8, buff=dict(kind="swimSpeed", pct=10, minutes=30, text="Brisk: you swim faster for a while.")), "Ice-cold. Your teeth will have opinions.", "A small high tarn fed by snowmelt from the heights above Yuhold."),
 ("hammerdeep_drip", "Deepstone Drip Pool", "Yuhold", "hammerdeep", (170, 626), "small round", ["swim", "drink", "quiet"], dict(hp=8, mana=15, buff=dict(kind="damage", flat=1, minutes=30, text="Deep-steady: +1 weapon damage for a while.")), "Slow, mineral and very quiet.", "A drip pool in a corner of Deepstone, fed by one patient drip from the ceiling."),
 ("lienhoa_lotus", "Lotus Spring", "Thalassor", "lienhoa", (530, 588), "tiny", ["swim", "drink", "lore"], dict(hp=6, mana=10, buff=dict(kind="sailSpeed", pct=10, minutes=30, text="Fair winds: boats sail faster for a while.")), "Floral and clean, as if the lotus had a say.", "A wide lotus-covered lagoon behind the Lienhoa harbor."),
 ("tirtana_cliff", "Cliff Steps Spring", "Thalassor", "tirtana", (740, 590), "tiny", ["swim", "drink", "view"], dict(hp=6, buff=dict(kind="swimSpeed", pct=12, minutes=30, text="Cliff-brisk: you swim faster for a while.")), "Cold, and tastes of warm stone and salt.", "Terraced pools that step down a coastal cliff above Tirtana."),
 ("lumot_mere", "Mirror Mere", "Shademere", "lumot", (800, 322), "kidney", ["swim", "drink", "quiet"], dict(hp=8, mana=15, buff=dict(kind="xp", pct=6, minutes=30, text="Still-minded: you learn a little faster for a while.")), "Very still water, and very still thoughts.", "A kidney-shaped mere in the Lumot swamp that does not ripple, even in wind."),
 ("kawayan_bamboo", "Bamboo Spring", "Shademere", "kawayan", (812, 432), "long stream", ["swim", "drink", "forage"], dict(hp=6, buff=dict(kind="regen", pct=30, minutes=30, text="Green-fresh: health comes back faster for a while.")), "Light and green, with a bamboo creak.", "A long stream pool through a stand of bamboo."),
 ("oriomark_lantern", "Lantern Spring", "Oriomark", "wattle", (760, -9), "crescent", ["swim", "drink", "night"], dict(hp=6, buff=dict(kind="damage", flat=1, minutes=30, text="Lantern-bright: +1 weapon damage for a while.")), "Warm for a spring, and lit from somewhere underneath.", "A crescent pool along the Unlit Road that the travelers keep lit with lanterns."),
 ("bluepier_cove", "Bluepier Cove Spring", "Oriomark", "bluepier", (872, 38), "oval", ["swim", "drink", "beach"], dict(hp=6, buff=dict(kind="swimSpeed", pct=10, minutes=30, text="Salt-fresh: you swim faster for a while.")), "Cold and sweet, right beside the salt.", "A freshwater oval just back from the Bluepier beach."),
 # v0.43.2 outdoor hot springs (kind hot): soak in them for the Soaked buff; swimming in them earns half XP
 ("yuhold_cinder_pools", "Cinder Hot Pools", "Yuhold", "yuhold", (200, 545), "tiny", ["swim", "drink", "hot", "soak", "view"], dict(hp=10, mana=15, buff=dict(kind="regen", pct=40, minutes=30, text="Warmed through: health comes back faster for a while.")), "Hot enough to be a little rude about it.", "Warm pools on the quiet south shore of the Cinder Bridge, heated by the mountain."),
 ("hammerdeep_ember", "Emberstone Pool", "Yuhold", "hammerdeep", (232, 626), "round", ["swim", "drink", "hot", "soak", "quiet"], dict(hp=10, mana=20, buff=dict(kind="damage", flat=1, minutes=30, text="Ember-warm: +1 weapon damage for a while.")), "Mineral and hot, with a taste of struck flint.", "A hot pool in Deepstone's quiet southeast, lit from below by something that glows."),
 ("teahaven_moonsteam", "Moonsteam Pool", "The Frontier", "teahaven_gardens", (70, -26), "tiny", ["swim", "drink", "hot", "soak", "lore"], dict(hp=8, mana=20, buff=dict(kind="xp", pct=6, minutes=30, text="Moonlit calm: you learn a little faster for a while.")), "Soft, warm, and faintly sweet, like tea that has given up.", "A small hot pool in the Teahaven gardens, where the steam hangs about until moonrise."),
 ("ironbark_steam", "Ironbark Steam Pool", "Oriomark", "ironbark", (724, -4), "tiny", ["swim", "drink", "hot", "soak"], dict(hp=10, buff=dict(kind="regen", pct=40, minutes=30, text="Warmed through: health comes back faster for a while.")), "Hot, with a hint of eucalyptus from the bark.", "A steaming oval pool at the foot of the ironbark trees."),
 ("voltgard_boiler", "Boilerworks Pool", "Voltgard", "voltgard", (122, 496), "tiny", ["swim", "drink", "hot", "soak"], dict(hp=8, buff=dict(kind="damage", flat=1, minutes=30, text="Charged: +1 weapon damage for a while.")), "Hot, with a faint buzz you can feel in your fillings.", "A small hot pool beside the old Voltgard boilerworks. The engineers leave it alone and so should loud people."),
 ("jade_mistwood_hot", "Mistwood Hot Spring", "Kingdom 8", "sunmere_mistwood", (355, 230), "small round", ["swim", "drink", "hot", "soak", "quiet"], dict(hp=8, mana=20, buff=dict(kind="xp", pct=6, minutes=30, text="Hush: you learn a little faster for a while.")), "Warm and quiet, like being told a secret.", "A small hot pool in the Sunmere mistwood, where the steam and the mist are not on speaking terms."),
 # v0.43.3 mineral springs (their water cures poison and spore sickness) and two hidden springs
 ("snagwood_ironwell", "Ironwell", "The Frontier", "emberwell", (14, 38), "small round", ["swim", "drink", "mineral", "cure"], dict(hp=8, buff=dict(kind="damage", flat=1, minutes=30, text="Iron-blooded: +1 weapon damage for a while.")), "Tastes of a rusty nail, and you feel better for it.", "A mineral spring in the far northwest meadows of Emberwell that stains the stones red. The miners swear by it for poison."),
 ("lyceria_limewater", "Limewater Pool", "Lyceria", "lyceria", (122, 420), "oval", ["swim", "drink", "mineral", "cure"], dict(hp=8, buff=dict(kind="regen", pct=50, minutes=30, text="Limewater-bright: health comes back faster for a while.")), "Chalky, cold and faintly sweet.", "A pale blue pool in Lyceria's south, milky with lime. It clears the blood of poison."),
 ("eastern_saltlick", "Saltlick Spring", "Aldermark", "eastern_downs", (170, 230), "small round", ["swim", "drink", "mineral", "cure"], dict(hp=8, buff=dict(kind="swimSpeed", pct=15, minutes=30, text="Salt-lifted: you swim faster for a while.")), "Salty enough that a sheep stands guard.", "A salty seep on the Eastern Downs that the shepherds' flocks have worn a path to."),
 ("lumot_mosswell", "Mosswell", "Shademere", "lumot", (830, 322), "kidney", ["swim", "drink", "mineral", "cure"], dict(hp=8, mana=10, buff=dict(kind="xp", pct=8, minutes=30, text="Moss-clear: you learn a little faster for a while.")), "Green, and bitter in a good way.", "A mossy spring in the Lumot swamp whose water clears spore sickness and swamp poison."),
 ("hawkfall_sulfur", "Sulfur Hollow", "Lyceria", "sunscar_ridge", (170, 414), "tiny", ["swim", "drink", "hot", "soak", "mineral", "cure"], dict(hp=10, mana=10, buff=dict(kind="regen", pct=60, minutes=30, text="Sulfur-warm: health comes back faster for a while.")), "Hot, eggy and honestly rather good.", "A small hot sulfur pool below Hawkfall on the Sunscar Ridge. The smell is terrible and the cure is excellent."),
 ("fells_foxfire", "Foxfire Hollow", "Aldermark", "western_fells", (30, 230), "small round", ["swim", "drink", "hidden"], dict(hp=8, mana=15, buff=dict(kind="xp", pct=7, minutes=30, text="Foxfire-quiet: you learn a little faster for a while.")), "Cold and a little bit magical, as promised.", "A hidden hollow in the Western Fells that you only see when you are nearly in it."),
 ("heath_tarn", "Heathwater Tarn", "Aldermark", "eastern_heath", (170, 314), "small round", ["swim", "drink", "hidden"], dict(hp=8, buff=dict(kind="damage", flat=1, minutes=30, text="Tarn-keen: +1 weapon damage for a while.")), "Black water, clear taste.", "A black little tarn tucked in the Eastern Heath, hard to see from the road."),
]
# --- exclusions
def inbox(x, y, x0, y0, x1, y1, m): return x0 - m <= x <= x1 + m and y0 - m <= y <= y1 + m
blk = [(b["x"], b["y"], b["x"] + b["w"], b["y"] + b["h"] + 1, 2) for b in W["buildings"]] + [(p["rect"][0], p["rect"][1], p["rect"][0] + p["rect"][2], p["rect"][1] + p["rect"][3], 2) for p in LJ["plots"]]
pts = [(n["x"], n["y"], 3) for n in NJ["npcs"] if n["id"] not in ("sara_pulso", "kou_heio", "cleo_petra", "wilma_portia")] + [(c["x"], c["y"], 3) for c in W["chests"] + W.get("caches", [])] + [(t["x"], t["y"], 3) for t in TR["boxes"]] + [(a, b, 3) for a, b in W.get("lamps", [])] + [(a, b, 3) for a, b in W.get("fires", [])] + [(t["x"], t["y"], 4) for t in W.get("tents", [])] + [(p["x"], p["y"], 3) for p in W.get("pois", []) if "x" in p] + [(d["entrance"][0], d["entrance"][1], 6) for d in W["dungeons"]] + [(d["rect"][0], d["rect"][1], 3) for d in W.get("dives", [])]
spawns = [(s["rect"], 1) for s in W["spawns"] if s["rect"][2] - s["rect"][0] < 12 and s["rect"][3] - s["rect"][1] < 12]
def tile(x, y): return rows[y + N0][x] if 0 <= y + N0 < len(rows) and 0 <= x < len(rows[0]) else "H"
EXTRA = ""
def okc(x, y, place):
    c = tile(x, y); return c in OKR or (c != "" and c in EXTRA) or (place in ("hammerdeep", "yuhold") and c == "%")
RED = 0   # tight pass: shrink the margins around buildings and people by one tile (crowded harbor towns)
def blocked(x, y):
    return any(inbox(x, y, a, b, c, d, max(0, m - RED)) for a, b, c, d, m in blk) or any(abs(x - px) < max(1, m - RED) and abs(y - py) < max(1, m - RED) for px, py, m in pts)
GAP = {"voltgard_boiler": 9}
taken = []; stamped = []; out = []; fails = []
for sid, name, kingdom, place, (ax, ay), shape, uses, effect, drink, blurb in SPR:
    globals()["EXTRA"] = "lzp0" if sid in ("hawkfall_sulfur",) else ""   # a few springs may replace lamp posts and small trees
    mask = SHAPES[shape](); best = None
    P = next(q["rect"] for q in W["places"] if q["id"] == place); pc = ((P[0] + P[2]) // 2, (P[1] + P[3]) // 2)
    for (bx, by, rmax, red) in ((ax, ay, 22, 0), (pc[0], pc[1], max(P[2] - P[0], P[3] - P[1]) // 2 + 6, 0), (pc[0], pc[1], max(P[2] - P[0], P[3] - P[1]) // 2 + 6, 1), (pc[0], pc[1], max(P[2] - P[0], P[3] - P[1]) // 2 + 6, 2), (pc[0], pc[1], max(P[2] - P[0], P[3] - P[1]) // 2 + 6, 3)):   # near the anchor, then anywhere in the place, then a tight pass
        globals()["RED"] = red
        for r in range(0, rmax):
            for dx in range(-r, r + 1):
                for dy in range(-r, r + 1):
                    if max(abs(dx), abs(dy)) != r: continue
                    cx, cy = bx + dx, by + dy
                    if any(math.hypot(cx - tx, cy - ty) < GAP.get(sid, 14) for tx, ty in taken): continue
                    if not (P[0] <= cx <= P[2] and P[1] <= cy <= P[3]) and bx == pc[0] and by == pc[1] and "hot" in uses: continue   # the place-wide passes of the hot springs stay inside the place
                    tiles = {(cx + a, cy + b) for a, b in mask}; ring = {(x + i, y + j) for x, y in tiles for i in (-1, 0, 1) for j in (-1, 0, 1)}
                    if all(okc(x, y, place) and not blocked(x, y) and not (142 <= x <= 258 and 450 <= y <= 509) for x, y in ring): best = (cx, cy, tiles); break
                if best: break
            if best: break
        if best: break
    if not best: print("NO ROOM", sid, shape, (ax, ay)); fails.append(sid); continue
    cx, cy, tiles = best; taken.append((cx, cy))
    for x, y in {(x + i, y + j) for x, y in tiles for i in (-1, 0, 1) for j in (-1, 0, 1)} - tiles:   # new land: clear what stood on the shore so every side can be reached
        if rows[y + N0][x] in "deackTtgmbBNXZ" + EXTRA: stamped.append([x, y, rows[y + N0][x]]); rows[y + N0][x] = "."
    for x, y in tiles: stamped.append([x, y, rows[y + N0][x]]); rows[y + N0][x] = "~"
    xs = [x for x, y in tiles]; ys = [y for x, y in tiles]; box = [min(xs), min(ys), max(xs), max(ys)]
    # the drinking stone: a dry tile next to the water, nearest the anchor
    cands = [(x, y) for x, y in {(x + i, y + j) for x, y in tiles for i, j in ((1, 0), (-1, 0), (0, 1), (0, -1))} if (x, y) not in tiles and okc(x, y, place) and not blocked(x, y)]
    cands.sort(key=lambda t: math.hypot(t[0] - ax, t[1] - ay)); dt = list(cands[0])
    out.append(dict(id=sid, name=name, kingdom=kingdom, place=place, hot="hot" in uses, kind="hot" if "hot" in uses else "mineral" if "mineral" in uses else "cool", mineral="mineral" in uses, hidden="hidden" in uses, **({"cure": ["poison"]} if "cure" in uses else {}), **({"foundGold": 80} if "hidden" in uses else {}), shape={"tiny": "small pool"}.get(shape, shape), box=box, drinkTile=dt, uses=uses, effect=effect, drink=drink, blurb=blurb, tiles=len(tiles)))
    print(sid, cx, cy, shape, len(tiles), "stone", dt)
W["rows"] = ["".join(r) for r in rows[N0:]]; W["north"]["rows"] = ["".join(r) for r in rows[:N0]]; save("data/world.json", W)
save("data/springs.json", {"note": "v0.43.1 Natural Springs (DRAFT). Each spring is a small pond of water tiles with a drinking stone. effect.buff kinds reuse the song buff kinds (regen, xp, damage, sailSpeed, swimSpeed). dipXp is swimming XP for the first swim in each spring.", "dipXp": 8, "festival": {"every": 10, "mult": 1.5, "name": "Lantern Soak"}, "soak": {"pct": 60, "minutes": 60, "mana": 20, "bond": 2, "stillMs": 30000, "tooWarmMs": 360000}, "exit": {"hot": {"kind": "regen", "pct": 40, "minutes": 20, "label": "Steamed"}, "cool": {"kind": "swimSpeed", "pct": 10, "minutes": 20, "label": "Crisp"}}, "baths": prev.get("baths", []), "stamped": stamped, "springs": out})
# --- items: spring water and the exclusive swimwear
IJ = load("data/items.json"); items = IJ["items"]
def up(o):
    for i, x in enumerate(items):
        if x["id"] == o["id"]: items[i] = o; return
    items.append(o)
up({"id": "spring_water", "name": "Spring water", "value": 5, "color": "#9ad4f0", "use": {"heal": 6, "label": "Drink"}, "icon": "mug", "cat": "drink", "blurb": "A cold bottle of clean spring water. DRAFT."})
SW = [("swim_sara_red", "Sara's red one-piece", "wd_swim_sara_red", "#c8322a", "A tight red one-piece with a cut-out back. Sara Pulso's own."), ("swim_kou_blue", "Kou's blue swim trunks", "wd_swim_kou_blue", "#2a6ad0", "Blue swim trunks. Kou Heio gifts you a matching pair when he joins."),
      ("swim_cleo_gold", "Cleo's gold two-piece", "wd_swim_cleo_gold", "#e0b030", "A gold two-piece bikini. Cleo Petra's beach-day favorite."), ("swim_wilma_navy", "Wilma's navy two-piece", "wd_swim_wilma_navy", "#1a2a5a", "A modern navy two-piece. Wilma Portia's own."), ("casual_wilma_blue", "Wilma's blue outfit", "wd_casual_wilma_blue", "#2a5ab8", "Wilma Portia's alternate outfit: blue and white with a bare waist.")]
for sid, name, item, col, blurb in SW: up({"id": item, "name": name, "value": 0, "color": col, "icon": "gem", "cat": "cosmetic", "blurb": blurb + " Open the Wardrobe tab to wear it. Never used up. DRAFT."})
save("data/items.json", IJ)
WD = load("data/wardrobe.json"); sty = WD["styles"]
def upw(o):
    for i, x in enumerate(sty):
        if x["id"] == o["id"]: sty[i] = o; return
    sty.append(o)
upw({"id": "swim_sara_red", "set": "swim", "name": "Sara's red one-piece", "outfit": "swim_onepiece", "gender": "female", "item": "wd_swim_sara_red", "price": 0, "color": "#c8322a", "accent": "#f4f0e8", "free": True, "exclusiveTo": "sara_pulso", "blurb": "A tight red one-piece with a cut-out back."})
upw({"id": "swim_kou_blue", "set": "swim", "name": "Kou's blue swim trunks", "outfit": "swim_trunks", "gender": "male", "item": "wd_swim_kou_blue", "price": 0, "color": "#2a6ad0", "accent": "#f4f0e8", "exclusiveTo": ["kou_heio", "you"], "blurb": "Blue trunks. Kou gives you a matching pair when he joins."})
upw({"id": "swim_cleo_gold", "set": "swim", "name": "Cleo's gold two-piece", "outfit": "swim_twopiece", "gender": "female", "item": "wd_swim_cleo_gold", "price": 0, "color": "#e0b030", "accent": "#f4f0e8", "free": True, "exclusiveTo": "cleo_petra", "blurb": "A gold two-piece bikini for beach days."})
upw({"id": "swim_wilma_navy", "set": "swim", "name": "Wilma's navy two-piece", "outfit": "swim_halter", "gender": "female", "item": "wd_swim_wilma_navy", "price": 0, "color": "#1a2a5a", "accent": "#f4f0e8", "free": True, "exclusiveTo": "wilma_portia", "blurb": "A modern navy two-piece."})
upw({"id": "casual_wilma_blue", "set": "casual", "name": "Wilma's blue outfit", "outfit": "custom", "gender": "any", "item": "wd_casual_wilma_blue", "price": 0, "color": "#2a5ab8", "free": True, "exclusiveTo": "wilma_portia", "blurb": "Her alternate outfit: blue and white with a bare waist.",
     "costume": dict(top="bodice", shoulders="bare", sleeves="detached", skirt="mini", legs="none", boots="short", cloak="none", extras=["ribbon", "pendant", "gems"], col=dict(top="#2a5ab8", skirt="#f8f4ea", legs="#2a5ab8", boots="#f8f4ea", cloak="#2a5ab8", sleeves="#f8f4ea", trim="#f0d060"))})
save("data/wardrobe.json", WD)
# --- Cleo's quest reward: a ring with its own enchantment
GJ = load("data/gear.json")
def upg(o):
    for i, x in enumerate(GJ["gear"]):
        if x["id"] == o["id"]: GJ["gear"][i] = o; return
    GJ["gear"].append(o)
upg({"id": "cleo_flourish_ring", "name": "Gold Flourish Ring", "slot": "ring", "tier": "super", "color": "#e8c15a", "stat": {"damage": 1, "maxHp": 6}, "buff": {"kind": "luck", "base": 12, "step": 4}, "unique": True, "blurb": "A gold ring left over from Cleo Petra's flourish. Better drop luck."})
save("data/gear.json", GJ)
# --- the four spring followers' weapons
WJ = load("data/weapons.json"); ws = WJ["weapons"]
def upwp(o):
    for i, x in enumerate(ws):
        if x["id"] == o["id"]: ws[i] = o; return
    ws.append(o)
upwp({"id": "silver_katana", "name": "Silver Katana", "type": "Katana", "damage": 8, "cooldown": 320, "reach": 54, "color": "#dfe6ee", "double": 0.15, "blurb": "Sara Pulso's thin silver blade. Quick cuts with a chance to strike twice. DRAFT.", "tier": "super", "rarity": "rare", "source": {"kind": "gift"}, "family": "katana"})
upwp({"id": "gold_flourish", "name": "Gold Flourish", "type": "Spell", "damage": 7, "cooldown": 520, "reach": 160, "color": "#e8c15a", "shot": "orb", "blurb": "Cleo Petra casts without a wand: a bolt of gold with a flourish at the end. DRAFT.", "tier": "super", "rarity": "rare", "source": {"kind": "gift"}, "ranged": True, "family": "wand"})
upwp({"id": "star_cascade", "name": "Star Cascade", "type": "Spell", "damage": 7, "cooldown": 500, "reach": 170, "color": "#f8f0a0", "shot": "orb", "blurb": "Wilma Portia's shooting star magic: a bright little comet that does not always go where you think. DRAFT.", "tier": "super", "rarity": "rare", "source": {"kind": "gift"}, "ranged": True, "family": "wand"})
# v0.43.1.1: six more unique ranged attacks (they vary: slow and heavy, fast and light, boomerang, orb, star, grenade)
for wid, name, typ, dmg, cd, reach, col, shot, fam, blurb in [
 ("crescent_wave", "Crescent Wave", "Wave", 9, 600, 150, "#9ad4ff", "bolt", "sword", "Ichi Saki swings his oversized blade and sends out a heavy crescent of light. Slow, and it hits hard."),
 ("flash_step", "Flash Step", "Flash", 4, 220, 130, "#f0d060", "dart", "kunai", "Yoru Hoina is gone before you see it, and so are three bright darts. Fast and light."),
 ("ash_cloud", "Ash Cloud", "Cloud", 6, 520, 140, "#f0a8b8", "grenade", "spell_cannon", "Rangi Moto's blade turns to a pink-grey cloud of ash that goes where she points."),
 ("shun_shun_rika", "Hairpin Shield", "Shield bolt", 3, 480, 140, "#ffd890", "orb", "spirit_orb", "Ori Ino's hairpins fly out as small orange bolts, gentle but steady."),
 ("chain_whip", "Chain Whip", "Whip", 8, 420, 120, "#c0c8d0", "boomerang", "boomerang", "Rei Jaba's segmented blade-whip. It always comes back."),
 ("frost_shards", "Frost Shards", "Frost", 6, 350, 150, "#c8f0ff", "star", "ninja_stars", "Toshi Gaya flicks out a handful of bright ice stars. Quick and cold.")]:
    upwp({"id": wid, "name": name, "type": typ, "damage": dmg, "cooldown": cd, "reach": reach, "color": col, "shot": shot, "blurb": blurb + " DRAFT.", "tier": "super", "rarity": "rare", "source": {"kind": "gift"}, "ranged": True, "family": fam})
save("data/weapons.json", WJ)
print("springs:", len(out), "failed:", fails)
if fails: raise SystemExit(1)
