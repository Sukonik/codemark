// v0.39.6 Honey and Pastures: two apiaries and two cattle ranches on the estate rules, with a pollination bonus for fruit estates.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as G from '../js/state.js';
const rd = f => JSON.parse(fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8'));
const W = rd('data/world.json'), NJ = rd('data/npcs.json').npcs, VN = rd('data/ventures.json').ventures, IT = rd('data/items.json').items, HL = rd('data/heartland.json'), Q = rd('data/quests.json').quests;
const P = { golden_blossom_apiary: ['apiary', 'Beekeeper', 2], tropical_honey: ['apiary', 'Beekeeper', 2], green_valley_ranch: ['ranch', 'Ranch hand', 3], highland_cattle: ['ranch', 'Ranch hand', 3] };
for (const [id, [kind, role, n]] of Object.entries(P)) {
  const v = VN.find(x => x.id === id), site = HL.sites.find(s => s.id === id); assert.ok(v && site.kind === kind && v.deed.cost === site.price && v.deed.cost >= 5000 && v.deed.cost <= 8000, id + ' price');
  assert.ok(v.fieldHands === n && NJ.filter(x => x.hand === id).length === n && NJ.filter(x => x.hand === id).every(x => x.role.startsWith(role)), 'hands'); assert.ok(v.choices.length === 3 && v.choices.every(c => !Object.keys(c.needs).length), 'three products');
  for (const c of v.choices) assert.ok(IT.find(i => i.id === Object.keys(c.makes)[0]) && !/—/.test(JSON.stringify(c)), 'product exists');
  assert.ok(v.estDaily > 100 && v.deed.cost / v.estDaily < 60, 'pays back'); assert.ok(W.buildings.find(b => b.id === 'mn_' + id) && W.buildings.find(b => b.id === 'ms_' + id) && NJ.find(x => x.manor === id) && Q.some(q => q.id === 'last_harvest_' + id), 'buildings, owner, errand');
}
assert.deepEqual(VN.find(v => v.id === 'tropical_honey').pollinates, ['passion_valley', 'mandarin_coast', 'crimson_hibiscus', 'golden_pineapple']); assert.deepEqual(VN.find(v => v.id === 'golden_blossom_apiary').pollinates, ['silver_blossom']);
for (const id of ['pineapple', 'passion_fruit', 'mandarin', 'asian_pear', 'kiwi', 'hibiscus']) assert.ok(IT.find(i => i.id === id).fruit, id + ' is fruit');
G.setData({ ...Object.fromEntries(['world', 'skills', 'items', 'crops', 'businesses', 'crest', 'quests', 'npcs', 'familiar', 'magic', 'alignment', 'controls', 'addons', 'land', 'guilds', 'weapons', 'buffs', 'enchant', 'gear', 'chests', 'followers', 'music', 'boats', 'bards', 'treasure', 'sea', 'ventures', 'staff', 'recipes', 'market', 'transporter', 'estates', 'interiors', 'pets', 'bonds'].map(f => { try { return [f === 'businesses' ? 'biz' : f, rd('data/' + f + '.json')]; } catch { return [f, {}]; } })) });
globalThis.localStorage = { setItem() {}, getItem() { return null; } };
G.setState(G.newState('T', 'H', { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] })); const S = G.S; S.gold = 99999;
const run = () => { for (const k of ['passion_valley']) S.ventures[k].out = 0; S.time.min = 23 * 60; G.advance(8 * 60); return S.ventures.passion_valley.out; };
assert.ok(G.buyVenture('passion_valley').ok); assert.equal(G.pollinatedBy('passion_valley'), null); const base = run();
assert.ok(G.buyVenture('tropical_honey').ok); assert.equal(G.pollinatedBy('passion_valley').id, 'tropical_honey'); let more = 0; for (let i = 0; i < 5; i++) more += run(); assert.ok(more > base * 5, `bees add fruit (${more} vs ${base * 5})`);
// non-fruit estate is not pollinated; a ranch cannot be hand-made from nothing
assert.ok(G.buyVenture('green_valley_ranch').ok && !G.ventureHand('green_valley_ranch').ok); assert.equal(G.pollinatedBy('green_valley_ranch'), null);
const ui = fs.readFileSync(new URL('../js/ui.js', import.meta.url), 'utf8'); assert.ok(ui.includes('Pollination') && ui.includes('beekeepers'));
console.log('Honey tests passed.');
