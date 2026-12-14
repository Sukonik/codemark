// v0.38.1 The Bush Wilds: Kingdom 7 doubles adaptations, the Wilds mutate most, the towns are calmer.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as G from '../js/state.js';
const rd = f => JSON.parse(fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8'));
G.setData(Object.fromEntries(fs.readdirSync(new URL('../data/', import.meta.url)).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5)).map(f => [f === 'businesses' ? 'biz' : f, rd('data/' + f + '.json')])));
globalThis.localStorage = { setItem() {}, getItem() { return null; } };
const E = G.D.items.enemies, A = G.adaptConfig();
let seed = 777; const rnd = () => (seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296;
const rate = place => { let n = 0, heavy = 0; const N = 12000; for (let i = 0; i < N; i++) { const a = G.rollAdaptation(E.slime, rnd, place); if (a) { n++; if (a.cls === 'dual' || a.cls === 'exceptional') heavy++; } } return { r: n / N, heavy: heavy / Math.max(1, n) }; };
const base = rate(null), k7 = rate('oriomark'), wilds = rate('bush_wilds'), town = rate('redshore'), road = rate('unlit_road');
assert.ok(Math.abs(base.r - 0.3) < 0.03, 'base stays 30%: ' + base.r);
assert.ok(Math.abs(k7.r - 0.6) < 0.03, 'Kingdom 7 doubles it: ' + k7.r); assert.ok(Math.abs(road.r - 0.6) < 0.03, 'the Unlit Road too');
assert.ok(Math.abs(town.r - 0.15) < 0.03, 'towns are calmer: ' + town.r);
assert.ok(wilds.r > 0.8, 'the Wilds mutate most: ' + wilds.r); assert.ok(wilds.heavy > 0.55 && base.heavy < 0.35, 'the Wilds mostly roll dual or exceptional');
assert.equal(G.rollAdaptation({ dboss: true }, () => 0, 'bush_wilds'), null, 'bosses never adapt');
assert.equal(G.rollAdaptation(E.slime, () => 0.99, 'bush_wilds'), null);
assert.ok(!/[–—]/.test(JSON.stringify(A.regions)), 'no dashes');
// the Wilds hold more creatures, all real, and nothing spawns inside the towns' streets
const W = G.D.world, wilds2 = W.spawns.filter(s => s.rect[0] === 706 && s.rect[1] === 62);
for (const e of ['rot_hound', 'vine_lurker', 'saber_cat', 'velociraptor', 'thornback_boar']) assert.ok(wilds2.some(s => s.enemy === e) && E[e], e + ' in the Wilds');
assert.ok(wilds2.length >= 6);
console.log('Bush Wilds tests passed.');
