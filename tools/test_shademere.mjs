// v0.36.2 Shademere (Kingdom 6), first slice: the sea lane, Kawayan, its shops, people, quest, chart and World Map entries.
// Run: node tools/test_shademere.mjs
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const rd = f => JSON.parse(readFileSync(new URL('../data/' + f + '.json', import.meta.url), 'utf8'));
const W = rd('world'), N = rd('npcs').npcs, biz = rd('businesses'), items = rd('items'), wm = rd('worldmap'), Q = rd('quests').quests;
const ids = new Set(items.items.map(i => i.id));
const B = W.buildings.filter(b => b.id.startsWith('kw_')); assert.equal(B.length, 9, 'nine buildings in Kawayan');
const kaw = W.places.find(p => p.id === 'kawayan'); assert.ok(kaw && !kaw.wild);
for (const b of B) { assert.ok(b.door[0] >= kaw.rect[0] && b.door[0] <= kaw.rect[2] && b.door[1] >= kaw.rect[1] && b.door[1] <= kaw.rect[3], b.id + ' is in Kawayan'); assert.equal(W.rows[b.door[1]][b.door[0]], ':', b.id + ' door is on the road'); assert.ok(!/—/.test(b.lines.join('')), 'no em dashes'); }
// the sea lane: a boat can sail from Tirtana's north pier to Kawayan's pier
const dk = id => W.docks.find(d => d.id === id), a = dk('tir_north_pier'), c = dk('kw_pier'); assert.ok(a && c, 'both piers exist');
const seen = new Set([a.launch[1] * W.width + a.launch[0]]), q = [a.launch];
while (q.length) { const [x, y] = q.pop(); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, ny = y + dy, k = ny * W.width + nx; if (nx < 0 || ny < 0 || nx >= W.width || ny >= W.height || seen.has(k) || W.rows[ny][nx] !== '~') continue; seen.add(k); q.push([nx, ny]); } }
assert.ok(seen.has(c.launch[1] * W.width + c.launch[0]), 'the lane reaches Kawayan');
for (const d of [a, c]) assert.equal(W.rows[d.launch[1]][d.launch[0]], '~', d.id + ' launches from water');
// people, shops, quest
const P = N.filter(n => n.where === 'Kawayan' && !n.needsFlag); assert.equal(P.length, 11);
for (const n of P) { assert.ok(n.proposed && n.lines.length >= 3 && !/—/.test(n.lines.join('')), n.id + ' is proposed with lines'); assert.ok(n.x >= kaw.rect[0] && n.x <= kaw.rect[2], n.id + ' is in town'); }
for (const s of ['kw_palengke', 'kw_carinderia', 'kw_inn', 'kw_weavers', 'kw_init_spring']) { const sh = biz.shops[s]; assert.ok(sh && sh.proposed, s); for (const g of sh.sells) assert.ok(Object.keys(g.give).every(i => ids.has(i)), s + ' sells real items'); }
assert.equal(biz.shops.kw_init_spring.rooms.length, 3, 'the spring has rest, bath and night');
const lamp = Q.find(x => x.id === 'lit_lamp'); assert.ok(lamp && lamp.appearsWhen.length && lamp.steps.length === 3 && lamp.reward.gold === 220);
assert.ok(N.find(n => n.id === 'tala_mangubat').stages[0].has.coconut === 4);
// the World Map
const lab = wm.kingdoms.find(k => k.text === 'Kingdom 6'); assert.equal(lab.seat, 'kawayan'); assert.ok(!lab.unknown); assert.equal(wm.kingdomNames.kawayan, 'Shademere');
assert.ok(wm.markers.some(m => m.id === 'kawayan') && wm.atlas.some(a => a.id === 'shademere'));
assert.ok(!JSON.stringify(wm).match(/Third Sea|Nanhai/), 'the Third Sea and Nanhai stay unnamed on the map (Kingdoms 8 and 9 are labelled by number since v0.46.36.7)');
console.log('Shademere tests passed.');
