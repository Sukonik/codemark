#!/usr/bin/env python3
"""v0.27.4 The Gate Isles: Maravel (DRAFT). A beach town inspired by Sri Lanka, west of Kingdom 5. Idempotent.
Buildings, the beach, the paddies and the docks are in tools/build_world.py. This file writes the data: items, shops, the housing plots and their
two unique blueprints, the Robot Guild (six members, a guild weapon, a deed, six followers), the town's people, tree biomes and the lore registry.
Every character is proposed (proposed: true) and every line is DRAFT until Nate reviews it. Player-facing text: conversational, no em dashes."""
import json, pathlib, importlib.util
R = pathlib.Path(__file__).resolve().parent.parent
def load(p): return json.loads((R / p).read_text())
def save(p, o, ind=1): (R / p).write_text(json.dumps(o, indent=ind, ensure_ascii=False) + "\n")
def upsert(lst, o, key="id"):
    for i, x in enumerate(lst):
        if x.get(key) == o[key]: lst[i] = o; return
    lst.append(o)
src = (R / "tools" / "build_anvil_plaza.py").read_text().split("# id, name, role, homeland")[0]   # reuse rec() and look() only
ns = {"__file__": str(R / "tools" / "build_anvil_plaza.py")}; exec(compile(src, "ap_head", "exec"), ns); rec, look = ns["rec"], ns["look"]
# ---------- items ----------
ij = load("data/items.json"); I = ij["items"]
for it in [
 {"id": "mechanic_pack", "name": "Rayna's Field Workshop", "value": 0, "color": "#4aa8a0", "quest": True, "icon": "pile", "cat": "tool", "opens": "shop:rayna_pack", "blurb": "A compact mechanical backpack of building supplies. Use it to open Rayna's portable shop."},
 {"id": "black_tea", "name": "Island black tea", "value": 7, "color": "#8a4a2a", "use": {"heal": 10, "label": "Drink"}, "icon": "mug", "cat": "drink"},
 {"id": "cinnamon", "name": "Cinnamon bark", "value": 9, "color": "#b0703a", "icon": "pile", "cat": "material"},
 {"id": "coconut", "name": "Coconut", "value": 5, "color": "#8a6a3a", "use": {"heal": 7, "label": "Drink"}, "icon": "pile", "cat": "food"},
 {"id": "fish_curry", "name": "Island fish curry", "value": 14, "color": "#d8902a", "use": {"heal": 26, "label": "Eat"}, "icon": "fish", "cat": "food"}]:
    upsert(I, it)
save("data/items.json", ij)
# ---------- shops ----------
bj = load("data/businesses.json"); SH = bj["shops"]
SH["mv_tea_terrace"] = {"keeper": "Dilini Fernando", "greeting": "Sit down, the kettle is on. Black tea, green tea, whatever the hills sent this week.", "proposed": True,
  "buys": ["tea_leaves", "black_tea", "green_tea", "honey_tea", "cinnamon", "honey"],
  "sells": [{"id": "buy_black_tea", "name": "Island black tea", "price": 9, "give": {"black_tea": 1}}, {"id": "buy_green_tea", "name": "Green tea", "price": 8, "give": {"green_tea": 1}}, {"id": "buy_tea_leaves", "name": "Tea leaves", "price": 6, "give": {"tea_leaves": 1}}]}
SH["mv_spice_market"] = {"keeper": "Amara Jayasinghe", "greeting": "Cinnamon from the hills, salt from the flats, coconuts from the tree behind you. Bring me anything that grew, and I will find it a home.", "proposed": True,
  "buys": ["cinnamon", "coconut", "sea_salt", "rice", "bamboo", "honey", "tea_leaves"],
  "sells": [{"id": "buy_cinnamon", "name": "Cinnamon bark", "price": 12, "give": {"cinnamon": 1}}, {"id": "buy_coconut", "name": "Coconut", "price": 7, "give": {"coconut": 1}}, {"id": "buy_rice", "name": "Rice", "price": 6, "give": {"rice": 1}}, {"id": "buy_salt", "name": "Sea salt", "price": 9, "give": {"sea_salt": 1}}]}
SH["mv_fishers_coop"] = {"keeper": "Ravi Selvaraj", "greeting": "The co-op buys fair and sells fresh. Rods are lent for a few coins, and the day's catch is on the board.", "proposed": True,
  "buys": ["mackerel", "snapper", "blind_cavefish", "pale_perch", "glow_eel", "moonscale_carp", "sea_salt", "smoked_fish"],
  "sells": [{"id": "buy_fishing_rod", "name": "Fishing rod", "price": 40, "give": {"fishing_rod": 1}}, {"id": "buy_mackerel", "name": "Mackerel", "price": 8, "give": {"mackerel": 1}}, {"id": "buy_snapper", "name": "Red snapper", "price": 17, "give": {"snapper": 1}}]}
SH["mv_lagoon_inn"] = {"keeper": "Priya Nadarajah", "greeting": "Fish curry is ready, the verandah is cool and there is a room over the water if you want one.", "proposed": True,
  "buys": ["fish_curry", "mackerel", "snapper", "rice", "coconut", "cinnamon", "black_tea", "bread"],
  "sells": [{"id": "curry", "name": "Island fish curry (full heal)", "price": 10, "heal": 999}, {"id": "buy_coconut_drink", "name": "Fresh coconut", "price": 4, "give": {"coconut": 1}}, {"id": "buy_black_tea", "name": "Island black tea", "price": 8, "give": {"black_tea": 1}}],
  "rooms": [{"id": "rest", "name": "A cushion on the verandah", "kind": "rest", "fee": 3, "blurb": "Rest an hour and heal fully."}, {"id": "night", "name": "A room over the water", "kind": "night", "fee": 9, "after": 18, "blurb": "Sleep until 6 am. Open after 6 pm."}]}
_v = {x["id"]: x["value"] for x in I}
SH["rayna_pack"] = {"keeper": "Rayna Kimura", "name": "Rayna's Field Workshop", "portable": True, "proposed": True, "greeting": "Nails, planks, stone and bamboo, straight out of the pack. Do not tell the lumber yard.",
  "buys": ["logs", "stone", "plank", "nails", "bamboo", "iron_bar"],
  "sells": [{"id": "buy_" + k, "name": n, "price": max(2, round(_v[k] * 1.5)), "give": {k: 1}} for k, n in [("logs", "Logs"), ("stone", "Stone"), ("plank", "Planks"), ("nails", "Nails"), ("bamboo", "Bamboo"), ("iron_bar", "Iron bar")]]}
save("data/businesses.json", bj)
# ---------- housing along the water: two unique blueprints (offered only in Maravel) and ten plots ----------
lj = load("data/land.json")
for b in [
 {"id": "maravel_stilt", "name": "Lagoon Stilt House", "sizes": ["small", "medium"], "level": 1, "roof": "#9a6a3a", "look": "stilt", "places": ["maravel"],
  "blurb": "A thatched house on tall stilts over the shallows, with a plank walkway and a fishing ladder. Rest and sleep here, with the tide under your floor.",
  "stages": [{"name": "Stilts", "needs": {"logs": 6, "stone": 2}, "xp": 40, "minutes": 90}, {"name": "Floor and frame", "needs": {"logs": 4, "plank": 8}, "xp": 60, "minutes": 120}, {"name": "Palm thatch roof", "needs": {"plank": 8, "logs": 4}, "xp": 80, "minutes": 120}]},
 {"id": "walawwa_house", "name": "Walawwa House", "sizes": ["medium"], "level": 2, "roof": "#a8402a", "look": "walawwa", "places": ["maravel"],
  "blurb": "A long red-tiled manor house with a deep pillared verandah and a courtyard. Rest and sleep here, and sit out the afternoon rain in the shade.",
  "stages": [{"name": "Foundation", "needs": {"stone": 10, "logs": 4}, "xp": 50, "minutes": 120}, {"name": "Walls and pillars", "needs": {"stone": 10, "plank": 8}, "xp": 80, "minutes": 150}, {"name": "Tiled roof and verandah", "needs": {"plank": 10, "stone": 6, "logs": 4}, "xp": 110, "minutes": 180}]}]:
    upsert(lj["blueprints"], b)
S = "Malini Gunawardena"
for p in [
 {"id": "ml_stilt_nw1", "name": "Lagoon Stilt Lot 1", "place": "maravel", "rect": [294, 580, 5, 4], "size": "small", "price": 470, "seller": S, "blurb": "A shallow cove on the north-west beach. Malini says the herons will think you are a very large heron and leave you alone."},
 {"id": "ml_stilt_nw2", "name": "Lagoon Stilt Lot 2", "place": "maravel", "rect": [294, 586, 5, 4], "size": "small", "price": 480, "seller": S, "blurb": "Next door to Lot 1, with a view of the landing pier and every boat that arrives."},
 {"id": "ml_stilt_n1", "name": "North Beach Stilt Lot", "place": "maravel", "rect": [308, 572, 5, 4], "size": "small", "price": 500, "seller": S, "blurb": "On the quiet north beach, where the sunrise is the only neighbor."},
 {"id": "ml_stilt_n2", "name": "Sunrise Stilt Lot", "place": "maravel", "rect": [314, 570, 5, 4], "size": "small", "price": 520, "seller": S, "blurb": "The northernmost lot on the island. The sea is on three sides and it does not argue."},
 {"id": "ml_stilt_sw1", "name": "South Cove Stilt Lot 1", "place": "maravel", "rect": [296, 618, 5, 4], "size": "small", "price": 490, "seller": S, "blurb": "A sheltered cove in the south-west, a short walk from the Fishers' Dock."},
 {"id": "ml_stilt_sw2", "name": "South Cove Stilt Lot 2", "place": "maravel", "rect": [299, 623, 5, 4], "size": "small", "price": 510, "seller": S, "blurb": "The tip of the cove. At night the water glows a little around the posts."},
 {"id": "ml_walawwa_e1", "name": "East Shore Walawwa 1", "place": "maravel", "rect": [347, 603, 7, 5], "size": "medium", "price": 1500, "seller": S, "blurb": "A wide lot on the open-sea side, with room for a verandah, a courtyard and a very long afternoon."},
 {"id": "ml_walawwa_e2", "name": "East Shore Walawwa 2", "place": "maravel", "rect": [347, 610, 7, 5], "size": "medium", "price": 1550, "seller": S, "blurb": "The lot next door. Whoever builds first sets the color of the shutters, and the neighbor copies."},
 {"id": "ml_walawwa_se", "name": "South-East Walawwa", "place": "maravel", "rect": [340, 620, 7, 5], "size": "medium", "price": 1450, "seller": S, "blurb": "A quiet corner of the south-east beach, between the avenue and the open sea."},
 {"id": "ml_paddy_farm", "name": "Paddy Farm", "place": "maravel", "rect": [339, 574, 6, 4], "size": "medium", "price": 900, "seller": S, "blurb": "Farm land at the north end of the paddies, with a ditch of clean water and a barn to build. It pays a little rice money every morning."}]:
    upsert(lj["plots"], p)
save("data/land.json", lj)
# ---------- the Robot Guild ----------
gj = load("data/guilds.json")
upsert(gj["guilds"], {"id": "robot_guild", "name": "The Robot Guild", "kind": "combat", "weapon": "Power gauntlets", "leader": "Damon Cash", "base": "Maravel",
  "blurb": "Six fighters from six homelands who pilot walking frames and settle everything in a circle on the practice floor. Fists first, frames second, manners always. DRAFT guild.",
  "join": {"gold": 200, "skills": {"melee": 8}}, "perk": {"damage": 1}, "perkText": "+1 damage and +30% melee damage while you wear the Gantry Gauntlets, the guild's fighting-without-a-weapon gloves (every blow rings through the target and hurts what stands close)",
  "crest": "combat:robot_guild", "weaponId": "gantry_gauntlets", "armoryLine": "Damon slaps the Gantry Gauntlets into your hands. \"They are heavy until you stop being afraid of them. Then they are light. Stand in the circle.\"", "kingdom": 4})
save("data/guilds.json", gj)
wj = load("data/weapons.json")
upsert(wj["weapons"], {"id": "gantry_gauntlets", "name": "Gantry Gauntlets", "family": "hammer", "tier": "guild", "guild": "robot_guild", "guildName": "The Robot Guild", "type": "Power gauntlets", "buff": "stun", "color": "#e04a3a",
  "blurb": "Steel gauntlets with a pilot's grip and a red palm plate. Slow, ringing punches that splash onto whatever stands close. Fighting-without-a-weapon gloves: +30% melee damage. Uses the hammer drawing until it gets its own art. DRAFT.", "source": {"kind": "join", "ref": "robot_guild"}, "cooldown": 560, "knock": 34, "fists": 0.3, "fx": {"splash": {"r": 60, "pct": 0.5}}})
save("data/weapons.json", wj)
cj = load("data/crest.json")
upsert(cj["deeds"], {"id": "combat:robot_guild", "category": "combat", "name": "Gantry Pilot", "icon": "hammer", "description": "Join the Robot Guild at the Gantry in Maravel.", "when": {"type": "guild", "id": "robot_guild"}})
save("data/crest.json", cj)
# ---------- the six Robot Guild members: followers (guild ones need the membership, never a quest) ----------
fj = load("data/followers.json"); F = fj["followers"]
def talk(j, k, r, a, lk, lr): return {"join": j, "kinship": k, "romance": r, "later": {"any": a, "kinship": lk, "romance": lr}}
NUDGE = "Join the Robot Guild at the Gantry in Maravel, and I will walk with you. "
FOL = [
 {"id": "damon_cash", "role": "combat", "roleLabel": "Robot Guild head", "guild": "robot_guild", "weapon": "gantry_gauntlets", "hit": 8, "everyMs": 1300,
  "join": "A fist is only a question. Come, I will show you the answer.",
  "advice": [{"on": "place", "place": "maravel", "text": "Practice floor at dawn, swim at noon, nap in the shade. That is the whole training plan, and it works."}, {"on": "night", "text": "Night is for resting the hands. Tomorrow they will need to be loud again."}],
  "buffName": "Burning Fist", "buffText": "a guild head at your side: heavy, ringing punches that hurt everything close", "guildNudge": NUDGE + "Bring your temper. I will teach it to behave.",
  "talk": talk(["Damon Cash. Pilot, fighter, and the one who sweeps the practice floor, because nobody else will.", "I punch first and apologize second. I am working on reversing it.", "Six of us, six homelands, one hangar. We argue about everything except the circle.", "A fighter who cannot lose is only waiting to learn. I learned a lot last year.", "My red scarf was a gift from a friend who thought I would trip on it. I have.", "The frames are tall, but the hands inside them are small. Never forget that.", "If a fight can be ended by talking, I will talk. If not, I will talk louder and then end it.", "Eat before you train. A hungry fist is a sad fist."],
   ["You hold your ground. That is more than half of fighting.", "Friend. I will stand in front of you and I will not make a speech about it.", "Come, I will teach you the first stance. It is mostly breathing.", "You kept going after you were tired. I noticed."],
   ["I punch walls when I am nervous. I have never been so nervous.", "Stand with me by the water. It is quiet and I do not have to be brave.", "If I go red in the face, it is the sun. Mostly.", "I wrote you a letter. I threw it away. I wrote another. It was worse.", "Walk the beach with me. I will not talk about fighting. I will try.", "I thought the circle was the whole world. Then you walked in."],
   ["Breathe.", "Hands up."], ["Friend. The circle is yours."], ["The beach is better with you."])},
 {"id": "chip_croc", "role": "combat", "roleLabel": "Boxer and pilot", "guild": "robot_guild", "weapon": "hammer", "hit": 7, "everyMs": 1400,
  "join": "Light on my feet, heavy on the heart. Let us go find something to hit politely.",
  "advice": [{"on": "place", "place": "maravel", "text": "The east shore has the best swimming and the worst waves. Both are on purpose."}, {"on": "night", "text": "Night fights are all about footwork. Keep your feet quiet."}],
  "buffName": "Heavyweight", "buffText": "a boxer at your side: big, bouncing punches and a big laugh", "guildNudge": NUDGE + "I will teach you to dance first, then to hit.",
  "talk": talk(["Chip Croc, heavyweight, and I do not mean the weight. I mean the heart, mostly.", "Footwork is everything. If you do not believe me, try punching while falling over.", "I cry at weddings and at sunsets. I also win. These are not related.", "My fists are named Morning and Afternoon. They get along.", "I train the kids on the beach every Sunday. They are better at it than I was.", "A boxer is a dancer who has opinions.", "The frames are big, but the best moves are small. Slip, step, smile.", "I never knock anyone out without helping them up after. It is a rule."],
   ["You listen to your feet. Good. They are smarter than they look.", "Friend. I will carry the bag and the laugh.", "Come, I will show you the slip. Do it slowly, then do it fast.", "You said thank you to the cook. That means you are a real one."],
   ["I punched a bag all night once because I could not say this out loud.", "Walk on the sand with me. Footprints are only a different kind of dance.", "If I grin too much, it is not the sun. It is you.", "I made you a bracelet from rope. The knot is the only thing I can tie.", "Dance with me. I will not lead. I will try not to step on you.", "I train all day to be strong. You taught me what it is for."],
   ["Slip.", "Smile."], ["Friend. The bag is yours."], ["Dance with me."])},
 {"id": "george_dachamp", "role": "combat", "roleLabel": "Fencer and pilot", "guild": "robot_guild", "weapon": "sword", "hit": 6, "everyMs": 1000,
  "join": "I fence with grace and win with manners. Allow me to escort you.",
  "advice": [{"on": "place", "place": "maravel", "text": "The dagoba terrace is the best place on the island to think. Take off your shoes and the thoughts get lighter."}, {"on": "night", "text": "A duel at night is a conversation in the dark. Choose your words carefully."}],
  "buffName": "Cavalier's Lunge", "buffText": "a fencer at your side: quick, precise thrusts and impeccable timing", "guildNudge": NUDGE + "I fence only for good reasons. You seem to have several.",
  "talk": talk(["George Dachamp, at your service. I have been told I introduce myself too elegantly. I cannot stop.", "A sword is a pen that writes only the last line.", "I wear the cape because the sea breeze insists. I am only being polite to it.", "A true duelist bows first and apologizes last.", "I am a noble by birth and a pilot by choice. The second one takes more practice.", "I brought a rose to the practice floor once. It was stepped on. I was not offended. The rose was.", "Fencing is a promise that you will hold the point and the temper.", "Rayna fixes my frame. I fix her tea. The arrangement is excellent."],
   ["You hold the point steady. That is rarer than courage.", "Friend. I will guard your left, and your dignity.", "Come, I will teach you the lunge. Please do not look at the rose.", "You thanked the baker. A person of taste."],
   ["I spent years perfecting my poise. You undid it in a sentence.", "Walk with me on the terrace. I have rehearsed a speech. I will forget it.", "If my voice shakes, it is the breeze. A very personal breeze.", "I wrote you a poem. It is awful. I am delighted.", "Dance with me on the sand. I promise nothing, except attention.", "I took the cape off tonight. I thought you should see me as I am."],
   ["Poise.", "Point."], ["Friend. The cape is yours."], ["The rose was for you."])},
 {"id": "rayna_kimura", "role": "advice", "roleLabel": "Engineer, construction supplies", "guild": "robot_guild", "giveItem": "mechanic_pack", "gather": {"items": ["logs", "stone", "plank", "nails", "bamboo"], "n": 3}, "guildNudge": NUDGE + "Bring a spare wrench. I will bring the workshop.", "join": "I fix things that break and I warn you about things that will. Hold the lamp.",
  "advice": [{"on": "place", "place": "maravel", "text": "The salt air eats iron. Rinse your gear in fresh water and the rust will find someone else."}, {"on": "night", "text": "Never work on a frame at night. You will remember the wrong bolt in the morning."}],
  "buffName": "Field Workshop", "buffText": "an engineer at your side: a pocket workshop in the Bag and a few building supplies gathered for you each morning",
  "talk": talk(["Rayna Kimura, mechanic. Every frame in this hangar has been taken apart by me and put back almost the same.", "A bolt is a promise to the next person who opens it.", "I keep a wrench behind my ear. It is not a style choice. It is a lack of pockets.", "The boys fight. I make sure they have something to fight with. It is a better job than it sounds.", "I can hear a loose rivet from across the hangar. I cannot hear when they are being nice.", "Grease is just oil that has made friends with your hands.", "A broken machine is not angry. It is only asking for attention.", "Salt air is lovely and lethal. I like places that are both."],
   ["You ask what is broken before you ask how to fix it. I like you.", "Friend. I will tune your boat for free. It will not be fast, it will be right.", "Come, I will show you the one bolt that matters. Do not tell Damon.", "You said thank you to the machine. I heard that."],
   ["I have fixed a thousand things. Looking at you, I do not know where to begin.", "Hold the lamp with me. It is the nicest thing anyone does here.", "If I smell of oil, it is because I came straight from the hangar. Mostly.", "I made you a small gear from brass. It does nothing. It is the best thing I have built.", "Stay while I finish. Then we can sit on the roof and watch the water.", "You made me want to leave a light on. That is not a mechanic's habit."],
   ["Rinse it.", "Mind the bolt."], ["Friend. Your boat is tuned."], ["The lamp stays lit."])},
 {"id": "lina_beardsley", "role": "medic", "roleLabel": "Cheerful pilot and medic", "guild": "robot_guild", "guildNudge": NUDGE + "Bring a smile. I have the bandages.", "heal": {"everyMs": 11000, "amount": 3},
  "join": "I patch up pilots and I do it loudly. Walk with me, I will bring the cheer.",
  "advice": [{"on": "place", "place": "maravel", "text": "Drink the coconut water first, then the tea. The other way around is a mistake that I have made."}, {"on": "night", "text": "A song heals faster than a bandage. I recommend both."}],
  "buffName": "Sunny Patch", "buffText": "a cheerful medic: she patches you up now and then and hums while she does it",
  "talk": talk(["Lina Beardsley, pilot, medic and the loudest person in the hangar. I am working on being even louder.", "A cheerful word is half a bandage. The other half is the bandage.", "I braid my hair so it stays out of the wound. Then I braid the wound. No, I do not.", "I pilot a bright frame because dark ones are so serious.", "I come from the far east of the world and I miss the noodles every single day.", "If anyone is sad, I bring a coconut. It works more than you would expect.", "A good medic laughs before she cuts. It keeps the patient listening.", "Everyone in this guild has cried on my shoulder. They think I do not tell. I tell the sea."],
   ["You keep your promises. That is the best medicine.", "Friend. I always carry an extra bandage and an extra smile.", "Come, I will show you how to wrap a wrist. It is mostly confidence.", "You thanked the healer. They always forget the healer."],
   ["I patch up everyone and nobody patches me. You just did, and you did not even notice.", "Sit with me on the pier. The water laughs along if you let it.", "If I giggle, it is nerves. If I stop giggling, it is serious.", "I baked you a sweet. The shape is a bit crooked. The heart is straight.", "Stay for the sunset. It is free and it is the best thing I own.", "I have been loud for so long. Quiet is nice with you."],
   ["Coconut.", "Smile."], ["Friend. The extra bandage is yours."], ["Sunset is better with you."])},
 {"id": "natali_zabigov", "role": "combat", "roleLabel": "Spear pilot and strategist", "guild": "robot_guild", "weapon": "spear", "hit": 6, "everyMs": 1100,
  "join": "I plan three steps ahead and I execute four. Keep up, and keep quiet while I count.",
  "advice": [{"on": "place", "place": "maravel", "text": "The harbor is a good place for a plan. You see every boat that comes and every boat that leaves."}, {"on": "night", "text": "Night is for planning. The battle is the easy part."}],
  "buffName": "Cold Plan", "buffText": "a strategist at your side: quick, measured spear thrusts and a plan for every fight", "guildNudge": NUDGE + "I will test your plan before you test mine.",
  "talk": talk(["Natali Zabigov. I do not smile in introductions. It is not rudeness. It is efficiency.", "A spear is a very long idea that ends in a very short point.", "I come from the cold north. I find this island unreasonably warm and secretly lovely.", "Plans fail. That is why I make three.", "I drink my tea black and my opinions blacker. The tea is better.", "Damon charges and I plan. Between us we are one reasonable person.", "A hat is not a luxury. It is a hat. I wear it indoors.", "I count steps when I walk. Do not ask the number. It is private."],
   ["You think before you swing. We will get along.", "Friend. I will tell you the truth, even the unpleasant parts.", "Come, I will teach you the third plan. It is the only one that works.", "You said thank you to the cook. I noticed. I rarely say it."],
   ["I made a plan for everything. I did not make one for you.", "Walk with me by the water. The cold in me is almost gone.", "If I fall silent, it is not coldness. It is looking for the right word.", "I knitted you a scarf. It is far too warm for the island. That is the point.", "Stay for tea. I will pour it black. You can add the sugar.", "A plan is only useful if someone is in it. Thank you for being in mine."],
   ["Plan.", "Count."], ["Friend. The plan is yours."], ["The scarf is warm."])},
]
for f in FOL: upsert(F, f)
save("data/followers.json", fj)
# ---------- people ----------
LK = lambda *a: look(*a)
def pal(**k): return k
P = [
 # id, name, role, homeland, age, seed offset, x, y, lines, look
 ("kasun_perera", "Kasun Perera", "Harbor officer", "Maravel", 52, 0, 304, 602,
  ["Kasun Perera, harbor officer. I write down every boat. It takes up most of the afternoon and all of the morning.", "Welcome to Maravel. The ferry runs from the Gate Pier and the fare is posted. I did not set it. I only write it down.", "If you tie up at the landing, I will know. If you tie up and forget to tell me, I will know that too."],
  look("male", "stocky", "short", "none", "kind", "calm", "tunic", "scroll", "none", "grounded", "sash", "#2a5a8a", "#e8d8a0", "#1a2a3a", "#8a5a38", "#2a1a14", "#3a2a1a")),
 ("dilini_fernando", "Dilini Fernando", "Tea terrace keeper", "the hill country", 44, 1, 312, 602,
  ["Dilini Fernando. I grow the leaves in the hills and sell them here by the sea. The leaves complain about the salt. I tell them it is a promotion.", "There are three ways to drink tea: fast, slow and with company. Only the last one counts.", "Sit as long as you like. The kettle has been on since sunrise and it has not once asked me to hurry."],
  look("female", "lean", "bun", "none", "warm", "smile", "dress", "basket", "none", "graceful", "sash", "#3a7a4a", "#f0e0a0", "#1a3a2a", "#8a5a3a", "#14100e", "#2a1a14")),
 ("amara_jayasinghe", "Amara Jayasinghe", "Spice trader", "Maravel", 47, 2, 327, 602,
  ["Amara Jayasinghe, spice. Cinnamon is a tree that says yes to being peeled. I admire that and I am a little jealous.", "Bring me bark, salt, coconuts, rice, anything that grew. I will find it a kitchen.", "The smell stays on your coat for a day. People ask me where I have been. I say: the market. They nod. They know."],
  look("female", "athletic", "braid", "headwrap", "round", "smile", "apron", "basket", "none", "graceful", "scarf", "#c8601a", "#f0d060", "#3a2a1a", "#8a5a38", "#1a1410", "#3a2418")),
 ("priya_nadarajah", "Priya Nadarajah", "Innkeeper", "the north coast", 41, 3, 306, 613,
  ["Priya Nadarajah. The fish curry is my mother's, and she wants it noted that I changed nothing. I changed one thing. Do not tell her.", "A good inn is a verandah and a promise. We have both and the verandah is bigger.", "At night the water glows a little under the rooms. The guests think it is a spell. It is the sea. It does that."],
  look("female", "stocky", "updo", "none", "round", "warm", "dress", "ladle", "none", "grounded", "sash", "#a8302a", "#f0d890", "#2a1a14", "#7a4a2e", "#14100e", "#3a2418")),
 ("ravi_selvaraj", "Ravi Selvaraj", "Fishers' cooperative head", "Maravel", 56, 4, 316, 613,
  ["Ravi Selvaraj. I speak for the fishers. In practice that means I listen to them speak at once.", "The stilt fishers sit on a pole above the surf and wait. It looks like nothing. It is the hardest job on the island.", "Sell the catch here. The price is the same for everyone, even for me, even when I would like it to be higher."],
  look("male", "lean", "short", "straw hat", "mature", "calm", "tunic", "fish", "rolled sleeve", "grounded", "sash", "#3a6a8a", "#e8d098", "#1a2a3a", "#6a4a2e", "#a8a8a8", "#3a2a1a")),
 ("bhante_sumana", "Bhante Sumana", "Keeper of the dagoba", "Maravel", 63, 5, 324, 591,
  ["Bhante Sumana. I keep the dagoba and rake the sand. The sand is raked every dawn and by noon the wind has undone it. I rake it again. This is the whole teaching.", "Take your shoes off at the terrace. The stone is warm and it is a small thing to remember.", "The sea only knows one lesson: let go, then come back. It teaches it every day to anyone who stands still."],
  look("male", "lean", "buzz", "none", "mature", "calm", "robe", "scroll", "none", "grounded", "sash", "#c88a1a", "#f4e0a0", "#3a2a1a", "#9a6a42", "#a8a8a8", "#3a2a1a")),
 ("malini_gunawardena", "Malini Gunawardena", "Land agent for Maravel", "Maravel", 49, 6, 318, 602,
  ["Malini Gunawardena. I sell the beach lots and the farm. Every one has a view. I will not tell you which view is best, because it is the one you will wake up to.", "Stilt houses go on the shallow coves, walawwa houses on the open east shore. A walawwa wants a verandah. A stilt house wants a fishing ladder.", "Take your time. The island has been here a long time and it will wait for you to decide."],
  look("female", "athletic", "long", "none", "warm", "confident", "coat", "scroll", "none", "graceful", "scarf", "#7a2a5a", "#f0d8a8", "#2a1a24", "#8a5a38", "#14100e", "#2a1a14")),
 ("thilak_ranasinghe", "Thilak Ranasinghe", "Paddy farmer", "Maravel", 58, 7, 332, 590,
  ["Thilak Ranasinghe. I grow rice in water and I grow patience in mud. Both take about the same time.", "The ditch is the secret. The paddy loves a steady trickle, not a flood. Neither does anyone else I know.", "Buy the farm at the north end if you want to. I will tell you which frog is the loud one."],
  look("male", "stocky", "short", "straw hat", "kind", "smile", "tunic", "basket", "rolled sleeve", "forward lean", "sash", "#6a8a3a", "#e8d8a0", "#2a3a1a", "#7a4a2e", "#a8a8a8", "#3a2a1a")),
 ("nuwan_silva", "Nuwan Silva", "Ferry master", "Maravel", 45, 8, 299, 602,
  ["Nuwan Silva, ferry master. The boat runs between the Gate Pier and Maravel Landing. It is a short crossing. I make it feel longer, for the scenery.", "No boat of your own? No trouble. The ferry takes passengers, and the sea takes the rest.", "On clear days you can see the Gate Pier from here. On bad days you can see my opinion of the weather."],
  look("male", "athletic", "waves", "none", "square", "smile", "tunic", "satchel", "none", "forward lean", "scarf", "#2a6a8a", "#f0d890", "#1a2a3a", "#8a5a38", "#1a1410", "#3a2a1a")),
 ("sanduni_wickrama", "Sanduni Wickrama", "Shell collector", "Maravel", 11, 9, 296, 603,
  ["I am Sanduni. I collect shells. The best ones are by the stilt houses, but you did not hear that from me.", "My brother says the sea is a big wet quiet. I say it is a big wet loud. We are both right.", "I saw a dugong yesterday. It hummed at me. I hummed back. It was rude to stop first."],
  look("female", "lean", "ponytail", "none", "round", "smile", "dress", "basket", "none", "forward lean", "ribbon", "#e8a0a0", "#f0e0c0", "#a05a5a", "#8a5a38", "#14100e", "#3a2418")),
 # the six Robot Guild members stand outside the Gantry
 ("damon_cash", "Damon Cash", "Head of the Robot Guild", "the Burning District", 24, 10, 337, 601,
  ["Damon Cash, the Robot Guild. Yes, I punch things. Yes, I also sweep the floor. The floor is the harder fight.", "The Gantry takes any fighter who can stand in a circle and not run out of it. The rest is training.", "Stand in the practice circle if you want. I will not hit you hard. I will hit you honestly."],
  look("male", "athletic", "spiky", "circlet", "angular", "fierce", "custom", "none", "rolled sleeve", "forward lean", "scarf", "#d8c8a0", "#c8323a", "#2a4a2a", "#e0a878", "#1c1a3a", "#6a2a1a")),
 ("chip_croc", "Chip Croc", "Boxer, Robot Guild", "the Gold Coast", 28, 11, 334, 602,
  ["Chip Croc. Heavyweight. I teach kids to box on the beach on Sundays, and they teach me to lose gracefully.", "I wear the gloves to bed. It is not a joke. It is the only way I sleep.", "Slip, step, smile. That is the whole style. The smile is the hard part."],
  look("male", "athletic", "spiky", "none", "angular", "confident", "custom", "none", "none", "grounded", "sash", "#c8322a", "#e8d050", "#3a2a6a", "#d89868", "#5a4aa8", "#3aa860")),
 ("george_dachamp", "George Dachamp", "Fencer, Robot Guild", "the Rose Coast", 27, 12, 340, 602,
  ["George Dachamp. A pleasure. I fence, I pilot and I try very hard not to be insufferable. The last one is the hardest.", "A cape is only worth wearing if it flows well. Mine flows magnificently, and I will not take questions.", "If you ever fence, begin with a bow. It is a small thing that wins a great many fights."],
  look("male", "lean", "long", "none", "angular", "confident", "custom", "estoc", "left pauldron", "graceful", "sash", "#c01830", "#2a6ac0", "#243a6a", "#e8c8a0", "#d8601a", "#7a4ac8")),
 ("rayna_kimura", "Rayna Kimura", "Mechanic, Robot Guild", "the Paper Isles", 23, 13, 343, 601,
  ["Rayna Kimura, mechanic. If it is broken, I will take it apart. If it is not broken, I will take it apart to make sure.", "The frames are impressive. The bolts are the secret. I keep the secret.", "Hold the lamp for me and you can have a cup of tea. The tea is horrible. The lamp is important."],
  look("female", "lean", "bob", "circlet", "soft", "confident", "custom", "hammer", "slung pouch", "forward lean", "sash", "#4aa8a0", "#e8d050", "#243a6a", "#e8c0a0", "#7a2a1a", "#3a6ab8")),
 ("lina_beardsley", "Lina Beardsley", "Pilot and medic, Robot Guild", "the Far East Shore", 22, 14, 335, 605,
  ["Lina Beardsley! Medic, pilot and the loudest in the hangar. If you are hurt, I will bandage you and then sing about it.", "I have a coconut for everyone who frowns. Do not frown. I will run out.", "I miss noodles from home so badly that I sometimes pilot toward the smell. It is never the noodles. It is Priya's curry."],
  look("female", "athletic", "bob", "none", "soft", "smile", "custom", "herb", "left pauldron", "forward lean", "ribbon", "#2a5ab8", "#e8d050", "#1a2a5a", "#eec8a8", "#2ab8b0", "#3aa860")),
 ("natali_zabigov", "Natali Zabigov", "Spear pilot, Robot Guild", "the Cold North", 26, 15, 339, 605,
  ["Natali Zabigov. I do not smile in introductions. Take that as respect.", "A plan is a map with a bad temper. I draw three before breakfast.", "Damon charges. I plan. We are one reasonable pilot between us."],
  look("female", "athletic", "waves", "hat", "angular", "calm", "custom", "spear", "right pauldron", "watchful", "scarf", "#5a2a3a", "#c8322a", "#2a1a24", "#e8c8b0", "#2f8a4a", "#6a4ac8")),
]

COSTUMES = {   # v0.27.5: made-to-measure outfits (sprite studio "custom" costumes), colors after the Mobile Fighter G Gundam looks
 "damon_cash": {"top": "tunic", "shoulders": "covered", "sleeves": "long", "skirt": "none", "legs": "none", "boots": "short", "cloak": "none", "extras": ["bracers", "armlets"], "col": {"top": "#d8c8a0", "skirt": "#2a3a4a", "legs": "#2a3a4a", "boots": "#4a3220", "cloak": "#4a3220", "sleeves": "#2f6a2f", "trim": "#e0b43c"}},
 "chip_croc": {"top": "tunic", "shoulders": "covered", "sleeves": "short", "skirt": "none", "legs": "none", "boots": "short", "cloak": "none", "extras": ["armlets", "bracers"], "col": {"top": "#c8322a", "skirt": "#2a2a3a", "legs": "#2a2a3a", "boots": "#2a2a3a", "cloak": "#2a2a3a", "sleeves": "#e8e0d0", "trim": "#e8d050"}},
 "george_dachamp": {"top": "tunic", "shoulders": "covered", "sleeves": "long", "skirt": "none", "legs": "none", "boots": "tall", "cloak": "short", "extras": ["pauldron", "gems"], "col": {"top": "#c01830", "skirt": "#f4f0e4", "legs": "#f4f0e4", "boots": "#243a6a", "cloak": "#243a6a", "sleeves": "#f4f0e4", "trim": "#e0b43c"}},
 "rayna_kimura": {"top": "tunic", "shoulders": "covered", "sleeves": "long", "skirt": "none", "legs": "none", "boots": "short", "cloak": "none", "extras": ["bracers", "quiver", "choker", "gems"], "col": {"top": "#4aa8a0", "skirt": "#d03a48", "legs": "#243a6a", "boots": "#4a3220", "cloak": "#4aa8a0", "sleeves": "#d03a48", "trim": "#e0b43c"}},
 "lina_beardsley": {"top": "bodice", "shoulders": "covered", "sleeves": "long", "skirt": "none", "legs": "none", "boots": "tall", "cloak": "short", "extras": ["ribbon", "pauldron", "gems"], "col": {"top": "#c8202a", "skirt": "#2a5ab8", "legs": "#2a5ab8", "boots": "#f4f0e4", "cloak": "#f4f0e4", "sleeves": "#2a5ab8", "trim": "#e8d050"}},
 "natali_zabigov": {"top": "tunic", "shoulders": "covered", "sleeves": "long", "skirt": "none", "legs": "none", "boots": "tall", "cloak": "none", "extras": ["pauldron", "bracers"], "col": {"top": "#5a2a3a", "skirt": "#5a2a3a", "legs": "#5a2a3a", "boots": "#3a1a1a", "cloak": "#5a2a3a", "sleeves": "#5a2a3a", "trim": "#c8322a"}},
}
nj = load("data/npcs.json"); N = nj["npcs"]; sj = load("data/sprites.json")
for pid, name, role, home, age, k, x, y, lines, L in P:
    guild = pid in ("damon_cash", "chip_croc", "george_dachamp", "rayna_kimura", "lina_beardsley", "natali_zabigov")
    upsert(N, {"id": pid, "name": name, "x": x, "y": y, "cloak": L["primary"], "skin": L["skin"], "role": role, "where": "The Gantry, Maravel" if guild else "Maravel", "lines": lines, "proposed": True,
      "bio": f"{role}, from {home}. PROPOSED character, DRAFT lines." + (" One of the six Robot Guild members, inspired by the Mobile Fighter G Gundam cast; names are Nate's adaptations." if guild else ""), "likes": ["bread"], "tags": "original fantasy RPG Maravel character"})
    r = rec(pid, name, age, 28200 + k, L); r["kingdom"] = "Maravel (Gate Isles)"; r["variant"] = "exp1_maravel_" + pid
    if pid in COSTUMES: r["outfit"] = "custom"; r["costume"] = COSTUMES[pid]
    sj["people"][pid] = r
save("data/npcs.json", nj); save("data/sprites.json", sj)
# ---------- trees: palms on the beach ----------
tj = load("data/trees.json")
for b in tj["biomes"]:
    if b["id"] == "islands" and "maravel" not in b["places"]: b["places"].append("maravel")
upsert(tj["groves"], {"place": "maravel", "on": "n", "n": 26, "mix": {"coconut_palm": 5, "banana_plant": 1, "beach_almond": 2, "mango_tree": 1}}, key="place")
save("data/trees.json", tj)
# ---------- registry ----------
ch = load("docs/lore/characters.json")
upsert(ch["combat_guilds"], {"name": "The Robot Guild", "weapon": "Power gauntlets", "base": "Maravel", "leader": "Damon Cash", "unique": "Six pilots of walking frames from six homelands who settle everything in a practice circle. Fists first, frames second, manners always. Inspired by the Mobile Fighter G Gundam cast.", "proposed": True, "built": True}, key="name")
grp = ch["people"].setdefault("Gate Isles: Maravel (proposed)", [])
for pid, name, role, home, age, k, x, y, lines, L in P:
    upsert(grp, {"name": name, "where": "Maravel" if pid not in ("damon_cash", "chip_croc", "george_dachamp", "rayna_kimura", "lina_beardsley", "natali_zabigov") else "The Gantry, Maravel", "who": f"{role}, age {age}, from {home}.",
      "unique": "Robot Guild member and follower." if pid in ("damon_cash", "chip_croc", "george_dachamp", "rayna_kimura", "lina_beardsley", "natali_zabigov") else "Lives and works in Maravel.",
      "design": {"appearance": f"{L['hairstyle'].capitalize()} hair, {L['outfit']}, {L['prop']}.", "signature": L["prop"], "hook": f"From {home}."}, "setting": "Gate Isles", "kingdom": "Gate Isles", "design_status": "draft", "proposed": True}, key="name")
save("docs/lore/characters.json", ch, 2)
print("gate isles: 4 items, 4 shops, 10 plots, 2 blueprints, 1 guild, 6 followers,", len(P), "people")
