# CODEMARK | Followers, Kinship & Romance

**Development handoff for Cole**  
**Scope:** AddOn 02: Followers & Household + MarkBook visual entries  
**Baseline:** v0.7 Arms & Smiths Update, repository main inspected December 3, 2026  
**Status:** Implementation proposal; user-directed mechanics below, proposed balancing/art details marked draft. Do not treat as a shipped feature.

[Repository](https://github.com/Sukonik/codemark) · [Playable versions](https://sukonik.github.io/codemark/versions/) · [AddOn 02](https://github.com/Sukonik/codemark/blob/main/docs/addons/02-followers-and-household.md) · [MarkBook](https://github.com/Sukonik/codemark/blob/main/docs/markbook-guide.md)

## 1. Goal and baseline

Introduce four distinctive recruitable guild leaders with individual MarkBook visual profiles, companion behavior, friendships, optional romance, gifts, personalized dialogue, rest bonuses and unique romance quests. Preserve the solo open-world loop, existing guild progression, Lumen, all core NPCs and existing property/business systems. No NPC can die. Only explicitly combat-capable characters fight.

The current main branch already has NPC IDs `tova`, `orrin`, `ines`, `kaia`, existing guilds and weapons, basic MarkBook encounters, 0–100 affection, a 12-point daily ordinary affection cap, gifts, and JumpDrive-unlocked copyable look tags. Cairn and Saltby are already playable. `data/controls.json` currently uses J for Followers; the Companions sheet is a placeholder for additional followers. `js/state.js` contains `advance`, `dawn`, `addXp`, `meet`, `giveGift`, guild and weapon rules. `js/world.js` has the rest/sleep fade and existing combat. Inns are configured in `data/businesses.json`. Build on the latest main after reconciling with Cole's current work; the older v0.6 planning target is superseded by shipped versions. Suggested next feature slice is v0.8 or the next unclaimed release, subject to coordination; do not overwrite an existing version or PR.

## 2. First four followers

| NPC ID | Character | Home / guild ID | Type | Party contribution |
|---|---|---|---|---|
| `tova` | Tova Grimsdottir | Cairn / `redaxe` | Combat | Axe attacks, Crimson Timber, frontline support |
| `orrin` | Orrin Slate | Cairn / `stonebound` | Noncombat | Construction, materials, bridge and property advice |
| `ines` | Ines Calloway | Saltby / `wayfinders` | Noncombat | Travel, route, survival and map knowledge |
| `kaia` | Kaia Marlowe | Saltby / `twinfangs` | Combat | Dual-blade attacks, Twin Current, mobile support |

All four are adult characters eligible for both kinship and optional romance. The player chooses whether to pursue either; recruitment is separate from romance, gender or player alignment. For the initial slice, require an actual encounter and completion of the NPC's existing introduction/trial where present (Tova's `cairn_axe`, Orrin's `cairn_charter`); do not require a second invented trial or make joining the guild compulsory for companionship. Existing guild benefits remain independently gated by membership. Ines and Kaia use their authored introduction and an explicit invitation. Retain established lore, voices, existing likes and dialogue. Guild services must remain available while a leader travels: a delegated attendant or existing service UI, not a duplicate of the named leader.

## 3. F menu and exactly three follower commands

Default **F** opens Followers; touch equivalent in menu/HUD, and link from MarkBook. Use the existing configurable `followers` action, update `data/controls.json`, migrate unmodified legacy J bindings only where F is free, preserve custom or unbound keys, offer explicit rebind if F is occupied. Never intercept keys typed into Terminal, text inputs or dialogs. Keep Lumen in its core Companions section and outside the cap. Respect existing JumpDrive gating for its own profile; optional follower access must be clearly explained and not require an unrelated quest unless Cole explicitly approves that prerequisite.

- **Join Party:** select one eligible NPC and confirm. Add exactly one per action, with up to four active followers total. The user can repeat the action for different NPCs. No bulk recruit, automatic party fill or duplicate slot. Show 0/4 through 4/4; honor a lower configured cap if the player sets one. Proposed default cap 4 (replaces earlier proposal of 2; keep 1–4 configurable if desired). When full, show a clear message; do not automatically eject anyone.
- **Send to Property:** select an owned, completed, accessible property from Construction or the original home in Village 1 (Emberwell). Follower leaves the active party and travels safely to a valid exterior waiting point. They stay outside, visibly waiting for the player to return. No automatic rejoin; use Join Party on return. Allow the command on an already waiting follower only if a valid reachable destination is selected. In the initial slice simulate travel with a safe arrival transition, not a fake duplicate or endless pathfinding across unloaded zones. Do not require a constructed estate: Emberwell home is the guaranteed fallback. If ownership is lost, location is invalid, or the property is inaccessible, use Emberwell home and notify the player. A waiting follower does not produce income or count as a steward by default.
- **Dance:** playful shared dance/emote with the selected follower; use a short synchronized animation and optional original/licensed audio. No Bard AddOn dependency. Works only nearby in a safe, noncombat context; ends on movement or interruption. No relationship points, gold or XP from repeated dancing. Do not introduce additional follower commands in this slice.

### F menu layout

`Followers 2/4` | Active | Waiting / available | Household (later)

Each card: portrait, name, guild, Combat/Advice role, status, current location, actual travel days, eligible kinship/romance days, affection %, established relationship, today's rest bonus, MarkBook link, and the three commands (contextually disabled when invalid). Send to Property opens a destination picker, not an additional command. Gift and relationship ceremonies belong to MarkBook interaction, not the three-command menu. On mobile, use readable cards, touch targets at least 44px, no horizontal scrolling, and a compact property picker. Keep roster count and empty state visible.

## 4. NPC behavior and immortality

**Every NPC is non-killable, including followers, other guild leaders, household NPCs and ordinary civilians.** Enemies/monsters are not NPC followers. Do not give NPCs a death animation, corpse, death flag, permanent disappearance or loot on defeat. Combat-capable NPCs Tova and Kaia may temporarily tire or be incapacitated, then recover at safety; they never die. They follow the player's combat engagement against valid hostile enemies, using their respective weapon behavior and bounded attack timers. Noncombat Orrin and Ines never attack, cannot be ordered to attack, move out of danger and provide contextual knowledge/travel tips. They can still dance and participate in rest, relationships and quests. Do not turn generic NPCs into enemies. Player attacks cannot kill or farm NPCs.

Use one authoritative NPC entity per ID. Suppress home spawn while active or waiting elsewhere; rebuild from assignment on load and zone transitions. Collision-aware following, bounded path updates, safe regroup if stuck, never teleport through locked gates. Each of the four may follow concurrently. Preserve existing core encounter, guild, shop and quest access. Keep all NPCs non-killable even with AddOn disabled. Existing enemy reward logic should award a defeated monster once, regardless of number of attackers. No automatic harvesting or crafting in first slice.

## 5. Relationship points, affinity and milestones

User-directed numbers: each day a follower stays with the player earns **one relationship point**. Kinship can be sealed after 10 days, from day 10 through 100; optional romance from day 20 onward. Separate the actual days traveled from gifted acceleration and the existing affection percentage. Neither Kinship nor Romance has a global relationship-count limit. At most four followers active; relationships with waiting/reserve NPCs persist.

Proposed precise interpretation for Cole: count one completed in-game travel day per NPC, not real time and not login count. Accumulate active companionship time across game-minute advances, including a shared overnight rest but excluding time waiting at property, disabled pack time, and offline catch-up. A full 1,440 qualifying in-game minutes equals one actual day and one point; retain partial minutes across save/load and send/rejoin. Credit once per completed interval; don't award for a momentary join before dawn. Alternatively if Cole chooses a dawn-based simpler implementation, require a completed meaningful day with the follower and record last credited day; confirm which rule in PR. Keep the same rule everywhere. A companion can accumulate time with the player while the player is awake/resting, not while in reserve. No travel-day expiry for established relationships.

| Milestone | Requirement | Result |
|---|---|---|
| Recruit | Met, eligible, explicit invitation and accepted | Can join active party |
| Kinship eligible | 10 effective kinship days, through day 100 inclusive | Offer Silver Kin Necklace |
| Kinship sealed | Accepted necklace, 40 gold purchase | Friendship, permanent bond, +10% eligible morning XP bonus |
| Romance eligible | At least 20 effective romance days | Offer Gold Union Ring; romance is optional |
| Romance sealed | Accepted ring, 100 gold purchase | Affinity set to 100%, romance bond, permanent guild reward modifier, +20% eligible morning XP bonus, unique quest unlock |

Track `actualDays`, `kinshipGiftDays`, `romanceGiftDays` independently. Effective kinship days = actualDays + kinshipGiftDays, effective romance days = actualDays + romanceGiftDays. Gifts never change calendar time or actual travel history. Recommended interpretation of day 100: unsealed Kinship offering is available only when effective Kinship days are 10–100 inclusive, so cap accelerated credits at 100 and warn before the actual day window closes. Do not revoke a sealed friendship after day 100. Romance remains available after 20 with no upper day limit specified. This interpretation is a design decision to confirm: if the intention is to allow a late friendship after day 100, remove the upper gate. Kinship is optional before romance; ring may be offered directly when eligible. Romance upgrades an existing Kinship rather than stacking both bonuses on the same person. Preserve prior friendship date as history. Do not force romance or convert affection 100 into an automatic bond. Keep all relationship counts unlimited, while daily XP cap remains shared.

Affection retains its existing 0–100 behavior and ordinary gift cap of 12/day. User explicitly wants romance to max affection; the ring bypasses ordinary cap only for this once-per-character ceremony. Kinship does not automatically max affinity (not requested). Relationship credit gifts do not consume ordinary affection budget or add ordinary affection unless separately balanced. Acceptance and eligibility checks occur before consuming a gift. Relationship points are separate from affection; don't rewrite current MarkBook meters. Do not add mandatory negative affection for refusing romance or choosing multiple bonds.

## 6. Inn gifts and economy

All names/prices of acceleration gifts below are draft balancing suggestions. Gold prices of the two sealing items are user-specified and fixed purchase prices, not the generic sale values. Use typed relationship items and explicit transaction flows; prevent ordinary `giveGift`/sell paths from consuming a ceremonial or acceleration item incorrectly. Show the preview of credited days before confirming.

| Item | Price | Effect | Where sold |
|---|---:|---|---|
| Silver Kin Necklace (`silver_kin_necklace`) | 40 gold | Seals eligible Kinship | Every inn including Emberwell, Saltby and Cairn |
| Gold Union Ring (`gold_union_ring`) | 100 gold | Seals eligible Romance | Cairn, Kingdom 1 (Aldermark), and every inn after Kingdom 1; never sold in Town 1 or 2 |
| Friendship Token (`kinship_token`) | 12 gold* | +2 effective Kinship days | Every inn |
| Silver Friendship Charm (`kinship_charm`) | 18 gold* | +3 effective Kinship days | Every inn |
| Heartfelt Letter (`romance_letter`) | 25 gold* | +5 effective Romance days | Every inn |
| Rose Keepsake (`romance_keepsake`) | 30 gold* | +6 effective Romance days | Every inn |

*Proposed prices; review economy before shipping. The accelerators are allowed at inns in Towns 1 and 2, even though the actual Gold Union Ring cannot be bought there. A ring brought back from Cairn may be given to an eligible follower anywhere safe; restriction is on purchase location, not use. Items are single-use on successful acceptance. Suggested one acceleration gift per recipient per in-game day (across both paths), repeat on later days; do not create a global purchase limit or force a gift. Do not consume a gift that provides no useful progress. Existing inn IDs include `tavern`, `saltby_tavern`, `cairn_inn`; future inns should declare a merchant capability and region gate rather than rely on string matching. Dorms, baths, guard cots and the canteen do not automatically count as inns. Cairn Inn should stock both sealing items; Kingdom 1 inn stocks both. Keep relationship-specific offers independent of ordinary market sell price scaling. While AddOn unavailable/off, hide new shop offers and prevent use; retain previously owned gifts and records. No real money or external purchases.

## 7. Morning XP bonus, rest and dialogue

After a valid shared overnight rest at an inn or owned home (including Emberwell home), active bonded companions give a daily skill XP bonus: 10% per Kinship, 20% per Romance, **maximum 20% total**, never additive beyond the cap. This is a multiplier on eligible XP earned that day, not a flat grant of 10 or 20 XP and not a permanent multiplier after every day. Active companions must have stayed/rested with the player; waiting NPCs do not contribute. Romance supersedes Kinship for the same person. No extra bonus for a second sleep or rest-hour action. More dialogue and non-explicit shared rest scenes unlock with bonded status, with optional conversation and skip controls. No NPC death or forced romantic scene.

| Bonded active followers at morning rest | Daily XP bonus |
|---|---:|
| None | 0% |
| 1 Kinship | 10% |
| 2 Kinships | 20% |
| 4 Kinships | 20% |
| 1 Romance | 20% |
| 3 Romances | 20% |
| 1 Romance + 3 Kinships | 20% |

Implementation proposal: `Math.min(20, kinshipCount * 10 + romanceCount * 20)`. Compute once at 06:00 in-game following a qualifying sleep; store day stamp and source NPC IDs. Clear at next dawn unless renewed. Do not award for ordinary dawn without sleeping, one-hour bench rest or bath. If the player sends someone away afterward, today's already-earned bonus remains until next dawn; disabling AddOn suspends it immediately. Prevent toggling off/on from granting another morning bonus. No compounding across days. Apply centrally to player-earned skill XP (combat, collecting, crafting, commerce etc.), excluding passive business XP by proposed balance rule; use fractional carry per skill or deterministic rounding so small gains receive fair bonuses. Avoid double application or multiplying existing XP. Existing `dawn()` can early-return to brewery manager; run relationship morning logic before that return. Wire the `sleep(full)` flow to pass a verified rest context into time advancement, then persist the stamp. Fix crossing-midnight/06:00 cases and ensure `advance()` cannot multiply rewards via offline catch-up or repeated load. Keep brewery payouts independent. Show +10% or +20% and expiration in HUD/F menu and log once.

## 8. Permanent relationship rewards and romance quests

Sealing romance grants one permanent character-specific buff tied to the corresponding guild weapon/item. This is separate from the temporary daily XP bonus and from the later quest reward. Persist one unlock per character, do not add the same buff repeatedly or multiply it by re-equipping. No implicit grant of guild membership or Secondary Crest rights. Apply only when using the matching guild equipment or action; if the item is not yet owned, remember the unlock until acquired. Preserve permanent unlock if follower is sent home or no longer active; while AddOn disabled keep the record and suspend its gameplay effect under the existing pack policy. If "permanent" is intended to remain active even when AddOn off, confirm before implementation. Do not overwrite existing weapon definitions or guild perks; compose independently. The following names, values, rewards and quest scenes are **proposed** and should be reviewed by Cole/user, not canon yet.

| Character | Proposed permanent romance buff | Unique romance quest | Proposed reward |
|---|---|---|---|
| Tova | Red Axe Bond: +1 axe damage, separate from existing membership perk | **The Axe That Held the Line**: recover a lost Red Axe heirloom from a reachable Cairn mine/cache; later Gloomwild variant only when accessible | Crimson Timber, unique axe; 150 gold |
| Orrin | Stonebound Bond: +5 percentage points material savings on eligible construction, combined discounts capped at 50%* | **The Bridgewright's Promise**: recover his original measuring instrument and restore a modest local worksite | Orrin's Copper Rule, unique guild tool; 150 gold |
| Ines | Wayfinder Bond: route/travel guidance and +10% exploration/survival XP on specifically tagged active exploration actions* | **Beyond the Last Map**: follow clues to a misplaced expedition chart, visit reachable landmarks | Wayfinder's Compass, unique guild item; 150 gold |
| Kaia | Twin Fangs Bond: +5 percentage points double-strike chance with dual blades, capped at 60%* | **The Tide's Unfinished Song**: recover a hidden pair of blades from a former smuggler cache near Saltby | Twin Current, unique dual blades; 150 gold |

*Suggested balance values. Prefer a non-XP Ines perk (e.g., improved compass route hints or reduced travel-resource cost) if the 20% daily XP cap is meant to be absolute across all relationship effects. Recommended implementation: Ines unlocks superior route guidance rather than additional XP; no relationship mechanic can raise the daily XP multiplier beyond 20%. Do not add unimplemented travel costs or construction discounts before their consumers exist. Unique quest gear stats require balancing; do not make them universally superior. Use existing `axe` / `dual_blades` family IDs plus distinct unique weapon IDs in the weapons catalog; preserve guild matching. Regular guild items require a real inspect/use effect, not just an image. Quest gold is a one-time lump sum, not periodic income.

Each quest unlocks after ring ceremony, never solely through affection. Allow accepting/declining and completing later; don't block main story. Quests must use currently playable locations or remain explicitly locked until later regions exist. Include an authored introduction, clue/retrieval, return, one-time reward, and unique character cutscene. Store quest state, `rewardClaimed` and cutscene state; commit reward once before playing the cutscene, allow replay of the cutscene without rewards. No NPC deaths, no forced combat for regular guild leader quests, no real third-party image generation or music. Suggested cutscenes:

- Tova: at the Cairn forge she recalls the miners she protected, raises the recovered axe and shares a quiet promise.
- Orrin: at a repaired bridge or workshop, he explains why every structure is built for people who come after us.
- Ines: at a harbor overlook she unfolds the chart, marks the shared route and talks about the expedition she never finished.
- Kaia: by Saltby's docks, she tells a story of her old crew and reveals why she chose a different life.

## 9. MarkBook visual entries and PixAI handoff

Use the current NPC IDs as canonical art keys; reconcile existing runtime `tags` with lore appearances, particularly Kaia and Ines. Art below is a detailed generation specification, not completed renders. MarkBook shows 2D static images of stylized 3D characters; no 3D game engine requirement. Generate an original portrait and optionally full-body variants; keep sprite palette and canonical props recognizable. Add default images only when approved assets exist; use initials/silhouette fallback otherwise. Do not generate image automatically in-game. Player custom portraits remain local, independent from relationship progression. Copy Tags should retain existing JumpDrive unlock and use the selected look. Use plain comma-delimited positive and separate negative tags, no proprietary franchise/style imitation, no artist names, no real person likeness. All extra physical traits and outfits in the prompts are art-direction proposals, not fixed canon until reviewed.

**PixAI baseline:** preferred master 1024 × 1536 (2:3), standard 848 × 1280 (approx. 2:3), full body 768 × 1280 (3:5), avatar 1024 × 1024, environmental scene 1280 × 720. Exact presets depend on model. Game optimized WebP up to 512 × 768 bounding box at 85–90% quality; target 100–250 KB, thumbnail within 128 × 192. PNG for transparent original, JPEG/WebP/PNG accepted uploads up to 10 MB. Preserve aspect ratio. Store source masters separately; use e.g. `data/art/markbook/<npc-id>/default.webp`, `thumbnail.webp`, optional `travel.webp`, `bonded.webp`. Snapshot files and future actual 3D models have separate paths. Do not claim actual assets exist until added. Use IndexedDB for custom portraits scoped to save identity + NPC ID; no binary image bytes in transfer codes.

### Tova Grimsdottir | Red Axe

Cairn; combat guild leader; copper-red braid, charcoal mining armor, red-edged axe; bold and warm, believes tools can become heroic weapons. Existing likes: ale, miner's stew. Signature: Crimson Timber. Visual palette charcoal, copper, ember-red, muted steel. Proposed look: strong adult woman, freckles, weathered practical armor, confident smile.

**PixAI positive tags (guild portrait):**
```text
solo, 1woman, adult woman, original fantasy RPG character, Tova Grimsdottir, strong athletic build, copper-red hair, thick long braided hair, subtle freckles, confident warm smile, charcoal mining armor, dark leather pauldrons, copper rivets, red cloth sash, massive red-edged battle axe, axe guild master, mountain mining town of Cairn, stone forge courtyard, warm forge light, stylized 3D anime RPG character render, detailed materials, painterly cinematic lighting, three-quarter portrait, centered composition, clear face, sharp focus, high detail
```
**Travel look tags:**
```text
solo, 1woman, adult woman, copper-red braid, athletic build, charcoal miner armor, red sash, weathered travel cloak, sturdy leather boots, red-edged axe carried safely, mountain trail, late afternoon light, stylized 3D fantasy RPG character render, full body, clear silhouette, detailed textiles
```
**Bonded/rest look tags:**
```text
solo, 1woman, adult woman, copper-red braided hair, warm expressive face, charcoal tunic, copper belt buckle, red scarf, axe resting safely against wall, Cairn inn fireplace, relaxed smile, warm cozy lighting, stylized 3D fantasy RPG portrait, waist-up composition
```

### Orrin Slate | The Stonebound

Cairn; noncombat guild leader; grey mason vest, copper measuring tools, stone ring; practical and thoughtful, built the bridge outside Emberwell. Existing likes: cut stone, planks. Signature: Bridgewright. Palette slate-grey, copper, earth, warm cream. Proposed look: mature adult man, dark hair with grey at temples, neat short beard, sturdy working build.

**PixAI positive tags (guild portrait):**
```text
solo, 1man, adult man, original fantasy RPG character, Orrin Slate, sturdy working build, dark hair with grey temples, short neat beard, thoughtful kind expression, grey mason vest, cream linen shirt, rolled sleeves, copper measuring tools, stone signet ring, leather utility belt, rolled bridge blueprint, master builder, medieval Cairn stone workshop, masonry and timber background, warm daylight, stylized 3D anime RPG character render, detailed fabric and stone, three-quarter portrait, centered composition, sharp focus, high detail
```
**Travel look tags:**
```text
solo, 1man, adult man, grey-templed dark hair, short beard, slate-grey mason vest, travel satchel, copper ruler, stone ring, rolled blueprints, sturdy boots, ancient stone bridge, natural daylight, stylized 3D fantasy RPG character render, full body, clear silhouette
```
**Bonded/rest look tags:**
```text
solo, 1man, adult man, grey-templed hair, short beard, gentle smile, cream linen shirt, grey vest, stone ring, copper ruler on wooden table, cozy Cairn inn, candlelight, relaxed pose, stylized 3D fantasy RPG portrait, waist-up composition
```

### Ines Calloway | The Wayfinders

Saltby; noncombat explorer guild leader; olive expedition cloak, map roll, feather compass; resourceful and exacting. Existing likes: sea salt, grilled mackerel. Signature: Outer Gloom Chart. Palette olive, tan, brass, sea-blue. Proposed look: adult woman with chestnut hair tied back, hazel eyes, practical explorer's attire.

**PixAI positive tags (guild portrait):**
```text
solo, 1woman, adult woman, original fantasy RPG character, Ines Calloway, chestnut hair tied back, hazel eyes, observant confident expression, olive expedition cloak, brown leather travel coat, cream shirt, brass buckles, rolled parchment maps, feather compass, explorer guild master, coastal Saltby map room, nautical charts, soft window daylight, stylized 3D anime RPG character render, realistic fabric detail, three-quarter portrait, centered composition, clear face, sharp focus, high detail
```
**Travel look tags:**
```text
solo, 1woman, adult woman, chestnut tied-back hair, olive expedition cloak, brown leather travel clothes, rolled maps, feather compass, weatherproof satchel, coastal trail overlooking turquoise sea, adventurous posture, stylized 3D fantasy RPG character render, full body, readable silhouette, natural light
```
**Bonded/rest look tags:**
```text
solo, 1woman, adult woman, chestnut hair loosely tied, hazel eyes, gentle smile, olive shawl, cream blouse, compass beside open map, seaside inn window, evening harbor lights, warm soft lighting, stylized 3D fantasy RPG portrait, waist-up composition
```

### Kaia Marlowe | The Twin Fangs

Saltby; combat guild leader; black-to-turquoise hair, short sea captain jacket, twin curved blades; former smuggler queen, values improvisation and loyalty. Existing likes: ale, shashlik. Signature: Twin Current. Palette midnight black, turquoise, crimson accents, silver. Proposed look: agile adult woman, shoulder-length dark hair with turquoise ends, confident mischievous expression.

**PixAI positive tags (guild portrait):**
```text
solo, 1woman, adult woman, original fantasy RPG character, Kaia Marlowe, agile athletic build, black hair with turquoise ombre ends, shoulder-length windswept hair, confident mischievous smile, short sea captain jacket, dark teal leather, crimson trim, silver buckles, twin curved blades in matched sheaths, former smuggler queen, dual blade guild master, Saltby harbor docks, lanterns and ships, cinematic dusk light, stylized 3D anime RPG character render, detailed clothing, three-quarter portrait, centered composition, clear face, sharp focus, high detail
```
**Travel look tags:**
```text
solo, 1woman, adult woman, black-to-turquoise hair, agile build, short sea captain jacket, crimson scarf, twin curved blades sheathed, leather travel trousers, sea boots, coastal road, windblown jacket, stylized 3D fantasy RPG character render, full body, clear silhouette, cinematic daylight
```
**Bonded/rest look tags:**
```text
solo, 1woman, adult woman, black hair with turquoise ends, relaxed smile, dark teal captain vest, loose crimson scarf, twin blades resting safely beside chair, Saltby inn overlooking harbor, candlelight, stylized 3D fantasy RPG portrait, waist-up composition
```

**Shared negative tags:**
```text
low resolution, blurry, distorted anatomy, extra fingers, missing fingers, extra limbs, duplicate character, multiple people, malformed weapon, extra weapons, cropped head, cropped hands, unreadable face, text, signature, watermark, logo, cluttered composition, child, teenager, nudity, exaggerated sexualization
```
Use same model/seed or character reference for consistent variants where available; record model, seed, generation date, prompt and license/provenance in asset manifest. Review each image for anatomy, weapon count, costume and recognizable character traits. Bonded look is a non-explicit alternate outfit, not a different character.

## 10. State and integration contract (proposed)

Keep MarkBook as authoritative relationship record and AddOn namespace as authoritative follower assignment and optional mechanic settings. Do not duplicate affection fields or add parallel NPC definitions. Example shape, adapt to actual revision rather than copy blindly:

```json
{
  "markbook": {"met": {"tova": {
    "affection": 64,
    "bond": {"kind": "kinship", "kinshipDay": 18, "romanceDay": null},
    "travel": {"actualDays": 8, "partialMinutes": 0, "kinshipGiftDays": 2, "romanceGiftDays": 0, "lastAccelerationGiftDay": 18},
    "relationshipRewards": {"romanceBuffUnlocked": false, "romanceQuestUnlocked": false}
  }}},
  "addons": {"preferences": {"followers-and-household": true}, "progress": {"followers-and-household": {
    "maxActiveFollowers": 4,
    "assignments": {"tova": {"kind": "active", "propertyId": null}, "ines": {"kind": "waiting", "propertyId": "emberwell_home"}},
    "morningBonus": {"day": 18, "percent": 10, "sources": ["tova"]}
  }}}
}
```

`emberwell_home` above is a proposed stable fallback ID; map to the actual home building rather than create duplicate property. Use current `S.land.plots` ownership and completion state, not lore or arbitrary user strings. Validate stable IDs, dedup active followers, clamp cap and percentages, retain unknown future records and data. Normalize old saves with no recruited NPCs and no relationship history fabricated. Persist after valid transactions, assignment change, day credit, ceremony, quest reward, morning bonus, and cutscene state. Ensure save Packet and transfer link round-trip all state excluding image binaries. Existing normal gifts and affection cap still work. On AddOn disable at safe point, park all active followers at chosen or default exterior location, suspend buffs/XP gain/optional quests, retain bonds/items/quest history; no retroactive travel/production. On re-enable no automatic party refill; explicit Join Party. NPCs remain present as core guild leaders where appropriate, and do not disappear from MarkBook. If any core quest requires a leader at a location, provide a valid resolution or safe recall.

Suggested files: `data/followers.json` (cap, eligible NPC IDs and roles, gifts, bond thresholds), `data/npcs.json` (look variants and existing profiles), `data/items.json`, `data/businesses.json`, `data/controls.json`, `data/quests.json`, `data/weapons.json`, optional `js/followers.js` / `js/relationships.js` pure rules and UI integration in `js/ui.js`, state in `js/state.js`, movement/combat/rest in `js/world.js`, styles and touch UI, `tools/test_followers.mjs`, `tools/test_relationships.mjs`. Keep pack `implemented:false` until real lifecycle and safety handlers work. Add original images only after review. No third-party scripts or API keys.

## 11. Build order and acceptance gates

1. Reconcile latest main, open/locate next version PR with Cole; export genuine current live v0.7 save fixture. Add schema and tests first, no archive edits.
2. Add F menu, touch entry, exact three commands, one-at-a-time recruitment, cap and safe property waiting/return. First test one follower, then four. Establish universal NPC immortality and combat eligibility before enabling NPC combat.
3. Add MarkBook visual slots/tags and relationship counters; keep existing affection cap. Add inn gifts, stock policy, two sealing ceremonies and event log.
4. Add shared rest and capped daily XP, contextual dialogue, Dance animation and separate permanent buffs. Ensure existing business dawn and save behavior intact.
5. Add four unique quests, unique gear/items, one-time gold and cutscenes. Only activate quest content whose map/assets exist.
6. Run automated tests and smoke tests on desktop, phone and iPad; update screenshots, release notes, README, AddOn guide and versions page only after validated release. Freeze via repository workflow. No archived release changes.

### Required test matrix

- [ ] Four distinct followers join individually; fifth is rejected; no duplicate join or NPC spawn; Lumen excluded.
- [ ] Combat leaders fight valid enemies; Orrin/Ines provide tips but never attack; all NPCs cannot die, drop loot, or be permanently removed.
- [ ] Send to each owned accessible property or Emberwell home; NPC waits visibly outside until player returns and explicitly rejoins; invalid/lost property falls back safely.
- [ ] Only Join Party, Send to Property and Dance commands exposed; Dance noncombat and no XP/point spam.
- [ ] F default, legacy J migration, custom key conflict, Terminal input and touch equivalents work.
- [ ] Day credit exactly once per qualifying interval; no credit while waiting, disabled, or offline; partial-day persistence; affinity remains capped at 100.
- [ ] Kinship unavailable before 10, permitted through 100 inclusive under proposed window, persists afterward. Romance unavailable before 20, optional, no automatic relationship from affinity alone.
- [ ] Necklace costs 40, ring 100; every inn sells necklace; ring absent from Towns 1/2, present in Cairn and applicable later inns; acceleration gifts grant exact +2/+3 or +5/+6 days and never modify actual days.
- [ ] Gifts not consumed for invalid/declined ceremonies; repeated ceremony cannot duplicate reward; romance sets affection to 100 and stores one permanent buff.
- [ ] Morning XP 0/10/20 cap across 0–4 followers, mixed and multiple romances; no stacking across days, no double counting on save/reload or repeated sleep; brewery manager still pays correctly.
- [ ] Every romance quest unlocks once, grants correct unique item/weapon, lump sum gold and distinct replay-safe cutscene; no inaccessible quest or mandatory romance.
- [ ] Four original MarkBook profiles retain stable IDs; Copy Tags works for variants; portrait fallback if asset missing; local custom images never enter portable save.
- [ ] Toggle AddOn off/on safely; no lost NPCs, relationships, items, or core guild/quest access; no automatic refill or duplicate production.
- [ ] Run `node tools/test_saves.mjs`, existing crest, controls, AddOn and other current tests plus new focused tests; test real live fixture, mobile and desktop; check current CI and review before merging.

## 12. Decisions to confirm / scope boundaries

User-directed: four initial recruits; max four active, add one at a time; F menu; three commands exactly; all NPCs immortal; only combat leaders fight; waiting outside owned property or Village 1 home; one relationship point per day, Kinship 10–100, Romance 20+, 40/100 gold items and shop gates; optional acceleration gifts +2/+3/+5/+6; romance max affection and permanent guild buff; 10%/20% morning XP capped at 20%; unlimited bonds; personalized quest reward and cutscene.

Proposals needing review: exact travel-day accounting, interpretation of day 100 window, default cap 4 vs earlier default 2, acceleration gift names/prices and once/day cap, exact shared rest qualification, passive XP exclusion and rounding, optional AddOn buff suspension, all quest titles/reward amounts and exact perk tuning, art traits and alternate outfits. No original images generated in this handoff; prompts are ready for PixAI. No runtime code, repository edits, release or merge performed by this document. Household steward/servant system remains a later separate section; waiting companions do not become employees. No mandatory romance or compulsory combat; no NPC deaths, even in future variants.
