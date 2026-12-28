// v0.12.6 Paper Design: every mob is a proper v6 design, animals, zones, hunting and tending.
// Run: node tools/test_paper.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as G from '../js/state.js';
import { SOLID } from '../js/textures.js';
import { normalizeRecipe, isHuman } from '../sprite-studio/versions/v6/engine.js';

const rd = f => JSON.parse(fs.readFileSync(new URL('../data/' + f + '.json', import.meta.url), 'utf8'));
G.setData(Object.fromEntries(['world', 'skills', 'items', 'crops', 'businesses', 'crest', 'quests', 'npcs', 'familiar', 'magic', 'alignment', 'controls', 'addons', 'land', 'guilds', 'weapons', 'buffs', 'archive', 'sprites', 'houses', 'bards', 'animals'].map(k => [k === 'businesses' ? 'biz' : k, rd(k)])));
globalThis.localStorage = { setItem() {}, getItem() { return null; } };
const crest = { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'star', marks: [] };
const fresh = () => { G.setState(G.newState('Test', 'Hero', crest)); return G.S; };
const D = G.D, W = D.world, M = D.sprites.mobs, A = D.sprites.animals;
// ---- every enemy in the world is on v6, with a matching design (no stand-ins) ----
const STAND_IN = new Set(['Snow Lynx', 'Silverback', 'Venom Serpent', 'Cinder Drake', 'Micro Monster', 'Little Imp', 'Stone Golem', 'Forest Spider', 'Moss Golem', 'Gray Wolf', 'Amber Fox']);
const must = { black_bear: 'black_bear', jungle_centaur: 'centaur', mire_crocodile: 'crocodile', velociraptor: 'raptor', goober_goblin: 'goblin', evil_pixy: 'pixy', mossback_ogre: 'ogre', vine_lurker: 'vine', rot_mother: 'rot_mother', rot_hound: 'rot_hound', jungle_dog: 'dog', mermaid: 'mermaid' };
for (const id of new Set(W.spawns.map(s => s.enemy))) { if (D.items.enemies[id]?.cutout) continue; /* v0.22.4: the sea cutouts are drawn in textures.js */
  assert.ok(M[id], id + ' is on v6'); const r = normalizeRecipe(M[id].recipe); assert.ok(r.version === 6 && r.preset.animation_frames.idle >= 1 && r.preset.animation_frames.walk >= 1 && r.preset.animation_frames.action >= 1, id);
  assert.ok([-1, 0, 1].includes(M[id].face), id + ' has a facing');
  if (must[id]) { assert.equal(M[id].recipe.variant, must[id], id + ' has its own design'); assert.ok(!STAND_IN.has(M[id].recipe.name), id + ' is not a stand-in'); }
}
assert.equal(M.mire_archer.recipe.prop, 'bow'); assert.ok(isHuman(normalizeRecipe(M.mire_archer.recipe)));
// ---- animals ----
const farm = ['sheep', 'cow', 'hen', 'rooster', 'duck', 'horse', 'pig', 'goat'], wild = ['deer', 'rabbit', 'mink', 'skunk', 'fox'];
for (const id of [...farm, ...wild]) { assert.ok(A[id] && D.animals.animals[id], id); assert.equal(A[id].recipe.category, 'fauna'); assert.equal(D.animals.animals[id].kind, farm.includes(id) ? 'farm' : 'wild'); assert.ok(normalizeRecipe(A[id].recipe).preset.animation_frames.walk >= 1); }
for (const id of wild) { const a = D.animals.animals[id]; assert.ok(a.hp >= 1 && a.flee > 0 && a.drops.length); for (const dr of a.drops) assert.ok(G.item(dr.item), dr.item); }
for (const id of farm) { const t = D.animals.animals[id].tend; if (t.item) assert.ok(G.item(t.item), t.item); }
// ---- zones: on open ground, in the Marches, away from hostile mobs ----
const blocked = new Set(); for (const b of W.buildings) for (let j = b.y; j < b.y + b.h; j++) for (let i = b.x; i < b.x + b.w; i++) blocked.add(i + ',' + j);
const open = (x, y) => W.rows[y]?.[x] && !SOLID.has(W.rows[y][x]) && W.rows[y][x] !== '~' && !blocked.has(x + ',' + y);
const MARCH = W.places.find(p => p.id === 'marches').rect;
for (const z of W.fauna) {
  assert.ok(A[z.animal], z.animal); if (z.zone.startsWith('rare_') || z.zone.startsWith('pt_') || /^(orchard_|gold_|lodge_|lyceria_|reach_)/.test(z.zone) || z.zone.endsWith('_pasture') || z.zone.startsWith('lw_') || z.zone.startsWith('cl_') || z.zone.startsWith('dr_') || z.zone.startsWith('ws_')) continue; assert.ok(z.rect[0] >= MARCH[0] && z.rect[2] <= MARCH[2] && z.rect[1] >= MARCH[1] && z.rect[3] <= MARCH[3], z.zone + ' is in the Marches');
  let n = 0; for (let y = z.rect[1]; y <= z.rect[3]; y++) for (let x = z.rect[0]; x <= z.rect[2]; x++) if (open(x, y)) n++; assert.ok(n >= z.max * 6, z.zone + ' has room for its ' + z.animal);
  if (z.zone.startsWith('wardwood')) continue;   // the woods may keep a couple of weak slimes
  for (const s of W.spawns) { const [x0, y0, x1, y1] = s.rect; assert.ok(x1 < z.rect[0] || x0 > z.rect[2] || y1 < z.rect[1] || y0 > z.rect[3], z.zone + ' shares ground with ' + s.enemy); }
}
for (const id of ['hartfield_barn', 'ashcombe_farmhouse']) assert.ok(W.buildings.find(b => b.id === id && b.kind === 'hall'), id);
// ---- tending and hunting ----
fresh(); G.S.time.day = 3; const uid = 'ashcombe:hen:1';
assert.equal(G.tendWhy(uid, 'hen'), 'Own a plot of land first'); G.S.land.plots.test = { since: 1 };
assert.equal(G.tendWhy(uid, 'hen'), ''); const r = G.tendAnimal(uid, 'hen'); assert.equal(r.item, 'egg'); assert.equal(G.S.inv.egg, 1); assert.equal(G.tendWhy(uid, 'hen'), 'Already tended today');
G.S.time.day = 4; assert.equal(G.tendWhy(uid, 'hen'), ''); assert.equal(G.tendWhy('x', 'deer'), 'Not a farm animal');
G.tendAnimal('hartfield:cow:1', 'cow'); assert.equal(G.S.inv.milk, 2);
const drops = G.huntDrops('deer'); assert.ok(G.S.inv.venison >= 2 && G.S.inv.hide >= 1 && drops.length >= 2); assert.equal(G.S.stats.kills.deer, 1);
assert.ok(D.biz.shops.kingsreach_market.buys.includes('wool') && D.biz.shops.kingsreach_market.buys.includes('fur'), 'the Royal Market buys animal goods');
// ---- old saves gain animals ----
const old = JSON.parse(fs.readFileSync(new URL('./saves/era14-v0123-knights.json', import.meta.url), 'utf8')); G.setState(G.fromPacket(old)); assert.deepEqual(G.S.animals, { tended: {} });
assert.ok(!JSON.stringify([D.animals, D.items]).includes('—'), 'no em dashes');
console.log('Paper design tests passed.');
