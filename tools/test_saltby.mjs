// Saltby Update: the road, the town, its shops and its quest.
// Run: node tools/test_saltby.mjs
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as G from '../js/state.js';

const rd = f => JSON.parse(readFileSync(new URL('../data/' + f + '.json', import.meta.url), 'utf8'));
G.setData(Object.fromEntries(['world', 'skills', 'items', 'businesses', 'crest', 'quests', 'npcs', 'familiar', 'magic', 'alignment', 'controls', 'addons'].map(f => [f === 'businesses' ? 'biz' : f, rd(f)])));
globalThis.localStorage = { setItem() {}, getItem() { return null; } };
const crest = { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] };
const fresh = () => { G.setState(G.newState('Test', 'Hero', crest)); return G.S; };
const W = G.D.world;

// map shape
assert.equal(W.width, 112); assert.equal(W.rows.length, W.height); assert.ok(W.rows.every(r => r.length === W.width));

// walking from the spawn to every door and every NPC (trees, rocks, wheat, water and buildings block)
const blocked = new Set();
for (let y = 0; y < W.height; y++) for (let x = 0; x < W.width; x++) if ('TRW~'.includes(W.rows[y][x])) blocked.add(y * W.width + x);
for (const b of W.buildings) for (let y = b.y; y < b.y + b.h; y++) for (let x = b.x; x < b.x + b.w; x++) blocked.add(y * W.width + x);
const seen = new Set(), q = [[W.spawn[0], W.spawn[1]]];
while (q.length) {
  const [x, y] = q.pop(); const k = y * W.width + x;
  if (x < 0 || y < 0 || x >= W.width || y >= W.height || seen.has(k) || blocked.has(k)) continue;
  seen.add(k); q.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]);
}
for (const b of W.buildings) assert.ok(seen.has(b.door[1] * W.width + b.door[0]), `door of ${b.id} reachable`);
for (const n of G.D.npcs.npcs) assert.ok(seen.has(n.y * W.width + n.x), `${n.id} reachable on foot`);
const place = W.places.find(p => p.id === 'saltby'); assert.ok(place);

// every shop building has a shop config
for (const b of W.buildings.filter(b => b.kind === 'shop' || b.kind === 'store' || b.kind === 'tavern')) {
  const s = G.D.biz.shops[b.id]; assert.ok(s, `shop for ${b.id}`);
  for (const id of s.buys) assert.ok(G.item(id), 'sellable item ' + id);
}
assert.equal(W.buildings.filter(b => b.kind === 'shop').length, 2);

// Wren's quest only appears once Georgy's is done, rewards once, and old Emberwell content is intact
let S = fresh(); const wq = G.quest('saltby_welcome');
assert.equal(G.questAvailable(wq), false);
S.quests.georgy_arrives = { step: 1, done: true };
assert.equal(G.questAvailable(wq), true);
assert.equal(G.completeQuest(wq), true); assert.equal(G.completeQuest(wq), false);
assert.equal(S.gold, 20 + 30); assert.equal(S.inv.sea_salt, 4); assert.equal(S.flags.jonSeenSaltby, true);
assert.equal(G.sell('sea_salt', 4) > 0, true);
G.discover('saltby'); G.discover('saltby'); assert.equal(S.discovered.filter(x => x === 'saltby').length, 1);
assert.ok(G.D.quests.quests.some(x => x.id === 'mark_remembers') && G.D.quests.quests.some(x => x.id === 'georgy_arrives'));

// the original town, camp and shrine are where they were
assert.equal(W.rows[21][18], 'P'); assert.equal(W.buildings.find(b => b.id === 'store').x, 24);
assert.deepEqual(W.pois[0], { id: 'shrine', name: 'Shrine of the First Mark', x: 58, y: 20, w: 2, h: 2 });
console.log('Saltby tests passed.');
