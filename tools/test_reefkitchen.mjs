// v0.33.6 Reef Kitchen (DRAFT).
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as G from '../js/state.js';
const rd = f => JSON.parse(fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8'));
G.setData(Object.fromEntries(fs.readdirSync(new URL('../data/', import.meta.url)).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5)).map(f => [f === 'businesses' ? 'biz' : f, rd('data/' + f + '.json')])));
globalThis.localStorage = { setItem() {}, getItem() { return null; } };
G.setState(G.newState('T', 'H', { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] }));
const D = G.D, S = G.S, reef = D.recipes.recipes.filter(r => ['nasi_kelapa', 'salt_mackerel', 'sambal_snapper', 'reef_stew', 'pearl_congee'].includes(r.makes && Object.keys(r.makes)[0]));
assert.equal(reef.length, 5);
for (const sh of ['cs_warung_arus', 'cs_thatch_inn', 'cs_anemone_inn']) { assert.ok(D.biz.shops[sh], sh); assert.ok(G.stationsAt(sh).some(s => s.id === 'hearth'), sh + ' has a hearth'); }
assert.equal(D.items.items.filter(i => i.id === 'grilled_mackerel').length, 1, 'the old grilled mackerel is untouched');
for (const r of reef) { const out = Object.keys(r.makes)[0], it = G.item(out); assert.ok(it?.use?.meal?.minutes > 0 && it.use.heal > 0, out); for (const k of Object.keys(r.needs)) assert.ok(G.item(k), k);
  assert.equal(G.craft(r.id, 'cs_warung_arus').ok, false, 'needs the goods and the level'); S.skills.cooking = 1e6; for (const [k, n] of Object.entries(r.needs)) G.give(k, n);
  const c = G.craft(r.id, 'cs_warung_arus'); assert.ok(c.ok, r.id + ' ' + c.msg); assert.equal(S.inv[out], 1); S.skills.cooking = 0; }
assert.ok(!/—/.test(JSON.stringify(reef) + JSON.stringify(D.items.items.filter(i => ['nasi_kelapa', 'salt_mackerel', 'sambal_snapper', 'reef_stew', 'pearl_congee'].includes(i.id)))));
console.log('Reef kitchen tests passed.');
