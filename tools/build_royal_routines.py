#!/usr/bin/env python3
"""v0.47.5 royal routines (DRAFT). Run AFTER build_fau_zelt.py. Idempotent.
Mari Melos spends the early evening at the Royal Theatre; Malt Melos gives her midday to the Temple of the Tides. Both keep their palace and garden places."""
import json, pathlib
R = pathlib.Path(__file__).resolve().parent.parent
load = lambda p: json.loads((R / p).read_text()); save = lambda p, o, ind=1: (R / p).write_text(json.dumps(o, indent=ind, ensure_ascii=False) + "\n")
WJ = load("data/world.json"); NJ = load("data/npcs.json"); rows = WJ["rows"]
B = {b["id"]: b for b in WJ["buildings"]}
bl = set((x, y) for b in WJ["buildings"] for y in range(b["y"], b["y"] + b["h"]) for x in range(b["x"], b["x"] + b["w"]))
def stand(bid):
    b = B[bid]; dx, dy = b["door"]
    for cx, cy in ((dx + 1, dy + 1), (dx - 1, dy + 1), (dx + 2, dy + 1), (dx, dy + 2), (dx + 1, dy)):
        if rows[cy][cx] in ".," and (cx, cy) not in bl: return cx, cy
    raise SystemExit("no standing place for " + bid)
def sched(npc, entries):
    n = next(q for q in NJ["npcs"] if q["id"] == npc); n["sched"] = [{"from": a, "to": b, "x": x, "y": y, "where": w} for a, b, x, y, w in entries]
old = {q["id"]: q for q in NJ["npcs"]}
mari, malt = old["queen_mari_melos"]["sched"], old["princess_malt_melos"]["sched"]
th = stand("mk_royal_theatre"); tp = stand("mk_temple_of_tides")
throne = next(s for s in mari if s["where"].startswith("The Throne Room")); gardens = next(s for s in mari if s["where"].startswith("The Royal Gardens"))
sched("queen_mari_melos", [(8, 17, throne["x"], throne["y"], throne["where"]), (17, 19, th[0], th[1], "The Royal Theatre"), (19, 8, gardens["x"], gardens["y"], gardens["where"])])
inn = next(s for s in malt if s["where"] == "The Crown Inn"); pub = next(s for s in malt if s["where"] == "The public gardens")
sched("princess_malt_melos", [(8, 12, inn["x"], inn["y"], inn["where"]), (12, 14, tp[0], tp[1], "The Temple of the Tides"), (14, 17, inn["x"], inn["y"], inn["where"]), (17, 8, pub["x"], pub["y"], pub["where"])])
save("data/npcs.json", NJ); print("royal routines:", th, tp)
