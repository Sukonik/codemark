#!/usr/bin/env python3
"""v0.47.18 The Founders' Charter and the Rune Guild grounds (DRAFT). Idempotent; run after build_gate_art.py.
A branching chain from Yu Ashmark: what should the reborn Rune Guild be known for? Hear Benji Timberwell (the building), Raina Bluesea (the archive) and Mara Irontown (the yard), then advise Yu:
a Scholars' Hall, a Warriors' Yard or a Rangers' Lodge. Each ending pays differently and changes what the founders say. The guild grounds on Mori Island get set dressing (props area "rune_guild")."""
import sys, pathlib, json
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from chainlib import *
CH = dict(id="rune_founders_charter", title="The Founders' Charter", giver="yu_ashmark", when=["yuFreed"], appears=[{"type": "flag", "id": "yuFreed"}], start_flag="rcStarted", done_flag="rcDone",
 hint="Yu Ashmark wants to write the Rune Guild's charter and needs an honest opinion on what the guild should be known for.", gold=600,
 offer=dict(prompt="Yu is drafting the Rune Guild's founding charter and has three founders with three strong opinions. Will you help?", lines=L("yu_ashmark", "The guild is standing again. Benji has the building, Raina has the books and Mara has a very loud idea about a training yard. The charter has to say what we are.", "I would like someone who is not one of us to listen to all three and tell me what they heard."), yes="Help with the charter", yes_lines=L("yu_ashmark", "Thank you. Start with Benji. If the roof is wrong, nothing else matters."), later="The charter can wait a day. The guild cannot wait forever."),
 steps=[("Hear Yu's problem.", [[nm("yu_ashmark"), "Every guild writes down what it is on the first day and lives with it for twenty years. I do not want to get this wrong."], [nm("yu_ashmark"), "Ask Benji what the building can hold. Ask Raina what the archive needs. Ask Mara what the yard is for. Then tell me what you think."]])],
 leads=[("Ask Benji Timberwell what the building can hold.", "benji_timberwell", "rcBuilding", L("yu_ashmark", "Benji Timberwell, the master builder, knows what the hall can carry.")),
        ("Ask Raina Bluesea what the archive needs.", "rai_bluewell", "rcArchive", L("benji_timberwell", "Raina Bluesea keeps the guild's runes and notes.")),
        ("Ask Mara Irontown what the yard is for.", "mara_ironpetal", "rcYard", L("rai_bluewell", "Mara Irontown will have an opinion about the yard. She will share it at some volume."))],
 beats=[L("benji_timberwell", "The hall can hold a library or a drill floor, not both, not without another wing. A wing is two seasons and a great deal of timber.", "Whatever you choose, build the roof first. A guild that keeps its books dry keeps its members."),
        L("rai_bluewell", "We lost half of our notes when Zelt took the hall. What I want is a place where runes are copied twice and kept in two places.", "A scholar's hall pays slowly. But the last time we were caught unprepared, it was because nobody had studied the enemy."),
        L("mara_ironpetal", "I want a yard with real sand and a rack of real swords and a Guild that is not afraid of a fight. Sorry. I said that more quietly in my head.", "Also, the recruits should learn to run. Siara can teach them the back trails. Do not tell her I volunteered her.")],
 beat_logs=["Heard Benji on what the hall can hold", "Heard Raina on the archive", "Heard Mara on the yard"],
 decide=dict(text="Tell Yu what the Rune Guild should be known for.", again=L("mara_ironpetal", "Go tell Yu. Loudly, if you like."), prompt="The building, the books and the yard. What should the Rune Guild be known for?", lines=L("yu_ashmark", "You have heard all three. What is the charter going to say?"),
  endings=[dict(id="scholars", label="A Scholars' Hall", sub="Runes copied twice, kept in two places", flag="rcScholars", gold=250, log="Advised a Scholars' Hall for the Rune Guild", lines=L("yu_ashmark", "A Scholars' Hall. Raina will cry and deny it. Write it down: we study first and fight when we are ready."), after=[("rai_bluewell", L("rai_bluewell", "A Scholars' Hall. I will copy every note twice and hide one copy where only Siara can find it. Thank you.")), ("mara_ironpetal", L("mara_ironpetal", "Books. Fine. Books can be hit with a very strong argument. I will attend the lectures, loudly."))]),
           dict(id="warriors", label="A Warriors' Yard", sub="A real yard and a guild that can fight", flag="rcWarriors", gold=250, log="Advised a Warriors' Yard for the Rune Guild", lines=L("yu_ashmark", "A Warriors' Yard. Mara will be unbearable for a week. We will be the guild nobody can take again, and that matters."), after=[("mara_ironpetal", L("mara_ironpetal", "A yard! With sand! I am going to name every dummy after a prince.")), ("rai_bluewell", L("rai_bluewell", "A yard. Well. I will be in the archive, teaching the dummies about runes. They have better attendance."))]),
           dict(id="rangers", label="A Rangers' Lodge", sub="Scouts and trail lore first", flag="rcRangers", gold=400, log="Advised a Rangers' Lodge for the Rune Guild", lines=L("yu_ashmark", "A Rangers' Lodge. Not what I expected, and I think it is right. A guild that knows every road is hard to surprise."), after=[("sia_ambergale", L("sia_ambergale", "A lodge. I was hoping somebody would say that. I will teach them to walk without sound, and they will hate it.")), ("benji_timberwell", L("benji_timberwell", "A lodge of timber and moss. The nicest build I will ever get to draw. Thank you for asking me to build it."))])]),
 done=L("yu_ashmark", "The charter is signed and the guild has a shape. Thank you for listening to all of us and not picking the loudest."))
chain(CH); finish()
# ---- the Rune Guild grounds (props area "rune_guild") ----
PR = load("data/props.json"); WJ = load("data/world.json"); PJ = load("data/platinum.json")
AREA = "rune_guild"; PR["floors"] = [f for f in PR["floors"] if f.get("area") != AREA]; PR["props"] = [p for p in PR["props"] if p.get("area") != AREA]
taken = {(s["x"], s["y"]) for s in PJ["signs"]} | {(int(n["x"]), int(n["y"])) for n in NJ["npcs"]}
for n in NJ["npcs"]:
    for s in n.get("sched", []): taken.add((s["x"], s["y"]))
foot = {(x, y) for b in WJ["buildings"] for y in range(b["y"], b["y"] + b["h"] + 1) for x in range(b["x"], b["x"] + b["w"])}
rows = WJ["rows"]
def prop(k, x, y, **kw):
    for dx in range(0, 4):
        if (x + dx, y) not in taken and (x + dx, y) not in foot and rows[y][x + dx] in ".,n:": taken.add((x + dx, y)); PR["props"].append({"area": AREA, "k": k, "x": x + dx, "y": y, **kw}); return
PR["floors"].append({"area": AREA, "rect": [262, 386, 272, 390], "kind": "sand", "color": "#cdb98a", "alpha": 0.8})
for x in (263, 266, 269, 271): prop("dummy", x, 387)
for x in (265, 270): prop("rack", x, 386)
for x in (267, 275, 279): prop("banner", x, 379, color="#5a2a7a", trim="#c8d4e8")
for x in (264, 277): prop("brazier", x, 385)
prop("flagpole", 274, 385, color="#5a2a7a", trim="#c8d4e8"); prop("statue", 284, 384); prop("crate", 281, 385); prop("barrel", 282, 385); prop("well", 286, 389)
PR["floors"].sort(key=lambda f: (f.get("area", ""), f.get("z", 0), f["rect"]))
save("data/props.json", PR); print("charter built; rune guild props:", sum(1 for p in PR["props"] if p["area"] == AREA))
