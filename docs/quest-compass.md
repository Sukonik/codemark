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
