// v0.16.6 the Silver Shop wardrobe (wearable fashion) and the Nissa wedding.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as G from '../js/state.js';
const rd = f => JSON.parse(fs.readFileSync(new URL('../data/' + f + '.json', import.meta.url), 'utf8'));
const files = fs.readdirSync(new URL('../data/', import.meta.url)).filter(f => f.endsWith('.json')).map(f => f.replace('.json', ''));
G.setData(Object.fromEntries(files.map(f => [f === 'businesses' ? 'biz' : f, rd(f)])));
globalThis.localStorage = { setItem() {}, getItem() { return null; } };
const crest = { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] };
const fresh = () => { G.setState(G.newState('T', 'H', crest)); return G.S; };
let S = fresh(); const D = G.D;
const fg = G.fashionGear(); assert.ok(fg.length >= 8 && fg.every(g => g.price > 0 && g.designs.length >= 3 && g.designs.every(d => /^#/.test(d.color))), 'fashion data');
assert.ok(new Set(fg.map(g => g.slot)).size >= 6, 'many slots'); assert.ok(D.biz.shops.silver_shop.wardrobe);
for (const g of fg) assert.doesNotMatch(g.name, /[–—]/);
// closed until the shop is leased
assert.ok(!G.buyFashion('silver_gown', 'silver').ok);
S.land.plots.al_silver_mansion = { since: 1, bp: 'silver_mansion', stage: 1, done: true }; S.gold = 5000; assert.ok(G.buyVenture('silver_shop').ok); assert.ok(G.wardrobeOpen());
const gold0 = S.gold, r = G.buyFashion('silver_gown', 'crimson'); assert.ok(r.ok && S.gold === gold0 - 260 && S.fashion.silver_gown === 'crimson'); assert.ok(!G.buyFashion('silver_gown', 'silver').ok, 'once');
assert.equal(S.gear.armor, 'silver_gown', 'worn at once when the slot is free'); assert.equal(G.fashionColor('silver_gown'), '#a8323e'); assert.equal(G.heroRecipe().primary, '#a8323e', 'it shows on the hero');
assert.ok(G.setDesign('silver_gown', 'plum') && G.heroRecipe().primary === '#6a3a6a'); assert.ok(!G.setDesign('silver_gown', 'nope'));
assert.ok(G.buyFashion('silk_cloak', 'emerald').ok); G.equipGear('silk_cloak'); assert.equal(G.fashionWorn(), 2); assert.equal(G.fashionBonus(), 0.02);
const base = Math.round(G.item('logs').value * (1 + 0.02)); assert.equal(G.priceFor('logs'), Math.max(1, base), 'shops pay more');
G.unequipGear('armor'); assert.equal(G.fashionWorn(), 1);
// Nissa's wedding
S = fresh(); G.meet('nissa_tidelove'); assert.ok(!G.marry('nissa_tidelove'), 'needs romance'); G.maxBond('nissa_tidelove', 'romance');
const g1 = S.gold; G.householdGives(); assert.equal(S.gold, g1, 'no household before the wedding');
assert.ok(G.marry('nissa_tidelove')); assert.equal(G.spouse(), 'nissa_tidelove'); assert.equal(G.dukeTitle(), '', 'only Cass makes a duke');
G.householdGives(); assert.equal(S.gold, g1, 'needs the mansion'); S.land.plots.al_silver_mansion = { since: 1, bp: 'silver_mansion', stage: 1, done: true }; G.householdGives(); assert.equal(S.gold, g1 + 25);
for (const t of [...D.tidelove.wedding.propose, ...D.tidelove.wedding.yes, D.tidelove.wedding.no]) assert.doesNotMatch(t, /[–—]/);
// old saves
S = fresh(); const pk = G.toPacket(); delete pk.state.fashion; G.setState(G.fromPacket(JSON.stringify(pk))); assert.deepEqual(G.S.fashion, {});
console.log('fashion ok');
