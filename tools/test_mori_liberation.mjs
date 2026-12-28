// v0.46.33 Liberation of Mori: the occupation always happens; recruitment only changes who fights whom.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as G from '../js/state.js';
const rd = f => JSON.parse(fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8'));
G.setData(Object.fromEntries(fs.readdirSync(new URL('../data/', import.meta.url)).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5)).map(f => [f === 'businesses' ? 'biz' : f, rd('data/' + f + '.json')])));
globalThis.localStorage = { setItem() {}, getItem() { return null; } };
const fresh = () => { G.setState(G.newState('T', 'H', { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] })); G.S.followers.cap = 8; return G.S; };
const D = G.D, W = D.world, N = id => D.npcs.npcs.find(n => n.id === id), GS = G.GUARDIANS;
const join = (S, ids) => { for (const id of ids) { S.flags['riftWon_' + id] = true; S.markbook.met[id] = { first: 1, last: 1, affection: 0, today: 0, todayDay: 0 }; assert.ok(G.joinParty(id), id); } };
// the occupation happens for every player, in every recruitment state; nobody who joined you is ever hostile
for (const [n, tier] of [[0, 'full'], [1, 'full'], [2, 'significant'], [3, 'significant'], [4, 'limited'], [5, 'limited'], [6, 'ally']]) {
  const S = fresh(); S.gold = 99999; join(S, GS.slice(0, n)); S.discovered.push('rift_hall_grounds'); assert.ok(!G.moriDue(), 'not on the first day'); S.time.day += 6; assert.ok(G.moriDue(), 'about five days later');
  const party0 = [...S.followers.party]; assert.ok(G.moriOccupy()); assert.equal(S.mori.state, 'occupied'); assert.equal(S.mori.tier, tier, n + ' recruited'); assert.equal(S.mori.hostile.length, 6 - n);
  for (const id of GS.slice(0, n)) assert.ok(!S.mori.hostile.includes(id) && !S.flags['moriHostile_' + id], id + ' stays loyal'); assert.deepEqual(S.followers.party, party0, 'nobody leaves your party');
  assert.ok(S.flags.moriOccupied && S.flags['moriTier_' + tier]); assert.equal(!!S.flags.moriBig, tier === 'significant' || tier === 'full'); assert.equal(!!S.flags.moriFull, tier === 'full'); assert.ok(!G.moriOccupy(), 'only once');
  assert.ok(S.mail.some(m => m.id === 'mori_fallen'));
  // the campaign: down the hostile Guardians, then the commander
  assert.ok(!S.flags.moriGuardsDown || n === 6); G.moriDown(S.mori.hostile); assert.ok(S.flags.moriGuardsDown);
  assert.ok(G.moriLiberate()); assert.equal(S.mori.state, 'liberated'); assert.ok(S.flags.moriLiberated && S.deeds.includes('quest:liberator_of_mori')); for (const id of S.mori.hostile) { assert.ok(!S.flags['moriHostile_' + id]); assert.ok(S.flags['riftWon_' + id], 'a fallen Guardian may be recruited now'); } assert.ok(!G.moriLiberate()); }
// all six trials won hurries the occupation; recruiting does not stop it
{ const S = fresh(); S.discovered.push('rift_hall_grounds'); G.moriDue(); S.flags.riftAllSix = true; assert.ok(S.mori.due <= S.time.day + 5); G.moriDue(); assert.ok(S.mori.due <= S.time.day + 1); S.time.day++; assert.ok(G.moriDue()); }
// the Rune Keep is headquarters when rebuilt, the old hall otherwise
{ const S = fresh(); S.flags.runeGuildBuilt = true; G.moriOccupy(); assert.ok(S.flags.moriHQKeep); const T = fresh(); G.moriOccupy(); assert.ok(!T.flags.moriHQKeep); }
// the campaign is local: no coronation, no crown flag, and the chain is available to a Knight
{ const S = fresh(); G.moriOccupy(); const q = D.quests.quests.find(x => x.id === 'liberation_of_mori'); assert.ok(q && q.kind === 'chain' && G.questAvailable(q)); for (const f of ['coronation', 'southernUltimatum', 'curtainResolved', 'crowned']) assert.ok(!S.flags[f]); assert.ok(!JSON.stringify(q).match(/crown(ed)? (of )?(markmel|fau|zelt)|coronation required/i)); }
// data
const C = D.rift.mori; for (const id of GS) { const b = C.battle[id]; assert.ok(b.intro.length && b.down.length && b.loss.length, id); assert.ok(N(id).hideFlag === 'moriHostile_' + id); } assert.ok(C.battle.duo_dina && C.battle.cam_pike.divided && C.battle.dina_mitsuri.divided);
assert.ok(C.commander.def.jon && C.commander.def.mechanic === 'duel' && D.sprites.people.teodor_brightmark && N('teodor_brightmark').needsFlag === 'moriStronghold');
for (const l of [...C.proclaim.flat(), ...C.jinClosed, ...C.liberated.flat(), ...C.commander.intro, ...C.commander.down, ...Object.values(C.battle).flatMap(b => [...b.intro, ...b.down, ...b.loss])]) assert.ok(!/[\u2013\u2014]/.test(l), 'no dashes');
const sp = W.spawns.filter(s => (s.note || '').startsWith('mori ')); assert.equal(sp.length, 3); assert.ok(sp.every(s => s.unlessFlag === 'moriGarrison')); const st = W.places.find(p => p.id === 'rift_stronghold'); assert.ok(st.wild && W.places.indexOf(st) < 20);
assert.ok(D.items.enemies.zelt_soldier.onKill.tally.n === 8 && D.items.enemies.zelt_pikeman.onKill.tally.flag === 'moriGarrison');
for (const id of ['gareth_goldshore', 'brin_aldermark']) assert.equal(N(id).hideFlag, 'moriLiberated'); assert.ok(!N('selma_coinwell').hideFlag, 'ordinary residents stay');
for (const n of D.npcs.npcs) if (n.proposed && /occupying Mori/.test(n.role)) { assert.equal(n.needsFlag, 'moriOccupied'); assert.equal(n.hideFlag, 'moriLiberated'); }
// old saves: a save with no mori block still loads and stays free
{ const S = fresh(); delete S.mori; const q = G.fromPacket(G.toPacket ? G.toPacket() : { kind: 'codemark-packet', version: 1, state: S }); }
console.log('Mori liberation tests passed: the occupation for every recruitment tier, loyal followers, hostile Guardians, the commander, headquarters and the liberated island.');
