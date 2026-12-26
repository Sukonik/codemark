#!/usr/bin/env python3
"""v0.46.2 Kingdom 9: the Terrace estate towns and the Platinum Resort Beach (DRAFT). Run AFTER build_k9_terrace.py. Idempotent.
- Two estate towns, Seaview Row and Coral Lane, built south of the staked plots on carved land west of the Southern Lane (boardwalk from the plot).
- The Platinum Resort Beach east of the lane: a boardwalk gate, a promenade, two beach shops, a sand beach with loungers and umbrellas, a swimming cove,
  eight V9 vacationers to mingle with, and beach activities for you and your followers.
All names, lines and prices are our own and DRAFT. Player text: no em dashes."""
import json, pathlib, copy, random, math
R = pathlib.Path(__file__).resolve().parent.parent
load = lambda p: json.loads((R / p).read_text()); save = lambda p, o, ind=1: (R / p).write_text(json.dumps(o, indent=ind, ensure_ascii=False) + "\n")
def upsert(lst, o, key="id"):
    for i, x in enumerate(lst):
        if x.get(key) == o[key]: lst[i] = o; return
    lst.append(o)
rng = random.Random(9050)
WJ = load("data/world.json"); PJ = load("data/platinum.json"); NJ = load("data/npcs.json"); SP = load("data/sprites.json"); BZ = load("data/businesses.json")
rows = [list(r) for r in WJ["rows"]]
EXIST = {n["id"] for n in NJ["npcs"]}
def fill(x0, y0, x1, y1, ch):
    for y in range(y0, y1 + 1):
        for x in range(x0, x1 + 1): rows[y][x] = ch
def plank(x0, y0, x1, y1):                         # boardwalk: planks over water, sand through rock
    for y in range(y0, y1 + 1):
        for x in range(x0, x1 + 1):
            if rows[y][x] in "~H": rows[y][x] = "=" if rows[y][x] == "~" else "n"
# ---- land: west block (estate towns), east block (resort), boardwalks from the two plots
fill(290, 264, 299, 298, "."); fill(290, 264, 290, 298, "n"); fill(299, 264, 299, 298, "n")
fill(314, 264, 334, 298, "n")
for y in range(251, 264):
    for x in (297, 298): rows[y][x] = "=" if rows[y][x] == "~" else rows[y][x]
for y in range(251, 264):
    for x in (314, 315): rows[y][x] = "=" if rows[y][x] == "~" else rows[y][x]
for x in (297, 298): rows[264][x] = "n"
# the plots become the two town gates (small plazas)
fill(298, 245, 304, 250, "."); fill(296, 246, 299, 249, "P"); fill(309, 246, 313, 249, "P")
# ---- estate towns (single column of shops on the west block)
TOWNS = [("ct_seaview", "Seaview Row", ["06", "07"], [(266, "Bushman Trading Post", "lodge", "#5a7a4a", {"buys": ["smoked_fish", "cheese"], "sells": [("bread", "Bread", 10), ("cheese", "Cheese", 24)]}), (271, "Thunderwave Tea Stage", "teahouse", "#3a6a8a", {"buys": ["tea_leaves"], "sells": [("green_tea", "Green tea", 15), ("fruit_plate", "Fruit plate", 27)]}), (276, "Seaview Bakery", "machiya", "#c0802a", {"buys": ["honey"], "sells": [("apple_tart", "Apple tart", 30), ("berry_jam", "Berry jam", 18)]})]),
         ("ct_coral", "Coral Lane", ["08", "09"], [(283, "Goldsound Music Parlor", "shoin", "#a04a6a", {"buys": ["pearl"], "sells": [("honey", "Honey", 20), ("berry_jam", "Berry jam", 18)]}), (288, "Moonvale Herb Garden", "pagoda", "#4a8a6a", {"buys": ["tea_leaves", "honey"], "sells": [("green_tea", "Green tea", 16)]}), (293, "Coral Lane Fishmonger", "stilt", "#3a8aa8", {"buys": ["smoked_fish", "pearl"], "sells": [("sea_salt", "Sea salt", 8), ("smoked_fish", "Smoked fish", 22), ("coconut", "Coconut", 9)]})])]
STREET = (297, 298)
fill(297, 264, 298, 297, ":")
TWN = []; DOORS = []
def shop(bid, nm, look, roof, x, y, w, h, cfg, tag, line):
    fill(x - 1, y, x + w, y + h, ".") if tag == "w" else None
    door = [x + w // 2, y + h]; DOORS.append(tuple(door))
    upsert(WJ["buildings"], {"id": bid, "name": nm, "kind": "shop", "look": look, "x": x, "y": y, "w": w, "h": h, "roof": roof, "door": door, "keeper": f"{nm} keeper", "lines": [line, "A small business of the Terrace, run for the estates and their guests."]})
    BZ["shops"][bid] = {"keeper": f"{nm} keeper", "greeting": f"Welcome to {nm}. Take your time. The sea will wait.", "buys": cfg["buys"], "sells": [{"id": f"buy_{bid}_{i}", "name": n, "price": p, "give": {g: 1}} for i, (g, n, p) in enumerate(cfg["sells"])], "proposed": True}
for tid, tname, est, shops in TOWNS:
    ids = []
    for k, (y, nm, look, roof, cfg) in enumerate(shops):
        bid = f"{tid}_{k + 1}"; x = 291; shop(bid, nm, look, roof, x, y, 5, 3, cfg, "w", f"{nm}, on {tname}.")
        fill(x - 1, y, x + 5, y + 3, "."); rows[y + 3][x + 2] = "."; fill(x + 2, y + 4, 296, y + 4, ":"); ids.append(bid)
    y0 = shops[0][0]; TWN.append({"id": tid, "name": tname, "estates": est, "shops": ids, "rect": [290, y0 - 1, 299, shops[-1][0] + 5]})
    upsert(WJ["places"], {"id": tid, "name": tname, "rect": [290, y0 - 1, 299, shops[-1][0] + 5]})
fill(290, 280, 296, 282, "P"); rows[281][297] = ":"                       # a small square between the two towns
# ---- the resort district: gate plaza, promenade, shops, beach and cove
fill(314, 264, 319, 269, "P"); fill(318, 264, 319, 297, ":"); fill(314, 264, 319, 269, "P")
fill(320, 285, 325, 297, "n"); fill(326, 285, 334, 297, "~"); fill(326, 285, 334, 285, "n")
for x in range(320, 335): rows[285][x] = "n"
RES_SHOPS = [("rb_grill", "Sandbar Grill", "sukiya", "#c0502a", 323, 268, {"buys": ["smoked_fish"], "sells": [("fruit_plate", "Fruit plate", 26), ("apple_tart", "Apple tart", 30), ("coconut", "Coconut", 9)]}), ("rb_sundries", "Surf and Sundries", "stilt", "#3a8aa8", 323, 275, {"buys": ["pearl"], "sells": [("sea_salt", "Sea salt", 8), ("bread", "Bread", 10), ("green_tea", "Green tea", 15)]})]
for bid, nm, look, roof, x, y, cfg in RES_SHOPS:
    shop(bid, nm, look, roof, x, y, 5, 4, cfg, "e", f"{nm}, on the Platinum Resort Beach."); fill(x - 1, y, x + 5, y + 4, "n"); rows[y + 4][x + 2] = "n"
    fill(320, y + 5, 322 if False else 319, y + 5, ":"); fill(x + 2, y + 5, 319, y + 5, ":")
upsert(WJ["places"], {"id": "pt_resort", "name": "Platinum Resort Beach", "rect": [314, 264, 336, 298]})
upsert(WJ["places"], {"id": "pt_resort_cove", "name": "Resort Cove", "rect": [326, 285, 334, 297]})
upsert(WJ["places"], {"id": "pt_resort_gate", "name": "Resort Gate", "rect": [314, 251, 319, 269]})
WJ["rows"] = ["".join(r) for r in rows]
# ---- people (V9 clones of the registry recipes)
FN_F = ["Marisol", "Keala", "Odette", "Rhea", "Tamsin", "Yara", "Noor", "Elowen", "Mika", "Isla", "Wren", "Sunny"]; FN_M = ["Kai", "Devon", "Ravi", "Tomas", "Anders", "Jun", "Felix", "Milo", "Dario", "Nico"]; SN = ["Tidewell", "Corall", "Brightsand", "Seaborne", "Harlow", "Pellam", "Whitcomb", "Dunmere", "Sandoval", "Kestrel", "Marlowe", "Quay"]
HAIR_F = ["braid", "ponytail", "long", "bob", "waves", "bun", "updo", "short", "pixie"]; HAIR_M = ["short", "swept", "waves", "slick", "buzz"]
def slug(n): return "".join(c if c.isalnum() else "_" for c in n.lower())
used = set(); taken = [(n["x"], n["y"]) for n in NJ["npcs"] if 285 <= n["x"] <= 340 and 240 <= n["y"] <= 300] + [(n["x"], n["y"]) for n in NJ["npcs"] if 285 <= n["x"] <= 300 and 240 <= n["y"] <= 300]
sx = [(s["x"], s["y"]) for s in PJ["signs"]]
def new_person(g):
    for _ in range(300):
        fn = rng.choice(FN_F if g == "female" else FN_M); nm = f"{fn} {rng.choice(SN)}"; i = slug(nm)
        if i not in used and i not in EXIST: used.add(i); return i, nm
    raise SystemExit("names")
def spot(rect, ok, rmin=3.2):
    c = [(x, y) for x in range(rect[0], rect[2] + 1) for y in range(rect[1], rect[3] + 1)]; rng.shuffle(c)
    for x, y in c:
        if rows[y][x] in ".,n" and ok(x, y) and all(math.hypot(x - a, y - b) >= rmin for a, b in taken) and all(math.hypot(x - a, y - b) >= 2.2 for a, b in DOORS + sx): return x, y
def mk(role, where, outfit, lines, rect, ok, tag, seed0, extra=None):
    g = "female" if rng.random() < 0.6 else "male"; sp = spot(rect, ok)
    if not sp: print("no spot for", role); return None
    i, nm = new_person(g); age = rng.randint(21, 58); hair = rng.choice(HAIR_F if g == "female" else HAIR_M)
    r = copy.deepcopy(SP["people"]["lian_quill" if g == "female" else "bo_vesper"]); r.update(name=nm, variant="exp1_" + tag + "_" + i, seed=seed0 + len(used) * 7, gender=g, hairstyle=hair, outfit=outfit, primary=rng.choice(["#4a8aa8", "#d8884a", "#8a5a9a", "#4a9a7a", "#c85a6a"]), accent="#f4ecd8", age=age, face="mature" if g == "female" else "round", kingdom="Platinum (Kingdom 9)"); SP["people"][i] = r
    n = {"id": i, "name": nm, "x": sp[0], "y": sp[1], "cloak": r["primary"], "skin": "#d8a878", "role": role, "where": where, "lines": lines, "proposed": True, "still": True, "bio": role + ". PROPOSED character, DRAFT lines.", "likes": ["green_tea", "coconut"], "tags": "original fantasy RPG Kingdom 9 " + tag}
    if extra: n.update(extra)
    upsert(NJ["npcs"], n); taken.append(sp); return i
TL = {"ct_seaview": [("Dock cook", "apron", ["The seaview is free. The bread is not, but it is close.", "Hank's lodge supplies the hams. Harold's stage supplies the noise."]), ("Stagehand", "tunic", ["Thunderwave Palace borrows our tea cups for every party. We borrow them back.", "If you hear drums at noon, that is rehearsal."])],
      "ct_coral": [("Net mender", "tunic", ["Benji's parlor plays all day. I know every song twice.", "Coral Lane smells of salt, honey and good decisions."]), ("Herb gardener", "apron", ["Willow's sanctuary sends us cuttings. I send back tea.", "Everything here grows slowly and forgives easily."])]}
tcount = 0
for t in TWN:
    t["locals"] = []
    for role, outfit, lines in TL[t["id"]]:
        i = mk(role, f"{t['name']}, Kingdom 9", outfit, lines, [290, t["rect"][1], 299, t["rect"][3]], lambda x, y: rows[y][x] != ":" and x not in (297, 298), "town", 56000)
        if i: t["locals"].append(i); tcount += 1
VAC = [("Beach volleyball regular", "tunic", ["Two on two, best of nothing. We just like the sand in our shoes.", "If you need a fourth, say so. Your followers can have the net, I will keep score."]), ("Sandcastle architect", "apron", ["The trick is wet sand and bossy opinions.", "My towers have a better view than the manors. They also lean."]), ("Sunbather", "tunic", ["The sun does the work. I supervise.", "Ask me about sunscreen. I have thoughts and a rash."]), ("Surf instructor", "ranger", ["The cove is gentle, so everyone gets to feel brave.", "Paddle first. Stand later. Fall always."]), ("Shell collector", "apron", ["Pearls wash up near the cove edge on windy days.", "I keep the pretty ones and sell the clever ones."]), ("Lifeguard", "ranger", ["I watch the cove. If you are drowning, wave. If you are not, wave anyway.", "The hot tubs at the manors are warmer. The cove is better company."]), ("Beach musician", "tunic", ["Ukulele, mostly. Sometimes a very patient drum.", "The best songs get requested twice and sung once."]), ("Resort guest", "coat", ["I came for the weekend and bought a hat.", "The estates are grand, but the beach is where the island exhales."])]
vac = []
for role, outfit, lines in VAC:
    i = mk(role, "Platinum Resort Beach, Kingdom 9", outfit, lines, [320, 264, 334, 296], lambda x, y: x >= 320 and (x <= 325 or y <= 284 or y == 285), "beach", 57000, {"resort": True})
    if i: vac.append(i)
# ---- resort data: decor, spots and activities
DECOR = [("lounger", 321, 288), ("lounger", 323, 288), ("lounger", 321, 291), ("lounger", 323, 291), ("umbrella", 322, 287), ("umbrella", 322, 290), ("lounger", 329, 267), ("lounger", 331, 267), ("umbrella", 330, 266)]
for kind, x, y in DECOR: assert rows[y][x] == "n", (kind, x, y, rows[y][x])
SPOTS = [("volley", "Beach volleyball", 330, 273), ("castle", "Sandcastle", 331, 280), ("shells", "Seashells", 324, 294), ("sun", "Loungers", 322, 289), ("mingle", "Beach circle", 328, 270)]
for sid, nm, x, y in SPOTS: assert rows[y][x] == "n", (sid, rows[y][x])
PJ["towns"] = TWN
PJ["resort"] = {"_note": "v0.46.2 (DRAFT). The Platinum Resort Beach: activities at spots on the sand. Each activity pays out once per game day. Do three different ones in a day for the Beach Day buff. Edit here.",
  "name": "Platinum Resort Beach", "gate": [314, 264, 319, 269], "boardwalk": [314, 251, 315, 263], "sand": [[320, 264, 334, 284], [320, 285, 325, 297]], "cove": [326, 286, 334, 297], "decor": [{"kind": k, "x": x, "y": y} for k, x, y in DECOR], "vacationers": vac, "bond": 2,
  "activities": [{"id": "volley", "name": "Beach volleyball", "x": 330, "y": 273, "label": "Play", "hp": 0.1, "mana": 15, "bond": True, "text": "You split into teams with the regulars. {who} laugh, dive and lose count of the score. Somebody wins. Nobody cares.", "gold": 0},
                 {"id": "castle", "name": "Sandcastle contest", "x": 331, "y": 280, "label": "Build", "hp": 0.05, "mana": 10, "bond": True, "text": "You build a keep with a moat and a very serious gate. {who} add towers. The judges, two toddlers and the lifeguard, award a prize.", "gold": 25},
                 {"id": "shells", "name": "Seashell hunt", "x": 324, "y": 294, "label": "Search", "hp": 0, "mana": 0, "bond": False, "text": "You wade the strand at the edge of the cove with {who} and sift the foam for shells.", "loot": [["pearl", 0.25], ["sea_salt", 1]], "gold": 0},
                 {"id": "sun", "name": "Lounge in the sun", "x": 322, "y": 289, "label": "Relax", "hp": 0.3, "mana": 25, "bond": False, "buff": {"kind": "regen", "pct": 40, "minutes": 45, "label": "Sun-kissed"}, "text": "You settle onto a lounger under the umbrella. {who} stretch out beside you and the afternoon forgets to end.", "gold": 0},
                 {"id": "mingle", "name": "Mingle at the beach circle", "x": 328, "y": 270, "label": "Mingle", "hp": 0, "mana": 0, "bond": True, "text": "You join the circle of beach regulars. Everyone shares a snack, a story and a terrible joke. {who} fit right in.", "gold": 0}],
  "beachDay": {"need": 3, "buff": {"kind": "regen", "pct": 80, "minutes": 120, "label": "Beach Day"}, "text": "A whole day on the sand. You feel completely reset."},
  "lines": {"done": "You already did that today, but it is just as nice the second time.", "mingle": "{name} grins. ", "day": "Beach Day!"}}
upsert(PJ["signs"], {"id": "sign_resort_gate", "x": 316, "y": 270, "title": "Platinum Resort Beach", "lines": ["A varnished sign over the boardwalk: Platinum Resort Beach. Sand, surf, a swimming cove and a very long lunch.", "Guests may play volleyball, build sandcastles, hunt shells, lounge and mingle. Followers welcome. Pets must be on a leash or very well behaved."]})
upsert(PJ["signs"], {"id": "sign_town_gate_w", "x": 300, "y": 247, "title": "Seaview Row and Coral Lane", "lines": ["Two estate towns lie south by the boardwalk: Seaview Row and Coral Lane, serving the houses of Bushman, Scoot, Goldman and Moonvale.", "Shops, tea and gossip, all a short walk from the manors."]})
upsert(PJ["signs"], {"id": "sign_terrace_plot_1", "x": 303, "y": 251, "title": "Estate town gate", "lines": ["The red cord is gone and a boardwalk runs south from here to Seaview Row and Coral Lane, the Terrace's two estate towns.", "A brass plate: Open to guests of the houses. Mind the gulls."]})
upsert(PJ["signs"], {"id": "sign_terrace_plot_2", "x": 309, "y": 251, "title": "Resort Gate", "lines": ["A boardwalk leads south to the Platinum Resort Beach, with a promenade, shops and a swimming cove.", "A chalk board: Beach day every day."]})
for p in PJ["plots"]: p["built"] = True; p["note"] = "estate town gate (built in v0.46.2)"
save("data/world.json", WJ); save("data/platinum.json", PJ); save("data/npcs.json", NJ); save("data/businesses.json", BZ)
txt = (R / "data/sprites.json").read_text(); a = txt.index('\n "people": '); b = txt.index('\n "mobs": ')
(R / "data/sprites.json").write_text(txt[:a] + '\n "people": ' + json.dumps(SP["people"], indent=1, ensure_ascii=False).replace("\n", "\n ") + "," + txt[b:])
print("towns", len(TWN), "shops", sum(len(t["shops"]) for t in TWN) + 2, "locals", tcount, "vacationers", len(vac))
