#!/usr/bin/env python3
"""v0.45.1 Kingdom 8: Sea and passage (DRAFT). Run AFTER build_hunting_ii.py (it patches data/world.json, so re-run after build_world.py). Idempotent.
Sailing hazards for the Jade Sea zones (data in data/seazones.json `hazards`), and the Heron Passage: a short sea lane cut west out of the Third Sea
behind a gate (flag k9Open) that stays closed until Kingdom 9 opens in v0.46. Hazards never kill: they take health down to 1 at worst, never items.
Player text: no em dashes. All names are DRAFT."""
import json, pathlib
R = pathlib.Path(__file__).resolve().parent.parent
load = lambda p: json.loads((R / p).read_text()); save = lambda p, o, ind=1: (R / p).write_text(json.dumps(o, indent=ind, ensure_ascii=False) + "\n")
LANE = [290, 143, 316, 147]   # x0, y0, x1, y1: carved into the rock west of the Third Sea
GATE = {"id": "k9_passage", "name": "The Heron Passage gate", "rect": [296, 143, 297, 147], "back": [304, 145], "flag": "k9Open",
        "msg": "Chains of black iron hang across the Heron Passage and the water beyond is still. A signal buoy blinks once and goes dark. This lane is closed for now. Something to the west is not ready yet."}
WJ = load("data/world.json"); rows = WJ["rows"]
for y in range(LANE[1], LANE[3] + 1):
    r = list(rows[y])
    for x in range(LANE[0], LANE[2] + 1): r[x] = "~"
    rows[y] = "".join(r)
g = WJ["gates"]
for i, x in enumerate(g):
    if x["id"] == GATE["id"]: g[i] = GATE; break
else: g.append(GATE)
save("data/world.json", WJ)
SZ = load("data/seazones.json"); Z = SZ["zones"]
H = {
 "sz_jade_gate": [{"kind": "current", "dx": -1, "dy": 0, "px": 14, "text": "The Gate Waters pull gently out toward the tunnel."}],
 "sz_jade_north": [{"kind": "fog", "hours": [19, 6], "slow": 0.85, "text": "Pale fog lies on the shoals at night. You slow down to feel your way."}, {"kind": "scrape", "every": [55, 95], "dmg": 1, "text": "The keel scrapes a sandbar."}],
 "sz_jade_east": [{"kind": "scrape", "every": [60, 100], "dmg": 1, "text": "Lantern Shallows: the keel brushes the bottom."}],
 "sz_jade_reef": [{"kind": "scrape", "every": [45, 80], "dmg": 2, "text": "Your hull scrapes the Jade Reef."}],
 "sz_jade_south": [{"kind": "fog", "hours": [18, 7], "slow": 0.8, "text": "Cold fog drifts over the Whisper Deeps. Even the lantern looks tired."}, {"kind": "squall", "every": [90, 150], "dmg": 3, "slow": 0.7, "slowMs": 6000, "text": "A cold gust slams the boat."}],
 "sz_jade_deep": [{"kind": "current", "dx": 1, "dy": 0, "px": 10, "text": "The Third Sea has a slow current running east."}, {"kind": "squall", "every": [60, 110], "dmg": 4, "slow": 0.6, "slowMs": 8000, "text": "A squall hits the Third Sea!"}],
}
for z in Z:
    if z["id"] in H: z["hazards"] = H[z["id"]]
PASS = {"id": "sz_jade_passage", "name": "The Heron Passage", "rect": [LANE[0], LANE[1], LANE[2], LANE[3]], "level": 2,
        "blurb": "A narrow lane cut west out of the Third Sea. A black iron chain closes it for now. The water inside is calm.", "hazards": [{"kind": "current", "dx": 1, "dy": 0, "px": 12, "text": "The still water of the passage pushes you back toward the Third Sea."}]}
for i, z in enumerate(Z):
    if z["id"] == PASS["id"]: Z[i] = PASS; break
else: Z.insert(0, PASS)   # first match wins, and this small rect sits inside the Third Sea
SZ["hazardNote"] = "v0.45.1 (DRAFT). Zone hazards while sailing: current (a slow push), fog (slower at the listed hours), squall and scrape (a hit now and then, softened by your boat; never below 1 health). Edit numbers here."
save("data/seazones.json", SZ)
print("k8 passage ok")
