#!/usr/bin/env python3
"""v0.38.32 Nanhai Island (DRAFT), the gateway island of the Jade Sea and the first town of Kingdom 8. Idempotent. Run AFTER tools/build_jade_isles.py.
Districts: Central Harbor, Grand Marketplace, Botanical District, Tea Gardens, Maritime Guild, Bank, Residential District, Mountain Temple, Coastal Resorts.
Forms only are borrowed from real island towns; names, people and lines are our own. Every character is proposed (proposed: true) and every line is DRAFT.
Player-facing text: conversational, no em dashes."""
import json, pathlib, math
R = pathlib.Path(__file__).resolve().parent.parent
def load(p): return json.loads((R / p).read_text())
def save(p, o, ind=1): (R / p).write_text(json.dumps(o, indent=ind, ensure_ascii=False) + "\n")
def upsert(lst, o, key="id"):
    for i, x in enumerate(lst):
        if x.get(key) == o[key]: lst[i] = o; return
    lst.append(o)
src = (R / "tools" / "build_anvil_plaza.py").read_text().split("# id, name, role, homeland")[0]
ns = {"__file__": str(R / "tools" / "build_anvil_plaza.py")}; exec(compile(src, "ap_head", "exec"), ns); rec, look = ns["rec"], ns["look"]
W = load("data/world.json"); N0 = len(W["north"]["rows"]); rows = [list(r) for r in W["north"]["rows"] + W["rows"]]
get = lambda x, y: rows[y + N0][x]
def put(x, y, ch): rows[y + N0][x] = ch
CX, CY, RX, RY = 510, 226, 40, 24
E_ = lambda x, y: ((x - CX) / (RX + .5)) ** 2 + ((y - CY) / (RY + .5)) ** 2
W["buildings"] = [b for b in W["buildings"] if not b["id"].startswith("nh_")]
# island
for y in range(CY - RY - 1, CY + RY + 2):
    for x in range(CX - RX - 1, CX + RX + 2):
        d = E_(x, y)
        if d <= 1.0:
            assert get(x, y) in "~n.", f"overlap at {x},{y}: {get(x, y)}"
            put(x, y, "n" if d > 0.6 else ".")
# plaza and the road from the harbor
for y in range(CY + 1, CY + 7):
    for x in range(CX - 9, CX + 10): put(x, y, "P")
for y in range(CY + 7, CY + RY + 1): put(CX, y, ":"); put(CX - 1, y, ":")
for y in range(CY + RY + 1, CY + RY + 5):
    for x in (CX - 1, CX, CX + 1): put(x, y, "=")                    # the pier
reserved = {(x, y) for y in range(CY + 1, CY + 7) for x in range(CX - 9, CX + 10)} | {(x, y) for y in range(CY + 7, CY + RY + 1) for x in (CX - 1, CX)}
placed = []
def fits(x, y, w, h):
    if any((i, j) in reserved for j in range(y - 1, y + h + 2) for i in range(x - 1, x + w + 1)): return False
    if any(not (x + w + 1 < bx or x - 1 > bx2 or y + h + 1 < by or y - 1 > by2) for bx, by, bx2, by2 in placed): return False
    return all(get(i, j) == "." for j in range(y, y + h) for i in range(x, x + w)) and all(get(i, j) in ".n" for j in range(y - 1, y + h + 2) for i in range(x - 1, x + w + 1))
BLD = [  # id, name, look, w, h, desired dx, dy, roof, keeper, lines
 ("nh_harbor", "Nanhai Harbor Office", "quayhouse", 5, 3, -14, 14, "#2a6a8a", "Harbor ledger", ["The Central Harbor. Every hull that docks here is written in the big book by the door, in three hands and two colours of ink.", "A notice: Nanhai first. Nobody sails on to the mainland without a stamp from this office.", "The bell on the roof rings once for each ship that arrives. Today it has been busy."]),
 ("nh_forum", "The Grand Marketplace", "forum", 7, 4, 0, -9, "#c8402a", "Market board", ["Silk, tea, porcelain, rope, spices and one very confident parrot. The Grand Marketplace is loud before breakfast and louder after.", "The board lists the day's prices in chalk. Nobody argues with the board. They argue with the person who wrote it.", "Stalls are rented by the week. A waiting list hangs on a nail, and the nail is bending."]),
 ("nh_bank", "Nanhai Exchange Bank", "wardhall", 6, 4, -19, 1, "#3a4a5a", "Brass plaque", ["A grey stone hall with brass shutters and a very quiet door. The Exchange Bank keeps the Jade Sea's coin honest.", "A brass plaque: Deposits by day, deeds by appointment, rumours never.", "Behind the glass, a ledger the size of a door sits open to a page that has never been blotted."]),
 ("nh_tea", "The Tea Gardens Pavilion", "teahouse", 6, 4, 19, 1, "#3a7a5a", "Tea tray", ["Terraced green rows climb the slope behind the pavilion, each row a different harvest and a different opinion.", "A tray of small cups sits ready. A tag on the pot reads: First steep for the guest, second for the host, third for the quarrel.", "The pavilion is open on all sides. The wind is part of the recipe."]),
 ("nh_botanic", "Botanical Pavilion", "lotus", 6, 4, 19, -11, "#c8402a", "Garden sign", ["A glass-roofed pavilion over a pond of lotus, with cuttings from every island of the Jade Sea labelled in careful hands.", "A sign: Please do not pick the orchids. The orchids are watching.", "A gardener's trowel leans against the lotus pond, polished by use."]),
 ("nh_guild", "Maritime Guild Hall", "arsenal", 7, 4, -19, -11, "#2a5a8a", "Guild notice", ["The Maritime Guild Hall. Charts, hull plans and the great brass sextant that is only ever used on holidays.", "A notice: Pilots, shipwrights and ferry captains, sign the book. Merchants, sign twice.", "The guild promises safe lanes, honest tolls and stern lectures about weather."]),
 ("nh_temple", "The Mountain Temple", "pagoda", 6, 5, 0, -19, "#a8323a", "Temple bell", ["A temple of five red roofs above the island, so high the clouds sometimes sit in the courtyard.", "A bell hangs by the door. It is rung once at dawn for every ship still at sea.", "The monks do not ask what you believe. They ask if you have eaten."]),
 ("nh_spa", "The Coastal Spa", "onsen", 6, 3, 24, 13, "#5a7a8a", "Spa menu", ["A hot spring on the eastern shore, steaming into the sea air. The spa promises an hour, and a sleep afterwards that lasts longer.", "A menu on the wall: Soak, steam, tea, rest, repeat. Prices by the hour, comfort by the person.", "Wooden duckboards run down to the water. The tide is warm here, and nobody has been able to explain why."]),
 ("nh_sandgarden", "The Sand Garden Retreat", "sandgarden", 6, 3, -24, 13, "#c9c4b4", "Retreat sign", ["A raked sand garden at the southern shore, five stones and a very long afternoon.", "A sign: Walk the edge, not the sand. The sand is thinking.", "A rake leans in a corner, worn to the shape of many hands."]),
 ("nh_house1", "Residential House, Lantern Row", "ochre", 5, 3, -9, 10, "#c8a050", "Shuttered house", ["Shuttered and quiet. A cat watches from the window and does not share its opinion.", "A paper lantern hangs by the door, lit for someone who has not yet come home.", "Laundry flaps on the line. Whoever lives here is on the sea or the market."]),
 ("nh_house2", "Residential House, Willow Lane", "ochre", 5, 3, 9, 10, "#b07a3a", "Shuttered house", ["A narrow house with a willow tree growing through the courtyard wall, with the wall's full permission.", "A child's drawing is taped inside the window: a boat, a bigger boat, and an enormous fish.", "The door is painted a different colour every spring. This year it is blue."]),
 ("nh_house3", "Residential House, Harbor Row", "ochre", 5, 3, 0, 15, "#a85a2a", "Shuttered house", ["A house by the harbour road with a bench outside. The bench has seen every ship that came in.", "A handwritten sign: Gone fishing. Back before the tide, or after.", "There is a plate of dried fruit on the step for whoever walks by."]),
]
for bid, name, lk, w, h, dx, dy, roof, keeper, lines in BLD:
    done = None
    for rad in range(0, 22):
        for oy in range(-rad, rad + 1):
            for ox in range(-rad, rad + 1):
                if max(abs(ox), abs(oy)) != rad: continue
                x, y = CX + dx + ox - w // 2, CY + dy + oy - h // 2
                if fits(x, y, w, h): done = (x, y); break
            if done: break
        if done: break
    assert done, bid + " has no room"
    x, y = done; placed.append((x, y, x + w - 1, y + h - 1))
    for j in range(y, y + h):
        for i in range(x, x + w): put(i, j, "%")
    W["buildings"].append({"id": bid, "name": name, "kind": "hall", "look": lk, "x": x, "y": y, "w": w, "h": h, "roof": roof, "door": [x + w // 2, y + h], "keeper": keeper, "lines": lines})
# door paths: from each door south/north to the nearest road or plaza tile
def link(dx0, dy0):
    best = None
    for yy in range(CY + 1, CY + 25):
        for xx in (CX - 1, CX, *range(CX - 9, CX + 10)):
            if get(xx, yy) in ":P":
                dd = abs(xx - dx0) + abs(yy - dy0)
                if best is None or dd < best[0]: best = (dd, xx, yy)
    _, rx, ry = best; x, y = dx0, dy0
    while (x, y) != (rx, ry):
        if y != ry: y += 1 if ry > y else -1
        elif x != rx: x += 1 if rx > x else -1
        if get(x, y) in ".n": put(x, y, ":")
for b in W["buildings"]:
    if b["id"].startswith("nh_"):
        if get(b["door"][0], b["door"][1]) in ".n": put(b["door"][0], b["door"][1], ":")
        link(b["door"][0], b["door"][1])
W["rows"] = ["".join(r) for r in rows[N0:]]; W["north"]["rows"] = ["".join(r) for r in rows[:N0]]
# place, dock, chests, music
W["places"] = [p for p in W["places"] if p["id"] != "nanhai"]; W["places"].append({"id": "nanhai", "name": "Nanhai Island", "rect": [CX - RX - 1, CY - RY - 1, CX + RX + 1, CY + RY + 1]})
W["docks"] = [d for d in W["docks"] if d["id"] != "nanhai_harbor"]; W["docks"].append({"id": "nanhai_harbor", "name": "Nanhai Harbor", "rect": [CX - 1, CY + RY + 1, CX + 1, CY + RY + 4], "launch": [CX, CY + RY + 6]})
W["chests"] = [c for c in W["chests"] if not c["id"].startswith("ch_nanhai_")]
for k, (ox, oy) in enumerate([(-26, 6), (27, -4)]):
    x, y = CX + ox, CY + oy; assert get(x, y) == ".", f"chest {k} on {get(x, y)}"; W["chests"].append({"id": f"ch_nanhai_{k + 1}", "x": x, "y": y})
save("data/world.json", W)
mj = load("data/music.json")
for t in mj["tracks"]:
    if t["id"] == "lunar_drift" and "nanhai" not in t["places"]: t["places"].append("nanhai")
save("data/music.json", mj)
# people
HUM = "#d8a878"
def L(g, b, h, hw, f, e, o, p, a, po, fl, pr, ac, sk, hc, ir="#3a2418"): return look(g, b, h, hw, f, e, o, p, a, po, fl, pr, ac, "#1a1418", sk, hc, ir)
byid = {b["id"]: b for b in W["buildings"]}
P = [
 ("yun_seren", "Yun Seren", "Harbor Master of Nanhai", 52, "nh_harbor", 3, 1,
  ["Yun Seren, Harbor Master. Welcome to Nanhai. Everything that comes into the Jade Sea comes through my book, and the book is never wrong. It is occasionally late.", "The ten small isles are yours to wander. Do not take the cat from Whisper Cay. It will take you back.", "The mainland needs a stamp. The stamp needs a conversation. The conversation needs tea. I recommend the tea."],
  L("male", "lean", "swept", "hat", "mature", "smile", "coat", "scroll", "cross-body strap", "grounded", "coat hem", "#2a6a8a", "#e8d098", HUM, "#8a8a8a")),
 ("tao_ferris", "Tao Ferris", "Market Warden", 41, "nh_forum", 5, 1,
  ["Tao Ferris, Market Warden. I keep the peace in the Grand Marketplace. The peace is loud, but it is peace.", "Silk on the left, tea on the right, porcelain in the middle, and a parrot at the very back that no one claims.", "If someone offers you a price that sounds too good, thank them and keep walking. If they follow you, shout my name."],
  L("female", "athletic", "ponytail", "none", "angular", "confident", "leather", "basket", "slung pouch", "forward lean", "scarf", "#c8402a", "#e8c878", HUM, "#1a1410")),
 ("lian_quill", "Lian Quill", "Manager of the Nanhai Exchange Bank", 49, "nh_bank", 4, 1,
  ["Lian Quill, Manager of the Exchange Bank. Please wipe your boots. The ledgers do not mind, but I do.", "We hold coin, deeds and the occasional promise. Promises earn the least interest and the most visits.", "If you ever come into old paper, from banks that no longer print it, bring it to me. I have a particular fondness for the old kind."],
  L("female", "lean", "bob", "none", "mature", "confident", "gown", "scroll", "off-center brooch", "graceful", "ribbon", "#3a4a5a", "#d8c8a0", HUM, "#2a2018")),
 ("oro_haji", "Oro Haji", "Tea Master of the Tea Gardens", 66, "nh_tea", 4, 1,
  ["Oro Haji, Tea Master. Sit. The first steep is for you. The second is for the hour. The third I save for the argument you will have with the person next to you.", "Every row on that hill has a name, a harvest and an enemy. They are all my favourite.", "Tea is slow on purpose. Hurry it and it forgets what it came to say."],
  L("male", "lean", "buzz", "none", "mature", "warm", "apron", "ladle", "rolled sleeve", "grounded", "scarf", "#3a7a5a", "#e8dcc0", HUM, "#9a9a9a")),
 ("bo_vesper", "Bo Vesper", "Clerk of the Maritime Guild", 34, "nh_guild", 5, 1,
  ["Bo Vesper, Guild Clerk. If it floats, I keep a form for it. If it sinks, I keep two.", "The Guild sets the lanes, checks the hulls and rings the storm bell. You can sign the book here. Merchants sign twice, and the second signature is the one I check.", "Charts are on the long table. Please do not draw on them, however good the sea looks."],
  L("male", "athletic", "slick", "none", "round", "smile", "coat", "scroll", "cross-body strap", "forward lean", "coat hem", "#2a5a8a", "#e8c878", HUM, "#1a1410")),
 ("sun_ae_marrow", "Sun-Ae Marrow", "Keeper of the Mountain Temple", 58, "nh_temple", 4, 1,
  ["Sun-Ae Marrow, Keeper of the Temple. We ring the bell once for every ship still at sea. It has been a long season.", "Do not worry about what you believe. We only ask whether you are hungry, tired, or lost. Two of the three we can fix before breakfast.", "On the clearest mornings you can see the mainland from the top step. It is a long smudge, and it looks back."],
  L("female", "lean", "braid", "none", "mature", "warm", "gown", "herb", "none", "graceful", "scarf", "#a8323a", "#e8d098", HUM, "#6a6a6a")),
]
nj = load("data/npcs.json"); N = nj["npcs"]; sj = load("data/sprites.json")
bank_stage = [{"has": {"bank_deed": 1, "banknote_stack": 1}, "unless": ["nanhaiBankSeen"], "set": ["nanhaiBankSeen"], "lines": ["Lian Quill lifts her eyes from the ledger. 'Forgive me. Is that a Banknote Stack? And an Equity Statement stamped in three languages?'", "'I have only seen these twice. Once in a museum, once in a nightmare. You are carrying a controlling share of a bank.'", "'Not this bank, not yet. But the Jade banking houses will want a word. Keep the papers close. Come back when you are ready to talk about it properly.'"], "toast": "The Bank Manager recognized your papers"}]
for k, (pid, name, role, age, bid, dx, dy, lines, Lk) in enumerate(P):
    b = byid[bid]; x, y = b["door"][0] + dx, b["door"][1] + dy
    while get(x, y) not in ".n": y += 1
    npc = {"id": pid, "name": name, "x": x, "y": y, "cloak": Lk["primary"], "skin": Lk["skin"], "role": role, "where": "Nanhai Island", "lines": lines, "proposed": True, "still": True,
           "bio": f"{role}. PROPOSED character, DRAFT lines.", "likes": ["green_tea"], "tags": "original fantasy RPG Jade Sea character"}
    if pid == "lian_quill": npc["stages"] = bank_stage
    upsert(N, npc); r = rec(pid, name, age, 41000 + k, Lk); r["kingdom"] = "Jade Sea (Kingdom 8)"; r["variant"] = "exp1_nanhai_" + pid; r["species"] = "human"; sj["people"][pid] = r
save("data/npcs.json", nj); save("data/sprites.json", sj)
ch = load("docs/lore/characters.json"); grp = ch["people"].setdefault("Kingdom 8: Nanhai (proposed)", [])
for pid, name, role, age, bid, dx, dy, lines, Lk in P:
    upsert(grp, {"name": name, "where": "Nanhai Island", "who": f"{role}, age {age}.", "unique": "Lives and works on Nanhai Island, the gateway to Kingdom 8.", "design": {"appearance": f"{Lk['hairstyle'].capitalize()} hair, {Lk['outfit']}, {Lk['prop']}.", "signature": Lk["prop"], "hook": "Nanhai Island."}, "setting": "The Jade Sea", "kingdom": "Jade Sea (Kingdom 8)", "design_status": "draft", "proposed": True}, key="name")
save("docs/lore/characters.json", ch, 2)
print("Nanhai built:", len(BLD), "buildings,", len(P), "people")
