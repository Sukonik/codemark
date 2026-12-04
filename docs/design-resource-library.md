# CODEMARK Design & Development Resource Library

[README](../README.md) · [Royal UI](royal-ui.md) · [Concept Gallery](concept-gallery.md) · [Development Guide](edition-1-development.md)

A living reference shelf for the incremental refinement releases, starting with v0.11.1, v0.11.2 and v0.11.3 and continuing with v0.12.1, v0.12.2, v0.12.3 and later updates when useful. These are review opportunities, not mandatory release slots or a dependency installation list. Keep existing content milestones (including the Kingdom 1 gateway) intact. Decide which resources are worth adopting after reviewing the full collection with the project owner.

## Part 1 | UI, asset discovery and lighting

Collected December 4, 2026. All 14 distinct owner-supplied links retained; Illuminated was supplied twice and is intentionally featured once. License labels below are preliminary repository metadata or storefront observations, not a completed commercial-use audit.

### UI, UX and game engine

| Resource | Potential CODEMARK application | Status / license |
|---|---|---|
| [Game HUD](https://github.com/threejsassets/game-hud) | Lightweight CSS skins, HUD layout, status displays, floating pads and adaptable visual tokens. Especially relevant to the existing flat Royal UI. | MIT metadata; candidate for review |
| [Crystal Menu UI](https://github.com/zq52xy/crystal-menu-ui) | Glass JRPG menus, hierarchy, interface composition and motion. Translate useful patterns into plain CSS/JS; do not require React. | MIT metadata; design reference |
| [Phaser](https://github.com/phaserjs/phaser) | Current core engine; inspect compatible Phaser 3 APIs, examples, rendering and input improvements before adding new libraries. | MIT metadata; already used |
| [Phaser PixUI](https://github.com/skhoroshavin/phaser-pixui) | Pixel-friendly responsive UI components, panels and interaction patterns. Evaluate ideas without replacing the flatter Royal UI. | MIT metadata; version/asset review pending |
| [Minifantasy UI Overhaul](https://krishna-palacio.itch.io/minifantasy-ui-overhaul) | Classic, stylized and grim pixel-art interface examples, slots, tabs, toggles and icon organization. Owner prefers flatter, easier-to-read variants. | Paid asset pack; inspiration only unless separately licensed |

### Free asset discovery

| Resource | Potential CODEMARK application | Status |
|---|---|---|
| [Gamedev free assets curated gist](https://gist.github.com/UkoeHB/9991c1a60e887e448800ed2f740a037a) | Example organization for assets, fonts, sprites and other game-development resources. | Link collection; verify each source |
| [itch.io free 2D medieval assets](https://itch.io/game-assets/free/tag-2d/tag-medieval) | Character sprites, mobs, medieval buildings, tiles, objects and interface art. | Discovery filter; individual licenses vary; direct listing not verified during intake |

### Lighting, shadows and Lumen

| Resource | Potential CODEMARK application | Status / license |
|---|---|---|
| **[PIXI Lights and Shadows](https://github.com/dobrado76/pixi-lights-and-shadows)** | **Owner priority: must evaluate.** 2.5D dynamic lights and shadows, strong local lamp illumination, environmental occlusion and atmospheric depth. Study the technique in a separate sandbox, not a second renderer in the live game. | MIT metadata; PixiJS-specific; port concepts to Phaser if appropriate |
| **[Illuminated](https://github.com/lemueldls/illuminated)** | **Owner favorite.** Punchier LED-like light core, soft shadow edges, lamp shape, light falloff and occlusion. TypeScript rewrite of Illuminated.js. | LGPL-3.0 metadata; license and redistribution review required |
| [Ray-Casting](https://github.com/akshat0012/Ray-Casting) | Interactive 2D raycasting reference for testing light rays and wall intersections. | License not confirmed; reference only |
| [2D-raycasting](https://github.com/clivelo/2D-raycasting) | p5.js raycasting example; learn geometry without introducing p5 into the game. | License not confirmed; reference only |
| [Visibility Polygon JS](https://github.com/byronknoll/visibility-polygon-js) | Compute visible polygon from obstacle segments; potential use for lamp clipping around buildings and jungle walls. | License not confirmed; reference only |
| [2d-visibility](https://github.com/Silverwolf90/2d-visibility) | JavaScript visibility algorithm based on Red Blob Games; compare simpler occlusion approaches. | License not confirmed; reference only |
| [WASM Raycaster](https://github.com/xtrinch/wasm-raycaster) | Rust/WebAssembly raycasting experiment; investigate only if measured JS performance is insufficient. | License not confirmed; research only |

### Additional Phaser-native lighting references (suggested)

- [Phaser Lights](https://docs.phaser.io/phaser/concepts/gameobjects/light): native 2D point lights; WebGL-only Light2D rendering and normal-map requirements.
- [Phaser 3.90 LightPipeline](https://docs.phaser.io/api-documentation/3.90.0/class/renderer-webgl-pipelines-lightpipeline): engine-specific reference. Match API version to the bundled Phaser release before implementation.
- [Phaser game object components and masks](https://docs.phaser.io/phaser/concepts/gameobjects/components): geometry/bitmap mask concepts for existing darkness overlay and occlusion experiments.

### Lumen review brief

Evaluate stronger central light, smooth controlled falloff, wall occlusion, stable camera alignment at all zooms, and consistent light across walking, sailing, sleeping and respawn. Preserve player control over on/off, Soft/Simple modes and Reset; light must not drift off-screen or leave stale shadows after toggling. Compare the current renderer with a small isolated Phaser-native prototype before considering any imported code. Keep a simple low-cost fallback for Canvas, battery saver and older phones. Benchmark frame time, memory and battery impact, including several mobs, followers and multiple fixed lamps. Avoid full-map ray calculations each frame; cull obstacles by light radius and camera, cache static segments, reuse buffers and update only as needed. No engine migration or dependency addition is authorized by this reference list.

## Incremental refinement review windows

| Window | Possible review focus (not fixed scope) |
|---|---|
| v0.11.1 | HUD, menus, interface readability, lighting baseline and reported bugs |
| v0.11.2 | Character/mob sprites, movement, follower behavior and interaction polish alongside planned gateway work |
| v0.11.3 | Lighting, environment, effects, audio and performance consolidation if needed |
| v0.12.1 / v0.12.2 / v0.12.3 | Repeat selectively for the new region or systems; skip a refinement release when unnecessary |
| Later | Same optional review pattern, without blocking major content releases |

## Adoption checklist

1. Record candidate URL, purpose, owner preference, license, version/commit and whether it is inspiration, an asset or executable code.
2. Verify license text at the chosen revision, commercial/sponsored use, attribution, modification and redistribution terms, including bundled art, fonts and audio. Free download does not establish commercial rights; no license metadata does not establish permission. Check LGPL obligations before any adoption. Paid references require separate approval and a valid license to use their assets.
3. Keep current Phaser 3, plain ES modules, static deployment and flat Royal UI unless an explicit architectural decision says otherwise. Prefer native implementations or small isolated adapters. No extra renderer or framework solely for appearance.
4. Prototype one candidate at a time; compare against the current game on desktop, phone and tablet. Test keyboard/touch, contrast, focus, reduced motion, camera, lighting and performance. Preserve saves, archives, controls, world rules and accessibility.
5. Approve only a demonstrable improvement. Record decision, attribution, pinned version, test results and rollback path in the relevant release PR. Leave unused ideas in the library.

## Part 2 | Characters, sprites, inventory and world generation

Collected December 4, 2026. Owner-supplied candidates, not approved dependencies. 31 new distinct URLs plus the existing itch.io medieval directory. GitHub license labels are preliminary metadata; storefront licenses remain unverified unless explicitly noted.

### Character systems and inventory

| Resource | Possible use | License / review |
|---|---|---|
| [Fantasy Character Generator](https://github.com/sahil-me/fantasy-character-generator) | Character attributes, portraits and procedural backstories; offline authoring for MarkBook and future NPCs, not replacement of authored canon. | Apache-2.0 metadata; React/TS/Tailwind reference |
| [Character Generation API](https://github.com/ITsPorky/Character-Generation-API) | Node.js random RPG character stats, art and descriptions; investigate offline data export, not mandatory runtime network access. | Unconfirmed |
| [RPG Inventory](https://github.com/mojotron/rpg-inventory) | Bag/Armory slots, equipment interaction, inventory UX. | Unconfirmed; JS practice project |
| [MinifHumans](https://lyaseek.itch.io/minifhumans) | Human NPC sprite variations and quick prototyping. | Verify download terms |
| [MinifAnimals](https://lyaseek.itch.io/miniffanimals) | Wildlife, livestock, creature variants. | Verify download terms |
| [Kenney 1-Bit Pack](https://kenney-assets.itch.io/1-bit-pack) | Lower priority; humorous optional retro mode, tiny icons or prototypes. | Verify exact pack license |

### Priority sprite and asset packs

| Resource | Possible use | License / review |
|---|---|---|
| **[Tiny Swords (Pixel Frog)](https://pixelfrog-assets.itch.io/tiny-swords)** | **Owner favorite, supplied ZIP inspected.** Human animation, buildings, faction colors, terrain, resources, effects and selective UI art. See intake below. | Current free pack permits personal/commercial projects and modification, but prohibits asset redistribution/repackaging/resale; separate older CC0 download exists. |
| **[Anokolisa Pixel Crawler free top-down 16x16 pack](https://anokolisa.itch.io/free-pixel-art-asset-pack-topdown-tileset-rpg-16x16-sprites)** | **Owner favorite, close to desired aesthetic.** Dungeon/forest art, heroes, enemies, weapons and workstations; official page describes 500+ sprites. | Free download; linked terms require review before integration |
| **[SpriteCook free game assets](https://github.com/SpriteCook/spritecook-free-game-assets)** | **Owner priority.** Reusable art and examples; consider consistent art prototypes. | CC0-1.0 repository metadata; confirm individual assets |
| [SpriteCook tiny pixel art](https://github.com/SpriteCook/spritecook-free-game-assets/tree/master/examples/tiny-pixel-art) | Tiny sprites and coherent color palettes. | Same repository; check files |
| [SpriteCook pixel art characters](https://github.com/SpriteCook/spritecook-free-game-assets/tree/master/examples/pixel-art-characters) | Character appearance variations and sprite references. | Same repository; check files |
| [Kenney Tiny Dungeon](https://kenney-assets.itch.io/tiny-dungeon) | Compact dungeon prototypes, props and humorous small sprites. | Verify exact pack license |
| [DungeonTileset II](https://0x72.itch.io/dungeontileset-ii) | Dungeon rooms, monsters, animated characters and props. | Verify exact pack license |
| [Dusk Fantasy Icons](https://dusk-games.itch.io/dusk-fantasy-icons) | Bag, gear, spell, skill and quest icons; preserve readability. | Verify download terms |
| [Free Pixel Weapons](https://timberwolfgames.itch.io/freepixelsweapons) | Weapon families, Armory artwork and drop icons. | Verify download terms |

### Maps, dungeons, biomes and kingdoms

| Resource | Possible use | License / review |
|---|---|---|
| [Azgaar Fantasy Map Generator](https://github.com/Azgaar/Fantasy-Map-Generator) | High-level kingdom geography, political borders, settlements and world planning; export selected data into the authored world. | Metadata NOASSERTION; inspect license |
| [Watabou Dungeon Generator](https://watabou.github.io/dungeon.html) | Dungeon layouts, cave rooms and encounter planning. | Verify tool and generated-output terms |
| [Fantasy Map Generator](https://github.com/Vikhyatvarun/fantasy-map-generator) | Seed-based fantasy maps and variations. | Unconfirmed |
| [Dungeon Generator](https://github.com/domasx2/dungeon-generator) | Procedural JS dungeon layouts, room connectivity and corridors. | Unconfirmed |
| **[Three.js Procedural Dungeon](https://github.com/majidmanzarpour/threejs-procedural-dungeon)** | **Owner standout.** Seeded layouts, graph-based rooms, multiple visual themes and lighting inspiration. Use graph/layout concepts in 2D and retain as future 3D reference. | MIT metadata; Three.js reference, no live renderer change |
| [Procedural Island](https://github.com/Evelios/procedural-island) | Voronoi island generation, coastal shapes and future island chains. | MIT metadata |
| [Worldmap Generator](https://github.com/saveryanov/worldmap-generator) | 2D world map and material-defined biome variations. | MIT metadata |
| [Gen Biome](https://github.com/neki-dev/gen-biome) | Distinct biome regions, transition prototypes and environmental variation. | MIT metadata |
| [CityGenerator](https://github.com/GoldenQubicle/CityGenerator) | Kingdom street networks and city blocks; concept studies for Aldermark and future capitals. | GPL-3.0 metadata; review obligations before code reuse |

### Regional environment and construction

| Resource | Possible use | License / review |
|---|---|---|
| [Free Dark Swamp Top-Down Vector Tileset](https://free-game-assets.itch.io/free-dark-swamp-top-down-vector-tileset) | Gloomwild toxic jungle or Shademere swamp kingdom. Evaluate vector-to-pixel style consistency. | Verify terms |
| [Free Bridges Top-Down Pixel Art Asset Pack](https://free-game-assets.itch.io/free-bridges-top-down-pixel-art-asset-pack) | Construction bridges, crossing upgrades and map obstacles. | Verify terms |
| [Medieval Pixel Art Asset Free](https://blackspirestudio.itch.io/medieval-pixel-art-asset-free) | Town and kingdom scenery, medieval buildings and props. | Verify terms |
| [Fantasy Tileset: Snow Adventures](https://ventilatore.itch.io/the-fantasy-tileset-snow-adventures) | Snowy regions, alpine paths, future cold-weather environments. | Verify terms |
| [Free Pixel Art Lantern Pack](https://karsiori.itch.io/free-pixel-art-lantern-pack) | Home and inn lanterns, street lamps and light-source art to pair with Part 1 lighting techniques. | Verify terms |

### Asset discovery and catalog research

| Resource | Possible use | Status |
|---|---|---|
| [OpenGameArt CC0 Resources](https://opengameart.org/content/cc0-resources) | Starting point for reusable public-domain art; confirm the license on each individual entry. | Discovery collection |
| **[OpenGameArt advanced 2D art search](https://opengameart.org/art-search-advanced?keys=&field_art_type_tid%5B%5D=9&sort_by=count&sort_order=DESC)** | **Owner requested a dedicated future parsing pass.** Very broad catalog; collect metadata, categories, preview/source URLs and per-item license before selecting assets. | Research backlog; direct page access failed during intake, not parsed |
| [itch.io free 2D medieval assets](https://itch.io/game-assets/free/tag-2d/tag-medieval) | Already indexed in Part 1; cross-reference for browsing. | Individual licenses vary |

### Tiny Swords: supplied archive intake for Cole

Source: [Pixel Frog official download page](https://pixelfrog-assets.itch.io/tiny-swords). Supplied filename `Tiny Swords (Free Pack).zip`, size 3,551,908 bytes; SHA-256 `764a511f6cd5d0b844d93dc02cf39f9ea3f5f3b9b0f19afbba2dfab6bd2a0464`. Inspected locally without executing or extracting files. After excluding macOS sidecars and .DS_Store: 428 content files (410 PNG, 18 Aseprite).

| Folder | Files including editable sources | Candidate use |
|---|---:|---|
| Units | 230 | Warrior, lancer, archer, monk, pawn in blue/red/black/purple/yellow variants |
| Terrain | 72 | Tiles, resource art, decorations |
| Buildings | 40 | Houses, castles, towers and other structures |
| UI Elements | 77 | Selected inventory and HUD art, without replacing flat Royal UI |
| Particle FX | 9 | Dust, fire, explosion, water splash |

Publisher specifies 64x64 terrain grid and 10 fps animation timing. Example sheets observed: warrior idle 1536x192, archer idle 1152x192, water splash 1728x192. Inspect each animation's frame dimensions, direction and origin before use. Map rendering and collisions must remain independent of visual sprite dimensions. Keep NPCs non-killable; use existing follower and combat rules, not imported combat logic.

**Licensing gate:** The official page currently permits personal and commercial projects and modification, with optional credit, but prohibits redistribution, resale and repackaging of the assets. The attached ZIP contains no standalone license text. Do not commit the raw pack, Aseprite masters, or modified source assets to a public repository or publicly downloadable archive. Because CODEMARK is open-source and hosted on GitHub Pages, verify permitted distribution of game-integrated assets with the author before adoption; the separately offered older CC0 version may be a better fit. This attached pack is not established as CC0. Cole should obtain it from the official source or the owner's local copy. No ZIP or asset binaries are uploaded in this documentation update.

### OpenGameArt research backlog

- [ ] Parse the advanced search in manageable batches when accessible, respecting site policies and rate limits. Record title, author, original URL, license(s), attribution, resolution, animation, intended category and review status.
- [ ] Filter and deduplicate by source URL; separate CC0, attribution, copyleft and uncertain assets; do not bulk redistribute or assume all results are compatible.
- [ ] Build a shortlist for characters/mobs, dungeon tiles, terrain, weapons, lighting and UI; preserve the raw metadata index as a research artifact rather than pulling every asset into the game.

### Cole's evaluation approach

Start with isolated test scenes and asset previews, not wholesale replacement. Compare the selected art to current CODEMARK sprites, camera scale, collision footprints, animation cadence and UI readability. Keep generated maps deterministic and export approved maps into the existing map pipeline; do not overwrite the canonical seven kingdoms, towns or island chains. Existing characters, MarkBook profiles, mobs, guilds, saves and frozen versions retain their IDs and semantics. Use incremental refinement windows selectively; all candidates remain optional until approved.

## Part 3 | Sprite Generation Category and production pipeline

| Resource | Use | Licensing / requirements |
|---|---|---|
| [Universal LPC Character Generator](https://github.com/liberatedpixelcup/Universal-LPC-Spritesheet-Character-Generator) | Primary reference for layered character editing, directional sheets and reusable equipment. [Live tool](https://liberatedpixelcup.github.io/Universal-LPC-Spritesheet-Character-Generator/). | GPL-3.0 repository metadata; each sprite layer has its own license and author credits (CC0, CC-BY, CC-BY-SA, OGA-BY or GPL among supported options). Export attribution and verify selected layers. |
| [pflat LPC Character Generator](https://pflat.itch.io/lpc-character-generator) | Editor UX and character customization reference. | Storefront terms not independently verified; reference only. |
| [ElizaWy LPC Revised](https://github.com/ElizaWy/LPC) | Coherent 32px three-quarter world, larger detailed characters. | README describes CC-BY-3.0 or OGA-BY-3.0; retain directory credit.txt and verify each asset. |
| [makrohn Universal LPC spritesheet](https://github.com/makrohn/Universal-LPC-spritesheet) | Historical layered source art and GIMP workflow. | README describes dual GPL-3.0 / CC-BY-SA-3.0 art. |
| **[Dotomata](https://github.com/zeikar/dotomata)** | Priority external production pilot: approved still, real pixel grid, reusable rig, deterministic motions, palette/anchor checks and motion JSON. | MIT tool metadata. uv/Python 3.12 and authenticated Codex CLI image generation required for generation; conversion/build/verify can work offline. |
| **[Agent Sprite Forge](https://github.com/0x0funky/agent-sprite-forge)** | Priority external production pilot: approved master still, animation clips, registration, loop timing and pixel-grid processing. | MIT tool metadata. Image/video provider access and quota vary; check local CLI route, output rights and current instructions. |

Use LPC for modular authoring ideas and licensed optional exports, Dotomata for reproducible pixel sprites, and Sprite Forge for higher-fidelity motion experiments. Neither AI pipeline is installed in the live browser studio. Review third-party code and pin a revision before running. Do not publish provider credentials. Keep original v1/v2 art engines unchanged.

## Part 4 | Monster, mob and boss generation (Studio v4 candidates)

Owner-supplied December 4, 2026. Planned for v4 while the owner reviews v3. These are references and evaluation candidates, not approved dependencies. The v4 native renderer is described in the Studio guide; external tools remain optional.

| Resource | Potential use | Licensing / requirements |
|---|---|---|
| **[SpriteCook](https://github.com/SpriteCook)** | Asset ecosystem for higher-quality original creature concepts, coherent sprites, animations and regional packs. Cross-reference the free asset collection in Part 2. | Verify each repository and asset license; hosted generation terms and quotas separately. |
| **[SpriteCook Codex plugin](https://github.com/SpriteCook/codex-plugin)** | Priority authoring experiment for Codex: generate and refine monster/boss assets using the hosted SpriteCook MCP and bundled skills. | MIT plugin metadata; requires separate Codex installation and SpriteCook OAuth. Hosted service access, pricing and output rights not verified. Review installation scripts before executing; never publish credentials. |
| [ZzSprite](https://github.com/KilledByAPixel/ZzSprite) | Seeded symmetric miniature sprites, shape/color mutation, limited palettes, PNG sheet export. Useful for tiny dungeon critters, insects, familiars, humorous minis and icons. [Live demo](https://killedbyapixel.github.io/ZzSprite/). | MIT repository metadata; evaluate independently, no runtime installation yet. |
| [Pixel Sprite Generator](https://github.com/zfedoran/pixel-sprite-generator) | Mask-based JavaScript procedural minis; adapt seed/mask concepts for lightweight silhouettes, swarms and icon variants. | MIT repository metadata; inspect chosen revision. |
| **[Pixel Sprite Monster Generator](https://github.com/Dragonboon/pixel-sprite-monster-generator)** | Strong morphology reference: biped, quadruped, insectoid, slime, winged, golem and spirit families; seeded proportions, moods, palettes, silhouette repair and batch generation. PNG and reproducible metadata export. | MIT repository metadata; upstream README describes Godot 4.7. Use isolated authoring/export or independently implement compatible concepts for Phaser; do not add Godot to browser runtime. |
| [Godot Asset Library entry 3535](https://godotengine.org/asset-library/asset/3535) | Related Godot port of deep-fold's pixel sprite generator; useful to compare releases and prototype exports. | Listing states MIT, version 1.0.2 for Godot 4.4, March 4, 2025. Verify exact source revision and compatibility; do not assume identical to the current repository. |

### Proposed v4: Royal Bestiary

- Preserve all v1-v3 renderer semantics, saved recipes, especially the eight successful v2 slime designs, and existing NPC/mob IDs. Keep v3 as latest until a separate v4 is approved and verified.
- Organize by creature family first, then normal mobs, elite variants, bosses and minis. Suggested families: slimes, trolls, monkeys/apes, wolves, dragons, golems, spiders/insects, bats, spirits and marine creatures. Distinguish anatomy, silhouette, size, color and signature features; not just recolors.
- Add optional anatomy controls (horns, wings, tail, limbs, armor, eye shape, elemental effects) where meaningful, with deterministic recipes, palette controls, preview at actual in-game scale, names, saved generations and copyable Phaser code. Keep minibestiary separate from detailed heroes/bosses.
- Explore three authoring paths: native lightweight seeded generation, external AI-assisted approved master art (SpriteCook/Dotomata/Agent Sprite Forge), and reviewed external PNG sheets. Start with original art and a narrow comparison: one troll, monkey, wolf, dragon and a mini; one large boss (Kraken). External import is a proposed adapter, not implemented.
- Use stable foot/pivot anchors, transparent frames, explicit frame dimensions and action timing. Prioritize idle, walk, attack, hurt and optional boss telegraph; actual gameplay hitboxes, AI, rarity and stats stay in game data. Avoid duplicate baked weapons/effects. Maintain browser and mobile performance, reuse cached textures, no remote API required during play.
- Keep provenance (source URL, pinned revision, prompt/seed, chosen assets, credits/license, export manifest) and review redistribution/commercial rights before any commit. Validate frames, bounds, transparency, animation continuity, actual browser display, Phaser registration and save compatibility. No live game changes or third-party asset binaries in this intake.

[See the Studio guide](sprite-studio-guide.md#v4-royal-bestiary-planned).

## Part 5 | Smooth 2D cutouts, storybook scenes and puppet rigs (Studio v5)

Owner-directed pivot away from native low-resolution pixel art toward smooth illustrated cutouts and collectible visual identities. v5 combines the intended v3.2 character and v4.1 creature refinements with the NPC roster foundry. Keep the current Phaser game 2D; no engine migration is necessary.

| Resource | Evaluation purpose | Repository license metadata / caveat |
|---|---|---|
| [Paper Cut](https://github.com/LLCOOLT/paper-cut) | Paper-style scene and turn architecture reference | MIT; reverse-engineered game reference only, no game code/assets imported |
| [PaperMario2](https://github.com/NWPlayer123/PaperMario2) | Scene graph and battle staging research | MIT; decompilation, separate original IP rights |
| [Paper Mario ReCut Deprecated](https://github.com/SMCGames/Paper-Mario-ReCut-Deprecated) | Historical recompilation architecture research | MIT; project name marks deprecated; not an approved runtime |
| [Paper Mario GitHub topic](https://github.com/topics/paper-mario) | Discovery directory | Individual project terms vary |
| [Papercraft](https://github.com/xikhar/papercraft) | Handcrafted pop-up scene and interface concepts | MIT |
| [twopoint5d](https://github.com/spearwolf/twopoint5d) | Three.js depth and sprite placement concepts | NOASSERTION; inspect license text before reuse |
| [bevy_sprite3d](https://github.com/FraserLee/bevy_sprite3d) | Lit sprites in 3D for future engine research | MIT; Rust/Bevy |
| [draw-billboard](https://github.com/mikolalysenko/draw-billboard) | Minimal billboard rendering concepts | MIT |
| [UnitySpriteShaders](https://github.com/traggett/UnitySpriteShaders) | Sprite material and lighting research | MIT; Unity |
| **[open-bone](https://github.com/UXCentury/open-bone)** | Priority future articulated puppet/rig editor evaluation | MIT |
| **[rigby2d](https://github.com/jaisurya-dev-art/rigby2d)** | Layered PSD, auto-rig, IK and animation export evaluation | Apache-2.0 metadata; inspect runtime/asset terms |
| **[cutan](https://github.com/reeleehq/cutan)** | Expression swaps, cutout animation and lip-sync concepts | MIT |
| [drei](https://github.com/pmndrs/drei) | Billboard and 2.5D stage reference for future experiments | MIT |
| [react-three-fiber](https://github.com/pmndrs/react-three-fiber) | Optional future React/Three.js stage | MIT |

Repository metadata inspected December 4, 2026. MIT on port/decompilation code does not grant rights to Nintendo characters, art, sounds, names or other original game content. Use broad principles only; no code or assets copied from those projects. Do not assume CSS transforms have zero overhead: benchmark and keep Phaser as the live renderer. Studio preview uses CSS perspective and Y-axis flip; sprite exports use Canvas vector paths, independent limbs and a tinted alpha-mask border. Stage graphics are not baked into exported sprites. Keep world collision and save semantics separate.

## Part 6 and onward

Reserved for additional links and evaluation notes. Keep the collection in this same index.
