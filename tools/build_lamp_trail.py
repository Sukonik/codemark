#!/usr/bin/env python3
"""v0.36.16 The Two Halves (DRAFT): the Lit Lamp and Drowned Scriptorium lore trail that Jon Saphir hinted at. Idempotent.
Run after tools/build_shademere.py and tools/build_lumot.py. Data only. Every line is DRAFT until Nate reviews it. Player-facing text: conversational, no em dashes."""
import json, pathlib
R = pathlib.Path(__file__).resolve().parent.parent
def load(p): return json.loads((R / p).read_text())
def save(p, o): (R / p).write_text(json.dumps(o, indent=1, ensure_ascii=False) + "\n")
def upsert(lst, o, key="id"):
    for i, x in enumerate(lst):
        if x.get(key) == o[key]: lst[i] = o; return
    lst.append(o)

ij = load("data/items.json")
upsert(ij["items"], {"id": "dry_folio", "name": "Dry folio", "value": 0, "color": "#d8c79a", "blurb": "Pages the Lit Lamp has kept dry for a very long time. They smell of coconut oil and warm glass.", "icon": "feather", "cat": "other"})
upsert(ij["items"], {"id": "lamplit_folio", "name": "Lamplit Folio", "value": 400, "color": "#e8c15a", "blurb": "A dry half and a wet half, finally bound together. The ink brightens when a lamp is near. DRAFT lore.", "icon": "feather", "cat": "treasure"})
save("data/items.json", ij)

nj = load("data/npcs.json"); N = nj["npcs"]
def stage(npc, st):
    n = next(x for x in N if x["id"] == npc); L = n.setdefault("stages", [])
    L[:] = [x for x in L if x.get("set") != st.get("set")]   # appended after the existing stages so they keep their order
    L.append(st)
stage("tala_mangubat", {"if": ["litLampFed", "urulokSlain"], "unless": ["dryHalfGot"], "atQuest": ["two_halves", 1], "set": ["dryHalfGot"], "give": {"dry_folio": 1}, "toast": "Tala gives you the dry folio", "log": "House {house} was given the dry half of the Lamp Archive by Tala Mangubat",
  "lines": [["Tala", "Sising sent you. Of course she did. She has been waiting a long time to be right about something."], ["Tala", "These are the dry pages. The lamp has kept them since before my grandmother, and it only lets them out for someone who fed it and then walked out of a dragon's hill. You did both. Take them. Carefully. They are older than the building."]]})
stage("sising_lacsamana", {"if": ["dryHalfGot"], "unless": ["halvesJoined"], "atQuest": ["two_halves", 2], "has": {"dry_folio": 1}, "take": {"dry_folio": 1}, "give": {"lamplit_folio": 1}, "set": ["halvesJoined"], "toast": "The two halves are joined", "log": "House {house} joined the two halves of the Lamp Archive in Lumot",
  "lines": [["Sising", "Dry half, from the lamp. Wet half, from me. Hold the pages flat for me. There."], ["Sising", "Look at that. The ink comes up where the lamp touched it. It is a keeper's roll. Every name on it tended a light for someone out in the dark. The lamp in Kawayan. The drowned shelf here. And near the bottom, a smudge that I think was once a very long line of fire."]], "history": False})
next(x for x in N if x["id"] == "sising_lacsamana")["quest"] = "two_halves"
save("data/npcs.json", nj)

qj = load("data/quests.json")
upsert(qj["quests"], {"id": "two_halves", "title": "The Two Halves", "giver": "sising_lacsamana", "kind": "chain", "requiresAll": True, "appearsWhen": [{"type": "flag", "id": "litLampFed"}, {"type": "flag", "id": "urulokSlain"}],
  "hint": "Sising Lacsamana in Lumot wants to join the Scriptorium's wet pages with the dry ones the Lit Lamp keeps in Kawayan.",
  "done": [["Sising", "A note arrived while we were reading. One word and a signature. 'Both. J.' I think he has known since the hill road. I choose to find that charming."]],
  "steps": [
    {"text": "Hear Sising Lacsamana out.", "dialog": [["Sising", "Jon Saphir wrote to say he wanted the old books. I told him the lamp in Kawayan keeps the dry half and I keep the wet half. He wrote back one word. 'Both.' I have been thinking about that word."], ["Sising", "You fed the lamp and you felled the beast that nobody could. Tala will give you the dry pages for that, and only for that. Ask her, then bring them here and we will see what the two halves say."]]},
    {"text": "Ask Tala Mangubat for the dry half.", "wait": {"flag": "dryHalfGot"}, "mapTargets": [{"npc": "tala_mangubat"}], "again": [["Tala", "The dry pages are for someone who fed the lamp and walked out of a dragon's hill. Come back when you have done both."]]},
    {"text": "Bring the dry folio to Sising in Lumot.", "wait": {"flag": "halvesJoined"}, "mapTargets": [{"npc": "sising_lacsamana"}], "again": [["Sising", "Bring me the dry folio from Kawayan. I will hold the wet pages flat."]]},
    {"text": "Read the Lamplit Folio.", "dialog": [["Sising", "Keep it. It is yours to carry, and it is only paper if nobody is reading it. If you ever stand next to a lamp again, open it."]]}],
  "reward": {"gold": 600, "flags": {"lampTrailDone": True}}})
save("data/quests.json", qj)
print("lamp trail ok")
