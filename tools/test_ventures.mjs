// v0.13.1 Second Business: ventures (bakery and friends), named smiths.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as G from '../js/state.js';
import { iconShapes } from '../js/itemart.js';

const rd = f => JSON.parse(fs.readFileSync(new URL('../data/' + f + '.json', import.meta.url), 'utf8'));
const files = fs.readdirSync(new URL('../data/', import.meta.url)).filter(f => f.endsWith('.json')).map(f => f.replace('.json', ''));
G.setData(Object.fromEntries(files.map(f => [f === 'businesses' ? 'biz' : f, rd(f)])));
globalThis.localStorage = { setItem() {}, getItem() { return null; } };
const crest = { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] };
const fresh = () => { G.setState(G.newState('T', 'H', crest)); return G.S; };
let S = fresh(); const D = G.D, shapes = new Set(iconShapes());

// ---- data ----
const want = ['bakery', 'pastry', 'cider_mill', 'winery', 'cheese_shop', 'produce_market', 'meats_market', 'seafood_market', 'general_store', 'silver_shop'];
assert.deepEqual(G.ventureDefs().filter(v => !v.fieldHands).map(v => v.id), want);
for (const v of G.ventureDefs()) {
  assert.ok(D.biz.shops[v.deed.shop], 'deed shop exists: ' + v.id);
  for (const k of Object.keys(v.needs)) assert.ok(G.item(k), `${v.id} needs ${k}`);
  for (const k of Object.keys(v.makes)) { assert.ok(G.item(k) && shapes.has(G.item(k).icon), `${v.id} makes ${k}`); }
  const inCost = Object.entries(v.needs).reduce((a, [k, n]) => a + n * G.item(k).value, 0), outVal = Object.entries(v.makes).reduce((a, [k, n]) => a + n * G.item(k).value, 0);
  assert.ok(outVal > inCost, `${v.id} makes a profit (${outVal} vs ${inCost})`);
  assert.ok(G.venturesAt(v.deed.shop).includes(v));
}
const b = D.world.buildings; for (const id of ['bakery', 'glens_smithy', 'sams_weapons', 'igors_armor']) { const x = b.find(y => y.id === id); assert.ok(x && D.biz.shops[id], id + ' building and shop'); assert.equal(D.world.rows[x.door[1]][x.door[0]] !== undefined, true); }
assert.equal(D.biz.shops.sams_weapons.focus, 'weapons'); assert.equal(D.biz.shops.igors_armor.focus, 'armor');
for (const id of ['glens_smithy', 'igors_armor', 'sams_weapons']) assert.ok(D.biz.shops[id].proposed, id + ' keeper is proposed (DRAFT)');
assert.deepEqual(S.ventures, {}, 'ventures default');
assert.ok(G.stationsAt('glens_smithy').some(s => s.id === 'anvil') && G.stationsAt('igors_armor').some(s => s.id === 'anvil'));
assert.ok(D.gear.gear.filter(g => g.crafted).length >= 5 && D.gear.gear.filter(g => g.crafted).every(g => g.price), 'forged gear exists');

// ---- buying ----
assert.equal(G.buyVenture('bakery').ok, false, 'not enough gold'); S.gold = 500;
assert.equal(G.buyVenture('pastry').ok, false, 'pastry needs the bakery first');
assert.ok(G.buyVenture('bakery').ok); assert.equal(S.gold, 410); assert.ok(G.ventureOwned('bakery')); assert.equal(G.buyVenture('bakery').ok, false, 'no second deed');
assert.ok(G.buyVenture('pastry').ok);

// ---- production while time passes ----
G.give('grain', 9); assert.equal(G.ventureStock('bakery'), 9); assert.equal(S.inv.grain || 0, 0); assert.equal(S.ventures.bakery.stock.grain, 9);
const dawnPass = () => { S.time.min = 5 * 60 + 58; G.advance(10); };
G.advance(180); assert.equal(S.ventures.bakery.out, 0, 'nothing bakes by the hour any more; businesses work at dawn');
dawnPass(); assert.equal(S.ventures.bakery.out, 6, 'at dawn all three batches the stock allows are made'); assert.equal(S.ventures.bakery.stock.grain, 0);
assert.equal(G.ventureTake('bakery'), 6); assert.equal(S.inv.bread, 6); assert.ok(S.skills.cooking > 0, 'cooking xp');
dawnPass(); assert.equal(S.ventures.bakery.out, 0, 'idle without grain');
G.give('grain', 60); G.ventureStock('bakery'); dawnPass(); assert.equal(S.ventures.bakery.out, 16, 'a day makes at most eight batches'); G.ventureTake('bakery'); S.ventures.bakery.stock = {};
assert.ok(G.ventureUpgrade('bakery', 'oven')); G.give('grain', 60); G.ventureStock('bakery'); dawnPass(); assert.equal(S.ventures.bakery.out, 32, 'the oven doubles the batches a day');
// by hand
G.give('grain', 3); assert.ok(G.ventureHand('bakery').ok); assert.equal(G.ventureHand('bakery').ok, false);

// ---- manager sells at dawn, restocks, keeps a cut ----
S.gold = 300; S.ventures.bakery.out = 10; S.ventures.bakery.stock = {};
assert.ok(G.ventureHire('bakery', 'manager')); assert.equal(G.ventureHire('bakery', 'manager'), false);
assert.ok(G.ventureHire('bakery', 'staff')); assert.equal(S.ventures.bakery.staff, 1);
const gold0 = S.gold; S.time.min = 5 * 60 + 58; G.advance(10);
const led = S.ventures.bakery.ledger; assert.ok(led && led.made === 10 + 0 || led.made >= 10, 'sold the loaves'); assert.ok(S.gold !== gold0); assert.ok(led.cost > 0 && S.ventures.bakery.stock.grain > 0, 'restocked grain');
assert.equal(S.ventures.bakery.out >= 0, true);
// commerce raises the price
assert.ok(G.commerceBonus() === 1); S.skills.commerce = 1e6; assert.ok(G.commerceBonus() > 1.2);
// ---- old saves ----
const old = JSON.parse(JSON.stringify(G.newState('Old', 'H', crest))); delete old.ventures;
G.setState(G.migrate ? G.migrate(old) : old); assert.deepEqual(G.S.ventures, {}, 'ventures filled in on old saves');
console.log('ventures ok');
