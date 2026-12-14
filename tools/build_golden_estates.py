#!/usr/bin/env python3
"""v0.38.14 Golden Estates in the world (DRAFT). Idempotent. Run AFTER tools/build_world.py, build_properties.py and build_golden_npcs.py.
Builds the 16 Golden Society estates as real buildings in their members' home towns (each in a different European country home style, painted in
js/estates.js) and 4 vacant family homes (kingdoms 1, 3, 4, 5) that a member passes on once your bond with them is at its top (romance or kinship).
Estate rules, gold and shop wares stay in data/estates.json (v0.37.4); this adds `look`, `roof`, `size` and the building data. Every line is DRAFT."""
import json, pathlib, math
R = pathlib.Path(__file__).resolve().parent.parent
def load(p): return json.loads((R / p).read_text())
def save(p, o, ind=1): (R / p).write_text(json.dumps(o, indent=ind, ensure_ascii=False) + "\n")
W, NJ, LJ, EJ, PJ = load("data/world.json"), load("data/npcs.json"), load("data/land.json"), load("data/estates.json"), load("data/properties.json")
N0 = len(W["north"]["rows"]); rows = [list(r) for r in W["north"]["rows"] + W["rows"]]
nr = lambda r: "".join(r)
tile = lambda x, y: rows[y + N0][x] if 0 <= y + N0 < len(rows) and 0 <= x < len(rows[0]) else "#"
PLACE = {p["id"]: p for p in W["places"]}
NP = {n["id"]: n for n in NJ["npcs"]}
# member: (place, look, roof, w, h, country note)
EST = {
 "cora_kestrel": ("kingsreach", "c_uk", "#7a4a3a", 8, 5, "an English Tudor house with dark timber, steep gables and brick chimneys"),
 "madi_bellrose": ("kingsreach", "c_france", "#5a6a82", 8, 5, "a French shuttered chateau with a blue mansard roof and little dormers"),
 "jenna_larkwood": ("lyceria", "c_germany", "#b8403a", 8, 5, "a German half-timbered house under a high red roof, with flower boxes"),
 "rena_hartwell": ("lyceria", "c_austria", "#6a4a38", 10, 5, "an Austrian Tyrolean inn with carved wooden balconies under a wide low roof"),
 "vera_highgarden": ("lyceria", "c_italy", "#c0663a", 8, 5, "an Italian terracotta villa with an arched loggia and cypresses"),
 "stella_highgarden": ("lyceria", "c_netherlands", "#4a3a3a", 7, 5, "a tall Dutch canal house in brick with a stepped gable"),
 "gia_rosavelle": ("voltgard", "c_spain", "#c0502a", 10, 5, "a white Spanish hacienda with a red tile roof and a little bell gable"),
 "kira_kingswell": ("voltgard", "c_czech", "#6a8a9a", 10, 6, "a pastel Czech baroque palace with a central pediment and mansard wings"),
 "klea_kingswell": ("voltgard", "c_greece", "#2a6ab8", 8, 5, "a whitewashed Greek house with blue domes"),
 "kora_kingswell": ("voltgard", "c_ireland", "#c8a850", 8, 5, "an Irish thatched farmhouse with a green door"),
 "gina_castellan": ("yuhold", "c_poland", "#4a4a52", 10, 6, "a Polish brick-gothic keep with stepped gables and a copper spire"),
 "gala_goldshield": ("yuhold", "c_croatia", "#d8702c", 10, 6, "a Dalmatian stone citadel with orange tiles and a bell tower"),
 "priya_chandara": ("tirtana", "c_portugal", "#b8503a", 10, 6, "a Portuguese palace covered in blue and white azulejo tiles"),
 "bella_kingsley": ("merienda", "c_hungary", "#2a8a78", 10, 6, "a Hungarian secession palace in cream and gold with a green glazed roof"),
 "mya_thalia_storm": ("merienda", "c_switzerland", "#5a4030", 10, 5, "a Swiss alpine chalet with a very wide roof and carved balconies"),
 "dara_lyravale": ("kawayan", "c_malta", "#e0b860", 9, 5, "a Maltese limestone house with closed azure balconies and a flat roof"),
}
INH = [  # inheritable vacant family homes: id, name, place, look, roof, size, relative
 ("inh_kingsreach", "Gablehouse on Guildrow", "kingsreach", "c_belgium", "#4a4a5a", 8, 5, "uncle", "a Belgian guild house in brick and gold with a curved gable"),
 ("inh_voltgard", "Arcade Court", "voltgard", "c_cyprus", "#b8603a", 9, 5, "grandmother", "a Cypriot stone courtyard house with a cool arcade"),
 ("inh_yuhold", "Stonetower House", "yuhold", "c_albania", "#5a5a62", 7, 6, "grandfather", "an Albanian stone tower house, whitewashed above a heavy base"),
 ("inh_tirtana", "Bellgate Townhouse", "tirtana", "c_montenegro", "#b8603a", 8, 5, "aunt", "a Montenegrin stone townhouse with a terracotta roof and a tiny bell tower"),
]
for b_ in [b for b in W["buildings"] if b["id"].startswith("estate_")] + [dict(x=p["rect"][0], y=p["rect"][1], w=p["rect"][2], h=p["rect"][3], id=p["id"]) for p in LJ["plots"] if p["id"].startswith("inh_")]:
    if not any(b_["x"] >= pr["rect"][0] and pr["id"] == "yuhold" and b_["x"] <= pr["rect"][2] for pr in W["places"]):   # undo an earlier run's footprint (Yuhold floor is already floor)
        for j in range(b_["y"], b_["y"] + b_["h"]):
            for i in range(b_["x"], b_["x"] + b_["w"]): rows[j + N0][i] = "."
W["buildings"] = [b for b in W["buildings"] if not b["id"].startswith(("estate_", "inherit_"))]
LJ["plots"] = [p for p in LJ["plots"] if not p["id"].startswith("inh_")]; LJ["blueprints"] = [b for b in LJ["blueprints"] if not b["id"].startswith("inh_")]
for r_ in range(len(rows)):   # undo earlier estate stamps so this stays re-runnable
    pass
taken = [(b["x"] - 2, b["y"] - 2, b["x"] + b["w"] + 2, b["y"] + b["h"] + 2) for b in W["buildings"]] + [(p["rect"][0] - 2, p["rect"][1] - 2, p["rect"][0] + p["rect"][2] + 2, p["rect"][1] + p["rect"][3] + 2) for p in LJ["plots"]]
def ok_tile(c, place): return c in ".,n" or (place == "yuhold" and c == "%")
def free(x, y, ww, hh, place):
    if any(not (x + ww - 1 < a or x > c or y + hh - 1 < b or y > d) for a, b, c, d in taken): return False
    if any(abs(n["x"] - (x + ww / 2)) < ww / 2 + 3 and abs(n["y"] - (y + hh / 2)) < hh / 2 + 3 for n in NJ["npcs"]): return False
    if any(x - 2 <= c["x"] <= x + ww + 1 and y - 2 <= c["y"] <= y + hh + 2 for c in W["chests"]): return False
    if not all(ok_tile(tile(i, j), place) for j in range(y, y + hh) for i in range(x, x + ww)): return False
    if not all(ok_tile(tile(i, j), place) or tile(i, j) in ":nP%" for j in range(y - 1, y + hh + 2) for i in range(x - 1, x + ww + 1)): return False
    if not all(tile(i, y + hh) in ".,:nP%" for i in range(x + ww // 2 - 1, x + ww // 2 + 2)): return False
    return True
def find(place, ww, hh, near=None, inside=False):
    x0, y0, x1, y1 = PLACE[place]["rect"]; cx, cy = near or ((x0 + x1) // 2, (y0 + y1) // 2)
    best = None
    m = 0 if inside else (14 if place == "kawayan" else 6)
    for y in range(y0 - m, y1 - hh + m + (1 if inside else 0)):
        for x in range(x0 - m, x1 - ww + m + (1 if inside else 0)):
            if free(x, y, ww, hh, place):
                d = math.hypot(x + ww / 2 - cx, y + hh / 2 - cy)
                if best is None or d < best[0]: best = (d, x, y)
    if not best: raise SystemExit("no room for estate in " + place)
    return best[1], best[2]
def stamp(x, y, ww, hh, place):
    taken.append((x - 2, y - 2, x + ww + 2, y + hh + 2))
    if place == "yuhold": return
    for j in range(y, y + hh):
        for i in range(x, x + ww): rows[j + N0][i] = "%"
dm = {}
for mid, (place, look, roof, ww, hh, note) in EST.items():
    n = NP[mid]; x, y = find(place, ww, hh, (n["x"], n["y"])); stamp(x, y, ww, hh, place)
    e = EJ["members"][mid]; e["look"] = look; e["country"] = note
    W["buildings"].append({"id": "estate_" + mid, "name": e["estate"], "kind": "hall", "look": look, "x": x, "y": y, "w": ww, "h": hh, "roof": roof, "door": [x + ww // 2, y + hh],
        "keeper": n["name"], "estate": mid, "lines": [f"{e['estate']}. {e['text']}", f"It is built as {note}.", f"Home of {n['name']}. The deed passes to you when she joins you."]})
    print(mid, x, y, ww, hh, math.hypot(x + ww / 2 - n["x"], y + hh / 2 - n["y"]).__round__())
# the four family homes
houses = [h for h in PJ["houses"] if not h["plot"].startswith("inh_")]
for k, (pid, name, place, look, roof, ww, hh, rel, note) in enumerate(INH):
    x, y = find(place, ww, hh, inside=True); stamp(x, y, ww, hh, place)
    LJ["blueprints"].append({"id": pid, "name": name, "sizes": ["estate"], "level": 1, "roof": roof, "look": look, "places": [place], "blurb": f"A vacant family home, {note}. Rest and sleep here.", "stages": [{"name": "Moved in", "needs": {}, "xp": 0, "minutes": 0}]})
    LJ["plots"].append({"id": pid, "name": name, "place": place, "rect": [x, y, ww, hh], "size": "estate", "price": 0, "seller": ["Cora Kestrel", "Kira Kingswell", "Gina Castellan", "Priya Chandara"][k], "prebuilt": pid, "grant": f"deedInherit{k + 1}", "showBuilt": True, "vacantLine": f"{name}. Shutters closed and dust on the step. {note.capitalize()}. The deed is held by the family, and the family gives it to those they trust.", "blurb": f"A vacant family home, {note}."})
    houses.append({"plot": pid, "deed": f"deedInherit{k + 1}", "kingdom": [1, 3, 4, 5][k], "for": "golden", "occupants": []})
    EJ.setdefault("inherit", [])
    print(pid, x, y)
EJ["inherit"] = [{"plot": p[0], "name": p[1], "deed": f"deedInherit{k + 1}", "place": p[2], "relative": p[7], "look": p[3]} for k, p in enumerate(INH)]
PJ["houses"] = houses
W["rows"] = [nr(r) for r in rows[N0:]]; W["north"]["rows"] = [nr(r) for r in rows[:N0]]
for k in ("world", "land", "estates", "properties"): pass
save("data/world.json", W); save("data/land.json", LJ); save("data/estates.json", EJ); save("data/properties.json", PJ)
