// v0.24 The Barren Reach: the desert is carved east of Voltgard, the East Gate works, heat drains water by day, the oasis refills it.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as G from '../js/state.js';
const rd = f => JSON.parse(fs.readFileSync(new URL('../data/' + f + '.json', import.meta.url), 'utf8'));
G.setData(Object.fromEntries(fs.readdirSync(new URL('../data/', import.meta.url)).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5)).map(f => [f === 'businesses' ? 'biz' : f, rd(f)])));
globalThis.localStorage = { setItem() {}, getItem() { return null; } };
G.setState(G.newState('T', 'H', { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] }));
const W = G.D.world, S = G.S;
const BR = W.places.find(p => p.id === 'barren_reach'); assert.ok(BR, 'barren_reach place');
assert.equal(W.rows.length, 676, 'Hammerdeep added 70 rows below the dungeons (v0.25.1)'); assert.equal(W.width, 590);   // v0.27.4: the Gate Isles added 110 columns on the east

for (const id of ['br_oasis_inn', 'br_glassworks', 'br_camp']) assert.ok(W.buildings.find(b => b.id === id), id);
const gate = W.gates.find(g => g.id === 'reach_gate'); assert.equal(gate.flag, 'reachOpen');
const at = (x, y) => W.rows[y][x];
assert.equal(at(139, 470), ':', 'the corridor through the wall'); assert.equal(at(190, 484), '~', 'the oasis pond'); assert.equal(at(160, 470), ':', 'the caravan road');
for (const id of ['samira_vale', 'ama_owusu', 'rosa_lindqvist', 'darius_kane']) { const n = G.D.npcs.npcs.find(x => x.id === id); assert.ok(n, id); assert.ok(!'~THH'.includes(at(n.x, n.y)) && at(n.x, n.y) !== 'H', id + ' stands on open ground'); assert.ok(G.D.sprites.people[id], id + ' has a v6 recipe'); }
assert.ok(G.D.npcs.npcs.find(x => x.id === 'samira_vale').proposed, 'the gate sentry is a proposed character');
// the gate: twenty kills
const samira = G.D.npcs.npcs.find(x => x.id === 'samira_vale');
S.stats.kills = { slime: 19 }; assert.equal(G.npcStage(samira), undefined, '19 kills do not open the gate');
S.stats.kills = { slime: 20 }; const st = G.npcStage(samira); assert.ok(st && st.set.includes('reachOpen'));
// heat and water
assert.ok(G.inReach(150, 470) && !G.inReach(100, 470), 'inReach');
assert.equal(G.waterCap(), 60); S.inv.waterskin = 1; assert.equal(G.waterCap(), 160); S.inv.waterskin = 0;
S.time.min = 12 * 60; S.reach.water = 60; S.hp = 20;
let r = G.reachTick(10); assert.equal(r.water, 56, 'heat drains 0.4 a second by day');
S.time.min = 22 * 60; assert.equal(G.reachTick(100), null, 'nights are cool'); assert.equal(S.reach.water, 56);
S.time.min = 12 * 60; S.reach.water = 0.2; S.hp = 5; r = G.reachTick(1); assert.equal(r.hurt, 1); assert.equal(S.hp, 4); assert.equal(r.crossed, 0);
S.hp = 1; r = G.reachTick(1); assert.equal(r.hurt, 0); assert.equal(S.hp, 1, 'the heat never kills');
S.reach.water = 10; assert.ok(G.reachDrink()); assert.equal(S.reach.water, 60); assert.ok(!G.reachDrink(), 'already full');
S.inv.waterskin = 1; assert.ok(G.reachDrink()); assert.equal(S.reach.water, 160);
// shops
assert.ok(G.D.biz.shops.vg_inn.sells.some(o => o.id === 'waterskin') && G.D.biz.shops.br_oasis_inn.sells.some(o => o.id === 'waterskin'), 'waterskins are sold');
assert.ok(G.item('waterskin') && G.item('dune_glass'));
assert.ok(G.D.biz.shops.br_oasis_inn.rooms.some(r => r.kind === 'night'));
assert.ok(G.innOffers('br_oasis_inn').some(o => o.item === 'gold_union_ring'), 'the oasis inn sells the ring too');
console.log('Barren Reach tests passed.');
