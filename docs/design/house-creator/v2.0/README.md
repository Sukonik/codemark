# Found Your House v2.0 | Unified development handoff for Cole

[Design archive](../README.md) · [Main README](../../../../README.md)

**Status:** proposed, not shipped. **Game edition:** Edition 1. **Baseline:** creator v1.0 in game v0.26.1. Current game releases continue independently.

## 1. One unified visual system

Integrate all existing and new options into one library. No Classic/Modern switch in the player-facing interface. Preserve stable identifiers, original colors, shapes, symbols and saved crests. Track asset introduction versions internally, not as player categories. Premium forest-green, gold and black, restrained heraldic ornament, clear hierarchy and generous padding. Keep the existing vertical orientation, not a forced landscape layout.

## 2. Responsive layout

![Layout concept](layout.svg)

Desktop: shield preview upper left, character preview directly below with spacing; vertical controls on the right. Tablet adapts to available width; mobile stacks panels, with collapsible previews and a quick preview shortcut. Touch targets at least 44 CSS pixels, accessible labels, keyboard navigation, visible focus, responsive wrapping. Avoid horizontal scrolling. Update previews live and avoid regenerating everything on every click.

Order: house name, character name, optional fictional Earth city, shield shape, field division, first and second colors, symbol library, Design your character near bottom, Surprise me and Enter Emberwell. Keep existing validation. Randomization should not overwrite entered names or city.

## 3. Unified heraldry library

Targets, not limits: 12 shapes, 16+ field patterns, 28 colors, 80 symbols. Preserve every existing option and ID.

- Shapes: Heater, Round, Kite, Banner, Tower, Teardrop, Pavise, Ornate, Oval, Diamond, Scalloped, Hexagonal.
- Fields: Plain, Per Pale, Per Fess, Per Bend, Quarterly, Per Bend Sinister, Chevron, Cross, Saltire, Chief, Base, Bordure, Tierced, Paly, Barry, Checkered, Gyronny. These include divisions and ordinaries; use a clear player label.
- Palette: retain original red, blue, green, purple, black, gold and white; add jewel tones, metallic tones, earth tones and pastels. Provide names and contrast warnings without blocking valid creative choices.
- Charges: preserve hammer, star, waves, arrow, flame, key, crown, eye. Expand by theme; searchable with names and tags, not release labels.

| Theme | Proposed symbols |
|---|---|
| Animals | Lion, wolf, eagle, stag, bear, fox, raven, dragon, horse, owl |
| Nature | Tree, leaf, rose, mountain, waves, feather, flower, wheat |
| Celestial | Star, sun, crescent, moon and star, comet |
| Royal | Crown, castle, tower, chalice, sceptre, fleur-de-lis |
| Combat | Sword, hammer, axe, spear, bow, shield, arrow |
| Magic | Flame, lightning, rune, eye, crystal, orb, knot |
| Commerce | Key, coin, anvil, scales, barrel, anchor |
| Knowledge | Book, compass, quill, scroll, lantern |
| Technology | Circuit, terminal, microchip, digital rune, power symbol |

Add further original symbols incrementally to reach the target. Use clean monochrome SVG paths on a consistent viewBox, transparent background, named stable IDs, safe bounds and category metadata. Test at small sprite sizes. Do not use emoji as production charges.

## 4. Overlay renderer

Compose silhouette and clipping boundary, primary/secondary fields, division pattern, charge, border/trim, earned distinctions where appropriate. Use safe areas per shape; test clipping, contrast and all compatible combinations. Preserve primary crest and separate Crest Box/badge semantics; do not rewrite historic identity. Same renderer for preview, equipment, banners and export where feasible.

## 5. Character DNA (primary architecture reference)

![Character DNA architecture](character-dna.svg)

**One character definition, multiple visual representations.** Royal Anime portrait for Profile/MarkBook; Royal Papercraft (Royal Papercut) for actual in-game sprite; future 3D renderer for Edition 5. This is the central design principle approved for the handoff. Do not create independent character identities or editors for each style.

Share appearance, hair, eyes, skin tone, face, build, clothing, colors, crest and accessories. Keep render-specific asset mappings separate. If a style cannot depict a feature, use a documented fallback without changing the underlying data. Anime reference should reflect actual settings, not imply unowned gear. Reuse existing Sprite Studio and Profile components. The Sunblade card is a reference for the current stylized game-art direction, not a mandated new character.

## 6. Design your character

Add Male and Female starter choices and reuse the existing in-game Profile editor near the bottom of house creation. Provide supported hair styles/colors, eye shape/color, skin tones, face presets, body proportions, starter clothing and accessories. Allow appearance editing again after the first quest; use the existing quest flag rather than inventing a new quest. Existing characters retain their appearance. No gameplay stat changes from cosmetic selection.

## 7. Preview and export center

Character preview below shield: toggle Royal Anime / Royal Papercraft. Papercraft must render the actual in-game representation with current settings. Open larger preview in a modal or dedicated lightweight web page; preserve draft state on return. A dedicated preview page is optional, not a requirement for entry into the game.

| Action | Output |
|---|---|
| Download portrait | Available Royal Anime image as PNG; use a local renderer or available asset, do not claim generated detail unavailable in current engine |
| Download in-game art | Actual Royal Papercraft preview PNG |
| Export crest | Transparent PNG or SVG |
| Copy tags | Comma-separated appearance descriptors |
| Download tags/description | UTF-8 TXT |
| Export character data | Versioned JSON appearance definition |
| Add to MarkBook | Store available portrait or selected custom portrait with character ID |

No mandatory AI service, API key, account or external generator. If high-detail anime rendering is unavailable locally, provide accurate built-in preview and tags instead of pretending to produce finished AI art. External image generation is optional; import the resulting image later via Profile/MarkBook. Validate file type, size and decode; custom portraits do not change stats, equipment or sprite. Keep large images separate from compact Save Packet links.

## 8. Tags and description

Generate from actual Character DNA, not invented details. Example only:

`solo, adult male adventurer, tousled brown hair, royal blue and gold fantasy clothing, hammer heraldic emblem, medieval fantasy, detailed anime illustration, full body, neutral background`

Provide both comma-separated tags and readable prose. Allow optional style suffix, omit personal city/name by default, and make outputs editable before export. No network request needed.

## 9. Implementation

Audit current creator, Profile, crest renderer, save schema, MarkBook and Sprite Studio before changing code. Reuse existing components and add data-driven shape/field/palette/charge registries. Version appearance schema, migrate old saves losslessly, keep renderer-specific adapters. Avoid expensive generation or full scene rerender during input. Lazy-load optional preview assets. Preserve archived playable versions. No 3D or multiplayer implementation in this slice.

## 10. Visual archive

Creator v1.0 is the historical baseline; v2.0 is proposed. Every subsequent revision gets its own README-linked thumbnail, description, version folder, changelog and screenshots. The supplied forest-green/gold mockup is visual direction, not exact control placement; the unified approach supersedes Classic/Modern labels in that artwork. The Character DNA reference showing Royal Anime, Royal Papercraft and future 3D is the key architectural visual. Current SVGs recreate these concepts; original supplied images are pending binary upload.

## 11. Acceptance criteria

- [ ] Existing crest IDs, saved characters and original options survive migration.
- [ ] Unified libraries with no Classic/Modern split.
- [ ] Responsive desktop/tablet/mobile layout with live shield and character previews.
- [ ] Male/Female choice and shared Profile editor; first-quest edit unlock verified.
- [ ] Actual Papercraft preview and accurate Anime representation use same DNA.
- [ ] Expanded preview preserves draft state.
- [ ] Crest, portrait, tags, description and JSON exports work locally where supported.
- [ ] MarkBook portrait import is cosmetic and safe.
- [ ] No mandatory network/AI dependency; performance remains responsive.
- [ ] Actual release screenshots and description added to main README and archive.
- [ ] Existing save and gameplay regression tests pass.

Implement in manageable slices: shared schema and unified heraldry; responsive layout; character editor integration; renderer switching; exports/MarkBook; tests and release archive.
