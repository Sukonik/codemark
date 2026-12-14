#!/usr/bin/env python3
"""v0.38.5 Properties for the Kingdom 7 story (DRAFT): Tiger Lily Mansion (Kingdom 1, Aldermark), Orange Colonial House (Kingdom 2, Lyceria)
and a small house in Kingdom 5 (the Tidegate). Plots are prizes (never for sale): the encounter slice sets the deed flags.
Occupancy rules live in data/properties.json. Run after build_world.py. Finds open ground itself; re-runnable."""
import json, os
R = os.path.join(os.path.dirname(__file__), "..", "data")
ld = lambda f: json.load(open(f"{R}/{f}.json")); sv = lambda f, d: json.dump(d, open(f"{R}/{f}.json", "w"), indent=1, ensure_ascii=False)
w, land, npcs = ld("world"), ld("land"), ld("npcs")
N0 = len(w["north"]["rows"]); rows = w["north"]["rows"] + w["rows"]; tile = lambda x, y: rows[y + N0][x]
PLACE = {p["id"]: p for p in w["places"]}
land["plots"] = [p for p in land["plots"] if p["id"] not in ("al_tiger_lily", "ly_orange_colonial", "tg_haven_house")]
land["blueprints"] = [b for b in land["blueprints"] if b["id"] not in ("tiger_lily_mansion", "orange_colonial", "haven_house")]
taken = [(b["x"] - 2, b["y"] - 2, b["x"] + b["w"] + 2, b["y"] + b["h"] + 2) for b in w["buildings"]] + [(p["rect"][0] - 2, p["rect"][1] - 2, p["rect"][0] + p["rect"][2] + 2, p["rect"][1] + p["rect"][3] + 2) for p in land["plots"]]
def free(x, y, ww, hh):
    if any(not (x + ww - 1 < a or x > c or y + hh - 1 < b or y > d) for a, b, c, d in taken): return False
    if any(abs(n["x"] - (x + ww / 2)) < ww / 2 + 3 and abs(n["y"] - (y + hh / 2)) < hh / 2 + 3 for n in npcs["npcs"] if not n["id"].endswith(("_exile", "_haven"))): return False
    if any(x - 2 <= c["x"] <= x + ww + 1 and y - 2 <= c["y"] <= y + hh + 2 for c in w["chests"]): return False
    return all(tile(i, j) in ".," for j in range(y - 1, y + hh + 3) for i in range(x - 1, x + ww + 1))
def roadside(x, y, ww, hh):   # a road within 6 tiles of the door
    dx, dy = x + ww // 2, y + hh
    return any(0 <= dy + j < len(rows) - N0 and tile(dx + i, dy + j) == ":" for i in range(-6, 7) for j in range(0, 7))
def find(places, ww, hh):
    for place in places.split("|"):
        x0, y0, x1, y1 = PLACE[place]["rect"]
        for y in range(y0 + 2, y1 - hh - 2):
            for x in range(x0 + 2, x1 - ww - 2):
                if free(x, y, ww, hh) and roadside(x, y, ww, hh): return [x, y, ww, hh], place
    raise SystemExit("no room in " + places)
HOUSES = [
 ("al_tiger_lily", "tiger_lily_mansion", "Tiger Lily Mansion", "ashcombe_fields|wardwood_east|kingsreach|gateway|hartfield_ranch|fort_dunmore", 8, 5, "estate", "deedTigerLily", "#d8702c", "A long mansion with an orange-gold roof, set among tiger lilies. Built for the lord of Oriomark's exile, whoever that turns out to be.", {"wine": 1}),
 ("ly_orange_colonial", "orange_colonial", "Orange Colonial House", "lyceria", 7, 5, "estate", "deedOrangeColonial", "#e08a30", "A wide colonial house with a deep orange roof and a shaded veranda. Built for a quiet life after a loud one.", {"bread": 1}),
 ("tg_haven_house", "haven_house", "The Tidegate Haven House", "tidegate|maravel", 6, 4, "small", "deedHavenHouse", "#8a7a5a", "A small, plain house by the Tidegate. A gentler place to be sent, with a garden and a view of the water.", {}),
]
SELLER = {"al_tiger_lily": "Naomi Frost", "ly_orange_colonial": "Rasheed Sahrani", "tg_haven_house": "Wayan Suryadi"}
occ = []
for pid, bid, name, place, ww, hh, size, flag, roof, blurb, gives in HOUSES:
    rect, place = find(place, ww, hh)
    land["blueprints"].append({"id": bid, "name": name, "sizes": [size], "level": 1, "roof": roof, "places": [place], "look": "ochre" if size == "estate" else "cottage_none", "blurb": blurb.split(". ")[0] + ". Rest and sleep here.", "stages": [{"name": "Finished building", "needs": {}, "xp": 0, "minutes": 0}], **({"gives": gives} if gives else {})})
    if size == "small": land["blueprints"][-1].pop("look")
    land["plots"].append({"id": pid, "name": name, "place": place, "rect": rect, "size": size, "price": 0, "seller": SELLER[pid], "prebuilt": bid, "grant": flag, "blurb": blurb})
    print(pid, rect)
land["blueprints"] = [b for b in land["blueprints"]]
sv("land", land)
sv("properties", {"_note": "v0.38.5 (DRAFT): houses the Kingdom 7 story fills. The deed flag grants the plot (awardDeed). Occupants appear outside their house only while their `when` rule holds.",
 "houses": [
  {"plot": "al_tiger_lily", "deed": "deedTigerLily", "kingdom": 1, "for": "alex", "occupants": [{"npc": "alex_exile", "when": {"flags": ["alexBanished"]}, "note": "Alex lives here once banished"}]},
  {"plot": "ly_orange_colonial", "deed": "deedOrangeColonial", "kingdom": 2, "for": "jon", "occupants": [{"npc": "jon_exile", "when": {"flags": ["jonBanished"]}, "note": "Jon lives here once banished"}]},
  {"plot": "tg_haven_house", "deed": "deedHavenHouse", "kingdom": 5, "for": "either", "occupants": [{"npc": "alex_haven", "when": {"flags": ["alexSentenced"]}}, {"npc": "jon_haven", "when": {"flags": ["jonSentenced"]}}]}]})
