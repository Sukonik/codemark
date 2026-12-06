// v0.18.0 companion pets: names, counts, call/wait/camp, dungeon preference, the 4-pet cap, nearest shop.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as G from '../js/state.js';
const rd = f => JSON.parse(fs.readFileSync(new URL('../data/' + f + '.json', import.meta.url), 'utf8'));
const files = fs.readdirSync(new URL('../data/', import.meta.url)).filter(f => f.endsWith('.json')).map(f => f.replace('.json', ''));
G.setData(Object.fromEntries(files.map(f => [f === 'businesses' ? 'biz' : f, rd(f)])));
globalThis.localStorage = { setItem() {}, getItem() { return null; } };
const crest = { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] };
G.setState(G.newState('T', 'H', crest)); const S = G.S;
assert.deepEqual(S.pets, { names: {}, spots: {}, last: null, dungeon: 'wait' }, 'new field in defaults');
// old save without pets still loads
const old = JSON.parse(JSON.stringify(S)); delete old.pets; const m = G.migrate(old); assert.equal(m.pets.dungeon, 'wait');
// counts and cap
assert.equal(G.PET_CAP, 4); assert.equal(G.HORSE_CAP(), 6); assert.equal(G.petsOwned(), 0);
S.gold = 99999; for (const id of ['collie', 'beagle', 'labrador', 'husky']) assert.ok(G.dogBuy(id, true).ok, id);
assert.equal(G.petsOwned(), 4); assert.ok(!G.dogBuy('akita', true).ok && /4 pets/.test(G.dogBuy('akita', true).msg), 'cap of 4');
// names
assert.equal(G.dogName('collie'), 'Collie'); assert.ok(G.renameDog('collie', '  Rex ')); assert.equal(G.dogName('collie'), 'Rex'); assert.ok(!G.renameDog('akita', 'x'), 'not owned'); assert.ok(!G.renameDog('collie', ''));
// call, wait, camp
assert.equal(S.castle.dog, 'collie'); assert.equal(G.dogState('collie'), 'with you');
assert.ok(G.dogWait(100.4, 200.6)); assert.equal(S.castle.dog, null); assert.deepEqual(G.dogSpot('collie'), { x: 100, y: 201, auto: false }); assert.equal(G.dogState('collie'), 'waiting'); assert.equal(G.dogsWaiting().length, 1);
assert.ok(G.dogCall('collie')); assert.equal(S.castle.dog, 'collie'); assert.equal(G.dogSpot('collie'), null);
G.dogWait(5, 5); assert.ok(G.dogCall('beagle'), 'calling another dog works'); assert.equal(S.castle.dog, 'beagle'); assert.equal(G.dogState('collie'), 'waiting');
assert.ok(G.dogCamp()); assert.equal(S.castle.dog, null); assert.equal(G.dogState('beagle'), 'at camp'); assert.ok(G.dogCall('collie')); assert.equal(G.dogActive(), 'collie');
// houses
S.land.plots.al_wardwood_cabin = { bp: 'wardwood_cabin', done: true }; G.dogCall('husky'); assert.ok(G.homesOwned().length >= 1, 'a house to send to'); const hid = G.homesOwned()[0].id;
assert.ok(G.dogSend('husky', hid)); assert.equal(G.dogState('husky'), 'at a house'); assert.ok(G.dogCall('husky'), 'calling pulls it from the house'); assert.equal(G.dogHome('husky'), null);
// dungeon preference
G.setDungeonPref('along'); assert.equal(S.pets.dungeon, 'along'); G.setDungeonPref('nonsense'); assert.equal(S.pets.dungeon, 'wait');
// nearest shop and ranch
S.pos.x = 70 * 32; S.pos.y = 170 * 32; const n = G.nearestPlace('dog_shop'); assert.ok(n && n.name === 'Dog Shop' && n.tiles > 0 && n.dir.includes('north'), JSON.stringify(n)); assert.ok(G.nearestPlace('hartfield_barn').name);
// horse names
S.mounts.horse = { name: 'Biscuit', bond: 0, fed: { day: 0, n: 0 } }; assert.ok(G.renameHorseAt(0, 'Ember')); assert.equal(G.horse().name, 'Ember');
console.log('pets ok');
