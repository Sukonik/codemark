// v0.24.4 twelve breeds in three regions: stables, sprites, speed and desert thirst.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as G from '../js/state.js';
const rd = f => JSON.parse(fs.readFileSync(new URL('../data/' + f + '.json', import.meta.url), 'utf8'));
G.setData(Object.fromEntries(fs.readdirSync(new URL('../data/', import.meta.url)).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5)).map(f => [f === 'businesses' ? 'biz' : f, rd(f)])));
globalThis.localStorage = { setItem() {}, getItem() { return null; } };
G.setState(G.newState('T', 'H', { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] }));
const D = G.D, S = G.S, C = D.animals.horse.coats;
const reg = r => C.filter(c => c.region === r);
assert.equal(reg('desert').length, 4); assert.equal(reg('europe').length, 4); assert.equal(reg('latin').length, 4); assert.equal(C.filter(c => !c.region).length, 10, 'the ten Applewick coats are untouched');
for (const c of C.filter(c => c.region)) { assert.ok(D.sprites.animals['horse_' + c.id], 'sprite ' + c.id); assert.ok(c.price > 0 && c.origin && c.blurb); }
assert.ok(reg('desert').every(c => c.desert), 'desert breeds are desert breeds');
for (const [shop, r] of [['br_dune_stables', 'desert'], ['kingsreach_stables', 'europe'], ['marisol_stables', 'latin']]) { assert.ok(D.world.buildings.find(b => b.id === shop), shop); assert.equal(D.biz.shops[shop].region, r); assert.deepEqual(G.horseCoatsFor(shop).map(c => c.id).sort(), reg(r).map(c => c.id).sort()); const sp = D.biz.shops[shop]; assert.ok(sp.horses && sp.proposed); }
assert.equal(G.horseCoatsFor('applewick_stables').length, 10, 'Applewick still sells its ten');
// buy a dromedary: same ride rules as any horse (double speed), thirst cut in the desert
S.gold = 2000; const r = G.horseBuy('dromedary'); assert.ok(r.ok, r.msg); assert.equal(G.horseCoat(G.horse()), 'dromedary');
assert.equal(G.horseSpriteId(G.horse()), 'horse_dromedary'); G.setRiding(true); assert.equal(G.rideFactor(), 2, 'camels ride at double speed too'); assert.ok(G.desertRide());
S.time.min = 12 * 60; S.reach.water = 60; G.reachTick(10); assert.ok(Math.abs(S.reach.water - (60 - 4 * 0.6)) < 1e-6, 'a desert mount cuts water use by 40%');
G.setRiding(false); S.reach.water = 60; G.reachTick(10); assert.equal(S.reach.water, 56);
// a European horse is not a desert mount
S.mounts.horse.coat = 'friesian'; G.setRiding(true); assert.ok(!G.desertRide());
console.log('horses ok');
