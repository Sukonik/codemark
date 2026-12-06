// v0.17.0 Smithing and Cooking: meal buffs, whetstones and forged weapons.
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
const meals = D.items.items.filter(i => i.use?.meal); assert.ok(meals.length >= 7, 'meals and a whetstone');
for (const m of meals) { assert.ok(['might', 'guard', 'swift'].includes(m.use.meal.kind) && m.use.meal.amount > 0 && m.use.meal.minutes > 0, m.id); assert.doesNotMatch(m.name, /[–—]/); }
// every recipe is well formed, and levels climb
for (const r of D.recipes.recipes) { for (const k of Object.keys(r.needs)) assert.ok(G.item(k), r.id + ' needs ' + k); if (r.weapon) assert.ok(G.weaponDef(r.weapon)?.unique, r.id + ' weapon is unique'); else if (r.gear) assert.ok(G.gearDef(r.gear)); else for (const k of Object.keys(r.makes)) assert.ok(G.item(k), r.id + ' makes ' + k); }
// each cooked dish has a recipe, and the cheapest is a lower level than the royal feast
const lv = id => D.recipes.recipes.find(r => r.makes?.[id]).level; assert.ok(lv('garlic_bread') < lv('venison_stew') && lv('venison_stew') < lv('royal_feast'));
// eat a meal: a timed buff
S.inv.venison_stew = 1; assert.equal(G.mealStat('might'), 0); G.startMeal(G.item('venison_stew').use.meal); assert.equal(G.mealStat('might'), 2); assert.equal(G.mealStat('guard'), 0); assert.ok(G.mealLeft() > 0 && G.mealLeft() <= 20);
const d0 = G.weaponDamage(() => 0, {}).dmg; G.S.meal = null; const d1 = G.weaponDamage(() => 0, {}).dmg; assert.equal(d0 - d1, 2, 'might adds damage');
G.startMeal(G.item('hunters_pie').use.meal); const a0 = G.armorDefense(); G.S.meal = null; assert.equal(a0 - G.armorDefense(), 8, 'guard adds defense');
G.startMeal({ kind: 'swift', amount: 10, minutes: 20 }); G.advance(30); assert.equal(G.mealStat('swift'), 0, 'it wears off'); assert.equal(G.mealLeft(), 0);
// forge a weapon
S = fresh(); const wr = D.recipes.recipes.find(r => r.id === 'r_forged_blade');  Object.entries(wr.needs).forEach(([k, n]) => G.give(k, n * 2));
const sh = D.recipes.stations.anvil.shops[0]; S.skills.smithing = 0; assert.ok(!G.craft('r_forged_blade', sh).ok, 'needs the level'); const toLevel = l => { let x = 0; while (G.levelOf(x) < l) x += 10; return x; }; S.skills.smithing = toLevel(wr.level);
const cr = G.craft('r_forged_blade', sh); assert.ok(cr.ok && S.weapons.includes('forged_blade'), cr.msg); assert.match(G.craft('r_forged_blade', sh).msg, /already forged/);
assert.ok(!G.weaponsOfTier('epic').some(w => w.id === 'forged_blade'), 'not a random drop');
// whetstone
S.inv.iron_bar = 2; S.skills.smithing = toLevel(5); assert.ok(G.craft('r_whetstone', sh).ok && S.inv.whetstone === 3);
// old saves
S = fresh(); const pk = G.toPacket(); delete pk.state.meal; G.setState(G.fromPacket(JSON.stringify(pk))); assert.equal(G.S.meal, null);
console.log('smithcook ok');
