#!/usr/bin/env python3
"""v0.36.19 The Swamp Guides, Kingdom 6 (Shademere), guild slice (DRAFT). Idempotent. Run AFTER tools/build_lumot.py and BEFORE tools/build_world.py.
Turns the Swamp Guides' Lodge in Lumot into a combat guild: the guild, its gaff pole (a spear), the crest deed, three proposed followers (guild membership is the only gate)
and the registry entries. Every character is proposed and every line is DRAFT until Nate reviews it. Player-facing text: conversational, no em dashes."""
import json, pathlib
R = pathlib.Path(__file__).resolve().parent.parent
def load(p): return json.loads((R / p).read_text())
def save(p, o, ind=1): (R / p).write_text(json.dumps(o, indent=ind, ensure_ascii=False) + "\n")
def upsert(lst, o, key="id"):
    for i, x in enumerate(lst):
        if x.get(key) == o[key]: lst[i] = o; return
    lst.append(o)
src = (R / "tools" / "build_anvil_plaza.py").read_text().split("# id, name, role, homeland")[0]
ns = {"__file__": str(R / "tools" / "build_anvil_plaza.py")}; exec(compile(src, "ap_head", "exec"), ns); rec, look = ns["rec"], ns["look"]

gj = load("data/guilds.json")
upsert(gj["guilds"], {"id": "swamp_guides", "name": "The Swamp Guides", "kind": "combat", "weapon": "Gaff pole", "leader": "Ramon Abiad", "base": "Lumot",
  "blurb": "Boardwalk wardens who lead travelers through the Shademere swamp and keep the gators honest. They fight with a long hooked gaff pole and a great deal of patience. DRAFT guild.",
  "join": {"gold": 140, "skills": {"melee": 4}}, "perk": {"damage": 1}, "perkText": "+1 damage while you wield the Guides' Gaff (a long reach, and the hook steadies you against a push)",
  "crest": "combat:swamp_guides", "weaponId": "guides_gaff",
  "armoryLine": "Ramon lifts a long pole from the rack by the door. \"A gaff. The hook is for pulling things away from you. The pole is for keeping them there. Do not poke the swamp. Poke what comes out of it.\"",
  "kingdom": 6})
save("data/guilds.json", gj)

wj = load("data/weapons.json")
upsert(wj["weapons"], {"id": "guides_gaff", "name": "Guides' Gaff", "family": "spear", "tier": "guild", "guild": "swamp_guides", "guildName": "The Swamp Guides", "type": "Gaff pole", "buff": "thorns",
  "color": "#6a8a4a", "blurb": "A long hooked pole of swamp-cured bamboo, worn smooth where a hundred guides have held it. It reaches well past a spear. Uses the spear drawing until it gets its own art. DRAFT.",
  "source": {"kind": "join", "ref": "swamp_guides"}})
save("data/weapons.json", wj)

cj = load("data/crest.json")
upsert(cj["deeds"], {"id": "combat:swamp_guides", "category": "combat", "name": "Boardwalk Warden", "icon": "lantern", "description": "Join the Swamp Guides in Lumot.", "when": {"type": "guild", "id": "swamp_guides"}})
cj["box"]["awards"] = [x for x in cj["box"]["awards"] if x.get("id") != "guild:swamp_guides"]
save("data/crest.json", cj)

# id, name, role, age, seed k, x, y, lines, look
P = [
 ("lagring_sapa", "Lagring Sapa", "Pole-boat guide", 29, 20, 851, 316,
  ["Lagring Sapa. I pole a boat through water you cannot see the bottom of. It is mostly faith and a very long stick.", "The swamp is quiet if you are. Most trouble is somebody splashing.", "If you want to join the Swamp Guides, Kapitan Abiad is at the lodge. Join, and I will walk with you."],
  look("female", "athletic", "braid", "none", "calm", "smile", "tunic", "staff", "none", "graceful", "scarf", "#4a7a5a", "#e8e0b0", "#1a1a14", "#8a5a38", "#14100e", "#3a2a1a")),
 ("tonio_bakawan", "Tonio Bakawan", "Gator wrangler", 41, 21, 857, 316,
  ["Tonio Bakawan. I talk to gators. They do not talk back, but they do listen, in their way.", "Armor in the skin, fire in the blood. I have seen worse. Usually at family dinners.", "Join the Swamp Guides at the lodge and I will come along. The gators will be thrilled."],
  look("male", "stocky", "short", "none", "mature", "warm", "coat", "rope", "none", "grounded", "sash", "#5a6a3a", "#d8c890", "#2a1a14", "#7a4a2e", "#a8a8a8", "#3a2a1a")),
 ("mina_dapo", "Mina Dapo", "Guild herb medic", 34, 22, 863, 316,
  ["Mina Dapo. I carry what Inay Dalisay brews, and a lot of bandage. Try not to need either.", "Boardwalk rule one: if it hisses, it is not a friend. Rule two: see rule one.", "Join the Swamp Guides and I will come along. Somebody has to carry the bandages."],
  look("female", "lean", "updo", "none", "round", "calm", "robe", "basket", "none", "grounded", "sash", "#6a8a5a", "#f0e8c0", "#2a1a14", "#8a5a38", "#14100e", "#3a2418")),
]
nj = load("data/npcs.json"); N = nj["npcs"]; sj = load("data/sprites.json")
for pid, name, role, age, k, x, y, lines, L in P:
    upsert(N, {"id": pid, "name": name, "x": x, "y": y, "cloak": L["primary"], "skin": L["skin"], "role": role, "where": "Lumot", "lines": lines, "proposed": True,
               "bio": f"{role}, a Swamp Guide from Lumot. PROPOSED character, DRAFT lines.", "likes": ["bread"], "tags": "original fantasy RPG Lumot character"})
    r = rec(pid, name, age, 36400 + k, L); r["kingdom"] = "Lumot (Shademere)"; r["variant"] = "exp1_lumot_" + pid
    sj["people"][pid] = r
save("data/npcs.json", nj); save("data/sprites.json", sj)

fj = load("data/followers.json")
def fol(id, label, hit, every, join, bname, btext, tj, tk, tl, tkl, rom, heal=None, power=None):
    d = {"id": id, "role": "combat", "roleLabel": label, "guild": "swamp_guides", "weapon": "guides_gaff", "hit": hit, "everyMs": every, "join": join,
         "advice": [{"on": "place", "place": "shademere_swamp", "text": "Boards under your feet, always. The water is for looking at."}, {"on": "night", "text": "Night swamp is just day swamp with the lamps turned down. Keep a light close."}],
         "buffName": bname, "buffText": btext, "guildNudge": "Join the Swamp Guides in Lumot first.",
         "talk": {"join": tj, "kinship": tk, "romance": rom, "later": {"any": tl, "kinship": tkl, "romance": [rom[0]]}}}
    if heal: d["heal"] = heal
    if power: d["power"] = power
    upsert(fj["followers"], d)
fol("lagring_sapa", "Pole-boat guide", 5, 1100, "Pole in hand, mind on the water. Let us go.", "Pole Vault", "a pole-boat guide at your side: she vaults in and sweeps the pole round to stun whatever charges you",
    ["You walk like you are afraid of puddles. Walk like you own the boardwalk. It helps.", "A good pole feels like an extra arm. Mine feels like an extra opinion.", "I once poled a goat across the gulf. It was rude the whole way.", "Listen for the frogs. When they stop, so should you.", "Slow is fast in a swamp.", "My mother said the water remembers everyone. I try to be memorable and polite.", "Ready when you are.", "Left side, boards are good."],
    ["You wait for me at the turns. Thank you.", "You ask before you step. Good habit.", "A friend is someone who does not splash.", "We make a decent crew, you and me."], ["Easy steps.", "Boards ahead."], ["Still with you."],
    ["I keep looking back to check you are there. Not for the swamp. For me.", "Stay in my boat. I mean any boat. Every boat.", "You make the quiet feel like company.", "I carved your name in the pole, low down where no one looks.", "If the water rises, I will carry you. I am stronger than I look.", "Whatever the swamp has, I want to meet it with you."], power={"kind": "dash", "everyMs": 15000, "stunMs": 1500})
fol("tonio_bakawan", "Gator wrangler", 6, 1300, "Gators, I understand. People, I am learning. I am in.", "Gator Whistle", "a gator wrangler at your side: his whistle cracks armored hides so your blows count",
    ["Never turn your back on a gator. Or a cousin at a wedding.", "I whistle, they pay attention. That is the whole trick.", "The armored ones just need a sharper reminder. I give them one.", "I smell like swamp. I have stopped noticing. You should too.", "A gator is patient. Be more patient.", "My nephew wants to be a wrangler. I told him to try cooking.", "Do not hover. I work better with some elbow room.", "Ready."],
    ["You do not flinch. I like that.", "Friends share the last piece of dried fish.", "You listen when I explain the gators. Most just nod.", "Good steps today."], ["Watch the water.", "Hide on that one is thick."], ["Glad you came."],
    ["I am not a talker. I talk to you anyway. That is how I know.", "Stay close. The gators like you. I like you more.", "I would face the whole swamp for a walk with you.", "You are the first thing in years that made me forget the whistle.", "Do not tell the gators. They will get jealous.", "Whatever comes, I am next to you."], power={"kind": "ping", "everyMs": 22000, "breakMs": 5000})
fol("mina_dapo", "Guild herb medic", 3, 1500, "Hold still, I have leaves. Then we go.", "Marsh Salve", "a herb medic at your side: she mends you and clears poison when you are hurt",
    ["Eat something green. I mean it.", "Swamp cuts go bad quickly. Come to me early.", "Every jar in my pack has a label. Half are correct.", "Nothing out here is cruel. It is just hungry.", "Boil the water twice. Then boil it again.", "I patch up guides and gators, though never at the same time.", "Tell me if anything stings.", "Ready when you are."],
    ["You say thank you every time. I notice.", "Good job staying calm.", "A friend sits with you while the bandage sets.", "You are easy to patch up. Hold still, I mean."], ["Breathe slowly.", "Drink some water."], ["Right behind you."],
    ["I check on you more than the job needs. I am not going to stop.", "Stay close. I sleep better when I know where you are.", "You are my favorite patient. Please be careful anyway.", "I saved the last warm tonic for you.", "When it is quiet I think of you. It is very quiet here.", "Whatever happens, I am here."], heal={"everyMs": 14000, "amount": 2}, power={"kind": "pulse", "everyMs": 20000, "amount": 8})
save("data/followers.json", fj)

ch = load("docs/lore/characters.json")
grp = ch["people"].setdefault("Shademere: Lumot (proposed)", [])
for pid, name, role, age, k, x, y, lines, L in P:
    upsert(grp, {"name": name, "where": "Lumot", "who": f"{role}, age {age}, a Swamp Guide from Lumot.", "unique": "Follows you once you join the Swamp Guides.",
      "design": {"appearance": f"{L['hairstyle'].capitalize()} hair, {L['outfit']}, {L['prop']}.", "signature": L["prop"], "hook": "A Swamp Guide of Lumot."}, "setting": "Shademere", "kingdom": "Shademere", "design_status": "draft", "proposed": True}, key="name")
save("docs/lore/characters.json", ch, 2)
print("swamp guides: 1 guild, 1 weapon, 1 deed, 3 followers")
