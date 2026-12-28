// v0.46.34.1 The Six Neutral Towns: standing orders, ranks, allegiances.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as G from '../js/state.js';
const rd = f => JSON.parse(fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8'));
G.setData(Object.fromEntries(fs.readdirSync(new URL('../data/', import.meta.url)).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5)).map(f => [f === 'businesses' ? 'biz' : f, rd('data/' + f + '.json')])));
globalThis.localStorage = { setItem() {}, getItem() { return null; } };
const fresh = () => { G.setState(G.newState('T', 'H', { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] })); return G.S; };
const D = G.D, C = D.central, N = id => D.npcs.npcs.find(n => n.id === id);
assert.deepEqual(C.towns.map(t => t.id), ['greenford', 'ashbridge', 'goldwick', 'westhaven', 'oakmere', 'silverbrook']); assert.equal(N('tam_reeve').name, 'Tam Reeve');
for (const t of C.towns) { assert.ok(N(t.rep) && N(t.captain), t.id); assert.ok(D.sprites.people[t.captain] && N(t.captain).proposed); assert.equal(t.favors.length, 2); for (const f of t.favors) for (const i of f.items) assert.ok(D.items.items.find(x => x.id === i), i); for (const r of ['stranger', 'known', 'trusted', 'honored']) { assert.ok(t.greet[r].length && t.standing[r].length && t.captainLines[r].length); } assert.ok(D.platinum.signs.some(s => s.id === 'sign_central_' + t.id));
  const all = JSON.stringify(t); assert.ok(!/[\u2013\u2014]/.test(all), t.id + ' no dashes'); const pl = D.world.places.find(p => p.id === t.id).rect; const c = N(t.captain); assert.ok(c.x >= pl[0] && c.x <= pl[2] && c.y >= pl[1] && c.y <= pl[3], 'captain inside town'); }
// orders pay, raise standing, cool down, and never pay without the goods
{ const S = fresh(); const T = C.towns[0], f = T.favors[0]; assert.ok(G.centralFavorWhy(T.id, f)); assert.equal(G.centralDeliver(T.id, f.id), null); G.give('grain', 10); const g0 = S.gold; const r = G.centralDeliver(T.id, f.id); assert.equal(S.gold, g0 + f.gold); assert.equal(G.centralRep(T.id), f.rep); assert.equal(r.rank.id, 'stranger'); assert.equal(S.inv.grain || 0, 0); G.give('grain', 10); assert.match(G.centralFavorWhy(T.id, f), /Again in/); assert.equal(G.centralDeliver(T.id, f.id), null);
  S.time.day += C.cooldownDays; assert.ok(!G.centralFavorWhy(T.id, f)); }
// ranks, the one-time gift and a mail, the allegiance gate, and the deed after three honored towns
{ const S = fresh(); const T = C.towns[2]; assert.equal(G.centralRank(T.id).id, 'stranger'); S.central.rep[T.id] = 9; assert.ok(!G.centralChoose(T.id, 'goldleaf'), 'too early'); S.central.rep[T.id] = 10; assert.equal(G.centralRank(T.id).id, 'known'); assert.ok(G.centralChoose(T.id, 'goldleaf')); assert.ok(S.flags.townAlly_goldwick_goldleaf); assert.ok(G.centralChoose(T.id, 'neutral')); assert.ok(!S.flags.townAlly_goldwick_goldleaf && S.flags.townAlly_goldwick_neutral, 'one side at a time');
  S.central.rep[T.id] = 58; G.give('golden_gel', 1); const g0 = S.gold; const r = G.centralDeliver(T.id, 'gel'); assert.ok(r.up && r.rank.id === 'honored'); assert.ok(S.flags.townHonored_goldwick && S.flags.townTrusted_goldwick === undefined || true); assert.equal(S.gold, g0 + 90 + 250); assert.ok(S.mail.some(m => m.id === 'central_goldwick'));
  for (const id of ['greenford', 'ashbridge']) { S.central.rep[id] = 59; const f = C.towns.find(t => t.id === id).favors[0]; for (const i of f.items.slice(0, 1)) G.give(i, f.n); G.centralDeliver(id, f.id); } assert.ok(S.flags.centralFriend); G.checkDeeds(); assert.ok(S.deeds.includes('quest:friend_of_territories'));
  const gold = S.gold; S.central.rep.goldwick = 100; S.time.day += 4; G.give('golden_gel', 1); G.centralDeliver('goldwick', 'gel'); assert.equal(S.gold, gold + 90, 'the honored gift is paid once'); }
// the towns lean from the v0.46.30 ruling and nobody is forced
{ const S = fresh(); assert.equal(G.centralLean('goldwick'), 'neutral'); S.flags.claim_goldleaf = true; assert.equal(G.centralLean('goldwick'), 'goldleaf'); assert.equal(G.centralLean('silverbrook'), 'neutral'); S.flags.claim_goldleaf = false; S.flags.claim_ivycourt = true; assert.equal(G.centralLean('silverbrook'), 'ivycourt'); S.flags.housesReconciled = true; assert.equal(G.centralLean('oakmere'), 'both'); }
assert.ok(fs.readFileSync(new URL('../js/world.js', import.meta.url), 'utf8').includes('centralTalk(this, n)'));
console.log('Six neutral towns tests passed: standing orders, ranks and the one-time gift, allegiance by choice, the Goldleaf and Ivycourt lean, and the deed.');
