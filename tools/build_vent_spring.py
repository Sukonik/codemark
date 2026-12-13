#!/usr/bin/env python3
"""v0.33.5 The Vent Spring and the Coral Sand Garden (DRAFT). Idempotent. Run after build_reef_factions.py, before build_world.py.
The two buildings come from tools/build_world.py (CS_BUILDINGS). This adds the spring's rooms and menu to data/businesses.json. Player text: conversational, no em dashes."""
import json, pathlib
R = pathlib.Path(__file__).resolve().parent.parent
bj = json.loads((R / "data/businesses.json").read_text())
bj["shops"]["cs_vent_spring"] = {"keeper": "Dewa Bakti (DRAFT)", "proposed": True,
  "greeting": "Rinse first, then in you go. The vent runs warm all day. It sighs twice an hour. That is just the reef breathing.",
  "buys": ["kopi_tubruk", "rice"], "sells": [{"id": "vs_kopi", "name": "Kopi tubruk", "price": 5, "give": {"kopi_tubruk": 1}}, {"id": "vs_coconut", "name": "Cool coconut", "price": 4, "give": {"coconut": 1}}],
  "rooms": [{"id": "rest", "name": "A warm coral ledge", "kind": "rest", "fee": 2, "blurb": "Rest an hour and heal fully."},
            {"id": "bath", "name": "The golden vent pool", "kind": "bath", "fee": 6, "blurb": "A long soak in warm vent water. Restores your mana."},
            {"id": "night", "name": "A hammock above the pool", "kind": "night", "fee": 8, "after": 18, "blurb": "Sleep until 6 am. Open after 6 pm."}]}
(R / "data/businesses.json").write_text(json.dumps(bj, indent=1, ensure_ascii=False) + "\n")
print("vent spring: 1 spring shop, 1 sand garden hall")
