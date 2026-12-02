# AddOn 02 | Followers & Household

[AddOn framework](README.md) · [MarkBook](../markbook-guide.md) · [Secondary Crest](../secondary-crest-guide.md) · [World bible](../lore/world.md)

**Canon-draft; opt-in; gameplay not implemented.** This expands the existing companion concept rather than replacing the core familiar or brewery staff. No new named characters are added to the 280-character core roster by this specification.

## 1. Party size and settings

Settings > AddOns > Followers & Household offers an independent per-save toggle and, when available, a maximum of 1, 2, 3 or 4 active recruited NPC followers. Proposed default: 2 while enabled; hard maximum: 4. Disabled means zero optional active followers. The player, Lumen, temporary quest escorts and summons are not persistent follower slots; temporary allies have separate encounter-specific budgets and cannot be exploited as permanent party members. Cap reduction requires an explicit selection of remaining followers, safe return destinations and no mid-combat or unresolved transition.

## 2. Roles and assignments

| Role | Purpose | Counts toward party cap? |
|---|---|---|
| Active follower | Combat, exploration, collecting, support or crafting assistance | Yes |
| Reserve companion | Waits at safe home or resumes an independent routine | No |
| Steward | Runs assigned property operations within an approved budget and task plan | No |
| Servant / assistant | Assigned household, craft, guard, trade or maintenance duties | No |
| Core familiar Lumen | Story guidance, lighting, memory and future core abilities | No |
| Core brewery manager/staff | Existing v0.2 production and staffing model | No |

Each unique NPC has one authoritative identity and one active assignment. Do not copy an NPC into several properties or replace a named existing worker with a second paid worker. Property staff limits depend on property size, resources and future stewardship progression, not the active follower cap. Offer ordinary voluntary employment and rescue/reintegration as a viable path; BlackBeast Order and bound-servant magic remain distinct story mechanics with consequences under the existing lore. Do not introduce a mandatory dark-magic or romance requirement for hiring.

## 3. Recruitment and progression

Meet the character; discover their MarkBook entry; satisfy character-specific requirements (trust, quests, guild duties, availability, contract or other context); explicitly invite or hire them; receive their response; assign one role. NPCs may decline or leave if obligations, circumstances or relationships require it. 100% affection does not guarantee recruitment, romance, or kinship. Retain the existing character registry and approve recruitment flags case by case; not every noble, ruler or shopkeeper should abandon their post.

Potential roles include knight/tank, ranger/scout, mage, healer, gatherer, artisan and merchant. Use existing skills and authored behavior profiles, not universal follower abilities. Followers gain experience through meaningful activity, have personal equipment and limits, and can develop trust and shared memories. Avoid mandatory follower grinding or unlimited inventory/profit generation. Do not use a follower as a free remote quest completion shortcut.

## 4. Party controls and property operations

Companions tab: roster, active slots, availability, health/conditions, equipment, abilities, assignment and MarkBook link. Commands: follow, stay, assist, defend, retreat, return home, dismiss; restrict to supported tasks. Use deterministic 2D movement, collision-aware pathing, safe regrouping on region transitions, finite update budgets, and no repeated enemy hit/reward events. Initial defeat behavior: retreat/incapacitation and recovery; no permanent follower loss without a separate explicit design decision.

Household tab: property roster, steward assignments, servant/assistant tasks, wages, operating budget, stock, output and a daily report. Enforce ownership/authority, worker availability, resource and capacity rules. Retain core brewery behavior. AddOn-only production must not double-count core manager output or accumulate while disabled.

## 5. MarkBook, heraldry and story

MarkBook records encounters, affection (0–100%), recruitment history, employment, loyalty, relationships, location, duties, unique looks and relevant memories. Keep custom portraits separate from portable save packets. Profile and Crest Box may display earned follower/steward honors; no badge or employment contract automatically grants faction banner rights. Secondary Crest permissions are validated independently. AddOn 01 musical followers may contribute their specialist skills only when both packs and the character's actual abilities are available; neither pack is required for the other.

Jon and Alex can each recruit the player into their respective core story route; that narrative recruitment is not equivalent to joining the player's follower roster. Neither route depends on optional companions. The aftermath of either route is open-world and remains undecided in detail.

## 6. Data contract and lifecycle

Use the existing AddOn manager: immutable pack ID `followers-and-household`, default disabled, no hard dependency on Bards & Music. Store preferences and future progress in the AddOn namespace; the future `maxActiveFollowers` setting defaults to 2, clamped to 1–4. Store stable NPC IDs, recruitment history, one assignment per NPC, order state, last safe location, contract and equipment references. Do not duplicate core inventory or NPC data; preserve unknown fields during migration. Keep MarkBook relationship state authoritative outside the optional pack.

Disable only at safe transition: recall optional active party, resolve/park unfinished tasks, settle earned wages and completed output once, suspend AddOn assignments and effects, preserve roster/equipment/history. No retroactive production while suspended; no deletion of core NPCs, Lumen or brewery staff. Re-enable resumes eligible assignments only after checking ownership, region, NPC availability and cap. Ask the player before reducing party size below current active count. If any optional NPC is unavailable (including cross-pack suspension), safely release the active slot without erasing history. Preserve saves even when a pack is missing or unavailable.

## 7. Delivery sequence

- v0.3: core Lumen continuity, AddOn catalog and MarkBook/profile groundwork; no follower gameplay.
- v0.4: optional profile/portrait and packet readiness for later party records.
- v0.5: property and employment foundations; preserve brewery manager behavior.
- v0.6 Bonds and Magic: target first optional follower slice (one recruit, safe roster, follow/stay/return, save/reload). Grow toward the four-slot cap only after pathfinding, combat and touch UX pass.
- Later regions: household/steward assignments, specialist companions, conditional guild/kingdom permissions and advanced party tactics. Full household gameplay depends on property/region systems, not a guaranteed v0.6 release promise.

## 8. Acceptance criteria

- With AddOn off, core quest, Lumen, business and solo combat behavior unchanged.
- With AddOn on, enforce 1–4 maximum and one assignment per NPC; no duplicate spawns or resource rewards.
- Safe cap changes, dismissal, defeat, fast travel, region crossing, disable/re-enable and unavailable NPCs.
- MarkBook affection and history persist without granting automatic relationship or recruitment outcomes.
- Correct staff accounting and no duplicated core brewery profits; suspend optional output while disabled.
- Save files and transfer codes preserve state; old saves migrate without loss; malformed values are normalized.
- Test keyboard, phone and iPad performance. Keep archived versions immutable.
