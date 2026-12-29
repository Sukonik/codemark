#!/usr/bin/env python3
"""v0.47.1 Physical Piers and Shipyards (DRAFT). Run AFTER build_open_south.py. Idempotent.
Every dock becomes a Small Pier (fishing, private boats, basic boatyard) or a Regional Shipyard (also ferries, rentals and the local boatyard).
Shipyards get a walkable-deck building over the water in the regional style, whose door opens the pier menu. Names and styles are proposals."""
import json, pathlib, math
R = pathlib.Path(__file__).resolve().parent.parent
load = lambda p: json.loads((R / p).read_text()); save = lambda p, o, ind=1: (R / p).write_text(json.dumps(o, indent=ind, ensure_ascii=False) + "\n")
W = load("data/world.json"); B = load("data/businesses.json")
rows = [list(r) for r in W["rows"]]
yards = [(k, next(b for b in W["buildings"] if b["id"] == k)) for k, v in B["shops"].items() if v.get("boatyard") and any(b["id"] == k for b in W["buildings"])]
def region(d):
    x, y = d["launch"]
    if y >= 690 or (y >= 560 and 560 <= x <= 840) and False: return "quayhouse"   # Kingdom 10 style
    if 300 <= x <= 680 and 100 <= y <= 540: return "sukiya"                       # Kingdom 8 (Jade)
    if 200 <= x <= 300 and 100 <= y <= 450: return "gassho"                       # Kingdom 9 (Platinum) and the island piers
    if y >= 690: return "quayhouse"
    return "dockshed"                                                              # the northern kingdoms
ROOF = {"quayhouse": "#7a5a4a", "sukiya": "#4a6a5a", "gassho": "#6a7a9a", "dockshed": "#5a5a6a"}
have = {b["id"] for b in W["buildings"]}
placed = 0
for d in W["docks"]:
    shipyard = bool(d.get("ferry") or d.get("rent")); d["tier"] = "shipyard" if shipyard else "pier"
    near = sorted(((math.hypot(b["x"] - d["launch"][0], b["y"] - d["launch"][1]), k) for k, b in yards)); d["yard"] = near[0][1] if shipyard and near and near[0][0] <= 120 else ""
    d["style"] = region(d)
    if not shipyard or "shipyard_" + d["id"] in have or (250 <= d["launch"][0] <= 300 and 449 <= d["launch"][1] <= 549) or d["id"] in ("yh_harbor_pier", "mv_east_pier"): continue   # the strait itself stays open water
    x0, y0, x1, y1 = d["rect"]; lx, ly = d["launch"]; ok = None
    for bw, bh in ((4, 3), (3, 2)):       # a deck house on the water just north of the deck, with its door on the deck; a smaller one where the water is tight
        for x in range(x0, x1 - bw + 2):
            ys = y0 - bh
            if ys < 0: continue
            if all(rows[yy][xx] == "~" for yy in range(ys, y0) for xx in range(x, x + bw)) and all(rows[y0][xx] in "=P" for xx in range(x, x + bw)) and max(abs(lx - (x + bw / 2)), abs(ly - (ys + bh / 2))) >= 3.5:
                ok = (x, ys, bw, bh); break
        if ok: break
    if not ok: continue
    x, y, bw, bh = ok
    for yy in range(y, y + bh):
        for xx in range(x, x + bw): rows[yy][xx] = "="
    W["buildings"].append({"id": "shipyard_" + d["id"], "name": d["name"].replace(" Pier", "").replace(" Landing", "").replace(" Dock", "").replace(" Harbor", " Harbor") + " Shipyard", "kind": "hall", "look": d["style"], "x": x, "y": y, "w": bw, "h": bh, "roof": ROOF[d["style"]], "door": [x + bw // 2, y + bh], "keeper": "The shipwright", "shipyard": d["id"], "lines": ["A shipyard built out over the water: ferries, boat hire and the boatyard under one roof. The door opens onto the deck."]})
    placed += 1
W["rows"] = ["".join(r) for r in rows]
save("data/world.json", W)
placed += sum(1 for d in W["docks"] if "shipyard_" + d["id"] in have)
print("piers built:", sum(1 for d in W["docks"] if d["tier"] == "shipyard"), "shipyards,", len(W["docks"]) - sum(1 for d in W["docks"] if d["tier"] == "shipyard"), "small piers;", placed, "shipyard buildings placed")
