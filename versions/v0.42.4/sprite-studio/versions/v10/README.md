# Sprite Studio V10.0 preview — The Royal Collection

Separate from historical V9. V9's roster, original source order, filters, procedural engine, creature families, legacy custom outfit editor, import/export and audit are reused without modifying the V9 files. The latest Studio redirect remains V9 while V10 is in development. The V10 saved collection is isolated and initially reads existing V9 saved recipes if available.

- Dedicated Sovereign Beasts tab with exactly seven three-base entries and five beast-only entries. Ark, Rav and Skar display the repository masters. Existing Urulok and Wardok artwork is shown; missing art is explicitly labeled.
- Tsu appears in a Royal masters panel within NPC and Female Adventurers; she has six full-resolution master images registered, Jade approved and Lilac/Yuzu generated recolors awaiting owner review. Other slots are not silently populated with generic art.
- Outfit control: Jade, Lilac and Yuzu named presets, plus a custom color input for editable humanoid recipes. This changes only the primary textile palette (or custom outfit top), not face/skin/hair/weapon metadata. Preferences persist per recipe ID in the separate V10 local storage. Fixed raster masters support selectable pre-rendered presets only until an outfit mask is supplied. This is a Studio prototype; in-game Follower Settings and save migration remain a separate gameplay implementation.
- V9 recipe art is not claimed as Royal Anime/Papercraft V10 approved artwork. V10 unified character identity and general Royal-profile generation, asset import/mask editing, full master search/filter integration, poses and runtime export remain future slices. No AI backend or synthetic generated-master placeholders.

## QA

`node tools/test_sprite_studio_v10.mjs` verifies sovereign counts, paths, Tsu's hashes and palette isolation. `node tools/test_sprite_studio_v10_browser.mjs` exercises the wardrobe, desktop and phone collection navigation, art loading and V9 recipe controls via Playwright and an HTTP server on port 8765. Both are picked up by the full regression workflow. Do not promote the Studio default until acceptance checks are complete.
