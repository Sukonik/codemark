// Oriomark's four towns and Alex's AI guards (v0.38.0).
import assert from 'node:assert/strict';
import fs from 'node:fs';
const rd = f => JSON.parse(fs.readFileSync(new URL('../data/' + f + '.json', import.meta.url), 'utf8'));
const W = rd('world'), N = rd('npcs').npcs, B = rd('businesses').shops, M = rd('music'), SP = rd('sprites').people;
const towns = ['redshore', 'bluepier', 'ironbark', 'wattle'];
const rows = [...W.north.rows, ...W.rows], tile = (x, y) => rows[y + W.north.rows.length]?.[x];
const inside = (r, x, y) => x >= r[0] && x <= r[2] && y >= r[1] && y <= r[3];
const order = W.places.map(p => p.id);
for (const t of towns) {
  const p = W.places.find(q => q.id === t); assert.ok(p, t + ' place');
  assert.ok(order.indexOf(t) < order.indexOf('oriomark'), t + ' wins over the wide Oriomark rect');
  const bs = W.buildings.filter(b => b.id.startsWith('ot_' + t + '_')); assert.equal(bs.length, 5, t + ' has 5 buildings');
  for (const b of bs) {
    assert.ok(inside(p.rect, b.x, b.y) && inside(p.rect, b.x + b.w - 1, b.y + b.h), b.id + ' inside its town');
    assert.equal(tile(b.door[0], b.door[1]), ':', b.id + ' door is on a path');
    assert.ok(b.keeper && b.lines.length >= 2 && !/[–—]/.test(b.lines.join('')), b.id + ' keeper lines, no dashes');
    if (b.kind === 'shop') assert.ok(B[b.id]?.sells?.length, b.id + ' has a shop');
  }
  const ppl = N.filter(n => n.where === p.name); assert.equal(ppl.length, 6, t + ' has 6 people');
  assert.equal(ppl.filter(n => n.role === "Alex's AI guard").length >= 1, true, t + ' has an AI guard');
  assert.ok(!ppl.some(n => /dwarf/i.test(n.role + n.lines.join(''))), 'no dwarves in ' + t);
  for (const n of ppl) { assert.ok(n.proposed, n.id + ' proposed'); assert.ok(n.lines.length >= 3 && !/[–—]/.test(n.lines.join('')), n.id + ' lines'); assert.notEqual(tile(n.x, n.y), ':', n.id + ' not on a path'); assert.ok(inside(p.rect, n.x, n.y), n.id + ' in town'); assert.ok(SP[n.id], n.id + ' has a sprite'); }
  assert.ok(M.tracks.find(x => x.id === 'penumbra').places.includes(t), t + ' keeps Penumbra');
  const strays = W.spawns.filter(s => ['dire_wolf', 'sand_stalker'].includes(s.enemy) && s.rect[0] <= p.rect[2] && s.rect[2] >= p.rect[0] && s.rect[1] <= p.rect[3] && s.rect[3] >= p.rect[1]);
  assert.equal(strays.length, 0, 'no stray wolves spawn in ' + t);
}
const guards = N.filter(n => n.role === "Alex's AI guard"); assert.equal(guards.length, 8);
assert.ok(guards.every(g => /^(Dozor|Strazh|Shchit|Mayak) /.test(g.name)), 'Russian-like guard names');
assert.deepEqual(towns.map(t => N.filter(n => n.where === W.places.find(q => q.id === t).name && n.role === "Alex's AI guard").length), [2, 2, 2, 2]);
// the spurs reach the Unlit Road
for (const [y, x0, x1] of [[158, 817, 859], [42, 817, 859], [-6, 706, 814]]) for (let x = x0; x <= x1; x++) assert.equal(tile(x, y), ':', `spur tile ${x},${y}`);
console.log('Oriomark towns tests passed.');
