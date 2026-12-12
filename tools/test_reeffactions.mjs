// v0.33.4 reef factions and Ketak missions (DRAFT).
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as G from '../js/state.js';
const rd = f => JSON.parse(fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8'));
G.setData(Object.fromEntries(fs.readdirSync(new URL('../data/', import.meta.url)).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5)).map(f => [f === 'businesses' ? 'biz' : f, rd('data/' + f + '.json')])));
globalThis.localStorage = { setItem() {}, getItem() { return null; } };
G.setState(G.newState('T', 'H', { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] }));
const D = G.D, W = D.world, S = G.S, tile = (x, y) => W.rows[y][x];
const NPC = id => D.npcs.npcs.find(n => n.id === id);
const give = (st) => { for (const [k, v] of Object.entries(st.has || {})) S.inv[k] = (S.inv[k] || 0) + v; };
for (const [id, flag, gift] of [['bayu_arus', 'pilotsFriend', 'pilot_ribbon'], ['wulan_karang', 'splicersFriend', 'splicer_graft'], ['ni_made_sekar', 'wardensFriend', 'warden_pin'], ['dewa_bakti', 'tappersFriend', 'tapper_lantern']]) {
  const n = NPC(id); assert.ok(n && n.stages?.length === 1 && n.stages[0].set.includes(flag) && G.item(gift), id); assert.ok(!/—/.test(JSON.stringify(n.lines) + JSON.stringify(n.stages)), id + ' no em dash');
  assert.ok(!G.npcStage(n), id + ' needs the goods first'); give(n.stages[0]); const gold0 = S.gold; assert.ok(G.npcStage(n)); G.applyStage(G.npcStage(n), n);
  assert.ok(S.flags[flag] && S.inv[gift] === 1 && S.gold > gold0, id + ' hand-in works'); assert.ok(!G.npcStage(n), id + ' only once'); }
assert.ok(NPC('dewa_bakti').proposed);
// Ketak ranks need the right friends and goods, in order
const oren = NPC('oren_vale'); assert.equal(G.ketakRank(), 0);
give(oren.stages[1]); assert.ok(!G.npcStage(oren) || !G.npcStage(oren).set.includes('ketakRank2'), 'rank 2 needs rank 1');
S.inv = {}; give(oren.stages[0]); assert.ok(G.npcStage(oren).set.includes('ketakRank1')); G.applyStage(G.npcStage(oren), oren); assert.equal(G.ketakRank(), 1);
give(oren.stages[1]); assert.equal(G.npcStage(oren)?.set?.[0], 'ketakRank2'); G.applyStage(G.npcStage(oren), oren); assert.equal(G.ketakRank(), 2);
S.flags.ketakRank3 = true; assert.equal(G.ketakRank(), 3);
const q = D.quests.quests.find(x => x.id === 'ketak_missions'); assert.ok(q && q.giver === 'oren_vale' && q.steps.length === 4);
console.log('Reef faction tests passed.');
