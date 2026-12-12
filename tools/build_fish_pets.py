#!/usr/bin/env python3
"""v0.33.1 Reef Fish Pets (DRAFT). Idempotent. Run BEFORE tools/build_world.py (and after build_coral_square.py).
Adds the fish list to data/pets.json, the Finwise Fish Shop (cs_fish_shop) and its keeper Nyi Ratih (proposed). Player-facing text: conversational, no em dashes."""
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
pj = load("data/pets.json")
pj["aggro"]["fish"] = 0.5
# bold fish bite the nearest reef foe; calm fish sometimes find a reef good. color/fin/stripe draw the sprite.
FISH = [
 ("fish_clownfish", "Clownfish", "Orange with white bands. Bold for its size and it hides in your sleeve.", 150, "bold", {"hit": 2, "everyMs": 1800}, "#f08a2a", "#e06a1a", "#ffffff"),
 ("fish_blue_tang", "Blue tang", "A round blue fish with a yellow tail. Calm, curious and a good finder.", 220, "calm", None, "#2a6ad8", "#f0d040", "#1a3a8a", "coral_shard"),
 ("fish_lionfish", "Lionfish", "Fanned red stripes and venom in every spine. It starts fights and finishes them.", 420, "bold", {"hit": 4, "everyMs": 1500}, "#c8402a", "#e8a070", "#ffe8d0"),
 ("fish_pufferfish", "Pufferfish", "Round, spotted and surprised by everything. It puffs up and bumps foes away.", 300, "bold", {"hit": 3, "everyMs": 2000}, "#e8d090", "#c8a860", "#8a6a3a"),
 ("fish_seahorse", "Seahorse", "A gentle gold seahorse. It collects sea silk from the current.", 360, "calm", None, "#e8b83a", "#f0d878", "#b8861a", "sea_silk"),
 ("fish_mandarin", "Mandarin dragonet", "A tiny swirl of blue, orange and green. Quiet, and it finds sea fans.", 480, "calm", None, "#3a8ad0", "#f08a3a", "#3ac08a", "sea_fan"),
 ("fish_moray", "Moray eel", "Long, green and always smiling with too many teeth. Very bold.", 600, "bold", {"hit": 5, "everyMs": 1400}, "#4a8a4a", "#2a5a2a", "#c8d84a"),
 ("fish_cuttlefish", "Cuttlefish", "It changes color to match your mood. Calm, and it finds pearls.", 540, "calm", None, "#b87ad8", "#8a4ab0", "#f0c8f8", "pearl"),
]
fl = []
for t in FISH:
    d = {"id": t[0], "name": t[1], "blurb": t[2], "price": t[3], "temper": t[4], "color": t[6], "fin": t[7], "stripe": t[8]}
    if t[4] == "bold": d["traits"] = t[5]
    else: d["finds"] = t[9]
    fl.append(d)
pj["fishes"] = fl
save("data/pets.json", pj)
bj = load("data/businesses.json")
bj["shops"]["cs_fish_shop"] = {"keeper": "Nyi Ratih, the fish keeper (DRAFT)", "proposed": True, "greeting": "Welcome to Finwise. Every fish here has opinions. The bold ones will fight for you and the calm ones will fetch you little treasures. Take one home.", "buys": [], "sells": [], "pets": "fish"}
save("data/businesses.json", bj)
nj = load("data/npcs.json"); sj = load("data/sprites.json")
Lk = look("female", "lean", "braid", "none", "warm", "smile", "dress", "basket", "none", "graceful", "scarf", "#3a9a8a", "#f0e0b0", "#1a3a3a", "#8a5a38", "#14100e", "#3a2418")
upsert(nj["npcs"], {"id": "nyi_ratih", "name": "Nyi Ratih", "x": 887, "y": 598, "cloak": Lk["primary"], "skin": Lk["skin"], "role": "Keeper of the Finwise Fish Shop", "where": "Coral Square",
  "lines": ["Nyi Ratih. I keep the fish. The bold ones fight for you and the calm ones fetch things.", "A pet fish only swims with you underwater. Up on land it waits in a bowl, and it is quite happy there.", "You can turn fish pets off in Settings if you prefer a quiet reef."],
  "proposed": True, "bio": "Keeper of the Finwise Fish Shop, Coral Square. PROPOSED character, DRAFT lines.", "likes": ["bread"], "tags": "original fantasy RPG Coral Square character"})
r = rec("nyi_ratih", "Nyi Ratih", 38, 33200, Lk); r["kingdom"] = "Coral Square (Thalassor)"; r["variant"] = "exp1_coral_nyi_ratih"; sj["people"]["nyi_ratih"] = r
save("data/npcs.json", nj); save("data/sprites.json", sj)
ch = load("docs/lore/characters.json")
grp = ch["people"].setdefault("Thalassor: Coral Square (proposed)", [])
upsert(grp, {"name": "Nyi Ratih", "where": "Coral Square", "who": "Keeper of the Finwise Fish Shop, age 38.", "unique": "Lives and works in Coral Square.", "design": {"appearance": "Braid hair, dress, basket.", "signature": "basket", "hook": "A reef-dweller."},
  "setting": "Thalassor", "kingdom": "Thalassor", "design_status": "draft", "proposed": True}, key="name")
save("docs/lore/characters.json", ch, 2)
print("fish pets: 8 fish, 1 shop, 1 keeper")
