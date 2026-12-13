#!/usr/bin/env python3
"""v0.36.17 Urulok in Motion (DRAFT): ten battle poses (art/urulok_<pose>.webp, transparent, mirrored to face right like the base art),
plus two close-range attacks, the claw strike and the tail sweep. Data only. Run after tools/build_urulok.py. Idempotent.
Fractions are of each pose's own image; sizes are display pixels at the same body scale as the base art (about 350 px tall)."""
import json, pathlib
R = pathlib.Path(__file__).resolve().parent.parent
bs = json.loads((R / "data/bosses.json").read_text())
u = next(b for b in bs["bosses"] if b["id"] == "urulok")
P = lambda w, h, eye, mouth, patch, **kw: {"size": [w, h], "eye": eye, "mouth": mouth, "patch": patch, **kw}
u["poses"] = {
  "crouch": P(547, 340, [.80, .71], [.87, .76], [.56, .62]),
  "roar":   P(552, 359, [.71, .12], [.73, .24], [.67, .58]),
  "guard":  P(540, 356, [.73, .28], [.77, .36], [.62, .50]),
  "breath": P(533, 312, [.67, .37], [.745, .48], [.56, .55]),
  "magma":  P(447, 319, [.91, .35], [.985, .43], [.70, .62]),
  "smoke":  P(555, 366, [.69, .13], [.73, .22], [.67, .63]),
  "claw":   P(520, 335, [.71, .29], [.72, .42], [.62, .45]),
  "wing":   P(547, 303, [.70, .34], [.71, .43], [.60, .46], wings=[[.12, .75], [.92, .65]]),
  "tail":   P(547, 341, [.87, .23], [.875, .32], [.70, .40]),
  "rest":   P(547, 221, [.84, .84], [.9, .88], [.7, .5])}
k = u["drake"]
k["close"] = {"range": 135, "every": 3400}
k["claw"] = {"range": 150, "arc": 1.3, "warn": 480, "dmg": 9}
k["tail"] = {"radius": 170, "warn": 520, "dmg": 8, "push": 70}
k["castMs"]["claw"] = 700; k["castMs"]["tail"] = 780
u["posesNote"] = "DRAFT. Pose by phase: roar = rear window, breath = exhale, smoke = stunned/recover/smoke, guard = enraged idle/gaze, magma = napalm, crouch then wing = dive, wing = gust, claw/tail = close attacks, rest = defeated."
(R / "data/bosses.json").write_text(json.dumps(bs, indent=1, ensure_ascii=False) + "\n")
print("urulok poses ok")
