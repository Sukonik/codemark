#!/usr/bin/env python3
"""v0.39.7.4.1 Estate life (DRAFT): what each person is doing is told in conversation, not floated over their head. Adds `doing` lines (first person, conversational, no em dashes) to every estate owner and hand. Idempotent; run after tools/build_manors.py."""
import json, pathlib
R = pathlib.Path(__file__).resolve().parent.parent
NJ = json.loads((R / "data/npcs.json").read_text())
SAY = {
 "weeds a row": "I'm weeding the rows. Weeds don't announce themselves, so I go looking.", "carries a basket": "Hauling baskets to the storehouse. The heavy ones are always the last ones.", "checks the leaves": "Checking the leaves for spots and bugs. Catch it early and it never becomes a story.",
 "waters the beds": "Watering the beds. Too much and they sulk, too little and they sulk louder.", "ties the stakes": "Tying stakes. A plant that leans today is a plant on the ground tomorrow.", "hums to the crops": "Humming to the crops. It isn't science, but it works.",
 "sharpens a hoe": "Sharpening the hoe. A dull blade makes for a sour mood.", "stacks crates": "Stacking crates for the market run.",
 "rolls a barrel": "Rolling barrels to the cool end of the cellar.", "tastes a cask": "Tasting a cask. It's work. I'm told.", "checks the bungs": "Checking the bungs so nothing leaks, sours or escapes.", "polishes bottles": "Polishing bottles. The wine is half the product and the glass is the other half.",
 "hauls crates": "Hauling crates from the press room.", "stirs the must": "Stirring the must. Slow circles, and no talking to it. It listens.", "labels a case": "Labelling a case. My handwriting is the least reliable part of the whole cellar.", "sweeps the cellar": "Sweeping the cellar. Dust is the one thing that ages faster than wine.",
 "tends a hive": "Tending the hive: a little smoke, slow hands, and nobody gets stung. Mostly.", "smokes the frames": "Smoking the frames so the bees stay calm while I work.", "checks the comb": "Checking the comb. Capped honey is ready, uncapped honey is patience.", "fills the jars": "Filling jars. Every jar gets one taste test. Quality control.", "carries a super": "Carrying a super, which is the box of honey frames. It is heavier than it looks.",
 "brushes a calf": "Brushing a calf. They like it more than they admit.", "forks hay": "Forking hay for the herd.", "mends the fence": "Mending the fence. The cows test it every day.", "milks a cow": "Milking. Two hands, a stool and a very patient cow.", "feeds the herd": "Feeding the herd. They count the buckets.",
 "counts the pineapples": "Counting the pineapples. I do it every morning and they never come out the same.", "ties up the passion vines": "Tying up the passion vines before they tie up me.", "picks hibiscus blooms": "Picking hibiscus blooms while the dew is still on them.", "sorts mandarins": "Sorting mandarins: the sweet ones for the market, the odd ones for me.",
 "inspects the tea leaves": "Inspecting the tea leaves. One bad leaf is a lecture, ten is a disaster.", "prunes a pear tree": "Pruning a pear tree. You cut so the light gets in.", "walks the paddy edges": "Walking the paddy edges to check the water. Rice likes its feet wet and its head dry.", "ties up the bean poles": "Tying up the bean poles. The beans climb faster than I do.",
 "tastes the new rice wine": "Tasting the new rice wine. Strictly for quality.", "checks the pear barrels": "Checking the pear barrels. They tell you things if you put your ear to them.", "watches the sunset barrels": "Watching the barrels catch the sunset. Some things should not be hurried.", "arranges hibiscus petals": "Arranging hibiscus petals for the press.",
 "smokes the hives": "Smoking the hives. Calm bees, calm morning.", "checks the hibiscus hives": "Checking the hibiscus hives. The honey comes out pink some years.", "counts the herd": "Counting the herd. It comes out right about half the time.",
 "sips tea on the bench": "Sipping tea. It's the hardest job I have ever had, and I'm very good at it.", "checks on the harvest": "Checking on the harvest. Old habits don't retire."}
n = 0
for p in NJ["npcs"]:
    if not (p.get("manor") or p.get("hand")): continue
    if "doing" in p and not p.get("act"): continue                 # already told, and nothing to redo
    acts = [p.get("act"), p.get("retiredAct")]
    p["doing"] = [SAY[a] for a in acts if a in SAY] or ["Just getting on with the day."]
    p.pop("act", None); n += 1                                  # nothing floats over their heads any more
(R / "data/npcs.json").write_text(json.dumps(NJ, indent=1, ensure_ascii=False) + "\n")
print("Estate talk added to", n, "people")
