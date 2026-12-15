#!/usr/bin/env python3
"""v0.38.31 Six more Jade Sea isles (DRAFT). Idempotent. Run AFTER tools/build_jade_sea.py. Adds Crimson Cross, Longwater Reef, Twinwake Reef, Discovery Reef,
Lantern Island and Whisper Cay, each with a chest and one small building of its own, plus three more named waters. Forms only are borrowed from real reef geography;
names, lore and lines are our own DRAFT. Player-facing text: conversational, no em dashes."""
import json, pathlib, math
R = pathlib.Path(__file__).resolve().parent.parent
def load(p): return json.loads((R / p).read_text())
def save(p, o, ind=1): (R / p).write_text(json.dumps(o, indent=ind, ensure_ascii=False) + "\n")
W, SZ = load("data/world.json"), load("data/seazones.json")
N0 = len(W["north"]["rows"]); rows = [list(r) for r in W["north"]["rows"] + W["rows"]]
get = lambda x, y: rows[y + N0][x]
def put(x, y, ch): rows[y + N0][x] = ch
E_ = lambda x, y, cx, cy, rx, ry: ((x - cx) / (rx + .5)) ** 2 + ((y - cy) / (ry + .5)) ** 2
# id, name, cx, cy, kind, (bx,by,bw,bh, look, roof, building name, lines), chest offset
ISLES = [
 ("jh_crimson", "Crimson Cross", 520, 72, "cross", (-3, -3, 6, 5, "pagoda", "#b03a3a", "The Crimson Shrine", ["Two red-lacquered beams cross over a small shrine, one running north and south, one east and west. Sailors tie ribbons to them for a calm crossing.", "A ribbon near the door reads: May your hull be dry and your reckoning true.", "The incense has not gone out in years. Nobody here will say who lights it."]), (5, 1)),
 ("jh_longwater", "Longwater Reef", 400, 150, "long", (-8, -2, 5, 3, "boathouse", "#3f6a8a", "The Longwater Boathouse", ["A long grey boathouse on stilts. The reef is so long that the old fishers kept three boats here, one for each end of the day.", "Nets hang from the rafters, mended in four different knots. Every knot has a name.", "A chalkboard reads: Tide table, three pages. Page one is correct."]), (9, 1)),
 ("jh_twinwake", "Twinwake Reef", 470, 262, "twin", (-10, -3, 6, 4, "teahouse", "#3a7a5a", "The Twinwake Teahouse", ["Two little isles joined by a bar of pale sand, with a teahouse on the western one. The cups here come in pairs.", "A note on the table: Two boats came here once, from opposite coasts. They left as one.", "The kettle is warm. Nobody is home."]), (7, 0)),
 ("jh_discovery", "Discovery Reef", 360, 142, "atoll", (-3, -10, 6, 3, "lotus", "#c8402a", "The Discovery Pavilion", ["A ring of reef around a still lagoon, and on the north rim a pavilion standing over a pond of lotus. Every chart of this sea begins here.", "Pinned on a post: a hand-drawn map with the first coastline ever inked, wobbly and proud.", "A guest book is kept under a stone. The first entry says only: We were not the first, but we wrote it down."]), (0, 8)),
 ("jh_lantern", "Lantern Island", 630, 162, "round", (-3, -1, 7, 3, "sandgarden", "#c9c4b4", "The Lantern Garden", ["Pale sand raked into long waves around a ring of stone lanterns. At dusk someone lights them one by one, and nobody ever sees who.", "The lanterns are fed with fish oil and patience. A tag on the first one reads: For those still at sea.", "The sand has no footprints in it. It never does."]), (5, 3)),
 ("jh_whisper", "Whisper Cay", 540, 272, "round", (-3, -1, 6, 3, "onsen", "#5a7a8a", "The Whisper Spring", ["A hot spring tucked among low rocks, so quiet that the steam seems to murmur. Sailors say you can hear the sea thinking.", "The water is the colour of weak jade and warm all the way through. A towel hangs on a peg, folded, dry, waiting.", "Carved on a stone: Speak softly. The island is listening."]), (6, 2)),
]
def shape(kind, cx, cy):
    r = []; box = {"cross": (13, 13), "long": (20, 7), "twin": (19, 8), "atoll": (17, 15), "round": (11, 8)}[kind]
    for y in range(cy - box[1], cy + box[1] + 1):
        for x in range(cx - box[0], cx + box[0] + 1):
            if kind == "cross": d = min(E_(x, y, cx, cy, 11, 4), E_(x, y, cx, cy, 4, 11))
            elif kind == "long": d = E_(x, y, cx, cy, 18, 5)
            elif kind == "twin": d = min(E_(x, y, cx - 8, cy, 7, 5), E_(x, y, cx + 8, cy, 7, 5), E_(x, y, cx, cy, 10, 2))
            elif kind == "atoll":
                d0 = E_(x, y, cx, cy, 16, 13); d = d0 if d0 > 0.22 and not (x > cx and abs(y - cy) < 3) else 9
            else: d = E_(x, y, cx, cy, 9, 6)
            if d <= 1.0: r.append((x, y, d))
    return r
W["buildings"] = [b for b in W["buildings"] if not b["id"].startswith("jh_")]
W["places"] = [p for p in W["places"] if p["id"] not in {i[0] for i in ISLES}]
W["chests"] = [c for c in W["chests"] if c["id"] not in {"ch_" + i[0].replace("jh_", "jade_") for i in ISLES}]
for iid, name, cx, cy, kind, B, co in ISLES:
    cells = shape(kind, cx, cy); assert cells, iid
    for x, y, d in cells:
        assert get(x, y) in "~n.", f"{iid} overlaps something at {x},{y}: {get(x, y)}"
        put(x, y, "n" if d > 0.6 else ".")
    xs, ys = [c[0] for c in cells], [c[1] for c in cells]
    W["places"].append({"id": iid, "name": name, "rect": [min(xs) - 1, min(ys) - 1, max(xs) + 1, max(ys) + 1]})
    bx, by, bw, bh, look, roof, bname, lines = B; bx += cx; by += cy
    assert all(get(x, y) == "." for y in range(by, by + bh) for x in range(bx, bx + bw)) and all(get(x, y) in ".n" for y in range(by - 1, by + bh + 1) for x in range(bx - 1, bx + bw + 1)), f"{iid} building does not fit"
    assert get(bx + bw // 2, by + bh) in ".n", iid + " door"
    for y in range(by, by + bh):
        for x in range(bx, bx + bw): put(x, y, "%")
    W["buildings"].append({"id": "jh_" + look, "name": bname, "kind": "hall", "look": look, "x": bx, "y": by, "w": bw, "h": bh, "roof": roof, "door": [bx + bw // 2, by + bh], "keeper": "A weathered signpost", "lines": lines})
    ccx, ccy = cx + co[0], cy + co[1]; assert get(ccx, ccy) == ".", f"{iid} chest tile {get(ccx, ccy)}"
    W["chests"].append({"id": "ch_" + iid.replace("jh_", "jade_"), "x": ccx, "y": ccy})
W["rows"] = ["".join(r) for r in rows[N0:]]; W["north"]["rows"] = ["".join(r) for r in rows[:N0]]
SZ["zones"] = [z for z in SZ["zones"] if z["id"] not in ("sz_jade_east", "sz_jade_north", "sz_jade_south")]
SZ["zones"] += [
 {"id": "sz_jade_north", "name": "The Pale Shoals", "rect": [440, 14, 599, 79], "level": 2, "blurb": "Shallow, pale water over white sand. Easy to run aground, easy to find a good anchorage. DRAFT."},
 {"id": "sz_jade_east", "name": "The Lantern Shallows", "rect": [600, 57, 689, 298], "level": 2, "blurb": "A warm strip of water along the eastern coast, where the lantern light carries. DRAFT."},
 {"id": "sz_jade_south", "name": "The Whisper Deeps", "rect": [440, 261, 599, 298], "level": 3, "blurb": "Deep and oddly quiet. Boats here speak in low voices. DRAFT."}]
save("data/world.json", W); save("data/seazones.json", SZ); print("six isles built")
