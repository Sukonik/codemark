// v0.46.32 The Six Rift Trials: real-time one-on-one trials, recruitment after a win, facilities after six, the optional Dina and Cam trial.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as G from '../js/state.js';
import { newBoss, bossStep, bossHurt } from '../js/boss.js';
const rd = f => JSON.parse(fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8'));
G.setData(Object.fromEntries(fs.readdirSync(new URL('../data/', import.meta.url)).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5)).map(f => [f === 'businesses' ? 'biz' : f, rd('data/' + f + '.json')])));
globalThis.localStorage = { setItem() {}, getItem() { return null; } };
const fresh = () => { G.setState(G.newState('T', 'H', { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] })); G.S.followers.cap = 8; return G.S; };
const D = G.D, C = D.rift, N = id => D.npcs.npcs.find(n => n.id === id), F = id => D.followers.followers.find(f => f.id === id);
const six = ['sakura_kikka', 'miyuki_neko', 'shio_pinku', 'fani_juhoshu', 'dina_mitsuri', 'cam_pike'];
// data: six real trials plus a hidden seventh
for (const id of six) { const t = C.trials[id]; assert.ok(t && !t.hidden && t.def.mechanic === 'duel' && t.def.jon && t.def.riftId === id && t.def.paper && t.npc === id, id); assert.ok(t.intro.length >= 2 && t.winFirst.length >= 2 && t.loss.length >= 2 && t.flee && t.warn); assert.ok(D.sprites.people[t.npc], 'art recipe for ' + id); for (const l of [...t.intro, ...t.winFirst, ...t.win, ...t.loss]) assert.ok(!/[\u2013\u2014]/.test(l), id + ' no dashes'); }
assert.ok(C.trials.duo_dina.hidden && C.trials.duo_cam.hidden && C.trials.duo_dina.def.riftDuo && C.trials.duo_dina.def.duel.partner === C.trials.duo_cam.def.id);
// the signature mechanics are real numbers
assert.deepEqual([C.trials.dina_mitsuri.def.duel.heavyMin, C.trials.dina_mitsuri.def.duel.heavyMax], [22, 44]); assert.ok(C.trials.dina_mitsuri.def.duel.heavyKnock > 0);
assert.equal(C.trials.cam_pike.def.duel.regenPerSec, 4); assert.equal(C.trials.cam_pike.def.duel.buffDef, 6); assert.ok(C.trials.duo_dina.def.duel.supportDef === 6 && C.trials.duo_dina.def.duel.supportRegen === 4);
assert.ok(C.trials.sakura_kikka.def.duel.comboN >= 3 && C.trials.sakura_kikka.def.duel.evadeEvery); assert.ok(C.trials.miyuki_neko.def.duel.waveStun > 0 && C.trials.miyuki_neko.def.duel.shockEvery);
assert.ok(C.trials.shio_pinku.def.duel.chargeEvery && C.trials.shio_pinku.def.duel.barrierEvery); assert.ok(C.trials.fani_juhoshu.def.duel.arrowEvery <= 900 && C.trials.fani_juhoshu.def.duel.keepAway);
// the boss brain: each Guardian does their thing
const acts = (def, secs, dist = 80) => { const st = newBoss(def, 0), seen = new Set(); for (let t = 0; t < secs * 1000; t += 100) { st.hp = def.hp; const r = bossStep(def, st, { dist, ux: 1, uy: 0 }, t); for (const a of r.acts) seen.add(a.t); } return seen; };
assert.ok(acts(C.trials.dina_mitsuri.def, 12).has('heavy')); assert.ok(acts(C.trials.shio_pinku.def, 12, 200).has('charge') && acts(C.trials.shio_pinku.def, 12, 200).has('barrier')); assert.ok(acts(C.trials.cam_pike.def, 12).has('buff') && acts(C.trials.cam_pike.def, 12).has('pulse'));
assert.ok(acts(C.trials.sakura_kikka.def, 10, 150).has('windup') && acts(C.trials.sakura_kikka.def, 10, 150).has('evade')); assert.ok(acts(C.trials.fani_juhoshu.def, 10, 250).has('arrow') && acts(C.trials.fani_juhoshu.def, 10, 250).has('solar')); assert.ok(acts(C.trials.miyuki_neko.def, 10, 200).has('wave'));
{ const def = C.trials.sakura_kikka.def, st = newBoss(def, 0); let dashes = 0; st.phase = 'chase'; for (let t = 0; t < 9000; t += 50) { const before = st.phase; st.hp = def.hp; bossStep(def, st, { dist: 150, ux: 1, uy: 0 }, t); if (before !== 'dash' && st.phase === 'dash') dashes++; if (st.phase === 'open') break; } assert.ok(dashes >= 3, 'Sakura chains a combo of dashes before opening: ' + dashes); }
{ const def = C.trials.shio_pinku.def, st = newBoss(def, 0); st.barrierUntil = 5000; const a = bossHurt(def, st, 40, 'melee', 1000).dmg, b = bossHurt(def, st, 40, 'melee', 9000).dmg; assert.ok(a <= b * 0.3, 'the barrier soaks most of a blow: ' + a + ' vs ' + b); }
{ const def = C.trials.cam_pike.def, st = newBoss(def, 0); st.buffUntil = 5000; const a = bossHurt(def, st, 14, 'melee', 1000).dmg, b = bossHurt(def, st, 14, 'melee', 9000).dmg; assert.equal(b - a, 6, 'the blessing is +6 defense'); }
{ const def = C.trials.duo_dina.def, st = newBoss(def, 0); st.support = 6; assert.ok(bossHurt(def, st, 20, 'melee', 0).dmg === 14); }
// results: a loss costs nothing and can be retried, a win unlocks recruitment, six wins open the facilities, not membership
{ const S = fresh(); S.gold = 100; const g0 = S.gold; G.riftOutcome('dina_mitsuri', false); assert.equal(S.gold, g0); assert.equal(S.rift.trials.dina_mitsuri.losses, 1); assert.ok(!S.flags.riftWon_dina_mitsuri);
  for (const id of six) { S.markbook.met[id] = { first: 1, last: 1, affection: 0, today: 0, todayDay: 0 }; assert.match(G.recruitWhy(id), /Rift Trial/, id + ' is locked until won'); }
  const r = G.riftOutcome('sakura_kikka', true); assert.ok(r.first && r.gold === C.gold.first && S.gold === g0 + r.gold); assert.ok(!G.recruitWhy('sakura_kikka'), 'Sakura can be recruited after a win'); assert.match(G.recruitWhy('miyuki_neko'), /Rift Trial/);
  assert.equal(G.riftOutcome('sakura_kikka', true).gold, C.gold.again, 'a rematch pays less'); assert.ok(!S.flags.riftFacilities);
  for (const id of six.slice(1)) G.riftOutcome(id, true); assert.ok(S.flags.riftFacilities && S.flags.riftAllSix && G.riftWonCount() === 6); for (const id of six) assert.ok(!G.recruitWhy(id), id + ' recruitable');
  assert.ok(!S.guilds.rift && !S.flags.riftMember, 'winning all six never makes you a member');
  const d = G.riftOutcome('duo_dina', true); assert.ok(S.flags.riftDuoWon && G.riftWonCount() === 6 && d.gold > 0); }
// facilities: only after six, once a day each
{ const S = fresh(); const sg = D.platinum.signs.find(s => s.id === 'sign_rift_fac_martial'); assert.equal(sg.needFlag, 'riftFacilities'); const x0 = S.skills?.melee?.xp || 0; assert.ok(G.riftTrain(sg).ok); assert.ok(!G.riftTrain(sg).ok, 'once a day'); S.time.day++; assert.ok(G.riftTrain(sg).ok); S.hp = 1; assert.ok(G.riftTrain(D.platinum.signs.find(s => s.id === 'sign_rift_fac_rest')).ok); assert.equal(S.hp, S.maxHp); }
// Dina and Cam stronger together
{ const S = fresh(); for (const id of ['dina_mitsuri', 'cam_pike']) { S.markbook.met[id] = {}; S.flags['riftWon_' + id] = true; } G.joinParty('dina_mitsuri'); const a = G.partyPerk('defense'); G.joinParty('cam_pike'); assert.ok(G.partyPerk('defense') >= a + 2 + 2, 'Cam adds 2 and the pair adds 2'); assert.ok(G.partyPerk('unarmedDmg') >= 4 + 3); }
// followers can not interfere: the world scene returns early from every follower action during a trial
const w = fs.readFileSync(new URL('../js/world.js', import.meta.url), 'utf8'); assert.equal((w.match(/if \(this\.riftTrial\) return;/g) || []).length, 5, 'fight, heal, power, charge, bomb');
// the player can not join; the registrar is the only way in
assert.ok(N('jin_matchwell') && !N('jin_matchwell').quest && D.rift.jin.facilities.join(' ').includes('not a member'));
for (const id of six) assert.ok(N(id).stages.some(s => s.if?.includes('riftWon_' + id)), id + ' has a post-win line');
console.log('Rift Trials tests passed: six mechanics, the seventh trial, retries, recruitment after a win, facilities after six, no membership.');
