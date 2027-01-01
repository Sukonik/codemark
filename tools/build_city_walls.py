#!/usr/bin/env python3
"""v0.47.10 City walls, gates and moats (DRAFT). Run AFTER build_v0479_accord.py. Idempotent.
One table of cities (CITIES) drives everything: a wall ring around a rectangle (stone 'H' in the map, so tests and routes see it),
an optional moat one tile outside it (water '~'), a bridge ('=') wherever a road crosses the moat, and a gate wherever a road crosses the wall.
The game draws the colored wall faces, towers, arches and the gates that rise and lower (js/citywalls.js) from data/citywalls.json.
Add a city by adding one entry. Design ideas only (a ring wall with road gaps for gates); nothing is copied from anyone's art or maps."""
import json, pathlib
R = pathlib.Path(__file__).resolve().parent.parent
load = lambda p: json.loads((R / p).read_text()); save = lambda p, o, ind=1: (R / p).write_text(json.dumps(o, indent=ind, ensure_ascii=False) + "\n")
WJ = load("data/world.json"); NJ = load("data/npcs.json"); PJ = load("data/platinum.json"); TJ = load("data/trees.json")
rows = [list(r) for r in WJ["rows"]]; H = len(rows); Wd = len(rows[0]); TC = WJ["treeChars"]
try: OLD = load("data/citywalls.json")
except Exception: OLD = {"cities": []}
old_wall = {(x, y) for c in OLD["cities"] for x, y, *_ in c["tiles"]}; old_moat = {tuple(p) for c in OLD["cities"] for p in c["moat"]}; old_bridge = {tuple(p) for c in OLD["cities"] for p in c["bridges"]}
for x, y in old_wall | old_moat: rows[y][x] = "."       # back to open ground, then rebuilt the same way
for x, y in old_bridge: rows[y][x] = ":"
fruit_or_unique = {t["id"] for t in TJ["trees"] if t.get("fruit") or t.get("unique")}
KEEP = {c for c, (tid, g) in TC.items() if tid in fruit_or_unique}
GROUND = set(".,ƒσψ") | (set(TC) - KEEP)
ROAD = set(":nPN=")
fixed = set()   # a building's own footprint, and its door with the tile in front of it (walls may touch a building's side, never its door)
for b in WJ["buildings"]:
    for y in range(b["y"], b["y"] + b["h"]):
        for x in range(b["x"], b["x"] + b["w"]): fixed.add((x, y))
    if b.get("door"):
        dx, dy = b["door"]; fixed.update({(dx, dy), (dx, dy + 1), (dx - 1, dy), (dx + 1, dy)})
prot = {(int(n["x"]), int(n["y"])) for n in NJ["npcs"]}
for n in NJ["npcs"]:
    for s in n.get("sched", []): prot.add((s["x"], s["y"]))
for s in PJ.get("signs", []): prot.add((s["x"], s["y"]))
for k in ("decor", "plots"):
    for d in WJ.get(k, []) or []:
        if isinstance(d, dict) and "x" in d and "y" in d: prot.add((d["x"], d["y"]))
for p in WJ.get("pois", []) or []:
    if isinstance(p, dict) and "x" in p and "y" in p: prot.add((p["x"], p["y"]))
CITIES = [
 dict(id="zelt_walls", name="Zelt", ring=(443, 821, 515, 849), style="stone", color="#c9a25a", shade="#a8823e", trim="#9a2a2a", cap="#e6c878", moat=True),
 # v0.47.11 adds Fau here: dict(id="fau_walls", name="Fau", ring=(737, 821, 809, 869), style="stone", color="#aeb8c8", shade="#8a96ac", trim="#2f4f8a", cap="#d8e0ee", moat=True),
]
SIDES = [("north", 0, -1), ("south", 0, 1), ("west", -1, 0), ("east", 1, 0)]
out = []
for C in CITIES:
    x0, y0, x1, y1 = C["ring"]
    side_tiles = {"north": [(x, y0) for x in range(x0, x1 + 1)], "south": [(x, y1) for x in range(x0, x1 + 1)], "west": [(x0, y) for y in range(y0, y1 + 1)], "east": [(x1, y) for y in range(y0, y1 + 1)]}
    walls, gates, bridges, moat = {}, [], [], []
    for side, dx, dy in SIDES:
        run = []
        def flush():
            global run
            if run:
                ox_, oy_ = {"west": (-1, 0), "east": (1, 0)}.get(side, (0, 0)), {"north": (0, -1), "south": (0, 1)}.get(side, (0, 0))
                out_ok = lambda tl: rows[tl[1] + (ox_[1] if isinstance(ox_, tuple) else 0) + oy_[1]][tl[0] + (ox_[0] if isinstance(ox_, tuple) else 0) + oy_[0]] in (ROAD | GROUND)
                while run and not out_ok(run[0]): run = run[1:]       # a gate tile that opens onto open water is not a gate tile
                while run and not out_ok(run[-1]): run = run[:-1]
                if run and len(run) <= 12:          # a wide road gets a four tile gate in the middle and wall on either side; an even wider open run is a harbor front and stays open
                    use = run
                    if len(run) > 4:
                        a = (len(run) - 4) // 2; use = run[a:a + 4]
                        for tl in run[:a] + run[a + 4:]: walls[tl] = side
                    horiz = side in ("north", "south")
                    gates.append({"id": f"{C['id']}_{side}_{len(gates)}", "name": f"The {side.capitalize()} Gate of {C['name']}", "side": side, "x": use[0][0], "y": use[0][1], "w": len(use), "dir": "h" if horiz else "v"})
                run = []
        for (x, y) in side_tiles[side]:
            c = rows[y][x]; corner = (x in (x0, x1) and y in (y0, y1))
            if c in ROAD and not corner and (x, y) not in fixed: run.append((x, y)); continue
            flush()
            if c in GROUND and (x, y) not in fixed and (x, y) not in prot: walls[(x, y)] = side
        flush()
    for (x, y) in walls: rows[y][x] = "H"
    gate_tiles = {(g["x"] + (i if g["dir"] == "h" else 0), g["y"] + (i if g["dir"] == "v" else 0)) for g in gates for i in range(g["w"])}
    off = {"north": (0, -1), "south": (0, 1), "west": (-1, 0), "east": (1, 0)}
    gate_out = {(g["x"] + (i if g["dir"] == "h" else 0) + off[g["side"]][0], g["y"] + (i if g["dir"] == "v" else 0) + off[g["side"]][1]) for g in gates for i in range(g["w"])}
    if C["moat"]:
        ring = set(walls) | gate_tiles
        for (x, y) in [(x, y) for x in range(x0 - 1, x1 + 2) for y in range(y0 - 1, y1 + 2) if x in (x0 - 1, x1 + 1) or y in (y0 - 1, y1 + 1)]:
            if not (0 <= x < Wd and 0 <= y < H) or (x, y) in fixed or (x, y) in prot: continue
            c = rows[y][x]
            if c in ROAD:
                if (x, y) in gate_out: rows[y][x] = "="; bridges.append([x, y])     # a road crossing the moat at a gate becomes a bridge; other road tiles stay road
            elif c in GROUND: rows[y][x] = "~"; moat.append([x, y])
    tower = set()
    for g in gates:
        for i in (-1, g["w"]):
            tower.add((g["x"] + (i if g["dir"] == "h" else 0), g["y"] + (i if g["dir"] == "v" else 0)))
    out.append({"id": C["id"], "name": C["name"] + " city wall", "kingdom": C["name"], "style": C["style"], "color": C["color"], "shade": C["shade"], "trim": C["trim"], "cap": C["cap"],
                "tiles": sorted([x, y, 1 if (x, y) in tower else 0] for (x, y) in walls), "gates": gates, "moat": sorted(moat), "bridges": sorted(bridges)})
WJ["rows"] = ["".join(r) for r in rows]; save("data/world.json", WJ)
save("data/citywalls.json", {"note": "v0.47.10 (DRAFT). Generated by tools/build_city_walls.py. Walls are stone tiles in the map; this file says how to dress them (colors), where the gates are, and where the moat and bridges are. style: stone or wood (palisade, for the later wooden forts).", "open": {"range": 4, "speedMs": 700}, "cities": out})
print("walls built:", [(c["id"], len(c["tiles"]), len(c["gates"]), len(c["moat"]), len(c["bridges"])) for c in out])
