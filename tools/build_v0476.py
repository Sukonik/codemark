#!/usr/bin/env python3
"""v0.47.6 (DRAFT). Run AFTER build_royal_routines.py. Idempotent.
1. The Royal Knights' Academy in Markmel. 2. Five Cobra Guild members around Asu Vexley in Yuhold. 3. Ray Mercer's daily routine at Kairo.
4. Six short side quests: two each for Mari Melos, Malt Melos and Ray Mercer. All people, names and lines are PROPOSED (DRAFT until Nate reviews)."""
import json, pathlib, copy, sys, hashlib
R = pathlib.Path(__file__).resolve().parent.parent
sys.path.insert(0, str(R / "tools"))
from kunai_looks import cos
load = lambda p: json.loads((R / p).read_text()); save = lambda p, o, ind=1: (R / p).write_text(json.dumps(o, indent=ind, ensure_ascii=False) + "\n")
def upsert(lst, o, key="id"):
    for i, x in enumerate(lst):
        if x.get(key) == o[key]: lst[i] = o; return
    lst.append(o)
WJ = load("data/world.json"); NJ = load("data/npcs.json"); SP = load("data/sprites.json"); CJ = load("docs/lore/characters.json"); QZ = load("data/quests.json"); TJ = load("data/trees.json")
rows = [list(r) for r in WJ["rows"]]; H = len(rows); Wd = len(rows[0])
TC = WJ["treeChars"]; PASS = {t["id"] for t in TJ["trees"] if t.get("pass")}; UNI = {t["id"] for t in TJ["trees"] if t.get("unique")}
HARD = {c for c, (tid, g) in TC.items() if g == 0 and tid not in PASS and tid not in UNI and any(t["id"] == tid and not t.get("fruit") and t.get("item") == "logs" for t in TJ["trees"])}
ROAD = set(":nP=")
pset = {(int(n["x"]), int(n["y"])) for n in NJ["npcs"]}
for n in NJ["npcs"]:
    for s in n.get("sched", []): pset.add((s["x"], s["y"]))
fixed = set((x, y) for b in WJ["buildings"] for y in range(b["y"] - 1, b["y"] + b["h"] + 1) for x in range(b["x"] - 1, b["x"] + b["w"] + 1))
# ---- 1. Royal Knights' Academy
def free(x, y, w, h):
    for yy in range(y, y + h):
        for xx in range(x, x + w):
            if not (0 <= yy < H and 0 <= xx < Wd) or (rows[yy][xx] not in ".," and rows[yy][xx] not in HARD) or (xx, yy) in fixed or (xx, yy) in pset: return False
    return True
if not any(b["id"] == "mk_knights_academy" for b in WJ["buildings"]):
    ax, ay, w, h = 446, 712, 8, 5
    for x, y in sorted(((x, y) for y in range(690, 745) for x in range(430, 490)), key=lambda p: (p[0] - ax) ** 2 + (p[1] - ay) ** 2):
        if free(x, y, w, h):
            for yy in range(y - 1, y + h + 1):
                for xx in range(x - 1, x + w + 1):
                    if (xx, yy) not in pset and rows[yy][xx] in HARD: rows[yy][xx] = "."
            door = [x + w // 2, y + h]; py = door[1]
            while py < H and rows[py][door[0]] not in ROAD and py < door[1] + 10: rows[py][door[0]] = ":"; py += 1
            WJ["buildings"].append({"id": "mk_knights_academy", "name": "Royal Knights' Academy", "kind": "hall", "look": "fort", "x": x, "y": y, "w": w, "h": h, "roof": "#6a5a4a", "door": door, "keeper": "Commandant Hale Brisk", "lines": ["The Royal Knights' Academy, grey stone and a parade yard. Recruits drill at dawn in the rain, because the queen once did.", "Visitors are welcome to watch from the gate. Visitors who offer advice are welcome to try the yard."]})
            print("academy at", x, y); break
# ---- 2. Cobra Guild roster

def person(pid, nm, x, y, role, where, gender, age, hair, hc, outfit, prop, prim, acc, skin, species, face, expr, body="lean", iris=None, costume=None, base="lian_quill", lines=None, bio=None):
    NJ["npcs"] = [n for n in NJ["npcs"] if n["id"] != pid]
    n = {"id": pid, "name": nm, "x": x, "y": y, "cloak": prim, "skin": skin, "role": role, "where": where, "lines": lines or ["..."], "proposed": True, "still": True, "bio": (bio or role) + ". PROPOSED character, DRAFT lines.", "likes": ["green_tea"], "tags": "original fantasy RPG Kingdom 10 Yuhold Cobra Guild"}
    NJ["npcs"].append(n)
    r = copy.deepcopy(SP["people"][base]); used = {q.get("seed") for q in SP["people"].values() if q.get("name") != nm}
    r.update(name=nm, variant="cb_" + pid, seed=next(s for s in range(62300, 10 ** 6) if s not in used), gender=gender, species=species, hairstyle=hair, hair=hc, headwear="none", body=body, face=face, expression=expr, outfit=outfit, prop=prop, asymmetry="rolled sleeve", pose="grounded", flow="sash", primary=prim, accent=acc, skin=skin, age=age, kingdom="Kingdom 4")
    if costume: r["costume"] = costume
    else: r.pop("costume", None)
    if iris: r["iris"] = iris
    r["preset"]["preset_name"] = "game_" + pid; SP["people"][pid] = r
    upsert(CJ["people"].setdefault("Kingdom 4 (proposed)", []), {"name": nm, "where": where, "who": role + ".", "unique": "Proposed for the Cobra Guild roster (DRAFT until Nate reviews).", "design": {"appearance": "See sprite recipe.", "signature": "Their own manner", "hook": "The Cobra Guild"}, "setting": "Kingdom 4", "proposed": True}, "name")

WH = "Yuhold, the Cobra Guild Hall"
CB = [
 ("vesk_harrowmere", "Vesk Harrowmere", 163, 531, "The Cobra Guild quartermaster", "male", 41, "buzz", "#4a3a2a", "leather", "satchel", "#2a6a4a", "#d8b84a", "#c89468", "human", "mature", "smirk", "athletic", ["Vesk Harrowmere, quartermaster. Everything in this hall has a number and every number has a name. Do not lose the name.", "Asu says we answer to nobody. I answer to the stock ledger, which is worse."]),
 ("lira_coilwright", "Lira Coilwright", 180, 526, "Cobra Guild sparring partner", "female", 26, "sideponytail", "#3a2a1a", "leather", "sword", "#2a6a4a", "#a8c858", "#e0b898", "human", "angular", "confident", ["Lira Coilwright. I spar with Asu every dawn, which means I lose every dawn. I have started to enjoy it.", "She hits first. Learn to be somewhere else."]),
 ("doran_fangmere", "Doran Fangmere", 181, 529, "Cobra Guild sparring partner", "male", 33, "spiky", "#6a3a1a", "armor", "sword", "#2a6a4a", "#8a8a98", "#d8a878", "human", "angular", "calm", ["Doran Fangmere. Heavy sword, slow and certain. Asu calls it stubborn. I call it a plan.", "If you want to learn the Cobra way: stand your ground, then take somebody else's."]),
 ("nix_adderley", "Nix Adderley", 176, 519, "Cobra Guild scout", "female", 23, "bob", "#1a1a22", "leather", "none", "#2a4a3a", "#d8b84a", "#e0b898", "human", "soft", "smirk", ["Nix Adderley, scout. I watch the road so the rest of them can sleep.", "Yuhold has two gates and eleven ways around them. Ask me about the other nine."]),
 ("pell_whitescale", "Pell Whitescale", 170, 531, "Cobra Guild apprentice", "male", 19, "short", "#c8b890", "leather", "none", "#3a6a4a", "#d8b84a", "#e0b898", "human", "angular", "smile", ["Pell Whitescale, apprentice. Nineteen, and the only one here who has never won a spar. I am hoping that counts as a hobby.", "Asu says I am learning to fall properly. It is the most useful thing she teaches."]),
]
for pid, nm, x, y, role, g, age, hair, hc, outfit, prop, prim, acc, skin, species, face, expr, *rest in CB:
    lines = rest[-1]; body = rest[0] if len(rest) > 1 else 'lean'
    person(pid, nm, x, y, role, WH, g, age, hair, hc, outfit, prop, prim, acc, skin, species, face, expr, body=body, lines=lines, bio=role + " of the Cobra Guild, Asu Vexley's hall")
# ---- 3. Ray Mercer at Kairo
B = {b["id"]: b for b in WJ["buildings"]}
bl = set((x, y) for b in WJ["buildings"] for y in range(b["y"], b["y"] + b["h"]) for x in range(b["x"], b["x"] + b["w"]))
def stand(bid):
    dx, dy = B[bid]["door"]
    for cx, cy in ((dx + 1, dy + 1), (dx - 1, dy + 1), (dx + 2, dy + 1), (dx, dy + 2), (dx + 1, dy)):
        if rows[cy][cx] in ".," and (cx, cy) not in bl: return cx, cy
    raise SystemExit("no standing place for " + bid)
ray = next(n for n in NJ["npcs"] if n["id"] == "ray_mercer"); rx, ry = int(ray["x"]), int(ray["y"]); sx, sy = stand("ch_inn")
ray["sched"] = [{"from": 8, "to": 12, "x": rx, "y": ry, "where": "Kairo Harbor"}, {"from": 12, "to": 19, "x": sx, "y": sy, "where": "The Sleeping Turtle Inn, Kairo"}, {"from": 19, "to": 8, "x": rx, "y": ry, "where": "Kairo Harbor"}]
# ---- 4. six side quests (single conversations, chained in pairs)
def sq(qid, title, giver, gname, when, hint, text, dialog, done, reward):
    q = {"id": qid, "title": title, "giver": giver, "kind": "talk", "appearsWhen": when, "hint": hint, "steps": [{"text": text, "dialog": dialog}], "done": done, "reward": reward}
    QZ["quests"] = [x for x in QZ["quests"] if x["id"] != qid] + [q]
fl = lambda f: [{"type": "flag", "id": f}]
qu = lambda i: [{"type": "quest", "id": i}]
disc = lambda i: [{"type": "discovered", "id": i}]
sq("mari_crown_day", "A Speech for Crown Day", "queen_mari_melos", "Mari", disc("markmel_city"), "Queen Mari Melos wants an honest reader for her Crown Day speech. She keeps the evening at the Royal Theatre.", "Hear Queen Mari's Crown Day speech.",
   [["Mari Melos", "Crown Day is in a week and I have written the same speech four years running. Each year I change the names and not the words."], ["Mari Melos", "Listen to this. 'Markmel stands because ordinary people stand in it.' Too grand? Too modest? Tell me which of those two I should be afraid of."], ["", "You give your honest opinion. She crosses out a whole page and smiles."]],
   [["Mari Melos", "The speech is shorter now, and nobody will know why. Thank you for being honest with me. It is rarer than you would think in a palace."]], {"gold": 250, "give": {"plank": 1}, "flags": {"mariCrownSpeech": True}})
sq("mari_empty_frame", "The Empty Frame", "queen_mari_melos", "Mari", qu("mari_crown_day"), "Mari asks what should hang in the last empty frame of the Hall of Crowns.", "Tell Queen Mari what the last frame is for.",
   [["Mari Melos", "The Hall of Crowns has a final frame nobody will fill. The curator says it is for the next monarch. I think it is for something else."], ["Mari Melos", "A crown is one thing a person wears. What does Markmel wear when it is at its best? Say it plainly and I will have it painted."], ["", "You answer. Mari writes one word on a scrap of paper and pockets it."]],
   [["Mari Melos", "A painter will start on it after the harvest. If you come back then, you may be surprised which word I chose."]], {"gold": 350, "flags": {"mariEmptyFrame": True}})
sq("malt_harbor_ledger", "The Harbor Ledger", "princess_malt_melos", "Malt", disc("markmel_city"), "Princess Malt Melos is sure a page is missing from the Melos Harbor ledger.", "Hear Princess Malt's worry about the harbor ledger.",
   [["Malt Melos", "Every ship that docks at Melos Harbor is in the ledger. Every ship but one. It is the entry for the Gull's Errand, and the page is cut cleanly out."], ["Malt Melos", "I am not accusing anyone. I would simply like to be told who has a reason to want an old ferry forgotten. Ask around the quay. Ask politely."], ["", "You promise to keep your ears open along the harbor."]],
   [["Malt Melos", "So it was more than a missing page. I will not say what I think until I have more than a feeling. You have been a help."]], {"gold": 300, "flags": {"maltLedger": True}})
sq("malt_theatre_commission", "A Theatre Commission", "princess_malt_melos", "Malt", qu("malt_harbor_ledger"), "Malt wants a play written about the harbor, and a friend to say yes for her.", "Hear what play Princess Malt has in mind.",
   [["Malt Melos", "The Royal Theatre will stage anything with a king in it. I would like a play with a tide in it. Nobody will pay for that."], ["Malt Melos", "Help me ask the impresario, and ask it like a favor, not a command. He bristles at commands. He melts at favors."], ["", "You agree to speak for her at the theatre door."]],
   [["Malt Melos", "He said yes. He also said it must have a lighthouse. I did not argue, I am saving my arguments for the second act."]], {"gold": 350, "flags": {"maltTheatre": True}})
sq("ray_repainted_portrait", "The Repainted Portrait", "ray_mercer", "Ray", qu("price_of_a_crown"), "Ray Mercer thinks a portrait in the Hall of Crowns in Markmel was painted over.", "Hear Ray Mercer on the Hall of Crowns portrait.",
   [["Ray Mercer", "The third portrait in the Hall of Crowns shows a chin from a different century. Someone painted over the original face and left the hands."], ["Ray Mercer", "I do not want the painter. I want to know whose face was there before. The curator, Isolde Marrow, has a ledger of every frame. She does not lend it. She does talk."], ["", "You agree to ask the curator a few gentle questions."]],
   [["Ray Mercer", "A cousin of the crown, painted out after a quarrel nobody wrote down. It is not a crime. It is a habit, and habits are how crimes start."]], {"gold": 350, "flags": {"rayPortrait": True}})
sq("ray_forged_page", "The Forged Page", "ray_mercer", "Ray", qu("ray_repainted_portrait"), "Ray has a ledger page from Zelt that looks right and feels wrong.", "Hear Ray Mercer on the forged ledger page.",
   [["Ray Mercer", "A Zelt counting house page, clean and balanced. Too clean. Real ledgers have a coffee ring by the third week."], ["Ray Mercer", "Show it to the clerks at the Gold Exchange and watch which of them looks away first. I will not ask you to accuse anybody. I will ask you to notice."], ["", "Ray gives you the page and a look that says he has been right before."]],
   [["Ray Mercer", "The clerk who looked away is the one who copies for a living. That is all I needed. An arrest is somebody else's job."]], {"gold": 450, "flags": {"rayForgedPage": True}})
for npc, ids in (("queen_mari_melos", ["mari_crown_day", "mari_empty_frame"]), ("princess_malt_melos", ["malt_harbor_ledger", "malt_theatre_commission"]), ("ray_mercer", ["ray_repainted_portrait", "ray_forged_page"])):
    n = next(q for q in NJ["npcs"] if q["id"] == npc); chain = [c for c in n.get("questChain", []) if c not in ids] + ids; n["questChain"] = chain
    if not n.get("quest"): n["quest"] = ids[0]
for f, o in (("data/world.json", WJ), ("data/npcs.json", NJ), ("data/quests.json", QZ)): save(f, o)
WJ["rows"] = ["".join(r) for r in rows]; save("data/world.json", WJ)
save("data/sprites_tmp.json", {}) if False else None
txt = (R / "data/sprites.json").read_text(); a_ = txt.index('\n "people": '); b_ = txt.index('\n "mobs": ')
(R / "data/sprites.json").write_text(txt[:a_] + '\n "people": ' + json.dumps(SP["people"], indent=1, ensure_ascii=False).replace("\n", "\n ") + "," + txt[b_:])
(R / "docs/lore/characters.json").write_text(json.dumps(CJ, indent=1, ensure_ascii=False) + "\n")
print("v0.47.6 built")
