// v0.38.2 The Red Heart: the central kingdom's six regions.
import assert from 'node:assert/strict';
import fs from 'node:fs';
const rd = f => JSON.parse(fs.readFileSync(new URL('../data/' + f + '.json', import.meta.url), 'utf8'));
const W = rd('world'), T = rd('trees'), TB = rd('treasure'), I = rd('items'), M = rd('music');
const N0 = W.north.rows.length, rows = [...W.north.rows, ...W.rows], tile = (x, y) => rows[y + N0]?.[x];
const ids = ['ghost_gum_woods', 'sandstone_gorge', 'boab_plain', 'billabong_reach', 'spinifex_flats', 'ember_rock'];
const inside = (r, x, y) => x >= r[0] && x <= r[2] && y >= r[1] && y <= r[3];
const walk = c => c && !'H~%'.includes(c) && !(W.treeChars?.[c]);
for (const id of ids) {
  const p = W.places.find(q => q.id === id); assert.ok(p, id + ' place'); assert.ok(p.wild !== false);
  assert.ok(M.tracks.find(t => t.id === 'penumbra').places.includes(id), id + ' keeps Penumbra');
  assert.equal(I.adaptations.regions[id].mult, 2, id + ' doubles adaptations');
  assert.ok(W.spawns.some(s => inside(p.rect, s.rect[0], s.rect[1]) && I.enemies[s.enemy]), id + ' has hunters');
  assert.ok(T.biomes.some(b => b.places.includes(id)), id + ' has trees in data');
  assert.ok(!W.places.some(q => ['redshore', 'bluepier', 'ironbark', 'wattle'].includes(q.id) && !(q.rect[2] < p.rect[0] || q.rect[0] > p.rect[2] || q.rect[3] < p.rect[1] || q.rect[1] > p.rect[3])), id + ' keeps clear of the towns');
}
for (const s of W.spawns) assert.ok(I.enemies[s.enemy], 'real enemy ' + s.enemy);
for (const c of W.chests.filter(c => c.id.startsWith('ch_rh_'))) assert.ok(walk(tile(c.x, c.y)), c.id + ' on open ground: ' + tile(c.x, c.y));
const boxes = TB.boxes.filter(b => b.id.startsWith('sb_rh_')); assert.equal(boxes.length, 3);
for (const b of boxes) { assert.ok(walk(tile(b.x, b.y)), b.id + ' on open ground'); assert.ok(inside(W.places.find(p => p.id === b.place).rect, b.x, b.y), b.id + ' in its place'); assert.ok(!/[–—]/.test(b.rumor)); for (const k of Object.keys(b.reward.items)) assert.ok(rd('items').items.some(i => i.id === k) || T.items.some(i => i.id === k), 'item ' + k); }
// the road stays open the whole way, and trees keep off it
for (let y = -9; y <= 256; y++) for (const x of [815, 816]) assert.equal(tile(x, y), ':', `road tile ${x},${y}`);
// trees grow: each wooded region has real trees by its biome
const treeCount = id => { const r = W.places.find(p => p.id === id).rect; let n = 0; for (let y = r[1]; y <= r[3]; y++) for (let x = r[0]; x <= r[2]; x++) if (W.treeChars?.[tile(x, y)] || 'TJ'.includes(tile(x, y))) n++; return n; };
assert.ok(treeCount('ghost_gum_woods') > 60 && treeCount('boab_plain') > 15, 'woods and boab plain have trees');
console.log('Red Heart tests passed.');
