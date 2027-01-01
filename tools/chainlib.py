"""Shared helpers for branching chains (v0.47.9). See build_v0477_chains.py for the shape of a chain dict."""
import json, pathlib
R = pathlib.Path(__file__).resolve().parent.parent
load = lambda p: json.loads((R / p).read_text()); save = lambda p, o, ind=1: (R / p).write_text(json.dumps(o, indent=ind, ensure_ascii=False) + "\n")
NJ = load("data/npcs.json"); QZ = load("data/quests.json"); NPC = {n["id"]: n for n in NJ["npcs"]}
def nm(i): return NPC[i]["name"]
def stage(npc, st):
    n = NPC[npc]; n["stages"] = [s for s in n.get("stages", []) if not (s.get("set") and st.get("set") and s["set"] == st["set"]) and not (s.get("id") and s.get("id") == st.get("id"))]
    n["stages"].insert(0, st)   # first match wins, and every condition of ours carries its own flags
def chain(c):
    qid, giver = c["id"], c["giver"]
    steps = [{"text": c["steps"][0][0], "dialog": c["steps"][0][1]}]
    for i, (text, target, flag, again) in enumerate(c["leads"], 1):
        steps.append({"text": text, "wait": {"flag": flag}, "mapTargets": [{"npc": target}], "again": again})
    steps.append({"text": c["decide"]["text"], "wait": {"flag": c["done_flag"]}, "mapTargets": [{"npc": giver}], "again": c["decide"]["again"]})
    q = {"id": qid, "title": c["title"], "giver": giver, "kind": "chain", "mapPin": True, "appearsWhen": c.get("appears") or [{"type": "flag", "id": f} for f in c["when"]], "hint": c["hint"], "done": c["done"], "reward": {"gold": c["gold"], "flags": {c["done_flag"]: True}}, "steps": steps}
    QZ["quests"] = [x for x in QZ["quests"] if x["id"] != qid] + [q]
    g = NPC[giver]; g["questChain"] = [x for x in g.get("questChain", []) if x != qid] + [qid]; g.setdefault("quest", g["questChain"][0])
    # the offer: shown once the lead-in errands are done
    stage(giver, {"id": qid + "_offer", "if": c["when"], "unless": [c["start_flag"]], "prompt": c["offer"]["prompt"], "lines": c["offer"]["lines"], "choices": [{"id": "yes", "label": c["offer"]["yes"], "sub": "Starts " + c["title"], "set": [c["start_flag"]], "startQuest": qid, "log": "Took on " + c["title"], "lines": c["offer"]["yes_lines"]}, {"id": "later", "label": "Not yet", "sub": "They will ask again", "lines": [[nm(giver), c["offer"]["later"]]]}]})
    for i, (text, target, flag, again) in enumerate(c["leads"], 1):
        stage(target, {"atQuest": [qid, i], "unless": [flag], "set": [flag], "lines": c["beats"][i - 1], "log": c["beat_logs"][i - 1]})
    d = c["decide"]
    stage(giver, {"id": qid + "_decide", "atQuest": [qid, len(c["leads"]) + 1], "unless": [c["done_flag"]], "prompt": d["prompt"], "lines": d["lines"], "choices": [{"id": e["id"], "label": e["label"], "sub": e["sub"], "set": [c["done_flag"], e["flag"]] + e.get("also", []), "reward": e.get("gold", 0), "log": e["log"], "lines": e["lines"]} for e in d["endings"]]})
    for e in d["endings"]:
        for (who, lines) in e["after"]:
            stage(who, {"if": [e["flag"]], "unless": [e["flag"] + "_said_" + who], "set": [e["flag"] + "_said_" + who], "lines": lines})
L = lambda who, *t: [[nm(who), x] for x in t]
def finish(): save("data/npcs.json", NJ); save("data/quests.json", QZ)
