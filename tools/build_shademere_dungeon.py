#!/usr/bin/env python3
"""v0.36.8 The Moon-Drinker's Hollow (DRAFT): Shademere's first dungeon, the Bakunawa boss, Jon Saphir's Kingdom 6 encounter and his follower entry. Idempotent.
Run AFTER tools/build_lumot.py and BEFORE tools/build_world.py. The map (root-door, plank spur, dungeon block) is in tools/build_world.py (MOON_HOLLOW); the boss art is in js/bossart.js.
The Bakunawa is a folk-tale sea serpent that swallows the moon; this version is our own. Every line is DRAFT until Nate reviews it. Player-facing text: conversational, no em dashes."""
import json, pathlib, sys
R = pathlib.Path(__file__).resolve().parent.parent
sys.path.insert(0, str(R / "tools"))
def load(p): return json.loads((R / p).read_text())
def save(p, o, ind=1): (R / p).write_text(json.dumps(o, indent=ind, ensure_ascii=False) + "\n")
def upsert(lst, o, key="id"):
    for i, x in enumerate(lst):
        if x.get(key) == o[key]: lst[i] = o; return
    lst.append(o)
# the boss and its drop
gj = load("data/gear.json")
upsert(gj["gear"], {"id": "moonwake_pearl", "name": "Moonwake Pearl", "slot": "neck", "tier": "super", "color": "#d8e8ff", "defense": 5, "stat": {"maxHp": 28, "light": 1}, "unique": True,
  "source": {"kind": "boss", "hint": "The Bakunawa, in the Moon-Drinker's Hollow"}, "blurb": "A pearl the size of a thumb that the Bakunawa swallowed with the moon and kept. It glows a little brighter at night. DRAFT."})
save("data/gear.json", gj)
bs = load("data/bosses.json")
upsert(bs["bosses"], {"id": "bakunawa", "name": "The Bakunawa", "dungeon": "moon_hollow", "since": "v0.36.8", "flag": "bakunawaSlain", "hp": 640, "damage": 9, "speed": 50, "xp": 1500, "hitMs": 1700, "meleeMult": 0.06,
  "mechanic": "breath", "art": "bakunawa", "size": [150, 112],
  "breath": {"prowlMs": 5000, "inhaleMs": 2800, "stunMs": 6200, "exposedMult": 1.8, "exhaleMs": 1300, "recoverMs": 1500, "coneRange": 200, "coneDmg": 9, "bodyMult": 0.06},
  "intro": [["", "The water in the hollow goes still and silver. Something very long uncoils from the roots, with a crescent of pale light caught in its open jaws. It is eating the moon again, a little at a time."], ["", "Its scales shrug off blows. Wait for it to inhale, then shoot or throw into its jaws."]],
  "defeat": [["", "The Bakunawa lets go of the moon. The crescent drifts up through the roots, bright and a little dented, and the great serpent sinks into the black water without a sound."]],
  "gold": 520, "respawnDays": 7, "drops": [{"since": "v0.36.8", "gear": "moonwake_pearl", "once": True}]})
save("data/bosses.json", bs)
# Jon's signature weapon (follower use only)
wj = load("data/weapons.json")
upsert(wj["weapons"], {"id": "jon_glyph_wand", "name": "Cyan Glyph Wand", "family": "wand", "tier": "super", "color": "#5fe6f2", "unique": True,
  "source": {"kind": "follower", "hint": "Carried by Jon Saphir, who joins you after Urulok falls, if you say yes"}, "blurb": "A slim wand with a glass case of cyan glyphs on the grip, so he can pretend it is only a wand. Jon says it is mostly a paperweight with ambitions. DRAFT."})
save("data/weapons.json", wj)
# Jon as a person and follower (his v6 recipe from data/jon.json; he waits in Kawayan once he has said yes)
jj = load("data/jon.json"); sj = load("data/sprites.json")
sj["people"]["jon_saphir"] = {**jj["recipe"], "name": "Jon Saphir", "variant": "exp1_jon_saphir_follower"}
save("data/sprites.json", sj)
nj = load("data/npcs.json")
upsert(nj["npcs"], {"id": "jon_saphir", "name": "Jon Saphir", "x": 818, "y": 436, "cloak": jj["recipe"]["primary"], "skin": jj["recipe"]["skin"], "needsFlag": "jonK6Yes", "proposed": True, "where": "Kawayan",
  "role": "Wandering duelist (DRAFT)", "bio": "The traveler from the Voltgard stories, in blue armor and a midnight coat. Joins you in Kingdom 6 if you say yes after Urulok falls. Existing character (data/jon.json), DRAFT lines here.", "likes": ["bread"], "tags": "original fantasy RPG Jon Saphir follower",
  "lines": ["Tab three says hello. Tab one says it was never here. I am going to stand over here and think about whether the Palengke sells decent pastry.", "I am not hiding. I am just a person who happens to be shaped like a legend. It is very tiring.", "Whenever you are ready, press F. Or do not. I am enjoying the view."]})
save("data/npcs.json", nj)
fj = load("data/followers.json")
upsert(fj["followers"], {"id": "jon_saphir", "role": "combat", "roleLabel": "Wandering duelist", "join": "Fine, fine, I am in. Let me tell the tabs. Okay, they are fine with it. Mostly. Tab seven is being dramatic.",
  "advice": [{"on": "place", "place": "shademere_swamp", "text": "Stay on the boardwalk. The swamp does not hate you. It is simply not paying attention."}, {"on": "night", "text": "Night is when the lamps matter. I am very good with lamps. It is the only reason anyone tells stories about me."}],
  "buffName": "Voltgard Shock", "buffText": "a wandering duelist at your side: he lets off a ring of current that stuns and stings every foe close to you", "weapon": "jon_glyph_wand", "hit": 5, "everyMs": 1100, "power": {"kind": "shock", "everyMs": 14000, "amount": 8, "stunMs": 1200, "radius": 120},
  "talk": {"join": ["I am Jon. You know. You have seen the legends. Most of it is lighting.", "I will take the left. Or the right. The tabs are voting.", "Ace wants to burn things. Carl wants to rush. I want to eat. We will compromise on the order.", "If I stand very still and look serious, enemies assume I have a plan.", "I have a spare lantern. Take it. Do not tell Gia I gave it away, she is very protective.", "Everything I know about swamps I learned in the last hour. Please do not test me.", "I am happy to carry things, as long as it is a very small thing.", "Ready when you are. Slightly early, if possible. Late is rude."],
   "kinship": ["You make the tabs quieter. All of them. I did not think that was possible.", "I would have gone home a long time ago if I had a reason to. Now I have a few reasons.", "Thanks for not asking me to be the legend. I am much better at being a person.", "You are good company. Mason Jar Gun agrees, and he almost never agrees."],
   "romance": ["I rehearsed something to say and it fell out of my head. That has never happened.", "When you laugh, the whole window of my mind goes quiet. It is very nice.", "Walk with me, slowly. I would like to be unremarkable for an hour.", "I have been a legend for a long time. I would like to be someone's person instead.", "Julie thinks I am a fool for you. Julie is correct.", "Stay. I will make it worth the trouble. I am extremely good at lamps."],
   "later": {"any": ["Tab four is complaining again.", "Mind the glyphs."], "kinship": ["Still here, still in."], "romance": ["I forgot what I was going to say. Again."]}}})
save("data/followers.json", fj)
# the encounter (data/jon.json k6)
jj["k6"] = {"name": "Jon Saphir",
 "praise": [["Hold on. Do not stand up yet, you will tip over. That was a very large animal."], ["Jon Saphir, in case the voice did not give it away. I came up the hill road for the old books, and then the whole mountain went red. I have been watching from behind a rock. A very small rock."], ["That was Urulok. The Great Fire Drake. Nobody has ever felled him, he mends faster than you can hurt him, and you did it by shooting one bare patch in a window about the length of a sneeze. I am genuinely impressed. Tab two is weeping."]],
 "gift": ["Allow me. A great beast of Shademere does not fall without a prize. This was in my bag for exactly this sort of moment. I have no idea what it does yet. Take it."],
 "giftNone": ["I was going to give you a weapon, but you already own every one I was carrying. That is embarrassing for both of us. Here, take some coin. It is the same idea, but quieter."],
 "giftGold": 800,
 "ask": "One more thing. I travel alone because it is easier to be the legend that way. But you have a good rhythm. Would you like some company?",
 "options": [{"id": "yes", "label": "Yes, travel with me"}, {"id": "no", "label": "No, I travel alone"}, {"id": "maybe", "label": "Maybe, ask me again"}],
 "yes": ["Then I am in. Press F and I will be on the list. Tab three wants a nickname. I will tell you which one later."],
 "yesFull": ["Then I am in. Your party is full right now, so I will wait in Kawayan. Open a seat and speak to me there. Press F once I am yours."],
 "no": ["Fair. That is fair. I understand a rhythm of one. The offer is gone, but the friendship is not. If you see a man in a midnight coat, wave."],
 "maybe": ["That is the most honest answer anyone has given me all year. I will see you in Kingdom 7. I am told it is bigger. I am told a lot of things."],
 "logYes": "Jon Saphir joined you in Kingdom 6", "logNo": "Jon Saphir said goodbye and travels alone", "logMaybe": "Jon Saphir will meet you again in Kingdom 7", "toastYes": "Jon Saphir joins you. Menu > People > Followers.", "toastMaybe": "Jon will meet you again in Kingdom 7."}
save("data/jon.json", jj)
ch = load("docs/lore/characters.json")
grp = ch["people"].setdefault("Shademere: Moon-Drinker's Hollow (proposed)", [])
upsert(grp, {"name": "The Bakunawa", "where": "The Moon-Drinker's Hollow", "who": "Great serpent boss of Shademere, inspired by a folk-tale moon-eater. Our own version.", "unique": "Eats the moon a little at a time.", "design": {"appearance": "A long silver-scaled serpent with a crescent of light in its jaws.", "signature": "The crescent in its jaws", "hook": "Inhales, then opens its jaws: shoot or throw into them."}, "setting": "Shademere", "kingdom": "Shademere", "design_status": "draft", "proposed": True}, key="name")
save("docs/lore/characters.json", ch, 2)
print("moon hollow: boss, gear, Jon follower + encounter")
