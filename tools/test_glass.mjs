// v0.24.3 glassblowing: the furnace, six recipes, the flask, Rosa and her second furnace.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as G from '../js/state.js';
const rd = f => JSON.parse(fs.readFileSync(new URL('../data/' + f + '.json', import.meta.url), 'utf8'));
G.setData(Object.fromEntries(fs.readdirSync(new URL('../data/', import.meta.url)).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5)).map(f => [f === 'businesses' ? 'biz' : f, rd(f)])));
globalThis.localStorage = { setItem() {}, getItem() { return null; } };
G.setState(G.newState('T', 'H', { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] }));
const D = G.D, S = G.S;
assert.ok(D.skills.skills.find(s => s.id === 'glassblowing') && S.skills.glassblowing === 0, 'the glassblowing skill');
const st = D.recipes.stations.glassworks; assert.ok(st && st.shops.includes('br_glassworks') && st.skill === 'glassblowing');
const rs = G.recipesFor('glassworks'); assert.equal(rs.length, 6);
const glassPrice = D.biz.shops.br_glassworks.sells.find(s => s.id === 'dune_glass').price;
for (const r of rs) { for (const k of Object.keys(r.needs)) assert.ok(G.item(k), k); for (const k of Object.keys(r.makes)) assert.ok(G.item(k), k); const out = Object.entries(r.makes).reduce((a, [k, n]) => a + G.item(k).value * n, 0); assert.ok(out > r.needs.dune_glass * glassPrice, r.id + ' makes a profit on the glass it burns'); }
// make a flask
S.gold = 1000; S.inv = { dune_glass: 2, yucca_fibers: 1 }; S.skills.glassblowing = 300;
let res = G.craft('r_glass_flask', 'br_glassworks'); assert.ok(res.ok, res.msg); assert.equal(S.inv.glass_flask, 1); assert.ok(S.skills.glassblowing > 0, 'xp');
S.inv.waterskin = 0; assert.equal(G.waterCap(), 90, 'a flask holds thirty more'); S.inv.waterskin = 1; assert.equal(G.waterCap(), 190);
S.skills.glassblowing = 0; assert.ok(!G.craft('r_sunstone_lens', 'br_glassworks').ok, 'needs level 6 and the goods');
// Rosa teaches and pays
const rosa = D.npcs.npcs.find(n => n.id === 'rosa_lindqvist'); S.flags = {}; assert.ok(G.npcStage(rosa).set.includes('glassTaught'));
S.flags.glassTaught = true; assert.equal(G.npcStage(rosa), undefined); S.skills.glassblowing = 100000; assert.ok(G.npcStage(rosa).set.includes('glassMaster'));
// a business at a profit
const iv = G.investmentFor('rosa_lindqvist'); assert.ok(iv && iv.daily < iv.cost && iv.daily * 30 > iv.cost * 0.5);
// the caravan pays a premium on glass
assert.ok(D.biz.shops.br_caravan.buys.includes('sunstone_lens'));
// old saves
const old = G.newState('T', 'H', { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] }); delete old.skills.glassblowing; G.setState(G.migrate(JSON.parse(JSON.stringify(old)))); assert.equal(G.S.skills.glassblowing, 0);
console.log('glass ok');
