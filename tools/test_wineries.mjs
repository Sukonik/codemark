// v0.39.5 Wine Country: four regional wineries on the brewery rules, fed by the farms (by hand or at dawn).
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as G from '../js/state.js';
const rd = f => JSON.parse(fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8'));
const W = rd('data/world.json'), NJ = rd('data/npcs.json').npcs, VN = rd('data/ventures.json').ventures, IT = rd('data/items.json').items, BZ = rd('data/businesses.json').shops, HL = rd('data/heartland.json');
const WIN = { imperial_rice_winery: ['golden_rice_wine', 'imperial_reserve'], silver_orchard_winery: ['asian_pear_wine', 'mandarin_blossom_wine'], sunset_winery: ['pineapple_wine', 'tropical_gold_reserve'], crimson_flower_winery: ['passion_fruit_wine', 'hibiscus_reserve'] };
for (const [id, wines] of Object.entries(WIN)) {
  const v = VN.find(x => x.id === id), site = HL.sites.find(s => s.id === id); assert.ok(v && site && site.kind === 'winery' && v.skill === 'brewing', id);
  assert.ok(v.deed.cost >= 7000 && v.deed.cost <= 9000 && v.deed.cost === site.price && v.fieldHands === 3, 'price and cellar hands');
  assert.deepEqual(v.choices.map(c => Object.keys(c.makes)[0]), wines, 'two wines'); for (const c of v.choices) { assert.ok(Object.keys(c.needs).length && Object.keys(c.needs).every(k => IT.find(i => i.id === k)), 'ingredients exist'); const w = IT.find(i => i.id === Object.keys(c.makes)[0]); assert.ok(w && w.cat === 'drink' && w.value >= 20 && !/—/.test(w.blurb), 'wine item'); }
  assert.ok(v.estDaily > 100 && v.deed.cost / v.estDaily < 60, 'pays back in a sane time');
  assert.ok(W.buildings.find(b => b.id === 'mn_' + id) && W.buildings.find(b => b.id === 'ms_' + id).name.includes('Cellar') && BZ['mn_' + id].rooms.some(r => r.kind === 'night' && r.freeWith === id), 'farmhouse, cellar and rooms');
  const owner = NJ.find(n => n.manor === id); assert.ok(owner && owner.doing?.length && !owner.act && NJ.filter(n => n.hand === id).length === 3 && NJ.filter(n => n.hand === id).every(n => /Cellar hand/.test(n.role)), 'owner and cellar hands');
  assert.ok(rd('data/quests.json').quests.some(q => q.id === 'last_harvest_' + id), 'last harvest');
}
G.setData({ ...Object.fromEntries(['world', 'skills', 'items', 'crops', 'businesses', 'crest', 'quests', 'npcs', 'familiar', 'magic', 'alignment', 'controls', 'addons', 'land', 'guilds', 'weapons', 'buffs', 'enchant', 'gear', 'chests', 'followers', 'music', 'boats', 'bards', 'treasure', 'sea', 'ventures', 'staff', 'recipes', 'market', 'transporter', 'estates', 'interiors', 'pets', 'bonds'].map(f => { try { return [f === 'businesses' ? 'biz' : f, rd('data/' + f + '.json')]; } catch { return [f, {}]; } })) });
globalThis.localStorage = { setItem() {}, getItem() { return null; } };
G.setState(G.newState('T', 'H', { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] })); const S = G.S; S.gold = 99999;
// the chain: Golden Harvest (rice) feeds the Imperial Rice Winery
assert.ok(G.buyVenture('golden_harvest').ok && G.buyVenture('imperial_rice_winery').ok);
S.ventures.golden_harvest.out = 12; assert.ok(G.wineriesNeeding('rice').some(w => w.id === 'imperial_rice_winery'));
const sent = G.ventureSend('golden_harvest'); assert.ok(sent.ok && S.ventures.golden_harvest.out === 0 && S.ventures.imperial_rice_winery.stock.rice === 12, 'by hand'); assert.ok(!G.ventureSend('golden_harvest').ok);
assert.ok(!G.ventureSend('imperial_rice_winery').ok, 'a winery is not a farm');
assert.ok(!G.ventureHand('golden_harvest').ok && !S.inv.rice, 'a farm cannot be made by hand from nothing');
// by hand wine: 3 rice -> 1 golden rice wine
G.give('rice', 3); const hand = G.ventureHand('imperial_rice_winery'); assert.ok(hand.ok && S.inv.golden_rice_wine === 1);
// dawn supply: a managed farm tops the winery up first
S.ventures.imperial_rice_winery.stock.rice = 0; G.ventureHire('golden_harvest', 'manager'); G.ventureHire('imperial_rice_winery', 'manager'); S.ventures.golden_harvest.out = 100;
S.time.min = 23 * 60; G.advance(8 * 60); const st = S.ventures.imperial_rice_winery;
assert.ok((st.stock.rice || 0) + (st.out || 0) > 0 || (st.ledger && st.ledger.made > 0), 'the winery was supplied and worked at dawn');
assert.ok(S.ventures.golden_harvest.ledger && S.ventures.golden_harvest.ledger.revenue >= 0, 'the farm still sold its remainder');
const ui = fs.readFileSync(new URL('../js/ui.js', import.meta.url), 'utf8'); assert.ok(ui.includes('data-vsend') && ui.includes('Send to the winery'));
console.log('Wineries tests passed.');
