#!/usr/bin/env python3
"""v0.36.14: the Urulok victory and Jon Saphir's encounter, extended. Data only (data/jon.json k6, data/bosses.json urulok.victory).
Every line is DRAFT until Nate reviews it. Player-facing text: conversational, no em dashes."""
import json
def load(p): return json.load(open(p))
def save(p, d): open(p, "w").write(json.dumps(d, indent=1, ensure_ascii=False) + "\n")
jj = load("data/jon.json"); K = jj["k6"]
K["replyAsk"] = "He is grinning at you, and he is clearly waiting for a reply."
K["replies"] = [
 {"id": "thanks", "label": "Thanks. It was a close one.", "say": ["Close is the right word. I counted the window. One and a half seconds, and you spent about one of them aiming. I would have used all of them to panic."]},
 {"id": "rock", "label": "You hid behind a rock?", "say": ["A small rock. A strategic rock. I will not be taking questions about the rock. Although, in my defence, it did get very warm."]},
 {"id": "books", "label": "What old books?", "say": ["The Scriptorium in Lumot keeps a shelf nobody dusts, and a lit lamp in Kawayan that nobody can explain. I think they are the same story, told in two places. I will tell you once I understand it. Tab four has opinions."]}]
K["giftShow"] = "You got the {weapon}: a super tier {family} with a {buff} edge. Check the weapon wheel (Q) to equip it."
K["kit"] = ["Here is my offer, so you can say yes with open eyes. I carry a net, a notebook and a wand that cracks the air in a ring. If a beast is armored, the crack stuns its guard and your hits count again. I also talk a great deal. You can mute that in the follower menu."]
K["options"] = [
 {"id": "yes", "label": "Yes, travel with me", "sub": "He joins your party. Press F to command him."},
 {"id": "no", "label": "No, I travel alone", "sub": "He stays unaligned. No hard feelings."},
 {"id": "maybe", "label": "Maybe, ask me again", "sub": "He will meet you again in Kingdom 7."}]
K["yesBeside"] = "Jon falls into step beside you like he has done it for years. He has not."
K["victory"] = {"banner": "URULOK IS FELLED", "sub": "The hoard is yours.", "lines": ["The fires in the mountain go out one at a time. Somewhere behind a very small rock, someone starts clapping."]}
save("data/jon.json", jj)
bs = load("data/bosses.json")
for b in bs["bosses"]:
    if b["id"] == "urulok": b["victory"] = {"banner": "URULOK IS FELLED", "sub": "The hoard is yours.", "coins": 46}
save("data/bosses.json", bs)
print("jon victory data ok")
