# The Twelve Sovereign Beasts 👑

**Cole handoff | Future expansion | DRAFT, 2026-12-20**

[Nate's tracking issue #340](https://github.com/Sukonik/codemark/issues/340) · [Summoning #341](https://github.com/Sukonik/codemark/issues/341) · [Wardok #343](https://github.com/Sukonik/codemark/issues/343) · [Roster and MarkBook #342](https://github.com/Sukonik/codemark/issues/342) · [Back to roadmap](remaining-roadmap.md)

## 1. Direction from Nate

Build a collection of twelve original legendary beasts loosely inspired by the Chinese zodiac. Each rules its own discoverable dungeon and can summon related mobs from CodeMark during combat. Kingdoms 8 and 9 should host a larger share, drawing on the game's existing Asian-inspired regions, while earlier kingdoms retain compelling reasons to revisit. This is an original CodeMark mythology, not a literal portrayal of zodiac folklore.

Urulok, the Great Fire Drake, remains the Dragon and stays in his existing Kingdom 6 encounter. Grand Wardok is the Rooster candidate and the first proposed new Sovereign. The other names, regional sites, abilities, reward values and release order are provisional pending Nate's review.

**Do not schedule or implement this entire expansion as part of v0.40.** The current baseline is v0.39.8.1 Living Wilds; the Kingdom 9, Platinum Society and Heraldic Accord roadmap takes precedence. No numbered release assigned. This concept is not an automated daily-build queue entry.

## 2. Art reference: Grand Wardok

![Grand Wardok, original transparent Royal Papercraft concept](../design/sovereign-beasts/grand_wardok.webp)

**Grand Wardok, the Sovereign of Embers** (working title).

Nate supplied `wardock.webp` as the original art direction: red, orange and obsidian-black feather layers, hooked beak, fiery eyes, immense wings, heavy talons, right-facing three-quarter silhouette. The exact 1536 × 1024 alpha WebP is preserved here under a normalized filename. SHA-256: `9a6c203aa5deb18df78ad3cf736ef7afeb3f84811661fe40e4abe70ecf9fedcf`. Verify fringe and silhouette on actual dungeon backgrounds before runtime integration. It is documentation-only until the pilot is approved.

## 3. Existing art benchmark: Urulok, the Great Fire Drake

| Base sprite | Roar |
| --- | --- |
| ![Urulok base](../../art/urulok.webp) | ![Urulok roar](../../art/urulok_roar.webp) |
| **Wing slam** | **Claw strike** |
| ![Urulok wing pose](../../art/urulok_wing.webp) | ![Urulok claw pose](../../art/urulok_claw.webp) |

[Defeat/rest pose](../../art/urulok_rest.webp) · [Real art handoff v0.36.12](v0.36.12-urulok-real-art.md) · [Ten battle poses v0.36.17](v0.36.17-urulok-in-motion.md) · [Pose builder](../../tools/build_urulok_poses.py) · [Boss data](../../data/bosses.json)

Reuse the existing art in place rather than duplicating or changing it. Urulok's 547 x 350 *display* size (80 px NPC reference), bottom-center anchor, transparent right-facing art, pose-specific effect origins and fallback/base pose provide a useful precedent. Do not copy his exact hitboxes or mechanics for Wardok.

## 4. Proposed full roster

| Sign | Original Sovereign | Region (draft) | Dungeon (draft) | Summon family and encounter identity |
| --- | --- | --- | --- | --- |
| Rat | Skarvok, the Hollow King | K8 | Abandoned Granary | Rodents; swarming and tunnels |
| Ox | Tauragon, the Iron Horn | K8 | Mountain Fortress | Bulls/armored allies; telegraphed charges |
| Tiger | Ravash, the Golden Fang | K8 | Bamboo Temple | Tigers/wildcats; ambush and pounce |
| Rabbit | Lunareth, the Moon Hare | K9 | Lunar Sanctuary | Hares/illusion creatures; magical decoys |
| Dragon | Urulok, the Great Fire Drake | K6 | Urulok's Hoard (existing) | Existing fight unchanged; lesser drakes/fire mobs only in future optional retrofit |
| Snake | Serynth, the Jade Serpent | K8 | Flooded Serpent Shrine | Snakes/venom creatures; poison zones |
| Horse | Veyron, the Storm Stallion | K4 | Thunderpeak Ruins | Equine/spectral creatures; lightning and charges |
| Goat | Arkamor, the Mountain Sovereign | K5 | Sacred Mountain Cavern | Mountain goats/stone creatures; defense and knockback |
| Monkey | Sunvar, the Golden Trickster | K9 | Lost Jungle Palace | Monkeys; decoys and temporary buff disruption |
| Rooster | Grand Wardok, the Sovereign of Embers | K9 | Volcanic Sky Temple | Predatory birds/firebirds; wing gusts and aerial dive |
| Dog | Fenrath, the Eternal Guardian | K7 | Royal Sanctuary | Wolves/hounds; coordinated pursuit |
| Pig | Borugath, the Earthbreaker | K9 | Buried Earthen Palace | Wild boars; tremors and earth attacks |

Distribution: K4, K5, K6, K7 one apiece; K8 and K9 four apiece. K8/K9 locations and regional aesthetic require world-map and story review. The names and exact dungeon sites are not canon. The summon families are design targets, NOT confirmed mob IDs. Audit current combat-capable mob definitions first; do not convert passive wildlife into hostile mobs indiscriminately. If no suitable existing mob exists, propose an original variant as a separate data/art slice.

## 5. Unique signature mechanic: Sovereign Summoning

A Sovereign can call existing related combat mobs into its arena during the actual fight. Summoned creatures must participate in combat, not merely be decorative targets. Prefer current factories, AI and combat logic instead of a parallel implementation.

| Boss HP | Proposed phase | Behavior |
| --- | --- | --- |
| 100–75% | Opening | Standard attacks and readable tells |
| 75–50% | Muster | First bounded wave of related mobs |
| 50–25% | Reinforcements | Stronger/mixed wave, coordination when EI is enabled |
| Below 25% | Fury | Enhanced attacks, bounded waves, safe recovery windows |

Thresholds are tuning proposals; use a state machine that triggers each threshold once per encounter, including when a large hit crosses multiple thresholds. Queue or coalesce rather than stack simultaneous waves; handle healing without retriggering. Add a configurable cooldown if recurring waves are supported. No infinite spawn loops.

### Data-first contract (proposed, not a required schema)

Extend existing boss definitions/generators only after inspecting `data/bosses.json`, the mob registry, current combat engine and dungeon lifecycle. Optional per-boss config: `sovereignId`, summon pools of verified mob IDs, phase thresholds, wave caps, cooldown, encounter-wide alive cap, arena-relative spawn zones, telegraph duration, lifetime and reward policy. Keep ephemeral encounter-owned spawn IDs and phase state at runtime, not serialized enemy entities. New persistent collection fields must follow `defaults()` and migration rules. Add only necessary optional behavior; legacy bosses retain current defaults.

- Validate mob IDs, arena walkability, player/follower distance, and spawn positions. If no safe tile exists, skip or retry within a strict bound.
- Use visible warning/entry effects and leave escape/recovery routes. No instant unavoidable spawn damage.
- Count only living adds belonging to this encounter; enforce a hard total cap and a reasonable wave cap even on Extreme.
- Difficulty modes: proposed more adds or tougher mixture on Hard/Extreme only within caps. Do not silently multiply existing difficulty modifiers twice; balance with existing Real Battles II/III.
- EI Off: simple existing mob behavior. EI On: existing intelligent flanking, spacing, wounded retreat or protection as applicable. Integrate with [Real Battles III #326](https://github.com/Sukonik/codemark/issues/326), do not replace it.
- Separate summons' temporary rewards from ordinary dungeon loot; no unlimited farming, repeat progression rewards, respawn duplication or duplicate XP on cleanup.
- On victory, exit, death, reset, teleport or reload, clear encounter-owned adds, timers and effects; never destroy unrelated creatures. Prevent late callbacks from previous encounters.
- Retain low-memory and mobile performance: lazy-load boss art, bound active entities, keep AI and VFX per frame bounded and profile 390px phone width.

## 6. Wardok pilot

1. Confirm Kingdom 9 access after its approved progression work, choose dungeon location, map entry, exits, safe reset point, a discovery hint and obtainable rewards.
2. Generate the map with `tools/build_world.py`; no hand edits to generated world JSON. Verify the entrance, collision tiles, follower behavior, return path and no progression lockout.
3. Use the supplied Wardok artwork with a new boss ID and correctly scaled body, anchor, collision bounds and pose-relative wing/beak/claw effect points. Suggested starting height around 350 game pixels, tune against an 80 px NPC and actual arena.
4. Implement telegraphed wing gust, feather volley, aerial dive and claw attack; add the shared phase summon pool and bounded Fury. Keep effects separate from asset edges and maintain counterplay for ranged/melee/magic.
5. Add repeat-attempt reset, one-time victory tracking and appropriate rewards with Nate's approval. Test desktop, touch, party sizes, difficulty and EI toggles. Capture screenshots.

## 7. Royal Papercraft art pipeline

All twelve original assets should share high-quality layered cut cardstock, angular feather/scales/fur shapes, tactile edge shading, restrained grain and distinct silhouettes. No recognizable franchise character, borrowed game art or branding. Urulok and Wardok are the starting visual references, not a template for every creature's anatomy.

- Base art: 1536 × 1024 or suitable aspect ratio, fully visible body on genuine alpha transparency. Right-facing three-quarter/side view, small clear margins, no scenery, text, ground, external shadows or baked-in VFX.
- Verify alpha around wings, claws, fur and tail; view on both light and dark backgrounds and clean isolated specks/fringes if needed. Keep source unchanged in reference archive.
- Runtime transparent WebP: optimize only after checking visual quality and actual display scale; proposed 250–450 px boss height vs 80 px NPC, preserve aspect ratio and bottom-center anchor.
- Later poses: idle/prowl, windup/attack, summon, fury, stagger and defeated/rest. Match scale and effect origins; start with base art and a minimal set, then improve. Avoid loading all boss poses at world startup.
- Status: Dragon base and existing poses shipped; Wardok base concept supplied; ten remaining base artworks pending, pose packs optional and later. Nate can choose which one to generate next.

## 8. Optional progression: Sovereign Crest Collection

After the pilot, propose a dedicated MarkBook bestiary/collection showing discovered vs defeated Sovereigns, region, crest and encounter history. Each beast might grant its own crest with a balanced distinct effect. Achievements at 3, 6, 9 and 12; completing all twelve might unlock the Celestial Sovereign Crest. Do not create twelve overpowered stacking buffs or lock basic world progression behind all bosses. Document relationships with the existing Crest Box, MarkBook, heraldic family seals, Legacy and existing achievements. Rewards and naming require Nate's approval.

For existing saves, recognize Urulok's established `urulokSlain` flag for collection completion only; do not reset or force players to fight him again, duplicate old rewards, or fabricate completed quests. Test exactly-once retroactive recognition on old saves.

## 9. PR roadmap (not release numbers)

| PR tranche | Scope | Issue / gate |
| --- | --- | --- |
| P0 | Documentation, art reference, roadmap and issues only | #340; Nate/Cole review |
| P1 | Data-driven reusable summoning engine and test fixture | #341; compatibility, cleanup, caps |
| P2 | Wardok dungeon, art integration, real mob pool, combat and victory | #343; K9 accessible and P1 approved |
| P3 | K8 regional slice(s): rat, ox, tiger, snake | #342; one or two beasts per PR, each separately tested and approved |
| P4 | K9 expansion slice(s): rabbit, monkey, pig | #342; Wardok pilot stable |
| P5 | K4/K5/K7 revisits: horse, goat, dog; optional separate Urulok retrofit | #342; no history/progression regression |
| P6 | MarkBook, crests, collection milestones, balancing and polish | #342; approved rewards, saved progress, full integration |

Each numbered tranche is a scope identifier only. Split regional batches into individual releasable PRs; assign actual versions with Cole after current roadmap review. No automated deployment of speculative releases. Any optional Urulok retrofit requires separate authorization and preserved existing combat behavior by default.

### Acceptance checklist for every implementation PR

- [ ] Original art and lore approved; actual art files, map area and mobs identified.
- [ ] Data-first changes, idempotent generators and no manual edits to generated map.
- [ ] Boss encounter is discoverable and reachable without new accidental gates.
- [ ] All existing boss behavior retained unless explicitly in scope; no runaway or duplicate summons, stuck timers or loot-exploit loops.
- [ ] Normal/Hard/Extreme, EI on/off, small/large follower parties, exit/reset/reload, multiple crossed thresholds and victory tested.
- [ ] Legacy save and new save round trips, original Urulok flags and collection dedupe preserved.
- [ ] Run the existing `tools/test_*.mjs` suite, `node tools/test_saves.mjs`, `node tools/audit_quests.mjs`, and targeted new summon lifecycle tests; use a real live fixture before a save-shape change.
- [ ] Desktop and 390px mobile gameplay, performance and alpha-art checks; screenshots and release proof.
- [ ] Follow `CLAUDE.md`: one branch/PR per approved release, no edits to frozen historical versions, no bump/snapshot/deploy until authorized, record release notes, test and deploy result.

## 10. Cole's next action

Read this plan and the current v0.40 roadmap; inventory the existing mob and dungeon systems, identify candidate IDs and any collision with Real Battles III, then report the smallest P1/P2 build scope and which asset or dungeon decisions need Nate. Do not begin a numbered release or make all twelve bosses in a single PR.

Nate can request the remaining Sovereign artwork individually or as curated batches. Preserve the approved artwork and mark each unapproved concept as provisional.
