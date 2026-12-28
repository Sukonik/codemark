// v0.46.36 The Silver Moon Company and Shadows of the Southern Crown.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as G from '../js/state.js';
import { newBoss, bossStep } from '../js/boss.js';
const rd = f => JSON.parse(fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8'));
G.setData(Object.fromEntries(fs.readdirSync(new URL('../data/', import.meta.url)).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5)).map(f => [f === 'businesses' ? 'biz' : f, rd('data/' + f + '.json')])));
globalThis.localStorage = { setItem() {}, getItem() { return null; } };
const fresh = () => { G.setState(G.newState('T', 'H', { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] })); G.S.followers.cap = 8; G.S.discovered.push('silver_moon_hall', 'kagemori'); return G.S; };
const D = G.D, W = D.world, N = id => D.npcs.npcs.find(n => n.id === id), F = id => D.followers.followers.find(f => f.id === id), Q = id => D.quests.quests.find(q => q.id === id), tile = (x, y) => W.rows[y][x];
const six = { gin_silverhart: 'gin', kaga_vermilion: 'kaga', tsuki_nightveil: 'tsuki', toshi_blacksteel: 'toshi', shin_clearblade: 'shin', tae_brightwell: 'tae' };
for (const [id, s] of Object.entries(six)) { const n = N(id); assert.ok(n && n.proposed && /de Fau$/.test(n.name) && D.sprites.people[id] && n.sched.length >= 2 && n.quest === 'smc_' + s, id); for (const e of n.sched) assert.ok('.,n:'.includes(tile(e.x, e.y)), id + ' stops on open ground'); assert.ok(F(id).needsFlag === `smc_${s}_done`, 'locked until the trial'); const q = Q('smc_' + s); assert.equal(q.steps.length, 4); assert.equal(q.giver, id); assert.ok(!/[\u2013\u2014]/.test(JSON.stringify([n.lines, F(id).talk, q]))); const l = F(id).talk; assert.equal(l.join.length, 8); assert.equal(l.kinship.length, 4); assert.equal(l.romance.length, 6); }
for (const b of ['sm_hall', 'sm_inn']) assert.ok(W.buildings.find(x => x.id === b)); assert.ok(D.worldmap.markers.some(m => m.id === 'silver_moon_hall') && D.maps.towns.includes('silver_moon_hall'));
// relationships with the existing commanders
for (const [a, b] of [['gin_silverhart', 'may_coldstone'], ['kaga_vermilion', 'vera_ironspur'], ['shin_clearblade', 'tsuki_nightveil'], ['toshi_blacksteel', 'tae_brightwell']]) assert.ok(D.followers.pairs.some(p => p.a === a && p.b === b), a + '/' + b);
// each trial can be finished and unlocks recruitment (the two spars are real-time duels; the rest are signs, a night patrol and a meal)
for (const id of ['gin_silverhart', 'kaga_vermilion']) { const sp = N(id).spar, b = D.silvermoon.battles[sp.key]; assert.ok(b.def.jon && b.def.mechanic === 'duel' && b.def.damage <= 4 && b.flags.includes(sp.done), id + ' a gentle spar'); }
{ const acts = (def, secs, dist) => { const st = newBoss(def, 0), seen = new Set(); for (let t = 0; t < secs * 1000; t += 100) { st.hp = def.hp; for (const a of bossStep(def, st, { dist, ux: 1, uy: 0 }, t).acts) seen.add(a.t); } return seen; }; assert.ok(acts(D.silvermoon.battles.smc_kaga.def, 12, 80).has('heavy')); assert.ok(acts(D.silvermoon.battles.smc_gin.def, 12, 150).has('windup')); }
{ const S = fresh(); S.markbook.met.tae_brightwell = {}; const q = Q('smc_tae'); S.quests.smc_tae = { step: 2 }; G.give('grain', 6); G.give('venison', 2); const st = G.npcStage(N('tae_brightwell')); assert.ok(st && st.set.includes('smcTaeSoup')); G.applyStage(st, N('tae_brightwell')); assert.ok(S.flags.smcTaeSoup); assert.ok(!S.inv.grain && !S.inv.venison);
  assert.match(G.recruitWhy('tae_brightwell'), /trial/); S.flags.smc_tae_done = true; assert.ok(!G.recruitWhy('tae_brightwell'), 'recruitable after the trial'); }
// the trial signs are chained and gated
for (const [pre, n] of [['sign_sm_drill_', 3], ['sign_sm_clue_', 3], ['sign_sm_lantern_', 2]]) { const signs = Array.from({ length: n }, (_, i) => D.platinum.signs.find(s => s.id === pre + (i + 1))); assert.ok(signs.every(Boolean)); for (let i = 1; i < n; i++) assert.equal(signs[i].needFlag, signs[i - 1].setFlag, pre + i + ' needs the one before'); }
assert.ok(D.platinum.signs.find(s => s.id === 'sign_sm_lantern_1').night);
// Shadows of the Southern Crown: the Kunai members keep their ids and homes, the guild stays independent, Tem's doubt is personal
{ const S = fresh(); const q = Q('shadows_southern_crown'); assert.ok(q.kind === 'chain' && G.questAvailable(q) && q.reward.flags.kunaiSouthNet && q.reward.flags.leadTsukishiro && q.reward.flags.leadMorikage); assert.equal(N('tsu_yakushi').quest, 'shadows_southern_crown');
  assert.match(N('kuri_seiren').where, /Lyceria/); assert.match(N('ka_raiden').where, /Saltby/); assert.equal(D.npcs.npcs.filter(n => n.id === 'kuri_seiren').length, 1);
  const tem = N('tem_ogi').stages.find(s => s.atQuest?.[0] === 'shadows_southern_crown').lines.flat().join(' '); assert.match(tem, /member of the Kunai Guild/); assert.match(tem, /Queen Mari/); assert.match(tem, /Prince Henri/); assert.match(tem, /Shadow Mantis/); assert.ok(!/Kage Kamakiri|Veiled/.test(JSON.stringify(D.quests)));
  for (const id of ['sakura_kikka', 'miyuki_neko', 'emi_ferncrest', 'tsuki_nightveil']) assert.ok(N(id).stages.some(s => s.atQuest?.[0] === 'shadows_southern_crown'), id);
  assert.ok(N('emi_ferncrest').stages.find(s => s.atQuest?.[0] === 'shadows_southern_crown').if.includes('moriOccupied'), 'Emi is the way in while Mori is occupied');
  for (let i = 1; i <= 3; i++) assert.ok(D.platinum.signs.find(s => s.id === 'sign_south_recon_' + i)); }
// Kagemori: a board that changes, drills and a briefing room open to the network, and returning conversations
{ const b = D.platinum.signs.find(s => s.id === 'sign_kage_board'); assert.ok(b.altFlag === 'kunaiSouthNet' && b.altLines.length); for (const id of ['sign_kage_dummy', 'sign_kage_prep']) assert.equal(D.platinum.signs.find(s => s.id === id).needFlag, 'kunaiSouthNet');
  const S = fresh(); const d = D.platinum.signs.find(s => s.id === 'sign_kage_dummy'); assert.ok(G.riftTrain(d).ok && !G.riftTrain(d).ok); S.hp = 1; assert.ok(G.riftTrain(D.platinum.signs.find(s => s.id === 'sign_kage_prep')).ok && S.hp === S.maxHp);
  for (const [npc, flag] of [['tsu_yakushi', 'kunaiSouthNet'], ['tsu_yakushi', 'curtainKnown'], ['tsu_yakushi', 'moriLiberated'], ['kuri_seiren', 'kunaiSouthNet'], ['ka_raiden', 'kunaiSouthNet']]) assert.ok(N(npc).stages.some(s => (s.if || []).includes(flag) && (s.unless || []).length), npc + ' returns after ' + flag); }
// nothing here starts a war, a coronation or the later Shadow Mantis releases
{ const S = fresh(); for (const f of ['coronation', 'southernUltimatum']) assert.ok(!S.flags[f]); assert.ok(!D.followers.followers.some(f => /hiyori|akito/.test(f.id)), 'the Mantis commanders are not recruitable yet'); }
console.log('Silver Moon tests passed: six companions with trials, routines and pairs; the Kunai southern network, Tem\'s warning and the Kagemori board, drills and returning talks.');
