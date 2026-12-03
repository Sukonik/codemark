# Followers, Kinship and Romance guide (v0.9)

[README](../README.md) · [Plan](plans/v0.9-followers-companions-menus.md) · [Handoff](addons/02-followers-kinship-romance-handoff.md) · [Royal UI](royal-ui.md)

Everything here is DRAFT lore and balance until Nate reviews it. Numbers live in `data/followers.json`; rules live in `js/state.js` (section "followers, kinship and romance").

## Who can join

| Follower | Home | Role | Fights |
|---|---|---|---|
| Tova Grimsdottir | Cairn, The Red Axe | Axe combat | yes |
| Orrin Slate | Cairn, The Stonebound | Construction advice | no |
| Ines Calloway | Saltby, The Wayfinders | Travel advice | no |
| Kaia Marlowe | Saltby, The Twin Fangs | Dual-blade combat | yes |

All four are in `docs/lore/characters.json`. You must have met them, and Tova and Orrin need their Cairn trial done first. Nobody can die, anywhere.

## The Followers page (F)

Join them one at a time, up to four (`cap` in the data, 1 to 4). Three commands only:

- **Join Party.** One per action. Full parties say so.
- **Send to Property.** Pick your Hall in Emberwell or any finished building on your land. They wait outside until you press Join Party again. A property you lose sends them home.
- **Dance.** A short shared dance. It needs a quiet moment (nothing hostile within about 7 tiles) and earns nothing, so it cannot be farmed.

Followers trail you on a breadcrumb path and never block a door. Tova and Kaia hit enemies near them; Orrin and Ines speak up once per situation. Followers is an AddOn (Menu > System > AddOns), on by default. Turning it off pauses everything and loses nothing.

## Kinship and Romance

- Every full in-game day (1,440 game minutes) together is one point. Time spent waiting at a property does not count. Partial minutes are kept.
- **Kinship** opens at day 10 (up to day 100): the Silver Kin Necklace, 40 gold, sold at every inn. +10% morning XP.
- **Romance** opens at day 20: the Gold Union Ring, 100 gold, sold in Cairn onward (not Emberwell or Saltby). Sets affection to 100, gives a permanent buff and unlocks that character's quest. +20% morning XP. Kinship is not needed first.
- Gifts for the days: Friendship Token 12 g (+2 kinship days), Silver Friendship Charm 18 g (+3), Heartfelt Letter 25 g (+5 romance days), Rose Keepsake 30 g (+6). One per person per day. They never change your real days and never push kinship past day 100.
- **Morning bonus.** Sleep at an inn or your Hall with bonded followers in your party. At 6 am you get `min(20, 10 per kinship + 20 per romance)` percent extra XP all that day. It never goes past 20% and does not carry over.

Romance buffs: Tova +1 damage with axes; Orrin 5% cheaper construction (discounts capped at 50%); Ines can point to the nearest unopened chest; Kaia +5% double strike with dual blades.

## Romance quests

Unlocked by the ring, accepted from the Followers page. A glowing spot appears on the map (Search it with Act), then hand the item back for 150 gold, a unique reward, and a short cutscene you can replay. Tova: "The Axe That Held the Line" (Crimson Timber). Orrin: "The Bridgewright's Promise" (Orrin's Copper Rule). Ines: "Beyond the Last Map" (Wayfinder's Compass). Kaia: "The Tide's Unfinished Song" (Twin Current).

## Guild Armory

Each combat guild building has an Armory tab. Members who never received the guild weapon (joined before v0.8) can take it there. Red Axe and Cyan Fangs today; the Stonebound and Wayfinders keep no weapon.

## Super weapons

Super is now 1.8 times the ok weapon, and always at least 2 damage above epic (`tiers.super.mult` and `tiers.minGap` in `data/weapons.json`). Unique quest weapons are left out of chests and drops.

## The menu

Six groups (Hero, Gear, World, People, Save, System) with the pages of the open group below. Save and Load is one tap from anywhere: the header button, the phone HUD button, or the Save group. The header shows when you last saved. Esc is still the only key that opens the menu.

## Inn extras

Every inn (the Gilded Flagon, The Briny Cup, Harbor Watch, The Deep Seam Inn and the Stonebound Dormitory) sells construction supplies in bundles of five: logs 25, planks 30, cut stone 35 gold. Three inns also serve a full-heal meal: Hearty breakfast (6), Harbor fish pie (9) and Miner's pie (10).
