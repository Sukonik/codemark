# Ari development: Operation Foundation and release standard

Owner direction: Nate, 2026-12-21. This is an implementation roadmap, not a claim that future features have shipped.

## Version direction (Nate, 2026-12-21)

The next numbered production game release is **v0.40**, followed by v0.40.x and subsequent releases. The previously proposed v0.39.7.5 Real Battles III target is superseded, not a shipped release. Keep the entire existing pipeline: Real Battles III and Enemy Intelligence (#326–331), remaining Kingdom 8 work and Kingdom 9 Platinum / Heraldic Accord, Royal Papercraft V10, Sovereign Beasts (#340–343), and Legacies (#346–349). Stage these as separate tested slices rather than claim all are complete in the first release. The v0.40 release is not complete until the catalog, actual desktop/phone images, save verification and Pages deploy are green. Infrastructure-only PRs remain unnumbered.

## Operation Foundation

- PR #353 / issue #352: discover every `tools/test_*.mjs`, run the save regression and quest audit, and keep failures visible. Historical Sprite Studio V5 must use the independently preserved 284-name roster extracted from its historical lore, not the expanding current lore. The last full art-studio update is [V9](https://sukonik.github.io/codemark/sprite-studio/versions/v9/); V10 is a future separate version.
- Issue #351: #354 established Pages size measurements. The next slice reuses byte-identical Phaser and, when not referenced directly by runtime game code, redirects new archive Studio HTML entry points to a byte-identical earlier frozen Studio tree. New snapshots retain complete copied assets if no exact match is found; --full-copy opts out and historical --ref builds always retain full copies. Existing archives are untouched. Validate real desktop/mobile archive boot and the shared-assets manifest before use; do not modify frozen archives or break their URLs, isolated save keys or relative dependencies. The successful deployment run 50821563531 reported a stored Pages artifact size of 932,900,325 bytes; stored artifact size is not the same as uncompressed published size.
- PR #51 remains an archive investigation. The v0.12.7 title and creator load but the world crashes. No silent archive edits.
- Establish frame-time checks for the approximately 700 wild animals and estates, including phones and tablets before performance claims. Explore distance-based pooling.
- Document the K8 map build order and provide a repeatable wrapper; reconcile the stale Lands of Prosperity status table.

## Required visual release journal

Use the existing [Versions page](https://sukonik.github.io/codemark/versions/) as the authoritative visual journal. Every new numbered game release must:
1. Capture actual in-game screenshots of the shipped feature at desktop and phone widths (1100px and 390px baseline). Capture additional scenes for major visual updates. Use a disposable QA save, never a player's personal save.
2. Store screenshots in `docs/screenshots/<version>/` using clear filenames, including at least one desktop and one phone/mobile filename. Prefer compact JPEG or WebP for larger scenes. Do not substitute concept art for evidence of implemented gameplay.
3. Fill `versions/versions.json` with the release title, summary, highlights, source commit and image filenames, using the existing sideways gallery. Preserve existing entries.
4. Verify the live and archived desktop/mobile links, source, screenshots and independent archive save key. Report build status, release notes, test results, save compatibility and the exact Pages Actions run.
5. Run `tools/test_release_visuals.mjs` as part of the full regression suite; it checks the latest catalog entry and actual image file signatures, not visual quality. Review screenshots manually. Older entries are not retroactively required to meet new rules.

Infrastructure-only PRs do not create empty numbered game releases or label old screenshots as new gameplay. Their QA images and/or actual test evidence belong on their PR/workflow. Studio test captures are retained as CI artifacts. Future visual deployment history page is a separate task.

## Later backlog from Cole (not implemented here)

- **Royal Papercraft V10:** original paper-cut artwork for fish and sea life, integrate Fish Shop and underwater companions (#319); unify procedural sprites in `js/textures.js` (trees, shrubs, estate props, wildlife and boats) at consistent scale and outline style; expand tropical species in Jade and Sunmere. Preserve V9.
- **Living Wilds:** trophies, estate hunting bounties, Bestiary hunting page, time-of-day/weather wildlife behavior, use shrubs for hiding/tracking.
- **Living Estates:** harvest and honey days, weekly ledger, dynamic worker dialogue. Bank Owner arc, small Workable Land and Country Living interiors remain to be built.
- **Dungeons:** teach one mechanic per dungeon, reusable summon engine (#341), Wardok pilot (#343), roster/recruitment (#342).
- **Travel:** return-to-boat affordance and World Map quest-pin filters; gate routes and clear objective HUD.
- **Mobile/accessibility:** per-control size and opacity, readable text size, colorblind-safe map markers and reduced motion; phone screenshots every game release.
- **Lore review:** Tobias Merrin, Josephine Tarrant and Thessaly Brook remain proposed pending Nate's review. Real-person likeness decisions stay pending; no unapproved canon or likeness changes.
- **Upcoming:** Real Battles III (#326), Enemy Intelligence (#327–331), Kingdom 9 Platinum and Heraldic Accord, V10 art, Sovereign Beasts and the Four Legacies (#346–349), shared 2D/3D character and content definitions.
