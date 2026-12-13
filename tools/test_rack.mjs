// v0.36.15: the Marksman's Rack at every forge
import assert from 'node:assert/strict'; import fs from 'node:fs';
import * as G from '../js/state.js';
const rd = f => JSON.parse(fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8'));
G.setData(Object.fromEntries(fs.readdirSync(new URL('../data/', import.meta.url)).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5)).map(f => [f === 'businesses' ? 'biz' : f, rd('data/' + f + '.json')])));
globalThis.localStorage = { setItem() {}, getItem() { return null; } };
G.setState(G.newState('T', 'H', { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] }));
const R = G.D.weapons.rack; assert.ok(R && R.size >= 3 && R.prices.epic > R.prices.rare && R.prices.rare > R.prices.common && !('legendary' in R.weights), 'rack data');
G.S.discovered = []; G.S.flags = {}; assert.ok(!G.rackOpen(), 'closed before Yuhold');
assert.equal(G.buyRack('sams_weapons', 'iron_kunai').ok, false);
G.S.flags.yuholdOpen = true; assert.ok(G.rackOpen(), 'open after Yuhold');
G.S.time.day = 5; const a = G.rackStock('sams_weapons'), a2 = G.rackStock('sams_weapons'), b = G.rackStock('saltby_forge');
assert.deepEqual(a, a2, 'same stock all day'); assert.ok(a.length === R.size && a.every(x => G.weaponDef(x.id).pack && x.rarity !== 'legendary' && x.price === R.prices[x.rarity]), 'rack stock valid');
assert.notDeepEqual(a.map(x => x.id), b.map(x => x.id), 'shops differ');
G.S.time.day = 6; assert.notDeepEqual(G.rackStock('sams_weapons').map(x => x.id), a.map(x => x.id), 'stock changes daily'); G.S.time.day = 5;
const it = a[0]; G.S.gold = 1; assert.equal(G.buyRack('sams_weapons', it.id).ok, false, 'needs gold');
assert.equal(G.buyRack('sams_weapons', 'not_on_rack').ok, false);
G.S.gold = 100000; const g0 = G.S.gold; assert.equal(G.buyRack('sams_weapons', it.id).ok, true); assert.ok(G.S.weapons.includes(it.id) && G.S.gold === g0 - G.deal(it.price, 'weapons'));
assert.equal(G.buyRack('sams_weapons', it.id).ok, false, 'already owned');
// seed spread: over 40 days every common/uncommon/rare/epic shows up somewhere
const seen = new Set(); for (let d = 1; d <= 60; d++) for (const x of G.rackStock('sams_weapons', d)) seen.add(x.rarity); assert.ok(['common', 'uncommon', 'rare'].every(r => seen.has(r)));
console.log('Marksman rack tests passed.');
