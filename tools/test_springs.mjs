// v0.26.7 Yuhold Springs: three unique buildings with rooms and a street, all in data.
import assert from 'node:assert/strict';
import fs from 'node:fs';
const rd = f => JSON.parse(fs.readFileSync(new URL('../data/' + f + '.json', import.meta.url), 'utf8'));
const W = rd('world'), B = rd('businesses'), items = new Set(rd('items').items.map(i => i.id));
const ids = ['yh_baths', 'yh_garden', 'yh_teahouse'], looks = { yh_baths: 'onsen', yh_garden: 'sandgarden', yh_teahouse: 'sukiya' };
for (const id of ids) {
  const b = W.buildings.find(x => x.id === id); assert.ok(b, id); assert.equal(b.look, looks[id]); assert.equal(b.kind, 'shop');
  assert.ok(b.x >= 150 && b.x + b.w <= 250 && b.y >= 552 && b.y + b.h <= 574, id + ' is inside Yuhold');
  assert.equal(b.door[1], b.y + b.h, 'the door is on the south edge'); assert.ok(b.door[0] >= b.x && b.door[0] < b.x + b.w);
  assert.equal(W.rows[b.door[1] + 1][b.door[0]], ':', 'a street at the door'); assert.equal(W.rows[562][233], ':', 'the street meets the stair road');
  const s = B.shops[id]; assert.ok(s && s.proposed, id + ' has a shop'); for (const k of [...s.buys, ...s.sells.map(x => Object.keys(x.give)[0])]) assert.ok(items.has(k), k);
  for (const x of s.sells) { const k = Object.keys(x.give)[0]; assert.ok(x.price >= (rd('items').items.find(i => i.id === k).value), 'sold at a profit: ' + k); }
}
for (const a of ids) for (const c of ids) if (a < c) { const p = W.buildings.find(x => x.id === a), q = W.buildings.find(x => x.id === c); assert.ok(p.x + p.w + 1 <= q.x || q.x + q.w + 1 <= p.x || p.y + p.h + 1 <= q.y || q.y + q.h + 1 <= p.y, `${a} and ${c} do not touch`); }
assert.ok(B.shops.yh_baths.rooms.some(r => r.kind === 'night') && B.shops.yh_baths.rooms.some(r => r.kind === 'bath') && B.shops.yh_garden.rooms.some(r => r.kind === 'bath'));
assert.equal(W.rows.length, 676, 'the map did not grow');
console.log('springs: all checks passed');
