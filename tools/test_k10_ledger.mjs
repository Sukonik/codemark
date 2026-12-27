// v0.46.24 Case IV, The Golden Ledger: follow the money from Goldwick to the Zelt Counting House.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as G from '../js/state.js';
const rd = f => JSON.parse(fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8'));
G.setData(Object.fromEntries(fs.readdirSync(new URL('../data/', import.meta.url)).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5)).map(f => [f === 'businesses' ? 'biz' : f, rd('data/' + f + '.json')])));
globalThis.localStorage = { setItem() {}, getItem() { return null; } };
const fresh = () => { G.setState(G.newState('T', 'H', { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] })); return G.S; };
const D = G.D, W = D.world, N = id => D.npcs.npcs.find(n => n.id === id), SG = id => D.platinum.signs.find(s => s.id === id), tile = (x, y) => W.rows[y][x];
const talk = id => { const n = N(id), st = G.npcStage(n); if (st) { G.applyStage(st, n); return st; } return null; };
const q = G.quest('golden_ledger'); const done = (S, ids) => { for (const i of ids) S.quests[i] = { step: 9, done: true }; };
assert.equal(q.kind, 'chain'); assert.ok(q.case && q.reward.gold === 1000 && q.reward.flags.caseLedgerDone);
{ const S = fresh(); done(S, ['missing_ferry', 'lantern_midnight']); S.flags.caseFerryDone = S.flags.caseLanternDone = true; G.syncQuestChains(); assert.equal(N('ray_mercer').quest, 'ash_river_affair'); assert.ok(!G.questAvailable(q), 'Case IV waits for Case III');
  done(S, ['ash_river_affair']); S.flags.caseAshDone = true; G.syncQuestChains(); assert.equal(N('ray_mercer').quest, 'golden_ledger'); assert.ok(G.questAvailable(q)); }
// ---- the whole case, in order; nothing can be skipped
const S = fresh(); done(S, ['missing_ferry', 'lantern_midnight', 'ash_river_affair']); S.flags.caseAshDone = true; G.syncQuestChains(); G.acceptQuest(q); assert.equal(S.quests[q.id].step, 1);
assert.ok(!G.npcStage(N('sera_goldsby')) && !G.npcStage(N('pri_goldleaf')) && !G.npcStage(N('fabian_ledger')), 'each person waits for their turn');
assert.ok(talk('dov_tallyman')); assert.equal(S.quests[q.id].step, 2); assert.ok(talk('sera_goldsby')); assert.equal(S.quests[q.id].step, 3); assert.ok(talk('pri_goldleaf')); assert.equal(S.quests[q.id].step, 4);
const lamp = SG('sign_ledger_lamp'); assert.ok(lamp.night && lamp.dayText && lamp.look === 'lantern' && lamp.needFlag === 'ledDov' && lamp.setFlag === 'ledLamp'); S.time.min = 13 * 60; assert.ok(!G.isNight()); S.time.min = 23 * 60; assert.ok(G.isNight()); S.flags.ledLamp = true; G.questWaitCheck(); assert.equal(S.quests[q.id].step, 5);
assert.ok(talk('fabian_ledger')); assert.equal(S.quests[q.id].step, 6);
const P = [1, 2, 3].map(i => SG('sign_ledger_page_' + i)); assert.deepEqual(P.map(s => s.needFlag), ['ledFabian', 'ledgerA', 'ledgerB']); assert.deepEqual(P.map(s => s.setFlag), ['ledgerA', 'ledgerB', 'ledgerRead']); assert.ok(P.every(s => s.night && s.dayText), 'the pages are read at night'); assert.deepEqual(P[2].give, { ledger_copy: 1 });
for (const s of P) { S.flags[s.setFlag] = true; G.questWaitCheck(); } assert.equal(S.quests[q.id].step, 7); const g0 = S.gold; assert.equal(G.chainAdvance(q), 'done'); assert.equal(S.gold - g0, 1000); assert.ok(S.flags.caseLedgerDone && S.flags.zeltFinanceKnown);
// ---- places and people are the established ones; H.F. is Heron Finch
assert.equal(N('heron_finch').name, 'Heron Finch de Zelt'); assert.match(JSON.stringify(P.map(s => s.lines)), /H\.F\./); assert.ok(N('ray_mercer').questChain.at(-1) === 'golden_ledger');
const ex = W.buildings.find(b => b.id === 'gw_exchange'), cc = W.buildings.find(b => b.id === 'zc_counting');
assert.ok(Math.hypot(lamp.x - ex.door[0], lamp.y - ex.door[1]) < 6, 'the lamp is at the Exchange'); for (const s of P) { assert.ok(s.y === cc.y - 1 && s.x >= cc.x && s.x < cc.x + cc.w, s.id + ' is against the back wall of the Counting House'); assert.ok('.,'.includes(tile(s.x, s.y))); }
for (const s of [lamp, ...P]) assert.ok(tile(s.x, s.y) !== '~'); for (const id of ['dov_tallyman', 'sera_goldsby', 'pri_goldleaf', 'fabian_ledger']) assert.ok(N(id), id);
assert.ok(D.followers.followers.find(f => f.id === 'pri_goldleaf'), 'Pri keeps her follower card');
const rows = G.questMarks ? null : null; // quest compass: every wait step has a map target
for (const st of q.steps) if (st.wait) assert.ok(st.mapTargets && st.mapTargets.length, 'compass target: ' + st.text);
assert.deepEqual(q.suspects.map(s => s.npc), ['dov_tallyman', 'sera_goldsby', 'fabian_ledger', 'heron_finch']); assert.equal(q.clues.length, 8);
for (const l of JSON.stringify([q, ...[lamp, ...P], N('dov_tallyman').stages, N('sera_goldsby').stages, N('pri_goldleaf').stages, N('fabian_ledger').stages]).split('"')) assert.doesNotMatch(l, /[\u2013\u2014]/, 'no dashes');
console.log('Case IV tests passed: the Goldwick trail, the night lamp, Fabian Ledger and the three ledger pages.');
