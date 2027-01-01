// v0.46.35 Case VI, The Crown Behind the Curtain, and The Southern Fortune.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as G from '../js/state.js';
import { newBoss, bossStep } from '../js/boss.js';
const rd = f => JSON.parse(fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8'));
G.setData(Object.fromEntries(fs.readdirSync(new URL('../data/', import.meta.url)).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5)).map(f => [f === 'businesses' ? 'biz' : f, rd('data/' + f + '.json')])));
globalThis.localStorage = { setItem() {}, getItem() { return null; } };
const fresh = () => { G.setState(G.newState('T', 'H', { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] })); return G.S; };
const D = G.D, W = D.world, N = id => D.npcs.npcs.find(n => n.id === id), Q = id => D.quests.quests.find(q => q.id === id), tile = (x, y) => W.rows[y][x];
for (const id of ['kiriya_kuromatsu', 'reika_kaneshiro', 'jinro_arakawa', 'satoru_hanamura']) { const n = N(id); assert.ok(n && n.proposed && D.sprites.people[id]); assert.ok(!/[\u2013\u2014]/.test(n.lines.join(' '))); }
for (const b of ['bp_house', 'bp_salon', 'bp_warehouse', 'bp_teahouse']) assert.ok(W.buildings.find(x => x.id === b), b);
// Case VI: needs Case V, pays 2,000, never starts a coronation, and the patron's admission is not part of it
{ const S = fresh(); const q = Q('crown_behind_curtain'); assert.ok(q.kind === 'chain' && q.case && q.reward.gold === 2000 && q.steps.length === 8); assert.ok(!G.questAvailable(q), 'needs Case V'); S.flags.casePalaceDone = true; assert.ok(G.questAvailable(q));
  const txt = JSON.stringify(q); assert.ok(!/coronation|southern ultimatum/i.test(txt)); assert.ok(!q.reward.flags.henriConfessed && !S.flags.henriConfessed, 'Henri is not confronted here'); assert.ok(!/[\u2013\u2014]/.test(txt));
  assert.ok(N('ray_mercer').questChain.includes('crown_behind_curtain') && N('ray_mercer').questChain.includes('southern_fortune')); }
// the real-time fights: Jinro and Kiriya are boss-engine duels with their own moves, triggered in their own places and only once the clues are in
const B = D.curtain.battles; assert.ok(B.jinro.def.jon && B.kiriya.def.jon && B.jinro.def.mechanic === 'duel');
const acts = (def, secs, dist) => { const st = newBoss(def, 0), seen = new Set(); for (let t = 0; t < secs * 1000; t += 100) { st.hp = def.hp; for (const a of bossStep(def, st, { dist, ux: 1, uy: 0 }, t).acts) seen.add(a.t); } return seen; };
assert.ok(acts(B.jinro.def, 12, 80).has('heavy') && acts(B.jinro.def, 12, 80).has('shock')); assert.ok(acts(B.kiriya.def, 12, 200).has('wave') && acts(B.kiriya.def, 12, 200).has('charge'));
for (const o of D.curtain.order) { assert.ok(B[o.key]); const r = o.rect; for (let y = r[1]; y <= r[3]; y++) for (let x = r[0]; x <= r[2]; x++) assert.ok(tile(x, y) !== undefined); }
assert.deepEqual(B.jinro.flags, ['curJinro']); assert.deepEqual(B.kiriya.flags, ['curKiriya', 'curLedger']);
// Reika, three ways; Mari, three ways: gold costs refuse without charging
{ const S = fresh(); S.flags.casePalaceDone = true; S.flags.curBook = true; const r = N('reika_kaneshiro').stages.find(s => s.choices); assert.deepEqual(G.stageChoices(r).map(c => c.id), ['pay', 'press', 'fold']); S.gold = 100; const x = G.applyChoice(r, 'pay', N('reika_kaneshiro')); assert.ok(!x.ok && S.gold === 100 && !S.flags.curVault); S.gold = 600; assert.ok(G.applyChoice(r, 'pay', N('reika_kaneshiro')).ok && S.gold === 100 && S.flags.curVault);
  const S2 = fresh(); const r2 = N('reika_kaneshiro').stages.find(s => s.choices); assert.deepEqual(G.stageChoices(r2).map(c => c.id), ['pay', 'fold'], 'press needs the bookkeeper');
  const m = N('queen_mari_melos').stages.find(s => s.choices && s.choices.some(c => c.id === 'public')); for (const [id, flags] of [['public', ['curtainPublic', 'maltCleared', 'ascensionEvidenceCurtain']], ['private', ['curtainPrivate', 'maltCleared']], ['held', ['curtainHeld', 'ascensionEvidenceCurtain']]]) { const S3 = fresh(); assert.ok(G.applyChoice(m, id, N('queen_mari_melos')).ok); for (const f of flags) assert.ok(S3.flags[f], id + ' ' + f); assert.ok(S3.flags.curVerdict); } }
// The Southern Fortune: optional, three stops, bank owners are treated better, evidence for ascension
{ const S = fresh(); S.flags.casePalaceDone = true; const q = Q('southern_fortune'); assert.ok(G.questAvailable(q) && q.reward.gold === 900 && q.steps.length === 5);
  const ln = N('lian_quill').stages.filter(s => s.atQuest?.[0] === 'southern_fortune'); assert.equal(ln.length, 2); assert.ok(ln.some(s => (s.if || []).includes('bankOwned')) && ln.some(s => (s.unless || []).includes('bankOwned'))); assert.ok(N('tai_ledgewood').stages.some(s => (s.if || []).includes('bankOwned')));
  const h = N('heron_finch').stages.find(s => s.choices); assert.deepEqual(G.stageChoices(h).map(c => c.id), ['pay']); S.flags.fortTai = true; S.flags.bankOwned = true; assert.deepEqual(G.stageChoices(h).map(c => c.id), ['records', 'pay', 'bluff']); assert.equal(q.reward.flags.ascensionEvidenceFortune, true); }
assert.ok(D.crest.deeds.some(d => d.id === 'quest:crown_behind_curtain') && D.crest.deeds.some(d => d.id === 'quest:southern_fortune'));
const rs = fs.readFileSync(new URL('../js/rift.js', import.meta.url), 'utf8'); assert.ok(rs.includes('curtainWatch(sc)') && rs.includes('curtainOf'));
console.log('Case VI tests passed: the Black Ledger, two real-time fights, Reika and Mari choices, The Southern Fortune and the ascension evidence flags.');
