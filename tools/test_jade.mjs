// v0.38.30 The Jade Sea, first slice: a sea basin behind the Eighth Signal Gate with four isles, reachable only by water from the gate pocket.
import assert from 'node:assert/strict';
import fs from 'node:fs';
const rd = f => JSON.parse(fs.readFileSync(new URL('../data/' + f + '.json', import.meta.url), 'utf8'));
const W = rd('world'), Z = rd('seazones'), N0 = W.north.rows.length, rows = [...W.north.rows, ...W.rows], t = (x, y) => rows[y + N0]?.[x];
// water reachable from the gate pocket
const seen = new Set(['650,40']), q = [[650, 40]]; assert.equal(t(650, 40), '~');
while (q.length) { const [x, y] = q.pop(); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, ny = y + dy, k = nx + ',' + ny; if (!seen.has(k) && t(nx, ny) === '~') { seen.add(k); q.push([nx, ny]); } } }
assert.ok(seen.size > 50000, 'a big sea: ' + seen.size);
for (const id of ['jh_crescent', 'jh_horseshoe', 'jh_pearl', 'jh_emerald']) {
  const p = W.places.find(x => x.id === id); assert.ok(p, id); const c = W.chests.find(x => x.id === 'ch_jade_' + id.slice(3)); assert.ok(c && t(c.x, c.y) === '.', id + ' chest on grass');
  assert.ok([[1, 0], [-1, 0], [0, 1], [0, -1], [2, 0], [-2, 0], [0, 2], [0, -2], [3, 0], [-3, 0], [0, 3], [0, -3], [4, 0], [-4, 0], [0, 4], [0, -4], [5, 0], [-5, 0], [0, 5], [0, -5], [6, 0], [-6, 0], [0, 6], [0, -6], [8, 0], [-8, 0], [0, 8], [0, -8], [10, 0], [-10, 0]].some(([dx, dy]) => seen.has((c.x + dx) + ',' + (c.y + dy))), id + ' is reachable by boat');
}
for (const z of ['sz_jade_gate', 'sz_jade_reef', 'sz_jade_deep']) { const zz = Z.zones.find(x => x.id === z); assert.ok(zz && zz.blurb && !/—/.test(zz.blurb), z); }
// it is still sealed: the only way in is the gate, which waits on the Unclaimed Fortune
const gate = W.gates.find(g => g.id === 'k8_gateway'); assert.equal(gate.flag, 'k8Open'); for (let x = 600; x <= 689; x += 8) assert.equal(t(x, 60) === '~' || t(x, 60) === 'H', true);
for (let y = 20; y < 300; y += 10) { assert.ok(!'.,:n'.includes(t(699, y)) || y === 41 || (y >= 40 && y <= 43), `no land bridge at 699,${y}`); }
console.log('Jade Sea tests passed.');
