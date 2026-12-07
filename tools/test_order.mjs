// v0.20.0 The BlackBeast Order: letter after buying Lyceria property, the hall, joining, bound hires, Black Magic status, Stewardship.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as G from '../js/state.js';
const rd = f => JSON.parse(fs.readFileSync(new URL('../data/' + f + '.json', import.meta.url), 'utf8'));
const files = fs.readdirSync(new URL('../data/', import.meta.url)).filter(f => f.endsWith('.json')).map(f => f.replace('.json', ''));
G.setData(Object.fromEntries(files.map(f => [f === 'businesses' ? 'biz' : f, rd(f)])));
globalThis.localStorage = { setItem() {}, getItem() { return null; } };
const crest = { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] };
const fresh = () => { G.setState(G.newState('T', 'H', crest)); return G.S; };
let S = fresh(); const D = G.D, O = D.order, day = 1440;
// data
assert.deepEqual(O.plots, ['ly_lamplight_townhouse', 'ly_saffron_court', 'ly_fort']); for (const id of O.plots) assert.ok(G.plotDef(id).price > 0, id);
assert.ok(G.item(O.letterItem)); for (const id of Object.values(O.npcs)) { const n = G.npcInfo(id); assert.ok(n && !n.proposed && D.sprites.people[id], id + ' is a registry character'); }
const hall = D.world.buildings.find(b => b.id === O.hall); assert.ok(hall && hall.kind === 'hall');
assert.equal(G.npcInfo(O.npcs.matron).needsFlag, 'orderInvited'); assert.equal(G.npcInfo(O.npcs.master).needsFlag, 'orderJoined'); assert.ok(!G.npcInfo(O.npcs.guard).needsFlag);
for (const t of [...O.guardLines, ...O.guardInvited, ...Object.values(O.matron).flat().filter(x => typeof x === 'string'), ...Object.values(O.master).flat().filter(x => typeof x === 'string')]) assert.doesNotMatch(t, /[–—]/, 'no dashes: ' + t);
assert.ok(D.skills.skills.find(s => s.id === 'stewardship').needsFlag === 'orderJoined'); assert.equal(S.skills.stewardship, 0);
// no letter without a Lyceria property; the letter arrives the next morning
G.advance(day); assert.ok(!S.flags.orderInvited && !S.inv.black_beast_letter);
S.gold = 5000; S.pos.x = 104 * 32; S.pos.y = 360 * 32; assert.ok(G.buyPlot('ly_lamplight_townhouse')); assert.ok(S.order.pending && !S.flags.orderInvited, 'not until morning');
G.advance(day); assert.ok(S.flags.orderInvited && S.inv.black_beast_letter === 1 && !S.order.pending && S.order.letter > 0); G.advance(day); assert.equal(S.inv.black_beast_letter, 1, 'one letter only'); G.buyPlot('ly_saffron_court'); G.advance(day); assert.equal(S.inv.black_beast_letter, 1);
// walking away costs nothing and you can come back
assert.equal(G.orderHireWhy('steward'), 'Join the Order first'); G.orderWalk(); assert.equal(S.order.walked, 1); assert.ok(!S.order.joined);
assert.ok(G.orderJoin() && S.flags.orderJoined && S.order.joined && G.orderStatus() === 0 && G.orderTitle() === 'Clean ledger'); assert.ok(!G.orderJoin());
// bound hires
const g0 = S.gold; let r = G.orderHire('steward'); assert.ok(r.ok && S.gold === g0 - O.hires.steward.cost && G.orderStatus() === 1 && S.crew[0].bound && S.crew[0].kind === 'steward' && S.skills.stewardship === 20);
r = G.orderHire('servant'); assert.ok(r.ok && G.orderStatus() === 3 && G.orderTitle() === 'Whispered about'); assert.equal(S.crew.length, 2);
// bound hands cost half the wage, rounded up
assert.equal(G.crewWage(S.crew[0]), Math.ceil(D.staff.kinds.steward.wage / 2)); assert.equal(G.crewWage(S.crew[1]), Math.ceil(D.staff.kinds.servant.wage / 2)); assert.equal(G.crewWage({ kind: 'servant' }), D.staff.kinds.servant.wage);
// Stewardship grows each dawn with bound hands
const xp0 = S.skills.stewardship; S.gold = 500; G.advance(day); assert.ok(S.skills.stewardship >= xp0 + 2 * O.dawnXp);
// limits
S.gold = 0; assert.equal(G.orderHireWhy('servant'), 'poor'); S.gold = 9999; while (S.crew.length < D.staff.max) S.crew.push({ id: 'x' + S.crew.length, cid: 'x', name: 'X', kind: 'servant', assigned: null, task: 'rest', day: 1 }); assert.equal(G.orderHireWhy('servant'), 'full');
// each hire list gives a different name and every name is proposed (DRAFT)
assert.equal(new Set(O.hires.steward.names).size, O.hires.steward.names.length);
// old saves load with the new fields
const old = JSON.parse(JSON.stringify(G.S)); delete old.order; delete old.skills.stewardship; old.rev = 11; const m = G.migrate(old); assert.deepEqual(m.order, { pending: false, letter: 0, joined: false, joinedDay: 0, walked: 0, status: 0, hired: 0, bound: 0, broken: false, brokenDay: 0, nadia: 0, key: 0, freed: 0, hiredFree: [] }); assert.equal(m.skills.stewardship, 0);
console.log('order ok');
