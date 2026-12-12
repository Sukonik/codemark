// v0.22.2: every sea town has a boathouse with the 5 standard boats plus 2 unique local boats; boats can be built or bought.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as G from '../js/state.js';
const rd = f => JSON.parse(fs.readFileSync(new URL('../data/' + f + '.json', import.meta.url), 'utf8'));
G.setData(Object.fromEntries(fs.readdirSync(new URL('../data/', import.meta.url)).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5)).map(f => [f === 'businesses' ? 'biz' : f, rd(f)])));
globalThis.localStorage = { setItem() {}, getItem() { return null; } };
G.setState(G.newState('T', 'H', { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] }));
const yards = Object.entries(G.D.biz.shops).filter(([, c]) => c.boatyard && !c.fleet).map(([id]) => id);
assert.ok(yards.length >= 5, 'at least five boathouses');
const std = G.boatDefs().filter(b => b.std).map(b => b.id);
assert.equal(std.length, 5, 'five standard boats');
for (const id of yards) {
  assert.ok(G.D.world.buildings.find(b => b.id === id), id + ' is on the map');
  const list = G.boatsFor(id);
  assert.equal(list.filter(b => b.std).length, 5, id + ' sells the 5 standard boats');
  assert.equal(list.filter(b => b.town === id).length, id === 'tir_boatwrights' ? 3 : 2, id + ' has its unique boats');   // Joko's Yard (v0.34) has 3
}
assert.equal(G.boatsFor('arsenale_yard').length, 12, 'the shipwright island sells 12 unique pirate ships');
assert.ok(G.boatsFor('arsenale_yard').every(b => b.perk?.text && b.art.flag), 'each pirate ship has a perk and a flag');
for (const b of G.boatDefs()) assert.ok(b.art?.hull && b.art?.shape, b.id + ' has art');
const S = G.S; S.gold = 0; assert.match(G.boatWhy('cutter'), /gold/); assert.equal(G.buildBoat('cutter'), false);
S.gold = 700; assert.equal(G.buildBoat('cutter'), true); assert.equal(S.gold, 0); assert.ok(S.boat.owned.includes('cutter'));
assert.equal(G.withThe('The Blackbeard'), 'The Blackbeard'); assert.equal(G.withThe('Saltby Skiff'), 'the Saltby Skiff');
console.log('Boathouse tests passed.');
