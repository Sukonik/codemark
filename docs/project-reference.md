# CODEMARK project reference

[Back to README](../README.md)

World notes, MarkBook, AddOns, settings, how it is built, the development guide, roadmap and canon rules, moved out of the README.

## What's in the latest

- **Crest creator**: shield, division, two colours, a charge. Your hero wears your colours.
- **Emberwell Vale**: a town, wheat fields, forests, copper outcrops, a river, the wilds and an old shrine.
- **Six skills, no classes**: Melee, Woodcutting, Mining, Farming, Brewing, Commerce. Each grows by doing it.
- **The Old Brewery**: buy it and feed it grain, and it brews on its own. Hire a manager to buy grain and sell at dawn, and staff to raise your price. A daily report shows what you actually kept.
- **Deeds → crest marks**: owning land, selling ale, levelling skills, slaying slimes and finishing quests each add a mark to your crest.
- **A quest that finds you**: once you've made a name for yourself, a traveler notices your crest and points you to the shrine.
- **Lumen**: a light familiar that follows you, gives tips and lights the night.
- **Day and night**: one in-game day is 12 real minutes. Sleep in your hall to skip to morning.
- **Two Towns Update & Georgy (v0.3)**: a traveler named Georgy camps at Wayfarers' Rest after the shrine quest and hands you a JumpDrive. It unlocks Profile, Terminal, Phone and Companions, and teaches the Flamewheel spell (Z to cast). Hotkeys: Z magic, X weapon, C construction, F followers, K and I your choice, all rebindable in Menu > Controls. Light or Dark path choice, an optional Earth city of origin, and six planned skills (Smithing, Cooking, Fishing, Construction, Kinship, Romance).
- **Saltby**: follow the east road from Wayfarers' Rest to a harbor town with six buildings (market, fish market, tavern, Wayfinders' Lodge, Twin Fangs Hall, Harbor Watch), ten characters from the lore registry and three quests. See the [Saltby guide](saltby-guide.md).
- **Fishing and Cooking**: get a rod from Hamish, fish from the shore, sell the catch to Mina or cook it at the Briny Cup.
- **MarkBook** (Menu > MarkBook): everyone you talk to gets a profile with an affection meter, gifts, and look tags once Georgy upgrades your book.
- **White Magic**: Pell Marrow teaches Mend of the Tide. Pick your spell with `use <id>` in the Terminal.
- **CodeMark Royal UI**: one design system for every menu: shadcn-style tokens, Tailwind-style spacing, Base UI-style accessible behavior, in plain CSS and JS. See [Royal UI](royal-ui.md).
- **Saves labelled by day and time**: file names look like `codemark-saphir-day1-235pm-2026-12-02-1847.json`.
- **Saves you keep**: autosave in the browser, plus a link, a code or a file you can text or email to yourself. Old saves upgrade when they load.

**Controls.** Desktop: WASD or arrows to move, Space to act (Enter works too), Esc for the menu.
Phones and iPads open the touch version automatically: floating joystick, a big
action button and quick buttons. On iPad the controls are larger, set in from
the edges, and the view zooms in so the art stays readable.

**Keyboard.** WASD or arrows move, Space acts (Enter as a backup), Esc opens and closes the menu,
Z casts magic, X swings your weapon, Q opens the weapon wheel, E is Enhancements, B shows your Buffs,
C is Construction, F opens Followers, I opens the Bag, and K opens any menu you choose.
Space, Enter, Esc and the movement keys are fixed; the rest can be changed in Menu > Controls, and no key can do two jobs.

**Old saves.** v0.1 and v0.2 saves load in v0.3 with everything intact; the new
fields are filled in when you load.

## Included in v0.3: Crests and AddOn groundwork

### Crests and the Crest Box

Your **Primary Crest** is your permanent house shield: shape, division, colors and charge remain unchanged. Earned crests belong to your **Crest Box**, an always-carried collection that is not a sellable bag item. The new Crests menu separates Skill, Royal, Guild, Noble, Combat, Mage, Property and Story Crests, plus recovered legacy marks when present.

| Concept | Design |
|---|---|
| [Primary Crest and Crest Box](concepts/crest-box.svg) | [![Primary crest and crest box UI concept](concepts/crest-box.svg)](crest-box-guide.md) |

The Crest Box implementation is staged for the next Georgy/JumpDrive update: existing deeds remain intact, current skill achievements can earn crests, and future court/guild/mage rewards require their actual progression systems. No new magic is unlocked simply by collecting a badge. [Read the full crest guide and compatibility rules](crest-box-guide.md).

### Character and setting artwork

| Current 2D game | Concept design |
|---|---|
| [![Emberwell town](screenshots/v0.2/town.jpg)](screenshots/v0.2/town.jpg) | [![World map concept](concepts/world-map.svg)](concepts/world-map.svg) |
| Emberwell gameplay snapshot, v0.2 | World setting concept, not playable geography |
| [![Mara dialogue](screenshots/v0.2/mara.jpg)](screenshots/v0.2/mara.jpg) | [![Georgy and Lumen concept](concepts/georgy-lumen.svg)](concepts/georgy-lumen.svg) |
| Existing 2D NPC conversation | Georgy and Lumen symbolic concept |

[Character Encyclopedia](https://sukonik.github.io/codemark/docs/lore/characters.html) · [Character art pipeline](lore/character-art.md) · [Full concept gallery](concept-gallery.md). Future individual portraits, sprite sheets, 3D models and genuine engine snapshots have separate asset slots. Concept illustrations are not gameplay screenshots.

## The world (draft)

CODEMARK takes place after the Vibe Coder story in RubyPlotLab. The full
details are in the [world bible](lore/world.md); everything below is draft
until reviewed. Only Emberwell is playable so far.

**Three towns, three elements.** Emberwell (Fire), Saltby (Water), Cairn (Earth).

**The wilds.** The Gloomwild, a toxic jungle locals call the Rot. The Barren
Reach, a glass-dune desert between Voltgard and Yuhold.

**Two seas, seven islands.** The Turquesa Sea off Saltby (Isla Brisa, Cayo
Coral, Port Marisol) and Mare Serenum between Yuhold and Thalassor (Aquila,
Corvina, Severa, Lucenta).

**Seven kingdoms.**

| Kingdom | Known for | Red Magic | White Magic | Hidden Black Magic |
|---|---|---|---|---|
| Aldermark | The oldest kingdom: knights, crests, kinship and romance | Wind | Protection | Bloodline curses |
| Lyceria | The Arcanum: academies, trade, skills, the BlackBeast Order | Frost | Healing | Binding arts |
| Voltgard | Technology and magic, a secret society, Jon Saphir's legend | Lightning | Wards | The rebel group |
| Yuhold | Mountain forges, with the dwarves of Hammerdeep below | Magma | Construction | |
| Thalassor | Fleets, pearls and enchanted jewelry | Tide | Enchantment | |
| Shademere | A vast swamp, dark in the middle and bright at the edge | Venom | Growth | The deep-swamp community |
| Oriomark | The hidden kingdom of the first Codemarks, where Alex lives | Void | Inscription | Alex's arts |

**The people.** Explore the [**Character Encyclopedia**](https://sukonik.github.io/codemark/docs/lore/characters.html), a searchable draft registry of **280 named characters**, 14 major noble houses, 8 trade guilds and 12 combat guilds (314 total lore entries). The original 216 characters remain intact, with 64 proposed additions: independent vassals and landholders, merchants, artisans, retirees, adventurers, free stewards and three proposed Oriomark terminal instructors. Browse [the full lore table](lore/people.md), [source data](lore/characters.json) and [character artwork specifications](lore/character-art.md). The encyclopedia includes settings, kingdoms, character design notes, existing 2D screenshots and concept art, with future portrait, sprite, 3D model and snapshot slots. Only Emberwell is playable so far; all expanded lore remains draft.

**Combat guilds.** Twelve guilds, one per weapon: sword, greatsword, dual
blades, bow, staff, wand, spear, shield, axe, hammer, dagger and trident.
Eight are led by women and four by men.

**Relationships.** Kinship and romance start in Aldermark. Stewardship starts in
Lyceria: buy a property there and the BlackBeast Order invites you in. Work
with them for stewards, servants and their Black Magic, or break them and drive
them into hiding in Aldermark. Working with them is low-risk, and a gift or a trade always fixes a bad
reaction. Who notices your Black Magic status:

- **Royalty** cool a little.
- **Knights** disapprove a little; a gift or a good deed wins them back.
- **Mages** are split: the academies are wary, but some scholars trade rare knowledge to study it.
- **Guilds** mostly don't care, and merchants may even give better deals.
- **Nobles** warm up. Twelve of the fourteen noble houses are corrupt and shelter the Order. The two honest houses, Ashcombe and Brannoch, react like knights.

## Open-world story and player progression (draft)

**Story direction (developer spoilers).** Jonathan Saphir (Jon) and Alexander (Alex) are pursuing their own conflicts while the player builds a life in the world. Later story paths may allow Jon to recruit the player to defeat Alex, or Alex to recruit the player to defeat Jon. Neither outcome is automatically the end of the game. The distinctive design focus is what happens afterward in each route: altered alliances, opportunities, consequences and continued open-world life. Specific endings, political changes and post-conflict content remain to be designed. Preserve the mystery in early player-facing dialogue; the player can remain independent before choosing a route.

The main repeatable gameplay loop is **combat, collecting and crafting**, supported by exploration, trade, property and business management. The Terminal and programmable magic are distinctive progression systems, and MarkBook makes character discovery, relationships, kinship and romance a persistent personal journey. Combat is a major draw, not a mandatory class or profession. Optional AddOns extend these loops without becoming prerequisites for either story route.

## MarkBook: characters and relationships (v0.3 proposal)

MarkBook is a permanent personal journal carried in your inventory, accessible through Bag > MarkBook. Unlike the public [Character Encyclopedia](lore/people.md), the book records only unique characters you actually encounter. Georgy introduces its potential and can upgrade it when you receive the JumpDrive. The current 2D world continues unchanged; the book can display detailed, stylized 3D character renders without requiring a 3D game engine.

| Feature | Planned behavior |
|---|---|
| Character profiles | Name, portrait, occupation, setting, kingdom, known biography, discovered talents and encounter history |
| Affection | Visible 0–100% meter; meaningful interactions, quests and gifts can increase or decrease it |
| Relationships | Acquaintance, friendship, trust, kinship and romance where supported by the character's individual story |
| Personal portraits | Upload a generated image, an illustration or a snapshot you took; replace or restore the default at any time |
| Unique looks | Select a discovered outfit or appearance variant, then generate and copy comma-separated visual tags for PixAI or another external image generator |
| Privacy and saves | Relationship data travels with save packets; custom images stay in local browser storage, with separate image export/import planned |
| Art progression | Current 2D sprites, independent portrait renders, future actual 3D models and versioned in-engine snapshots |

100% affection is attainable, but does not automatically unlock romance or kinship; eligible characters have their own story requirements and relationship choices. The Primary Crest remains your house identity, the Crest Box records honors, and MarkBook records your connections to people. No automatic third-party image generation or upload is required.

### PixAI portrait and image standards

Use PixAI-compatible portrait presets as the baseline. Exact availability depends on the selected model; these are CODEMARK's recommended target sizes, not guaranteed PixAI model presets.

| Image type | Recommended generation size | Ratio |
|---|---:|---|
| Standard portrait | 848 × 1280 px | Approximately 2:3 |
| High-quality master (preferred) | 1024 × 1536 px | 2:3 |
| Full-body look | 768 × 1280 px | 3:5 |
| Avatar | 1024 × 1024 px | 1:1 |
| Character and setting | 1280 × 720 px | 16:9 |

Accept PNG, JPEG and WebP uploads up to 10 MB; preserve the aspect ratio, fit rather than forcibly crop, and optimize portrait display copies to a maximum 512 × 768 px bounding box. Prefer WebP at 85–90% quality (target 100–250 KB, not a hard guarantee); retain PNG for transparent master artwork. Use 128 × 192 px thumbnail bounds. Keep high-resolution originals separately. Custom art is personal and does not change canonical appearances or relationship progress.

**Example PixAI tags (Mara, market-day look):** `solo character, original fantasy RPG merchant, rust-red headscarf, layered merchant apron, many-pocketed belt, medieval market stall, warm daylight, stylized 3D character render, detailed clothing, portrait composition`

![Existing Mara dialogue snapshot](screenshots/v0.2/mara.jpg)

*Current 2D dialogue snapshot, not a finished MarkBook screen or 3D portrait.* See the [character artwork specification](lore/character-art.md) and [MarkBook development guide](markbook-guide.md).

**Development status:** proposed for v0.3 alongside Georgy and the Crest Box; runtime implementation and original 3D character assets are not yet complete.

## Secondary Crest and banner allegiance (planned)

A house always retains its original **Primary Crest**. When a player earns the right to bear the crest of a kingdom, noble house, guild, knightly order, or another recognized faction, they may assign it as their **Secondary Crest**. Both shields appear side by side in Profile and Crests. A single global banner selector chooses which one flies over everything the player owns or legitimately rules, including the hall, brewery, farms, shops, estates, castles and future vessels. Only one banner is active at a time; there are no per-property overrides in this design.

| Primary Crest | Secondary Crest |
|---|---|
| Permanent, player-created house identity | Optional, authorized affiliation or allegiance |
| Always available; retained in Profile and save history | Select from eligible faction crests; empty until granted |
| Default banner on all player properties | May replace the displayed banner globally, not the underlying house identity |

Switching banners does not change ownership, legal titles, reputation, guild membership, quest permissions or the Crest Box. Other people's properties are unaffected. If affiliation or permission ends, revert to the Primary Crest automatically and retain historical recognition. The original shield designer stays unchanged.

[Secondary Crest and banner implementation guide](secondary-crest-guide.md).

## AddOns: optional world expansions (planned)

**v0.3 foundation:** Menu > AddOns now has a development-branch settings panel with per-save preferences, separate soundtrack/performance controls and a data-driven catalog. Unfinished content stays inactive even when requested. The actual music gameplay and safe region/quest lifecycle remain future work.

CODEMARK AddOns are built-in, optional content packs that activate professions, guilds, NPC schedules, quests and regional features without erasing their underlying lore. Players choose their enabled AddOns per save in Settings > AddOns. Core gameplay and storyline must work with all AddOns disabled. The first pack is proposed as opt-in; soundtrack and audio settings remain independent.

| AddOn | Scope | Status |
|---|---|---|
| [01 · Bards & Music](addons/01-bards-and-music.md) | Bard skill, three musical guilds, instruments, performances, quests and optional music crests | Draft proposal |
| [02 · Followers & Household](addons/02-followers-and-household.md) | Up to four active NPC followers, reserves, recruitment, stewards and servants | First slice shipped in v0.9 (followers, kinship, romance); stewards and servants later |

### AddOn 01: Bards & Music

| Guild tradition | Home / reach | Style |
|---|---|---|
| Ska Bard Guild | Saltby, Turquesa Sea (Isla Brisa, Cayo Coral, Port Marisol), Thalassor | Ska, reggae, island rhythms, brass and tavern festivals |
| Power Metal Bard Guild | Aldermark | Power, heavy and glam metal; four knight bards (two women, two men), dramatic musical tournaments |
| Techno Bard Guild | Voltgard | Techno, house and trance; two women bard mages, enchanted instruments and rhythmic performances |

Players may learn from all three traditions. One active musical specialization at a time grants its own advanced techniques and honors; changing specialization does not erase learned songs or progress. Basic progression runs Apprentice → Performer → Guild Member → Virtuoso → Maestro.

With the AddOn disabled, its halls close, optional NPCs and quests are inactive, and acquired music progress, instruments, crests, MarkBook entries and relationships remain safely stored. Existing core musicians such as Rowan Valcrest, Dot Pennywhistle, Sonia Batista and Oona Bramble remain available when their core regions are playable. A disable request must never strand a player in an optional area or abandon required quests. Game Music is a separate audio setting, so players may enjoy the soundtrack without the profession, or perform with the soundtrack muted.

### AddOn 02: Followers & Household

The **Follower System** adds optional adventuring parties and expanded household management to CODEMARK. Recruit eligible unique characters you have met through MarkBook, assign trusted companions to your party, or appoint stewards and servants to properties. It is equally useful for fighters, collectors, crafters, merchants and landowners.

| Component | Proposed rule |
|---|---|
| Active followers | Configurable maximum of 1–4 recruited NPCs; recommended default 2 when enabled. The player and core familiar Lumen do not count toward the limit. |
| Reserve roster | Recruited NPCs not currently following travel independently or wait at an assigned safe home. |
| Stewards | Manage a specific property, farm, shop or estate according to approved tasks, wages, supplies and capacity. |
| Servants and assistants | Household helpers, guards, artisans or other staff assigned to particular duties; ordinary hired staff are distinct from BlackBeast-bound servants. |
| MarkBook | Displays recruitment eligibility, affection, loyalty, contract or relationship status, location, role, equipment and shared history. |
| Orders | Follow, stay, assist, defend, retreat, return home or dismiss; task availability depends on the NPC's abilities. |

A single NPC cannot be both an active follower and a working steward at the same time. Recruitment depends on their story, willingness and eligibility, not simply a 100% affection score. Family, romance, kinship and employment are independent relationship states. Existing NPC responsibilities remain meaningful; not every king, merchant or guild master is recruitable.

When disabled, the AddOn safely returns optional active party members, suspends expanded assignments and bonuses, and retains recruitment history, equipment, relationships and earned crests. Lumen, core quests and existing brewery management remain functional. No follower is necessary to finish the main storyline. Lowering the cap requires selecting who remains active and safely returning the others to their assigned location.

The optional Household section expands existing Lyceria stewardship and BlackBeast Order lore, with free hiring and a distinct dark-magic story path. Existing workers are not deleted or duplicated when enabling or disabling the AddOn.

[Full Followers & Household design](addons/02-followers-and-household.md) · [MarkBook](markbook-guide.md) · [Secondary Crest](secondary-crest-guide.md).

[AddOn framework and save rules](addons/README.md) · [Bards & Music full design](addons/01-bards-and-music.md) · [Draft AddOn registry](addons/registry.json).

Future concept: **CODEMARK AddOn Studio**, a data-driven authoring tool for RubyPlotLab/CODEMARK contributors. No third-party code installation, live runtime loading or paid expansion system is implied by this proposal.

## Bards: music files (WAV, MP3 and OGG)

The soundtrack and the Bard duets are generated in your browser, so the game needs no audio files to run. If you ever want to give CODEMARK recorded music (for example a Ska Bard Guild track), this is how the three formats compare.

| Format | What it is | Use it for | Notes |
|---|---|---|---|
| **MP3** | Compressed, plays on every phone, tablet and browser | **Our default.** Send MP3 at 192 to 320 kbps, or ship it at about 128 to 160 kbps | Works everywhere, including older iPhones and iPads. Adds a tiny gap at the start and end, so loops need to be trimmed on a beat |
| **WAV** | Uncompressed, lossless, very large | The original recording, and the best choice for **seamless loops** | Too big to ship in a web game. We convert it to MP3 before it goes in the game |
| **OGG (Vorbis)** | An open compressed format, a bit better sound than MP3 at the same size | An optional extra for desktop players | Loops cleanly with no gap, but some older Apple devices cannot play it, so it would always sit beside an MP3, never replace it |

**Short version:** send MP3 unless you want a track to loop perfectly, in which case send the WAV (stereo, 44.1 or 48 kHz) and we make the MP3 from it. You never have to deal with OGG. Real audio files are not built yet; a `file` key on a track in `data/music.json` is where they will plug in. The regional sound directions (Emberwell acoustic fantasy, Saltby coastal acoustic, Cairn Nordic folk, Turquesa Sea ska and reggae, Aldermark symphonic power metal, Voltgard trance and house, Oriomark dark ambient) are listed in the game under Menu > Hero > Music, and are draft until Nate reviews them.

## Followers

Followers are optional NPC companions (AddOn 02: Followers & Household, on by default). Menu > People > Followers.

| Follower | Role | Bond perk |
|---|---|---|
| Tova Grimsdottir | Axe fighter | Red Axe Bond: +1 damage with axes |
| Kaia Marlowe | Dual-blade fighter, strikes twice | Twin Fangs Bond: +5% double-strike chance |
| Orrin Slate | Construction advice | Stonebound Bond: building materials cost 5% less |
| Ines Calloway | Travel advice | Wayfinder Bond: points you to the nearest unopened chest |

- **Joining.** Meet them and press Join Party when the card says they are ready (it tells you why if not). Up to four can follow you. Send to Property parks one at a home or business.
- **They never die.** Fighters hit for a random range with crits (flat 2 damage is gone), and bonds add a little.
- **Kinship and romance.** Give a silver necklace for kinship (10 to 100 days of bond) and a gold ring for romance (from day 20). Gifts can speed days up but real days are never changed.
- **Talking.** Each follower has 8 lines of their own from the day they join, 4 more with kinship, and 6 more with romance (18 in all). After 3 days travelling together, a few extra lines unlock (2 for everyone, 1 more for kinship, 1 more for romance). Every line is said once before any repeat.
- **At sea.** Followers ride in the boat with you.
- **Follower settings (v0.10.3).** At the top of Menu > People > Followers: **how far behind you** they walk (Snug, Medium or Far) and **how much they talk** (Often, When spoken to, or Not at all). Each follower card has a Talk button for the "spoken to" mode.

## Settings

Menu > System has three pages (saving has its own group, Menu > Save):

| Page | What it does |
|---|---|
| **Settings** | Performance switches saved per device: **RAM saver** (smaller, softer picture, less memory) and **Battery saver** (30 frames per second, no night glow) |
| **Controls** | Rebind keys and touch layout. Space, Enter, Esc and the movement keys are fixed |
| **AddOns** | Per-save optional content packs (Bards & Music, Followers & Household) and the separate soundtrack on or off switch |

Saving and sharing (link, code or file) live under Menu > Save. Lumen's lamp has its own page (Menu > Hero > Lamp): on and off, modes, a Soft or Simple light style, and Reset the light. Music has its own page (Menu > Hero > Music) plus the pad beside the clock; Lumen's lamp is on and off with L or the bulb on that pad.

## Boat button

Stand next to open water and a **Boat** button appears in the top bar (on phones it sits on its own row under the music pad, and in the quick menu). It opens the shore menu: Fish, Set sail, and pick which boat you own to use. While you sail it becomes "Land the boat". Building boats still happens at a pier's boatyard.

## Terminal and Phone

Once Georgy gives you the JumpDrive, two buttons appear in the top bar next to Save: **Terminal** and **Phone**. The Phone also has a Terminal app, so you can reach it from either place. On a phone-sized screen (640px or less) Save, Phone and Terminal fold into the Menu button's quick list instead, and the full menu is its last row. Both live in Menu > JumpDrive, and K can open the Terminal if you bound it in Controls. Terminal commands are still an allowlist with no network and no `eval`.

## Planned release sequence

The [playable versions page](https://sukonik.github.io/codemark/versions/) records shipped archives only (v0.1 to v0.39.8). The table below is the development roadmap. v0.3 shipped as *Two Towns Update & Georgy* with Saltby included; the MarkBook and secondary heraldry groundwork from its original scope move to later versions. One draft PR per version, with smaller commits inside it; build and review in order, then rebase/update later branches before implementation. Do not freeze or publish a version until its acceptance gates pass.

| Version | Working title | Proposed scope | Draft PR |
|---|---|---|---|
| v0.3 | The JumpDrive Awakening | Georgy, JumpDrive, Flamewheel, Lumen reveal, Crest Box, MarkBook and secondary heraldry groundwork, AddOn preferences | [#1](https://github.com/Sukonik/codemark/pull/1) |
| v0.4 | The Earth Relic | Camera, gallery, profile sharing, portable Packets and MarkBook art controls | [#3](https://github.com/Sukonik/codemark/pull/3) |
| v0.5 | The Art of Living | Crafting, collecting, smithing, cooking, fishing, construction and property economy | [#4](https://github.com/Sukonik/codemark/pull/4) |
| v0.6 | Bonds and Magic | Kinship, romance, affection, Terminal/magic expansion, first optional follower slice | [#5](https://github.com/Sukonik/codemark/pull/5) |
| v0.7 | Arms & Smiths | Wider towns with space between NPCs, close-range first meetings, twelve guild weapons, blacksmiths in every town from Saltby on, combat guild leaders bearing their weapons ([plan](plans/v0.7-arms-and-smiths.md)) | [#21](https://github.com/Sukonik/codemark/pull/21) |
| v0.8 | Mobs 1 & Weapons 3 | Four weapon tiers with unique buffs, chests, enemy drops, buzzstones and Enhancements, Buffs, the weapon wheel, armor and jewelry, the Troll and Orange Slimes, +10 health per guild, RAM and battery savers, one-job-per-key controls ([guide](mobs-weapons-guide.md), [plan](plans/v0.8-mobs-1-weapons-3.md)) | [#22](https://github.com/Sukonik/codemark/pull/22) |
| v0.9 | Followers, Companions and Menus | Four followers with kinship and romance, a cleaner two-level menu on CodeMark Royal UI with one-tap Save and Load, the guild Armory, stronger super weapons | [#23](https://github.com/Sukonik/codemark/pull/23) |
| v0.10 | Secret Treasure, Bards, Music, Islands and Boats | Purple secret boxes (1 to 2 per region) with secret weapons, the Ska Bard Guild and a playable music stage, the Turquesa Sea's three islands, build and sail a small boat | Built: [v0.10 guide](v0.10-guide.md), [plan](plans/v0.10-treasure-bards-islands-boats.md) |
| v0.11, v0.11.1 (sprites), v0.11.2, v0.11.3 (Studio sprites), v0.11.4 | The Gloomwild: the Toxic Jungle and Mobs 2 (one slice per release) | The Gloomwild, poison and spore hazards, six new mobs and a boss, buzzstone mining, a jungle road and a sea road to the first kingdom's gateway | Plan: [v0.11 plan](plans/v0.11-toxic-jungle-mobs-2.md) |
| v0.12 to v0.12.5 | Kingdom 1: Aldermark (one slice per release) | The gate opens (crest registration), the Marches and Fort Dunmore, the Alder Archive and crest law, the capital and land, knighthood, kinship and romance, houses and curses | Plan: [v0.12 plan](plans/v0.12-kingdom-1-aldermark.md) |
| v0.12.6 to v0.12.7 | Paper Design Update: mobs, animals, people, farms and agriculture, horses and followers (v0.12.6 and v0.12.7 BUILT; v0.12.6.1 to v0.12.6.3 were folded into v0.12.7) | New v6 designs for stand-in mobs, farm and wild animals, ranch and farmland zones, a crop system, rideable and followable horses, more followers | Plan: [v0.12.6 plan](plans/v0.12.6-paper-design.md) |
| v0.13 to v0.13.3 | Hearth and Anvil, and the trade economy (v0.13 BUILT; later slices PLAN) | Cooking at a hearth, smithing at an anvil, then a second business, servants and stewards, thanes and followers | Plan: [v0.13 plan](plans/v0.13-crafts-and-trade.md) |
| v0.14 to v0.14.3 | Kingdom 2: Lyceria and the Orchard Road (PLAN) | A peaceful orchard and vineyard road, then the mercantile Arcanum | Plan: [v0.14 plan](plans/v0.14-second-region.md) |
| v0.20 to v0.20.4 | The BlackBeast Order (v0.20.0, v0.20.1 (Business Menu), v0.20.2 (Black Magic) and v0.20.3 (Quests, Status, Enemy Bases) BUILT; combat guilds v0.20.3.1, story and followers v0.20.3.2 and Break the Order v0.20.4 are PLAN) | The Order's letter and hall in Lyceria, bound stewards and servants, Black Magic tiers, and the quest to break them | Plan: [v0.20 plan](plans/v0.20-blackbeast-order.md), [v0.20.3 plan](plans/v0.20.3-bases.md) |
| v0.23 to v0.23.5 | Kingdom 3: Voltgard (v0.23 to v0.23.5 BUILT, later slices PLAN) | The bright city of lightning and wards, the Ward Gate, and the rebels' back quarter; then the secret society, the Kessler mansion, Spark Wands guild and purification quests | Plan: [v0.23 plan](plans/v0.23-kingdom-3-voltgard.md) |
| v0.24 to v0.24.9 | The Barren Reach, the Hot Desert (v0.24 to v0.24.5 BUILT, later slices PLAN) | Heat and water, the great oasis, More Trees and Plants, caravans, glassblowing, the Dune Riders, Darius Kane's exile and the road to Yuhold | Plan: [v0.24 plan](plans/v0.24-barren-reach.md) |
| v1.0 | The Frontier | Cairn, gear, frontier progression and polish | [#7](https://github.com/Sukonik/codemark/pull/7) |
| v1.1 | The Seven Kingdoms | Polished introductory campaign and kingdom expansion foundation; two-route aftermath design remains long-term | [#9](https://github.com/Sukonik/codemark/pull/9) |

The full campaign, optional AddOns and post-conflict world consequences can continue beyond v1.0. The version sequence does not promise all seven kingdoms or both completed endings at v1.0.

## Idea: sponsored houses (draft)

A future mode where real businesses pay to found their house in the game: their
crest on a building, a storefront players can trade with, or a short questline.
It fits how CODEMARK is built, because a business is already just data (a
building, a crest, an NPC, a shop). Ground rules to work out before it ships:
sponsored places are clearly labeled, they follow the world's art style, and
they never sell anything for real money inside the game.

## How it's built

Static files, no build step. Phaser 3 for the world, plain ES modules for everything else.

```
index.html, m/index.html  desktop and phone entry points
css/                      interface styling (style.css, mobile.css)
js/main.js                loads data, shows the title, starts the world
js/state.js               state and rules: skills, economy, time, deeds, quests, saves
js/world.js               the Phaser scene: map, movement, gathering, combat, light
js/ui.js                  title, crest creator, HUD, dialog, menus, shops
js/crest.js               crest data → SVG
js/textures.js            all sprites drawn in code (swap for real art later)
js/version.js             which version this build is
data/*.json               the content: map, skills, items, businesses, crest parts, deeds, quests, NPCs
versions/                 frozen, playable copy of every release, plus the versions page
docs/                     logo, header and screenshots
tools/                    map generator, version snapshot script, old-save test
```

**Content lives in `data/`, not in code.** To add an item, a deed, an NPC
line, a shop offer or a quest, edit JSON.

Run it locally:

```bash
python3 -m http.server 8000   # open http://localhost:8000
```

### Releasing a new version

1. Set the new number and name in `js/version.js`.
2. Run `node tools/test_saves.mjs` so old saves still load.
3. Freeze it: `python3 tools/snapshot_version.py v0.3 --name "Smithing"`.
4. Fill in `versions/versions.json`, add screenshots under `docs/screenshots/v0.3/`, and add a row to the table above.
5. Commit and push, then put the commit link in the table. GitHub Pages publishes it. Tagging the commit (`git tag v0.3 && git push --tags`) is optional.

## Sprite Studio

**[v6 Royal Anime Storybook](https://sukonik.github.io/codemark/sprite-studio/versions/v6/)** preserves the v5 roster and adds refined smooth anime cutouts, life stages, species filters, collectible PNG cards and a separate draft collection for Eldertree, Runestone, Tigrin, Houndwatch and Maskwood. [Developer guide](sprite-studio-guide.md#v6-royal-anime-storybook).

**[v5 Royal Storybook Studio](https://sukonik.github.io/codemark/sprite-studio/versions/v5/)** unifies the intended v3.2 and v4.1 visual refinements with the 284-NPC roster. Smooth 2D cutouts, optional cardstock borders, collectible cards, high-resolution exports and exact roster preset JSON. [Part 5: Storybook references](design-resource-library.md#part-5--smooth-2d-cutouts-storybook-scenes-and-puppet-rigs-studio-v5).

[**Open CODEMARK Sprite Studio**](https://sukonik.github.io/codemark/sprite-studio/) · [Studio versions](https://sukonik.github.io/codemark/sprite-studio/versions/) · [Developer guide](sprite-studio-guide.md)

Generate original anime-inspired heroes and creatures, preview animations, save named recipes and copy reproducible Phaser code. **v3 Sprite Generation Category** adds layered character customization, 10 NPC presets and dedicated mob families while preserving v2 Royal Asset Workshop (122 designs across 15 collections) including slimes, NPCs, weapons, lighting, structures, buildings, nature, biome/water tiles, containers, magic and items. v1 and v2 remain available in the Studio version archive. Standalone visual authoring tool; no game save or archived release changes. **[v3.1 Character Atelier](https://sukonik.github.io/codemark/sprite-studio/versions/v3.1/)** and **[v4 Royal Bestiary](https://sukonik.github.io/codemark/sprite-studio/versions/v4/)** introduce native pixel artwork, strict design preset JSON, variable animation sheets, layered NPC art and creature anatomy. Classic v3 stays available. [Implementation guide](sprite-studio-guide.md#v31-character-atelier-and-v4-royal-bestiary).

## Design & Development Resource Library

[**Browse the resource library (Parts 1–5)**](design-resource-library.md) · [UI and HUD](design-resource-library.md#ui-ux-and-game-engine) · [Lighting and Lumen](design-resource-library.md#lighting-shadows-and-lumen) · [Characters, assets and maps](design-resource-library.md#part-2--characters-sprites-inventory-and-world-generation) · [Sprite generation](design-resource-library.md#part-3--sprite-generation-category-and-production-pipeline) · [v4 monster and boss resources](design-resource-library.md#part-4--monster-mob-and-boss-generation-studio-v4-candidates)

A living collection of free/open-source libraries, asset directories, paid design references and experiments for optional refinement releases such as v0.11.1, v0.11.2, v0.11.3, and future v0.12.1 to v0.12.6. Review UI, UX, characters, mobs, animation, lighting, environments and performance in increments when useful, without displacing existing content milestones. Preserve the flatter, readable Royal UI and Phaser-based architecture.

Part 1 includes HUD/menu inspiration, Phaser, medieval asset directories and raycasting/visibility techniques. **PIXI Lights and Shadows** is a priority evaluation reference; **Illuminated** is another owner favorite for Lumen's LED-like light. Resources are not approved dependencies or assets: verify compatibility, licensing and performance before adoption. Part 2 catalogs character generators, sprites, procedural maps, dungeons, cities, biomes, equipment and regional art. Priority references include Tiny Swords (supplied pack inventoried; redistribution restricted), Anokolisa Pixel Crawler, SpriteCook and Three.js Procedural Dungeon. The OpenGameArt catalog is flagged for dedicated future parsing. More links will be added to the same library.

## Development Guide

**Edition 1: The Emberwell Chronicles** is our living design and implementation handoff for Cole and contributors. All 20 sections cover the six editions, Georgy, JumpDrive, Terminal Magic, land ownership and Construction, the Hot Desert, two oceans and seven offshore islands, browser support, portable saves and acceptance criteria. The guide includes developer spoilers and canon-draft proposals and can be edited or expanded as needed.

[**Read the full development guide (20 sections)**](edition-1-development.md) · [**Browse the concept gallery**](concept-gallery.md)

| Editions | JumpDrive | World progression | Construction |
|---|---|---|---|
| [![Six editions](concepts/editions.svg)](concept-gallery.md#editions) | [![JumpDrive](concepts/jumpdrive.svg)](concept-gallery.md#jumpdrive) | [![World map](concepts/world-map.svg)](concept-gallery.md#world-map) | [![Construction](concepts/construction.svg)](concept-gallery.md#construction-and-exploration) |

Concept illustrations are proposed designs, not current gameplay screenshots. The existing roadmap below is retained for context; see the development guide for proposed release sequencing.

## Roadmap

**MarkBook track:** v0.29.3 Royal Style switch and MarkBook story beats, then v0.29.4 The Enhanced MarkBook (portraits, local image storage, gallery, `.markbook` backup). Plan and acceptance checklist: [docs/plans/v0.29.4-enhanced-markbook.md](plans/v0.29.4-enhanced-markbook.md). What is left, in order, with the release and PR plan: [docs/plans/remaining-roadmap.md](plans/remaining-roadmap.md). Endgame discussion (credits, Victory Crest, Mythic rewards, Jade Sea, Kingdom 8, the repeatable variant endgame): [docs/plans/endgame-age-of-legacy.md](plans/endgame-age-of-legacy.md). Later: The Living Archive (journals, atlas, bestiary, heraldry, properties, house history). The world belongs to CodeMark; the MarkBook belongs to the player.

Next releases (plan, see [the v0.21 path](plans/v0.21-path.md)): v0.21.5 Read It Your Way and a Better Terminal, v0.21.6 Lyceria Guilds, v0.21.7 The Three Brothers, v0.22 and v0.22.1 the two Lyceria beastfolk towns, then Kingdom 3.

**Kingdom 9 (planned, DRAFT):** the Platinum Society, sixteen personalities on a Taiwan-inspired island of prestige and paradise, v0.40.0 to v0.40.12. Plan: [docs/plans/kingdom-9-platinum-society.md](plans/kingdom-9-platinum-society.md). Later in Kingdom 9: [The Heraldic Accord](plans/kingdom-9-heraldic-accord.md) (alliances, family crests, the Nine Kingdoms Covenant, Grand House). Kingdom 8 continues first: [docs/plans/lands-of-prosperity.md](plans/lands-of-prosperity.md).

1. **More slice**: smithing, cooking, a second business, NPC hiring, a second region.
2. **Better story**: more quests built from the RubyPlotLab lore.
3. **Real art**: sprite sheets in place of the drawn textures.
4. **Shared systems**: state, crests and saves as a library other games can use.
5. **3D**: rebuild the client in Godot, keeping the same `data/` files and saves.
6. **Online**: a server that validates actions, with saves as the bridge from single-player.

## Canon


Following RubyPlotLab's rule, AI-written lore is **draft** until reviewed. Only
reviewed material becomes canon.

## License

CODEMARK is under the Mozilla Public License 2.0 (see `LICENSE`). Phaser in `lib/` is MIT licensed by Phaser Studio.


## Icon art references
Inspiration for cleaner symbols (nothing is copied): [awesome-icons](https://github.com/awelist/awesome-icons), [Flaticon](https://www.flaticon.com/), [Figma community icons](https://www.figma.com/community/icons?resource_type=files), [Lineicons](https://github.com/LineiconsHQ/Lineicons).

