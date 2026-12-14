// v0.17.1 the Dog Shop, more breeds, and sending dogs to guard any house in Aldermark.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as G from '../js/state.js';
const rd = f => JSON.parse(fs.readFileSync(new URL('../data/' + f + '.json', import.meta.url), 'utf8'));
const files = fs.readdirSync(new URL('../data/', import.meta.url)).filter(f => f.endsWith('.json')).map(f => f.replace('.json', ''));
G.setData(Object.fromEntries(files.map(f => [f === 'businesses' ? 'biz' : f, rd(f)])));
globalThis.localStorage = { setItem() {}, getItem() { return null; } };
const crest = { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] };
const fresh = () => { G.setState(G.newState('T', 'H', crest)); return G.S; };
let S = fresh(); const D = G.D, C = D.castle;
// the shop and the breeds
const shop = D.world.buildings.find(b => b.id === 'dog_shop'); assert.ok(shop && shop.kind === 'shop' && D.biz.shops.dog_shop.dogs);
assert.equal(G.placeOfTile(shop.x, shop.y), 'gateway'); for (const b of D.world.buildings) if (b.id !== 'dog_shop') assert.ok(shop.x + shop.w < b.x || b.x + b.w < shop.x || shop.y + shop.h < b.y || b.y + b.h < shop.y, 'dog shop clear of ' + b.id);
assert.equal(D.world.rows[shop.door[1]][shop.door[0]], '.', 'the door opens onto open ground');
assert.ok(C.dogs.breeds.length >= 9, 'more breeds'); const cols = new Set();
for (const b of C.dogs.breeds) { assert.ok(b.price > 0 && b.blurb && b.color); const a = D.sprites.animals[b.id]; assert.ok(a && /^dog(_|$)/.test(a.recipe.variant), b.id + ' sprite'); cols.add(a.recipe.primary + a.recipe.accent); assert.doesNotMatch(b.blurb, /[–—]/); }
assert.equal(cols.size, C.dogs.breeds.length, 'each breed has its own look');
// six homes besides the mansion
const homes = D.land.plots.filter(p => p.prebuilt && !p.id.startsWith('inh_') && !/castle|keep|stonecrown|mansion/i.test(p.prebuilt) && C.dogs.homePlaces.includes(p.place)); assert.equal(homes.length, 6, 'six homes besides the mansion and castles');
// buy at the shop, no castle needed
assert.ok(!G.dogBuy('collie').ok, 'only at the shop'); S.gold = 5000; assert.ok(!G.dogBuy('akita').ok, 'castle breeds need the castle kennel');
assert.ok(G.dogBuy('collie', true).ok && !G.dogBuy('collie', true).ok); assert.ok(G.dogBuy('akita', true).ok, 'the shop sells every breed'); assert.equal(S.castle.dog, 'collie', 'first dog comes along');
S.gold = 10; assert.ok(!G.dogBuy('shepherd', true).ok, 'needs gold');
// send a dog to a house
assert.ok(!G.dogSend('collie', 'al_hunting_lodge'), 'not owned yet'); assert.equal(G.homesOwned().length, 0);
S.pos = { x: 130 * 32, y: 214 * 32 }; S.gold = 99999; assert.ok(G.buyPlot('al_hunting_lodge')); S.pos = { x: 60 * 32, y: 211 * 32 }; assert.ok(G.buyPlot('al_wardwood_cabin'));
assert.equal(G.homesOwned().length, 2);
assert.ok(G.dogSend('collie', 'al_hunting_lodge')); assert.equal(G.dogHome('collie'), 'al_hunting_lodge'); assert.equal(S.castle.dog, null, 'it left your side');
assert.ok(G.dogSend('akita', 'al_hunting_lodge') && G.dogSend('akita', 'al_wardwood_cabin')); assert.equal(G.dogsAtHome().length, 2);
assert.ok(!G.dogSend('akita', 'nope') && !G.dogSend('pointer', 'al_hunting_lodge'));
const g0 = S.gold; G.advance(1440); assert.equal(S.gold - g0, 2 * C.dogs.homeGold, 'each guard dog earns its keep');
assert.ok(G.dogSet('collie') && G.dogHome('collie') === null && S.castle.dog === 'collie', 'bring it back');
assert.ok(G.dogSend('collie', null) && S.castle.dog === null && G.dogsAtHome().length === 1);
// old saves
S = fresh(); const pk = G.toPacket(); delete pk.state.castle.homes; G.setState(G.fromPacket(JSON.stringify(pk))); assert.deepEqual(G.S.castle.homes, {});
console.log('dogshop ok');
