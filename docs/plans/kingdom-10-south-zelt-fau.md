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
