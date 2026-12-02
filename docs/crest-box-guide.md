# CODEMARK | Crests and the Crest Box

[README](../README.md) · [Edition 1 development guide](edition-1-development.md) · [Character encyclopedia](lore/characters.html)

![Primary shield and Crest Box concept](concepts/crest-box.svg)

**Development scope:** foundational Crest Box for the proposed v0.3 JumpDrive Awakening. Existing game remains 2D. The image is an editable UI concept, not a gameplay capture.

## Identity vs accomplishment

Primary Crest is the original player-designed shield (shape, division, two tinctures and charge). It appears on the HUD, title and profile, and is the default banner in the world. A future authorized Secondary Crest can replace the displayed global property banner without replacing the primary identity. See [Secondary Crest and banner allegiance](secondary-crest-guide.md). Never add earned marks to its field or border. The carried Crest Box is a permanent collection, available from founding and accessed via Menu > Crests or the HUD crest. It cannot be sold, traded, dropped, consumed or lost on defeat. It occupies no bag space and travels inside the existing save packet.

## Categories

| Category | Example | Status |
|---|---|---|
| Skill | Woodsman, Delver, Master of the Vat, Melee Adept, Harvest Hand, Brewing Adept, Market Adept | Current progression |
| Royal | Royal audience or court honor | Reserved |
| Guild | Brewers' Hall recognition | Reserved; guild membership not yet implemented |
| Noble | Independent vassal's recognition | Reserved |
| Combat | Slime Bane; future Silver Edge mastery | Slime Bane available; guild mastery future |
| Mage | Flamewheel Initiate | Reserved for actual learning via Georgy's quest |
| Property | Landholder | Available |
| Story | Awakened Mark | Available |
| Legacy | Unmatched previous save marks | Recovered if present |

Each earned badge has a readable icon, name, achievement description and earned state; locked categories must not falsely claim obtainable content. Skill badges recognize milestones, not new skills, combat power or permission. Royal, noble and guild crests indicate awarded recognition rather than ownership of someone else's house identity.

## State and data

- `data/crest.json` defines the category and award catalog, stable namespaced IDs, icons and eligibility. The existing six deed IDs/conditions are unchanged.
- `state.crestBox.awards` stores earned stable IDs; `legacyMarks` retains unmatched historical marks. `state.deeds` remains authoritative for existing deeds; `state.crest.marks` is a deprecated compatibility mirror, not rendered.
- Old save migration maps known earned deeds to awards, retains unmatched marks, recovers qualified current skill milestones without replaying events, and deduplicates on repeated loads. Keep the existing save key and packet version.
- Existing 2D SVG shield remains identical for the same design regardless of awards. Separate badge icons use existing SVG charge artwork, not third-party imagery.

## Georgy integration contract

Georgy and JumpDrive gameplay are not built by this foundation. The catalog contains `mage:flamewheel` marked `future: true`; the award API refuses it until the real quest/learning implementation is ready. When implementing Georgy: remove the future flag only in the same change that adds an authoritative eligibility condition and invokes `grantCrest('mage:flamewheel')` on confirmed Flamewheel learning, not merely receiving the JumpDrive. Persist learned-spell state, do not duplicate on reload/repeated dialogue, and keep the JumpDrive and shashlik rewards independent. No magic damage, mana or permissions are granted by the badge itself.

## Validation and release

Run `node tools/test_saves.mjs` and `node tools/test_crest_box.mjs`; check 390px mobile, iPad, desktop and world banners. Export a genuine live v0.2 save before final integration (per CLAUDE.md). Verify the old six deeds, repeated loads, transfer links, packet files, new skills, award notifications, and unchanged primary shield. Do not edit archived releases. Freeze v0.3 only when the Georgy release is ready. Future original portraits, models and snapshots are distinct from UI concept art.
