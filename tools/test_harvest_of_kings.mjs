// v0.46.34.2 The Harvest of Kings: eight estates, supply agreements, the first shipment.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as G from '../js/state.js';
const rd = f => JSON.parse(fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8'));
G.setData(Object.fromEntries(fs.readdirSync(new URL('../data/', import.meta.url)).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5)).map(f => [f === 'businesses' ? 'biz' : f, rd('data/' + f + '.json')])));
globalThis.localStorage = { setItem() {}, getItem() { return null; } };
const fresh = () => { G.setState(G.newState('T', 'H', { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] })); G.S.discovered.push('goldwick'); return G.S; };
const D = G.D, H = D.harvest, N = id => D.npcs.npcs.find(n => n.id === id);
assert.equal(H.estates.length, 8); for (const e of H.estates) { const o = N(e.owner); assert.ok(o && /Owner of/.test(o.role) && /Kingdom 8/.test(o.where), e.id + ' is an existing Kingdom 8 estate owner'); assert.ok(D.quests.quests.find(q => q.id === 'last_harvest_' + e.id), e.id + ' has its Last Harvest quest'); assert.ok(e.terms.length && e.about.length && e.greet.length && e.signed && e.back.length); assert.ok(!/[\u2013\u2014]/.test(JSON.stringify(e)), 'no dashes'); }
assert.ok(H.estates.find(e => e.id === 'green_valley_ranch').flag === 'supplyCavalry');
{ const S = fresh(); const q = D.quests.quests.find(x => x.id === 'harvest_of_kings'); assert.ok(q.kind === 'chain' && G.questAvailable(q) && q.steps.length === 5); assert.ok(!JSON.stringify(q).match(/crown(ed)? required|coronation/i), 'never mandatory for a crown');
  const e = H.estates[0]; S.gold = 0; assert.match(G.supplyWhy(e), /retainer/); assert.equal(G.supplyAgree(e.id, 'goldleaf'), null, 'no deal without the retainer'); S.gold = 1000; const g0 = S.gold; const r = G.supplyAgree(e.id, 'goldleaf'); assert.equal(r.n, 1); assert.equal(S.gold, g0 - e.retainer); assert.ok(S.flags.harvestFirst && S.inv.harvest_crate === 1); assert.equal(G.supplyAgree(e.id, 'ivycourt'), null, 'once per estate');
  // the first shipment
  S.quests.harvest_of_kings = { step: 2 }; const pri = N('pri_goldleaf'); const st = pri.stages.find(s => s.atQuest?.[1] === 2); assert.ok(G.questMaterialCount('harvest_crate') >= 1); assert.ok(st);
  S.flags.harvestShipped = true; G.harvestSync(); for (const t of D.central.towns) assert.equal(G.centralRep(t.id), 5, 'standing in every town'); G.harvestSync(); assert.equal(G.centralRep('goldwick'), 5, 'only once');
  // profit, collected on a visit, capped
  S.time.day += 3; assert.equal(G.supplyProfit(e), Math.round(3 * e.daily)); const got = G.supplyCollect(e.id); assert.equal(got, Math.round(3 * e.daily)); assert.equal(G.supplyProfit(e), 0); S.time.day += 40; assert.equal(G.supplyProfit(e), Math.round(H.maxDays * e.daily), 'capped at ' + H.maxDays + ' days');
  // an estate you saved asks no retainer and pays more; owning land pays more again
  const e2 = H.estates[1]; assert.equal(G.supplyRetainer(e2), e2.retainer); S.quests['last_harvest_' + e2.id] = { done: true }; assert.equal(G.supplyRetainer(e2), 0); const g1 = S.gold; G.supplyAgree(e2.id, 'both'); assert.equal(S.gold, g1); assert.equal(G.supplyBonus(e2), H.bonus.saved); S.land.plots.x = { since: 1 }; assert.equal(G.supplyBonus(e2), H.bonus.saved + H.bonus.estate);
  for (const e3 of H.estates.slice(2)) { S.gold += 999; assert.ok(G.supplyAgree(e3.id, 'neutral')); } assert.equal(G.supplyCount(), 8); assert.ok(S.flags.harvestHalf && S.flags.harvestAll && S.flags.supplyCavalry); for (const t of D.central.towns) assert.equal(G.centralRep(t.id), 13, 'five for the shipment, eight for the road'); assert.ok(G.supplyReadiness() >= 40); G.checkDeeds(); assert.ok(S.deeds.includes('quest:harvest_of_kings')); }
// a Knight, a Markmel, Fau or Zelt player: none of it needs a crown, and the quest never touches the war
{ const S = fresh(); for (const f of ['coronation', 'southernUltimatum']) assert.ok(!S.flags[f]); assert.ok(G.questAvailable(D.quests.quests.find(x => x.id === 'harvest_of_kings'))); }
console.log('Harvest of Kings tests passed: eight estates, agreements, the first shipment, profit shares, standing in the six towns and readiness for the war.');
