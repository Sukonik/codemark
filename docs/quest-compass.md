# Quest Compass (candidate patch)
Permanent desktop/mobile HUD button, Quests menu entry and mobile quick menu. Filter active, available, rescue, bounty and companion objectives. Select Locate to open the appropriate town, area or regional map. World map and current-location navigation are available. Regular town maps include active objective markers independently of intelligent maps. No secret treasure pins, no new save fields, no auto-completion or navigation through locked gates.

## Developer audit
Run `node tools/audit_quests.mjs`. Checks quest giver links, IDs, objective text and target geometry, rescue sites, bounty geometry and companion caches. Explicit wait-step targets live in data/quests.json. Missing target rows remain visible with an honest unavailable-location message. Audit is static, not proof a quest can be completed.

## Progression fixes
Link Livia to The Far Chart; recheck wait flags after NPC stage and island charting; advance intermediate chain conversations rather than claiming final rewards prematurely.

## Release gate
Run the audit and `node tools/test_saves.mjs`; verify desktop and 390px mobile, all quest types, map filter switching, rescue acceptance/completion, chain flag progression, old saves, and no undiscovered secret treasures. Existing version snapshots are untouched. Do not bump or deploy until release verification.
