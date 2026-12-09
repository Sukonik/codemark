# Quest Compass (candidate patch)
Permanent desktop/mobile HUD button, Quests menu entry and mobile quick menu. Filter active, available, rescue, bounty and companion objectives. Select Locate to open the appropriate town, area or regional map. World map and current-location navigation are available. Regular town maps include active objective markers independently of intelligent maps. No secret treasure pins, no new save fields, no auto-completion or navigation through locked gates.

## Developer audit
Run `node tools/audit_quests.mjs`. Checks quest giver links, IDs, objective text and target geometry, rescue sites, bounty geometry and companion caches. Explicit wait-step targets live in data/quests.json. Missing target rows remain visible with an honest unavailable-location message. Audit is static, not proof a quest can be completed.

## Progression fixes
Link Livia to The Far Chart; recheck wait flags after NPC stage and island charting; advance intermediate chain conversations rather than claiming final rewards prematurely.

## Release gate
Run the audit and `node tools/test_saves.mjs`; verify desktop and 390px mobile, all quest types, map filter switching, rescue acceptance/completion, chain flag progression, old saves, and no undiscovered secret treasures. Existing version snapshots are untouched. Do not bump or deploy until release verification.

## Navigation enhancement
Gold = quests, dark red = rescues, navy = missions (bounties and companion jobs), bright blue circle = player, teal = personal waypoint. Available quests use a question mark. Map pins have exact tile anchors, named callouts and full text in the objective list. Locate or tap a pin to track it; Track objective closes the menu. Select an alternative destination when an objective has multiple targets. Place a personal waypoint by clicking a tile or entering integer coordinates, remove it, or switch tracking back to a quest. Guidance follows the active objective as steps change, stops when no target remains, and can be hidden. The arrow and distance update twice a second during gameplay. Tracking and waypoints are session-only; no save schema change. Dashed lines and bearings are direct, not terrain-aware routing or automatic travel.

## v0.25.3.2 navigation
Tracking, the personal waypoint and the show/hide choice are saved in `S.compass` (defaults() fills it into old saves). The world scene plans a walkable route to the tracked target with a bounded 4-direction flood (js/quest-compass.js `findRoute`): it respects solid tiles, water (unless you are sailing) and closed gates, runs only when the target changes, you move 6 or more tiles, you start or stop sailing or a gate opens (at most twice a second), and never moves you or opens anything. The HUD arrow steers toward a tile a few steps ahead on the route and says "by the way, ~N tiles". If no route is found it says "direct" with the reason and falls back to the straight bearing. The compass map draws the route as a solid line. On arrival the HUD tells you what to do for that kind of objective.
