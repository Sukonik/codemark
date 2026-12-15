// v0.39.1.2 Companions can be sent to any property you own (manors, Golden Society estates, built plots), out front or inside.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as G from '../js/state.js';
const rd = f => JSON.parse(fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8'));
G.setData({ ...Object.fromEntries(['world', 'skills', 'items', 'crops', 'businesses', 'crest', 'quests', 'npcs', 'familiar', 'magic', 'alignment', 'controls', 'addons', 'land', 'guilds', 'weapons', 'buffs', 'enchant', 'gear', 'chests', 'followers', 'music', 'boats', 'bards', 'treasure', 'sea', 'ventures', 'staff', 'recipes', 'market', 'estates', 'interiors', 'pets', 'bonds', 'occupations', 'culture', 'hevents', 'furniture'].map(f => { try { return [f === 'businesses' ? 'biz' : f, rd('data/' + f + '.json')]; } catch { return [f, {}]; } })) });
globalThis.localStorage = { setItem() {}, getItem() { return null; } };
G.setState(G.newState('T', 'H', { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] }));
const S = G.S; S.gold = 99999;
assert.equal(G.petPlaces().length, 0, 'nothing owned, nowhere to send them');
assert.ok(G.buyVenture('crimson_hibiscus').ok); assert.ok(G.petPlaces().some(p => p.id === 'manor:crimson_hibiscus' && p.name === 'Crimson Hibiscus Manor'), 'a manor is a place');
const eid = Object.keys(G.D.estates.members)[0]; S.estates.owned[eid] = { since: 1 }; assert.ok(G.petPlaces().some(p => p.id === 'estate:' + eid && p.inside), 'a Golden Society estate has an interior');
S.castle.dogs.push('collie'); S.castle.dog = 'collie'; S.pets.cats.push('cat_bengal'); S.pets.eagles.push('eagle_tawny');
for (const id of ['collie', 'cat_bengal', 'eagle_tawny']) { assert.ok(G.dogSend(id, 'manor:crimson_hibiscus'), id + ' to the manor'); assert.equal(G.dogHome(id), 'manor:crimson_hibiscus'); assert.ok(!G.petInside(id)); }
assert.ok(G.dogSend('collie', 'estate:' + eid, true) && G.petInside('collie') && G.dogHome('collie') === 'estate:' + eid, 'inside an estate');
assert.ok(G.dogSend('collie', 'manor:crimson_hibiscus', true) && !G.petInside('collie'), 'a manor has no interior yet, so out front');
assert.ok(!G.dogSend('collie', 'manor:nowhere'), 'no such place'); assert.ok(G.dogsAtHome().some(d => d.id === 'collie'));
G.dogSend('collie', null); assert.ok(!G.dogHome('collie'));
const dest = G.destinations().find(d => d.id === 'manor:crimson_hibiscus'); assert.ok(dest, 'followers can wait at a manor too');
console.log('Pet places tests passed.');
