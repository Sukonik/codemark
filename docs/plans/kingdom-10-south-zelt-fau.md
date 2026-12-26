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
