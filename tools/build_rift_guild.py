#!/usr/bin/env python3
"""v0.46.31 The Rift Guild (DRAFT). Run AFTER build_k10_houses.py. Idempotent.
Southern Mori, on the land reserved in v0.46.23 (data/riftguild.json): Rift Guild Hall, Zelt Embassy, barracks, merchant settlement, Registrar's Pavilion and duel courtyard, shooting range, martial and magic yards, southern landing and the open battle ground (kept clear for the liberation).
The six Guardians (Sakura Kikka, Miyuki Neko, Shio Pinku, Fani Juhoshu, Dina Mitsuri, Cam Pike), Jin Matchwell the registrar, and Zelt's people are PEACEFUL here, with daily routines and visible training. You cannot join the Rift Guild. Names are Nate's and Ari's. Lore is DRAFT. Player text: no em dashes. Art stays V9."""
import json, pathlib, copy, sys
R = pathlib.Path(__file__).resolve().parent.parent
sys.path.insert(0, str(R / "tools"))
from rift_lines import NPC as LINES
from kunai_looks import cos
load = lambda p: json.loads((R / p).read_text()); save = lambda p, o, ind=1: (R / p).write_text(json.dumps(o, indent=ind, ensure_ascii=False) + "\n")
def upsert(lst, o, key="id"):
    for i, x in enumerate(lst):
        if x.get(key) == o[key]: lst[i] = o; return
    lst.append(o)
WJ = load("data/world.json"); PJ = load("data/platinum.json"); NJ = load("data/npcs.json"); MJ = load("data/worldmap.json"); SP = load("data/sprites.json"); CJ = load("docs/lore/characters.json"); RG = load("data/riftguild.json"); MP = load("data/maps.json")
rows = [list(r) for r in WJ["rows"]]; TREES = set(WJ["treeChars"]); PL = RG["plan"]
def foot(x, y, w, h, ch="."):
    for yy in range(y - 1, y + h + 1):
        for xx in range(x - 1, x + w + 1):
            assert rows[yy][xx] in ".,:nc" or rows[yy][xx] in TREES, (x, y, xx, yy, rows[yy][xx]); rows[yy][xx] = ch
def bld(bid, nm, x, y, w, h, look, roof, keeper, lines, kind="hall"):
    foot(x, y, w, h); door = [x + w // 2, y + h]; upsert(WJ["buildings"], {"id": bid, "name": nm, "kind": kind, "look": look, "x": x, "y": y, "w": w, "h": h, "roof": roof, "door": door, "keeper": keeper, "lines": lines}); return door
def floor(rect, ch="n"):
    for y in range(rect[1], rect[3] + 1):
        for x in range(rect[0], rect[2] + 1):
            if rows[y][x] in ".,c" or rows[y][x] in TREES: rows[y][x] = ch
# ---- 1. buildings and yards (all inside the planned rectangles)
D = {}
D["hall"] = bld("rift_guild_hall", "Rift Guild Hall", 282, 420, 7, 4, "wardhall", "#2a4a7a", "Rift Guild staff", ["The Rift Guild Hall, a blue-roofed hall with a crossed blade and lightning bolt over the door. A brass plate reads: Six Guardians of the Rift. Challenges recorded at the Registrar's Pavilion.", "A second card in the window, smaller: The Rift Guild does not take members. It keeps guardians. Do not ask."])
D["embassy"] = bld("zelt_embassy", "Zelt Embassy", 282, 427, 6, 3, "redhall", "#b8892a", "Gareth Goldshore", ["The Zelt Embassy, a gold and crimson building with two flagpoles. Zelt's gold lion flies on the taller one. A polished brass door with a smaller brass sign: Representative of the Kingdom of Zelt on Mori.", "The windows are curtained. Somebody inside is very tidy."])
D["barracks"] = bld("rift_barracks", "Zelt Barracks", 266, 427, 6, 3, "fort", "#6a5a3a", "Captain Brin Aldermark", ["The Zelt barracks on the southern shore. A line of bunks, a weapon rack and a calendar with the days crossed off.", "Garrison strength is chalked on a board by the door. Somebody has crossed out the number and written a smaller one."])
D["eastwind"] = bld("eastwind_shipping", "Eastwind Shipping Office", 266, 420, 3, 3, "dockshed", "#7a5a3a", "Daro Eastwind", ["The Eastwind Shipping Office, crates stacked to the roof, a chalk board of departures and a brass bell. Every crate bears a small gold lion stamp.", "Open to anyone with cargo. The price, naturally, depends on the flag."], kind="hall")
D["coinwell"] = bld("coinwell_exchange", "Coinwell Exchange", 270, 420, 3, 3, "redhall", "#5a6a3a", "Selma Coinwell", ["The Coinwell Exchange, a narrow shop with a barred window and a brass scale in the door. Loans, exchange and the island's accounts.", "The accounts are on display. They are neat. Several lines have been underlined twice."])
D["registry"] = bld("rift_registry", "Registrar's Pavilion", 287, 434, 4, 3, "wardhall", "#8a6a2a", "Jin Matchwell", ["The Registrar's Pavilion, an open-sided pavilion on the edge of the duel courtyard. A long desk, a lectern and the Rift Trial Ledger under glass.", "A rule is carved above the desk: Fair fights only. Witnesses present. Ledger final."])
floor([280, 432, 291, 439]); floor([251, 433, 262, 438]); floor([237, 433, 249, 438]); floor([264, 433, 274, 436]); floor([264, 438, 273, 439])
for x in range(274, 279):                                           # the entry road widens to the hall, the embassy and the courtyard
    for y in range(419, 440): 
        if x in (276, 277): rows[y][x] = ":"
for y in (424, 425, 426): 
    for x in range(276, 284): rows[y][x] = ":"
for x in range(276, 288): rows[432][x] = ":"
for x in range(266, 278): rows[425][x] = ":"
for y in range(432, 439): rows[y][275] = ":"
# the southern landing: a short timber pier into the water, a sign and a ladder
# (the lane gate keeps two rows of water, so the landing is a sand and floor shore, not a pier)
# ---- 2. people (V9 recipes, proposed)
def at(rect, dx, dy): return rect[0] + dx, rect[1] + dy
def person(pid, nm, x, y, role, where, gender, age, hair, hc, outfit, prop, prim, acc, skin, species, face, expr, body="lean", iris=None, headwear="none", costume=None, base="lian_quill", sched=None, bio=None, lines=None):
    NJ["npcs"] = [n for n in NJ["npcs"] if n["id"] != pid]
    n = {"id": pid, "name": nm, "x": x, "y": y, "cloak": prim, "skin": skin, "role": role, "where": where, "lines": lines or LINES[pid], "proposed": True, "still": True, "bio": (bio or role) + ". PROPOSED character, DRAFT lines.", "likes": ["green_tea"], "tags": "original fantasy RPG Kingdom 10 Mori Rift Guild"}
    if sched: n["sched"] = sched
    NJ["npcs"].append(n)
    r = copy.deepcopy(SP["people"][base]); used = {q.get("seed") for q in SP["people"].values() if q.get("name") != nm}
    r.update(name=nm, variant="k10_" + pid, seed=next(s for s in range(59300, 10 ** 6) if s not in used), gender=gender, species=species, hairstyle=hair, hair=hc, headwear=headwear, body=body, face=face, expression=expr, outfit=outfit, prop=prop, asymmetry="rolled sleeve", pose="grounded", flow="sash", primary=prim, accent=acc, skin=skin, age=age, kingdom="Kingdom 10")
    if costume: r["costume"] = costume
    else: r.pop("costume", None)
    if iris: r["iris"] = iris
    r["preset"]["preset_name"] = "game_" + pid; SP["people"][pid] = r
    upsert(CJ["people"].setdefault("Kingdom 10 (proposed)", []), {"name": nm, "where": where, "who": role + ".", "unique": "Named by Ari and Nate for the Rift Guild plan." if pid.split("_")[0] in ("sakura", "miyuki", "shio", "fani", "dina", "cam", "jin") else "A person of southern Mori.", "design": {"appearance": "See sprite recipe.", "signature": "Their own manner", "hook": "The Rift Guild"}, "setting": "Kingdom 10", "proposed": True}, "name")
def sc(*entries): return [{"from": a, "to": b, "x": x, "y": y, "where": w} for a, b, x, y, w in entries]
H = D["hall"]; EM = D["embassy"]; RGY = PL["martial_yard"]; MG = PL["magic_yard"]; SR = PL["shooting_range"]; DC = PL["duel_courtyard"]
WH = "Southern Mori, the Rift Guild"
# training spots (all on floor tiles) and rest spots (near the hall, the merchants and the barracks)
spots = dict(martial_a=(252, 434), martial_b=(257, 435), martial_c=(253, 438), magic=(243, 435), magic_b=(246, 437), range_a=(268, 435), range_b=(271, 435), duel=(284, 436), hall=(H[0] - 2, H[1] + 1), hall2=(H[0] + 2, H[1] + 1), porch=(H[0], H[1] + 1), market=(268, 424), emb=(EM[0] - 2, EM[1] + 1), land=(266, 438))
person("sakura_kikka", "Sakura Kikka", *spots["martial_a"], "The Blossom Fist of the Rift Guild", WH, "female", 24, "bob", "#7a4a2a", "custom", "none", "#2a4aa8", "#c8283a", "#e4b48c", "human", "soft", "confident", body="athletic", iris="#7a4a2a",
       costume=cos("tunic", "short", "bloomers", "none", "short", ["bracers", "headband"], top="#2a4aa8", sleeves="#2a4aa8", skirt="#1a2a6a", boots="#c8283a", trim="#c8283a"), bio="Martial artist and ninja (human, short brunette hair, blue martial arts clothing, red gloves and headband)",
       sched=sc((6, 12, *spots["martial_a"], WH), (12, 14, *spots["market"], WH), (14, 18, *spots["martial_b"], WH), (18, 6, *spots["hall"], WH)))
person("miyuki_neko", "Miyuki Neko", *spots["martial_c"], "The Thunder Cat of the Rift Guild", WH, "female", 26, "long", "#f4f0e8", "custom", "dagger", "#f4f0e8", "#d8b040", "#c89468", "beastfolk", "angular", "smirk", body="lean", iris="#d8a02a",
       costume=cos("tunic", "long", "mini", "stockings", "short", ["armlets"], top="#f4f0e8", sleeves="#f4f0e8", skirt="#e8d890", legs="#d8b040", boots="#c8a840", trim="#d8b040"), bio="Catfolk lightning ninja (tan skin, long white hair, golden eyes, ivory and gold)",
       sched=sc((6, 10, *spots["martial_c"], WH), (10, 14, *spots["market"], WH), (14, 17, *spots["martial_a"], WH), (17, 6, *spots["porch"], WH)))
person("shio_pinku", "Shio Pinku", *spots["magic"], "The Rose Magister of the Rift Guild", WH, "female", 24, "long", "#f0a0c0", "custom", "staff", "#f4f0f8", "#7a4aa8", "#f0d8c0", "human", "soft", "smile", body="lean", iris="#a858b8",
       costume=cos("robe", "long", "long", "none", "short", ["obi"], top="#f4f0f8", sleeves="#f4f0f8", skirt="#7a4aa8", boots="#d8b040", cloak="#7a4aa8", trim="#d8b040"), bio="Battle mage loyal to Prince Henri (long pink hair; white, purple and gold)",
       sched=sc((6, 12, *spots["magic"], WH), (12, 13, *spots["emb"], WH), (13, 18, *spots["magic_b"], WH), (18, 6, *spots["emb"], WH)))
person("fani_juhoshu", "Fani Juhoshu", *spots["range_a"], "The Golden Gunner of the Rift Guild", WH, "female", 29, "sideponytail", "#7a1a2a", "custom", "none", "#1a1418", "#d8b040", "#e0b898", "human", "angular", "confident", body="athletic", iris="#7a3a1a",
       costume=cos("tunic", "short", "mini", "stockings", "short", ["pauldron", "bracers"], top="#1a1418", sleeves="#1a1418", skirt="#d8b040", legs="#1a1418", boots="#1a1418", trim="#d8b040"), bio="Armored gunner (burgundy hair; gold and black armor), independent",
       sched=sc((6, 11, *spots["range_a"], WH), (11, 14, *spots["market"], WH), (14, 18, *spots["range_b"], WH), (18, 6, *spots["land"], WH)))
person("dina_mitsuri", "Dina Mitsuri", *spots["martial_b"], "The Iron Fist of the Rift Guild", WH, "female", 27, "longpart", "#14141a", "custom", "none", "#2a5aa8", "#c8ccd8", "#e0b898", "human", "soft", "calm", body="athletic", iris="#2a2a3a",
       costume=cos("tunic", "short", "mini", "stockings", "short", ["pauldron", "bracers"], top="#2a5aa8", sleeves="#2a5aa8", skirt="#1a2a5a", legs="#2a3a6a", boots="#1a2a5a", trim="#c8ccd8"), bio="Heavy unarmed fighter (black hair, blue combat armor; shy and formidable)",
       sched=sc((6, 12, *spots["martial_b"], WH), (12, 14, *spots["hall2"], WH), (14, 18, *spots["martial_c"], WH), (18, 6, *spots["porch"], WH)))
person("cam_pike", "Cam Pike", spots["martial_b"][0] + 4, spots["martial_b"][1], "The Emerald Healer of the Rift Guild", WH, "female", 25, "waves", "#4ac880", "custom", "wand", "#f4f0f8", "#7a4aa8", "#f0d8c0", "human", "soft", "smile", body="lean", iris="#3a8a5a",
       costume=cos("robe", "long", "long", "none", "short", ["obi"], top="#f4f0f8", sleeves="#7a4aa8", skirt="#7a4aa8", boots="#f4f0f8", trim="#c8a8e0"), bio="Healer and support mage (green hair; purple and white healer uniform), loyal to Dina",
       sched=sc((6, 12, spots["martial_b"][0] + 4, spots["martial_b"][1], WH), (12, 14, *spots["hall2"], WH), (14, 18, spots["martial_c"][0] + 4, spots["martial_c"][1], WH), (18, 6, spots["porch"][0] + 1, spots["porch"][1], WH)))
person("jin_matchwell", "Jin Matchwell", D["registry"][0] - 3, D["registry"][1], "Keeper of the Rift Trials and official battle registrar", WH, "male", 49, "swept", "#6a5a4a", "formal_scholar", "scroll", "#5a4a3a", "#d8b040", "#d8a878", "human", "mature", "calm", body="lean", iris="#3a2418", headwear="glasses")
person("gareth_goldshore", "Gareth Goldshore", EM[0] + 2, EM[1] + 1, "Representative of Zelt on Mori", WH, "male", 45, "swept", "#2a2018", "formal_tabard", "scroll", "#b8892a", "#7a1a2a", "#d8a878", "human", "mature", "smirk", body="lean", iris="#3a2418")
person("brin_aldermark", "Captain Brin Aldermark", D["barracks"][0] - 3, D["barracks"][1], "Captain of Zelt's garrison on Mori", WH, "male", 38, "buzz", "#3a2a1a", "armor", "sword", "#b8892a", "#7a1a2a", "#c89468", "human", "angular", "calm", body="athletic", iris="#3a2418")
person("selma_coinwell", "Selma Coinwell", D["coinwell"][0] + 2, D["coinwell"][1] + 1, "Moneylender of Mori's south shore", WH, "female", 52, "buns", "#a8a8ac", "coat", "satchel", "#5a6a3a", "#d8b040", "#e0b898", "human", "mature", "smirk", body="lean", iris="#3a2418")
person("daro_eastwind", "Daro Eastwind", D["eastwind"][0] - 2, D["eastwind"][1] + 1, "Shipping merchant of Mori's south shore", WH, "male", 43, "waves", "#5a3a22", "coat", "satchel", "#7a5a3a", "#e8d8a0", "#c89468", "human", "mature", "smile", body="lean", iris="#3a2418")
person("pell_marrow", "Pell Marrow", EM[0] - 3, EM[1] + 1, "Zelt garrison sentry", WH, "male", 26, "buzz", "#6a4a2a", "armor", "spear", "#b8892a", "#7a1a2a", "#d8a878", "human", "angular", "calm", body="athletic", iris="#3a2418")
person("tavi_rook", "Tavi Rook", D["barracks"][0] + 3, D["barracks"][1] + 1, "Zelt garrison sentry", WH, "female", 24, "bob", "#3a2a1a", "armor", "spear", "#b8892a", "#7a1a2a", "#e0b898", "human", "soft", "smile", body="lean", iris="#3a2418")
for n in NJ["npcs"]:
    if n["id"] in LINES:
        for s in n.get("sched", []): rows[s["y"]][s["x"]] in ".,:n" or (_ for _ in ()).throw(AssertionError((n["id"], s)))
# ---- 3. signs: banners, the range, the yards, the landing and the open battle ground
S = [("sign_rift_banner", EM[0] + 1, EM[1] + 1, "Zelt banner", ["A tall pole with a gold lion on crimson. Two more stand at the barracks and at the landing. They are new, and very straight.", "A smaller notice beneath: By order of the Representative. Flags will remain in place."]),
     ("sign_rift_range", SR[0] + 4, SR[1] - 1, "The shooting range", ["A row of straw targets on posts, ringed in red paint. Most of the red is missing from the center.", "A tally board: F.J. 412. Everyone else, a polite 180."]),
     ("sign_rift_martial", RGY[0] + 4, RGY[1] - 1, "The martial yard", ["A bare dirt yard with a cracked training post, a rack of wooden swords and a bench worn smooth. The nearest post has a fist-shaped dent.", "Someone has pinned a card to the bench: Please stop breaking the posts. Quartermaster."]),
     ("sign_rift_magic", MG[0] + 3, MG[1] - 1, "The magic courtyard", ["A circle of scorched stones with a ring of chalk runes. The grass is brown in a perfect circle, and green again exactly one stride beyond.", "A scratched warning on a stone: Do not stand behind the one who is casting."]),
     ("sign_rift_courtyard", DC[0] + 2, DC[1] - 1, "The duel courtyard", ["A square of packed earth with painted lines and six small brass plates set into the border, one for each Guardian.", "A rule is painted by the entrance: One against one. No followers. No tricks. Ledger final."]),
     ("sign_rift_landing", 268, 438, "The southern landing", ["A short timber pier and a small boat on the sand. A new Zelt customs board reads: All cargo to be declared. All passengers to be recorded.", "Somebody has scratched a small cat's face next to the word recorded."]),
     ("sign_rift_battle", 228, 436, "The open ground", ["A wide, flat field of short grass, empty except for rope markers and a wind-torn banner. A sign says only: RESERVED. Nobody here is practicing.", "It is large enough for a small army, and it looks as if somebody planned it that way."]),
     ("sign_rift_market", 266, 423, "The merchant settlement", ["A small row of stalls and two shops: the Eastwind Shipping Office and the Coinwell Exchange. A chalk board lists ferry times to Mori Harbor and the price of a day's customs stamp.", "The prices are in Zelt gold. Silver is accepted, at a rate."])]
PJ["signs"] = [s for s in PJ["signs"] if s["id"] not in {x[0] for x in S} and s["id"] != "sign_rift_stakes"] + [{"id": a, "x": x, "y": y, "title": t, "lines": l} for a, x, y, t, l in S]
# ---- 4. map markers, the Town Map, and the record
upsert(WJ["places"], {"id": "rift_hall_grounds", "name": "The Rift Guild", "rect": [264, 419, 291, 439]}); p = WJ["places"].pop(next(i for i, q in enumerate(WJ["places"]) if q["id"] == "rift_hall_grounds")); WJ["places"].insert(0, p)
if not any(m["id"] == "rift_hall_grounds" for m in MJ["markers"]): MJ["markers"].append({"id": "rift_hall_grounds", "icon": "star", "kind": "town", "major": True})
if "rift_hall_grounds" not in MP["towns"]: MP["towns"].append("rift_hall_grounds")
RG["stage"] = 1; RG["built"] = {"v0.46.31": ["rift_guild_hall", "zelt_embassy", "rift_barracks", "eastwind_shipping", "coinwell_exchange", "rift_registry"]}; RG["people"] = ["sakura_kikka", "miyuki_neko", "shio_pinku", "fani_juhoshu", "dina_mitsuri", "cam_pike", "jin_matchwell"]
RG["spots"] = spots; RG["membership"] = "none (the player can not formally join the Rift Guild)"
WJ["rows"] = ["".join(r) for r in rows]
save("data/world.json", WJ); save("data/platinum.json", PJ); save("data/npcs.json", NJ); save("data/worldmap.json", MJ); save("data/riftguild.json", RG); save("data/maps.json", MP)
txt = (R / "data/sprites.json").read_text(); a_ = txt.index('\n "people": '); b_ = txt.index('\n "mobs": ')
(R / "data/sprites.json").write_text(txt[:a_] + '\n "people": ' + json.dumps(SP["people"], indent=1, ensure_ascii=False).replace("\n", "\n ") + "," + txt[b_:])
(R / "docs/lore/characters.json").write_text(json.dumps(CJ, indent=1, ensure_ascii=False) + "\n")
print("rift guild built")
