#!/usr/bin/env python3
"""v0.37.1 The Spells of the Two Kingdoms (DRAFT). Idempotent. Run AFTER tools/build_lumot.py and BEFORE tools/build_world.py (it needs nothing from the map).
Four spells, two from Shademere and two for the road to Oriomark, taught for free by two Kingdom 6 mages (proposed). Each lesson also gives a readable note (a bag item with note lines),
and Lumen keeps a memory of each. Learning one spell of each land is what opens Alex's lair gate (world gate needSpells, js/world.js).
Every character and line is DRAFT until Nate reviews it. Player-facing text: conversational, no em dashes."""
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

SPELLS = [
 {"id": "white.swampsalve", "school": "white", "tier": 2, "land": "shademere", "name": "Swamp Salve", "mana": 22, "heal": 20, "cooldown": 8,
  "blurb": "Herb magic from Kawayan. A warm green light closes wounds faster than Mend of the Tide. DRAFT lore."},
 {"id": "red.lanternflare", "school": "red", "tier": 2, "land": "shademere", "name": "Lantern Flare", "mana": 24, "damage": 28, "radius": 104, "cooldown": 11, "element": "light",
  "blurb": "A flash of lamplight bursts out of you and hits every foe close by. The Lit Lamp keepers taught it to the guides. DRAFT lore."},
 {"id": "red.dustdevil", "school": "red", "tier": 3, "land": "oriomark", "name": "Dust Devil", "mana": 26, "cooldown": 9, "shot": {"range": 280, "damage": 13, "freeze": {"chance": 0.25, "secs": 2}}, "element": "earth",
  "blurb": "A spinning whirl of red dust flies at the nearest foe. It hurts, and sometimes blinds them in place. Guides carried it back from the Unlit Road. DRAFT lore."},
 {"id": "white.billabong", "school": "white", "tier": 3, "land": "oriomark", "name": "Billabong Ward", "mana": 28, "cooldown": 40, "barrier": {"seconds": 14, "every": 1.5, "heal": 2, "damage": 2, "radius": 62},
  "blurb": "A ring of still water circles you for fourteen seconds. It mends you a little and splashes foes that step too close. A road spell from the dry country. DRAFT lore."}]
mj = load("data/magic.json")
for sp in SPELLS: upsert(mj["spells"], sp)
save("data/magic.json", mj)

NOTES = {
 "white.swampsalve": ("note_swamp_salve", "Mayumi's note: Swamp Salve", ["Swamp Salve is a heal. Cast it with Z when it is your active spell, or put it in a quick slot (1 to 4) or on the magic wheel (Q).", "It costs 22 mana, heals 20 and takes 8 seconds to come back. Mana comes back at one a second, so keep a little in reserve.", "It beats Mend of the Tide for size and costs a little more. Use it between fights, not in the middle of one."]),
 "red.lanternflare": ("note_lantern_flare", "Mayumi's note: Lantern Flare", ["Lantern Flare is a burst around you. Cast it with Z, a quick slot or the magic wheel.", "It costs 24 mana, hits every foe within about three tiles for 28 and takes 11 seconds to come back.", "Stand still, let them come, then flare. It works best when you are surrounded, and badly when you are not."]),
 "red.dustdevil": ("note_dust_devil", "Hari's note: Dust Devil", ["Dust Devil is a shot. Cast it with Z, a quick slot or the magic wheel. It flies at the nearest foe in range.", "It costs 26 mana, reaches about nine tiles, hits for 13 and sometimes (one time in four) blinds the foe for two seconds.", "Good for the dry country, where things come at you in a straight line."]),
 "white.billabong": ("note_billabong_ward", "Hari's note: Billabong Ward", ["Billabong Ward is a ring of water that stays with you for 14 seconds. It mends you a little every second and a half and splashes anything that steps close.", "It costs 28 mana and takes 40 seconds to come back, so cast it at the start of a hard fight, not the end.", "Remember: a quiet pool is the safest thing in the dry country. Be the quiet pool."])}
ij = load("data/items.json"); I = ij["items"]
for sid, (iid, name, lines) in NOTES.items():
    upsert(I, {"id": iid, "name": name, "value": 0, "color": "#e8d8a0", "icon": "feather", "cat": "other", "opens": "note",
               "blurb": "A folded note on how to use a spell you were taught. Read it any time.", "note": {"title": name, "lines": lines, "spell": sid}})
save("data/items.json", ij)

mayumi = look("female", "lean", "braid", "none", "calm", "warm", "robe", "lantern", "none", "graceful", "sash", "#3a6a5a", "#e8e0b0", "#1a1a14", "#8a5a38", "#14100e", "#3a2a1a")
hari = look("male", "athletic", "short", "none", "mature", "calm", "coat", "scroll", "none", "grounded", "scarf", "#8a5a3a", "#e8d0a0", "#2a1a14", "#8a5a38", "#a8a8a8", "#3a2a1a")
P = [("mayumi_dalangin", "Mayumi Dalangin", "Swamp lantern-mage", "Kawayan", 41, 30, 806, 440, mayumi,
      ["Mayumi Dalangin. I teach the lamp-and-herb magic of Kawayan. It is mostly patience with a little fire in it.", "Two lessons, both free. Everyone who walks the boardwalk should know how to close a wound and how to throw a little light.", "Come back if you lose a note. I will write another. I write very small."],
      [("white.swampsalve", "mayumiSalve", ["Swamp Salve first. Cup your hands, think of green, and let the warmth out. There. It works better than it looks.", "I wrote it all down for you. Open the note in your bag whenever you forget. Lumen will remember it too, he listens more than he lets on."]),
       ("red.lanternflare", "mayumiFlare", ["Now Lantern Flare. It is the lamp, turned all the way up for a moment. Close your eyes first. You will forget, and it will be worth it.", "Another note for the bag. Both are free. A lamp keeper never charges for light."])]),
     ("hari_dimasalang", "Hari Dimasalang", "Road-mage", "Lumot", 47, 31, 806, 330, hari,
      ["Hari Dimasalang. I teach the road magic, the kind the guides brought back from the Unlit Road. Dust and water, mostly.", "Free, both of them. The road will want you to know them, and so will whoever is at the end of it.", "I have never been past the second lamp. I teach what the guides told me. They were very particular."],
      [("red.dustdevil", "hariDust", ["Dust Devil. Hold out one hand, palm flat, and turn it as if you were stirring tea. The dust will do the rest. Do not stir the tea indoors.", "I wrote the notes in my own bad hand. Read them from your bag any time. Lumen has already taken notes of his own."]),
       ("white.billabong", "hariBillabong", ["Billabong Ward. Think of a pool at noon, so still the sky sits in it. Let that stillness stand around you.", "The note is in your bag. And one more thing, from me: whatever waits at the end of the road, a still pool beats a loud one."])])]
nj = load("data/npcs.json"); N = nj["npcs"]; sj = load("data/sprites.json")
for pid, name, role, where, age, k, x, y, L, lines, sp in P:
    d = {"id": pid, "name": name, "x": x, "y": y, "cloak": L["primary"], "skin": L["skin"], "role": role, "where": where, "lines": lines, "proposed": True,
         "bio": f"{role}, from {where}. PROPOSED character, DRAFT lines.", "likes": ["bread"], "tags": "original fantasy RPG Shademere mage",
         "stages": [{"if": [], "unless": [flag], "spell": spid, "set": [flag], "give": {NOTES[spid][0]: 1}, "toast": "Learned " + next(s["name"] for s in SPELLS if s["id"] == spid),
                     "log": "{house} was taught " + next(s["name"] for s in SPELLS if s["id"] == spid) + f" by {name}", "lines": ls} for spid, flag, ls in sp]}
    upsert(N, d)
    r = rec(pid, name, age, 36600 + k, L); r["kingdom"] = where + " (Shademere)"; r["variant"] = "exp1_lumot_" + pid; sj["people"][pid] = r
save("data/npcs.json", nj); save("data/sprites.json", sj)

fj = load("data/familiar.json")
MEM = [("lumen-salve", "mayumiSalve", "Swamp Salve", "Mayumi taught you Swamp Salve and I wrote it down. Cup your hands, think of green. It heals 20 and takes 8 seconds to come back."),
       ("lumen-flare", "mayumiFlare", "Lantern Flare", "Lantern Flare is the lamp turned all the way up for a moment. I like it. I am a little jealous. It hits everything close by for 28."),
       ("lumen-dust", "hariDust", "Dust Devil", "Hari's Dust Devil: stir the air with one flat hand. It flies at the nearest foe, hurts a bit and sometimes blinds them. I will remember the stirring."),
       ("lumen-pool", "hariBillabong", "Billabong Ward", "Billabong Ward is a quiet pool that stays with you for 14 seconds. I think I understand it. It is how I feel when you are asleep.")]
for mid, flag, title, text in MEM: upsert(fj["memories"], {"id": mid, "flag": flag, "title": title, "text": text})
save("data/familiar.json", fj)

ch = load("docs/lore/characters.json")
grp = ch["people"].setdefault("Shademere: Lumot (proposed)", [])
for pid, name, role, where, age, k, x, y, L, lines, sp in P:
    upsert(grp, {"name": name, "where": where, "who": f"{role}, age {age}, from {where}.", "unique": "Teaches the Shademere and Oriomark road spells for free.",
      "design": {"appearance": f"{L['hairstyle'].capitalize()} hair, {L['outfit']}, {L['prop']}.", "signature": L["prop"], "hook": "Writes a note for every lesson."}, "setting": "Shademere", "kingdom": "Shademere", "design_status": "draft", "proposed": True}, key="name")
save("docs/lore/characters.json", ch, 2)
print("k6 spells: 4 spells, 4 notes, 2 mages, 4 Lumen memories")
