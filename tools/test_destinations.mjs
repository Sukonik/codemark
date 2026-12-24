// v0.40.9.1 Travel Destinations: no "Draft" labels or raw templates in the buildings, and the converted halls are real, working venues.
import assert from 'node:assert/strict';
import fs from 'node:fs';
const rd = f => JSON.parse(fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8'));
const W = rd('data/world.json'), BZ = rd('data/businesses.json'), IT = new Set(rd('data/items.json').items.map(i => i.id));
for (const b of W.buildings) for (const s of [b.name, b.keeper, ...(b.lines || []), ...(b.openLines || [])]) if (typeof s === 'string') { assert.ok(!/\bdraft\b/i.test(s), `${b.id}: "${s}"`); assert.ok(!s.includes('{unit}'), `${b.id} raw template`); }
for (const f of ['data/npcs.json', 'data/quests.json']) assert.ok(!fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8').includes('{unit}'), f + ' has a raw {unit}');
const dest = W.buildings.filter(b => b.destination), kinds = new Set(dest.map(b => b.destination));
assert.ok(dest.length >= 20, 'converted halls: ' + dest.length);
for (const k of ['hotel', 'restaurant', 'venue', 'bath', 'residence']) assert.ok(kinds.has(k), 'has a ' + k);
for (const b of dest) {
  assert.equal(b.kind, 'shop', b.id); const sc = BZ.shops[b.id]; assert.ok(sc && sc.keeper && sc.greeting, b.id + ' has a shop'); assert.equal(sc.destination, b.destination);
  for (const s of sc.sells) { assert.ok(IT.has(Object.keys(s.give)[0]), b.id + ' sells a real item'); assert.ok(s.price > 0); }
  for (const r of sc.rooms || []) { assert.ok(['rest', 'night', 'bath'].includes(r.kind) && r.fee > 0 && r.blurb, b.id + ' room ' + r.id); }
  if (b.destination === 'hotel') assert.ok(sc.rooms.some(r => r.kind === 'night') && sc.sells.length >= 2, b.id + ' hotel has a bed and food');
  if (b.destination === 'restaurant') assert.ok(sc.sells.length >= 2 && !sc.rooms, b.id + ' restaurant sells food');
  if (b.destination === 'bath') assert.ok(sc.rooms.some(r => r.kind === 'bath'), b.id + ' bath');
}
const halls = W.buildings.filter(b => b.kind === 'hall' && !b.estate); for (const b of halls) assert.ok(b.keeper && b.lines?.length, b.id + ' still has a keeper and something to say');
console.log('Destination tests passed:', dest.length, 'venues,', halls.length, 'story halls left.');
