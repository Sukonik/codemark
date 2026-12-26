#!/usr/bin/env python3
"""v0.45.6 Kingdom 9: the Sixteen of the Platinum Society and their manors (DRAFT). Run AFTER build_k9_wildlife.py. Idempotent.
Each of the sixteen estate sites now has a manor and its owner standing at the door, plus the quest "Meet the Sixteen" at the Society Guest Hall.
Names, professions, manors, staff and gold per day come from the proposal in docs/plans/kingdom-9-platinum-society.md; lines are our own and DRAFT.
Staff, interiors, daily profits, partnerships and pets come in later slices. Player text: no em dashes."""
import json, pathlib, copy
R = pathlib.Path(__file__).resolve().parent.parent
load = lambda p: json.loads((R / p).read_text()); save = lambda p, o, ind=1: (R / p).write_text(json.dumps(o, indent=ind, ensure_ascii=False) + "\n")
def upsert(lst, o, key="id"):
    for i, x in enumerate(lst):
        if x.get(key) == o[key]: lst[i] = o; return
    lst.append(o)
# id: gender, age, hair, headwear, outfit, primary, accent, look, roof, role, [lines]
M = {
 "jon_timber": ("male", 36, "short", "none", "coat", "#a04a8a", "#f0d878", "velvet", "#8a4a7a", "Singer and entertainer", ["Jon Timber. Singer, dancer, professional charmer. Two of those are jobs.", "The cherry blossoms were my idea. The rabbits arrived on their own, and I have not had the heart to ask them to leave.", "Stand still a moment. There is a song in the air. There usually is."]),
 "sean_carnival": ("male", 48, "slick", "none", "coat", "#2a3a5a", "#c8b878", "redhall", "#3a3a5a", "Investor and music executive", ["Sean Carnival. I invest in things before they are obvious. You are, I notice, not yet obvious.", "Every mandarin tree on this hill was a partnership. The trees did not read the contract, and they are doing wonderfully.", "Be measured. Be early. Pour the tea slowly so the other person speaks first."]),
 "pat_fishman": ("male", 40, "waves", "none", "tunic", "#3a8aa8", "#f0e8c8", "quayhouse", "#3a7aa0", "Musician and coastal resort owner", ["G'day. Pat Fishman. Resort, boat, guitar, in that order, depending on the wind.", "The bay is flat and warm and honestly the best thing I have ever invested in. Swim whenever you like.", "Beach party Saturday. Bring nothing. Well, bring a hat."]),
 "gene_bowman": ("male", 44, "spiky", "glasses", "coat", "#3a6a7a", "#d8d890", "pagoda", "#4a6a7a", "Electronic producer and sound engineer", ["Gene Bowman. I make sounds that have not been invented yet, then I invent a reason for them.", "The oolong grows on the slope behind the house. It likes bass. I have no evidence. It tastes better.", "If you hear a hum at night, it is the garden. Or the studio. Both are fine."]),
 "nako_gold": ("male", 39, "swept", "none", "coat", "#c9a43a", "#2a3a5a", "forum", "#c9a43a", "Tech entrepreneur and inventor", ["Nako Gold. Inventor, musician, investor, and a very lazy cook.", "I built the lanterns on the lake to answer to a tune. They answer to about half of them. We are working on the other half.", "Lumen? Your little light? I would very much like to take her apart and put her back together better. I will ask nicely first."]),
 "hank_bushman": ("male", 42, "buzz", "straw hat", "leather", "#5a6a3a", "#d8c890", "lodge", "#5a6a3a", "Electronic musician and woodland lodge owner", ["Hank Bushman. I run the lodge, and I make the noises that echo around it.", "The plains are quiet at dawn. I record the quiet, then I turn it up until the owls complain.", "Hunting season is a suggestion here. We bag pheasant and photographs, in that order of fuss."]),
 "harold_scoot": ("male", 50, "slick", "none", "coat", "#8a2a2a", "#f0d878", "redhall", "#8a2a2a", "Electronic performer and entertainment magnate", ["Harold Scoot. I have filled arenas, and I have filled the cliffs. The cliffs are louder.", "Thunderwave Palace gets its name from the sea. We just hired the percussion.", "If you want to be on the guest list, be loud once and charming twice."]),
 "benji_goldman": ("male", 37, "short", "none", "tunic", "#8a7a4a", "#f0e8d0", "sukiya", "#8a7a4a", "Melodic producer and luxury host", ["Benji Goldman. Producer, host, and a person who has stopped apologizing for liking soft pillows.", "Goldsound Villa has a room for every mood. The seventh is just for sighing.", "The lake is loudest at night. Come and sit. I will do the tea."]),
 "willow_moonvale": ("female", 29, "braid", "none", "robe", "#6a8a6a", "#e8d8f0", "teahouse", "#6a8a6a", "Musician, artist and gardener", ["Willow Moonvale. I grow, I paint, I hum. The order depends on the weather.", "The sanctuary is open to anyone gentle with plants. The plants will tell me if you are not.", "My cat, Sage, has opinions about visitors. She is usually right."]),
 "amy_zandy": ("female", 31, "waves", "none", "dress", "#a04a6a", "#f0c0d0", "velvet", "#a04a6a", "Performer and fashion designer", ["Amy Zandy. Performer, designer, theatre owner. The velvet curtain is mine and so is the opinion about your hat.", "The Velvet Theatre opens at eight. Dress for it. Everyone else will.", "I design for people who say they do not care about clothes. They care the most."]),
 "dia_valentine": ("female", 33, "updo", "none", "gown", "#9ab0c8", "#f0f0f8", "machiya", "#9ab0c8", "Jewelry designer and entertainer", ["Dia Valentine. I make small things that cost large amounts, and I enjoy both parts.", "A diamond is only carbon with good publicity. I am the publicity.", "Come to the Court. I will show you the bracelet that took a year and a very patient cat."]),
 "alice_lucky": ("female", 34, "ponytail", "none", "dress", "#d0a030", "#2a2a3a", "forum", "#d0a030", "Entertainer, merchant and investor", ["Alice Lucky. Everyone assumes I got lucky. I did. Then I worked every day after.", "The palace has a room full of gold cats. It is not subtle. I am not subtle.", "Make a wish at the fountain. Then do something about it."]),
 "ruby_rose": ("female", 30, "long", "none", "dress", "#a02a3a", "#f0d0d0", "velvet", "#a02a3a", "Fashion entrepreneur and club owner", ["Ruby Rose. Fashion, music, a private club with a very long guest list and a very short bouncer.", "The villa sits on the cliff so the sunsets have to come to me.", "My dog Ruby thinks she is the owner. She might be. Do not argue with her."]),
 "jade_ash": ("female", 32, "bun", "none", "dress", "#2a8a6a", "#f0e0a0", "sukiya", "#2a8a6a", "Musician and tropical resort owner", ["Jade Ash. Island music, island rules: slow down and it will find you.", "The palace is open to the breeze on every side. We lose a hat a week. We call it tithing.", "If you swim, swim toward the sunset. It is the polite direction."]),
 "ashley_luna": ("female", 31, "bob", "none", "gown", "#5a4a8a", "#e0d8f8", "shoin", "#5a4a8a", "Musician and hospitality host", ["Ashley Luna. I sing when it is dark and pour tea when it is dusk.", "The Moonlight Estate has a deck over the water. The stars are better there. I did not arrange that, but I will take credit.", "My cat, Luna, owns the best chair in the house. She is on it now. Do not take it."]),
 "shani_lee": ("female", 32, "pixie", "none", "gown", "#c0802a", "#f8e8c0", "pagoda", "#c0802a", "Musician and luxury hospitality host", ["Shani Lee. Welcome to the Golden Orchid. Please touch nothing and enjoy everything.", "The orchids are older than the palace. We built around them out of respect.", "There is a path behind the palace that goes into the jungle. I have been told not to mention it. I have not mentioned it."])}
PJ = load("data/platinum.json"); WJ = load("data/world.json"); NJ = load("data/npcs.json"); SP = load("data/sprites.json"); CJ = load("docs/lore/characters.json"); grp = CJ["people"].setdefault("The Platinum Society (proposed)", [])
for s in PJ["sites"]:
    pid = s["member"]; g, age, hair, hw, outfit, prim, acc, look, roof, role, lines = M[pid]; x0, y0 = s["rect"][0], s["rect"][1]
    b = {"id": "pt_manor_" + s["id"], "name": s["manor"], "kind": "hall", "look": look, "x": x0 + 1, "y": y0 + 1, "w": 8, "h": 4, "roof": roof, "keeper": s["name"], "door": [x0 + 5, y0 + 5],
         "lines": [f"The {s['manor']}. A brass plate by the gate reads: {s['name']}.", f"A red-lacquered gate stands open. A household of about {s['staff']} keeps it running.", "Visitors are welcome in the garden. The house itself is by invitation."]}
    upsert(WJ["buildings"], b)
    upsert(NJ["npcs"], {"id": pid, "name": s["name"], "x": x0 + 7, "y": y0 + 5, "cloak": prim, "skin": "#d8a878", "role": role, "where": f"{s['manor']}, Kingdom 9", "lines": lines, "proposed": True, "still": True, "bio": f"{role}. Member {s['id']} of the Platinum Society. PROPOSED character, DRAFT lines.", "likes": ["green_tea"], "tags": "original fantasy RPG Kingdom 9 character"})
    base = SP["people"]["lian_quill" if g == "female" else "bo_vesper"]; r = copy.deepcopy(base)
    r.update(name=s["name"], variant="exp1_platinum_" + pid, seed=47000 + int(s["id"]), gender=g, hairstyle=hair, headwear=hw, outfit=outfit, primary=prim, accent=acc, age=age, face="mature" if g == "female" else "round", kingdom="Platinum (Kingdom 9)"); SP["people"][pid] = r
    upsert(grp, {"name": s["name"], "where": f"{s['manor']}, Kingdom 9", "who": f"{role}, age about {age}. Platinum Society member {s['id']}.", "unique": "One of the sixteen influential houses of the island of Platinum.", "design": {"appearance": "See sprite recipe.", "signature": s["manor"], "hook": role}, "setting": "Kingdom 9", "proposed": True}, "name")
    s["built"] = True; s["npc"] = pid
PJ["signs"] = [x for x in PJ["signs"] if not x["id"].startswith("sign_site_")]
for s in PJ["sites"]: s["rect"] = s["rect"]
save("data/platinum.json", PJ); save("data/world.json", WJ)
# tidy the ground under each manor, and the front gate
rows = [list(r) for r in WJ["rows"]]
for b in WJ["buildings"]:
    if b["id"].startswith("pt_manor_"):
        for yy in range(b["y"], b["y"] + b["h"] + 1):
            for xx in range(b["x"] - 1, b["x"] + b["w"] + 1):
                if rows[yy][xx] not in "~H": rows[yy][xx] = "P" if yy == b["y"] + b["h"] else "."
WJ["rows"] = ["".join(r) for r in rows]; save("data/world.json", WJ)
txt = (R / "data/sprites.json").read_text(); a = txt.index('\n "people": '); b2 = txt.index('\n "mobs": ')
(R / "data/sprites.json").write_text(txt[:a] + '\n "people": ' + json.dumps(SP["people"], indent=1, ensure_ascii=False).replace("\n", "\n ") + "," + txt[b2:])
save("data/npcs.json", NJ); (R / "docs/lore/characters.json").write_text(json.dumps(CJ, indent=1, ensure_ascii=False) + "\n")
# Meet the Sixteen
for n in NJ["npcs"]:
    if n["id"] == "orla_sterling": n["quest"] = "meet_the_sixteen"
save("data/npcs.json", NJ)
QZ = load("data/quests.json")
upsert(QZ["quests"], {"id": "meet_the_sixteen", "title": "An Invitation to High Society", "giver": "orla_sterling", "kind": "chain", "mapPin": True, "appearsWhen": [{"type": "discovered", "id": "platinum"}],
  "hint": "Orla Sterling at the Society Guest Hall in Northern Platinum Harbor will get you an invitation if you are seen.",
  "done": [["Orla Sterling", "Sixteen names, sixteen hellos. The cloth comes off the list today. You are on the other side of it now."]],
  "reward": {"gold": 2000, "flags": {"platinumSociety": True}},
  "steps": [{"text": "Hear Orla Sterling out at the Society Guest Hall.", "dialog": [["Orla Sterling", "The Society likes to be met in person. Walk the island. Visit the manors. Say hello to eight of them and I will call it an invitation."], ["Orla Sterling", "All sixteen, and I will lift the cloth off the list. Each house is marked by a gate and a person waiting at the door."]]},
   {"text": "Meet eight of the sixteen.", "wait": {"flag": "ptMet8"}, "mapTargets": [{"npc": "jon_timber"}, {"npc": "sean_carnival"}, {"npc": "dia_valentine"}], "again": [["Orla Sterling", "Eight of the sixteen. Start at the harbor and the plaza. They gossip, so the rest will know you by lunch."]]},
   {"text": "Meet all sixteen.", "wait": {"flag": "ptMet16"}, "mapTargets": [{"npc": "ashley_luna"}, {"npc": "shani_lee"}], "again": [["Orla Sterling", "The last two live on the Orchid Coast beside the jungle trails, at opposite ends. Do not mention the path behind the palace."]]},
   {"text": "Go back to Orla Sterling.", "dialog": [["Orla Sterling", "All sixteen. Not many manage that in a month. Welcome to the Society, such as it is."]]}]})
save("data/quests.json", QZ)
CR = load("data/crest.json"); upsert(CR["box"]["awards"], {"id": "story:platinum_society", "category": "story", "name": "Platinum Society", "icon": "crown", "description": "You met all sixteen houses of the island of Platinum.", "when": {"type": "flag", "id": "platinumSociety"}}); save("data/crest.json", CR)
print("k9 estates built:", len(PJ["sites"]))
