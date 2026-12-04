# CODEMARK Sprite Studio

[Open Sprite Studio](https://sukonik.github.io/codemark/sprite-studio/) · [Versions](https://sukonik.github.io/codemark/versions/) · [Resources](design-resource-library.md)

A standalone, original Canvas sprite recipe generator. Inspired by expressive anime adventure heroes and collectible monster silhouettes, not copies of existing franchise characters. Six archetypes: fighter, mage, dragon, fox, slime and golem. Six palettes, custom colors, seed, power/effects, detail and suggested names. The initial art is a procedural prototype, not a trained AI generator.

## Use

1. Choose archetype and palette, adjust colors/seed/detail, then Generate new for a fresh palette/seed or edit controls for precise variations.
2. Preview idle, walk and attack; the example gallery shows actual generated sprites. Choose a suggested name or type one. Save generation keeps a named recipe in browser localStorage; Load restores it, Remove deletes it. Export library for backup or sharing. Import JSON accepts v1 recipes/library only.
3. Export transparent PNG (384 x 288, 96 x 96 frames, 4 columns x 3 rows), recipe JSON or copy Phaser integration code. Rows are idle/walk/attack; frame names idle_0 to idle_3, walk_0 to walk_3, attack_0 to attack_3. Animation is a simple front/three-quarter prototype, not four-direction movement. Generated sheet pixels depend on browser Canvas antialiasing; geometry and colors are deterministic for a versioned recipe.

## Cole integration

In a test scene, import registerSprite from '../sprite-studio/generator.js' (relative to js/world.js). Paste the generated recipe/code into create(). registerSprite uses a Canvas texture with named frames and registers three Phaser animations. Keep keys unique; existing keys are reused. Scale visual size to existing 32px logical grid (example 42x42) without changing hitboxes or world positioning. Keep the existing procedural texture fallback, stable NPC IDs, existing weapons, combat and save rules. Treat output as candidate art; improve silhouettes and directional poses before production. No sprite generator state enters the game saves.

## Resource inspiration

See the Design Resource Library for SpriteCook, Pixel Crawler, Tiny Swords and UI/lighting references. No third-party assets or code imported. Further work can add original poses, more creature families, body/hair/weapon variations and optional externally generated sprite-sheet import, e.g. PixelLab or local tools, after license and performance review.

## Validation

node tools/test_sprite_studio.mjs checks recipe normalization, deterministic drawing commands, all 72 example frames and sheet layout with a mock Canvas. Test actual Canvas rendering, PNG, clipboard, save/reload, import/export, mobile layout and Phaser registration in browser before production integration. Keep frozen releases untouched.


## v2 Royal Asset Workshop (December 2026)

[Latest](https://sukonik.github.io/codemark/sprite-studio/) · [v2](https://sukonik.github.io/codemark/sprite-studio/versions/v2/) · [v1 archive](https://sukonik.github.io/codemark/sprite-studio/versions/v1/) · [Studio version history](https://sukonik.github.io/codemark/sprite-studio/versions/)

122 original v2 designs across 15 categories, plus six legacy examples. The gallery filters and searches templates; Load opens a recipe in the editor. More detailed layered 2D characters, elemental slime silhouettes, props and buildings borrow design principles from the resource library (Pixel Crawler, Tiny Swords, SpriteCook, DungeonTileset II, Timberwolf weapons, lantern and swamp references), not their actual assets. No third-party art, AI API or new game dependency. All artwork remains procedural candidate art. Some variants share geometry; full directional sprites, production-quality animation and seamless/autotile sets are future work.

V2 exports 96px frames: 4x3 actor sheets, 4x1 lighting/water/effect loops, 1x1 static items/tiles/structures; single-frame PNGs available. Recipe version 2 preserves original category/variant/colors/seed. Copy Phaser code uses version-specific engine path and named frames; scale 32px for tiles, 42px for actors, 64px for props as starting values, adjust anchors/collision separately. Current game uses legacy generator.js unchanged; v2 does not replace it. V1's storage remains separate; v2 copies legacy named recipes on first visit and accepts v1 or v2 import. No cloud sync; export JSON to share. Each future Studio version should have a permanent version directory and updated version navigation; never change past renderer semantics. The root points to the latest Studio version. No frozen game releases edited.

Automated mock-Canvas tests validate all v2 design frames, layout, code export and legacy equivalence. Browser visual QA and actual Phaser integration remain separate gates.


## v3 Sprite Generation Category: Character & Creature Workshop

[Latest](https://sukonik.github.io/codemark/sprite-studio/) · [v3](https://sukonik.github.io/codemark/sprite-studio/versions/v3/) · [v2 archived asset workshop](https://sukonik.github.io/codemark/sprite-studio/versions/v2/)

Original layered character authoring: three bodies, seven hairstyles, five outfits, eight equipment options, six accessories, four expressions and three face shapes. Independent colors, named presets and recipe export. Ten candidate NPC designs use real game IDs: tova, kaia, ines, orrin, maribel, georgy, pell, gorran, jarek and wren. These are draft visual concepts, not changes to lore or runtime. Separate categories for trolls, monkeys/apes, wolves, dragons, golems, serpents/sea monsters, spiders, bats and spirits. All eight v2 slime recipes and remaining v2 non-human assets render via the same versioned engine, unchanged. V1/V2 imports remain supported. V3 copies prior local libraries on first visit; export JSON to transfer across devices.

Cole: use Copy Phaser Code for exact versioned recipe. For named NPCs, map variant to existing NPC ID and preserve original movement, collision, weapons, data, quest, dialogue and relationships. Avoid baking equipment twice; select none if the live NPC weapon overlay will be used. Start with four followers in a test scene. Original art remains procedural front-facing prototype, not an LPC-quality full directional sheet. Do not replace game sprites until approved.

### External production pilot

1. Select one approved NPC (Tova) and one creature (Foamy or wolf). Use current art as reference only. Review tool code/licenses, pin revision and use an isolated working directory.
2. Dotomata: see upstream README for uvx dotomata --help and init; use Codex CLI only with approved image-generation access. Define unit.json, approve still, build rig/motions, verify before export. Upstream documents Claude Code plugin and CLI. Agent Sprite Forge: review upstream quickstart and available image/video routes; approve one master before processing motions. Costs/quotas and provider requirements are not assumed free.
3. For LPC generated assets retain selected layer attribution/license files. Do not copy GPL/share-alike material into original studio without an explicit compatibility review.
4. Normalize PNG sheets to known frame dimensions, anchor, alpha, palette and timing. Keep source image, prompt, tool revision, credits and motion JSON in approved art intake. The studio currently exports procedural recipes only; external-sheet ingestion is a planned adapter, not implemented here.
5. Verify actual browser rendering at 26x36/42x42 actor scale, inspect animation and orientation, run saves test, preserve immutable releases. No external tools or dependencies installed by this release.


## v4 Royal Bestiary (planned)

The owner is reviewing v3. Next candidate release focuses on differentiated monster families, mini mobs, elite variants and bosses, with a lightweight seeded renderer and optional reviewed external artwork pipeline. See [Part 4 of the Design Resource Library](design-resource-library.md#part-4--monster-mob-and-boss-generation-studio-v4-candidates) for all six new references, licensing gates and proposed acceptance criteria. SpriteCook's Codex plugin is an external authoring option requiring separate installation/authentication; do not install it into GitHub Pages or expose credentials. ZzSprite and zfedoran are mini-generation references; Dragonboon/Godot are morphology and PNG export references. Preserve v1-v3 and current game behavior. Original planning note; see implementation below.


## v3.1 Character Atelier and v4 Royal Bestiary

[Character Atelier](https://sukonik.github.io/codemark/sprite-studio/versions/v3.1/) · [Royal Bestiary](https://sukonik.github.io/codemark/sprite-studio/versions/v4/) · [Classic v3](https://sukonik.github.io/codemark/sprite-studio/versions/v3/)

Owner-directed art overhaul: original native-grid pixel rasterizer, 16/24/32/48/64 px, deterministic sheet-wide 4–32 color cap, 4 outline and 4 shading modes, variable animation lengths, exact preset JSON plus full recipe and manifest. Five original design directions draw on broad principles of compact elemental monsters, angular armored evolution, bold martial silhouettes, agile shinobi and medieval war-fantasy. No franchise assets copied. v3.1 is an independent refinement of v3; previous versions retain their exact art code. v4 has distinct creature-family controls and gallery. The two new editors share a local recipe library. Use the v2 workshop for props/buildings and the classic versions for their exact prior recipes.

Character rules: weight shift, taller silhouettes, warm skin shadows, hair framing and highlight bands, small rim highlights, eye catchlights where resolution permits, clothing and hair sway. Ratios and projection are stylized target proportions; the four viewing presets are not a full four-direction LPC animation pack. Pixel art is procedural and hand-authored, not generated with a trained AI model. V4 adds native mini masks, anatomy variants, elemental effects and mini/normal/elite/boss presets; classification selects visual defaults, never gameplay difficulty. Some families share base anatomy. No remote provider or external asset installed.

Exact preset object contains only preset_name, canvas_size, perspective, head_to_body_ratio, outline_style, palette_max_colors, shading_technique, primary_silhouette_hook, animation_frames (idle, walk, action). The full recipe includes colors, layers, seed and version; preset alone is not sufficient to reproduce an individual. Each sheet uses idle/walk/action rows, width = max frame count × canvas_size; unused cells transparent. Manifest lists actual frame counts, dimensions, origin and frame rates. New engine exposes registerSprite(scene,key,recipe); use action animation for attack visual. Do not mix legacy attack row with action row. Frame dimensions vary; preserve game hitboxes and visual scale, and avoid duplicate baked weapons.

Cole can use Copy Phaser Code, import the recipe, or use PNG + manifest. Test named NPCs before changing game art. Preserve NPC and mob identifiers, combat stats, save compatibility and frozen game archives. For higher-end external art, keep SpriteCook/Dotomata/Agent Sprite Forge as independently reviewed offline production paths; no OAuth or API keys in the browser. External sheet intake is not implemented in these releases.


## v5 Royal Roster Foundry (planned)

[Bulk NPC ingestion and release architecture specification](plans/sprite-studio-v5-roster-foundry.md). Canonical registry currently has 284 people records. Separate batch parity, release mapping, tier budgets, anti-clone hooks and exact JSON schema validation from the interactive editors. No bulk roster has been generated or approved yet.


## v5 Royal Storybook Studio (unified v3.2 + v4.1 + roster foundry)

[Open v5](https://sukonik.github.io/codemark/sprite-studio/versions/v5/) · [All editions](https://sukonik.github.io/codemark/sprite-studio/versions/)

Owner feedback: v3.1/v4 pixel output was too coarse. V5 uses original smooth Canvas Path2D illustration, articulated paper-doll limbs and a warm-white optional alpha-mask die-cut border. CSS diorama preview and spring-turn control are separate from the Phaser runtime. Character shapes, warm skin shading, hair sheen, eyes, coats and role props are drawn at six times the logical canvas dimensions (192/288/384 for the roster); antialiasing is intentional. Logical color budgets, outline styles, perspectives and ratios in roster presets describe design targets, not strict native-pixel quantization or a complete directional rig. No external rig runtime or franchise assets. Creature art uses original v4 family geometry re-rendered smoothly, with a dedicated curved slime renderer. Some presets share anatomy, and more bespoke art is still needed for premium named characters.

Roster: 284 canonical source people records, 21 categories, 284 distinct preset names and hooks. Source row order preserved; exact twelve-key JSON array is stored in [roster-presets.json](../sprite-studio/versions/v5/roster-presets.json). [Full recipes](../sprite-studio/versions/v5/roster.json) and [audit](../sprite-studio/versions/v5/roster-audit.json) are separate. Allocation heuristic maps draft expansion to provisional exp1 and other drafts to provisional base. No canon release assignment or returning form inferred as fact; evolves_from is null where no explicit link exists. All inferred appearance choices flagged. Tier/role/gender/species and faction assignment are draft visual mappings. User may customize a local recipe; batch export stays the unmodified ingested array. Audit before treating the collection as final. Collectible cards and saved collection are studio authoring features, not live game mechanics.

Exports: PNG transparent sheet or single frame, exact preset JSON, full v5 recipe, manifest and Phaser code. Actual sheet frame size = logical canvas × 6, with idle/walk/action rows and transparent unused cells. Use linear texture filtering, visual scale and independent collision. Preview flip is not an exported facing animation. Keep v1-v4 archived and live NPC/mob rendering unchanged. V5 saves are local, separately versioned. Prior saved recipes remain accessible in their original Studio editions.

Future: evaluate open-bone/rigby2d/cutan for true layered SVG or rigged animation, expression sets, directional poses, external asset intake and authored unique portraits. No external libraries installed by this release. See Part 5 of the resource library.


## v6 Royal Anime Storybook

[Open v6](https://sukonik.github.io/codemark/sprite-studio/versions/v6/) · [v5 archive](https://sukonik.github.io/codemark/sprite-studio/versions/v5/)

Separate smooth Canvas renderer, with tapered faces, anime eye highlights, hair sheen, warm skin shadows, attached garment shapes, and props sharing the hand pivot. Creature families use connected silhouettes and no detached decorative particle layers. These are original procedural designs, not hand-drawn production anime art. Full rigging, exact multi-direction sprites and fine-grained anatomy review remain future work. Palette and perspective values are design targets; smooth export uses 6x logical size. The existing v5 roster preset array is preserved exactly; additional life-stage and species metadata is in full v6 recipes. Age 28 belongs to working adult to resolve overlapping ranges. Human late teen 18–21, adult 22–27, working adult 28–44, executive adult 45–60, senior 61–74, elderly 75–106. Elf and dwarf age bands are proposed CODEMARK lore, not universal fantasy facts. Beastfolk provisionally use human age bands. Existing numeric ages are inferred because the source registry does not supply them; species and presentation remain draft where unconfirmed. No changes to original NPC IDs or established canon.

The separate proposed regions collection contains 20 concepts, four each in Eldertree, Runestone, Tigrin, Houndwatch and Maskwood. Tigrin governs Houndwatch and Maskwood. Elves may live in welcoming mixed-species cities. Runestone is distinct from existing Hammerdeep. None are yet added to the live world, lore registry or save data. Region data: [lore.js](../sprite-studio/versions/v6/lore.js).

Gallery filters: species, life stage, presentation, faction, tier and release. Age and species controls render visual differences; no gameplay changes. Export transparent PNG, PNG card (480×640), full recipe, strict preset, manifest and Phaser code. Batch export retains the original 284 NPCs; proposed region characters export individually and remain separate. V5 recipe import explicitly converts to v6 art; old v5 storage and renderers remain intact. New v6 collection uses local storage. Use V6 engine in a test scene first, preserve collision and weapon overlay logic. V7 handoff deferred until owner review.


## v8 Royal Anime Worldsmith

[Open v8](https://sukonik.github.io/codemark/sprite-studio/versions/v8/) · [v6 characters and creatures](https://sukonik.github.io/codemark/sprite-studio/versions/v6/)

Original smooth Path2D art rebuild for all 88 non-character v2 world asset templates. Adds 14 new individual templates and 12 composed environment scenes (114 total, 11 collections). Weapons, shields, lighting, construction, nature, biome and water tiles, containers, status effects, items and buildings. New region landmarks cover Eldertree, Runestone, Tigrin, Houndwatch and Maskwood as draft design concepts. Scene previews are layered compositions, not generated playable maps; layer recipes are included in the manifest. All terrain tiles are standalone candidate tiles, not a complete seamless/autotile kit. Original character and creature collections remain accessible in v6. V7 is reserved for Cole and not released.

Customize colors, material, condition, day/night where applicable, detail and seed. The latter controls seeded tile patterns; not every control changes every asset. Output: transparent PNG or 8-frame loop strip, 192/288/384/512px square frames, 2:1 scene previews, card PNG, recipe JSON, layer/frame manifest and version-specific Phaser integration. Actual game-scale preview uses 32px terrain and recommended object display sizes; collision, anchor adjustment and map data remain game-side responsibilities. Optional cardstock rim excludes tiles, effects and scenes. V2 supported asset recipes can be explicitly converted to v8; old recipes and renderer semantics remain intact. Local collection storage, export/import. No external dependencies, no game runtime changes. Visual review and in-game integration remain separate gates.
