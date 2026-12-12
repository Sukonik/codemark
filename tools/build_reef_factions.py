#!/usr/bin/env python3
"""v0.33.4 Reef Factions and Ketak Missions (DRAFT). Idempotent. Run after build_coral_square.py, before build_world.py.
Four reef factions (Current-Pilots, Coral-Splicers, Pearl-Wardens, Vent-Tappers) each take one hand-in from you for gold, a keepsake and their favor.
Oren Vale of the Ketak Guild then runs three missions; each rank sharpens the Thatch siblings' signature powers. Player-facing text: conversational, no em dashes."""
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
ij = load("data/items.json")
for iid, name, col, bl in [("pilot_ribbon", "Pilot's ribbon", "#2a7ad0", "A blue silk ribbon the Current-Pilots tie to a diver they trust."),
                           ("splicer_graft", "Splicer's graft", "#e8806a", "A living coral graft in a little glass tube. It will outlast you."),
                           ("warden_pin", "Warden's pearl pin", "#ece8e0", "A pearl pin worn by the Pearl-Wardens. It means the clams like you."),
                           ("tapper_lantern", "Tapper's vent lantern", "#e8e040", "A tiny lantern fed by a warm vent. It never goes out.")]:
    upsert(ij["items"], {"id": iid, "name": name, "value": 70, "color": col, "icon": "gem", "cat": "treasure", "blurb": bl})
save("data/items.json", ij)
nj = load("data/npcs.json"); N = nj["npcs"]; sj = load("data/sprites.json")
get = lambda i: next(x for x in N if x["id"] == i)
def faction(nid, flag, has, gift, gold, xp, hint, said, done_log):
    n = get(nid); base = [l for l in n["lines"] if not l.startswith("[faction]")]
    n["lines"] = base[:3] + [hint]
    n["stages"] = [{"if": [], "unless": [flag], "has": has, "take": has, "set": [flag], "give": {gift: 1}, "gold": gold, "xp": {"fishing": xp}, "toast": "A faction friend", "log": done_log, "lines": said}]
faction("bayu_arus", "pilotsFriend", {"sea_silk": 3}, "pilot_ribbon", 90, 80, "If you bring me 3 sea silk, I will weave you a pilot's ribbon and call you a friend of the Current-Pilots.",
        ["Sea silk, and good stuff. The Current-Pilots are glad to know you. Wear this ribbon and the channels will treat you kindly."], "Became a friend of the Current-Pilots")
faction("wulan_karang", "splicersFriend", {"coral_shard": 4, "sea_fan": 1}, "splicer_graft", 110, 80, "Bring me 4 coral shards and a sea fan and I will graft you a living keepsake and name you a friend of the Coral-Splicers.",
        ["Four shards and a fan. Patient work. Here is a graft from my own nursery. The Coral-Splicers count you a friend."], "Became a friend of the Coral-Splicers")
faction("ni_made_sekar", "wardensFriend", {"pearl": 2}, "warden_pin", 140, 90, "Bring me 2 pearls, gently found, and the Pearl-Wardens will call you a friend.",
        ["Two pearls, and not a clam harmed. I can tell by your hands. Take this pin. The Pearl-Wardens are glad of you."], "Became a friend of the Pearl-Wardens")
Lk = look("male", "lean", "short", "none", "calm", "smile", "tunic", "scroll", "none", "grounded", "sash", "#e0a02a", "#e8d098", "#2a2418", "#8a5a38", "#14100e", "#3a2418")
upsert(N, {"id": "dewa_bakti", "name": "Dewa Bakti", "x": 914, "y": 603, "cloak": Lk["primary"], "skin": Lk["skin"], "role": "Vent-tapper", "where": "Coral Square",
  "lines": ["Dewa Bakti, vent-tapper. I draw warm water and sulfur from the vents and sell it as comfort.", "Bring me 3 sulfur crystals and the Vent-Tappers will name you a friend and give you a vent lantern.", "Never stand over a vent when it sighs. It sighs hard."],
  "stages": [{"if": [], "unless": ["tappersFriend"], "has": {"sulfur_crystal": 3}, "take": {"sulfur_crystal": 3}, "set": ["tappersFriend"], "give": {"tapper_lantern": 1}, "gold": 120, "xp": {"mining": 80}, "toast": "A faction friend", "log": "Became a friend of the Vent-Tappers",
             "lines": ["Three clean crystals. Good. Here is a lantern that runs on a vent. The Vent-Tappers count you a friend."]}],
  "proposed": True, "bio": "Vent-tapper, Coral Square. PROPOSED character, DRAFT lines.", "likes": ["bread"], "tags": "original fantasy RPG Coral Square character"})
r = rec("dewa_bakti", "Dewa Bakti", 41, 33300, Lk); r["kingdom"] = "Coral Square (Thalassor)"; r["variant"] = "exp1_coral_dewa_bakti"; sj["people"]["dewa_bakti"] = r
# ---- Ketak Guild missions: three ranks, each sharpens the Thatch siblings' powers ----
o = get("oren_vale"); o["quest"] = "ketak_missions"
o["lines"] = o["lines"][:3] + ["Ketak missions are three: Survey, Chart and Deep Dive. Each one sharpens the Thatch crew's signature moves."]
o["stages"] = [
  {"if": [], "unless": ["ketakRank1"], "has": {"sea_fan": 2, "coral_shard": 4}, "take": {"sea_fan": 2, "coral_shard": 4}, "set": ["ketakRank1"], "xp": {"fishing": 100}, "toast": "Ketak rank 1: Survey", "log": "Ketak Guild rank 1: Survey",
   "lines": ["Two fans and four shards, laid out neat. Survey done. Your Thatch crew's powers come back a little faster now."]},
  {"if": ["ketakRank1", "pilotsFriend", "splicersFriend"], "unless": ["ketakRank2"], "has": {"pearl": 2, "sea_silk": 3}, "take": {"pearl": 2, "sea_silk": 3}, "set": ["ketakRank2"], "xp": {"fishing": 150}, "toast": "Ketak rank 2: Chart", "log": "Ketak Guild rank 2: Chart",
   "lines": ["The Current-Pilots and the Splicers both vouch for you, and the pearls are perfect. Chart done. The crew's powers hit harder now."]},
  {"if": ["ketakRank2", "tappersFriend", "wardensFriend"], "unless": ["ketakRank3"], "has": {"sulfur_crystal": 3, "black_pearl": 1}, "take": {"sulfur_crystal": 3, "black_pearl": 1}, "set": ["ketakRank3"], "xp": {"fishing": 250}, "toast": "Ketak rank 3: Deep Dive", "log": "Ketak Guild rank 3: Deep Dive",
   "lines": ["The Vent-Tappers and the Wardens speak for you, and a black pearl besides. Deep Dive done. The whole Thatch crew is at its best now."]}]
save("data/npcs.json", nj); save("data/sprites.json", sj)
qj = load("data/quests.json")
upsert(qj["quests"], {"id": "ketak_missions", "title": "Ketak Missions", "giver": "oren_vale", "kind": "chain", "appearsWhen": [{"type": "flag", "id": "coralSquareOpen"}],
  "hint": "Oren Vale at the Ketak Guild sets three missions. Each rank sharpens the Thatch siblings' powers when they travel with you.",
  "done": [["Oren Vale", "Survey, Chart and Deep Dive. You are Ketak through and through."]],
  "steps": [
    {"text": "Talk to Oren Vale at the Ketak Guild.", "dialog": [["Oren Vale", "Three missions. Survey: bring 2 sea fans and 4 coral shards. Chart: bring 2 pearls and 3 sea silk, with the Current-Pilots and Coral-Splicers vouching for you. Deep Dive: bring 3 sulfur crystals and a black pearl, with the Vent-Tappers and Pearl-Wardens vouching."]]},
    {"text": "Survey: bring Oren 2 sea fans and 4 coral shards.", "wait": {"flag": "ketakRank1"}, "mapTargets": [{"npc": "oren_vale"}], "again": [["Oren Vale", "Two sea fans and four coral shards. Coral trees give shards, and fans turn up now and then."]]},
    {"text": "Chart: befriend the Current-Pilots (Bayu Arus) and Coral-Splicers (Wulan Karang), then bring Oren 2 pearls and 3 sea silk.", "wait": {"flag": "ketakRank2"}, "mapTargets": [{"npc": "bayu_arus"}, {"npc": "wulan_karang"}, {"npc": "oren_vale"}], "again": [["Oren Vale", "Get Bayu and Wulan on your side first. Then two pearls and three sea silk."]]},
    {"text": "Deep Dive: befriend the Vent-Tappers (Dewa Bakti) and Pearl-Wardens (Ni Made Sekar), then bring Oren 3 sulfur crystals and a black pearl.", "wait": {"flag": "ketakRank3"}, "mapTargets": [{"npc": "dewa_bakti"}, {"npc": "ni_made_sekar"}, {"npc": "oren_vale"}], "again": [["Oren Vale", "Dewa and Ni Made first. Then three sulfur crystals and a black pearl, the rarest of the lot."]]}],
  "reward": {"gold": 870, "flags": {"ketakMaster": True}}})
save("data/quests.json", qj)
ch = load("docs/lore/characters.json"); grp = ch["people"].setdefault("Thalassor: Coral Square (proposed)", [])
upsert(grp, {"name": "Dewa Bakti", "where": "Coral Square", "who": "Vent-tapper, age 41.", "unique": "Lives and works in Coral Square.", "design": {"appearance": "Short hair, tunic, scroll.", "signature": "scroll", "hook": "A reef-dweller."}, "setting": "Thalassor", "kingdom": "Thalassor", "design_status": "draft", "proposed": True}, key="name")
save("docs/lore/characters.json", ch, 2)
print("reef factions: 4 factions, 4 keepsakes, 1 new person, Ketak missions (3 ranks)")
