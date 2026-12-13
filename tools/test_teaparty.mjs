// v0.36.6 The Tea Party Guild (Kingdom 6, outer border): Merienda Green, seven recruitable members, one fair duel each.
// Run: node tools/test_teaparty.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as G from '../js/state.js';
import { newBoss, bossStep } from '../js/boss.js';
const rd = f => JSON.parse(fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8'));
G.setData(Object.fromEntries(fs.readdirSync(new URL('../data/', import.meta.url)).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5)).map(f => [f === 'businesses' ? 'biz' : f, rd('data/' + f + '.json')])));
globalThis.localStorage = { setItem() {}, getItem() { return null; } };
const W = rd('data/world.json'), N = rd('data/npcs.json').npcs, F = rd('data/followers.json').followers, J = rd('data/jon.json').duels, WP = rd('data/weapons.json').weapons, biz = rd('data/businesses.json'), items = new Set(rd('data/items.json').items.map(i => i.id)), wm = rd('data/worldmap.json'), land = rd('data/land.json'), SP = rd('data/sprites.json').people;
const IDS = ['shir', 'nao', 'aka', 'mari', 'will', 'kana', 'misa'], NPC = { shir: 'shir_mabini', nao: 'nao_tolentino', aka: 'aka_sinag', mari: 'mari_lualhati', will: 'will_mercado', kana: 'kana_dizon', misa: 'misa_lakandula' };
// ---- the town ----
const pl = W.places.find(p => p.id === 'merienda'); assert.ok(pl && !pl.wild && pl.name === 'Merienda Green');
const B = W.buildings.filter(b => b.id.startsWith('tp_')); assert.equal(B.length, 8, 'eight buildings');
for (const b of B) { assert.ok(b.door[0] >= pl.rect[0] && b.door[0] <= pl.rect[2] && b.door[1] >= pl.rect[1] && b.door[1] <= pl.rect[3], b.id + ' in the town'); assert.equal(W.rows[b.door[1]][b.door[0]], ':', b.id + ' door on road'); }
assert.ok(pl.rect[3] < W.places.find(p => p.id === 'lumot').rect[1] + 6, 'sits just north of Lumot');
const SOLID = new Set('^~TRQHJVAYGKb'), tc = Object.keys(W.treeChars), ok = (x, y) => { const c = W.rows[y]?.[x]; return c && !SOLID.has(c) && !tc.includes(c); };
const seen = new Set([325 * W.width + 815]), q = [[815, 325]];
while (q.length) { const [x, y] = q.pop(); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, ny = y + dy, k = ny * W.width + nx; if (seen.has(k) || !ok(nx, ny)) continue; seen.add(k); q.push([nx, ny]); } }
for (const b of B) assert.ok(seen.has(b.door[1] * W.width + b.door[0]), b.id + ' door reachable on foot from Lumot');
for (const id of IDS) { const n = N.find(x => x.id === NPC[id]); assert.ok(n && n.proposed && n.lines.length >= 3 && n.x >= pl.rect[0] && n.x <= pl.rect[2] && n.y >= pl.rect[1] && n.y <= pl.rect[3], id + ' on the Green'); assert.ok(SP[NPC[id]], id + ' sprite'); assert.ok(W.rows[n.y][n.x] !== ':', id + ' not on a road'); }
// ---- the seven: distinct, original, no dashes ----
assert.equal(new Set(IDS.map(i => JSON.stringify(J[i].def.duel))).size, 7, 'seven different duel gimmicks');
assert.equal(new Set(IDS.map(i => JSON.stringify(F.find(f => f.id === NPC[i]).power))).size, 7, 'seven different follower powers');
assert.equal(new Set(IDS.map(i => JSON.stringify(J[i].def.paper))).size, 7, 'seven different outfits');
for (const id of IDS) {
  const f = F.find(x => x.id === NPC[id]), d = J[id], w = WP.find(x => x.id === f.weapon);
  assert.ok(f && f.role === 'combat' && f.duel === id && !f.quest && !f.guild, id + ' follower: a duel, never a quest'); assert.ok(w && w.unique && w.tier === 'super' && w.source.kind === 'follower', id + ' signature weapon');
  assert.equal(f.talk.join.length, 8); assert.equal(f.talk.kinship.length, 4); assert.equal(f.talk.romance.length, 6); assert.ok(f.talk.later.any.length >= 2 && f.talk.later.kinship.length && f.talk.later.romance.length);
  assert.ok(['ping', 'bulwark', 'dash', 'pulse', 'tea', 'flourish', 'encore'].includes(f.power.kind), id + ' power');
  assert.ok(d && d.npc === NPC[id] && d.def.mechanic === 'duel' && d.def.duelId === id && d.def.paper && d.gimmick && d.def.hp >= 250 && d.gold.first > d.gold.again, id + ' duel');
  for (const k of ['ask', 'yes', 'no', 'start', 'win', 'winFirst', 'loss', 'flee', 'busy', 'logWin', 'logLoss']) assert.ok(d[k], id + ' ' + k);
  assert.ok(d.def.duel.ai.open && d.def.duel.ai.enrage, id + ' named gimmick calls');
  assert.doesNotMatch(JSON.stringify([f, d, w, N.find(x => x.id === NPC[id])]), /[–—]/, id + ' no dashes'); assert.doesNotMatch(JSON.stringify([d, f]), /Log Horizon|Shiroe|Naotsugu|Akatsuki|Marielle|Massachusetts|Kanami|Takayama/i, 'original names and lines');
}
// ---- the gate: a duel, not a quest and not gold ----
const crest = { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] };
G.setState(G.newState('T', 'H', crest)); const S = G.S; for (const id of Object.values(NPC)) G.meet(id);
assert.match(G.recruitWhy(NPC.shir), /duel/i, 'cannot join before the duel');
assert.ok(G.duelReady('shir'), 'the duel is open');
const g0 = S.gold; const gain = G.duelOutcome('shir', true); assert.equal(gain, 260); assert.equal(S.gold, g0 + 260); assert.ok(S.flags.duel_shir);
assert.ok(S.log.some(l => /Merienda Green against Shir/.test(l.text || l)), 'the log says so');
assert.equal(G.recruitWhy(NPC.shir), '', 'joins after the duel'); assert.ok(G.joinParty(NPC.shir) && G.partyIds().includes(NPC.shir));
assert.ok(!G.duelReady('shir'), 'a day between rematches');
assert.ok(G.recruitWhy(NPC.nao), 'the others still wait for their own duel');
const w = G.followerWeapon(NPC.shir); assert.equal(w.id, 'tp_margin_wand');
// ---- v0.36.7 the Roll of Seven, the rank board and the deeds ----
const T = G.teaParty(); assert.ok(T && T.ranks.length === 8 && T.ranks[7].wins === 7 && T.keepers.includes('sol_arceo'));
assert.doesNotMatch(JSON.stringify(T), /[\u2013\u2014]/, 'no dashes in the board');
assert.equal(G.teaMembers().length, 7); assert.equal(G.teaWins(), 1); assert.equal(G.teaRank(), 1);
assert.equal(G.teaStatus('shir'), 'party'); assert.equal(G.teaStatus('nao'), 'met');
assert.ok(G.S.deeds.includes('tea:first'), 'first duel earns A Seat at the Table'); assert.ok(!G.S.deeds.includes('tea:four'));
assert.ok(G.teaClaimable(1) && !G.teaClaimable(2) && !G.teaClaimable(0)); const g1 = G.S.gold; assert.equal(G.teaClaim(1).name, 'Guest of the Table'); assert.equal(G.S.gold, g1 + 100); assert.ok(!G.teaClaimable(1), 'claimed once'); assert.equal(G.teaClaim(1), null);
for (const id of ['nao', 'aka', 'mari']) G.duelOutcome(id, true);
assert.equal(G.teaRank(), 4); assert.ok(G.S.deeds.includes('tea:four')); assert.ok(!G.S.deeds.includes('combat:tea_party'));
for (const id of ['will', 'kana', 'misa']) G.duelOutcome(id, true);
assert.equal(G.teaRank(), 7); assert.ok(G.S.deeds.includes('combat:tea_party'), 'Tea for Seven'); assert.ok(G.teaClaimable(7)); G.teaClaim(7);
assert.equal(G.teaStatus('misa'), 'won');
// ---- the new duel rules: Aka and Misa throw their fans without being enraged ----
for (const id of ['aka', 'misa']) { const def = J[id].def, st = newBoss(def, 0); let storms = 0; for (let t = 0; t < 20000 && storms === 0; t += 100) { const r = bossStep(def, st, { dist: 150, ux: 1, uy: 0 }, t); storms += r.acts.filter(a => a.t === 'storm').length; } assert.ok(storms > 0 && !st.enraged, id + ' storm before the rage'); }
{ const def = J.shir.def, st = newBoss(def, 0); let solar = 0; for (let t = 0; t < 12000; t += 100) solar += bossStep(def, st, { dist: 200, ux: 1, uy: 0 }, t).acts.filter(a => a.t === 'solar').length; assert.ok(solar >= 1, 'Shir telegraphs beams'); }
// ---- shops, housing, map ----
for (const s of ['tp_inn', 'tp_teahouse', 'tp_loft', 'tp_spring', 'tp_market']) { const sh = biz.shops[s]; assert.ok(sh && sh.proposed, s); for (const g of sh.sells) assert.ok(Object.keys(g.give).every(i => items.has(i)), s + ' sells known items'); for (const b of sh.buys) assert.ok(items.has(b), s + ' buys ' + b); }
assert.equal(land.plots.filter(p => p.place === 'merienda').length, 2); assert.ok(land.blueprints.find(b => b.id === 'kubo_house').places.includes('merienda'));
assert.ok(wm.markers.some(m => m.id === 'merienda')); assert.ok(!JSON.stringify(wm).match(/Third Sea|Nanhai|Kingdom 8/));
assert.ok(wm.plan.zones.find(z => z.id === 'k6').rect[1] <= pl.rect[1], 'Kingdom 6 reaches the town'); assert.ok(wm.plan.zones.find(z => z.id === 'k7').rect[3] < pl.rect[1], 'Kingdom 7 stays north of it');
console.log('Tea Party Guild tests passed.');
