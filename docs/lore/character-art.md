# CODEMARK: Character artwork & asset specification

[Character encyclopedia](characters.html) · [World bible](world.md) · [Concept gallery](../concept-gallery.md)

**Draft only.** 280 named character records. Individual appearances and talents are design notes, not implemented characters or finished artwork. Existing Emberwell screenshots are current 2D gameplay, while the editable SVG concepts are design references.

## Character and setting art

Use each record's `design.appearance`, `design.signature`, `design.hook`, `setting` and `kingdom` as the brief. Keep original character names and story facts. Each design should have a distinctive silhouette, practical costume, palette, facial expression and meaningful prop. Anime-inspired high fantasy is the broad visual direction, not a license to copy franchise characters. Freeholders and noncombat occupations need equally recognizable identities.

| Asset | Suggested deliverable | Status |
|---|---|---|
| Portrait | Original 2D bust, transparent PNG/WebP, 512px working size | Proposed |
| World sprite | Four-direction idle and walk; current Phaser scale to be verified before drawing | Proposed |
| Action sprites | Occupation or weapon-specific animations only where gameplay needs them | Proposed |
| Setting | Background, building or landscape concept tied to existing lore | Proposed |
| Model sheet | Front, side, back plus expression and prop references | Future |
| 3D model | Godot-ready glTF/GLB with rig, texture and animation metadata | Future |
| Snapshots | Versioned, genuine in-engine screenshots with edition labels | Future |

## Suggested organization

Use a stable character identity (do not key gameplay saves to display names). Assign immutable IDs before integrating the lore records into runtime data. Keep this encyclopedia separate from `data/` until the appropriate characters and systems are approved. Keep portraits and sprites independent of 3D models and versioned snapshots. The `art` object in each registry record has four nullable fields: `portrait_2d`, `sprite_2d`, `model_3d`, `snapshot`. Paths are relative to the encyclopedia page when assigned. Record provenance/license alongside assets before release. Null means unassigned, not missing from the game.

## Suggested first art batch

Emberwell: Bram, Mara, Hilde, Oren, Georgy, Lumen, Tilly Burrows, Nell Harrow, Anika Wrenford, Leif Mossman. Focus on the existing 2D style and the economy loop. Next: Saltby and Cairn, followed by royal courts and guild leaders when those settings are playable. Do not build 280 full models at once.

## Existing references

- [Emberwell v0.2](../screenshots/v0.2/town.jpg)
- [Mara v0.2](../screenshots/v0.2/mara.jpg)
- [Georgy and Lumen](../concepts/georgy-lumen.svg)
- [World map](../concepts/world-map.svg)
- [Construction](../concepts/construction.svg)
- [Magic](../concepts/magic.svg)

No new original portraits or 3D models have been produced by this lore update.
