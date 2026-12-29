#!/usr/bin/env python3
"""v0.46.36.7 Sea routes (DRAFT). Run AFTER build_shadow_mantis.py. Idempotent.
Opens the boat routes between Kingdoms 8, 9 and 10: a wide channel (Melos Strait) through the stone block south of the Southern Sea,
and a wider Heron Passage. The gates stay (their flags still control access) and now cover the widened water, so there is no way round them.
Tile rows drive both the art and the collision, so they cannot disagree."""
import json, pathlib
R = pathlib.Path(__file__).resolve().parent.parent
load = lambda p: json.loads((R / p).read_text()); save = lambda p, o, ind=1: (R / p).write_text(json.dumps(o, indent=ind, ensure_ascii=False) + "\n")
W = load("data/world.json"); rows = [list(r) for r in W["rows"]]
# 1. Melos Strait: 28 tiles wide, from the end of the Southern Sea (y 448) to the Kingdom 10 sea (y 550)
for y in range(449, 550):
    for x in range(264, 292): rows[y][x] = "~"
# 2. Heron Passage: 11 tiles tall instead of 5
for y in range(140, 151):
    for x in range(290, 322):
        if rows[y][x] == "H": rows[y][x] = "~"
W["rows"] = ["".join(r) for r in rows]
for g in W["gates"]:
    if g["id"] == "k9_passage": g["rect"] = [296, 140, 297, 150]
def up(lst, o): 
    for i, x in enumerate(lst):
        if x["id"] == o["id"]: lst[i] = o; return
    lst.append(o)
for p in ({"id": "heron_passage", "name": "Heron Passage", "rect": [288, 139, 322, 151]}, {"id": "melos_strait", "name": "Melos Strait", "rect": [262, 449, 293, 549]}, {"id": "southern_lane", "name": "Southern Lane", "rect": [298, 275, 314, 300]}): up(W["places"], p)
save("data/world.json", W)
M = load("data/worldmap.json")
M["passages"] = [{"id": "heron_passage", "x": 304, "y": 145, "text": "Heron Passage", "note": "Kingdom 8 to Kingdom 9"}, {"id": "southern_lane", "x": 306, "y": 288, "text": "Southern Lane", "note": "Kingdom 9 to the Southern Sea"}, {"id": "southern_sea", "x": 250, "y": 370, "text": "The Southern Sea"}, {"id": "melos_strait", "x": 277, "y": 500, "text": "Melos Strait", "note": "The Southern Sea to Kingdom 10"}]
M["kinds"]["dock"] = "Dock"
M["kinds"]["passage"] = "Sea passage"
M["icons"].setdefault("gem", "M6 3h12l4 6-10 12L2 9zM2 9h20M12 21 8 9l4-6 4 6z")
M["icons"].setdefault("leaf", "M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.5 19 2c1 2 2 4.2 2 8 0 5.5-4.8 10-10 10zM2 21c0-3 1.9-5.4 5.1-6C9.5 14.5 12 13 13 12")
K = {k["text"]: k for k in M["kingdoms"]}
for text, seat, x, y, icon, name, col in (("Kingdom 8", "kjade", 485, 405, "leaf", "Jade", "#5a9a5a"), ("Kingdom 9", "platinum", 244, 196, "gem", "Platinum", "#8a9ab8")):
    K[text] = {"text": text, "seat": seat, "x": x, "y": y, "icon": icon, "crest": col, "name": name}; 
for k in M["kingdoms"]:
    if k["text"] == "Uncharted waters": k["x"], k["y"] = 420, 40
M["kingdoms"] = [k for k in M["kingdoms"] if k["text"] not in ("Kingdom 8", "Kingdom 9")] + [K["Kingdom 8"], K["Kingdom 9"]]
M["kingdoms"].sort(key=lambda k: (k["text"].startswith("Uncharted"), int(k["text"].split()[-1]) if k["text"].split()[-1].isdigit() else 99))
M["kingdomNames"].update({"kjade": "Jade", "platinum": "Platinum"})
save("data/worldmap.json", M)

# the sea zone that names the Heron Passage follows the wider water
SZ = load("data/seazones.json")
for z in (SZ["zones"] if isinstance(SZ, dict) and "zones" in SZ else SZ):
    if z["id"] == "sz_jade_passage": z["rect"] = [290, 140, 321, 150]
save("data/seazones.json", SZ)


# ---- v0.46.36.10 travel usability: which passages are open, what a closed one needs, and where to go in each kingdom
M = load("data/worldmap.json"); QZ = load("data/quests.json"); W = load("data/world.json")
for g in W["gates"]:
    if g["id"] == "k10_lane_gate": g["msg"] = "Heavy chain and black buoys close the south end of the sea. A Maritime Guild board reads: Charter required for private boats. Complete the Southern Charter with Pell Harrow at the Terrace Pier. The Southern Ferry runs to Melos Harbor in the meantime."
save("data/world.json", W)
for q in QZ["quests"]:
    if q["id"] == "southern_charter": q["reward"]["flags"]["k10Open"] = True   # DRAFT: the Lane Warden's charter also covers Melos Strait
save("data/quests.json", QZ)
P = {p["id"]: p for p in M["passages"]}
P["heron_passage"].update(gate="k9_passage", quest="across_shared_sea", contact="bo_vesper", note="Kingdom 8 to Kingdom 9")
P["southern_lane"].update(gate="isles_lane_gate", quest="southern_charter", contact="pell_harrow", note="Kingdom 9 to the Southern Sea")
P["melos_strait"].update(gate="k10_lane_gate", quest="southern_charter", contact="pell_harrow", note="The Southern Sea to Kingdom 10", alt="The Southern Ferry from the island piers also runs to Melos Harbor.")
P["southern_sea"].pop("gate", None)
for k in M["kingdoms"]:
    k.pop("harbor", None); k.pop("town", None)
DEST = {"Kingdom 1": ("port_marisol", "kingsreach"), "Kingdom 2": (None, "lyceria"), "Kingdom 3": (None, "voltgard"), "Kingdom 4": (None, "yuhold"), "Kingdom 5": (None, "tidegate"), "Kingdom 6": (None, "kawayan"), "Kingdom 8": ("nanhai_harbor", "dragons_reach"), "Kingdom 9": ("platinum_pier", "platinum_harbor"), "Kingdom 10": ("melos_harbor_pier", "markmel_city")}
for k in M["kingdoms"]:
    if k["text"] in DEST: k["harbor"], k["town"] = DEST[k["text"]]
save("data/worldmap.json", M)


# ---- v0.46.36.12 the Southern Ferry now also leaves from Platinum Terrace Pier and Resort Pier (30 G), so Kairo Island, Mori Island,
# Melos Harbor and Greenford can be reached without a private boat. The Southern Lane charter still governs PRIVATE craft only.
W = load("data/world.json"); docks = {d["id"]: d for d in W["docks"]}
SOUTH = ["ch_pier", "mb_pier", "melos_harbor_pier", "greenford_landing"]
for src in ("terrace_pier", "resort_pier"):
    f = docks[src]["ferry"]; f["to"] = [x for x in f["to"] if x not in SOUTH] + SOUTH; f.setdefault("fares", {}); f["labels"] = {}
    for s in SOUTH: f["fares"][s] = 30; f["labels"][s] = "Southern Ferry"
for s in SOUTH:
    f = docks[s]["ferry"]; f["to"] = [x for x in f["to"] if x not in ("terrace_pier", "resort_pier")] + ["terrace_pier", "resort_pier"]; f.setdefault("fares", {}); f.setdefault("labels", {})
    for x in ("terrace_pier", "resort_pier"): f["fares"][x] = 30; f["labels"][x] = "Southern Ferry"
save("data/world.json", W)
print("sea routes built")
