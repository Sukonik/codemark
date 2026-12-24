// v0.40.9.3 Follower Lives: milestones that follow what you do, gifts (plain, epic or super), bedtime stories, chatter, creature warnings, and twelve new adult followers.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as G from '../js/state.js';
const rd = f => JSON.parse(fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8'));
G.setData(Object.fromEntries(fs.readdirSync(new URL('../data/', import.meta.url)).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5)).map(f => [f === 'businesses' ? 'biz' : f, rd('data/' + f + '.json')])));
globalThis.localStorage = { setItem() {}, getItem() { return null; } };
const fresh = () => { G.setState(G.newState('T', 'H', { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] })); G.S.followers.cap = 6; return G.S; };
const F = G.D.followers.followers, N = G.D.npcs.npcs, SP = G.D.sprites.people;
const NEW = ['ysa_dunmere', 'sera_lumeth', 'wren_ivyleaf', 'bree_hollis', 'tor_gale', 'sable_quick', 'tira_vance', 'kes_talonne', 'juni_reyard', 'lutra_brook', 'joss_marlowe', 'odo_fenwick'];
let women = 0; const kinds = new Set();
for (const id of NEW) {
  const f = F.find(x => x.id === id), n = N.find(x => x.id === id), r = SP[id]; assert.ok(f && n && r && n.proposed, id);
  assert.ok(r.age >= 19, id + ' is an adult'); if (['beastfolk'].includes(r.species)) assert.ok(r.age >= 19 && r.age <= 34, id + ' beast-folk age 19 to 34'); if (r.gender === 'female') women++; kinds.add(n.bio.split('.')[0]);
  assert.equal(f.talk.join.length, 8); assert.equal(f.talk.kinship.length, 4); assert.equal(f.talk.romance.length, 6);
  assert.ok(f.life && (f.life.milestones?.length >= 2 || f.life.mobAdvice), id + ' has a life');
  const all = JSON.stringify([f, n]); assert.ok(!/—/.test(all) && !/\bdraft\b/i.test(JSON.stringify(f.talk)), id + ' text');
}
assert.ok(women / NEW.length >= 0.8, 'about 80 percent women');
for (const k of ['Dark elf', 'High elf', 'Wood elf', 'Dog-folk', 'Cat-folk', 'Tiger-folk', 'Avian-folk', 'Fox-folk', 'Mink-folk', 'Human']) assert.ok(kinds.has(k), 'has a ' + k);
// the engine: progress, plans, a gift, a story, chatter and a warning
let S = fresh(); G.joinParty; const meet = id => { S.markbook.met[id] = { first: 1, last: 1, affection: 0, today: 0, todayDay: 0 }; };
for (const id of ['ysa_dunmere', 'wren_ivyleaf', 'sera_lumeth', 'bree_hollis']) { meet(id); assert.ok(G.joinParty(id), id + ' joins: ' + G.recruitWhy(id)); }
assert.equal(G.lifeTasks('ysa_dunmere').length, 3); assert.ok(G.lifeTasks('ysa_dunmere').every(t => !t.done && !t.ready));
let heard = []; G.on((t, i) => { if (t === 'follower-life') heard.push(i); });
S.stats.mined = 28; G.noteGather('mining'); assert.equal(heard.length, 0, 'not yet'); G.noteGather('mining'); assert.equal(heard.length, 1, 'the 30th rock is a milestone'); assert.equal(heard[0].id, 'ysa_dunmere'); assert.ok(heard[0].gift, 'there is a gift');
assert.ok(G.lifeTasks('ysa_dunmere')[0].done, 'plan ticked'); G.noteGather('mining'); assert.equal(heard.length, 1, 'only once');
const tiers = new Set(); for (let i = 0; i < 80; i++) { S = fresh(); meet('sable_quick'); G.joinParty('sable_quick'); S.stats.chopped = 19; heard = []; G.on(() => {}); G.noteGather('woodcutting'); if (heard[0]?.gift?.tier) tiers.add(heard[0].gift.tier); }
assert.ok(tiers.has('ok') && (tiers.has('epic') || tiers.has('super')), 'Sable sometimes makes a dud and sometimes something grand: ' + [...tiers]);
S = fresh(); meet('wren_ivyleaf'); G.joinParty('wren_ivyleaf'); const s1 = G.followerStory(), s2 = G.followerStory(), s3 = G.followerStory(); assert.equal(s1.n, 1); assert.equal(s2.n, 2); assert.equal(s3, null, 'two chapters, then none');
assert.match(s1.chapter.title, /First Spring/); assert.equal(typeof G.followerSleepy(40).line, 'string');
S = fresh(); meet('bree_hollis'); G.joinParty('bree_hollis'); let line = null; for (let i = 0; i < 40 && !line; i++) { S.followers.lives.reactDay = {}; line = G.followerReact('oren'); } assert.ok(line && line.name === 'Bree Hollis', 'chatter');
S = fresh(); meet('sera_lumeth'); G.joinParty('sera_lumeth'); const w = G.followerMobAdvice('troll'); assert.ok(w && /club/.test(w.line)); assert.equal(G.followerMobAdvice('troll'), null, 'warned once');
// a team milestone needs different classes
S = fresh(); heard = []; for (const id of ['tira_vance', 'kes_talonne', 'sera_lumeth', 'joss_marlowe']) { meet(id); G.joinParty(id); }
assert.ok(G.lifeTasks('tira_vance')[0].ready === false, 'no mage yet (a healer is not a mage)'); assert.deepEqual(G.lifeProgress().classes.sort(), ['archer', 'healer', 'swordsman', 'swordsman']);
console.log('Follower Lives tests passed:', NEW.length, 'new followers,', women, 'women.');
