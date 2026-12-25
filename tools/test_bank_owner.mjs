// v0.45.2 The Bank Owner quest line and the Jade banks.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as G from '../js/state.js';
const rd = f => JSON.parse(fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8'));
G.setData(Object.fromEntries(fs.readdirSync(new URL('../data/', import.meta.url)).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5)).map(f => [f === 'businesses' ? 'biz' : f, rd('data/' + f + '.json')])));
globalThis.localStorage = { setItem() {}, getItem() { return null; } };
const fresh = () => { G.setState(G.newState('T', 'H', { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] })); G.S.followers.cap = 6; return G.S; };
const D = G.D;
const S = fresh(); const BK = G.BNK(), P = BK.params;
// data
assert.equal(BK.branches.length, 2); for (const b of BK.branches) { assert.ok(D.npcs.npcs.find(n => n.id === b.npc && n.bank === b.id), b.npc); assert.ok(D.sprites.people[b.npc], 'art for ' + b.npc); }
const bld = D.world.buildings.find(b => b.id === 'jb_counting'); assert.ok(bld && bld.bank === 'landing' && D.world.buildings.find(b => b.id === 'nh_bank').bank === 'nanhai');
assert.ok(D.world.rows[bld.door[1]][bld.door[0]] !== '~' && !D.world.buildings.some(b => b.id !== bld.id && b.x < bld.x + bld.w + 1 && b.x + b.w > bld.x - 1 && b.y < bld.y + bld.h + 1 && b.y + b.h > bld.y - 1), 'on dry ground, apart from others');
assert.ok(D.npcs.npcs.find(n => n.id === 'tai_ledgewood').proposed); assert.ok(JSON.stringify(D.camping).length > 0);
const q = D.quests.quests.find(x => x.id === 'bank_owner'); assert.ok(q && q.steps.length === 3 && q.giver === 'lian_quill'); assert.deepEqual(q.appearsWhen, [{ type: 'flag', id: 'nanhaiBankSeen' }]);
// papers: both items are permanent quest items
assert.ok(G.item('banknote_stack').quest && G.item('bank_deed').quest);
// no claiming without verifying; nothing twice
assert.equal(G.bankClaim('self'), false); assert.equal(G.bankOwned(), false); S.flags.bankVerified = true; assert.equal(G.bankClaim('nonsense'), false); assert.ok(G.bankClaim('self')); assert.equal(G.bankClaim('manager'), false, 'only once'); assert.equal(S.bank.mode, 'self'); assert.ok(S.quests.bank_owner.done && S.flags.bankOwnerDone, 'the quest line ends with the claim'); assert.ok(S.gold >= 20 + 1500);
// the crest awards come from flags
assert.ok(D.crest.box.awards.find(a => a.id === 'story:bank_owner').when.id === 'bankOwned'); G.checkDeeds?.();
// the simulation: income is earned from loans and fees, minus salaries; honest numbers
const rnd = Math.random; Math.random = () => 0.99; const g0 = S.gold; const v0 = G.bankView(); G.S.time.day += 1; G.bankDawn(); const v1 = G.bankView();
for (let i = 0; i < 2; i++) { assert.ok(v1[i].deposits > v0[i].deposits, 'deposits grow'); assert.ok(v1[i].reserves >= Math.ceil(v1[i].deposits * P.reserveRatio) * 0.8, 'reserves held'); assert.ok(v1[i].last > 0 && v1[i].last < 400, 'a day of profit is plausible: ' + v1[i].last); }
assert.equal(S.gold, g0, 'self-run: nothing arrives until you collect'); const drawer = v1.reduce((a, b) => a + b.drawer, 0); assert.ok(drawer > 0); const got = G.bankCollect(); assert.equal(got, drawer); assert.equal(S.gold, g0 + drawer); assert.equal(G.bankCollect(), 0);
// the drawer is capped
for (let i = 0; i < 40; i++) { S.time.day++; G.bankDawn(); } const cap = G.bankView().reduce((a, b) => a + b.drawer, 0); assert.ok(cap < 2 * 400 * P.drawerDays * 1.4, 'the drawer stops filling: ' + cap);
// bad loans cost gold
Math.random = () => 0; const loans0 = G.bankView()[0].loans; S.time.day++; G.bankDawn(); assert.ok(G.bankView()[0].loans < loans0 + 5000); assert.ok(S.log.some(l => /went bad/.test(l.text)), 'bad loans are logged'); Math.random = rnd;
// moving reserves between branches is free and respects the reserve rule
const mv = G.bankView(); const free0 = mv[0].free; const m = G.bankMove('nanhai', 'landing', 100000); assert.equal(m, free0); assert.equal(G.bankView()[0].free, 0); assert.equal(G.bankMove('nanhai', 'landing', 500), 0, 'cannot dip below the reserve rule'); assert.equal(G.bankMove('nanhai', 'nanhai', 500), 0);
// switching to managers takes a short handover and then pays you at dawn
assert.ok(G.bankSwitch('manager')); assert.equal(S.bank.mode, 'self'); assert.equal(G.bankSwitch('self'), false, 'one change at a time'); S.time.day += P.switchDays; Math.random = () => 0.99; const g1 = S.gold; G.bankDawn(); assert.equal(S.bank.mode, 'manager'); assert.ok(S.gold > g1 && S.gold - g1 < 600, 'managers send most of the profit: ' + (S.gold - g1)); assert.equal(G.bankCollect(), 0); Math.random = rnd;
// Banking Magnate (hidden) at a lifetime threshold, once
assert.ok(!S.flags.bankMagnate || S.bank.lifetime >= P.magnateAt); S.bank.lifetime = P.magnateAt - 1; Math.random = () => 0.99; S.time.day++; G.bankDawn(); assert.ok(S.flags.bankMagnate, 'Banking Magnate'); Math.random = rnd;
// old saves
const old = JSON.parse(JSON.stringify(S)); delete old.bank; old.flags = {}; G.setState(old); assert.deepEqual(G.S.bank, { mode: null, pending: null, branches: {}, lifetime: 0, visit: {} }); assert.equal(G.bankOwned(), false); G.bankDawn();
// Lian and Tai
const lian = D.npcs.npcs.find(n => n.id === 'lian_quill'); assert.ok(lian.stages.some(s => s.set?.includes('nanhaiBankSeen')) && !lian.stages.some(s => s.set?.includes('bankMeeting')), 'the quest explains it');
const tai = D.npcs.npcs.find(n => n.id === 'tai_ledgewood'); assert.deepEqual(tai.stages[0].has, { bank_deed: 1, banknote_stack: 1 }); assert.ok(!tai.stages[0].take, 'she only looks at your papers');
const w = fs.readFileSync(new URL('../js/world.js', import.meta.url), 'utf8'), ui = fs.readFileSync(new URL('../js/ui.js', import.meta.url), 'utf8'); assert.ok(/bankTalk\(n\)/.test(w) && /export function openBank/.test(ui));
assert.ok(!/\u2014/.test(JSON.stringify([D.bank, tai, q])));
console.log('Bank Owner tests passed: quest line, claim, simulated income, managers, reserves, Banking Magnate.');
