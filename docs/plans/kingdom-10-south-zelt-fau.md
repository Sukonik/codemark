# The south of Kingdom 10: Zelt City, Fau City and the Felt Kingdom (PLAN, DRAFT until Nate reviews)
Nate (2026-12-26). Planning only; nothing here is built yet. Inspirations stay in docs; in-game names, art and lines are our own.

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
- **Chances:** the player has **three chances to win**.
- **If you win:** the south can be united and the **Felt Kingdom** built (the name reads as Fau plus Zelt joined; confirm with Nate). Only a victory unlocks it.

## Open questions for Nate
1. Felt Kingdom: is the name final, and who rules it (the player, a council, both city rulers)?
2. What does "rise to power" mean in play: the crown ending, the knighting, or a power score?
3. What counts as one of the three chances: a lost battle, a lost campaign day, or a lost war phase? What happens after a third loss?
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

**3. The three chances.**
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
