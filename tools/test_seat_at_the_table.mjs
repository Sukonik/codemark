// v0.46.36.11 A Seat at the Table: one offer, one deal, paid once a day, and no conversation can accept or cancel it by accident.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as G from '../js/state.js';
const rd = f => JSON.parse(fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8'));
G.setData(Object.fromEntries(fs.readdirSync(new URL('../data/', import.meta.url)).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5)).map(f => [f === 'businesses' ? 'biz' : f, rd('data/' + f + '.json')])));
globalThis.localStorage = { setItem() {}, getItem() { return null; } };
const fresh = () => { G.setState(G.newState('T', 'H', { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] })); return G.S; };
const D = G.D, N = id => D.npcs.npcs.find(n => n.id === id), K = () => G.S.kiriya;
// the figures are on the agreement
const O = D.kiriya.offer; assert.equal(O.perDay, 3100); assert.equal(O.negotiatedPerDay, 3500); assert.equal(O.commitments.length, 3); assert.match(JSON.stringify(O.commitments), /Mari's removal/); assert.match(JSON.stringify(O.commitments), /council/); assert.match(JSON.stringify(O.commitments), /businesses operating/);
// 1. the early invitation: a traveler of little standing, no Hollowglass, no Case VI
const q = D.quests.quests.find(x => x.id === 'a_seat_at_the_table'); let S = fresh(); assert.ok(!G.questAvailable(q)); G.discover('markmel_city'); assert.ok(G.questAvailable(q), 'only arriving in Markmel is needed');
assert.ok(!/hol|cur[A-Z]|hollowglass|casePalace/i.test(JSON.stringify(q.appearsWhen)), 'no prerequisite from Hollowglass or Case VI');
assert.equal(N('kiriya_kuromatsu').quest, q.id);
// 2. old saves get the new section; nothing is signed
{ const old = fresh(); delete old.kiriya; const text = JSON.stringify(G.toPacket()); G.setState(G.fromPacket(text)); assert.equal(K().offer.perDay, 3100); assert.ok(!K().deal.signed); assert.equal(G.kiriyaStanding(), 3100); }
// 3. declining for now and investigating keep the 3,100 offer; 3,500 still needs a negotiation
for (const a of ['decline', 'investigate', 'undercover']) { S = fresh(); const r = G.kiriyaRespond(a, 'ray'); assert.ok(r.ok, a); assert.equal(G.kiriyaStanding(), 3100, a); assert.ok(!K().deal.signed && K().offer.closed === '' && S.flags.kirResponded && !S.flags.kirClosed, a + ' leaves the offer standing and the quest open'); }
// 4. nothing said to Mari, Tem or Ray ever signs, closes or changes the offer
S = fresh(); S.flags.kirOffered = true;
for (const [npc, atQ] of [['queen_mari_melos', null], ['tem_ogi', null], ['ray_mercer', null]]) {
  for (const stage of N(npc).stages.filter(s => (s.if || []).includes('kirOffered') || (s.if || []).includes('kirMariKnows') || s.atQuest?.[0] === 'price_of_a_crown')) for (const c of stage.choices || []) {
    S = fresh(); S.flags.kirOffered = true; S.flags.kirMariKnows = true; S.gold = 99999; const before = JSON.stringify(K().offer) + JSON.stringify(K().deal); G.applyChoice(stage, c.id, N(npc));
    assert.equal(JSON.stringify(K().offer) + JSON.stringify(K().deal), before, `${npc}/${c.id} must not touch the offer or the deal`); assert.equal(G.kiriyaStanding(), 3100); }
  for (const stage of N(npc).stages.filter(s => !s.choices && (s.if || []).includes('kirOffered'))) { S = fresh(); G.applyStage(stage, N(npc)); assert.ok(!K().deal.signed); }
}
// 5. what you told people is remembered, including whether you gave the true figure
{ S = fresh(); S.flags.kirOffered = true; S.flags.kirMariKnows = true; const st = N('queen_mari_melos').stages.find(s => s.choices?.some(c => c.id === 'exact')); G.applyChoice(st, 'exact', N('queen_mari_melos')); assert.equal(K().said.mari, 'exact'); assert.equal(K().said.mariAmount, 3100); assert.equal(K().mari.counter, 'open', 'her counterproposal is on the table, not accepted'); assert.ok(K().notes.some(n => /real figure: 3,100/.test(n.text)));
  S = fresh(); S.flags.kirMariKnows = true; G.applyChoice(st, 'less', N('queen_mari_melos')); assert.equal(K().said.mari, 'less'); assert.ok(S.flags.kirMariLess && !S.flags.kirMariExact); assert.equal(K().mari.counter, '', 'she gives no counterproposal to someone who understated'); }
// 6. negotiating: leverage first, then 3,500 replaces 3,100 and never stacks
S = fresh(); let r = G.kiriyaRespond('negotiate', ['tem']); assert.ok(!r.ok && G.kiriyaStanding() === 3100 && /3,100/.test(K().notes.at(-1).text), 'no leverage, no raise'); assert.ok(!K().offer.negotiated);
S.flags.holLedger = true; S.flags.priceMoney = true; r = G.kiriyaRespond('negotiate', ['tem', 'wards', 'debts']); assert.ok(r.ok); assert.equal(G.kiriyaStanding(), 3500); assert.deepEqual(K().offer.conditions, ['tem', 'wards'], 'at most two conditions'); assert.ok(!G.kiriyaRespond('negotiate', []).ok, 'only once');
// 7. signing: once, at the standing figure, with the three commitments and a prepared ledger
r = G.kiriyaRespond('accept'); assert.ok(r.ok); assert.equal(K().deal.perDay, 3500); assert.deepEqual(K().deal.commitments, ['removal', 'seat', 'business']); assert.ok(K().pledge && K().ledger.pages === 6 && K().ledger.removed.length === 3 && !K().ledger.recovered.length);
assert.ok(!G.kiriyaRespond('accept').ok, 'cannot sign twice'); assert.ok(S.flags.kirAccepted && S.flags.kirClosed); assert.ok(!S.flags.coronation, 'no coronation here');
// 8. the daily payment: once per day, correct after a save and reload, and after skipped days
{ const g0 = S.gold; G.kiriyaDawn(); assert.equal(S.gold, g0, 'nothing on the signing day'); S.time.day += 1; G.kiriyaDawn(); assert.equal(S.gold, g0 + 3500); G.kiriyaDawn(); G.kiriyaDawn(); assert.equal(S.gold, g0 + 3500, 'a second call the same day pays nothing');
  const text = JSON.stringify(G.toPacket()); G.setState(G.fromPacket(text)); S = G.S; G.kiriyaDawn(); assert.equal(S.gold, g0 + 3500, 'a reload never pays again'); S.time.day += 3; G.kiriyaDawn(); assert.equal(S.gold, g0 + 3500 * 4, 'skipped days are paid once each'); assert.equal(K().deal.paidTotal, 3500 * 4); }
// 9. signed at 3,100, then pressed to 3,500 later: the new figure replaces the old from then on
S = fresh(); G.kiriyaRespond('accept'); assert.equal(K().deal.perDay, 3100); S.time.day += 2; S.flags.holAuth = true; S.flags.holMari = true; const g1 = S.gold; r = G.kiriyaRespond('negotiate', ['tem']); assert.ok(r.ok); assert.equal(S.gold, g1 + 6200, 'the days already earned were paid at 3,100'); assert.equal(K().deal.perDay, 3500); S.time.day += 1; G.kiriyaDawn(); assert.equal(S.gold, g1 + 6200 + 3500);
// 10. refusing closes it for good
S = fresh(); assert.ok(G.kiriyaRespond('refuse').ok); assert.ok(!G.kiriyaRespond('accept').ok); assert.equal(K().deal.signed, false); assert.ok(S.flags.kirRefused);
// 11. the panel and the lines contain the figures and no dashes
assert.ok(!/[\u2013\u2014]/.test(JSON.stringify(D.kiriya) + JSON.stringify(D.quests.quests.filter(x => /seat|price_of/.test(x.id))) + JSON.stringify(['kiriya_kuromatsu', 'queen_mari_melos', 'tem_ogi', 'ray_mercer'].map(i => N(i).stages))));
console.log('Seat at the Table tests passed: one offer and one deal, 3,100 or 3,500 a day paid once per day through saves and renegotiation, conversations never accept or cancel it.');
