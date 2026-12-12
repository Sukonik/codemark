#!/usr/bin/env python3
"""v0.35.1 Regional charts (DRAFT). Idempotent. Run before tools/build_world.py (order does not matter, it only writes items and shops).
Each chart in data/worldmap.json "atlas" becomes an item (map_<id>) that is sold in its listed shops. Reading one opens that region on the World Map and shows
its places as charted. Player-facing text: conversational, no em dashes."""
import json, pathlib
R = pathlib.Path(__file__).resolve().parent.parent
def load(p): return json.loads((R / p).read_text())
def save(p, o): (R / p).write_text(json.dumps(o, indent=1, ensure_ascii=False) + "\n")
wm = load("data/worldmap.json"); ij = load("data/items.json"); bj = load("data/businesses.json"); SH = bj["shops"]
for a in wm["atlas"]:
    iid = "map_" + a["id"]; it = {"id": iid, "name": a["name"], "value": 0, "color": "#d8c9a0", "icon": "pile", "cat": "other", "use": {"map": a["id"], "label": "Unfold"},
          "blurb": f"A folded chart. {a['blurb']} Unfold it to open this part of your World Map and see which places are worth finding."}
    for i, x in enumerate(ij["items"]):
        if x["id"] == iid: ij["items"][i] = it; break
    else: ij["items"].append(it)
    for sid in a["sold"]:
        sh = SH[sid]; sh["sells"] = [s for s in sh.get("sells", []) if s["id"] != "sell_" + iid] + [{"id": "sell_" + iid, "name": a["name"], "price": a["price"], "give": {iid: 1}}]
save("data/items.json", ij); save("data/businesses.json", bj)
print("atlas:", len(wm["atlas"]), "charts")
