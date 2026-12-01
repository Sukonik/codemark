# CODEMARK

**Create your identity. Build your legacy. Shape your world.**

▶ **Play:** https://sukonik.github.io/codemark/

CODEMARK is an open-world RPG where you don't pick a class: you found a house.
You design your crest (your Codemark) and the world reads it like a signature.
Old shrines answer to it, strangers recognize it, and it gains marks as you
do things. You can fight, but you can also farm, brew, trade, and run a
business that earns while you're out adventuring.

This repo is the **single-player slice**: a playable browser game built to
scale into the larger RPG and, later, an online world. The lore lives in
[RubyPlotLab](https://github.com/Sukonik/RubyPlotLab).

## What's in the slice

- **Crest creator**: shield, division, two colours, a charge. Your hero wears your colours.
- **Emberwell Vale**: a town, wheat fields, forests, copper outcrops, a river, the wilds, and an old shrine.
- **Six skills, no classes**: Melee, Woodcutting, Mining, Farming, Brewing, Commerce. Each grows by doing it.
- **The Old Brewery**: buy it, feed it grain, and it brews ale on its own. A tavern contract sells the cellar at dawn. Income only comes from what was actually produced.
- **Deeds → crest marks**: owning land, selling ale, levelling skills, slaying slimes and finishing quests each add a mark to your crest.
- **A quest that finds you**: once you've made a name for yourself, a traveler notices your crest and points you to the shrine.
- **Lumen**: a light familiar that follows you, gives tips, and lights the night.
- **Day and night**: one in-game day is 12 real minutes. Sleep in your hall to skip to morning.
- **Packets**: your whole save as one JSON file you keep. Autosaves in the browser too.

Controls: WASD or arrows to move, Space or E to act, M for the menu. On phones, a joystick and an action button.

## Run it

It's static files, no build step.

```bash
python3 -m http.server 8000
# open http://localhost:8000
```

To publish on GitHub Pages: Settings → Pages → deploy from the `main` branch root.

## How it's built

```
index.html          page shell and HUD markup
css/style.css       all interface styling
lib/phaser.min.js   Phaser 3 (2D game engine)
js/main.js          loads data, shows the title, starts the world
js/state.js         game state and rules: skills, economy, time, deeds, quests, packets
js/world.js         the Phaser scene: map, movement, gathering, combat, light
js/ui.js            title, crest creator, HUD, dialog, menus, shops
js/crest.js         turns crest data into SVG
js/textures.js      draws all sprites in code (swap for real art later)
data/*.json         the content: world map, skills, items, businesses, crest parts, deeds, quests, NPCs, familiar tips
tools/build_world.py  generates data/world.json from a readable layout
```

**The rule: content lives in `data/`, not in code.** To add an item, a deed,
an NPC line, a shop offer or a quest, edit JSON. Quests are steps with
triggers (`talk`, `interact`, `night`), so new ones follow the same shape as
`mark_remembers`.

## Scaling plan

1. **More slice**: smithing, cooking, a second business, NPC hiring, a second region.
2. **Real art**: replace the drawn textures in `js/textures.js` with sprite sheets under the same keys.
3. **Shared systems repo**: move `state.js`, `crest.js` and the packet format into a library other games can use.
4. **3D**: when the design is proven, rebuild the client in Godot, keeping the same `data/` files and packet format.
5. **Online**: add a server (for example Colyseus or Nakama) that validates actions. Packets become the bridge from single-player characters.

## Canon

Following RubyPlotLab's rule: AI-generated lore and content are **draft** until
reviewed. Only reviewed material becomes canon.

## License

CODEMARK is under the Mozilla Public License 2.0 (see `LICENSE`). Phaser in `lib/` is MIT licensed by Phaser Studio.
