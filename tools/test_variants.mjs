// v0.40.9.7 Wanderers: eight follower-eligible adventurers, Nila and Elin talk when together, Onette warms fast and charges groups of foes.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as G from '../js/state.js';
const rd = f => JSON.parse(fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8'));
G.setData(Object.fromEntries(fs.readdirSync(new URL('../data/', import.meta.url)).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5)).map(f => [f === 'businesses' ? 'biz' : f, rd('data/' + f + '.json')])));
globalThis.localStorage = { setItem() {}, getItem() { return null; } };
const fresh = () => { G.setState(G.newState('T', 'H', { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] })); G.S.followers.cap = 6; return G.S; };
const D = G.D, ids = ['nila_dawnflare', 'onette_ursula', 'mina_pearl', 'cora_field', 'wyn_hex', 'gwyn_ledger', 'dorra_stoneblow', 'tor_kheth'];
const W = D.world, N0 = W.north.rows.length, rows = [...W.north.rows, ...W.rows];
for (const id of ids) { const n = D.npcs.npcs.find(x => x.id === id); assert.ok(n && n.proposed, id); assert.ok('.,nj'.includes(rows[n.y + N0][n.x]), id + ' on open ground'); const f = D.followers.followers.find(x => x.id === id); assert.ok(f && f.talk.join.length === 8, id + ' follower'); assert.ok(!/\u2014/.test(JSON.stringify([n, f])), id + ' no em dashes'); }
assert.ok(ids.filter(id => D.sprites.people[id].gender === 'female').length >= 7, 'mostly women');
assert.equal(D.npcs.npcs.find(x => x.id === 'nila_dawnflare').name.split(' ')[1], D.npcs.npcs.find(x => x.id === 'elin_dawnflare').name.split(' ')[1], 'Nila shares the Dawnflare name');
assert.match(D.npcs.npcs.find(x => x.id === 'nila_dawnflare').lines.join(' '), /cousin/);
// pairs: nothing without both; Nila and Elin thank you first
let S = fresh(); G.meet('nila_dawnflare'); G.meet('elin_dawnflare'); assert.ok(G.joinParty('nila_dawnflare')); assert.equal(G.nextPairTalk(), null, 'Elin is not here yet'); S.followers.party.push('elin_dawnflare');   // Elin joins through the Three Crowns rescue; here she is simply in the party
const t1 = G.nextPairTalk(); assert.ok(t1 && /rescued/.test(t1.lines[0][1]) && t1.lines.some(l => /keeping both|keeping you|thank you/i.test(l[1])), 'a first exchange that thanks you'); assert.ok(S.followers.pairSaid['nila_dawnflare+elin_dawnflare'] === 1);
G.nextPairTalk(); G.nextPairTalk(); assert.equal(G.nextPairTalk(), null, 'exchanges run out, no repeats');
for (const p of D.followers.pairs) { for (const side of [p.a, p.b]) assert.ok(D.followers.followers.find(f => f.id === side), side); for (const talk of p.talks) for (const [who, text] of talk) { assert.ok([p.a, p.b].some(id => D.npcs.npcs.find(n => n.id === id).name.startsWith(who)), who); assert.ok(!/\u2014/.test(text)); } }
// Onette: warms up in 2 days, charges
const on = D.followers.followers.find(f => f.id === 'onette_ursula'); assert.equal(on.kinFrom, 2); assert.ok(on.charge.minFoes === 3 && on.charge.goblins === 2 && on.charge.ask.length >= 3 && on.charge.askGoblins.length >= 3 && on.charge.callBack.length >= 3);
S = fresh(); G.meet('onette_ursula'); G.joinParty('onette_ursula'); S.markbook.met.onette_ursula.travel.actualDays = 2; S.inv.silver_kin_necklace = 1; assert.equal(G.offerWhy('onette_ursula', 'kinship'), '', 'kinship opens at 2 days for Onette');
S.markbook.met.onette_ursula.travel.actualDays = 1; assert.match(G.offerWhy('onette_ursula', 'kinship'), /opens at 2 days/);
const other = fresh(); G.meet('mina_pearl'); G.joinParty('mina_pearl'); other.markbook.met.mina_pearl.travel.actualDays = 2; other.inv.silver_kin_necklace = 1; assert.match(G.offerWhy('mina_pearl', 'kinship'), /opens at 10 days/, 'others keep the usual ten days');
console.log('Wanderers tests passed: 8 people, Nila and Elin talk, Onette warms fast and charges.');
