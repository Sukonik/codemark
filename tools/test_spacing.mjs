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
  assert.notEqual((a.y < 0 ? W.north.rows[a.y + W.north.rows.length][a.x] : W.rows[a.y][a.x]), ':', `${a.id} stands on a road`);
  for (const b of npcs) if (a.id < b.id) assert.ok(Math.hypot(a.x - b.x, a.y - b.y) >= MIN_NPC, `${a.id} is within ${MIN_NPC} tiles of ${b.id}`);
  for (const d of [...doors, ...signs]) assert.ok(Math.hypot(a.x - d.x, a.y - d.y) >= MIN_DOOR, `${a.id} is within ${MIN_DOOR} tiles of ${d.id}`);
}
// chests: open grass, two per town, clear of doors, signs, people and buildings
const inRect = (x, y, r) => x >= r[0] && x <= r[2] && y >= r[1] && y <= r[3];
for (const c of W.chests) {
  assert.ok('.jn'.includes(c.y < 0 ? W.north.rows[c.y + W.north.rows.length][c.x] : W.rows[c.y][c.x]), `${c.id} is on open grass, jungle floor or beach sand`);
  for (const d of [...doors, ...signs]) assert.ok(Math.hypot(c.x - d.x, c.y - d.y) >= 2, `${c.id} is too close to ${d.id}`);
  for (const n of npcs) assert.ok(Math.hypot(c.x - n.x, c.y - n.y) >= 3, `${c.id} is too close to ${n.id}`);
  for (const b of W.buildings) assert.ok(!(c.x >= b.x - 1 && c.x <= b.x + b.w && c.y >= b.y - 1 && c.y <= b.y + b.h), `${c.id} is inside ${b.id}`);
}
for (const p of ['emberwell', 'saltby', 'cairn']) assert.equal(W.chests.filter(c => inRect(c.x, c.y, W.places.find(q => q.id === p).rect)).length, 2, p + ' has two chests');
// romance quest caches: open ground, clear of doors, signs, people, chests and plots, and one per follower
for (const c of W.caches) {
  assert.ok(W.rows[c.y][c.x] === '.' || (W.rows[c.y][c.x] === '%' && inRect(c.x, c.y, W.places.find(q => q.id === 'yuhold').rect)), `${c.id} is on open ground (Yuhold's floor counts)`);
  for (const d of [...doors, ...signs]) assert.ok(Math.hypot(c.x - d.x, c.y - d.y) >= 2, `${c.id} is too close to ${d.id}`);
  for (const n of npcs) assert.ok(Math.hypot(c.x - n.x, c.y - n.y) >= 3, `${c.id} is too close to ${n.id}`);
  for (const k of W.chests) assert.ok(Math.hypot(c.x - k.x, c.y - k.y) >= 3, `${c.id} is too close to ${k.id}`);
  for (const b of W.buildings) assert.ok(!(c.x >= b.x - 1 && c.x <= b.x + b.w && c.y >= b.y - 1 && c.y <= b.y + b.h), `${c.id} is inside ${b.id}`);
}
assert.equal(W.caches.length, 20, 'four old quest caches and sixteen Golden Society ones (v0.38.21)');
// the troll: its cave and its beat sit on the hills road, outside every village
const troll = W.spawns.find(s => s.enemy === 'troll'), cave = W.caves.find(c => c.id === troll.cave);
for (const p of W.places) { const r = p.rect; assert.ok(troll.rect[2] < r[0] || troll.rect[0] > r[2] || troll.rect[3] < r[1] || troll.rect[1] > r[3], `the troll's beat touches ${p.id}`); }
assert.ok(inRect(cave.mouth[0], cave.mouth[1], troll.rect), 'the cave mouth is on the troll beat'); assert.equal(W.rows[cave.mouth[1]][cave.mouth[0]], '.');
const orange = W.spawns.find(s => s.enemy === 'orange_slime'); for (const p of W.places) { const r = p.rect; assert.ok(orange.rect[3] + orange.roam < r[1] || orange.rect[1] - orange.roam > r[3] || orange.rect[2] < r[0] || orange.rect[0] > r[2], `orange slimes could reach ${p.id}`); }
console.log('Spacing tests passed: ' + npcs.length + ' people, none crowded.');
