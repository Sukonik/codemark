#!/usr/bin/env python3
"""v0.46.23 Reserved Lands (DRAFT). Run AFTER build_rune_guild.py. Idempotent.
Land first, buildings later (the Rune Guild approach):
- Southern Mori: about 990 land tiles for the Rift Guild grounds (data/riftguild.json holds every planned footprint on one set of coordinates). Natural grass, a road from the Silkwood crossroads, a plain signboard. Nothing else is built.
- Central Territories: three reserved sites for House Ivycourt (Ivycourt Manor, near Silverbrook), House Goldleaf (Goldleaf Estate, near Goldwick) and the disputed estate between them (data/k10houses.json).
- Siara Amberglow is identified as a Dark Elf in her role, bio and follower card; Cana Ivycourt becomes a Baroness; Pri Goldleaf is an estate owner.
Names are Nate's and Ari's. Lore is DRAFT. Player text: no em dashes."""
import json, pathlib, random
R = pathlib.Path(__file__).resolve().parent.parent
load = lambda p: json.loads((R / p).read_text()); save = lambda p, o, ind=1: (R / p).write_text(json.dumps(o, indent=ind, ensure_ascii=False) + "\n")
def upsert(lst, o, key="id"):
    for i, x in enumerate(lst):
        if x.get(key) == o[key]: lst[i] = o; return
    lst.append(o)
WJ = load("data/world.json"); PJ = load("data/platinum.json"); NJ = load("data/npcs.json"); FJ = load("data/followers.json"); K = load("data/k10.json"); CJ = load("docs/lore/characters.json")
rows = [list(r) for r in WJ["rows"]]; rng = random.Random(4723)
TREES = set(WJ["treeChars"]); NPC = lambda i: next(n for n in NJ["npcs"] if n["id"] == i)
pts = [(s["x"], s["y"]) for s in PJ["signs"] if not s["id"].startswith("sign_rift_")] + [(n["x"], n["y"]) for n in NJ["npcs"]] + [(r_["x"], r_["y"]) for n in NJ["npcs"] for r_ in [n.get("relocate")] if r_]
DECOR = "cZ\u03c8\u0192\u0292"
# ---- 1. Southern Mori: the Rift Guild grounds
EAST = [264, 419, 291, 431]; STRIP = [214, 432, 291, 439]; ROAD = [276, 419, 277, 431]; CORRIDOR = [275, 419, 278, 439]
# anyone who stood on the reserved ground steps north of the road (Asa Vatwright, the dyer's helper)
dye = next(b for b in WJ["buildings"] if b["id"] == "mb_dye")
for n in NJ["npcs"]:
    if EAST[0] <= n["x"] <= EAST[2] and EAST[1] <= n["y"] <= EAST[3]:
        c = [(abs(x - dye["door"][0] - 3) + abs(y - dye["door"][1]), x, y) for y in range(408, 418) for x in range(262, 280) if rows[y][x] in ".," and all(abs(x - q["x"]) + abs(y - q["y"]) >= 3 for q in NJ["npcs"] if q is not n) and all(abs(x - b["door"][0]) + abs(y - b["door"][1]) >= 3 for b in WJ["buildings"])]
        n["x"], n["y"] = min(c)[1:]
pts = [(s["x"], s["y"]) for s in PJ["signs"] if not s["id"].startswith("sign_rift_")] + [(n["x"], n["y"]) for n in NJ["npcs"]] + [(r_["x"], r_["y"]) for n in NJ["npcs"] for r_ in [n.get("relocate")] if r_]
mask = {(x, y) for (x0, y0, x1, y1) in (EAST, STRIP) for y in range(y0, y1 + 1) for x in range(x0, x1 + 1)}
assert 900 <= len(mask) <= 1200, len(mask)
for (x, y) in mask:
    assert not any(abs(px - x) == 0 and py == y for px, py in pts), ("something stands on the reserve", x, y)
    assert rows[y][x] in "~n.,:" or rows[y][x] in TREES or rows[y][x] in DECOR, (x, y, rows[y][x])
    assert rows[y][x] not in "P=H", (x, y)
for (x, y) in mask: rows[y][x] = "."
for (x, y) in mask:
    if any(rows[y + dy][x + dx] == "~" and (x + dx, y + dy) not in mask for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))): rows[y][x] = "n"
for y in range(ROAD[1], ROAD[3] + 1):
    for x in range(ROAD[0], ROAD[2] + 1): rows[y][x] = ":"
# the existing road at y 418 meets the new spine
assert all(rows[418][x] == ":" for x in (276, 277)), "the Silkwood road is where the spine starts"
PLAN = {   # planned footprints x0,y0,x1,y1 (tiles). One identity, one set of coordinates for every later stage.
    "hall": [280, 420, 289, 425], "zelt_embassy": [281, 427, 288, 431], "merchant_settlement": [265, 420, 273, 424], "barracks": [265, 426, 272, 430],
    "duel_courtyard": [280, 433, 291, 439], "shooting_range": [264, 433, 274, 436], "martial_yard": [251, 433, 262, 438], "magic_yard": [237, 433, 249, 438],
    "southern_landing": [264, 438, 273, 439], "open_battle_ground": [214, 432, 235, 439]}
for k, (x0, y0, x1, y1) in PLAN.items():
    for y in range(y0, y1 + 1):
        for x in range(x0, x1 + 1): assert (x, y) in mask and not (CORRIDOR[0] <= x <= CORRIDOR[2]), (k, x, y)
decor = []
for k, (x0, y0, x1, y1) in PLAN.items():
    if k == "southern_landing": continue
    for y in range(y0, y1 + 1):
        for x in range(x0, x1 + 1):
            if rows[y][x] == "." and rng.random() < 0.03 and (x, y) not in {(a, b) for a, b, c in decor}: ch = rng.choice(DECOR); rows[y][x] = ch; decor.append([x, y, ch])
LAND = sum(1 for (x, y) in mask if rows[y][x] != "~")
def put(sid, x, y, **kw): upsert(PJ["signs"], {"id": sid, "x": x, "y": y, **kw})
put("sign_rift_stakes", 274, 421, title="Surveyors' stakes", lines=["Painted stakes and rope mark out a wide green shore south of the Silkwood road. A weathered board is nailed to the nearest stake: LAND HELD IN RESERVE. Enquire at Mori Harbor.", "Nobody has built here yet. The grass is thick, the sea is close, and the whole shoreline is open to the south."])
for p in ({"id": "rift_shore", "name": "Mori South Shore", "rect": [263, 419, 293, 441]}, {"id": "rift_shore_west", "name": "Mori South Shore", "rect": [212, 432, 262, 441]}):
    upsert(WJ["places"], p); pp = WJ["places"].pop(next(i for i, q in enumerate(WJ["places"]) if q["id"] == p["id"])); WJ["places"].insert(next(i for i, q in enumerate(WJ["places"]) if q["id"] in ("silkwood", "moonbell")), pp)
save("data/riftguild.json", {"_note": "v0.46.23 (DRAFT). Land reserved for the Rift Guild on southern Mori Island. Nothing is built here yet: the Rift Guild Hall, the Zelt Embassy, the training grounds, the barracks, the merchant settlement, the duel courtyard and the occupation battle ground are all planned on these coordinates (x0,y0,x1,y1 tiles). The ferry, the Rune Guild meadow, the lantern trail and the watchtower are untouched. The lane gate (y 442 to 443) is two rows of water away.",
    "id": "rift", "name": "The Rift Guild", "stage": 0, "land": LAND, "areas": {"east": EAST, "strip": STRIP}, "entryRoad": ROAD, "futureRoadCorridor": CORRIDOR, "plan": PLAN, "decor": decor,
    "challenges": 6, "bonusChallenge": "dina_and_cam", "registrar": "jin_matchwell", "occupation": "inevitable", "keeps": ["mb_pier", "rune_guild", "lantern trail", "mori_watchtower"]})
# ---- 2. Central Territories: Ivycourt, Goldleaf and the disputed estate (reserved sites, nothing built)
def clear_ok(x0, y0, x1, y1):
    return all(rows[y][x] in ".," or rows[y][x] in TREES for y in range(y0 - 1, y1 + 2) for x in range(x0 - 1, x1 + 2)) and not any(x0 - 1 <= px <= x1 + 1 and y0 - 1 <= py <= y1 + 1 for px, py in pts)
SITES = {"goldleaf_estate": [544, 801, 571, 820], "ivycourt_manor": [655, 807, 682, 826], "disputed_estate": [599, 807, 626, 826]}
BLD = WJ["buildings"]
for k, (x0, y0, x1, y1) in SITES.items():
    assert clear_ok(x0, y0, x1, y1), k
    assert not any(not (x1 < b["x"] - 3 or x0 > b["x"] + b["w"] + 2 or y1 < b["y"] - 3 or y0 > b["y"] + b["h"] + 2) for b in BLD), k
    for y in range(y0, y1 + 1):
        for x in range(x0, x1 + 1):
            if rows[y][x] in TREES: rows[y][x] = "."
    for y in range(y0, y1 + 1):
        for x in range(x0, x1 + 1):
            if rows[y][x] == "." and rng.random() < 0.02: rows[y][x] = rng.choice(DECOR)
save("data/k10houses.json", {"_note": "v0.46.23 (DRAFT). The rival houses of the Central Territories. Sites are reserved ground only: nothing is built, no road, shop or quest object stands inside a footprint. Planned contents are listed so later builds use the same ground.",
    "houses": [{"id": "ivycourt", "name": "House Ivycourt", "identity": "Established aristocracy and diplomacy", "settlement": "silverbrook", "members": ["cana_ivycourt", "romina_ivycourt"], "seat": "ivycourt_manor"},
               {"id": "goldleaf", "name": "House Goldleaf", "identity": "Rising commercial wealth and earned prestige", "settlement": "goldwick", "members": ["pri_goldleaf", "ona_goldleaf"], "seat": "goldleaf_estate"}],
    "sites": [{"id": "ivycourt_manor", "name": "Ivycourt Manor", "near": "silverbrook", "rect": SITES["ivycourt_manor"], "plan": "Formal gardens, a manor house, servants' quarters, private guards and a small council chamber."},
              {"id": "goldleaf_estate", "name": "Goldleaf Estate", "near": "goldwick", "rect": SITES["goldleaf_estate"], "plan": "Orchards, warehouses, merchant stalls and Ona's private training courtyard."},
              {"id": "disputed_estate", "name": "The Disputed Estate", "near": "between", "rect": SITES["disputed_estate"], "plan": "Fertile farmland, a small vineyard, a freshwater pond, a strategic trade road and space for future estate construction."}]})
# ---- 3. people: Siara is a Dark Elf in every player-facing place; Cana is a Baroness; Pri owns estates
sia = NPC("sia_ambergale"); sia["role"] = "The Amber Archer of the Rune Guild, a Dark Elf ranger"; sia["species"] = "Dark Elf"; sia["bio"] = "Dark Elf ranger and archer of the Rune Guild, with the Ambermoon Bow. PROPOSED character, DRAFT lines."
f = next(x for x in FJ["followers"] if x["id"] == "sia_ambergale"); f["roleLabel"] = "Dark Elf amber archer"; f["species"] = "Dark Elf"
cana = NPC("cana_ivycourt"); cana["role"] = "Baroness of House Ivycourt and noble diplomat of the Markmel court"; cana["bio"] = "Baroness of House Ivycourt, landowner and noble diplomat who keeps her ties to the Markmel court. PROPOSED character, DRAFT lines."
pri = NPC("pri_goldleaf"); pri["role"] = "Orchard merchant, entrepreneur and estate owner of House Goldleaf"; pri["bio"] = "Merchant of House Goldleaf, owner of orchards and estates near Goldwick. PROPOSED character, DRAFT lines."
for g in CJ["people"].values():
    for c in g:
        if c["name"] == "Siara Amberglow": c["who"] = "The Amber Archer of the Rune Guild, a Dark Elf ranger."
        if c["name"] == "Cana Ivycourt": c["who"] = "Baroness of House Ivycourt and noble diplomat of the Markmel court."
        if c["name"] == "Pri Goldleaf": c["who"] = "Merchant of House Goldleaf, orchard owner and entrepreneur."
next(g for g in WJ["gates"] if g["id"] == "k10_lane_gate")["back"] = [252, 441]   # boats turned back at the chain now wait one row north of it, in the open water south of the new shore
WJ["rows"] = ["".join(r) for r in rows]
save("data/world.json", WJ); save("data/npcs.json", NJ); save("data/followers.json", FJ); save("data/platinum.json", PJ)
(R / "docs/lore/characters.json").write_text(json.dumps(CJ, indent=1, ensure_ascii=False) + "\n")
print("reserves built:", LAND, "land tiles on southern Mori;", len(decor), "decor;", SITES)
