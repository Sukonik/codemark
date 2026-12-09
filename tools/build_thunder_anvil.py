#!/usr/bin/env python3
"""v0.25.3 The Thunder Anvil (DRAFT): Hammerdeep's hammer guild and six dwarf followers.
Idempotent. Bolverk Stonefist, Durik, Dagna, Yrsa, Gilda and Hildra already exist (v0.25.1); they gain follower entries. The hall becomes a guild hall in tools/build_world.py.
Guild followers need the membership (guildNudge), never a quest. All lore is DRAFT until Nate reviews it."""
import json, pathlib
R = pathlib.Path(__file__).resolve().parent.parent
def load(p): return json.loads((R / p).read_text())
def save(p, o, ind=1): (R / p).write_text(json.dumps(o, indent=ind, ensure_ascii=False) + "\n")
def upsert(lst, o, key="id"):
    for i, x in enumerate(lst):
        if x.get(key) == o[key]: lst[i] = o; return
    lst.append(o)
gj = load("data/guilds.json")
upsert(gj["guilds"], {"id": "thunderanvil", "name": "The Thunder Anvil", "kind": "combat", "weapon": "Warhammer", "leader": "Bolverk Stonefist", "base": "Hammerdeep",
  "blurb": "Dwarf hammer fighters of the deep. They do not duel and they do not hurry. The last blow in the room is theirs. DRAFT guild.",
  "join": {"gold": 180, "skills": {"melee": 7}}, "perk": {"damage": 1}, "perkText": "+1 damage while you wield the Thunder Anvil (every blow rings out and hurts what stands close)",
  "crest": "combat:thunderanvil", "weaponId": "thunder_anvil", "armoryLine": "Bolverk sets the Thunder Anvil on the bench between you. \"Lift it with your back, swing it with your mind. It rings when it is happy.\""})
save("data/guilds.json", gj)
wj = load("data/weapons.json")
upsert(wj["weapons"], {"id": "thunder_anvil", "name": "Thunder Anvil", "family": "hammer", "tier": "guild", "guild": "thunderanvil", "guildName": "The Thunder Anvil", "type": "Warhammer", "buff": "stun", "color": "#c8b070",
  "blurb": "A dwarf-forged warhammer that rings like thunder. Each blow splashes onto whatever stands close. DRAFT.", "source": {"kind": "join", "ref": "thunderanvil"}, "cooldown": 700, "knock": 36, "fx": {"splash": {"r": 70, "pct": 0.5}}})
for g in wj["guilds"]:
    if g["id"] == "thunderanvil": g["built"] = True
save("data/weapons.json", wj)
cj = load("data/crest.json")
upsert(cj["deeds"], {"id": "combat:thunderanvil", "category": "combat", "name": "Thunder Anvil Fighter", "icon": "hammer", "description": "Join the Thunder Anvil in Hammerdeep.", "when": {"type": "guild", "id": "thunderanvil"}})
save("data/crest.json", cj)
fj = load("data/followers.json"); F = fj["followers"]
def talk(j, k, r, a, lk, lr): return {"join": j, "kinship": k, "romance": r, "later": {"any": a, "kinship": lk, "romance": lr}}
NUDGE = "Join the Thunder Anvil at the hall in Hammerdeep, and I will walk with you. "
FOL = [
 {"id": "bolverk_stonefist", "role": "combat", "roleLabel": "Thunder Anvil guild head", "guild": "thunderanvil", "weapon": "thunder_anvil", "hit": 7, "everyMs": 1500,
  "join": "A hammer has one opinion. I have a few more. Come, I will share them.",
  "advice": [{"on": "place", "place": "hammerdeep", "text": "The deep is loud when you listen and quiet when you do not. Listen."}, {"on": "night", "text": "Night above is a rumor down here. Up top, keep a lantern."}],
  "buffName": "Thunder Anvil", "buffText": "a dwarf hammer-lord at your side: slow, ringing blows that hurt everything close", "guildNudge": NUDGE + "Bring your back. The hammer is heavy.",
  "talk": talk(["The hammer rings when it lands. Everyone looks. That is the whole trick.", "A good swing is two parts breath and one part patience.", "I have never won a duel. I have ended several. It is a different sport.", "My beard is braided with six iron rings. Each one is a promise I kept.", "Do not rush a dwarf. We arrive. That is enough.", "The anvil is older than the hall. The hall is older than the king. Nobody mentions it.", "I hum low when I swing. It helps the hammer find its mark.", "If you must lift something heavy, bend your knees. If you must carry me, do not."],
   ["You listen to the rock. That is rarer than courage.", "Friend. In the deep it means: I will carry your share of the weight.", "Come, I will show you where the thunder is born. It is only a very large hole.", "You swing with your whole body. Good. Do not let anyone teach that out of you."],
   ["I am a slow man. I decided about you quickly. That is suspicious, and also true.", "Stand by the forge with me. The light is kind to us both.", "If I go quiet, it is not anger. It is the sound of a very large heart being careful.", "I have a ring left in my beard. I have been saving it. I think I know why.", "Stay for the evening forge. I will not say anything. It will be beautiful.", "The hall rings when I am happy. It has been ringing all week."],
   ["Steady.", "Breathe."], ["Friend. The hall rings for you."], ["The ring is yours."])},
 {"id": "durik_deepstone", "role": "combat", "roleLabel": "Miner prince", "guild": "thunderanvil", "weapon": "axe", "hit": 5, "everyMs": 1200,
  "join": "I smell good ore on you. Come on, the best seams are the loud ones.",
  "advice": [{"on": "place", "place": "hammerdeep", "text": "Iron to the left, copper to the right, and someone's lunch straight ahead. Follow the lunch."}, {"on": "night", "text": "A miner never minds the night. I mind that I cannot see the sun."}],
  "buffName": "Miner's Nose", "buffText": "a miner prince at your side: quick pick strikes and an uncanny nose for ore", "guildNudge": NUDGE + "I hit rock better than people, but I am learning.",
  "talk": talk(["A pick is an extension of my arm. I would like to say the nose is, too.", "I can smell ore through stone. Right now: iron, a little copper, and lunch.", "My father is the king. I am the prince. We both mine, and we both talk about it.", "Never hit a vein you cannot name. It will hit back.", "I whistle when the rock is kind. It has been very kind lately.", "Dwarves are not short. Doors are tall. Please be clear on this.", "I keep a lump of raw gold in my pocket. It is not valuable. It is mine.", "Bring a lantern. Bring two. Bring a third for the one you will drop."],
   ["You do not pretend to know ore. That is the first rule.", "Friend. We split the haul, the work and the blame.", "I will show you how to listen to a wall. It talks if you let it.", "You are almost a dwarf. You just need a bigger appetite."],
   ["I dug a long way down and found something better than gold. That is you. I am embarrassed to say it.", "Walk with me past the quiet seams. I want to show you where I think.", "If I whistle, I am happy. If I stop, I am listening for you.", "I polished a stone for you. It is not a gem. It is a very good rock.", "Stay for supper. Yrsa baked. She made too much on purpose.", "You made the tunnel feel like a home. Keep doing that."],
   ["Lunch.", "Lantern."], ["Friend. Ore sharing is for life."], ["The good rock is yours."])},
 {"id": "dagna_flintvein", "role": "advice", "roleLabel": "Lens grinder, dark-place advice", "join": "Dark places need good eyes. Mine are very good. Lead on.",
  "advice": [{"on": "night", "text": "Night is the same as a cave. Hold the lantern low and look at the floor first."}, {"on": "place", "place": "hammerdeep", "text": "The deep lake is warm. It is not for drinking. It is for staring at, and I do."}],
  "buffName": "Flintvein Lens", "buffText": "a lens grinder's eye: she spots what hides in the dark and warns you of it",
  "talk": talk(["I grind lenses for miners with poor sight. It is a quiet trade until someone breaks a pair.", "A lens is a promise that the world is exactly where you left it.", "I wear three lenses at once. It is not fashion, it is anxiety.", "Do not hand me a map that says my eyes are wrong. They are right. The map is old.", "Glass from the Barren Reach is the clearest. I would love to meet Rosa.", "Dark is not an absence. It is a different kind of quiet.", "I polish while I walk. It keeps my hands honest.", "Tell me what you see. I will tell you what you missed."],
   ["You squint. That means you try. I like that.", "Friend. I will grind you a pair that fits. It is my only gift.", "I will teach you to read a dark corridor. Start with the floor.", "You look closely at things. Most people just look."],
   ["I see you very clearly. That is a problem I am glad to have.", "Take my lens. Look. See? That is how I see you.", "If I look at you for too long, it is only focus. Mostly.", "I ground a lens for you. It is not for sight. It is so you remember me.", "Stay by the lamp. Everything is lovelier at the right focus.", "You are the first thing I have seen in years that did not need polishing."],
   ["Focus.", "Look low."], ["Friend. Clear as a lens."], ["In focus."])},
 {"id": "yrsa_flintbraid", "role": "medic", "roleLabel": "Retired baker and healer", "heal": {"everyMs": 12000, "amount": 3},
  "join": "I still bake at four in the morning out of spite. Walk with me, I will bring bread.",
  "advice": [{"on": "place", "place": "hammerdeep", "text": "The oven warms itself off Yuhold's forges. It is cheating. Everything good is."}, {"on": "night", "text": "Tired bread forgives. So do tired people. Rest."}],
  "buffName": "Warm Bread", "buffText": "a baker's care: she patches you up now and then with warm bread and honey",
  "talk": talk(["Never knead angry. Knead tired. Tired bread forgives.", "I retired from the bakery. The bakery did not retire from me.", "A loaf is a very slow promise. It keeps for a day, and the day matters.", "I braid my hair to keep it out of the dough. Then I braid the dough. Dwarves.", "Borin loves my seeded loaf. He says it is for the realm. It is for him.", "Bring a coat. The deep is warm, but the heart is not always.", "A little salt, a little patience, a little spite. That is bread.", "I always carry one spare roll. For you, or for the next stranger."],
   ["You eat slowly. Good. That means you taste it.", "Friend. There is always a roll for friends.", "I will teach you to knead. It is mostly forgiveness.", "You say thank you to the baker. I will remember that."],
   ["I have baked for a hundred. I have never baked for someone I could not stop thinking about.", "Sit by the oven. It is warm, and so am I.", "If my hands shake, it is flour. Mostly.", "I baked a loaf in the shape of a heart. It came out lumpy. It is perfect.", "Stay. The oven is on and the night is long.", "Come home. There is bread. There is always bread. And me."],
   ["Warm bread.", "Sit."], ["Friend. Always a roll."], ["Home is warm."])},
 {"id": "gilda_deepstone", "role": "advice", "roleLabel": "Gem cutter, treasure advice", "join": "A good gem is patience made visible. Come, I will show you.",
  "advice": [{"on": "place", "place": "hammerdeep", "text": "A stone has a grain, like wood. Strike with it, never across, or it shatters."}, {"on": "night", "text": "Gems look best in lamplight. Bring a lamp to anything that sparkles."}],
  "buffName": "Cutter's Eye", "buffText": "a gem cutter's eye: she spots treasure and warns you when something is not what it seems",
  "talk": talk(["I cut the stones in a crown once. I will not say which. Please do not ask.", "A gem is a mistake that took a very long time to get right.", "I keep a bowl of rejected rubies. They were not rejected. They were just humble.", "The little saws never sleep. I do, but only a bit.", "A diamond is only cold carbon. A good cutter makes it brave.", "Never trust a stone that looks perfect. Trust one that looks honest.", "I wear no jewelry. The shop is enough.", "Hold it to the light. Wait. There, see? It woke up."],
   ["You look at the stone, not the price. That is the right habit.", "Friend. I will cut you a small one. Not for sale.", "I will show you how to find a flaw before it finds you.", "You have a very quiet kind of sparkle."],
   ["I cut stones for kings. I would rather cut one for you.", "Stand in the light. There. Even the stones are jealous.", "If my hands are steady, it is training. If they shake, it is you.", "I made you a ring. It is small and not perfect. I think that is the right kind.", "Stay while it cools. The best things cannot be hurried.", "I found the brightest thing I have ever seen. It was not in the mine."],
   ["Light.", "Careful."], ["Friend. It sparkles."], ["Still sparkling."])},
 {"id": "hildra_deepstone", "role": "advice", "roleLabel": "Tunnel keeper, route advice", "join": "I know every passage under the seven kingdoms. Please do not ask me to draw them.",
  "advice": [{"on": "place", "place": "hammerdeep", "text": "A tunnel is a conversation the rock agreed to have. Do not interrupt it."}, {"on": "night", "text": "Night above is day below. Travel the tunnels when the sky is dark."}, {"on": "place", "place": "yuhold", "text": "The stair has a hidden landing at the bend. The dwarves use it. The humans fall off it."}],
  "buffName": "Tunnel Keeper", "buffText": "a tunnel keeper's memory: she knows the way and warns you of dead ends",
  "talk": talk(["I know every passage. I keep the minutes of what the rock says.", "The wall has enough maps. I do not need another.", "A tunnel remembers every foot that crossed it. I try to be a polite foot.", "I am the king's cousin. I have the keys. I would rather have the quiet.", "When a tunnel hums, stop. When it sings, run.", "Never tell a miner the way is clear. They will dig around it out of spite.", "I count my steps. Four hundred and ten from the plaza to the lake.", "A map is a very sure guess. I prefer to be sure."],
   ["You follow the quiet lines. You will do well here.", "Friend. I will mark your name on the wall. Politely.", "I will show you the hidden landing. Do not tell the humans.", "You ask for the route and not the shortcut. Good habit."],
   ["I am a keeper of stone. You, I think, are the thing it keeps its warmth for.", "Walk with me down the long passage. I will not count.", "If I stop at a corner, it is not a trap. It is shyness.", "I mapped a tunnel to you. It does not appear on any chart.", "Stay for the quiet. It is the loudest thing I have ever said.", "Come home. I will leave a lamp on in every passage."],
   ["Quiet.", "Left."], ["Friend. Your name is on the wall."], ["The lamps stay lit."])},
]
for f in FOL: upsert(F, f)
save("data/followers.json", fj)
ch = load("docs/lore/characters.json")
for g in ch["combat_guilds"]:
    if g["name"] == "The Thunder Anvil": g["built"] = True
save("docs/lore/characters.json", ch, 2)
print("ok thunder anvil")
