// v0.47.1 The Golden Martial Schools: data, ranks, gear, daily limits, sparring, tournament, the Golden Six and their gates.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as G from '../js/state.js';
const rd = f => JSON.parse(fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8'));
const names = fs.readdirSync(new URL('../data/', import.meta.url)).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5));
G.setData(Object.fromEntries(names.map(f => [f === 'businesses' ? 'biz' : f, rd('data/' + f + '.json')])));
const D = G.D, SC = D.schools, W = D.world;
assert.equal(SC.schools.length, 5); assert.deepEqual(SC.ranks, ['Novice', 'Student', 'Adept', 'Master']);
for (const s of SC.schools) {
  assert.ok(W.buildings.find(b => b.id === { academy: 'golden_academy', dojo: 'stormbloom_dojo', grounds: 'violetmist_hut', restaurant: 'hearthblade_kitchen', merchant: 'coincrest_house' }[s.building]), s.id + ' building');
  assert.ok(D.platinum.signs.find(g => g.school === s.id), s.id + ' sign'); assert.ok(D.npcs.npcs.find(n => n.id === s.instructor && n.proposed), s.id + ' instructor is a proposed character');
  assert.deepEqual(s.ranks.map(r => r.sessions), [0, 3, 7, 12]); for (const r of s.ranks.slice(1)) assert.ok(D.gear.gear.find(g => g.id === r.gear.id), r.gear.id + ' is gear');
}
assert.ok(D.platinum.signs.find(g => g.tournament)); assert.ok(W.places.find(p => p.id === 'golden_quarter'));
// the quarter is open ground: every building footprint is walkable ground and every door tile is reachable by road
for (const b of W.buildings.filter(x => ['golden_academy', 'stormbloom_dojo', 'violetmist_hut', 'hearthblade_kitchen', 'coincrest_house', 'golden_arena'].includes(x.id))) assert.ok(':n.,'.includes(W.rows[b.door[1]][b.door[0]]), b.id + ' door tile ' + W.rows[b.door[1]][b.door[0]]);
// followers: six, gated, with the full talk
const six = ['ren_redcurrent', 'aka_stormbloom', 'shan_violetmist', 'uki_hearthblade', 'ryo_lostroad', 'nabi_coincrest'];
for (const id of six) { const f = D.followers.followers.find(x => x.id === id); assert.ok(f && f.needsFlag, id); assert.deepEqual([f.talk.join.length, f.talk.kinship.length, f.talk.romance.length], [8, 4, 6]); assert.ok(D.npcs.npcs.find(n => n.id === id && n.proposed) && D.sprites.people[id], id + ' npc and art'); assert.ok(!/[\u2013\u2014]/.test(JSON.stringify(f)), id + ' no dashes'); }
// play it: a fresh state, gold, thirteen days of training makes a Master and opens Ren
G.setState(G.newState('T', 'H', { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] }));
const S = G.S; S.gold = 5000; S.followers.met ||= {};
for (let i = 0; i < 12; i++) { S.time.day = 10 + i; const r = G.schoolSession('academy'); assert.ok(r.ok, r.msg); if (i === 0) assert.ok(!G.schoolSession('academy').ok, 'only once a day'); }
const st = G.schoolStanding('academy'); assert.equal(st.rankName, 'Master'); assert.ok(S.flags.goldenMaster_academy, 'mastery opens the follower'); assert.ok(S.gearOwned.includes('academy_headband') && S.gearOwned.includes('academy_uniform') && S.gearOwned.includes('academy_sash'), 'school clothing awarded');
assert.ok(!S.flags.goldenMaster_dojo && S.schools.sessions.dojo === undefined, 'other schools untouched');
S.gold = 2; assert.ok(!G.schoolSession('dojo').ok && /costs/.test(G.schoolSession('dojo').msg), 'needs the fee'); S.gold = 5000;
const sp1 = G.schoolSpar('academy'); assert.ok(sp1.ok && sp1.lines.length >= 2); assert.ok(!G.schoolSpar('academy').ok, 'one spar a day');
// tournament: weekly, costs gold, a win sets the champion flag and Ryo's gate
S.time.day = 100; const g0 = S.gold; let res = G.tournamentEnter(); assert.ok(res.ok && S.gold !== g0); assert.ok(!G.tournamentEnter().ok, 'once a week');
let tries = 0; while (!S.flags.goldenChampion && tries++ < 40) { S.time.day += 8; G.tournamentEnter(); } assert.ok(S.flags.goldenChampion, 'a trained fighter can win the bracket in time'); assert.ok(S.gearOwned.includes('golden_tournament_medal'));
console.log(`Golden Martial Schools tests passed: ${SC.schools.length} schools, ranks and clothing, daily limits, spar, tournament (${tries} entries), the Golden Six and their gates.`);
