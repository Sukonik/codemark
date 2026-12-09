#!/usr/bin/env python3
"""v0.24.7 The Gate Roster (DRAFT): seven combat guilds and ten recurring characters across Kingdoms 1 to 4.
Idempotent. Writes data/guilds.json, data/weapons.json, data/crest.json, data/npcs.json, data/sprites.json and docs/lore/characters.json.
Kingdoms 1 to 3 get halls and people now (halls are placed in tools/build_world.py). Kingdom 4 (Yuhold) is not built yet, so the Cobra and Moon
guilds are locked and Asu, Nora and Lima wait in the registry until v0.25. All lore is DRAFT until Nate reviews it."""
import json, pathlib
R = pathlib.Path(__file__).resolve().parent.parent
def load(p): return json.loads((R / p).read_text())
def save(p, o, ind=1): (R / p).write_text(json.dumps(o, indent=ind, ensure_ascii=False) + "\n")
def upsert(lst, o, key="id"):
    for i, x in enumerate(lst):
        if x.get(key) == o[key]: lst[i] = o; return
    lst.append(o)

LOCK = "Opens when Yuhold (Kingdom 4) does"
G = [  # id, name, kingdom, base, weapon label, leader, blurb, join gold, melee, perk, perkText, crest icon, locked
 ("gale", "The Gale Guild", 1, "Kingsreach", "Longsword", "Ceci Veyrane", "Traditional swordsmen who fight like the wind: long reach, clean lines and a lot of enthusiasm. Their leader is new to the job and nobody minds.", 130, 4, {"damage": 1}, "+1 damage while you wield the Gale Longsword (every third swing throws a wind wave)", "sword", None),
 ("monk", "The Monk Guild", 1, "Kingsreach", "Holy sword and shield", "Dami Solvane", "Holy warriors who train in guarding first and striking second. Discipline, patience and a very straight back.", 130, 4, {"damage": 1}, "+1 damage while you wield the Dawn Sword (it mends a little with every blessing of the guild)", "shield", None),
 ("gator", "The Gator Guild", 2, "Lyceria", "Dual pistols", "Rev Kestrel", "Mercenaries, bounty hunters and gunslingers. They fight loud, fast and for pay, and they keep their receipts.", 140, 5, {"doubleStrike": 0.15}, "15% chance to fire twice while you wield the Gator Twin Pistols (they can stun)", "dagger", None),
 ("titan", "The Titan Guild", 2, "Lyceria", "Greatsword", "Chris Ironvale", "Heavy weapons and a very big frontline. They win by being the last ones standing, and they like to be seen doing it.", 160, 6, {"damage": 1}, "+1 damage while you wield the Titan Greatsword (it hits everything around you and thorns the rest)", "hammer", None),
 ("tikkun", "The Tikkun Guild", 3, "Voltgard", "Longbow", "Jish Arclayne", "Three founding members, one elite guild: archery, stealth, magic and tactics. They pick their recruits and they are never wrong twice.", 250, 8, {"damage": 1}, "+1 damage while you wield the Tikkun Longbow (its arrows pierce)", "bow", None),
 ("cobra", "The Cobra Guild", 4, "Yuhold", "Heavy sword", "Asu Vexley", "Independent fighters and unconventional warriors. They strike hard, strike first and answer to nobody.", 170, 7, {"doubleStrike": 0.1}, "10% chance to strike twice while you wield the Cobra Fang (it heals you as you strike)", "sword", LOCK),
 ("moon", "The Moon Guild", 4, "Yuhold", "Wind-infused sword", "Nora Valcrest", "Royal knights and elite guards. Disciplined swordsmanship, wind in the blade and a commander who never raises her voice.", 200, 8, {"damage": 1}, "+1 damage while you wield the Moonwind Blade (every third swing throws a wind wave)", "sword", LOCK),
]
ARMORY = {
 "gale": "Ceci hands over the Gale Longsword and nearly drops her own. \"Sorry! Hold it like this. No, this. There. You look good.\"",
 "monk": "Dami lays the Dawn Sword across your palms and steps back. \"It is a promise, not a trophy. Keep it.\"",
 "gator": "Rev spins the Gator Twin Pistols, catches them and sets them on the counter. \"Don't point them at anyone you can't invoice.\"",
 "titan": "Chris lifts the Titan Greatsword in one hand and offers it to you with the other. \"Two hands for you. Try to look like it is easy.\"",
 "tikkun": "Jish places the Tikkun Longbow in your hands and adjusts your grip. \"You chose well. Make it look like we chose you.\"",
 "cobra": "Asu tosses you the Cobra Fang without looking. \"Do not thank me. Just be hard to kill.\"",
 "moon": "Nora draws the Moonwind Blade an inch and lets the air move. \"Wind answers the steady. Be steady.\"",
}
# guild weapons: (id, name, family, guild, type, buff, color, blurb, extras)
W = [
 ("gale_longsword", "Gale Longsword", "sword", "gale", "Longsword", "luck", "#9ec4f0", "A long, bright blade. Every third swing throws a short wind wave. DRAFT.", {"wave": {"every": 3, "range": 130, "pct": 0.5}, "reach": 54}),
 ("dawn_sword", "Dawn Sword", "sword", "monk", "Holy sword", "heal", "#f0e0a0", "A plain white and gold blade, blessed to mend its bearer. DRAFT.", {}),
 ("gator_twin_pistols", "Gator Twin Pistols", "slingshot", "gator", "Dual pistols", "stun", "#7a2a3a", "Two quick pistols at the nearest enemy. Shorter reach than a bow, much faster, and the shots can stun. DRAFT.", {"cooldown": 260, "reach": 130}),
 ("titan_greatsword", "Titan Greatsword", "greatsword", "titan", "Greatsword", "thorns", "#8a96b0", "Slow and enormous. It hits everything around you, and whatever hits you gets hurt. DRAFT.", {}),
 ("tikkun_longbow", "Tikkun Longbow", "bow", "tikkun", "Longbow", "luck", "#b82a2a", "A tall red-lacquered longbow with the longest reach in the guild halls. Arrows pierce the enemy behind the target. DRAFT.", {"reach": 210, "fx": {"pierce": {"pct": 0.5}}}),
 ("cobra_fang", "Cobra Fang", "sword", "cobra", "Heavy sword", "lifesteal", "#c8c07a", "A heavy sword that bites back: it heals you as you strike. DRAFT.", {"cooldown": 520, "knock": 30}),
 ("moonwind_blade", "Moonwind Blade", "sword", "moon", "Wind sword", "resist", "#8ab0e8", "A silver blade humming with wind. Every third swing throws a long wind wave. DRAFT.", {"wave": {"every": 3, "range": 150, "pct": 0.6}}),
]
# people. Each one is a v6 paper-cut design: hair, skin and iris colours come from the roster handoff, everything else is flair.
# keys: gid, k (kingdom), x, y (None = waits for Yuhold), role, where, age, look (v6 recipe bits), blurb, lines (their own talk), follower (data/followers.json shape)
def F(role, weapon, hit, every, join, nudge, bname, btext, advice, join_l, kin_l, rom_l, later):
    return {"role": "combat", "roleLabel": role, "weapon": weapon, "hit": hit, "everyMs": every, "join": join, "advice": advice, "buffName": bname, "buffText": btext,
            "talk": {"join": join_l, "kinship": kin_l, "romance": rom_l, "later": later}, "_nudge": nudge}
P = {
 "ceci_veyrane": dict(name="Ceci Veyrane", gid="gale", k=1, x=90, y=243, role="Guild Leader of the Gale Guild", where="Kingsreach, Gale Guild hall", age=23,
  look=dict(gender="female", body="athletic", hairstyle="bob", headwear="circlet", face="soft", expression="smile", outfit="armor", prop="sword", asymmetry="right pauldron", pose="forward lean", flow="scarf",
            primary="#3a6ad0", accent="#f4f6fa", shade="#aab4c4", skin="#f4d6c4", hair="#8a1626", iris="#b02a3a"),
  blurb="Clumsy, enthusiastic, determined. Deep red short bob, red eyes, fair skin; blue and white plate with silver and a gold circlet. A long scarf that always blows the wrong way. Longsword named Breeze.",
  lines=["Ceci Veyrane, head of the Gale Guild. Yes, head. Please do not look at the paperwork.", "We fight like wind: quick, wide and a little loud. I trip over things a lot, but never in a duel. Mostly.", "The Gate Registrar shortened my name and gave me a new surname. The old one stays in a drawer somewhere. I like the new one.", "Dami from the Monk Guild thinks a knight should stand still. I think a knight should move. We argue about it over tea. I spill the tea."],
  follower=F("Gale Guild swordswoman", "gale_longsword", 4, 1100, "Breeze and I are ready! Sorry, that is the sword. I am Ceci. Lead on!", "Join the Gale Guild in Kingsreach, and I will charge in beside you. Mind the practice yard. I left a rake.", "Gale Bond", "a bright wind at your side: she strikes quick and wide, and sometimes trips over the enemy",
    [{"on": "place", "place": "kingsreach", "text": "The wind is better outside the walls. Not that I am steering you. Okay, I am steering you."}, {"on": "night", "text": "Night duels are fine if you can see. I cannot. Please carry the lamp."}],
    ["Breeze loves the open air. She hums when it blows.", "I have a little notebook of things I broke this week. It is a thick notebook.", "Wide stance, quick feet, loud shout. That is the whole Gale style. The shout is optional.", "Dami says breathe. I say breathe and swing. We are both right.", "If I trip, it was on purpose. If it was not, you did not see it.", "I wear the scarf so I can tell which way the wind blows. It is also a very good rope."],
    ["You never laughed at my notebook. Okay, you laughed once. It was a kind laugh.", "Stay a while. The wind gets friendlier when you are around.", "I will teach you the lunge. Then I will teach you how to fall out of it."],
    ["I practiced a speech for you. Then I dropped it in a puddle. Hello.", "When you smile I forget which foot is which. Is that normal?", "If I fall for you, please catch me. If you cannot, please laugh softly.", "Stay beside me. The wind is nicer with company."],
    {"any": ["Wide stance, quick feet!", "Sorry! Was that your foot?"], "kinship": ["The notebook has a page for you now. A good page."], "romance": ["Hold my scarf. No, the other end. There."]})),
 "dami_solvane": dict(name="Dami Solvane", gid="monk", k=1, x=85, y=272, role="Guild Leader of the Monk Guild", where="Kingsreach, Monk Guild hall", age=27,
  look=dict(gender="male", body="athletic", hairstyle="swept", headwear="circlet", face="mature", expression="calm", outfit="robe", prop="shield", asymmetry="left pauldron", pose="grounded", flow="sash",
            primary="#f4f0e6", accent="#d8a838", shade="#b83a3a", skin="#e8c4a0", hair="#7a4ab8", iris="#6a4228"),
  blurb="Devout, idealistic, disciplined. Short purple hair, brown eyes; a white and gold robe with a red sash and a gold circlet, a great shield on his arm. Holy sword and shield. Skin tone is a draft until checked against the source art.",
  lines=["Dami Solvane. Welcome to the Monk Guild. Please wipe your boots and your intentions.", "We guard first. A shield that stands is worth ten swords that charge.", "Discipline is not a cage. It is the floor you build on.", "Ceci is brave and I mean that. I only wish she would hold still long enough to be taught. Also, she borrowed my tea."],
  follower=F("Monk Guild shieldbearer", "dawn_sword", 3, 1300, "Behind the shield, please. That is not an insult. That is where I can see you.", "Join the Monk Guild in Kingsreach, and I will stand in front of you. Bring your patience. Mine is already packed.", "Steadfast", "a patient guard at your side: his blows are measured, and he steps in front of the worst of it",
    [{"on": "place", "place": "kingsreach", "text": "Kingsreach has many bells. I count them. It helps. Try it."}, {"on": "night", "text": "Night is when the heart is loud. Breathe in, breathe out. The dark is only a wall that has not been painted."}],
    ["Breathe in for four, out for six. A shield arm lasts longer on a calm heart.", "I keep a tiny shrine in my pack. It is the size of a thumb. It has seen more battles than most knights.", "The Dawn Sword does not hate anyone. It only refuses to let harm pass.", "Ceci would call my pace slow. I call it arriving with all of myself.", "Tea first. Then the fight, if there must be one. The tea is not for the fight, it is for me.", "Do not strike in anger. Strike in order."],
    ["You wait well. It is rarer than courage.", "I will show you the guard I teach the novices. It is called the Open Door. It is not about doors.", "A friend is someone you stop explaining yourself to. I have stopped."],
    ["I confess I read your name in my prayers. I had not meant to say that aloud.", "You are the least orderly thing in my life and I would not tidy you.", "If I am quiet, it is because my heart is arguing with my training. The heart is winning.", "Stand near. The shield has room for two."],
    {"any": ["Breathe in for four.", "Steady."], "kinship": ["The shield has a place for you. Always."], "romance": ["Stay close. The prayers got shorter, and louder, since you came."]})),
 "rev_kestrel": dict(name="Rev Kestrel", gid="gator", k=2, x=121, y=403, role="Guild Leader of the Gator Guild", where="Lyceria, Gator Guild hall", age=25,
  look=dict(gender="female", body="athletic", hairstyle="ponytail", headwear="none", face="angular", expression="fierce", outfit="coat", prop="none", asymmetry="slung pouch", pose="contrapposto", flow="coat hem",
            primary="#3a5a8a", accent="#8a2038", shade="#1c1a20", skin="#d4a276", hair="#5a1e2a", iris="#c08a3a"),
  blurb="Sarcastic, aggressive, battle-hungry. Burgundy long ponytail, amber-brown eyes, tan skin; a faded denim coat over black with burgundy trim, twin holsters on the hip, hip-cocked swagger. Dual pistols named Debit and Credit.",
  lines=["Rev Kestrel. Gator Guild. If you are here to complain about the noise, the door is behind you and it is also loud.", "We take contracts. Bounties, escorts, jobs nobody else wants. Pay first, apologise later.", "The Gate Registrar cut my name down to three letters. Fine by me. Fewer letters to put on a bill.", "Chris Ironvale thinks fights should be won by standing there. I think they should be won by being somewhere else, with a gun."],
  follower=F("Gator Guild gunslinger", "gator_twin_pistols", 4, 900, "Debit, Credit, say hi. Okay, we are in. Mind the invoice.", "Join the Gator Guild in Lyceria, and I will shoot for you. Rates are negotiable. The answer is no.", "Gator Contract", "a hired gun at your side: fast twin shots, and she sends the bill to whatever she shot",
    [{"on": "place", "place": "lyceria", "text": "Lyceria has the best contracts and the worst coffee. Come back with money and bad taste."}, {"on": "night", "text": "Night is when the real jobs come out. Keep your hand near your wallet and the other near me."}],
    ["Debit never misses. Credit sometimes does, out of spite.", "I do not start fights. I just arrive early and wait for them.", "Everything is a contract. Even this. Especially this.", "I like loud places. Quiet places make me count the exits.", "Never trust a man who says he is not for hire. He is just expensive.", "Smile when you aim. It confuses them. Then shoot."],
    ["You covered my back and did not mention it. I have noticed. I will not mention that I noticed.", "Your tab is closed. I closed it. Do not ask why.", "Fine. You are my friend. Put it on the record. In pencil."],
    ["Do not get weird about this. I am already being weird about this.", "You make the noise in my head go quiet. I hate that I like it.", "If you break my heart I will shoot something expensive. Probably yours.", "Stay. That is not a contract. That is a request. Do not make it a thing."],
    {"any": ["Debit, Credit, behave.", "Pay first."], "kinship": ["Friends get half rate. That is a joke. Mostly."], "romance": ["I do not say this to clients. Stay close."]})),
 "chris_ironvale": dict(name="Chris Ironvale", gid="titan", k=2, x=94, y=423, role="Guild Leader of the Titan Guild", where="Lyceria, Titan Guild hall", age=31,
  look=dict(gender="male", body="broad", hairstyle="swept", headwear="none", face="mature", expression="confident", outfit="armor", prop="sword", asymmetry="left pauldron", pose="grounded", flow="cape",
            primary="#4a5470", accent="#c8a050", shade="#2a3040", skin="#f0d0b4", hair="#1c2236", iris="#2a3248"),
  blurb="Proud, powerful, competitive. Blackish navy hair, fair skin, a huge frame in steel-blue plate with one giant left pauldron and a gold-edged cape. Greatsword he carries one-handed.",
  lines=["Chris Ironvale. Titan Guild. You may stand behind me. Everyone does.", "Big weapons, big shoulders, bigger appetite. We hold the front line so nobody else has to.", "Rev says I am slow. I say the wall does not run. Then I buy the next round.", "If you can lift a Titan Greatsword with two hands, you are halfway in. The other half is lunch."],
  follower=F("Titan Guild vanguard", "titan_greatsword", 6, 1500, "Right. I will go first. I always go first. Try to keep up and look impressive.", "Join the Titan Guild in Lyceria, and I will carry the front line for you. You carry the snacks.", "Titan Wall", "a wall at your side: slow, enormous swings that clear the whole crowd",
    [{"on": "place", "place": "lyceria", "text": "Lyceria's roads are long and my feet are bigger than the carts. Watch where I step."}, {"on": "night", "text": "Dark is just fewer enemies who can see how big I am. Fine. More surprise."}],
    ["Watch this. No, wait for me to be ready. Okay, now watch.", "I have never lost an arm wrestle. I have lost two to a goat. It was a very strong goat.", "Strength is not shoving. It is being the thing that does not move.", "A greatsword is a conversation where I say one very big thing.", "Competition keeps me honest. Also well fed.", "If anyone asks, I was not showing off. I was demonstrating."],
    ["You stood your ground. I noticed. I notice ground.", "I will teach you to swing from the hips. Also how to carry six plates.", "Friends are the ones who laugh when I lose. You laugh well."],
    ["You are stronger than me where it counts, and I hate that, and I like it.", "I made you a cake. It is the size of a shield. Eat it, that is an order.", "If you want to hold my hand, it is the size of a skillet. Be brave.", "Stay near. Even a wall wants someone on the other side."],
    {"any": ["Watch this.", "Stand behind me."], "kinship": ["There is a seat at the Titan table with your name on it."], "romance": ["The wall has a door in it now. It is shaped like you."]})),
 "jish_arclayne": dict(name="Jish Arclayne", gid="tikkun", k=3, x=90, y=493, role="Guild Leader of the Tikkun Guild", where="Voltgard, Tikkun Guild hall", age=29,
  look=dict(gender="female", body="athletic", hairstyle="long", headwear="circlet", face="soft", expression="confident", outfit="leather", prop="bow", asymmetry="cross-body strap", pose="watchful", flow="cape",
            primary="#a82424", accent="#e0b040", shade="#1c1618", skin="#d8a060", hair="#b01c1c", iris="#c02828"),
  blurb="Confident, ambitious, charismatic, strategic. Long red hair, red eyes, golden-tan skin; black leather with red lacing, a gold circlet, a red cape and a quiver strap across the chest. Longbow. She flips a gold coin when she plans.",
  lines=["Jish Arclayne, head of the Tikkun Guild. We are three. We are enough.", "Archery, stealth, magic. We plan everything and we never plan the same way twice.", "Fake handles what needs quiet. Lael handles what needs a spell. I handle the rest, usually by being right.", "Asu Vexley used to stand where Fake stands. We do not discuss it, and I notice when people try."],
  follower=F("Tikkun Guild archer and tactician", "tikkun_longbow", 5, 1200, "Good. Now you have a plan. It is mine, and it is better than yours.", "Join the Tikkun Guild in Voltgard, and I will shoot for you. We read applications once. Make it good.", "Tikkun Plan", "a tactician at your side: long arrows that pierce, and a plan for every fight",
    [{"on": "place", "place": "voltgard", "text": "Voltgard lights every street so nobody hides. I find that rude, and also useful."}, {"on": "night", "text": "Night is when plans get honest. Keep your voice low and your arrow lower."}],
    ["Heads, we win. Tails, I flip again.", "A plan is only a promise to adjust. I adjust a lot.", "I shoot a little left because the wind is a little right. Ask me anything. I know.", "Ambition is not a sin. It is a map with a gold border.", "Never fight the fight they want. Fight the one they forgot to plan for.", "Lael says I smile too much before a bad idea. I say that is how you know it is good."],
    ["You listen before you leap. Do you know how many people do not?", "I will teach you to read a wind from a banner. It is the whole game.", "Friends are the ones I do not need to plan around. You are almost there."],
    ["I planned this. I did not plan to mean it.", "I am very good at winning. I am bad at wanting something I cannot win.", "If I fall, I will fall on purpose and with style.", "Stay near. Even the best plan needs a reason."],
    {"any": ["Heads, we win.", "Adjust. Then shoot."], "kinship": ["There is a fourth seat at the long table. It was always yours."], "romance": ["The coin says stay. I stopped flipping it a while ago."]})),
 "fake_voss": dict(name="Fake Voss", gid="tikkun", k=3, x=86, y=494, role="Senior Member of the Tikkun Guild", where="Voltgard, Tikkun Guild hall", age=26,
  look=dict(gender="male", body="lean", hairstyle="swept", headwear="hat", face="angular", expression="calm", outfit="coat", prop="dagger", asymmetry="rolled sleeve", pose="watchful", flow="scarf",
            primary="#2e2e36", accent="#b8bcc6", shade="#16161c", skin="#f0d8c4", hair="#101016", iris="#1c1c24"),
  blurb="Quiet, calculating, elusive. Ebony black hair under a low charcoal hat, dark eyes, fair skin; a long charcoal coat, a silver-grey scarf, one sleeve rolled for the knife. Assassin and precision specialist.",
  lines=["Fake Voss. You did not hear me come in. That is the point.", "Precision is a kind of patience. I wait. Then I am not there anymore.", "The Registrar gave me a short name and a plain surname. A short name is easier to forget. Good."],
  follower=F("Tikkun Guild assassin", "dagger", 5, 1000, "Mm. I will walk behind you. Do not turn around. I will be there.", "Join the Tikkun Guild in Voltgard. I will not ask twice. I will just stand nearby.", "Silent Step", "a shadow at your side: quick cuts from nowhere, never where you look",
    [{"on": "place", "place": "voltgard", "text": "Too many lamps. Every shadow here is a shy one. I respect them."}, {"on": "night", "text": "Now. Now it is comfortable."}],
    ["Mm.", "I once waited three days for one cough. Worth it.", "Do not say loud things near me. Say true things quietly.", "I give back what I lift. Mostly. It is about the lifting.", "Everyone expects the knife. I bring a very nice biscuit first.", "The best fight is the one nobody remembers. That is the plan."],
    ["You do not fill the silence. Good. It is not empty.", "I left a biscuit on your pillow. That is my version of a speech.", "Friend. Mm. Yes. Keep it quiet."],
    ["I am not good with this. I can wait. I have waited. Hello.", "When you walk in, my hands stop counting the exits.", "If I vanish, it is nerves. I will come back. I always do.", "Stay. I will be very still. It is how I say please."],
    {"any": ["Mm.", "Behind you."], "kinship": ["A friend is the one I do not hide from."], "romance": ["I stopped vanishing around you. Notice that."]})),
 "lael_virelle": dict(name="Lael Virelle", gid="tikkun", k=3, x=90, y=497, role="Senior Member of the Tikkun Guild", where="Voltgard, Tikkun Guild hall", age=24,
  look=dict(gender="female", body="lean", hairstyle="long", headwear="circlet", face="soft", expression="calm", outfit="robe", prop="staff", asymmetry="off-center brooch", pose="graceful", flow="ribbon",
            primary="#2f8a52", accent="#f0a040", shade="#c85a18", skin="#f0d2b4", hair="#e87a24", iris="#3a9a5a"),
  blurb="Intelligent, composed, magically gifted. Long orange hair, green eyes; a deep green robe with orange ribbons, a gold circlet with a green stone, a glowing brooch, a tall staff. Magic-oriented ranged support. Skin tone is a draft until checked against the source art.",
  lines=["Lael Virelle. Magic support for the Tikkun Guild. If your arrow flies true, I probably nudged it.", "Voltgard's wards are clever. Ours are cleverer, and they smell like orange peel.", "Jish plans, Fake disappears, I make it all work. I am not complaining, only keeping score."],
  follower=F("Tikkun Guild mage", "wand", 4, 1100, "Lead on. I have a spell for most things. The rest, I have another spell.", "Join the Tikkun Guild in Voltgard, and I will cast for you. I keep score, but kindly.", "Orange Ward", "a quiet mage at your side: tidy bolts of light, and a ward on the worst of it",
    [{"on": "place", "place": "voltgard", "text": "Voltgard's wards are tidy. Mine are tidier. Do not tell the Lightguard."}, {"on": "night", "text": "Night makes magic easy to see. It also makes me hungry. Plan for biscuits."}],
    ["A spell is a sentence with a very good ending.", "I peel an orange when I think. It is how you know I am thinking.", "Magic is not loud. It is exact.", "Fake likes silence. I like silence with a little tune in it.", "I counted every ward on the road in. There were nineteen. Two were rude.", "Never cast angry. Cast clearly."],
    ["You ask good questions. It is rarer than power.", "I will teach you a small ward. It is the size of a coin. It keeps coins safe.", "A friend is someone I can explain a spell to twice. Thank you for the second time."],
    ["I have a ward against many things. Not this. I checked.", "You make the numbers go orange. That is a compliment, from me.", "If I forget a spell near you, please do not tell Jish.", "Stay near. The light is better with you in it."],
    {"any": ["Tidy bolts. Tidier wards.", "Orange peel, if you are hungry."], "kinship": ["There is a ward in my sleeve with your name on it."], "romance": ["I wrote a spell. It only works when you are here."]})),
}
# Kingdom 4 (Yuhold is not built yet): designs, follower sets and recipes wait in data/gate_wait.json until v0.25
WAIT = {
 "asu_vexley": dict(name="Asu Vexley", gid="cobra", k=4, role="Guild Leader of the Cobra Guild", where="Yuhold (opens in v0.25)", age=28,
  look=dict(gender="female", body="athletic", hairstyle="waves", headwear="none", face="angular", expression="fierce", outfit="leather", prop="sword", asymmetry="right pauldron", pose="contrapposto", flow="sash",
            primary="#2a6a4a", accent="#d8b84a", shade="#1a2a22", skin="#f2d6c2", hair="#e6c060", iris="#4a6a8a"),
  blurb="Fierce, independent, competitive. Blonde medium-length waves, fair skin, athletic; green and gold leather with a single heavy pauldron and a sash, a heavy sword on her back. A former Tikkun member, which makes her and Jish rivals. Palette is a draft until checked against the source art.",
  lines=["Asu Vexley. Cobra Guild. If Jish sent you, tell her the answer is still no.", "We answer to nobody. We also pay our own rent. It is not as easy as it sounds.", "Strike first, strike hard. Say sorry never."],
  follower=F("Cobra Guild bruiser", "cobra_fang", 6, 1300, "I walk with you. I do not walk behind you. Understood?", "Join the Cobra Guild in Yuhold, and I will fight at your side. I pick my allies. Do not take that personally.", "Cobra Fang", "a hard-hitting ally at your side: heavy swings that bite back",
    [{"on": "night", "text": "Night is not scary. It is just fewer people watching me work."}],
    ["I left Tikkun because I do not take orders. It was a loud goodbye.", "A heavy sword is honest. It never pretends to be light.", "Do not hover. If I want help, I will say so. Rarely.", "I like being underestimated. It saves time.", "Jish is brilliant. I will never tell her.", "Win first. Argue after."],
    ["You do not tell me what to do. I like that. Keep not doing it.", "I will show you how to break a guard. Do not break mine.", "Friend. Fine. Do not make it a thing."],
    ["I am not soft. I am simply fond. Quietly. Furiously.", "You stand where I can see you. That is an honor.", "If you leave, I will pretend not to mind. Badly.", "Stay. That was an order. It was also a plea."],
    {"any": ["Strike first.", "No orders. Only agreements."], "kinship": ["You are in. That is permanent."], "romance": ["I do not hold hands. I make an exception."]})),
 "nora_valcrest": dict(name="Nora Valcrest", gid="moon", k=4, role="Guild Leader of the Moon Guild, the Wind Princess", where="Yuhold (opens in v0.25)", age=30,
  look=dict(gender="female", body="tall", hairstyle="long", headwear="crown", face="soft", expression="confident", outfit="coat", prop="sword", asymmetry="off-center brooch", pose="graceful", flow="cape",
            primary="#3a5ab0", accent="#d8dce8", shade="#a82a3a", skin="#f6dccb", hair="#d8dce8", iris="#a8203a"),
  blurb="Regal, confident, commanding. Silver waist-length hair, crimson eyes, fair skin, tall; a blue and silver long coat with a red cape, a slim crown, a brooch of the moon. Wind-infused sword. The Wind Princess.",
  lines=["Nora Valcrest, of the Moon Guild. They call me the Wind Princess. I let them.", "A blade is a courtesy. So is a gate. I keep both in good order.", "Lima holds my left. Everyone else may hold their questions."],
  follower=F("Moon Guild commander, the Wind Princess", "moonwind_blade", 5, 1100, "Very well. I will walk with you. Keep pace. I will be gracious about it.", "Join the Moon Guild in Yuhold, and I will ride with you. I choose my companions carefully. You are on the list.", "Wind Princess", "a royal commander at your side: long wind-blades, and a calm that spreads",
    [{"on": "night", "text": "The moon is a witness. Be worth watching."}],
    ["The wind obeys the steady, not the loud.", "A crown is a weight you learn to carry like a feather.", "Lima has never let me fall. I have never told her thank you. I will.", "Command is not volume. It is being heard when you whisper.", "A good gate says yes to the right person. I am a good gate.", "Do not bow. Walk beside."],
    ["You speak plainly. I am so tired of speeches.", "I will teach you the Moon guard. It is a very patient step.", "Friend. A rare title. I say it carefully."],
    ["I am not used to being surprised. You are a tidy surprise.", "I will not command my own heart. It does not listen.", "If you are near, the wind softens. I have noticed.", "Stay. That is not royal. That is only me."],
    {"any": ["Steady. The wind follows.", "Keep pace."], "kinship": ["There is a seat at the moon table. It is not the throne. It is better."], "romance": ["I would trade the crown for a quiet evening with you. Do not repeat that."]})),
 "lima_thorne": dict(name="Lima Thorne", gid="moon", k=4, role="Senior Member of the Moon Guild", where="Yuhold (opens in v0.25)", age=27,
  look=dict(gender="female", body="athletic", hairstyle="ponytail", headwear="none", face="mature", expression="calm", outfit="armor", prop="sword", asymmetry="left pauldron", pose="watchful", flow="cape",
            primary="#1e2e5a", accent="#c0c8d4", shade="#14141c", skin="#f0d2bc", hair="#e8d078", iris="#3a6ab8"),
  blurb="Serious, loyal, observant. Long blonde hair in a left-side ponytail, blue eyes; dark blue plate with black trim and a silver-edged cape, a knight's sword at her side. Nora's trusted knight. Skin tone is a draft until checked against the source art.",
  lines=["Lima Thorne. Moon Guild knight. Nora is ahead of us. We keep pace.", "I watch the edges. Someone should. It is a job, and also a habit.", "Loyalty is a daily choice. I make it in the morning, with breakfast."],
  follower=F("Moon Guild knight", "sword", 4, 1200, "I will walk at your left. It is the side nobody watches. That is why.", "Join the Moon Guild in Yuhold, and I will follow your lead. Nora vouches for you, and she is never wrong.", "Moon Knight", "a loyal knight at your side: clean, guarded strikes, always watching the edges",
    [{"on": "night", "text": "Night is when the edges are longest. Walk the middle."}],
    ["I count exits. It is not paranoia. It is paperwork.", "Nora laughs rarely. I protect the rare things.", "A knight reports what she sees. A good knight also reports what she does not.", "Left side, always. It is where the fight starts.", "I carry spare ribbon. Someone always loses theirs.", "I will not speak unless I must. Then I will be exact."],
    ["You think before you speak. Few do. Thank you.", "I will show you a quiet guard. It is mostly standing still, properly.", "Friend. Yes. I say it only when I mean it."],
    ["I rehearsed this. I forgot it. The truth is simpler: stay.", "You make the edges feel safe. I did not know that was possible.", "If I stare, it is concern. Mostly.", "Stand close. I will watch the world. You watch me."],
    {"any": ["Left side.", "Quietly."], "kinship": ["My ribbon is yours. That is a vow."], "romance": ["Nora knows. She smiled. Do not tell her I noticed."]})),
}
# ---------- guilds ----------
gj = load("data/guilds.json")
for (gid, name, k, base, wlabel, leader, blurb, gold, melee, perk, ptxt, icon, locked) in G:
    wid = next(w[0] for w in W if w[3] == gid)
    o = {"id": gid, "name": name, "kind": "combat", "weapon": wlabel, "leader": leader, "base": base, "blurb": blurb + " DRAFT guild.", "join": {"gold": gold, "skills": {"melee": melee}},
         "perk": perk, "perkText": ptxt, "crest": "combat:" + gid, "weaponId": wid, "armoryLine": ARMORY[gid], "kingdom": k}
    if locked: o["locked"] = locked
    upsert(gj["guilds"], o)
save("data/guilds.json", gj)
# ---------- weapons ----------
wj = load("data/weapons.json")
for (wid, name, fam, gid, typ, buff, color, blurb, ex) in W:
    gname = next(g[1] for g in G if g[0] == gid)
    upsert(wj["weapons"], {"id": wid, "name": name, "family": fam, "tier": "guild", "guild": gid, "guildName": gname, "type": typ, "buff": buff, "color": color, "blurb": blurb, "source": {"kind": "join", "ref": gid}, **ex})
save("data/weapons.json", wj)
# ---------- crest ----------
cj = load("data/crest.json"); tgt = cj["badges"] if "badges" in cj else None
def find_list(o):
    if isinstance(o, dict):
        for v in o.values():
            r = find_list(v)
            if r is not None: return r
    elif isinstance(o, list) and o and isinstance(o[0], dict) and "when" in o[0]: return o
    return None
lst = find_list(cj)
for (gid, name, k, base, wlabel, leader, *_r) in G:
    icon = next(g[11] for g in G if g[0] == gid)
    upsert(lst, {"id": "combat:" + gid, "category": "combat", "name": name.replace("The ", "") + " Fighter", "icon": icon, "description": f"Join the {name.replace('The ', '')} in {base}.", "when": {"type": "guild", "id": gid}})
save("data/crest.json", cj)
EX = {'ceci_veyrane': (['I named my sword Breeze. I named my shield Oops. We do not talk about Oops.', 'Left foot, right foot, sword. In that order. Mostly.'], ['You are the first person who ever helped me pick up the training dummies. Thank you.'], ['I wrote your name in my notebook. Under the good things.', 'Is it warm out or is it you? Do not answer. I tripped.']), 'dami_solvane': (['A guard is not a wall. It is a promise with a handle.', 'I fast on mornings before a hard road. Forgive me if I am quiet.'], ['You are welcome at my table, any hour. The kettle is never cold.'], ['I used to pray for patience. Now I pray for you to stay. It is a better prayer.', 'The shield is heavy. This is lighter. Hold my hand.']), 'rev_kestrel': (['Contracts are simple. Do the job, get paid, never ask who the client really was.', 'I keep a ledger. You are in it. Page one. Do not read it.'], ['You are the only one who has ever paid me back in snacks. It counts.'], ['I am bad at soft things. Be patient with me, or be armed.', 'If you ever want to leave, tell me first. I would like to say goodbye properly.']), 'chris_ironvale': (['I lift before breakfast and after. Between those I am merely very large.', 'Competitions are friendship in a loud coat.'], ['I will carry you across any river. You do not have to ask. You can ask.'], ['I made a speech for you. It was four pages. I ate it. Hello.', 'Lift me up when I get too proud. You are the only one who can.']), 'jish_arclayne': (['I read three maps before breakfast and one rumor. The rumor is usually right.', 'Never shoot without a reason. Never wait without a plan.'], ['I have a spare seat in every plan. I wrote your name on it.'], ['I flipped a coin about telling you this. It landed on its edge. So here I am.', 'You are the one variable I do not want to solve.']), 'fake_voss': (['I do not hide. I merely choose where to be seen.', 'A good night has no story. That is the best kind.'], ['I memorized how you walk. So I know when it is you. Good to know.'], ['I am quieter around you on purpose. It is a kind of respect. Also a kind of love.', 'If you need me, whistle. I will have already been there.']), 'lael_virelle': (['The best spell is one nobody notices. They only notice that nothing went wrong.', 'I read my spellbook like a love letter. Slowly, and twice.'], ['I will warm a cup of tea for you anywhere. That is a small spell I am proud of.'], ['I wrote your name in a rune. It fizzed. That is a good sign.', 'The stars rearranged a bit when you walked in. I checked.']), 'asu_vexley': (['Rules are fine for people who like cages. I like roads.', 'I fight clean and win dirty. Do not tell the judges.'], ['You can lean on me. I will not say anything about it.'], ['I was not looking for this. I would still choose it twice.', 'If you break it, I will fix it. Then I will say nothing. That is love, for me.']), 'nora_valcrest': (['I have learned to be addressed as a title and answered as a person. Try the latter.', 'Quiet is a fine kingdom. I rule it gladly.'], ['My table has a seat that is not for royalty. It is yours.'], ['I was taught that love is a duty. You made it a choice. Thank you.', 'When I look at you, the wind slows. I do not command it. It simply listens.']), 'lima_thorne': (['I mend my own armor. It gives me time to think about the day.', 'A knight does not boast. She says what she saw, plainly.'], ['You carry yourself well. I will say so once more, in case I forgot.'], ['I rehearsed this speech at the door. The door won. Stay.', 'I stand at your left too, now. It was not a decision. It was a habit that chose you.'])}
# ---------- people, recipes and followers ----------
def recipe(pid, d):
    L = d["look"]; k = d["k"]
    return {"version": 6, "category": "npc", "variant": "exp1_gate_roster_" + pid, "name": d["name"], "seed": 24700 + sum(map(ord, pid)), "species": "human", **{x: L[x] for x in ("gender", "body", "hairstyle", "headwear", "face", "expression", "outfit", "prop", "asymmetry", "pose", "flow", "primary", "accent", "shade", "skin", "hair", "iris")},
            "border": True, "preset": {"preset_name": "game_" + pid, "canvas_size": "48x48", "perspective": "Top-Down 3/4", "head_to_body_ratio": "1:4", "outline_style": "Selective Colored (Sel-Out)", "palette_max_colors": 22, "shading_technique": "Soft Hue-Shifted",
            "primary_silhouette_hook": f"{L['hairstyle']} hair, {L['headwear']} headwear, {L['outfit']} with {L['flow']} and {L['prop']}", "animation_frames": {"idle": 4, "walk": 6, "action": 5}, "release_scope": "expansion", "evolves_from": None, "has_inferred_details": True},
            "age": d["age"], "age_group": "Working adult", "age_inferred": False, "kingdom": ["Aldermark", "Lyceria", "Voltgard", "Yuhold"][k - 1]}
def npc(pid, d, extra=None):
    return {"id": pid, "name": d["name"], "x": d.get("x"), "y": d.get("y"), "cloak": d["look"]["primary"], "skin": d["look"]["skin"], "role": d["role"], "where": d["where"], "lines": d["lines"], "bio": d["blurb"] + " DRAFT, proposed.", "likes": ["bread"], "proposed": True, "tags": "original fantasy RPG Gate roster character, proposed"}
def follower(pid, d):
    f = dict(d["follower"]); t = dict(f["talk"]); x = EX[pid]; f["talk"] = {**t, "join": t["join"] + x[0], "kinship": t["kinship"] + x[1], "romance": t["romance"] + x[2]}; nudge = f.pop("_nudge"); return {"id": pid, "role": "combat", "roleLabel": f.pop("roleLabel"), "guild": d["gid"], **{k: v for k, v in f.items() if k != "role"}, "guildNudge": nudge}
nj = load("data/npcs.json"); sj = load("data/sprites.json"); fj = load("data/followers.json")
for pid, d in P.items():
    upsert(nj["npcs"], npc(pid, d)); sj["people"][pid] = recipe(pid, d); upsert(fj["followers"], follower(pid, d))
save("data/npcs.json", nj); save("data/sprites.json", sj); save("data/followers.json", fj)
# Kingdom 4: kept ready, not live
wait = {"_note": "v0.24.7 (DRAFT). Kingdom 4 (Yuhold) is not built yet. These three people, their v6 recipes and follower sets are ready and will be merged into npcs.json, sprites.json and followers.json (with places and halls) in v0.25. Nothing here is live.",
        "npcs": [npc(pid, d) for pid, d in WAIT.items()], "people": {pid: recipe(pid, d) for pid, d in WAIT.items()}, "followers": [follower(pid, d) for pid, d in WAIT.items()]}
save("data/gate_wait.json", wait)
# ---------- registry (docs/lore) ----------
ch = load("docs/lore/characters.json")
KN = {1: "Aldermark", 2: "Lyceria", 3: "Voltgard", 4: "Yuhold"}
GN = {g[0]: g[1] for g in G}
grp = ch["people"].setdefault("Gate roster (proposed)", [])
for pid, d in {**P, **WAIT}.items():
    upsert(grp, {"name": d["name"], "where": d["where"], "who": f"{d['role']}, age {d['age']}. Registered at the Gate under a shortened name and a new surname.", "unique": "The Gate Registrar assigned the name; guild membership is separate from Gate registration. Can travel with you as a follower.", "teaches": None,
                 "design": {"appearance": d["blurb"], "signature": "Guild weapon and colours from the Gate roster handoff", "hook": "Recurring character tied to " + GN[d["gid"]] + "."},
                 "setting": KN[d["k"]], "kingdom": KN[d["k"]], "design_status": "draft", "proposed": True, "art": {"portrait_2d": None, "sprite_2d": None, "model_3d": None, "snapshot": None}}, key="name")
for (gid, name, k, base, wlabel, leader, blurb, *_r) in G:
    upsert(ch["combat_guilds"], {"name": name, "weapon": wlabel, "base": KN[k] + " (" + base + ")", "leader": leader, "unique": blurb, "proposed": True}, key="name")
save("docs/lore/characters.json", ch, 2)
print("gate roster:", len(G), "guilds,", len(P) + len(WAIT), "people (", len(P), "live,", len(WAIT), "waiting for Yuhold )")
