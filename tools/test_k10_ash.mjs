// v0.46.21 Case III, The Ash River Affair, and the lantern visuals.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as G from '../js/state.js';
const rd = f => JSON.parse(fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8'));
G.setData(Object.fromEntries(fs.readdirSync(new URL('../data/', import.meta.url)).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5)).map(f => [f === 'businesses' ? 'biz' : f, rd('data/' + f + '.json')])));
globalThis.localStorage = { setItem() {}, getItem() { return null; } };
const fresh = () => { G.setState(G.newState('T', 'H', { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] })); return G.S; };
const D = G.D, W = D.world, N = id => D.npcs.npcs.find(n => n.id === id), SG = id => D.platinum.signs.find(s => s.id === id);
const talk = id => { const n = N(id), st = G.npcStage(n); if (st) { G.applyStage(st, n); return st; } return null; };
const q = G.quest('ash_river_affair');
const done = (S, ids) => { for (const i of ids) S.quests[i] = { step: 9, done: true }; };
{ const S = fresh(); done(S, ['missing_ferry']); S.flags.caseFerryDone = true; G.syncQuestChains(); assert.equal(N('ray_mercer').quest, 'lantern_midnight'); assert.ok(!G.questAvailable(q), 'Case III waits for Case II');
  done(S, ['lantern_midnight']); S.flags.caseLanternDone = true; G.syncQuestChains(); assert.equal(N('ray_mercer').quest, 'ash_river_affair'); assert.ok(G.questAvailable(q)); }
// ---- the whole case; the key needs the fight, the blind needs night, the crates need the key
const S = fresh(); done(S, ['missing_ferry', 'lantern_midnight']); S.flags.caseFerryDone = S.flags.caseLanternDone = true; G.syncQuestChains(); G.acceptQuest(q); assert.equal(S.quests[q.id].step, 1);
assert.ok(!G.npcStage(N('pol_ashworth'))); assert.ok(talk('joss_bridgewater')); assert.equal(S.quests[q.id].step, 2); assert.ok(talk('pol_ashworth')); assert.equal(S.quests[q.id].step, 3);
const M = [1, 2, 3].map(i => SG('sign_ash_manifest_' + i)); assert.deepEqual(M.map(s => s.needFlag), ['ashPol', 'manifestA', 'manifestB']); assert.deepEqual(M.map(s => s.setFlag), ['manifestA', 'manifestB', 'ashManifests']);
for (const s of M) { S.flags[s.setFlag] = true; G.questWaitCheck(); } assert.equal(S.quests[q.id].step, 4);
const bl = SG('sign_ash_blind'); assert.ok(bl.night && bl.dayText && bl.needFlag === 'ashManifests' && bl.setFlag === 'ashWatch'); S.time.min = 13 * 60; assert.ok(!G.isNight()); S.time.min = 23 * 60; assert.ok(G.isNight()); S.flags.ashWatch = true; G.questWaitCheck(); assert.equal(S.quests[q.id].step, 5);
const gs = W.spawns.filter(s => ['caravan_guard', 'caravan_captain'].includes(s.enemy)); assert.equal(gs.length, 2); for (const s of gs) assert.deepEqual([s.needFlag, s.unlessFlag], ['ashWatch', 'warehouseKey']); assert.ok(G.inHours(23, gs[0].hours) && !G.inHours(12, gs[0].hours));
const cap = G.enemyDef('caravan_captain'); assert.ok(cap.hp > G.enemyDef('caravan_guard').hp && !cap.rescue && cap.onKill.flags.includes('warehouseKey')); for (const f of cap.onKill.flags) S.flags[f] = true; for (const [k, n] of Object.entries(cap.onKill.give)) G.give(k, n); G.questWaitCheck(); assert.equal(S.quests[q.id].step, 6);
const T = [SG('sign_ash_door'), ...[1, 2, 3].map(i => SG('sign_ash_crate_' + i))]; assert.deepEqual(T.map(s => s.needFlag), ['warehouseKey', 'warehouseOpen', 'crateA', 'crateB']); assert.deepEqual(T.map(s => s.setFlag), ['warehouseOpen', 'crateA', 'crateB', 'ashEvidence']);
for (const s of T) { S.flags[s.setFlag] = true; G.questWaitCheck(); } assert.equal(S.quests[q.id].step, 7); const g0 = S.gold; assert.equal(G.chainAdvance(q), 'done'); assert.equal(S.gold - g0, 800); assert.ok(S.flags.caseAshDone && S.flags.ashbridgeContacts);
// the Rune Guild crossover is ready: the last crate has extra lines for a player who has met Raina Bluesea
assert.equal(T[3].altFlag, 'raiBluewellMet'); assert.ok(T[3].altLines.length === 1 && /Raina Bluesea/.test(T[3].altLines[0]));
// everything is on land, in the right places
for (const s of [...M, bl, ...T]) { assert.ok(W.rows[s.y][s.x] !== '~' && !'H^'.includes(W.rows[s.y][s.x]), s.id + ' is on land'); } const wh = W.buildings.find(b => b.id === 'ash_warehouse'); assert.ok(wh && wh.look === 'dockshed'); const yard = W.places.find(p => p.id === 'ash_warehouse_yard'); assert.ok(yard.wild && W.places.indexOf(yard) < W.places.findIndex(p => p.id === 'ashbridge'));
assert.ok(T.every(s => s.x >= yard.rect[0] && s.x <= yard.rect[2] && s.y >= yard.rect[1] && s.y <= yard.rect[3]), 'the crates are in the yard');
const toll = W.buildings.find(b => b.id === 'ab_toll'); for (const s of M) assert.ok(Math.hypot(s.x - toll.door[0], s.y - toll.door[1]) < 9, s.id + ' is by the lodge');
// ---- the lantern visuals
for (let i = 1; i <= 4; i++) assert.equal(SG('sign_lantern_' + i).look, 'lantern'); const tex = fs.readFileSync(new URL('../js/textures.js', import.meta.url), 'utf8'); for (const k of ['lantern_cold', 'lantern_lit', 'lantern_glow']) assert.ok(tex.includes(k), k);
for (const l of JSON.stringify(q).split('"')) assert.doesNotMatch(l, /[\u2013\u2014]/, 'no dashes');
console.log('Case III tests passed: the toll books, the night blind, the captain and the warehouse, and the lantern visuals.');
