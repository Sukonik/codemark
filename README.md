<p align="center">
  <img src="docs/brand/header.svg" alt="CODEMARK. Create your identity. Build your legacy. Shape your world." width="100%">
</p>

<p align="center">
  <a href="https://sukonik.github.io/codemark/"><b>▶ Play the latest</b></a> ·
  <a href="https://sukonik.github.io/codemark/m/">📱 Phone</a> ·
  <a href="https://sukonik.github.io/codemark/versions/">All versions</a> ·
  <a href="docs/RELEASES.md">Release notes</a> ·
  <a href="#kingdoms">Kingdoms</a> ·
  <a href="#guides">Guides</a> ·
  <a href="#planned-artwork-updates-sprite-studio-v10">Planned Artwork</a> ·
  <a href="#roadmap">Roadmap</a> ·
  <a href="#readme-archive"><b>README Archive</b></a>
</p>

<p align="center">
  <img src="docs/screenshots/v0.2/brewery-banner.jpg" alt="Your crest flies over the Old Brewery in Emberwell" width="88%">
</p>

**CODEMARK** is an open-world RPG for the browser. You don't pick a class, you found a house. You design a crest (your Codemark) and the world reads it like a signature: shrines answer to it, strangers recognize it. Fight, farm, brew, sail, trade, build, marry, run businesses that earn while you travel, and carry your whole story in a save you can send to a friend as a link.

Phaser 3, plain ES modules, no build step, static files only. Single player today, built to grow into a bigger world.

## Current release

<!--latest-->v0.46.36.10 · Travel, Loading and Interface Polish<!--/latest-->

Hammerdeep's Deep Gate recognises players who already earned it, including on older saves. Recent releases: v0.40.6 The Royal Wardrobe (below), v0.40.5 Sovereign Beasts I, v0.40.4.x Legendary Adversaries and the companion updates. [All release notes](docs/RELEASES.md).

**v0.40.6 · The Royal Wardrobe**

**[Play it](https://sukonik.github.io/codemark/)** · **[Phone](https://sukonik.github.io/codemark/m/)** · [Release notes](docs/RELEASES.md) · [Guide](docs/release-guides.md)

Personalize your followers with clothing colors, retaining their existing outfits, appearance, combat equipment and relationship progress.

- Wardrobe button for all 90 existing named followers after meeting them; rescued followers with humanoid recipes are covered as well.
- Jade, Lilac and Yuzu presets, a custom color picker and an Original reset for standard outfits.
- Annastasia retains her three authored gowns and a riding robe through Wardrobe.
- Individual colors survive saves and old saves retain original appearances.

| Desktop | Phone |
|---|---|
| ![Wardrobe QA](docs/screenshots/v0.40.6/follower-wardrobe-desktop.png) | <img src="docs/screenshots/v0.40.6/follower-wardrobe-phone.png" alt="Phone wardrobe QA" width="200"> |

Screenshots from the tested wardrobe foundation (PR #380); the release labels the control Wardrobe.

Every release stays playable at its own link and keeps its own save, so no version is ever erased. See [all versions](https://sukonik.github.io/codemark/versions/).

## Planned Artwork Updates: Sprite Studio V10

[Sprite Studio V9](https://sukonik.github.io/codemark/sprite-studio/versions/v9/) · [Sprite Studio V10 preview](https://sukonik.github.io/codemark/sprite-studio/versions/v10/) · [V10 design roadmap](docs/plans/sprite-studio-v10-sovereign-foundry.md) · [Sovereign artwork registry](docs/design/sovereign-beasts/README.md) · [Markmel planning](docs/plans/kingdom-10-markmel-crowns.md)

| Royal Papercraft V10 | Royal Anime V10 | Royal Beast V10 |
|---|---|---|
| <img src="docs/design/sovereign-beasts/ark_papercraft.webp" alt="Arka Morven, Royal Papercraft" width="220"> | <img src="docs/design/sovereign-beasts/ark_royal_anime.webp" alt="Arka Morven, Royal Anime" width="220"> | <img src="docs/design/sovereign-beasts/arkamor.webp" alt="Arkamor, the Mountain Sovereign" width="320"> |
| <img src="docs/design/sovereign-beasts/rav_papercraft.webp" alt="Ravan Toshin, Royal Papercraft" width="220"> | <img src="docs/design/sovereign-beasts/rav_royal_anime.webp" alt="Ravan Toshin, Royal Anime" width="220"> | <img src="docs/design/sovereign-beasts/ravash.webp" alt="Ravash, the Golden Fang" width="320"> |
| <img src="docs/design/sovereign-beasts/skar_papercraft.webp" alt="Skara Nyth, Royal Papercraft" width="220"> | <img src="docs/design/sovereign-beasts/skar_royal_anime.webp" alt="Skara Nyth, Royal Anime" width="220"> | <img src="docs/design/sovereign-beasts/skarvok.webp" alt="Skarvok, the Hollow King" width="320"> |
| Humanoid world sprites, NPCs and followers | Character profiles, dialogue and MarkBook | Wildlife, mobs, monsters and bosses |

Arkamor and Arka Morven establish the three master artwork standards for V10. Ravash and Ravan Toshin (Rav) are the second approved set: full tiger Beastfolk, compact Papercraft follower, taller Royal Anime reference, and armored quadrupedal Beast. Skarvok and Skara Nyth (Skar) are the third approved set: a cursed human rogue whose Beast form is an armored rat. The Hidden Seven each receive three artwork bases; the Sovereign Five receive one Beast base each. The original transparent WebP masters are preserved unaltered. These are planned artwork updates, not yet deployed gameplay assets.

## A look around

| | |
|---|---|
| ![Found your house: the crest creator](docs/screenshots/v0.28/creator-desktop.jpg) **Found your house.** Design a crest and play as its heir. | ![Urulok breathes fire](docs/screenshots/v0.36.17/urulok-08-fire-breath.jpg) **Real battles.** Bosses like Urulok, the Great Fire Drake, with difficulty modes and Enemy Intelligence AddOns. |
| ![The Capital, Kingsreach](docs/screenshots/v0.12.2/kingsreach.jpg) **Kingdoms and capitals.** Towns, guilds, rescues, followers and romance. | ![Cerberus Hollow](docs/screenshots/v0.25.4.1/cerberus-hollow.jpg) **Dungeons, duels and lairs.** Rescue people, recruit followers, claim lairs. |
| ![The Red Country of Oriomark](docs/screenshots/v0.37.0/04-red-country.jpg) **Exploration.** Roads, wilds, coasts, seas and islands. | ![A mandarin orchard on an estate](docs/screenshots/v0.39.7.4.1/mandarin-orchard.jpg) **Estates.** Manors, wineries, apiaries and ranches that run at a profit. |

## Major systems

- **Crests and houses.** Crest creator, Crest Box, secondary banners, MarkBook for characters and relationships, kinship and romance.
- **Skills and deeds.** Skills grow by doing; deeds become crest marks.
- **Business and land.** The Old Brewery, second businesses, plots, farms, homes with visible upgrades, castles, 16 estates (manors, wineries, apiaries, ranches), retirement and the Transporter.
- **Combat and magic.** Melee, ranged and magic weapons, spell wheel, bosses with strategy, difficulty modes, mutations and adaptations.
- **Followers.** Followers, companions, pets and The Entourage (up to six at the start, more as you earn it). Never locked behind quests.
- **Sea.** Boats, ship fittings, reef life, pearl dives, treasure, bards and a generated soundtrack.
- **Navigation.** World Map, Town Map, Quest Compass and locate, with gold markers for the quest that matters.
- **Saves.** Your whole game is one Packet. Share it as a link, a code or a named file; old saves always keep working.
- **Add-ons.** Optional expansions you switch on in Menu: [AddOn system](docs/addons/README.md).

## Kingdoms

| # | Land | Status |
|---|---|---|
| Start | Emberwell Vale, Saltby Harbor, the Gloomwild and the Marches | Released |
| 1 | Aldermark and the Capital | Released |
| 2 | Lyceria | Released |
| 3 | Voltgard | Released |
| 4 | Yuhold, Hammerdeep and the Dune Riders | Released |
| 5 | Lienhoa, the Tidegate and Tirtana (the Spice Coast) | Released |
| 6 | Shademere, Kawayan and the Swamp (Lumot) | Released |
| 7 | Oriomark and the Unlit Road | Released |
| 8 | Nanhai, Sunmere Isle and the Kingdom of Jade | Released in slices (v0.39.x) |
| 9 | The Platinum Society and the Heraldic Accord | [Planned](docs/plans/kingdom-9-platinum-society.md) · [Heraldic Accord](docs/plans/kingdom-9-heraldic-accord.md) |

## Guides

- Playing: [Followers](docs/followers-guide.md) · [MarkBook](docs/markbook-guide.md) · [Crest Box](docs/crest-box-guide.md) · [Secondary Crest](docs/secondary-crest-guide.md) · [Arms and smiths](docs/arms-guide.md) · [Mobs and weapons](docs/mobs-weapons-guide.md) · [Cairn builders](docs/cairn-guide.md) · [Saltby](docs/saltby-guide.md) · [Quest Compass](docs/quest-compass.md)
- Lore and people: [CodeMark Lore](CodeMarkLore.md) · [Character Encyclopedia](https://sukonik.github.io/codemark/docs/lore/characters.html) · [RubyPlotLab](https://github.com/Sukonik/RubyPlotLab) · [Concept Gallery](docs/concept-gallery.md)
- Tools: [Sprite Studio](https://sukonik.github.io/codemark/sprite-studio/) · [Sprite Studio guide](docs/sprite-studio-guide.md) · [Royal UI](docs/royal-ui.md)
- Design: [House Creator archive](docs/design/house-creator/README.md) · [Design resource library](docs/project-reference.md#design--development-resource-library) · [Screenshot gallery (v0.2 to v0.12.7)](docs/screenshots-gallery.md)
- History: [Release notes](docs/RELEASES.md) · [Release guides](docs/release-guides.md) · [Version history](https://sukonik.github.io/codemark/versions/)

## Roadmap

**Now: v0.39.8 and its patches.** v0.39.8 shipped the Kingdom 7 to 8 progression fix and The Eighth Signal. Patches v0.39.8.1 and later cover living wildlife for Sunmere and Jade, and Living Estates II (lime groves, baskets, sorting tables, troughs, fences, upgrades you can see). Real Battles III ([issue #326](https://github.com/Sukonik/codemark/issues/326)) is tracked separately.

**Next (v0.43 and on):** springs v0.43.1 to v0.43.3, portable camping v0.44.1 and v0.44.2, Kingdom 8 v0.45, Kingdom 9 and the two islands v0.46, Kingdom 10 v0.47. [Roadmap](docs/plans/v0.43-v0.47-roadmap.md) · [Kingdom 9](docs/plans/kingdom-9-platinum-society.md) · [Islands and Kingdom 10](docs/plans/k9-islands-k10-plan.md).

**Future, unscheduled: The Twelve Sovereign Beasts.** Twelve legendary dungeon guardians, original Royal Papercraft art, a secret covenant and four replayable late-game Legacies: Equestrian Life, Martial Legends, Tamer and Culinary Kingdoms. [Cole handoff (story spoilers)](docs/plans/twelve-sovereign-beasts.md) · [Tracking issue #340](https://github.com/Sukonik/codemark/issues/340). [PR ladder](docs/plans/remaining-roadmap.md#future-expansion-unscheduled-the-twelve-sovereign-beasts). Not part of the v0.40 daily-build queue.

**Later.** Bank Owner arc, small Workable Land, Country Living interiors, real sprite art, a shared systems library, then Godot 3D and a server.

Plans live in [docs/plans](docs/plans/) and the [Road to v0.40 handoff](https://github.com/Sukonik/codemark/blob/plan/v39-8-v40-cole-handoff/docs/plans/v0.39.8-v0.40-cole-handoff.md). Lore I write is draft until Nate reviews it. Released content is always in [Release notes](docs/RELEASES.md); everything else on this page is planned.

## Running and developing

```bash
python3 -m http.server 8000   # then open http://localhost:8000
```

Content lives in `data/*.json`, the map is generated by `tools/build_world.py`, and saves are versioned Packets. Before pushing, run the tests in `tools/` and `node tools/test_saves.mjs`. Full notes: [project reference](docs/project-reference.md#development-guide), [CLAUDE.md](CLAUDE.md), [daily build](docs/daily-build.md).

## People

Designed and directed by **Nate** ([@Sukonik](https://github.com/Sukonik)). Releases and the development handoff with **Cole** and **Ari**, who helped ship v0.39.7 to v0.39.7.4. Code built with Claude Code.

## README Archive

Earlier versions of this page are kept whole in the [README Archive](docs/readme-archive/README.md), starting with the [README as of v0.39.8](docs/readme-archive/2026-12-18-README-v0.39.8.md).

## License and canon

See [License](docs/project-reference.md#license) and [Canon](docs/project-reference.md#canon).
