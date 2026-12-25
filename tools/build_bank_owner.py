#!/usr/bin/env python3
"""v0.45.2 Kingdom 8: the Bank Owner quest line (DRAFT). Run AFTER build_k8_passage.py. Idempotent.
The Banknote Stack and the Equity Statement (from the Unclaimed Fortune) are recognized at the Nanhai Exchange Bank, verified at a second Jade branch
(the Jade Landing Counting House on the mainland), and you choose how the two branches are run. Income is simulated (deposits, loans, reserves, salaries,
losses), not free gold. Settings live in data/bank.json. Player text: no em dashes. All names and lines are DRAFT."""
import json, pathlib, copy
R = pathlib.Path(__file__).resolve().parent.parent
load = lambda p: json.loads((R / p).read_text()); save = lambda p, o, ind=1: (R / p).write_text(json.dumps(o, indent=ind, ensure_ascii=False) + "\n")
def upsert(lst, o, key="id"):
    for i, x in enumerate(lst):
        if x.get(key) == o[key]: lst[i] = o; return
    lst.append(o)
BANK = {
 "_note": "v0.45.2 (DRAFT). The two Jade banking branches you own after the Bank Owner quest. Income comes from interest on loans and fees, minus salaries and now and then a bad loan. Edit numbers here, not in code.",
 "branches": [
  {"id": "nanhai", "short": "Nanhai", "name": "Nanhai Exchange Bank", "npc": "lian_quill", "deposits0": 14000, "growth": 0.004, "base": 40},
  {"id": "landing", "short": "Landing", "name": "Jade Landing Counting House", "npc": "tai_ledgewood", "deposits0": 9000, "growth": 0.005, "base": 30}],
 "params": {"loanRatio": 0.62, "reserveRatio": 0.25, "dailyRate": 0.0085, "feeRate": 0.0006, "feeBase": 20, "salary": 55, "managerSalary": 45, "defaultChance": 0.10, "defaultMin": 0.01, "defaultMax": 0.03, "drawerDays": 10, "selfBonus": 0.15, "visitDays": 3, "loanMove": 0.10, "managerShare": 0.8, "switchDays": 2, "moveStep": 500, "magnateAt": 25000},
 "modes": {"self": {"name": "Run it yourself", "blurb": "Profit builds up in each branch drawer (up to ten days). Collect it at the branch. Visit a branch every three days and it earns 15 percent more."},
           "manager": {"name": "Keep the managers", "blurb": "Each manager runs their branch and sends 80 percent of the profit to your purse at dawn. You can still open the ledger and move reserves."}},
 "text": {"claim": ["Lian Quill closes the ledger and folds her hands. 'The papers are in order. Both branches are yours: this one and the Counting House at Jade Landing.'", "'You may run them yourself, or keep the managers and take your share at dawn. You can change your mind later, with a short handover.'"],
          "claimed": "You own the Jade banks. Bank Owner crest earned.", "visit": "Lian Quill nods. 'The ledger, Owner.'", "visit2": "Tai Ledgewood slides the ledger across. 'Owner. The numbers are honest, which is more than I can say for the weather.'",
          "badloan": "A loan at {branch} went bad: {n} gold written off.", "magnate": "Your banks have earned {n} gold in all. The papers call you a Banking Magnate."}}
save("data/bank.json", BANK)
WJ = load("data/world.json")
upsert(WJ["buildings"], {"id": "jb_counting", "name": "Jade Landing Counting House", "kind": "hall", "look": "wardhall", "bank": "landing", "x": 489, "y": 305, "w": 6, "h": 4, "roof": "#2f5a52", "door": [492, 309], "keeper": "Jade Landing Counting House",
  "lines": ["A narrow stone counting house by the landing, with green shutters and a brass scale over the door.", "A brass plaque: Jade Landing Counting House. Exchange, deposits and deeds. Tea at the second bell.", "Through the glass, two clerks bow over ledgers without once looking up."]})
for bb in WJ["buildings"]:
    if bb["id"] == "nh_bank": bb["bank"] = "nanhai"
save("data/world.json", WJ)
NJ = load("data/npcs.json")
upsert(NJ["npcs"], {"id": "tai_ledgewood", "name": "Tai Ledgewood", "x": 495, "y": 309, "cloak": "#2f5a52", "skin": "#c89868", "role": "Manager of the Jade Landing Counting House", "where": "Jade Landing, Kingdom 8",
  "lines": ["Tai Ledgewood, Counting House. Travellers land here with a trunk of coin and a head full of plans. I help with the coin.", "The Exchange Bank on Nanhai is our sister house. We share a ledger, and a grudge about the ferry fare.", "If you carry old paper from banks that no longer print it, please do not wave it about on the pier."],
  "proposed": True, "still": True, "bio": "Manager of the Jade Landing Counting House. PROPOSED character, DRAFT lines.", "likes": ["green_tea"], "tags": "original fantasy RPG Jade Sea character", "bank": "landing",
  "stages": [{"has": {"bank_deed": 1, "banknote_stack": 1}, "unless": ["bankVerified"], "if": ["nanhaiBankSeen"], "set": ["bankVerified"],
   "lines": ["Tai Ledgewood reads the Equity Statement twice, then turns the Banknote Stack over to check the twine.", "'Three languages, and the third stamp is one this house has not used in forty years. I have seen enough. These are genuine.'", "'I will write to my sister house at Nanhai. Go back to Lian Quill. She will put both branches in your hands.'"], "toast": "Tai Ledgewood verified your papers"}]})
for n in NJ["npcs"]:
    if n["id"] == "lian_quill": n["bank"] = "nanhai"; n["quest"] = "bank_owner"
save("data/npcs.json", NJ)
SP = load("data/sprites.json"); r = copy.deepcopy(SP["people"]["lian_quill"])
r.update(name="Tai Ledgewood", variant="exp1_jade_tai_ledgewood", seed=45002, gender="female", body="athletic", hairstyle="ponytail", headwear="none", face="mature", expression="smile", outfit="gown", prop="scroll", primary="#2f5a52", accent="#e0c878", hair="#1a1410", skin="#c89868", age=41, age_group="Working adult")
SP["people"]["tai_ledgewood"] = r; txt = (R / "data/sprites.json").read_text(); a = txt.index('\n "people": '); b = txt.index('\n "mobs": ')
(R / "data/sprites.json").write_text(txt[:a] + '\n "people": ' + json.dumps(SP["people"], indent=1, ensure_ascii=False).replace("\n", "\n ") + "," + txt[b:])
for n in NJ["npcs"]:   # Lian's quest does the explaining now; remove the stage an earlier build added
    if n["id"] == "lian_quill": n["stages"] = [s for s in n.get("stages", []) if s.get("set") != ["bankMeeting"]]
save("data/npcs.json", NJ)
QZ = load("data/quests.json")
upsert(QZ["quests"], {"id": "bank_owner", "title": "The Old Paper", "giver": "lian_quill", "kind": "chain", "mapPin": True, "appearsWhen": [{"type": "flag", "id": "nanhaiBankSeen"}],
  "hint": "Lian Quill at the Nanhai Exchange Bank recognized your Banknote Stack and Equity Statement. She wants a word.",
  "done": [["Lian Quill", "Welcome to the business, Owner. Open the ledger any time you stand in either house. Keep the figures honest and the tea hot."]],
  "reward": {"gold": 1500, "flags": {"bankOwnerDone": True}},
  "steps": [{"text": "Return to Lian Quill at the Nanhai Exchange Bank.", "dialog": [["Lian Quill", "I looked up your papers in the old register. Controlling shares in two Jade banking houses. That is not a rumor, that is a fact with a very good seal."], ["Lian Quill", "The second house is the Counting House at Jade Landing, on the mainland shore. Tai Ledgewood runs it. Show Tai your papers."]]},
   {"text": "Show your papers to Tai Ledgewood at the Jade Landing Counting House.", "wait": {"flag": "bankVerified"}, "mapTargets": [{"npc": "tai_ledgewood"}], "again": [["Lian Quill", "Jade Landing, on the mainland shore. Take the Banknote Stack and the Equity Statement. Tai will want to see both."]]},
   {"text": "Go back to Lian Quill and take over the banks.", "wait": {"flag": "bankOwned"}, "mapTargets": [{"npc": "lian_quill"}], "again": [["Lian Quill", "Tai has written to me. Come and take the ledgers. You will choose how the banks are run."]]}]})
save("data/quests.json", QZ)
CJ = load("data/crest.json"); aw = CJ["box"]["awards"]
upsert(aw, {"id": "story:bank_owner", "category": "story", "name": "Bank Owner", "icon": "key", "description": "You own both Jade banking houses.", "when": {"type": "flag", "id": "bankOwned"}})
upsert(aw, {"id": "legacy:banking_magnate", "category": "legacy", "name": "Banking Magnate", "icon": "crown", "description": "Your banks have earned 25,000 gold in profit.", "when": {"type": "flag", "id": "bankMagnate"}})
save("data/crest.json", CJ)
CH = load("docs/lore/characters.json"); grp = CH["people"].setdefault("Jade bankers (proposed)", [])
upsert(grp, {"name": "Tai Ledgewood", "where": "Jade Landing, Kingdom 8", "who": "Manager of the Jade Landing Counting House, age about 41.", "unique": "Verifies the Equity Statement in the Bank Owner quest line.", "design": {"appearance": "A dark ponytail, a jade green gown and a brass key at the belt.", "signature": "The brass scale", "hook": "Honest numbers."}, "setting": "Kingdom 8", "proposed": True}, "name")
(R / "docs/lore/characters.json").write_text(json.dumps(CH, indent=1, ensure_ascii=False) + "\n")
print("Bank Owner built.")
