// v0.24.5 desert wildlife: eight huntable animals on their own hours, and the twelve Gobi mobs.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as G from '../js/state.js';
const rd = f => JSON.parse(fs.readFileSync(new URL('../data/' + f + '.json', import.meta.url), 'utf8'));
G.setData(Object.fromEntries(fs.readdirSync(new URL('../data/', import.meta.url)).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5)).map(f => [f === 'businesses' ? 'biz' : f, rd(f)])));
globalThis.localStorage = { setItem() {}, getItem() { return null; } };
G.setState(G.newState('T', 'H', { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] }));
const D = G.D, W = D.world;
const AN = ['galah_cockatoo', 'sahara_frog', 'gazelle', 'fennec_fox', 'horned_viper', 'ibex_male', 'ibex_female', 'ibex_kid'];
for (const id of AN) { assert.ok(D.animals.animals[id] && D.animals.animals[id].kind === 'wild', id); assert.ok(D.sprites.animals[id], 'sprite ' + id); for (const d of D.animals.animals[id].drops) assert.ok(G.item(d.item), d.item); assert.ok(W.fauna.some(z => z.animal === id), 'zone ' + id); }
const BR = W.places.find(p => p.id === 'barren_reach').rect;
for (const z of W.fauna.filter(z => z.zone.startsWith('reach_'))) assert.ok(z.rect[0] >= BR[0] && z.rect[2] <= BR[2] && z.rect[1] >= BR[1] && z.rect[3] <= BR[3], z.animal + ' stays in the Reach');
assert.ok(W.fauna.find(z => z.animal === 'fennec_fox').hours, 'the fennec fox keeps night hours'); assert.ok(W.fauna.find(z => z.animal === 'gazelle').hours);
// the twelve Gobi mobs
const GM = { death_worm: ['super', 104], gobi_bear: ['super', 92], dune_wraith: ['super', 88], saxaul_treant: ['super', 100], snow_leopard: ['epic', 38], bone_vulture: ['epic', 36], argali_ram: ['epic', 36], sand_stalker: ['epic', 34], saiga_antelope: ['common', 32], dune_viper: ['common', 20], shadow_cat: ['common', 22], sand_jerboa: ['common', 20] };
assert.equal(Object.keys(GM).length, 12);
for (const [id, [tier, size]] of Object.entries(GM)) { const e = G.enemyDef(id); assert.ok(e && e.tier === tier, id + ' tier'); assert.equal(D.sprites.mobs[id].size, size, id + ' is ' + size + ' px'); assert.ok(G.item(e.drop), e.drop); assert.ok(e.hp > 0 && e.damage > 0 && e.xp > 0); const sp = W.spawns.filter(s => s.enemy === id); assert.ok(sp.length, 'spawn ' + id); for (const s of sp) { assert.ok(s.rect[0] >= BR[0] && s.rect[2] <= BR[2] && s.rect[1] >= BR[1] && s.rect[3] <= BR[3], id + ' in the Reach'); assert.ok(s.rect[1] > 472, id + ' stays off the caravan road and the town strip'); assert.ok(s.hours, id + ' keeps hours'); if (tier === 'super') assert.ok(s.respawnMin >= 300 && s.max === 1, id + ' is a rare boss'); } }
assert.equal(Object.values(GM).filter(v => v[0] === 'super').length, 4, 'four bosses');
// heat: not everything comes out at noon
const noon = id => W.spawns.find(s => s.enemy === id).hours; assert.ok(G.inHours(0, noon('shadow_cat')) && !G.inHours(12, noon('shadow_cat')), 'shadow cats hunt at night'); assert.ok(G.inHours(12, noon('death_worm')) && !G.inHours(2, noon('death_worm')));
console.log('desert life ok');
