// Spacing rule: nobody stands shoulder to shoulder, in a doorway, on a road or at a plot signpost.
// Run: node tools/test_spacing.mjs
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const rd = f => JSON.parse(readFileSync(new URL('../data/' + f + '.json', import.meta.url), 'utf8'));
const W = rd('world'), npcs = rd('npcs').npcs, land = rd('land').plots;
export const MIN_NPC = 3, MIN_DOOR = 2;
const signs = land.map(p => ({ id: 'sign ' + p.id, x: p.rect[0], y: p.rect[1] + p.rect[3] }));
const doors = W.buildings.map(b => ({ id: b.id, x: b.door[0], y: b.door[1] }));
for (const a of npcs) {
  assert.notEqual(W.rows[a.y][a.x], ':', `${a.id} stands on a road`);
  for (const b of npcs) if (a.id < b.id) assert.ok(Math.hypot(a.x - b.x, a.y - b.y) >= MIN_NPC, `${a.id} is within ${MIN_NPC} tiles of ${b.id}`);
  for (const d of [...doors, ...signs]) assert.ok(Math.hypot(a.x - d.x, a.y - d.y) >= MIN_DOOR, `${a.id} is within ${MIN_DOOR} tiles of ${d.id}`);
}
console.log('Spacing tests passed: ' + npcs.length + ' people, none crowded.');
