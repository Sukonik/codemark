#!/usr/bin/env python3
"""v0.40.9.7 Wanderers (DRAFT): eight adventurers who turn up in the Jade Sea towns, all follower eligible. Run AFTER build_wisdom_isle_people.py. Idempotent.
Nila Dawnflare (a high elf archer, distant cousin of Elin Dawnflare; the two talk when both travel with you), Onette Ursula (a haughty blonde knight who warms to you fast, asks to charge groups
of foes or goblins, then calls for your help), Mina Pearl (priestess), Cora Field (farm girl turned adventurer), Wyn Hex (witch), Gwyn Ledger (guild clerk), Dorra Stoneblow (dwarf shaman), Tor Kheth
(lizard-folk priest). Inspirations live only in docs/plans/v0.40.9.7-boss-sizes-and-wanderers.md; names, lines and looks here are our own. Player text: no em dashes. Lore is DRAFT until Nate reviews it."""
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
W = load("data/world.json"); NJ = load("data/npcs.json"); SJ = load("data/sprites.json"); FJ = load("data/followers.json"); CH = load("docs/lore/characters.json")
B = {b["id"]: b for b in W["buildings"]}; N0 = len(W["north"]["rows"]); rows = W["north"]["rows"] + W["rows"]; LAND = load("data/land.json").get("plots", [])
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
def life(task, when, say, gift): return dict(milestones=[dict(id="m1", task=task, when=when, say=say, gift=gift)])
P = [  # id, name, species, kin, role, age, where, look, lines, archetype, weapon, label, extra, life, kinFrom
 ("nila_dawnflare", "Nila Dawnflare", "elf", "High elf", "High elf archer", 118, "ws_fountain", L("female", "lean", "bob", "none", "angular", "smile", "ranger", "bow", "none", "graceful", "scarf", "#4f9a4a", "#e8c040", "#f4e0c8", "#b8d8c0"),
  ["Nila Dawnflare, archer. Yes, that Dawnflare. Elin is a distant cousin on my mother's side, the side that does not get invited to the good parties.", "I came to the fountain because my ears like quiet. The ears are winning.", "You look like someone who can use an archer. I am an excellent one. I will tell you so several times."],
  "bard", "bow", "High elf archer", dict(weapon="bow", hit=5, everyMs=850), life("See 2 islands together", dict(islands=2), ["Islands from far off look like a fan of green cards. From close, they are better. Thank you for coming with me.", "Take this. It is a well made arrow, and I will not tell anyone I gave it away."], dict(classes=["bow"])), None),
 ("onette_ursula", "Onette Ursula", "human", "Human", "Knight of the old school", 26, "ws_knights", L("female", "athletic", "long", "circlet", "angular", "confident", "silverknight", "sword", "none", "contrapposto", "cape", "#aebbd0", "#3a62b8", "#f4dcc8", "#f4d868"),
  ["Onette Ursula, knight. Gold hair, a name older than your boots, and the finest sword arm west of anywhere. Do be impressed. Quietly, if you can.", "I did not run from the Dawnshield Knights. I merely discovered a more worthwhile company. You, for instance. For now.", "Yes, I will travel with you. I expect clear orders, decent meals, and the chance to charge something at least once a day."],
  "captain", "sword", "Haughty knight", dict(weapon="sword", hit=7, everyMs=1000), life("Travel together for 3 days", dict(days=3), ["I will admit, in confidence, that I have enjoyed these three days. Do not repeat that. Or do, but only to people who will be impressed.", "Take this. It was my grandmother's. She would have found you tolerable."], dict(classes=["sword", "greatsword"])), 2),
 ("mina_pearl", "Mina Pearl", "human", "Human", "Young priestess", 20, "dr_hall", L("female", "lean", "braid", "none", "soft", "smile", "lantern", "staff", "none", "graceful", "ribbon", "#f6f0e0", "#7aa0d8", "#f4dcc8", "#c8a070"),
  ["Mina Pearl, priestess of the Quiet Lantern. I am new at this. Please forgive me if I pray out loud at the wrong moment.", "I can heal, and I can bless a door so it sticks shut. I have used the second more than the first.", "Thank you for asking me. Nobody asks the new priestess. I will do my very best."],
  "medic", "staff", "Priestess", dict(role="medic", heal=dict(everyMs=12000, amount=3), everyMs=2300, buffText="Mina heals 3 HP every 12 seconds and clears poison."), life("Reach the Kingdom of Wisdom's Sacred Forest", dict(places=["ws_forest"]), ["It is so peaceful here. I think the Lantern would like it. I said a small prayer for you. It was a polite one.", "Take this. I blessed it. It might even work."], dict(gold=100)), None),
 ("cora_field", "Cora Field", "human", "Human", "Farm girl turned adventurer", 23, "ws_stalls", L("female", "athletic", "braid", "none", "soft", "smile", "pasture", "basket", "none", "grounded", "ribbon", "#4a7a6a", "#e8c8a0", "#f0d0b0", "#a85a30"),
  ["Cora Field. I milk cows, mend fences and, apparently, I can swing a pitchfork well enough to scare a goblin. Who knew.", "My uncle said an adventure is just a very long chore. So far he has been right every day.", "I can carry anything, cook anything, and I hum when I am nervous. Sorry in advance."],
  "chatter", "spear", "Farm girl", dict(weapon="spear", hit=4, everyMs=1100), life("Gather 20 logs together", dict(chopped=20), ["Wood stacks like hay. I could do this all day. I am a little worried that I could.", "Take this. It is a jar of cream, and also a spear. I could not decide."], dict(classes=["spear", "dagger"])), None),
 ("wyn_hex", "Wyn Hex", "human", "Human", "Witch for hire", 29, "ws_library", L("female", "lean", "long", "none", "angular", "confident", "hexweave", "wand", "none", "watchful", "cape", "#3a2060", "#a070d8", "#f0d8c8", "#4a2a6a"),
  ["Wyn Hex, witch for hire. Curses, cures and the occasional lovely evening. First consultation is free. Second is more fun.", "I am what the guilds call 'unconventional'. I am what the street calls 'that one'.", "I will join you. There is a rumor of something worth reading at the other end, and I never miss a rumor."],
  "planner", "wand", "Witch", dict(weapon="wand", hit=6, everyMs=1000), life("Mine 20 rocks together", dict(mined=20), ["Rocks, rocks and more rocks. The earth is a terrible conversationalist. You, at least, make noise.", "Take this. It is mine and it is very pleased to be."], dict(classes=["wand", "staff"])), None),
 ("gwyn_ledger", "Gwyn Ledger", "human", "Human", "Guild clerk, former", 26, "dr_hall", L("female", "lean", "bob", "glasses", "soft", "calm", "inkcoat", "book", "slung pouch", "watchful", "scarf", "#243a68", "#e0b43c", "#f0d4bc", "#6a4a2a"),
  ["Gwyn Ledger, guild clerk. Former. I handled the paperwork for four hundred monster hunts and never once went on one. I would like to see what the forms were about.", "I can find any contract, any clause and any loophole. Combat, less so, but I carry a very heavy stamp.", "Please bring me back with a report. I would hate to lose a good record."],
  "planner", "staff", "Guild clerk", dict(weapon="staff", hit=4, everyMs=1150), life("See 3 towns together", dict(towns=3), ["Three towns, and not one had a queue. I do not trust it. I will keep an eye on the paperwork.", "Take this. It is a receipt. It is also, possibly, a very good luck charm."], dict(gold=90)), None),
 ("dorra_stoneblow", "Dorra Stoneblow", "dwarf", "Dwarf", "Dwarf shaman", 61, "dr_forge", L("female", "athletic", "braid", "none", "mature", "confident", "hearthhide", "staff", "none", "grounded", "sash", "#a86a3a", "#2aa8a0", "#e0b090", "#9a9aa8"),
  ["Dorra Stoneblow, shaman of the Deep Hearth. I talk to rocks. They are surprisingly rude.", "I am short, loud and right more often than I should be. I also carry a catalyst bag that you should not ever open.", "You have a good gait. Steady. I will walk with you, but I will not be carried."],
  "bard", "staff", "Dwarf shaman", dict(weapon="staff", hit=6, everyMs=1100), life("Mine 20 rocks together", dict(mined=20), ["The stone here sings, a low and sensible hum. You swing your pick with care. It likes that.", "Take this. Stone shapes itself if you ask nicely. I asked."], dict(classes=["staff", "hammer"])), None),
 ("tor_kheth", "Tor Kheth", "beastfolk", "Lizard-folk", "Lizard-folk priest", 34, "dr_harbor", L("male", "tall", "swept", "none", "angular", "calm", "sunscale", "staff", "none", "grounded", "sash", "#e08a2a", "#f0c050", "#8ab878", "#4a7a4a"),
  ["Tor Kheth, priest of the Slow Sun. I eat cheese, I pray to the ancestors, and I fight with a tail that I do not like to talk about.", "Oh, the words are easy. Cheese is the soul of a good journey, my friend. Cheese.", "I will walk with you. You are warm. Many here are not, and a lizard notices."],
  "captain", "spear", "Lizard-folk priest", dict(weapon="spear", hit=6, everyMs=1100), life("Travel together for 3 days", dict(days=3), ["Three suns, and no one has tried to eat me. A good sign. We have a fine party.", "Take this. It is blessed, and also very well made."], dict(classes=["spear", "sword"])), None),
]
ids = {p[0] for p in P}
NJ["npcs"] = [n for n in NJ["npcs"] if n["id"] not in ids]; FJ["followers"] = [f for f in FJ["followers"] if f["id"] not in ids]
grp = CH["people"].setdefault("Wanderers (proposed)", [])
for k, (pid, name, species, kin, role, age, where, Lk, lines, arch, weapon, label, extra, lf, kinFrom) in enumerate(P):
    bx, by = B[where]["door"][0], B[where]["door"][1] + 2; wname = B[where]["name"]; x, y = free(bx, by)
    NJ["npcs"].append({"id": pid, "name": name, "x": x, "y": y, "cloak": Lk["primary"], "skin": Lk["skin"], "role": role, "where": wname, "lines": lines, "doing": [f"{role.split(' at ')[0].split(' of ')[0]}, resting a moment."], "proposed": True, "still": True,
        "bio": f"{kin}. {role}. PROPOSED character, DRAFT lines.", "likes": ["green_tea"], "tags": "original fantasy RPG Wanderers character"})
    r = rec(pid, name, age, 66000 + k, Lk); r["kingdom"] = "Wanderers"; r["variant"] = "exp1_wanderer_" + pid; r["species"] = species
    if pid == "nila_dawnflare": r["propColor"] = "#e8c040"   # her gold bow
    SJ["people"][pid] = r
    upsert(grp, {"name": name, "where": wname, "who": f"{kin}. {role}, age {age}.", "unique": f"{role}.", "design": {"appearance": f"{Lk['hairstyle'].capitalize()} hair, {Lk['outfit']}.", "signature": Lk["prop"], "hook": "Wanderers."}, "setting": "Wanderers", "proposed": True}, "name")
    bk = BANKS[arch]; join = list(bk["join"]); join[0] = lines[0]; ex = dict(extra)
    fol = {"id": pid, "role": "combat", "roleLabel": label, "weapon": weapon, "hit": 3, "everyMs": 1000, "join": join[0], "advice": [], "buffName": name.split()[0] + "'s Way",
        "talk": {"join": join, "kinship": bk["kin"], "romance": bk["rom"], "later": {"any": bk["lany"], "kinship": bk["lkin"], "romance": bk["lrom"]}}}
    fol.update({kk: ex[kk] for kk in ("weapon", "hit", "everyMs", "role", "heal", "buffText") if kk in ex})
    if fol["role"] == "medic": fol.pop("weapon", None)
    if kinFrom: fol["kinFrom"] = kinFrom
    fol["life"] = lf; FJ["followers"].append(fol)
# Onette: she asks to charge groups of foes and goblins, then calls for you
for f in FJ["followers"]:
    if f["id"] == "onette_ursula":
        f["charge"] = {"minFoes": 3, "goblins": 2, "cooldownMs": 45000, "ms": 3200, "mult": 1.7,
          "ask": ["A pack of them! May I charge? It is, after all, what I am for.", "Three foes is practically a formality. Permission to charge!", "I shall deal with this rabble. Do try to keep up."],
          "askGoblins": ["Goblins! Oh, how tedious. Permission to charge, and then I shall never speak of it.", "Goblins, a whole nest of them. May I charge? I promise to be tactful.", "Goblins. Of course. Stand back, I shall be magnificent."],
          "callBack": ["Ah. A little help, please! They are more numerous than advertised!", "Back up! I did not think they would bite back so much!", "Now would be an excellent time to help me. Not that I need it. Help me."]}
        f["talk"]["join"][1] = "I did not run from the Dawnshield Knights. I merely discovered a more worthwhile company. You, for instance. For now."
        f["talk"]["join"][2] = "Yes, I will travel with you. I expect clear orders, decent meals, and the chance to charge something at least once a day."
        f["talk"]["kinship"][0] = "I did not expect to like you this quickly. I assure you it is a purely tactical fondness. It has simply not been tested yet."
# pairs: two followers who know each other talk when both travel with you
FJ["pairs"] = [
 {"a": "nila_dawnflare", "b": "elin_dawnflare", "talks": [
   [["Nila", "Elin! Cousin! I was told you had been rescued. You look... very well rescued."], ["Elin", "Nila Dawnflare, as I live. The side of the family nobody invites. You have not changed at all, and I mean that fondly."], ["Nila", "It is good to be in a party with you. And you, captain, thank you for keeping both of us around."], ["Elin", "Truly. You keep strange company. We are glad of it."]],
   [["Elin", "Do you remember the garden, Nila? Aunt Sael with the snail?"], ["Nila", "I remember. I also remember you saying it was not the snail's fault. It was the snail's fault."], ["Elin", "It was always the snail's fault."]],
   [["Nila", "Three princesses in one family, and none of us have a decent crown."], ["Elin", "We have swords and bows. They fit better."]]]},
 {"a": "onette_ursula", "b": "nila_dawnflare", "talks": [
   [["Onette", "An elf with a bow. How wonderfully traditional. Do shoot in the right direction."], ["Nila", "I will shoot whatever you charge at, Onette. You will find it is the same direction."]],
   [["Nila", "You ask to charge a great deal, Onette."], ["Onette", "It is the only reasonable way to meet a foe. You loose arrows. I provide the dramatic ending."]]]},
 {"a": "onette_ursula", "b": "mina_pearl", "talks": [
   [["Mina", "Onette, please do not charge the big one. I just learned a very small prayer."], ["Onette", "A very small prayer for a very large rush. Quite fitting. Say it anyway."]]]},
]
save("data/followers.json", FJ); save("data/npcs.json", NJ); save("docs/lore/characters.json", CH, 2)
txt = (R / "data/sprites.json").read_text(); a = txt.index('\n "people": '); b = txt.index('\n "mobs": ')
(R / "data/sprites.json").write_text(txt[:a] + '\n "people": ' + json.dumps(SJ["people"], indent=1, ensure_ascii=False).replace("\n", "\n ") + "," + txt[b:])
women = sum(1 for p in P if p[7]["gender"] == "female")
print(f"Wanderers built: {len(P)} people ({women} women), all follower eligible, Onette charges, 3 pairs")
