// v0.39.1 and v0.39.2 manors (Sunmere Isle and the Kingdom of Jade): established estates with a retiring owner outside, field hands who stay, rooms, and the brewery rules.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as G from '../js/state.js';
const rd = f => JSON.parse(fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8'));
const W = rd('data/world.json'), NJ = rd('data/npcs.json'), HL = rd('data/heartland.json'), N0 = W.north.rows.length, rows = [...W.north.rows, ...W.rows], t = (x, y) => rows[y + N0]?.[x];
const BZ = rd('data/businesses.json'), VN = rd('data/ventures.json').ventures;
for (const [region, pid, wild, dockId] of [['sunmere', 'sunmere', 'sunmere_mistwood', 'sunmere_harbor'], ['jade', 'kjade', 'kjade_bamboo', 'kjade_landing']]) {
assert.ok(W.places.find(p => p.id === pid) && W.places.find(p => p.id === wild).wild);
const dock = W.docks.find(d => d.id === dockId); assert.ok(dock); const start = [dock.rect[0] + 1, dock.rect[1]]; assert.ok('=:'.includes(t(...start)));
const seen = new Set([start.join(',')]), q = [start]; while (q.length) { const [x, y] = q.pop(); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, ny = y + dy, k = nx + ',' + ny; if (!seen.has(k) && '.,:Pn=jτρ'.includes(t(nx, ny) || '~')) { seen.add(k); q.push([nx, ny]); } } }
const sites = HL.sites.filter(s => s.region === region); assert.equal(sites.length, 8);
assert.deepEqual(sites.reduce((a, s) => (a[s.kind] = (a[s.kind] || 0) + 1, a), {}), { manor: 4, winery: 2, apiary: 1, ranch: 1 });
for (const s of sites) assert.ok(seen.has(s.door.join(',')), s.id + ' door reachable');
for (const s of sites.filter(s => s.kind === 'manor')) {
  assert.ok(s.price >= 5000 && s.price <= 8000, s.id + ' price 5000 to 8000');
  const b = W.buildings.find(b => b.id === 'mn_' + s.id); assert.ok(b && b.kind === 'shop' && seen.has(b.door.join(',')), s.id + ' farmhouse');
  assert.ok(W.buildings.find(b => b.id === 'ms_' + s.id), 'storehouse');
  const v = VN.find(v => v.id === s.id); assert.ok(v && v.deed.cost === s.price && v.deed.shop === 'mn_' + s.id && v.fieldHands === s.hands && v.fieldHands >= 2 && v.fieldHands <= 5 && v.choices.length >= 2);
  assert.ok(v.estDaily > 40 && s.price / v.estDaily < 90, s.id + ' pays back in a sane time');
  const shop = BZ.shops['mn_' + s.id]; assert.ok(shop.rooms.some(r => r.kind === 'night' && r.manaFull && r.freeWith === s.id) && shop.rooms.some(r => r.kind === 'rest'));
  const owner = NJ.npcs.find(n => n.manor === s.id); assert.ok(owner && owner.proposed && owner.doing?.length && !owner.act && owner.retired.length === 3 && owner.sold.length === 3, 'owner');
  assert.ok(seen.has(owner.x + ',' + owner.y), s.id + ' owner stands outside on reachable ground');
  const hands = NJ.npcs.filter(n => n.hand === s.id); assert.equal(hands.length, s.hands, 'one NPC per field hand');
  for (const n of [owner, ...hands]) { assert.ok(n.proposed && n.doing?.length && !n.act && !/—/.test(JSON.stringify(n)), n.id); assert.ok(seen.has(n.x + ',' + n.y), n.id + ' reachable'); }
}
}
assert.ok(rd('data/items.json').items.some(i => i.id === 'passion_fruit') && rd('data/items.json').items.some(i => i.id === 'hibiscus'));
// the sale: buy, owner retires, hands stay, the business runs by the brewery rules
G.setData({ ...Object.fromEntries(['world', 'skills', 'items', 'crops', 'businesses', 'crest', 'quests', 'npcs', 'familiar', 'magic', 'alignment', 'controls', 'addons', 'land', 'guilds', 'weapons', 'buffs', 'enchant', 'gear', 'chests', 'followers', 'music', 'boats', 'bards', 'treasure', 'sea', 'ventures', 'staff', 'recipes', 'market'].map(f => [f === 'businesses' ? 'biz' : f, rd('data/' + f + '.json')])) });
globalThis.localStorage = { setItem() {}, getItem() { return null; } };
G.setState(G.newState('T', 'H', { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] }));
const id = 'crimson_hibiscus', v = G.ventureDef(id); G.S.gold = 100; assert.ok(!G.buyVenture(id).ok, 'cannot afford it');
G.S.gold = 6000; assert.ok(G.buyVenture(id).ok); assert.equal(G.S.gold, 1000); assert.ok(G.ventureOwned(id));
assert.equal(G.roomFee(G.roomsOf('mn_' + id).find(r => r.kind === 'night')), 0, 'the owner sleeps free');
G.S.time.day = 3; G.ventureHire(id, 'manager') || (G.S.gold += 500, G.ventureHire(id, 'manager')); const gold0 = G.S.gold;
G.S.time.min = 5 * 60; G.advance?.(60 * 24);
console.log('Manor tests passed; gold after a day-cycle:', G.S.gold - gold0);
