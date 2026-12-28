#!/usr/bin/env python3
"""v0.46.8 Kingdom 9: the Kunai Guild (DRAFT). Run AFTER build_k9_manors.py. Idempotent on a fresh data checkout.
Fourteen guild members (our own characters, V9 art): Tsu Yakushi and eight others live in Kagemori; five travel and stay in towns of other kingdoms. All can join your party (no quest gates).
Bring a guild member to Tsu for the unique Storm Kunai (bow reach, stun and a shock arc). Guild followers gift kunai, stronger the closer you are.
A notice board at the Guild Hall always says where every member is. Names, lines and numbers are DRAFT. Player text: no em dashes."""
import json, pathlib, copy, math, random
R = pathlib.Path(__file__).resolve().parent.parent
load = lambda p: json.loads((R / p).read_text()); save = lambda p, o, ind=1: (R / p).write_text(json.dumps(o, indent=ind, ensure_ascii=False) + "\n")
def upsert(lst, o, key="id"):
    for i, x in enumerate(lst):
        if x.get(key) == o[key]: lst[i] = o; return
    lst.append(o)
rng = random.Random(9061)
WJ = load("data/world.json"); PJ = load("data/platinum.json"); NJ = load("data/npcs.json"); SP = load("data/sprites.json"); FJ = load("data/followers.json"); WP = load("data/weapons.json"); CJ = load("docs/lore/characters.json")
rows = WJ["rows"]; NPC = {n["id"]: n for n in NJ["npcs"]}
VR = PJ["jungle"]["village"]; VR = VR if isinstance(VR, list) else VR["rect"]
# id, name, gender, age, role, outfit, look overrides, where (town), stays, home ('village' or town place id)
MEM = [
 ("tsu_yakushi", "Tsu Yakushi", None, None, "Master healer and martial artist; head of the Kunai Guild", None, None, "Kagemori, Kingdom 9", "Upstairs at the Kunai Guild Hall", "village"),
 ("sake_daien", "Sake Daien", "male", 26, "The Grand Flame: fire-style ninja, proud, brooding and fiercely loyal", "inkcoat", {"hairstyle": "swept", "hair": "#101016", "face": "angular", "expression": "calm", "body": "lean", "primary": "#26264a", "accent": "#c83a2a"}, "Kagemori, Kingdom 9", "A cabin at the far end of the Training Yard", "village"),
 ("roc_daitoshi", "Roc Daitoshi", "male", 27, "The Great Fighter: taijutsu master, relentless and cheerful, black bowl cut and a green training suit", "casual_sporty", {"hairstyle": "bowl", "hair": "#0e0e12", "face": "angular", "expression": "smile", "body": "athletic", "primary": "#2f8a3a", "accent": "#e08a2a"}, "Kagemori, Kingdom 9", "The Training Yard barracks", "village"),
 ("ina_shinyu", "Ina Shinyu", "female", 25, "The Mind Healer: blonde ponytail, dark purple, empath and mind-reader", "casual_sporty", {"hairstyle": "ponytail", "hair": "#e8d078", "face": "soft", "expression": "confident", "body": "lean", "primary": "#3a1f5a", "accent": "#8a5aa8"}, "Kagemori, Kingdom 9", "A cottage garden behind the Elder's House", "village"),
 ("ten_nigeki", "Ten Nigeki", "female", 22, "The Double Hit: cute, sharp young weapons master in a neat uniform, two raised buns", "formal_scholar", {"hairstyle": "buns", "hair": "#3a2418", "face": "soft", "expression": "smile", "body": "lean", "primary": "#c8503a", "accent": "#f4ecd8"}, "Kagemori, Kingdom 9", "The forge workshop beside the Guild Hall", "village"),
 ("shi_mushio", "Shi Mushio", "male", 28, "The Bug Lord: spiky black hair, sunglasses, a large jacket, a beetle keeper and tracker", "coat", {"hairstyle": "spiky", "hair": "#0e0e14", "headwear": "shades", "face": "angular", "expression": "calm", "body": "broad", "primary": "#5a5a3a", "accent": "#c8b078"}, "Kagemori, Kingdom 9", "A hut at the forest edge, south of the village", "village"),
 ("elder_mori", "Elder Mori", "male", 71, "Elder of Kagemori and keeper of the Guild's old stories", "coat", None, "Kagemori, Kingdom 9", "The Elder's House", "village"),
 ("zumi_moriya", "Zumi Moriya", "female", 33, "Keeper of the Shadowleaf Tea House and granddaughter of Elder Mori", "apron", None, "Kagemori, Kingdom 9", "The rooms behind the Shadowleaf Tea House", "village"),
 ("zen_moriya", "Zen Moriya", "male", 28, "Trainer of the Training Yard and grandson of Elder Mori", "tunic", None, "Kagemori, Kingdom 9", "The Training Yard barracks", "village"),
 ("nar_kazama", "Nar Kazama", "male", 22, "Loud, loyal wandering ninja with spiky blond hair who never stops eating", "ranger", {"hairstyle": "spiky", "hair": "#e8b030", "face": "angular", "expression": "smile", "body": "athletic", "primary": "#e07a2a", "accent": "#2a3a5a"}, "Emberwell, Kingdom 1", "A bed at the Lamplit Cup inn", "emberwell"),
 ("ka_raiden", "Ka Raiden", "male", 33, "Lightning ninja and one-eyed scout, older, grey spiky hair, navy and green, always a little late", "ranger", {"hairstyle": "spiky", "hair": "#b4b8c4", "headwear": "eyepatch", "face": "mature", "expression": "calm", "body": "tall", "primary": "#1f2f5a", "accent": "#2f8a4a"}, "Saltby, the frontier", "A rented loft over the Saltby market", "saltby"),
 ("kuri_seiren", "Kuri Seiren", "female", 34, "The Pure Lotus: illusionist and patient teacher, black hair, an old friend of Tsu", "robe", {"hairstyle": "waves", "hair": "#14101a", "face": "mature", "expression": "calm", "body": "lean", "primary": "#7a2a4a", "accent": "#e8d8b8"}, "Lyceria, Kingdom 2", "A guest room at a Lyceria academy", "lyceria"),
 ("shiko_kageshi", "Shiko Kageshi", "male", 29, "The Shadow Master: serious, skinny strategist with a spiky black ponytail", "ranger", {"hairstyle": "spikytail", "hair": "#101014", "face": "angular", "expression": "calm", "body": "lean", "primary": "#34443a", "accent": "#c8c0a0"}, "Kingsreach, Kingdom 3", "A bench in the Guildrow garden", "kingsreach"),
 ("tem_ogi", "Tem Ogi", "female", 29, "The Fan: blonde wind fan fighter with a smirk and a merchant's sense of timing", "ranger", {"hairstyle": "ponytail", "hair": "#e0c870", "face": "angular", "expression": "confident", "body": "tall", "primary": "#4a9aa8", "accent": "#f4ecd8"}, "Nanhai, Kingdom 8", "A harbor-side inn in Nanhai", "nanhai")]
# follower spec: label, hit, everyMs, perk, perk text, intro, kin, rom, later
FS = {
 "tsu_yakushi": ("Master healer and kunai thrower", 6, 800, {"defense": 2, "luckPct": 2}, "takes 2 less damage and brings a little luck. She notices a wound before you do.", "Tsu Yakushi. Healer, teacher and the reason the Guild has any manners. Let me come along. You are going to need someone who can fix you.", "You do not pretend you are not hurt. I like patients who tell the truth.", "I have healed hundreds of hearts and mended none of my own. You are making it difficult to stay professional.", "Breathe in. Breathe out. Good. Now stop wincing. That was the lesson."),
 "sake_daien": ("Grand Flame ninja", 6, 800, {"rangedDmg": 1, "meleeDmg": 1, "nightDmg": 1}, "hits 1 harder at range, in melee and after dark. A fire he never explains follows him.", "Hanae Mizuki! Tsu says I should see the world before I try to fix it. Can I fix you instead?", "You listen when I explain things. Most people just wince.", "I broke a boulder in half the day I met you. I do not know what that means. I think it is good.", "I told Tsu I was fine. She said that was the problem."),
 "roc_daitoshi": ("Taijutsu trainer", 5, 800, {"unarmedDmg": 3, "defense": 1}, "hits 3 harder unarmed and takes 1 less damage. Every day with him is a training day.", "Rikuto Ishizuka! Push-ups, sparring and a very good attitude. Take me along and I will make your whole party stronger!", "You do not complain at the hundredth push-up. I respect that. A lot.", "I have trained my whole life to be strong. I did not train for this. Can we practice it?", "Today I did a thousand kicks. Tomorrow I will do two thousand. For you."),
 "ina_shinyu": ("Florist and empath", 4, 1000, {"xp_farming": 12, "luckPct": 2}, "earns 12 percent more Farming XP and a little luck. She can tell what someone feels from the way they hold a flower.", "Inori Hanamura. I grow flowers and I read faces, which is mostly the same thing. May I come and read yours?", "You are easy to read. Mostly kind. A little tired. It suits you.", "I read everyone. I try not to read you, because I want to be surprised. It is not working.", "I put a flower on your pack. It is yellow. It means: stay."),
 "ten_nigeki": ("Weaponsmith and thrower", 6, 700, {"rangedDmg": 2, "meleeDmg": 1}, "hits 2 harder at range and 1 harder in melee. She counts every blade she carries.", "Tenko Maruyama. Forger, thrower, collector of very sharp things. Let me come and show you how to hold one.", "You treat a blade with respect. That is the first thing I check.", "I hid a knife in every pocket I own. I would give them all up for the pocket you keep your hand in.", "I counted my blades again. I came up one short. I think it is a promise I made to you."),
 "shi_mushio": ("Beetle keeper and tracker", 5, 1000, {"nightDmg": 2, "springSense": 3}, "hits 2 harder after dark and senses springs 3 tiles further. Small things come when he is quiet.", "Shoji Mushiya. I keep beetles. They like you. That is rare. May I come along?", "You did not flinch when the beetle landed on you. I felt that.", "I am not good with words. The beetles are. They hum when you are near.", "The beetles have been quiet since you left. I had to tell them you were coming back."),
 "nar_kazama": ("Wandering ninja", 5, 700, {"meleeDmg": 1, "swimXpPct": 8}, "hits 1 harder in melee and earns 8 percent more swimming XP. He is loud, loyal and always hungry.", "Nobu Hanabi! I am going to be the best ninja there ever was. Probably. Want to be my first teammate?", "You believed me before I had done anything. Nobody does that. I will never forget.", "I said I would be the best ninja ever. I would trade it for a seat beside you. Do not tell the ramen.", "I am hungry. Also you are the best part of my day. Also I am hungry."),
 "ka_raiden": ("Masked scout", 6, 750, {"nightDmg": 2, "rangedDmg": 1}, "hits 2 harder after dark and 1 harder at range. He is always a little late and never missing.", "Kage Tsukioka. I was late. I took the long way. Are you looking for a scout?", "You waited for me. Nobody waits for me. I got there as fast as I could.", "There is a book I never put down. I put it down for you. Do not ask where I left it.", "Sorry I am late. The road was long. You were worth it."),
 "kuri_seiren": ("Illusionist and teacher", 4, 1000, {"luckPct": 3, "defense": 1}, "brings a little luck and takes 1 less damage. What the enemy sees is not always what is there.", "Kozue Mirei. I teach illusions and I teach patience. Neither is easy. May I join you?", "You see through me. Most pupils never do. It is a very kind thing to be seen.", "I have dazzled kings and fools. You are neither, and I am dazzled.", "Close your eyes. Now open them. What do you see? I hope it is me."),
 "shiko_kageshi": ("Strategist", 4, 1000, {"xp_stewardship": 12, "defense": 1}, "earns 12 percent more Stewardship XP and takes 1 less damage. He plans three moves ahead and hates all of them.", "Shinjiro Kumo. Such a drag. But you look like someone who would get into trouble without a plan. Fine. I will come.", "You do not rush me. That is the nicest thing anyone can do.", "I planned this conversation for three days. I forgot it all the moment you smiled. Troublesome.", "The clouds are slow today. So am I. Stay a while."),
 "elder_mori": ("Village elder and tea sage", 3, 1100, {"luckPct": 4, "defense": 1}, "brings good luck and takes 1 less damage. He has outlived most of the things that could hurt him.", "", "", "", ""),
 "zumi_moriya": ("Tea keeper", 4, 1000, {"xp_cooking": 12, "defense": 2}, "earns 12 percent more Cooking XP and takes 2 less damage. She never lets a party go unfed.", "", "", "", ""),
 "zen_moriya": ("Yard trainer", 6, 800, {"unarmedDmg": 2, "meleeDmg": 1}, "hits 2 harder unarmed and 1 harder in melee. Every day with him is a drill.", "", "", "", ""),
 "tem_ogi": ("Wind fan fighter", 6, 850, {"rangedDmg": 2, "sailPct": 6}, "hits 2 harder at range and sails 6 percent faster. The wind is always on her side.", "Tomoe Kazami. Fan, wind and a merchant's sense of timing. Take me along and I will clear the road.", "You do not hold back your opinion. I like that. Most people hold their breath.", "I can stop a storm with one swing. I cannot decide what to say to you.", "The wind brought me a thought about you. I will not tell you. Ask me again later.")}
GJOIN = ["Guild training says: eyes open, feet light, snacks within reach.", "If I vanish for a second, do not panic. I am probably on the roof.", "Tell me where we are going and I will already have been there.", "I travel with a short list of rules and a long list of exceptions.", "Stay close. I fight better with someone to protect.", "I can throw a kunai through a keyhole. Please do not ask me to.", "The Guild sends its regards. Mostly through me."]
GKIN = ["Training is easier with someone to train for.", "I did not know I missed having a teammate until I did.", "You make the road shorter. I like that.", "The Guild is my family. You are fast becoming the other half."]
GROM = ["I am used to being silent. Around you it feels wasteful.", "Stay a little longer. I will pretend it is for the training.", "My heart is trained to stay calm. It does not understand you.", "I would give up the Guild's secrets for one more evening like this.", "I am bad at saying things. I am saying this one: I love you."]
GLATER = ["I thought of something to tell you. It was a very short list. You were on it.", "Another day, another road. I would not swap it.", "You are the first person I tell good news to now."]
def tile(x, y): return rows[y][x]
# ---- people (V9 clones of the registry recipes) and positions
taken = [(n["x"], n["y"]) for n in NJ["npcs"]]
doors = [tuple(b["door"]) for b in WJ["buildings"]] + [(s["x"], s["y"]) for s in PJ["signs"]]
CH = [(c["x"], c["y"]) for c in WJ.get("chests", [])]
def free(x, y, bs): return tile(x, y) in ".," and all(math.hypot(x - a, y - b) >= 4 for a, b in CH) and all(math.hypot(x - a, y - b) >= 3.2 for a, b in taken) and all(math.hypot(x - a, y - b) >= 2.4 for a, b in doors) and not any(b["x"] - 1 <= x <= b["x"] + b["w"] and b["y"] - 1 <= y <= b["y"] + b["h"] for b in bs)
def spot(rect, bs):
    c = [(x, y) for x in range(rect[0] + 2, rect[2] - 1) for y in range(rect[1] + 2, rect[3] - 1)]; rng.shuffle(c)
    for x, y in c:
        if free(x, y, bs): return x, y
OLD = ["hanae_mizuki", "rikuto_ishizuka", "inori_hanamura", "tenko_maruyama", "shoji_mushiya", "nobu_hanabi", "kage_tsukioka", "kozue_mirei", "shinjiro_kumo", "tomoe_kazami"]
PREV = {n["id"]: n for n in NJ["npcs"]}
KEEP = {"tsu_yakushi", "elder_mori"}
RENAME = {"zumi_moriya": "sumi_tea", "zen_moriya": "ren_yard"}
OLD += ["sumi_tea", "ren_yard"]
OLD += [m[0] for m in MEM if m[0] not in KEEP]
NJ["npcs"] = [n for n in NJ["npcs"] if n["id"] not in OLD]; FJ["followers"] = [f for f in FJ["followers"] if f["id"] not in OLD]
for _o in OLD: SP["people"].pop(_o, None)
EXISTING = {n["id"] for n in NJ["npcs"]}
import sys; sys.path.insert(0, str(R / "tools")); from kunai_lines import L as LINES
roster = []
for mid, name, g, age, role, outfit, look, where, stays, home in MEM:
    if mid in KEEP: roster.append((mid, name, where, stays, home)); continue
    keep_pos = PREV.get(RENAME.get(mid, mid))
    place = VR if home == "village" else next(p["rect"] for p in WJ["places"] if p["id"] == home)
    sp = (keep_pos["x"], keep_pos["y"]) if keep_pos else spot(place, WJ["buildings"]); assert sp, mid; taken.append(sp)
    r = copy.deepcopy(SP["people"]["lian_quill" if g == "female" else "bo_vesper"]); r.update({**dict(name=name, variant="exp1_kunai_" + mid, seed=64000 + len(roster) * 19, gender=g, headwear="none", outfit=outfit, age=age, face="mature" if g == "female" else "angular", expression="calm", skin=rng.choice(["#e4b48c", "#d8a878", "#c8946a"]), kingdom="Platinum (Kingdom 9)" if home == "village" else "Kunai Guild traveler"), **(look or {})}); SP["people"][mid] = r
    upsert(NJ["npcs"], {"id": mid, "name": name, "x": sp[0], "y": sp[1], "cloak": r["primary"], "skin": r["skin"], "role": role, "where": where, "lines": [f"Kunai Guild. {role}.", "Ask the Guild board in Kagemori where the others are staying."], "proposed": True, "still": True, "bio": role + ". Member of the Kunai Guild. PROPOSED character, DRAFT lines.", "likes": ["green_tea"], "tags": "original fantasy RPG Kingdom 9 kunai guild", "guild": "kunai", **({"traveler": True} if home != "village" else {})})
    roster.append((mid, name, where, stays, home))
# Tsu and the village people: lines and stay text
NPC["tsu_yakushi"]["guild"] = "kunai"; NPC["tsu_yakushi"]["lines"] = NPC["tsu_yakushi"]["lines"] + ["Bring someone from the Guild to me and I will show you what a kunai can really do."] if not any("Bring someone" in l for l in NPC["tsu_yakushi"]["lines"]) else NPC["tsu_yakushi"]["lines"]
NJ_NAME = {m[0]: m[1] for m in MEM}
# ---- looks: ninja and samurai outfits, no capes, no book or scroll, a kunai or a slim belt (tools/kunai_looks.py)
from kunai_looks import LOOKS
IJ = load("data/items.json"); WD = load("data/wardrobe.json")
WD["styles"] = [s for s in WD["styles"] if not s["id"].startswith("kg_")]
for mid, lk in LOOKS.items():
    r = SP["people"][mid]; r.pop("clean", None); r.pop("handsForward", None); r.update(lk["rec"]); r.update(outfit="custom", costume=lk["cost"], flow="scarf", asymmetry="none", headwear=lk["rec"].get("headwear", "none"))
    for tag, nm, gender, cst in lk["alts"]:
        sid = f"kg_{mid}_{tag}"; blurb = f"{nm}. A Kunai Guild outfit for {NJ_NAME[mid]}. DRAFT."
        WD["styles"].append({"id": sid, "set": "casual", "name": nm, "outfit": "custom", "gender": gender, "item": "wd_" + sid, "price": 0, "color": cst["col"]["top"], "blurb": blurb, "free": True, "exclusiveTo": mid, "costume": cst})
        upsert(IJ["items"], {"id": "wd_" + sid, "name": nm, "value": 0, "color": cst["col"]["top"], "icon": "gem", "cat": "cosmetic", "blurb": blurb + " Open the Wardrobe tab to wear it."})
SP["people"]["jish_arclayne"]["flow"] = "scarf"          # no cape for the Tikkun Guild head
CJ["people"]["Kagemori (proposed)"] = [p for p in CJ["people"].get("Kagemori (proposed)", []) if p["name"] not in ("Sumi", "Ren")]
# ---- followers: every line is the person's own (tools/kunai_lines.py)
for mid, (label, hit, ms, perk, ptext, _i, _k, _r, _l) in FS.items():
    nm = next(n["name"] for n in NJ["npcs"] if n["id"] == mid); first = nm.split()[0]; ln = LINES[mid]
    f = {"id": mid, "perk": perk, "perkText": first + " " + ptext, "role": "combat", "roleLabel": label, "weapon": "kunai", "hit": hit, "everyMs": ms, "join": ln["join"][0], "advice": [], "buffName": first + "'s Way", "buffText": first + " " + ptext,
         "talk": {"join": ln["join"], "kinship": ln["kin"], "romance": ln["rom"], "later": {"any": ln["later"], "kinship": ln["later_kin"], "romance": ln["later_rom"]}}}
    if mid == "tsu_yakushi":
        f["heal"] = {"everyMs": 8000, "amount": 6}
        f["buffText"] = "Tsu heals 6 HP every 8 seconds and clears poison. Her existing defense and luck perks still apply."
    upsert(FJ["followers"], f)
    nn = next(n for n in NJ["npcs"] if n["id"] == mid); nn["lines"] = ln["npc"]; nn["guild"] = "kunai"
# ---- the unique Storm Kunai
upsert(WP["weapons"], {"id": "kagemori_stormkunai", "name": "Kagemori Storm Kunai", "family": "kunai", "tier": "super", "buff": "stun", "fx": {"chain": {"n": 1, "r": 96, "pct": 0.6}}, "reach": 220, "color": "#7ad0ff", "unique": True, "ranged": True, "source": {"kind": "quest", "hint": "Bring a Kunai Guild member to Tsu Yakushi in Kagemori"}, "blurb": "Blades that carry the storm. Bow range, a stun on every hit and a shock that arcs to the next enemy."})
# ---- roster data, board, docs
ladder = ["kunai", "iron_kunai", "reinforced_kunai", "nightfang_kunai", "stormcall_kunai", "legendary_kunai"]
KJ = {"_note": "v0.46.8 (DRAFT). The Kunai Guild of Kagemori. Six members stay in the village; five travel and stay in other towns. Bring one to Tsu for the Storm Kunai. Guild followers gift kunai.", "name": "The Kunai Guild", "weapon": "kagemori_stormkunai", "master": "tsu_yakushi", "ladder": ladder,
  "members": [{"id": m, "name": n, "where": w, "stays": s, "home": h} for m, n, w, s, h in roster], "village": [m for m, n, w, s, h in roster if h == "village"], "abroad": [m for m, n, w, s, h in roster if h != "village"], "staff": [],
  "lines": {"need": "A kunai is only as good as the hand that throws it, and the Guild is more than one hand. Bring me someone from the Guild and I will show you what the storm can do.", "ready": "You brought {who}. Good. Then you are ready. Take this. It is the Storm Kunai: it reaches as far as a bow, it stuns what it hits and the shock jumps to the next enemy. Throw it well.", "have": "You already carry the Storm Kunai. Keep it dry and keep it honest.", "claimed": "The Storm Kunai is yours.",
            "giftDone": "I already gave you one today. Come back tomorrow and I will have another.", "giftAll": "You carry my whole set. Come back when we have grown closer and I will make you something finer.", "giftNo": "I have nothing in my pockets today. Ask me again tomorrow.", "gift": "{name} hands you a {w}. \"A little something from the Guild. Use it well.\""}}
save("data/kunai.json", KJ)
bd = [(b, "Kunai Guild Hall") for b in WJ["buildings"] if b["id"] == "nv_hall"][0][0]; bd["lines"] = ["The Kunai Guild Hall. Plain timber, a red lantern and a rack of practice kunai by the door.", "A notice board outside always says where every member of the Guild is staying right now.", "Tsu Yakushi runs the Guild from the upper floor, and she is not above a surprise inspection."]
upsert(PJ["signs"], {"id": "sign_kunai_board", "x": 233, "y": 284, "title": "Kunai Guild notice board", "dynamic": "kunai", "lines": ["The Kunai Guild board.", "Every member of the Guild and where they are staying."]})
CJ["people"]["Kunai Guild (proposed)"] = []; grp = CJ["people"]["Kunai Guild (proposed)"]
for mid, name, where, stays, home in roster:
    if mid == "tsu_yakushi": continue
    mm = next(m for m in MEM if m[0] == mid); upsert(grp, {"name": name, "where": where, "who": mm[4] + f", age {mm[3]}. Member of the Kunai Guild.", "unique": "Kunai Guild member and follower. Lives in Kagemori." if home == "village" else "Kunai Guild member and follower. Travels and stays in " + where.split(",")[0] + ".", "design": {"appearance": "See sprite recipe (V9).", "signature": name, "hook": mm[4]}, "setting": "Kingdom 9", "proposed": True}, "name")
doc = ["# The Kunai Guild (DRAFT)", "", "Generated from `data/kunai.json` by `tools/build_k9_kunai.py`. Characters are our own, lore is DRAFT until Nate reviews it, and the plan names (Tsu, Sake, Ka, Nar, Kuri, Roc, Shiko, Shi, Ina, Ten, Tem) are art-direction notes only.", "", "Bring any other Kunai Guild member in your party to **Tsu Yakushi** in Kagemori for the unique **Kagemori Storm Kunai** (bow reach, stun, shock arc). Guild followers gift kunai once a day, stronger the closer you are.", "",
       "## Who stays in the village with Tsu", "", "| Member | Role | Stays |", "|---|---|---|"]
for mid, name, where, stays, home in roster:
    if home == "village": doc.append(f"| {name} | {next(m[4] for m in MEM if m[0] == mid)} | {stays} |")
doc += ["", "## Travelers abroad", "", "| Member | Role | Town | Stays |", "|---|---|---|---|"]
for mid, name, where, stays, home in roster:
    if home != "village": doc.append(f"| {name} | {next(m[4] for m in MEM if m[0] == mid)} | {where} | {stays} |")
(R / "docs/lore/kunai-guild.md").write_text("\n".join(doc) + "\n")
save("data/items.json", IJ); save("data/wardrobe.json", WD); save("data/npcs.json", NJ); save("data/followers.json", FJ); save("data/weapons.json", WP); save("data/platinum.json", PJ); save("data/world.json", WJ)
txt = (R / "data/sprites.json").read_text(); a = txt.index('\n "people": '); b = txt.index('\n "mobs": ')
(R / "data/sprites.json").write_text(txt[:a] + '\n "people": ' + json.dumps(SP["people"], indent=1, ensure_ascii=False).replace("\n", "\n ") + "," + txt[b:])
(R / "docs/lore/characters.json").write_text(json.dumps(CJ, indent=1, ensure_ascii=False) + "\n")
print("members", len(roster), "village", len(KJ["village"]), "abroad", len(KJ["abroad"]), [(m, next(n for n in NJ["npcs"] if n["id"] == m)["x"], next(n for n in NJ["npcs"] if n["id"] == m)["y"]) for m in KJ["abroad"]])
