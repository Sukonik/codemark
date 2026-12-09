# v0.20.3: after tools/build_world.py places the enemy bases, stand each base's hostages in its yard.
# Run: python3 tools/build_world.py && python3 tools/place_hostages.py   (rewrites data/rescues.json and data/npcs.json positions only)
import json, os
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "data")
def load(f): return json.load(open(os.path.join(R, f)))
def save(f, d): json.dump(d, open(os.path.join(R, f), "w"), indent=1, ensure_ascii=False)
w = load("world.json"); rows = w["rows"]
bases = {b["base"]: b for b in w["buildings"] if b.get("kind") == "base"}
rs, npcs = load("rescues.json"), load("npcs.json")
nl = npcs["npcs"] if isinstance(npcs, dict) else npcs
rmap = {r["id"]: r for r in rs["rescues"]}; nmap = {n["id"]: n for n in nl}
for b in load("bases.json")["bases"]:
    dx, dy = bases[b["id"]]["door"]
    for i, rid in enumerate(b["rescues"]):
        x, y = dx + [0, 3, -3, 6, -6][i], dy + 2
        assert all(rows[yy][xx] in ".n" for yy in range(y - 2, y + 3) for xx in range(x - 2, x + 3)), (rid, x, y)
        rmap[rid]["site"] = [x, y]; rmap[rid]["base"] = b["id"]
        n = nmap[rmap[rid]["hostage"]]; n["x"], n["y"] = x, y
save("rescues.json", rs); save("npcs.json", npcs)
print("hostages placed")
