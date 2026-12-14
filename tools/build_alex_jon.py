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
# v0.38.8 The Aftermath: Alex as a follower, the exile residents beside their houses, and the choice scripts.
fj = load("data/followers.json"); jf = next(x for x in fj["followers"] if x["id"] == "jon_saphir")
alex_f = {"id": "alex_oriomark", "role": "combat", "roleLabel": "Recursive Architect",
  "join": "Fine. I will come. Do not tell the guards I said yes so quickly. I have a reputation for being difficult.",
  "advice": [{"on": "place", "place": "unlit_road", "text": "The lamps along this road were mine. I would like to apologise to every one of them in person."}, {"on": "night", "text": "Night is when the experiments run best. Nobody is watching, and nothing should explode. Nothing should."}],
  "buffName": "Recursive Ward", "buffText": "a recursive architect at your side: he rewrites trouble before it lands, stunning and stinging every foe close to you",
  "weapon": "arcane_wand_dark", "hit": 5, "everyMs": 1100, "power": {"kind": "shock", "everyMs": 15000, "amount": 8, "stunMs": 1200, "radius": 120},
  "talk": {"join": ["I will take the front. I am told that is where the person who caused the problem should stand.", "My guards will be confused. They are very good at confusion. It is mostly what they do.", "I have a spare lantern. It lights things that are not supposed to be lit. Use it carefully.", "If I stand very still and mutter, I am working. If I stand very still and say nothing, I am sulking.", "I keep a list of apologies. It is long. You are on it, near the top, for the seals.", "Do you eat? I never did, properly. Moscow had good soup. I would like to remember what that was like.", "I am happy to carry things, as long as the thing is a theory.", "Ready when you are. A little early, if possible. Late is how experiments get out."],
   "kinship": ["You did not need to forgive me. You did anyway. I am still working out the arithmetic.", "I used to think usefulness meant being needed. Walking with you, I think it means being welcome.", "Thank you for not making me the villain. I was very ready to be the villain.", "You are good company. The terminal halo agrees, and it almost never agrees."],
   "romance": ["I rehearsed something to say and it was very efficient. It also fell out of my head.", "When you laugh, every open process in my mind goes quiet. It is a good quiet.", "Walk with me, slowly. I would like to be unhurried for an hour.", "I have spent years making things useful. I would like to be somebody's person instead.", "Jon says I am hopeless around you. Jon is correct, and I would thank him if it did not make him smug.", "Stay. I will make it worth the trouble. I am extremely good at soup, now."],
   "later": {"any": ["The lamps are all lit. Do you know how long that took?", "Mind the glyphs."], "kinship": ["Still here, still glad."], "romance": ["I forgot what I was going to say. Again."]}}}
fj["followers"] = [x for x in fj["followers"] if x["id"] != "alex_oriomark"] + [alex_f]; save("data/followers.json", fj)
LD = load("data/land.json"); PLOT = {p["id"]: p["rect"] for p in LD["plots"]}
def door(pid, dx): r = PLOT[pid]; return r[0] + r[2] // 2 + dx, r[1] + r[3] + 2
for nid, nm, flag, pid, rid, lines in [
  ("alex_exile", "Alex", "alexBanished", "al_tiger_lily", "alex_oriomark", ["I live here now. It is a lovely house, and I am a poor guest in my own life.", "The tiger lilies were here before me. I am trying to learn from them. They are very good at doing one thing well.", "Thank you for not making it worse. I know you could have."]),
  ("jon_exile", "Jon Saphir", "jonBanished", "ly_orange_colonial", "jon_saphir", ["So this is the Orange Colonial House. The tabs are voting on the curtains.", "I am keeping a low profile. It is my best skill, and it has never been tested like this.", "Do come by. Nobody ever does, and the tea is very good."])]:
    x, y = door(pid, 2)
    upsert(nj["npcs"], {"id": nid, "name": nm, "x": x, "y": y, "cloak": "#18121f" if nid == "alex_exile" else "#0e1dc4", "skin": "#d8b090" if nid == "alex_exile" else "#dba376", "role": "Living in exile (DRAFT)", "where": "Their exile house", "still": True, "needsFlag": flag, "lines": lines,
      "bio": f"{nm}, living at their exile house after the lair. Story character, DRAFT lines.", "likes": ["bread"], "tags": "original fantasy RPG Kingdom 7 exile"})
    base = sj["people"][rid]; r2 = json.loads(json.dumps(base)); r2["seed"] = base["seed"] + 11; sj["people"][nid] = r2
save("data/npcs.json", nj); save("data/sprites.json", sj)
story["after"] = {
 "ask": {"alex": "I am beaten. Fairly. Now you decide what I am. Keep me at your side, or send me away. I will not fight either answer.", "jon": "I yield. You win. So what happens to me? Travel with you, or somewhere quiet and far from this?"},
 "follow": "Keep them at your side", "followSub": "They join your party.", "banish": "Send them away", "banishSub": "They go to a house of their own, far from Oriomark.",
 "followSay": {"alex": ["Then I will walk with you. I will try to be useful in the ways that matter, and not only the clever ones.", "I should say thank you. I will say it more than once."], "jon": ["Huh. Okay. I will come. I am keeping the tabs on a short leash, I promise.", "Tab five says thank you. Tab five has never said thank you."]},
 "banishSay": {"alex": ["Tiger Lily Mansion. In Aldermark. I have never had a house with a name before.", "I will be there if you want to find me. I will not come looking. That is the deal, and I will keep it."], "jon": ["Orange Colonial House, in Lyceria. A colonial house. I am going to be very dignified about this.", "If you ever want a duel or a cup of tea, I am home. Mostly the tea."]},
 "full": "Your party is full. Free a spot and talk to them again.",
 "deedAsk": {"alex": "One more thing. The deed to the Tiger Lily Mansion. I built it for whoever the lair's keeper turned out to be. It is yours if you want it.", "jon": "And there is a deed to the Orange Colonial House. I would rather you had it. Take it, or leave it, I will not be offended."},
 "deedYes": "Take the deed", "deedNo": "Leave it",
 "prizeAsk": "Before I go. I have a little gold put away from the experiments. Five hundred. It is not an apology. It is a start of one.", "prizeYes": "Take it", "prizeNo": "Keep it",
 "prize": 500,
 "done": {"follow": {"alex": "I am with you. Let us go be useful.", "jon": "Tab three is ready. So am I."}, "banish": {"alex": "Tiger Lily Mansion. I will see you there, if you like.", "jon": "Orange Colonial House. Come by."}}}
# v0.38.9 The Sovereign Path: decline both, then negotiate (Peace Resolution I or II) or let them settle it (the Duel).
for nid, nm, flag, rid, lines in [
  ("alex_haven", "Alex", "alexSentenced", "alex_oriomark", ["Haven House. A small house with a garden. It is a gentler sentence than I deserve, and I know it.", "I am learning to grow beans. They are very straightforward. I respect them enormously.", "Thank you for choosing mercy. I will try to earn it, one bean at a time."]),
  ("jon_haven", "Jon Saphir", "jonSentenced", "jon_saphir", ["Haven House, by the Tidegate. Small, quiet, and a very good view of boats. The tabs are calmer here.", "It is not a punishment if you stop thinking of it as one. I am working on that.", "Thank you for the garden. I will not waste it."])]:
    r = PLOT["tg_haven_house"]; x, y = r[0] + r[2] // 2 + (2 if nid == "alex_haven" else -2), r[1] + r[3] + 2
    upsert(nj["npcs"], {"id": nid, "name": nm, "x": x, "y": y, "cloak": "#18121f" if nid == "alex_haven" else "#0e1dc4", "skin": "#d8b090" if nid == "alex_haven" else "#dba376", "role": "Serving a gentle sentence (DRAFT)", "where": "The Tidegate Haven House", "still": True, "needsFlag": flag, "lines": lines,
      "bio": f"{nm}, at the Tidegate Haven House after the lair. Story character, DRAFT lines.", "likes": ["bread"], "tags": "original fantasy RPG Kingdom 7 sentence"})
    base = sj["people"][rid]; r2 = json.loads(json.dumps(base)); r2["seed"] = base["seed"] + 13; sj["people"][nid] = r2
save("data/npcs.json", nj); save("data/sprites.json", sj)
story["sov"] = {
 "ask": "Neither of you has my sword. So let us talk. The three of us, with nobody swinging anything. How do you want to settle this?",
 "peace1": "Peace Resolution I: a treaty", "peace1Sub": "Both keep their places. A formal peace, signed and kept.",
 "peace2": "Peace Resolution II: reconciliation", "peace2Sub": "A warmer peace. Needs Jon to count you as a friend.",
 "duel": "The Duel", "duelSub": "Let them settle it themselves. You watch. The winner is not up to you.",
 "talk": ["Fine. I will go first. I took more than I should have, and I called it usefulness.", "And I will go second. I hid in the dark for an hour and called it a strategy. Neither of us was kind about it.", "So. Here is what I propose. Say it slowly and we will both listen."],
 "treaty": ["Then it is a treaty. Alex keeps his lair and his work, and promises to keep the mobs outside the towns calm.", "Jon keeps his freedom and promises to stop poking at the work. We will write it down. We will both sign it. Slowly, and politely.", "Done. That is a very strange sensation. I think it is called peace."],
 "treatyPrize": "The treaty comes with a purse from both of them. One thousand gold, for being the one who stopped the quarrel.",
 "reconcile": ["Then let us try something harder. Alex, say the real thing. Jon, hear it. No tabs. No terminals.", "I was lonely. I made guards because I did not want to be alone, and then I did not know how to stop.", "And I was angry because I had no one to be angry with. I am sorry. Truly. I will help you fix what is loose.", "Well. That was the most honest conversation I have had in a year. I think we are friends. Or on the way."],
 "reconcileFail": ["I want to believe that. I really do. But there is too much between us, and Jon does not yet count you as a friend.", "Talk is not going to get there. Let them settle it, then. The way they were always going to."],
 "reconcilePrize": "Alex and Jon each give you a gift from the lair. Five hundred gold, with thanks.",
 "joinAsk": {"alex": "Would you let me travel with you? I would like to see the places I only ever read about.", "jon": "And me? I would like to see how the work is going. From the outside, for once."}, "joinYes": "Yes, come", "joinNo": "Stay here for now",
 "duelIntro": ["Then let them settle it. Stand back. This is not yours to stop.", "Jon! Alex! Whenever you are ready. No one is holding either of you back."],
 "duelRounds": ["Hot Reload! Jon blinks and it blows past.", "Carl's Boost! Jon crosses the floor in a flash.", "Recursion! Alex splits a spell in two.", "Ace's Fireburst! The arena lights up.", "Feature Creep! Alex's guards creep closer.", "Unbounded Loop! Jon is caught for a moment."],
 "duelEnd": {"alex": ["Alex stands. Jon kneels, breathing hard, and laughs a little.", "Alex says: I win. And I am not at all sure that is good news."], "jon": ["Jon stands. Alex sits down on the floor and says something quiet.", "Jon says: I win. I would rather not have."]},
 "fateAsk": {"alex": "I won. Now you decide what happens to Jon. Banish him to a house of his own in Lyceria, or choose a gentler sentence in Kingdom 5?", "jon": "I won. Now you decide what happens to Alex. Banish him to a house of his own in Aldermark, or choose a gentler sentence in Kingdom 5?"},
 "banish": "Banish them", "banishSub": "A house of their own, far from here.", "sentence": "A gentler sentence", "sentenceSub": "The small Haven House at the Tidegate, in Kingdom 5.",
 "fateSay": {"banish": {"alex": ["Orange Colonial House, in Lyceria. A fine house. A fine, quiet, very far house. Thank you for being fair."], "jon": ["Tiger Lily Mansion, in Aldermark. A fine house. A fine, quiet, very far house. Thank you for being fair."]},
            "sentence": {"alex": ["The Haven House, by the Tidegate. Small, and it has a garden. Thank you for being kind."], "jon": ["The Haven House, by the Tidegate. Small, and it has a garden. Thank you for being kind."]}},
 "winPrizeAsk": "Before I forget, a small reward for being the one who decided. Three hundred gold. Take it or leave it.", "winPrize": 300,
 "done": {"peace1": {"alex": "The treaty holds. The towns are calm. I am keeping my end, I promise.", "jon": "Treaty is signed. I am keeping my end. Tab two has opinions, but it is signing anyway."}, "peace2": {"alex": "We are friends, I think. It is a strange thing to be good at.", "jon": "Friends. The tabs approve. Mostly."}, "duel": {"alex": "I won. I have been trying to be a good winner. Please tell me if I am failing.", "jon": "I won. I am trying to be a good winner. It is harder than it looks."}}}
save("data/k7story.json", story)
print("alex and jon: 2 npcs, 2 recipes, meeting script")
