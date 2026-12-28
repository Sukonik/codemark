#!/usr/bin/env python3
"""v0.40.9.6 The Kingdom of Wisdom, part 2 (DRAFT): people, quests, Purslane and the Green Light Chakram. Run AFTER build_wisdom_isle.py. Idempotent.
Fifteen new original people (13 women, 2 men; adults only). The Lionheart Guild (eight members, all follower eligible, all tagged "lionheart") runs the Lion's Mane Inn. Any one of them offers the quest
"To Become a God!!!". The Green Light Sanctum outside town needs a guild member beside you. Purslane, sister of the goddess Ethina, is the boss; beat her and she joins you (follower eligible) and jokes about
her sister. Her drop is the Green Light Chakram (heals, brings luck, reaches like a great bow). Inspirations live only in docs/plans/v0.40.9.6-kingdom-of-wisdom.md; every name, person and line here is our own,
in Nate's short-name pattern. Lore is DRAFT until Nate reviews it. Player text: no em dashes."""
import json, pathlib, sys
R = pathlib.Path(__file__).resolve().parent.parent
load = lambda p: json.loads((R / p).read_text()); save = lambda p, o, ind=1: (R / p).write_text(json.dumps(o, indent=ind, ensure_ascii=False) + "\n")
def upsert(lst, o, key="id"):
    for i, x in enumerate(lst):
        if x.get(key) == o[key]: lst[i] = o; return
    lst.append(o)
head = (R / "tools" / "build_follower_lives.py").read_text().split("# id, name, species, kin, role, age, building, archetype, look, signature join line, life")[0]
hns = {"__file__": str(R / "tools" / "build_follower_lives.py")}
exec(compile(head.replace('subprocess.run([sys.executable, str(R / "tools" / "build_destinations_ii.py")], check=True, stdout=subprocess.DEVNULL)', "pass"), "lives_head", "exec"), hns)
BANKS, L, rec = hns["BANKS"], hns["L"], hns["rec"]
W = load("data/world.json"); NJ = load("data/npcs.json"); SJ = load("data/sprites.json"); FJ = load("data/followers.json"); BZ = load("data/businesses.json"); QZ = load("data/quests.json"); CH = load("docs/lore/characters.json")
IJ = load("data/items.json"); BS = load("data/bosses.json"); WJ = load("data/weapons.json"); IT = {i["id"]: i for i in IJ["items"]}
B = {b["id"]: b for b in W["buildings"]}; N0 = len(W["north"]["rows"]); rows = W["north"]["rows"] + W["rows"]; LAND = load("data/land.json").get("plots", [])
SANCTUM = next(d for d in W["dungeons"] if d["id"] == "green_light_sanctum"); ENT = SANCTUM["entrance"]
# ---- Purslane, the Green Light Chakram
upsert(WJ["weapons"], {"id": "green_light_chakram", "name": "Green Light Chakram", "type": "Green chakram", "damage": 7, "cooldown": 500, "reach": 260, "color": "#5fe08a", "shot": "boomerang", "thrown": True, "ranged": True, "tier": "super",
  "rarity": "legendary", "unique": True, "source": {"kind": "boss", "hint": "Purslane, in the Green Light Sanctum"}, "buff": ["heal", "luck"], "fx": {"return": {"pct": 0.85}},
  "blurb": "A ring of green light that flies as far as a great bow, comes back, and mends you a little each time. Lucky, too. DRAFT."})
save("data/weapons.json", WJ)
upsert(BS["bosses"], {"id": "purslane", "name": "Purslane", "dungeon": "green_light_sanctum", "since": "v0.40.9.6", "flag": "purslaneSlain", "hp": 640, "damage": 8, "speed": 66, "xp": 1700, "hitMs": 1300, "meleeMult": 0.4, "mechanic": "duel", "art": "purslane", "paper": True, "npc": "purslane", "size": [44, 62],
  "duel": {"waveEvery": 3600, "waveRange": 250, "waveDmg": 5, "dashEvery": 5000, "dashRange": 230, "dashWindup": 520, "dashMult": 3.2, "dashDmg": 9, "guardMs": 1500, "openMs": 2100},
  "intro": [["Purslane", "A guild member, a very small door and a very big plan. How delightful. My sister will be so annoyed."], ["", "A tall mage with a river of green hair floats down from the ceiling in a swirl of emerald light, barely dressed for the weather. She smiles like it is a game."], ["", "She guards behind a ring of light and sends waves of green. After a dash her guard drops. Strike then."]],
  "defeat": [["Purslane", "Ha! Oh, that was fun. You hit better than my sister's whole choir. I surrender. Loudly."], ["", "The green light folds up into a ring and drops into your hands. Purslane dusts off her cape and grins."]],
  "gold": 500, "respawnDays": 7, "pledge": {"since": "v0.40.9.6", "npc": "purslane", "flag": "purslanePledged", "waitText": "waits for you at the Lion's Mane Inn.", "lines": [["Purslane", "I lost fair and square, and I would like to see how this ends. Take me along. I promise to be a terrible influence."], ["", "Purslane joins you. Menu > People > Followers."]]},
  "drops": [{"since": "v0.40.9.6", "weapon": "green_light_chakram", "once": True}]})
save("data/bosses.json", BS)
def free(bx, by):
    doors = [tuple(b["door"]) for b in W["buildings"]] + [(p["rect"][0], p["rect"][1] + p["rect"][3]) for p in LAND]; others = [(n["x"], n["y"]) for n in NJ["npcs"]] + [(c["x"], c["y"]) for c in W["chests"] + W.get("caches", [])]
    for r in range(2, 16):
        for dx in range(-r, r + 1):
            for dy in range(-r, r + 1):
                if max(abs(dx), abs(dy)) != r: continue
                x, y = bx + dx, by + dy
                if not (0 <= y + N0 < len(rows) and 0 <= x < len(rows[0])) or rows[y + N0][x] not in ".,nj": continue
                if any(b["x"] - 1 <= x <= b["x"] + b["w"] and b["y"] - 1 <= y <= b["y"] + b["h"] for b in W["buildings"]): continue
                if any(abs(x - a) < 2 and abs(y - c) < 2 for a, c in doors) or any(abs(x - a) < 3 and abs(y - c) < 3 for a, c in others): continue
                return x, y
    raise SystemExit(f"no free tile near {bx},{by}")
LG = "Lionheart Guild"
def life(task, when, say, gift): return dict(milestones=[dict(id="m1", task=task, when=when, say=say, gift=gift)])
P = [  # id, name, species, kin, role, age, where, look, lines, archetype, weapon, label, extra, life, tag
 ("mel_lionheart", "Mel Lionheart", "human", "Human", "Captain of the Lionheart Guild and keeper of the Lion's Mane Inn", 27, "ws_inn", L("female", "stocky", "short", "none", "round", "smile", "apron", "ladle", "none", "forward lean", "sash", "#d8a030", "#b83a2a", "#f0d4bc", "#f0d070"),
  ["Mel Lionheart. Captain, innkeeper, and the shortest member of the guild by a head. Do not say that out loud, I will hear it.", "Welcome to the Lion's Mane Inn. The rooms are warm, the stew is honest, and the ale is mostly legal.", "We are the Lionheart Guild. We are going to become gods. I know how it sounds. Please do not laugh until I have finished the sentence."],
  "captain", "sword", "Guild captain", dict(weapon="sword", hit=6, everyMs=1000), life("Reach the Green Light Sanctum", dict(places=["ws_sanctum_place"]), ["That green light is not a normal green light. I have a feeling about it. A good feeling. Mostly.", "Take this. Every captain carries a spare for the person who keeps up."], dict(classes=["sword", "dagger"])), True),
 ("eliza_lionheart", "Eliza Lionheart", "human", "Human", "Healer and waitress of the Lion's Mane Inn", 24, "ws_inn", L("female", "lean", "long", "none", "soft", "smile", "dress", "tray", "none", "graceful", "ribbon", "#e8e0f0", "#c8a0d8", "#f0d4bc", "#d8d8e8"),
  ["Eliza Lionheart. I wait tables, mend wounds and, when the captain forgets, remember what day it is.", "I have silver hair and a very good memory. I remember everyone who has ever left a tip, and everyone who has not.", "Yes, I am a royal in a waitress apron. It is a long story with a short, embarrassing ending."],
  "medic", "staff", "Guild healer", dict(role="medic", heal=dict(everyMs=12000, amount=3), everyMs=2400, buffText="Eliza heals 3 HP every 12 seconds and clears poison."), life("Reach the Kingdom of Wisdom's Sacred Forest", dict(places=["ws_forest"]), ["I like it here. It is the only forest that has ever apologized to me after it rained.", "Take this. It is a quiet kind of luck."], dict(gold=120)), True),
 ("dee_lionheart", "Dee Lionheart", "beastfolk", "Giant-folk", "Gentle giant of the Lionheart Guild", 29, "ws_guild", L("female", "tall", "long", "none", "soft", "smile", "robe", "hammer", "none", "grounded", "sash", "#6a8ab8", "#e8c878", "#e0b090", "#8a5a30"),
  ["Dee Lionheart. I am a head and a half taller than everyone in this room. I try to compensate by being very small in my manners.", "My hammer is the size of a door. It has never hurt anyone who did not have it coming.", "I found Mel when she was a very small girl who punched a bandit three times her size. We have been friends ever since."],
  "chatter", "hammer", "Gentle giant", dict(weapon="hammer", hit=8, everyMs=1500), life("Defeat Purslane", dict(flag="purslaneSlain"), ["You beat a goddess's sister. I will remember this when I am very, very old.", "Take this. It was too heavy for anyone but me, so I thought of you."], dict(classes=["hammer", "axe"])), True),
 ("bax_rook", "Bax Rook", "human", "Human", "Wandering rogue of the Lionheart Guild", 31, "ws_guild", L("male", "tall", "swept", "none", "angular", "smirk", "coat", "dagger", "none", "slouch", "scarf", "#7a2a2a", "#d8d8e0", "#e0b090", "#e0e0f0"),
  ["Bax Rook. Silver hair, two scars and no obvious prospects. I am in the guild for the free soup.", "I have lost a hand, a leg, and a bet. I have gotten them all back. Except the bet.", "If there is a lock, I will open it. If there is a drink, I will open that too."],
  "chatter", "dagger", "Guild rogue", dict(weapon="dagger", hit=5, everyMs=850), life("Mine 20 rocks together", dict(mined=20), ["You swing a pick like you mean it. I respect that, and I am going to steal your lunch to say thank you.", "Here. Taken from a very surprised dragon. Fine, an unattended chest."], dict(classes=["dagger", "sword"])), True),
 ("gwen_quill", "Gwen Quill", "human", "Human", "Guild scholar and mage", 28, "ws_guild", L("female", "lean", "bob", "goggles", "round", "calm", "robe", "wand", "none", "watchful", "ribbon", "#8a5ac8", "#e8e0f0", "#f0d4bc", "#c868c8"),
  ["Gwen Quill, mage, scholar and unrepentant experimenter. Do not worry, I wrote the warning label myself.", "I study how gods work. So far the answer is: not very well. I have a notebook.", "I am told my manner is blunt. I do not see why that matters when I am right."],
  "planner", "wand", "Guild scholar", dict(weapon="wand", hit=5, everyMs=1050), life("Travel with a healer, a swordsman and an archer", dict(party=["healer", "swordsman", "archer"]), ["A balanced party! I wrote a whole chapter on this. It ended with someone on fire. Not today, though.", "Take this. I made it. It is only mostly safe."], dict(classes=["wand", "staff"])), True),
 ("min_ashvale", "Min Ashvale", "human", "Human", "Veteran mage of the Lionheart Guild", 33, "ws_guild", L("female", "lean", "long", "none", "angular", "calm", "robe", "staff", "none", "contrapposto", "ribbon", "#1a1a2a", "#c8a0e8", "#e8dcd0", "#1a1a2a"),
  ["Min Ashvale. Mage. Black hair, a very long coat and a very short temper for anyone who wastes my afternoon.", "I knew Gabriel, once. He taught me that the stars were built to be learned, not feared.", "The captain says I am the elegant one. The captain is generous."],
  "planner", "staff", "Veteran mage", dict(weapon="staff", hit=6, everyMs=1100), life("See 3 towns together", dict(towns=3), ["Good. You walk like someone who wants to know what is over the next hill. Gabriel walked like that.", "Take this. It was his school's. I think he would approve."], dict(classes=["staff", "wand"])), True),
 ("noon_ash", "Noon Ash", "human", "Human", "The Noonday Knight of the Lionheart Guild", 30, "ws_guild", L("male", "tall", "swept", "none", "square", "confident", "battle", "greatsword", "none", "contrapposto", "sash", "#e8a030", "#fff0c0", "#e0b090", "#e8c050"),
  ["Noon Ash. At dawn I am a thin, polite clerk. At noon I am the strongest knight in the kingdom. After sunset I am a thin, polite clerk again.", "Do not ask me to fight at midnight. I will help you carry the bags.", "I would be happier if people did not ask me to say my name very loudly. It is, however, a good name."],
  "captain", "greatsword", "Noonday knight", dict(weapon="greatsword", hit=10, everyMs=1400), life("Travel together for 3 days", dict(days=3), ["Three sunrises. It gets easier, my friend. I even enjoy the mornings now.", "Take this. It shines best at noon."], dict(classes=["greatsword", "sword"])), True),
 ("kei_lionheart", "Kei Lionheart", "fairy", "Fairy-folk", "Fairy of the Sacred Forest and guild member", 120, "ws_fountain", L("female", "lean", "ponytail", "circlet", "soft", "smile", "dress", "wand", "none", "graceful", "ribbon", "#e8a0c8", "#f0e8f0", "#f0d4bc", "#f0b8d0"),
  ["Kei Lionheart. Fairy of the Sacred Forest. I am very old, very shy, and very good with a spear when nobody is watching.", "The fountain remembers every wish ever made over it. Most are small. Most are lovely.", "Please do not count the lights. They do not like it. They are, however, very proud."],
  "bard", "spear", "Forest fairy", dict(weapon="spear", hit=5, everyMs=1100), life("Gather 20 logs together", dict(chopped=20), ["It is easier to speak when we are working. Thank you for working with me.", "Take this. The forest made it. It would like you to have it."], dict(classes=["spear", "bow"])), True),
 ("pru_chamberlain", "Pru", "human", "Human", "Chamberlain of the Royal Castle", 52, "ws_castle", L("female", "stocky", "bun", "none", "round", "calm", "coat", "scroll", "none", "grounded", "sash", "#7a5aa8", "#e8d8f0", "#e0b090", "#a8a0b0"),
  ["Chamberlain Pru. I keep the kingdom's calendar, its seals and its complaints, in that order of difficulty.", "The Word side and the Number side of the court argue every morning. By lunch they have usually agreed on soup.", "The Lionheart Guild is allowed to say they will become gods because the law forbids exactly nothing about it. I checked."], None, None, None, {}, None, False),
 ("tilly_inkwell", "Tilly Inkwell", "human", "Human", "Stall keeper of the Word Market", 36, "ws_wordmarket", L("female", "stocky", "braid", "none", "round", "smile", "apron", "scroll", "none", "grounded", "sash", "#c8803a", "#f0e0b0", "#e0b090", "#6a3a22"),
  ["Tilly Inkwell. I sell words by the syllable and phrases by the string. This one is on sale: Good morning.", "Try the adjective in the glass case. It is very rare. It is also very much overpriced.", "Do not haggle over punctuation. A comma is a comma."], None, None, None, {}, None, False),
 ("sibyl_archive", "Sibyl Archive", "human", "Human", "Head librarian of the Grand Library", 44, "ws_library", L("female", "lean", "bun", "glasses", "angular", "calm", "robe", "book", "none", "watchful", "ribbon", "#6a7aa8", "#e8e0f0", "#f0d4bc", "#2a2a3a"),
  ["Sibyl Archive, head librarian. We keep every word ever said in the kingdom. Please say something worth keeping.", "Gabriel's adventures are on the third floor, behind the forest of ladders. Do not climb the ladder that does not end.", "The archive suspects something is off with the gods. It will not say what, but the books have been whispering."], None, None, None, {}, None, False),
 ("semi_cook", "Semi Cook", "human", "Human", "Cook of the Inkwell Kitchen", 34, "ws_kitchen", L("female", "stocky", "ponytail", "headwrap", "round", "smile", "apron", "ladle", "none", "grounded", "sash", "#8a4a2a", "#f0e0b0", "#d8a878", "#4a3020"),
  ["Semi Cook. I serve soup in alphabetical order. Today it is Almond, Barley, Cabbage and Dill. You are in luck.", "Every plate comes with a card of the day's special words. If you eat the card too, I charge extra.", "Ask the guild how they like their stew. They will say loudly. They are always loud."], None, None, None, {}, None, False),
 ("jeri_dawnshield", "Jeri Dawnshield", "human", "Human", "Captain of the Dawnshield Knights", 35, "ws_knights", L("female", "athletic", "long", "none", "angular", "confident", "battle", "sword", "none", "contrapposto", "sash", "#3a6a9a", "#f0e8d0", "#e0b090", "#d8b040"),
  ["Jeri Dawnshield, captain of the Dawnshield Knights. We keep the royal peace. The Lionheart Guild keeps the royal peace, with more noise.", "A guild of rough folk who plan to become gods. I have asked the king what to do about this. The king said: sit down and have some soup.", "I do not dislike them. I would just prefer they asked before borrowing the royal carriage."], None, None, None, {}, None, False),
 ("numa_tally", "Numa Tally", "human", "Human", "Warden of Tally Hall", 48, "ws_tally", L("female", "lean", "bun", "glasses", "angular", "calm", "coat", "scroll", "none", "watchful", "ribbon", "#4a8a6a", "#e8f0e0", "#e0b090", "#3a3a3a"),
  ["Numa Tally, warden of Tally Hall. Everything in this hall is exactly the right size, and one door is the wrong number.", "The Number District runs on ledgers. If your sums do not agree, we will wait politely until they do.", "The mines are closed for the survey. Come back after a patch. I mean that literally."], None, None, None, {}, None, False),
 ("dot_clerk", "Dot Clerk", "human", "Human", "Clerk of the Counting House", 29, "ws_counting", L("female", "lean", "ponytail", "glasses", "round", "smile", "coat", "scroll", "none", "forward lean", "ribbon", "#6a6a3a", "#f0e8c0", "#f0d4bc", "#4a3a2a"),
  ["Dot Clerk, Counting House. I add the whole kingdom up every night, and some days it comes out even.", "A note: the sum of your day includes the stew. I am sorry. The stew is always included.", "Gabriel's ledger is in the archive. It balances. It is the only one that does."], None, None, None, {}, None, False),
]
ids = {p[0] for p in P} | {"purslane"}
NJ["npcs"] = [n for n in NJ["npcs"] if n["id"] not in ids]; FJ["followers"] = [f for f in FJ["followers"] if f["id"] not in ids]
grp = CH["people"].setdefault("Kingdom of Wisdom (proposed)", [])
for k, (pid, name, species, kin, role, age, where, Lk, lines, arch, weapon, label, extra, lf, guild) in enumerate(P):
    bx, by = B[where]["door"][0], B[where]["door"][1] + 2; wname = B[where]["name"]
    x, y = free(bx, by)
    NJ["npcs"].append({"id": pid, "name": name, "x": x, "y": y, "cloak": Lk["primary"], "skin": Lk["skin"], "role": role, "where": wname, "lines": lines, "doing": [f"{role.split(' at ')[0].split(' of ')[0]}, hard at work."], "proposed": True, "still": True,
        "bio": f"{kin}. {role}. PROPOSED character, DRAFT lines.", "likes": ["green_tea"], "tags": "original fantasy RPG Kingdom of Wisdom character" + (" Lionheart Guild" if guild else "")})
    r = rec(pid, name, age, 65000 + k, Lk); r["kingdom"] = "Kingdom of Wisdom"; r["variant"] = "exp1_wisdom_" + pid; r["species"] = species; SJ["people"][pid] = r
    upsert(grp, {"name": name, "where": wname, "who": f"{kin}. {role}, age {age}.", "unique": f"{role}.", "design": {"appearance": f"{Lk['hairstyle'].capitalize()} hair, {Lk['outfit']}.", "signature": Lk["prop"], "hook": "Kingdom of Wisdom."}, "setting": "Kingdom of Wisdom", "proposed": True}, "name")
    if arch:
        bk = BANKS[arch]; join = list(bk["join"]); join[0] = lines[0]; ex = dict(extra)
        fol = {"id": pid, "tag": "lionheart", "role": "combat", "roleLabel": label, "weapon": weapon, "hit": 3, "everyMs": 1000, "join": join[0], "advice": [], "buffName": name.split()[0] + "'s Way",
            "talk": {"join": join, "kinship": bk["kin"], "romance": bk["rom"], "later": {"any": bk["lany"], "kinship": bk["lkin"], "romance": bk["lrom"]}}}
        fol.update({kk: ex[kk] for kk in ("weapon", "hit", "everyMs", "role", "heal", "buffText") if kk in ex})
        if fol["role"] == "medic": fol.pop("weapon", None)
        fol["life"] = lf; FJ["followers"].append(fol)
# ---- Purslane: a boss, then a follower who jokes about her sister
PL = L("female", "tall", "long", "circlet", "angular", "smirk", "dress", "staff", "none", "contrapposto", "ribbon", "#f4f0e8", "#2a2a32", "#f0d8c0", "#a8f0c0")
FREE_PURS = free(ENT[0], ENT[1] + 3)
NJ["npcs"].append({"id": "purslane", "name": "Purslane", "x": FREE_PURS[0], "y": FREE_PURS[1], "cloak": "#f4f0e8", "skin": "#f0d8c0", "role": "Goddess of green light, Ethina's sister", "where": "The Green Light Sanctum", "needsFlag": "purslaneSlain",
  "lines": ["Purslane! Long green hair, a short emerald cape and a very long list of things my sister will not forgive me for.", "She is the serious one. I am the fun one. Somebody has to be.", "Do you think my sister knows I lost? She does. She always knows. Let us not tell her where we are going."],
  "doing": ["Brushing her hair, which does not need it."], "proposed": True, "bio": "Goddess. Sister of Ethina. PROPOSED character, DRAFT lines.", "likes": ["honey_tea"], "tags": "original fantasy RPG Kingdom of Wisdom character Lionheart Guild"})
r = rec("purslane", "Purslane", 30, 65099, PL); r["kingdom"] = "Kingdom of Wisdom"; r["variant"] = "exp1_wisdom_purslane"; r["species"] = "goddess"; SJ["people"]["purslane"] = r
upsert(grp, {"name": "Purslane", "where": "The Green Light Sanctum", "who": "Goddess of green light, Ethina's younger sister, age about thirty.", "unique": "A boss and then a follower; heals and brings luck; long green hair.", "design": {"appearance": "Very long pale mint-green hair, a cracked white bone circlet, a white and black dress with green sashes and an emerald half-cape. NPC size.", "signature": "The Green Light Chakram", "hook": "Kingdom of Wisdom."}, "setting": "Kingdom of Wisdom", "proposed": True}, "name")
bk = BANKS["chatter"]
FJ["followers"].append({"id": "purslane", "tag": "lionheart", "role": "combat", "roleLabel": "Goddess of green light: heals and brings luck", "weapon": "green_light_chakram", "hit": 7, "everyMs": 900, "join": "I lost, I am bored, and your party seems to be having fun. May I?",
  "advice": [{"on": "night", "text": "The night is my sister's favorite. She does hate it when I steal her stars."}], "buffName": "Green light", "buffText": "a ring of green light that heals and brings luck",
  "talk": {"join": ["I will come with you. My sister would call it a bad idea, which is why I will enjoy it.", "I am a goddess of green light. It is mostly for show. The healing is the part I am proud of.", "Do not call me Ethina by mistake. She is the tall serious one. I am the one who laughs. You will know the difference quickly.", "Ethina and I have an arrangement: she scolds me, and I wave. It works for us.", "Let me tell you the family secret: my sister lost a staring contest to a goat. She does not know I know.", "I will heal you when you are hurt and heckle you when you are not. That is the deal.", "Please keep me away from her temple. She will look at me. I hate it when she looks at me.", "I am a goddess, a mage and a very good dancer. In that order, and only the last one is true."],
    "kinship": ["Back home I was always 'Ethina's sister'. With you I am just Purslane. It is nice. Do not tell her.", "My sister has a very long list of rules. I have a very short list of fun. You are on the short list.", "If my sister ever finds you, tell her I have been very responsible. Then run.", "I used to think being a goddess was about power. It turns out it is mostly about snacks."], "romance": ["I flirt with everyone. It does not mean anything. Except with you, which I find alarming and rather lovely.", "My sister says falling for a mortal is a poor idea. That is exactly how I knew it was a good one.", "Hold my hand. The green light is warmer when you do.", "If my sister asks, we are just friends. If she does not ask, we are just friends. If I ask, we are not.", "I have been a goddess for a long time. I have never had a favorite mortal before. It is very inconvenient.", "Come closer. The stars are less bright than your face, and they know it."],
    "later": {"any": ["My sister tried to turn me into a hedge once. I turned her into a larger hedge. She has not forgiven me.", "I wonder what Ethina is doing. Probably frowning at a map."], "kinship": ["I saved you the good seat. Do not tell my sister it was the one by the fire."], "romance": ["You are my favorite human. Do not tell my sister. Actually, do. I want to watch."]}},
  "life": {"milestones": [dict(id="islands", task="See 2 islands together", when=dict(islands=2), say=["Islands look like pearls from the sky. My sister keeps them in a jar. I like them better here.", "Here. A little green light in a bottle. It is my best one."], gift=dict(gold=160))]}})
# ---- the quest: any Lionheart member offers it
Q = "become_a_god"
for n in NJ["npcs"]:
    if n["tags"].endswith("Lionheart Guild") and n["id"] != "purslane": n["quest"] = Q
quest = {"id": Q, "title": "To Become a God!!!", "giver": "mel_lionheart", "kind": "chain", "mapPin": True, "appearsWhen": [{"type": "discovered", "id": "wisdom_isle"}], "hint": "Any member of the Lionheart Guild at the Lion's Mane Inn will tell you the plan. Take one of them with you to the Green Light Sanctum outside Sagewell.",
  "done": [["Mel Lionheart", "A goddess's sister, beaten, and wearing a very smug grin. I think we are on the right path. Come back to the inn. Stew is on me."]], "reward": {"gold": 600, "flags": {"becomeAGodDone": True}},
  "steps": [{"text": "Hear the Lionheart Guild's plan at the Lion's Mane Inn.", "dialog": [["Mel Lionheart", "We are the Lionheart Guild. Our plan is to become gods. Not to rule anyone, only to stand level with them."], ["Mel Lionheart", "The gods are changing. There is a rift in their power. Some of us have met Ethina, and she did not seem like herself."], ["Mel Lionheart", "We carry on the mission of Gabriel, who wanted to know why the sky answers the way it does. Come with one of us to a place outside town. It hums green."]]},
   {"text": "Travel with a member of the Lionheart Guild.", "wait": {"flag": "lionheartJoined"}, "mapTargets": [{"npc": "mel_lionheart"}, {"npc": "eliza_lionheart"}, {"npc": "dee_lionheart"}], "again": [["Mel Lionheart", "Any of us will do. Ask them to join you. Talk to them and pick Follow me."]]},
   {"text": "Enter the Green Light Sanctum with a guild member and defeat Purslane.", "wait": {"flag": "purslaneSlain"}, "mapTargets": [{"xy": [ENT[0], ENT[1] + 1], "name": "The Green Light Sanctum"}], "again": [["Mel Lionheart", "The door hums green, but it only opens when one of us is with you. Purslane is waiting."]]},
   {"text": "Return to the Lion's Mane Inn.", "dialog": [["Mel Lionheart", "You beat Ethina's sister. That is the first step to being a god, or at least to being very annoying to one."]]}]}
QZ["quests"] = [q for q in QZ["quests"] if q["id"] != Q] + [quest]
# ---- shops
dns = {"__file__": str(R / "tools" / "build_destinations.py")}; exec(compile((R / "tools" / "build_destinations.py").read_text().split("done = 0")[0], "dest_head", "exec"), dns)
ROOMS, GREET = dns["ROOMS"], dns["GREET"]
mk = lambda ids: [{"id": "buy_" + i, "name": IT[i]["name"], "price": max(3, round(IT[i].get("value", 8) * 1.4)), "give": {i: 1}} for i in ids if i in IT]
BZ["shops"]["ws_inn"] = {"keeper": "Mel Lionheart", "greeting": GREET.get("hotel", "Welcome."), "buys": [], "sells": mk(["honey_tea", "fruit_plate", "green_tea"]), "destination": "hotel", "rooms": ROOMS["hotel"](10), "proposed": True}
BZ["shops"]["ws_kitchen"] = {"keeper": "Semi Cook", "greeting": GREET.get("restaurant", "Welcome."), "buys": [], "sells": mk(["honey_tea", "fruit_plate", "green_tea", "herbal_tonic"]), "destination": "restaurant", "proposed": True}
BZ["shops"]["ws_wordmarket"] = {"keeper": "Tilly Inkwell", "greeting": "Every word you will ever need, and a few you will not.", "proposed": True, "buys": ["logs", "plank"], "sells": mk(["green_tea", "honey_tea", "herbal_tonic"])}
BZ["shops"]["ws_counting"] = {"keeper": "Dot Clerk", "greeting": "Exact change, exactly counted.", "proposed": True, "buys": ["logs", "plank"], "sells": mk(["fruit_plate", "herbal_tonic"])}
BZ["shops"]["ws_stalls"] = {"keeper": "The stall keeper", "greeting": "Numbers in every size. The sevens are fresh today.", "proposed": True, "buys": ["logs", "plank"], "sells": mk(["green_tea", "honey_tea", "fruit_plate"])}
for b in W["buildings"]:
    if b["id"] in ("ws_inn", "ws_kitchen", "ws_wordmarket", "ws_counting", "ws_stalls"): b["kind"] = "shop"
save("data/world.json", W); save("data/businesses.json", BZ)
save("data/quests.json", QZ); save("data/npcs.json", NJ); save("data/followers.json", FJ); save("docs/lore/characters.json", CH, 2)
txt = (R / "data/sprites.json").read_text(); a = txt.index('\n "people": '); b = txt.index('\n "mobs": ')
(R / "data/sprites.json").write_text(txt[:a] + '\n "people": ' + json.dumps(SJ["people"], indent=1, ensure_ascii=False).replace("\n", "\n ") + "," + txt[b:])
women = sum(1 for p in P if p[7]["gender"] == "female") + 1
print(f"Kingdom of Wisdom people built: {len(P) + 1} people ({women} women), {sum(1 for p in P if p[9]) + 1} follower eligible, quest, Purslane")
