// v0.21.7 The Three Brothers: the garage in Lyceria, 18 vehicles, riding, parking, the Thumb Drive, naming and recolouring.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as G from '../js/state.js';
const rd = f => JSON.parse(fs.readFileSync(new URL('../data/' + f + '.json', import.meta.url), 'utf8'));
const files = fs.readdirSync(new URL('../data/', import.meta.url)).filter(f => f.endsWith('.json')).map(f => f.replace('.json', ''));
G.setData(Object.fromEntries(files.map(f => [f === 'businesses' ? 'biz' : f, rd(f)])));
globalThis.localStorage = { setItem() {}, getItem() { return null; } };
const crest = { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] };
G.setState(G.newState('T', 'H', crest)); let S = G.S; const D = G.D, V = D.vehicles;
// data: six models of each of three types, speeds from the spec, profit margin
assert.deepEqual(V.types.map(t => [t.id, t.speed]), [['bike', 2], ['motorcycle', 3], ['car', 3]]);
for (const t of V.types) assert.equal(V.models.filter(m => m.type === t.id).length, 6, t.id + ' has six models');
assert.ok(V.shop.margin > 0, 'the garage runs at a profit'); assert.ok(V.palette.length >= 12);
assert.ok(V.types.find(t => t.id === 'car').reduce > 0 && V.types.find(t => t.id === 'motorcycle').reduce > 0 && V.types.find(t => t.id === 'bike').reduce === 0);
assert.ok(!/[—–]/.test(JSON.stringify(V)), 'house style: no em dashes');
// the garage, its people and the Thumb Drive item
const gar = D.world.buildings.find(b => b.id === 'three_brothers'); assert.ok(gar && gar.kind === 'shop' && D.biz.shops.three_brothers.vehicles);
assert.ok(D.world.places.find(p => p.id === 'lyceria'));
for (const id of ['enzo', 'zuki', 'enda', 'courier_dray']) { const n = D.npcs.npcs.find(x => x.id === id); assert.ok(n && n.proposed, id + ' is a proposed character'); assert.ok(D.sprites.people[id], id + ' has art'); assert.ok(!/[—–]/.test(JSON.stringify(n))); }
const drive = D.items.items.find(i => i.id === 'thumb_drive_99'); assert.ok(drive && drive.quest && drive.value === 0, 'the Thumb Drive is a quest item and cannot be sold');
// old saves: new state fills in
assert.deepEqual(S.vehicles.owned, []); assert.equal(S.prefs.vehicleButton, false, 'the Vehicle button is off by default');
// buying: gold, the first purchase gives the drive once
S.pos.x = 140 * 32; S.pos.y = 366 * 32; S.gold = 5000;
assert.equal(G.vehBuy('nope').ok, false);
let r = G.vehBuy('bike_courier'); assert.ok(r.ok && r.first); assert.equal(S.gold, 5000 - 90); assert.equal(S.inv.thumb_drive_99, 1); assert.ok(G.hasThumbDrive());
r = G.vehBuy('car_pony'); assert.ok(r.ok && !r.first); assert.equal(S.inv.thumb_drive_99, 1, 'one drive per player');
assert.equal(G.vehOwned().length, 2); assert.ok(S.vehicles.profit > 0 && S.vehicles.sales === 2);
S.gold = 10; assert.equal(G.vehBuy('car_royal').ok, false);
// riding: speed and mob damage
const bike = G.vehOwned()[0], car = G.vehOwned()[1];
assert.equal(G.rideFactor(), 1);
r = G.vehRide(bike.uid); assert.ok(r.ok); assert.equal(G.rideFactor(), 2); assert.equal(G.vehReduce(), 0); assert.equal(bike.spot, null);
r = G.vehRide(car.uid); assert.ok(r.ok, r.msg); assert.equal(G.rideFactor(), 3); assert.equal(G.vehReduce(), 0.35);
assert.equal(bike.spot, 'drive', 'switching away from home stores the one you left');
// horse and vehicle never at once
S.mounts.horse = { name: 'Biscuit', bond: 0, fed: { day: 0, n: 0 } }; G.setRiding(true); assert.ok(!G.vehRiding()); assert.equal(G.rideFactor(), 2); G.setRiding(false);
// dismount away from home goes into the drive; near home parks it
G.vehRide(car.uid); S.pos.x = 140 * 32; S.pos.y = 366 * 32; r = G.vehDismount(); assert.equal(car.spot, 'drive', 'away from home, it folds into the Thumb Drive'); assert.equal(G.rideFactor(), 1);
r = G.vehPark(bike.uid); assert.equal(r.ok, false, 'no parking away from your land');
S.land.plots.ly_fort = { bp: null, stage: 0, done: false }; S.pos.x = 64 * 32; S.pos.y = 358 * 32;
assert.ok(G.nearHome(64, 358)); r = G.vehPark(bike.uid); assert.ok(r.ok && bike.spot.x === 64 && bike.spot.y === 358);
r = G.vehBringOut(car.uid); assert.ok(r.ok && car.spot.x === 65); assert.equal(G.vehBringOut(car.uid).ok, false);
r = G.vehStore(car.uid); assert.ok(r.ok && car.spot === 'drive'); assert.equal(G.vehStoredCount(), 1);
// parked vehicles must be close to ride; the drive works from anywhere
S.pos.x = 100 * 32; S.pos.y = 360 * 32; assert.equal(G.vehRide(bike.uid).ok, false, 'walk up to a parked vehicle first');
assert.ok(G.vehRide(car.uid).ok, 'a stored vehicle comes out beside you');
// name and colour
assert.ok(G.vehRename(car.uid, '  Rusty  ')); assert.equal(car.name, 'Rusty'); assert.equal(G.vehRename(car.uid, '   '), false);
assert.ok(G.vehRecolor(car.uid, '#ff00aa')); assert.equal(car.color, '#ff00aa'); assert.equal(G.vehRecolor(car.uid, 'red'), false);
// saved and loaded
const saved = JSON.parse(JSON.stringify(S)); G.setState(saved); assert.equal(G.S.vehicles.owned.length, 2); assert.ok(G.vehRiding());
console.log('three brothers ok');
// a real save from the live v0.21.6.1 (before vehicles existed) loads with the new state filled in
const old = JSON.parse(fs.readFileSync(new URL('./saves/era22-v02161-teahaven-north.json', import.meta.url), 'utf8'));
const loaded = G.fromPacket(JSON.stringify(old)); const st = loaded.state || loaded; G.setState(st.state || st);
assert.deepEqual(G.S.vehicles.owned, []); assert.equal(G.S.prefs.vehicleButton, false); assert.equal(G.S.vehicles.drive, false);
console.log('old save ok');
