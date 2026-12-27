# The Rune Guild: The Lost Rune (PLAN, DRAFT until Nate reviews it)
Documented before any implementation, as requested (Nate and Ari, 2026-12-27). **Established:** the four character names (Yu Ashmark, Mara Ironpetal, Rai Bluewell, Sia Ambergale), the small guild on Mori Island that exists and can be joined before Yu is rescued, Yu's letter asking Mori's builders to expand it, the one-time **1,000 G** investment, the doubled guild hall, the new Rune Keep, the Blacksmith Station, the shared Rune House (existing estate and residence mechanics) and the Ruin Recovery Office (exchange of eligible artifacts for coin, with protection for quest items). **Proposed:** every grievance, the king's name, Goldstone Keep, facilities, prices, roles, weapons, banter and achievements. Inspirations stay out of game data; the characters, places and lines are our own.

## The web of Zelt
Kingdom 10's stories are separate adventures that slowly reveal one political conflict:
| Story | Where | What it shows |
|---|---|---|
| The Missing Ferry (built) | Kairo | Smuggling network |
| The Lantern at Midnight (built) | Mori | Secret communications |
| The Ash River Affair (built) | Ashbridge | Falsified tolls, weapons, crystals and relics heading to Zelt |
| The Lost Rune (Rune Guild) | Mori, Golden Highlands, Zelt | What Zelt took from adventurers; the source of the relics |
| The Golden Ledger | Goldwick, Zelt | Money: smuggling, stolen runes and military financing meet |
| Frost and Gunpowder (optional) | Fau | Fau's internal opposition |
| The Palace Conspiracy, The Crown Behind the Curtain | Markmel | Royal secrets and succession |
The six mystery cases are mandatory for the full Political Ascension. **The Rune Guild and Frost and Gunpowder are optional**, and none of the three triggers the war. A Knight can finish everything without becoming a sovereign. The three give intelligence, followers and advantages if the southern war happens.

## The guild and its people
Originally an independent adventuring guild in the Central Territories, specializing in enchanted weapons, ancient runes and cooperative magical combat. It took a royal contract from Zelt to survey ruins in the Golden Highlands, found something the royal family wanted hidden, and its leader was arrested. The other three escaped to Mori Island.
| Member | Age, species, class | Weapon | Grievance with Zelt (proposed) |
|---|---|---|---|
| **Yu Ashmark**, the Crimson Spellblade, guild leader | 31, spellblade | Ashmark Runeblade (melee, and attack, defense and movement buffs for nearby allies) | Imprisoned for refusing to falsify the findings and hand them to King Hugo. Resourceful, protective, hopeless with the guild's money. |
| **Mara Ironpetal**, the Crimson Blade | 24, human swordswoman; red hair, plate armor with an armored short skirt | Crimson Petal Sword (rapid strikes, sweeps) | Prince Henri challenged her to a public bout, she beat his champion, he refused the prize (200 gold) and had her barred from Zelt's arena. "He owes me two hundred gold, an apology and a new pair of boots." |
| **Rai Bluewell**, the Sapphire Mage | 25, human elemental mage; long blue hair | Sapphire Star Staff (elemental and restorative magic) | Spent six months decoding Highland inscriptions; King Hugo seized the research, and his scholars use it uncredited (and mistranslated the third inscription). Recovering her journal is an optional quest in the prison rescue. |
| **Sia Ambergale**, the Amber Archer | 27, Dark Elf arcane archer; silvery-purple hair, white and navy clothes with gold jewelry | Ambermoon Bow (precision, piercing magical arrows) | Henri demanded to buy her bow; she refused, so the court declared it an unregistered magical weapon and tried to confiscate it. |
**The royal family of Zelt:** **King Hugo Mercant de Zelt** (proposed age 63; a calculating monarch who thinks anything can be bought, controlled or confiscated; interested in the economic and magical value of the findings) and **Prince Henri Mercant de Zelt** (established; ambitious, entitled, ruled by wounded pride). The guild offended both.
*Personalities (proposed):* Mara challenges guards to friendly duels and sulks when no one accepts; Rai corrects wrong magical labels in shops and libraries; Sia collects unusual arrows and enjoys outbidding rich merchants; Yu keeps trying to run the guild's finances and fails. Party banter should feel like friends, with lines that change with who is in the party (the sample about Mara's 200 gold, Rai's interest, the missing treasury and Sia's unmentionable purchase).
*Crest (proposed):* a four-pointed golden star inside a crimson and navy rune circle; each point is a member.
*Art note:* Sia is a Dark Elf; the V9 species list needs checking for a matching option (art to be confirmed before building).

## The questline (optional, a contained adventure)
I. **The Broken Guild**: meet the three women outside Mori Harbor's inn (Mara wants to ride straight to Zelt, Rai wants a plan, Sia has been scouting routes). All three can be recruited **before** Yu is rescued; their talk changes with who is in your party. Available from Mori Harbor regardless of the player's progress with Ray's cases.
II. **The Forbidden Runes**: the Golden Highlands (excavation camps, rune monuments, missing papers, magical disturbances, golems and elemental slimes, evidence that Zelt shipped artifacts out to arm its military).
III. **A Guild Without a License**: Hugo revoked the guild's charter; Ray Mercer helps show the evidence against them was fabricated; a confrontation with a corrupt official in Goldwick reveals Yu's prison. Optional reward: a stolen guild seal (later restores the guild's status).
IV. **The Golden Prison**: Goldstone Keep outside Zelt City (Reis Chat de Zelt oversees it): barriers, guards, confiscated gear, rune mechanisms, elites and Rai's research. A contained dungeon, **not the conquest of Zelt**.
V. **Four Together Again**: back on Mori, Yu founds a permanent guild free of Zelt; the player becomes an honorary founding member. Rewards: membership, Yu as a follower, enchanted equipment, guild quests, follower conversations and the rune shop. **Crossover:** when the player meets Rai, set `raiBluewellMet` (the last Ash River crate already reacts to it); evidence from The Ash River Affair can help locate Yu.

## The two-stage guild (the core build requirement)
**Stage I, the small Rune Guild (before Yu is rescued):** a small guild hall, a contract board, a basic rune workshop, a communal sitting area, and Mara, Rai and Sia. Joinable by anyone; ruin-exploration contracts and the search for Yu; no royal status or war needed.
**Stage II, the Rune Guild Reborn (after Yu is rescued):** Yu writes to Mori's builders and asks the player for **1,000 G**, one time. The investment permanently builds the compound:
| Facility | Function |
|---|---|
| Expanded Guild Hall | The original building doubles in size |
| Rune Keep | Fortified tower, training facilities, guild archives |
| Blacksmith Station | Crafting, smithing, enchanted weapon upgrades |
| Rune House | Shared residence for the player and the four members; free lodging, rest and recovery, storage, furniture, companion visits (the existing estate and residence mechanics, with an Honorary Guild Founder status for shared access, tracked apart from ordinary estate purchases) |
| Ruin Recovery Office | Exchanges recovered artifacts for coin |
| Training Courtyard | Practice and gatherings |
The buildings are physically added to Mori; the growth must be visible. Yu, Mara, Rai and Sia live and work at the compound when not in your party, and sometimes gather at the communal table. Roles (proposed): Yu, enchantments and advanced contracts; Mara, combat training and monster contracts; Rai, ruin research and appraisal; Sia, exploration and rare-item contracts. Facilities (proposed): Rune Workshop, Training Yard, Guild Library, Guild Tavern, Contract Board.

### Land reservation (must be planned before Stage I is placed)
The whole future compound is laid out **before** the small guild is built, so the expansion never collides with buildings, roads, NPC homes or Mori's geography.
- **Same world coordinates and one persistent guild identity** for both stages. The Stage I buildings are the same footprints that grow; nothing is moved.
- **Reserve about four to five times the initial footprint** for the finished compound. The reserved ground looks like ordinary natural grassland before development: **generous, relatively flat grass with a few simple trees, bushes and natural decoration** (removable later), with **no barriers and no empty foundations**.
- Space for: the original hall doubling, a substantial Rune Keep, the Blacksmith Station, the Rune House, the Ruin Recovery Office, courtyards, paths and sensible gaps.
- **Keep the footprint free of** permanent NPC homes, unrelated shops, essential quest objects and important roads.
- **Mori Island is nearly full** (the harbor, Silkwood, the watchtower and the night forest), so the plan is a **new flat meadow on Mori's north-east shore**: the open sea at about x 262 to 293, y 366 to 389 (about 31 by 24, roughly 740 tiles) lies beside the harbor road but clear of the Mori pier (x 258) and the ferry water, and joins the island at its north coast (x 262 to 281, y 388 to 392). The initial guild (hall, board, workshop, sitting area, about 14 by 9 tiles, roughly 125 tiles) would stand at its southern edge, leaving about five times that area free. **To be validated and finalized when building** (tile dimensions are Cole's to settle from the existing geography).
- **Tests and evidence required with the release that builds Stage I and the one that builds Stage II:** entrances, NPC relocation, pathfinding, save compatibility, access to every expanded facility, and **screenshots of the site before construction and after the expansion**.
- **Save model (proposed):** one small state object (stage, invested, ownership of the Rune House) in `defaults()`; the 1,000 G can be paid once, ownership and rewards never duplicated; the expansion is a persistent world state.

## The Ruin Recovery Office
Repeatable, independent of the war and royal progression. Exchange eligible artifacts recovered across Kingdoms 1 to 10 for coin: single and bulk exchange, rarity-based prices, **never active quest items**. Proposed items and prices: Weathered Rune Fragment 15 G, Ancient Rune Fragment 35 G, Ruined Jewelry 60 G, Runic Tablet 100 G, Enchanted Relic 180 G, Royal Ruin Insignia 250 G, Prismatic Rune Core 500 G. Sources: ruins, dungeons, chests, buried sites, stone golems and magical creatures, ruin hunting contracts and abandoned settlements, so the guild gives reasons to revisit earlier kingdoms. Rai and Sia run the office. Yu may pay bonuses for complete sets of runes.

## The Rune Guild in the war (if the player is King or Emperor)
Commanders (proposed): Yu, spellblade commander strengthening nearby divisions with area buffs; Mara, Foot Knights; Rai, Battle Mages; Sia, Longbowmen; plus up to 20 more adventurers from the guild's contacts. If Mara, Rai or Sia is with you when Zelt falls, each confronts Henri (Mara's unpaid reward, Rai's research, Sia refusing to hand over the bow). Yu confronts King Hugo over his abuse of royal authority; you choose imprisonment, exile or a peaceful surrender. Postwar (proposed): Yu Royal Magister or General, Mara Commander of the Royal Guard, Rai Royal Scholar or Magical Advisor, Sia Royal Ranger or Intelligence Commander; all four eligible royal partners through the existing relationship system.
**Achievements (proposed):** The Broken Guild; The Lost Rune; Four Together Again; Rune Master (all four signature weapons); The Four Runes (all four in one party); The Rune Revolution (conquer Zelt with the guild); Mara's Two Hundred Gold.

## Roadmap (suggested; adapt to scope)
v0.46.21 The Ash River Affair and the lantern visuals (built). v0.46.22 The Rune Guild: introductions, recruitment and the Stage I guild on the reserved meadow. v0.46.23 The Golden Ledger. v0.46.24 The Lost Rune: Goldstone Keep, the rescue and the Stage II expansion. v0.46.25 Frost and Gunpowder. v0.46.26 The Palace Conspiracy. v0.46.27 The Crown Behind the Curtain. (Introduce the three women early so Mori gains a personality before the full rescue is ready.)

## Open questions
1. **Fau's king:** May Coldstone is described as serving "Fau's reigning King", while Prince Luke leads Fau and King Hugo rules Zelt. Does Fau have a king, and who is he?
2. Does the guild's seal restore only the charter, or also open Zelt's arena to Mara?
3. Does the Rune House count toward the player's estate limit or the one-sovereign-household rule?
4. How is Sia's Dark Elf art done in V9, and are signature weapons unique drops or purchases?
5. Where does Yu's letter arrive (a mailbox at the guild, the harbor inn, the ferry), and how does the builders' NPC work?


---

## Update (Ari, 2026-12-27): names, decisions and what v0.46.22 built
**Names (proposed by Ari, approved for use):** **King Hugo Mercant de Zelt** replaces the provisional Aldren everywhere (Prince Henri's father, age 63). **King Roland Urode de Fau** (the Silver King, age 58) is the King of Fau, father of Prince Luke (this answers the open question about Fau's king). Royal houses: Urode (Fau): Roland and Luke. Mercant (Zelt): Hugo and Henri. Melos (Markmel): the player or vacant on the throne, with Queen Mari and Princess Malt. Roland should have personal ties to the Eight Generals of Silver, Vera and May, and some may be more loyal to him than to Luke.
**Decisions:** the Rune House does **not** use an estate slot and is **not** part of the sovereign household rule (a unique shared guild residence). Sia uses the existing Dark Elf humanoid framework (the elf species with her own hair, jewelry, beret and bow). Yu's letter arrives through the quest journal or the existing mail mechanics, then you visit **Benji Timberwell**, Master Builder of Mori (age 43), who accepts the one-time 1,000 G and oversees the build and can later offer island construction, home improvements and small estate quests. The north-east meadow (31 by 24 was a starting estimate, not a maximum) is approved and must be reachable through the Compass and on foot from Mori Harbor.
**Built in v0.46.22 (Stage I and the land plan):** the meadow (605 land tiles, 4.5 times the Stage I footprint), the Rune Guild Hall, Rune Workshop, contract board and fire circle, **all planned Stage II footprints checked on the same coordinates** (`data/runeguild.json`, site plan in `docs/screenshots/v0.46.22/site-plan.png`), Mara, Rai and Sia as followers with banter, Benji, and Chapter I. See `docs/plans/v0.46.22-the-rune-guild.md`.
**Appearance (Ari, from Nate's references):** *Mara*: vivid crimson long high ponytail with curled ends, golden amber eyes, white and red hair ribbon, turquoise earrings, polished silver plate armor, a red pleated skirt, brown leather gloves, armored thigh-high boots and gold accents; cheerful, affectionate, the most openly devoted to Yu ("Yu believed in us before anyone else did. I'm not leaving him behind!"). *Sia* (Dark Elf, age 27): long silver-white hair with lavender undertones, amber-gold eyes, warm lightly tanned skin, a fitted dark navy and charcoal outfit with white shorts, gold embroidery and burgundy accents, dark gloves, a dark beret with a small gilded emblem, gold earrings and clasps; composed, perceptive, sarcastic, quietly devoted ("I don't follow many people. Yu happens to be worth following."). *Rai* (age 25): soft pale blue hair in a loose side braid, pale green-gray eyes, a light-blue and white floral robe with flowing sleeves and a navy sash (a magical adventuring variant for battle); gentle, intelligent, determined when friends are threatened ("There's still so much we haven't discovered together. We have to bring him home."). Yu is their anchor: Mara's energetic sword companion, Sia's dependable ranger and Rai's research partner. **Wardrobe (proposed):** each gets **Battle, Casual and Rune Guild Ceremonial** outfits, once the shared residence is complete.
**Other Mori and guild NPCs (proposed, introduced as the guild develops; see the inventory):** Ken Woodridge (carpenter), Otto Ironbranch (blacksmith), Esther Runewell (artifact appraiser), Nell Stonepage (ruin researcher), Pia Oakworth (quartermaster), Hugo Fernfield (groundskeeper; **rename**, the king is Hugo now), Theo Flintpath (explorer), Milo Swiftfoot (courier). Rai and Sia keep their special roles in ruin research and recovery.


## Update (Ari, 2026-12-27): Dark Elf classification, names
Elf classification stays: High Elf (baseline), Wood Elf (regional and visual variant), Dark Elf (established subtype). The runtime may group all three under the Elf species; Sia's player-facing description, follower card and MarkBook entry say **Dark Elf** (done in v0.46.23), and her refinement should reference the approved Dark Elf Regal Papercraft and Regal Anime designs. The beret headwear added in v0.46.22 and her Ambermoon Bow stay. Groundskeeper renamed **Harlan Fernfield**, ruin explorer **Tobin Flintpath**.
