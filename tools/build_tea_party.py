#!/usr/bin/env python3
"""v0.36.6 The Tea Party Guild at Merienda Green, Kingdom 6, on the outer (north) border (DRAFT; original characters, inspired only by an adventurer-guild feel). Idempotent.
Run AFTER tools/build_lumot.py and BEFORE tools/build_world.py. The map (the town, its eight buildings and lamps) is in tools/build_world.py (TP_*).
This file writes the data: the seven recruitable members (follower entries, signature weapons, a duel each in data/jon.json), eight townspeople, shops, items, housing lots, World Map entries and the lore registry.
Every character is proposed and every line is DRAFT until Nate reviews it. Player-facing text: conversational, no em dashes."""
import json, pathlib, sys
R = pathlib.Path(__file__).resolve().parent.parent
sys.path.insert(0, str(R / "tools"))
from tea_party_data import M, LOCALS
def load(p): return json.loads((R / p).read_text())
def save(p, o, ind=1): (R / p).write_text(json.dumps(o, indent=ind, ensure_ascii=False) + "\n")
def upsert(lst, o, key="id"):
    for i, x in enumerate(lst):
        if x.get(key) == o[key]: lst[i] = o; return
    lst.append(o)
src = (R / "tools" / "build_anvil_plaza.py").read_text().split("# id, name, role, homeland")[0]
ns = {"__file__": str(R / "tools" / "build_anvil_plaza.py")}; exec(compile(src, "ap_head", "exec"), ns); rec = ns["rec"]
# items
ij = load("data/items.json"); I = ij["items"]
for it in [
 {"id": "hibiscus_tea", "name": "Hibiscus tea", "value": 9, "color": "#b0304a", "use": {"heal": 22, "label": "Drink"}, "blurb": "A ruby-red tea, tart and bright, served hot with a slice of calamansi. It stains the cup and improves the mood.", "icon": "pile", "cat": "food"},
 {"id": "ube_cake", "name": "Ube cake", "value": 14, "color": "#8a5aa8", "use": {"heal": 36, "label": "Eat"}, "blurb": "A soft purple cake with a thin cream top. Nao eats four before anyone else has sat down.", "icon": "pile", "cat": "food"},
 {"id": "merienda_box", "name": "Merienda box", "value": 30, "color": "#d8a860", "use": {"heal": 52, "label": "Eat"}, "blurb": "A box of snacks, a little tea and a napkin with a note. The note says: come back.", "icon": "pile", "cat": "food"}]:
    upsert(I, it)
save("data/items.json", ij)
# shops
bj = load("data/businesses.json"); SH = bj["shops"]
SH["tp_inn"] = {"keeper": "Ate Merced Valdez", "proposed": True, "greeting": "Beds, blankets, breakfast. Take your shoes off, the floor is the nicest part.",
  "buys": ["adobo", "sinigang", "bibingka", "rice", "hibiscus_tea", "ube_cake"], "sells": [{"id": "buy_bibingka3", "name": "Bibingka", "price": 10, "give": {"bibingka": 1}}, {"id": "buy_hibiscus", "name": "Hibiscus tea", "price": 11, "give": {"hibiscus_tea": 1}}],
  "rooms": [{"id": "rest", "name": "A cushion by the window", "kind": "rest", "fee": 3, "blurb": "Rest an hour and heal fully."}, {"id": "night", "name": "A bed with a ribbon on it", "kind": "night", "fee": 10, "after": 18, "blurb": "Sleep until 6 am. Open after 6 pm."}]}
SH["tp_teahouse"] = {"keeper": "Tito Manalo", "proposed": True, "greeting": "Sit at the long table. Anywhere but the end. Nobody sits at the end alone.",
  "buys": ["green_tea", "black_tea", "honey_tea", "lotus_tea", "tea_mochi", "hibiscus_tea", "ube_cake"],
  "sells": [{"id": "buy_green_tea", "name": "Green tea", "price": 9, "give": {"green_tea": 1}}, {"id": "buy_hibiscus2", "name": "Hibiscus tea", "price": 11, "give": {"hibiscus_tea": 1}}, {"id": "buy_ube", "name": "Ube cake", "price": 18, "give": {"ube_cake": 1}}, {"id": "buy_mochi", "name": "Tea mochi", "price": 12, "give": {"tea_mochi": 1}}]}
SH["tp_loft"] = {"keeper": "Pining Ocampo", "proposed": True, "greeting": "Touch nothing with jam on your hands. Everything else is fair game.",
  "buys": ["pina_cloth", "silk_bolt", "batik_cloth", "wool", "abaca_rope"], "sells": [{"id": "buy_pina2", "name": "Piña cloth", "price": 74, "give": {"pina_cloth": 1}}, {"id": "buy_wool2", "name": "Wool", "price": 16, "give": {"wool": 1}}]}
SH["tp_spring"] = {"keeper": "Kuya Boyet Salazar", "proposed": True, "greeting": "Rinse first, then in you go. The towels are on the left. The grudges stay on the right.",
  "buys": ["green_tea", "calamansi"], "sells": [{"id": "ts_green", "name": "Green tea", "price": 9, "give": {"green_tea": 1}}, {"id": "ts_cal", "name": "Calamansi", "price": 6, "give": {"calamansi": 1}}],
  "rooms": [{"id": "rest", "name": "A bench in the steam", "kind": "rest", "fee": 2, "blurb": "Rest an hour and heal fully."}, {"id": "bath", "name": "The teapot basin", "kind": "bath", "fee": 6, "blurb": "A long soak in the copper teapot. Restores your mana."}, {"id": "night", "name": "A mat by the warm stones", "kind": "night", "fee": 9, "after": 18, "blurb": "Sleep until 6 am. Open after 6 pm."}]}
SH["tp_market"] = {"keeper": "Mareng Tess Gatchalian", "proposed": True, "greeting": "A box for the road? Everyone needs a box for the road. It says you are expected somewhere.",
  "buys": ["tea_set", "honey_tea", "green_tea", "black_tea", "rice", "bibingka", "suman", "ube_cake"],
  "sells": [{"id": "buy_merienda", "name": "Merienda box", "price": 40, "give": {"merienda_box": 1}}, {"id": "buy_black_tea", "name": "Black tea", "price": 10, "give": {"black_tea": 1}}, {"id": "buy_suman3", "name": "Suman", "price": 8, "give": {"suman": 1}}]}
save("data/businesses.json", bj)
# townspeople
nj = load("data/npcs.json"); N = nj["npcs"]; sj = load("data/sprites.json")
def add_person(pid, name, role, age, k, x, y, lines, L, extra=None):
    d = {"id": pid, "name": name, "x": x, "y": y, "cloak": L["primary"], "skin": L["skin"], "role": role, "where": "Merienda Green", "lines": lines, "proposed": True,
         "bio": f"{role}. PROPOSED character, DRAFT lines.", "likes": ["bread"], "tags": "original fantasy RPG Tea Party Guild character"}
    if extra: d.update(extra)
    upsert(N, d)
    r = rec(pid, name, age, 36700 + k, L); r["kingdom"] = "Merienda Green (Shademere)"; r["variant"] = "exp1_teaparty_" + pid
    sj["people"][pid] = r
for P in LOCALS: add_person(P["id"], P["name"], P["role"], P["age"], P["k"], P["x"], P["y"], P["lines"], P["look"])
def named(pid):   # the seven are named characters: the same 64x64 Royal Papercraft v6 build as Jon Saphir
    r = sj["people"][pid]; r["preset"].update(canvas_size="64x64", head_to_body_ratio="1:5", animation_frames={"idle": 6, "walk": 8, "action": 8}); r["border"] = True
for k, m in enumerate(M): add_person(m["npc"], m["name"], f'{m["role"]} of the Tea Party Guild', m["age"], 20 + k, m["x"], m["y"], m["npclines"], m["look"], {"tea_party": m["id"]})
for m in M: named(m["npc"])
save("data/npcs.json", nj); save("data/sprites.json", sj)
# signature weapons
wj = load("data/weapons.json")
for m in M:
    w = m["weapon"]
    upsert(wj["weapons"], {"id": w["id"], "name": w["name"], "family": w["family"], "tier": "super", "color": w["color"], "unique": True,
        "source": {"kind": "follower", "hint": f'Carried by {m["name"]} of the Tea Party Guild, who joins you after a fair duel on Merienda Green'}, "blurb": w["blurb"]})
save("data/weapons.json", wj)
# followers
fj = load("data/followers.json")
for m in M:
    f = m["follower"]
    ent = {"id": m["npc"], "role": "combat", "roleLabel": f["roleLabel"], "duel": m["id"], "teaParty": True, "join": f["join"],
           "advice": [({"on": "place", "place": a[1], "text": a[2]} if a[0] == "place" else {"on": "night", "text": a[2]}) for a in f["advice"]],
           "buffName": f["buffName"], "buffText": f["buffText"], "weapon": m["weapon"]["id"], "hit": f["hit"], "everyMs": f["everyMs"], "power": f["power"],
           "talk": {"join": m["talk"]["join"], "kinship": m["talk"]["kin"], "romance": m["talk"]["rom"], "later": {"any": m["talk"]["later"]["any"], "kinship": m["talk"]["later"]["kin"], "romance": m["talk"]["later"]["rom"]}}}
    upsert(fj["followers"], ent)
save("data/followers.json", fj)
# duels (data/jon.json): the same boss rules as the Spark Wands duel; the gimmick is data
jj = load("data/jon.json")
for m in M:
    d = dict(m["duel"]); ai = {k: {"name": v[0], "color": v[1]} for k, v in d.pop("ai").items()}
    hp, dmg, spd, xp, hitMs = d.pop("hp"), d.pop("damage"), d.pop("speed"), d.pop("xp"), d.pop("hitMs"); d.pop("healPct", None) if d.get("healPct") == 0.0 else None
    d["ai"] = ai
    jj["duels"][m["id"]] = {"npc": m["npc"], "name": m["name"], "gimmick": m["gimmick"], "teaParty": True,
        "def": {"id": m["npc"], "name": m["name"], "jon": True, "duel": d, "art": "tp_" + m["id"], "paper": m["art"], "size": [64, 64], "hp": hp, "damage": dmg, "speed": spd, "xp": xp, "hitMs": hitMs, "meleeMult": 0.5, "mechanic": "duel", "duelId": m["id"]},
        "gold": m["gold"], "cooldownDays": 1, "ask": m["ask"], "yes": m["yes"], "no": m["no"], "start": m["start"], "win": m["win"], "winFirst": m["winFirst"], "loss": m["loss"], "flee": m["flee"], "busy": m["busy"],
        "logWin": m["logWin"], "logLoss": m["logLoss"]}
save("data/jon.json", jj)
# housing
lj = load("data/land.json")
for b in lj["blueprints"]:
    if b["id"] in ("kubo_house", "bato_house") and "merienda" not in b["places"]: b["places"].append("merienda")
S = "Hamin Salonga"
for p in [{"id": "mg_kubo1", "name": "Green Lot 1", "place": "merienda", "rect": [848, 272, 5, 4], "size": "small", "price": 580, "seller": S, "blurb": "A small lot at the east end of the Green, close enough to hear the hall bell."},
          {"id": "mg_bato1", "name": "Teacup Lot", "place": "merienda", "rect": [856, 274, 7, 5], "size": "medium", "price": 1700, "seller": S, "blurb": "A wide lot past the spring, with room for a long table and a good rumor."}]:
    upsert(lj["plots"], p)
save("data/land.json", lj)
# trees
tj = load("data/trees.json")
upsert(tj["groves"], {"place": "merienda", "on": ".", "n": 24, "mix": {"mango_tree": 3, "banana_plant": 3, "coconut_palm": 2}}, key="place")
save("data/trees.json", tj)
# world map
wm = load("data/worldmap.json")
upsert(wm["markers"], {"id": "merienda", "icon": "house", "kind": "town", "major": True})
for a in wm["atlas"]:
    if a["id"] == "shademere":
        a["rect"] = [700, 252, 920, 540]; a["blurb"] = "The sea lane north, the gulf, Kawayan, the swamp boardwalk, Lumot and Merienda Green on the outer border."
        a["sold"] = [x for x in a["sold"] if x != "tp_market"]   # the chart is sold where the shop stocks it (Kawayan, Lumot)
for z in wm["plan"]["zones"]:
    if z["id"] == "k6": z["rect"] = [700, 252, 919, 540]
    if z["id"] == "k7": z["rect"] = [700, -40, 919, 248]
wm["plan"]["route"] = [[748, 566], [758, 500], [815, 452], [815, 340], [815, 270], [880, 215], [860, 150], [860, -10]]
save("data/worldmap.json", wm)
# lore registry (DRAFT)
ch = load("docs/lore/characters.json")
grp = ch["people"].setdefault("Tea Party Guild (proposed)", [])
for m in M:
    L = m["look"]; upsert(grp, {"name": m["name"], "where": "Merienda Green", "who": f'{m["role"]} of the Tea Party Guild, age {m["age"]}, {m["follower"]["roleLabel"].lower()}.', "unique": "Recruitable only after a fair 1-on-1 duel on the Green.",
      "design": {"appearance": f"{L['hairstyle'].capitalize()} hair, {L['outfit']}, {L['prop']}.", "signature": m["weapon"]["name"], "hook": m["gimmick"]}, "setting": "Shademere", "kingdom": "Shademere", "design_status": "draft", "proposed": True}, key="name")
for P in LOCALS:
    upsert(grp, {"name": P["name"], "where": "Merienda Green", "who": f'{P["role"]}, age {P["age"]}.', "unique": "Lives and works on Merienda Green.", "design": {"appearance": f"{P['look']['hairstyle'].capitalize()} hair, {P['look']['outfit']}.", "signature": P["look"]["prop"], "hook": "Tea Party town."}, "setting": "Shademere", "kingdom": "Shademere", "design_status": "draft", "proposed": True}, key="name")
save("docs/lore/characters.json", ch, 2)
# v0.36.7 the rank board, the Roll of Seven and the deeds (data only; state is flags)
jj = load("data/jon.json")
jj["teaParty"] = {"keepers": ["sol_arceo", "mang_ruben_castillo"], "name": "The Tea Party Guild", "town": "Merienda Green",
  "blurb": "Seven adventurers, one long table. Nobody joins by signing. Each of them is met in a fair duel on the Green, and each signs the Roll when they decide you are worth the road.",
  "ranks": [
   {"wins": 0, "name": "Visitor", "blurb": "You have found the Green. Say hello to someone."},
   {"wins": 1, "name": "Guest of the Table", "blurb": "One cushion has your name on it now.", "reward": {"gold": 100, "items": {"hibiscus_tea": 2}}},
   {"wins": 2, "name": "Tablemate", "blurb": "You are expected at tea.", "reward": {"gold": 150, "items": {"merienda_box": 2}}},
   {"wins": 3, "name": "Regular", "blurb": "Tito sets your cup out before you ask.", "reward": {"gold": 200, "items": {"ube_cake": 3}}},
   {"wins": 4, "name": "Fellow of the Green", "blurb": "More than half of them have decided about you.", "reward": {"gold": 300, "items": {"hibiscus_tea": 4}}},
   {"wins": 5, "name": "Keeper of a Cushion", "blurb": "Five names on the Roll. The hall is warmer when you walk in.", "reward": {"gold": 400, "items": {"merienda_box": 3}}},
   {"wins": 6, "name": "Nearly Seven", "blurb": "One cushion left. Everyone has an opinion about whose.", "reward": {"gold": 500, "items": {"ube_cake": 5}}},
   {"wins": 7, "name": "The Seventh Cushion", "blurb": "Seven names, one long table, and a place for you at the end of it. Nobody sits at the end alone.", "reward": {"gold": 1000, "items": {"merienda_box": 5}}}],
  "hints": {"unmet": "Somewhere on the Green. Say hello first.", "met": "Challenge them on the Green. Win a fair duel and they will think about it.", "tried": "You have seen their style. Come back tomorrow and try again.", "won": "The Roll is signed. Press F when you are ready to travel together.", "waiting": "Signed, and waiting at home until you call.", "party": "Traveling with you."}}
save("data/jon.json", jj)
cj = load("data/crest.json")
for d in [{"id": "tea:first", "category": "combat", "name": "A Seat at the Table", "icon": "chalice", "description": "Win your first duel on Merienda Green and sign the Roll of Seven.", "when": {"type": "duels", "ids": [m["id"] for m in M], "count": 1}},
          {"id": "tea:four", "category": "combat", "name": "Half the Table", "icon": "lantern", "description": "Win four Tea Party duels.", "when": {"type": "duels", "ids": [m["id"] for m in M], "count": 4}},
          {"id": "combat:tea_party", "category": "combat", "name": "Tea for Seven", "icon": "chalice", "description": "Win all seven Tea Party duels. The Roll of Seven is complete.", "when": {"type": "duels", "ids": [m["id"] for m in M], "count": 7}}]:
    upsert(cj["deeds"], d)
save("data/crest.json", cj)
print("tea party: 7 members (duels, followers, weapons), 8 townspeople, 5 shops, 3 items, 2 lots")
