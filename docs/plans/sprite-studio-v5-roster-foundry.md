# Sprite Studio v5 | Royal Roster Foundry (planned)

Owner specification, December 4, 2026. Separate release after Character Atelier v3.1 and Royal Bestiary v4. This is a plan, not an ingested roster or production asset approval.

## Source and parity

Canonical source: [character registry](../lore/characters.json). At the inspected revision the nested people registry contains **284 records across 21 groups**. Houses (14), trade guilds (8), and combat guilds (12) are separate reference entities, not additional NPCs. Preserve every input row and its order, including returning characters as separate forms when explicitly supplied. The registry's draft expansion status is a design status, not proof of an actual DLC assignment. Use an explicit release mapping; provisional inferred assignments must be flagged and reviewed. Include a separate QA manifest with source revision, row index, source name and generated preset name. Never mutate lore or game saves.

## Exact batch output

Export one strictly parseable JSON array with exactly the nine design keys plus three ingestion metadata keys: preset_name, canvas_size, perspective, head_to_body_ratio, outline_style, palette_max_colors, shading_technique, primary_silhouette_hook, animation_frames (idle, walk, action), release_scope, evolves_from, has_inferred_details. No comments, ellipses, extra fields or placeholder rows. Separate full rendering recipes, manifests and QA reports from this array.

Names lowercase snake_case: {release_code}_{tier}_{faction}_{npcname}, with base, exp1, exp2 or explicit DLC slug; returning forms append _v2 or a form suffix. Owner examples use elite/hero as labels while the matrix defines ambient/functional/combatant/boss. Proposed normalization: use only the four matrix tiers in canonical names; elite -> combatant, major hero/mythic -> boss. No automatic gameplay rank change. Preserve a distinct form suffix and validated evolves_from pointer. Unresolved identity collisions require deterministic disambiguation, not omission.

## Release-aware matrix

| Tier | Canvas | Base colors | Expansion colors | Ratio | Idle/walk/action |
|---|---|---:|---:|---|---|
| ambient | 32x32 | 10 | 12 | 1:3 | 2/4/2 |
| functional | 48x48 | 16 | 18 | 1:4 | 4/4/3 |
| combatant | 48x48 | 18 | 22 | 1:4 or 1:5 | 4/6/5 |
| boss | 64x64 | 26 | 32 | 1:5 to 1:7 | 6/8/8 |

Base: clean region-specific color ramps, restrained foundational silhouettes; Pure Black and Cel-Shaded or 2-Tone Dithered at 32/48, Selective Colored (Sel-Out) and Soft Hue-Shifted for major 64px designs. Expansion: evolved posture, asymmetric armor, foreign textiles, weathering and magical hooks; Sel-Out and Soft Hue-Shifted at 48/64. Explicit matrix color budgets take precedence over general +2 to +4 guidance (boss increase is +6). Functional characters require an occupation prop; combatants require readable weapons/faction heraldry; major heroes/bosses require maximum silhouette drama. Use Top-Down 3/4 as global default; separately audit special encounter exceptions. The v3.1/v4 renderer currently accepts 1:2, 1:3 and 1:5, so v5 must implement real 1:4, 1:6, 1:7 rendering before importing the matrix. Do not silently approximate these ratios.

## Anti-clone and appeal rules

Every hook is unique and combines three specific anchors: head/hair/crown + torso/garment/armor + stance/prop/flowing element. Rotate build (broad, lean, hunched, tall), asymmetric gear, posture, occupation props and regional materials. No uniqueness by simply appending a name. Preserve at least one visual anchor for explicitly returning NPCs and upgrade posture, palette and action counts. Use warm skin hue shifts, eye readability and catchlights where resolution permits, hair framing/highlights, rim lighting, weight shift and secondary motion. For missing details infer from existing faction, biome, role and authored descriptions; set has_inferred_details true. Never invent release history or returning relationships as established canon.

## Acceptance gates

1. Exact input/output counts, source order, unique names and hooks; every source row mapped exactly once. Reject invalid JSON, unexpected keys, invalid enums, ratios and counts. Verify evolves_from refers to an actual base preset; check faction/release mapping, collision handling and inference flags.
2. Add versioned renderer/recipe adapter covering all matrix ratios, bodies, props and asymmetry. Generate all 284 records with reproducible full recipes, actual sheet-wide palette cap, native frame sizes and frame manifests. Verify no silently discarded schema settings.
3. Build roster browser with release/faction/tier filters, search, NPC preview, batch export, audit summary, per-row override and versioned code export. Keep batch schema distinct from full recipes. Preview at actual game scale; compare similar NPCs for silhouette duplication. Human review required for visual approval, especially named followers.
4. Preserve previous Studio versions, live NPC identifiers and gameplay. No automatic in-game art replacement or third-party asset redistribution. Export full JSON array and a separate manifest with revision, parity, inferred fields and unresolved canon decisions. Reject incomplete batches rather than labeling them complete.

V5 is planned independently of v4, which remains a creature authoring tool.


## Implementation revision

Owner replaced pixel direction with smooth cutout illustration and merged planned v3.2/v4.1 into v5. See the Studio guide. Roster presets and provisional audit have been generated; visual review, canon release confirmation, true directional rigs and premium hand-authored assets remain pending. Logical resolution and color budgets are preserved as design metadata; actual PNGs are 6x antialiased art.
