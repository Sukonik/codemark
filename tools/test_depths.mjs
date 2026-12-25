// v0.25.5 Hammerdeep depths: the Gem Vault, gem cutting, gem seams, the deep lake dock and cave fishing.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as G from '../js/state.js';
const rd = f => JSON.parse(fs.readFileSync(new URL('../data/' + f + '.json', import.meta.url), 'utf8'));
G.setData(Object.fromEntries(fs.readdirSync(new URL('../data/', import.meta.url)).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5)).map(f => [f === 'businesses' ? 'biz' : f, rd(f)])));
globalThis.localStorage = { setItem() {}, getItem() { return null; } };
G.setState(G.newState('T', 'H', { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] }));
const D = G.D, S = G.S; let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };
const W = D.world;
// the vault is carved after every other row, so nothing moved
const v = W.dungeons.find(d => d.id === 'gem_vault'); ok(v && v.origin[1] > 640, 'the vault sits below Hammerdeep');
ok(W.dungeons.length === 12 && G.dungeonDef('gem_vault') && G.bossOf('gem_vault').id === 'geode_colossus', 'boss and dungeon linked');
const row = (x, y) => W.rows[y][x]; ok(row(...v.enter) === 'P' && row(...v.exit) === 'P', 'the vault floor is open');
ok(['%', ':'].includes(row(v.entrance[0], v.entrance[1] + 1)) || row(v.entrance[0], v.entrance[1] + 1) === '%', 'the door has floor in front');
const b = G.bossOf('gem_vault'); ok(b.mechanic === 'eye' && b.eye.exposedMult > 1 && b.since === 'v0.25.5' && b.art === 'geode_colossus', 'an eye boss with paper-cut art');
ok(!/—/.test(JSON.stringify(b.intro) + JSON.stringify(b.defeat)), 'no em dashes');
// the lake dock
const dock = W.buildings.find(x => x.id === 'deep_lake_dock'); ok(dock && D.biz.shops.deep_lake_dock, 'dock building and shop');
ok(W.rows[622].slice(233, 247).split('').every(c => c === '='), 'the pier runs out over the water'); ok(W.rows[621][240] === '~' && W.rows[623][240] === '~', 'water on both sides of the pier');
ok(W.places.find(p => p.id === 'hammerdeep'), 'Hammerdeep place');
// gem seams
const seams = W.rows.slice(578, 640).join('').split('Q').length - 1; ok(seams >= 12, 'gem seams in the rock: ' + seams);
const rock = D.items.resources.Q; ok(D.items.resources.R.bonus.item === 'buzzstone', 'rocks elsewhere keep the buzzstone bonus');
ok(rock.skill === 'mining' && rock.item === 'ore', 'a seam is a rock');
const hb = rock.bonus.find(x => x.place === 'hammerdeep'); ok(hb && hb.item.every(i => G.item(i)), 'seam bonus items are real');
G.S.pos.x = 200 * 32; G.S.pos.y = 610 * 32; ok(G.placeNow() === 'hammerdeep', 'standing in Hammerdeep');
ok(hb.item.includes(G.miningBonus(rock, () => 0)), 'a seam gives a rough gem'); ok(G.miningBonus(rock, () => 0.99) === null, 'and not every swing');
// cave fishing uses its own table
const f = D.items.fishing; ok(f.places.hammerdeep.every(c => G.item(c.item)), 'cave fish are real items');
ok(['blind_cavefish', 'pale_perch', 'glow_eel', 'moonscale_carp', 'old_boot'].includes(G.rollCatch(10, () => 0.1)), 'deep lake catch');
G.S.pos.x = 100 * 32; G.S.pos.y = 20 * 32; ok(!['blind_cavefish', 'glow_eel', 'moonscale_carp', 'pale_perch'].includes(G.rollCatch(10, () => 0.1)), 'the sea catch is unchanged');
// gem cutting
ok(D.skills.skills.find(s => s.id === 'gemcutting') && S.skills.gemcutting === 0, 'the gemcutting skill');
const st = D.recipes.stations.gembench; ok(st && st.skill === 'gemcutting' && st.shops.includes('gem_cutters_hall'), 'the gem bench');
ok(W.buildings.find(x => x.id === 'gem_cutters_hall').kind === 'shop', 'the hall is a shop now');
for (const g of ['amethyst', 'emerald', 'sapphire', 'ruby', 'diamond']) {
  const r = D.recipes.recipes.find(x => x.id === 'r_cut_' + g); ok(r && r.needs['rough_' + g] === 1 && r.makes['cut_' + g] === 1, 'cut recipe ' + g);
  ok(G.item('cut_' + g).value > G.item('rough_' + g).value * 2, 'cutting pays for ' + g);
  ok(D.gear.gear.find(x => x.id === g + '_pendant')?.crafted, 'pendant ' + g); ok(D.biz.shops.hd_market.buys.includes('cut_' + g), 'the market buys cut ' + g);
}
S.inv = { rough_amethyst: 1 }; S.skills.gemcutting = 0; let res = G.craft('r_cut_amethyst', 'gem_cutters_hall'); ok(res.ok && S.inv.cut_amethyst === 1 && S.skills.gemcutting > 0, 'a cut works and gives xp');
ok(!G.craft('r_cut_diamond', 'gem_cutters_hall').ok, 'diamond needs level and stone');
S.inv = { cut_amethyst: 1, iron_bar: 1 }; S.skills.gemcutting = 100000; res = G.craft('r_pendant_amethyst', 'gem_cutters_hall'); ok(res.ok && S.gearOwned.includes('amethyst_pendant'), 'a pendant is made');
// old saves
const old = G.newState('T', 'H', { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] }); delete old.skills.gemcutting; G.setState(G.migrate(JSON.parse(JSON.stringify(old)))); ok(G.S.skills.gemcutting === 0, 'old saves get the skill');
// quests and deeds
for (const q of ['rough_start', 'lake_lamp']) { const Q = D.quests.quests.find(x => x.id === q); ok(Q && Q.steps.every(s => !s.wait || s.mapTargets), q); ok(D.npcs.npcs.find(x => x.id === Q.giver).quest === q, q + ' linked'); }
for (const d of ['depths:vault', 'depths:cutter', 'depths:lake']) ok(D.crest.deeds.find(x => x.id === d), d);
ok(!JSON.stringify([D.quests.quests.filter(q => ['rough_start', 'lake_lamp'].includes(q.id)), D.bosses]).includes('\u2014'), 'no em dashes in the new text');
console.log(`depths: ${n} checks passed`);
