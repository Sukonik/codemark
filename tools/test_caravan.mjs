// v0.24.2 the Sahrani caravan: premium prices, the ledger, a share, the contract.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as G from '../js/state.js';
const rd = f => JSON.parse(fs.readFileSync(new URL('../data/' + f + '.json', import.meta.url), 'utf8'));
G.setData(Object.fromEntries(fs.readdirSync(new URL('../data/', import.meta.url)).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5)).map(f => [f === 'businesses' ? 'biz' : f, rd(f)])));
globalThis.localStorage = { setItem() {}, getItem() { return null; } };
G.setState(G.newState('T', 'H', { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] }));
const W = G.D.world, S = G.S, BZ = G.D.biz;
assert.ok(W.buildings.find(b => b.id === 'br_caravan'), 'Caravan Stop');
const shop = BZ.shops.br_caravan; assert.ok(shop && shop.caravan && shop.buys.includes('dates') && shop.buys.includes('nutmeg'));
for (const id of shop.buys) assert.ok(G.item(id), id);
const tarek = G.D.npcs.npcs.find(n => n.id === 'tarek_basma'); assert.ok(tarek.proposed, 'new characters are proposed');
assert.ok(G.investmentFor('tarek_basma'), 'a caravan share'); const inv = G.investmentFor('tarek_basma'); assert.ok(inv.daily * 365 > inv.cost && inv.daily < inv.cost, 'runs at a profit');
// the ledger and premium
assert.equal(G.tradeTier(), 0); const base = G.item('dates').value;
assert.equal(G.priceFor('dates', 'br_caravan'), Math.round(base * 1.3)); assert.equal(G.priceFor('dates', 'saltby_market'), base, 'only the Caravan Stop pays the premium');
S.inv.dates = 40; const g1 = G.sell('dates', 40, 'br_caravan'); assert.ok(g1 > base * 40); assert.equal(S.trade.earned, g1); assert.equal(S.trade.sales, 40);
assert.ok(G.tradeTier() >= 1, 'the ledger tier rises'); assert.ok(G.priceFor('dates', 'br_caravan') > Math.round(base * 1.3));
// the contract stages
S.flags = {}; let st = G.npcStage(tarek); assert.ok(st.set.includes('tradeAsked'));
S.flags.tradeAsked = true; assert.equal(G.npcStage(tarek), undefined, 'needs the goods'); 
S.inv.dates = 5; S.inv.gum_arabic = 3; st = G.npcStage(tarek); assert.ok(st.set.includes('tradeContract'));
S.flags.tradeContract = true; S.stats.kills = { slime: 40 }; assert.ok(G.npcStage(tarek).set.includes('escortDone'));
// old saves
const old = G.newState('T', 'H', { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] }); delete old.trade; G.setState(G.migrate(JSON.parse(JSON.stringify(old)))); assert.deepEqual(G.S.trade, { earned: 0, sales: 0 });
console.log('caravan ok');
