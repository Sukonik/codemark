// v0.46.25 Case V, The Palace Conspiracy.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as G from '../js/state.js';
const rd = f => JSON.parse(fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8'));
G.setData(Object.fromEntries(fs.readdirSync(new URL('../data/', import.meta.url)).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5)).map(f => [f === 'businesses' ? 'biz' : f, rd('data/' + f + '.json')])));
globalThis.localStorage = { setItem() {}, getItem() { return null; } };
const fresh = () => { G.setState(G.newState('T', 'H', { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] })); return G.S; };
const D = G.D, W = D.world, N = id => D.npcs.npcs.find(n => n.id === id), SG = id => D.platinum.signs.find(s => s.id === id), tile = (x, y) => W.rows[y][x];
const talk = id => { const n = N(id), st = G.npcStage(n); if (st) { G.applyStage(st, n); return st; } return null; };
const q = G.quest('palace_conspiracy'); const done = (S, ids) => { for (const i of ids) S.quests[i] = { step: 9, done: true }; };
assert.equal(q.kind, 'chain'); assert.ok(q.case && q.reward.gold === 1500 && q.reward.flags.casePalaceDone);
{ const S = fresh(); done(S, ['missing_ferry', 'lantern_midnight', 'ash_river_affair']); S.flags.caseAshDone = true; G.syncQuestChains(); assert.equal(N('ray_mercer').quest, 'golden_ledger'); assert.ok(!G.questAvailable(q), 'Case V waits for Case IV');
  done(S, ['golden_ledger']); S.flags.caseLedgerDone = true; G.syncQuestChains(); assert.equal(N('ray_mercer').quest, 'palace_conspiracy'); assert.ok(G.questAvailable(q)); }
// Ray travels to Markmel City when Case IV is done
const ray = N('ray_mercer'); assert.deepEqual([ray.relocate.flag, ray.relocate.where], ['caseLedgerDone', 'Markmel City, Markmel Kingdom']); const palace = W.buildings.find(b => b.id === 'mk_palace'); assert.ok(Math.hypot(ray.relocate.x - palace.door[0], ray.relocate.y - palace.door[1]) < 20, 'Ray waits near the palace');
// ---- the whole case in order; the informant is a separate official
const S = fresh(); done(S, ['missing_ferry', 'lantern_midnight', 'ash_river_affair', 'golden_ledger']); S.flags.caseAshDone = S.flags.caseLedgerDone = true; G.syncQuestChains(); G.acceptQuest(q); assert.equal(S.quests[q.id].step, 1);
const order = ['steward_percy_vane', 'rachel_greenstone', 'cana_ivycourt', 'reno_cutman', 'queen_mari_melos', 'princess_malt_melos']; for (const id of order.slice(1)) assert.ok(!G.npcStage(N(id)), id + ' waits for their turn');
order.forEach((id, i) => { assert.ok(talk(id), id); assert.equal(S.quests[q.id].step, i + 2, id); });
const P = [1, 2, 3].map(i => SG('sign_pal_min_' + i)); assert.deepEqual(P.map(s => s.needFlag), ['palRachel', 'palMin1', 'palMin2']); assert.deepEqual(P.map(s => s.setFlag), ['palMin1', 'palMin2', 'palMinutes']);
for (const s of P) { S.flags[s.setFlag] = true; G.questWaitCheck(); } assert.equal(S.quests[q.id].step, 8);
const tail = SG('sign_pal_tail'); assert.ok(tail.night && tail.dayText && tail.needFlag === 'palMinutes' && tail.setFlag === 'palTail'); S.flags.palTail = true; G.questWaitCheck(); assert.equal(S.quests[q.id].step, 9);
assert.ok(!G.npcStage(N('rector_aldous_penn')), 'the Rector waits for the messenger'); assert.ok(talk('dalan_wrenfield')); assert.equal(S.quests[q.id].step, 10); assert.ok(talk('rector_aldous_penn')); assert.equal(S.quests[q.id].step, 11);
const g0 = S.gold; assert.equal(G.chainAdvance(q), 'done'); assert.equal(S.gold - g0, 1500); assert.ok(S.flags.casePalaceDone && S.flags.palaceConspiracyKnown);
// ---- the informant is neither Mari nor Malt
const informant = q.suspects.map(s => s.npc); assert.ok(informant.includes('rector_aldous_penn') && !informant.includes('queen_mari_melos') && !informant.includes('princess_malt_melos'));
const txt = JSON.stringify([N('queen_mari_melos').stages, N('princess_malt_melos').stages]); assert.match(txt, /not a betrayal/); assert.match(txt, /Council seal|Council's/);
// ---- the messenger: a new, proposed person who keeps a day place and a night place
const dw = N('dalan_wrenfield'); assert.ok(dw.proposed && dw.sched.length === 2 && D.sprites.people.dalan_wrenfield.version === 6); assert.equal(D.npcs.npcs.filter(n => n.name.split(' ')[0] === 'Dalan').length, 1, 'no first-name clash'); assert.ok(D.sprites.people.dalan_wrenfield.age >= 19);
for (const e of dw.sched) assert.ok('.,'.includes(tile(e.x, e.y)), 'messenger place is open ground'); const inn = W.buildings.find(b => b.id === 'mk_inn'); assert.ok(Math.hypot(dw.sched[1].x - inn.x, dw.sched[1].y - inn.y) < 8, 'at night he is behind the Crown Inn'); assert.ok(Math.hypot(tail.x - dw.sched[1].x, tail.y - dw.sched[1].y) < 6, 'the tail point is by his night place');
// ---- spacing and compass
const pts = [...D.npcs.npcs.filter(n => n.where && /Markmel/.test(n.where)).map(n => [n.id, n.x, n.y]), ...dw.sched.map(e => ['dalan_wrenfield', e.x, e.y]), ['ray relocate', ray.relocate.x, ray.relocate.y]]; for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) if (pts[i][0] !== pts[j][0]) assert.ok(Math.abs(pts[i][1] - pts[j][1]) + Math.abs(pts[i][2] - pts[j][2]) >= 2, pts[i][0] + ' and ' + pts[j][0] + ' are not crowded');
for (const s of [tail, ...P]) { assert.ok('.,'.includes(tile(s.x, s.y)), s.id); for (const b of W.buildings) assert.ok(Math.abs(s.x - b.door[0]) + Math.abs(s.y - b.door[1]) >= 2, s.id + ' is not in a doorway'); }
for (const st of q.steps) if (st.wait) assert.ok(st.mapTargets && st.mapTargets.length, 'compass target: ' + st.text); assert.equal(q.clues.length, 10); assert.ok(N('ray_mercer').questChain.at(-1) === 'palace_conspiracy');
for (const l of JSON.stringify([q, P, tail, ...order.map(id => N(id).stages), N('dalan_wrenfield'), N('rector_aldous_penn').stages]).split('"')) assert.doesNotMatch(l, /[\u2013\u2014]/, 'no dashes');
console.log('Case V tests passed: the interviews, the minute book, the tail, the messenger, the Rector, and Ray in Markmel.');
