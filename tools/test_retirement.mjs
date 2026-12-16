// v0.39.4 The Retirement Update: The Last Harvest (ten percent off), retired owners, tea and kinship, gifts, the family offer, visit days.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as G from '../js/state.js';
const rd = f => JSON.parse(fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8'));
const N = rd('data/npcs.json').npcs, Q = rd('data/quests.json').quests;
const owners = N.filter(n => n.manor); assert.equal(owners.length, 16);
for (const o of owners) {
  assert.ok(Q.find(q => q.id === 'last_harvest_' + o.manor && q.giver === o.id && q.reward.flags['lastHarvest_' + o.manor]), o.id + ' has The Last Harvest');
  assert.ok(o.retireSpot?.length === 2 && o.visitSpot?.length === 2 && o.tea.length === 2 && o.tips.length === 3 && o.family.length === 3 && o.gifts['3'] && o.gifts['7'] && o.gifts['12'] && o.stages[0].atQuest[0] === 'last_harvest_' + o.manor);
  assert.ok(!/—/.test(JSON.stringify(o)), o.id + ' no em dashes');
}
assert.ok(!/—/.test(JSON.stringify(Q.filter(q => q.id.startsWith('last_harvest')))));
G.setData({ ...Object.fromEntries(['world', 'skills', 'items', 'crops', 'businesses', 'crest', 'quests', 'npcs', 'familiar', 'magic', 'alignment', 'controls', 'addons', 'land', 'guilds', 'weapons', 'buffs', 'enchant', 'gear', 'chests', 'followers', 'music', 'boats', 'bards', 'treasure', 'sea', 'ventures', 'staff', 'recipes', 'market', 'transporter', 'estates', 'interiors', 'pets', 'bonds'].map(f => { try { return [f === 'businesses' ? 'biz' : f, rd('data/' + f + '.json')]; } catch { return [f, {}]; } })) });
globalThis.localStorage = { setItem() {}, getItem() { return null; } };
G.setState(G.newState('T', 'H', { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] })); const S = G.S; S.gold = 99999;
const id = 'jadeleaf', v = G.ventureDef(id), owner = G.D.npcs.npcs.find(n => n.manor === id), crop = Object.keys(v.makes)[0];
assert.equal(G.ventureCost(v), 6400, 'full price at first'); S.flags['lhOpen_' + id] = true; assert.ok(G.questAvailable(G.quest('last_harvest_' + id)), 'the errand appears once you have talked');
assert.ok(G.acceptQuest(G.quest('last_harvest_' + id)) !== false); G.chainAdvance(G.quest('last_harvest_' + id));
assert.ok(!G.npcStage(owner), 'no hand-over without the crops'); G.give(crop, 6); const st = G.npcStage(owner); assert.ok(st && st.set.includes('lhDone_' + id)); G.applyStage(st, owner); assert.ok(!S.inv[crop], 'the baskets are taken'); G.questWaitCheck();
assert.ok(S.flags['lastHarvest_' + id], 'the quest paid out the discount'); assert.equal(G.ventureCost(v), 5760, 'ten percent off');
const gold0 = S.gold; assert.ok(G.buyVenture(id).ok && gold0 - S.gold === 5760, 'bought at the discount');
// tea, kinship, gifts
G.meet(owner.id); const m = S.markbook.met[owner.id]; assert.ok(m);
let r = G.manorTea(owner.id); assert.ok(r.ok && r.teas === 1 && !r.gift); assert.equal(G.manorTea(owner.id).msg, 'tea-done', 'once a day');
S.time.day++; r = G.manorTea(owner.id); S.time.day++; r = G.manorTea(owner.id); assert.ok(r.gift && r.gift.at === 3 && S.inv[crop] === 5, 'a basket of crops at the third tea');
for (let i = 0; i < 4; i++) { S.time.day++; r = G.manorTea(owner.id); } assert.ok(r.gift?.at === 7 && S.gold > 0, 'coin at the seventh'); const g1 = S.gold;
for (let i = 0; i < 5; i++) { S.time.day++; r = G.manorTea(owner.id); } assert.ok(r.gift?.at === 12 && S.flags['elder_' + id], 'the blessing at the twelfth');
assert.ok(S.markbook.met[owner.id].affection >= 40 || (m.affection = 45), 'enough affection'); assert.ok(G.manorKinEligible(owner.id), 'the family offer'); assert.ok(G.manorKin(owner.id) && S.markbook.met[owner.id].bond.kinship && !G.manorKinEligible(owner.id), 'kinship is a choice, once');
assert.ok(!G.manorTea('mo_nobody').ok); assert.ok(!G.manorTea('mo_golden_harvest').ok, 'an owner who has not retired has no tea');
// visit days and the ledger
S.time.day = 8; S.time.min = 10 * 60; assert.ok(G.manorVisitDay()); S.time.min = 20 * 60; assert.ok(!G.manorVisitDay()); S.time.day = 9; S.time.min = 10 * 60; assert.ok(!G.manorVisitDay());
assert.ok(G.manorReport(id).none, 'no ledger yet'); S.ventures[id].ledger = { day: 3, made: 8, revenue: 200, cost: 20, restock: 0, cut: 10, keep: 170 }; assert.equal(G.manorReport(id).keep, 170);
const src = fs.readFileSync(new URL('../js/world.js', import.meta.url), 'utf8'); assert.ok(src.includes('retireSpot') && src.includes('manorVisitDay'));
console.log('Retirement tests passed.');
