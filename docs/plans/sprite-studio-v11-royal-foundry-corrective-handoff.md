# 👑 CODEMARK Sprite Studio V11 — The Royal Foundry
Corrective design and engineering handoff for Ari and Cole | 2026-12-23 | Owner review requested

**Status:** Proposed successor to the rejected V10 preview. Documentation only. Do not build, merge an implementation, promote the Studio default, or change live game sprites until the owner approves the direction and visual gate. V9, V10 and the v0.40.6 game archive stay historically intact.

## 🧭 1. What went wrong

The previous V10 was a gallery extension of V9, not the requested modern art-production tool. Its `studio.js` imports `../v9/engine.js` and `../v9/costumes.js`, loads `../v9/roster.json` (284 entries), and renders that procedural art. The homepage inserts a dedicated Tsu artwork panel; Sovereigns occupy a separate panel. It does not generate new Royal art for the whole collection. Passing existing regression tests did not establish visual or product acceptance.

The game at main commit `906f4bd401237d77ce8448d8f01e8f119407b828` has 499 unique NPC IDs in `data/npcs.json`; 499 people recipes, 63 mob recipes and 103 animal recipes in `data/sprites.json`; 90 named follower definitions in `data/followers.json`; 116 enemy definitions in `data/items.json`; eight boss definitions in `data/bosses.json`. These are different overlapping datasets, not additive creature or character counts. The 284 V9 entries are not a verified subset of the live roster, so do not infer exact missing IDs by subtracting 284 from 499.

**V9 is a workflow and metadata reference only.** Retain useful functionality (search, filters, recipes, import/export, preview, audit) and original character identity information; no V9 rendering-engine imports, CSS imports, raster/vector sprite reuse, V9 recolors, or V9 generated images presented as V11. Existing owner-supplied Royal masters are a separate source of truth, not V9 art. V9 may be linked explicitly as a historical comparison outside the new production workspace.

## 📚 2. The Collection: all game characters, not a sample
Build an independent registry from the current game sources, join by stable canonical ID, not by display name. On every release regenerate and validate the registry against the real data. Keep gameplay identity separate from art records.

- All 499 current NPC identities, including quest givers, shopkeepers, artisans, nobles, townsfolk, story/legacy NPCs, faction members, and 90 named follower definitions linked to those people; rescue/recruitment metadata from `data/rescues.json` must be reconciled, not duplicated.
- Player characters and existing player character creation, Lumen and other special forms get appropriate registry records. A generated adventurer is a draft until exported and approved for game integration.
- All real creature definitions including peaceful wildlife, livestock, cats, dogs, horses, birds/eagles, fish, aquatic companions, enemies, elite enemies and bosses. Reconcile `data/items.json`, `data/sprites.json`, `data/animals.json`, `data/pets.json`, `data/bosses.json`, and any other discovered runtime sources (including dynamic encounters); audit aliases, variants, forms and missing connections explicitly.
- Existing twelve Sovereigns and seven linked follower forms; distinguish live and planned identities rather than pretending all are playable.
- Approved expansion plan: 42 distinct proposed NPC slots, not duplicates of current NPCs, not all deployed or assigned to K10. Include a clearly labeled planned collection, with confirmed names Tsu Yakushi, Ka Raiden, Nar Kazama, Al Magnus, Mari Melos, Malt Melos, Reno Cutman, Ivan Arowknee, Talia Coontree and Rachel Greenstone. Remainder pending owner review. Preserve per-slot identity and adult age bands (22–31 or 32–44). Use broad reference themes to create original CodeMark characters, not reproduce franchise characters, outfits, names, powers, plots or assets. Owner will provide further visual references as needed. Keep K8/K9 enhancement and K10 Markmel world/recruitment work independent.

Display coverage separately from art completion. Every real identity must appear even when a master is missing, with a truthful status (not started / generated candidate / in review / owner approved / runtime ready); never substitute old V9 art in unfinished V11 entries. Full release requires the complete current collection to have new art available in the appropriate style(s), not merely placeholders. Prototype stages are explicitly marked incomplete.

## 🏛️ 3. New home and navigation
A compact product header with search, creation, collections and saved work; no oversized hero card, no Tsu-only or Sovereign-only homepage.
- Homepage / All Characters: searchable, paginated/virtualized gallery grid with consistent thumbnails, names, kingdom, species, role and art status; show a representative mix of people, creatures and original artwork. One click opens a detail view with a large preview. Default view shows the whole relevant collection, not just the newest uploads.
- Primary tabs: All Characters, NPCs, Male Adventurers, Female Adventurers, Followers, Royal Bestiary, Sovereign Beasts, Planned Characters / Hidden Realms, My Creations. Use filters rather than duplicate records; men/women/adventurers should distinguish actual in-game NPCs from user-made concepts.
- Bestiary subcategories by world behavior and species; Sovereign tab splits Hidden Seven and Sovereign Five; existing and planned species labeled.
- Filters: name, role/profession, kingdom 1–9 and future/independent, faction, sex/presentation and age/life stage where known, species, in-game/planned/user-created, follower eligibility, art style, pose, and review status. Keep all meaningful V9 filters but derive values from current data. Counts and zero-result states must be correct.
- Compact desktop and mobile layouts, consistent card ratio and crop, transparent previews, accessible keyboard focus, no decorative boxes or random lines, no unrelated homepage artwork. Same gallery browsing experience across styles.

## 🎨 4. Three new art standards
**Royal Anime:** full-body, refined original fantasy character illustration, mature natural proportions appropriate to each character, distinctive faces, hair, silhouettes and culture-specific outfits. Used for portraits, dialogue, MarkBook and detailed full-body art.
**Royal Papercraft:** original full-body layered cardstock-like cuts, tactile textures, crisp dimensional edges, expressive faces, natural anatomy and readable silhouette at world size. Not a generic chibi or squashed copy of anime. Manual per-character proportions; match the approved taller Tsu, compact Rav, Ark and Skar references rather than force identical ratios.
**Royal Beast:** paper/faceted organic anatomical designs with believable species-specific fur, scales, feathers, tails, horns and movement. Ordinary creatures should look like their species, not all dressed as knights; magical and Sovereign creatures use individual design cues.

One canonical identity across styles; multiple art assets attached, not multiple NPCs. Use approved Ark, Rav, Skar and Tsu as original quality references for materials, proportions and art direction; preserve the exact supplied originals and hashes. Existing Urulok/Wardok masters remain intact and need their own review for any new derivatives. Do not silently replace approved work. Use actual source images where registered, not pretend generated imitations. Approved candidates must be visually compared at full resolution and runtime scale before reuse. Tsu wardrobe: Jade approved; Lilac/Yuzu registered candidates pending owner review. Retain clear forehead, hair/face, full body and no braid/stockings for locked baseline.

## 🛠️ 5. Character Creation Lab
First-class Create New, not simply selecting or recoloring an existing entry. Guided editable identity record:
- Name, original stable draft ID, kingdom, species, gender/presentation, age band, occupation/faction, role and short lore.
- Physical design: head and face shape, eyes, hair/ fur, complexion, stature, physique, individual distinguishing features; no uniform faces or bodies.
- Clothing: cultural silhouette, layering, garment materials and colors, accessories, armor, footwear; separate equipment, weapon and effect origins. Pick preset, custom palettes or independent garment layers. Recolor only selected garment pixels; preserve skin, hair, eyes, equipment and original art geometry.
- Character direction: pose, facing, expression, art profile; text prompt and optional reference uploads (owner-supplied or permitted original artwork). Create from scratch, regenerate a controlled element, duplicate as new draft with a new ID, edit existing draft, compare versions, lock identity/approved elements, undo and save.
- New artwork is generated from the chosen spec by an actual supported art-production method, not mapped onto a V9 canvas; independent character creation works for companions, animals and monsters too. Save source spec, image references, style, revisions and provenance. Locally saved drafts are never automatically added to the running game.
- Three generation routes: (1) a new independent layered-art composer with original authored assets and rendering logic for immediate editable runtime previews; (2) a real reference-aware image-generation adapter if configured, with quality checks, estimated progress, cancellation and visible errors; (3) import of newly created or approved transparent image masters if no backend is available. Do not claim local procedural generation produces high-end illustrated Royal Anime masters until it meets the owner-approved visual gate. GitHub Pages is static; full reference-aware generation needs a real local/server/service backend, not fabricated browser AI. Never send reference images to an external provider without owner authorization; no secrets in frontend. Evaluate feasibility, cost and local model capability before choosing backend.
- No fake random images, recolored V9 sprites, hardcoded one-character results, or placeholder thumbnails presented as successful new art. If generation is unavailable, state that clearly and support manual import; a complete character-generation PR must prove two distinct genuinely new outputs, not merely save metadata.

## 👗 6. Wardrobe and identity locking
All compatible humanoid characters get garment-color editing. Presets, free color, original reset. Existing in-game v0.40.6 Wardrobe remains intact; this Studio makes art assets for eventual game integration. New illustrated assets need garment masks or verified separate variants, no whole-image tint. Annastasia retains three gowns and green riding robe as separate authored outfits, with identity preserved; a future mask permits color edits where applicable. Preserve Tsu's Jade/Lilac/Yuzu choices in both styles, and other characters' own curated palettes. Distinguish palette editing from actual outfit replacement; the current game feature only changes colors (except existing authored outfits). Separate future costume-model swaps from this release.

## 🐉 7. Sovereign and Royal Bestiary collection
Hidden Seven: Arkamor / Arka Morven, Fenrath / Fenna Rathwyn, Ravash / Ravan Toshin, Tauragon / Taura Gant, Serynth / Seraya Nyth, Skarvok / Skara Nyth, Lunareth / Lunara Ethiel. Each has Royal Anime follower, Royal Papercraft follower, Royal Beast form (21 primary bases).
Sovereign Five: Urulok, Veyron, Sunvar, Grand Wardok, Borugath. One primary Beast base each (5). Total 26, before poses/variants.
Register Ark/Rav/Skar's nine approved masters and the two existing Urulok/Wardok artworks; inventory all other supplied art and explicitly mark missing/review-needed files. Do not assume unverified references are already approved. Cross-link seven follower entries into the humanoid collection, five beast-only entries into bestiary. No new beast gameplay, quests or recruitment silently shipped here. Preserve differences: Rav full tiger Beastfolk, no human haircut; Skar human cursed into rat form, no rat appendages in human form.

## 🎞️ 8. Production workflow and runtime export
Separate immutable master art from crops/thumbnails/world sprites. Consistent full-body framing (not identical anatomy), transparent alpha, clean edges, configurable heights e.g. regular NPC 80 px, mobs 130 px, major bosses 230 px, Sovereigns 350 px (tune per game profile, not universal).
- Preview full master, paired style comparison, zoom and light/dark/world backgrounds; per-character identity checklist before approval.
- Motion editor/pose sets: idle, walk/run, attack, guard, summon, stagger, rest and victory where relevant; directional facing, flip and anchors, hitbox/VFX separable. Actual frames or authored pose layers; no claim of animation from static art alone.
- Export transparent PNG/WebP, sprite sheets/atlas, pose metadata, bottom-center anchor/pivot, dimensions, facing, frame timings, weapon/effect origins, character card/portrait crop, original spec and manifest JSON. Validate round trip, hashes and stable game IDs; preview in isolated sandbox before integrating. Batch export by kingdom/style/category; no unsupported empty exports.
- Optimize thumbnails; lazy-load full masters; do not duplicate heavy art into every archive. Preserve frozen historical asset references; test relative paths under version URL and desktop/mobile. Keep game integration as separately reviewed PRs, preserving saves, equipment, stats and combat.

## 🚦 9. Delivery sequence and visual gates
Version recommendation: V11 clean successor; retain V10 historical preview. If owner prefers V10 reset, use a separate review branch and exact architecture below. No game version bump for Studio-only development.
1. **Foundry architecture & inventory:** live registry, coverage audit, new independent routes/UI scaffolding, all real identities sortable, all linked IDs verified, V9 not imported at runtime. Owner reviews layout before art batch.
2. **Royal Art Lab:** purpose-built renderer/original layer assets and generation/import routes; demonstrate a visual pilot with at least 12 varied in-game humanoids (across genders, kingdoms and professions, e.g. Jon, Oren, Tova, Annastasia) in both styles, and at least six varied creatures (peaceful, domestic, aquatic, enemy, boss). Use Ark/Rav/Skar/Tsu as reference controls, not the entire pilot. Show full art and world-scale comparisons; owner approves quality and style before scaling. Art owner can request adjustments.
3. **Creation Lab:** working blank-slate people and creature creation, reference import, save/reopen/duplicate, real artwork output, controlled editing, identity locking and wardrobe mask proof. Demonstrate two independently created designs from different specs.
4. **Full Collection:** batch production in kingdom/category waves; validate 100% current NPC identity coverage and new appropriate art coverage, integrate all approved Sovereign masters and current bestiary. Explicitly separate incomplete/planned slots. Add the 42 planned identities as reviews are completed, not at the cost of current coverage.
5. **Motion & production export:** real multi-pose previews and manifests, round-trip validation, game-scale screenshot comparison, optimized asset bundles and controlled integration pilot.
6. **Release QA & promotion:** owner signs off on visual samples, completeness and workflow; desktop/phone/browser tests, no missing imports on version URL, correct counts, stable IDs, verified generated images, original checksums intact; regression tests, screenshot gallery, release docs and verified Pages deployment. Keep V9/V10 links. Only then make V11 the Studio default. Separate subsequent runtime art rollout from Studio.

No bulk art generation or promotion before the visual pilot is approved. A passing regression is necessary but not sufficient: the owner must be able to browse a diverse collection, create a new original character from a blank spec, generate/import genuinely new artwork, verify original identity and export the result.

## ✅ 10. Definition of done
- 100% current game identity coverage, updated from the game database not historical V9 JSON; current 499 NPCs with 90 named followers and all real creature definitions reconciled; no duplicate IDs, missing characters or guessed counts.
- Brand-new art-rendering and creation pipeline, with zero V9 render, style or artwork dependencies in the active workspace.
- Genuine V11 images for all in-game characters and appropriate Royal styles, approved originals preserved; draft/pending states only in staged previews or future expansion records, not advertised as complete.
- Unified collection; search/filter by real metadata; no single-character hero gallery dominating the homepage.
- New character creation from scratch including genuine new art, editable identities and clothing, saved/reopened work and export; independent person and creature flows.
- Correct 7/5 Sovereign split and 26 primary bases, with approved masters tracked individually; all 42 expansion slots tracked and reviewed separately.
- Working desktop and mobile, screenshots of diverse gallery, Create New, both styles, creature lab, wardrobe, export; identify any limitations honestly. No unapproved runtime changes.

## 📎 Prior source references
- [V9 historical Studio](https://sukonik.github.io/codemark/sprite-studio/versions/v9/)
- [V10 rejected preview, preserved for history](https://sukonik.github.io/codemark/sprite-studio/versions/v10/)
- [Original design plan](sprite-studio-v10-sovereign-foundry.md)
- [Sovereign artwork registry](../design/sovereign-beasts/README.md)
- [Tsu master collection](../design/royal-collection/tsu-yakushi/README.md)
- [Markmel/42-slot expansion plan](kingdom-10-markmel-crowns.md)
- [V10 preview PR #379](https://github.com/Sukonik/codemark/pull/379)
- [Wardrobe release PR #381](https://github.com/Sukonik/codemark/pull/381)

**Next action:** review the above with Nate, agree on V11 vs V10 reset and visual pilot. Do not start implementation until that review.
