#!/usr/bin/env python3
"""v0.46.18 Kingdom 10 refinement (DRAFT). Run AFTER build_island_names.py. Idempotent.
The two north-coast piers were 28 tiles long, so the ferry set you down in the middle of open water. Their dock zone is now the landward ten tiles (the long plank walk stays as scenery),
and boats launch from the bay beside it. Player text: no em dashes."""
import json, pathlib
R = pathlib.Path(__file__).resolve().parent.parent
WJ = json.loads((R / "data/world.json").read_text()); rows = WJ["rows"]
for d in WJ["docks"]:
    if d["id"] not in ("melos_harbor_pier", "greenford_landing"): continue
    x0, y0, x1, y1 = d["rect"]; land_end = y1
    d["rect"] = [x0, max(y0, land_end - 9), x1, land_end]
    for y in range(land_end - 5, land_end - 1):
        hit = next(((x, y) for x in (x0 + 3, x0 - 2, x0 + 4, x0 - 3, x0 + 5) if rows[y][x] == "~"), None)
        if hit: d["launch"] = list(hit); break
    else: raise SystemExit("no launch water for " + d["id"])
(R / "data/world.json").write_text(json.dumps(WJ, indent=1, ensure_ascii=False) + "\n")
print("piers refined")
