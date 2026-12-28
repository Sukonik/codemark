#!/usr/bin/env python3
"""v0.46.32 The Six Rift Trials (DRAFT). Run AFTER build_rift_guild.py. Idempotent.
data/rift.json: the six real-time one-on-one trials (boss engine, no followers), the optional Dina and Cam trial, Jin's Ledger talk and rewards.
Winning unlocks that Guardian's recruitment (follower defs gated by riftWon_<id>); all six open the guild facilities (not membership).
Names are Ari's and Nate's. Lore is DRAFT. Player text: no em dashes. V9 art."""
import json, pathlib, sys
R = pathlib.Path(__file__).resolve().parent.parent
sys.path.insert(0, str(R / "tools"))
from rift_followers import L as LINES, PAIRS
load = lambda p: json.loads((R / p).read_text()); save = lambda p, o, ind=1: (R / p).write_text(json.dumps(o, indent=ind, ensure_ascii=False) + "\n")
def upsert(lst, o, key="id"):
    for i, x in enumerate(lst):
        if x.get(key) == o[key]: lst[i] = o; return
    lst.append(o)
NJ = load("data/npcs.json"); FJ = load("data/followers.json"); PJ = load("data/platinum.json"); RG = load("data/riftguild.json"); WJ = load("data/world.json")
BASE = dict(jon=True, paper=True, human=True, size=[44, 56], mechanic="duel", meleeMult=1.0)
def d(**kw): return {"waveEvery": 99999999, "waveRange": 0, "waveDmg": 1, "dashEvery": 99999999, "dashRange": 0, "dashWindup": 500, "dashMult": 3, "dashDmg": 1, "guardMs": 1200, "openMs": 1500, **kw}
def trial(key, npc, name, style, hp, dmg, speed, hitms, duel, intro, winFirst, win, loss, flee, warn, **kw):
    return {"npc": npc, "name": name, "style": style, "warn": warn, "def": {**BASE, "id": key, "riftId": key, "name": name, "art": npc, "hp": hp, "damage": dmg, "speed": speed, "xp": kw.pop("xp", 500), "hitMs": hitms, "duel": duel, **kw}, "intro": intro, "winFirst": winFirst, "win": win, "loss": loss, "flee": flee}
T = {}
T["sakura_kikka"] = trial("sakura_kikka", "sakura_kikka", "Sakura Kikka", "Rapid combinations and evasive movement", 420, 5, 104, 760,
  d(dashEvery=2300, dashRange=280, dashWindup=240, dashMult=3.6, dashDmg=5, comboN=3, openMs=1500, evadeEvery=4200, evadeMs=650, evadeMult=0.15),
  ["Sakura Kikka: Jin has written it in the ledger, so it is official. One against one. No followers. No tricks.", "Sakura Kikka: I will not hold back, and I will talk the whole time. Both are compliments."],
  ["Sakura Kikka: Ha! That last blow! I felt my own feet leave the ground. That was a perfect finish.", "Sakura Kikka: Jin, write it down. Write it large. And then ask the one who beat me to join us, because I would love to see what comes next."],
  ["Sakura Kikka: Again? Good. I was just getting warm.", "Sakura Kikka: That was cleaner than the first time. My ego is bruised and my admiration is rising."],
  ["Sakura Kikka: Not yet! Three combos and an evasion, remember? Come back when your feet remember it too.", "Sakura Kikka: The ledger will wait. I will not. Try again whenever you like."],
  "Sakura lowers her fists. The trial is called off.", "She strings three quick dashes together and slips away from strikes. Hit her between combinations.", xp=520)
T["miyuki_neko"] = trial("miyuki_neko", "miyuki_neko", "Miyuki Neko", "Lightning, stun and theft", 400, 4, 98, 900,
  d(waveEvery=1700, waveRange=340, waveDmg=5, waveStun=800, waveColor=0xffe45a, dashEvery=5400, dashRange=230, dashWindup=300, dashMult=4, dashDmg=6, openMs=1700, keepAway=90, shockEvery=6600, shockRadius=95, shockDmg=7, shockWindup=700),
  ["Miyuki Neko: Jin has your name in the ledger. I do not like being written down. I like to be quick, so try to keep up.", "Miyuki Neko: If I take anything from you, I will give it back. After the fight. Maybe."],
  ["Miyuki Neko: Hm. You are faster than you look. I did not enjoy that. I enjoyed it a little.", "Miyuki Neko: Take this fight to the ledger. And, um, take me as well, if you like. My pockets are lighter than my mood."],
  ["Miyuki Neko: Beaten again. I am starting to find it endearing.", "Miyuki Neko: Do not get used to it. I might get serious one day."],
  ["Miyuki Neko: Zap. Did that sting? It will for a little while. Try again when you can feel your fingers.", "Miyuki Neko: You should have stepped out of the lightning ring. That is the only advice I give for free."],
  "Miyuki shrugs and the sparks fade. The trial is called off.", "Her lightning bolts stun you for a moment. Keep your distance from the ring.", xp=500)
T["shio_pinku"] = trial("shio_pinku", "shio_pinku", "Shio Pinku", "Powerful battle magic: charged attacks and barriers", 380, 4, 70, 1000,
  d(keepAway=150, chargeEvery=4200, chargeRadius=95, chargeMs=950, chargeDmg=13, barrierEvery=9500, barrierMs=2600, barrierMult=0.2, waveEvery=2700, waveRange=360, waveDmg=6, waveColor=0xff7acb),
  ["Shio Pinku: Oh. I am to fight you. Jin says it is official. I do not wish to hurt you, but I will not lose on purpose.", "Shio Pinku: Please step out of the circle when it glows. I do not like surprising people."],
  ["Shio Pinku: You broke through my barrier. I did not think that was possible. I am sorry. And, um, I am impressed.", "Shio Pinku: Please record it, Jin. And if the winner would like a mage, I would like to see what the road is like, beyond the prince's walls."],
  ["Shio Pinku: You were quicker this time. I feel proud of both of us.", "Shio Pinku: I am practicing a barrier that lasts eight breaths. You were very patient while I was still on six."],
  ["Shio Pinku: I am sorry! Please do not be hurt. Next time, step out of the circle when it glows.", "Shio Pinku: My barrier held, and your blade bounced. Please try when the barrier fades."],
  "Shio bows. The trial is called off.", "She charges a bright circle where you stand, and a barrier makes her nearly immune for a moment. Move, and strike when the barrier fades.", xp=520)
T["fani_juhoshu"] = trial("fani_juhoshu", "fani_juhoshu", "Fani Juhoshu", "Rapid gunfire and ranged repositioning", 400, 4, 84, 900,
  d(keepAway=170, arrowEvery=800, arrowMin=3, arrowMax=5, arrowRange=390, arrowColor=0xffd040, waveEvery=3300, waveRange=380, waveDmg=7, waveColor=0xffb040, solarEvery=5400, solarRange=390, solarDmg=11),
  ["Fani Juhoshu: Zelt pays me to protect this island. If you can beat me, I might reconsider my employer.", "Fani Juhoshu: Rapid fire, a focused shot every few breaths and I will always back away. Keep moving and catch me against a post."],
  ["Fani Juhoshu: Hm. Cornered, and by someone with a plan. That is a first.", "Fani Juhoshu: Write it in the ledger, Jin. And someone tell Selma Coinwell I may be getting a better offer."],
  ["Fani Juhoshu: Again, and again I miss. You are starting to cost me my pride.", "Fani Juhoshu: Good fight. I will take my fee after, if there is a fee."],
  ["Fani Juhoshu: Contract completed. The shot was clean, your guard was not. Come back when you are ready.", "Fani Juhoshu: You ran straight at me. I will give you a hint: do not do that."],
  "Fani holsters her weapon. The trial is called off.", "She backs away and fires quickly. A glowing line marks her focused shot: step off it.", xp=540)
T["dina_mitsuri"] = trial("dina_mitsuri", "dina_mitsuri", "Dina Mitsuri", "Heavy unarmed combat: 22 to 44 damage per heavy hit, with knockback", 640, 6, 54, 1700,
  d(heavyEvery=3900, heavyRange=105, heavyMin=22, heavyMax=44, heavyRadius=88, heavyWindup=800, heavyKnock=110, shockEvery=8200, shockRadius=115, shockDmg=12, shockWindup=850),
  ["Dina Mitsuri: Um. I have to fight you. Jin wrote it down. I will try very hard to hit softly. I will probably fail.", "Dina Mitsuri: Please watch for the glowing ring. That is the heavy one. Please do not stand in it. I mean that kindly."],
  ["Dina Mitsuri: Oh. I lost. I am sorry. I mean, thank you. I mean, I am glad. I think I am glad.", "Dina Mitsuri: Please tell Cam I am okay. She worries. And if you ever need someone to carry something heavy, I would be very happy to."],
  ["Dina Mitsuri: Oh, I lost again. Cam says that is a good sign. I will believe her.", "Dina Mitsuri: Thank you for being patient with me."],
  ["Dina Mitsuri: I am so sorry. I told you to step out of the ring. Are you all right? Cam is right over there.", "Dina Mitsuri: Please try again. I will try to hit softer. I will not manage it, but I will try."],
  "Dina steps back. The trial is called off.", "Her Heavy Punch deals 22 to 44 damage and knocks you back. A ring warns you first. Step out, then strike.", xp=700)
T["cam_pike"] = trial("cam_pike", "cam_pike", "Cam Pike", "Healing and defensive buffs: +4 HP regeneration per tick, +6 defense", 280, 4, 60, 1100,
  d(regenPerSec=4, buffEvery=6200, buffMs=2600, buffDef=6, pulseEvery=7200, pulseAmount=18, waveEvery=2500, waveRange=300, waveDmg=4, waveColor=0x8fffa0, keepAway=100),
  ["Cam Pike: Oh, hello. Jin says we must. I am not much of a fighter, but I am a very good healer, so this might take a while.", "Cam Pike: I recover four health every moment, and my blessing makes me tougher for a few breaths. Strike when the blessing fades."],
  ["Cam Pike: Oh my. I believe I lost. I am very happy for you. Please do sit down while I heal that scrape.", "Cam Pike: Jin, please record it. And, um, if you have room, I would like to see what is beyond the island."],
  ["Cam Pike: You beat me again. I do not mind, I promise. It is nice to be beaten by someone gentle.", "Cam Pike: Please keep Dina company if you see her. She is very proud of you."],
  ["Cam Pike: Oh dear. The blessing held. Come again when it fades, and I will be ready with a cookie.", "Cam Pike: You can try as often as you like. I promise to heal you afterward, whichever of us wins."],
  "Cam smiles and lowers her wand. The trial is called off.", "She mends herself constantly and gains +6 defense during her blessing. Hit her when it fades. She is easy alone.", xp=450)
# the optional seventh trial: Dina and Cam together (Cam's blessing and healing make Dina far tougher)
T["duo_dina"] = trial("dina_duo", "dina_mitsuri", "Dina and Cam", "Optional seventh trial: both at once", 700, 6, 56, 1600,
  d(heavyEvery=3600, heavyRange=105, heavyMin=22, heavyMax=44, heavyRadius=90, heavyWindup=780, heavyKnock=115, shockEvery=7600, shockRadius=120, shockDmg=14, shockWindup=800, partner="cam_duo", supportDef=6, supportRegen=4),
  ["Dina Mitsuri: Um. Cam wanted to fight together. She says we are better as a pair. I think she is right.", "Cam Pike: I will keep her steady. Please be gentle with her. She will not be gentle with you."],
  ["Cam Pike: Oh. We lost. Dina, we lost! I think that is a wonderful thing.", "Dina Mitsuri: Together, and we still lost. I am happy. Jin, please record it. And please, both of us, would like to see you again."],
  ["Dina Mitsuri: We lost again, and I do not mind.", "Cam Pike: Come back whenever you like. We will bring tea."],
  ["Dina Mitsuri: We won, together. I am sorry. I am not sorry. Is that allowed?", "Cam Pike: Please do try again. We will be gentler, I promise. We will not be gentler, but I promise."],
  "Dina and Cam step back. The trial is called off.", "Cam adds +6 defense and +4 HP a second to Dina while she stands. Defeat Cam first, or break through them both. Dina's Heavy Punch still hits for 22 to 44.", xp=900, riftDuo=True, hidden=True, partner="duo_cam")
T["duo_cam"] = trial("cam_duo", "cam_pike", "Cam Pike", "Optional seventh trial: both at once", 260, 4, 62, 1100,
  d(regenPerSec=4, buffEvery=5800, buffMs=2600, buffDef=6, pulseEvery=6400, pulseAmount=20, waveEvery=2400, waveRange=300, waveDmg=4, waveColor=0x8fffa0, keepAway=120),
  [], [], [], [], "", "", xp=350, riftDuo=True, hidden=True)
for k in ("duo_dina", "duo_cam"): T[k]["def"]["riftDuo"] = True; T[k]["hidden"] = True
T["duo_dina"]["partner"] = "duo_cam"
for k, v in T.items(): v["def"]["riftId"] = k
JIN = dict(first=["Jin Matchwell, Keeper of the Rift Trials. Welcome to the courtyard. I record every fair fight in this ledger, and I record every unfair one in a slightly different color.", "The six Guardians of the Rift will each meet you one against one. You may not bring followers. You may retry as often as you like. A win is written down for good."],
  some=["Back again. The ledger remembers every page of you. Choose your next Guardian when you are ready.", "Remember: one against one, no followers, and nobody here wants you hurt. Several would be a little disappointed if you were."],
  allSix=["All six Guardians, written in my ledger, in ink. I have not had the pleasure in a very long time.", "That opens the guild's facilities to you: the martial yard, the range, the magic courtyard and a rest room in the hall. It does not make you a member. The guild does not take members. It never has."],
  rules=["The rules: one against one. No followers, no tricks. If you fall, you wake in the courtyard, unharmed, and may register again at once. If you win, your name is written next to theirs.", "Step into the courtyard when you are ready. I will stand at the edge. If either of you yields, I call it."],
  pickAsk="Which trial will you register?", later="Of course. The ledger keeps. So do I.", ledgerIntro="The Rift Trial Ledger, in my hand:", busy="Not with trouble so close. Clear the courtyard of anything hostile first.",
  facilities=["The ledger is full. Six Guardians, six wins. The guild's facilities are open to you from today: the martial yard, the shooting range, the magic courtyard and the rest room in the hall.", "You are not a member. You will never be a member. But the doors are open, and I shall note that in the ledger, in the good ink."])
RIFT = {"_note": "v0.46.32 (DRAFT). The six Rift Trials, real time and one on one. Followers can not interfere. A loss costs nothing; a win unlocks recruitment; all six open the facilities; the seventh pits Dina and Cam against you together.", "since": "v0.46.32", "gold": {"first": 300, "again": 80}, "trials": T, "jin": JIN}
save("data/rift.json", RIFT)
# followers: gated by their win, with the Dina and Cam synergy
GATE = "Win their Rift Trial first (Jin Matchwell keeps the Ledger)"
def fol(pid, label, role, weapon, hit, ms, perk, ptext, buff, extra=None):
    nm = next(n["name"] for n in NJ["npcs"] if n["id"] == pid); first = nm.split()[0]; ln = LINES[pid]
    f = {"id": pid, "needsFlag": "riftWon_" + pid, "needsWhy": GATE, "perk": perk, "perkText": first + " " + ptext, "role": role, "roleLabel": label, "join": ln["join"][0], "advice": [], "buffName": buff, "buffText": first + " " + ptext,
         "talk": {"join": ln["join"], "kinship": ln["kin"], "romance": ln["rom"], "later": {"any": ln["later"], "kinship": ln["later_kin"], "romance": ln["later_rom"]}}}
    if weapon: f.update(weapon=weapon, hit=hit, everyMs=ms)
    if extra: f.update(extra)
    upsert(FJ["followers"], f)
fol("sakura_kikka", "Martial artist and ninja", "combat", None, 7, 700, {"meleeDmg": 2, "unarmedDmg": 3}, "hits 2 harder in melee and 3 harder unarmed. Fast combinations, always a little loud.", "Blossom Fist")
fol("miyuki_neko", "Lightning ninja", "combat", "kunai", 6, 800, {"luckPct": 5, "nightDmg": 1}, "brings a lucky streak: more coins and items from fallen foes, and hits 1 harder after dark. Never from the peaceful.", "Treasure Recovery")
fol("shio_pinku", "Battle mage", "combat", "staff", 6, 1100, {"rangedDmg": 3, "defense": 1}, "hits 3 harder at range and her barriers take 1 damage off every blow. Shy, and devastating.", "Rose Barrier")
fol("fani_juhoshu", "Armored gunner", "combat", "wand", 6, 700, {"rangedDmg": 4, "luckPct": 1}, "hits 4 harder at range and has a quick eye for a gold coin. Bursts, then repositions.", "Golden Aim")
fol("dina_mitsuri", "Heavy unarmed fighter", "combat", None, 9, 1400, {"unarmedDmg": 4, "defense": 1}, "hits 4 harder unarmed and takes 1 less damage. Slow and enormous. She tries very hard to hit softly.", "Iron Fist")
fol("cam_pike", "Healer and support mage", "medic", "wand", 4, 1100, {"defense": 2}, "heals you now and then and adds 2 defense to the party. Gentle, bossy about bandages.", "Emerald Blessing", extra={"heal": {"everyMs": 6000, "amount": 4}})
FJ["synergy"] = [{"ids": ["dina_mitsuri", "cam_pike"], "name": "Iron and Emerald", "perk": {"unarmedDmg": 3, "defense": 2}, "text": "Dina and Cam fight best together: +3 unarmed damage and +2 defense while both are with you."}]
for (a, b), talks in PAIRS.items(): FJ["pairs"] = [p for p in FJ["pairs"] if not (p["a"] == a and p["b"] == b)] + [{"a": a, "b": b, "talks": talks}]
# guardians say something once after you win, and the facilities appear in the yards
def stage(pid, st):
    n = next(x for x in NJ["npcs"] if x["id"] == pid); n["stages"] = [s for s in n.get("stages", []) if s.get("set") != st["set"]] + [st]
AFTER = {"sakura_kikka": ["You beat me. I will say it again, so it sinks in. Ask me to join you from the Followers menu, and I will say yes before you finish the sentence."], "miyuki_neko": ["I lost, fair and square. Ask me to join you. I promise I will only borrow things I can return."], "shio_pinku": ["You are strong, and kind. If you would like me with you, I will come. I will leave Prince Henri a letter, so he does not worry."], "fani_juhoshu": ["A bargain, then. Zelt pays me to be here. You do not need to pay me anything to ask. Ask me from the Followers menu."], "dina_mitsuri": ["Um, you can ask me to join you. I would like that. I will try to hit softly."], "cam_pike": ["Dina is very quiet today. She is proud of you. If you would like me with you, ask. Dina will probably come too."]}
for pid, ls in AFTER.items(): stage(pid, {"if": ["riftWon_" + pid], "unless": ["riftSaid_" + pid], "set": ["riftSaid_" + pid], "lines": [[next(x for x in NJ["npcs"] if x["id"] == pid)["name"], l] for l in ls]})
PL = RG["plan"]; H = next(b for b in WJ["buildings"] if b["id"] == "rift_guild_hall")["door"]
PJ["signs"] = [s for s in PJ["signs"] if not s["id"].startswith("sign_rift_fac_")]
FAC = [("sign_rift_fac_martial", PL["martial_yard"][0] + 7, PL["martial_yard"][1], "Martial yard training post", {"train": {"skill": "melee", "xp": 160}, "toast": "A hard morning at the post. Melee XP gained."}, ["A sturdy training post with a rack of wrapped wooden swords. Your name is now in the ledger, so the yard is yours to use.", "You work through forms until the sun is hot. Dina's dent is still in the post."]),
       ("sign_rift_fac_range", PL["shooting_range"][0] + 8, PL["shooting_range"][1], "Shooting lane", {"train": {"skill": "hunting", "xp": 140}, "toast": "A steady hour at the range. Hunting XP gained."}, ["A clear lane of ringed targets. Fani's tally board stays on the post, a little smugly.", "You loose a few rounds of practice and feel the sight settle."]),
       ("sign_rift_fac_magic", PL["magic_yard"][0] + 7, PL["magic_yard"][1], "Magic courtyard circle", {"restore": True, "toast": "The circle's calm restores you fully."}, ["The scorched circle of stones, quiet now. The chalk runes hum faintly beneath your hand.", "You breathe in time with the hum and feel entirely recovered."]),
       ("sign_rift_fac_rest", H[0] + 3, H[1] + 1, "Guild rest room", {"restore": True, "toast": "You rest fully in the guild's rest room."}, ["A plain room with six beds, one of which is oddly large. A kettle is always on.", "You are not a member, but the kettle is for everyone. You rest well."])]
for sid, x, y, title, eff, lines in FAC: PJ["signs"].append({"id": sid, "x": x, "y": y, "title": title, "needFlag": "riftFacilities", "needText": "The guild's facilities open to those who have won all six Rift Trials.", "lines": lines, **eff})
RG["stage"] = 2; RG["trials"] = True; RG["facilities"] = [f[0] for f in FAC]
save("data/followers.json", FJ); save("data/npcs.json", NJ); save("data/platinum.json", PJ); save("data/riftguild.json", RG)
print("rift trials built")
