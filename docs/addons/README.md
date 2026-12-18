# CODEMARK AddOn System

[Back to README](../project-reference.md#addons-optional-world-expansions-planned) · [01 Bards & Music](01-bards-and-music.md) · [02 Followers & Household](02-followers-and-household.md) · [Registry](registry.json)

**Development foundation:** the v0.3 branch includes `data/addons.json`, `js/addons.js`, a Menu > AddOns preference panel, additive save fields and regression tests. The design registry below remains draft; no optional gameplay is activated. The eligibility resolver handles dependencies/conflicts but is not a world lifecycle engine. Real pack handlers and safe transition guards are required before a pack ships. AddOns are first-party, declarative content expansions rather than arbitrary mods. Keep them optional and compatible with the same world, save packets and future 3D client.

## Lifecycle and state

Settings > AddOns lists available packs with title, description, version, availability and enable/disable. Store the player's choices per save, not globally in browser settings. A missing flag on an older save resolves to the pack's documented default (Bards & Music and Followers & Household: false). Availability also requires the implementation and required regions; enabling a pack does not teleport players or unlock unopened kingdoms.

Define each pack by an immutable ID, version, default state, required game/region features, dependencies, conflicts, owned entities, optional overlays, historical dialogue and migration rules. Namespace all owned content IDs. The base lore registry remains readable regardless of toggle. Shared/base entities receive conditional behavior overlays rather than being deleted. The runtime should derive an active content view; never mutate the master lore.

| Operation | Rule |
|---|---|
| Enable | Validate dependencies and version; activate eligible content when its region unlocks; resume saved progress |
| Disable | Ask for confirmation if progress exists; refuse while player is inside an exclusive area, in combat/performance, or a transaction is unfinished; offer a safe exit |
| Optional quests | Park unfinished AddOn quests and suspend timers/production/bonuses, retaining objectives and reward claims; resume on enable |
| Characters | Remove only AddOn-owned active spawns; core characters remain; historical references and MarkBook entries survive |
| Items and economy | Retain owned items, currency, songs and XP; suspend AddOn-specific actions, effects, shops and production; do not duplicate rewards or retroactively pay inactive time |
| Membership | Preserve history and earned honors; suspend AddOn-only permissions, including secondary banner rights, with primary banner fallback |
| Audio | Separate soundtrack toggle/volume and performance SFX; no content toggle changes unrelated audio settings |
| Saves | Preserve unknown AddOn data and choices on imports; missing/unavailable packs stay inactive until supported, not silently deleted |

Core quest and economy paths must never require an optional pack. Validate cross-pack dependencies, version ranges and cycles; do not disable a required pack while a dependent one is active unless the dependent is safely disabled first. Disable changes take effect at a safe world refresh, not while interaction handlers are running. Never add remote scripts, dynamic code execution, API keys or unlicensed assets. Future online editions need server-authoritative rules and an explicit compatibility policy.

## Pack 02 lifecycle extension

Followers & Household must safely recall optional party members, park expanded assignments, preserve MarkBook history and respect the configurable 1–4 active NPC cap. Lumen, temporary story escorts, existing brewery manager/staff and core relationship quests remain independent. See the [follower design](02-followers-and-household.md). Pack-specific settings are draft until their runtime handlers and safe transition rules are implemented.

## AddOn Studio (future)

A CODEMARK/RubyPlotLab authoring interface could edit manifest metadata, regions, NPCs, guilds, skill/quest definitions, conditional dialogue, fallback lore and compatibility. Export validated data files for review rather than executing untrusted scripts. Generate previews for enabled/disabled worlds and verify references, collisions, localization and asset provenance.

## Test matrix

Start a fresh save with all packs off; confirm complete core loop. Enable/disable/re-enable after meeting NPCs, earning crests and completing or starting a quest. Ensure no duplication, loss, stranded player, broken inventory, stale banner, repeated reward or invalid save. Test across device sizes, save packet/link import and future version migration. Test missing dependencies, missing assets and inactive location gates. Keep archived versions frozen.
