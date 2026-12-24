#!/usr/bin/env python3
"""v0.40.9.2 Travel Destinations II (DRAFT, with Jon Saphir's influence). Run AFTER build_destinations.py. Idempotent.
 1. More destinations: sand gardens, shrines and pavilions become quiet retreats (a seat, a pot of tea); the Stone Cooler becomes a restaurant and the Raja's Pendopo a venue.
 2. Twelve new original people (10 women, 2 men: Nate's 80/20 rule for new additions), elves, catfolk, foxfolk and humans, standing at the places they work. All are `proposed: true` and listed
    in docs/lore/characters.json. Four are follower eligible (an elf archer, a catfolk dancer, a foxfolk herbalist and a human duelist) and join through the normal Followers system.
Names follow Nate's short-name pattern. Player text is conversational, no em dashes. Everything is DRAFT until Nate reviews it."""
import json, pathlib, subprocess, sys
R = pathlib.Path(__file__).resolve().parent.parent
load = lambda p: json.loads((R / p).read_text()); save = lambda p, o, ind=1: (R / p).write_text(json.dumps(o, indent=ind, ensure_ascii=False) + "\n")
def upsert(lst, o, key="id"):
    for i, x in enumerate(lst):
        if x.get(key) == o[key]: lst[i] = o; return
    lst.append(o)
subprocess.run([sys.executable, str(R / "tools" / "build_destinations.py")], check=True, stdout=subprocess.DEVNULL)   # keeps the chain order: part I first
src = (R / "tools" / "build_anvil_plaza.py").read_text().split("# id, name, role, homeland")[0]
ns = {"__file__": str(R / "tools" / "build_anvil_plaza.py")}; exec(compile(src, "ap_head", "exec"), ns); rec, look = ns["rec"], ns["look"]
W = load("data/world.json"); BZ = load("data/businesses.json"); NJ = load("data/npcs.json"); SJ = load("data/sprites.json"); FJ = load("data/followers.json"); CH = load("docs/lore/characters.json"); IT = {i["id"]: i for i in load("data/items.json")["items"]}
B = {b["id"]: b for b in W["buildings"]}; N0 = len(W["north"]["rows"]); rows = W["north"]["rows"] + W["rows"]
# ---- 1. more destinations
dsrc = (R / "tools" / "build_destinations.py").read_text()
dns = {"__file__": str(R / "tools" / "build_destinations.py")}; exec(compile(dsrc.split("done = 0")[0], "dest_head", "exec"), dns)
foods, place = dns["foods"], dns["place"]
TEA = {"Nanhai": "green_tea", "Lienhoa": "lotus_tea", "Maravel": "black_tea", "Teahaven": "genmaicha", "Kawayan": "kapeng_barako", "Merienda": "kapeng_barako", "Lumot": "kapeng_barako", "Coral": "teh_manis", "Tirtana": "teh_manis", "Tidegate": "teh_manis"}
RETREATS = ["th_garden", "kw_sand_garden", "cs_sand_garden", "tp_sand", "jh_sandgarden", "nh_sandgarden", "ot_wattle_sandgarden", "ot_redshore_saltgarden", "nh_temple", "jh_pagoda", "lh_lotus_pagoda", "mv_dagoba", "jh_lotus", "nh_botanic", "cs_taman_cahaya", "cs_inverted_bale"]
extra = {"ot_ironbark_coolcellar": "restaurant", "tir_pendopo": "venue"}
done = 0
for bid in RETREATS + list(extra):
    b = B.get(bid)
    if not b: continue
    kind = extra.get(bid, "retreat"); pl = place(b)
    keeper = b["keeper"] if b.get("keeper") and b["keeper"] != b["name"] else "The keeper"
    if kind == "retreat":
        tea = next((v for k, v in TEA.items() if k in pl), "green_tea"); tea = tea if tea in IT else "green_tea"
        cfg = {"keeper": keeper, "greeting": "Take your shoes off and stay a while. It is quiet here, and that is the whole point.", "buys": [],
               "sells": [{"id": "buy_" + tea, "name": IT[tea]["name"], "price": max(3, round(IT[tea].get("value", 6) * 1.4)), "give": {tea: 1}}],
               "rooms": [{"id": "sit", "name": "A quiet seat", "kind": "rest", "fee": 2, "blurb": "Sit a while. Rest an hour and heal fully."}], "destination": "retreat", "proposed": True}
    elif kind == "restaurant":
        cfg = {"keeper": keeper, "greeting": "Sit anywhere. The kitchen is warm and the plates are full.", "buys": [], "sells": foods(b, 3), "destination": "restaurant", "proposed": True}
    else:
        cfg = {"keeper": keeper, "greeting": "The show is about to begin. Find a seat.", "buys": [], "sells": foods(b, 2), "rooms": [{"id": "show", "name": "A seat for the show", "kind": "rest", "fee": 6, "blurb": "Enjoy the performance. Rest an hour and heal fully."}], "destination": "venue", "proposed": True}
    b["kind"] = "shop"; b["destination"] = cfg["destination"]; BZ["shops"][bid] = cfg; done += 1
# ---- 2. twelve new people
def L(g, b, h, hw, f, e, o, p, a, po, fl, pr, ac, sk, hc, ir="#3a2418"): return look(g, b, h, hw, f, e, o, p, a, po, fl, pr, ac, "#1a1418", sk, hc, ir)
PEOPLE = [  # id, name, species, kin label, role, age, building, lines, look, doing
 ("lira_vael", "Lira Vael", "elf", "Elf", "Mountain guide at the Climbers' Lodge", 29, "mountain_lodge",
  ["Lira Vael. I guide climbers up the slopes and, more often, back down. Back down is the harder half.", "Elves count the way a ridge is read, not the way a ledger is. I know every handhold between here and the snow.", "If you want to see the Ice Axe Pass at dawn, tell me the night before. I do not do mornings after surprises."],
  L("female", "lean", "ponytail", "none", "angular", "confident", "warden", "bow", "none", "watchful", "ribbon", "#2a4a3a", "#d8b040", "#ecd0b4", "#5a3820", "#4a5a3a"), ["Checking the climbing ropes, one knot at a time."]),
 ("ilo_sennen", "Ilo Sennen", "elf", "Elf", "Caretaker of the Botanical Pavilion", 41, "nh_botanic",
  ["Ilo Sennen. Every cutting in this pavilion came from a traveler who loved a plant too much to leave it behind.", "The lotus blooms for about three days. I have sat through every one of them and I still hold my breath at the first petal.", "You may touch the leaves. You may not name them. Plants dislike being named by strangers."],
  L("female", "lean", "bun", "none", "soft", "calm", "robe", "herb", "none", "graceful", "ribbon", "#4a7a5a", "#e8e0b0", "#f0d4bc", "#c8c8c0"), ["Misting the lotus pond, very gently."]),
 ("mika_tarn", "Mika Tarn", "beastfolk", "Cat-folk", "Dancer at the Gamelan Amphitheater", 23, "cs_gamelan_bowl",
  ["Mika Tarn. I dance when the bronze plays, and the bronze plays whenever the tide is right.", "Cat-folk land on their feet, but a dancer lands on the beat. It took me three years to learn the difference.", "Come to the bowl at dusk. The whole reef slope hums, and I promise not to knock anything off a shelf."],
  L("female", "lean", "braid", "none", "soft", "smile", "dress", "none", "none", "graceful", "ribbon", "#c8803a", "#f0e0b0", "#d8a878", "#2a2a2e"), ["Stretching on the amphitheater steps, tail swishing."]),
 ("nyla_pell", "Nyla Pell", "beastfolk", "Cat-folk", "Puppeteer at the Water Puppet Theatre", 34, "lh_puppet_theatre",
  ["Nyla Pell. I stand waist deep in the pond and make wooden dragons dance. The water is cold. The dragons are worth it.", "My puppets have never once been late. Cat-folk puppeteers do not tolerate lateness, in anyone.", "The best part is the splash at the end. Sit near the front if you want to be part of the story."],
  L("female", "athletic", "short", "headwrap", "round", "smile", "apron", "none", "none", "grounded", "sash", "#2a6a8a", "#f0e0b0", "#c89060", "#8a8a90"), ["Repainting a dragon's wooden scales."]),
 ("tabi_marsh", "Tabi Marsh", "beastfolk", "Cat-folk", "Cider pourer at the Cider House", 27, "cider_house",
  ["Tabi Marsh. I pour the cider and keep the cats of Applewick from sitting in the apples. It is a full time job.", "A cat will always find the warmest barrel. I let it. It keeps the cider from freezing.", "Try the hard cider only if you do not plan to climb anything afterwards."],
  L("female", "athletic", "ponytail", "none", "round", "smile", "apron", "basket", "none", "grounded", "sash", "#b0502a", "#f0d890", "#e0b890", "#d8a860"), ["Polishing mugs and watching the door."]),
 ("fen_sorrelle", "Fen Sorrelle", "beastfolk", "Fox-folk", "Herbalist at the Twinwake Teahouse", 31, "jh_teahouse",
  ["Fen Sorrelle. I grow the leaves, I dry the leaves, and I pretend not to know which tea is for which heartache.", "Fox-folk are supposed to be sly. I am only sly about prices. The tea is honest.", "Sit on the sandbar side. The tide comes in under the floor and the whole house sways like a boat."],
  L("female", "athletic", "ponytail", "none", "angular", "smile", "robe", "herb", "none", "graceful", "ribbon", "#7a5a3a", "#9fc0ff", "#c07040", "#b0502a"), ["Drying tea leaves on a bamboo rack."]),
 ("kiri_ashgrove", "Kiri Ashgrove", "beastfolk", "Fox-folk", "Attendant at the Coastal Spa", 25, "nh_spa",
  ["Kiri Ashgrove. Towels, tea and a very hot spring. That is the whole job and I love every minute.", "The spring is warm because the sea is warm because, I am told, the sun is generous. I try to be like the sun.", "If you fall asleep in the water I will wake you gently. I have only had to wake a person with a bucket once."],
  L("female", "athletic", "waves", "none", "soft", "smile", "dress", "none", "none", "graceful", "sash", "#e8c8a8", "#f0a080", "#c07040", "#b0502a"), ["Folding a stack of warm towels."]),
 ("vix_hollow", "Vix Hollow", "beastfolk", "Fox-folk", "Musician at the Brisa Bandstand", 28, "brisa_stage",
  ["Vix Hollow. I play the coconut shell chimes, the little drum, and anything else Sunny lets me hold.", "The whole bandstand is made of rhythm. If a rafter creaks, I count it.", "I know a song about every island in the sea. Sing along. Nobody here is a critic. Except the gulls."],
  L("male", "athletic", "short", "none", "square", "smile", "tunic", "none", "none", "forward lean", "sash", "#8a5a2a", "#9fc0ff", "#c07040", "#b0502a"), ["Tuning a little drum."]),
 ("cora_bellweather", "Cora Bellweather", "human", "Human", "Hostess at The Slag Tap", 38, "slag_tap",
  ["Cora Bellweather. I run the front of the house at the Slag Tap. If you are cold, you will not be cold for long.", "Smiths drink here after a shift. The tables are anvil stone, so spilled ale just rings.", "Rooms upstairs are small and warm. The walls are thick. The stories travel through them anyway."],
  L("female", "stocky", "braid", "none", "round", "smile", "apron", "basket", "none", "grounded", "sash", "#8a3a2a", "#e8c878", "#e0b090", "#6a3a22"), ["Wiping down an anvil table."]),
 ("dessa_quill", "Dessa Quill", "human", "Human", "Announcer and duelist at the Regatta Arena", 30, "arsenale_arena",
  ["Dessa Quill. I call the races in spring and fence in the off season. The two jobs are shockingly similar.", "A regatta is a duel with sails. Somebody always cuts across somebody else's wind.", "If you want to learn the blade, ask. If you want to learn the sailing, ask someone else."],
  L("female", "athletic", "ponytail", "none", "angular", "confident", "battle", "estoc", "none", "contrapposto", "ribbon", "#2a4a8a", "#e8e0d0", "#e0b090", "#3a2a1a"), ["Practicing a lunge against the arena rail."]),
 ("marek_lowell", "Marek Lowell", "human", "Human", "Steward of the Lantern Row house", 47, "nh_house1",
  ["Marek Lowell, steward. The family who owns this house sails four months a year. I keep the lamps lit for the other eight.", "A guest room is made up every day. Nobody ever stays. You are the first in a long while.", "If the cat on the windowsill glares at you, that is just her way of saying welcome."],
  L("male", "lean", "short", "none", "mature", "calm", "coat", "none", "none", "grounded", "sash", "#3a3a4a", "#c8b070", "#e8c8a8", "#6a6a70"), ["Trimming a lamp wick."]),
]
EXTRA = {  # follower entries (simple, no guild or quest needed: they join on the normal Followers system)
 "lira_vael": dict(role="combat", roleLabel="Elf archer and mountain guide", weapon="bow", hit=3, everyMs=1000, join="The slopes will keep. I am coming with you. Stay on the line I walk and mind your footing.", buffName="Ridge Walker", buffText="a steady aim and a guide's eye: she picks her shots from high ground",
   advice=[{"on": "night", "text": "Dark ledges are for people with a rope and a plan. Keep the lamp lit."}],
   join_l=["Right. A guide who leaves the mountain is still a guide. Just a lonelier one.", "Elves read terrain the way you read a face. You have a face that says, we are about to go the wrong way. Shall we?", "I carry three coils of rope and one very small kettle. Do not ask which matters more.", "Keep to my left on narrow ground. I shoot with my right.", "If I raise a hand, stop. If I raise two, run.", "Mountains are honest. They just do not tell you everything at once.", "I used to count steps on a climb. Now I count the people who follow me home. That is a better sum.", "Tell me when you want to rest. I will pretend it was my idea."],
   kin_l=["You do not complain on a climb. That alone makes you a better friend than half the lodge.", "I trust people who tie a knot twice. You tie it three times. I think we are going to be fine.", "My people live long. I am used to losing friends slowly. You make me want to hold on faster.", "Family, here, is whoever is at the other end of the rope."],
   rom_l=["I would write you a poem, but I only know the names of ridges. Yours is called warm.", "I caught myself looking at you instead of the weather. That is a dangerous habit for a guide.", "When you laugh the whole valley seems to lean closer. I noticed. I did not say so. Until now.", "Stay with me on the summit tonight. The stars are very close and I have a very good kettle.", "I have climbed every peak in Yuhold and none of them were as hard as saying this.", "If you ask, I will stay. It is the only path I never planned."],
   later=dict(any=["Three days on the road and no one has fallen. I am nearly disappointed. Nearly.", "The wind changed an hour ago. I like the way it smells now."], kinship=["You walk at my pace without being asked. I have noticed. Thank you."], romance=["I made two cups of tea on the trail and handed you both. Did you notice? That was on purpose."])),
 "mika_tarn": dict(role="advice", roleLabel="Cat-folk dancer, lifts your spirits", join="A dancer who stays in one bowl misses the whole sea. Lead on, I will keep the rhythm.", buffName="Reef Rhythm", buffText="a dancer's beat: she keeps your pace light and warns you before things go wrong",
   advice=[{"on": "night", "text": "Night is when the reef hums loudest. Walk to the beat and nothing will step on you."}, {"on": "place", "place": "coral_square", "text": "The bowl is behind us now, but the beat follows. Listen for it under the waves."}],
   join_l=["Oh, you want me to come along? I was going to say yes before you finished asking.", "Cat-folk are curious. I am just the one who admits it.", "I dance on any floor. Sand, stone, deck, mud. Mud is a very bad idea. I learned that.", "If you hear me humming, it means I am happy. If I stop, check behind you.", "I can balance on a boat rail. Do not make me prove it.", "Every place has a beat. You just have to stand still long enough to find it.", "I do not fight much, but I move very well. Moving is half of not being hit.", "Come on, the tide is turning and I do not want to miss the next verse."],
   kin_l=["You laugh at my jokes even when they are bad. That is how I know we are friends.", "You never rush me when I stop to watch the sunset. Most people do. Thank you.", "At home I was the youngest of seven. Being your friend is very much like that. Loud and warm.", "I never had a partner for the long dances. I think I do now."],
   rom_l=["I count in beats. With you the beat feels slower. In a good way. In a very good way.", "I practiced a dance for you. It is bad. I am going to do it anyway.", "Do you know what the best part of a dance is? The moment right before the last step, when you almost stop. That is what looking at you feels like.", "I might purr when you are close. I am not going to apologize.", "Take my hand. The music is imaginary, but the steps are real.", "I danced in front of a thousand people and never felt nervous. One question to you and my tail is a mess."],
   later=dict(any=["The road has a rhythm too. It goes left, right, left, snack.", "I taught a gull to spin. It was very proud."], kinship=["I save the best spot at the fire for you now. Do not tell anyone."], romance=["Sorry, I was humming. It is your song. I made it up this morning."])),
 "fen_sorrelle": dict(role="medic", roleLabel="Fox-folk herbalist, brews a restoring tea", heal=dict(everyMs=13000, amount=2), join="Pack a flask, I will bring the leaves. Someone has to keep you from limping home.", buffName="Fennel and Honey", buffText="a restoring tea at your side: steady, small heals that never stop",
   advice=[{"on": "night", "text": "A cup of something warm before sleep. That is medicine. I do not make the rules, I just write them down."}],
   join_l=["Fox-folk have a name for cleverness. I have a name for tea. I think the second is more useful.", "I brought leaves for every kind of tired. I will tell you which one you are on the way.", "I am not a fighter. I am a very good reason to stay alive. Both are useful.", "If you get hurt, tell me quietly. I will fix it quietly. Heroes are bad at asking for help.", "I keep a spare cup. It was meant for a friend. You can have it.", "Do not eat anything glossy and purple. I will explain later. Or not. It is funnier that way.", "Every tea has a story. Most of mine end with someone feeling better.", "Lead on. The teahouse will keep. The kettle comes with me."],
   kin_l=["You drink what I give you without asking. That is trust. I will not waste it.", "My grandmother said you can tell a person by how they hold a cup. You hold it like you mean to stay.", "I never told anyone I was scared of leaving the teahouse. You were the first to find out, and you did not laugh.", "There are two kinds of friends. The kind who share a meal and the kind who share a silence. You are both."],
   rom_l=["I mixed a blend today and named it after you. It is sweet and a little bit stubborn.", "You ask how I am and then you actually wait for the answer. Nobody does that.", "I wrote your name on a leaf and then ate the leaf in a panic. It was fine. It was a good leaf.", "Stay for one more cup. Then one more. I will find reasons all night.", "The tide goes in and out under the teahouse. I have started timing it with how fast my heart goes when you smile.", "If I am ever too clever to say it plainly, please assume it means yes."],
   later=dict(any=["The road has plenty of weeds for tea. I may have to stop every ten steps.", "I put a leaf in your pack. It is for luck. It is also for a headache. Both are true."], kinship=["I made your tea first today before mine. Habit now, I suppose."], romance=["I dried a flower for you. It is not for tea. It is just a flower."])),
 "dessa_quill": dict(role="combat", roleLabel="Duelist and race caller", weapon="sword", hit=4, everyMs=1000, join="Right. Duels at last, and no one will call the winner but me. Lead on.", buffName="Caller's Edge", buffText="a duelist's timing: she watches for the opening and strikes first",
   advice=[{"on": "night", "text": "Duels at night are for people with better lamps than pride. Mind the shadows."}],
   join_l=["I have called a thousand races. I would like to be in one.", "A good duelist and a good announcer have the same secret: watch the moment before the move.", "I do not make speeches before a fight. I do make a very good speech afterwards.", "If I yell a number, move. I will explain the number later.", "Stay in my sight. The arena taught me to keep track of everyone at once.", "I like clean wins and loud applause. In that order.", "The sea is just a long arena. Lead on, captain.", "Let us go. The crowd can wait. They are very patient. They are also very sticky."],
   kin_l=["You hold your line when it matters. I respect that more than I respect trophies.", "I never had a second in my duels. I would like you to be it.", "Friends are the only audience I do not mind losing in front of.", "You applaud the right moments. That is a rare gift."],
   rom_l=["I have rehearsed this speech in the mirror. It started well and then you walked into it.", "You are the only person who makes me forget the count.", "I would lose a duel to you on purpose. Do not tell anyone. I have a reputation.", "Stand beside me. Not behind. The best view of the field is next to the person I trust.", "When the crowd roars I look for you first. Every single time.", "Ask me anything. I will answer it in front of a thousand people if you want."],
   later=dict(any=["Three towns and no duels. You are bad luck for my career.", "I wrote the roster of today's travelers in my head. We are first."], kinship=["I picked the lunch spot because you looked tired. Eat."], romance=["I counted down in my head just now. When I reached zero you smiled. Coincidence. Probably."])),
}
LAND = load("data/land.json").get("plots", [])
def free(bx, by):
    doors = [tuple(b["door"]) for b in W["buildings"]] + [(p["rect"][0], p["rect"][1] + p["rect"][3]) for p in LAND]; others = [(n["x"], n["y"]) for n in NJ["npcs"]] + [(c["x"], c["y"]) for c in W["chests"] + W.get("caches", [])]
    for r in range(2, 16):
        for dx in range(-r, r + 1):
            for dy in range(-r, r + 1):
                if max(abs(dx), abs(dy)) != r: continue
                x, y = bx + dx, by + dy
                if not (0 <= y + N0 < len(rows) and 0 <= x < len(rows[0])) or rows[y + N0][x] not in ".,n%": continue
                if any(b["x"] - 1 <= x <= b["x"] + b["w"] and b["y"] - 1 <= y <= b["y"] + b["h"] for b in W["buildings"]): continue
                if any(abs(x - a) < 2 and abs(y - c) < 2 for a, c in doors) or any(abs(x - a) < 3 and abs(y - c) < 3 for a, c in others): continue
                return x, y
    raise SystemExit(f"no free tile near {bx},{by}")
NJ["npcs"] = [n for n in NJ["npcs"] if n["id"] not in {p[0] for p in PEOPLE}]
grp = CH["people"].setdefault("Travel Destinations II (proposed)", [])
for k, (pid, name, species, kin, role, age, bid, lines, Lk, doing) in enumerate(PEOPLE):
    d = B[bid]["door"]; x, y = free(d[0], d[1] + 2)
    NJ["npcs"].append({"id": pid, "name": name, "x": x, "y": y, "cloak": Lk["primary"], "skin": Lk["skin"], "role": role, "where": B[bid]["name"], "lines": lines, "doing": doing, "proposed": True, "still": True,
        "bio": f"{kin}. {role}. PROPOSED character, DRAFT lines.", "likes": ["green_tea"], "tags": "original fantasy RPG Travel Destinations character"})
    r = rec(pid, name, age, 62000 + k, Lk); r["kingdom"] = "Travel Destinations"; r["variant"] = "exp1_destinations_" + pid; r["species"] = species; SJ["people"][pid] = r
    upsert(grp, {"name": name, "where": B[bid]["name"], "who": f"{kin}. {role}, age {age}.", "unique": f"{role}.", "design": {"appearance": f"{Lk['hairstyle'].capitalize()} hair, {Lk['outfit']}.", "signature": Lk["prop"], "hook": "A working destination."}, "setting": "Travel Destinations", "kingdom": "Travel Destinations", "design_status": "draft", "proposed": True}, key="name")
FJ["followers"] = [f for f in FJ["followers"] if f["id"] not in EXTRA]
for fid, d in EXTRA.items():
    t = {"join": d.pop("join_l"), "kinship": d.pop("kin_l"), "romance": d.pop("rom_l"), "later": d.pop("later")}
    FJ["followers"].append({"id": fid, **d, "talk": t})
for f in ("data/world.json", "data/businesses.json", "data/npcs.json", "data/sprites.json", "data/followers.json"): pass
save("data/world.json", W); save("data/businesses.json", BZ); save("data/npcs.json", NJ); save("data/followers.json", FJ); save("docs/lore/characters.json", CH, 2)
# sprites.json is formatted by several scripts; rewrite only its "people" block so the diff stays small
txt = (R / "data/sprites.json").read_text(); a = txt.index('\n "people": '); b = txt.index('\n "mobs": ')
block = json.dumps(SJ["people"], indent=1, ensure_ascii=False).replace("\n", "\n ")
(R / "data/sprites.json").write_text(txt[:a] + '\n "people": ' + block + "," + txt[b:])
women = sum(1 for p in PEOPLE if p[8]["gender"] == "female")
print(f"Destinations II built: {done} more venues, {len(PEOPLE)} people ({women} women, {len(PEOPLE) - women} men), {len(EXTRA)} follower eligible")
