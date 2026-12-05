"""Builds data/sprites.json: the Sprite Studio v6 recipes the game uses for its people (v0.12.3 'PaperCraft People').

Registry people copy their recipe from sprite-studio/versions/v6/roster.json (by name). Proposed people get a small
recipe made here. Everything is DRAFT until Nate reviews it. Run: python3 tools/build_v6_people.py
"""
import json, zlib, pathlib
root = pathlib.Path(__file__).resolve().parent.parent
roster = {x["name"]: x["recipe"] for x in json.load(open(root / "sprite-studio/versions/v6/roster.json"))}
npcs = {n["id"]: n for n in json.load(open(root / "data/npcs.json"))["npcs"]}

GENDER = {  # DRAFT: chosen from names and roles so every person reads as clearly masculine or feminine at game scale
 "oren":"male","georgy":"male","bram":"male","mara":"female","wren":"female","jarek":"male","mina":"female","dot":"female","hamish":"male","pell":"female",
 "ines":"female","kaia":"female","tamsin":"female","nils":"male","gideon":"male","bastien":"male","pip":"male","ronan":"male","rafael":"male","gorran":"male",
 "orrin":"male","tova":"female","edric":"male","mags":"female","bo":"male","dane":"male","gunnar":"male","esther":"female","idris":"male","maribel":"female",
 "sunny":"female","tobias":"male","lupe":"female","quill":"male","dasha":"female","brightwater":"male","calla":"female","odessa":"female","fern":"female",
 "voss":"female","hob":"male","wren_ashdown":"female","pim":"male","naomi":"female","isaura":"female","odo":"male","ysolde":"female","dorian":"male",
 "nessa":"female","benedict":"male","imogen":"female","bryony":"female","aldric":"male","elinor":"female","cedric":"male","rennick":"male","hartley":"female",
 "corin":"male","rowan":"male","isolde":"female","maren":"female","clara":"female","hollis":"male","ferris":"male","agnes":"female","edmund":"male","celia":"female","corvin":"male","beatrix":"female","hal":"male","dagny":"female","galen":"male","rosalind":"female","ansel":"male","valeria":"female","odette":"female"}
MALE_HAIR = ["swept", "spiky", "buzz", "waves", "bob"]; FEMALE_HAIR = ["long", "ponytail", "braid", "waves", "bob"]
# people with no roster recipe get a hand-made one: (body, hairstyle, headwear, outfit, prop, face, hair colour)
HAND = {
    "oren": ("athletic", "swept", "none", "coat", "satchel", "mature", "#4a3a2a"),
    "dot": ("athletic", "ponytail", "none", "apron", "tankard", "soft", "#7a4a2a"),
    "maribel": ("athletic", "waves", "circlet", "coat", "lute", "soft", "#2a2a3a"),
    "sunny": ("lean", "ponytail", "none", "tunic", "lute", "soft", "#c08a3a"),
    "tobias": ("hunched", "swept", "hat", "coat", "lute", "mature", "#8a8a8a"),
    "lupe": ("athletic", "braid", "none", "tunic", "lute", "soft", "#3a2a22"),
    "quill": ("lean", "swept", "none", "tunic", "scroll", "soft", "#5a4a3a"),
    "dasha": ("athletic", "bob", "none", "leather", "lute", "angular", "#2a2a2a"),
    "voss": ("athletic", "braid", "none", "armor", "sword", "mature", "#6b6b72"),
    "hob": ("broad", "buzz", "none", "leather", "tankard", "mature", "#5a4632"),
    "wren_ashdown": ("athletic", "ponytail", "none", "apron", "hammer", "angular", "#3a2a22"),
    "pim": ("lean", "spiky", "none", "tunic", "satchel", "soft", "#8a5a2a"),
    "isaura": ("tall", "bob", "none", "armor", "spear", "mature", "#2e2e36"),
    "odo": ("broad", "swept", "hat", "apron", "tankard", "mature", "#6a4a2a"),
    "ysolde": ("athletic", "braid", "none", "apron", "hammer", "angular", "#2a2a2e"),
    "rennick": ("broad", "spiky", "none", "apron", "tankard", "mature", "#7a4a2a"),
    "hartley": ("athletic", "ponytail", "none", "apron", "hammer", "angular", "#4a3a2a"),
    "dagny": ("athletic", "long", "none", "leather", "lute", "angular", "#3a2a4a"),
    "corin": ("lean", "swept", "hat", "apron", "basket", "soft", "#6a5a3a"),
}
def find_roster(n):
    nm = n["name"]
    if nm in roster: return roster[nm]
    parts = [p for p in nm.replace("Dr.", "").replace("King", "").replace("Captain", "").replace("Warden", "").split() if p]
    for k, v in roster.items():
        kp = k.replace('"', "").split()
        if parts and parts[0] == kp[0] and (len(parts) == 1 or parts[-1] == kp[-1]): return v
        if len(parts) == 1 and parts[0] in kp: return v
    return None
template = roster["Naomi Frost"]
out, src = {}, {}
for nid, n in npcs.items():
    g = GENDER[nid]; base = find_roster(n)
    if nid in HAND or base is None:
        body, hair, head, outfit, prop, face, haircol = HAND[nid]
        r = json.loads(json.dumps(template)); r.update({"seed": zlib.crc32(nid.encode()), "species": "human", "body": body, "hairstyle": hair, "headwear": head, "outfit": outfit,
            "prop": prop, "face": face, "expression": "calm", "hair": haircol, "kingdom": r.get("kingdom", "Independent"), "age": 38, "age_group": "Working adult"})
        r["preset"]["preset_name"] = "game_" + nid; src[nid] = "hand"
    else:
        r = json.loads(json.dumps(base)); src[nid] = "roster"
    r["name"] = n["name"]; r["gender"] = g; r["primary"] = n.get("cloak", r["primary"]); r["skin"] = n.get("skin", r["skin"])
    # readable presentation: men broad and strong-jawed, women slim-waisted and soft-faced, with matching hair
    if g == "male":
        if r["body"] in ("lean", "hunched") and r.get("age", 30) < 60 and nid not in ("tobias", "quill", "pim", "corin"): r["body"] = "athletic"
        if r["hairstyle"] in ("long", "ponytail", "braid"): r["hairstyle"] = "swept"
        if r["face"] == "soft" and r["species"] != "avian": r["face"] = "angular"
        if r["headwear"] == "circlet": r["headwear"] = "none"
    else:
        if r["body"] in ("broad", "hunched"): r["body"] = "athletic"
        if r["hairstyle"] in ("buzz", "spiky", "swept"): r["hairstyle"] = "long" if r["body"] != "athletic" else "ponytail"
        r["face"] = "soft" if r["face"] == "angular" and nid not in ("isaura", "ysolde", "hartley", "wren_ashdown", "dasha") else r["face"]
    r["preset"]["canvas_size"] = "48x48"
    out[nid] = r

# the player: Sunblade (male and female), no weapon in hand. The crest colours become the armour colours at runtime.
HERO_BASE = {"version": 6, "category": "male", "variant": "sunblade", "name": "Sunblade", "species": "human", "expression": "calm", "prop": "none", "asymmetry": "cross-body strap",
             "accent": "#e2c18e", "skin": "#c98e69", "hair": "#453743", "border": True, "age": 19, "age_group": "Late teen", "age_inferred": True, "kingdom": "Independent", "shade": "#334b53",
             "primary": "#68766b",
             "preset": {"preset_name": "base_combatant_independent_male_sunblade", "canvas_size": "48x48", "perspective": "Top-Down 3/4", "head_to_body_ratio": "1:4", "outline_style": "Pure Black",
                        "palette_max_colors": 18, "shading_technique": "Cel-Shaded", "primary_silhouette_hook": "Sunblade", "animation_frames": {"idle": 4, "walk": 6, "action": 5},
                        "release_scope": "base", "evolves_from": None, "has_inferred_details": True}}
hero = {
    "male": dict(HERO_BASE, seed=48360476, gender="male", body="broad", hairstyle="bob", headwear="glasses", face="angular", outfit="armor", pose="grounded", flow="ribbon"),
    "female": dict(HERO_BASE, seed=1300451301, gender="female", body="tall", hairstyle="ponytail", headwear="none", face="soft", expression="fierce", outfit="coat", pose="forward lean", flow="sash"),
}
look = {"hairstyles": {"male": ["bob", "swept", "spiky", "buzz", "waves"], "female": ["ponytail", "long", "braid", "bob", "waves"]},
        "headwear": ["none", "glasses", "circlet", "hat"], "bodies": {"male": ["broad", "athletic", "tall"], "female": ["tall", "athletic", "lean"]},
        "hair": ["#453743", "#2a2a2e", "#6a4a2a", "#a8742e", "#c9a64a", "#8a3a2a", "#d8d3cb"],
        "skin": ["#f1c9a5", "#e5b18b", "#c98e69", "#a8714f", "#7a4e35", "#573826"]}
lumen = json.loads(json.dumps(roster["Lumen"])); lumen["name"] = "Lumen"; lumen["gender"] = "neutral"
# v0.12.5: mobs on v6. enemy id -> (v6 creature name, size on the map). Enemies not listed keep their old sprite (mermaid, mire archer).
import subprocess
creatures = {c["name"]: c for c in json.loads(subprocess.check_output(["node", "--input-type=module", "-e",
    "import {CREATURES} from './sprite-studio/versions/v6/engine.js'; console.log(JSON.stringify(CREATURES))"], cwd=root))}
MOBS = {"slime": ("Green Slime", 34), "orange_slime": ("Ember Slime", 36), "foamy": ("Foamy", 34), "jellyspark_slime": ("Jellyspark", 38), "spore_slime": ("Gloom Slime", 36),
        "troll": ("Cave Troll", 56), "bog_troll": ("Forest Troll", 56), "mossback_ogre": ("Stone Golem", 64), "canopy_wyvern": ("Emerald Drake", 60), "creepy_moth": ("Moon Moth", 34),
        "dire_wolf": ("Shadow Wolf", 48), "rot_hound": ("Gray Wolf", 42), "jungle_dog": ("Amber Fox", 38), "evil_pixy": ("Little Imp", 30), "goober_goblin": ("Micro Monster", 32),
        "grand_spider": ("Gloom Spider", 52), "vine_lurker": ("Forest Spider", 44), "green_monkey": ("Capuchin Scout", 38), "spider_monkey": ("Spider Monkey", 40),
        "jungle_centaur": ("Silverback", 60), "horned_beetle": ("Horn Beetle", 40), "black_bear": ("Snow Lynx", 52), "saber_cat": ("Sabre Cat", 50), "thornback_boar": ("Wild Boar", 46),
        "velociraptor": ("Cinder Drake", 52), "mire_crocodile": ("Venom Serpent", 54), "sea_serpent": ("Sea Serpent", 64), "kraken": ("Giant Kraken", 120), "rot_mother": ("Moss Golem", 110)}
# v0.12.6: new paper-cut designs (sprite-studio/versions/v6/fauna.js) replace the stand-ins, and the farm and wild animals.
def fauna_recipe(vid, name, primary, accent, seed):
    r = json.loads(json.dumps(creatures["Gray Wolf"]))
    r.update({"category": "fauna", "variant": vid, "name": name, "primary": primary, "accent": accent, "seed": seed, "palette": "fauna"})
    r["preset"]["preset_name"] = "base_combatant_fauna_" + vid
    return r
NEW = {  # enemy id -> (variant, name, primary, accent, size)
    "black_bear": ("black_bear", "Black Bear", "#4a3f44", "#c8a878", 54), "jungle_centaur": ("centaur", "Jungle Centaur", "#8a5a3a", "#2d2320", 64),
    "mire_crocodile": ("crocodile", "Mire Crocodile", "#5a7a3a", "#e8dcc0", 66), "velociraptor": ("raptor", "Velociraptor", "#6a8a4a", "#c9a03a", 54),
    "goober_goblin": ("goblin", "Goober Goblin", "#6c9a4a", "#7a5a3a", 36), "evil_pixy": ("pixy", "Evil Pixy", "#7a5ac8", "#ffe46a", 34),
    "mossback_ogre": ("ogre", "Mossback Ogre", "#7a8a4a", "#5a6a3a", 70), "vine_lurker": ("vine", "Vine Lurker", "#5aa04a", "#c94a6a", 50),
    "rot_mother": ("rot_mother", "The Rot Mother", "#6a7a3a", "#d8c84a", 110), "rot_hound": ("rot_hound", "Rot Hound", "#7a8a78", "#9ad050", 44),
    "jungle_dog": ("dog", "Jungle Dog", "#b08a5a", "#6a4a2e", 40), "mermaid": ("mermaid", "Mermaid", "#2a8a9a", "#e8c0a0", 48)}
FACE = {"wolves": -1, "beasts": -1, "marine": 1}                         # which way the old creature art looks (-1 left, 1 right, 0 front)
mobs = {}
for eid, (cname, size) in MOBS.items():
    if eid in NEW: continue
    r = json.loads(json.dumps(creatures[cname])); r["name"] = cname
    mobs[eid] = {"recipe": r, "size": size, "px": 128 if size >= 100 else 96, "face": 0 if cname in ("Giant Kraken",) else FACE.get(r["category"], 0)}
for eid, (vid, nm, pr, ac, size) in NEW.items():
    mobs[eid] = {"recipe": fauna_recipe(vid, nm, pr, ac, zlib.crc32(eid.encode())), "size": size, "px": 128 if size >= 100 else 96, "face": 0 if vid in ("ogre", "goblin", "pixy", "vine", "rot_mother", "mermaid") else -1}
archer = json.loads(json.dumps(out["hob"])); archer.update({"name": "Mire Archer", "seed": zlib.crc32(b"mire_archer"), "gender": "male", "body": "lean", "hairstyle": "swept", "headwear": "hat", "outfit": "leather", "prop": "bow", "face": "angular", "primary": "#4a6a3a", "accent": "#9a8a5a", "hair": "#2a2a2e", "skin": "#c98e69"})
mobs["mire_archer"] = {"recipe": archer, "size": 44, "px": 96, "face": 0}
animals = {}
ANIMALS = [("sheep", "Sheep", "#f4efe4", "#3b3537", 40), ("cow", "Cow", "#f6f1e8", "#2f2d30", 52), ("pig", "Pig", "#f0a8b0", "#b86a74", 36), ("goat", "Goat", "#e8dcc8", "#cdbf9e", 42),
           ("horse", "Horse", "#8a5a3a", "#2d2320", 62), ("hen", "Hen", "#f0e6d2", "#b8502a", 30), ("rooster", "Rooster", "#b8502a", "#2d6a4a", 30), ("duck", "Duck", "#f2ede0", "#c9b896", 30),
           ("deer", "Deer", "#b88a5a", "#8a6a4a", 50), ("rabbit", "Rabbit", "#b8a58a", "#8a7a64", 30), ("mink", "Mink", "#4a3328", "#fff4e6", 32), ("skunk", "Skunk", "#2a2a2e", "#fff4e6", 32), ("fox", "Fox", "#d9742a", "#fff4e6", 40)]
for aid, nm, pr, ac, size in ANIMALS:
    animals[aid] = {"recipe": fauna_recipe(aid, nm, pr, ac, zlib.crc32(aid.encode())), "size": size, "px": 96, "face": -1}
json.dump({"_note": "DRAFT. Sprite Studio v6 recipes for every person in the game (v0.12.3 PaperCraft People). Built by tools/build_v6_people.py from the v6 roster; edit the script, not this file.",
           "px": 96, "size": 42, "hero": hero, "look": look, "lumen": lumen, "people": out, "mobs": mobs, "animals": animals, "source": src}, open(root / "data/sprites.json", "w"), indent=1, ensure_ascii=False)
print("wrote data/sprites.json:", len(out), "people;", sum(1 for v in src.values() if v == "roster"), "from the roster")
