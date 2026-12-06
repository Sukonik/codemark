// v0.13 Hearth and Anvil: stations, recipes, cooking and smithing.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as G from '../js/state.js';
import { iconShapes } from '../js/itemart.js';

const rd = f => JSON.parse(fs.readFileSync(new URL('../data/' + f + '.json', import.meta.url), 'utf8'));
const files = fs.readdirSync(new URL('../data/', import.meta.url)).filter(f => f.endsWith('.json')).map(f => f.replace('.json', ''));
const names = { businesses: 'biz' };
G.setData(Object.fromEntries(files.map(f => [names[f] || f, rd(f)])));
globalThis.localStorage = { setItem() {}, getItem() { return null; } };
const crest = { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] };
const fresh = () => { G.setState(G.newState('T', 'H', crest)); return G.S; };
let S = fresh();
const D = G.D, shapes = new Set(iconShapes());

// ---- data is consistent ----
assert.ok(D.recipes.recipes.length >= 20, 'recipes exist');
const ids = new Set();
for (const r of D.recipes.recipes) {
  assert.ok(!ids.has(r.id), 'unique ' + r.id); ids.add(r.id);
  assert.ok(D.recipes.stations[r.station], 'station for ' + r.id);
  assert.ok(r.xp > 0 && r.level >= 1, 'xp and level ' + r.id);
  for (const k of Object.keys(r.needs)) assert.ok(G.item(k), `${r.id} needs a real item: ${k}`);
  for (const k of Object.keys(r.makes || {})) { assert.ok(G.item(k), `${r.id} makes a real item: ${k}`); assert.ok(shapes.has(G.item(k).icon), 'icon shape for ' + k); }
  if (r.gear) assert.ok(G.gearDef(r.gear)?.crafted, `${r.id} makes crafted gear`);
  assert.ok(r.makes || r.gear || r.weapon, r.id + ' makes something');
}
for (const [id, st] of Object.entries(D.recipes.stations)) for (const sh of st.shops) assert.ok(D.biz.shops[sh], `${id} station shop exists: ${sh}`);
for (const sh of D.recipes.stations.anvil.shops) assert.ok(D.biz.shops[sh].forge || D.biz.shops[sh].focus || sh === 'glens_smithy', 'anvils are in forges or smithies: ' + sh);
assert.ok(!D.skills.skills.find(s => s.id === 'smithing').planned, 'smithing is live');
assert.deepEqual(S.crafts, { made: {} }, 'crafts state defaults');

// ---- stations ----
assert.deepEqual(G.stationsAt('saltby_forge').map(s => s.id), ['anvil']);
assert.ok(G.stationsAt('kingsreach_inn').some(s => s.id === 'hearth'));
assert.equal(G.stationsAt('store').length, 0, 'a plain store has no station');
assert.equal(G.craft('r_bread', 'store').ok, false, 'no hearth in a store');

// ---- cooking ----
let r = G.craft('r_bread', 'tavern'); assert.equal(r.ok, false, 'needs grain'); assert.match(r.msg, /grain|Wheat/i);
G.give('grain', 3); r = G.craft('r_bread', 'tavern');
assert.ok(r.ok, r.msg); assert.equal(S.inv.bread, 1); assert.ok(!S.inv.grain); assert.ok(S.skills.cooking > 0, 'cooking xp'); assert.equal(S.crafts.made.r_bread, 1);
assert.equal(G.craft('r_roast_venison', 'tavern').ok, false, 'level gate');
S.skills.cooking = 1e6; G.give('venison'); G.give('garlic'); G.give('potato'); assert.ok(G.craft('r_roast_venison', 'tavern').ok); assert.ok(S.inv.roast_venison);
assert.ok(G.item('roast_venison').use.heal > G.item('bread').use.heal, 'better food heals more');

// ---- smithing ----
assert.equal(G.craft('r_iron_bar', 'tavern').ok, false, 'no anvil at a tavern');
G.give('ore', 2); G.give('logs', 1); r = G.craft('r_iron_bar', 'saltby_forge'); assert.ok(r.ok, r.msg); assert.equal(S.inv.iron_bar, 1);
assert.ok(S.skills.smithing > 0, 'smithing xp');
r = G.craft('r_nails', 'saltby_forge'); assert.ok(r.ok); assert.equal(S.inv.nails, 10);
assert.equal(G.craft('r_helm', 'cairn_forge').ok, false, 'level gate on armor');
S.skills.smithing = 1e6; G.give('iron_bar', 3);
const hpBefore = S.maxHp; r = G.craft('r_helm', 'cairn_forge'); assert.ok(r.ok, r.msg); assert.ok(S.gearOwned.includes('forged_helm'), 'forged gear is owned');
assert.equal(G.craft('r_helm', 'cairn_forge').ok, false, 'one forged helm only'); assert.equal(S.inv.iron_bar || 0, 0);

// ---- trade: markets buy the goods ----
for (const id of ['bread', 'iron_bar', 'horseshoe', 'apple_tart']) assert.ok(D.biz.shops.kingsreach_market.buys.includes(id), 'market buys ' + id);
// ---- old saves load ----
const old = JSON.parse(JSON.stringify(G.newState('Old', 'H', crest))); delete old.crafts;
G.setState(G.migrate ? G.migrate(old) : old); assert.deepEqual(G.S.crafts, { made: {} }, 'crafts filled in on old saves');
console.log('crafts ok');
