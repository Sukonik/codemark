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

## Part 2 and onward

Reserved for the next owner-supplied links. Expand categories for characters, mobs, sprites, animation, terrain, buildings, water, weapons, icons, magic effects, music/audio, mobile UX, optimization and future 3D. Keep this one index as the permanent reference, deduplicate links and defer ranking until the collection is assembled.
