// v0.36.4 The Shademere swamp and Lumot (Kingdom 6, second slice): the boardwalk, the hill town, shops, people, quest, housing and map entries.
// Run: node tools/test_lumot.mjs
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const rd = f => JSON.parse(readFileSync(new URL('../data/' + f + '.json', import.meta.url), 'utf8'));
const W = rd('world'), N = rd('npcs').npcs, biz = rd('businesses'), items = rd('items'), wm = rd('worldmap'), Q = rd('quests').quests, land = rd('land'), ids = new Set(items.items.map(i => i.id));
const lum = W.places.find(p => p.id === 'lumot'), swamp = W.places.find(p => p.id === 'shademere_swamp'); assert.ok(lum && !lum.wild && swamp && swamp.wild);
const B = W.buildings.filter(b => b.id.startsWith('lm_')); assert.equal(B.length, 9, 'nine buildings in Lumot');
for (const b of B) { assert.ok(b.door[0] >= lum.rect[0] && b.door[0] <= lum.rect[2] && b.door[1] >= lum.rect[1] && b.door[1] <= lum.rect[3], b.id + ' in Lumot'); assert.equal(W.rows[b.door[1]][b.door[0]], ':'); assert.ok(!/—/.test(b.lines.join(''))); }
// a walker can go from Kawayan's plaza up the boardwalk to Lumot's spine (trees and pools block)
const SOLID = new Set('^~TRQHJVAYGKb'), tc = Object.keys(W.treeChars), rowsAt = (x, y) => W.rows[y]?.[x];
const ok = (x, y) => { const c = rowsAt(x, y); return c !== undefined && !SOLID.has(c) && !tc.includes(c); };
const seen = new Set([430 * W.width + 815]), q = [[815, 430]];
while (q.length) { const [x, y] = q.pop(); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, ny = y + dy, k = ny * W.width + nx; if (seen.has(k) || !ok(nx, ny)) continue; seen.add(k); q.push([nx, ny]); } }
for (const [x, y] of [[815, 325], [815, 380], [808, 317], [843, 317]]) assert.ok(seen.has(y * W.width + x), `reachable on foot: ${x},${y}`);
for (const b of B) assert.ok(seen.has(b.door[1] * W.width + b.door[0]), b.id + ' door reachable from Kawayan');
// the swamp: jungle floor, pools, thick trees; nothing on the boardwalk
let pools = 0, j = 0, trees = 0; for (let y = 344; y < 392; y++) for (let x = 735; x < 896; x++) { const c = W.rows[y][x]; if (c === '~') pools++; if (c === 'j') j++; if (tc.includes(c)) trees++; }
assert.ok(pools > 100 && j > 1500 && trees > 40, `swamp has pools ${pools}, floor ${j} and trees ${trees}`);
for (let y = 337; y <= 391; y++) assert.equal(W.rows[y][815], '=', 'boardwalk at y' + y);
// people, shops, quest, housing
const P = N.filter(n => n.where === 'Lumot'); assert.equal(P.length, 13);
for (const n of P) assert.ok(n.proposed && n.lines.length >= 3 && !/—/.test(n.lines.join('')) && n.x >= lum.rect[0] && n.x <= lum.rect[2], n.id);
for (const s of ['lm_post', 'lm_mask', 'lm_herbalist', 'lm_inn', 'lm_kapehan']) { const sh = biz.shops[s]; assert.ok(sh && sh.proposed, s); for (const g of sh.sells) assert.ok(Object.keys(g.give).every(i => ids.has(i)), s); }
const rq = Q.find(x => x.id === 'rope_terraces'); assert.ok(rq && rq.appearsWhen.length && rq.reward.gold === 260); assert.equal(N.find(n => n.id === 'berting_ocampo').stages[0].has.abaca_rope, 6);
assert.ok(biz.shops.kw_palengke.sells.some(s => s.give.abaca_rope), 'the rope is sold in Kawayan');
const bp = land.blueprints.filter(b => ['kubo_house', 'bato_house'].includes(b.id)); assert.equal(bp.length, 2);
assert.equal(land.plots.filter(p => ['kw_kubo1', 'kw_bato1', 'lm_kubo1', 'lm_bato1'].includes(p.id)).length, 4);
assert.ok(wm.markers.some(m => m.id === 'lumot') && wm.markers.some(m => m.id === 'shademere_swamp'));
assert.ok(!JSON.stringify(wm).match(/Third Sea|Nanhai|Kingdom 8/));
// Lumen guesses about adaptations, for fun, and says so
const L = items.adaptations.lumen; assert.ok(L.first.length >= 2 && /lamp/i.test(L.first.join(' ')) && /know/i.test(L.first.join(' ')));
for (const k of Object.keys(items.adaptations.elements)) assert.ok(L.elements[k], 'a guess for ' + k);
for (const k of Object.keys(items.adaptations.mutations)) assert.ok(L.mutations[k], 'a guess for ' + k);
assert.ok(!/—/.test(JSON.stringify(L)), 'no em dashes'); assert.ok(L.absolute);
console.log('Lumot tests passed.');
