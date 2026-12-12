#!/usr/bin/env python3
"""v0.33.2 Reef Life (DRAFT): six more reef creatures with gimmicks, all data. Idempotent. Run after build_coral_square.py, before build_world.py (which holds their spawns).
Names are original fantasy takes on real reef animals, for inspiration only. Player-facing text: conversational, no em dashes."""
import json, pathlib
R = pathlib.Path(__file__).resolve().parent.parent
ij = json.loads((R / "data/items.json").read_text()); E = ij["enemies"]
def mob(id, name, hp, dmg, spd, xp, tier="weak", **kw):
    d = {"name": name, "sprite": "sm_" + id, "cutout": True, "scale": kw.pop("scale", 0.7), "hp": hp, "damage": dmg, "speed": spd, "xp": xp, "aggro": 0, "hitMs": 1500, "tier": tier, "reef": True}; d.update(kw); E[id] = d
mob("current_weaver", "Current Weaver", 26, 5, 38, 45, tier="epic", aggro=110, stun=1400, hours=[6, 19], drop="sea_silk", dropChance=0.5, blurb="A ribbon eel that braids the current around you. Its sting leaves you tangled for a moment. Daytime only.")
mob("siren_cuttlefish", "Siren Cuttlefish", 30, 4, 26, 55, tier="epic", aggro=120, stun=2000, hours=[19, 6], drop="pearl", dropChance=0.35, blurb="At night it flashes slow colors that hold you still. Look away, or bring a friend.")
mob("bore_worm_bastion", "Bore-Worm Bastion", 70, 3, 8, 50, tier="epic", neutral=True, maxHit=2, thorns=0.3, drop="coral_shard", dropChance=0.9, scale=0.8, blurb="A tube-worm fortress. Blows bounce off its lime shell and a few spines hook back. Leave it be or chip gently.")
mob("crown_spore_matriarch", "Crown-Spore Matriarch", 90, 7, 18, 160, tier="epic", aggro=100, thorns=0.3, stun=1200, hitMs=1700, drop="sulfur_crystal", dropChance=0.9, scale=1.0, blurb="A crown-of-thorns starfish that has swallowed a whole garden. Slow, spiky and rare.")
mob("pistol_snapper_swarm", "Pistol-Snapper Swarm", 8, 3, 50, 18, aggro=130, pack=True, stun=800, hours=[6, 19], drop="coral_shard", dropChance=0.4, scale=0.55, blurb="Snapping shrimp in a crowd. Each snap is a tiny shock. Daytime only.")
mob("nautilus_anchor_drifter", "Nautilus Anchor-Drifter", 55, 4, 14, 55, tier="epic", neutral=True, maxHit=4, drop="pearl", dropChance=0.6, scale=0.9, blurb="An ancient shelled drifter that holds its place in the current. Calm unless struck, and the shell takes the edge off hits.")
# v0.33.3: reef sprites are drawn at 2x, so they were shown about twice too big next to people. Fit every reef mob once (the "fit" flag stops a second run from shrinking them again).
for e in E.values():
    if e.get("reef") and not e.get("fit"): e["scale"] = round(e.get("scale", 0.7) * 0.6, 2); e["fit"] = True
(R / "data/items.json").write_text(json.dumps(ij, indent=1, ensure_ascii=False) + "\n")
print("reef life: 6 mobs, all reef mobs fitted")
