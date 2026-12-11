# Found Your House 2.0, slice 1 (game v0.28)

Status: shipped. Slices still to come: shared Profile character editor, Royal Anime / Papercraft switch, expanded preview, exports, MarkBook portraits.

![Desktop](creator-desktop.png)
![Symbols and colours](symbols-colours.png)
![Phone](creator-phone.png)

## What shipped
- One unified library, grouped by what things are: 12 shields, 17 field divisions, 28 colours, 66 symbols in 9 themes (target 80 symbols, added in batches).
- Original ids kept in their original places. Old saves and crests render the same.
- Layout after the Modern 2.0 concept: shield preview upper left, character preview below, controls on the right. On phones the previews stay pinned at the top and the controls scroll beneath.
- Male or Female starting character, plus hair style, hair colour, skin tone, build and headwear. The character preview is the real in-game papercraft sprite and updates live from the same data the game uses (`heroRecipeFor`).
- "Play latest version" and "See version history" links at the top of the page.
- Surprise me never changes names or the city.

## Notes
- Anime preview and exports are not in this slice. No external art is used. Each asset records `introducedIn` internally and never shows it to players.
