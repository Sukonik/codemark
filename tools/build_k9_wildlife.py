#!/usr/bin/env python3
"""v0.45.4 Kingdom 9: Island wildlife (DRAFT). Run AFTER build_k9_south.py. Idempotent.
Six huntable animals (Mountain Boar, Highland Stag, Jade Barking Deer, Jade Pheasant, Island Rabbit, Moonwater Duck) and four watch-only animals
(Jade Mountain Bear, Island Macaque, Platinum Blue Magpie, Emerald Pangolin) that you photograph for the Wildlife Collection. Art reuses existing recipes in new colors.
Player text: no em dashes. All names are DRAFT."""
import json, pathlib, copy
R = pathlib.Path(__file__).resolve().parent.parent
load = lambda p: json.loads((R / p).read_text()); save = lambda p, o, ind=1: (R / p).write_text(json.dumps(o, indent=ind, ensure_ascii=False) + "\n")
def upsert(lst, o, key="id"):
    for i, x in enumerate(lst):
        if x.get(key) == o[key]: lst[i] = o; return
    lst.append(o)
# id, name, base art, colors, size, seed, def
HUNT = [
 ("mountain_boar", "Mountain Boar", "pig", "#4a3a30", "#8a7a6a", 40, 51001, dict(speed=20, flee=90, hp=16, drops=[("raw_meat", 2, None), ("hide", 1, None), ("boar_tusk", 1, 0.4)])),
 ("highland_stag", "Highland Stag", "deer", "#8a5a3a", "#d8c8a8", 56, 51002, dict(speed=24, flee=130, hp=13, drops=[("venison", 3, None), ("hide", 1, None), ("antler", 1, 0.4)])),
 ("jade_barking_deer", "Jade Barking Deer", "deer", "#b06a3a", "#e8d8b8", 40, 51003, dict(speed=26, flee=120, hp=7, drops=[("venison", 2, None), ("hide", 1, 0.5)])),
 ("jade_pheasant", "Jade Pheasant", "rooster", "#4a7a4a", "#c8803a", 30, 51004, dict(speed=28, flee=110, hp=2, drops=[("feather", 2, None), ("raw_meat", 1, None)])),
 ("island_rabbit", "Island Rabbit", "rabbit", "#d8c8a8", "#fff4e0", 28, 51005, dict(speed=26, flee=90, hp=2, drops=[("rabbit_meat", 1, None), ("rabbit_pelt", 1, 0.5)])),
 ("moonwater_duck", "Moonwater Duck", "duck", "#3a6a6a", "#e8d878", 30, 51006, dict(speed=18, flee=80, hp=2, drops=[("raw_meat", 1, None), ("feather", 1, 0.7)]))]
WATCH = [
 ("jade_mountain_bear", "Jade Mountain Bear", "dog_great_pyrenees", "great_pyrenees", "#2a2a30", "#6a5a4a", 62, 51011, "Big, black and slow. It looks at you as if you were the one visiting."),
 ("island_macaque", "Island Macaque", "mink", "mink", "#8a7a6a", "#d8b898", 34, 51012, "A grey-brown macaque with a clever face. It steals nothing but attention."),
 ("platinum_blue_magpie", "Platinum Blue Magpie", "hen", "hen", "#3a6ac8", "#f0f0f0", 30, 51013, "A long-tailed blue bird that looks like it knows it is beautiful."),
 ("emerald_pangolin", "Emerald Pangolin", "skunk", "skunk", "#a8906a", "#6a5a42", 36, 51014, "A shy, scaled creature that rolls into a ball at the first camera click, then peeks out.")]
IJ = load("data/items.json"); upsert(IJ["items"], {"id": "boar_tusk", "name": "Boar tusk", "value": 28, "color": "#e8e0c8", "cat": "trophy", "blurb": "A curved tusk from a Mountain Boar. DRAFT."}); save("data/items.json", IJ)
AJ = load("data/animals.json"); A = AJ["animals"]
for id_, nm, base, p, a, size, seed, d in HUNT:
    A[id_] = {"name": nm, "kind": "wild", "speed": d["speed"], "flee": d["flee"], "hp": d["hp"], "drops": [{"item": i, "n": n, **({"chance": c} if c else {})} for (i, n, c) in d["drops"]], "island": "platinum"}
for id_, nm, base, _b, p, a, size, seed, blurb in WATCH:
    A[id_] = {"name": nm, "kind": "watch", "speed": 14, "photo": True, "blurb": blurb, "island": "platinum"}
AJ["photo"] = {"text": "Click! {name} is in your MarkBook Wildlife Collection.", "again": "Another good picture of {name}.", "gold": 15, "range": 70, "far": "Too far for a good picture. Step closer."}
save("data/animals.json", AJ)
SP = load("data/sprites.json")
def clone(id_, nm, base, p, a, size, seed):
    r = copy.deepcopy(SP["animals"][base]); r["recipe"].update(name=nm, primary=p, accent=a, seed=seed); r["size"] = size; SP["animals"][id_] = r
for id_, nm, base, p, a, size, seed, d in HUNT: clone(id_, nm, base, p, a, size, seed)
for id_, nm, base, _b, p, a, size, seed, blurb in WATCH: clone(id_, nm, _b, p, a, size, seed)
txt = (R / "data/sprites.json").read_text(); a_ = txt.index('\n "animals": '); b_ = txt.index('\n "source": ')
(R / "data/sprites.json").write_text(txt[:a_] + '\n "animals": ' + json.dumps(SP["animals"], indent=1, ensure_ascii=False).replace("\n", "\n ") + "," + txt[b_:])
WJ = load("data/world.json"); F = WJ["fauna"]
Z = [("boar", "mountain_boar", [212, 160, 240, 188], 4, None), ("stag", "highland_stag", [212, 160, 240, 188], 2, [5, 20]), ("barking", "jade_barking_deer", [206, 193, 228, 230], 3, None), ("pheasant_p", "jade_pheasant", [206, 193, 230, 232], 4, [5, 20]),
     ("pheasant_c", "jade_pheasant", [246, 158, 268, 192], 3, [5, 20]), ("rabbit_p", "island_rabbit", [206, 193, 230, 232], 5, None), ("rabbit_o", "island_rabbit", [212, 224, 278, 250], 3, None), ("duck", "moonwater_duck", [231, 193, 266, 220], 5, None),
     ("bear", "jade_mountain_bear", [214, 164, 238, 186], 1, [6, 18]), ("macaque_e", "island_macaque", [268, 160, 280, 204], 3, None), ("macaque_o", "island_macaque", [212, 226, 278, 250], 2, None), ("magpie_c", "platinum_blue_magpie", [246, 158, 268, 192], 3, None),
     ("magpie_h", "platinum_blue_magpie", [212, 160, 240, 188], 2, None), ("pangolin", "emerald_pangolin", [216, 270, 272, 276], 2, [18, 6])]
for zid, an, rect, mx, hrs in Z:
    z = {"zone": "pt_" + zid, "animal": an, "rect": rect, "max": mx}
    if hrs: z["hours"] = hrs
    for i, x in enumerate(F):
        if x["zone"] == z["zone"] and x["animal"] == z["animal"]: F[i] = z; break
    else: F.append(z)
save("data/world.json", WJ)
BZ = load("data/businesses.json")
for sh in ("store", "saltby_market"):
    b = BZ["shops"][sh]["buys"]
    if "boar_tusk" not in b: b.append("boar_tusk")
save("data/businesses.json", BZ)
print("k9 wildlife ok")
