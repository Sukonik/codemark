# CODEMARK | Cairn guide

[README](../README.md) · [Saltby guide](saltby-guide.md) · [Character encyclopedia](lore/people.md) · [MarkBook guide](markbook-guide.md) · [Edition 1 handoff](edition-1-development.md)

**Canon-draft.** Cairn, its people, the guild details, the plot prices and the Construction numbers stay draft until Nate reviews them. Characters come from the lore registry ([characters.json](lore/characters.json)). Where a registry character appears somewhere other than their registry home, the profile says so.

Cairn is the third town: an Earth mining town in the hills south of Saltby, where the copper comes from (world notes: Earth element). The hills road starts at Saltby's south end, past the new Rochefort Warehouse, and Wren Halloway's quest *Salt on the Wind* now says the road is open.

## Buildings

| Building | Kind | Who | What you can do |
|---|---|---|---|
| The Stonebound | Trade guild | Orrin Slate | Join the builders (charter, mining level 2, 120 gold). 20% off building materials |
| Stonebound Yard | Shop | Orrin Slate | Buy stone and planks. Sell logs, ore, stone and planks |
| The Red Axe | Combat guild | Tova Grimsdottir | Join after her trial (melee level 3, 90 gold). +1 weapon damage |
| Copperpot Canteen | Shop and kitchen | Mags Copperpot | Eat the miner's feast, cook Miner's stew (batch of two) in the Kitchen tab |
| Second Edge Tools | Shop | Dane Mercer | Cheaper second-cut stone and reclaimed planks. Sells nothing fancy yet |
| Kettering Hives | Shop | Bo Kettering | Buy amber honey (heals 15) |
| Mine Gate | Guard post | Edric Stone | Look inside. A board mentions a sealed seam |
| The Deep Seam Inn | Inn | Mags Copperpot | Pint of ale, honey mead or honey tea. Rest 2 gold, a cot for the night 6 gold |
| Stonebound Dormitory | Dorm | Orrin Slate | A bunk for the night. Free for Stonebound members, 3 gold for anyone else |

Saltby grows too: **Rochefort Warehouse** (Bastien Rochefort, landholder), and the Wayfinders' Lodge and Twin Fangs Hall are now joinable guilds.

## People

| Character | Role | Registry source | Notes |
|---|---|---|---|
| Orrin Slate | Head of the Stonebound | Guild leaders | Quest: *A Mason's Charter*. Built the bridge outside Emberwell |
| Tova Grimsdottir | Head of the Red Axe | Combat guild leaders | Quest: *One Swing*. Starts the Red Axe trial |
| Gorran Flint | Earth mage | Mages | Quest: *The Faultline Brace*. Gives the Earth spell entry |
| Edric Stone | Mine guard | Knights | Fights with a mining hammer |
| Mags Copperpot | Miners' cook | Unique NPCs | Feeds a hundred miners a day |
| Bo Kettering | Beekeeper | Unique NPCs | Honey that cures hangovers |
| Dane Mercer | Tool repairer | Artisans and builders | Restores worn picks |
| Gunnar Slatehand | Stone sculptor | Artisans and builders | Memorials for ordinary miners |
| Esther Flint | Retired mine surveyor | Retirees and elders | Quest: *The Sealed Seam* (sets up a later update). Relation to Gorran is a draft guess |
| Idris Sahrani | Prince of Lyceria | Princes | **Visiting** from Voltgard to buy copper. Placement in Cairn is draft |
| Gideon Tolland | Lord of Emberwell Vale | Lords | In Emberwell. Quest: *The Frontier Charter*. Signs the Emberwell deeds |
| Bastien Rochefort | Harbor landholder | Independent vassals and landholders | In Saltby. Sells lots with no charter |
| Pip Tolland | Baron who renounced the title | Unique nobles | In Saltby. Hates his family, keeps the ring on a cord |
| Rafael Velaris | Lord, smuggler | Lords | In Saltby. Smuggles between Port Marisol and Saltby |
| Ronan Blacktide | Retired coastguard | Retirees and elders | In Saltby. Weather lore |

None of these are new inventions. Nobles and royals show in the MarkBook with their rank. Meeting Lord Gideon earns the first Noble Crest.

## Land and Construction (first slice)

Land follows the [development guide](edition-1-development.md#construction-land-restoration-and-exploration): predefined plots, structure states, recipes and a compact build menu, with ownership saved in the packet.

- **Signposts:** every plot has a signpost at its front corner. Walk up and press the action button to read the size, price, seller and what it needs. A gold sign means it is yours.
- Press **C** (or Menu, Land, Open Construction). The Plots tab lists plots in the town you are standing in, and the rest as "Elsewhere". You must be in the town to buy or build.
- Seven plots: Millrow Lot and Riverside Parcel (Emberwell, Gideon Tolland), Shoreline Lot and Tide Row Lot (Saltby, Bastien Rochefort), Hillside Lot, Quarry Terrace and the damaged Old Shaft House (Cairn, Orrin Slate).
- **Permits:** Emberwell and Cairn plots need the Stonebound builder's charter, a free reward from Orrin's quest. Saltby plots do not, because Bastien answers to no guild.
- **Blueprints:** Cottage (small and medium plots; rest and sleep at its door), Market Stall (earns 6 gold every morning) and Lodge (restore the Old Shaft House; Construction level 2).
- **Stages:** each blueprint has stages that cost materials (logs, planks, cut stone), game time and Construction XP. The plot shows stakes, then a foundation, then a frame, then the finished building.
- **Materials:** logs from trees, stone and planks from the Stonebound Yard and Dane's shop.

Planned, not in this release: bridge sites, small boats, fort and castle restoration, larger estates.

## Guilds

Four guilds are joinable. Each has a fee, a requirement and a perk. All of it lives in `data/guilds.json`.

| Guild | Kind | Needs | Perk |
|---|---|---|---|
| The Stonebound (Cairn) | Trade | Charter, mining 2, 120 gold | 20% off building materials |
| The Red Axe (Cairn) | Combat, axe | Tova's trial, melee 3, 90 gold | +1 weapon damage |
| The Twin Fangs (Saltby) | Combat, dual blades | Melee 2, 80 gold | 15% chance to strike twice |
| The Wayfinders (Saltby) | Explorers | Visit Wayfarers' Rest, Saltby and Cairn, 60 gold | Maps arrive in a later update |

Joining earns a Crest Box crest. The Guilds tab in the menu lists them all.

## Rest and refreshment (Rest & Land Update)

Every town has an inn, and some have more. Open the **Rooms** tab in the shop. Night rooms open after 6 pm and sleep until 6 am. Fees are small on purpose.

| Town | Where | Rooms | Drinks |
|---|---|---|---|
| Emberwell | The Gilded Flagon | Chair 3 gold, bed upstairs 8 gold | Ale, apple cider |
| Saltby | The Briny Cup | Stool 3 gold, room over the harbor 8 gold | Ale, salted lemonade |
| Saltby | Tidewater Baths | Hot salt bath 4 gold: heals and restores mana | Salted lemonade |
| Saltby | Harbor Watch | Guard's cot and night cot, free | Kettle (free) |
| Cairn | The Deep Seam Inn | Bench 2 gold, cot 6 gold | Ale, honey mead, honey tea |
| Cairn | Stonebound Dormitory | Bunk, free for members, 3 gold otherwise | n/a |

Room kinds and fees are data (`rooms` in `data/businesses.json`). Non-alcoholic drinks are cider, salted lemonade and honey tea.

## Wider towns

Saltby and Cairn were re-laid out with more room between buildings: the Saltby sea moved 12 tiles east (the map is now 124 wide) and the Cairn bowl opened out from x 70 to 118. Emberwell and the camp are unchanged. If an older save was standing where a building now is, the game steps you out to the nearest open tile on load.

## Earth Magic

Gorran's entry teaches **Faultline Brace** (Red Magic, Earth): in the Terminal type `learn red.faultline`, then `use red.faultline` and cast. For 20 seconds slime hits do half damage.

## For developers

- Data: `data/land.json` (plots, blueprints), `data/guilds.json`, plus new entries in `npcs.json`, `quests.json`, `businesses.json`, `items.json`, `magic.json` and `crest.json`.
- Map: `tools/build_world.py` appends rows at the bottom (the map is now 124x78) and adds a solid, non-minable hill tile `H`. Nothing that was already on the map moved.
- Save fields added: `land: { plots: {} }` and `guilds: {}`, filled by `defaults()` into old saves. `tools/saves/era4-saltby-harbor.json` is a real v0.4 save used to prove it.
- Tests: `node tools/test_cairn.mjs`.
