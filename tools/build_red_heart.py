#!/usr/bin/env python3
"""v0.38.2 The Red Heart (DRAFT): Kingdom 7's vast central kingdom gets six regions. Idempotent. Run BEFORE tools/build_world.py (trees are re-skinned by place),
then run build_oriomark_towns.py after it as usual. The terrain, places, spawns and chests are in tools/build_world.py (RH_*). This file writes the data:
tree biomes, hidden boxes, music places and adaptation regions. Lore is DRAFT until Nate reviews it. Player-facing text: conversational, no em dashes."""
import json, pathlib
R = pathlib.Path(__file__).resolve().parent.parent
def load(p): return json.loads((R / p).read_text())
def save(p, o, ind=1): (R / p).write_text(json.dumps(o, indent=ind, ensure_ascii=False) + "\n")
def upsert(lst, o, key="id"):
    for i, x in enumerate(lst):
        if x.get(key) == o[key]: lst[i] = o; return
    lst.append(o)
PLACES = ["ghost_gum_woods", "sandstone_gorge", "boab_plain", "billabong_reach", "spinifex_flats", "ember_rock"]
tj = load("data/trees.json")
upsert(tj["biomes"], {"id": "red_heart_gums", "tile": "T", "places": ["ghost_gum_woods", "billabong_reach"], "mix": {"eucalyptus": 5, "acacia": 2}})
upsert(tj["biomes"], {"id": "red_heart_boab", "tile": "T", "places": ["boab_plain"], "mix": {"baobab": 3, "acacia": 2, "eucalyptus": 1}})
upsert(tj["biomes"], {"id": "red_heart_dry", "tile": "T", "places": ["sandstone_gorge", "spinifex_flats", "ember_rock"], "mix": {"mesquite": 2, "joshua_tree": 2, "quiver_tree": 1, "acacia": 2}})
_ids = {"red_heart_gums", "red_heart_boab", "red_heart_dry"}                  # the first biome that matches a tile wins, and "default" matches everywhere, so ours go ahead of it
_mine = [b for b in tj["biomes"] if b["id"] in _ids]; tj["biomes"] = [b for b in tj["biomes"] if b["id"] not in _ids]
_at = next(i for i, b in enumerate(tj["biomes"]) if b["id"] == "default"); tj["biomes"][_at:_at] = _mine
save("data/trees.json", tj)
bx = load("data/treasure.json")
for b in [
 {"id": "sb_rh_gum", "place": "ghost_gum_woods", "x": 748, "y": 30, "reward": {"gold": 220, "items": {"eucalyptus_leaves": 4, "honey": 2}}, "rumor": "A purple box is said to be buried under the widest ghost gum in the north-west woods, where the bark is pale as bone."},
 {"id": "sb_rh_ember", "place": "ember_rock", "x": 790, "y": 112, "reward": {"gold": 260, "items": {"pearl": 1, "sea_glass": 2}}, "rumor": "Travelers say the red rock holds one cold spot at its south foot. Something purple is buried there."},
 {"id": "sb_rh_pool", "place": "sandstone_gorge", "x": 861, "y": 16, "reward": {"gold": 240, "items": {"cheese": 3, "wine": 1}}, "rumor": "At the dry end of the gorge, past the last rock pool, a purple box waits in the shade."}]:
    upsert(bx["boxes"], b)
save("data/treasure.json", bx)
mj = load("data/music.json")
for t in mj["tracks"]:
    if t["id"] == "penumbra":
        for p in PLACES:
            if p not in t["places"]: t["places"].append(p)
save("data/music.json", mj)
ij = load("data/items.json"); AR = ij["adaptations"]["regions"]
for p in PLACES: AR[p] = {"mult": 2}
save("data/items.json", ij)
print("red heart:", len(PLACES), "regions")
