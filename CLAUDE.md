# CLAUDE.md: working on CODEMARK

CODEMARK is a browser RPG (Phaser 3, plain ES modules, no build step) that
deploys to GitHub Pages from `main` via `.github/workflows/pages.yml`.
Live: https://sukonik.github.io/codemark/ · Lore: https://github.com/Sukonik/RubyPlotLab

## Rules

- **Content lives in `data/*.json`, not in code.** New items, deeds, NPC lines,
  shop offers, quests and businesses go in data first. Only touch `js/` when a
  new *kind* of thing needs new behavior.
- **Land and guilds are data too.** Plots and blueprints live in `data/land.json`, guilds in `data/guilds.json`. Ownership and membership are saved in `S.land` and `S.guilds` (filled by `defaults()`).
- **The map is generated.** Edit `tools/build_world.py`, then run
  `python3 tools/build_world.py` to rewrite `data/world.json`. Don't hand-edit
  `world.json`.
- **Saves are Packets.** `js/state.js` holds the whole game state as one plain
  object (`kind: "codemark-packet"`, `version: 1`). Old saves must keep working:
  add every new state field to `defaults()` in `state.js` (one place; `migrate()`
  fills it into old saves on load, including nested fields). For renames,
  reshaping or value conversions, append a step to `MIGRATIONS` (never edit or
  reorder existing steps). **Every update follows the manager-update pattern:**
  new data in `data/*.json`, new state fields in `defaults()`, old saves load
  untouched. Before pushing run `node tools/test_saves.mjs`, which loads every real
  save in `tools/saves/` and plays days on it. When a change alters the save shape,
  first export a real save from the LIVE version into `tools/saves/<era>.json`
  (Menu > Save > Download file), then make the change, then run the test.
  Transfers: Menu > Save makes a link (`#cmk=CMK1.<gzip+base64url>`) for SMS/email,
  a copyable code, and a named file (`codemark-<house>-day<N>-<date>.json`, summary
  header first). `S.log` is the play history (`G.logEvent(text)`), shown in the Log tab;
  the link keeps only the last 10 lines, the file keeps all.
- **Versions are never erased.** `versions/<v>/` holds a frozen, playable copy of
  every release (own save key, "Archived" badge). Never edit those folders. To
  release: bump `js/version.js`, run the save test, run
  `python3 tools/snapshot_version.py <v> --name "<name>"`, fill in
  `versions/versions.json`, add screenshots to `docs/screenshots/<v>/`, add the
  row to the versions table in `docs/RELEASES.md` (Source = the release commit link; the README only names the current release between its `<!--latest-->` markers), then push.
  Tags are optional; this environment can't push them, so link commits.
- **No dependencies beyond `lib/phaser.min.js`.** Keep it static files. Tailwind, shadcn/ui and Base UI need React or a build step, so CodeMark Royal UI borrows their ideas in plain CSS and JS instead (`docs/royal-ui.md`).
- **Characters come from `docs/lore/characters.json`.** Use registry names and roles for NPCs; mark any new character `proposed: true` in `data/npcs.json` and list it in the guide.
- **Canon rule (from RubyPlotLab):** lore you write is DRAFT until Nate reviews
  it. Don't present invented lore as canon.
- **Writing style for player-facing text:** conversational and direct, no em dashes.

## Layout

| File | Job |
|------|-----|
| `m/index.html` | Mobile entry (`/m/`). Same game, shared `js/`, `data/`, `css/style.css` via `<base href="../">`; adds `css/mobile.css`. Keep its markup in sync with `index.html`. Phones and tablets (coarse pointer) opening `index.html` are redirected here (`?desktop` opts out). |
| `js/zoomguard.js` | Blocks pinch and double-tap zoom on iOS/iPadOS (Safari ignores `user-scalable=no`) and snaps back if a zoom slips through. Loaded by both pages. |
| `js/main.js` | Loads data, title screen, starts the world |
| `js/state.js` | State and rules: skills/xp, economy, time, brewery, deeds, quests, packets |
| `js/world.js` | Phaser scene: map, movement, gathering, combat, NPCs, light |
| `js/ui.js` | DOM UI: title, crest creator, HUD, dialog, menus, shops |
| `js/crest.js` | Crest data → SVG |
| `js/controls.js` | Keyboard bindings (Z magic, X weapon, C build, F followers, L Lumen's lamp, M music, K/I custom), saved in `S.controls` |
| `js/terminal.js` | The Terminal: allowlisted commands, no eval, no network |
| `js/music.js` | Generated soundtrack (WebAudio, tracks from `data/music.json`), the floating music pad, scene-following tracks |
| `js/royal.js` + `css/royal.css` | CodeMark Royal UI: tokens, `r-*` components, accessible tabs and dialog (plain CSS and JS; see `docs/royal-ui.md`) |
| `js/textures.js` | All sprites drawn in code (swap for real art under the same keys) |

## Run and test

```bash
python3 -m http.server 8000   # then open http://localhost:8000
```

`window.CODEMARK` exposes the state module in the browser console for testing
(for example `CODEMARK.S.time.min = 22*60` for night, `CODEMARK.give('grain', 20)`).
Check both a desktop width and a 390px phone width before pushing; the game
has touch controls (joystick + action button).

## Control and UI references

Mobile controls take their cues from **PUBG Mobile** and **NEW STATE Mobile**
(glass circle buttons with thin white rings, floating left stick, big primary
action button on the right, contextual buttons that appear when relevant).
NEW STATE is also the baseline for the later 2D to 3D move. Both have a
"customize controls" screen (per-button size and opacity, save and load layouts);
worth copying for CODEMARK later. Reference only: don't copy their art or text.

## CodeMark Daily Build

A scheduled job (daily 5:40 pm Eastern) builds ONE planned slice per run for any new region, kingdom or land (v0.11 Gloomwild, v0.12 Kingdom 1, and so on). Each place gets a plan doc in `docs/plans/` and a README roadmap row; the job picks the next unbuilt slice in version order and releases it by the manager-update pattern. Details and rules: `docs/daily-build.md`.

## Roadmap (next)

Smithing and cooking, a second business, NPC hiring, a second region,
real sprite art, then a shared systems library, then Godot 3D and a server.
