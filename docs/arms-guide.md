# Arms & Smiths guide (v0.7)

All lore here is DRAFT until Nate reviews it. Stats and prices are starting values to balance in play.

## Weapons

One weapon per combat guild, defined in `data/weapons.json`. Nothing equipped means fists (1 damage).

| Weapon | Guild | Price | Damage | Swing | Special |
|---|---|---|---|---|---|
| Sword | The Silver Edge | 40 | 4 | 0.38s | Balanced |
| Greatsword | The Ironhewn | 70 | 7 | 0.7s | Hits every enemy in reach |
| Dual blades | The Twin Fangs | 55 | 3 | 0.24s | 25% to strike twice |
| Bow | The Hawkline | 50 | 3 | 0.42s | Ranged, auto-target |
| Staff | The Rootstaff Circle | 35 | 3 | 0.38s | Knockback |
| Wand | The Spark Wands | 60 | 4 | 0.42s | Ranged, auto-target |
| Spear | The Long Spear | 45 | 4 | 0.38s | Long reach |
| Shield | The Bulwark | 40 | 2 | 0.38s | Blocks 40% of damage taken |
| Axe | The Red Axe | 45 | 5 | 0.38s | Chops trees better |
| Hammer | The Thunder Anvil | 65 | 6 | 0.7s | Big knockback, mines better |
| Dagger | The Quiet Knives | 30 | 3 | 0.2s | 25% critical hit, double damage |
| Trident | The Tidewardens | 55 | 4 | 0.38s | Fishes better |

Damage per hit is the weapon's damage, plus melee level / 3, plus a coin-flip +1, plus the guild perk. The X hotkey and the Act button both use the equipped weapon.

## Smiths

Tidewell Forge (Saltby, Jarek) and Deepfire Forge (Cairn, Dane) sell all twelve. Every town after Emberwell gets a forge; the next towns are data-ready (`guilds` list in `weapons.json`). Equip from the forge or the Bag tab.

## Guild perks

A combat guild's perk works only while you wield that guild's own weapon. Trade guild perks (Stonebound build discount) always work.

## Guild leaders

Kaia Marlowe (dual blades, Saltby) and Tova Grimsdottir (axe, Cairn) stand outside their halls holding their weapons. Set `"weapon": "<id>"` on any NPC in `data/npcs.json` to give them one. The other ten leaders are listed in `weapons.json` with `built: false` until their towns exist.

## Space and first meetings

No person stands within 3 tiles of another or 2 tiles of a door (`node tools/test_spacing.mjs`). You must be about 0.8 tile away to greet someone for the first time, 1.3 tiles after that. A one-time tip explains it.

## Developer notes

New save fields `weapons: []` and `equipped: null` live in `defaults()`; old saves load with fists.
