// v0.43.1.1 the Bleach six and a human Cleo Petra: six more followers with different ranged attacks, all in early towns.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as G from '../js/state.js';
const rd = f => JSON.parse(fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8'));
G.setData(Object.fromEntries(fs.readdirSync(new URL('../data/', import.meta.url)).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5)).map(f => [f === 'businesses' ? 'biz' : f, rd('data/' + f + '.json')])));
globalThis.localStorage = { setItem() {}, getItem() { return null; } };
const fresh = () => { G.setState(G.newState('T', 'H', { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] })); G.S.followers.cap = 6; return G.S; };
const D = G.D, N = id => D.npcs.npcs.find(n => n.id === id), F = id => D.followers.followers.find(f => f.id === id), P = D.sprites.people;
const IDS = ['ichi_saki', 'yoru_hoina', 'rangi_moto', 'ori_ino', 'rei_jaba', 'toshi_gaya'], W = D.world, N0 = W.north.rows.length, rows = [...W.north.rows, ...W.rows], t = (x, y) => rows[y + N0][x];
const shots = new Set(), profiles = new Set();
for (const id of IDS) {
  const n = N(id), f = F(id), r = P[id]; assert.ok(n && f && r, id); assert.ok(n.proposed && r.age >= 19 && r.species === 'human', id + ' proposed adult'); assert.ok('.,n%'.includes(t(n.x, n.y)), id + ' on open ground');
  const w = G.weaponDef(f.weapon); assert.ok(w && w.ranged && w.tier === 'super' && w.family, id + ' has a unique ranged attack: ' + f.weapon); shots.add(w.shot); profiles.add(`${f.hit}/${f.everyMs}`);
  assert.ok(f.perk && f.perkText && f.talk.join.length === 8 && f.talk.romance.length === 6 && f.life.milestones.length, id + ' perk, voice and life'); assert.ok(r.outfit === 'custom' && r.costume.col, id + ' own V9 outfit'); assert.ok(!/\u2014/.test(JSON.stringify([n, f, w])), id + ' no em dashes');
  if (r.gender === 'male') assert.ok(!['long', 'ponytail', 'braid'].includes(r.hairstyle) && r.face !== 'soft', id + ' masculine');
  assert.ok(!/Ichigo|Kurosaki|Yoruichi|Shihoin|Rangiku|Matsumoto|Orihime|Inoue|Renji|Abarai|Toshiro|Hitsugaya|Bleach/i.test(JSON.stringify([n, f, r, w])), id + ' inspiration names stay in docs');
}
assert.ok(shots.size >= 5, 'the attacks vary in shot type: ' + [...shots]); assert.ok(profiles.size === 6, 'and in speed and strength');
assert.equal(P.ichi_saki.hair, '#f08a30'); assert.equal(P.yoru_hoina.skin, '#6a4430'); assert.equal(P.yoru_hoina.hair, '#7a4ab0'); assert.equal(P.rangi_moto.hairstyle, 'waves'); assert.equal(P.ori_ino.hairstyle, 'long'); assert.equal(P.rei_jaba.hair, '#c02a2a'); assert.equal(P.toshi_gaya.hair, '#e8f0f8'); assert.equal(P.toshi_gaya.iris, '#3ac8c8');
assert.ok(F('ori_ino').heal && F('ori_ino').heal.amount >= 3, 'Ori heals'); assert.ok(F('rangi_moto').bomb && F('toshi_gaya').bomb && F('rangi_moto').bomb.radius !== F('toshi_gaya').bomb.radius, 'Rangi and Toshi have different area attacks');
assert.match(N('ichi_saki').where, /Sam's Weapons/); assert.match(N('toshi_gaya').where, /Climbers/);
// Cleo is a tanned human now
assert.equal(P.cleo_petra.species, 'human'); assert.ok(!P.cleo_petra.fur && !P.cleo_petra.dogHair, 'no dog fur'); assert.equal(P.cleo_petra.skin, '#c8946a'); assert.ok(P.cleo_petra.hairStreak, 'purple strands remain'); assert.equal(F('cleo_petra').weapon, 'gold_flourish');
const S = fresh(); for (const id of IDS) { G.meet(id); G.joinParty(id); } assert.equal(G.partyIds().length, 6); assert.ok(G.partyPerk('meleeDmg') >= 4 && G.partyPerk('rangedDmg') >= 3, 'perks add up');
const doc = fs.readFileSync(new URL('../docs/plans/bleach-six.md', import.meta.url), 'utf8'); for (const k of ['Ichigo Kurosaki', 'Yoruichi Shihoin', 'Rangiku Matsumoto', 'Orihime Inoue', 'Renji Abarai', 'Toshiro Hitsugaya', 'human']) assert.ok(doc.includes(k), 'doc names ' + k);
console.log('Bleach six tests passed: six followers with six different ranged attacks, and Cleo as a human.');
