// v0.22.4: the far sea, six uninhabited islands with unique build sites, twelve cutout sea mobs and the charting quest.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as G from '../js/state.js';
const rd = f => JSON.parse(fs.readFileSync(new URL('../data/' + f + '.json', import.meta.url), 'utf8'));
G.setData(Object.fromEntries(fs.readdirSync(new URL('../data/', import.meta.url)).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5)).map(f => [f === 'businesses' ? 'biz' : f, rd(f)])));
globalThis.localStorage = { setItem() {}, getItem() { return null; } };
G.setState(G.newState('T', 'H', { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] }));
const D = G.D, W = D.world, ids = D.sea.charting.islands;
assert.equal(ids.length, 6); assert.ok(W.width >= 260);
for (const id of ids) {
  const pl = W.places.find(p => p.id === id); assert.ok(pl && pl.wild, id + ' is a wild place');
  assert.ok(!W.buildings.some(b => b.x >= pl.rect[0] && b.x <= pl.rect[2] && b.y >= pl.rect[1] && b.y <= pl.rect[3]), id + ' is uninhabited');
  assert.ok(!D.npcs.npcs.some(n => n.x >= pl.rect[0] && n.x <= pl.rect[2] && n.y >= pl.rect[1] && n.y <= pl.rect[3]), id + ' has no people');
  const plot = D.land.plots.find(p => p.place === id); assert.ok(plot && plot.unique && plot.marked === false, id + ' has an unmarked, unique build site');
  const bps = G.blueprintsFor(plot); assert.equal(bps.length, 1, id + ' offers exactly its own build'); assert.equal(bps[0].site, plot.id);
}
assert.equal(D.land.plots.filter(p => ids.includes(p.place) && p.size === 'medium').length, 3); assert.equal(D.land.plots.filter(p => ids.includes(p.place) && p.size === 'small').length, 3);
const mobs = D.boats.boats.filter(b => b.mob).map(b => b.mob); assert.equal(mobs.length, 12);
for (const m of mobs) { const e = D.items.enemies[m]; assert.ok(e && e.sea && e.cutout && e.sprite, m + ' is a sea cutout'); assert.ok(W.spawns.some(s => s.enemy === m && s.sea), m + ' spawns'); }
for (const id of ids.slice(0, 5)) G.discover(id); assert.ok(!G.S.flags.farSeaCharted); G.discover(ids[5]); assert.ok(G.S.flags.farSeaCharted, 'all six found: charted');
assert.ok(D.quests.quests.find(q => q.id === 'far_chart'));
assert.ok(mobs.every(m => D.items.enemies[m].scale > 0), 'each cutout has its own size'); assert.ok(D.items.enemies.barnacle_crab.scale < 0.3 && D.items.enemies.blaze_leviathan.scale >= 0.9, 'a tiny crab and a huge leviathan');
console.log('Far sea tests passed.');
