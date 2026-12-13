#!/usr/bin/env python3
"""v0.36.20 The Unlit Road: the Kingdom 6 gate and the story of how to reach Kingdom 7 (DRAFT). Idempotent. Run AFTER tools/build_lamp_trail.py and tools/build_swamp_guides.py, BEFORE tools/build_world.py.
Adds the quest `unlit_road` (giver Ramon Abiad, after The Two Halves; accepting it is the blessing), the gate warden Pia Lacson at the north edge of Merienda Green (proposed), her stages, and the registry entry.
The gate itself (flag k7RoadOpen) is in tools/build_world.py (UNLIT_GATE). Kingdom 7 and everything past the gate stay unbuilt; Kingdom 8 stays locked until Kingdom 7 is beaten.
Every line is DRAFT until Nate reviews it. Player-facing text: conversational, no em dashes."""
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

L = look("female", "athletic", "braid", "none", "calm", "calm", "coat", "lantern", "none", "grounded", "scarf", "#5a4a3a", "#e8d8a0", "#1a1a14", "#8a5a38", "#14100e", "#3a2a1a")
nj = load("data/npcs.json"); N = nj["npcs"]; sj = load("data/sprites.json")
OPEN = {"if": ["k7RoadOpen"], "lines": ["The gate is open and it stays open. Walk north when you are ready. Take a lantern. The first mile of the Unlit Road has no lamps yet, only a rope line to hold.", "Past the road is a dry, wide country, and that is all anybody here knows for certain. The folio says more. It is DRAFT, and so is everything I tell you."]}
JON = {"if": ["k7RoadOpen", "jonK7Meet"], "lines": ["A man in blue armor came through here before you, juggling more tabs than a person should carry. He said you would be along, and that he would see you on the far side. He said it twice, in case you were deciding.", "The gate is open and it stays open. The first mile has no lamps yet, only a rope line to hold. Take a lantern."]}
GIVE = {"if": [], "unless": ["k7RoadOpen"], "atQuest": ["unlit_road", 1], "has": {"lamplit_folio": 1, "coconut": 6, "abaca_rope": 2}, "take": {"coconut": 6, "abaca_rope": 2}, "set": ["k7RoadOpen"],
        "toast": "The north gate is open", "log": "House {house} opened the north gate onto the Unlit Road",
        "lines": ["The Lamplit Folio. Good. And six coconuts for oil, two lengths of rope for the line. That is everything the old guides asked for.", "I am unbarring the gate now. It will stay open for you. Mind the first mile: no lamps yet, only the rope."]}
upsert(N, {"id": "pia_lacson", "name": "Pia Lacson", "x": 818, "y": 261, "cloak": L["primary"], "skin": L["skin"], "role": "Warden of the North Gate", "where": "Merienda Green",
  "lines": ["Pia Lacson, warden. This is the north gate of Merienda Green, and past it is the Unlit Road.", "Nobody goes out on the road without the guides' blessing. Kapitan Abiad in Lumot gives it, if he thinks you are ready. He does not give it to people who are only curious.", "If he sends you, bring what he says to bring. The road has rules and every one of them was written after somebody ignored it."],
  "proposed": True, "bio": "Warden of the North Gate, from Merienda Green. PROPOSED character, DRAFT lines.", "likes": ["bread"], "tags": "original fantasy RPG Shademere character",
  "stages": [GIVE, JON, OPEN]})
r = rec("pia_lacson", "Pia Lacson", 37, 36500, L); r["kingdom"] = "Merienda Green (Shademere)"; r["variant"] = "exp1_lumot_pia_lacson"; sj["people"]["pia_lacson"] = r

for x in N:
    if x["id"] == "ramon_abiad": x["quest"] = "unlit_road"; x["stages"] = [t for t in x.get("stages", []) if t.get("set") != ["roadBlessed"]]
save("data/npcs.json", nj); save("data/sprites.json", sj)

qj = load("data/quests.json")
upsert(qj["quests"], {"id": "unlit_road", "title": "The Unlit Road", "giver": "ramon_abiad", "kind": "chain", "appearsWhen": [{"type": "flag", "id": "lampTrailDone"}],
  "hint": "Kapitan Ramon Abiad in Lumot knows what the Lamplit Folio points to: the Unlit Road, north of Merienda Green. The way to Kingdom 7.",
  "done": [["Ramon", "Past the gate already? Good. Lumot will keep the lamp. You go and find out what is at the end of the road."]],
  "steps": [
    {"text": "Show Kapitan Ramon Abiad the Lamplit Folio.", "dialog": [["Ramon", "The Lamplit Folio. Sising wrote to me about it. It points to a road of lamps that the old guides cut, north of the Tea Party green. Nobody has lit them in my lifetime."], ["Ramon", "The gate at the top of Merienda Green is shut. Warden Pia Lacson has the bar. Bring her the folio, six coconuts for lamp oil and two lengths of abaca rope for the line. I will tell her you are coming."]]},
    {"text": "Bring Pia Lacson the folio, six coconuts and two lengths of abaca rope at the north gate of Merienda Green.", "wait": {"flag": "k7RoadOpen"}, "mapTargets": [{"npc": "pia_lacson"}], "again": [["Ramon", "Pia keeps the gate at the north edge of Merienda Green. The folio, six coconuts, two lengths of rope. The Palengke in Kawayan sells the rope and the coconuts."]]},
    {"text": "Look north.", "dialog": [["Pia", "There it is. The Unlit Road. It runs north into a dry, wide country, and past that it is a story. It is DRAFT, so write your own."]]}],
  "reward": {"gold": 800, "flags": {"unlitRoadDone": True}}})
save("data/quests.json", qj)

ch = load("docs/lore/characters.json")
grp = ch["people"].setdefault("Shademere: Lumot (proposed)", [])
upsert(grp, {"name": "Pia Lacson", "where": "Merienda Green", "who": "Warden of the North Gate, age 37, from Merienda Green.", "unique": "Keeps the gate onto the Unlit Road, the way to Kingdom 7.",
  "design": {"appearance": "Braided hair, a plain coat and scarf, a lantern.", "signature": "lantern", "hook": "Will not open the gate for the merely curious."}, "setting": "Shademere", "kingdom": "Shademere", "design_status": "draft", "proposed": True}, key="name")
save("docs/lore/characters.json", ch, 2)
print("unlit road: 1 quest, 1 warden, 1 blessing stage")
