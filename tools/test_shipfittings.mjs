// v0.34.1 Ship fittings (DRAFT).
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as G from '../js/state.js';
const rd = f => JSON.parse(fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8'));
G.setData(Object.fromEntries(fs.readdirSync(new URL('../data/', import.meta.url)).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5)).map(f => [f === 'businesses' ? 'biz' : f, rd('data/' + f + '.json')])));
globalThis.localStorage = { setItem() {}, getItem() { return null; } };
G.setState(G.newState('T', 'H', { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] }));
const S = G.S; assert.deepEqual(S.boat.fits, []); assert.ok(G.D.biz.shops.tir_boatwrights.fittings);
const base = G.activeBoat(); assert.equal(base.id, 'rowboat'); const sp0 = base.speed, rd0 = base.reduce || 0;
assert.ok(G.fitWhy('silk_sail'), 'needs goods and gold'); assert.equal(G.buyFitting('silk_sail'), false);
S.gold = 5000; S.inv.sea_silk = 4; S.inv.coral_shard = 6; S.inv.plank = 6; S.inv.logs = 10;
for (const f of G.fittingDefs()) assert.ok(G.buyFitting(f.id), f.id); assert.equal(G.fitWhy('silk_sail'), 'Fitted'); assert.equal(G.buyFitting('silk_sail'), false, 'once only');
const b = G.activeBoat(); assert.ok(b.speed > sp0 * 1.1 && b.reduce > rd0 + 0.1, 'fittings help');
assert.equal(G.boatDef('rowboat').speed, sp0, 'the boat data itself is not changed');
assert.ok(b.reduce <= 0.6);
G.setState(G.migrate(JSON.parse(JSON.stringify({ ...G.newState('T', 'H', { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] }), boat: { owned: ['rowboat'], using: null, pick: null, at: null } }))));
assert.deepEqual(G.S.boat.fits, [], 'old saves get fits');
console.log('Ship fitting tests passed.');
