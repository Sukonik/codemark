# CODEMARK: The Twelve Sovereign Beasts 👑

**Cole handoff, consolidated design revision | Future expansion | DRAFT lore, 2026-12-20**

[Tracking #340](https://github.com/Sukonik/codemark/issues/340) · [Summoning #341](https://github.com/Sukonik/codemark/issues/341) · [Roster / Hidden Seven #342](https://github.com/Sukonik/codemark/issues/342) · [Wardok pilot #343](https://github.com/Sukonik/codemark/issues/343) · [Veyron #349](https://github.com/Sukonik/codemark/issues/349) · [Sunvar #347](https://github.com/Sukonik/codemark/issues/347) · [Tamer #348](https://github.com/Sukonik/codemark/issues/348) · [Boar Inn #346](https://github.com/Sukonik/codemark/issues/346) · [PR #344](https://github.com/Sukonik/codemark/pull/344) · [Roadmap](remaining-roadmap.md)

> **Spoilers:** this internal design document reveals all seven hidden identities and the four endgame unlocks. Keep the public README spoiler-light. All third-party character references are text-only; use original art, not reference screenshots or reproduced franchise assets.

## 1. Direction from Nate (supersedes previous roster)

Twelve original zodiac-inspired legendary beasts, each with its own dungeon and individually designed combat. Seven have secret humanoid identities: **five adult female followers, two adult male followers, five pure monsters.** The seven special followers unlock ONLY by defeating their corresponding Sovereign monster form. All are introduced within K1–K5, with Fen and Rav in K2, Sery and Skar in K4. Ten bosses summon related combat-capable mobs; Urulok and Veyron explicitly do not. Urulok remains entirely unchanged in K6, including his existing poses and attacks. K8 Jade houses Veyron and Sunvar; K9 Platinum houses Grand Wardok and Borugath. The four late-game pure monsters each permanently unlock a distinct post-story gameplay system.

The side story is **The Covenant of the Hidden Seven**, expanding CodeMark's house, crest, follower, kinship and legacy themes. The five women retain Nate's requested names, complexion, hair, eye color and broad fashion directions; seven humanoid designs are original adult characters. Six additional independent companions are proposed, for thirteen potential new followers total. The exact sites, combat tuning, names of new mechanics, secondary character details and reward amounts remain draft unless explicitly approved.

**Scheduling:** this is an unscheduled future plan, not a numbered v0.40 release or automatic daily-build job. Preserve existing K8/K9, Platinum Society, Heraldic Accord and Real Battles III work. No deploy, version bump or gameplay changes in planning PR.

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

## 4. Definitive placement and design roster

| Kingdom | Sovereign | Sign | Dungeon (proposed) | Type / summons | Permanent unlock |
| --- | --- | --- | --- | --- | --- | --- |
| 1 Aldermark | Arkamor, the Mountain Sovereign | Goat | Forgotten Mountain Vault | Female, summons goats/stone guardians | Ark |
| 2 Lyceria | Fenrath, the Eternal Guardian | Dog | Sanctuary of the Silver Fang | Female, summons wolves/hounds | Fen |
| 2 Lyceria | Ravash, the Golden Fang | Tiger | Temple of the Golden Fang | Male, summons wildcats | Rav |
| 3 Voltgard | Tauragon, the Iron Horn | Ox | The Ironworks Below | Female, summons bulls/forge guardians | Tau |
| 4 Yuhold | Serynth, the Jade Serpent | Snake | Palace Beneath the Sand | Female, summons serpents | Sery |
| 4 Yuhold | Skarvok, the Hollow King | Rat | Hidden Bandit Fortress | Male, summons rodents | Skar |
| 5 Lienhoa | Lunareth, the Moon Hare | Rabbit | Moon Blossom Sanctuary | Female, summons enchanted hares/lunar spirits | Luna |
| 6 Shademere | Urulok, the Great Fire Drake | Dragon | Urulok's Hoard (existing) | Pure monster, NO summons | Existing rewards unchanged |
| 8 Jade | Veyron, the Storm Stallion | Horse | Thunderpeak Sanctuary | Pure monster, NO summons | Equestrian Life |
| 8 Jade | Sunvar, the Golden Trickster | Monkey | Lost Jungle Palace | Pure monster, summons monkeys | Martial Legends |
| 9 Platinum | Grand Wardok, the Sovereign of Embers | Rooster | Temple of the Burning Sky | Pure monster, summons predatory birds/firebirds | Tamer |
| 9 Platinum | Borugath, the Earthbreaker | Pig | Buried Earthen Palace | Pure monster, summons boars | Culinary Kingdoms / Boar Inn |

Distribution 1/2/1/2/1/1/0/2/2 = 12, 11 new dungeons. Summon families are design targets, NOT verified IDs; audit actual combat mob registry, don't convert passive wildlife indiscriminately. Proposed dungeon sites need map and story approval.

### Boss-by-boss lore, appearance, combat and followers

**Arkamor (K1).** Ancient guardian of Aldermark's architects, sealed sacred mountain resources away from rival houses. Huge ivory ram, curled bronze horns, gold/emerald armor. Mountain charge, horn sweep, stone wall, quake and mountain summons. **Arka Morven (Ark), Mountain Architect:** deeply tanned warm bronze skin, golden-blonde high ponytail with straight bangs, reddish amber eyes, athletic muscular build. Burgundy/gold combat attire with reinforced gloves and original heraldry; massive dark steel warhammer. Confident, cheeky, competitive, hardworking. Heavy melee, engineering, construction, smithing. Proposed Mountain's Foundation construction/property benefit, Master of Construction.

**Fenrath (K2).** Former royal guardian betrayed by the court, distrusts claims of noble authority. Midnight wolf, silver plates, crimson accents, amber eyes. Crescent fang slash, shadow leap, defensive howl, coordinated wolf/hound packs. **Fenna Rathwyn (Fen), Oathkeeper:** fair skin, long dark plum-brown hair with straight bangs, golden-yellow eyes, canine ears, large brown tail, athletic curvy build. Red/white/navy eastern warrior outfit, original protective armor and decorative details; dual curved swords. Playful, proud, protective, mischievous. Swordsmanship, scouting, agility, defensive combat; Guardian's Oath, Captain of the Guard. Silver Fang Clan.

**Ravash (K2).** Ancient rival guardian of the Golden Fang Clan, protects wilderness from encroaching settlements. Gold-orange/black/ivory/jade tiger with angular armor. Pounce, claw barrage, stalk/ambush, coordinated wildcats. **Ravan Toshin (Rav), Exiled Tiger Warrior:** adult muscular full anthropomorphic tiger Beastfolk, natural feline head with fuller cheeks, orange/black/ivory fur, amber eyes, rounded ears and striped tail; no human hairstyle or ponytail. Deep jade eastern-inspired warrior coat, bronze/gold armor, leather gear and Golden Fang heraldry; Hand-forged Scimitar and auxiliary sheathed blade. Compact Papercraft and taller Royal Anime master proportions are intentional. [Approved artwork registry](../design/sovereign-beasts/README.md). Proud, competitive, honorable; swordsmanship, hunting, agility, Golden Fang Assault proposed. Separate clans and NOT relatives.

**Tauragon (K3).** Guardian of artisans who retreated when rival guilds fought for the ironworks. Massive black ox with bronze/gold horns and forge-orange markings. Iron horn charge, stomp, molten armor, forge guardians, Fury of the Foundry. **Taura Gant (Tau), Iron Tactician:** fair warm skin, chestnut twin curled ponytails with straight bangs, emerald-green eyes, athletic curvy build. Charcoal-gray cropped adventurer jacket, white fitted top, red accents and adapted fantasy combat gear. Reinforced gauntlets or dual short blades. Witty, ambitious, outgoing, competitive. Close combat, endurance, commerce and estates; proposed Iron Resolve defensive benefit, Master of Resources.

**Serynth (K4).** Former desert adviser entrusted with trade, healing plants and ancient diplomacy, vanished beneath a forgotten palace. Giant jade/turquoise/sapphire cobra with gold crown-like hood. Venom spray, serpent strike, sandstorm, royal hypnosis (readable counterplay), summoned serpents. **Seraya Nyth (Sery), Sapphire Envoy:** rich bronze skin, short straight deep sapphire-blue hair with bangs, bright turquoise eyes, elegant curvy build. Ivory/white royal attire with lapis blue and gold ornaments, Egyptian-inspired ceremonial aesthetic and original geometric serpent staff. Sophisticated, charismatic, affectionate, calculating. Sorcery, alchemy, diplomacy, trade; Serpent's Wisdom negotiation/poison resistance, Minister of Trade. Nyth clan; Skar's sister.

**Skarvok (K4).** Formerly royal child separated from his sister, survived among treasure hunters and smugglers; amassed a hidden underground hoard. Charcoal/gray/purple/tarnished gold rat king, jagged armor and segmented tail. Rat swarms, tunnels, poison clouds, elite rodent guards. **Skara Nyth (Skar), Lost Prince of the Underworld:** adult lean athletic human man, matching Sery's warm bronze complexion, blue-black tied hair, amber eyes, slight stubble, no rat ears or tail in human form. Cursed into the rat Sovereign form, separated from his sister. Navy, sand-gold scarf, weathered leather and tarnished gold bandit gear; twin curved daggers and throwing blades. [Approved artwork registry](../design/sovereign-beasts/README.md). Resourceful, roguish, guarded; stealth, treasure hunting, reconnaissance, proposed Hollow King's Fortune. Nyth siblings separated as children, neither initially knows the other survived.

**Lunareth (K5).** Guided travelers through night forests, trapped in her own dream sanctuary after covenant's collapse. Pearl-white/lavender/sapphire/silver hare, crescent markings. Lunar beam, leap, clones, enchanted hare/lunar spirit summons, Dreamfield. **Lunara Ethiel (Luna), Moonlight Scholar:** porcelain fair skin, long pale silver-lavender hair with bangs and loosely tied front sections, silver-violet eyes, long white rabbit ears, slender graceful adult. Azure floral eastern-inspired clothing with crimson sash and silver ornament, original crescent staff. Cheerful, affectionate, curious, eccentric. Healing, light magic, astronomy, exploration; Moonlit Journey nighttime recovery/exploration, Royal Scholar; special friendship and dialogue with Lumen.

**Urulok (K6).** Ancient territorial fire drake prizes strength and gold; remains pure monster, no summons, no humanoid identity. Preserve existing fire breath, napalm/magma, gaze, gust, dive, claw, tail, heat mirages, recovery/defeat and all existing poses and rewards. Rivalry with Wardok is optional lore, no runtime rewrite.

**Veyron (K8).** Obsidian, electric blue, silver and violet lightning stallion, legendary traveler between islands in storms. Thunder stomp, lightning charges, electrical hazards, speed, storm fury. Solo mobility specialist; NO summons. Unlock Equestrian Life.

**Sunvar (K8).** Gold/rust/forest green/deep brown muscular primate, ornate ancient armor and long expressive tail. Treats adventurers as entertainment and loves outsmarting them. Acrobatic strikes, temporary decoys, monkey summons, bounded buff disruption and optional puzzles/treasures. Unlock World Martial Arts Tournament, new martial arts, Power Staff and later aerial travel.

**Grand Wardok (K9).** Existing black/red/orange original firebird art. Proud territorial ruler of the volcanic sky temple, sees strength as right to sovereignty. Urulok's ancient rival in lore. Feather volley, infernal talons, wingstorm, dive, summoned firebirds/predatory birds, Sovereign's Fury. Unlock Tamer.

**Borugath (K9).** Bronze/dark brown/crimson/stone gray armored boar with enormous tusks, once guardian of fertile earth and abundance, now hostile after exploitation. Charge, earth tremor, falling debris, boar summons, tusk sweep, rupture. Unlock culinary mastery and gifted Boar Inn.

## 4A. The Covenant of the Hidden Seven (spoiler lore)

Ancient guardians protected civilization and preserved knowledge before rival houses fractured the covenant. The seven humanoid Sovereigns manifested beast forms and withdrew. The player meets them in any accessible order and discovers the covenant rather than being required to follow a fixed quest chain.

- K1 The Forgotten Covenant: Ark and the first seal.
- K2 The Rival Fangs: Fen and Rav, separate Silver Fang and Golden Fang clans; optional reconciliation, friendly contests, paired dialogue and consensual alliance after both identities revealed.
- K3 Forged in Fire: Tau reveals the history of the twelve crests.
- K4 Two Heirs, One Blood: Sery raised among scholars/royal advisers, Skar survived among bandits. Discover either first; both revealed unlock family reunion, recover original family crest, optional ancestral estate restoration and joint commerce.
- K5 The Moonlit Reunion: Luna remembers a lost meeting place; lore of seven restored.
- K6 The Dragon's Warning: optional lore references existing Urulok victory without editing his fight.
- K8 The Gathering Storm: Veyron and Sunvar.
- K9 The Celestial Sovereigns: Wardok and Borugath.

**Mandatory special recruit gate:** beat that specific boss monster form first; then reveal the adult humanoid, unlock a voluntary recruitment conversation, and permit normal Kinship/Romance. Beast form is defeated, not the person killed. No bypass by gifts, fees, dialogue, relationship or alternate quest. Declining must allow later return. No forced follower, loss of identity or capacity expansion. Save victory/reveal/recruitment as distinct stable flags; recognize prior completed encounters exactly once, keep roster separate from active party, obey Entourage capacity and ordinary relationship rules. Safe after exit, reload, full party, rejected recruitment and alternate discovery order. This special boss-unlock exception does not alter ordinary follower recruitment.

### Six additional original companions (proposed)

Alaric Veyne (Crest Knight, idealistic protector), Mirelle Caistor (Royal Strategist/mage, political alliances), Darian Holt (Shield Guardian, veteran redemption), Selene Marrow (economic reformer/adviser), Ren Akitsora (wandering scholar and historian), Isadora Bellmont (diplomat/treaty negotiator). Ordinary recruitment; no hidden boss identities. Optional Covenant Council assigns Ark construction, Fen guard, Tau resources, Sery trade, Luna scholar, Rav champion/hunting, Skar scouting/treasure, Alaric champion, Mirelle strategy, Darian defense, Selene finance, Ren history, Isadora diplomacy; resolve overlapping jobs by assignment rules and balance. Followers can contribute off-party without forced appointments. Keep it optional, tied to estates and Legacy; don't implement until gameplay design approved.

Text-only narrative inspiration: [Record of Grancrest War](https://grancrest-senki.fandom.com/wiki/Record_of_Grancrest_War_Wiki) (heraldry and alliances), [The Rising of the Shield Hero](https://shield-hero.fandom.com/wiki/The_Rising_of_the_Shield_Hero_Wiki) (trust, complementing companions and redemption), [How a Realist Hero Rebuilt the Kingdom](https://genkoku.fandom.com/wiki/Genjitsu_Shugi_Yuusha_no_Oukoku_Saikenki_Wiki) (governance, economic reform, talent and trade). No imported character names, costumes, assets or storyline reproductions.

## 5. Unique signature mechanic: Sovereign Summoning

Ten Sovereigns can call existing related combat mobs into its arena during the actual fight. Summoned creatures must participate in combat, not merely be decorative targets. Prefer current factories, AI and combat logic instead of a parallel implementation. **Urulok and Veyron are explicit non-summoners.** Urulok's existing heat mirages are not summons; preserve all his attacks, pose behavior and balance.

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

The Tamer entitlement is a distinct progression flag granted only on confirmed victory; implementation tracked in #348. Do not couple its full system to the boss pilot.

## 7. Royal Papercraft art pipeline

All twelve original assets should share high-quality layered cut cardstock, angular feather/scales/fur shapes, tactile edge shading, restrained grain and distinct silhouettes. No recognizable franchise character, borrowed game art or branding. Urulok and Wardok are the starting visual references, not a template for every creature's anatomy.

- Base art: 1536 × 1024 or suitable aspect ratio, fully visible body on genuine alpha transparency. Right-facing three-quarter/side view, small clear margins, no scenery, text, ground, external shadows or baked-in VFX.
- Verify alpha around wings, claws, fur and tail; view on both light and dark backgrounds and clean isolated specks/fringes if needed. Keep source unchanged in reference archive.
- Runtime transparent WebP: optimize only after checking visual quality and actual display scale; proposed 250–450 px boss height vs 80 px NPC, preserve aspect ratio and bottom-center anchor.
- Later poses: idle/prowl, windup/attack, summon, fury, stagger and defeated/rest. Match scale and effect origins; start with base art and a minimal set, then improve. Avoid loading all boss poses at world startup.
- Status: Dragon base and existing poses shipped; Wardok base concept supplied; Arkamor, Ravash and Skarvok approved; seven remaining Beast base artworks pending, pose packs optional and later. Nate can choose which one to generate next.

Produce seven original Royal Anime adult portraits and seven Royal Papercraft humanoid sprites; six additional companion portrait/sprite pairs later; twelve original crests. Preserve requested hair/skin/eyes/palettes/general fashion; introduce own costume construction, accessories, silhouettes and heraldry. No third-party reference images in README or repo. Seven Sovereign monster artworks remain pending; Ark, Rav and Skar each have three approved references.

## 8. Optional progression: Sovereign Crest Collection

After the pilot, propose a dedicated MarkBook bestiary/collection showing discovered vs defeated Sovereigns, region, crest and encounter history. Each beast might grant its own crest with a balanced distinct effect. Achievements at 3, 6, 9 and 12; completing all twelve might unlock the Celestial Sovereign Crest. Do not create twelve overpowered stacking buffs or lock basic world progression behind all bosses. Document relationships with the existing Crest Box, MarkBook, heraldic family seals, Legacy and existing achievements. Rewards and naming require Nate's approval.

For existing saves, recognize Urulok's established `urulokSlain` flag for collection completion only; do not reset or force players to fight him again, duplicate old rewards, or fabricate completed quests. Test exactly-once retroactive recognition on old saves.

Also propose The Awakening (first), Guardian's Triumph (3), Covenant Restored (seven reveals, no forced recruitment), Sovereign Hunter (6), Master of Ancient Beasts (9), Celestial Sovereign (12).

## 8A. The Four Sovereign Legacies (permanent post-victory gameplay)

Each of the four pure monsters in K8/K9 unlocks a distinct permanent system that extends play after the main ending. Entitlement is earned independently when that boss is defeated; do not require all twelve, don't force boss replay after unlocking, and don't remove entitlement/progress/deeds/companions when an optional AddOn is temporarily disabled. A disabled gameplay feature may suspend its active effects, not erase its state. One-time rewards and replayable activities must remain distinct.

### Veyron, Equestrian Life: Reins of the Realm (#349)

Victory unlocks horses, replayable horse races and ranch/stable lifestyle. MVP rideable horses, care/training, naming and ownership using existing mounts/property mechanics as far as possible. Proposed starter Stormstride, a black/silver lightning-blue legendary stallion. Stats: speed, endurance, agility, temperament, loyalty and lineage. Unlock rare horses by discovery/purchase/competition; later breeding and raising with inherited colors/traits, training, ranches, sales/gifts and follower riding assignments. Regional tracks: Aldermark Derby, Voltgard Grand Circuit, Yuhold Desert Dash, Sunmere Coastal Cup, Jade Imperial Derby; Nine Kingdoms Grand Prix. Stable IDs, valid mount controls, checkpoints and bounded replay rewards. Keep breeding/training as modular future AddOn system.

### Sunvar, Martial Legends: The World Tournament (#347)

An original dedicated martial arts complex in K8, with repeatable melee/unarmed-only brackets and carefully approved new combat spells. No ordinary ranged weapons, active followers or summons; ring-out, knockout or surrender. Junior, regional, Grand Tournament (16 competitors), champions, Sovereign Invitational leagues proposed. Existing eligible NPCs/followers may be opponents, not party members in the same match. New techniques: Golden Palm, Thunder Fist, Spirit Burst, Phantom Step, Skybreaker, Sunflare, Ascension; original spell design and fair counterplay. Begin small bracket before full roster/AI.

**Power Staff (legendary Sunreach)**: extending melee-class staff with bow-like reach, sweeps and possible pole-vault/mobility. Reconcile tournament melee-only rule using approved reach caps/technique whitelist, not ordinary ranged attacks. No franchise-specific asset or weapon name reproduction.

**Skyveil / Spirit Flight**: floating magical mount and later trained flight, feels like sailing over land. Audit existing sailing/travel systems, separate terrain and movement constraints, no skipping story/dungeon gates or map boundaries, verify collision and dismount. Original aerial effects and designs; no imported Nimbus assets. Broad Dragon Ball martial-arts/tournament and cloud-travel inspiration only. Separate PRs for tournament, weapon/techniques and flight.

### Grand Wardok, Tamer: Beasts of the Nine Kingdoms (#348)

Unlock **Tamer** menu tab and **Tame** spell. Find allowed existing mobs, approach within range, cast with visible feedback, establish bond, name and register creature. Initial one active tamed companion in a separate slot from humanoid followers; keep Lumen and existing pets unchanged. Land animals walk like dogs, Air fly, Water swim with player/vessel, amphibious transition and magical creatures hover where appropriate. Name, bond/loyalty, feeding, training, levels, later cosmetic variants/combat assistance and send to owned properties. Starter Emberwing (original small firebird) proposed. Allowlist eligibility: no bosses, quest-critical NPCs, encounter-owned summons or indiscriminate passive wildlife conversion; distinguish wild IDs from owned instances to avoid duplication and eliminate hostility after successful tame. Persist ownership, bounded pathfinding and effects, safe transitions and no quest bypass. Creature-collection genre inspiration from Pokémon/Digimon only; original CodeMark mechanics, art and characters.

### Borugath, Culinary Kingdoms: The Grand Boar Inn (#346)

Unlock foodie quests, cooking mastery and one gifted large **Boar Inn**, with an ambition to become the most acclaimed chef/inn owner in all nine kingdoms. Choice of exactly one of four proposed sites (verify available parcels): Aldermark prestigious capital inn; Tirtana coastal seafood/tropical destination; Jade tea garden inn; K9 luxury inn with Platinum Society guests. Preview each, confirm selection, issue deed exactly once; other three remain unclaimed. Large furnished restaurant, tavern, commercial kitchen, guest bedrooms, private dining, terrace, pantry, owner's quarters, companion-friendly garden, employees/assigned followers, rest and income integrated with property systems.

**Nine Kingdoms Feast:** travel for recipes/special ingredients, ties farming, fishing, hunting, trade and Living Estates to hospitality. Regional menus: K1 roasts/bread/stew; K2 pastries/cheese; K3 hearty mountain fare; K4 spices/flatbread; K5 noodles/seafood/tropical fruits; K6 island flavors; K7 grilled fare; K8 tea/rice/dumplings; K9 banquets/fusion. Guest orders and reputation from Travelers' Rest → Village Favorite → Renowned Kitchen → Royal Dining House → Grand Culinary Destination → Nine Kingdoms' Table. Guests from existing NPCs, Golden/Platinum societies, royals/merchants/adventurers, beastfolk and animal companions with owners; conversations and quest rumors. Seasonal menus, banquets and bounded income later. Original fantasy tavern, welcoming hospitality inspiration from [Boar Hat](https://nanatsu-no-taizai.fandom.com/wiki/Boar_Hat) and [Dinner at the Panda Palace](https://www.goodreads.com/book/show/182099.Dinner_at_the_Panda_Palace); no reproduced tavern architecture or book art.

## 9. PR roadmap (tranches, NOT release numbers)

| Tranche | Scope | Issue / gate |
| --- | --- | --- |
| P0 | Consolidated design, reference art, issue/roadmap update | #344, #340 |
| P1 | Shared opt-in summoning engine, fixtures and tests | #341 |
| P2 | Hidden identity/recruitment contract and first K1 Ark encounter | #342; art and early progression approval |
| P3 | K2 Fen/Rav and Rival Fangs; K3 Tau; K4 Sery/Skar and reunion; K5 Luna | #342; one boss or related pair per approved PR, not one giant release |
| P4 | K8 Veyron and Sunvar (separate boss PRs) | #342; individual Legacies #349/#347 |
| P5 | K9 Wardok pilot and Borugath (separate); Wardok may serve as first experimental summon encounter if K9 ready | #343/#342; Tamer #348, Inn #346 |
| P6 | MarkBook, all twelve crests, seven identity revelations, achievements, optional Council and six standard followers | #342; scope/benefit review |
| L1 | Tamer MVP then training/collection improvements | #348; Wardok victory required |
| L2 | Horse stable/races then breeding/raising/training | #349; Veyron victory required |
| L3 | Boar Inn site choice/property then recipes, guests/reputation | #346; Borugath victory required |
| L4 | Tournament and techniques; separate Power Staff and aerial travel | #347; Sunvar victory required |

This order is proposed, not a release promise; the art-ready Wardok can be used as early experimental pilot only after K9 is available, not a prerequisite that blocks earlier-kingdom content. No release number assigned. Separate implementation PRs from this docs-only PR. Keep existing snapshots intact and never retrofit Urulok with summons. 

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


Additional acceptance gates: exactly seven boss-gated humanoids (5F/2M), five pure monsters, ten summon-capable bosses and two non-summoners, correct regional counts; no premature reveal/recruitment or duplicate rewards. Test independent discovery order, returning after refusal/full party, optional kinship, sibling/clan quest dedupe, all four independent Legacy entitlements, AddOn off/on without loss, valid parcels, replay economy, movement restrictions, existing pets and save migration.

## 10. Cole's next action

Review consolidated plan and current v0.40 roadmap with Nate; audit actual mobs, boss/dungeon, mount, property, pet, travel, tournament/combat and MarkBook systems. Identify smallest P1/P2 slice and asset dependencies. Generate remaining original monster art individually and review humanoid design text before artwork. Assign versions only after approval. Do not schedule/deploy from this documentation PR.
