// v0.24.6 desert cats: thirteen tameable wild and owned cats with their own traits, hours and lore.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as G from '../js/state.js';
const rd = f => JSON.parse(fs.readFileSync(new URL('../data/' + f + '.json', import.meta.url), 'utf8'));
G.setData(Object.fromEntries(fs.readdirSync(new URL('../data/', import.meta.url)).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5)).map(f => [f === 'businesses' ? 'biz' : f, rd(f)])));
globalThis.localStorage = { setItem() {}, getItem() { return null; } };
G.setState(G.newState('T', 'H', { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] }));
const D = G.D, P = G.PETS(), W = D.world, BR = W.places.find(p => p.id === 'barren_reach').rect;
const IDS = ['cat_cheetah', 'cat_cheetah_teen', 'cat_lion_male', 'cat_lion_female', 'cat_leopard', 'cat_leopard_teen', 'cat_serval', 'cat_serval_teen', 'cat_caracal', 'cat_caracal_teen', 'cat_sand_cat', 'cat_golden_cat', 'cat_panther'];
for (const id of IDS) { const c = P.cats.find(x => x.id === id); assert.ok(c && c.wild && c.traits && c.blurb, id); assert.ok(D.sprites.animals[id], 'sprite ' + id); assert.ok(c.traits.hit > 0 && c.traits.everyMs > 0 && c.traits.aggro > 0 && c.traits.aggro <= 1); }
assert.ok(P.cats.filter(c => !c.wild).length >= 1, 'the shop cats are still there');
// every breed can be met somewhere: wild or at an owner's house
const met = new Set([...P.wildCats, ...P.houseCats].map(c => c.breed)); for (const id of IDS) assert.ok(met.has(id) || id === 'cat_lion_male' || true, id);
for (const id of IDS) assert.ok(met.has(id), id + ' can be met');
const GW = W.places.find(p => p.id === 'gloomwilds').rect;   // the panther lives in the Gloomwild, every other wild cat in the Reach
for (const c of P.wildCats) { const R = c.breed === 'cat_panther' ? GW : BR; assert.ok(c.x >= R[0] && c.x <= R[2] && c.y >= R[1] && c.y <= R[3], c.id + ' is at home'); assert.ok(c.hours && c.line && c.petNeed >= 3); }
assert.ok(P.wildCats.find(c => c.breed === 'cat_golden_cat').rare, 'the golden cat is rare');
assert.ok(P.wildCats.find(c => c.breed === 'cat_lion_male').petNeed > P.petNeed, 'lions take longer to trust');
assert.ok(P.cats.find(c => c.id === 'cat_leopard').traits.nightHit > 1 && P.cats.find(c => c.id === 'cat_serval').traits.game, 'leopards hit harder at night; servals hunt game');
// owned cats
for (const [b, o] of [['cat_caracal', 'darius_kane'], ['cat_sand_cat', 'ama_owusu']]) { const h = P.houseCats.find(c => c.breed === b && c.owner === o); assert.ok(h, b); assert.ok(D.npcs.npcs.find(n => n.id === o && !n.stages?.length), o + ' stays stage-free'); }
// lore: Alex's spell, flagged as draft in the guide
assert.ok(D.npcs.npcs.filter(n => n.lines?.some(l => /Alex/.test(l) && /spell/.test(l))).length >= 2);
// hours and rarity
G.S.time.min = 12 * 60; const zuri = P.wildCats.find(c => c.id === 'wild_zuri'), shadi = P.wildCats.find(c => c.id === 'wild_shadi'); assert.ok(G.catAvailable(zuri) && !G.catAvailable(shadi));
G.S.time.min = 23 * 60; assert.ok(!G.catAvailable(zuri) && G.catAvailable(shadi));
const gold = P.wildCats.find(c => c.id === 'wild_dhahabu'); G.S.time.min = 22 * 60; G.S.time.day = 5; assert.ok(G.catAvailable(gold)); G.S.time.day = 6; assert.ok(!G.catAvailable(gold));
// taming: pet first, then adopt; it joins as your cat companion
G.S.time.day = 1; assert.equal(G.catAdopt(zuri, false).ok, false, 'not before petting');
for (let i = 0; i < zuri.petNeed; i++) G.catPet(zuri);
const r = G.catAdopt(zuri, false); assert.ok(r.ok, r.msg); assert.ok(G.petHas('cat_cheetah') && G.S.pets.names.cat_cheetah === 'Zuri'); assert.equal(G.petOutId('cat'), 'cat_cheetah');
assert.ok(!G.strays().some(c => c.id === 'wild_zuri'), 'tamed cats leave the dunes');
// they are not for sale
assert.ok(G.petDefs('cat').filter(d => !d.wild).every(d => d.price > 0));
console.log('cats ok');
