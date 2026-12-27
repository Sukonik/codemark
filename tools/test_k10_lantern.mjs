// v0.46.20 Case II, The Lantern at Midnight: night-only clues, the courier chase and its failure path, new night creatures, quest persistence, and Ray's run of cases.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as G from '../js/state.js';
const rd = f => JSON.parse(fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8'));
G.setData(Object.fromEntries(fs.readdirSync(new URL('../data/', import.meta.url)).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5)).map(f => [f === 'businesses' ? 'biz' : f, rd('data/' + f + '.json')])));
globalThis.localStorage = { setItem() {}, getItem() { return null; } };
const fresh = () => { G.setState(G.newState('T', 'H', { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] })); return G.S; };
const D = G.D, W = D.world, N = id => D.npcs.npcs.find(n => n.id === id), SG = id => D.platinum.signs.find(s => s.id === id);
const talk = id => { const n = N(id), st = G.npcStage(n); if (st) { G.applyStage(st, n); return st; } return null; };
const q = G.quest('lantern_midnight');
// ---- Ray gives a run of cases: Case I first, Case II once it is closed
{ const S = fresh(); S.discovered.push('coralhearth'); G.syncQuestChains(); assert.equal(N('ray_mercer').quest, 'missing_ferry'); assert.ok(!G.questAvailable(q), 'Case II waits for Case I');
  S.quests.missing_ferry = { step: 7, done: true }; S.flags.caseFerryDone = true; G.syncQuestChains(); assert.equal(N('ray_mercer').quest, 'lantern_midnight'); assert.ok(G.questAvailable(q) && G.npcQuestAction(N('ray_mercer'))); }
// ---- the investigation, step by step, with night and a pursuit that fails
function play(caught, save) {
  const S = fresh(); S.flags.caseFerryDone = true; S.quests.missing_ferry = { step: 7, done: true }; G.syncQuestChains(); G.acceptQuest(q); assert.equal(S.quests[q.id].step, 1);
  assert.ok(!G.npcStage(N('asa_vatwright')), 'Asa has nothing yet'); assert.ok(talk('lio_marshby')); assert.equal(S.quests[q.id].step, 2); assert.ok(talk('asa_vatwright')); assert.equal(S.quests[q.id].step, 3);
  // the lanterns burn only at night, one after the other
  const lan = [1, 2, 3, 4].map(i => SG('sign_lantern_' + i)); assert.ok(lan.every(s => s.night && s.dayText && s.needText)); assert.deepEqual(lan.map(s => s.needFlag), ['lanternAsa', 'lantern1', 'lantern2', 'lantern3']); assert.deepEqual(lan.map(s => s.setFlag), ['lantern1', 'lantern2', 'lantern3', 'lanternTrailEnd']);
  S.time.min = 12 * 60; assert.ok(!G.isNight(), 'noon is not night'); S.time.min = 22 * 60; assert.ok(G.isNight(), 'ten at night is night');
  if (save) { const again = G.fromPacket(JSON.parse(JSON.stringify(G.toPacket()))); G.setState(again); assert.equal(G.S.quests[q.id].step, 3, 'the case is kept in a save'); assert.ok(G.S.flags.lanternLio && G.S.flags.lanternAsa, 'the clues are kept'); }
  const S2 = G.S; for (const s of lan) { S2.flags[s.setFlag] = true; G.questWaitCheck(); } assert.equal(S2.quests[q.id].step, 4);
  // the courier now appears at night near the tower, and only until they are caught
  const sp = W.spawns.find(s => s.enemy === 'unknown_courier'); assert.deepEqual([sp.needFlag, sp.unlessFlag], ['lanternTrailEnd', 'courierCaught']); assert.ok(G.inHours(22, sp.hours) && !G.inHours(12, sp.hours));
  if (caught) { const ok = G.enemyDef('unknown_courier').onKill; for (const f of ok.flags) S2.flags[f] = true; for (const [k, n] of Object.entries(ok.give)) G.give(k, n); G.questWaitCheck(); assert.equal(S2.inv.courier_pouch, 1); }
  else assert.ok(!S2.flags.courierCaught, 'the courier got away');
  // the tower: door, hidden latch, hatch with the letter (needs each flag in turn)
  const T = ['sign_tower_door', 'sign_tower_stones', 'sign_tower_hatch'].map(SG); assert.deepEqual(T.map(s => s.needFlag), ['lanternTrailEnd', 'towerFound', 'towerHidden']); assert.deepEqual(T[2].give, { encrypted_letter: 1 });
  for (const s of T) { S2.flags[s.setFlag] = true; for (const [k, n] of Object.entries(s.give || {})) G.give(k, n); G.questWaitCheck(); }
  assert.equal(S2.quests[q.id].step, 7, 'every clue found'); assert.equal(S2.inv.encrypted_letter, 1); const g0 = S2.gold; assert.equal(G.chainAdvance(q), 'done'); assert.equal(S2.gold - g0, 650, 'the case pays 650'); assert.ok(S2.flags.caseLanternDone && S2.flags.southernIntel);
  // the courier bonus only if caught
  const b = G.npcStage(N('ray_mercer')); if (caught) { assert.ok(b && b.gold === 150); G.applyStage(b, N('ray_mercer')); assert.equal(S2.gold - g0, 800); assert.ok(!G.npcStage(N('ray_mercer')), 'paid once'); } else assert.ok(!b, 'no bonus when the courier got away');
}
play(false, true); play(true, false);
// ---- clues and the Cases page data: every clue flag can be set, every suspect exists, every map target is on land
for (const c of q.clues) assert.ok(c.text && c.flag); const setters = new Set([...D.platinum.signs.map(s => s.setFlag), ...D.npcs.npcs.flatMap(n => (n.stages || []).flatMap(s => s.set || [])), 'courierCaught']); for (const c of q.clues) assert.ok(setters.has(c.flag), c.flag + ' can be found');
for (const s of q.suspects) assert.ok(N(s.npc)); for (const m of q.steps.flatMap(s => s.mapTargets || [])) if (m.xy) assert.ok(W.rows[m.xy[1]][m.xy[0]] !== '~'); else assert.ok(N(m.npc));
const isl = W.places.find(p => p.id === 'moonbell'); assert.ok(isl.wildRects.length === 2 && !isl.wild, 'the forest is wild, the island is not'); for (const id of ['sign_lantern_1', 'sign_lantern_2', 'sign_lantern_3', 'sign_lantern_4', 'sign_tower_door', 'sign_tower_stones', 'sign_tower_hatch']) { const s = SG(id); assert.ok(s.x >= isl.rect[0] && s.x <= isl.rect[2] && s.y >= isl.rect[1] && s.y <= isl.rect[3] && W.rows[s.y][s.x] !== '~' && !'H^'.includes(W.rows[s.y][s.x]), id + ' is on Mori Island'); }
const tw = W.buildings.find(b => b.id === 'mori_watchtower'); assert.ok(tw && tw.look === 'tower');
// ---- the night creatures live in Mori's wilds only at night
for (const id of ['moonlight_slime', 'lantern_frog', 'nightwood_wolf']) { const e = G.enemyDef(id); assert.ok(e && e.hp > 0 && e.damage > 0 && !e.jungle, id); assert.ok(D.sprites.mobs[id], id + ' has art'); const sp = W.spawns.filter(s => s.enemy === id); assert.ok(sp.length, id + ' spawns'); for (const s of sp) { assert.ok(G.inHours(23, s.hours) && !G.inHours(12, s.hours), id + ' keeps to the night'); assert.ok(isl.wildRects.some(r => s.rect[0] >= r[0] && s.rect[2] <= r[2] && s.rect[1] >= r[1] && s.rect[3] <= r[3]), id + ' stays in the wilds'); } }
assert.ok(G.enemyDef('unknown_courier').flee.range > 0); assert.ok(fs.readFileSync(new URL('../js/desertart.js', import.meta.url), 'utf8').includes('lantern_frog'), 'the Lantern Frog is drawn');
for (const id of ['moon_gel', 'glow_gland', 'courier_pouch', 'encrypted_letter']) assert.ok(G.item(id), id);
const lines = JSON.stringify(q).split('"'); for (const l of lines) assert.doesNotMatch(l, /[\u2013\u2014]/, 'no dashes');
import('../sprite-studio/versions/v9/engine.js').then(({ normalizeRecipe }) => { for (const id of ['moonlight_slime', 'nightwood_wolf']) { const r = D.sprites.mobs[id].recipe, m = normalizeRecipe(r); assert.equal(m.category, r.category); assert.equal(m.primary, r.primary); }
  console.log('Case II tests passed: Ray\'s run of cases, night lanterns, the courier chase and its failure path, the tower, saves and the night creatures.'); });
