#!/usr/bin/env python3
"""v0.47.12 Rune Guild renames (DRAFT, Nate's names). Run LAST in the chain. Idempotent.
Display names only: character ids (mara_ironpetal, rai_bluewell, sia_ambergale), flags, saves and art keys stay exactly as they were, so old saves and the V11 art pipeline are untouched.
  Mara Ironpetal -> Mara Irontown | Rai Bluewell -> Raina Bluesea | Sia Ambergale -> Siara Amberglow (first names Rai -> Raina, Sia -> Siara)"""
import re, pathlib, sys
R = pathlib.Path(__file__).resolve().parent.parent
SUBS = [(re.compile(r"Mara Ironpetal"), "Mara Irontown"), (re.compile(r"Rai Bluewell"), "Raina Bluesea"), (re.compile(r"Sia Ambergale"), "Siara Amberglow"), (re.compile(r"\bIronpetal\b"), "Irontown"), (re.compile(r"\bBluewell\b"), "Bluesea"), (re.compile(r"\bAmbergale\b"), "Amberglow"), (re.compile(r"\bRai\b"), "Raina"), (re.compile(r"\bSia\b"), "Siara")]
files = [*sorted((R / "data").glob("*.json")), R / "docs/lore/characters.json", R / "js/ui.js", R / "js/state.js", R / "js/rift.js"]
if "--tools" in sys.argv: files += [p for p in sorted((R / "tools").glob("*.py")) + sorted((R / "tools").glob("*.mjs")) if p.name != pathlib.Path(__file__).name]
n = 0
for p in files:
    t = p.read_text(); u = t
    for rx, to in SUBS: u = rx.sub(to, u)
    if u != t: p.write_text(u); n += 1
print("renamed in", n, "files")
