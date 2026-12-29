# Freezing, crashing and glitching: investigation report (in progress)
Written for Nate and Ari. Status at the time of writing: **nothing is fixed yet and nothing is committed.** The live game is still v0.46.36.11 (the build in the screenshots). This is what was measured, what is only a suspicion, and what I propose.

## What was reported
1. The game freezes after a random number of actions, and sometimes crashes.
2. It feels like it needs much better performance and lower RAM use, with fewer random pauses.
3. Glitching when passing cave walls or paths.
4. Problems when moving pets or companions around.
5. Mobs take hits, then gameplay freezes.
Screenshots: the archived v0.46.36.11 copy on a Retina display (about 1460 x 1560 pixels drawn, so a 2x canvas), at night with a large party, a horse, dog, eagle and vehicles; and day 76 beside the sea with a sea monster, "no target" text and several companions.

## How I tested
Headless Chromium on a Linux box with **software rendering** (no GPU), forced garbage collection, 1000x760 at 2x. Scripts (not yet committed): a soak test that hops between regions, fights, opens menus and changes the hour while sampling heap and engine object counts; a combat harness with companions; a CPU profile of a fight; a sweep that visits every spawn rectangle, attacks and records every exception. **I could not reproduce your freeze or crash**, and I have no real GPU, Safari or Mac here, so absolute frame times are pessimistic and some real causes may not show up.

## Measured facts
- **No JavaScript exception appeared** in the soak test (about 2 minutes of hopping and fighting), in the 16-hop combat harness with two companions, or in the first part of the spawn sweep (still running when I wrote this).
- **Memory grows steadily while you travel.** In 110 seconds of hopping: heap 56 to 124 MB, textures 579 to 1274, animations 6 to 221, display objects about 4,900 to 5,400. Nothing is ever released. Total texture memory was about 72 MB at 1,127 textures (a lot of small ones), so the JS heap and object counts matter more than texture bytes.
- **About 70 enemies are alive at once**, spread across the whole map, even when you stand in a quiet town. The spawn pass runs every 6 seconds over all 234 spawn areas with no distance limit, so it draws creature pictures for kinds you are nowhere near. That explains much of the texture and animation growth and adds work every frame.
- **Where the time goes in a fight** (about 18 s profile, 68 enemies): the game's own code was about 1.5 s; the rest was rendering (software here). Inside our code the largest costs were `placeOfTile`/`placeNow`/`underwater` (about 340 ms, about 23 percent of our time: a linear search over every place, called many times per frame) and `followerDef` (about 250 ms, also a linear search per call). Both are easy to cache.
- **Frame rate in this environment** was 15 fps with 68 enemies on screen's worth of scene; on a real GPU it will differ, but it shows the per-frame cost scales with enemy and object counts.
- Chromium logged "GPU stall due to ReadPixels" once. Something reads pixels back from the GPU. I have not found the caller (our code has no snapshot calls; it may be the engine's darkness render texture or camera effects). A stall like that would produce exactly the "random pause" feeling on a real GPU.

## Hypotheses (not confirmed)
- **Freeze after a few actions.** The engine (Phaser) schedules the next frame *after* running the update. If any exception is thrown inside our update, the next frame is never scheduled and the game freezes permanently with no visible error, which matches "freezes on any random number of actions" and "mob takes a hit, then everything freezes". I have not found the throwing line yet, so this is a strong lead, not a proven cause. Whatever throws, one bad frame should never end the game.
- **Crash.** Most likely out-of-memory from the growth above (more likely on Safari, iPad or a laptop with many tabs). Unproven.
- **Glitches at cave walls and paths.** Candidates: the lazy building art and the terrain streaming added in .5 and .10 (a picture or tile layer appearing late at a boundary), cave art drawn at fixed depths, or the darkness overlay lagging the camera. I have no reproduction. A screenshot or short screen recording of the glitch would settle this quickly.
- **Pets and companions.** The follower code scans every enemy every frame for every companion and pet, and pets are redrawn when you move them. A hitch or exception there is plausible; the combat harness only used two companions, no pets, and no horse, so it did not cover this.

## Proposed fixes (in order, each small and testable)
1. **Make one bad frame survivable.** Wrap the scene update and each major part of it (enemies, followers, pets, fauna, lighting) so an exception is recorded (`CODEMARK_ERRORS`) and the frame continues, plus a global error handler. This turns a permanent freeze into, at worst, one skipped subsystem, and gives us the real stack trace.
2. **Spawn only near the player** (about 55 tiles) and quietly remove ordinary enemies that are far behind you. Special enemies (bosses, rescue captors, kidnap and base guards, sovereign summons) are never removed. Fewer enemies, far fewer creature pictures drawn, less RAM and CPU.
3. **Cache the hot lookups** (`placeOfTile`, `townOfTile`, `underwater`, `followerDef`) with a grid index and maps.
4. **Release art you are far from**: evict creature and person textures and animations that have not been used for several minutes.
5. **Cap the drawing cost on big screens**: the canvas is drawn at 2x on Retina and the darkness overlay is full resolution; add an automatic step down in resolution when the frame rate stays low.
6. **Find the GPU read-back** and remove it.
7. **Add a soak test to the repo** (the scripts above) so memory growth is measured on every release.

## What I need from Ari and Nate
- The exact **browser, device and OS**, and whether the freeze happens in the live version or only the archived copies.
- A **screenshot or recording** of the cave-wall and path glitch, and roughly where it happens.
- For a freeze: the **browser console** (right click, Inspect, Console) right after it happens, or whether the page is dead or only the game. If you can type `CODEMARK_ERRORS` or paste any red error text, that may name the line immediately.
- Which **pets and companions** were out, and whether you were riding or in a vehicle.
- Whether **Menu, RAM saver** (the existing low-memory setting) changes the behavior.

## Release plan
Proposed as **v0.46.36.12 Performance and Stability** (fixes 1 to 3 first, since they are the safest and most likely to stop the freezes), then v0.46.37 The Golden Martial Schools. I have not started the Golden Martial Schools work.
