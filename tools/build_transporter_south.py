#!/usr/bin/env python3
"""v0.47.2 The Grand Transporter (DRAFT). Idempotent. Adds the inns and harbors of Kingdoms 8, 9 and 10 to data/transporter.json, grouped by region.
Rules unchanged: you can only travel to a place you have physically discovered, in a kingdom you have reached. Existing destinations are untouched."""
import json, pathlib
R = pathlib.Path(__file__).resolve().parent.parent
load = lambda p: json.loads((R / p).read_text())
T = load("data/transporter.json"); W = load("data/world.json")
inn = lambda shop, town, place, group: {"shop": shop, "town": town, "place": place, "group": group}
dock = lambda did, town, place, group: {"dock": did, "shop": "dock:" + did, "town": town, "place": place, "group": group}
REG = {
 "k8": dict(seats=["nanhai", "sunmere", "jade_south_harbor", "dragons_reach", "wisdom_isle"], inns=[inn("jade_coast_inn", "Jade South Harbor", "jade_south_harbor", "Jade Coast"), inn("dr_inn", "Dragon's Reach", "dr_tangelo", "Dragon's Reach"), inn("ws_inn", "Wisdom Isle", "ws_city", "Wisdom Isle"),
   dock("jade_south_pier", "Jade South Harbor", "jade_south_harbor", "Jade Coast"), dock("nanhai_harbor", "Nanhai", "nanhai", "Nanhai"), dock("sunmere_harbor", "Sunmere", "sunmere", "Sunmere"), dock("dragons_reach_harbor", "Dragon's Reach", "dragons_reach", "Dragon's Reach"), dock("wisdom_harbor", "Wisdom Isle", "ws_city", "Wisdom Isle")]),
 "k9": dict(name="Kingdom 9: Platinum", seat="platinum_harbor", seats=["platinum_harbor", "platinum", "coralhearth", "moonbell", "kagemori_landing", "pt_resort_pier", "pt_emerald"], clue="Find the Platinum Coast across the Shared Sea. Discovering Kingdom 8 opens the sea routes.",
  inns=[inn("silver_anchor_inn", "Platinum Harbor", "platinum_harbor", "Platinum"), inn("ch_inn", "Coralhearth", "coralhearth_harbor", "Kairo"), inn("mb_inn", "Moonbell", "moonbell_harbor", "Mori"),
   dock("platinum_pier", "Platinum Harbor", "platinum", "Platinum"), dock("emerald_pier", "Emerald Isle", "pt_emerald", "Platinum"), dock("kagemori_landing", "Kagemori", "kagemori_landing", "Platinum"), dock("resort_pier", "Resort Pier", "pt_resort_pier", "Platinum"), dock("ch_pier", "Coralhearth", "coralhearth", "Kairo"), dock("mb_pier", "Moonbell", "moonbell", "Mori")]),
 "k10": dict(name="Kingdom 10: Markmel", seat="markmel_city", seats=["markmel_city", "melos_harbor", "zelt_city", "greenford", "fau_city", "kingdom_10", "central_territories"], clue="Sail south through Melos Strait to the mainland of Kingdom 10.",
  inns=[inn("mk_inn", "Markmel", "markmel_city", "Markmel"), inn("melos_harbor_inn", "Melos Harbor", "markmel_city", "Markmel"), dock("melos_harbor_pier", "Melos Harbor", "markmel_city", "Markmel"),
   inn("gf_inn", "Greenford", "greenford", "Central Territories"), inn("ab_inn", "Ashbridge", "ashbridge", "Central Territories"), inn("gw_inn", "Goldwick", "goldwick", "Central Territories"), inn("wh_inn", "Westhaven", "westhaven", "Central Territories"), inn("om_inn", "Oakmere", "oakmere", "Central Territories"), dock("greenford_landing", "Greenford Landing", "central_territories", "Central Territories"),
   inn("zc_inn", "Zelt City", "zelt_city", "Zelt"), inn("fc_inn", "Fau City", "fau_city", "Fau"), inn("sm_inn", "Silver Moon Hall", "silver_moon_hall", "Fau"), inn("sb_inn", "Silverbrook", "silverbrook", "Fau")]),
}
byid = {r["id"]: r for r in T["regions"]}
bld = {b["id"] for b in W["buildings"]}; dks = {d["id"] for d in W["docks"]}
for rid, spec in REG.items():
    r = byid.get(rid)
    if r is None:
        r = {"id": rid, "name": spec["name"], "seat": spec["seat"], "hideUntilReached": True, "clue": spec["clue"], "inns": []}; T["regions"].append(r); byid[rid] = r
    if "seats" in spec: r["seats"] = spec["seats"]
    have = {i["shop"] for i in r["inns"]}
    for i in spec["inns"]:
        assert (i.get("dock") in dks) if "dock" in i else (i["shop"] in bld), i
        if i["shop"] in have: r["inns"] = [i if x["shop"] == i["shop"] else x for x in r["inns"]]
        else: r["inns"].append(i)
for rid in REG:   # keep one heading per region: group entries together, inns before harbors
    r = byid[rid]; order = []
    for i in r["inns"]:
        if i["group"] not in order: order.append(i["group"])
    r["inns"].sort(key=lambda i: (order.index(i["group"]), "dock" in i))
T["regions"].sort(key=lambda r: (r["id"] != "frontier", int(r["id"][1:]) if r["id"][1:].isdigit() else 0)) if False else None
(R / "data/transporter.json").write_text(json.dumps(T, indent=1, ensure_ascii=False) + "\n")
print("transporter regions:", [(r["id"], len(r["inns"])) for r in T["regions"]])
