#!/usr/bin/env python3
"""v0.46.6 Kingdom 9: a clear Kagemori Landing, an open road to Sunmere Isle, real menus and opening hours for the Hamayoko and Resort shops (DRAFT). Run AFTER build_k9_watercraft.py.
Idempotent on a fresh data checkout. All names and prices are our own and DRAFT. Player text: no em dashes."""
import json, pathlib
R = pathlib.Path(__file__).resolve().parent.parent
load = lambda p: json.loads((R / p).read_text()); save = lambda p, o, ind=1: (R / p).write_text(json.dumps(o, indent=ind, ensure_ascii=False) + "\n")
def upsert(lst, o, key="id"):
    for i, x in enumerate(lst):
        if x.get(key) == o[key]: lst[i] = o; return
    lst.append(o)
WJ = load("data/world.json"); PJ = load("data/platinum.json"); BZ = load("data/businesses.json"); IJ = load("data/items.json")
rows = [list(r) for r in WJ["rows"]]
# ---- 1. Kagemori Landing: a short pier, clearly marked, with a path from the village square
for y in (294, 295, 296):
    for x in (236, 237): rows[y][x] = "~"
for y in range(294, 297):
    for x in range(236, 240): rows[y][x] = "="
for y in range(290, 294):
    for x in (237, 238): rows[y][x] = ":"
for x, y in ((236, 292), (239, 292), (236, 293), (239, 293)): rows[y][x] = "." if rows[y][x] not in "n" else "n"
d = next(x for x in WJ["docks"] if x["id"] == "kagemori_landing"); d["rect"] = [236, 294, 239, 296]; d["launch"] = [237, 298]
assert rows[298][237] == "~" and rows[297][237] == "~"
upsert(PJ["signs"], {"id": "sign_kagemori_landing", "x": 235, "y": 292, "title": "Kagemori Landing", "lines": ["A short pier with two lanterns at the foot. A painted board: Kagemori Landing. Visitors, tie up and walk north to the village square.", "Smaller print: The Platinum Ferry stops here. Please do not ask the villagers to carry your bags. They will, and they will remember."]})
upsert(WJ["places"], {"id": "kagemori_landing", "name": "Kagemori Landing", "rect": [233, 289, 241, 297]})
PJ["beachlife"]["decor"] = [x for x in PJ["beachlife"]["decor"] if not (x["kind"] == "lights" and x["x"] in (236, 239) and x["y"] == 293)] + [{"kind": "lights", "x": 236, "y": 293, "hours": [17, 24]}, {"kind": "lights", "x": 239, "y": 293, "hours": [17, 24]}]
# ---- 2. the road to Sunmere Isle: Hamayoko's east end joins the Sunmere coast (no longer sealed)
for x, y in ((338, 320), (335, 321), (336, 321)): rows[y][x] = "." if y == 320 else ":"
upsert(PJ["signs"], {"id": "sign_sunmere_road", "x": 333, "y": 320, "title": "Road to Sunmere Isle", "lines": ["A lantern post and an arrow: East along the beach to Sunmere Isle.", "A farmer's note nailed below: Mind the cows. They have right of way."]})
upsert(WJ["places"], {"id": "pt_sunmere_road", "name": "The Sunmere Road", "rect": [333, 319, 340, 322]})
WJ["rows"] = ["".join(r) for r in rows]
# ---- 3. menus: each place gets a real menu (food and drink items carry meals)
def item(i, nm, col, icon, heal, kind, amt, mins, val):
    o = {"id": i, "name": nm, "value": val, "color": col, "icon": icon, "cat": "food", "use": {"heal": heal, "label": "Drink" if icon in ("bottle", "mug") else "Eat", "meal": {"kind": kind, "amount": amt, "minutes": mins}}, "blurb": "Sold in Hamayoko, the beachfront town. DRAFT."}
    upsert(IJ["items"], o)
ITEMS = [  # id, name, color, icon, heal, kind, amount, minutes, value
 ("tsukune", "Tsukune skewer", "#c8803a", "pile", 38, "might", 3, 25, 12), ("negima", "Negima skewer", "#b8a05a", "pile", 36, "swift", 8, 25, 12), ("butabara", "Butabara skewer", "#c8683a", "pile", 44, "might", 4, 25, 15), ("torikawa", "Crispy chicken skin", "#d8a860", "pile", 28, "swift", 6, 20, 10), ("shiitake_skewer", "Grilled shiitake", "#8a6a4a", "pile", 30, "guard", 5, 25, 9), ("tebasaki", "Tebasaki wings", "#c87a3a", "pile", 42, "might", 3, 25, 14), ("yakitori_omakase", "Yakitori omakase set", "#d89a4a", "bowl", 100, "might", 5, 45, 50),
 ("tamago_nigiri", "Tamago nigiri", "#f0d870", "pile", 26, "swift", 6, 20, 8), ("salmon_nigiri", "Salmon nigiri", "#f0906a", "pile", 32, "swift", 8, 25, 12), ("tuna_nigiri", "Tuna nigiri", "#c8484a", "pile", 36, "swift", 9, 25, 14), ("unagi_nigiri", "Unagi nigiri", "#6a4a3a", "pile", 40, "guard", 6, 25, 16), ("ebi_nigiri", "Ebi nigiri", "#f0a88a", "pile", 28, "swift", 7, 20, 10), ("uni_nigiri", "Uni nigiri", "#e8a83a", "pile", 44, "swift", 11, 30, 20), ("maki_roll", "Maki roll", "#3a5a3a", "pile", 34, "guard", 5, 25, 11), ("chirashi_bowl", "Chirashi bowl", "#e8788a", "bowl", 62, "swift", 10, 30, 22), ("sushi_omakase", "Sushi omakase", "#e87a6a", "bowl", 110, "swift", 12, 45, 60), ("miso_soup", "Miso soup", "#c8a860", "bowl", 22, "guard", 4, 20, 6),
 ("tonkotsu_ramen", "Tonkotsu ramen", "#e8d8b0", "bowl", 70, "guard", 9, 30, 16), ("miso_ramen", "Miso ramen", "#d8a050", "bowl", 64, "might", 3, 30, 15), ("shio_ramen", "Shio ramen", "#f0e8c8", "bowl", 56, "swift", 8, 30, 14), ("spicy_ramen", "Spicy ramen", "#c8403a", "bowl", 68, "might", 4, 30, 17), ("veggie_ramen", "Vegetable ramen", "#7aa84a", "bowl", 52, "guard", 7, 30, 13), ("gyoza", "Gyoza", "#e8c880", "pile", 30, "guard", 5, 20, 8), ("ajitama", "Soft-boiled egg", "#f0c860", "pile", 14, "swift", 4, 15, 3),
 ("plum_highball", "Plum Blossom Highball", "#e8a0b8", "bottle", 26, "swift", 9, 25, 15), ("cedar_old_fashioned", "Smoked Cedar Old Fashioned", "#8a5a3a", "mug", 32, "might", 3, 30, 18), ("lychee_rose_fizz", "Lychee Rose Fizz", "#f0b0c0", "bottle", 24, "swift", 10, 25, 15), ("matcha_cloud", "Matcha Cloud", "#8ab85a", "mug", 28, "guard", 7, 25, 16), ("sakura_gimlet", "Sakura Gimlet", "#f4a8c8", "bottle", 30, "guard", 6, 25, 17),
 ("edamame", "Salted edamame", "#6aa84a", "pile", 16, "swift", 4, 15, 5), ("glow_shot", "Glow shot", "#4af0c8", "bottle", 18, "swift", 14, 15, 12), ("club_vip", "VIP bottle service", "#d8b84a", "bottle", 130, "might", 5, 60, 70)]
for t in ITEMS: item(*t)
S = BZ["shops"]
def menu(shop, extra, buys=None):
    s = S[shop]; have = {o["id"] for o in s["sells"]}
    for g, n, p in extra:
        if f"buy_{shop}_{g}" not in have: s["sells"].append({"id": f"buy_{shop}_{g}", "name": n, "price": p, "give": {g: 1}})
    if buys: s["buys"] = sorted(set(s.get("buys", [])) | set(buys))
menu("hm_yakitori", [("tsukune", "Tsukune skewer", 16), ("negima", "Negima skewer", 17), ("butabara", "Butabara skewer", 20), ("torikawa", "Crispy chicken skin", 12), ("shiitake_skewer", "Grilled shiitake", 14), ("tebasaki", "Tebasaki wings", 19), ("yakitori_omakase", "Yakitori omakase set", 95)], ["smoked_fish", "cheese"])
menu("hm_sushi", [("tamago_nigiri", "Tamago nigiri", 12), ("salmon_nigiri", "Salmon nigiri", 20), ("tuna_nigiri", "Tuna nigiri", 24), ("unagi_nigiri", "Unagi nigiri", 28), ("ebi_nigiri", "Ebi nigiri", 17), ("uni_nigiri", "Uni nigiri", 36), ("maki_roll", "Maki roll", 18), ("chirashi_bowl", "Chirashi bowl", 42), ("sushi_omakase", "Sushi omakase", 115), ("miso_soup", "Miso soup", 9)])
menu("hm_ramen", [("tonkotsu_ramen", "Tonkotsu ramen", 30), ("miso_ramen", "Miso ramen", 27), ("shio_ramen", "Shio ramen", 25), ("spicy_ramen", "Spicy ramen", 31), ("veggie_ramen", "Vegetable ramen", 23), ("gyoza", "Gyoza", 12), ("ajitama", "Soft-boiled egg", 5)])
menu("hm_mixology", [("plum_highball", "Plum Blossom Highball", 30), ("cedar_old_fashioned", "Smoked Cedar Old Fashioned", 38), ("lychee_rose_fizz", "Lychee Rose Fizz", 29), ("matcha_cloud", "Matcha Cloud", 32), ("sakura_gimlet", "Sakura Gimlet", 34)])
menu("hm_club", [("lychee_rose_fizz", "Lychee Rose Fizz", 31), ("plum_highball", "Plum Blossom Highball", 32), ("glow_shot", "Glow shot", 20), ("edamame", "Salted edamame", 9), ("club_vip", "VIP bottle service", 150)])
# ---- 4. opening hours (a to b, wrapping past midnight); the door says so and a closed shop turns you away
HOURS = {"hm_yakitori": [11, 23], "hm_sushi": [11, 22], "hm_ramen": [11, 26], "hm_mixology": [17, 27], "hm_club": [21, 29], "hm_apothecary": [8, 18], "cl_unimode_cloth": [9, 21], "hm_drygoods": [7, 20], "hm_sweets": [9, 21], "cl_shohan_swim": [8, 20], "rb_grill": [10, 22], "rb_sundries": [8, 20]}
def clock(h): h %= 24; return "midnight" if h == 0 else "noon" if h == 12 else f"{h if h <= 12 else h - 12} {'am' if h < 12 else 'pm'}"
for sid, (a, b) in HOURS.items():
    S[sid]["hours"] = [a % 24, b % 24]; S[sid]["closed"] = f"The shutters are down. {S[sid]['keeper']} opens at {clock(a)} and closes at {clock(b)}."
    bld = next(x for x in WJ["buildings"] if x["id"] == sid); bld["lines"] = [l for l in bld["lines"] if not l.startswith("Open ")][:2] + [f"Open {clock(a)} to {clock(b)}."]
save("data/world.json", WJ); save("data/platinum.json", PJ); save("data/businesses.json", BZ); save("data/items.json", IJ)
print("items", len(ITEMS), "hours", len(HOURS))
