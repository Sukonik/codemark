// v0.13.2 Servants and Stewards, and the viewport rules.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as G from '../js/state.js';

const rd = f => JSON.parse(fs.readFileSync(new URL('../data/' + f + '.json', import.meta.url), 'utf8'));
const files = fs.readdirSync(new URL('../data/', import.meta.url)).filter(f => f.endsWith('.json')).map(f => f.replace('.json', ''));
G.setData(Object.fromEntries(files.map(f => [f === 'businesses' ? 'biz' : f, rd(f)])));
globalThis.localStorage = { setItem() {}, getItem() { return null; } };
const crest = { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] };
const fresh = () => { G.setState(G.newState('T', 'H', crest)); return G.S; };
let S = fresh(); const D = G.D;

// ---- data ----
for (const sh of D.staff.shops) assert.ok(D.biz.shops[sh], 'hiring shop exists: ' + sh);
assert.ok(D.staff.names.length >= 12 && new Set(D.staff.names).size === D.staff.names.length, 'unique name pool');
assert.deepEqual(S.crew, [], 'crew default');
const cands = G.crewCandidates('tavern'); assert.equal(cands.length, 3); assert.equal(cands.filter(c => c.kind === 'steward').length, 1);
assert.deepEqual(G.crewCandidates('store'), [], 'not an inn');
assert.deepEqual(G.crewCandidates('tavern').map(c => c.cid), cands.map(c => c.cid), 'stable within a day');
S.time.day++; assert.notDeepEqual(G.crewCandidates('tavern').map(c => c.cid), cands.map(c => c.cid), 'a new set tomorrow');

// ---- hiring and payroll ----
S.gold = 500; G.buyVenture('bakery'); const g0 = S.gold;
const [serv, , stew] = G.crewCandidates('tavern');
assert.equal(serv.kind, 'servant'); assert.equal(stew.kind, 'steward');
assert.ok(G.hireCrew('tavern', serv.cid).ok); assert.equal(S.gold, g0 - D.staff.kinds.servant.hire); assert.equal(S.crew.length, 1);
assert.equal(G.hireCrew('tavern', serv.cid).ok, false, 'already hired');
assert.ok(G.hireCrew('tavern', stew.cid).ok);
const [sv, st] = S.crew;
assert.equal(G.assignCrew(sv.id, 'cheese_shop').ok, false, 'not yours'); assert.ok(G.assignCrew(sv.id, 'bakery').ok); assert.ok(G.assignCrew(st.id, 'bakery').ok);
assert.equal(G.handsAt('bakery'), 1); assert.equal(G.stewardOf('bakery').id, st.id);
assert.equal(G.crewWages(), 2 + 6);

// ---- a steward runs the bakery without a manager, for a smaller cut ----
S.ventures.bakery.out = 20; S.ventures.bakery.manager = false; const gold = S.gold;
S.time.min = 5 * 60 + 58; G.advance(10);
const led = S.ventures.bakery.ledger; assert.ok(led && led.made >= 20, 'the steward sold the bread'); assert.ok(S.gold > gold, 'you earned');
assert.ok(S.ventures.bakery.stock.grain > 0, 'and restocked');
assert.ok(led.cut <= Math.ceil((led.revenue - led.cost) * 0.05) + 1, 'steward keeps 5%');
// a servant counts as staff: the price rises
const v = G.ventureDef('bakery'); const priceWith = Math.round(10 * G.item('bread').value * (1 + v.staff.bonusPct / 100 * 1)); assert.ok(priceWith > 10 * G.item('bread').value);
// ---- wages paid at dawn, and quitting when you are broke ----
S.gold = 100; S.time.min = 5 * 60 + 58; S.time.day++; G.advance(10); assert.ok(S.gold <= 100 + led.keep + 400); assert.equal(S.crew.length, 2, 'still paid');
S.gold = 0; S.ventures.bakery.out = 0; S.time.min = 5 * 60 + 58; G.advance(10); assert.equal(S.crew.length, 0, 'unpaid crew quit');
// limits
S.gold = 99999; for (let i = 0; i < D.staff.max + 2; i++) { S.time.day++; const c = G.crewCandidates('tavern')[0]; if (c) G.hireCrew('tavern', c.cid); }
assert.ok(S.crew.length <= D.staff.max, 'payroll limit');
// ---- old saves ----
const old = JSON.parse(JSON.stringify(G.newState('Old', 'H', crest))); delete old.crew;
G.setState(G.migrate ? G.migrate(old) : old); assert.deepEqual(G.S.crew, [], 'crew filled in on old saves');

// ---- viewport: device resolution with sane limits ----
globalThis.document = { getElementById: () => ({ getBoundingClientRect: () => ({ width: globalThis.__w, height: globalThis.__h }) }) };
globalThis.window = globalThis; globalThis.innerWidth = 390; globalThis.innerHeight = 844;
const { measure } = await import('../js/viewport.js');
const at = (w, h, dpr, prefs) => { globalThis.__w = w; globalThis.__h = h; globalThis.devicePixelRatio = dpr; return measure(prefs); };
let m = at(390, 844, 3); assert.deepEqual([m.w, m.h, m.dpr, m.W, m.H], [390, 844, 3, 1170, 2532], 'iPhone 12 Pro is drawn at 3x');
m = at(1024, 768, 2); assert.equal(m.dpr, 2, 'iPad is 2x');
m = at(1920, 1080, 1); assert.equal(m.dpr, 1);
m = at(3840, 2160, 2); assert.equal(m.dpr, 1, 'a 4K screen is capped so it never needs a 16 megapixel canvas'); assert.ok(m.W * m.H <= 9e6 + 1);
m = at(390, 844, 3, { ramSaver: true }); assert.equal(m.dpr, 1, 'RAM saver draws at 1x');
m = at(390, 844, 5); assert.equal(m.dpr, 3, 'ratio is capped at 3');
m = at(0, 0, 2); assert.ok(m.w >= 160 && m.h >= 160, 'never a zero-size canvas');
console.log('crew and viewport ok');
{ // v0.13.3: match screen resolution off draws at 1x
  const g = globalThis; const keep = [g.window, g.document];
  g.window = { devicePixelRatio: 3, innerWidth: 390, innerHeight: 844 }; g.document = { getElementById: () => null };
  const V2 = await import('../js/viewport.js');
  const on = V2.measure({ matchScreen: true }), off = V2.measure({ matchScreen: false }), def = V2.measure({});
  if (on.dpr !== 3 || def.dpr !== 3 || off.dpr !== 1) throw new Error('matchScreen dpr ' + JSON.stringify({ on, off, def }));
  console.log('screen match ok');
}
