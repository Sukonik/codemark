# CodeMark Sprite Studio V10 | The Sovereign Foundry & Royal Collection

Design handoff for Ari and Cole | 2026-12-21 | Documentation only

## Approved direction
V10 is a studio-wide modernization, not just a Sovereign generator. Preserve V9 roster, historical version, presets, audit and filters. Add a dedicated Sovereign Beasts tab, split into Hidden Seven and Sovereign Five. Apply Ark's Papercraft and Royal Anime styles across humanoid collections, and Arkamor's Beast style across all mobs, wildlife, livestock, aquatic creatures, elites and bosses. Ordinary animals do not automatically gain armor or aggression.

## Master reference assets
User supplied three original WebP files in chat: Ark Papercraft.webp (world follower, layered cardstock), Ark Royal Anime.webp (full-body character art, dialogue/MarkBook), Arkamor.webp (ivory ram, gold horns, jade armor). Preserve original files, face, proportions, golden ponytail, bronze skin, burgundy/gold outfit, hammer and ram heraldry. The three original WebP files are now committed byte-for-byte in [the Sovereign artwork registry](../design/sovereign-beasts/README.md); verify alpha edges and provenance before runtime integration. Never replace approved art silently. Existing Urulok and Wardok art remain unchanged.

## THE COLLECTION
Tabs: NPC Collection; Male Adventurers; Female Adventurers; Royal Bestiary; Sovereign Beasts; Hidden Realms (draft); Saved Collection.
Retain Export roster presets, Export audit, search and existing V9 collection/family, release, tier, region/faction, species, life stage and presentation filters, including all existing values. Add generation (V9/V10), artwork style, artwork status, creature behavior/class, sovereign type, pose, transparency and source filters. Preserve existing roster IDs and saved presets.

## Sovereign Beasts
Hidden Seven: each has three bases (Royal Papercraft Beast, Royal Papercraft humanoid sprite, Royal Anime full-body character art).
| Kingdom | Beast | Follower |
|---|---|---|
| K1 | Arkamor | Arka Morven (Ark) |
| K2 | Fenrath | Fenna Rathwyn (Fen) |
| K2 | Ravash | Ravan Toshin (Rav) |
| K3 | Tauragon | Taura Gant (Tau) |
| K4 | Serynth | Seraya Nyth (Sery) |
| K4 | Skarvok | Skara Nyth (Skar) |
| K5 | Lunareth | Lunara Ethiel (Luna) |

Sovereign Five: one Beast base each: Urulok (K6), Veyron and Sunvar (K8), Grand Wardok and Borugath (K9). Total 26 primary bases, excluding poses. Ark, Rav and Skar each have three approved master references; Fen/Tau/Sery/Luna earlier filenames referenced but contents not yet verified. Skar is a human cursed into the rat Sovereign form; no rat appendages in his human form. Rav is a full tiger Beastfolk with a Hand-forged Scimitar, compact Papercraft and taller Royal Anime proportions, and no human hairstyle. Existing Urulok and Wardok references preserved. See [original roster](twelve-sovereign-beasts.md). No recruitment or story changes in studio.

## Universal style profiles
- Royal Papercraft V10: layered cut cardstock, tactile edges, expressive faces, dimensional clothing, readable weapons and silhouettes. NPC, male/female adventurer, follower and hidden realm humanoids.
- Royal Anime V10: consistent identity, natural anatomy, individual hair, expressive faces, refined fantasy costumes. Same humanoid collections; portraits may be cropped from full-body source.
- Royal Beast V10: species-specific layered fur/scales/feathers, organic anatomy and distinctive silhouette; Royal Bestiary and creature entries across all tabs. Distinguish peaceful wildlife, domestic, aggressive, magical, elite and boss classes.
- Legacy V9 remains selectable. Saved Collection accepts all styles.

## Identity and technical contract
Stable character ID links bases, style, provenance, approval, source hash, pose, facing, dimensions, bottom-center anchor, weapon/effect origins and runtime export. Lock face, eyes, hair/fur, complexion and proportions across styles; configurable costumes/armor and weapons; variable poses and expressions. Keep full-resolution transparent masters separate from optimized runtime WebP. Preview on dark/light/world backgrounds, inspect alpha edges, mirror with anchor correction, compare NPC 80px, mob 130px, boss 230px, Sovereign 350px (illustrative configurable heights). VFX separate from artwork. Pose packs: idle, walk/run, windup, attack, guard, summon, stagger, rest, victory; Ark hammer and Arkamor horn/quake effects as first pilot. Transformation preview is optional, not gameplay.

Reference-driven, backend-independent design: Canvas/JS can resize, mirror, composite and preview; genuine new art/complex poses require an image-generation backend or imported originals. Do not label procedural placeholders as generated approved art. No mandatory paid service or API key in browser; explicit backend capability/error states. No external transfer of references without user authorization.

## Proposed studio release sequence
| Version | Scope |
|---|---|
| V10.0 Royal Collection | V9 migration, Sovereign tab and split, Ark masters, three profiles |
| V10.1 Identity Foundry | Reference generation and identity lock |
| V10.2 Beasts of CodeMark | Bestiary and universal creature style |
| V10.3 Royal Motion | Poses, anchors, VFX and animation |
| V10.4 Sovereign Collection | Roster registry and batch export |
| V10.5 World Integration | Runtime manifests and optimized exports |

Proposed URL: https://sukonik.github.io/codemark/sprite-studio/versions/v10/ (not deployed). Studio versions independent of game versions.

## Gameplay dependencies and current PR roadmap
Merged: #357 v0.40 Art of War; #359 v0.40.1 Enemy Cooperation; #358 v0.40.1.2 Mob Identity; #360 v0.40.1.3 Read the Threat; #362 v0.40.1.4 Clarity and Counterplay; #363 v0.40.2 Intelligent Bosses; #364 v0.40.3 Terrors of the Seas; #365 v0.40.3.2 Follower Combat Orders; #366 v0.40.4 Legendary Adversaries.
Open #367 v0.40.5 Summoning Foundation: shared engine only, no production boss opts in. First playable Arkamor/Ark encounter follows in a separate approved gameplay PR; no new game version assigned here. Preserve follower defaults, peaceful mob protection, Urulok/Veyron non-summoning, and existing saves.
Related #340, #341, #342, #343, #346, #347, #348, #349. Keep late-game Legacies separate.

## Acceptance checklist
- [ ] V9 historical URL, roster counts, filters, presets and audit remain functional.
- [ ] Sovereign tab lists exactly seven triple-base and five single-base entries.
- [x] Import Ark, Rav and Skar originals and verify Git blob hashes; preserve existing approved art.
- [ ] Verify runtime alpha edges and provenance before integration.
- [ ] All applicable collections expose V10 profiles and legacy fallback.
- [ ] Test identity consistency, alpha, facing, anchor and scale on desktop/mobile.
- [ ] Export manifest and WebP round trip; missing assets clearly marked.
- [ ] Generation backend capability and failure states truthful; no fake renders.
- [ ] Regression tests, desktop/phone screenshots, README and gallery update.
- [ ] Keep archive size bounded; avoid duplicating unchanged heavy assets.
- [ ] Separate implementation PR and verified Pages deployment.

This PR documents the design only. No runtime changes, version bump, newly generated artwork, runtime tests or deployment claimed.

## Expansion reference review (before V10 implementation)

Owner requests a reference review of eight anime inspirations (six roster-source groupings and two broader thematic influences) before the studio implementation. Gather the titles, character archetypes, visual qualities and gameplay themes the owner wants to combine into original CodeMark designs; do not copy protected characters, exact costumes, artwork, storylines or locations. Prefer a compact roster proposal with original names, roles, silhouettes and kingdom fit. Kingdoms 8 (Jade) and 9 (Platinum) are the primary targets for enrichment; Kingdom 10 (Markmel) is now owner-approved for planning after Kingdom 9, via two island towns; [Markmel crown pathways and original roster plan](kingdom-10-markmel-crowns.md). No runtime kingdom or character is shipped here. Preserve the twelve-Sovereign roster. Obtain approval of the expanded collection plan before building V10.

The 42-slot original NPC planning roster uses simple first-initial names, one adult age per slot, and two art bases per ordinary NPC. Six Markmel names, Tsu Yakushi, Ka Raiden, Nar Kazama and Al Magnus are confirmed; other roster identities await review. See the Markmel plan for the roster count, confirmed names and approved slot 16 design.

### Tsu Yakushi | Approved standing art and follower wardrobe

Owner approved the revised Royal Anime and Royal Papercraft standing design for Tsu Yakushi (Kingdom 9, age 40). Lock the mature face, expression, amber eyes, blonde hairstyle, unmarked forehead, curvy natural adult proportions, Japanese-inspired wrap outfit and sandals. Use the taller revised Papercraft proportions, closely matching Royal Anime, instead of the earlier compressed design. The approved wardrobe base has no lilac hair braid and no stockings. Preserve the earlier braided Lavender reference as concept art only; it is not the color-only wardrobe baseline.

- Follower Settings → **Outfit** button, with exactly three selectable named colors: **Jade**, **Lilac**, **Yuzu**.
- Jade: approved jade-green, ivory trim, midnight-blue sash, charcoal accent. Lilac: lavender main fabric on the same base. Yuzu: citrus-yellow main fabric on the same base (shade pending final artwork review).
- All three use the same approved no-braid/no-stockings standing design, identity, silhouette, pose and tall Papercraft proportions; color changes only. Generate or recolor matched Royal Anime and Papercraft variants; no alternate facial or body geometry.
- Proposed implementation: Jade default; persist the chosen outfit per follower in save data. Refresh world sprite and character portrait immediately. Cosmetic only; no effects on equipment, combat, stats, kinship or romance. Validate missing/legacy save values against the default.
- The six transparent WebP masters are registered in merged [PR #378](https://github.com/Sukonik/codemark/pull/378): Jade approved, Lilac and Yuzu recolors awaiting owner review. Review alpha edges before runtime integration. Tsu herself remains artwork-only until recruitment is implemented; general follower wardrobe controls are now merged in PR #380.


### Universal Outfit contract (owner direction)
- Outfit is a reusable per-follower cosmetic setting, not exclusive to Tsu. Offer three named preset colors and a custom color picker for characters with an editable outfit palette or dedicated garment mask. Legacy humanoid recipes can recolor their textile palette; flat raster masters use pre-rendered presets until masks exist. Never tint skin, hair, eyes, weapons, mounts or the background.
- Persist per follower, with default/legacy fallback and no effect on combat or relationship mechanics. The initial Studio implementation in [PR #379](https://github.com/Sukonik/codemark/pull/379) provides the V10 collection and local preview preferences; gameplay save migration and follower menu implementation passed 189 regression checks in merged PR #380. Next release exposes Wardrobe consistently, preserving authored outfit choices.
