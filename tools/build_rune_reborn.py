#!/usr/bin/env python3
"""v0.46.27 The Rune Guild Reborn (DRAFT). Run AFTER build_rune_rescue.py. Idempotent.
Stage II of the Rune Guild on the meadow footprints reserved in data/runeguild.json: Benji's Terminal letter, a 1,000 G investment (Terminal wire or in person, charged once), a one-day construction with builders and
scaffolding, then the expanded hall wing, the Rune Keep, the shared Rune House (a granted plot), the Blacksmith Station, the Ruin Recovery Office and a training courtyard, the four companions' day and evening routines,
the Ruin Recovery Office's exchange, Raina's identification and Siara's contracts, and The Rune Guild Restored (a deed). The Curtain is not touched.
Names are Nate's and Ari's. Lore is DRAFT. Player text: no em dashes."""
import json, pathlib, copy
R = pathlib.Path(__file__).resolve().parent.parent
load = lambda p: json.loads((R / p).read_text()); save = lambda p, o, ind=1: (R / p).write_text(json.dumps(o, indent=ind, ensure_ascii=False) + "\n")
def upsert(lst, o, key="id"):
    for i, x in enumerate(lst):
        if x.get(key) == o[key]: lst[i] = o; return
    lst.append(o)
WJ = load("data/world.json"); PJ = load("data/platinum.json"); NJ = load("data/npcs.json"); IJ = load("data/items.json"); QZ = load("data/quests.json"); BZ = load("data/businesses.json"); LJ = load("data/land.json"); RG = load("data/runeguild.json"); SP = load("data/sprites.json"); CR = load("data/crest.json")
NPC = lambda i: next(n for n in NJ["npcs"] if n["id"] == i)
rows = [list(r) for r in WJ["rows"]]
S2 = RG["stage2"]
# ---- 1. the footprints become sites (scaffolds) and then buildings; the old trees come down
for k, (x0, y0, x1, y1) in S2.items():
    for y in range(y0, y1 + 1):
        for x in range(x0, x1 + 1):
            if rows[y][x] in WJ["treeChars"]: rows[y][x] = "."
    RG["decor"] = [d for d in RG["decor"] if not (x0 <= d[0] <= x1 and y0 <= d[1] <= y1)]
BLUE, SILVER = "#3a5aa8", "#aab8d0"
FAC = [  # id, name, footprint, look, kind, roof, door, keeper, lines
 ("rune_guild_wing", "Rune Guild Hall, new wing", "hall_expansion", "lodge", "hall", "#8a2a3a", [265, 378], "Mara Irontown", ["The new wing of the Rune Guild Hall, built onto the old one so the guild is twice as large. A long table, a rack of practice swords and a board of open contracts.", "Yu Ashmark has already claimed the end seat by the fire."]),
 ("rune_keep", "The Rune Keep", "rune_keep", "fort", "hall", BLUE, [275, 373], "Yu Ashmark", ["The Rune Keep, built of pale stone with silver runes cut into the lintels. The lower floor is the guild's training hall, the upper floors hold the archive, and the roof is a lookout that sees the whole meadow and the sea.", "The doors are strong, the walls are thick and the keep can shelter the whole guild, and anyone who needs shelter, if Mori ever needs it."]),
 ("rune_ruin_office", "Ruin Recovery Office", "ruin_office", "redhall", "shop", "#3a4a7a", [264, 372], "Raina Bluesea", None),
 ("rune_blacksmith", "Rune Blacksmith Station", "blacksmith", "redhall", "blacksmith", "#6a6a7a", [285, 385], "Mara Irontown", None)]
for bid, nm, fp, look, kind, roof, door, keeper, lines in FAC:
    x0, y0, x1, y1 = S2[fp]; w, h = x1 - x0 + 1, y1 - y0 + 1
    upsert(WJ["buildings"], {"id": bid, "name": nm, "kind": kind, "look": look, "x": x0, "y": y0, "w": w, "h": h, "roof": roof, "door": door, "keeper": keeper, "needFlag": "runeGuildBuilt", **({"lines": lines} if lines else {})})
    upsert(WJ["buildings"], {"id": bid + "_site", "name": "Rune Guild building site", "kind": "hall", "look": "leanto", "x": x0, "y": y0, "w": w, "h": h, "roof": "#8a6a3a", "door": door, "keeper": "Nobody", "needFlag": "runeBuilding", "hideFlag": "runeGuildBuilt",
                             "lines": ["A building site. Scaffolding, stacks of pale stone and a crew of Benji's builders. It will take about a day."]})
hx, hy, hx1, hy1 = S2["rune_house"]
upsert(WJ["buildings"], {"id": "rune_house_site", "name": "Rune Guild building site", "kind": "hall", "look": "leanto", "x": hx, "y": hy, "w": hx1 - hx + 1, "h": hy1 - hy + 1, "roof": "#8a6a3a", "door": [hx + 3, hy1 + 1], "keeper": "Nobody", "needFlag": "runeBuilding", "hideFlag": "runeGuildBuilt",
                         "lines": ["The shared house is going up. A frame, a roof half tiled and a pile of window glass wrapped in straw."]})
RG["facilities"] = {k: {"footprint": fp, "building": bid} for bid, _, fp, *_ in FAC for k in [fp]}; RG["facilities"]["rune_house"] = {"footprint": "rune_house", "plot": "rg_rune_house"}
RG["occupation"] = {"refuge": "rune_keep", "fallback": "rune_guild_hall", "note": "During the future Mori liberation the Rune Keep (if built) is the resistance headquarters; players who never rebuilt use the original hall. Guild ownership, payments and construction state are never changed by it."}
RG["build"] = {"cost": 1000, "minutes": 1440, "builder": "benji_timberwell"}
RG["mail"] = {
  "offer": {"from": "Benji Timberwell", "place": "Mori Island", "subject": "Reconstruction of the Rune Guild", "body": [
    "I've received Yu Ashmark's letter regarding the expansion of the Rune Guild.", "He tells me we have you to thank for bringing him home. I've completed my inspection of the grounds, and our builders are ready to commence development.",
    "We can double the size of the existing guild hall and construct a keep, shared residence, blacksmith station and artifact recovery office.", "With your contribution of 1,000 gold, we can begin construction immediately.",
    "You may visit me on Mori Island or wire your contribution directly through the banking network. There is no need to interrupt your travels. Type bank in this Terminal to see the details.", "I'll notify you when construction is complete.", "Benji Timberwell"]},
  "done": {"from": "Benji Timberwell", "place": "Mori Island", "subject": "The Rune Guild Reborn", "body": [
    "Construction is complete!", "The new guild hall, Rune Keep, residence, blacksmith station and Ruin Recovery Office are ready for use.", "Yu and his companions are already settling into their new home.",
    "Your contribution made this possible. Return to Mori whenever your travels allow.", "Benji Timberwell", "The Rune Guild Restored. Achievement unlocked. Expanded facilities available."]}}
# ---- 2. the courtyard, the builders and the signs
def free(x, y): return rows[y][x] in ".,n" and not any(b["x"] - 1 <= x <= b["x"] + b["w"] and b["y"] - 1 <= y <= b["y"] + b["h"] for b in WJ["buildings"])
def pt(tx, ty, taken, r=4):
    c = sorted(((abs(x - tx) + abs(y - ty), x, y) for y in range(ty - r, ty + r + 1) for x in range(tx - r, tx + r + 1) if rows[y][x] in ".,n" and rows[y][x] != "n" and not any(max(abs(x - a), abs(y - b)) < 3 for a, b in taken)), key=lambda q: q[0]); return c[0][1], c[0][2]
def inside_any(x, y, rects): return any(a <= x <= c and b <= y <= d for a, b, c, d in rects)
BLD_RECTS = [(b["x"] - 1, b["y"] - 1, b["x"] + b["w"], b["y"] + b["h"]) for b in WJ["buildings"] if b.get("needFlag") != "runeGuildBuilt" and not b["id"].endswith("_site") and b["id"] != "rune_house_site"]
FINAL = [tuple(S2[fp]) for fp in ("hall_expansion", "rune_keep", "ruin_office", "blacksmith", "rune_house")]
taken = [(n["x"], n["y"]) for n in NJ["npcs"] if 255 < n["x"] < 295 and 360 < n["y"] < 395] + [(n["relocate"]["x"], n["relocate"]["y"]) for n in NJ["npcs"] if n.get("relocate")]
def spot(tx, ty, add=True):
    for r in range(0, 8):
        c = sorted(((abs(x - tx) + abs(y - ty), x, y) for y in range(ty - r, ty + r + 1) for x in range(tx - r, tx + r + 1) if rows[y][x] == "." and not inside_any(x, y, [(a - 1, b - 1, c + 1, d + 1) for a, b, c, d in FINAL]) and not inside_any(x, y, BLD_RECTS) and not any(max(abs(x - a), abs(y - b)) < 3 for a, b in taken) and not any(abs(x - d["door"][0]) + abs(y - d["door"][1]) < 3 for d in WJ["buildings"]) and (x, y) not in [(s["x"], s["y"]) for s in PJ["signs"]]), key=lambda q: q[0])
        if c:
            if add: taken.append((c[0][1], c[0][2]))
            return c[0][1], c[0][2]
    raise SystemExit("no spot near %s,%s" % (tx, ty))
# builders (three, visible only while the guild is being built)
NJ["npcs"] = [n for n in NJ["npcs"] if not n["id"].startswith("mori_builder_")]
BSP = [(264, 381), (263, 377), (281, 385)]
for bx, by in BSP: assert rows[by][bx] == ".", (bx, by)
for i, (bx, by) in enumerate(BSP):
    pid = f"mori_builder_{i + 1}"; nm = ("Builder Hobb", "Builder Tess", "Builder Rolf")[i]
    NJ["npcs"].append({"id": pid, "name": nm, "x": bx, "y": by, "cloak": "#8a6a3a", "skin": "#c89468", "role": "Builder from Benji's crew", "where": "The Rune Guild, Mori Island", "needsFlag": "runeBuilding", "hideFlag": "runeGuildBuilt", "still": True, "proposed": True, "bio": "A builder in Benji Timberwell's crew. PROPOSED character, DRAFT lines.", "likes": ["bread"], "tags": "original fantasy RPG Kingdom 10 builder",
                       "lines": [["Mind the scaffolding. We will have it roofed by tomorrow.", "Benji says a day. Benji always says a day. We are trying very hard."], ["This pale stone comes from the Mori quarry. It cuts like butter and weighs like an anvil.", "I am the one who carves the runes on the keep door. Yu gave me a drawing."], ["We are putting the shared house on the east side. Four bedrooms, one big kitchen and a very long table.", "A guild that eats together stays together. That is Benji's rule, and mine."]][i]})
    r = copy.deepcopy(SP["people"]["benji_timberwell"]); r.update(name=nm, variant="k10_" + pid, seed=next(s for s in range(57300, 10 ** 6) if s not in {q.get("seed") for q in SP["people"].values()}), age=30 + i * 5, hair=("#6a4a2a", "#3a2a1a", "#8a7a5a")[i], gender="female" if i == 1 else "male", hairstyle="bob" if i == 1 else "buzz", body="lean" if i == 1 else "broad", face="soft" if i == 1 else "mature", primary="#8a6a3a", accent="#e8d098"); r["preset"]["preset_name"] = "game_" + pid; SP["people"][pid] = r
for sid in [s["id"] for s in PJ["signs"] if s["id"].startswith("sign_rune_cy_")]: PJ["signs"] = [s for s in PJ["signs"] if s["id"] != sid]
CY = [spot(275, 377, False), spot(282, 377, False)]
def put(sid, x, y, **kw): upsert(PJ["signs"], {"id": sid, "x": x, "y": y, **kw})
put("sign_rune_cy_post", *CY[0], title="The training post", needFlag="runeGuildBuilt", needText="A cleared patch of the meadow with stakes and string. The builders are not finished here.", lines=["A tall oak post, scarred by a hundred sword blades. A chalk tally runs up one side. The top line reads: Mara, 412. Below it, in a different hand: Yu, 411.", "Raina's note, pinned beside it: The post is not a competitor."], toast="You look over the guild courtyard.")
put("sign_rune_cy_board", *CY[1], title="The courtyard notice board", needFlag="runeGuildBuilt", needText="A cleared patch of the meadow. The builders are not finished here.", lines=["Notices for the whole guild: Duty rota (Siara, Mara, Raina, Yu), repairs (Benji's crew, by appointment), and in thick chalk: Evening meal in the Rune House, everyone, no exceptions.", "At the bottom, someone has added: Recovery contracts are posted at the Ruin Recovery Office. Siara would like the maps back, please."], toast="You read the courtyard notices.")
put("sign_rune_keep_archive", 275, 374, title="The Rune Keep archive", needFlag="runeGuildBuilt", needText="The keep is not finished yet.", lines=["The archive on the Rune Keep's upper floor: shelves of Raina's translations, Yu's survey maps and the recovered Highland tablets, each in its own sleeve.", "The shelf nearest the stairs is labelled: For the guild, for Mori, for whoever needs a safe place. Nothing in here is for sale."], toast="You look through the archive.")
# ---- 3. the four companions: day and evening routines once the guild is built, and the follower art
def spot_ok(n, key, x, y, where): return {"from": key[0], "to": key[1], "x": x, "y": y, "where": where, "needFlag": "runeGuildBuilt"}
HOUSE = (hx + 3, hy1 + 2)   # the Rune House door is x+3, y+h; the evening places are near it
EVE = [(285, 377), (288, 377), (291, 376), (291, 379)]
DAY = {"yu_ashmark": (277, 374), "mara_ironpetal": (277, 378), "rai_bluewell": (269, 368), "sia_ambergale": (276, 388)}
for ex_, ey_ in EVE + list(DAY.values()): assert rows[ey_][ex_] == ".", (ex_, ey_, rows[ey_][ex_])
EVEPOS = dict(zip(["yu_ashmark", "mara_ironpetal", "rai_bluewell", "sia_ambergale"], EVE))
WHERE = {"yu_ashmark": ("The Rune Keep", "The Rune House"), "mara_ironpetal": ("The guild courtyard", "The Rune House"), "rai_bluewell": ("The Ruin Recovery Office", "The Rune House"), "sia_ambergale": ("The contract board", "The Rune House")}
for pid in DAY:
    n = NPC(pid); n["sched"] = [{"from": 6, "to": 18, "x": DAY[pid][0], "y": DAY[pid][1], "where": WHERE[pid][0], "needFlag": "runeGuildBuilt"}, {"from": 18, "to": 6, "x": EVEPOS[pid][0], "y": EVEPOS[pid][1], "where": WHERE[pid][1], "needFlag": "runeGuildBuilt"}]
# Yu's permanent engraved runes (art), and the shop that is the Ruin Recovery Office
SP["people"]["yu_ashmark"]["etch"] = "runes"
RUINS = [("weathered_rune_fragment", "Weathered Rune Fragment", "common", 15, "#8a8a98"), ("ancient_rune_fragment", "Ancient Rune Fragment", "common", 35, "#a8a8c0"), ("ruined_jewelry", "Ruined Jewelry", "uncommon", 60, "#c8a858"),
         ("runic_tablet", "Runic Tablet", "uncommon", 100, "#8a98b8"), ("enchanted_relic", "Enchanted Relic", "rare", 180, "#6a8ae0"), ("royal_ruin_insignia", "Royal Ruin Insignia", "rare", 250, "#d8b848"), ("prismatic_rune_core", "Prismatic Rune Core", "exceptional", 500, "#c88af0")]
BL = {"weathered_rune_fragment": "A chip of old stone with half a rune on it.", "ancient_rune_fragment": "A clean fragment of an older script, still faintly warm.", "ruined_jewelry": "A tarnished ring or brooch from a ruin, worth restoring.", "runic_tablet": "A flat stone tablet with a legible line of runes.",
      "enchanted_relic": "A relic that still hums with an old enchantment.", "royal_ruin_insignia": "A badge of a long-lost royal house, cut in gold and silver.", "prismatic_rune_core": "A crystal core that throws every color of light. The Rune Guild prizes these above all."}
for iid, nm, rar, val, col in RUINS: upsert(IJ["items"], {"id": iid, "name": nm, "value": val, "color": col, "icon": "gem", "cat": "other", "blurb": BL[iid] + " The Ruin Recovery Office buys it for " + str(val) + " gold. DRAFT."})
upsert(IJ["items"], {"id": "ruin_find", "name": "Unsorted ruin find", "value": 0, "color": "#a8a090", "icon": "pile", "cat": "other", "blurb": "A bundle of fragments from a chest or a ruin boss. Raina Bluesea identifies them at the Ruin Recovery Office. DRAFT."})
save("data/ruins.json", {"_note": "v0.46.27 (DRAFT). Ruin finds: unsorted bundles from chests (30 percent) and bosses (two each) after you have joined the Rune Guild; Raina identifies them; the Ruin Recovery Office buys the seven results at their value. Contracts can be filled again every cooldownDays days.",
  "cooldownDays": 3, "items": [{"id": i, "rarity": r, "value": v} for i, _, r, v, _ in RUINS],
  "table": [{"id": "weathered_rune_fragment", "w": 36}, {"id": "ancient_rune_fragment", "w": 24}, {"id": "ruined_jewelry", "w": 13}, {"id": "runic_tablet", "w": 12}, {"id": "enchanted_relic", "w": 7}, {"id": "royal_ruin_insignia", "w": 5}, {"id": "prismatic_rune_core", "w": 3}],
  "contracts": [{"id": "survey", "name": "Ruin survey", "text": "Siara wants a quick sweep of the rubble", "rarity": "common", "n": 3, "gold": 40}, {"id": "recovery", "name": "Recovery run", "text": "Something worth restoring", "rarity": "uncommon", "n": 2, "gold": 90},
                {"id": "expedition", "name": "Expedition", "text": "A real find from a real ruin", "rarity": "rare", "n": 1, "gold": 160, "find": 1}, {"id": "grand", "name": "Grand recovery", "text": "The guild's greatest prize", "rarity": "exceptional", "n": 1, "gold": 400, "find": 2}]})
BZ["shops"]["rune_ruin_office"] = {"keeper": "Raina Bluesea", "greeting": "Bring me what the ruins gave up. I will tell you what it is, and Siara will tell you where to look for more.", "proposed": True, "ruin": True, "buys": [i for i, *_ in RUINS], "sells": [], "hours": [6, 22], "closed": "The shutters are down."}
BZ["shops"]["rune_blacksmith"] = {"keeper": "Mara Irontown", "greeting": "The anvil is warm. Choose a blade, or ask me what the runes do to it.", "proposed": True, "buys": [], "sells": []}
# ---- 4. the Rune House: a granted plot (rest, storage, furnishing), and the quests
hx0, hy0, hx2, hy2 = S2["rune_house"]
upsert(LJ["plots"], {"id": "rg_rune_house", "name": "The Rune House", "place": "rune_guild", "rect": [hx0, hy0, hx2 - hx0 + 1, hy2 - hy0 + 1], "size": "medium", "price": 0, "seller": "Benji Timberwell", "prebuilt": "rune_house", "grant": "runeGuildBuilt", "needFlag": "runeGuildBuilt", "unique": True,
  "furnish": True, "blurb": "The shared house of the Rune Guild, built on the east side of the meadow. Free to stay in. Rest and sleep here, keep your things here, furnish it, and share the table with Yu, Mara, Raina and Siara. It does not count against your estates."})
upsert(LJ["blueprints"], {"id": "rune_house", "name": "The Rune House", "sizes": ["medium"], "level": 2, "roof": BLUE, "site": "rg_rune_house", "blurb": "A broad stone house with a blue roof, silver runes over the door and a table long enough for the whole guild. Rest and sleep here.", "stages": [{"name": "Finished by Benji's crew", "needs": {}, "xp": 0, "minutes": 0}]})
H2 = load("data/housing2.json")
for s in ({"id": "rune_hearth", "name": "Rune Hearth", "blurb": "A broad stone hearth cut with a ring of silver runes. A whetstone is left on the mantel each morning.", "price": 180, "needs": {"stone": 4}, "comfort": 2, "gives": {"whetstone": 1}, "plots": ["rg_rune_house"]},
          {"id": "guild_table", "name": "The Long Table", "blurb": "A table long enough for the whole guild, and four mismatched chairs. A loaf is on it every morning.", "price": 240, "needs": {"plank": 4}, "comfort": 2, "gives": {"bread": 1}, "plots": ["rg_rune_house"]},
          {"id": "reading_nook", "name": "Raina's Reading Nook", "blurb": "A window seat, a lamp and a shelf for the guild's translations. Quiet and lived-in.", "price": 150, "needs": {}, "comfort": 1, "plots": ["rg_rune_house"]}):
    H2["sets"] = [x for x in H2["sets"] if x["id"] != s["id"]] + [s]
save("data/housing2.json", H2)
QID = "rune_guild_reborn"
upsert(QZ["quests"], {"id": QID, "title": "The Rune Guild Reborn", "giver": "benji_timberwell", "kind": "chain", "mapPin": True, "appearsWhen": [{"type": "flag", "id": "runeOffered"}],
 "hint": "Benji Timberwell has the plans. The Rune Guild expansion needs 1,000 gold.",
 "done": [["Benji Timberwell", "A guild hall twice the size, a keep, a house, a forge and an office. It is the best work I have done in years. Thank you."]],
 "reward": {"gold": 0, "flags": {"runeReborn": True}},
 "steps": [{"text": "Invest 1,000 gold in the Rune Guild expansion: pay Benji at the guild, or wire it from the Terminal (type bank).", "wait": {"flag": "runeInvested"}, "mapTargets": [{"npc": "benji_timberwell"}], "again": [["Benji Timberwell", "One thousand gold and the builders start. You can pay me here or wire it from your Terminal."]]},
   {"text": "Construction takes one day. Wait for Benji's message, or come and watch the builders work.", "wait": {"flag": "runeGuildBuilt"}, "mapTargets": [{"xy": [hx0 + 3, hy2 + 2], "name": "The Rune Guild building site"}], "again": [["Benji Timberwell", "Give us a day. The scaffolding comes down when the last roof tile is on."]]},
   {"text": "Visit the new Rune Guild and speak with Yu.", "dialog": [["Yu Ashmark", "Look at it. A hall twice the size, a keep, a house with four doors and a forge that rings. You did this."], ["Yu Ashmark", "Come by whenever you like. The Rune House has a bed for you, and Raina has set a shelf aside for your finds. Siara will have contracts ready by the morning."]]}]})
stage = lambda npc, st: NPC(npc).__setitem__("stages", [s for s in NPC(npc).get("stages", []) if not (s.get("needRune") and s.get("lines") and s["lines"][0] == st["lines"][0])] + [st])
for st in ({"needRune": "offered", "needGold": 1000, "payRune": True, "lines": [["Benji Timberwell", "Yu's letter, the plans and one thousand gold. Good. I will have the crew on the meadow within the hour."], ["Benji Timberwell", "It takes a day. Go where you like. I will write when the last roof tile is on."]]},
           {"needRune": "offered", "lines": [["Benji Timberwell", "The plans are drawn. One thousand gold starts the work. You can pay me here, or wire it from your Terminal and not lose a day on the road. Type bank."]]},
           {"needRune": "building", "lines": [["Benji Timberwell", "The scaffolds are up and the stone is cut. Another day and you will not know the place."]]}):
    NPC("benji_timberwell")["stages"] = [s for s in NPC("benji_timberwell").get("stages", []) if s.get("lines", [[None]])[0] != st["lines"][0]] + [st]
NPC("benji_timberwell")["quest"] = QID
# ---- 5. The Rune Guild Restored (a deed) and the registry
CR["deeds"] = [d for d in CR["deeds"] if d["id"] != "quest:rune_guild_restored"] + [{"id": "quest:rune_guild_restored", "category": "quest", "name": "The Rune Guild Restored", "icon": "tower", "description": "Fund the Rune Guild's reconstruction and see it rebuilt on Mori Island.", "text": "The Rune Guild Restored. Benji's builders finished the new hall, keep, house, forge and office on Mori Island.", "when": {"type": "flag", "id": "runeGuildBuilt"}}]
WJ["rows"] = ["".join(r) for r in rows]
save("data/world.json", WJ); save("data/platinum.json", PJ); save("data/npcs.json", NJ); save("data/items.json", IJ); save("data/quests.json", QZ); save("data/businesses.json", BZ); save("data/land.json", LJ); save("data/runeguild.json", RG); save("data/crest.json", CR)
txt = (R / "data/sprites.json").read_text(); a_ = txt.index('\n "people": '); b_ = txt.index('\n "mobs": ')
(R / "data/sprites.json").write_text(txt[:a_] + '\n "people": ' + json.dumps(SP["people"], indent=1, ensure_ascii=False).replace("\n", "\n ") + "," + txt[b_:])
print("reborn built:", BSP, CY, DAY, EVEPOS)
