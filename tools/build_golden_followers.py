#!/usr/bin/env python3
"""Golden Society -> recruitable followers, signature merchandise and estate data (v0.37.4).
Idempotent. Run after build_golden_society.py and build_golden_npcs.py, before build_world.py.
Lore here is DRAFT until Nate reviews it."""
import json, pathlib
R = pathlib.Path(__file__).resolve().parent.parent
J = lambda p: json.loads((R / p).read_text())
def W(p, o): (R / p).write_text(json.dumps(o, indent=1, ensure_ascii=False) + "\n")

G = J("data/golden_society.json")
FOL = J("data/followers.json")
ITM = J("data/items.json")

# One signature item per estate: exclusive merchandise sold in the estate shop.
SIG = {
 "gia_rosavelle": ("Rosegold Charm Bracelet", 90), "bella_kingsley": ("Golden Crown Music Box", 150),
 "jenna_larkwood": ("Larkwood Playbill Set", 55), "rena_hartwell": ("Hartwell Grand Supper Hamper", 60),
 "cora_kestrel": ("Kestrel Collector Pin", 50), "mya_thalia_storm": ("Stormhall Tour Pennant", 85),
 "vera_highgarden": ("Moonflower Silk Scarf", 65), "stella_highgarden": ("Starflower Hair Comb", 45),
 "gina_castellan": ("Ironheart Training Wraps", 70), "priya_chandara": ("Chandara Silk Perfume", 120),
 "kira_kingswell": ("Kingswell Couture Handbag", 190), "klea_kingswell": ("Golden Strength Tonic Set", 75),
 "kora_kingswell": ("Emerald Herbal Tea Tin", 70), "madi_bellrose": ("Bellrose Rouge Compact", 55),
 "gala_goldshield": ("Sunshield Saddle Blanket", 110), "dara_lyravale": ("Azure Rhythm Travel Silk", 100),
}
# What each member says. Plain, direct, no em dashes. DRAFT.
LINE = {
 "gia_rosavelle": "Rosegold Manor is open to you. Come see the showroom, and bring someone worth dressing.",
 "bella_kingsley": "Music pays for itself when the room is full. Join me and I will fill the palace.",
 "jenna_larkwood": "A good house has a good stage. Mine is yours, any night you want it.",
 "rena_hartwell": "I run a grand inn and a tidy ledger. You will want both on your side.",
 "cora_kestrel": "Collectors talk, and I listen. Let me show you what the market is quietly chasing.",
 "mya_thalia_storm": "Stormhall is loud on purpose. Bring your boots, we have a show to run.",
 "vera_highgarden": "Moonflower Villa is quiet in the evenings. Come and rest between your roads.",
 "stella_highgarden": "Starflower House has a spare room and a very good mirror. Welcome.",
 "gina_castellan": "Ironheart Keep has an arena and an honest wall. I will fight beside you.",
 "priya_chandara": "Silk, scent and a very good eye for people. The palace is yours to use.",
 "kira_kingswell": "Kingswell makes fashion for the whole kingdom. I make time for friends. Come in.",
 "klea_kingswell": "Strength comes from rest as much as work. Golden Strength Manor does both.",
 "kora_kingswell": "I grow what I serve. Emerald Sanctuary has a table waiting for you.",
 "madi_bellrose": "Bellrose Villa has music and a bed that is better than it looks. Stay a while.",
 "gala_goldshield": "Sunshield Citadel has the best armor and horses I can find. I ride with you.",
 "dara_lyravale": "I sing, I trade, I travel. Azure Rhythm is home, but the road is better with company.",
}
def TALK(name, est, prof):
    short = name.split()[0]
    return {
     "join": [f"Thank you for the trust. {est} is open to you now, and its income is yours whether I am traveling or not.",
              f"{prof} is how I earn my keep. You do not owe me anything for it.",
              "Sleep at my estate any night you like. The bed is made.",
              "I travel light, but I notice everything. Ask me what I think of a town and I will tell you honestly.",
              "If the ledger ever looks thin, tell me. I would rather fix it early than apologize late.",
              "A good name takes years to build and one bad deal to lose. Let us keep ours clean.",
              f"People call me {short} and they usually mean it kindly. You can too.",
              "Lead on. I have a good feeling about this road."],
     "kinship": [f"Ten days on the road teaches a person plenty. You are good company, and I do not say that to everyone.",
                 "I keep a chair at the estate for you. Nobody else is allowed to sit in it.",
                 "Friends tell each other the truth. So here it is: you are better at this than you think.",
                 "If you ever need a quiet room, a hot meal or a loan, my door is open."],
     "romance": ["Twenty days. I did not expect to feel this settled. Stay close.",
                 f"I used to measure a day by what it earned. Now I measure it by who was in it.",
                 "I could manage three estates and still lose track of time beside you.",
                 "Say the word and I will clear my whole week for you.",
                 "You make the road feel like a short walk home.",
                 "Whatever comes next, I want you in the room for it."],
     "later": {"any": [f"{est} is running well. Check the ledger when you are in the mood for good news.",
                       "Ask me about the shop if you want something nobody else sells."],
               "kinship": ["I told the staff you are family. They set an extra place for you."],
               "romance": ["The estate feels brighter when you are on the guest list."]}}

est = {"note": "Golden Society estates (v0.37.4). Data for the estate engine. Lore and numbers are DRAFT until Nate reviews them.",
       "ledgerDays": 14, "restHeal": 1.0, "banners": [], "members": {}}
est["banners"] = [
 {"id": "gold", "name": "Gold and Ivory", "color": "#d8b04a"}, {"id": "emerald", "name": "Emerald", "color": "#0f6b52"},
 {"id": "rose", "name": "Rose", "color": "#c9577a"}, {"id": "azure", "name": "Azure", "color": "#3a78c8"},
 {"id": "silver", "name": "Silver Moon", "color": "#c4ccd8"}, {"id": "plum", "name": "Plum", "color": "#6b3a7a"}]

ids = {f["id"] for f in FOL["followers"]}
nid = {i["id"] for i in ITM["items"]}
for m in G["members"]:
    mid, short = m["id"], m["name"].split()[0]
    combat = bool(m.get("combat"))
    d = {"id": mid, "role": "combat" if combat else "advice",
         "roleLabel": "Fist and blade combat" if combat else "Estate and trade advice",
         "society": True, "join": LINE[mid],
         "advice": [{"on": "night", "text": f"{m['estate']} is not far if you want a proper bed tonight."}],
         "buffName": "Golden Society Estate", "buffText": f"Your deed to {m['estate']} pays {m['gold'][0]} to {m['gold'][1]} gold a day, even when {short} travels",
         "talk": TALK(m["name"], m["estate"], m["prof"].lower().capitalize())}
    if combat:
        d.update({"weapon": "sword" if mid == "gala_goldshield" else "dagger", "hit": 3, "everyMs": 1300,
                  "advice": d["advice"]})
    if mid in ids: FOL["followers"] = [x for x in FOL["followers"] if x["id"] != mid]
    FOL["followers"].append(d)
    iid = "gs_" + mid.split("_")[0]
    nm, val = SIG[mid]
    ITM["items"] = [x for x in ITM["items"] if x["id"] != iid]
    ITM["items"].append({"id": iid, "name": nm, "value": val, "color": m["look"]["fit"][2] if "fit" in m["look"] else "#d8b04a",
                         "icon": "gem", "cat": "trade", "blurb": f"Exclusive to {m['estate']}."})
    est["members"][mid] = {"estate": m["estate"], "kingdom": m["kingdom"], "gold": m["gold"], "ware": iid,
                           "price": val * 2, "wareName": nm, "text": m["estateText"],
                           "banner": ["gold", "emerald", "rose", "azure", "silver", "plum"][len(est["members"]) % 6]}
FOL["note"] = FOL.get("note", "")
W("data/followers.json", FOL); W("data/items.json", ITM); W("data/estates.json", est)
print(len(G["members"]), "members ->", len(FOL["followers"]), "followers")
