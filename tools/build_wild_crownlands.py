#!/usr/bin/env python3
"""v0.46.34 The Wild Crownlands (DRAFT). Run AFTER build_mori_liberation.py. Idempotent.
The open Central Territories get wildlife, slime and giant frog families, five Alpha Beasts (super tier, days between respawns, a trophy each), six ruins with chests (Rune Guild ruin finds) and Rune Guild recovery and hunting contracts.
Reuses the hunting, fauna, enemy, chest and Ruin Recovery Office systems; no new art engine. Lore is DRAFT. Player text: no em dashes."""
import json, pathlib, copy, sys, random
R = pathlib.Path(__file__).resolve().parent.parent
load = lambda p: json.loads((R / p).read_text()); save = lambda p, o, ind=1: (R / p).write_text(json.dumps(o, indent=ind, ensure_ascii=False) + "\n")
def upsert(lst, o, key="id"):
    for i, x in enumerate(lst):
        if x.get(key) == o[key]: lst[i] = o; return
    lst.append(o)
WJ = load("data/world.json"); IJ = load("data/items.json"); PJ = load("data/platinum.json"); MJ = load("data/worldmap.json"); RU = load("data/ruins.json"); SP = load("data/sprites.json"); NJ = load("data/npcs.json"); CR = load("data/crest.json")
rows = [list(r) for r in WJ["rows"]]; TREES = set(WJ["treeChars"]); rng = random.Random(4634)
for s_ in RU.get("sites", []):   # undo a previous run's clearing and rubble first, so a rerun picks the same ground
    for x_, y_, c_ in reversed(s_["orig"]): rows[y_][x_] = c_
WJ["places"] = [p for p in WJ["places"] if not p["id"].startswith("cl_")]; WJ["chests"] = [c for c in WJ["chests"] if not c["id"].startswith("ch_cl_")]; PJ["signs"] = [s for s in PJ["signs"] if not s["id"].startswith("sign_cl_")]
PL = {p["id"]: p for p in WJ["places"]}
solid = lambda x, y: any(b["x"] - 1 <= x <= b["x"] + b["w"] and b["y"] - 1 <= y <= b["y"] + b["h"] for b in WJ["buildings"])
def town(x, y):   # the same rule as the game: the first place that holds the tile decides
    for p in WJ["places"]:
        r = p["rect"]
        if r[0] <= x <= r[2] and r[1] <= y <= r[3]: return not p.get("wild") and not any(a <= x <= c and b <= y <= d for a, b, c, d in p.get("wildRects", []))
    return False
def grass_rect(zone, w, h, taken, frac=0.9, tries=6000, dry=False):
    if zone in ('silverwood', 'amber_marshes'): frac = min(frac, 0.3)   # forest and marsh are patchy
    x0, y0, x1, y1 = PL[zone]["rect"]
    for _ in range(tries):
        x = rng.randint(x0 + 2, x1 - w - 2); y = rng.randint(y0 + 2, y1 - h - 2)
        if any(abs(x - tx) < w + 4 and abs(y - ty) < h + 4 for tx, ty in taken): continue
        cells = [(i, j) for j in range(y, y + h) for i in range(x, x + w)]
        if dry and any(rows[j][i] == "~" for j in range(y - 4, y + h + 4) for i in range(x - 4, x + w + 4)): continue
        if all(not town(i, j) and not solid(i, j) for i, j in cells) and sum(rows[j][i] in ".,c" for i, j in cells) >= frac * w * h: taken.append((x, y)); return [x, y, x + w - 1, y + h - 1]
    raise SystemExit(("no ground", zone))
taken = []
# ---- 1. items: frog hides and legs, golden gel, five trophies
def item(iid, nm, value, color, cat, blurb, icon=None):
    o = {"id": iid, "name": nm, "value": value, "color": color, "cat": cat, "blurb": blurb + " DRAFT."}
    if icon: o["icon"] = icon
    upsert(IJ["items"], o)
item("giant_frog_hide", "Giant frog hide", 22, "#6a8a4a", "material", "Thick, damp skin from a Crownlands giant frog. Rune Guild surveyors use it for map cases.")
item("giant_frog_leg", "Giant frog leg", 12, "#d8b88a", "meat", "A plump leg. Better fried than described.", "steak")
item("golden_gel", "Golden gel", 45, "#e8c840", "material", "The gel of a rare golden slime. It never quite sets.", "gem")
TROPHY = [("alpha_trophy_wolf", "Greyfang's pelt", 220, "#9aa0a8"), ("alpha_trophy_boar", "Tuskbreaker's tusk", 200, "#e8e0c8"), ("alpha_trophy_bear", "Ironpaw's claw", 260, "#4a3a2a"), ("alpha_trophy_frog", "Bellowgrand's crest", 180, "#5a9a5a"), ("alpha_trophy_slime", "The King Slime's crown gel", 240, "#6ad88a")]
for iid, nm, v, col in TROPHY: item(iid, nm, v, col, "trophy", f"A hunter's trophy: {nm.split(chr(39))[0]}, an Alpha Beast of the Crownlands.")
# ---- 2. enemies and art
E_ = IJ["enemies"]; M = SP["mobs"]
MSEED = {k: 7784000 + i for i, k in enumerate(("meadow_slime", "marsh_slime", "golden_slime", "giant_frog", "marsh_giant_frog", "alpha_wolf", "alpha_boar", "alpha_bear", "alpha_frog", "alpha_slime"))}
def enemy(eid, nm, like, hp, dmg, spd, xp, extra=None, sprite=None):
    base = copy.deepcopy(E_[like]); base.pop("jungle", None); base.pop("howl", None); base.pop("lunge", None)
    E_[eid] = {**base, "name": nm, "hp": hp, "damage": dmg, "speed": spd, "xp": xp, **(extra or {})}
    if sprite: E_[eid]["sprite"] = sprite
    if sprite == "lantern_frog": E_[eid]["sprite"] = eid   # frogs draw themselves from their own art key (js/desertart.js)
    src = M[sprite or like] if (sprite or like) in M else M[like]; m = copy.deepcopy(src)
    if "recipe" in m:
        m["recipe"].update(name=nm, seed=MSEED[eid])
        if eid == "golden_slime": m["recipe"].update(primary="#e8c840", accent="#fff0a0", shade="#8a6a1a")
        if eid == "marsh_slime": m["recipe"].update(primary="#5a8a5a", accent="#b8d890", shade="#2a4a3a")
        if eid == "alpha_slime": m["recipe"].update(primary="#3ac870", accent="#f0e070", shade="#1a6a3a")
        if eid.startswith("alpha") and "power" in m["recipe"]: m["recipe"].update(power=100, detail=100)
    if eid.startswith("alpha") and "size" in m: m["size"] = round(m["size"] * 1.3)
    if "art" in m: m = {"art": eid, "size": 46 if eid.startswith("alpha") else 34, "px": 96, "face": m.get("face", -1)}   # the frogs: art-keyed creatures
    M[eid] = m
enemy("meadow_slime", "Meadow Slime", "slime", 9, 2, 38, 20, {"drop": "gel", "dropChance": 0.7})
enemy("marsh_slime", "Marsh Slime", "slime", 16, 3, 36, 34, {"drop": "gel", "dropChance": 0.8, "tier": "common"})
enemy("golden_slime", "Golden Slime", "slime", 20, 2, 60, 90, {"drop": "golden_gel", "dropChance": 0.9, "tier": "common"})
enemy("giant_frog", "Giant Frog", "lantern_frog", 30, 4, 58, 56, {"drop": "giant_frog_leg", "dropChance": 0.7, "tier": "common", "aggro": 170}, "lantern_frog")
enemy("marsh_giant_frog", "Marsh Giant Frog", "lantern_frog", 46, 5, 54, 78, {"drop": "giant_frog_hide", "dropChance": 0.7, "tier": "common", "aggro": 200}, "lantern_frog")
AL = lambda tid, flag: {"tier": "super", "big": True, "aggro": 260, "respawnDays": 4, "tactics": "territorial", "alpha": True, "drop": tid, "dropChance": 1.0, "onKill": {"flags": [flag], "toast": "An Alpha Beast falls. The Crownlands remember.", "tally": {"key": "alpha", "n": 5, "flag": "alphasAll", "label": "Alpha Beasts"}}}
enemy("alpha_wolf", "Greyfang, Alpha Wolf", "dire_wolf", 150, 7, 70, 420, AL("alpha_trophy_wolf", "alphaWolfDown"), "dire_wolf")
enemy("alpha_boar", "Tuskbreaker, Alpha Boar", "wild_boar", 190, 8, 54, 440, AL("alpha_trophy_boar", "alphaBoarDown"), "wild_boar")
enemy("alpha_bear", "Ironpaw, Alpha Bear", "black_bear", 260, 9, 50, 520, AL("alpha_trophy_bear", "alphaBearDown"), "black_bear")
enemy("alpha_frog", "Bellowgrand, Alpha Bullfrog", "lantern_frog", 170, 7, 62, 400, AL("alpha_trophy_frog", "alphaFrogDown"), "lantern_frog")
enemy("alpha_slime", "The King Slime", "slime", 210, 6, 44, 430, AL("alpha_trophy_slime", "alphaSlimeDown"), "slime")
for k in ("alpha_wolf", "alpha_boar", "alpha_bear", "alpha_frog", "alpha_slime"):
    E_[k].pop("lunge", None)
# ---- 3. spawns in the wild lands of the Central Territories
Z = {z: PL[z]["rect"] for z in ("west_grasslands", "verdant_plains", "east_plains", "silverwood", "amber_marshes", "south_frontier")}
SPAWNS = []
def spawn(enemy_, zone, mx, note, hours=(0, 24), size=(14, 9)):
    r = grass_rect(zone, size[0], size[1], [], 0.7); SPAWNS.append({"enemy": enemy_, "rect": r, "max": mx, "hours": list(hours), "roam": 6, "note": "cl " + note}); return r
spawn("meadow_slime", "west_grasslands", 5, "meadow slimes"); spawn("meadow_slime", "verdant_plains", 4, "plains slimes"); spawn("marsh_slime", "amber_marshes", 5, "marsh slimes"); spawn("golden_slime", "east_plains", 1, "golden slime", (9, 17))
spawn("giant_frog", "south_frontier", 3, "giant frogs"); spawn("marsh_giant_frog", "amber_marshes", 3, "marsh giant frogs"); spawn("giant_frog", "west_grasslands", 2, "pond frogs")
spawn("alpha_wolf", "east_plains", 1, "alpha wolf", (17, 7), (16, 10)); spawn("alpha_boar", "silverwood", 1, "alpha boar", (0, 24), (14, 10)); spawn("alpha_bear", "south_frontier", 1, "alpha bear", (0, 24), (14, 10)); spawn("alpha_frog", "amber_marshes", 1, "alpha bullfrog", (0, 24), (12, 9)); spawn("alpha_slime", "west_grasslands", 1, "king slime", (0, 24), (14, 10))
WJ["spawns"] = [s for s in WJ["spawns"] if not (s.get("note") or "").startswith("cl ")] + SPAWNS
# ---- 4. wildlife: deer, rabbits, foxes, boar, and rare game with their own days
FA = []
def fauna(zone, animal, mx, rare=None, size=(16, 9)):
    r = grass_rect(zone, size[0], size[1], [], 0.8); f = {"zone": "cl_" + zone + "_" + animal, "animal": animal, "rect": r, "max": mx}
    if rare is not None: f["rare"] = rare
    FA.append(f)
for z, a, mx in (("west_grasslands", "deer", 4), ("west_grasslands", "rabbit", 5), ("verdant_plains", "deer", 3), ("verdant_plains", "fox", 2), ("east_plains", "deer", 4), ("east_plains", "rabbit", 4), ("silverwood", "deer", 3), ("silverwood", "mountain_boar", 2), ("silverwood", "fox", 2), ("south_frontier", "fox", 2), ("amber_marshes", "rabbit", 3)): fauna(z, a, mx)
fauna("silverwood", "white_stag", 1, 0.35, (14, 9)); fauna("east_plains", "golden_hare", 1, 0.35, (14, 9)); fauna("amber_marshes", "silver_fox", 1, 0.3, (12, 8))
WJ["fauna"] = [f for f in WJ["fauna"] if not f.get("zone", "").startswith("cl_")] + FA
# ---- 5. six ruins: rubble, a plaque with a scrap of history and two chests each (ruin finds come from chests for Rune Guild members)
RUINS = [("cl_watchtower", "The Fallen Watchtower", "west_grasslands", "A tower base stands in the grass, a ring of fallen blocks around it. A carved plaque, half buried: GREENFORD WATCH, BUILT IN THE YEAR OF THE LONG PEACE. The peace did not last as long as the stone.", "Somebody has scratched a small spiral on the lowest block. A mapmaker's mark, or a child's."),
         ("cl_chapel", "The Sunken Chapel", "amber_marshes", "A chapel roof rises from the marsh like the back of a sleeping animal. The bell is gone. The door is not.", "The names of a dozen baronial families are cut into the lintel. Two of them have been chiseled out."),
         ("cl_milestones", "The King's Road Milestones", "east_plains", "A line of broken milestones leading nowhere, each carved with a distance to a city that is no longer named on the maps.", "The last stone says only: HOME, 40. The number has been rubbed smooth by hands."),
         ("cl_halls", "The Halls of the Hollow Crown", "silverwood", "Pillars without a roof, standing in a ring of silver birches. A crown is carved over the missing door, with its center cut away.", "A scholar has pinned a note to a pillar: Rune Guild survey markers will be placed here. Please do not take the stones. They are heavier than they look."),
         ("cl_altar", "The Harvest Altar", "south_frontier", "A stone table, scattered with dried corn and ribbons that someone renews every year. Nobody admits to it.", "Carved on the side: To the fields that fed the kings. The fields are still fed. The kings are not here to say thanks."),
         ("cl_barrow", "The Barrow of the First Baron", "verdant_plains", "A grassy mound with a low stone door, carved with a crest of ivy and a gold ring. The door is bricked up. Fresh flowers lie in front of it.", "A small iron plate: HERE LIES THE FIRST OF THE HOUSES. LET THEM ARGUE ABOVE, AND REST BELOW.")]
CH = [c for c in WJ["chests"] if not c["id"].startswith("ch_cl_")]
newplaces = []; SITES = []
for rid, nm, zone, l1, l2 in RUINS:
    r = grass_rect(zone, 8, 7, taken, 0.85, dry=(zone != 'amber_marshes')); cx, cy = (r[0] + r[2]) // 2, (r[1] + r[3]) // 2
    orig = []; setc = lambda x, y, c: (orig.append([x, y, rows[y][x]]), rows[y].__setitem__(x, c))
    for yy in range(cy - 3, cy + 4):            # a small clearing (the Halls and the Barrow stand in forest)
        for xx in range(cx - 4, cx + 5):
            if rows[yy][xx] != "." and not town(xx, yy) and not solid(xx, yy) and rows[yy][xx] not in "~:P": setc(xx, yy, ".")
    for (dx, dy) in ((-3, -2), (-2, -2), (3, -2), (-3, 2), (3, 2), (2, 2), (-3, 0), (3, 0)): setc(cx + dx, cy + dy, "H")
    sign = (cx, cy + 1); ch1 = (cx - 1, cy - 1); ch2 = (cx + 1, cy - 1)
    for (x_, y_) in (sign, ch1, ch2):
        if rows[y_][x_] != ".": setc(x_, y_, ".")
    SITES.append({"id": rid, "rect": r, "orig": orig})
    CH += [{"id": f"ch_{rid}_1", "x": ch1[0], "y": ch1[1]}, {"id": f"ch_{rid}_2", "x": ch2[0], "y": ch2[1]}]
    upsert(PJ["signs"], {"id": "sign_" + rid, "x": sign[0], "y": sign[1], "title": nm, "lines": [l1, l2]})
    upsert(WJ["places"], {"id": rid, "name": nm, "rect": [r[0], r[1], r[2], r[3]], "wild": True}); newplaces.append(rid)
    if not any(m["id"] == rid for m in MJ["markers"]): MJ["markers"].append({"id": rid, "icon": "arch", "kind": "wild", "major": False})
WJ["chests"] = CH
for rid in newplaces:   # the ruin places come first so their chests, signs and creatures belong to them
    p = WJ["places"].pop(next(i for i, q in enumerate(WJ["places"]) if q["id"] == rid)); WJ["places"].insert(0, p)
# ---- 6. Rune Guild recovery and hunting contracts
RU["contracts"] = [c for c in RU["contracts"] if not c["id"].startswith("cl_")] + [
  {"id": "cl_survey", "name": "Crownlands survey", "text": "Siara maps the old ruins of the Central Territories", "rarity": "common", "n": 4, "gold": 70},
  {"id": "cl_frog_hides", "name": "Marsh frog hides", "text": "Raina needs map cases and the marsh frogs have the best skin", "items": ["giant_frog_hide"], "what": "frog hide", "n": 3, "gold": 60},
  {"id": "cl_alpha", "name": "Alpha hunt", "text": "A hunter's trophy from one of the five Alpha Beasts", "items": [t[0] for t in TROPHY], "what": "Alpha trophy", "n": 1, "gold": 220}]
RU["sites"] = SITES; RU["trophies"] = [t[0] for t in TROPHY]
# ---- 7. deeds
for did, nm, desc, when in (("hunt:alphas", "Crownlands Alpha Hunter", "Defeat all five Alpha Beasts of the Central Territories.", {"type": "flag", "id": "alphasAll"}),):
    upsert(CR["deeds"], {"id": did, "category": "hunt", "name": nm, "icon": "paw", "description": desc, "text": nm + ". Greyfang, Tuskbreaker, Ironpaw, Bellowgrand and the King Slime have all fallen.", "when": when})
WJ["rows"] = ["".join(r) for r in rows]
save("data/world.json", WJ); save("data/items.json", IJ); save("data/platinum.json", PJ); save("data/worldmap.json", MJ); save("data/ruins.json", RU); save("data/crest.json", CR)
txt = (R / "data/sprites.json").read_text(); b_ = txt.index('\n "mobs": '); c_ = txt.index('\n "animals": ')
(R / "data/sprites.json").write_text(txt[:b_] + '\n "mobs": ' + json.dumps(SP["mobs"], indent=1, ensure_ascii=False).replace("\n", "\n ") + "," + txt[c_:])
print("crownlands built", len(SPAWNS), "spawns", len(FA), "fauna zones", len(RUINS), "ruins")
