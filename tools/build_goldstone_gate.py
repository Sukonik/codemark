#!/usr/bin/env python3
"""v0.47.4 Goldstone Keep gatehouse (DRAFT). Run AFTER build_capital_cities.py. Idempotent.
The keep's entrance used to be a lone door in a wall of raw copper-ore boulders. It now has a proper stone curtain wall, two gate towers, a paved apron and a notice."""
import json, pathlib
R = pathlib.Path(__file__).resolve().parent.parent
load = lambda p: json.loads((R / p).read_text()); save = lambda p, o, ind=1: (R / p).write_text(json.dumps(o, indent=ind, ensure_ascii=False) + "\n")
WJ = load("data/world.json"); PJ = load("data/platinum.json")
rows = [list(r) for r in WJ["rows"]]
for y in range(786, 814):
    for x in range(432, 472):
        if rows[y][x] == "Q": rows[y][x] = "H"        # the whole compound wall: copper-ore boulders become a plain stone curtain wall
def tower(bid, nm, x, lines):
    y, w, h = 781, 5, 6
    for yy in range(y, y + h + 1):
        for xx in range(x, x + w): rows[yy][xx] = "."
    door = [x + w // 2, y + h]; rows[door[1]][door[0]] = "."
    b = {"id": bid, "name": nm, "kind": "hall", "look": "tower", "x": x, "y": y, "w": w, "h": h, "roof": "#5a5a66", "door": door, "keeper": "Zelt garrison", "lines": lines}
    WJ["buildings"] = [q for q in WJ["buildings"] if q["id"] != bid] + [b]
tower("goldstone_gate_west", "Goldstone West Tower", 443, ["A gate tower of grey stone with a crimson and gold banner. The door is barred from inside.", "A guard at the slit window says the keep takes prisoners from Zelt's courts. Only the warden's leave opens the gate."])
tower("goldstone_gate_east", "Goldstone East Tower", 457, ["The east gate tower. A ladder leads up to the wall walk, pulled up for the day.", "Soldiers change shifts here at dusk. The watch fire on the roof is never allowed to go out."])
for y in range(788, 792):
    for x in range(446, 459):
        if rows[y][x] in ".,": rows[y][x] = "n"       # a paved apron in front of the gate, the road stays as it is
PJ["signs"] = [s for s in PJ["signs"] if s["id"] != "sign_goldstone_gate"] + [{"id": "sign_goldstone_gate", "x": 450, "y": 789, "title": "Goldstone Keep", "lines": ["Goldstone Keep, where Zelt holds prisoners of the crown. The wall is grey stone; the copper boulders that used to line it have been carted off to the forges.", "By order of the Captain of the Keep: no entry without the warden's leave. Visitors with business may knock. Nobody answers."]}]
WJ["rows"] = ["".join(r) for r in rows]
save("data/world.json", WJ); save("data/platinum.json", PJ); print("goldstone gate built")
