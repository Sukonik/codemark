#!/usr/bin/env python3
"""v0.33.6 Reef Kitchen (DRAFT). Idempotent. Run after build_vent_spring.py, before build_world.py.
Three Coral Square shops (Warung Arus, Thatch Inn, Anemone Inn) become hearth stations with five reef recipes; each dish gives a timed meal buff. Player text: conversational, no em dashes."""
import json, pathlib
R = pathlib.Path(__file__).resolve().parent.parent
def load(p): return json.loads((R / p).read_text())
def save(p, o): (R / p).write_text(json.dumps(o, indent=1, ensure_ascii=False) + "\n")
def upsert(lst, o, key="id"):
    for i, x in enumerate(lst):
        if x.get(key) == o[key]: lst[i] = o; return
    lst.append(o)
DISHES = [  # id, name, colour, value, heal, buff kind, amount, minutes, blurb, recipe level, needs, xp
 ("nasi_kelapa", "Coconut rice", "#f0e8d0", 14, 24, "swift", 6, 15, "Rice steamed in coconut milk. Light, sweet and quick on the feet.", 3, {"rice": 2, "coconut": 1}, 16),
 ("salt_mackerel", "Salt-grilled mackerel", "#c8b890", 16, 28, "guard", 5, 15, "Mackerel grilled over coconut husk with a crust of sea salt.", 4, {"mackerel": 1, "sea_salt": 1}, 18),
 ("sambal_snapper", "Sambal snapper", "#d04a2a", 26, 36, "might", 4, 15, "Whole snapper under a hot red sambal. Eat slowly. You will want to run, and you will not be able to.", 6, {"snapper": 1, "sambal": 1}, 28),
 ("reef_stew", "Reef stew", "#c89a5a", 30, 40, "guard", 7, 20, "Mackerel, coconut and sambal simmered in a clay pot until the broth goes gold.", 7, {"mackerel": 1, "coconut": 1, "sambal": 1}, 34),
 ("pearl_congee", "Pearl congee", "#f4f0e4", 46, 52, "might", 6, 20, "Slow rice porridge finished with crushed sea salt and a shaving of pearl shell. Fit for a Ketak guildmaster.", 9, {"rice": 3, "pearl": 1, "sea_salt": 1}, 48)]
ij = load("data/items.json"); rj = load("data/recipes.json")
for d in DISHES:
    upsert(ij["items"], {"id": d[0], "name": d[1], "value": d[3], "color": d[2], "icon": "bowl", "cat": "food", "use": {"heal": d[4], "label": "Eat", "meal": {"kind": d[5], "amount": d[6], "minutes": d[7]}}, "blurb": d[8]})
    upsert(rj["recipes"], {"id": "r_" + d[0], "station": "hearth", "name": d[1], "level": d[9], "needs": d[10], "makes": {d[0]: 1}, "xp": d[11]})
for s in ("cs_warung_arus", "cs_thatch_inn", "cs_anemone_inn"):
    if s not in rj["stations"]["hearth"]["shops"]: rj["stations"]["hearth"]["shops"].append(s)
save("data/items.json", ij); save("data/recipes.json", rj)
print("reef kitchen: 5 dishes, 3 hearth shops")
