# CODEMARK | EndGame: The Age of Legacy (planned discussion, DRAFT)

> **Gate (Nate, v0.30):** Kingdom 8 and the isles around it (the Third Sea, Nanhai Island) cannot be reached until Kingdom 7 is beaten. Ferries, charts and rumors must not open a route earlier.

**Edition 1, Simple RPG.** Status: planned endgame discussion for Cole. New storyline: **The Eighth Signal**. Nothing here is implemented. Names, spells, island placements and economics are proposals. Do not treat any of it as canon until Nate reviews it.

Kingdom 7 concludes the original conflict. **Kingdom 8 begins the next adventure.** The player goes from an Earth-born adventurer trying to understand the world to an established figure with a house, influence, wealth, companions and a legacy.

## 1. The EndGame menu
After completing any of the three Kingdom 7 endings, a new main menu button, **EndGame**, unlocks permanently.
| Page | Purpose |
|---|---|
| Credits | Replay the cinematic, anime-style musical outro |
| Now What? | Discover the next adventure and long-term ambitions |
| Victory Crest | The permanent first-playthrough victory record |
| Legacy | Build reputation across the world |
| World Commissions | Repeatable quests and regional opportunities |
| Echo Trials | Challenge powerful opponents and encounter variants |
| The Eighth Signal | What lies beyond the seven kingdoms |

It stays available for the rest of the game. Viewing credits or the Victory Crest never resets progress, repeats rewards or changes the chosen ending.

## 2. Credits: a musical anime-style outro
Use the original supplied music file (no streaming). Opening: the player's Codemark. Journey: Emberwell, the towns and kingdoms. Companions: people met and recruited. Adventures: places, battles, businesses and properties. Rivalry: Jon Saphir and Alexander. Victory: the Victory Crest. Finale: a new horizon, an unexplored ocean. Closing: "CODEMARK: The Age of Legacy". Skip, pause, replay and return to the game must work, and audio must respect browser autoplay rules. Later versions could use Phone gallery screenshots and MarkBook portraits. The credits celebrate the player's actual journey.

## 3. Victory Crest
A unique historical distinction made on the first campaign victory. It never replaces the original Codemark. Distinctions: Guardian (Jon's Path), Ascendant (Alex's Path), Sovereign (independent). It records house, character, original alignment, final allegiance, Voltgard duel result, Kingdom 7 victory, chosen reward and major achievements. Exportable as an image; kept in the Crest Box and the MarkBook. The first-playthrough record is immutable in normal play; Echo Trials and New Game Plus can earn extra distinctions without overwriting it.

## 4. Three outcomes and their bonuses
| Ending | Support | Bonus | Spells |
|---|---|---|---|
| Guardian | Jon | +10% experience | 4 Red |
| Ascendant | Alex | +10% experience | 4 Black |
| Sovereign | Neither | +15% experience | 4 White |
The independent path gets a little more because it gains no allegiance advantage. Bonuses belong to the original campaign outcome; recruiting Jon or Alex later never overwrites it or stacks another ending's multiplier.

## 5. Twelve exclusive endgame spells (names proposed)
Red: Solar Flamewheel, Crimson Tempest, Saphir's Judgment, Phoenix Ascension. Black: Void Collapse, Black Lotus, Entropy Protocol, Alexander's Dominion. White: Sovereign's Sanctuary, Artisan's Blessing, Prosperity Protocol, Horizon Walker. These are signature entries, not replacements for the normal Red, White and Black trees. Balance them against the existing magic system.

## 6. Jon and Alex as recruitable followers
| Route | Jon | Alex |
|---|---|---|
| Support Jon | Eligible through alliance | Eligible through defeating Alex |
| Support Alex | Eligible through defeating Jon | Eligible through alliance |
| Neither | Optional post-finale duel | Optional post-finale duel |
Defeating a rival does not kill them; it earns respect. The player may accept or decline. They keep their personalities and lore, are balanced so they do not trivialize content, and use the existing Followers AddOn (party limits, commands, property assignment). Keep three separate persistent states: **campaign allegiance**, **duel outcome** and **follower relationship**.

## 7. Mythic equipment tier
**Mythic** ranks above Super: exceptionally rare, distinctive abilities, its own inventory look. The first chance is the Kingdom 7 storyline, not shops or random drops.

## 8. The Mythic offer
After the rival is defeated and the recruitment is accepted, they offer a choice. Jon: Saphir's Edge (longsword, Red synergy, melee) or Dawnpiercer (warbow, long range, magical arrows). Alex: Eclipse Fang (scimitar, Black synergy, fast melee) or Voidcaster (crossbow, precision, magical defense penetration). A third option, **Neither**, declines both and does not say what follows. Weapons should be comparable overall with different strengths.

## 9. The unexpected chest
Refusing both weapons surprises the rival (proposed lines in the source draft) and a chest appears: **The Unclaimed Fortune**. It holds the Mythic Tranter Revolver (perk Outlaw's Poise, bonus gold from eligible humanoids), the Mythic Blacksmith Knife (perk Ironclad Grit, bonus damage to armored foes, better material recovery) and the Banknote Stack (Equity Statement of Bank Ownership, a permanent secret quest item). These are fictional gameplay items inspired by historical objects, kept inside the existing engine. **Balancing rule:** claimable once per original campaign. Echo Trials never give extra copies of the statement or the loadout.

## 10. The Eighth Signal, the Third Sea and Kingdom 8
After Kingdom 7 the USB-C JumpDrive finds evidence of another civilization across an unexplored sea: Maritime Region 003, eleven unindexed islands and a mainland civilization.
- **The Jade Sea** (working name): reef islands, atolls and lagoons, borrowing geographical *forms* only, with no real territorial disputes. Ten smaller islands (Crescent Reef, Jade Horseshoe, Crimson Cross, Longwater Reef, Pearl Haven, Twinwake Reef, Discovery Reef, Emerald Cay, Lantern Island, Whisper Cay) and one large gateway island, **Nanhai Island** (working name, Hainan inspired: Central Harbor, Grand Marketplace, Botanical District, Tea Gardens, Maritime Guild, Bank, Residential District, Mountain Temple, Coastal Resorts). Players must visit Nanhai before the mainland; the ten small islands are optional.
- **Kingdom 8, The Jade Empire** (working title): Chinese-history inspired architecture, landscape and mythology with its own fictional culture. Tea, silk, porcelain, maritime commerce and banking. Central mystery: how did this civilization develop magical infrastructure independently of Jon and Alex?
- World scale: kingdoms 7 to 8, major seas 2 to 3, islands 7 to 18.

## 11. The secret Bank Owner quest
The Banknote Stack is a permanent, unsellable, undroppable, unconsumable quest item with no marker. In a Kingdom 8 bank (mainland or Nanhai) the Bank Manager recognizes it and grants controlling ownership of both **Jade banking branches**. This gives the secret achievement **Bank Owner** (a crest in the Crest Box, an entry in the MarkBook and Legacy history) and reveals the hidden ambition **Banking Magnate**. The player chooses self-managed or retained-manager (automated) operation. Income must come from simulated loans, fees, reserves, salaries and risk, not free gold. Transfers between the two branches carry no fees or tariffs. Reuses the brewery management ideas at larger scale.

## 12. Legacy ambitions
Master Architect, Merchant Prince, Legendary Champion, Grand Vibe Mage, Ocean Explorer (all 18 islands), Sovereign House, World Scholar, Mythic Collector, Beloved Traveler, Terminal Architect, Banking Magnate (hidden), Maritime Entrepreneur, Jade Artisan.

## 13. Persistent endgame architecture (illustrative)
Extend the Save Packet, do not replace it. Proposed groups: `campaign` (duel result, Kingdom 7 done, first ending, experience bonus, signature school, spells), `endgame` (unlocked, credits viewed, victory crest id, legacy rank and XP, Eighth Signal), `rivalRecruitment` (eligible and defeated flags), `mythicReward` (claimed, selection), `worldDiscovery` (third sea, islands found, gateway visited, Kingdom 8 open), `banking` (statement owned, ownership claimed, management mode, branches). Each new field goes in `defaults()` and old saves load untouched. Ending, recruitment, Mythic choice and bank ownership are independent systems linked by explicit quest flags. Nothing can be granted twice.

## 14. Development milestones (not version numbers)
EG-01 The Rivalry. EG-02 Three Paths of Destiny. EG-03 Mythic Awakening. EG-04 The Age of Legacy. EG-05 Beyond the Known World. EG-06 The Eighth Signal. EG-07 The Jade Sea. EG-08 Nanhai Island. EG-09 The Jade Empire. EG-10 The Unclaimed Fortune. See [remaining-roadmap.md](remaining-roadmap.md) for a suggested mapping.

---

# Discussion: the repeatable variant endgame

The campaign ends once. The endgame should not. This section is a discussion starter for **World Commissions** and **Echo Trials**, so a finished save always has something fresh to do without touching the original ending.

## Goals
- Replayable without grinding one fight over and over.
- Never touches first-completion records: the Victory Crest, the Mythic choice, the Banknote Stack and the ending bonus stay permanent and separate.
- Classless and choice-friendly: combat, building, trade, sea and magic players all get meaningful commissions.
- Cheap to add content: variants come from **data** (templates plus modifiers), not new code per mission.

## Proposed model: templates plus variants
- **Mission template** (data): a type, objectives, a region, a difficulty band and a reward table. Types follow the draft table: combat, maritime, construction, commerce, banking, magic, companions, diplomacy.
- **Variant modifiers** (data, drawn per run): enemy affixes (armored, swift, shielded, venomous), conditions (night, storm, low supplies, time limit), twists (no healing items, escort a merchant, protect a plot), and region flavor (Jade Sea tides, Kingdom 8 trade rules).
- **Echo Trials** are the combat form: an "echo" is a remembered version of a past boss or rival (Jon, Alex and others) at a chosen tier. Echoes never change the original duel result or the follower relationship.
- A **seeded roll** from the in-game day gives a small rotating board (for example 6 commissions per game week), so two players see similar but not identical boards and a save can be reproduced for tests.

## Rewards and anti-farming
- **Repeatable loot table** (separate from first-completion rewards): Legacy XP, materials, cosmetics, collectible crests, small gold, and a rare chance at normal-tier gear. No Mythic weapons, no extra Banknote Stack or ownership statement, ever.
- Diminishing returns on the *same* template within a week; fresh variants pay full.
- A **tier ladder** for Echo Trials (Tier 1 to Tier 5). Clearing a tier unlocks the next, and each tier clear awards a one-time collectible crest. Clears are recorded as best-time and modifiers used, in the MarkBook and Legacy history.
- Optional **difficult non-campaign path** to a declined Mythic weapon (see the open questions), clearly separate from commissions.

## Data and save shape (illustrative)
`data/commissions.json` (templates, modifiers, reward tables, region pools). State: `endgame.commissions` (this week's board seed, accepted, completed ids), `endgame.echo` (tier reached, best clears), `endgame.legacyXP`. All additions go in `defaults()` and migrate cleanly. A commission result is derived, never stored as a new "ending".

## Open questions for Nate and Cole
1. **Followers:** can the player recruit both Jon and Alex at once? (Draft preference: yes, with balance and party limits.)
2. **Spells:** how permanent are the exclusive endgame spells? Can the Mythic spell set be earned again, or only by the original ending? (Draft preference: keep the original-ending set permanent.)
3. **Declined Mythic weapons:** can they later be earned through a hard non-campaign quest, or never? (Draft preference: a late, difficult, once-only quest, kept out of commissions.)
4. **Banking:** can the management mode be changed after the first choice? (Draft preference: yes, with a short handover delay.)
5. **Scaling:** do Echo tiers scale to the player's level, to gear, or to fixed bands? Fixed bands are simpler to test; scaling keeps veterans challenged.
6. **New Game Plus:** is it a separate system that reuses commissions, or are Echo Trials the whole answer? How does it earn extra Victory Crest distinctions without overwriting the first one?
7. **Rotation length:** in-game week, in-game day, or real time? In-game time keeps saves portable.
8. **Companions:** should commissions have follower-specific variants, and should a follower's stats be balanced down in Echo Trials so they do not trivialize them?
9. **Co-design:** which commission types matter first for a v1 of the endgame: combat and maritime, or construction and commerce?

## Suggested first slice
When the EndGame menu (EG-04) exists: ship **Echo Trials Tier 1** against remembered versions of two earlier bosses plus a handful of maritime and construction commissions, using data templates only. Prove the first-completion firewall with tests (no duplicate unique items, immutable Victory Crest) before adding more types.

**Documentation status:** a planning document only. No gameplay code has been changed for the endgame.
