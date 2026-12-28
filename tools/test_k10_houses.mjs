// v0.46.30 Gold, Blood and Honor: the two estates, the Disputed Estate, four outcomes, and Romina and Ona as followers.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as G from '../js/state.js';
const rd = f => JSON.parse(fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8'));
G.setData(Object.fromEntries(fs.readdirSync(new URL('../data/', import.meta.url)).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5)).map(f => [f === 'businesses' ? 'biz' : f, rd('data/' + f + '.json')])));
globalThis.localStorage = { setItem() {}, getItem() { return null; } };
const fresh = () => { G.setState(G.newState('T', 'H', { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] })); G.S.followers.cap = 8; G.S.discovered.push('goldwick'); G.S.gold = 6000; return G.S; };
const D = G.D, N = id => D.npcs.npcs.find(n => n.id === id), F = id => D.followers.followers.find(f => f.id === id);
const talk = id => { const n = N(id), st = G.npcStage(n); assert.ok(st, id + ' has a stage'); if (st.choices) return st; G.applyStage(st, n); return st; };
// the estates exist as real, enterable buildings, and the people live there
for (const b of ['ivy_manor', 'ivy_council', 'ivy_servants', 'ivy_guardhouse', 'gold_house', 'gold_warehouse', 'gold_stalls', 'disputed_farmhouse']) assert.ok(D.world.buildings.find(x => x.id === b), b);
for (const id of ['ona_goldleaf', 'romina_ivycourt', 'hollis_sealwright', 'perrin_vinecrest', 'ada_hollowell']) { const n = N(id); assert.ok(n && n.proposed, id + ' is a proposed person'); assert.ok(D.sprites.people[id], id + ' has a V9 recipe'); }
for (const id of ['romina_ivycourt', 'ona_goldleaf']) { for (const l of Object.values(F(id).talk).flat(2).concat(N(id).lines)) { if (typeof l === 'string') assert.ok(!/[\u2013\u2014]/.test(l), id + ' no dashes'); } }
assert.equal(D.sprites.people.cana_ivycourt.hairstyle, 'bob'); assert.equal(D.sprites.people.pri_goldleaf.hairStreak, '#e89aa8');
// the questline runs whichever way you decide; all four are recruitable afterwards, whatever the outcome
const run = (side, outcome) => {
  const S = fresh(); const q = D.quests.quests.find(x => x.id === 'gold_blood_honor'); assert.ok(q.kind === 'chain');
  assert.ok(G.questAvailable(q)); S.quests.gold_blood_honor = { step: 0 }; G.chainAdvance(q);
  talk('romina_ivycourt'); G.questWaitCheck(); S.time.min = 18 * 60; talk('cana_ivycourt'); G.questWaitCheck();
  talk('perrin_vinecrest'); talk('ada_hollowell'); G.questWaitCheck(); assert.ok(S.flags.dpResidents, 'both residents heard');
  assert.ok(F('romina_ivycourt') && G.recruitWhy('romina_ivycourt'), 'Romina is not recruitable before the challenge');
  for (const f of ['dpResidents', 'dpClue1', 'dpClue2', 'deedProof']) S.flags[f] = true; G.questWaitCheck();
  const c = talk('romina_ivycourt'); assert.deepEqual(G.stageChoices(c).map(x => x.id), ['ona', 'romina', 'peace']);
  assert.ok(G.applyChoice(c, side, N('romina_ivycourt')).ok); G.questWaitCheck();
  const d = talk('hollis_sealwright'); const ids = G.stageChoices(d).map(x => x.id); assert.deepEqual(ids, ['goldleaf', 'ivycourt', 'reconcile', 'buy']);
  const g0 = S.gold, r = G.applyChoice(d, outcome, N('hollis_sealwright')); assert.ok(r.ok, outcome); G.questWaitCheck();
  assert.ok(S.flags.disputeResolved && S.flags.challengeResolved); return { S, g0 };
};
for (const side of ['ona', 'romina', 'peace']) for (const outcome of ['goldleaf', 'ivycourt', 'reconcile', 'buy']) {
  const { S, g0 } = run(side, outcome); for (const id of ['romina_ivycourt', 'ona_goldleaf']) S.markbook.met[id] = { first: 1, last: 1, affection: 0, today: 0, todayDay: 0 };
  for (const id of ['romina_ivycourt', 'ona_goldleaf']) assert.ok(!G.recruitWhy(id), `${id} recruitable after ${side}/${outcome}`);
  if (outcome === 'buy') { assert.equal(S.gold, g0 - 2500); assert.ok(S.flags.disputeOwned); } else assert.ok(S.gold > g0, 'the winner is thanked'); }
// all four: Pri and Cana were always available, nothing gates them
for (const id of ['pri_goldleaf', 'cana_ivycourt']) assert.ok(!F(id).needsFlag);
// the estate can not be bought short of gold, and a refused buy costs nothing
{ const { S } = run('peace', 'goldleaf'); }
{ const S = fresh(); S.gold = 100; S.flags.deedProof = true; const d = N('hollis_sealwright'); const st = d.stages.find(s => s.choices); const r = G.applyChoice(st, 'buy', d); assert.ok(!r.ok && S.gold === 100 && !S.flags.disputeOwned); }
// reconcile and buy are hidden until you have the proof
{ const S = fresh(); const st = N('hollis_sealwright').stages.find(s => s.choices); assert.deepEqual(G.stageChoices(st).map(x => x.id), ['goldleaf', 'ivycourt']); }
// no coronation, no Curtain, no war, and the old saves are untouched
const S2 = fresh(); for (const f of ['coronation', 'southernUltimatum', 'curtainResolved']) assert.ok(!S2.flags[f]);
assert.ok(D.royal.householdStatuses.mistress.rank > D.royal.householdStatuses.courtesan.rank); assert.equal(D.k10houses.queenCandidates.romina_ivycourt, 'The Ruby Queen');
console.log('Gold, Blood and Honor tests passed: both estates, the Disputed Estate, twelve duel and settlement paths, four recruitable women, and household statuses prepared.');
