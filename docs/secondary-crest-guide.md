# CODEMARK | Secondary Crest and banner allegiance

[Back to README](project-reference.md#secondary-crest-and-banner-allegiance-planned) · [MarkBook](markbook-guide.md)

**Draft feature contract.** The original crest creator and house identity are not replaced.

## Player experience

Profile and Crests show exactly two shield slots side by side: Primary Crest and Secondary Crest. Before an eligible affiliation is earned, the secondary slot reads "No allegiance crest assigned." On joining a recognized kingdom, noble house or vassalage, guild, knightly order, or other authorized faction, the player may select its crest as their secondary. Membership alone need not confer banner rights; the relevant progression rule must grant them. Collecting a Royal, Guild, Noble, Combat or Mage badge in Crest Box is not permission to fly a faction banner.

A radio-style choice, **Primary banner / Secondary banner**, selects exactly one global banner. Selecting Secondary without an eligible crest is disabled. Switching is reversible and immediately updates all banners on properties the player owns or has explicit heraldic authority to rule, across loaded and future regions. No property-specific exceptions in the first implementation. HUD identity, title, personal crest, founding records and save identity remain primary. Do not edit NPC-owned property or another faction's heraldry.

## Data and authority

Proposed additive save fields: `heraldry.secondaryFactionId` (nullable), `heraldry.activeBanner` ("primary" or "secondary"), and independent faction memberships/banner grants. Use stable faction IDs and the central crest catalog, not image uploads or display names. The catalog can supply existing noble house emblems and approved kingdom/guild/order designs; do not invent official designs from an award icon.

Resolve the effective banner from the current permission state at render time. If rights expire, an AddOn is disabled, a faction is unavailable, or the selected ID cannot be resolved, fall back to Primary. Keep historic awards and affiliation records. Require a new valid selection before restoring the secondary banner; no silent reassignment. A display switch cannot transfer title, change ownership, bypass quests, create faction membership, or modify reputation. Any social consequences for displaying an affiliation must be a separate reviewed game rule.

## Acceptance criteria

- Existing saves default to primary with an empty secondary; no original design fields or deeds change.
- Both shields remain legible in Profile on desktop, mobile and iPad.
- A granted secondary can be selected; an ungranted one cannot.
- One active banner only, all owned/authorized properties use it, unrelated properties do not.
- Existing and newly acquired properties, reloads, region transitions and save imports resolve the same banner.
- Revocation or AddOn suspension falls back safely; historic Crest Box and MarkBook records survive.
- Archived releases stay untouched; 2D and future 3D clients share the same data contract.

Stage the visual slot and save contract with the next profile/Georgy work; actual affiliation grants must wait for the relevant kingdom, noble or guild system. No runtime implementation is included in this specification.
