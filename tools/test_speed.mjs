// v0.26 Speed Pass: the world must not draw every person, plant and animal at launch (static checks on js/world.js and js/v6people.js).
import assert from 'node:assert/strict';
import fs from 'node:fs';
const w = fs.readFileSync(new URL('../js/world.js', import.meta.url), 'utf8'), v = fs.readFileSync(new URL('../js/v6people.js', import.meta.url), 'utf8');
assert.ok(!/registerPeople\(this, D\.sprites\)/.test(w), 'people are not all drawn at launch');
for (const f of ['upgradeNpc', 'upgradeNearNpcs', 'ensureNpcArt', 'spawnFaunaNear', 'syncTerrain', 'showRes']) assert.ok(w.includes(f), f + ' exists');
assert.ok(/registerPeople\(scene, data, only\)/.test(v), 'registerPeople can draw a subset');
assert.ok(/this\.BAND = 24/.test(w), 'terrain and plants stream in 24x24 chunks');
assert.ok(/this\.upgradeNearNpcs\(\);[^}]*this\.pumpFallbacks\(\);[^}]*this\.pumpBuildings\(\)/.test(w) && /this\.spawnFaunaNear\(\)/.test(w), 'the update loop streams people, buildings and animals');
assert.ok(w.includes('new TerrainStream') && w.includes('r.slice(x0, x0 + this.BAND)'), 'terrain builds only the nearby columns');
assert.ok(w.includes('budget = 24'), 'resource sprite creation is bounded per update');
console.log('speed: terrain, NPC and resource streaming checks passed');
