#!/usr/bin/env python3
"""v0.25.2 The Sandglass Guild (DRAFT): the Barren Reach's own combat guild and six desert followers.
Idempotent. Writes data/guilds.json, weapons.json, crest.json, npcs.json, sprites.json, followers.json and docs/lore/characters.json.
The hall is placed in tools/build_world.py. Zeyna Kessar is a new proposed character; Darius Kane, Tobias Penhallow, Samira Vale, Ama Owusu and
Rosa Lindqvist already exist and only gain follower entries. Guild followers need the membership (the guildNudge pattern), never a quest. All lore is DRAFT until Nate reviews it."""
import json, pathlib
R = pathlib.Path(__file__).resolve().parent.parent
def load(p): return json.loads((R / p).read_text())
def save(p, o, ind=1): (R / p).write_text(json.dumps(o, indent=ind, ensure_ascii=False) + "\n")
def upsert(lst, o, key="id"):
    for i, x in enumerate(lst):
        if x.get(key) == o[key]: lst[i] = o; return
    lst.append(o)

# ---- the guild, its weapon, its badge ----
gj = load("data/guilds.json")
upsert(gj["guilds"], {"id": "sandglass", "name": "The Sandglass Guild", "kind": "combat", "weapon": "Glass scimitar", "leader": "Zeyna Kessar", "base": "Barren Reach",
  "blurb": "Caravan wardens and dune scouts. They fight with glass-edged scimitars, read the wind like a ledger and never waste a drop of water. DRAFT guild.",
  "join": {"gold": 160, "skills": {"melee": 6}}, "perk": {"damage": 1}, "perkText": "+1 damage while you wield the Duneglass Scimitar (its cuts throw sand and slow the target)",
  "crest": "combat:sandglass", "weaponId": "dune_scimitar", "armoryLine": "Zeyna slides the Duneglass Scimitar across the counter. \"Rosa blew the glass. I sharpened it. Do not lose it in the sand.\"", "kingdom": 3})
save("data/guilds.json", gj)
wj = load("data/weapons.json")
upsert(wj["weapons"], {"id": "dune_scimitar", "name": "Duneglass Scimitar", "family": "sword", "tier": "guild", "guild": "sandglass", "guildName": "The Sandglass Guild", "type": "Glass scimitar", "buff": "luck", "color": "#7ad8d0",
  "blurb": "A curved blade of dune glass, light and quick. Every cut throws a spray of sand that slows what you hit. DRAFT.", "source": {"kind": "join", "ref": "sandglass"}, "cooldown": 560, "knock": 20, "fx": {"slow": {"secs": 2.5}}})
save("data/weapons.json", wj)
cj = load("data/crest.json")
upsert(cj["deeds"], {"id": "combat:sandglass", "category": "combat", "name": "Sandglass Guild Fighter", "icon": "sword", "description": "Join the Sandglass Guild in the Barren Reach.", "when": {"type": "guild", "id": "sandglass"}})
save("data/crest.json", cj)

# ---- Zeyna Kessar: a new proposed character, with a v6 paper-cut design ----
def rec(pid, name, age, seed, L):
    return {"version": 6, "category": "npc", "variant": "exp1_sandglass_" + pid, "name": name, "seed": seed, "species": "human", **L, "border": True,
            "preset": {"preset_name": "game_" + pid, "canvas_size": "48x48", "perspective": "Top-Down 3/4", "head_to_body_ratio": "1:4", "outline_style": "Selective Colored (Sel-Out)", "palette_max_colors": 20, "shading_technique": "Soft Hue-Shifted",
                       "primary_silhouette_hook": f"{L['hairstyle']} hair, {L['headwear']}, {L['outfit']} with {L['flow']}", "animation_frames": {"idle": 4, "walk": 6, "action": 5}, "release_scope": "expansion", "evolves_from": None, "has_inferred_details": True},
            "age": age, "age_group": "Working adult", "age_inferred": True, "kingdom": "Barren Reach"}
ZL = dict(gender="female", body="athletic", hairstyle="braid", headwear="headwrap", face="angular", expression="confident", outfit="leather", prop="sword", asymmetry="slung pouch", pose="contrapposto", flow="scarf",
          primary="#c8873a", accent="#6ad0c8", shade="#4a3018", skin="#a8744a", hair="#1e1410", iris="#3a6a5a")
nj = load("data/npcs.json"); N = nj["npcs"]; sj = load("data/sprites.json")
upsert(N, {"id": "zeyna_kessar", "name": "Zeyna Kessar", "x": 191, "y": 468, "cloak": ZL["primary"], "skin": ZL["skin"], "role": "Guild Leader of the Sandglass Guild", "where": "The Sandglass Guild Hall, Barren Reach",
  "lines": ["Zeyna Kessar, Sandglass Guild. We guard caravans, we scout dunes and we do not argue with the weather.", "Sign here, drink first. Nobody joins the Sandglass thirsty.", "Rosa blows the glass, I cut with it. If it breaks, it was the sand's idea."],
  "bio": "A former caravan warden who now leads the Barren Reach's own guild. Braided black hair under a copper headwrap, a sun-browned athletic build, a curved glass blade and a scarf the color of the sea she has never seen. DRAFT, proposed.",
  "likes": ["bread"], "proposed": True, "tags": "original fantasy RPG Barren Reach character, proposed"})
sj["people"]["zeyna_kessar"] = rec("zeyna_kessar", "Zeyna Kessar", 33, 26100, ZL)
save("data/npcs.json", nj); save("data/sprites.json", sj)

# ---- followers: six, each with the full talk set ----
fj = load("data/followers.json"); F = fj["followers"]
def talk(join, kin, rom, any_, lk, lr): return {"join": join, "kinship": kin, "romance": rom, "later": {"any": any_, "kinship": lk, "romance": lr}}
NUDGE = "Join the Sandglass Guild at the hall in the Barren Reach, and I will walk with you. "
FOL = [
 {"id": "zeyna_kessar", "role": "combat", "roleLabel": "Sandglass Guild leader", "guild": "sandglass", "weapon": "dune_scimitar", "hit": 6, "everyMs": 1100,
  "join": "The Sandglass keeps a long count. I will keep yours too.",
  "advice": [{"on": "place", "place": "barren_reach", "text": "Drink before you are thirsty. By then the dunes already have a head start."}, {"on": "night", "text": "Night in the dunes is the honest hour. Everything cools and tells the truth."}],
  "buffName": "Sandglass Scimitar", "buffText": "a desert warden at your side: quick glass cuts that throw sand and slow what you strike", "guildNudge": NUDGE + "Bring a full canteen.",
  "talk": talk(["Count your water twice. Count your friends once. They do not run out the same way.", "The scimitar is glass-edged. It is lighter than it looks and meaner than it should be.", "I was a caravan warden before I led the guild. Wardens notice who is tired. Leaders notice who will not say so.", "Heat tells you who is lying. They stop moving first.", "Do not name a dune. It will take it personally.", "I keep a little hourglass in my pocket. Not for the time. To remember that time is sand.", "Rosa made the glass. I made it mine. That is how a team works.", "Stay in my shade when you can. I like having someone I can keep an eye on."],
   ["You carry yourself like someone who has crossed something hard. I respect that.", "Friend. In the desert that is a heavier word than it sounds.", "Share my canteen. That is not generosity. It is a contract of trust.", "I will teach you to read a dune by its shadow."],
   ["I did not plan for you. The desert is very good at plans going wrong.", "You make a long road feel short. That is dangerous out here.", "Stay beside me tonight. The stars do their best work with company.", "I have been alone with the dunes a long time. They never once asked me to stay. You did.", "If I look at you too long, it is only because you are the one thing here that does not shimmer away.", "Walk me home. Wherever that is now."],
   ["The wind is kind today.", "Keep your head covered."], ["Friend. I said it once. I have meant it every day since."], ["You are my favorite landmark."])},
 {"id": "darius_kane", "role": "combat", "roleLabel": "Exiled knight", "guild": "sandglass", "weapon": "sword", "hit": 6, "everyMs": 1300,
  "join": "I walk alone. Today I walk near you. Do not make it a habit. (Make it a habit.)",
  "advice": [{"on": "place", "place": "barren_reach", "text": "Keep to the shade at midday and the high ground at dusk. That is most of what exile taught me."}, {"on": "night", "text": "I sleep light. It is not fear. It is manners to whoever might come by."}],
  "buffName": "Ash Exile", "buffText": "a quiet knight who knows the desert: steady, sparing strikes and no wasted motion", "guildNudge": NUDGE + "I owe the guild a favor. It will do for an introduction.",
  "talk": talk(["I used to have a title. The sand does not read titles.", "My sword is clean because I clean it. That is the only thing about me that is simple.", "Do not ask why I left. Ask me again in a year. I might have a better answer.", "The camp is lonely. That is the point of it. The point is also a little sad.", "A knight guards what he is told to. An exile guards what he chooses.", "I have a rust-red scarf. It used to be a different color. So did I.", "Ama brings me water without comment. That is the kindest thing anyone does here.", "Do not feel you must fill the quiet. It is good quiet."],
   ["You do not push. I did not know I missed that.", "Friend. It has been a long time since I used the word and had somewhere to put it.", "If I speak little, it is the habit, not the company. Stay.", "I will show you how to find water by the way the birds fly. It is the one thing I am proud of."],
   ["I should say something fine. I have only the plain thing. I am glad you came back.", "You make the camp feel less like a hiding place. I did not think it could.", "If I stay near you, it is not duty. It stopped being duty a while ago.", "I was exiled for something I would do again. I was not prepared to be forgiven for it by you.", "Sit by the coals. I will keep the quiet and you keep the stories.", "I will not promise forever. I will promise tomorrow, and then keep promising it."],
   ["Shade.", "Quietly."], ["Friend. I say it more easily now."], ["I would not trade this exile."])},
 {"id": "tobias_penhallow", "role": "combat", "roleLabel": "Dune Riders marshal", "guild": "sandglass", "weapon": "spear", "hit": 4, "everyMs": 1000,
  "join": "I time races for a living. Let us see how long this one lasts. Hah!",
  "advice": [{"on": "place", "place": "barren_reach", "text": "The Oasis Dash has a shortcut behind the glass crags. It is not a shortcut. It is a lesson."}, {"on": "night", "text": "Never race at night. Horses are sensible. Riders are the problem."}],
  "buffName": "Rider's Pace", "buffText": "a quick-footed marshal at your side: fast jabs and a cheerful running commentary", "guildNudge": NUDGE + "Sandglass wardens tip well and race badly. I like both.",
  "talk": talk(["I carry a pocket watch and a piece of chalk. Between them I am a government.", "A Penhallow who would rather time a race than win one. My family has questions.", "Hal is my brother. He rides straight. I ride wherever the dirt is better.", "The goggles are brass. They are for the sand, mostly. Also for looking dramatic.", "Never trust a horse that agrees with you. Trust one that argues.", "I chalk every best time on the board. Somebody should remember who was fast.", "I run, I jab, I narrate. Do not tell the guild I narrate.", "The dunes are a very long straight. I think they are showing off."],
   ["You keep pace. That is rarer than you would think.", "Friend. It beats rival by a day's ride.", "I will teach you to read a track by what the hooves left behind. It is mostly gossip.", "If I win, I tell you. If you win, I tell everybody. That is friendship."],
   ["You make the finish line feel like a place I want to arrive at. Odd. Pleasant.", "I stopped timing the day the moment you stood close. I have no idea what hour it is.", "Race me home. The loser buys the cider.", "I am wry for a living. I will drop it now. I am very fond of you.", "Stay for the sunset. I will chalk it on the board and nobody will ever read it but us.", "A Penhallow always arrives. I am glad it was here."],
   ["Ready? Go.", "Chalk it up."], ["Friend. Chalked on the board."], ["I would stop every clock for you."])},
 {"id": "samira_vale", "role": "advice", "roleLabel": "East Gate sentry, scout", "guild": "sandglass", "join": "The gate is quiet, and I am not needed at it. Lead the way.",
  "advice": [{"on": "place", "place": "barren_reach", "text": "Water is a number. Keep an eye on it the way a sentry keeps an eye on a gate."}, {"on": "night", "text": "Night is cool and the wind comes from the east. Anything on the wind is worth a second look."}, {"on": "place", "place": "yuhold", "text": "The stair is warm and long. Take a drink at the top, not the bottom."}],
  "buffName": "Sentry's Eye", "buffText": "a sentry's watch: she spots trouble on the wind and warns you of it first", "guildNudge": NUDGE + "The gate can spare me. I think.",
  "talk": talk(["I count what comes through the East Gate. It is a small number and I know all of them.", "A spear is a long way of saying stay back politely.", "I wear my armor lighter than the book says. I walk a lot, and the book was written by people who rode.", "The sand shifts. The gate does not. That is why I like it.", "Twenty kills opens the gate. I do not ask for more than that. A sentry should be fair.", "I check every traveler's canteen. It is nosy. It has saved three people this year.", "I hum when nobody is on the road. Somebody always is.", "I would like to see Yuhold. The stair is meant to be very long. I like long things."],
   ["You say good morning to the sentry. Most do not.", "Friend. The gate is a good place for those.", "I will walk the long road with you. I keep a good pace.", "Tell me what you see. I will tell you what it means."],
   ["I do not leave my post. I would for you. That worries me. In a good way.", "Walk by me. I will watch the road and you watch me watch it.", "You make the gate feel like a door and not a wall.", "I stood at the gate and thought of you and missed three travelers. Do not tell Ragnar.", "Stay. I will keep the lantern lit.", "I count everything. I lost count the day you came by. I did not mind."],
   ["Steady.", "Eyes up."], ["Friend. The gate remembers."], ["The lantern is lit."])},
 {"id": "ama_owusu", "role": "medic", "roleLabel": "Oasis keeper and healer", "heal": {"everyMs": 12000, "amount": 3},
  "join": "The oasis will manage without me for a while. Come, drink, and walk.",
  "advice": [{"on": "place", "place": "barren_reach", "text": "The water belongs to whoever is thirsty. Remember that when you carry it."}, {"on": "night", "text": "Sleep before you are tired. Nights are cool and the dunes are patient."}],
  "buffName": "Oasis Water", "buffText": "a steward of the great oasis: she patches you up now and then with cool clean water",
  "talk": talk(["Cool water in a clay jar. It is the oldest kindness there is.", "I am a viscountess. I mostly pour drinks. It suits me better than the title.", "Darius will not take a glass. He takes a jar and leaves before I notice. I notice.", "The pond has a secret. It is a very good one. I keep it the way I keep the water.", "The inn is open to anyone. The shade is free. The soup is not, but it is cheap.", "I do not mind the heat. I mind the dust in my good clay.", "Nobody is turned away from the shade. That is the only rule I made.", "Tell me when you are tired. People forget to say it."],
   ["You ask about the water. Most only drink it. Thank you.", "Friend. Always a place at the long table.", "I will bring a jar wherever we go. It is habit and it is love.", "Rest when I say rest. I am usually right about it."],
   ["You are the first traveler who stayed after the drink. I noticed. Ahem.", "Sit by the pond with me. Nothing needs saying.", "If I fuss, it is because I like having you to fuss over.", "I have been the keeper of a place for so long. You make me want to be the keeper of someone.", "Stay for the cool of the evening. The stars are a free luxury.", "Come home. The shade is yours, and so, if you like, am I."],
   ["Drink.", "Rest."], ["Friend. Always a seat."], ["The shade is yours."])},
 {"id": "rosa_lindqvist", "role": "advice", "roleLabel": "Glassblower, craft advice",
  "join": "The furnace can keep itself for a day. I would love to see where the sand comes from.",
  "advice": [{"on": "place", "place": "barren_reach", "text": "Dune glass catches the sun. Hold a piece up and you can find water by where the light bends."}, {"on": "night", "text": "Glass is best blown at dusk. The heat is honest and the light is soft."}, {"on": "place", "place": "yuhold", "text": "The Yuhold forges run hotter than mine. I would give an arm to see their glass. Not literally."}],
  "buffName": "Glassblower's Eye", "buffText": "a glassblower's eye: she spots good sand, clear glass and the best light to work in",
  "talk": talk(["Sand becomes glass if you are patient and hot enough. I am working on the patient part.", "I blow glass from the dunes. The dunes do not mind. The dunes have a lot.", "I keep a few pieces I will not sell. They are the ones that came out wrong, and so, perfect.", "A lamp in glass is just a flame that learned manners.", "Zeyna cuts with my glass. I try not to wince.", "The furnace never goes cold. It also never goes quiet. I like both.", "There is a trick to a clear bottle. The trick is mostly not breathing wrong.", "If it cracks, it was telling you something. Listen."],
   ["You hold a piece up to the light. That is the right instinct.", "Friend. I make a good present. I will make you one.", "I will teach you how to read a flaw. Most people want to hide them.", "Glass is just a very patient liquid. So are good friends."],
   ["You make the furnace look cold. That is not a small thing.", "I made you something small and clear. Keep it where the light can find it.", "Stay while the glass cools. It cannot be hurried. Neither can I.", "I have blown ten thousand bottles. Not one of them was as lovely as the way you laugh.", "If I go quiet, it is because I am holding very still. Something fragile is very close.", "Walk with me to the dunes. I want to show you where the glass begins."],
   ["Hold it to the light.", "Careful. It is warm."], ["Friend. Clear as glass."], ["Still holding very still."])},
]
for f in FOL:
    f = dict(f); f.setdefault("buffText", ""); upsert(F, f)
save("data/followers.json", fj)

# ---- registry (docs) ----
ch = load("docs/lore/characters.json")
grp = ch["people"].setdefault("Barren Reach (proposed)", [])
upsert(grp, {"name": "Zeyna Kessar", "where": "The Sandglass Guild Hall, Barren Reach", "who": "Guild Leader of the Sandglass Guild, age 33. A former caravan warden. Can travel with you as a follower.", "unique": "Leads the Barren Reach's own combat guild and cuts with Rosa Lindqvist's glass.", "teaches": None,
  "design": {"appearance": "Braided black hair under a copper headwrap, sun-browned athletic build, leather with a slung pouch, a curved glass blade and a scarf the color of the sea she has never seen.", "signature": "A pocket hourglass", "hook": "A warden who never wastes water or words."},
  "setting": "Barren Reach", "kingdom": None, "design_status": "draft", "proposed": True}, key="name")
cg = ch["combat_guilds"]
upsert(cg, {"name": "The Sandglass Guild", "weapon": "Glass scimitar", "base": "Barren Reach", "leader": "Zeyna Kessar", "unique": "Caravan wardens and dune scouts with glass-edged scimitars. The Reach's own guild.", "proposed": True}, key="name")
save("docs/lore/characters.json", ch, 2)
print("ok sandglass")
