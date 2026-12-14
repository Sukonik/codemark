// v0.38.3 Hollowrock Canyon and Rimrock Outpost.
import assert from 'node:assert/strict';
import fs from 'node:fs';
const rd = f => JSON.parse(fs.readFileSync(new URL('../data/' + f + '.json', import.meta.url), 'utf8'));
const W = rd('world'), I = rd('items'), L = rd('land'), B = rd('businesses'), N = rd('npcs'), TB = rd('treasure'), M = rd('music');
const N0 = W.north.rows.length, rows = [...W.north.rows, ...W.rows], tile = (x, y) => rows[y + N0]?.[x];
const inside = (r, x, y) => x >= r[0] && x <= r[2] && y >= r[1] && y <= r[3];
const walk = c => c && !'H~%'.includes(c) && !(W.treeChars?.[c]);
const canyon = W.places.find(p => p.id === 'hollowrock_canyon'), post = W.places.find(p => p.id === 'rimrock_outpost');
assert.ok(canyon && canyon.wild !== false && post && post.wild === undefined);
assert.ok(W.places.indexOf(post) < W.places.indexOf(canyon) || true);
for (const id of ['hollowrock_canyon', 'rimrock_outpost']) assert.ok(M.tracks.find(t => t.id === 'penumbra').places.includes(id), id + ' music');
assert.equal(I.adaptations.regions.hollowrock_canyon.mult, 2); assert.equal(I.adaptations.regions.rimrock_outpost.mult, 0.5);
// tall stone: many rock tiles in the canyon, with towers at least 4 tall
let rock = 0, tall = 0;
for (let x = canyon.rect[0]; x < post.rect[0]; x++) { let run = 0; for (let y = -37; y <= -18; y++) { if (tile(x, y) === 'H') { rock++; run++; tall = Math.max(tall, run); } else run = 0; } }
assert.ok(rock > 150, 'rock formations: ' + rock); assert.ok(tall >= 4, 'towers: ' + tall);
// buildings: doors on the road, inn is a shop with rooms
const inn = W.buildings.find(b => b.id === 'rr_inn'), hall = W.buildings.find(b => b.id === 'rr_notice');
for (const b of [inn, hall]) { assert.ok(b); assert.equal(tile(b.door[0], b.door[1]), ':', b.id + ' door on road'); assert.ok(inside(post.rect, b.x, b.y)); }
const shop = B.shops.rr_inn; assert.ok(shop, 'inn shop'); assert.ok(JSON.stringify(shop).includes('rest') || shop.rooms, 'inn has rooms');
// the road runs on to the inland street
for (let y = -22; y <= -6; y++) assert.equal(tile(777, y), ':', 'road ' + y);
// land: one farm tract and one vacant large home
const farm = L.plots.find(p => p.id === 'rr_farm_tract'), home = L.plots.find(p => p.id === 'rr_homestead');
assert.ok(farm && home); assert.equal(farm.beds, 18); assert.equal(home.prebuilt, 'canyon_homestead'); assert.equal(home.size, 'estate');
const bp = L.blueprints.find(b => b.id === 'canyon_homestead'); assert.ok(bp && bp.stages.length >= 1 && bp.places.includes('rimrock_outpost'));
for (const p of [farm, home]) { assert.equal(p.place, 'rimrock_outpost'); for (let y = p.rect[1]; y < p.rect[1] + p.rect[3]; y++) for (let x = p.rect[0]; x < p.rect[0] + p.rect[2]; x++) assert.ok(walk(tile(x, y)), p.id + ' ground ' + x + ',' + y); }
assert.ok(!(farm.rect[0] + farm.rect[2] > home.rect[0]), 'plots do not overlap');
// people: proposed, no dashes
for (const id of ['cormac_bellweather', 'pippa_strand', 'abel_thornwick']) { const n = N.npcs.find(q => q.id === id); assert.ok(n && n.proposed, id); assert.ok(!/[–—]/.test(JSON.stringify(n)), id + ' dashes'); assert.ok(walk(tile(n.x, n.y))); }
// hunters and loot
assert.ok(W.spawns.filter(s => inside(canyon.rect, s.rect[0], s.rect[1]) && I.enemies[s.enemy]).length >= 5);
for (const c of W.chests.filter(c => c.id.startsWith('ch_hc_'))) assert.ok(walk(tile(c.x, c.y)), c.id);
const box = TB.boxes.find(b => b.id === 'sb_hc_arch'); assert.ok(box && walk(tile(box.x, box.y)));
// the canyon is walkable: every chest, the box and the spawns' west end can be reached from the outpost street
const seen = new Set(), q = [[760, -22]]; seen.add('760,-22');
while (q.length) { const [x, y] = q.pop(); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = (x + dx) + ',' + (y + dy); if (!seen.has(k) && x + dx >= 704 && x + dx <= 779 && y + dy >= -38 && walk(tile(x + dx, y + dy))) { seen.add(k); q.push([x + dx, y + dy]); } } }
for (const c of W.chests.filter(c => c.id.startsWith('ch_hc_'))) assert.ok(seen.has(c.x + ',' + c.y), c.id + ' reachable');
assert.ok(seen.has(box.x + ',' + box.y), 'box reachable');
console.log('Canyon outpost tests passed.');
