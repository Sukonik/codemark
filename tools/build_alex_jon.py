#!/usr/bin/env python3
"""v0.38.6/7 Alex and Jon in the lair (DRAFT): the two NPCs, their art recipes and the meeting script (data/k7story.json). Idempotent.
Run after tools/build_world.py (positions come from the alex_lair dungeon marks). Lines are DRAFT until Nate reviews them. No em dashes."""
import json, pathlib
R = pathlib.Path(__file__).resolve().parent.parent
def load(p): return json.loads((R / p).read_text())
def save(p, o, ind=1): (R / p).write_text(json.dumps(o, indent=ind, ensure_ascii=False) + "\n")
src = (R / "tools" / "build_anvil_plaza.py").read_text().split("# id, name, role, homeland")[0]
ns = {"__file__": str(R / "tools" / "build_anvil_plaza.py")}; exec(compile(src, "ap_head", "exec"), ns); rec, look = ns["rec"], ns["look"]
W = load("data/world.json"); D = next(d for d in W["dungeons"] if d["id"] == "alex_lair")
nj, sj = load("data/npcs.json"), load("data/sprites.json")
def upsert(lst, o):
    for i, x in enumerate(lst):
        if x["id"] == o["id"]: lst[i] = o; return
    lst.append(o)
ax, ay = D["marks"]["alex"]; jx, jy = D["marks"]["jon"]
upsert(nj["npcs"], {"id": "alex_oriomark", "name": "Alex", "x": ax, "y": ay, "cloak": "#1a1226", "skin": "#d8b090", "role": "The man from Moscow", "where": "Alex's Lair", "still": True, "hideFlag": "alexGone",
  "lines": ["You made it. Good. I was starting to think the spells were too hard.", "Sit anywhere that is not a pillar. The pillars are load-bearing and I am attached to them."],
  "bio": "Alex, who came here on purpose to make AI more useful. Story character, DRAFT lines.", "likes": ["bread"], "tags": "original fantasy RPG Alex Kingdom 7"})
upsert(nj["npcs"], {"id": "jon_lair", "name": "Jon Saphir", "x": jx, "y": jy, "cloak": "#0e1dc4", "skin": "#dba376", "role": "Waiting in the shadows", "where": "Alex's Lair", "still": True, "needsFlag": "k7Met", "hideFlag": "jonGone",
  "lines": ["Tab three says hello. I am keeping out of the light on purpose. It is a whole strategy."],
  "bio": "Jon Saphir, waiting in the lair's shadows. Existing character, DRAFT lines.", "likes": ["bread"], "tags": "original fantasy RPG Jon Saphir Kingdom 7"})
# art: Alex has a sleek black coat, pale geometric gloves and a violet terminal halo. Jon keeps his own recipe.
L = look("male", "lean", "swept", "none", "angular", "calm", "aether", "wand", "left pauldron", "watchful", "cape", "#18121f", "#b894f0", "#1a1418", "#d8b090", "#16121a", "#a060f0")
r = rec("alex_oriomark", "Alex", 38, 39001, L); r["kingdom"] = "Oriomark (Kingdom 7)"; r["variant"] = "exp1_oriomark_alex"; sj["people"]["alex_oriomark"] = r
sj["people"]["jon_lair"] = json.loads(json.dumps(sj["people"]["jon_saphir"])); sj["people"]["jon_lair"]["seed"] = sj["people"]["jon_saphir"]["seed"] + 7
save("data/npcs.json", nj); save("data/sprites.json", sj)
story = {"_note": "v0.38.6 (DRAFT): the meeting in Alex's Lair. The choices set S.k7story.stage ('join', 'help' or 'sovereign'). Fights, follower and banish choices, prizes and the Sovereign path come in later slices.",
 "alex": {"npc": "alex_oriomark", "name": "Alex",
  "meet": ["You came all the way here. Through the lamps, the seals and two kingdoms of spells. Most people stop at the first seal and write me an angry letter.",
           "I am Alex. I came here on purpose, to make AI more useful. Useful is the whole point. A tool that nobody can use is just a very expensive rock.",
           "Yes, some of my experiments got loose. The mobs outside are a little stronger than they should be. I call that a side effect. Jon calls it a crime scene.",
           "Here is my offer. Stand with me. Help me finish the work, and I will make sure it stays kind. You have good hands and a better head than most of my guards."],
  "ask": "Will you join me?", "join": "Join Alex", "joinSub": "He becomes your follower, and Jon comes for you both.", "no": "No", "noSub": "Walk away from his offer.",
  "joinSay": ["Wonderful. I will not pretend I am not relieved. Come, stand by me.", "Jon is going to be unbearable about this. He has been hiding in the dark for an hour, waiting for his entrance."],
  "noSay": ["No. Right. Fair enough. People do say that to me, usually in writing.", "Jon, you can come out now. I know you have been there the whole time. You breathe loudly when you are thinking."],
  "ready": {"join": "Jon is coming. I would stand a little closer to me, if I were you.", "help": "Ah. You have picked a side, and it is not mine. I will be right here when you are ready, and I will try to be a gracious opponent.", "sovereign": "You turned me down and you turned him down. That is rare. Come back when you want to talk, and I will listen."}},
 "jon": {"npc": "jon_lair", "name": "Jon Saphir",
  "step": ["There you are. I heard all of it. Do not worry, I only judged him a little.", "Alex means well. That is the whole problem. A person who means well and will not stop is the most dangerous person in any room."],
  "ask": "If you want him stopped, I will help. I would rather not do it alone, and I would rather not do it with a lecture.", "yes": "Fight beside Jon", "yesSub": "Jon becomes your follower, and you face Alex together.", "decline": "Decline both", "declineSub": "Refuse them both. Neither of you gets my sword.",
  "yesSay": ["Good. I will take the left, you take the front, and nobody makes a speech until it is over.", "Tab four is open. It says: do not die."],
  "declineSay": ["Huh. You said no to both of us. That has not happened before.", "I do not know what to do with that. Let me think. We could talk, actually. The three of us, with no one swinging anything."],
  "joinWarn": ["Oh no. You said yes to him. I was hoping you would not.", "I am going to have to take both of you on. I want you to know I feel terrible about it, and I am going to do it anyway."],
  "ready": {"join": "I am ready when you are. I am not happy about it, but I am ready.", "help": "Stay close. He is slippery. Let me know when you want to start.", "sovereign": "Take your time. I would honestly prefer a conversation."}}}
# v0.38.7 The Duels: Alex's fight def (paper-cut art from his recipe) and Jon's story def. The ally mends you while the fight lasts.
J0 = load("data/jon.json")
alex_duel = {"dashEvery": 4300, "dashRange": 220, "dashWindup": 620, "dashMult": 3.6, "dashDmg": 7, "waveEvery": 2600, "waveRange": 270, "waveDmg": 5, "guardMs": 1400, "openMs": 2100, "stormEvery": 4600, "stormDmg": 4,
  "ai": {"windup": {"name": "Recursion", "color": "#c8a0ff"}, "open": {"name": "Stack overflow! OPEN", "color": "#9fe8ff"}, "enrage": {"name": "Unbounded Loop", "color": "#ff9ad0"}, "storm": {"name": "Feature Creep", "color": "#b894f0"}, "wave": {"name": "Hot Reload", "color": "#d8c0ff"}}}
story["alex"]["def"] = {"id": "alex_oriomark", "name": "Alex", "jon": True, "story": "alex", "art": "tp_alex",
  "paper": {"coat": "coat", "coatc": "#18121f", "trim": "#a060f0", "hair": "#16121a", "skin": "#d8b090", "style": "slick", "prop": "estoc", "propc": "#c8a8ff", "cape": "#18121f", "tall": True},
  "size": [64, 64], "hp": 720, "damage": 6, "speed": 96, "xp": 900, "hitMs": 1000, "meleeMult": 0.45, "mechanic": "duel", "duel": alex_duel}
jd = json.loads(json.dumps(J0["def"])); jd.update({"story": "jon", "hp": 640, "xp": 900, "id": "jon_saphir"}); jd.pop("duelId", None)
story["jon"]["def"] = jd
story["fight"] = {
 "askJon": "Ready? Say the word and I start. I will try to make it look hard for your sake.", "askAlex": "Whenever you are ready. I would like to win, but I would like you to enjoy it more.", "go": "Let us go", "wait": "Not yet",
 "ally": {"alex": "Alex mends you from across the arena", "jon": "Jon mends you from across the arena", "yourHealth": 2, "everyMs": 6000},
 "startJon": ["Right. I am sorry in advance. Do try not to take it personally.", "Alex, stay back. Let them come to me."],
 "startAlex": ["Good. I will go easy for the first minute. After that I make no promises.", "Jon, stay back. You have your lecture ready, I can tell."],
 "winJon": ["Okay. Okay! That was properly good. I yield.", "Give me a moment to breathe. We will sort out what happens next."],
 "winAlex": ["Ha. Ha! Yes. That is what happens when I run out of clever things to say.", "I yield. Give me a moment, and we will talk about what comes next."],
 "lossJon": ["Easy. You went down. Nobody is hurt. Get up, we can try again.", "I did warn you I would take it seriously."],
 "lossAlex": ["Careful. I did say I would try to win. Rest, and we can go again.", "Nobody here is trying to hurt you. Mostly."],
 "flee": "You step away from the duel. They wait for you.",
 "after": {"jon": "I yield. Let us talk when you are ready.", "alex": "I yield. Let us talk when you are ready."}}
save("data/k7story.json", story)
print("alex and jon: 2 npcs, 2 recipes, meeting script")
