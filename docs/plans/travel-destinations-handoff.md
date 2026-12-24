# Travel Destinations: v0.40.9.1 to v0.40.9.7 (Nate's detailed notes)

DRAFT. Saved 2026-12-24 for later planning. Inspiration references live ONLY in this planning doc. **In the game, characters, places, art and lines are our own** (no source names, logos or copied designs). Nate's renaming pattern is used for every character taken from a reference: keep the short first name or its first letters, shorten the surname.

## Renaming pattern (examples from Nate)

| Reference | In CODEMARK |
|---|---|
| Elizabeth Liones | Eliza Lionheart |
| Shea Haulia | Shay Hau |
| Shizuku Yaegashi | Shu Yuzu (or similar) |
| Randy (rule example) | Ray |

## Core design

Travel Destinations combine three things: explorable locations, living vacation destinations (resorts, hotels, shopping, entertainment, recreation) and full civilizations (settlements, inhabitants, economies, factions). The two new islands are real places in CODEMARK's world, not theme parks. The sea to Kingdom 8 feels vast and empty; the islands are substantial discoveries with their own arrival points, geography and storylines. Characters have reasons to be where they are.

**Character mix (a major requirement):** across the overall population of new additions, about 80% women and 20% men. Not a quota for every location.

| Version | Work |
|---|---|
| v0.40.9.1 | Travel Destinations foundation (shipped) |
| v0.40.9.2 | More buildings, facilities and activities; new people (shipped) |
| v0.40.9.3 | Character encounters, regional populations, interactions |
| v0.40.9.4 | Finish the foundation, refine the destination network, interiors with staff |
| v0.40.9.5 | First distant island: Wild Island / Dragon's Reach |
| v0.40.9.6 | Second distant island: the Kingdom of Wisdom / Seven Realms |
| v0.40.9.7 | General refinements, Goblin Slayer-inspired variants |

Building categories (for the destination system, not required on both islands): hospitality, recreation, commerce, entertainment, culture, exploration, nature, transportation.

## v0.40.9.5: first island (Wild Island / Dragon's Reach)

Inspirations: *My Father's Dragon* and *Arifureta*. Tropical, densely vegetated and adventurous, where whimsical natural exploration meets dangerous fantasy: jungle, unusual animals, rivers, hidden clearings, dragon mythology, dungeon, advanced crafting. Ingenuity (solving problems by cleverness) is the My Father's Dragon theme and contrasts with Arifureta's combat.

Areas: Tangerina Coast (landing, port), Wild Island Jungle, Crocodile River, Dragon's Refuge, Ancient Labyrinth (dungeon), Rabbitmen Settlement, Dragonman's Highlands, Coastal Resort. Buildings: Jungle Village, Dragon Sanctuary, Adventurer's Guild, Labyrinth Entrance, Advanced Forge, Island Resort.

Character candidates (to be renamed in our pattern; women first): Yue, Shea Haulia (Shay Hau), Tio Klarus, Kaori Shirasaki, Shizuku Yaegashi (Shu Yuzu), Aiko Hatayama, Liliana S. B. Heiligh, Myu, Suzu Taniguchi; men: Hajime Nagumo, Koki Amanogawa. Story beats: arrival, jungle and animals, dragon mysteries, adventurer settlements and labyrinth, the characters' storylines, the sanctuary and highlands.

## v0.40.9.6: second island (the Kingdom of Wisdom / Seven Realms)

Inspirations: *The Phantom Tollbooth* and *The Seven Deadly Sins*. Abstract ideas become places, buildings and people (words, numbers, sound, sight), with a recognizable fantasy civilization of knights, magic and royal politics.

Areas: Dictionopolis, Digitopolis, the Sea of Knowledge, the Doldrums, Valley of Sound, Forest of Sight, Mountains of Ignorance, Castle in the Air, Kingdom of Liones (a proposed crossover area). Buildings: Word Marketplace, Number Mines, Castle in the Air, Grand Library, Royal Castle, Holy Knight Headquarters, Boar Hat Tavern, Sacred Forest.

Tollbooth cast to adapt: Milo, Tock, the Humbug, King Azaz, the Mathemagician, Princess Rhyme, Princess Reason, Spelling Bee, the Not-so-Wicked Which, Dodecahedron, Chroma the Great. Seven Deadly Sins cast candidates (women first): Elizabeth Liones (Eliza Lionheart), Diane, Merlin, Elaine, Jericho, Guila, Margaret Liones, Veronica Liones, Matrona; men: Meliodas, King, Ban, Escanor. Central theme: restore Rhyme and Reason, reconcile words and numbers.

## v0.40.9.7: refinements and Goblin Slayer-inspired variants

Travel, buildings, characters, 80/20 distribution, exploration, events, links between kingdoms and islands. Variants to consider (women first): Priestess, High Elf Archer, Cow Girl, Guild Girl, Sword Maiden, Witch, Noble Fencer, Female Knight, Female Apprentice Cleric, Druid Girl; men: Goblin Slayer, Spearman, Dwarf Shaman, Lizard Priest, Heavy Warrior. Only add a variant where it gives CODEMARK something meaningful.

## Open decisions (ask Nate before building)

- Island 1: how much of *My Father's Dragon* to keep versus a new story; are the adventurers residents, visitors or in separate settlements?
- Island 2: Dictionopolis and Digitopolis as two cities or districts; how directly to use the Seven Deadly Sins storyline and relationships.
- Which characters get dedicated buildings, residences and special encounters.
- Keep these as separate design decisions; v0.40.9.5 and .6 must feel like two substantial new worlds, not two pins on the map.

## Implementation rules

Recognizable roles and personalities come first, but every in-game name, design and line is original. Mark every new character `proposed: true`, list it in `docs/lore/characters.json`, keep player text conversational with no em dashes, and keep real-person likenesses a decision for Nate.
