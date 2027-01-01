#!/usr/bin/env python3
"""v0.47.10 City walls, gates and moats (DRAFT). Run AFTER build_v0479_accord.py. Idempotent.
One table of cities (CITIES) drives everything: a wall ring around a rectangle (stone 'H' in the map, so tests and routes see it),
an optional moat one tile outside it (water '~'), a bridge ('=') wherever a road crosses the moat, and a gate wherever a road crosses the wall.
The game draws the colored wall faces, towers, arches and the gates that rise and lower (js/citywalls.js) from data/citywalls.json.
Add a city by adding one entry. Design ideas only (a ring wall with road gaps for gates); nothing is copied from anyone's art or maps."""
import json, pathlib
R = pathlib.Path(__file__).resolve().parent.parent
load = lambda p: json.loads((R / p).read_text()); save = lambda p, o, ind=1: (R / p).write_text(json.dumps(o, indent=ind, ensure_ascii=False) + "\n")
WJ = load("data/world.json"); NJ = load("data/npcs.json"); SJ = load("data/sprites.json"); PJ = load("data/platinum.json"); TJ = load("data/trees.json")
NJ["npcs"] = [n for n in NJ["npcs"] if not n["id"].startswith("cwg_")]; SJ["people"] = {k: v for k, v in SJ["people"].items() if not k.startswith("cwg_")}
PJ["signs"] = [s for s in PJ["signs"] if not s["id"].startswith("cw_")]      # guards and levers are rebuilt below, so they never count as obstacles
rows = [list(r) for r in WJ["rows"]]; H = len(rows); Wd = len(rows[0]); TC = WJ["treeChars"]
try: OLD = load("data/citywalls.json")
except Exception: OLD = {"cities": []}
old_wall = {(x, y) for c in OLD["cities"] for x, y, *_ in c["tiles"]}; old_moat = {tuple(p) for c in OLD["cities"] for p in c["moat"]}; old_bridge = {tuple(p) for c in OLD["cities"] for p in c["bridges"]}
for x, y in old_wall | old_moat: rows[y][x] = "."       # back to open ground, then rebuilt the same way
for x, y in old_bridge: rows[y][x] = ":"
fruit_or_unique = {t["id"] for t in TJ["trees"] if t.get("fruit") or t.get("unique")}
KEEP = {c for c, (tid, g) in TC.items() if tid in fruit_or_unique}
GROUND = set(".,ƒσψ") | (set(TC) - KEEP)
ROAD = set(":nP=")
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
def find_fort(w, h, target):
    best = None
    for y in range(target[1] - 70, target[1] + 70):
        for x in range(target[0] - 90, target[0] + 90):
            ok = True
            for yy in range(y - 1, y + h + 2):
                for xx in range(x - 1, x + w + 2):
                    if not (0 <= yy < H and 0 <= xx < Wd) or rows[yy][xx] not in GROUND or (xx, yy) in fixed or (xx, yy) in prot: ok = False; break
                if not ok: break
            if ok:
                d = (x - target[0]) ** 2 + (y - target[1]) ** 2
                if best is None or d < best[0]: best = (d, x, y)
    return best
FORT_SITE = find_fort(13, 10, (540, 846)) if not any(c["id"] == "frontier_palisade" for c in OLD["cities"]) else None
if FORT_SITE is None:
    oc = next(c for c in OLD["cities"] if c["id"] == "frontier_palisade"); FORT_RING = tuple(oc["ring"])
else:
    FORT_RING = (FORT_SITE[1], FORT_SITE[2], FORT_SITE[1] + 12, FORT_SITE[2] + 9)
FORT = dict(id="frontier_palisade", name="Frontier", ring=FORT_RING, style="wood", color="#8a6a3a", shade="#6a4e28", trim="#3a2a18", cap="#a88650", moat=False, forced=[("south", 6, 3)])
CITIES = [
 dict(id="zelt_walls", name="Zelt", ring=(443, 821, 515, 849), style="stone", color="#c9a25a", shade="#a8823e", trim="#9a2a2a", cap="#e6c878", moat=True),
 dict(id="fau_walls", name="Fau", ring=(737, 821, 809, 869), style="stone", color="#aeb8c8", shade="#8a96ac", trim="#2f4f8a", cap="#d8e0ee", moat=True),
 dict(id="markmel_walls", name="Markmel", ring=(389, 685, 490, 766), style="stone", color="#d8d0e0", shade="#b0a6c4", trim="#5a2a7a", cap="#f0ecf6", moat=False),
 FORT,
]
SIDES = [("north", 0, -1), ("south", 0, 1), ("west", -1, 0), ("east", 1, 0)]
out = []
for C in CITIES:
    x0, y0, x1, y1 = C["ring"]
    side_tiles = {"north": [(x, y0) for x in range(x0, x1 + 1)], "south": [(x, y1) for x in range(x0, x1 + 1)], "west": [(x0, y) for y in range(y0, y1 + 1)], "east": [(x1, y) for y in range(y0, y1 + 1)]}
    walls, gates, bridges, moat = {}, [], [], []
    for side_, off_, w_ in C.get("forced", []):      # a gate made on purpose (for a fort with no road through it): a three tile road straight through the wall
        ox_, oy_ = {"south": (0, 1), "north": (0, -1), "west": (-1, 0), "east": (1, 0)}[side_]
        for i_ in range(w_):
            bx = (x0 + off_ + i_ - 1) if side_ in ("north", "south") else (x0 if side_ == "west" else x1)
            by = (y0 if side_ == "north" else y1) if side_ in ("north", "south") else (y0 + off_ + i_ - 1)
            for k_ in range(-3, 4):
                tx_, ty_ = bx + ox_ * k_, by + oy_ * k_
                if rows[ty_][tx_] in GROUND and (tx_, ty_) not in fixed: rows[ty_][tx_] = ":"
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
                "ring": list(C["ring"]), "tiles": sorted([x, y, 1 if (x, y) in tower else 0] for (x, y) in walls), "gates": gates, "moat": sorted(moat), "bridges": sorted(bridges)})
WJ["rows"] = ["".join(r) for r in rows]; save("data/world.json", WJ)
# ---- guards and levers at every gate (psigns: talk to the guard, pull the lever to hold the gate open at night) ----
PJ["signs"] = [s for s in PJ["signs"] if not s["id"].startswith("cw_")]
used = {(s["x"], s["y"]) for s in PJ["signs"]} | prot | fixed
LINES = [["Welcome to {k}. Keep your blade sheathed inside the walls and nobody will bother you.", "The gate rises when you come near. After dark it stays shut, but there is a lever beside it for honest travelers."],
         ["Papers? No, I am only joking. Nobody here has checked papers since the last Council meeting.", "If you are looking for the market, stay on the main road and follow the banners."],
         ["Quiet day. The quietest days are the ones I worry about.", "The lever by the gate holds it open for a little while at night. Please do not leave it open. My sergeant counts."],
         ["I have stood at this gate for three winters. Let me tell you, the wall looks better in the spring.", "Mind the bridge over the moat. It is wider than it looks and slipperier than it should be."]]
off2 = {"north": (0, -1), "south": (0, 1), "west": (-1, 0), "east": (1, 0)}
for c in out:
    wood = c["style"] == "wood"
    for gi, g in enumerate(c["gates"]):
        ix, iy = -off2[g["side"]][0], -off2[g["side"]][1]; ax, ay = (1, 0) if g["dir"] == "h" else (0, 1)
        def spot(alongs):
            for k in (1, 2, 3):
                for a in alongs:
                    x = g["x"] + ax * a + ix * k; y = g["y"] + ay * a + iy * k
                    if 0 <= y < H and 0 <= x < Wd and rows[y][x] in ".," and (x, y) not in used: used.add((x, y)); return [x, y]
            return None
        gp = spot([-1, -2, -3]); lv = spot([g["w"], g["w"] + 1, g["w"] + 2])
        g["guard"] = gp; g["lever"] = lv
        nm = "Palisade Sentry" if wood else f"Gate Guard of {c['kingdom']}"
        if gp:
            TP = load("data/soldiers.json")["templates"]["gate_guard"]
            gid = "cwg_" + g["id"]; seed = 61000 + sum(ord(ch) for ch in gid) * 7
            pick = lambda a, k=0: a[(seed // (k + 1)) % len(a)]
            gen = pick(TP["gender"]); arm = c["trim"] if not wood else "#6a4e28"
            SJ["people"][gid] = {"version": 6, "category": "npc", "variant": "cwg_" + g["id"], "name": nm, "seed": seed, "species": "human", "gender": gen, "body": pick(TP["bodies"][gen], 3), "hairstyle": "none" if wood and gen == "male" else pick(TP["hair"][gen], 5), "headwear": TP["headwear"], "face": pick(TP["faces"][gen], 7),
                "expression": TP["expression"], "outfit": TP["outfit"], "prop": TP["prop"], "asymmetry": TP["asymmetry"], "pose": TP["pose"], "flow": TP["flow"], "primary": arm, "accent": c["cap"], "shade": "#14101a", "skin": pick(TP["skins"], 11), "hair": "#2a2018", "iris": "#3a2a1a", "border": True, "age": 30 + seed % 15, "kingdom": c["kingdom"],
                "preset": {"preset_name": "game_" + gid, "canvas_size": "48x48", "perspective": "Top-Down 3/4", "head_to_body_ratio": "1:4", "outline_style": "Pure Black", "palette_max_colors": 16, "shading_technique": "Cel-Shaded", "primary_silhouette_hook": TP["hook"], "animation_frames": {"idle": 4, "walk": 4, "action": 3}, "release_scope": "expansion", "evolves_from": None, "has_inferred_details": True}}
            NJ["npcs"].append({"id": gid, "name": nm, "x": gp[0], "y": gp[1], "cloak": c["trim"], "skin": SJ["people"][gid]["skin"], "role": TP["role"], "where": c["name"], "proposed": True, "still": True, "bio": "A heavy armored knight in the colors of " + c["kingdom"] + " who holds a city gate. PROPOSED generic character, DRAFT lines.", "likes": TP["likes"], "tags": TP["tags"], "lines": [l.format(k=c["kingdom"]) for l in LINES[gi % len(LINES)]]})
        if lv: PJ["signs"].append({"id": f"cw_lever_{g['id']}", "x": lv[0], "y": lv[1], "title": "Gate lever", "lines": ["A heavy iron lever set in a stone post.", "Pulling it holds the gate open for a little while."], "kind": "lever", "color": c["trim"], "trim": c["cap"], "hold": g["id"]})
save("data/platinum.json", PJ); save("data/npcs.json", NJ); save("data/sprites.json", SJ)
save("data/citywalls.json", {"note": "v0.47.10 (DRAFT). Generated by tools/build_city_walls.py. Walls are stone tiles in the map; this file says how to dress them (colors), where the gates are, and where the moat and bridges are. style: stone or wood (palisade). v0.47.16 adds guards and levers at every gate (as signs in data/platinum.json), drawbridges that lift, and gates that stay shut at night unless you pull the lever.", "open": {"range": 4, "speedMs": 700, "holdMs": 25000}, "cities": out})
print("walls built:", [(c["id"], len(c["tiles"]), len(c["gates"]), len(c["moat"]), len(c["bridges"])) for c in out])
