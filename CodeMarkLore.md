# CodeMark Lore (the full story so far)

[Back to README](README.md) · [World](docs/lore/world.md) · [People](docs/lore/people.md) · [Character encyclopedia](https://sukonik.github.io/codemark/docs/lore/characters.html) · [EndGame plan](docs/plans/endgame-age-of-legacy.md) · [Remaining roadmap](docs/plans/remaining-roadmap.md) · [MarkBook guide](docs/markbook-guide.md)

> **Canon status: DRAFT.** This file gathers the story, the world and the shipped places in one spot. It was written by Claude from Nate's notes and from what is built in the game (up to v0.30). Nothing here is canon until Nate reviews it. Characters marked *proposed* exist in `data/npcs.json` with `proposed: true`. The living detail stays in `docs/lore/*` and `docs/plans/*`; where this file and those disagree, those win and this file gets fixed.

**Story concept status:** the concept below (two rival legends, a hidden first kingdom, a world that grows into a legacy sandbox) is the working spine. Everything marked *planned* is a design, not a promise.

## 1. The premise
CODEMARK picks up after the Vibe Coder story in [RubyPlotLab](https://github.com/Sukonik/RubyPlotLab). Jon Saphir is already a legend in parts of the world and Alex is already hiding. You arrive on the frontier with a house crest (your Codemark), a hall in Emberwell and a mentor light called Lumen. The world is built out of old magic that was *written*: the first Codemarks came from a lost kingdom, and others carry marks too.

The world belongs to CodeMark. The MarkBook belongs to the player.

## 2. The shape of the world
**The Frontier.** Three towns, one element of Red Magic each: **Emberwell** (fire, where you start), **Saltby** (water, docks and smugglers) and **Cairn** (earth, the mining town).

**The Wilds.** The **Gloomwild** (a poison jungle that seals something away), the **Barren Reach** (glass dunes and buried ruins, where caravans and the beastfolk tribes live) and **Hammerdeep** (the dwarf realm under Yuhold).

**The Seven Kingdoms.**
| # | Kingdom | Heart of it | Status in the game |
|---|---|---|---|
| 1 | **Aldermark** (Kingsreach) | Knights, crests, kinship, romance and land | Built |
| 2 | **Lyceria** | Academies, trade, the BlackBeast Order | Built |
| 3 | **Voltgard** | New Age city, white magic, a rebel back street | Built |
| 4 | **Yuhold** | Forge kingdom, smiths, Hammerdeep below | Built |
| 5 | **Thalassor** | Sea kingdom, pearls, jewelry enchantment | Planned (the Gate Isles lead toward it) |
| 6 | **Shademere** | Swamp kingdom, the way to Oriomark | Planned |
| 7 | **Oriomark** (Firstmark) | The lost kingdom of the first Codemarks, where Alex lives | Planned |

**Magic.** Every town has one element of Red Magic (combat). Every kingdom has its own Red and White Magic (healing, protection, growth, building). Five kingdoms hide Black Magic. Details: [world.md](docs/lore/world.md).

## 3. The seas and islands
- **Turquesa Sea** (Caribbean feel): Isla Brisa (resort), Cayo Coral (reef and wrecks), Port Marisol (smugglers). Pirate far isles beyond.
- **Mare Serenum** (Roman feel): Aquila, Corvina, Severa, Lucenta (planned).
- **The Gate Isles** (v0.27 on): the sea lane from Yuhold opens into a strait. Three places so far, all DRAFT:
  - **Maravel** (v0.27.4), a beach town inspired by Sri Lanka: stilt houses, a dagoba, the tea terrace, paddies and the Robot Guild.
  - **The Twelve Isles** (v0.29), a ring of small isles round a calm lagoon, inspired by the Maldives: pearl diving, the Diver's Logbook left by *Zahir the Counter*, ten hidden boxes, the Raa Lantern lighthouse.
  - **Lienhoa** (v0.30), a lantern town in a river delta, inspired by Vietnam: a lotus pagoda, canals, rice terraces, a water puppet theatre, egg coffee and a floating market. Ferry from Hithi Cay.
- **Planned isles:** a Kingdom 6 sea (Philippines inspired), a hidden Kingdom 7 sea (Australia inspired).
- **Locked on purpose:** **Kingdom 8 and the isles around it (the Third Sea, Nanhai Island) cannot be reached until Kingdom 7 is beaten.** No ferry, chart or rumor may open a route sooner.

## 4. The two legends
**Jon Saphir** is the hero people revere (Voltgard most of all). **Alex** (Alexander) lives hidden in Oriomark. The revised draft lets either one recruit you against the other, or lets you keep building an independent life before you choose. Neither is the predetermined final opponent. The route you take sets your ending (see section 7).

## 5. Guilds and orders
- **Trade guilds** and **combat guilds** (see [people.md](docs/lore/people.md)); followers are never locked behind quests, and guild followers need membership only.
- **The BlackBeast Order** (Lyceria): a secret society dealing in bound servants. A letter with a black beast seal arrives the morning after you buy property in Lyceria. You can work with them, walk away or break them later.
- **The Robot Guild** (Maravel): six pilots of walking frames from six homelands. "Fists first, frames second, manners always." Inspired by Mobile Fighter G Gundam; names are Nate's adaptations.
- **Thunder Anvil** (Hammerdeep): the hammer guild.

## 6. People
About 500 characters are registered in [docs/lore/characters.json](docs/lore/characters.json) (kings, queens, princes, princesses, mages, knights, lords, ladies, guild leaders, unique NPCs, artisans, wanderers and more). New characters from the Gate Isles are *proposed*:
- **Maravel:** Damon Cash and the Robot Guild, Priya Nadarajah (inn), Amara Jayasinghe (spice), Bhante Sumana (dagoba), Malini Gunawardena (land).
- **Twelve Isles:** Aishath Naseem (pearl diver), Ibrahim Rasheed (boatbuilder), Mariyam Shifa (reef cafe), Hassan Didi (lighthouse), Zahir the Counter (logbook).
- **Lienhoa:** Tran Quoc Hung (ferry), Bui Thi Lan (noodles), Pham Minh Chau (coffee), Le Thu Ha (silk and lanterns), Thay Minh Tue (pagoda), Nguyen Hoang Yen (puppet theatre), Vo Van Tam (market), Dang Van Bao (baskets), Ngo Thi Mai (fruit boat), Hoang Van Khoa (hats), Hoang Thi Nga (land).

## 7. The long arc (planned)
After Kingdom 7 the first campaign ends and **EndGame: The Age of Legacy** opens (full draft: [endgame-age-of-legacy.md](docs/plans/endgame-age-of-legacy.md)).
- Three endings: **Guardian** (Jon's path), **Ascendant** (Alex's path) and **Sovereign** (independent). Each gives a bonus and a signature spell school. A Victory Crest records the first win without replacing your original Codemark.
- **EndGame menu:** Credits (a musical outro), Now What?, Victory Crest, Legacy, World Commissions, Echo Trials, The Eighth Signal.
- **Recruitment and rewards:** Jon and Alex can recruit a strong player; a Mythic tier follows a secret chest and the unsellable Banknote Stack.
- **The Eighth Signal** points beyond the seven kingdoms to the **Third Sea** and **Kingdom 8, the Jade Empire** (working title), which has its own culture and magic infrastructure. This stays locked until Kingdom 7 is beaten. Its bank mystery leads to the secret **Bank Owner** achievement.
- **Repeatable endgame:** Legacy ambitions, World Commissions and Echo Trials (variant challenges). Discussion and open questions are in the EndGame plan; tracked in issue 217.

## 8. The MarkBook (the player's book)
The MarkBook is the player-owned encyclopedia. The official lore is JSON in `data/markbook.json` (DRAFT entries). The player's own notes and uploaded pictures live in the browser (IndexedDB) and travel in a separate `.markbook` file, optionally with the game save. Official lore always stays restorable. See the [MarkBook guide](docs/markbook-guide.md).

## 9. Writing and canon rules
- Lore is DRAFT until Nate reviews it. Mark new characters `proposed: true`.
- Characters come from the registry; use registry names and roles.
- Player-facing text is conversational and direct, with no em dashes.
- Inspiration links stay in `docs/plans`; blue skin is only for goblins; bosses use paper-cut art.
- One spouse at a time; players choose wherever options exist; rescued NPCs stay visible.

## 10. Where to read more
| Topic | File |
|---|---|
| World, kingdoms, magic | [docs/lore/world.md](docs/lore/world.md) |
| All characters | [docs/lore/people.md](docs/lore/people.md), [characters.json](docs/lore/characters.json) |
| Gate Isles plans | [v0.27.4 Maravel](docs/plans/v0.27.4-gate-isles-maravel.md), [v0.29 Twelve Isles](docs/plans/v0.29-twelve-isles.md), [v0.30 Lienhoa](docs/plans/v0.30-vietnam-town.md) |
| What is left | [remaining-roadmap.md](docs/plans/remaining-roadmap.md) |
| EndGame draft | [endgame-age-of-legacy.md](docs/plans/endgame-age-of-legacy.md) |
