# CODEMARK | Edition 1 Development Handoff
## The Emberwell Chronicles

[Back to README](../README.md) · [Concept gallery](concept-gallery.md)

> Living design document, 2026-12-02. Editable and expandable by Cole and contributors. Developer spoilers follow. Proposed mechanics, names, tuning, dialogue, architecture and milestones are not shipped functionality. New lore remains canon-draft until reviewed.

**Current focus:** Edition 1, Simple Browser RPG. Enjoyable, lightweight, responsive, easy to save/share; shared systems for later editions.

## Contents

1. [Six editions](#1-six-editions)
2. [Preserve the existing foundation](#2-preserve-the-existing-foundation)
3. [The third Earth-born traveler](#3-the-third-earth-born-traveler)
4. [First-time character creation](#4-first-time-character-creation)
5. [Light and Dark paths](#5-light-and-dark-paths)
6. [The smartphone: Earth Relic No. 003](#6-the-smartphone-earth-relic-no-003)
7. [Georgy: the mysterious traveler](#7-georgy-the-mysterious-traveler)
8. [USB-C JumpDrive and expanded menu](#8-usb-c-jumpdrive-and-expanded-menu)
9. [Expanded skill trees](#9-expanded-skill-trees)
10. [Terminal Magic](#10-terminal-magic)
11. [First Red Magic spell: Flamewheel of Emberwell](#11-first-red-magic-spell-flamewheel-of-emberwell)
12. [Lumen's expanded role](#12-lumens-expanded-role)
13. [Three towns and seven kingdoms](#13-three-towns-and-seven-kingdoms)
14. [Random encounters with Jon](#14-random-encounters-with-jon)
15. [Browser accessibility and performance](#15-browser-accessibility-and-performance)
16. [CODEMARK Save Packets](#16-codemark-save-packets)
17. [Shared development architecture](#17-shared-development-architecture)
18. [v0.3 acceptance checklist](#18-v03-acceptance-checklist)
19. [Reusable technologies](#19-reusable-technologies)
20. [Direct instructions for Cole](#20-direct-instructions-for-cole)

## 1. Six editions

| Edition | Product | Scope |
|---|---|---|
| 1 | Simple RPG | Lightweight single-player browser RPG; current development |
| 2 | Full MMORPG | Persistent multiplayer, guilds, shared economies |
| 3 | RPG Business Sponsor | Optional labeled sponsored houses, storefronts, quests and events |
| 4 | MMORPG Business Sponsor | Sponsored establishments and events in a shared world |
| 5 | 3D RPG | Immersive three-dimensional environments and exploration |
| 6 | Gacha RPG | Collectible companions, characters, artifacts and equipment |

Share lore, identifiers, rules, identity and content wherever practical. Sponsorship and gacha are optional modules, not dependencies. Disclose sponsorship, publish randomized reward probabilities and provide non-paid acquisition paths. Edition numbers identify products; version numbers identify releases.

## 2. Preserve the existing foundation

Keep v0.1 First Slice and v0.2 Brewery Management (including subsequent iPad tuning) playable and isolated. Retain Phaser 3, static ES modules, JSON content, six skills, crest/deeds, Lumen, brewery management, touch controls and save links/codes/files. Extend rather than rewrite. Preserve brewery production, staff, managers, daily profits, shrine quest, day/night and player progress.

Proposed next release: **Edition 1 v0.3: The JumpDrive Awakening**.

## 3. The third Earth-born traveler

**Developer spoilers:** CODEMARK takes place after Alex and Jon arrive in the universe of [Vibe Coder in Another World](https://sukonik.github.io/RubyPlotLab/plots/vibe-coder/#premise). Alex arrived roughly one year before Jon. The player arrives later, transported rather than killed, with a smartphone and gaming wits but no internet or advanced AI.

| Character | Starting advantages | Narrative role |
|---|---|---|
| Player | Earth knowledge, smartphone, ingenuity, Lumen | Underdog; potential unknown |
| Jonathan “Jon” Saphir | S-tier internet access, powerful AI companions, programmable magic | Recurring rival, not automatic mentor |
| Alexander “Alex” | S-tier internet access, Max and Ivan, advanced magical infrastructure | Hidden Kingdom 7 power and potential rival or recruiter; not a demon |

Jon is associated with improving lives through knowledge; Alex pushes the limits of optimization and control. Neither is a simplistic caricature. Draft updated story: Jon may recruit the player to defeat Alex, or Alex may recruit the player to defeat Jon. The player can remain independent before choosing; the distinctive consequences and open-world aftermath of either route are not yet specified. Preserve Alex's mystery in early player-facing content. Combat, collecting and crafting drive repeatable play; Terminal Magic and MarkBook relationships are major differentiators.

## 4. First-time character creation

Extend the existing crest designer: character name, optional Earth city of origin, house name, crest colors, shield/division/charge and existing options. Example: “Your last memory is of Earth, somewhere in New York. When you open your eyes, everything has changed.”

City is manually entered, can be fictional, requires no geolocation and provides no stat advantage. Existing players can add or edit it via Profile without restarting. Preserve the original crest and house history. Keep onboarding short and touch-friendly; no account required.

## 5. Light and Dark paths

After a few minutes of active gameplay, prompt once at a safe moment: “You have been given another life. How will you use it? Who will you help?”

| Light | Dark |
|---|---|
| Protect, create and empower | Discover, challenge and command |
| Jon-aligned philosophy | Alex-aligned philosophy |
| Trust and cooperation opportunities | Influence and restricted knowledge opportunities |

Both allow all professions, businesses and magic schools. Dark is not automatically evil; Light does not ban Black Magic. Record the initial choice in Codemark history; subsequent actions alter reputation and relationships. Persist the decision across reloads. Exact timing and consequences remain adjustable.

## 6. The smartphone: Earth Relic No. 003

Proposed lore: the phone crossed the dimensional breach. Earth communications are unavailable; only the camera and local photo storage work initially. The breach may have altered its power system to draw ambient mana, a mystery to reveal later. No internet, cellular network or Earth AI is restored.

Call screenshots **Camera** in-game. Capture the game canvas (not the real device camera); offer HUD-free mode, optional crest watermark, location/date, PNG download and gallery. No camera permissions. Early access uses a quick camera button; unlock expanded Phone after Georgy. Keep images outside compact save links, with optional separate gallery export. Test actual desktop/mobile capture and avoid cross-origin taint.

## 7. Georgy: the mysterious traveler

A disciplined, practical, mustached traveler loosely inspired by Georgy Zhukov, but an original fantasy NPC. Appears after existing Emberwell intro quests. Knows Jon, Alex, Lumen and programmable magic. His own origins remain mysterious.

**Canon-draft dialogue:**

> Georgy: “Interesting. Another one carrying a little glass rectangle. Let me guess. No signal?”
>
> Lumen: “Do I know you? My memory appears to be incomplete.”
>
> Georgy: “That little light belongs to a man named Jon. Brilliant fellow. Terrible habit of leaving things behind. There is another man, too. Alexander. You'll hear about him eventually.”
>
> Georgy: “They came here with tools you don't have. But you have something most people in this world don't: you know how to play the game.”
>
> Georgy: “Here. Attach this to your phone. And take some shashlik. Learning magic on an empty stomach is a terrible idea.”

Rewards: unique USB-C JumpDrive, first Red Magic terminal entry **Flamewheel of Emberwell**, and **Georgy's Shashlik** food/recovery item. Grant exactly once, including safe handling of full inventory, and persist completion. In the future Georgy implementation, award the Mage Crest only after the player actually learns Flamewheel; see the Crest Box guide for activation and idempotency. Georgy sends the player to the next village and explains the three towns, Toxic Jungle and seven kingdoms. Do not reveal Alex's identity, route or potential conflict outcome early.

## 8. USB-C JumpDrive and expanded menu

A magical adapter translating Earth digital commands into local magical execution. It attaches to the phone and does not restore internet or Jon's AI tools.

| New menu | Contents |
|---|---|
| Profile | Earth origin, house, crest, alignment, biography, achievements, statistics |
| Terminal | Spell entries, commands, permissions, discovered code |
| Phone | Camera, gallery, notes, journal, save sharing |
| Companions | Core Lumen, abilities, memory, relationships; future optional recruits via [AddOn 02](addons/02-followers-and-household.md) |

Keep existing menu buttons. The Crests tab keeps the Primary Crest separate from its permanent Crest Box collection, accessible before Georgy. See the [Crest Box implementation and reward guide](crest-box-guide.md). Add four after the JumpDrive quest. Before unlock, provide camera quick access and city entry at creation. Use accessible compact mobile menus. Register new skill branches and magic at this transition. No unearned spells or duplicated rewards.

## 9. Expanded skill trees

Existing skills (retain XP): Melee, Woodcutting, Mining, Farming, Brewing, Commerce.

| New skill | Progress activity |
|---|---|
| Smithing | Craft weapons, armor and tools |
| Cooking | Prepare food and recovery items |
| Fishing | Catch fish and discover aquatic resources |
| Construction | Acquire land, build and restore structures, bridge small waterways and build small boats |
| Kinship | Friendships, alliances and meaningful interactions |
| Romance | Consensual relationships with eligible adult NPCs |

Register all six; implement full loops in later slices. Label unimplemented activities as planned. Avoid gift-spam relationship mechanics. Magic progression has separate Red, White and Black branches. No mandatory class.

### Construction: land, restoration and exploration

Construction is a full progression path, not merely a cosmetic housing skill. Players can purchase varied land plots (small village lots, farmland, riverside parcels, coastal lots and larger estates, subject to availability and ownership rules). They may build a new house or acquire and remedy a damaged house, fort or castle. Larger projects require appropriate skill, materials, funds and permissions.

| Project | Gameplay purpose |
|---|---|
| Land acquisition | Choose a plot size, terrain, location and intended use; record ownership |
| House construction | Build a functional home with storage, rest and future upgrades |
| House restoration | Repair damaged structures and make them usable again |
| Fort or castle restoration | Rebuild larger abandoned or damaged holdings in stages |
| Small bridges | Cross eligible narrow rivers or streams and open new land routes |
| Small boats | Build a vessel to explore nearby tiny ocean islands and coastal waters |

Proposed progression: acquire plot → inspect site or damage → select blueprint → gather materials → construct or restore in stages → use and upgrade. Bridges and boats are functional exploration tools, not just decorations. Validate buildable tiles, ownership, resource costs and crossing width; do not permit bridges across arbitrary ocean expanses or boats to enter every water tile. Small boats should reach nearby islands via designated navigable coastal routes. Larger vessels and deep-ocean travel can be future expansions.

Keep the first implementation simple for browser play: predefined plots, structure states, recipes, bridge sites and boat routes, with a compact build menu. Store ownership, repairs, constructed bridges, boats and discovered islands in the Save Packet. Progression tiers and balance remain draft.

[Construction concept gallery](concept-gallery.md#construction-and-exploration)

## 10. Terminal Magic

| School | Domain |
|---|---|
| Red | Combat: offensive spells, elemental attacks, combat abilities |
| White | Non-combat aid: healing, protection, agriculture, construction |
| Black | Forbidden or destructive arts: curses, corruption, restricted manipulation |

All are learnable on either alignment; actual use and context affect relationships, politics and reputation. Model: intent/command → interpretation → rules and permissions (unlock, mana, skill, cooldown, target) → execution and recorded consequences.

Edition 1 uses an allowlisted deterministic parser, never eval, arbitrary JS, real AI or network access. Unknown commands fail safely. Future Vibe Crafting can propose structured actions; engine validates. Once learned, spells can be assigned to normal hotkeys/touch buttons. Terminal is for discovery, learning and customization, not repetitive combat typing.

## 11. First Red Magic spell: Flamewheel of Emberwell

Tier I rotating flame ring damages nearby enemies. Georgy supplies the code entry. Proposed balance: 15 mana, 20 base damage, 8-second cooldown; mockup starts at 100 mana. Test and balance.

```text
CODEMARK TERMINAL v0.1
USB-C JumpDrive detected.
Mana interface: ONLINE
Internet connection: UNAVAILABLE
> help
learn red.flamewheel
cast red.flamewheel
status
clear
> learn red.flamewheel
Spell learned: Flamewheel of Emberwell.
> cast red.flamewheel
EXECUTION SUCCESS (if rules permit)
```

Learning requires Georgy's granted entry and is idempotent. Cast requires learned spell, sufficient mana, cooldown and valid world state. Prevent double damage or cooldown bypass. Show meaningful errors, tap-to-fill commands, Run, mana indicator and spell hotkey. Gallery is a static mockup, not live terminal.

## 12. Lumen's expanded role

**LUMEN-FAMILIAR v1.0**, created by Jonathan Saphir through Vibe Crafting. Jon accidentally left Lumen behind; it cannot remember how it arrived in Emberwell. Preserve existing illumination and tips.

JumpDrive unlocks companion profile, creator designation and fragmented memory. Future quests recover memories, identify anomalies, assist Terminal Magic, develop personality and evolve the familiar. Lumen may recognize places without knowing why, offering clues about Jon. Scripted companion behavior is sufficient in Edition 1; external AI remains optional.

## 13. Three towns and seven kingdoms

| Region | Proposed role |
|---|---|
| Town 1: Emberwell (Fire) | House, brewery, shrine, Lumen, Georgy |
| Town 2: Saltby (Water) | Professions, magic training, trade, new NPCs |
| Town 3: Cairn (Earth) | Advanced crafting, equipment and jungle preparation |
| Toxic jungle: the Gloomwild | Environmental challenge and gateway |
| Kingdom 1: Aldermark | Organized magical civilization |
| Kingdom 2: Lyceria | Commerce and politics |
| Kingdom 3: Voltgard | Settlement and territory |
| Hot desert: the Barren Reach | Heat, scarce water, oases and the overland passage between Kingdoms 3 and 4 |
| Kingdom 4: Yuhold | Ancient technologies |
| Kingdom 5: Thalassor | Advanced magic and geopolitical conflict |
| Kingdom 6: Shademere | Earth-born traveler revelations |
| Kingdom 7: Oriomark | Alex's territory; hidden human antagonist |
| Ocean I: the Turquesa Sea | Coastal exploration and a sparsely inhabited chain of exactly three islands |
| Ocean II: Mare Serenum | Coastal exploration and a sparsely inhabited chain of exactly four islands |

Georgy directs the player toward Town 2. Geography and names other than Emberwell are draft. Draft names and descriptions for every town, wild, sea, island and kingdom are in the [world bible](lore/world.md); its kingdom descriptions supersede the roles in this table where they differ. Jungle should support combat and alternative routes such as exploration, alchemy, commerce or White Magic. No mandatory profession. Developer map does not promise immediate playable geography.

### Extended world geography

The mainland progression remains Emberwell → Town 2 → Town 3 → Toxic Jungle → Kingdom 1 → Kingdom 2 → Kingdom 3 → **Hot Desert** → Kingdom 4 → Kingdom 5 → Kingdom 6 → Kingdom 7.

The Hot Desert is a distinct biome between Kingdoms 3 and 4. Proposed mechanics include heat exposure, water supplies, oasis stops, desert trade and alternate traversal strategies. Keep it separate from the Toxic Jungle.

Two oceans border the mainland. Each contains a separate sparsely inhabited island chain:

- Ocean I (the Turquesa Sea): Isla Brisa, Cayo Coral and Port Marisol (three islands).
- Ocean II (Mare Serenum): Aquila, Corvina, Severa and Lucenta (four islands).

These islands are optional exploration regions with possible small settlements, fishing spots, resources, ruins and secluded land plots; some may be uninhabited. Players can reach nearby tiny islands using small boats built through Construction. Use short designated routes from coastal launch points; open-ocean traversal is not required for the mainland campaign. River crossings and bridge sites can connect optional land routes.

Ocean labels, island identifiers, coastline layout and individual island features are provisional. The counts and desert placement are established design requirements. See the [updated world map](concept-gallery.md#world-map) and [construction concept](concept-gallery.md#construction-and-exploration).

## 14. Random encounters with Jon

Jon lives independently: tavern visits, discarded inventions, competing guild quests, equipment trades, encounters with AI companions or disrupted experiments. His initial equipment reflects the S-tier advantage. Player grows into a legitimate rival through their own strengths.

Implement conditional JSON encounters using region, quest flags, reputation and seeded random events. Persist outcomes and prevent duplicate rewards. No real-time AI simulation necessary. Keep early encounters rare and conceal Alex's secret.

## 15. Browser accessibility and performance

Desktop keyboard/mouse; touch joystick and action buttons on iPhone/Android; tablet scaling on iPad. Test Safari, Chrome, Firefox and Edge, real mobile devices, resize/orientation, readable typography, reduced motion and scalable controls. No mandatory installation or account. Continue GitHub Pages and existing Phaser/ES modules. Keep assets lightweight, lazy-load optional panels, limit background processing and avoid large frameworks. Offline service worker/cache is future work, not an existing guarantee. Target supported modern browsers rather than promise every browser.

## 16. CODEMARK Save Packets

Keep autosave, portable JSON files, save codes and share links. Version schemas, preserve archive isolation, validate imports and migrate old saves without losing house, deeds, XP, inventory or businesses. Offer import preview and explicit overwrite confirmation. Warn that shared saves expose content; do not include real personal information by default. Keep photos outside compact codes and offer file fallback for large saves.

Illustrative extension; adapt to actual implementation:
```json
{
  "format": "codemark-packet",
  "schemaVersion": 2,
  "edition": 1,
  "gameVersion": "0.3",
  "character": {
    "id": "character-001", "name": "Traveler",
    "originCity": "New York", "houseId": "house-001",
    "alignment": {"initialPath": "light", "reputation": 0}
  },
  "codemark": {"crest": {}, "distinctions": [], "history": []},
  "progress": {"region": "emberwell", "quests": {}, "skills": {}, "inventory": []},
  "phone": {"cameraUnlocked": true, "jumpDriveUnlocked": true, "gallery": []},
  "magic": {"red": {}, "white": {}, "black": {}, "knownSpells": ["red.flamewheel"]},
  "companions": [{"id": "lumen", "level": 1, "memories": []}],
  "businesses": [],
  "worldState": {}
}
```

Extend world state with plot ownership, structure condition/build progress, constructed bridge sites, boats and discovered islands when these systems ship. Validate and migrate these fields without resetting older saves.

Future online editions must validate progression server-side; editable offline JSON is not proof of online wealth, rare items or achievements. Identity/cosmetics may be portable subject to online rules. Test round trips, corrupt input, size limits and safe recovery.

## 17. Shared development architecture

CODEMARK Core: identity, Packets, magic, economy, companions, world data, skills, quests and reputation. Separate rules from Phaser rendering wherever practical; browser, online and future 3D clients share content contracts. Sponsorship and gacha are optional product modules. Godot is a possible future 3D engine, not a commitment.

Suggested additions, only where existing modules cannot be reused:
```text
data/ alignment.json companions.json encounters.json magic.json
      regions.json phone-apps.json relationships.json
js/   terminal.js phone.js companions.js alignment.js
docs/ edition-1-development.md concept-gallery.md
```
Keep stable identifiers, separate content and rules, avoid needless rewrites. New editions must not overwrite archived builds or saves.

## 18. v0.3 acceptance checklist

### Implementation roadmap for Cole

| Version | Proposed release | Scope |
|---|---|---|
| 0.3 | The JumpDrive Awakening | Georgy, hometown, alignment, Shashlik, JumpDrive, four menus, Flamewheel, Lumen reveal |
| 0.4 | The Earth Relic | Camera, gallery, profile sharing, improved Packets |
| 0.5 | The Art of Living | Smithing, Cooking, Fishing, Construction foundations: plots, house building/restoration, economy |
| 0.6 | Bonds and Magic | Kinship, Romance, more Red/White/Black Magic, first optional follower slice (AddOn 02) |
| 0.7 | Beyond Emberwell | Town 2, map, NPCs, Jon encounter |
| 0.8 | The Frontier | Town 3, gear, jungle preparation |
| 0.9 | The Toxic Jungle | Hazards, alternative routes, gateway to Kingdom 1 |
| 1.0 | The Seven Kingdoms | Polished introductory campaign and foundation for kingdom expansion |

Proposed slices, not shipped features or deadlines. Implement camera quick access earlier if practical. Prioritize backward-compatible saves and stable mobile UX in each slice. Kingdom 7 is long-term narrative scope, not a commitment that all kingdoms ship at 1.0. Advanced fort/castle restoration, functional bridges, small boats, the Hot Desert, two oceans and seven islands are later expansion slices; do not force them into v0.3. Test ownership, resource consumption, valid placements, traversal and save persistence when each ships.

### Release acceptance criteria

- [x] Existing Emberwell quests remain playable.
- [x] v0.1 and v0.2 saves migrate correctly.
- [x] Earth city of origin can be entered or edited.
- [x] Light/Dark prompt appears once after introductory gameplay.
- [x] Georgy appears after the existing introductory quests.
- [x] JumpDrive, Shashlik and Flamewheel entry are granted exactly once.
- [x] Lumen's connection to Jon is revealed.
- [x] Four additional menu buttons unlock correctly.
- [x] New skill trees registered; unfinished activities clearly labeled.
- [x] Terminal recognizes supported commands without arbitrary JavaScript execution.
- [x] Flamewheel works in combat with mana cost and cooldown.
- [x] Georgy introduces three towns, Toxic Jungle and seven kingdoms.
- [ ] Desktop, iPhone, Android and iPad controls remain responsive.
- [x] Save file, code and link round-trip tests pass.
- [ ] Historical game versions remain unchanged.
- [ ] README, release screenshots and version history updated.

Run existing save tests and add targeted regressions for quest rewards, alignment, command validation and mobile UI. Check actual gameplay before marking complete.

## 19. Reusable technologies

| System | Other projects |
|---|---|
| Codemark Identity Engine | Evolving emblems, profiles, credentials and milestones |
| Packet Engine | Portable settings, backups and migrations |
| Terminal Engine | Command interfaces and safe automation |
| Magic Rules Engine | Permission-controlled AI actions and workflow validation |
| Phone Interface | Modular launchers and mobile dashboards |
| Camera Engine | Screenshot generation and branded exports |
| Companion Engine | Configurable assistants, memories and goals |
| Alignment Engine | Decision tracking and contextual preferences |
| Relationship Engine | Character and relationship simulation |
| Encounter Engine | Dynamic opportunities and notifications |
| Economic Engine | Production chains and business simulations |
| World Engine | Expandable environments and structured simulations |
| Construction and Property Engine | Plot ownership, staged restoration, resource allocation and infrastructure simulation |
| Edition Framework | Multiple products sharing foundations |

AI or users propose actions; deterministic rules validate and execute. Identity grows through earned milestones; economic rewards come from real simulated output; content is data-driven and portable.

## 20. Direct instructions for Cole

Continue from current main, using a fresh development branch. Build Edition 1 only; no MMORPG infrastructure, sponsorship integration, 3D or gacha implementation yet. Preserve existing gameplay, archives and saves. Implement v0.3 in batches, starting with schema/quest state and existing-save migration, then Georgy and rewards, alignment/profile, menu unlocks and deterministic Flamewheel. Register six new skills and three magic schools; defer incomplete gameplay loops. Keep Lumen and lore connection, Jon and Alex as independent powers with potential rival/recruiter routes; do not lock either into a mandatory final boss. Add browser/mobile regressions and save tests; update docs and screenshots at release. Generated dialogue and narrative extensions are canon-draft until reviewed. Avoid unnecessary rewrites. Preserve the expanded geography (Hot Desert between Kingdoms 3 and 4; two oceans with separate 3- and 4-island chains) and plan Construction as a functional land ownership, restoration, bridge and small-boat system. Implement incrementally after the v0.3 foundation.

References: [Repository](https://github.com/Sukonik/codemark) · [Play](https://sukonik.github.io/codemark/) · [RubyPlotLab](https://sukonik.github.io/RubyPlotLab/plots/vibe-coder/#premise) · [Canon rule](https://github.com/Sukonik/RubyPlotLab/blob/main/CANON.md).

## Maintenance

Edit the Markdown directly, update the relevant numbered section and gallery when a design changes, and record material decisions in PR descriptions. Keep implemented status separate from proposed scope; review canon changes before release. Keep section numbers stable. The gallery uses editable local SVG concepts, not actual game screenshots.

### PR sequence (draft PRs, one playable location each)

Each PR is stacked on the previous one, opened as a draft, and tracked by a GitHub issue. This follows the owner's direction of one town or location per PR and takes precedence over the version table above; each PR still lands the version features listed there.

| PR | Update | New playable location |
|----|--------|-----------------------|
| 1 | Emberwell Update (v0.3) | Wayfarers' Rest camp: Georgy, JumpDrive, Terminal, Flamewheel |
| 2 | Saltby | Town 2: harbor, market, tavern, Wren's quest, first Jon trace |
| 3 | Cairn | Town 3. Shipped as v0.5 with land plots, a first Construction slice, four guilds and the court ([guide](cairn-guide.md)) |
| 4 | The Gloomwild | Toxic Jungle |
| 5 | Aldermark | Kingdom 1 |

Technical notes for PR 1: the world stays one continuous map, extended east (80x44) with its own random seed, so original terrain never shifts and old save positions stay valid. Quest rewards go through `completeQuest` (idempotent, so a reward applies once). The Terminal is an allowlist with a charset check and length cap; it never uses eval or the network. All lore here is canon-draft until Nate reviews it.
