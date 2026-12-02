"""Render docs/lore/people.md from docs/lore/characters.json.

Edit the JSON, then run:  python3 tools/build_lore.py
"""
import json, pathlib
ROOT = pathlib.Path(__file__).resolve().parent.parent
d = json.loads((ROOT / "docs/lore/characters.json").read_text())
cell = lambda s: (s or "").replace("|", "/")
people = d["people"]
total_people = sum(len(v) for v in people.values())
out = [
    "# People of CODEMARK",
    "",
    "[Back to README](../../README.md) · [World bible](world.md) · [Character encyclopedia](characters.html)",
    "",
    "> **Canon status: DRAFT.** Generated from `characters.json` by `tools/build_lore.py`.",
    "> Edit the JSON, not this page. Only Emberwell is playable so far; new characters remain draft.",
    "",
    "## Totals",
    "",
    "| Group | Count |",
    "|---|---|",
    f"| Noble houses | {len(d['houses'])} |",
    f"| Trade guilds | {len(d['guilds'])} |",
    f"| Combat guilds | {len(d.get('combat_guilds', []))} |",
]
out += [f"| {k} | {len(v)} |" for k, v in people.items()]
out += [f"| **People** | **{total_people}** |",
        f"| **Everything** | **{total_people + len(d['houses']) + len(d['guilds']) + len(d.get('combat_guilds', []))}** |", ""]
honest = [h["name"] for h in d["houses"] if not h["corrupt"]]
out += ["## Noble houses", "",
        f"Fourteen houses. Twelve are corrupt; the two honest houses are {honest[0]} and {honest[1]}.", "",
        "| House | Seat | Crest | Honest? | Who they are | What makes them unique |", "|---|---|---|---|---|---|"]
out += [f"| **{h['name']}** | {h['seat']} | {h['crest']} | {'Honest' if not h['corrupt'] else 'Corrupt'} | {cell(h['who'])} | {cell(h['unique'])} |" for h in d["houses"]]
out += ["", "## Trade guilds", "", "| Guild | Base | Members | Leader | What makes them unique |", "|---|---|---|---|---|"]
out += [f"| **{g['name']}** | {g['base']} | {g['does']} | {g['leader']} | {cell(g['unique'])} |" for g in d["guilds"]]
if d.get("combat_guilds"):
    out += ["", "## Combat guilds", "", "Twelve guilds, one per weapon. Eight are led by women, four by men.", "",
            "| Guild | Weapon | Base | Leader | What makes them unique |", "|---|---|---|---|---|"]
    out += [f"| **{g['name']}** | {g['weapon']} | {g['base']} | {g['leader']} | {cell(g['unique'])} |" for g in d["combat_guilds"]]
for k, v in people.items():
    out += ["", f"## {k} ({len(v)})", "", "| Name | Where | Who they are | What makes them unique | Teaches |", "|---|---|---|---|---|"]
    out += [f"| **{p['name']}** | {cell(p['where'])} | {cell(p['who'])} | {cell(p['unique'])} | {cell(p['teaches']) or '·'} |" for p in v]
(ROOT / "docs/lore/people.md").write_text("\n".join(out) + "\n")
print("wrote docs/lore/people.md:", total_people, "people")
