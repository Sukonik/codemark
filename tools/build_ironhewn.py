#!/usr/bin/env python3
"""v0.26.8 The Ironhewn (DRAFT): Yuhold's greatsword guild. Idempotent.
Sigrun Bjorn already exists (registry, data/npcs.json); she gains a follower entry. The hall is in tools/build_world.py.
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
upsert(gj["guilds"], {"id": "ironhewn", "name": "The Ironhewn", "kind": "combat", "weapon": "Greatsword", "leader": "Sigrun Bjorn", "base": "Yuhold",
  "blurb": "Greatsword fighters who train in the snow and respect endurance more than titles. They do not duel. They finish. DRAFT guild.",
  "join": {"gold": 190, "skills": {"melee": 8}}, "perk": {"damage": 1}, "perkText": "+1 damage while you wield the Ironhewn Greatsword (it heals you as you strike)",
  "crest": "combat:ironhewn", "weaponId": "ironhewn_blade", "armoryLine": "Sigrun sets the Ironhewn Greatsword in your hands and steps back, grinning. \"It is taller than you. Do not let it know.\"" })
save("data/guilds.json", gj)
wj = load("data/weapons.json")
upsert(wj["weapons"], {"id": "ironhewn_blade", "name": "Ironhewn Greatsword", "family": "greatsword", "tier": "guild", "guild": "ironhewn", "guildName": "The Ironhewn", "type": "Greatsword", "buff": "lifesteal", "color": "#b8c4d4",
  "blurb": "Slow and enormous, forged by the Forgewrights and hardened in snow. It hits everything in front of you and heals you as you strike. DRAFT.", "source": {"kind": "join", "ref": "ironhewn"}})
for g in wj["guilds"]:
    if g["id"] == "ironhewn": g["built"] = True
save("data/weapons.json", wj)
cj = load("data/crest.json")
upsert(cj["deeds"], {"id": "combat:ironhewn", "category": "combat", "name": "Ironhewn Fighter", "icon": "sword", "description": "Join the Ironhewn in Yuhold.", "when": {"type": "guild", "id": "ironhewn"}})
save("data/crest.json", cj)
fj = load("data/followers.json"); F = fj["followers"]
def talk(j, k, r, a, lk, lr): return {"join": j, "kinship": k, "romance": r, "later": {"any": a, "kinship": lk, "romance": lr}}
upsert(F, {"id": "sigrun_bjorn", "role": "combat", "roleLabel": "Ironhewn guild head", "guild": "ironhewn", "weapon": "ironhewn_blade", "hit": 8, "everyMs": 1600,
  "join": "A greatsword wants a wide road. Walk with me and I will clear one.",
  "advice": [{"on": "place", "place": "yuhold", "text": "Heat is for smiths. We train in the cold. Come find me when your hands stop shaking."}, {"on": "night", "text": "Night is when the endurance counts. Keep walking."}],
  "buffName": "Avalanche Crown", "buffText": "an Ironhewn head at your side: slow, enormous swings that hit everything in front of you", "guildNudge": "Join the Ironhewn at the hall in Yuhold, and I will walk with you. Bring some stamina.",
  "talk": talk(["I laugh loudly because the sword is quiet.", "Titles are paper. Endurance is the whole job.", "I train in snow. It tells the truth about your feet.", "A big sword forgives a small mistake and punishes a lazy one.",
    "Swing from the hips and finish from the heart.", "The Forgewrights made this blade. I only taught it manners.", "Everyone in the Ironhewn has fallen over in the snow. That is how you know them.", "Eat first, swing second, laugh third. In that order."],
   ["You keep walking when it hurts. That is the whole guild, right there.", "Friend. I will carry the front. You carry the laughing.", "Come, I will show you the stance that stops an avalanche. It is mostly standing still.", "You eat after the fight, not before. Good habit."],
   ["I swing big at everything but this. This I handle slowly.", "Stand beside me in the cold. It is warmer than it sounds.", "If I laugh too loudly, it is nerves. Pretend you did not notice.", "I braided my hair for you. It took three tries and a sword.",
    "Walk the cold stairs with me. I will not count them.", "A sword that big is lonely. I stopped being lonely the day you arrived."],
   ["Steady.", "Swing big."], ["Friend. The cold is better with you."], ["Stay close."])})
save("data/followers.json", fj)
ch = load("docs/lore/characters.json")
for g in ch["combat_guilds"]:
    if g["name"] == "The Ironhewn": g["built"] = True
save("docs/lore/characters.json", ch, 2)
print("ok ironhewn")
