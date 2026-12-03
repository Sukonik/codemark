# Mobs 1 & Weapons 3 guide (v0.8)

All lore here is DRAFT until Nate reviews it. Stats, prices and odds are starting values to tune in play.

## Keys

| Key | Does |
|---|---|
| Space | Act (Enter is a backup). Fixed. |
| Esc | Opens and closes the main menu. The only key that opens it. |
| Q | Weapon wheel (hold and release on a slice, or tap it open and pick) |
| E | Enhancements (enchanting) |
| B | Buffs |
| I | Bag (moved from L; old saves are migrated) |
| X | Swing your weapon |

No key does two jobs: `tools/test_keys.mjs` checks the defaults, rebinds and every old save. A focused HUD button can never react to Space or Enter any more (that was what opened the menu at random).

## Weapons

Weapons are data in `data/weapons.json`. Twelve families (sword, greatsword, dual blades, bow, staff, wand, spear, shield, axe, hammer, dagger, trident), each in up to four versions:

| Tier | Power | Where it comes from |
|---|---|---|
| `ok` | Baseline | Forges in Saltby and Cairn, or an enemy drop |
| `epic` | About +25% and a unique buff | Rare drops, chests |
| `super` | About +60% and a unique buff | Chests only, about 1 in 20 |
| `guild` | About epic, plus a unique buff | Join the guild (free) |

A version's damage is its family's `ok` damage times the tier multiplier (`tiers` in `weapons.json`), so weapons cannot drift out of line. The Weapons tab in the menu lists what you own by tier (best first), favorites (stars feed the wheel), armor and jewelry, and a Find more weapons section with the source of every weapon you do not have yet.

A combat guild's perk works with any weapon of that guild's family. Trade guild perks always work.

## Guilds and health

Joining a guild gives its unique weapon (Red Axe heals you as you strike, up to +10; Cyan Fangs can stun for 5 to 10 seconds) and adds 10 maximum health. Max health is worked out from your guilds and jewelry on every load: `20 + 10 x guilds + jewelry`. That is why old saves get their bonus automatically and never twice.

## Buffs, armor and jewelry

Buff kinds are in `data/buffs.json`: Mending (heal on hit), Stunning, Hardy (damage resistance), Antidote (poison resistance, poison itself arrives later), Leech (lifesteal), Thorns, Lucky (better drops). A buff's strength is `min(max, base + step x enchant level)`. Guild, epic and super weapons carry a fixed buff. Armor and jewelry (`data/gear.json`, one slot each for now) roll a random buff the first time you get them. `B` lists what is active.

## Enchanting

Enhancements (`E`) spends buzzstones (black and yellow) to raise a weapon, armor or jewelry piece in steps (`data/enchant.json`: costs 1, 2, 3, 4, 6, 8, 10, 13 and a cap per tier: ok 3, epic and guild 5, super 8). A weapon gains damage, armor blocks more, jewelry gains bonus, and the item's buff gets stronger. Buzzstones drop from enemies, turn up in chests, and can be mined in the Gloomwilds (a rare bonus on mining rocks; that region does not exist yet).

## Chests

Two per town (six now), placed by `tools/build_world.py`. A chest is rolled when first opened and saved, so a reload cannot reroll it. About 1 in 20 holds a super weapon; the rest is weapons, buzzstones, gold or gear (`data/chests.json`). Woods, desert, island and kingdom counts (8, 10, 12 and 4) will be added with those regions.

## Mobs

- **Drops:** green and orange slimes drop something about once every 10 kills (a pity counter ends dry streaks): 40% buzzstone, 55% an `ok` weapon, 5% an `epic` weapon. One drop lies on the ground at a time, glows in its tier color, and fades after three minutes (to test). Walk over it to take it. A repeat weapon turns into a little gold.
- **Orange slimes:** same stats as green. They live on the hills road to Cairn and now and then wander further, but never into a village.
- **The Troll:** 5 times a slime (35 health, 10 damage). It sleeps in its cave beside the hills road by day and comes out at sunset (6 pm) and walks the road all night, going back at dawn (6 am). It never enters a village and attacks if you come close. Every kill drops: 50% buzzstone, 30% `ok` weapon, 20% `epic` weapon.

## Performance

- **RAM saver** is off by default (it was on in v0.8; v0.9 turned it off because it made the picture soft). Turn it on in Settings: the night overlay is drawn at half size, and per-frame work is trimmed (details below).
- **Battery saver** is a preference (Menu > Settings): 30 frames per second and a flat night shade without light cut-outs.
- Measured with `tools/perf_smoke.mjs` against the frozen v0.7 build (see the plan for numbers): the night overlay was the lag. It erased every lamp on the map one by one each frame. Now only lights on screen are erased, all in one draw call, which took a software-rendered night from about 2.5 to about 17 frames per second in the test browser. Also: resources you have cut are the only ones checked each frame, floating numbers come from a pool, the Act label updates about 12 times a second, and NPC depth is set once.

## Developer notes

New save fields (all in `defaults()`): `favorites`, `weaponsFound`, `seenWeapons`, `dropPity`, `chests`, `enchants`, `gear`, `gearOwned`, `buffs`, `prefs`. Migration step 3 moves the Bag key to I and removes duplicate or fixed keys from old key maps. Tests: `test_weapons.mjs`, `test_keys.mjs`, plus the extended `test_spacing.mjs`.
