#!/usr/bin/env python3
"""v0.42.4 Deepstone patch (DRAFT). Run AFTER build_v041.py. Idempotent.
The Hammerdeep errands that could not be finished in practice are fixed: Pavel's ash pelts (the weasel strip is wider and on the map), Ketta's dune glass (Dagna's Lens Works now sells it) and Rolf's moonscale carp
(the Deep Lake Dock marks the spot and sells one if the fish are shy). Gilda's amethysts still come from mining seams. Later builds expand Deepstone further. Player text: no em dashes."""
import json, pathlib
R = pathlib.Path(__file__).resolve().parent.parent
load = lambda p: json.loads((R / p).read_text()); save = lambda p, o, ind=1: (R / p).write_text(json.dumps(o, indent=ind, ensure_ascii=False) + "\n")
W = load("data/world.json"); BZ = load("data/businesses.json"); QZ = load("data/quests.json")
Q = {q["id"]: q for q in QZ["quests"]}
def step(qid, **kw): Q[qid]["steps"][1].update(kw)
step("bad_air", text="Bring Pavel Deepwell six ash pelts. Ash weasels run on the south strip of Deepstone.", mapTargets=[{"xy": [190, 634], "name": "The ash weasel strip"}, {"npc": "pavel_deepwell"}],
     again=[["Pavel", "Six ash pelts from the ash weasels on the south strip, past the Deep Lake path. They are quick, and more than half of them leave a pelt. Come back when you have six."]])
step("ketta_sunlight", text="Bring Ketta Deepstone three dune glass. Dagna Flintvein at the Lens Works sells it.", mapTargets=[{"npc": "dagna_flintvein"}, {"npc": "ketta_deepstone"}],
     again=[["Ketta", "Three pieces of dune glass. Dagna at the Lens Works keeps a little for her lenses, and she will sell you some. They are warm, I am told."]])
step("lake_lamp", text="Bring Rolf Emberstone a moonscale carp. Fish off the Deep Lake Dock.", mapTargets=[{"xy": [222, 613], "name": "The Deep Lake Dock"}, {"npc": "rolf_emberstone"}],
     again=[["Rolf", "A moonscale carp, from the deep lake. Rod and cave bait, off the end of the pier. If the fish are shy, the dock keeper has one for a fair price."]])
step("rough_start", text="Bring Gilda Deepstone three rough amethysts. Mine the stone seams in Deepstone's cavern.")
save("data/quests.json", QZ)
LW = next(b for b in W["buildings"] if b["id"] == "lens_works"); LW["kind"] = "shop"
BZ["shops"]["lens_works"] = {"keeper": "Dagna Flintvein", "greeting": "A lens wants glass, and glass wants sand, and sand wants the Barren Reach. I keep a little spare. Take some.", "buys": ["dune_glass", "ash_pelt"],
    "sells": [{"id": "buy_dune_glass", "name": "Dune glass", "price": 55, "give": {"dune_glass": 1}}], "proposed": True}
dock = BZ["shops"]["deep_lake_dock"]
if not any(o["id"] == "buy_moonscale_carp" for o in dock["sells"]): dock["sells"].append({"id": "buy_moonscale_carp", "name": "Moonscale carp", "price": 80, "give": {"moonscale_carp": 1}})
save("data/world.json", W); save("data/businesses.json", BZ)
print("Deepstone patch built: three errands now have a clear, reachable source.")
