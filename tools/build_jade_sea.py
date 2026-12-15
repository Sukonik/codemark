#!/usr/bin/env python3
"""v0.38.30 The Jade Sea, first slice (DRAFT). Idempotent. Run AFTER tools/build_eighth_gate.py. The sealed rock square west of Kingdom 7 is opened into a sea basin behind the
Eighth Signal Gate, with four of the ten small isles (Crescent Reef, Jade Horseshoe, Pearl Haven, Emerald Cay) and named sea zones. Nanhai Island, the other six isles and
Kingdom 8's mainland come in later slices. Forms only are borrowed from real-world reef geography; names, lore and lines are our own DRAFT."""
import json, pathlib, math, random
R = pathlib.Path(__file__).resolve().parent.parent
def load(p): return json.loads((R / p).read_text())
def save(p, o, ind=1): (R / p).write_text(json.dumps(o, indent=ind, ensure_ascii=False) + "\n")
W, SZ, MJ = load("data/world.json"), load("data/seazones.json"), None
N0 = len(W["north"]["rows"]); rows = [list(r) for r in W["north"]["rows"] + W["rows"]]
rng = random.Random(8)
X0, X1, Y0, Y1 = 330, 690, 12, 300
def put(x, y, ch): rows[y + N0][x] = ch
# the basin: an irregular rock coast around open water; the old pocket (600-689 x 30-56) is inside it
for y in range(Y0, Y1 + 1):
    t = (y - Y0) / (Y1 - Y0); left = X0 + int(40 * math.sin(t * 9.0) + 24 * math.sin(t * 23 + 1)) + 40; right = X1 - 12 - int(10 * math.sin(t * 13))
    for x in range(left, right):
        if rows[y + N0][x] == "H": put(x, y, "~")
# the isles: sand ring, grass heart, a couple of palms
ISLES = [("jh_crescent", "Crescent Reef", 560, 120, 11, 7), ("jh_horseshoe", "Jade Horseshoe", 470, 190, 12, 8), ("jh_pearl", "Pearl Haven", 600, 220, 10, 7), ("jh_emerald", "Emerald Cay", 430, 62, 9, 6)]
for iid, name, cx, cy, rx, ry in ISLES:
    for y in range(cy - ry - 1, cy + ry + 2):
        for x in range(cx - rx - 1, cx + rx + 2):
            d = ((x - cx) / (rx + .5)) ** 2 + ((y - cy) / (ry + .5)) ** 2
            if d <= 1.0: put(x, y, "n" if d > 0.55 else ".")
    if iid == "jh_horseshoe":                                                  # the horseshoe: a lagoon bitten out of the east side
        for y in range(cy - 3, cy + 4):
            for x in range(cx + 1, cx + rx + 2): put(x, y, "~")
W["rows"] = ["".join(r) for r in rows[N0:]]; W["north"]["rows"] = ["".join(r) for r in rows[:N0]]
# the four isles are named places (discovery text, music, the chest count by place)
W["places"] = [x for x in W["places"] if not x["id"].startswith("jh_")]
for iid, name, cx, cy, rx, ry in ISLES: W["places"].append({"id": iid, "name": name, "rect": [cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1]})
# chests and zones
W["chests"] = [c for c in W["chests"] if not c["id"].startswith("ch_jade_")]
for iid, name, cx, cy, rx, ry in ISLES: W["chests"].append({"id": "ch_jade_" + iid[3:], "x": cx - 2, "y": cy - 1})
SZ["zones"] = [z for z in SZ["zones"] if not z["id"].startswith("sz_jade_")]
SZ["zones"] += [
 {"id": "sz_jade_gate", "name": "The Gate Waters", "rect": [600, 30, 689, 56], "level": 1, "blurb": "Still water behind the Eighth Signal Gate. Safe enough to learn the tide."},
 {"id": "sz_jade_reef", "name": "The Jade Reef", "rect": [440, 80, 599, 260], "level": 2, "blurb": "Green shallows, coral heads and four small isles. DRAFT."},
 {"id": "sz_jade_deep", "name": "The Third Sea", "rect": [335, 14, 439, 298], "level": 3, "blurb": "Dark open water to the west. Nobody has charted past here. DRAFT."}]
save("data/world.json", W); save("data/seazones.json", SZ); print("jade sea carved", len(ISLES), "isles")
