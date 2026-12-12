#!/usr/bin/env python3
"""v0.31 The Link to Kingdom 5 (DRAFT): the Tidegate, a harbor island east of Lienhoa, a chained sea gate and Coral Gate Landing beyond it. Idempotent. Run BEFORE tools/build_world.py.
Indonesia inspired (lightly: the full region comes in v0.32). The map is in tools/build_world.py. This file writes the data: items, two shops, seven people, the
Writ of the Tides quest (two ways to earn passage), sea zones, trees, one hidden box and the lore registry.
Every character is proposed (proposed: true) and every line is DRAFT until Nate reviews it. Player-facing text: conversational, no em dashes."""
import json, pathlib
R = pathlib.Path(__file__).resolve().parent.parent
def load(p): return json.loads((R / p).read_text())
def save(p, o, ind=1): (R / p).write_text(json.dumps(o, indent=ind, ensure_ascii=False) + "\n")
def upsert(lst, o, key="id"):
    for i, x in enumerate(lst):
        if x.get(key) == o[key]: lst[i] = o; return
    lst.append(o)
src = (R / "tools" / "build_anvil_plaza.py").read_text().split("# id, name, role, homeland")[0]
ns = {"__file__": str(R / "tools" / "build_anvil_plaza.py")}; exec(compile(src, "ap_head", "exec"), ns); rec, look = ns["rec"], ns["look"]
# ---------- items ----------
ij = load("data/items.json"); I = ij["items"]
for it in [
 {"id": "nasi_goreng", "name": "Nasi goreng", "value": 10, "color": "#c8803a", "use": {"heal": 30, "label": "Eat"}, "blurb": "Fried rice with sweet soy, shallots and a fried egg on top. A sailor's favorite.", "icon": "pile", "cat": "food"},
 {"id": "teh_manis", "name": "Sweet tea", "value": 6, "color": "#a8602a", "use": {"heal": 12, "label": "Drink"}, "blurb": "Strong black tea with a great deal of sugar. It is, technically, a hug.", "icon": "mug", "cat": "drink"},
 {"id": "clove", "name": "Cloves", "value": 11, "color": "#6a3a22", "blurb": "Tiny dark nails of spice. The coast's oldest cargo.", "icon": "pile", "cat": "material"},
 {"id": "nutmeg", "name": "Nutmeg", "value": 14, "color": "#8a5a3a", "blurb": "A hard brown seed that smells like a warm kitchen on a cold night.", "icon": "pile", "cat": "material"},
 {"id": "batik_cloth", "name": "Batik cloth", "value": 40, "color": "#3a4a8a", "blurb": "Cloth dyed in patterns drawn with hot wax. Every pattern has a name and some have a rumor.", "icon": "pile", "cat": "treasure"}]:
    upsert(I, it)
save("data/items.json", ij)
# ---------- shops ----------
bj = load("data/businesses.json"); SH = bj["shops"]
SH["tg_customs"] = {"keeper": "Sari Lestari", "greeting": "Pearls, cloves, cloth. Put them on the scale and we will both know what they are worth. I will write it down twice.", "proposed": True,
  "buys": ["pearl", "black_pearl", "conch_shell", "sea_glass", "clove", "nutmeg", "batik_cloth", "silk_bolt", "paper_lantern"],
  "sells": [{"id": "buy_clove", "name": "Cloves", "price": 14, "give": {"clove": 1}}, {"id": "buy_nutmeg", "name": "Nutmeg", "price": 18, "give": {"nutmeg": 1}}, {"id": "buy_batik", "name": "Batik cloth", "price": 52, "give": {"batik_cloth": 1}}]}
SH["tg_inn"] = {"keeper": "Bagus Pratama", "greeting": "Fried rice, sweet tea and a bed over the water. In that order, or any order you like.", "proposed": True,
  "buys": ["nasi_goreng", "rice", "egg", "teh_manis", "black_tea", "clove", "coconut"],
  "sells": [{"id": "buy_nasi", "name": "Nasi goreng", "price": 12, "give": {"nasi_goreng": 1}}, {"id": "buy_teh", "name": "Sweet tea", "price": 7, "give": {"teh_manis": 1}}, {"id": "buy_coconut", "name": "Fresh coconut", "price": 6, "give": {"coconut": 1}}],
  "rooms": [{"id": "rest", "name": "A bench on the verandah", "kind": "rest", "fee": 3, "blurb": "Rest an hour and heal fully."}, {"id": "night", "name": "A room over the chain", "kind": "night", "fee": 10, "after": 18, "blurb": "Sleep until 6 am. Open after 6 pm."}]}
save("data/businesses.json", bj)
# ---------- people ----------
P = [
 ("wayan_suryadi", "Wayan Suryadi", "Harbor master of the Tidegate", "the Tidegate", 56, 0, 607, 602,
  ["Wayan Suryadi, harbor master. The chain across the gate is for counting, not for keeping out. I like to know who is coming in. It is manners.", "The coast beyond is Thalassor. To pass, you need the Writ of the Tides. The envoy hands it out, and she has opinions about gifts.", "Take your time. The tide is in no hurry and neither is she."],
  look("male", "stocky", "buzz", "none", "mature", "calm", "coat", "scroll", "none", "grounded", "scarf", "#2a6a8a", "#e8e0c8", "#1a2a3a", "#8a5a38", "#a8a8a8", "#3a2a1a")),
 ("sari_lestari", "Sari Lestari", "Customs clerk and pearl broker", "the Tidegate", 42, 1, 616, 602,
  ["Sari Lestari. I weigh, I stamp, I write it down twice. The second time is for the sea.", "Pearls from the isles are in high demand along the coast. Cloves and cloth go the other way. We are a very small, very busy hinge.", "Honest scales make friends of everybody, eventually. Eventually is the hard part."],
  look("female", "lean", "updo", "none", "calm", "smile", "coat", "scroll", "none", "graceful", "scarf", "#c8a050", "#f0e0b0", "#2a1a14", "#8a5a38", "#14100e", "#3a2418")),
 ("ketut_arimbawa", "Ketut Arimbawa", "Lighthouse keeper", "the Tidegate", 63, 2, 625, 602,
  ["Ketut Arimbawa. The lamp is green so the ships from the east know which gate is the right one. The wrong one has teeth.", "I talk to the lamp at night. It does not answer, which is what I like most about it.", "Every rung of the ladder has a name scratched on it. Some are sailors. Some are my children. Some, honestly, are complaints."],
  look("male", "lean", "short", "none", "mature", "calm", "robe", "lantern", "none", "grounded", "sash", "#2f6a4a", "#f0e8c8", "#1a2a3a", "#7a4a2e", "#d8d8d8", "#3a2a1a")),
 ("dewi_anggraini", "Dewi Anggraini", "Envoy of Thalassor", "Thalassor", 45, 3, 634, 602,
  ["Dewi Anggraini, speaking for Thalassor at the Tidegate. Welcome. The tea is hot and the cushion at the head of the room is not for you. Everything else is.", "To cross the gate, a gift from the isles is the custom: three lagoon pearls, or one black pearl for a bolder hand. The pearls tell us you can dive, and that you honor the water.", "Bring the gift, and I will write the Writ of the Tides myself. The chain will lift the same hour."],
  look("female", "athletic", "updo", "none", "mature", "smile", "robe", "scroll", "none", "graceful", "scarf", "#7a3a2a", "#e8c870", "#2a1a14", "#8a5a38", "#14100e", "#3a2418")),
 ("bagus_pratama", "Bagus Pratama", "Innkeeper", "the Tidegate", 51, 4, 610, 612,
  ["Bagus Pratama. I feed everyone who arrives at the gate, cleared or not. A hungry sailor is the same trouble in any language.", "The fried rice has a secret ingredient. It is patience, and also soy sauce.", "If you hear the lamp creak at night, that is Ketut talking to it. Do not interrupt. It is a very good conversation."],
  look("male", "stocky", "buzz", "none", "round", "warm", "apron", "ladle", "rolled sleeve", "grounded", "sash", "#8a3a2a", "#f0d890", "#2a1a14", "#7a4a2e", "#14100e", "#3a2418")),
 ("made_wirawan", "Made Wirawan", "Watcher of Coral Gate Landing", "Thalassor", 34, 5, 689, 598,
  ["Made Wirawan. Welcome to the other side of the chain. The coast ahead is Thalassor, the first kingdom of the sea, and it has been waiting a while.", "Follow the boardwalk east and you will reach Tirtana, our first harbor town. Spice, silk and a very good cup of coffee. I am keeping the lantern lit for whoever comes after you.", "Take your time looking around. The reef is shallow near the landing, and the dugongs are shy."],
  look("male", "athletic", "short", "none", "warm", "smile", "tunic", "lantern", "rolled sleeve", "graceful", "scarf", "#7a5a3a", "#f0e0a0", "#1a3a3a", "#8a5a38", "#14100e", "#3a2418")),
]
nj = load("data/npcs.json"); N = nj["npcs"]; sj = load("data/sprites.json")
for pid, name, role, home, age, k, x, y, lines, L in P:
    d = {"id": pid, "name": name, "x": x, "y": y, "cloak": L["primary"], "skin": L["skin"], "role": role,
         "where": "Coral Gate Landing" if pid == "made_wirawan" else "The Tidegate", "lines": lines, "proposed": True,
         "bio": f"{role}, from {home}. PROPOSED character, DRAFT lines.", "likes": ["bread"], "tags": "original fantasy RPG Tidegate character"}
    if pid == "wayan_suryadi": d["quest"] = "tidegate_writ"
    if pid == "dewi_anggraini":
        d["stages"] = [
          {"if": [], "unless": ["tidegateOpen"], "atQuest": ["tidegate_writ", 1], "has": {"pearl": 3}, "take": {"pearl": 3}, "set": ["tidegateOpen"], "toast": "The Writ of the Tides", "log": "House {house} earned the Writ of the Tides with a gift of pearls",
           "lines": ["Three lagoon pearls, round and quiet. The isles speak well of you. Here is your Writ of the Tides. The chain will lift within the hour. Safe water, and a good wind."]},
          {"if": [], "unless": ["tidegateOpen"], "atQuest": ["tidegate_writ", 1], "has": {"black_pearl": 1}, "take": {"black_pearl": 1}, "set": ["tidegateOpen"], "toast": "The Writ of the Tides", "log": "House {house} earned the Writ of the Tides with a black pearl",
           "lines": ["A black pearl. That is a very bold gift, and a very old one. Here is your Writ of the Tides. The chain will lift within the hour. Safe water, and a good wind."]}]
    upsert(N, d)
    r = rec(pid, name, age, 31100 + k, L); r["kingdom"] = "The Tidegate (Gate Isles)"; r["variant"] = "exp1_tidegate_" + pid
    sj["people"][pid] = r
save("data/npcs.json", nj); save("data/sprites.json", sj)
# ---------- the quest ----------
qj = load("data/quests.json")
upsert(qj["quests"], {"id": "tidegate_writ", "title": "The Writ of the Tides", "giver": "wayan_suryadi", "kind": "chain", "appearsWhen": [{"type": "flag", "id": "yuholdOpen"}],
  "hint": "Wayan Suryadi says the envoy at the Tidegate can open the chain, for a gift of pearls.",
  "done": [["Wayan", "The chain is up and the sea road is open. Safe water, and mind the reef at the landing."]],
  "steps": [
    {"text": "Hear Wayan Suryadi out.", "dialog": [["Wayan", "The chain across the gate is for counting. To cross it, you need the Writ of the Tides from the envoy, Dewi Anggraini. She is in the pavilion on the north street."], ["Wayan", "The custom is a gift from the isles: three lagoon pearls, or one black pearl. Dive for them in the Twelve Isles, or buy them from the pearl hut. Either is welcome. Nobody asks which."]]},
    {"text": "Give Dewi Anggraini three pearls, or one black pearl.", "wait": {"flag": "tidegateOpen"}, "mapTargets": [{"npc": "dewi_anggraini"}], "again": [["Dewi", "A gift from the isles: three lagoon pearls, or one black pearl. Then I will write your Writ."]]},
    {"text": "Hear Wayan's farewell.", "dialog": [["Wayan", "The Writ is in, the chain is lifting. Thalassor is on the other side. Go well."]]}],
  "reward": {"gold": 150, "flags": {"kingdom5Linked": True}}})
save("data/quests.json", qj)
# ---------- sea zones ----------
zj = load("data/seazones.json")
for z in [{"id": "sz_tidegate", "name": "The Tidegate Strait", "rect": [596, 552, 664, 648], "level": 3, "blurb": "Deep, busy water between the delta and the sea wall. Turtles, octopus and a patient harbor watch."},
          {"id": "sz_coral_approach", "name": "The Thalassor Approach", "rect": [668, 552, 699, 648], "level": 3, "blurb": "Beyond the chain. Bright reef, strong current and the first glimpse of the sea kingdom."}]:
    upsert(zj["zones"], z)
zj["zones"].sort(key=lambda q: {"sz_rift": 0, "sz_trench": 1, "sz_lagoon": 2, "sz_outer_reef": 3, "sz_delta": 4, "sz_tidegate": 5, "sz_coral_approach": 6}.get(q["id"], 7))
save("data/seazones.json", zj)
# ---------- trees ----------
tj = load("data/trees.json")
for b in tj["biomes"]:
    if b["id"] == "islands":
        for pl in ("tidegate", "coral_gate"):
            if pl not in b["places"]: b["places"].append(pl)
upsert(tj["groves"], {"place": "tidegate", "on": "n", "n": 18, "mix": {"coconut_palm": 5, "banana_plant": 2, "beach_almond": 1, "mango_tree": 1}}, key="place")
upsert(tj["groves"], {"place": "coral_gate", "on": "n", "n": 6, "mix": {"coconut_palm": 5, "beach_almond": 2}}, key="place")
save("data/trees.json", tj)
# ---------- hidden box ----------
tj2 = load("data/treasure.json")
upsert(tj2["boxes"], {"id": "sb_tidegate", "place": "tidegate", "x": 620, "y": 585, "reward": {"gold": 130, "items": {"clove": 3, "batik_cloth": 1}}, "rumor": "Ketut says a purple box sits at the foot of the lighthouse stair, where the lamp's shadow falls at dusk."})
save("data/treasure.json", tj2)
# ---------- registry ----------
ch = load("docs/lore/characters.json")
grp = ch["people"].setdefault("Gate Isles: The Tidegate (proposed)", [])
for pid, name, role, home, age, k, x, y, lines, L in P:
    upsert(grp, {"name": name, "where": "Coral Gate Landing" if pid == "made_wirawan" else "The Tidegate", "who": f"{role}, age {age}, from {home}.", "unique": "Lives and works at the Tidegate.",
      "design": {"appearance": f"{L['hairstyle'].capitalize()} hair, {L['outfit']}, {L['prop']}.", "signature": L["prop"], "hook": f"From {home}."}, "setting": "Gate Isles", "kingdom": "Gate Isles", "design_status": "draft", "proposed": True}, key="name")
save("docs/lore/characters.json", ch, 2)
print("tidegate: 5 items, 2 shops, 1 quest, 2 sea zones, 1 hidden box,", len(P), "people")
