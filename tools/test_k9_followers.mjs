// v0.45.8 Kingdom 9 followers: the sixteen can join your party.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as G from '../js/state.js';
const rd = f => JSON.parse(fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8'));
G.setData(Object.fromEntries(fs.readdirSync(new URL('../data/', import.meta.url)).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5)).map(f => [f === 'businesses' ? 'biz' : f, rd('data/' + f + '.json')])));
globalThis.localStorage = { setItem() {}, getItem() { return null; } };
const fresh = () => { G.setState(G.newState('T', 'H', { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] })); G.S.followers.cap = 6; return G.S; };
const D = G.D;
fresh(); const P = D.platinum, F = id => D.followers.followers.find(f => f.id === id), S = G.S;
const ids = P.sites.map(s => s.member); assert.equal(ids.length, 16);
const PERKS = new Set(['defense', 'luckPct', 'nightDmg', 'meleeDmg', 'rangedDmg', 'swimXpPct', 'sailPct', 'unarmedDmg', 'springSense', 'swordDmg']); const WP = new Set(D.weapons.weapons.map(w => w.id));
for (const id of ids) {
  const f = F(id); assert.ok(f, id + ' is a follower'); assert.equal(f.role, 'combat'); assert.ok(WP.has(f.weapon), id + ' weapon ' + f.weapon); assert.ok(f.hit > 0 && f.everyMs >= 800);
  for (const k of Object.keys(f.perk)) assert.ok(PERKS.has(k) || /^xp_/.test(k) && D.skills.skills.some(s => 'xp_' + s.id === k), id + ' perk ' + k);
  assert.ok(f.perkText && f.buffName && f.talk.join.length === 8 && f.talk.kinship.length === 4 && f.talk.romance.length === 6 && f.talk.later.any.length >= 2, id + ' talk'); assert.ok(!/\u2014/.test(JSON.stringify(f)), id + ' no em dashes');
  assert.ok(G.followerWardrobeAvailable(id), id + ' has a wardrobe'); assert.equal(G.recruitWhy(id), 'You have not met them yet', id + ' needs a meeting only');
}
assert.equal(new Set(ids.map(id => JSON.stringify(F(id).perk))).size, 16, 'every perk set is different');
// meet and recruit: no quest gate
const jon = ids[0]; G.meet(jon); assert.equal(G.recruitWhy(jon), ''); assert.ok(G.joinParty(jon) && G.partyIds().includes(jon)); assert.ok(G.partyPerk('xp_music') >= 15);
G.meet(ids[1]); G.joinParty(ids[1]); assert.ok(G.partyIds().includes(ids[1]), 'second member joins'); assert.ok(G.partyPerk('xp_commerce') >= 15); for (const id of ids.slice(0, 2)) { G.meet(id); assert.ok(G.followerWardrobe !== undefined); }
const old = JSON.parse(JSON.stringify(S)); G.setState(old); assert.ok(G.partyIds().includes(jon), 'survives save and load');
console.log('Kingdom 9 followers tests passed: sixteen recruitable, perks, talk, wardrobe.');
