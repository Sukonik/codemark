// v0.23 Voltgard: the city is carved, the gates work, wards and lightning are taught, the rebel code chain runs, old saves in dungeons move south.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as G from '../js/state.js';
const rd = f => JSON.parse(fs.readFileSync(new URL('../data/' + f + '.json', import.meta.url), 'utf8'));
G.setData(Object.fromEntries(fs.readdirSync(new URL('../data/', import.meta.url)).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5)).map(f => [f === 'businesses' ? 'biz' : f, rd(f)])));
globalThis.localStorage = { setItem() {}, getItem() { return null; } };
G.setState(G.newState('T', 'H', { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] }));
const W = G.D.world, S = G.S;
const VG = W.places.find(p => p.id === 'voltgard'); assert.ok(VG, 'voltgard place');
for (const id of ['vg_gatehouse', 'vg_mill', 'vg_wardhall', 'vg_lampworks', 'vg_kitchen', 'vg_wands', 'vg_numberdoor']) assert.ok(W.buildings.find(b => b.id === id), id);
for (const id of ['vg_lampworks', 'vg_kitchen']) assert.ok(G.D.biz.shops[id].sells.length, id + ' sells');
const gate = id => W.gates.find(g => g.id === id); assert.equal(gate('voltgard_gate').flag, 'voltgardOpen'); assert.equal(gate('rebel_gate').flag, 'rebelCode');
const ids = ['ilse_werner', 'bastian_krol', 'ingrid_falk', 'magda_voss', 'mila_ehlert', 'greta_ehlert', 'lukas_ehlert', 'henrik_ehlert', 'anja_ehlert', 'mira_tal', 'odo_brisk', 'lio_fenwick', 'vera_lindt', 'saskia_kessler'];
const npc = id => G.D.npcs.npcs.find(n => n.id === id);
for (const id of ids) { const n = npc(id); assert.ok(n && !n.proposed, id + ' is a registry character'); assert.ok(G.D.sprites.people[id], id + ' has a recipe'); const t = W.rows[n.y][n.x]; assert.ok('.,P'.includes(t), id + ' stands on open ground, not road: ' + t); }
// the stage chain: warden, then Anja, then Mira
const stage = id => G.npcStage(npc(id));
assert.equal(stage('ilse_werner'), undefined, 'a fresh hero is not passed');
S.stats ||= {}; S.stats.kills = {};
S.stats.kills = { slime: 10 }; assert.ok(stage('ilse_werner'), 'ten kills pass the ward check'); S.stats.kills = {};
assert.equal(stage('mira_tal'), undefined); assert.equal(stage('magda_voss'), undefined);
S.flags.voltgardOpen = true;
let st = stage('magda_voss'); assert.equal(st.spell, 'red.stormcircuit'); G.applyStage(st, npc('magda_voss')); assert.ok(S.magic.known.includes('red.stormcircuit') || S.magic.entries.includes('red.stormcircuit'));
st = stage('mila_ehlert'); assert.equal(st.spell, 'white.citylattice');
S.flags.rebelHint = true; st = stage('mira_tal'); G.applyStage(st, npc('mira_tal')); assert.equal(S.flags.rebelCode, true);
// spells exist and are real
for (const id of ['red.stormcircuit', 'white.citylattice']) assert.ok(G.D.magic.spells.find(s => s.id === id), id);
// old saves saved inside a dungeon (rows 442+) move with the dungeons
const old = JSON.parse(JSON.stringify(S)); old.rev = 12; old.pos = { x: 15 * 32, y: 463 * 32 }; assert.equal(G.migrate(old).pos.y, 531 * 32);
const on = JSON.parse(JSON.stringify(S)); on.rev = 12; on.pos = { x: 15 * 32, y: 300 * 32 }; assert.equal(G.migrate(on).pos.y, 300 * 32);
// v0.23.1: the Velvet Door, the inn, the manor and three missions
assert.equal(gate('velvet_gate').flag, 'kesslerInvite'); assert.ok(G.D.staff.shops.includes('vg_inn') && G.D.biz.shops.vg_inn.rooms.length);
assert.ok(G.D.land.plots.find(p => p.id === 'vg_kessler_manor' && p.seller === 'Viktor Kessler'), 'manor plot'); assert.ok(G.blueprintsFor?.length !== 0);
const run = (qid, steps) => { S.quests[qid] = { step: 1, done: false }; G.questWaitCheck(); return S.quests[qid]; };
S.flags.voltgardOpen = true; run('bright_ledger'); assert.equal(S.quests.bright_ledger.step, 1);
let s1 = stage('lio_fenwick'); assert.deepEqual(s1.atQuest, ['bright_ledger', 1]); G.applyStage(s1, npc('lio_fenwick')); G.questWaitCheck(); assert.equal(S.quests.bright_ledger.step, 2, 'clue moves the ledger on');
S.flags.gridTaught = true; let sm = stage('mila_ehlert'); assert.ok(sm && sm.set.includes('ledgerReported'), 'Mila can take the tag'); const ss = stage('saskia_kessler'); assert.ok(ss && ss.set.includes('ledgerHidden'), 'or Saskia does');
G.applyStage(ss, npc('saskia_kessler')); G.questWaitCheck(); assert.equal(S.quests.bright_ledger.step, 3); assert.equal(stage('mila_ehlert')?.set?.includes('ledgerReported') || false, false, 'the choice is exclusive');
G.completeQuest(G.quest('bright_ledger')); assert.ok(S.flags.ledgerDone);
run('second_lamp'); assert.equal(stage('lio_fenwick'), undefined, 'no ore, no lamp'); G.give('ore', 10); G.give('gel', 5); s1 = stage('lio_fenwick'); G.applyStage(s1, npc('lio_fenwick')); assert.equal(S.inv.ore || 0, 0); G.questWaitCheck(); assert.equal(S.quests.second_lamp.step, 2);
S.flags.kesslerInvite = true; run('velvet_dinner'); assert.equal(stage('helga_kessler'), undefined, 'no wine, no card'); G.give('wine', 1); G.applyStage(stage('helga_kessler'), npc('helga_kessler')); G.questWaitCheck(); assert.equal(S.quests.velvet_dinner.step, 2);
G.completeQuest(G.quest('velvet_dinner')); assert.ok(S.flags.velvetMember);
// v0.23.2: the main Spark Wands hall, the quiet corners and three more missions
assert.equal(W.buildings.find(b => b.id === 'vg_wands').guild, 'sparkwands'); for (const id of ['vg_workshop', 'vg_puppets', 'vg_glowink']) assert.ok(W.buildings.find(b => b.id === id), id);
for (const id of ['konrad_ehlert', 'ermengarde_pike', 'caspar_wynn', 'lin_sato']) { const n = npc(id); assert.ok(n && !n.proposed && G.D.sprites.people[id], id); }
run('jons_relic'); const k1 = stage('konrad_ehlert'); assert.deepEqual(k1.atQuest, ['jons_relic', 1]); G.applyStage(k1, npc('konrad_ehlert')); G.questWaitCheck(); assert.equal(S.quests.jons_relic.step, 2); G.completeQuest(G.quest('jons_relic')); assert.ok(S.flags.jonStory); assert.ok(stage('konrad_ehlert').set.includes('relicShown'));
run('street_sanctuary'); assert.equal(stage('greta_ehlert'), undefined, 'no salt, no ward'); G.give('sea_salt', 5); G.applyStage(stage('greta_ehlert'), npc('greta_ehlert')); G.questWaitCheck(); assert.equal(S.quests.street_sanctuary.step, 2);
run('puppet_strings'); G.applyStage(stage('lin_sato'), npc('lin_sato')); G.questWaitCheck(); assert.equal(S.quests.puppet_strings.step, 2);
// v0.23.4: Voltgard followers and the Spark Wands main hall
for (const [id, role] of [['bastian_krol', 'combat'], ['magda_voss', 'combat'], ['ilse_werner', 'medic'], ['ingrid_falk', 'advice']]) {
  const f = G.followerDef(id); assert.ok(f, id + ' is a follower'); assert.equal(f.role, role); assert.ok(!f.guild, id + ' is not locked behind a guild'); assert.ok(!f.quest, id + ' is not locked behind a quest');
  assert.equal(f.talk.join.length, 8); assert.equal(f.talk.kinship.length, 4); assert.equal(f.talk.romance.length, 6); assert.ok(npc(id), id + ' is a person in the world');
}
assert.ok(G.followerDef('vera_lindt').guildNudge.includes('Voltgard')); assert.ok(G.D.guilds.guilds.find(g => g.id === 'sparkwands').board.length >= 5);
// v0.23.5: wand duels, the Skyframe, the rebel and Lightguard storylines, Jon's legend and the Techno Bard Guild
G.setState(G.newState('T2', 'H', { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] })); const S2 = G.S; S2.flags.voltgardOpen = true;
assert.equal(G.duelReady('vera'), false, 'guild members only'); S2.guilds.sparkwands = { joined: 1 }; assert.equal(G.duelReady('vera'), true);
const g1 = S2.gold; assert.equal(G.duelOutcome('vera', false), 0); assert.equal(S2.gold, g1); assert.equal(G.duelReady('vera'), false, 'a day between duels'); S2.time.day++; assert.ok(G.duelReady('vera'));
const first = G.duelOutcome('vera', true); assert.equal(first, G.D.jon.duels.vera.gold.first); S2.time.day++; assert.equal(G.duelOutcome('vera', true), G.D.jon.duels.vera.gold.again); assert.ok(S2.flags.duel_vera);
const run2 = qid => { S2.quests[qid] = { step: 1, done: false }; G.questWaitCheck(); };
const stage2 = id => G.npcStage(npc(id));
run2('skyframe'); assert.equal(stage2('lukas_ehlert'), undefined); S2.inv.plank = 6; S2.inv.ore = 6; S2.inv.gel = 4; G.applyStage(stage2('lukas_ehlert'), npc('lukas_ehlert')); G.questWaitCheck(); assert.equal(S2.quests.skyframe.step, 2); G.completeQuest(G.quest('skyframe')); assert.ok(S2.flags.skyframe);
assert.ok(G.questAvailable(G.quest('rebel_signal')) === false && G.questAvailable(G.quest('lightguard_sweep')) === false, 'the two storylines wait for the side you pick');
S2.flags.rebelSide = true; assert.ok(G.questAvailable(G.quest('rebel_signal')) && !G.questAvailable(G.quest('lightguard_sweep')));
run2('rebel_signal'); G.applyStage(stage2('mira_tal'), npc('mira_tal')); G.questWaitCheck(); assert.equal(S2.quests.rebel_signal.step, 2); S2.flags.rebelHint = true; G.applyStage(stage2('anja_ehlert'), npc('anja_ehlert')); G.questWaitCheck(); assert.equal(S2.quests.rebel_signal.step, 3); G.completeQuest(G.quest('rebel_signal')); assert.ok(S2.flags.rebelJoined);
S2.flags.orderSide = true; run2('lightguard_sweep'); G.applyStage(stage2('ingrid_falk'), npc('ingrid_falk')); G.questWaitCheck(); assert.equal(S2.quests.lightguard_sweep.step, 2); G.applyStage(stage2('ilse_werner'), npc('ilse_werner')); G.questWaitCheck(); assert.equal(S2.quests.lightguard_sweep.step, 3); G.completeQuest(G.quest('lightguard_sweep')); assert.ok(S2.flags.orderJoined);
// Jon's legend: some tales only after you have met him
const L = G.D.jon.legend.entries; assert.ok(L.length >= 4 && L.filter(e => e.flag).length >= 2 && G.D.biz.shops.vg_inn.legends === 'voltgard'); assert.ok(!JSON.stringify(G.D.jon).includes('\u2014'));
// the Techno Bard Guild: two proposed bard mages with their own songs
for (const id of ['juno_vance', 'kez_alder']) { assert.ok(npc(id).proposed && G.bardDef(id) && G.D.bards.talk[id].lines.length >= 3 && G.D.sprites.people[id], id); }
assert.ok(W.buildings.find(b => b.id === 'vg_techno')); assert.ok(G.D.bards.songs.some(s => s.id === 'neon_drive') && G.D.bards.songs.some(s => s.id === 'trance_tonic'));
console.log('voltgard ok');
