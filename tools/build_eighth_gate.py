#!/usr/bin/env python3
"""v0.38.17 The Eighth Signal Gate (DRAFT). Idempotent. Run AFTER tools/build_world.py (and the other builders); positions come from data/world.json.
In Kingdom 7's west rock wall: a signal tunnel with a gate that opens when the Unclaimed Fortune is claimed (flag k8Open), and beyond it a small landing on
a pocket of uncharted water. This is only the gateway: Kingdom 8 itself is not built yet. Every line is DRAFT until Nate reviews it."""
import json, pathlib
R = pathlib.Path(__file__).resolve().parent.parent
def load(p): return json.loads((R / p).read_text())
def save(p, o, ind=1): (R / p).write_text(json.dumps(o, indent=ind, ensure_ascii=False) + "\n")
W = load("data/world.json"); SZ = load("data/seazones.json")
N0 = len(W["north"]["rows"]); rows = [list(r) for r in W["north"]["rows"] + W["rows"]]
def fl(x0, y0, x1, y1, ch):
    for y in range(y0, y1 + 1):
        for x in range(x0, x1 + 1): rows[y + N0][x] = ch
assert all(rows[41 + N0][x] in "H." for x in range(690, 716)), "the west wall moved"
fl(600, 30, 685, 56, "~")                       # the pocket of uncharted water
fl(686, 40, 689, 43, "=")                       # the landing pier
fl(690, 40, 715, 43, ".")                       # the signal tunnel, straight through the rock
W["rows"] = ["".join(r) for r in rows[N0:]]; W["north"]["rows"] = ["".join(r) for r in rows[:N0]]
W["gates"] = [g for g in W["gates"] if g["id"] != "k8_gateway"] + [{"id": "k8_gateway", "name": "The Eighth Signal Gate", "rect": [700, 40, 701, 43], "back": [708, 41], "flag": "k8Open",
  "msg": "A round stone door hums in the rock, sealed. Beyond it a signal tunnel runs west to open water nobody has charted. It opens for whoever finds the Unclaimed Fortune."}]
W["docks"] = [d for d in W["docks"] if d["id"] != "k8_landing"] + [{"id": "k8_landing", "name": "Eighth Signal Landing", "rect": [686, 41, 689, 42], "launch": [684, 41]}]
SZ["zones"] = [z for z in SZ["zones"] if z["id"] != "sz_uncharted"] + [{"id": "sz_uncharted", "name": "Uncharted waters", "rect": [600, 30, 689, 56], "level": 1, "blurb": "Calm, dark water in a hollow of rock. Nobody has charted what lies past it yet."}]
save("data/world.json", W); save("data/seazones.json", SZ); print("gate, tunnel, pier and pocket built")
