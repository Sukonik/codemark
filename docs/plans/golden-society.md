# The Golden Society (DRAFT, proposed characters)

Socialites and High Society: 16 original characters across Kingdoms 1 to 6, each with a fortune, a business and a furnished estate. Wealth, influence, affection, legacy.
Data: `data/golden_society.json`. Portraits: `docs/art/golden-society/index.html` (Royal Anime reference busts, drawn in code, one SVG each). Lore stays DRAFT until Nate reviews it.

## Rules (from the handoff)

- Recruiting a member grants the deed to her furnished, habitable estate. No romance needed, no repairs, no Construction AddOn.
- Each estate earns daily gold from NPC customers, even while the member travels or lives elsewhere. A morning commerce report credits it.
- Rest, sleep, assign followers, visit the shop, business ledger, change banner. Estates list in the property directory.
- Normal friendship, Kinship (day 10, 10% morning EXP, Silver Kin Necklace 40 gold) and Romance (day 20, 20% morning EXP, Gold Union Ring 100 gold). One spouse at a time still applies.
- Active party stays at four followers. Gina Castellan and Gala Goldshield can fight.
- Followers are never locked behind quests. Recruitment is normal follower recruitment.
- Crests: Golden Society Crest (first member and first estate), Golden Sovereign Crest (all 16 and all 16 estates).
- All income is subject to balancing against the existing economy. Total 670 to 1,100 gold a day when all 16 are owned.

## Roster

| Member | Profession | K | Gold/day | Estate |
|---|---|---|---|---|
| Gia Rosavelle | Luxury fashion and jewelry | 3 | 40-65 | Rosegold Manor |
| Bella Kingsley | Music and entertainment | 6 | 75-110 | Golden Crown Palace |
| Jenna Larkwood | Theatre and entertainment | 2 | 25-45 | Larkwood Estate |
| Rena Hartwell | Theatre and hospitality | 2 | 35-55 | Hartwell Grand Inn |
| Cora Kestrel | Collectibles and merchandise | 1 | 25-45 | Kestrel House |
| Mya Thalia Storm | Music and performance | 6 | 50-80 | Stormhall Mansion |
| Vera Highgarden | Music and enchanted fashion | 2 | 30-50 | Moonflower Villa |
| Stella Highgarden | Beauty and accessories | 2 | 20-40 | Starflower House |
| Gina Castellan | Combat equipment and training | 4 | 35-60 | Ironheart Keep |
| Priya Chandara | Luxury textiles and perfumes | 5 | 50-85 | Chandara Silk Palace |
| Kira Kingswell | Luxury fashion empire | 3 | 80-120 | Kingswell Grand Estate |
| Klea Kingswell | Fitness and wellness | 3 | 40-65 | Golden Strength Manor |
| Kora Kingswell | Herbal wellness and luxury food | 3 | 40-70 | Emerald Sanctuary |
| Madi Bellrose | Music and cosmetics | 1 | 25-50 | Bellrose Villa |
| Gala Goldshield | Fine armor and equestrian goods | 4 | 45-75 | Sunshield Citadel |
| Dara Lyravale | Music and international fashion | 6 | 55-85 | Azure Rhythm Estate |

Per kingdom: K1 50-95, K2 110-190, K3 200-320, K4 80-135, K5 50-85, K6 180-275.
Groups: the Golden Voices (Bella, Mya, Madi, Dara), the Kingswell sisters (Kira tallest curves, Klea tallest, Kora shortest), the Highgarden sisters (Vera bohemian, Stella contemporary), the Iron Roses (Gina muscular, Gala lean and statuesque; never the same body model).

## Art rules

Distinct faces, hair, eyes, complexion, body type and relative height for every member. Family resemblance for sisters. Original fantasy wardrobes. Transparent backgrounds for game assets. Asset package per member: Royal Anime and Royal Papercraft portraits, ~80px overworld sprite, follower animations (idle, walk, rest, dance), estate exterior and interiors, deed icon, business emblem, MarkBook profile, design sheet. Combat animations for Gina and Gala. The reference busts here are quick stand-ins, not final art. Looks are art-direction targets, not measurements. Check likeness and publicity rights before any commercial release.

## Kingdom 7 politics

Alex has barred the Golden Society from Kingdom 7: their fortunes and popularity challenge his authority. Some like him anyway. Politics shape dialogue, quests and reactions, never recruitment, Kinship or Romance.
Kira admires Alex, dislikes Jon. Klea likes Alex, distrusts Jon. Kora finds Alex intriguing, dislikes Jon. Vera, Stella and Jenna are friendly with Jon. Bella opposes the ban. The rest are neutral until quests develop them.
Outcomes: Alex wins, ban stays unless negotiated. Jon wins, restrictions may lift. Peace treaty, commercial freedoms join the settlement. Sovereign ending, the player decides. Alex in Kingdom 5, the Kingswells get unique lines about his new home. Alex banished, they are disappointed but stay recruitable.

## Build order (each its own release, manager-update pattern)

1. Roster, data and Royal Anime reference portraits (v0.37.2, this release).
1b. In-game presence (v0.37.3): all 16 stand in their kingdoms as proposed NPCs with Royal Papercraft v9 custom costumes.
2. Estate engine: deed, property directory, daily income and commerce report, ledger, sleep and rest, assign followers (one estate as the pilot).
3. Kingdom 1 and 2 members and estates (Cora, Madi, Jenna, Rena, Vera, Stella).
4. Kingdom 3 (Gia, Kira, Klea, Kora), then Kingdom 4 (Gina, Gala, combat), Kingdom 5 (Priya), Kingdom 6 (Bella, Mya, Dara).
5. MarkBook profiles, crests, Kinship and Romance lines, Kingdom 7 reactions.
6. Golden Voices tie into the music update (their themes), see the next release.

## Built: Kingdom 7 reactions (v0.38.13, DRAFT)
All 16 members say one line, once, about how the lair ended (Alex won, Jon won, treaty, reconciliation, Alex as follower, banished, sentenced). Stances: Kira, Klea and Kora admire Alex; Vera, Stella and Jenna are friendly with Jon; Bella opposes the ban; the rest are neutral. The Kingswells get unique lines when Alex lives at Tidegate Haven. Politics shape lines only. Data `k7story.golden`; code `k7Golden` in `js/k7story.js`. Still to come: estate buildings and interiors, MarkBook profiles, Kinship and Romance extras.

## Built: Estates on the street (v0.38.14, DRAFT)
Each of the 16 estates is now a real building in its member's home town, in its own European country style (painted in `js/estates.js`): Cora England (Tudor), Madi France (chateau), Jenna Germany (half-timbered), Rena Austria (Tyrolean inn), Vera Italy (villa), Stella Netherlands (canal house), Gia Spain (hacienda), Kira Czechia (baroque), Klea Greece (domes), Kora Ireland (thatch), Gina Poland (brick gothic), Gala Croatia (Dalmatian), Priya Portugal (azulejo), Bella Hungary (secession), Mya Switzerland (chalet), Dara Malta (limestone balconies). Their doors open the Estates page once you own the deed. Four vacant family homes (Belgium in Kingsreach, Cyprus in Voltgard, Albania in Yuhold, Montenegro in Tirtana) can be inherited when your bond with any member is at its top (romance, kinship or full affection): they say an uncle, grandparent or aunt left it. Built by `tools/build_golden_estates.py`; run it after `build_properties.py`. Still to come: interiors, MarkBook profiles, Kinship and Romance extras.

## Built: Estate interiors and the Property page (v0.38.15, DRAFT)
All 20 homes (16 estates, 4 family homes) have a walk-in interior. Walk up to the front door: Enter Home, Sleep until morning, Rest an hour, or the Estates page. Inside, the same front door leads back out. Each room is painted in its exterior's colours and style (Tudor timber and wood floors, Portuguese azulejo tiles, Greek white and blue, Polish brick, and so on). Every home has a bedroom with a bed (sleep or rest), a parlor with a hearth (a free warm-up and heal once a day), a front hall with a drawer (a few coins, once) and a themed room with notes: a curio room, a song room, a theatre, a comedy room, a sewing loft, a showroom, a training room, a herb kitchen, a sparring hall, a tack room, a silk loom room, a recording chamber, a dance floor, a pavilion, and four family attics. Menu > Property (hotkey 9) lists every home, plot, castle and estate you own and what each earns each morning. Built by `tools/build_estate_interiors.py` (run after `build_golden_estates.py`); art in `js/interior.js`.

## Built: Living Estates, first slice (v0.38.16, DRAFT)
Followers can now live at the 20 homes with interiors. Menu > Property (key 9) shows each home's residents with inside and outside counts (Golden estate 10 inside and 5 outside; family home 5 and 3), lets you invite followers from the party or from other properties to live inside or outside, move them, or bring them back into the party. Residents never count toward the party of four. Inside residents follow a simple day: bedroom at night, parlor at breakfast, lunch and evening, the themed room by day. Talk to a resident for a greeting that fits the hour, and rejoin from there too. Outside residents wait at the front door. State `S.household.where`; code `js/household.js` and `residentSlot` in `js/state.js`. Next in the household roadmap: NPC activities, weapon displays and collections, bonds, furniture, occupations, cultural activities, events. The plan from the user's brief lives in this file's history; every line is DRAFT.

## Built: Household Life and the Estates dropdown (v0.38.18, DRAFT)
Residents living inside a home now have activities that follow the hour: sleeping at night (lying down, with a floating z), breakfast, lunch and sitting by the fire in the parlor, reading in the front hall, and a themed activity in the estate's special room (playing music, stitching, training, weaving, tending the curios and so on). A small symbol floats up now and then, the first resident greets you with "Welcome home!" when you step in, and talking to them mentions what they are doing. Menu > Business > Estates now has a dropdown listing all 16 estates (owned or not, with a preview of the ones not yet yours) so each is one pick away. Code: `residentActivity` in `js/household.js`; `estateList` in `js/state.js`. Next: weapon displays and personal collections, bonds, furniture, occupations, cultural activities, events.

## Built: Romance arcs and Signature Rings (v0.38.21, DRAFT)
Each of the 16 members has a romance quest (it starts once you seal romance with her): she tells a small personal story, you find a keepsake at a hidden cache in her kingdom, you bring it back, and she gives you her signature ring. Every ring gives +21 health and a perk of its own. Rena: Hearthstone (2x health regen, 10 percent better drops). Bella: Crown-Note (the Red Magic spell Vocal Blast, damage and stun). Gia: Rosegold Signet (3x coin from chests and drops). Vera: Moonflower Band (spells cost half the mana). Kira: Kingswell Seal (all estates pay 2x). Priya: Envoy Ring (send her to any kingdom to raise your standing, back in 2 days). Cora: Curator's Ring (a weekly Epic or better weapon, +6 strength). Stella: Starflower Ring (a new piece of clothing each morning). Gala: Sunshield Band (a weekly piece of armor, +5 defense). Gina: Ironheart Band (+8 defense, weak and common monsters leave you alone). Kora: Emerald Signet (an elemental familiar: fire, lightning or ice, on or off). Klea: +18 percent speed. Jenna: +60 percent light. Madi: luck and drops. Dara: one extra when gathering. Mya: +4 damage and +6 defense. Menu > People > Rings lists them all with their controls. Data in `ringperks.json`, `gear.json`, `followers.json`, `world.json` (caches); builder `tools/build_golden_rings.py`; code `ringDawn` and perk helpers in `js/state.js`, `js/elemental.js`.

## Built: Furnish and Display (v0.38.22, DRAFT)
Each of the 20 homes has decor spots, six weapon mounts and six memory frames. Menu > Property > (a home) > Furnish and display: buy furniture, decorations, plants and lighting with gold (24 items, selling one back returns half) and place them in the spots of any room; hang up to six of your own weapons on the wall (a displayed weapon stays yours, is never moved or copied and hangs in one place at a time); and fill the Hall of Memories with portraits of people you know, crests you earned and your house crest. Each home shows Comfort (from furniture) and Prestige (from what is on show). Residents living inside now stroll around their spot, and each can be given an activity of their own (sit, read, cook, train, nap) or follow the hour. Followers can still be called back from Menu > People > Followers, or with Rejoin party on the Property page. Data `furniture.json`; state `S.household.decor/weapons/memories/activity/ver`; code in `js/interior.js` and the furniture functions in `js/state.js`. Still to come: kinship and romance activities, occupations, cultural estate activities, household events.

## Built: Household Bonds (v0.38.23, DRAFT)
Talk to a follower living at one of your homes and pick Spend time together: have breakfast, cook, relax by the hearth, read, train (fighters), celebrate (50 gold), walk the garden (outside residents), and for romance only, dance and watch the sunset. Each adds affection to the existing kinship and romance meter (no new meter), a little skill experience (cooking, music, melee, stewardship, plus Kinship or Romance experience once bonded), and the hearth heals a little. Friends without a bond can do the easy ones. Each activity once a day per person, three a day at most. Data `bonds.json`; code `bondOptions` and `bondDo` in `js/state.js`, the menu in `js/household.js`.

## Built: Household Occupations (v0.38.24, DRAFT)
People living at your homes can hold a job (Property > Residents > Job): steward (an estate pays 10 percent more), cook (turns up to 2 grain from your pack into bread), gardener (waters every bed), guard (repairs damaged buildings), librarian (a little Stewardship experience), bard (everyone at the home grows a little fonder of you), stable keeper (feeds your horse and grows the bond) and housekeeper (+8 Comfort). One person per job per home, one job per person, and suitability checks (guards are fighters, stewards are advisers, bards are performers). Every output reuses what the game already has, so a job never creates new resources from nothing. A Household report in the Log lists what was done each morning. Merchants and blacksmiths come later. Data `occupations.json`; code `jobSet`, `occDawn` in `js/state.js`.

## Built: Cultural Estate Activities (v0.38.25, DRAFT)
Every one of the 20 homes has one distinctive thing to do in its themed room, once a day: appraise a curio (Cora), write a verse (Madi), rehearse a scene (Jenna), tell a joke at comedy night (Rena), sew a moon-stitch (Vera), try on accessories (Stella), browse the showroom (Gia), sketch a design (Kira), work out (Klea), brew herbal tea (Kora), spar on the mat (Gina), oil the tack (Gala), weave at the loom (Priya), record a take (Bella), dance until you drop (Mya), play the lyre by the sea (Dara), and the four family homes' own quiet things. Each gives a little skill experience (some also heal), and the first time a keepsake that can hang in the Hall of Memories. Data `culture.json`; builder `tools/build_culture.py` (keepsake items) and `build_estate_interiors.py` (the feature); code `cultureDo` in `js/state.js`.

## Built: Household Events (v0.38.26, DRAFT)
Every few days, when someone lives at one of your homes, something small is set up there: a welcome home, a special dinner, a merchant's visit, a Golden Society gathering (two or more estates), a musical evening (a performer lives there), a friendly duel (a fighter), an anniversary (a romance), an unexpected gift, or a personal request (three grain). The morning Log and the Property page say where, and it waits until you walk in: a short scene and a small reward (healing, affection, experience, a food item, a little gold). Only one waits at a time and it expires after six days. Data `hevents.json`; code `eventDawn`, `pendingEvent`, `eventFinish` in `js/state.js` and `playEvent` in `js/interior.js`. Not yet built: the victory celebration after a boss, and boss trophies on the memory wall.

## Built: Trophies and Victory Celebrations (v0.38.27, DRAFT)
Beat a boss and, the next morning, the household throws a victory celebration at the first of your homes with someone living there (it jumps the queue of household events): a scene, a feast, healing, affection, a little Stewardship experience and food. Every boss you have beaten also becomes a trophy you can hang in the Hall of Memories (Property > Furnish and display > Hall of Memories). Old saves start from the bosses they already beat, so nothing is celebrated twice. Urulok's trophy is a plain gold cup: his art stays his own.

## Built: Golden Bonds (v0.38.28, DRAFT)
A deeper tier of lines for all 16 members: three more kinship lines after 40 days of kinship and three more romance lines after 60 days of romance (96 new lines, data `golden_bonds.json`, joined to the existing talk pool). When two group-mates (the Kingswell sisters, the Highgarden sisters, the Golden Voices, the Iron Roses) live in the same home, you sometimes overhear a short exchange when you talk to one of them (once a day per home). Two new household events: The Golden Voices rehearse and Sisters at supper. Politics still shape lines only.

## Built: Golden MarkBook (v0.38.29, DRAFT)
MarkBook gets a Golden Society tab: how many of the 16 you have met, own the estates of and wear the rings of, grouped as the Golden Voices, the Kingswell sisters, the Highgarden sisters, the Iron Roses and the rest, with a status line for each. Each member's page gains a Golden Society block: her estate (and what it pays), the country style it is built as, where she lives now, her bond and days, her group and mates, her signature ring and perk, her romance quest progress, her keepsake and her Kingdom 7 politics. Code `goldenProfile`, `goldenRoll` in `js/state.js`, `goldenCard`, `goldenTab` in `js/ui.js`.
