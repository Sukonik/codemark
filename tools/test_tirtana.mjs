// v0.32 Tirtana (DRAFT): the first town of Kingdom 5, Thalassor.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as G from '../js/state.js';
const rd = f => JSON.parse(fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8'));
G.setData(Object.fromEntries(fs.readdirSync(new URL('../data/', import.meta.url)).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5)).map(f => [f === 'businesses' ? 'biz' : f, rd('data/' + f + '.json')])));
globalThis.localStorage = { setItem() {}, getItem() { return null; } };
G.setState(G.newState('T', 'H', { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] }));
const D = G.D, W = D.world, S = G.S, tile = (x, y) => W.rows[y][x];
assert.equal(W.width, 810);
const B = W.buildings.filter(b => b.id.startsWith('tir_')); assert.equal(B.length, 8);
for (const b of B) { assert.ok(':=.'.includes(tile(b.door[0], b.door[1])), b.id + ' door walkable'); if (b.kind === 'shop') assert.ok(b.keeper && b.lines.length === 2 && !/—/.test(b.lines.join('')), b.id); }
assert.ok(W.places.some(p => p.id === 'tirtana'), 'tirtana place');
for (const id of ['tir_spice_exchange', 'tir_kopi_house', 'tir_batik_works', 'tir_jewel_hall', 'tir_inn']) { const s = D.biz.shops[id]; assert.ok(s && s.sells.length && s.buys.length, id + ' shop'); for (const r of s.rooms || []) assert.ok(r.fee <= 10, id + ' room fee'); }
for (const id of ['tr_stilt1', 'tr_stilt2', 'tr_joglo1', 'tr_joglo2']) assert.ok(D.land.plots.find(p => p.id === id && p.place === 'tirtana'), id);
for (const id of ['tirtana_stilt', 'joglo_house']) assert.ok(D.land.blueprints.find(b => b.id === id), id);
const people = D.npcs.npcs.filter(n => n.where === 'Tirtana'); assert.equal(people.length, 10);
for (const n of people) { assert.ok(n.proposed && n.lines.length >= 3 && !/—/.test(n.lines.join('')), n.id); assert.ok(W.rows[n.y][n.x] !== '~', n.id + ' on land'); }
// the Raja's table quest: needs the Tidegate link, five cloves and three nutmegs, paid once
const q = D.quests.quests.find(z => z.id === 'raja_table'); assert.ok(q && q.giver === 'raden_hartono');
const rh = D.npcs.npcs.find(n => n.id === 'raden_hartono'); S.flags.kingdom5Linked = true; G.acceptQuest(q);
S.inv.clove = 4; S.inv.nutmeg = 3; assert.ok(!G.npcStage(rh), 'four cloves are not enough');
S.inv.clove = 5; const st = G.npcStage(rh); assert.ok(st && st.set.includes('rajaTable')); G.applyStage(st, rh);
assert.ok(S.flags.rajaTable && !(S.inv.clove > 0) && !(S.inv.nutmeg > 0));
assert.ok(D.seazones.zones.some(z => z.id === 'sz_spice_coast'));
console.log('Tirtana tests passed.');
