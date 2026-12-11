#!/usr/bin/env python3
"""Writes data/markbook.json: the MarkBook knowledge entries and illustrations (v0.29.3). All text is DRAFT until Nate reviews it."""
import json
E_ = lambda id, title, text, trig, icon, c1, c2, ititle, silent=False: {"id": id, "title": title, "text": text, "trigger": trig, "silent": silent, "illustration": {"id": "ill_" + id[3:], "title": ititle, "icon": icon, "c1": c1, "c2": c2}}
doc = {
 "note": "MarkBook knowledge (v0.29.3). DRAFT story additions, not canon. Triggers: always, flag, metRole (regex over people you have met), chests, guild, party, notes. Each entry also unlocks one illustration card.",
 "entries": [
  E_("mb_welcome", "What a MarkBook is", "A MarkBook is a record that grows with the person who keeps it. It notes the people you meet, the places you find and the things you do. Nothing in it is ever lost, and it belongs to you.", {"always": True}, "book", "#2a4a7a", "#e8d8a0", "The Blank Page", True),
  E_("mb_history", "The first MarkBooks", "Long ago, travelers kept one book each and swapped pages when they met. The habit spread to scholars, nobles and the founders of great houses. Georgy's JumpDrive upgrade is only the newest trick in a very old tradition.", {"flag": "markbookUpgrade"}, "scroll", "#7a4a2a", "#f0e0b0", "The Old Manuscript"),
  E_("mb_scholar", "How to record a discovery", "A scholar's rule: write it down the same day, in your own words, with one detail only you would notice. The detail is what makes a record yours.", {"metRole": "scholar|scribe|librar"}, "quill", "#3a5a4a", "#f0e8c8", "The Scholar's Quill"),
  E_("mb_artist", "Portraits and likenesses", "A traveling artist says a likeness is a promise to remember someone properly. Your MarkBook can hold a picture of anyone you have met, drawn by you or made with any tool you like.", {"metRole": "artist|painter"}, "feather", "#6a3a7a", "#f4e8f0", "The Artist's Sketch"),
  E_("mb_archivist", "Houses and heraldry", "The Archive keeps the histories of houses. Each crest is a short story: the colours say where a house came from, the charge says what it stands for, and the marks say what it has done.", {"metRole": "archiv"}, "crown", "#8a2a2a", "#f0d890", "The Archive Seal"),
  E_("mb_chest", "A collector's page", "Some chests hold more than coin. Tucked in with the gold is a loose page, an illustration somebody once thought worth keeping. It slips neatly into the book.", {"chests": 1}, "castle", "#2a6a7a", "#e8f0e0", "A Collector's Page"),
  E_("mb_guild", "What a guild remembers", "Every guild keeps its own lore, and members get to read it. Ask your guild leader what they would want written down about them.", {"guild": True}, "anvil", "#5a5a6a", "#e0d8c8", "The Guild Ledger"),
  E_("mb_companion", "Shared memories", "Someone who travels with you will remember things differently than you do. Your MarkBook can hold both versions, and the difference is where the good stories live.", {"party": 1}, "lantern", "#a8702a", "#f8e8b8", "The Shared Lantern"),
  E_("mb_logbook", "Zahir's margin note", "In the margin of the last Logbook page, in pencil: 'Everything counts, but not everything needs counting.' A MarkBook is about the second half of that sentence.", {"notes": 10}, "compass", "#2a8a9a", "#f0ece0", "Zahir's Compass"),
 ],
}
json.dump(doc, open("data/markbook.json", "w"), indent=1, ensure_ascii=False); open("data/markbook.json", "a").write("\n")
print("markbook lore:", len(doc["entries"]), "entries")
