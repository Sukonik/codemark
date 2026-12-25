#!/usr/bin/env python3
"""v0.43.2 Indoor hot springs (DRAFT). Run AFTER build_springs.py and BEFORE build_v041.py. Idempotent.
Five bathhouses become walk-in: a 24 x 16 room block carved into free rock (floor, an indoor pool you can swim in, benches), entered from the existing bathhouse door and left through the room's own door.
Also adds the spa robe, towel wrap and towel and trunks (Wardrobe, swim set) and sells them at the five counters. Player text: no em dashes. All lore is DRAFT."""
import json, pathlib
R = pathlib.Path(__file__).resolve().parent.parent
load = lambda p: json.loads((R / p).read_text()); save = lambda p, o, ind=1: (R / p).write_text(json.dumps(o, indent=ind, ensure_ascii=False) + "\n")
W = load("data/world.json"); N0 = len(W["north"]["rows"]); rows = [list(r) for r in W["north"]["rows"]] + [list(r) for r in W["rows"]]
SJ = load("data/springs.json"); B = {b["id"]: b for b in W["buildings"]}
BW, BH = 24, 16
BATHS = [  # id, name, building, origin, pool rects (x0, y0, x1, y1 inside the block), look/lines
 ("bath_cinder", "Cinder Steam Baths", "yh_baths", (112, 560), [(6, 3, 17, 8)], ["Steam rolls off a long pool the mountain keeps warm.", "The keeper nods: 'Rinse first. Then do whatever you like, as long as it is slowly.'"]),
 ("bath_moonsteam", "Moonsteam Hot Spring", "th_onsen", (112, 578), [(4, 3, 10, 9), (13, 3, 19, 9)], ["Two pools under paper lanterns, one for talking and one for not.", "Mizu Steamwick says, 'The left one is warmer. The right one is for people who have opinions about the left one.'"]),
 ("bath_coastal", "Coastal Spa", "nh_spa", (112, 596), [(5, 4, 18, 9)], ["A long, clean pool with a view of a painted sea.", "The keeper says, 'The water is hot and the towels are clean. Take your time.'"]),
 ("bath_whisper", "Whisper Spring Baths", "jh_onsen", (112, 614), [(8, 3, 15, 10)], ["A round pool, very quiet, with the faintest ring of steam.", "The spring keeper holds a finger to their lips and smiles."]),
 ("bath_tidewater", "Tidewater Baths", "saltby_baths", (112, 632), [(3, 3, 9, 8), (12, 6, 20, 11)], ["A big pool and a small one, both warm, both a little salty.", "Pell says, 'Salt scrub is extra, and by that I mean mandatory.'"]),
]
for old in SJ.get("baths", []):   # re-run: the old rooms go back to rock first
    ox, oy = old["origin"]
    for y in range(oy, oy + BH):
        for x in range(ox, ox + BW): rows[y + N0][x] = "H"
out = []
for bid, name, bld, (ox, oy), pools, lines in BATHS:
    for y in range(oy - 1, oy + BH + 1):
        for x in range(ox - 1, ox + BW + 1): assert rows[y + N0][x] == "H", ("not free rock", bid, x, y, rows[y + N0][x])
    for y in range(oy + 1, oy + BH - 1):
        for x in range(ox + 1, ox + BW - 1): rows[y + N0][x] = "P"
    for x0, y0, x1, y1 in pools:
        for y in range(oy + y0, oy + y1 + 1):
            for x in range(ox + x0, ox + x1 + 1):
                if (x in (ox + x0, ox + x1)) and (y in (oy + y0, oy + y1)) and x1 - x0 > 4: continue   # soften the corners
                rows[y + N0][x] = "~"
    rows[oy + BH - 1 + N0][ox + 11] = "P"; rows[oy + BH - 1 + N0][ox + 12] = "P"       # the door in the bottom wall
    b = B[bld]; px0 = min(p[0] for p in pools); py0 = min(p[1] for p in pools); px1 = max(p[2] for p in pools); py1 = max(p[3] for p in pools)
    out.append({"id": bid, "name": name, "building": bld, "kind": "hot", "hot": True, "origin": [ox, oy], "size": [BW, BH], "enter": [ox + 12, oy + 13], "exit": [ox + 12, oy + 14], "out": [b["door"][0], b["door"][1] + 1],
                "pool": [ox + px0, oy + py0, ox + px1, oy + py1], "poolRects": [[ox + a, oy + b_, ox + c, oy + d] for a, b_, c, d in pools],
                "benches": [[ox + 2, oy + 2, 3], [ox + 2, oy + 12, 3], [ox + 19, oy + 12, 3], [ox + 19, oy + 2, 3]], "lines": lines})
W["rows"] = ["".join(r) for r in rows[N0:]]; W["north"]["rows"] = ["".join(r) for r in rows[:N0]]; save("data/world.json", W)
SJ["baths"] = out; save("data/springs.json", SJ)
# --- spa robes, towels and the counters that sell them
IJ = load("data/items.json"); items = IJ["items"]
def upi(o):
    for i, x in enumerate(items):
        if x["id"] == o["id"]: items[i] = o; return
    items.append(o)
for item, name, col, blurb in [("wd_spa_robe", "Spa robe", "#f4f0e8", "A thick white spa robe with a blue sash."), ("wd_towel_wrap", "Towel wrap", "#f4f0e8", "A soft towel wrap, tied at the chest."), ("wd_towel_trunks", "Towel and trunks", "#f4f0e8", "White trunks and a towel over the shoulder.")]:
    upi({"id": item, "name": name, "value": 0, "color": col, "icon": "gem", "cat": "cosmetic", "blurb": blurb + " Open the Wardrobe tab to wear it. Never used up. DRAFT."})
save("data/items.json", IJ)
WD = load("data/wardrobe.json"); sty = WD["styles"]
def upw(o):
    for i, x in enumerate(sty):
        if x["id"] == o["id"]: sty[i] = o; return
    sty.append(o)
upw({"id": "spa_robe", "set": "swim", "name": "Spa robe", "outfit": "swim_wrap", "gender": "any", "item": "wd_spa_robe", "price": 40, "color": "#f4f0e8", "accent": "#7ab8d8", "blurb": "A thick spa robe, for the baths. Counts as swimwear for the swim bonus.", "spa": True})
upw({"id": "towel_wrap", "set": "swim", "name": "Towel wrap", "outfit": "swim_sarong", "gender": "female", "item": "wd_towel_wrap", "price": 30, "color": "#f4f0e8", "accent": "#7ab8d8", "blurb": "A soft towel wrap for the baths.", "spa": True})
upw({"id": "towel_trunks", "set": "swim", "name": "Towel and trunks", "outfit": "swim_trunks", "gender": "male", "item": "wd_towel_trunks", "price": 25, "color": "#f4f0e8", "accent": "#7ab8d8", "blurb": "White trunks and a towel, for the baths.", "spa": True})
save("data/wardrobe.json", WD)
BZ = load("data/businesses.json")
for b in out:
    sh = BZ["shops"][b["building"]]; sl = sh.setdefault("sells", [])
    for it, nm, pr in (("wd_spa_robe", "Spa robe", 40), ("wd_towel_wrap", "Towel wrap", 30), ("wd_towel_trunks", "Towel and trunks", 25)):
        o = {"id": "buy_" + it, "name": nm, "price": pr, "give": {it: 1}}
        for i, x in enumerate(sl):
            if x["id"] == o["id"]: sl[i] = o; break
        else: sl.append(o)
save("data/businesses.json", BZ)
print("bathhouses:", len(out))
