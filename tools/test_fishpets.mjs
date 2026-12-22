// v0.33.1 reef fish pets (DRAFT).
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as G from '../js/state.js';
const rd = f => JSON.parse(fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8'));
G.setData(Object.fromEntries(fs.readdirSync(new URL('../data/', import.meta.url)).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5)).map(f => [f === 'businesses' ? 'biz' : f, rd('data/' + f + '.json')])));
globalThis.localStorage = { setItem() {}, getItem() { return null; } };
G.setState(G.newState('T', 'H', { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] }));
const D = G.D, W = D.world, S = G.S, tile = (x, y) => W.rows[y][x];
const fishes = D.pets.fishes; assert.equal(fishes.length, 25); assert.equal(new Set(fishes.map(f=>f.id)).size,25);
for (const f of fishes) { assert.ok(f.id.startsWith('fish_') && f.price > 0 && f.color && f.fin && f.stripe && !/—/.test(f.blurb), f.id); assert.ok(f.temper === 'bold' ? f.traits?.hit > 0 && f.traits.everyMs > 0 : G.item(f.finds), f.id + ' temper'); }
assert.ok(fishes.some(f => f.temper === 'bold') && fishes.some(f => f.temper === 'calm'), 'some bold, some calm');
assert.equal(D.biz.shops.cs_fish_shop.pets, 'fish'); assert.ok(W.buildings.find(b => b.id === 'cs_fish_shop'));
assert.ok(D.npcs.npcs.find(n => n.id === 'nyi_ratih' && n.proposed));
assert.ok(S.prefs.fishPets === false && S.pets.fishes.length === 0 && 'fish' in S.pets.out);
S.gold = 5000; let r = G.petBuy('fish', 'fish_clownfish'); assert.ok(r.ok, r.msg); assert.equal(G.petOutId('fish'), 'fish_clownfish'); assert.equal(G.petKind('fish_clownfish'), 'fish');
assert.ok(!G.petBuy('fish', 'fish_clownfish').ok, 'already owned');
G.petBuy('fish', 'fish_blue_tang'); assert.equal(G.petOutId('fish'), 'fish_clownfish', 'second fish waits');
assert.ok(G.petCall('fish_blue_tang')); assert.equal(G.petOutId('fish'), 'fish_blue_tang');
const before = S.inv.coral_shard || 0; assert.equal(G.fishFind('fish_blue_tang'), 'coral_shard'); assert.equal(S.inv.coral_shard, before + 1);
assert.ok(!G.fishOn()); G.setPref('fishPets', true); assert.ok(G.fishOn()); G.setPref('fishPets', false); assert.ok(!G.fishOn()); G.setPref('fishPets', true);
console.log('Fish pet tests passed.');

// All 25 species can defend, but calm companions cannot initiate a fight.
const scale=[2,1,4,3,1,1,4,2,3,4,1,1,2,2,1,3,4,3,4,3,2,4,3,1,3];
fishes.forEach((f,i)=>{assert.equal(f.damage,scale[i],f.id);assert.equal(G.fishBehavior(f.id).hit,scale[i]);assert.equal(G.fishCanAttack(f.id),f.temper==='bold');assert.ok(G.fishCanAttack(f.id,true));if(f.temper==='calm'){assert.ok(G.item(f.finds));assert.equal(G.fishBehavior(f.id).attackMs,2600);}});
assert.equal(G.fishBehavior('fish_moray').hit,4);
