# The south of Kingdom 10: Zelt City, Fau City and the Felt Kingdom (PLAN, DRAFT until Nate reviews)
Nate (2026-12-26, clarified 2026-12-27). Planning only; nothing here is built yet and this is not authorization to implement or to merge into `main`. Inspirations stay in docs; in-game names, art and lines are our own.

## Established names and continuity (applies to every Kingdom 10 document, dialogue, faction, quest and future implementation)
| Earlier or provisional name | Established name |
|---|---|
| Queen Mirellia | **Queen Mari Melos** |
| Princess Malty | **Princess Malt Melos** |
| Melromarc | **Markmel Kingdom** |
"Mirellia" is **not** a separate character or commander. She is Queen Mari Melos, so the purple army is **Queen Mari's Royal Purple Army**. Cross-check [kingdom-10-markmel-crowns.md](kingdom-10-markmel-crowns.md) (confirmed names, roles and pathways) before adding any new character or place. The southern leaders and commanders below (Corvane, Hale, Brandt, Linden, Voss and the generals) are **working names only**.

## What is established and what is still open
**Established (Nate):** Open War is the central storyline, with intrigue, family tension, diplomacy and defections as supporting elements. Winning three battles alone does not win the war (four steps below). The player's army is 200 troops, plus up to 20 from each of Kingdoms 1 to 7 (340 at most at the start), in 5 divisions (up to 10), five Markmel unit types, followers cannot die in battle, and the south fields 600 troops in three groups of 200 with Fau holding a distinctive elite force and a cautious faction. The Rough Rider defection is its own mechanic, separate from the 10 percent Fau roll.
**Added as established later (Nate, 2026-12-27):** Kingdom 10 warfare is **real-time** (see "Real-Time Warfare" at the end), and the route into the war is **The False Peace** (see below). Their rules override the earlier sketches (the "command table", the "hidden threat value" trigger and the "three chances" idea).
**Open (everything else, including all numbers and mechanics proposed below):** battle retries and the cost of defeat, reinforcements between battles, division combat and troop counters, whether Malt can truly be persuaded to betray Mari, the southern leaders' and commanders' final names, and the postwar settlement and the Felt Kingdom. Where this document proposes an answer, it is a proposal to react to, not a rule.

## Shape of Kingdom 10
- **Markmel (north).** A partly transferred kingdom, carried into the world by the Rift Cataclysm (see [kingdom-10-markmel-crowns.md](kingdom-10-markmel-crowns.md)).
- **The south: two large city kingdoms, combined into one landmass.**
  - **Zelt City** (the planned name was Zeltoble; now Zelt City). Famous for **merchants**.
  - **Fau City** (the planned name was Faubrey; now Fau City). Famous for **smiths, weapons and a standing army with knights**.
- Size: Kingdom 10 is about three quarters the size of Kingdom 8 (Kingdom 8 spans about 368 by 232 tiles), so the map must be **expanded with a new large territory** when it is built. The Southern Sea ends at the closed gate `k10_lane_gate` (flag `k10Open`), built in v0.46.16.

## The southern war (optional, but very possible)
- **Trigger:** if the player rises to power in Markmel, Zelt and Fau sense a chance to test them and declare war on Markmel. They attack when they believe they can defeat the player in battle. It does not have to happen, but very possibly will.
- **Warning:** the player gets **5 days** to prepare (about; tune in playtests).
- **Sides:** Zelt and Fau align against the player. **Fau has about a 10 percent chance to partly take the player's side.**
- **Chances:** the player has **three chances to win** (how those chances work is an **open question**).
- **If you win:** the south can be united and the **Felt Kingdom** built (the name reads as Fau plus Zelt joined; confirm with Nate). Only a victory unlocks it.

## Open questions for Nate
1. Felt Kingdom: is the name final, and who rules it (the player, a council, both city rulers)?
2. What does "rise to power" mean in play: the crown ending, the knighting, or a power score?
3. What counts as one of the three chances: a lost battle, a lost campaign day, or a lost war phase? What happens after a third loss? (Still open.)
4. Does a partial Fau side (10 percent) swap their knights into the player's army for one battle, or split the city?
5. Should the war be skippable by treaty, and can it be fought with followers and Entourage as in the Kingdom 7 cycle?
6. Zelt and Fau rulers and key people: new characters (to be proposed and registered, never named from inspirations).

## Build notes
- Build order stays: islands (done, v0.46.16), then Kingdom 10 (Markmel, plus the map expansion and the two southern cities), then the war and the Felt Kingdom after Markmel's story is playable.
- Each slice goes by the manager-update pattern: data in `data/*.json`, new state in `defaults()`, old saves load untouched.

---

# Concepts and plot options (PROPOSED, DRAFT)
Added 2026-12-27 after Nate's note: **the southern leaders are jealous of the Queen and want her power in the north for themselves.** Everything below is a proposal to react to, not a decision. Names are working titles for new, proposed characters (adults, to be registered in `docs/lore/characters.json` when built).

## The premise in one paragraph
Zelt has gold but no crown. Fau has swords but no legitimacy. Markmel has a crowned queen, an old royal line, rich farmland and a palace that came through the Rift whole. Both southern rulers rose by their own hands, so a throne that is simply *inherited* feels like an insult. They do not hate Mari. They envy her, and each wants the one thing they cannot buy or forge: a crown people already believe in.

## Who the southern leaders are (working titles)
- **Zelt City: Grand Syndic Vesna Corvane** (woman, 50s). Elected by the merchant houses and re-elected by never being surprised. Believes everything has a price, including a crown. Wants Markmel's **royal charter** (the right to name tolls and tariffs under a legitimate seal) and its farmland. Prefers to win without a battle.
- **Fau City: High Marshal Torben Hale** (man, 40s). Rose from the forges to command the standing army. Wants Markmel's **throne and champions** as proof that the sword has earned a crown. Believes a ruler who has never fought is not a ruler.
- **Fau's conscience: Knight-Commander Ilsa Brandt** (woman, 30s). Loyal to Fau, uneasy about attacking a kingdom for envy. She is the reason Fau has a chance of partly taking your side.
- **Zelt's envoy: Pierce Linden** (man, 30s). Smooth, patient, never raises his voice. He is the one who reaches Malt.

## How Mari and Malt feel
**Queen Mari Melos.** She carried her people through the Rift Cataclysm and does not own her crown lightly. She is tired, proud and protective. When a champion rises beside her she is grateful, and also afraid, because **your rise is what makes the south look north**. Her feelings by situation:
- *Knight path:* quiet relief. A protector, not a rival. The south mostly leaves her alone.
- *King path (Mari stays Queen):* trust and worry in equal parts. She accepts your hand and then asks, "Did you just make my people a target?"
- *Malt crowned:* grief mixed with pride. She steps back for her daughter, and she is the first to say the south will smell weakness.
- *Emperor path:* she agrees to advise if you promise to protect her, and she holds you to it when the war comes.
In the war she wants **evacuation and talk first**. She will not order a first strike, and she will not abandon the people to avoid one.

**Princess Malt Melos.** Disgraced, then freed, then slowly re-trusted. She wants, more than anything, to **be useful and be believed**.
- She sees the war as a way to prove she is not the girl who was imprisoned.
- She is the **south's best target**. Zelt's envoy offers her the northern crown if she opens a road or signs a paper ("your mother held you back; we would never"). How she answers depends on how far her rehabilitation went.
- She and Mari carry an unresolved wound. The war can either **break it** (Malt takes the offer) or **heal it** (Malt and Mari stand on the same wall).

## The five ways the plot could run
**A. The Merchant's Crown (quiet, political).** Zelt never wants a battle. Pierce Linden works on Malt, bribes a guard captain, and floods Markmel's markets with cheap goods. The "war" is a series of scandals and sabotage that you can stop with investigation, bribery of your own, and trust. If it fails, Fau is called in as the "peacekeepers".
**B. The Marshal's March (open war).** Torben Hale declares war openly, as a test of strength. Clear stakes, a clear clock, big battles. Fau's knights are the real danger; Zelt pays for them.
**C. The Divided House (family drama).** The conflict is secondary to Mari and Malt. The south succeeds only if the two women are split. The player is the bridge. Winning the war and healing the House of Melos are the same quest.
**D. The Honest Knight (Fau splits).** Ilsa Brandt questions the orders. Whether she stands aside in the final battle (Fau's 10 percent chance) is a choice she makes, and the player can nudge it through how they treat Fau before the war.
**E. The Test (they only want to see what you are).** The south does not want to conquer, only to measure. Three engagements, each a different kind of test (gold, steel, heart). If you pass all three, they respect you, and that is what opens the Felt Kingdom.
**Recommendation:** run **B as the spine** (it gives the war a clock and three battles), with **A as the lead-up** (the five days are Zelt's sabotage), **C as the emotional core** (Mari and Malt), and **D as the 10 percent** (Ilsa).

## Proposals for the six open questions
**1. Felt Kingdom.**
- *Name:* keep "Felt Kingdom" (Fau plus Zelt, and the kingdom is literally woven from two). It is also the spoken form people will use.
- *Who rules:* **a joint seat**. The player holds the crown, a **Council of Two** keeps the old city identities (a Zelt seat and a Fau seat), and Mari or Malt serves as the **Queen's voice of the north**. Alternative: the player rules alone and the two cities keep their Syndic and Marshal as ministers.
- *Mari and Malt in the Felt Kingdom:* Mari becomes the elder voice that keeps the peace; Malt becomes the **ambassador between north and south** (a redemption arc). If Malt was the crowned Queen, she is Queen of the north and the Felt Kingdom is a union of three crowns.

**2. What "rising to power" means.**
- *Proposal:* the war fires when you **take a crown (King or Emperor)**. Knight alone does not, because a knight is not a rival. A hidden **Southern Threat** value tracks how strong you look (party strength, followers, champions, gold, fortifications) against how strong the south thinks it is.
- The south **attacks only when it believes it can win**. If you are strong, they wait, spy and scheme (path A). If you look weak, they march. This means **the war does not have to happen**, exactly as you described.

**3. The three chances (OPEN).**
- *Proposal:* the war is **three declared engagements**. Each is a battle you may fight, and a **loss does not end the war**. You have **three attempts to turn it around**, and winning two of three, or winning the final battle after one loss, counts as victory. (Alternative: three full retries of the whole war.)
- *A loss costs something real but never permanent:* a district's goods, income for some days, Mari's or Malt's trust, a champion wounded for a day. Never items, followers or saves.
- *After a third loss:* Markmel is **occupied, not destroyed**. You are offered the **Southern Accord** (a humiliating treaty). The player can accept it, or go underground and rebuild a **Liberation Arc** later. No game over, and no lost progress.

**4. Fau's partial side (10 percent).**
- *Proposal:* a **single hidden 10 percent roll** when the war is declared. On success, **Knight-Commander Ilsa Brandt's company** stands aside in the final battle (or fights for you), and Fau's army is weaker for that fight. On failure, she fights against you, with her own lines of regret.
- Fau's honor can be *seen* through small signs (smiths who refuse to sell to Zelt's mercenaries, a knight who looks away). Keep the base chance at 10 percent as you said, with no way to raise it unless you ask for modifiers later.

**5. Treaty and followers.**
- *Treaty:* the war **can be ended by talk**, but only in the first days, and only if the player has the right people. Mari's diplomacy and Malt's trust (through the envoy plot) open a **Parley** option. A parley before the first battle replaces the war with a **Compact** (a weaker form of the Felt Kingdom, without the full union).
- *Followers:* yes. Followers and Entourage fight as in the Kingdom 7 cycle. Reno, Ivan and Talia are your named champions. Mari and Malt can stand as **advisers** (off-party) or **commanders** of a flank.

**6. The southern characters.**
- The four above (Corvane, Hale, Brandt, Linden) are **new, proposed characters**, never named from inspirations. Each gets a registry entry, V9 art and their own lines. Add two or three city notables for each city when Zelt and Fau are built (a guild master, a head smith, a general's aide).

## The five days (a sketch)
| Day | Event |
|---|---|
| 0 | The declaration arrives with a courier (and a Zelt gift basket, which is an insult). |
| 1 | Mari calls a council. She wants evacuation and talk. Malt wants to fight. You choose a strategy. |
| 2 | Zelt's sabotage hits: a granary, a bridge, a guard captain's loyalty. You can stop two of three. |
| 3 | Pierce Linden reaches Malt with the offer. This is the family scene. |
| 4 | Fau's army appears at the border. Ilsa Brandt sends a rider (or not). |
| 5 | First engagement. |
Preparation tasks are optional and use existing systems (gold, followers, crafting, fortification at the palace).

## Mari and Malt in the conflict (the heart of it)
The south wants Mari's *power*. The truth is Mari's *authority* comes from being believed, and Malt's rehabilitation is the proof that Markmel forgives. **So the war is really about whether a damaged family can hold a kingdom together.**
- If Malt's rehabilitation is complete and Kinship with Mari is high, the family scene ends with the two women standing together, and Zelt's plan to split them fails. That makes the first engagement easier and unlocks the Parley.
- If Malt's rehabilitation is incomplete, the south's offer lands. Malt does not betray you outright; she hesitates and makes a mistake that costs you an engagement, then makes it right.
- Mari never forces you into a fight, never begs, and never forgives herself if people are hurt. When the war ends she says what a queen should: that the crown only matters if the people it covers are standing.

## Open questions this raises (for Nate)
1. Is a **hidden Southern Threat value** the right way to decide whether the war happens, or should it be a simple trigger (coronation plus a number of days)?
2. Should a **loss** ever remove something you cared about (a follower's trust, an estate day), or only slow you down?
3. Should **Malt** be able to be seduced by Zelt's offer at all, or is she always loyal and the temptation is only a scene?
4. Do you want the **Felt Kingdom** to be an end state (a finale) or something you keep playing in?
5. Which plot do you prefer to lead with: **political (A)**, **open war (B)**, **family (C)**, or the **combined spine** recommended above?

---

# The war design (Nate, 2026-12-27) (PROPOSED, DRAFT)
**Open War is the central storyline.** Political intrigue, family tension, diplomacy and defections are supporting elements. The sections above (the five plot options, the "three chances" sketch) are superseded where they conflict with this one. Names are working titles; every new character is proposed, adult and unregistered until built. Anything not listed under "Established" at the top is an open proposal.

## How the war is won (established)
Winning three battles alone does **not** win the war. The player must:
1. **Drive back the southern armies.**
2. **Defeat or capture their commanding generals.**
3. **Capture Zelt City and Fau City.**
4. **Establish a postwar political settlement** (the shape of it is open; the Felt Kingdom is one proposal).
The three battles are the three groups of 200 (below). Whether a lost battle can be retried, and what defeat costs, are **open**.

## The enemy: Fau Silver and Zelt Gold
- **600 troops (Zelt Gold and Fau Silver combined), in 3 groups of 200** (established). Each group leads one of the three principal battles, under its own general.
- Units (established): **crossbowmen, riflemen, gunmen, bombardiers, trebuchets, mages, mounted knights, foot soldiers, pikemen and Rough Rider gunmen.**
- **Fau has its own distinctive, highly capable elite force** (established). *Proposal:* the **Silver Vanguard**, elite knights with forge-made arms and a gunline. **A smaller faction prefers caution and might cooperate with Markmel** (established). That faction is Knight-Commander Ilsa Brandt's, and it is the reason Fau may partly take your side (the hidden 10 percent roll).
- Suggested split (to tune): Battle 1 **Zelt Gold** (mercenary guns and bombardiers, the money), Battle 2 **Fau Silver** (knights, pikes and trebuchets, the steel), Battle 3 **Silver and Gold together** (mages, the best of both, and the two leaders close behind).
- **Rough Rider defection (established).** The player has **several opportunities** across the campaign to persuade the Rough Rider gunmen to defect. Their female commander (working title **Captain Renna Voss**) becomes a **recruitable follower** if the player **holds the title of King or Emperor, successfully negotiates her defection and guarantees her safety within Markmel**. This is a **separate mechanic from the 10 percent chance that Fau's cautious faction sides with Markmel**. *Proposal:* one chance per battle, and each defection takes real units out of the enemy's ranks.

## Your army (established unless marked as a proposal)
- **Which army you lead depends on your political path:**
  - **King or Emperor:** you create the **Imperial Army of Markmel**, bearing **your crest** and **your chosen military color**.
  - **Knight:** **Queen Mari offers you the rank of General within her Royal Purple Army.**
  - Both paths get **comparable army command mechanics** and a **unique General Uniform** (a wardrobe outfit, free, never used up). On the King or Emperor path the uniform is in your chosen color and your leaders wear your crest; on the Knight path it is in Royal Purple.
- *Proposal for the color list:* blue, green, red, orange, teal, black and white, with **gold and silver left to the enemy and purple to Queen Mari's Royal Purple Army**.
- **Base army: 200 troops.** **Recruits from Kingdoms 1 to 7: up to 20 each**, so the **maximum initial strength is 340**. **Estate-owning followers improve recruitment negotiations.** (Link to the Union of Houses and the Nine Kingdoms Covenant planned for Kingdom 9 is a proposal.)
- **Divisions:** **5 by default, expandable to 10.** **Previously recruited followers can return as division commanders, even when outside the active party.** **Followers cannot permanently die in battle.** A follower who loses a fight is carried back to where you left them, or to Markmel's main inn (proposal).
- **Markmel units (established):** Mounted Knights, Foot Knights, Spearmen, Mages and Longbowmen.
- *Proposal:* a follower's perks and role shape their division (a smith's division is better armed, a healer's holds longer). Preparation uses existing systems (gold, followers, crafting, estates).

## What the battles look like (all OPEN, a first sketch)
- **Not thousands on screen.** Each battle is a small tableau: a few squads per side, each squad standing for a division, with the generals and key followers visible.
- Two layers (a working idea; **the exact division combat and troop counters are not decided**): a **command table** where you assign divisions to a line (one possible counter system: knights beat bowmen, pikes beat knights, guns beat pikes, mages beat guns, bowmen beat mages), then **key fights** where you and your party take on an enemy general or an elite squad. Winning key fights shifts the odds for the divisions; breaking all divisions breaks the army and exposes the general.
- **Followers never die in battle** (established). A follower who loses a fight is carried back to where you left them, or to Markmel's main inn (proposal), and rejoins afterwards.
- **Enemy generals** also fight key fights and each leads a group. Capturing one ends that group.
- Division strength (a first sketch): units x type matchup x morale x commander bonus, with the follower's perk and the preparation checklist as modifiers.

## The war in three battles
| Battle | Enemy group (200) | Leader | Notes |
|---|---|---|---|
| 1 | Zelt Gold | A mercenary general (to name) | Guns and bombardiers; bribable. Renna Voss's first chance to defect. |
| 2 | Fau Silver | A knight-general (to name) | The Silver Vanguard; Ilsa's cautious faction may stand aside here. |
| 3 | Silver and Gold | Both leaders close behind | Mages and the best of both; last Rough Rider chance; then the capture of Zelt and Fau. |
**Open:** whether the army carries its losses between battles or is reinforced or refilled between them, and what a lost battle costs. One proposal is that losses carry over with a few days to rest, which would make your 200 plus up to 140 allies a resource spent across the whole war against the south's 600.

## Mari, Malt and the war (carried over)
Mari wants evacuation and talk first, and she is the one who can stop the war on the first days if the family is whole. Malt wants to prove herself, and Zelt's envoy tries to reach her (see above). Both can serve as **commanders or advisers**. On the Knight path, Queen Mari herself offers the rank of General in her Royal Purple Army, the quieter alternative for a Knight who does not want a crown. Whether Malt can genuinely be persuaded to betray Mari is **open** (see below).

## Build slices (proposed order)
1. **Imperial Army data:** units, colors, General Uniforms (data in `data/*.json`, wardrobe styles).
2. **Muster:** the recruitment screen, allied recruits, divisions and follower leaders (new state in `defaults()`).
3. **Battle engine:** the command table and key fights (new behavior in `js/`).
4. **The southern armies and generals:** three groups of 200, Fau's Silver Vanguard, Renna Voss and the defection chances.
5. **The war chain:** the trigger, the five days, the three battles, capture, and the Felt Kingdom.
Each slice by the manager-update pattern; old saves load untouched.

## Open design questions (not yet decided)
1. **Battle retries and defeat:** can a lost battle be retried, and what does a loss cost (never items, followers or saves is the proposal)? What happens after repeated losses?
2. **Reinforcements:** are there reinforcements or a refill between battles, or do losses carry over?
3. **Division combat and counters:** the exact rules (division size, type matchups, morale, commander bonuses).
4. **Malt:** can she genuinely be persuaded to betray Mari, or is the temptation only a scene?
5. **Southern leaders and commanders:** final names (Corvane, Hale, Brandt, Linden, Voss and the three generals are working names).
6. **Postwar settlement:** the political structure and whether the **Felt Kingdom** is formed, who rules it and what happens to the captured leaders.
7. **Color list:** confirm gold, silver and purple stay off the player's choices.

---

# Kingdom 10: The Legacy of the Crown (PROPOSED, DRAFT)
Nate, 2026-12-27. **Central victory and defeat mechanics are the foundation** (the Open War above). The three endings, governance, Crown Estates, banners, rebellion quests, achievements, act titles and romance/consort options below are **proposed additions, not established canon.** This remains planning only (not authorization to implement or to merge into `main`). Names use the established set (Queen Mari Melos, Princess Malt Melos, Markmel Kingdom, Queen Mari's Royal Purple Army). Southern names stay working names.

Kingdom 10 is **one central storyline with three paths to power**, not three campaigns. It gives CODEMARK its first major **world-altering ending** instead of only a title, achievement or item.

## Three endgame states
| Ending | Shape |
|---|---|
| **I. The Eternal Knight** | Indefinite royal service. No forced ending, coronation or southern war. |
| **II. The Sovereign's Triumph** | Victory in the war, territorial rule over two kingdoms. |
| **III. The Fallen Crown** | Defeat, exile and rebellion; an exclusive storyline, never a game over or a forced reload. |

### Ending I: The Eternal Knight
- Serve Queen Mari as a Knight or General; command the Royal Purple Army when required; keep adventuring.
- Romance Mari or Malt without ascending; own estates; keep followers.
- Ascend to King or Emperor **later**, when (or if) the player wants. The player decides when sovereignty happens.
- It must **not feel like an inferior ending**: prestige, command and relationships without governing.

### Ending II: The Sovereign's Triumph
After defeating both southern armies and their generals and capturing Zelt and Fau, the player rules two territories: **Markmel Kingdom** (the original royal land) and the **Felt Kingdom** (the former Zelt and Fau territories).
- **Postwar decision (proposed):** the **Dual Crown** (Markmel and Felt stay separate kingdoms under the player's authority) or the **United Crown** (both united under one name the player picks).
- **Governance menu** (new, from the royal palace or the planned EndGame menu; see [endgame-age-of-legacy.md](endgame-age-of-legacy.md)): any follower you have recruited, **even from Kingdom 1**, can be appointed **Regional Governor, Royal Chancellor, Military Commander, Estate Lord or Lady, Royal Ambassador or City Steward**. (An old companion from the start of CODEMARK as governor of Fau is the point: the whole journey becomes consequential.)
- **The Six Crown Estates** (former southern aristocracy and merchant class):
  | Estate | Region | Proposed identity |
  |---|---|---|
  | I | Zelt | Merchant's Manor |
  | II | Zelt | Golden Vineyard |
  | III | Zelt | Coastal Residence |
  | IV | Fau | Commander's Estate |
  | V | Fau | Highland Manor |
  | VI | Fau | Cavalry Estate |
  You can keep them, grant them to followers, and visit and manage them with the established estate mechanics. Appointed followers normally stand outside their estates, can still be talked to, and can be recruited back into the active party.
- **A kingdom that reflects your victory:** your **crest and army color** appear on castle banners, town squares, royal soldiers, Crown Estates, castles and government buildings, inns and town entrances, gates and outposts, guards and patrols, estate banners and military uniforms. **NPC dialogue recognizes you as the reigning King or Emperor.**

### Ending III: The Fallen Crown
Losing the war unlocks an **exclusive concluding storyline with permanent consequences**, not unlimited retries.
- **Part 1, The Exiled Sovereign:** after Markmel's army falls, you and selected key followers escape into hiding. Loyalist rebels shelter you at a secluded estate on the outskirts of Markmel, which becomes the resistance headquarters. Markmel falls under southern military occupation. **You keep your inventory, abilities and relationships.** Zelt and Fau become **permanently unavailable for conquest on this playthrough.**
- **Part 2, The Return of the Crown:** a shorter, more personal campaign that relies on followers, loyalists and personal combat, not a second army campaign. Proposed quests: *The Hidden Crown* (reconnect with loyalists), *Gathering the Resistance* (rally former followers), *The Occupied Kingdom* (undermine the regime), *Return to Markmel* (challenge the occupiers), *The Last General* (defeat the general who maintains the occupation), *The Restored Crown* (reclaim Markmel).
- **Liberation outcome:**
  | Endgame reward | Original victory | Successful rebellion |
  |---|---|---|
  | Markmel sovereignty | Yes | Yes |
  | Felt Kingdom | Yes | No |
  | Kingdom unification | Available | Unavailable |
  | Six southern estates | Available | Unavailable |
  | Southern governorships | Available | Unavailable |
  | Personal crest in Markmel | Yes | Yes |
  | Exclusive storyline achievement | Yes | Yes |

## The story in six acts (proposed titles)
**Act I, A Kingdom in Waiting.** You arrive in Markmel, meet Mari (stability, diplomacy, established authority) and Malt (ambition, renewal, a wish for recognition). Zelt has money and wants royal legitimacy; Fau has force and wants political dominance. The south tolerates Markmel's leadership but fears a stronger, expansionist Markmel.
**Act II, The Ascension.** Royal quests, reputation and alliances. You may align with Mari (stability) or Malt (renewal), then choose a path to power:
| | Knight | King | Emperor |
|---|---|---|---|
| Governing authority | Limited | Royal | Imperial |
| Military | Royal Purple Army | Royal Army | Imperial Army |
| Army crest | Markmel | Player's crest | Player's crest |
| Army color | Purple | Custom | Custom |
| War automatically triggered | No | Yes | Yes |
| Military rank | General | Sovereign | Supreme Commander |
| Territorial ambitions | Defensive | Kingdom expansion | Imperial expansion |
**Act III, Royal Romance and Succession.** Romance with Mari or Malt is **independent of political alignment**. *The Royal Union* (Mari): a gradual relationship; marriage can share royal authority; you may stay a royal consort or formally ascend. *The New Dynasty* (Malt): a relationship of loyalty and growth; marriage opens a succession path and Mari may eventually recognize the couple's claim. **Romance never triggers the war; formal ascension to King or Emperor does.**
**Act IV, The Southern Ultimatum.** After the coronation, Zelt and Fau issue a shared ultimatum demanding concessions. You get **five in-game days**:
| Day | Quest |
|---|---|
| 1 | The Southern Ultimatum: meet the Royal Council. |
| 2 | Raising the Banners: establish your military identity. |
| 3 | Calling Old Friends: recruit former followers as commanders. |
| 4 | The Seven Kingdoms: negotiate allied reinforcements. |
| 5 | The Gathering Storm: finalize divisions and prepare. |
**Act V, The War of Two Banners.** Zelt Gold (wealth, military technology) and Fau Silver (military strength, elite warriors), 600 troops. Battle I, *The Golden Offensive* (200); Battle II, *The Silver Advance* (200, Fau's elite); Battle III, *The United Banners* (200). Then *The Fall of the South*: defeat the generals and capture both cities. The Rough Rider defection, Fau's cautious faction, intrigue and family tension are **optional developments inside this campaign**, not separate storylines.
**Act VI, The New Order.** The player's title shapes the settlement (proposed): **King** unifies Markmel, Zelt and Fau under one crown with regional autonomy; **Emperor** builds a multi-territory empire with regional governors and more central authority; **Knight** keeps serving Mari and may ascend later, which unlocks the war. The Knight path stays available after the main story, so the war can be postponed indefinitely.

## World states and the save model (recommendation)
Keep the ending system to a **small number of persistent world states**, in one new state object added to `defaults()` (old saves load untouched), with independent progression values for political alignment, romance, royal title and war status. **Only acquiring sovereign authority triggers the war.**
| World state | Description |
|---|---|
| Royal Service | Knight path; no war started |
| Coronation | King or Emperor; the southern conflict is triggered |
| Open War | Active military campaign |
| Dual Kingdoms | Victory; separate territories |
| United Kingdom | Victory; unified territories |
| Occupied Markmel | Defeat; rebellion available |
| Restored Markmel | Rebellion complete; southern conquest locked |
Fits the planned **EndGame, Legacy** menu and keeps exploration, relationships, estates and follower interactions available after the story ends.

## Journal structure (proposed)
*The Crown of Markmel* (main story and politics), *Service to the Crown* (Knight progression), *The Royal Union* (Mari romance), *The New Dynasty* (Malt romance), *Ascension* (becoming King or Emperor), *The Southern Ultimatum* (war preparation), *The War of Two Banners* (campaign), *The New Order* (postwar governance and endgame). For the Fallen Crown: *The Hidden Crown* through *The Restored Crown*.

## Proposed achievements
| Achievement | Requirement |
|---|---|
| The Eternal Knight | Attain the rank of Royal General without ascending. |
| The Crown of Markmel | Become King. |
| The Imperial Age | Become Emperor. |
| Conqueror of Two Banners | Capture Zelt and Fau. |
| The Dual Crown | Maintain Markmel and Felt as separate kingdoms. |
| One Crown, One Kingdom | Unite both territories. |
| The Sovereign's Gift | Grant an estate to a follower. |
| The Crownless King | Begin the rebellion storyline. |
| The Crown Restored | Liberate occupied Markmel. |
(Icons are a later UI decision. There is no achievements system in the game yet, so these would ride on the existing crest awards or a new small list.)

## Points to reconcile with what is already written (for Nate)
1. **War trigger.** Earlier: the south attacks only when it senses it can win, and the war "does not have to happen". Here: a coronation **automatically** triggers it through an ultimatum. Reconcile: is the ultimatum always issued, and can the player accept its concessions to avoid war, or does the hidden threat value only decide how and when it arrives?
2. **Defeat resolves the retry question, but not what counts as losing.** Losing the war leads to the Fallen Crown with no retries. Does one lost battle lose the war, two of three, or a failed final defense? (This replaces the earlier "three chances" and the "occupation, then a treaty" sketch.)
3. **King versus Emperor versus the player's choice.** Ending II lets the player choose the Dual or United Crown; Act VI ties the settlement to the title (King unifies, Emperor builds an empire). Is the title the default and the Dual or United choice a separate decision, or does the title decide?
4. **"Felt Kingdom".** Here it names the conquered southern territory. The earlier text used it for the combined state. Which is final?
5. **Romance, consort and the existing crown pathways.** The Markmel doc has Knight, King (Mari remains Queen, needing max romance, the Gold Union Ring and two endorsements), King (Malt crowned) and Emperor (Rachel). The royal consort option, and "Mari may recognize the couple's claim" for Malt, are new. How do they sit with those gates?
6. **Emperor path and the army.** The Emperor path already needs Mari and Malt as advisers and four Royal Guards. Is the Imperial Army available only at that point, or at coronation?
7. **Knight and the war.** If a Knight ascends later, does the war start then, with a Royal Purple Army that becomes the Imperial Army or Royal Army?
8. **Scale of the banner and crest rendering.** Crest and color on every castle, inn, gate, guard and uniform is a large rendering and data slice of its own. Proposed as one slice after the war.
9. **Governance and follower homes.** Appointed followers stand at their estates; the follower "home" and estate systems would need a small "post" field. Proposed as data-first.
10. **Malt's betrayal** and the **final southern names** stay open as before.


---

# Kingdom 10: The False Peace (Nate, 2026-12-27)
**Established rules** (the marriage-rescue quest and the partial acceptance of the ultimatum are a collaborator's suggested additions, noted as proposals below):
- Remaining a **Knight does not trigger the war**.
- Becoming **King or Emperor triggers the Southern Ultimatum**.
- **Rejecting** the ultimatum begins the **five-day** preparation period.
- **Accepting** the marriage arrangement **delays the conflict by four days**.
- The **failed abduction of Queen Mari initiates the war regardless**.
- **Malt's fate** creates an additional personal storyline inside the campaign.
- **Both routes converge into the same real-time military conflict.**
- **True diplomatic peace is impossible** once the sovereign storyline is activated.
- Use the established names: **Queen Mari Melos** and **Princess Malt Melos** (never Mirellia or Malty).

## Act I, The Foreign Crown
After the coronation, a **southern diplomat** arrives at the royal palace. He congratulates the new sovereign, then the talk turns hostile, questioning the player's **foreign origins**, **legitimacy**, **growing influence over Mari and Malt** and **intentions toward the surrounding kingdoms**. He presents a **joint ultimatum from Zelt and Fau**:
1. The player must **abdicate** and return sovereign authority to Queen Mari Melos.
2. **Princess Malt Melos** must be **surrendered for a political marriage** to a southern prince.
3. Markmel must **recognize the marriage as a guarantee of peace**.
The south exploits its long hostility toward Malt while seeking a **legitimate claim to Markmel through marriage**. (This replaces the earlier idea that the war starts only when the south senses it can win: the ultimatum is the trigger, and the intentions were never peaceful.)

## Act II, The Ultimatum (two routes, one war)
| Route | What happens |
|---|---|
| **Reject** | Refuse the demands. **Five days** of military preparation, then **The War of Two Banners**. |
| **Accept** (marriage arrangement) | The south departs, apparently satisfied. **Four days of false peace**; on the **fourth night an attempt to abduct Queen Mari fails**, which exposes the agreement as insincere. **Mari asks for military help** and the **five-day preparation** begins. (So an accepting player has nine days from the ultimatum to the first battle.) |
Both routes reach the same real-time campaign.

## Act III, Four Days of False Peace
Markmel looks peaceful for four days. The south never meant to coexist: it wanted **control over both members of the royal family and the player removed from power.**

## The Fate of Princess Malt (proposed quest: The Stolen Rose of Markmel)
If Malt was surrendered, the player must eventually **secure her freedom**.
- She feels **betrayed**; the relationship is **significantly damaged**, and the harm is greatest if the player romanced her.
- Mari asks the player to **bring her daughter home**.
- Malt is held in **one of the southern royal residences**. Rescuing her unlocks a **reconciliation storyline** and a chance to rebuild the relationship.
| | Refusing | Accepting |
|---|---|---|
| **Mari** | Grateful but concerned about war | Deeply conflicted about sacrificing her daughter for peace |
| **Malt** | Grateful that the player defended her | Feels abandoned and betrayed |
| **Southern leaders** | Immediately hostile | Temporarily satisfied, but still pursuing control |
Dialogue differs without separate campaigns.

**Two details to resolve (proposals):**
1. **Does accepting require abdication?** Recommended: **no.** Separate the demands. The player refuses abdication but agrees to *negotiate* Malt's marriage as a compromise; the southerners pretend to accept, then betray Markmel. The player keeps the King or Emperor title, which avoids complications with the army and governance.
2. **The southern prince.** Introduce a **named prince** from an influential southern noble family seeking his own claim to Markmel (working name: **Prince Lucan Aldermere**, a proposed character). After the conquest the player can confront him directly.

**Design care (for Nate):** Malt is an adult with her own voice. Whatever the player chooses, Malt should **speak for herself** in the scene, and the quest must never treat her as an object. Open options: she may **refuse and be protected**, **be taken against her will** (the betrayal route), or, if her rehabilitation and trust in the player are high, **volunteer** to go as the player's secret eyes in the south (turning betrayal into a shared plan). Which of these exist is **open**; keep the marriage plot political and non-sexual.

---

# Kingdom 10: Real-Time Warfare (Nate, 2026-12-27) (REQUIREMENT)
**Real-time combat is a core design requirement**, not an optional feature. It draws on the large-scale battles of the real-time strategy genre while keeping CODEMARK's RPG combat. It is **not** turn-based, a card system or an automatic statistical simulator. This **replaces the earlier "command table, then key fights" sketch**.

## The battlefield
- Divisions **move simultaneously**; **cavalry charges** and **infantry engagements**; **longbowmen, crossbowmen and riflemen** fire from range; **mages** cast offensive and defensive spells; **bombardiers and trebuchets** give siege support; **enemy commanders respond** to the battlefield; **the player fights directly**. Several engagements happen at once, chaotic and intense.
- **Player commands (proposed):** Advance, Charge, Hold, Defend (an assigned position), Focus Attack (a selected enemy), Regroup (around the commander), Retreat. **Followers appointed as generals or division commanders act on their own battlefield intelligence**, so the player is not forced to micromanage.
- **Enemy intelligence:** build on the existing **Real Battles and Enemy Intelligence** systems rather than a separate engine (Enemy Intelligence is already in the game; follower combat orders shipped in the v0.40 line). Enemy divisions should **flank, hold formation, protect ranged units, defend their generals, reinforce struggling divisions, retreat when overwhelmed and react to the player's position and performance.** **Unit counters influence effectiveness; they do not decide outcomes automatically.**
- **Visual scale and performance:** do not draw all 200 to 340 friendly and 200 enemy troops. Use **representative squads with an underlying division strength**, so it looks like a large battle and runs on desktop and mobile.
- **The RPG stays central:** the player can personally fight enemy generals, fight beside divisions, use equipped weapons, magic and abilities, help overwhelmed followers, challenge elite units and feel battlefield consequences. **Followers cannot permanently die**; a defeated follower is transported away under the established rules (back to where you left them, or to Markmel's main inn).

## Battle phases
| Phase | Gameplay |
|---|---|
| Preparation | Recruit, appoint commanders and position divisions (a command interface is fine here). |
| Engagement | Continuous real-time combat. |
| Escalation | Enemy reinforcements, elite units and commanders engage. |
| Resolution | Defeat or drive back the enemy army. |
| Conquest | Advance toward enemy cities. |

## Name: a conflict to resolve
The proposed title was **"Real Battles III: Crowns at War"** (I, personal combat; II, advanced enemy intelligence and follower combat; III, army divisions and territorial conquest). **Real Battles III to V already shipped** (v0.40 to v0.40.x), so that numbering is taken. Suggested name: **Real Battles VI: Crowns at War** (or "Crowns at War" alone). **Open.**

---

# Kingdom 10: Sovereignty, the Royal Council and the Postwar World (PROPOSED)
Nate's collaborator's additions; "proposed extensions, not finalized mechanics". **Focus: make sovereignty, command and the consequences of war meaningful, not add more plot branches.**

1. **The Royal Council** (unlocked at coronation): Royal Advisor (politics, diplomacy), Grand Marshal (military), Royal Treasurer (income), Ambassador (Kingdoms 1 to 9), Governor of Zelt, Governor of Fau. The player appoints, replaces or dismisses eligible followers. **Mari and Malt keep their own unique royal positions** based on their relationships with the player, not ordinary appointments.
2. **Royal Treasury** (lightweight; not an economic simulator): income from Markmel, Zelt and Fau plus personal estates, guard and military upkeep, optional improvements, a balance that funds construction and recruitment.
3. **King and Emperor differ after victory** (not in the war): Royal Council or Imperial Council; Royal or Imperial Palace; Royal or Imperial Generals; Governors or Imperial Governors; Lord and Lady or Duke and Duchess; Royal or Imperial administration; a Royal Sovereign or Imperial Sovereign uniform. **Both keep the choice to keep the kingdoms separate or unite them**, so the title does not remove that decision (this resolves the earlier King versus Emperor point and supersedes Act VI's "King unifies, Emperor builds an empire").
4. **The Coronation Ceremony:** choose the title, confirm the crest, choose the army color, receive the ceremonial uniform, invite current and chosen former followers, receive recognition from Mari and Malt, unlock the Royal Council. A romance ascension could get a more intimate ceremony, with the formal coronation separate.
5. **Military readiness UI:** division statistics instead of managing 340 individual troops. Example (illustrative): Imperial Army, Ready, personnel 280, divisions 5 of 10, morale 86 percent; Mounted Knights 60 (90 percent), Foot Knights 60 (85), Spearmen 70 (95), Longbowmen 50 (80), Mages 40 (75). Readiness comes from commanders, morale and preparation. **Follower specialties shape their divisions:** mages improve magical divisions, archers ranged, warriors infantry, experienced riders cavalry, merchants and estate owners improve recruitment and logistics.
6. **Follower estate ownership:** three arrangements: **Personal Estate** (player owns and manages), **Granted Estate** (follower owns and manages), **Royal Appointment** (the Crown owns, an appointed follower manages). A granted follower is **never unavailable**: you can visit, invite them back into the party or appoint a replacement. Their home becomes the estate. Kinship and romance followers get unique dialogue when granted an estate.
7. **Sovereign privileges:** free inns in controlled territory, a permanent royal guard, royal stables and military facilities, royal transport between Markmel, Zelt and Fau, cheaper or free building on crown land, unique royal clothing, armor and ceremonial weapons, audiences with governors. They should not remove the existing economy or difficulty.
8. **Markmel after defeat** (reuse the map; change NPCs, banners, dialogue, patrols and states): *before the war* royal guards, normal merchants, an open palace and standard Markmel banners; *under occupation* southern banners, hostile patrols and a restricted palace; *after liberation* your crest and colors, royal guards back and citizens who recognize your restoration.
9. **The Royal Residence** (after victory or a successful rebellion): customizable, with a Throne Room, Royal Chambers, Council Chamber, War Room, Royal Gardens, Treasury, Royal Armory and a **Hall of Crests** (family crests from earlier kingdoms, Sovereign Beast achievements, key milestones).
10. **The Festival of the Crown** (one time, after the war): former and current followers gather, a parade in your colors, allied kingdoms recognized, talks with Mari and Malt, division commanders honored, governors appointed, and **the decision to unite or separate Markmel and Felt**. Then normal play resumes.
11. **Not the last ending:** the title follows the player into later kingdoms (dialogue, diplomacy, quests). The player can leave Markmel under a trusted governor and keep exploring, including Sovereign Beast quests.

## Proposed development priorities
| Priority | System |
|---|---|
| P0 | Knight, King and Emperor progression; Mari and Malt romance and succession; the war campaign and permanent outcomes; territory ownership, crests and faction colors |
| P1 | Six Crown Estates and follower appointments; Royal Council and governance; coronation and postwar celebrations |
| P2 | Royal Treasury; royal residence customization; diplomatic recognition in future kingdoms |
My addition: **real-time battle prototype first** (a small battle with squads, commands and one general), because every P0 war item depends on it and it is the biggest unknown for desktop and mobile performance.

## Updated points to reconcile
- **Resolved:** the war trigger (a coronation triggers the ultimatum; no true peace), the King and Emperor settlement (the Dual or United choice stays with both), and the battle model (real-time).
- **Still open:** what counts as losing the war (one lost battle, two of three, or a failed final defense), the Real Battles name, Malt's agency in the ultimatum, the southern prince's final name, whether acceptance needs abdication (recommended no), the Emperor path's existing gates (Mari and Malt as advisers plus four Royal Guards) against an army available at coronation, and how the Knight's Royal Purple Army becomes the player's own army if a Knight later ascends.

---

# Kingdom 10: The Three Territories and the Royal Rivals (revised edition, Nate, 2026-12-27)
**Established:** the character names and relationships below. **Proposals:** town names, military specialties, land proportions and postwar fates. This section **supersedes** the earlier southern working names (Grand Syndic Vesna Corvane, High Marshal Torben Hale, Knight-Commander Ilsa Brandt, Pierce Linden and **Prince Lucan Aldermere**) and the earlier lists of "six Fau generals" and "two Zelt generals". **The totals are 8 generals for Fau and 4 for Zelt.** Immediate priority: **geography, accessibility, settlements and NPC incorporation before the full war campaign.**

## Geography: one large continental region, three competing powers
| Region | Land share | Identity |
|---|---|---|
| Markmel | 30% | Royal capital, fertile countryside, coastal settlements |
| Central Territories | 35% | Independent towns, grasslands, forests, rivers |
| Zelt | 18% | Wealthy merchant settlements, farmland, aristocratic estates |
| Fau | 17% | Fortifications, military academies, cavalry grounds, estates |
The two offshore islands stay additional explorable territory, with their access routes preserved. The central lands must be big enough for real-time battles **without fighting inside towns**.

## The six neutral towns (provisional names)
| Town | Identity | Strategic importance |
|---|---|---|
| Greenford | Agricultural | Food and supplies |
| Ashbridge | River crossing | Transportation |
| Goldwick | Merchant town | Trade and financing |
| Silverbrook | Craftsmen and smiths | Military equipment |
| Oakmere | Rural settlement | Recruitment |
| Westhaven | Travelers and merchants | Commercial routes |
Each town may align with Markmel, Zelt, Fau or stay neutral, which can change reinforcements, supplies, guards and banners, patrols, and where the enemy sets up positions. The preparation days can include negotiating with these towns as well as recruiting from Kingdoms 1 to 7.

## The rival princes
- **Prince Luke Urode de Fau, the Silver Prince.** Madly in love with Princess Malt, who does not return it. He commands a highly capable military and sees marriage as both desire and opportunity. **Malt does not want him killed** even though she rejects him. He is romantically obsessed and misguided, and could become a sympathetic rival or eventual ally.
- **Prince Henri Mercant de Zelt, the Golden Prince.** Wants Queen Mari and openly says so. Younger than Mari, he wants her crown and kingdom. She despises him and rejects him completely. He is possessive, corrupt and driven by power.
- Neither prince's feelings are returned. Luke's route is a reconciliation; Henri's is a downfall.
- **Fates (proposed):** Luke can be captured and spared at Malt's request, can renounce his claim to Markmel, may later become a follower or regional commander, and **must recognize Malt's right to reject him**. Henri can be defeated and stripped of authority; Mari strongly opposes letting him keep power; he can be imprisoned or exiled. Conquering Fau can be an honorable resolution; conquering Zelt is the defeat of a corrupt system.
- This replaces the earlier "prince" as the one pursuing Malt's hand: the ultimatum's marriage demand now names **Luke** (Fau). Whether Henri's interest in Mari adds a second demand is **open**.

## The Eight Generals of Silver (Fau), led by Prince Luke ("The Silver Brotherhood")
| # | General | Specialty (proposed) | Disposition |
|---|---|---|---|
| 1 | Bailian Ibel de Fau | Elite knights and heavy cavalry | Honorable |
| 2 | Tiberias Jeru de Fau | Cavalry strategy and military intelligence | Potential defector; allied with the Rough Riders |
| 3 | Sibila Grey de Fau | Rough Riders and mounted ranged combat | Potential defector; deeply in love with Bailian |
| 4 | Firuz Afra de Fau | Veteran infantry and versatile melee combat | Loyal warrior |
| 5 | Odo Germa de Fau | Heavy infantry, two-handed weapons, frontline assaults | Fearless |
| 6 | Almaric Velbi de Fau | Infantry command, defensive formations, siege defense | Disciplined |
| 7 | Godric Ibel de Fau | Grand strategy and combined arms | Honorable mentor (older relative of Bailian; senior commander; may be recruitable after Fau surrenders) |
| 8 | Hospin Thewel de Fau | Protective infantry and battlefield healing | Compassionate (warrior-healer and spiritual adviser; helps arrange an honorable surrender) |
Almaric is **not** a battle mage; he is an experienced military commander. The brotherhood is old friends and honorable veterans serving a prince whose ambitions pulled them into an unnecessary war. **Achievement: The Eight Silver Banners** (secure the surrender or allegiance of all eight).

## The Four Generals of Gold (Zelt), led by Prince Henri
| # | General | Specialty (proposed) | Disposition |
|---|---|---|---|
| 1 | Reis Chat de Zelt | Bombardiers and siege warfare | Ruthless |
| 2 | Guy Luis de Zelt | Heavy cavalry and offensive infantry | Arrogant |
| 3 | Temar Thom de Zelt | Elite militarized knights (the Golden Guard) | Fanatical; thinks Markmel deserves conquest |
| 4 | Heron Finch de Zelt | Mercenaries, financing and artillery logistics | Manipulative; prefers bribery; may surrender when Zelt's prospects collapse |
Zelt relies on wealth, hired expertise, advanced weapons and corruption, not widespread loyalty.

## The Rough Rider alliance (optional storyline)
A **female Rough Rider commander** (potential defection and recruitable follower), **Tiberias** (military ally) and **Sibila** (close friend of the commander, in love with Bailian). Instead of one random roll, **individual relationships** with these characters improve the odds of winning their loyalty. If Sibila defects she may ask: *"Bailian is loyal to Fau, not to this war. Please, if you defeat him, spare his life. I will convince him to serve you."* Capturing Bailian can unlock him as a follower, with Sibila's help. This keeps the Rough Rider defection **separate from** the 10 percent cautious-Fau chance (the cautious faction is now Tiberias, Sibila, Godric and Hospin).
- **Open:** is Sibila herself the Rough Rider commander, or is the commander a separate woman (the first table lists Sibila under Rough Riders; the alliance text lists a separate commander)?

## Army structure and the three battles
**600 enemy troops** (established): **Fau 400** (8 generals, about 50 each on average, 67%) and **Zelt 200** (4 generals, about 50 each, 33%). Divisions need not be equal; elite commanders may lead smaller, stronger forces.
| Battle | Generals | Troops | Location (proposed) |
|---|---|---|---|
| I, The Golden Offensive | Reis, Guy, Temar, Heron | 200 | Western central grasslands |
| II, The Silver Advance | Firuz, Odo, Almaric, Hospin | 200 | Eastern central plains |
| III, The Crown's Last Stand | Bailian, Tiberias, Sibila, Godric (if still loyal) | 200 | Southern frontier |
| Conquest of the South | Remaining generals and both princes | Zelt and Fau | The two southern kingdoms |
A defection before a battle removes or reduces that general's contribution. Surviving generals regroup in Zelt or Fau for the territorial conquest and sieges.

## Inspiration (documentation only)
The southern factions draw broad **thematic** inspiration from the 2005 film *Kingdom of Heaven*: morally divided medieval leadership, honorable commanders serving questionable rulers, competing claims to a crown, and loyalties that cross factions. **Nothing from the film is used in game data, dialogue, art or names beyond the names Nate chose.** Each character's history, look, lines, relationships and outcomes are developed independently for CODEMARK, with **no visual likenesses** and no recreated scenes or events. The principal contrast: **Fau carries the honorable, pragmatic and capable archetypes (a brotherhood with internal disagreement), Zelt carries aristocratic entitlement, corruption and opportunism.** Fau must **not** read as an evil kingdom; the player fights two kingdoms of people with their own principles, and an enemy general may become a trusted follower. The same spirit shapes the neutral territories, fortified cities, formations, diplomacy and honorable treatment of defeated commanders.

## Instructions for the build (in order)
1. Expand the continental landmass significantly (new territory in the map).
2. A substantial central neutral region with at least six independent towns and several open grassland battlefields.
3. Preserve both island access routes.
4. Clear geographic boundaries between Markmel, Zelt and Fau.
5. Replace Lucan with **Prince Luke Urode de Fau**; add **Prince Henri Mercant de Zelt**.
6. Lock in the twelve approved general names (8 Fau, 4 Zelt) and their relationships.
7. **Geography, accessibility, settlements and NPC incorporation first; the full war campaign later.**

---

# The war timeline, the Seven-Day War and the Crownlands wildlife (Nate, 2026-12-27) (PROPOSED, DRAFT)
Defaults and mechanics here are proposals; troop recovery rates and reinforcement limits are still to be finalized.

## Standard war timeline (one full in-game day between battles)
| Day | Event |
|---|---|
| 1 to 5 | Military preparation, recruitment and diplomacy |
| 6 | Battle I, The Golden Offensive |
| 7 | Recovery and reinforcement |
| 8 | Battle II, The Silver Advance |
| 9 | Recovery and reinforcement |
| 10 | Battle III, The Crown's Last Stand |
| 11 onward | Pursuit of enemy generals, sieges, and the capture of Zelt and Fau |
The **False Peace route adds four days before day 1**. That is a **minimum 10-day campaign (14 days by the False Peace route)** followed by an open-ended conquest phase. The one-day gap applies to the **three scheduled major battles only**; pursuing generals, taking settlements, sieges and small patrol fights happen in real time as the player moves.
**Recovery days:** rest and heal, reorganize divisions, replace or reassign commanders, recruit remaining allied reinforcements, negotiate defections, visit friendly or neutral towns, repair and resupply, talk with Mari, Malt and the commanders, and keep exploring and hunting. **Troop losses persist between battles** (no automatic full refill), which makes the first two battles consequential. This resolves the earlier open question about reinforcements: limited, not a full refill (recovery rates still open).

## The Seven-Day War (optional speed challenge)
The player keeps the five-day preparation window but may declare the army **Ready for War** early from the military command menu. The enemy still musters its planned forces; starting early is an opportunity, not an easier campaign.
| Day | Standard | Seven-Day |
|---|---|---|
| 1 | Preparation | Preparation |
| 2 | Preparation | Preparation |
| 3 | Preparation | Battle I |
| 4 | Preparation | Recovery |
| 5 | Preparation | Battle II |
| 6 | Battle I | Recovery |
| 7 | Recovery | Battle III and the attempt on the south |
| 8 to 11+ | Battle II, recovery, Battle III, conquest | none |
To win within seven days the player must complete all three real-time battles, defeat or capture the necessary generals, and **capture both Zelt and Fau before day 7 ends**. Crushing victories, defections and negotiated surrenders can make it possible (for example, securing Fau's leading generals could persuade Prince Luke to surrender the city). The achievement clock **starts when military preparation begins, not during the False Peace**. A player who needs longer still wins normally and keeps the main rewards.
**Proposed achievements:** The Seven-Day War (finish the war in seven days); The Silver Surrender (secure Fau's surrender through its commanders); The Unbroken Crown (win all three battles without defeat); The Lightning Sovereign (win the Seven-Day War without losing a major engagement).

## The Crownlands Frontier (the Central Territories as an adventuring region)
The central region needs reasons to explore, hunt, quest and earn even for a player who stays a Knight forever. Collective name (proposed): **The Crownlands Frontier**, with five biomes (names and creatures are proposals; the creature concepts are references, not approved sprite art):
| Biome | Character | Creatures (proposed) |
|---|---|---|
| The Verdant Plains | Large peaceful grassland linking the towns; ideal for major battles | Green Slime (common), Giant Grass Frog (common), Horned Hare (peaceful); wild horses, deer, field boars, wild sheep, grassland foxes |
| The Amber Marshes | Wetlands between the central river and the south; more dangerous | Venom Frog, Marsh Slime (aggressive), Marsh Crocodile (dangerous); giant dragonflies, mud crabs, freshwater turtles, water serpents, herons; reeds, mushrooms, water lilies, fish |
| The Silverwood Forest | Dense forest between Markmel and Fau; guard towers, hunting lodges, small Beastfolk communities | Greywood Wolf (pack), Forest Bear (territorial), Sporeling (magical); silver foxes, owls, red deer, boars, giant spiders |
| The Golden Highlands | Elevated grassland and rocky valleys near Zelt; mining and rare minerals | Gold Slime (rare), Highland Ram (territorial), Stone Golem (elite) |
| The Moonlit Lakes | Lakes, ponds and rivers near the neutral towns; fishing and gathering | Azure Frog (uncommon), Water Slime (peaceful until provoked), Pearlback Turtle (peaceful) |
**Signature families:** *Slimes* (Green, Water, Venom, Gold, Ember, Shadow, Pearl, Prismatic: each with its own behavior and drop) and *Giant Frogs* (Grass, Bullfrog, Venom, Azure, Golden, Mossback Toad). **Regional Alpha Beasts** (four roaming mini-bosses, separate from the twelve Sovereign Beasts): **Glutamor** the Great Slime (splits into slimes), **Brogath** the Marsh Lord (leaps, tongue, shockwaves), **Silvarn** the Silver Stag (peaceful unless provoked), **Granok** the Highland Guardian (stone guardian, heavy area attacks).
**Hunting boards:** each of the six neutral towns may host a hunting board or guild representative (clear frogs near farms, collect slime gel, protect livestock from wolves, find a Golden Frog, clear trade roads, track an Alpha Beast, gather medicinal herbs). Completing contracts raises **local reputation**, which can later help persuade a town to align with the player in the war.

## The Regional Wildlife Response System
Wildlife reacts to war without being permanently removed, and **warfare must never permanently replace ordinary RPG exploration.**
- **Behavior (by mob type, all local):** peaceful animals flee to forests and quiet areas; green slimes scatter away from battlefields; giant frogs retreat to marshes and rivers; wolves grow bolder around isolated travelers; bears stay territorial and avoid armies; giant spiders gather around abandoned buildings; stone golems hold their territory; Alpha Beasts keep their habitats unless provoked; magical mobs follow their own aggression.
- **Dynamic battlefield zones:** a temporary active zone forms around the engagement; creatures outside it carry on normally. Wildlife returns to old battlefields during recovery days, so the whole central region never has to be closed to hunting.
- **Mobs can interfere:** aggressive creatures can attack soldiers of either side (frogs on a division in marshland, wolves on stragglers, a bear on cavalry in its den). Divisions defend themselves and keep their mission; they do not chase wildlife.
- **Wartime hunting:** slime colonies form away from battlefields, frogs gather in quiet waterways, abandoned camps fill with aggressive wildlife, forests and valleys become refuges. No war-exclusive creatures are needed.
- **Alpha Beasts and battle planning:** scouts may warn that a beast lies near the planned battlefield ("an enormous creature near the eastern marshes"); the player can pick another field or deal with it first. An occasional complication, never mandatory.
- **Recovery after a local battle:** immediately, reduced wildlife and abandoned positions; 1 day, small creatures and slimes return; 2 to 3 days, frogs, deer and ordinary wildlife; 4 to 5 days, normal density. Only politics, settlements, estates and military works change permanently; the environment recovers whether the player wins, loses or later liberates Markmel.
- **Performance (mobile and desktop):** during a large real-time battle, reduce nonessential mob AI in the battlefield: peaceful creatures relocate or despawn there, a small number of hostile creatures stay active, spawning is suspended inside the combat zone, and the world outside simulates normally. Reuse the existing mob aggression, territory, spawning and Enemy Intelligence systems.
- During the war, town hunting contracts may change (occupation, wartime needs); peaceful mobs stay protected from followers' automatic aggression.
**Recommendation (Nate's collaborator):** make Slimes and Giant Frogs the signature creature families of Kingdom 10; they vary widely without new architecture and contrast with the complex human factions.

## Build notes (proposed)
The land is being built first (geography, roads, towns, people). The central region's biomes should be laid out to match these five areas (open Verdant Plains with the battlefields, Amber Marshes south-central, Silverwood on the Fau side, Golden Highlands toward Zelt, Moonlit Lakes around Oakmere and the river towns). New creatures need data (and art) first, so the first release can place the biomes and use the closest existing mobs as placeholders.

---

# Kairo and Mori, the Southern Mysteries, Ray Mercer and the royal roster (Nate, 2026-12-27) (PROPOSED, DRAFT)
**Established:** the island names (Kairo Island, formerly Coralhearth; Mori Island, formerly Moonbell), now shipped in v0.46.18 with ids and progression unchanged. **Proposals:** everything else below (the mysteries, Ray Mercer, Pri Hearthwell and Cana Ivycourt, the candidate pool and the new pathways). The priorities Nate set: confirm the v0.46.17 deployment (done), accessibility testing (done for the ferry and reachability), screenshots (done) and further settlement refinement, **before** building any of the mystery quests.

## The Southern Mysteries (proposed)
Interconnected adventures across Kingdom 10, **independent of the royal succession and the war**, so Kingdom 10 stands alone as an RPG region even for a player who stays a Knight. A fantasy political-thriller layer under the exploration and the military campaign.
| Quest | Location | Concept |
|---|---|---|
| The Missing Ferry | Kairo Island | A vessel vanished along the southern route. |
| The Lantern at Midnight | Mori Island | Strange lights in the forest. |
| The Ash River Affair | Ashbridge | Who is disrupting trade between the neutral towns? |
| The Golden Ledger | Goldwick | A clandestine network of corrupt merchants. |
| The Silver Stranger | Silverbrook | A mysterious former military commander. |
| The Midnight Riders | Verdant Plains | An unidentified group of mounted gunmen. |
| The Palace Conspiracy | Markmel City | Suspicious activity inside the royal court. |
| The Moonlit Manor | Moonlit Lakes | An abandoned estate with an unusual history. |
**Foreshadowing the war (optional, never required for Knight, King or Emperor):** Zelt merchants secretly financing military operations; Fau commanders questioning orders; Rough Riders turning up in odd places; quarrels among the neutral town leaders; attempts to undermine Queen Mari's government. A player who finishes a case before the coronation could gain extra dialogue, **intelligence and negotiation options during the five-day preparation**.

## Ray Mercer (proposed character)
An independent investigator travelling the Central Territories: offers mystery quests, investigates disappearances, corruption and smuggling, keeps running into trouble, politically independent unless recruited, **can become a follower**. An original fantasy detective, **not an adaptation of a film character** (the mystery tone is a documentation-only inspiration). He complements **Rachel Greenstone** (royal strategist; builds political alliances and secures support; conventional Imperial progression) rather than replacing her: Ray collects evidence and witnesses and uncovers secrets, an alternative political progression. They could cooperate in a proposed arc, *The Crown Behind the Curtain*.

## Investigation mechanics (lightweight; reuse existing systems)
Interview NPCs; inspect suspicious objects; collect letters and evidence; follow people or tracks; visit places at particular times of day; find hidden entrances; fight in real time; confront suspects and resolve the case. **A small Investigation section in the MarkBook** lists active cases, discovered clues and persons of interest. Implementation notes: reuse quest steps, dialogue and the real-time combat; the new behavior is limited to an `inspect` trigger, a time-of-day condition, a clue list and the MarkBook tab; new state (`cases`, `clues`) goes in `defaults()` so old saves load untouched.

## The pathways: preserved, plus a new route
| Existing path | Requirements in the Markmel plan (planning values, not shipped) |
|---|---|
| Knight | Max Kinship with Mari |
| King with Mari | Romance with Mari, the Gold Union Ring, endorsements from Reno and Ivan |
| King with Malt | Romance with Malt, support from Reno and Ivan, a succession audience with Mari |
| Emperor | Rachel's Kinship or Romance, recruit Mari and Malt, the allegiance of four Royal Guards |
| **Political Ascension (new)** | An investigation pathway through Ray Mercer |
| **New Dynasty (new)** | A pathway with an eligible royal candidate |
Palace income stays as planned (King with Mari 2,400, King with Malt 2,100, Emperor 2,800 gold a day). **Every King or Emperor route, new ones included, still triggers the southern conflict**; the Knight route does not. The original Rachel, Mari, Malt, Reno and Ivan requirements stay intact.

## The Markmel six (verified: all six are in the game since v0.46.17)
Queen Mari Melos (royal secrets, protection, succession), Princess Malt Melos (rehabilitation, restored status, loyalty), Talia Coontree (witness, independent ally, the missing defenders), Rachel Greenstone (strategist, architect of the Imperial path), Reno Cutman (military endorsement, legitimacy), Ivan Arowknee (political endorsement, justice, accountability).

## The royal candidate pool (21 featured, proposed)
Every character below **already exists** as an NPC with a follower card in the repo (verified), except the two new proposals.
| Category | Candidates |
|---|---|
| House Melos | Mari Melos, Malt Melos |
| Noble and commercial queens | Silvia Melas (29, Lady of the Rainbow House; magic and diplomacy), Margi Cinderwheel (34, spiral-flame forger; industry and military), **Pri Hearthwell (new)**, **Cana Ivycourt (new)** |
| Military queens | Nora Valcrest (Moon Guild commander, Yuhold), Lima Thorne (27, senior Moon Guild knight; defense and administration) |
| Warrior kings | Lasso Davidson (38, Captain of the Lion Watch), Teo Coronado (33, Sea Lord of Great Blue) |
| Kunai queens | Tsu Yakushi (healing, recovery), Kuri Seiren (intelligence, diplomacy), Ina Shinyu (morale, mediation), Ten Nigeki (weapons, equipment), Tem Ogi (trade, battlefield support) |
| Kunai kings | Ka Raiden (reconnaissance), Nar Kazama (morale, loyalty), Sake Daien (military power), Roc Daitoshi (infantry training), Shiko Kageshi (strategy, administration), Shi Mushio (tracking, intelligence) |
Also eligible, under the existing relationship and recruitment systems: the Kunai Guild's Elder Mori, Zumi Moriya and Zen Moriya and the **broader eligible adult follower roster**.
- **Pri Hearthwell (new, proposed):** merchant and entrepreneur, a potential Queen of Commerce (commerce, agriculture, estate income, prosperity). **Cana Ivycourt (new, proposed):** noble diplomat, a potential Queen of the Court (diplomacy, alliances, royal administration). Both are recruitable adult NPCs in Kingdom 10, not only royal candidates; names follow the short-first-name plus role-surname convention. (Pri Hearthwell sits close to Kairo's "Hearthwell" innkeeper surname; confirm no clash.)
- **Rules for the build:** reuse existing ids, sprites, follower dialogue and relationships; candidates **stay at their current homes until appointed to the royal household**; royal wardrobe **variants** instead of duplicate characters; allow eligible followers to become **royal partners or co-rulers**; never duplicate a person.

## Open questions (new)
1. When a candidate other than Mari or Malt becomes consort or co-ruler, **does Mari stay Queen**, retire, or advise? What happens to the Melos succession?
2. Does **Political Ascension** (via Ray) replace the Mari or Malt endorsements, or add to them? Which of Reno, Ivan and Rachel are still needed?
3. Are the **mystery quests available from the start** of Kingdom 10 or unlocked by reputation? Where does Ray Mercer first appear (suggested: Westhaven)?
4. The **mystery rewards** (intelligence in the five-day preparation, town reputation, a case-closed bonus) and how many cases are required for the Political Ascension.
5. Does **The Crown Behind the Curtain** replace the Palace Conspiracy case or follow it?

---

# The Frost and Gunpowder Alliance, the investigation campaign and the royal household rules (Nate, 2026-12-27) (PROPOSED, DRAFT)
**Established:** the names **Vera Ironspur de Fau** (replaces Renna Voss and Rena Silverstride) and **May Coldstone de Fau** (replaces Melony Coldstone), both **separate from the Eight Generals of Silver**; **Pri Goldleaf** (replaces Pri Hearthwell); Cana Ivycourt and Ray Mercer approved; Nora Valcrest and Lima Thorne keep their identities. **Built in v0.46.19:** the five characters as recruitable followers, May's reunion scenes and the first case (The Missing Ferry). **Proposed:** ages, abilities, quest chapters, achievements and rewards below.

## Vera Ironspur de Fau (32) and May Coldstone de Fau (29)
- **Vera:** commander of the Rough Riders (the Free Riders of Fau), a mounted gunfighter and independent commander, close friend of Sibila Grey, trusted ally of Tiberias Jeru. Her riders respect Prince Luke but are tired of risking their lives for his ambitions, and she distrusts Prince Henri's growing influence over Fau. Negotiable before or during each of the three battles. As King or Emperor, if you guarantee her faction protection in Markmel, she may defect and bring the surviving Rough Rider units.
- **May:** the Frost Commander, short icy-blue hair, frost magic and spear. A former Moon Guild trainee who trained beside **Nora Valcrest** and **Lima Thorne** in Yuhold, then left and rose in Fau. She serves Fau's reigning King and Prince Luke, but her loyalty is to the **people of Fau**. With Nora or Lima in your active party, speaking with May plays a reunion (built).
- **Achievements (proposed):** The Free Riders (recruit Vera); The Forgotten Moon (reunite May with Nora or Lima); **The Three Moons** (recruit Nora, Lima and May); Frost and Gunpowder (win both Vera and May during the war); The Silver Accord (win Vera, May, Sibila and Tiberias).
- **Abilities (proposed, for the battle slice):** Vera: Ironspur Volley (rapid mounted shots), Rider's Rally (nearby cavalry move faster). May: Frostpiercer (ice spear), Winter's Guard (slows hostile mobs, protects allies), Frozen Crescent (wide frost attack). Both also work as ordinary followers.
- **Postwar (proposed):** military commanders, estate owners, governors, royal advisors, companions or royal consorts. Vera could run a cavalry estate or Rough Rider academy; May a Frost Guard or a new Moon Guild branch.

## The Frost and Gunpowder questline (proposed; playable before any coronation)
I, Riders on the Frontier (meet Vera and her riders protecting a neutral town from mobs and probing suspicious mercenaries). II, The Forgotten Moon (meet May; Nora or Lima unlocks the reunion; both open a longer talk about her leaving Yuhold and her worry about the Fau and Zelt alliance). III, A Dangerous Alliance (Vera finds Zelt generals undermining Fau's independent forces and turns to Sibila, Tiberias and May; Ray Mercer can join if his storyline is open; evidence of corruption and secret mercenary contracts). IV, The Silver Division (if war begins, the earlier cases shape each commander's choice: Vera defects with the Rough Riders, May stays loyal, withdraws or joins, Tiberias supports Vera, Sibila defects and asks mercy for Bailian, Bailian may be captured and recruited). V, The Frost and Gunpowder Alliance (if you win Vera and May: a distinctive division in your army in real time, Vera with mobile ranged cavalry, May with elite frost infantry, Tiberias and Sibila in support, in Real Battles VI: Crowns at War).

## The six-case investigation campaign (proposed; Case I is built)
| Case | Location | Theme | Reward |
|---|---|---|---|
| 1. The Missing Ferry (built) | Kairo | Disappearance | 500 G |
| 2. The Lantern at Midnight | Mori | Mystery and exploration | 650 G |
| 3. The Ash River Affair | Central Territories | Smuggling and corruption | 800 G |
| 4. The Golden Ledger | Goldwick and Zelt | Political financing | 1,000 G |
| 5. The Palace Conspiracy | Markmel | Royal secrets | 1,500 G |
| 6. The Crown Behind the Curtain | Markmel | Succession and political power | Royal progression |
Ordinary rewards total 4,450 G (plus equipment, discoveries and special rewards), comparable to the 4,000 G of recruitment and endorsements on Mari's conventional King path; the detective route's difficulty is the quests and fights, not payments. Progression: early cases are exploration, interviews and ordinary mobs; central cases add pursuits, hideouts, elite enemies and evidence; southern cases bring military conspiracies and faction relationships; royal cases bring sensitive political choices. Initial cases are open on arrival in Kingdom 10; advanced cases unlock on finishing earlier ones. Knights can investigate forever without starting the war. Ray should be a **recurring companion**, not a shortcut to the throne. Rewards: gold, unique equipment, reputation, intelligence and political leverage. **The Crown Behind the Curtain follows the Palace Conspiracy** and unlocks options on Malt's rehabilitation and restored status, Mari's secrets and request for protection, the alternative Political Ascension and a new royal household. Finishing it never triggers war; **formally accepting the title of King or Emperor triggers the Southern Ultimatum.**

## Royal household rules (proposed)
- If the player founds a new royal household and appoints another follower as reigning Queen or King, **Mari gives up her sovereign position** and may keep an honorary title, serve as an advisor, become a follower or retire to an estate. **Malt** may stay Princess and give up an independent claim. Appointing only a **consort** does not replace Mari; the player chooses the arrangement explicitly. **One active sovereign government, no duplicated palace ownership or income.**
- **Political Ascension** (via Ray Mercer) is an alternative route with its own requirements and does not repeat every Reno, Ivan and Rachel prerequisite. Reno and Ivan can still endorse and support, Rachel stays an important strategist, relationships shape conversations and outcomes, and the original routes stay for players who skip investigations. It must take real effort.

## Status of earlier open questions
Mari's role: resolved as above. Political Ascension: alternative path. Mystery access: initial cases open, advanced ones unlocked. Rewards: as the table. Crown Behind the Curtain: after the Palace Conspiracy. **Still open:** abilities and numbers; exact rewards after case 6; how many cases Political Ascension needs; whether a King ruling beside a consort other than Mari or Malt changes palace income.

---

# Case II and the Political Ascension requirements (Ari, 2026-12-27) (PROPOSED, DRAFT)
**Built in v0.46.20:** Case II, The Lantern at Midnight (650 G), with night-only clue objects, a courier who runs from you (catching them is a 150 G bonus; escape does not block the case), three night creatures in Mori's wilds (Moonlight Slime, Lantern Frog, Nightwood Wolf), and Ray giving a run of cases. **Proposed (not yet built):** everything below.

## Political Ascension: all six principal cases
The **complete** alternative pathway needs **all six** principal investigations; earlier cases unlock things gradually. Finishing six unlocks the **opportunity** to ascend; it never grants the crown, and the player can stay a Knight indefinitely with all mystery content open. No coronation or royal appointment happens without an explicit choice.
| Cases completed | Unlock |
|---|---|
| 1 | Ray Mercer and the Cases system |
| 2 | Southern intelligence network (flag `southernIntel` already set by Case II) |
| 3 | Neutral-town political contacts |
| 4 | Evidence of southern corruption |
| 5 | Private royal audiences and sensitive investigations |
| 6 | Political Ascension and royal replacement options |

## Final reward table (supersedes the earlier one)
The Missing Ferry 500 G; The Lantern at Midnight 650 G; The Ash River Affair 800 G; The Golden Ledger 1,000 G; The Palace Conspiracy 1,500 G; **The Crown Behind the Curtain 2,000 G** (was a royal progression with no figure). Total **6,450 G**. The final case also unlocks: the political pathway to King or Emperor, Malt's alternative rehabilitation, Mari's request for protection, alternative royal household candidates and unique investigation achievements. It must **not** trigger a coronation or the war.

## Roadmap (proposed)
v0.46.20 The Lantern at Midnight (built); v0.46.21 The Ash River Affair; v0.46.22 The Golden Ledger; v0.46.23 Frost and Gunpowder (Vera and May's investigation); v0.46.24 The Palace Conspiracy; v0.46.25 The Crown Behind the Curtain. **Frost and Gunpowder is an optional connected storyline** (Vera Ironspur, May Coldstone, Nora, Lima, Sibila, Tiberias), **not a seventh mandatory case**. Design intent: an increasingly interconnected detective adventure where ordinary island incidents slowly reveal Kingdom 10's political instability (the ferry ledger leads to Mori, the Mori letter leads to Ashbridge, and so on).
**Open:** how the unlock table maps onto flags and menus (a `casesDone` count versus per-case flags); whether Frost and Gunpowder pays gold or gear.

---

See also: [the Rune Guild plan](rune-guild-the-lost-rune.md) (Mori Island's guild, the two-stage compound and the land reservation, the Ruin Recovery Office, and the web of Zelt storylines), and the built releases v0.46.19 to v0.46.21 (The Missing Ferry, The Lantern at Midnight, The Ash River Affair).


---

# The royal houses (Ari, 2026-12-27) (PROPOSED, DRAFT)
| House | King | Prince |
|---|---|---|
| Urode, Fau | **King Roland Urode de Fau**, the Silver King (proposed age 58): a former commander who values discipline, honor and Fau's name; uneasy about his son's obsession with Malt but loyal to the dynasty | Luke Urode de Fau |
| Mercant, Zelt | **King Hugo Mercant de Zelt**, the Golden King (proposed age 63): wealthy, calculating, sure money and royal influence can secure anything; encourages Henri toward Mari and sees Markmel's growth as a threat | Henri Mercant de Zelt |
| Melos, Markmel | The player or vacant | Queen Mari and Princess Malt |
Aldren is replaced by Hugo everywhere. Roland should have personal ties to the Eight Generals of Silver, Vera Ironspur and May Coldstone (some more loyal to him than to Luke), which answers who "Fau's reigning King" is in May's profile.
**Where the rest of this lives now:** the Rune Guild (`rune-guild-the-lost-rune.md`), the Rift Guild and the Liberation of Mori Island (`rift-guild-liberation-of-mori.md`) and the NPC naming inventory (`k10-npc-inventory.md`, generated by `tools/k10_inventory.py`, which says which existing people can fill court posts and mayors' companions, and which proposed names collide with people already in the game).
