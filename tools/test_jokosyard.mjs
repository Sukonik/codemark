// v0.34 Joko's Yard (DRAFT): boatyard, marine research, diving upgrades.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as G from '../js/state.js';
const rd = f => JSON.parse(fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8'));
G.setData(Object.fromEntries(fs.readdirSync(new URL('../data/', import.meta.url)).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5)).map(f => [f === 'businesses' ? 'biz' : f, rd('data/' + f + '.json')])));
globalThis.localStorage = { setItem() {}, getItem() { return null; } };
G.setState(G.newState('T', 'H', { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] }));
const D = G.D, S = G.S, joko = D.npcs.npcs.find(n => n.id === 'joko_prasetyo');
const b = D.world.buildings.find(x => x.id === 'tir_boatwrights'); assert.ok(b && b.kind === 'shop' && b.name === "Joko's Yard");
assert.ok(D.biz.shops.tir_boatwrights.boatyard, 'boatyard shop');
const local = G.boatsFor('tir_boatwrights').filter(x => x.town === 'tir_boatwrights'); assert.equal(local.length, 3, 'three local boats');
assert.ok(!G.boatsFor('saltby_boathouse').some(x => x.town === 'tir_boatwrights'), 'local boats stay local');
assert.equal(G.diveUpgrades(), 0);
const give = st => { for (const [k, v] of Object.entries(st.has)) S.inv[k] = (S.inv[k] || 0) + v; };
assert.ok(!G.npcStage(joko), 'needs samples');
for (let i = 0; i < 3; i++) { const st = joko.stages[i]; give(st); const got = G.npcStage(joko); assert.deepEqual(got.set, ['marineRank' + (i + 1)]); G.applyStage(got, joko); assert.equal(G.diveUpgrades(), i + 1); assert.ok(!G.npcStage(joko) || G.npcStage(joko).set[0] !== 'marineRank' + (i + 1)); }
const q = D.quests.quests.find(x => x.id === 'marine_research'); assert.ok(q && q.steps.length === 4 && q.reward.gold === 700);
assert.ok(!/—/.test(JSON.stringify(joko.lines) + JSON.stringify(joko.stages) + JSON.stringify(q)), 'no em dash');
console.log("Joko's Yard tests passed.");
