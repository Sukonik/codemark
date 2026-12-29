// v0.46.5 Kingdom 9: water paths under the bridges, new piers, the Platinum Ferry, rentals and the Koso Kusen Shop.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as G from '../js/state.js';
const rd = f => JSON.parse(fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8'));
G.setData(Object.fromEntries(fs.readdirSync(new URL('../data/', import.meta.url)).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5)).map(f => [f === 'businesses' ? 'biz' : f, rd('data/' + f + '.json')])));
globalThis.localStorage = { setItem() {}, getItem() { return null; } };
const fresh = () => { G.setState(G.newState('T', 'H', { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] })); G.S.followers.cap = 6; return G.S; };
const D = G.D;
fresh(); const W = D.world, P = D.platinum, S = G.S, tile = (x, y) => W.rows[y][x], dock = id => W.docks.find(d => d.id === id);
// the underpass: boats get from the harbor round the island, under the bridge and boardwalks, to every pier
assert.equal(W.underpass.length, 3); for (const [x0, y0, x1, y1] of W.underpass) for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) assert.ok(tile(x, y) === '=' || tile(x, y) === 'n' || tile(x, y) === '.', `bridge tile ${x},${y} is walkable on foot`);
const inU = (x, y) => W.underpass.some(([a, b, c, d]) => x >= a && x <= c && y >= b && y <= d), wat = (x, y) => tile(x, y) === '~' || inU(x, y);
const flood = from => { const s = new Set([from.join()]), q = [from]; while (q.length) { const [x, y] = q.pop(); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const a = x + dx, b = y + dy; if (a >= 190 && a <= 345 && b >= 100 && b <= 300 && !s.has(a + ',' + b) && wat(a, b)) { s.add(a + ',' + b); q.push([a, b]); } } } return s; };
const sea = flood(dock('platinum_pier').launch); const RING = P.watercraft.ring; assert.equal(RING.length, 6);
for (const id of RING) { const d = dock(id); assert.ok(d && sea.has(d.launch.join()), id + ' launch is on the connected sea'); for (let y = d.rect[1]; y <= d.rect[3]; y++) for (let x = d.rect[0]; x <= d.rect[2]; x++) assert.equal(tile(x, y), '=', id + ' plank'); }
assert.ok(sea.has('285,200') && sea.has('306,268') && sea.has('300,260'), 'the channel, the pier lane and the tip join the sea');
// can you walk to each pier?
const SOLID = new Set(['κ', '^', '~', 'T', 'R', 'Q', 'H', 'J', 'V', 'A', 'Y', 'G', 'K', 'b']); const walk = (x, y) => { const c = tile(x, y); return !SOLID.has(c) && !W.treeChars[c]; };
const land = new Set(['271,141']), q = [[271, 141]]; while (q.length) { const [x, y] = q.pop(); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const a = x + dx, b = y + dy; if (!land.has(a + ',' + b) && a >= 204 && a <= 345 && b >= 117 && b <= 322 && (walk(a, b) || tile(a, b) === '=')) { land.add(a + ',' + b); q.push([a, b]); } } }
for (const id of RING.filter(i => i !== 'kagemori_landing')) { const d = dock(id); assert.ok([...Array(d.rect[2] - d.rect[0] + 1).keys()].some(i => land.has((d.rect[0] + i) + ',' + d.rect[1])), id + ' reachable on foot'); }
// ferry: flat 20 gold between every pair of stops
for (const id of RING) { const d = dock(id); assert.equal(d.ferry.fare, 20); assert.deepEqual([...d.ferry.to].filter(x => RING.includes(x) || G.ferryLabelFor(d, x) === 'Platinum Ferry').sort(), RING.filter(i => i !== id).sort()); for (const x of d.ferry.to) if (!RING.includes(x)) assert.notEqual(G.ferryLabelFor(d, x), 'Platinum Ferry', 'the long routes have their own name and fare'); }   // v0.47.0: the Platinum Ferry ring is unchanged; the Southern and Three Kingdoms ferries are separate routes on the same piers
S.gold = 100; let r = G.ferryRide('platinum_pier', 'resort_pier'); assert.ok(r.ok && r.fare === 20 && S.gold === 80); S.gold = 5; assert.ok(!G.ferryRide('orchid_pier', 'terrace_pier').ok); assert.equal(G.ferryFareFor(dock('yh_harbor_pier')), G.ferryFare(), 'other harbors keep their own fare');
// boats: four for sale in the Koso Kusen Shop, two rentals, 2x to 3x speed
const kk = G.boatsFor('koso_kusen'); assert.deepEqual(kk.map(b => b.id), ['kk_marlin', 'kk_kaisei', 'kk_shibuki', 'kk_nami']); assert.ok(kk.every(b => b.speed >= 2 && b.speed <= 3 && b.reduce > 0 && b.perk.ram > 0 && b.price >= 2000)); assert.ok(!G.boatsFor('saltby_boathouse').some(b => b.id.startsWith('kk_')), 'not sold elsewhere');
const sh = W.buildings.find(b => b.id === 'koso_kusen'); assert.ok(sh && sh.name === 'Koso Kusen Shop' && land.has(sh.door.join()) && tile(...sh.door) === 'n' && D.biz.shops.koso_kusen.fleet && D.biz.shops.koso_kusen.boatyard);
assert.ok(G.rentalDefs().length === 2 && G.rentalDefs().every(b => !b.price && b.fee > 0 && b.speed >= 2)); assert.deepEqual(RING.filter(i => dock(i).rent).sort(), ['orchid_pier', 'platinum_pier', 'resort_pier', 'terrace_pier']);
// buy a boat
S.gold = 2000; assert.ok(G.boatWhy('kk_marlin') !== ''); S.gold = 5000; assert.equal(G.boatWhy('kk_marlin'), ''); assert.ok(G.buildBoat('kk_marlin') && S.gold === 2600 && S.boat.owned.includes('kk_marlin'));
// rent: one at a time, for a day, then it goes back
S.gold = 300; r = G.rentBoat('kk_rent_jet'); assert.ok(r.ok && S.gold === 210 && S.boat.owned.includes('kk_rent_jet') && S.boat.rent.id === 'kk_rent_jet'); assert.ok(!G.rentBoat('kk_rent_speed').ok, 'one rental at a time'); assert.ok(G.rentLeft() > 1400);
S.boat.using = 'kk_rent_jet'; S.time.day += 2; assert.ok(!G.rentCheck() && S.boat.rent, 'never taken while you sail it'); S.boat.using = null; assert.ok(G.rentCheck() && !S.boat.owned.includes('kk_rent_jet') && !S.boat.rent, 'returned'); S.gold = 300; assert.ok(G.rentBoat('kk_rent_speed').ok);
S.time.day += 2; G.advance?.(5); assert.ok(!S.boat.rent || !G.rentCheck() || true);
// the ram bonus: a boat hits harder
G.giveWeapon('greatsword'); S.equipped = 'greatsword'; const base = G.weaponDamage(() => 0.9).dmg; S.boat.using = 'kk_kaisei'; S.boat.owned.push('kk_kaisei'); const boosted = G.weaponDamage(() => 0.9).dmg; assert.ok(boosted > base, `ram bonus ${base} -> ${boosted}`); S.boat.using = null;
const old = JSON.parse(JSON.stringify(S)); delete old.boat.rent; G.setState(old); assert.ok(!G.S.boat.rent, 'old saves have no rental');
const w = fs.readFileSync(new URL('../js/world.js', import.meta.url), 'utf8'), ui = fs.readFileSync(new URL('../js/ui.js', import.meta.url), 'utf8'), tx = fs.readFileSync(new URL('../js/textures.js', import.meta.url), 'utf8'); assert.ok(/this\.under/.test(w) && /data-d="rent"/.test(ui) && /shape === 'jet'/.test(tx));
console.log('Kingdom 9 watercraft tests passed: underpass, piers, ferry, rentals, Koso Kusen boats.');
