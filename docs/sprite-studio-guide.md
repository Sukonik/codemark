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
