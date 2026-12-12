#!/usr/bin/env python3
"""v0.33 Coral Square (DRAFT): diving, the Coral Wilds and Coral Square, the underwater town off Tirtana (Indonesian Coral Triangle inspired, for inspiration only).
Idempotent. Run BEFORE tools/build_world.py. The map lives in build_world.py; this writes the data: diver's sets and keys, reef items, reef mobs with their gimmicks, six shops, 15 proposed people,
the welcome quest, coral growth, hidden boxes and the lore registry. Everything is DRAFT until Nate reviews it. Player-facing text: conversational, no em dashes."""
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
# ---------- items ----------
ij = load("data/items.json"); I = ij["items"]; E = ij["enemies"]
SETS = {"dive_set_coral": ("Coral-red diver's set", "#e0503a"), "dive_set_azure": ("Azure diver's set", "#2a7ad0"), "dive_set_kelp": ("Kelp-green diver's set", "#3a9a5a"),
        "dive_set_sunny": ("Sunny-yellow diver's set", "#e8c43a"), "dive_set_pearl": ("Pearl-white diver's set", "#ece8e0"), "dive_set_ink": ("Ink-black diver's set", "#2a2a36")}
for sid, (nm, col) in SETS.items():
    upsert(I, {"id": sid, "name": nm, "value": 90, "color": col, "icon": "pile", "cat": "tool", "blurb": "A gill-weave collar, hydro lenses, a swim-bladder belt and web-tendon cuffs, all in one second-skin set. Every color does the same job. Your companions share it, so one set dives the whole party."})
for it in [
 {"id": "coral_key", "name": "Coral Square key", "value": 0, "color": "#e8806a", "icon": "gem", "cat": "other", "blurb": "A key of pale, calcified coral. It opens the Coral Gate to Coral Square. The shore sells nothing like it and the reef gives out few."},
 {"id": "scarlet_key", "name": "Scarlet reef key", "value": 0, "color": "#c8302a", "icon": "gem", "cat": "other", "blurb": "A rarer key, red as the octopus that guarded it. It opens the Coral Gate exactly as the plain key does, but it feels a good deal prouder."},
 {"id": "coral_shard", "name": "Coral shard", "value": 9, "color": "#e8806a", "icon": "pile", "cat": "material", "blurb": "A bright piece of living reef, trimmed with care. Coral-splicers and armorers pay well for clean shards."},
 {"id": "sea_silk", "name": "Sea silk", "value": 22, "color": "#d8c8a0", "icon": "pile", "cat": "material", "blurb": "Fine golden thread spun by shellfish and woven into nets that glow in lamplight."},
 {"id": "sea_fan", "name": "Sea fan", "value": 30, "color": "#b060e0", "icon": "gem", "cat": "treasure", "blurb": "A lacy purple fan of coral, small enough to carry and too pretty to sell. People sell it anyway."},
 {"id": "sulfur_crystal", "name": "Sulfur crystal", "value": 28, "color": "#e8e040", "icon": "gem", "cat": "treasure", "blurb": "Yellow crystals grown at a warm vent. They smell like a match and work like a spark."},
 {"id": "jamu_tonic", "name": "Jamu tonic", "value": 14, "color": "#d8a040", "use": {"heal": 40, "label": "Drink"}, "icon": "mug", "cat": "drink", "blurb": "Warm ginger and turmeric in a squeeze-gourd. It chases off the cold and the nervous."},
 {"id": "luminous_broth", "name": "Luminous broth", "value": 10, "color": "#8ae8c8", "use": {"heal": 24, "label": "Drink"}, "icon": "mug", "cat": "drink", "blurb": "A glowing fish broth that lights up your fingertips. Harmless, delicious and slightly smug."},
 {"id": "palm_nectar", "name": "Palm nectar", "value": 8, "color": "#e8d8a0", "use": {"heal": 16, "label": "Drink"}, "icon": "mug", "cat": "drink", "blurb": "Fermented palm sap in a bladder-flask. Sweet, strong and not to be mentioned to the harbor master."}]:
    upsert(I, it)
ij["diveGear"] = {"need": "You need a diver's set. Pak Dimas by the Tirtana shore hands one out, and the shops sell all six colors.", "sets": {sid: {"color": col} for sid, (nm, col) in SETS.items()}}
# ---------- reef mobs: peaceful unless struck; hunters keep to their hours or hunt key-bearers; gimmicks are data (maxHit caps a blow, thorns hooks a share of it back, stun numbs) ----------
def mob(id, name, hp, dmg, spd, xp, tier="weak", **kw):
    d = {"name": name, "sprite": "sm_" + id, "cutout": True, "scale": kw.pop("scale", 0.7), "hp": hp, "damage": dmg, "speed": spd, "xp": xp, "aggro": 0, "hitMs": 1500, "tier": tier, "reef": True}; d.update(kw); E[id] = d
mob("reef_parrotfish", "Bumphead Parrotfish", 40, 3, 26, 30, neutral=True, maxHit=3, drop="coral_shard", dropChance=0.8, scale=0.8, blurb="Calcified Behemoth: coral armor, so every blow glances for 3 at most.")
mob("napoleon_wrasse", "Napoleon Wrasse", 28, 3, 30, 26, neutral=True, drop="sea_silk", dropChance=0.4)
mob("coral_trout", "Coral Trout", 10, 2, 34, 14, neutral=True, drop="coral_shard", dropChance=0.5, scale=0.6)
mob("reef_manta", "Reef Manta", 34, 3, 28, 40, tier="epic", neutral=True, drop="sea_silk", dropChance=0.7, scale=0.9, blurb="A gentle filter-feeder. Leaves silk behind when it is treated kindly.")
mob("giant_clam", "Tide-Gate Clam", 60, 2, 6, 60, tier="epic", neutral=True, maxHit=2, drop="pearl", dropChance=0.9, blurb="Slams shut against hard blows. Chip at it gently or leave it be.")
mob("orangutan_crab", "Orangutan Crab", 9, 2, 30, 12, neutral=True, drop="sea_fan", dropChance=0.2, scale=0.55)
mob("spine_veil_dancer", "Spine-Veil Dancer", 24, 5, 24, 45, tier="epic", neutral=True, thorns=0.6, drop="sulfur_crystal", dropChance=0.3, blurb="Lionfish halo: the harder you swing, the deeper the spines hook back.")
mob("mirage_octopus", "Mirage Octopus", 30, 4, 28, 50, tier="epic", neutral=True, thorns=0.5, drop="sea_silk", dropChance=0.5, blurb="Mimic octopus: it hands your own blows back. Poke it lightly or leave it.")
mob("giant_trevally", "Giant Trevally", 18, 6, 48, 40, tier="epic", aggro=150, pack=True, hours=[6, 19], drop="coral_shard", dropChance=0.5, blurb="Day hunter. Fast, silver, and out of the reef by dusk.")
mob("great_barracuda", "Great Barracuda", 22, 8, 52, 55, tier="epic", aggro=160, hours=[19, 6], drop="sea_silk", dropChance=0.5, scale=0.8, blurb="Night hunter. It prowls the open channels after dark.")
mob("abyssal_krait", "Abyssal Krait", 14, 3, 30, 60, tier="epic", aggro=120, hours=[19, 6], stun=1800, drop="sulfur_crystal", dropChance=0.4, blurb="Its bite numbs more than it hurts.")
mob("ledge_lurker", "Ledge Lurker", 30, 3, 10, 45, tier="epic", aggro=48, stun=1600, drop="sea_silk", dropChance=0.5, scale=0.8, blurb="Wobbegong: looks like the seabed until you step on it. Its bite pins you for a moment.")
mob("cavitation_striker", "Cavitation Striker", 24, 10, 36, 70, tier="epic", aggro=90, maxHit=2, hours=[6, 19], drop="sulfur_crystal", dropChance=0.5, blurb="Mantis shrimp: a carapace that shrugs off heavy swings, with a punch to match.")
mob("key_snatcher_crab", "Key-Snatcher Crab", 12, 3, 40, 30, tier="epic", aggro=170, keyHunt=True, drop="coral_shard", dropChance=0.6, blurb="Only hunts divers who carry a reef key.")
mob("scarlet_octopus", "Giant Scarlet Octopus", 120, 12, 34, 500, tier="super", aggro=220, hitMs=1400, reach=60, maxHit=8, thorns=0.2, provokes=True, big=False, scale=1.2, drop="sea_fan", dropChance=1.0,
    blurb="Guards the scarlet key. It is tough rather than strong: no blow counts for more than 8, so patience beats a heavy sword.")
for k in ("scarlet_octopus",): E[k]["drops"] = {"every": 1, "table": [{"kind": "super", "w": 40}, {"kind": "epic", "w": 60}]}
save("data/items.json", ij)
# ---------- shops ----------
bj = load("data/businesses.json"); SH = bj["shops"]
def shop(id, keeper, greet, buys, sells, rooms=None):
    d = {"keeper": keeper, "greeting": greet, "proposed": True, "buys": buys, "sells": sells}
    if rooms: d["rooms"] = rooms
    SH[id] = d
S_ = lambda i, n, p, g: {"id": i, "name": n, "price": p, "give": {g: 1}}
shop("cs_pinisi_armory", "Daeng Rahim", "Come aboard. Mind the mast, it hangs from the ceiling. Anything that holds air, I will mend.", ["coral_shard", "sulfur_crystal", "iron_bar", "sea_fan"],
     [S_("b1", "Coral-red diver's set", 120, "dive_set_coral"), S_("b2", "Azure diver's set", 120, "dive_set_azure")])
shop("cs_warung_arus", "Mbok Wati", "Sit, sit. Something hot first, questions after.", ["luminous_broth", "jamu_tonic", "palm_nectar", "sulfur_crystal"],
     [S_("b1", "Jamu tonic", 14, "jamu_tonic"), S_("b2", "Luminous broth", 10, "luminous_broth"), S_("b3", "Palm nectar", 9, "palm_nectar")])
shop("cs_pasar_terapung", "Hajar Latif", "Pearls on the left canoe, silk in the middle, weights on the right. Do not lean.", ["pearl", "black_pearl", "sea_glass", "sea_silk", "sea_fan", "conch_shell", "coral_shard"],
     [S_("b1", "Kelp-green diver's set", 120, "dive_set_kelp"), S_("b2", "Sunny-yellow diver's set", 120, "dive_set_sunny"), S_("b3", "Sea silk", 28, "sea_silk")])
shop("cs_balai_gamelan", "Rangga Wibisono", "Quietly now. Listen to the third gong before you say anything.", ["sea_glass", "conch_shell", "sea_fan", "coral_shard"],
     [S_("b1", "Pearl-white diver's set", 130, "dive_set_pearl"), S_("b2", "Ink-black diver's set", 130, "dive_set_ink"), S_("b3", "Sea fan", 38, "sea_fan")])
rm = lambda fee1, fee2: [{"id": "rest", "name": "A hammock in the garden", "kind": "rest", "fee": fee1, "blurb": "Rest an hour and heal fully."}, {"id": "night", "name": "A room with a view of the reef", "kind": "night", "fee": fee2, "after": 18, "blurb": "Sleep until 6 am. Open after 6 pm."}]
shop("cs_anemone_inn", "Ibu Marlina", "Welcome. The anemones said you were coming. They are rarely wrong.", ["jamu_tonic", "luminous_broth", "nasi_goreng", "teh_manis"],
     [S_("b1", "Luminous broth", 10, "luminous_broth"), S_("b2", "Sweet tea", 7, "teh_manis")], rm(3, 10))
shop("cs_tidepool_lodge", "Pak Anwar", "A room, a pool and tea. In that order, or any other.", ["palm_nectar", "luminous_broth", "nasi_goreng", "satay_skewer"],
     [S_("b1", "Satay skewers", 11, "satay_skewer"), S_("b2", "Palm nectar", 9, "palm_nectar")], rm(4, 9))
shop("cs_thatch_inn", "Old Pell", "Come in out of the current. Beds upstairs, soup downstairs, and three young divers by the door who would love some company.", ["jamu_tonic", "luminous_broth", "nasi_goreng", "satay_skewer", "teh_manis"],
     [S_("b1", "Luminous broth", 10, "luminous_broth"), S_("b2", "Satay skewers", 11, "satay_skewer"), S_("b3", "Sweet tea", 7, "teh_manis")], rm(3, 10))
# Tirtana's dye works sells two colors of the set too
SH["tir_batik_works"]["sells"] = [x for x in SH["tir_batik_works"]["sells"] if not x["id"].startswith("dive_")] + [
    {"id": "dive_coral", "name": "Coral-red diver's set", "price": 130, "give": {"dive_set_coral": 1}}, {"id": "dive_sunny", "name": "Sunny-yellow diver's set", "price": 130, "give": {"dive_set_sunny": 1}}]
save("data/businesses.json", bj)
# ---------- people ----------
def L(g, b, h, hw, f, e, o, p, po, fl, pr, ac, sh, sk, hc): return look(g, b, h, hw, f, e, o, p, "none", po, fl, pr, ac, sh, sk, hc, "#3a2418")
P = [
 ("pak_dimas", "Pak Dimas", "Snorkeler and reef guide", "Tirtana", 28, 780, 604, ["Pak Dimas. I spend more time upside down than right side up and I regret nothing.", "Take a set and take a key. The reef is the friendliest place I know, as long as you do not hit anything first. Everything is polite until it is hit.", "Your companions come along and your pets wait on the shore. They will be fine. Probably eating."],
   L("male", "lean", "short", "none", "warm", "smile", "tunic", "net", "graceful", "scarf", "#2a7ad0", "#f0e0b0", "#1a3a5a", "#8a5a38", "#14100e")),
 ("sitti_aminah", "Sitti Aminah", "Warden of the Coral Gate", "Coral Wilds", 50, 862, 600, ["Sitti Aminah, warden of the Coral Gate. The reef beyond is a town. Towns have doors, and doors have keys.", "A plain coral key opens it. A scarlet one opens it too and impresses me more, but that is a matter of taste.", "Past the gate, Coral Square. Take your time. Everyone there is on tide time."],
   L("female", "athletic", "updo", "none", "calm", "calm", "robe", "scroll", "grounded", "sash", "#3a8a8a", "#e8d8a0", "#1a2a3a", "#8a5a38", "#a8a8a8")),
 ("bayu_arus", "Bayu Arus", "Current-pilot", "Coral Wilds", 31, 825, 592, ["Bayu Arus, current-pilot. I read the riptides like you read a menu.", "Strong currents mean food and food means hunters. If you meet a hunter in the channel, let it pass, or go up.", "I wear a collar, a belt and nothing else. Do not stare at the belt, it is shy."],
   L("male", "lean", "short", "none", "calm", "smile", "tunic", "scroll", "graceful", "sash", "#e8c43a", "#3a2a1a", "#1a1a2a", "#7a4a2e", "#14100e")),
 ("ni_made_sekar", "Ni Made Sekar", "Pearl-warden", "Coral Wilds", 44, 842, 618, ["Ni Made Sekar, pearl-warden. The giant clams know me by my humming.", "They shut on loud, heavy hands. They open for a patient one. A little light, a little music, a lot of waiting.", "Never wedge anything in a clam's shell. Not even a very small anything."],
   L("female", "stocky", "braid", "none", "round", "smile", "dress", "basket", "grounded", "scarf", "#e0503a", "#f0d8a0", "#2a1a14", "#8a5a38", "#14100e")),
 ("wulan_karang", "Wulan Karang", "Coral-splicer", "Coral Square", 38, 890, 625, ["Wulan Karang, coral-splicer. I grow the reef that grows the town.", "A good armor patch is half coral and half patience. I trade in shards and I pay fair.", "Please do not pick the coral without asking. It is very small, but it is somebody's house."],
   L("female", "athletic", "braid", "none", "warm", "smile", "apron", "hammer", "graceful", "scarf", "#e8806a", "#f0e0b0", "#1a3a3a", "#8a5a38", "#14100e")),
 ("daeng_rahim", "Daeng Rahim", "Pinisi armorer", "Coral Square", 55, 878, 597, ["Daeng Rahim. This hull crossed three seas the right way up and now it sits on its head. It does not mind.", "Collars, cuffs and belts, mended while you wait. If it holds air I can fix it. If it holds water I can fix that too.", "The first set is cheap. The tenth is a hobby."],
   L("male", "stocky", "buzz", "headwrap", "mature", "calm", "coat", "hammer", "grounded", "sash", "#7a4a2a", "#e8d098", "#2a1a14", "#7a4a2e", "#a8a8a8")),
 ("mbok_wati", "Mbok Wati", "Jamu seller", "Coral Square", 61, 907, 596, ["Mbok Wati. Ginger, turmeric, tamarind and a little bit of grandmother.", "My tonic warms you through and a little past. It chases off numbness, nerves and bad news.", "Sit. You look like you have been fighting the current. Everyone does."],
   L("female", "stocky", "updo", "none", "round", "warm", "dress", "ladle", "grounded", "sash", "#c8802a", "#f0d890", "#2a1a14", "#7a4a2e", "#a8a8a8")),
 ("gusti_ayu", "Gusti Ayu", "Host of the Inverted Bale", "Coral Square", 49, 891, 588, ["Gusti Ayu. I keep the air in the bale and the rumors in my book.", "Everyone leaves a rumor. In return I leave you with a better one. It is how the Bale stays full.", "Take off your collar, sit on the rattan and breathe real air for a bit. You have earned it."],
   L("female", "athletic", "updo", "none", "calm", "smile", "robe", "scroll", "graceful", "scarf", "#6a3a2a", "#e8c870", "#2a1a14", "#8a5a38", "#14100e")),
 ("bu_lestari", "Bu Lestari", "Keeper of Taman Cahaya", "Coral Square", 57, 883, 587, ["Bu Lestari. The sponges glow brighter when you speak kindly. I have tested this at length.", "Rest in a hammock. The mantas come in the evenings, so be ready to wave.", "Nobody runs in the garden. Not even the crabs."],
   L("female", "stocky", "braid", "none", "round", "smile", "dress", "basket", "graceful", "scarf", "#5a8a8a", "#e0f0c8", "#1a2a2a", "#7a4a2e", "#a8a8a8")),
 ("hajar_latif", "Hajar Latif", "Floating-market trader", "Coral Square", 45, 878, 617, ["Hajar Latif. Pearls, silk and weights. Never lean on a canoe unless you are buying it.", "I buy everything the reef gives you and I pay in coin, which is rarer than pearls down here.", "If a clam spits a pearl at you, that is a gift. If it spits at you twice, that is an opinion."],
   L("female", "athletic", "braid", "headwrap", "calm", "smile", "coat", "scroll", "grounded", "sash", "#2a6a8a", "#f0d090", "#1a2a3a", "#8a5a38", "#14100e")),
 ("rangga_wibisono", "Rangga Wibisono", "Gamelan tuner", "Coral Square", 42, 907, 617, ["Rangga Wibisono. Every gong in here is tuned to every other. Touch one and you have touched them all.", "The water carries it four times faster than air. That means the music arrives before you finish deciding to listen.", "I make sound-lures and quiet-charms for people who soothe the big shellfish. Come back with patience."],
   L("male", "lean", "short", "none", "calm", "smile", "tunic", "mallet", "graceful", "scarf", "#c8a050", "#f0e0a0", "#2a1a14", "#8a5a38", "#14100e")),
 ("ibu_marlina", "Ibu Marlina", "Innkeeper of the Anemone Inn", "Coral Square", 52, 886, 617, ["Ibu Marlina. The anemones told me you were coming. They said you were tired.", "Everybody sleeps well here. The hammocks sway with the tide.", "If you need a room after dark, the lodge is next door, and the crabs there are very polite."],
   L("female", "stocky", "updo", "none", "round", "warm", "dress", "ladle", "grounded", "sash", "#a8402a", "#f0d890", "#2a1a14", "#7a4a2e", "#a8a8a8")),
 ("pak_anwar", "Pak Anwar", "Innkeeper of the Tidepool Lodge", "Coral Square", 47, 899, 617, ["Pak Anwar. Rooms, tea and a very warm pool. My daughter handles the tea.", "We argue about the best way to make rice. Everyone has an opinion. Nobody has a better rice.", "The crabs in the pool are not for eating. They are for company."],
   L("male", "stocky", "buzz", "none", "round", "warm", "tunic", "ladle", "grounded", "sash", "#4a7a5a", "#e8d098", "#2a1a14", "#7a4a2e", "#a8a8a8")),
 ("laksmi_dewi", "Laksmi Dewi", "Gamelan circle leader", "Coral Square", 36, 884, 606, ["Laksmi Dewi. Twelve players, one breath. That is the whole trick.", "In water, the bronze answers before you finish striking it. You learn to play a little behind yourself.", "Evening circle is at dusk. Come early and sit where you can feel the low gong."],
   L("female", "lean", "braid", "none", "calm", "smile", "dress", "mallet", "graceful", "scarf", "#c8a050", "#f0e0a0", "#2a1a14", "#8a5a38", "#14100e")),
 ("arga_samudra", "Arga Samudra", "Keeper of Pos Jaga Selat", "Coral Square", 53, 903, 606, ["Arga Samudra. I watch the strait, mind the board and settle the bets.", "The channel runs hard this time of year. Only current-pilots cross it and only fools race it.", "The board has jobs. Most of them involve fetching things from places that do not want you to."],
   L("male", "athletic", "buzz", "none", "mature", "calm", "coat", "scroll", "grounded", "sash", "#7a5a3a", "#e8d098", "#2a1a14", "#7a4a2e", "#a8a8a8")),
 ("audina_thatch", "Audina Thatch", "Harpoon diver", "Coral Square", 23, 903, 591, ["Audina Thatch. I throw a harpoon and I do not miss, mostly.", "Need a diver? I am right here.", "The reef is friendlier when you are in a group."],
   L("female", "athletic", "braid", "none", "warm", "smile", "tunic", "spear", "graceful", "scarf", "#2a7ad0", "#f0e0b0", "#1a3a5a", "#8a5a38", "#14100e")),
 ("lela_thatch", "Lela Thatch", "Crystal medic", "Coral Square", 21, 897, 591, ["Lela Thatch. I patch people up. Divers, mostly. Crabs, sometimes.", "Stay hydrated, even underwater. Especially underwater.", "I carry a little blue crystal that hums when someone needs help."],
   L("female", "lean", "updo", "none", "calm", "smile", "dress", "basket", "grounded", "sash", "#e0503a", "#f0d890", "#2a1a14", "#7a4a2e", "#14100e")),
 ("manuel_thatch", "Manuel Thatch", "Net-thrower", "Coral Square", 19, 898, 595, ["Manuel Thatch. I throw nets. Sometimes at fish.", "I am the youngest, so I carry the heavy bag.", "Where are we diving today?"],
   L("male", "stocky", "short", "none", "warm", "smile", "tunic", "net", "grounded", "scarf", "#3a9a5a", "#f0e0b0", "#1a3a2a", "#7a4a2e", "#14100e")),
 ("old_pell", "Old Pell", "Innkeeper of the Thatch Inn", "Coral Square", 63, 903, 586, ["Old Pell. I keep the Thatch Inn warm and the soup hot.", "The three out front are good kids. Take one along or all three."],
   L("male", "stocky", "buzz", "none", "mature", "warm", "coat", "ladle", "grounded", "sash", "#8a5a3a", "#e8d098", "#2a1a14", "#7a4a2e", "#a8a8a8")),
 ("oren_vale", "Oren Vale", "Leader of the Ketak Guild", "Coral Square", 46, 913, 588, ["Oren Vale, Ketak Guild. We map the reef and train divers.", "Join the guild and the market pays you a little better.", "The survey board is by the door."],
   L("male", "athletic", "short", "none", "mature", "calm", "coat", "scroll", "grounded", "sash", "#2a6a8a", "#e8d098", "#1a2a3a", "#8a5a38", "#a8a8a8")),
]
nj = load("data/npcs.json"); N = nj["npcs"]; sj = load("data/sprites.json")
for k, (pid, name, role, where, age, x, y, lines, Lk) in enumerate(P):
    d = {"id": pid, "name": name, "x": x, "y": y, "cloak": Lk["primary"], "skin": Lk["skin"], "role": role, "where": where, "lines": lines, "proposed": True,
         "bio": f"{role}, {where}. PROPOSED character, DRAFT lines.", "likes": ["bread"], "tags": "original fantasy RPG Coral Square character"}
    if pid == "pak_dimas":
        d["quest"] = "reef_welcome"
        d["stages"] = [{"if": [], "unless": ["reefKitGiven"], "set": ["reefKitGiven"], "give": {"dive_set_azure": 1, "coral_key": 1}, "toast": "A diver's set and a reef key", "log": "Pak Dimas handed over a diver's set and a reef key",
                        "lines": ["Here, an azure set and a coral key. The set is shared with your followers, so they can come down too. The key opens the Coral Gate in the Wilds.", "Go to the end of the pier and press Dive. Be polite to everything. Hit nothing unless you mean it."]}]
    if pid == "sitti_aminah":
        d["stages"] = [{"if": [], "unless": ["coralSquareOpen"], "has": {"coral_key": 1}, "set": ["coralSquareOpen"], "toast": "The Coral Gate opens", "log": "The Coral Gate opened for {house}",
                        "lines": ["A plain coral key. That will do nicely. The gate is open for you now, and it stays open. Welcome to Coral Square."]},
                       {"if": [], "unless": ["coralSquareOpen"], "has": {"scarlet_key": 1}, "set": ["coralSquareOpen"], "toast": "The Coral Gate opens", "log": "The Coral Gate opened with a scarlet key",
                        "lines": ["A scarlet key. You took that from the big octopus, did you not? Good. The gate is open for you now, and it stays open."]}]
    upsert(N, d)
    r = rec(pid, name, age, 33100 + k, Lk); r["kingdom"] = where + " (Thalassor)"; r["variant"] = "exp1_coral_" + pid
    sj["people"][pid] = r
save("data/npcs.json", nj); save("data/sprites.json", sj)
# ---------- the Ketak Guild and the three Thatch siblings (followers) ----------
gj = load("data/guilds.json")
upsert(gj["guilds"], {"id": "ketak", "name": "The Ketak Guild", "kind": "combat", "weapon": "Throwing harpoon", "leader": "Oren Vale", "base": "Coral Square",
  "blurb": "Reef surveyors and divers who map the water and fight with a thrown harpoon on a line. They train the next crew right beside the Thatch Inn. DRAFT guild.",
  "join": {"gold": 150, "skills": {"fishing": 3}}, "perk": {"damage": 1}, "perkText": "+1 damage while you wield the Ketak Throwing Harpoon (it flies out and snaps back on its line, like a throwing axe)",
  "crest": "combat:ketak", "weaponId": "ketak_harpoon", "armoryLine": "Oren hands you a Ketak Throwing Harpoon. \"Throw, and let the line bring it home. Every diver here carries one. Yours has been waiting.\"", "kingdom": 5})
save("data/guilds.json", gj)
wj = load("data/weapons.json")
upsert(wj["weapons"], {"id": "ketak_harpoon", "name": "Ketak Throwing Harpoon", "family": "throwing_axe", "tier": "guild", "guild": "ketak", "guildName": "The Ketak Guild", "type": "Throwing harpoon", "buff": "luck", "color": "#4aa8d8",
  "blurb": "A barbed harpoon on a fine line. You throw it, it spins out, and the line snaps it back for a second, lighter hit. Used by the Thatch siblings. Uses the throwing axe drawing until it gets its own art. DRAFT.", "source": {"kind": "join", "ref": "ketak"}})
save("data/weapons.json", wj)
cj = load("data/crest.json")
upsert(cj["deeds"], {"id": "combat:ketak", "category": "combat", "name": "Ketak Harpooner", "icon": "shell", "description": "Join the Ketak Guild in Coral Square.", "when": {"type": "guild", "id": "ketak"}})
cj["box"]["awards"] = [x for x in cj["box"]["awards"] if x.get("id") != "guild:ketak"]
save("data/crest.json", cj)
fj = load("data/followers.json")
def fol(id, role, label, weapon, hit, every, join, adv, bname, btext, tj, tk, tl, tkl, rom, heal=None, power=None):
    d = {"id": id, "role": role, "roleLabel": label, "join": join, "advice": adv, "buffName": bname, "buffText": btext,
         "talk": {"join": tj, "kinship": tk, "romance": rom, "later": {"any": tl, "kinship": tkl, "romance": [rom[0]]}}}
    if weapon: d.update(weapon=weapon, hit=hit, everyMs=every)
    if heal: d["heal"] = heal
    if power: d["power"] = power
    upsert(fj["followers"], d)
adv = lambda: [{"on": "place", "place": "coral_square", "text": "Home turf. The inn is that way, and the guild is right next to it."}, {"on": "night", "text": "The hunters come out at night down here. Stay close."}]
fol("audina_thatch", "combat", "Harpoon diver", "ketak_harpoon", 5, 1100, "A harpoon and a good swim. I am in.", adv(), "Ketak Dash", "a harpoon diver at your side: she sends a stone-fish drone to stun whatever charges you",
    ["The trick with a harpoon is patience. And a long arm.", "I like the quiet down here. It is the best part.", "Stay behind me if something big shows up.", "The currents help you if you let them.", "I never go in without my belt. Neither should you.", "My brother carries the nets. I carry the attitude.", "Fish are not afraid of me. That is the problem.", "Ready when you are."],
    ["You wait for me at the surface. Thanks for that.", "You listen. Most people only nod.", "Good swim today.", "Friends share the last bubble."], ["Easy now.", "Left side is clear."], ["Glad you are here."],
    ["I did not expect to like someone this much. It is a surprise and a good one.", "Stay by me on the next dive. I mean on every dive.", "You make the deep end feel shallow.", "I wrote your name on my harpoon. Do not tell anyone.", "Hold my hand, the current is strong. The current is not that strong. Hold it anyway.", "Whatever is down there, I want to see it with you."], power={"kind": "dash", "everyMs": 14000, "stunMs": 1600})
fol("lela_thatch", "combat", "Crystal medic and harpooner", "ketak_harpoon", 3, 1400, "Hold still and I will patch you up. Then we go.", adv(), "Crystal Pulse", "a blue crystal at your side: it heals you and clears poison when you are hurt",
    ["Eat something. Drink something. Then dive.", "A scratch from coral heals slow, so clean it right away.", "I keep sea salve in my belt. It smells terrible and works great.", "Nothing here is out to get you unless you poke it first.", "Count your breaths. Then count them again.", "I like the manta rays. They never hurry.", "My sister jokes that I worry. I do. It works.", "Let me know if anything stings."],
    ["You always say thank you. I notice.", "Good job staying calm down there.", "You are easy to patch up. Hold still, I mean.", "A friend is someone who says when it hurts."], ["Water first.", "Slow breaths."], ["You can lean on me, you know."],
    ["I keep checking that you are okay, and it is not only a medic thing anymore.", "Stay close. I am happier when I can hear you breathe.", "You are the best patient I have ever had. Please keep getting scratched, a little.", "I saved the last warm jamu for you.", "I think about you when the water is quiet.", "Whatever happens, I am here."], heal={"everyMs": 14000, "amount": 2}, power={"kind": "pulse", "everyMs": 20000, "amount": 8})
fol("manuel_thatch", "combat", "Harpoon thrower", "ketak_harpoon", 4, 1200, "I brought my harpoon and my nets. I hope that is useful.", adv(), "Seismic Ping", "a net-thrower at your side: his shockwave cracks armored foes so your blows count",
    ["I am not the strongest, but I am the fastest to throw.", "Nets are for tangling, not for hurting. Mostly.", "I once caught a crab with my sleeve. It was embarrassing.", "I carry the heavy bag. It is fine. I like it.", "Please tell me where the big ones are before I walk past them.", "Everyone here is friendly until you hit them.", "My sisters say I talk a lot. I say they listen a lot.", "Let us go, let us go."],
    ["You carried my bag once. I will remember it.", "You make me braver. Thank you.", "Good teamwork today.", "Friends share snacks."], ["Watch the left.", "I have a net ready."], ["Still with you."],
    ["I get nervous around you, in a good way.", "I practiced what to say for an hour and now I forgot it.", "You are brave, and you make me braver.", "Can we dive together tomorrow too? And the day after?", "I would throw every net I own for you.", "Stay. Please. I like it when you are here."], power={"kind": "ping", "everyMs": 22000, "breakMs": 5000})
save("data/followers.json", fj)
# ---------- quest ----------
qj = load("data/quests.json")
upsert(qj["quests"], {"id": "reef_welcome", "title": "Down to the Reef", "giver": "pak_dimas", "kind": "chain", "appearsWhen": [{"type": "flag", "id": "kingdom5Linked"}],
  "hint": "Pak Dimas on the Tirtana shore hands out a diver's set and a key. Dive in, and reach Coral Square through the Coral Gate.",
  "done": [["Pak Dimas", "You are in! I knew the reef would like you. Remember: polite, patient, and do not hit the clams."]],
  "steps": [
    {"text": "Talk to Pak Dimas by the Tirtana shore.", "dialog": [["Pak Dimas", "A whole town under the waves, and it is the friendliest one I know. Do not hit anything first and everything is polite."]]},
    {"text": "Ask Pak Dimas for a diver's set and a reef key, then dive from the east pier.", "wait": {"flag": "reefKitGiven"}, "mapTargets": [{"npc": "pak_dimas"}], "again": [["Pak Dimas", "Talk to me properly and I will hand over a set and a key. Then take the pier to the east, stand at the end and press Dive."]]},
    {"text": "Show the key to Sitti Aminah at the Coral Gate.", "wait": {"flag": "coralSquareOpen"}, "mapTargets": [{"npc": "sitti_aminah"}], "again": [["Pak Dimas", "The gate is past the wilds, at the far east wall. Sitti Aminah keeps it. A coral key will do."]]}],
  "reward": {"gold": 150, "flags": {"reefWelcomed": True}}})
save("data/quests.json", qj)
# ---------- coral growth ----------
tj = load("data/trees.json")
tj["zones"]["reef"] = "Coral reef (underwater)"
def coral(id, name, shape, trunk, leaf, leaf2, fruit=None):
    upsert(tj["trees"], {"id": id, "name": name, "zone": "reef", "shape": shape, "trunk": trunk, "leaf": leaf, "leaf2": leaf2, "fruit": fruit, "item": "coral_shard", "label": "Harvest", "xp": 10, "respawn": 40, "chance": 0.6,
                         "drops": [{"item": "sea_fan", "chance": 0.12}]})
coral("coral_staghorn", "Staghorn coral", "spiky", "#e8604a", "#f08a6a", "#ffb08a"); coral("coral_brain", "Brain coral", "round", "#c07a90", "#e8a0c0", "#f4c8d8")
coral("coral_table", "Table coral", "flat", "#2a8aa0", "#58c0c8", "#8adce0"); coral("coral_fan", "Sea fan coral", "blossom", "#6a3a9a", "#b060e0", "#d89af0", "#f0d060")
coral("coral_bush", "Bush coral", "shrub", "#c07a20", "#f0a030", "#f8c860"); coral("kelp_stalk", "Kelp stalk", "tall", "#2a6a3a", "#3a9a5a", "#6ac07a")
for g in ("coral_wilds", "coral_square"):
    upsert(tj["groves"], {"place": g, "on": "n", "n": 150 if g == "coral_wilds" else 90, "mix": {"coral_staghorn": 3, "coral_brain": 3, "coral_table": 2, "coral_fan": 2, "coral_bush": 3, "kelp_stalk": 2}}, key="place")
save("data/trees.json", tj)
# ---------- hidden boxes ----------
t2 = load("data/treasure.json")
upsert(t2["boxes"], {"id": "sb_reef_shore", "place": "tirtana", "x": 780, "y": 598, "reward": {"gold": 80, "items": {"coral_key": 1, "dive_set_kelp": 1}}, "rumor": "Pak Dimas says a purple chest sits half buried by the dive pier, left behind by a diver who got a better offer."})
upsert(t2["boxes"], {"id": "sb_scarlet_hoard", "place": "coral_wilds", "x": 846, "y": 572, "reward": {"gold": 400, "items": {"scarlet_key": 1, "pearl": 3, "black_pearl": 1, "cut_ruby": 1, "cut_sapphire": 1}}, "rumor": "Bayu Arus says the giant scarlet octopus sleeps on a hoard at the north end of the wilds, and does not like to be woken."})
save("data/treasure.json", t2)
# ---------- registry ----------
ch = load("docs/lore/characters.json")
grp = ch["people"].setdefault("Thalassor: Coral Square (proposed)", [])
for pid, name, role, where, age, x, y, lines, Lk in P:
    upsert(grp, {"name": name, "where": where, "who": f"{role}, age {age}.", "unique": f"Lives and works in {where}.", "design": {"appearance": f"{Lk['hairstyle'].capitalize()} hair, {Lk['outfit']}, {Lk['prop']}.", "signature": Lk["prop"], "hook": "A reef-dweller."},
          "setting": "Thalassor", "kingdom": "Thalassor", "design_status": "draft", "proposed": True}, key="name")
save("docs/lore/characters.json", ch, 2)
print("coral square: 6 sets, 2 keys, 15 mobs, 6 shops, 15 people, 1 quest, 6 corals, 2 boxes")
