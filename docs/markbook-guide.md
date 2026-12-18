# CODEMARK | MarkBook development guide

[README](project-reference.md#markbook-characters-and-relationships-v03-proposal) · [Character encyclopedia](lore/people.md) · [Edition 1 handoff](edition-1-development.md)

**Draft specification. First slice implemented in the Saltby polish update:** Menu > MarkBook lists people you have met (stable IDs, profile, role, home, biography), affection 0 to 100 with stage labels, a daily cap of 12 per person across talking and gifts, gifts from the bag, and look tags unlocked by Georgy's JumpDrive quest (copy only, nothing is sent anywhere). Not yet built: portrait upload, discovered look variants, follower records, kinship and romance. Saves from before MarkBook gain the book on load.

## Purpose and progression

MarkBook is a non-sellable, non-droppable permanent inventory journal, available from house founding. Georgy explains its ability to grow and upgrades it once through the actual JumpDrive quest. Only encountered unique NPCs appear; reveal information and looks as earned. The public 280-character encyclopedia is a separate developer/lore reference. Use stable character IDs rather than display names.

## Profile layout

Portrait with default/custom indicator; name, role, home setting, kingdom where known, discovered biography, talents, first/last meeting, interaction history and relationship status. A visible 0–100% affection meter must be accessible and capped. Include a discovered look selector, Generate Tags, Copy Tags, Upload Image, Reset Image, and eventually export/import image controls. Support 390px phones, tablets and desktop, keyboard navigation and readable touch controls.

Proposed stages: 0–19 acquaintance, 20–39 familiar, 40–59 friend, 60–79 close friend, 80–99 trusted companion, 100 max affection. These are affinity labels, not automatic romance or marriage. Kinship and romance require character-specific eligibility, explicit mutual choices and story milestones. Start with current Emberwell NPCs; no romance assumptions for existing characters. Prevent repeat-dialogue farming with bounded daily gains; meaningful quests, gifts and choices can modify affinity. Persist known NPCs and progress in the existing portable save schema. Add old-save migration and round-trip regression tests.

## Optional follower and household records

When [AddOn 02](addons/02-followers-and-household.md) is available, display recruitability, invitation/contract status, active party or household assignment, location, equipment and shared history. Affection is separate from loyalty, employment, recruitment, kinship and romance. Preserve these histories if the AddOn is disabled; keep the core journal and Lumen independent. No automatic recruitment at 100% affection.

## Image generation and storage

PixAI-compatible target dimensions (model-specific availability): 848×1280 standard portrait, **1024×1536 preferred master (2:3)**, 768×1280 full body (3:5), 1024×1024 avatar and 1280×720 environment. Accept PNG/JPEG/WebP up to 10 MB; validate decoding and dimensions, reject unsupported formats, and handle malformed files. Preserve the aspect ratio; fit within 512×768 display bounds and 128×192 thumbnail bounds. Prefer WebP 85–90% quality; target 100–250 KB without promising a fixed size. Keep original masters externally. Preserve transparent PNG when needed. No remote image uploads or API calls. Store optimized custom portraits locally in IndexedDB, scoped by save identity and NPC ID; handle storage quota and errors. Keep binary art outside compact save links and packets; plan a separate optional export/import for images. Reset removes local override. Images must not modify canon or progression.

Each discovered look has curated appearance, clothing, props, setting and style tags. Generate a comma-separated string locally, display editable/selectable text and provide Copy Tags with manual fallback. User pastes it into PixAI or any other generator independently; no API key or image-generation credits required by CODEMARK. No hidden story spoilers in tags. MarkBook is a 2D UI with 3D-style rendered images; real interactive 3D models and engine snapshots are a later asset stage.

## Acceptance criteria

- Existing saves gain exactly one book; no selling or dropping.
- First legitimate encounter unlocks one profile; repeat interactions do not duplicate it.
- Affection persists, caps at 100%, and does not grant romance by itself.
- Georgy upgrade runs once, only upon completing the real quest.
- Look tags copy as a comma-separated list and reflect the selected appearance.
- Valid images can be imported, resized, replaced and reset; invalid images fail safely.
- Save links remain small and do not contain custom image bytes; local art remains private.
- Desktop, phone and iPad UI validated; archived releases untouched.
- Original portraits, 3D models and gameplay screenshots labeled distinctly.

## Existing visual reference

![Current Mara dialogue](screenshots/v0.2/mara.jpg)

Existing v0.2 gameplay, not a MarkBook screenshot.

## v0.29.3 Royal Style and Knowledge (DRAFT)
- **Royal Style:** Profile and System > Settings have a Royal Anime / Royal Papercraft switch (`S.prefs.royalStyle`, default papercraft). It only changes how portraits and cards look. `G.characterRecord(id)` is the one record both styles read.
- **Knowledge tab:** MarkBook > Knowledge lists story entries from `data/markbook.json` (built by `tools/build_markbook.py`). They unlock from discoveries: the JumpDrive upgrade, meeting a scholar, an artist or an archivist, a chest, a guild, a companion and the Diver's Logbook. Each also gives a small illustration card. Saved in `S.markbook.lore`.
- Plan for the next release: [docs/plans/v0.29.4-enhanced-markbook.md](plans/v0.29.4-enhanced-markbook.md).

## v0.29.4 The Enhanced MarkBook (DRAFT)
Menu > People > MarkBook now has four tabs: **People** (yourself first, then everyone you have met), **Knowledge**, **Gallery** and **Backup**.
- **Where things live.** Official lore and defaults stay in `data/*.json`. Your uploads, notes and overrides live in IndexedDB (`CodeMarkArchive`, `js/archive.js`) with ten stores ready for later collections. A small LocalStorage flag holds "keep originals". Nothing goes in the game save or the save link, and a storage problem never touches the game save.
- **Portraits.** Upload PNG, JPEG or WebP (up to 40 MB) for yourself or anyone you have met. The game makes thumbnail (192 x 256), preview (384 x 512), standard (768 x 1024) and Royal HD (1536 x 2048) WebP copies, never upscaling, and keeps the original if you want. The same picture is stored once (SHA-256). "Use official art" removes your override; the picture stays in the gallery.
- **Notes and description.** Private notes per person, and a locally built text description you can copy for any image tool.
- **Backup.** Export `.markbook` (a standard ZIP, `js/zip.js`) with `manifest.json`, `profile.json`, `characters.json`, `relationships.json`, `discoveries.json`, `journal.json`, `collections.json` and `artwork/`. The optional "Also include my game save" puts `save.json` in the same file; on import you are asked before it replaces your game. Import adds pictures and notes and never overwrites ones you already have.
- Tests: `tools/test_archive_markbook.mjs`. Plan and checklist: [docs/plans/v0.29.4-enhanced-markbook.md](plans/v0.29.4-enhanced-markbook.md).
