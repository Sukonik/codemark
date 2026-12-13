#!/usr/bin/env python3
"""v0.36.18 Mirage and Mirrors (DRAFT): Urulok's heat mirage. A new attack, 'mirage', raises two phantom copies of him for a few seconds.
Clones are real targets for your auto-aim (a shot at one pops it and wastes the shot) but only the real Urulok casts a shadow and only his
chest patch glows solid gold in the rear window. Data only. Run after tools/build_urulok.py and tools/build_urulok_poses.py. Idempotent."""
import json, pathlib
R = pathlib.Path(__file__).resolve().parent.parent
bs = json.loads((R / "data/bosses.json").read_text())
u = next(b for b in bs["bosses"] if b["id"] == "urulok"); k = u["drake"]
if "mirage" not in k["attacks"]: k["attacks"].append("mirage")
k["castMs"]["mirage"] = 1700
k["mirage"] = {"clones": 2, "ms": 9000, "minFromBoss": 150, "minFromPlayer": 90}
u["fx"]["haze"] = True
u["posesNote"] += " Mirage uses the guard pose."
(R / "data/bosses.json").write_text(json.dumps(bs, indent=1, ensure_ascii=False) + "\n")
print("urulok mirage ok")
