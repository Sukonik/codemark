# CODEMARK | Saltby guide

[README](../README.md) · [Character encyclopedia](lore/people.md) · [MarkBook guide](markbook-guide.md) · [Edition 1 handoff](edition-1-development.md)

**Canon-draft.** Saltby and everyone in it stay draft until Nate reviews them. Characters come from the lore registry ([characters.json](lore/characters.json)); the one exception is marked below.

Saltby is a coastal trading town of docks, fish and smugglers, the second town on the road east (world notes: Water element, boats leave for the Turquesa Sea). In the game it is reached by following the road east from Wayfarers' Rest.

## Buildings

| Building | Kind | Who | What you can do |
|---|---|---|---|
| Saltby Market | Shop | Jarek Tidewell | Sell logs, ore, grain, gel and sea salt; buy grain and salt |
| Calderon's Fish Market | Shop | Mina Calderon | Sell mackerel, red snapper and old boots |
| The Briny Cup | Inn, shop and kitchen | Dot | Eat chowder, drink ale or salted lemonade, rent a room, and cook fish in the Kitchen tab |
| The Wayfinders' Lodge | Guild hall | Ines Calloway | Joinable guild (see the [Cairn guide](cairn-guide.md#guilds)) |
| Twin Fangs Hall | Guild hall | Kaia Marlowe | Joinable combat guild (see the [Cairn guide](cairn-guide.md#guilds)) |
| Rochefort Warehouse | Landholder's office | Bastien Rochefort | Added with Cairn. Sells Saltby plots, no charter needed |
| Tidewater Baths | Bathhouse | Pell Marrow | Hot salt bath, 4 gold. Heals and restores mana |
| Harbor Watch | Guard post | Tamsin Wells | Free guard's cot to rest or sleep on |

Also: the shore and a pier you can fish from.

## People

| Character | Role | Registry source | Notes |
|---|---|---|---|
| Wren Halloway | Former Wayfinders leader | Guild leaders | Quest giver: *Salt on the Wind*. Haunted by a Gloomwild expedition |
| Jarek Tidewell | Ship chandler | Independent merchants and hospitality | Runs Saltby Market |
| Mina Calderon | Fishmonger | Independent merchants and hospitality | Buys your catch |
| Hamish Craig | Fisherman | Unique NPCs | Quest giver: *Listening to the Mackerel*. Gives the fishing rod |
| Pell Marrow | Harbor water mage | Mages | Quest giver: *The Gentle Wave*. Gives the White Magic entry Mend of the Tide |
| Ines Calloway | Head of the Wayfinders | Guild leaders | Lodge |
| Kaia Marlowe | Head of the Twin Fangs | Combat guild leaders | Twin Fangs Hall |
| Tamsin Wells | Harbor guard | Knights | Greets you at the town edge |
| Nils Ottar | Ferryman | Unique NPCs | Boats come with the sea update |
| **Dot** | Tavern keeper | **New draft proposal, not in the registry** | Keeps The Briny Cup. Needs a lore review |

The earlier Saltby draft used invented names (a "harbormaster" Wren, a fisher named Pell, a market keeper named Iven). They were replaced with registry characters.

## Mechanics introduced in Saltby

- **Fishing** (skill is now live). Get Hamish's rod, stand next to open water and use the action button. Snapper needs fishing level 3.
- **Cooking** (skill is now live). Cook at the Briny Cup: grilled mackerel (level 1) and snapper stew (level 3) heal more than raw food.
- **MarkBook**. Everyone you talk to joins your MarkBook with a profile, an affection meter and a stage. Affection from talking and gifts is capped per person per day. Gifts come from your bag; liked items count more. Georgy's JumpDrive upgrade unlocks look tags you can copy into an image generator. High affection does not unlock romance or kinship by itself.
- **White Magic**. Pell gives you Mend of the Tide. Learn it in the Terminal, pick it with `use white.mend`, and cast it with your magic key (Z by default). Flamewheel stays the default until you choose.
- **Hotkeys and Controls**. See Menu > Controls.
- **Saves labelled by day and time**. Every save file name carries the in-game day and time and the real date and time, for example `codemark-saphir-day1-235pm-2026-12-02-1847.json`, so files never overwrite each other.

## Still planned

Smithing, Construction, Kinship and Romance as skills, guild membership, the ferry and the Turquesa Sea, Cairn (the next town), portrait upload in the MarkBook.
