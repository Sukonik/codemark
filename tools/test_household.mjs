// v0.38.16 Living Estates: followers live inside or outside owned homes, with capacities, a daily schedule and a way back into the party.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as G from '../js/state.js';
const rd = f => JSON.parse(fs.readFileSync(new URL('../data/' + f + '.json', import.meta.url), 'utf8'));
G.setData(Object.fromEntries(['world', 'skills', 'items', 'crops', 'businesses', 'crest', 'quests', 'npcs', 'familiar', 'magic', 'alignment', 'controls', 'addons', 'land', 'guilds', 'weapons', 'buffs', 'enchant', 'gear', 'chests', 'followers', 'music', 'boats', 'bards', 'treasure', 'sea', 'golden_society', 'estates', 'interiors', 'properties'].map(f => [f === 'businesses' ? 'biz' : f === 'golden_society' ? 'golden' : f, rd(f)])));
globalThis.localStorage = { setItem() {}, getItem() { return null; } };
const crest = { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] };
G.setState(G.newState('T', 'H', crest)); const S = G.S, D = G.D;
assert.deepEqual(S.household, { where: {} });
const old = JSON.parse(JSON.stringify(S)); delete old.household; assert.deepEqual(G.migrate(old).household, { where: {} }, 'old saves get the field');
const h = G.homeFor('gia_rosavelle'); assert.ok(h); assert.equal(G.homeCap(h).in, 10); assert.equal(G.homeDest(h), 'estate:gia_rosavelle');
assert.ok(!G.householdAssign('gia_rosavelle', h, 'in').ok, 'a home you do not own');
G.grantEstate('gia_rosavelle'); assert.ok(G.homeOwned(h));
S.followers.party = ['gia_rosavelle', 'kira_kingswell']; for (const id of S.followers.party) S.markbook.met[id] ||= { first: 1, last: 1, affection: 0, today: 0, todayDay: 0 };
let r = G.householdAssign('kira_kingswell', h, 'in'); assert.ok(r.ok, r.msg); assert.deepEqual(S.followers.party, ['gia_rosavelle'], 'a resident leaves the party');
assert.equal(S.followers.waiting.kira_kingswell, 'estate:gia_rosavelle'); assert.equal(G.residentsOf(h)[0].where, 'in');
S.time.min = 23 * 60; let slot = G.residentSlot('kira_kingswell'); assert.equal(slot.room, 'Bedroom'); S.time.min = 10 * 60; assert.equal(G.residentSlot('kira_kingswell').room, h.rooms[2].name);
S.time.min = 7 * 60; slot = G.residentSlot('kira_kingswell'); assert.equal(slot.room, 'Parlor');
const tx = Math.floor(slot.x / 32), ty = Math.floor(slot.y / 32); assert.ok(D.world.rows[ty][tx] !== 'H' && tx >= h.origin[0] && ty >= h.origin[1], 'stands on open floor inside the home');
const dest = G.destinations().find(d => d.id === 'estate:gia_rosavelle'); const b = D.world.buildings.find(x => x.estate === 'gia_rosavelle'); assert.deepEqual([dest.x, dest.y], [b.door[0], b.door[1] + 1], 'outside residents wait at the front door');
// capacity
for (let i = 0; i < 3; i++) { const id = ['klea_kingswell', 'kora_kingswell', 'madi_bellrose'][i]; S.followers.party.push(id); S.markbook.met[id] ||= { first: 1, last: 1, affection: 0, today: 0, todayDay: 0 }; }
G.HOME_CAP.estate.out = 1; assert.ok(G.householdAssign('klea_kingswell', h, 'out').ok); assert.ok(!G.householdAssign('kora_kingswell', h, 'out').ok, 'outside is full'); G.HOME_CAP.estate.out = 5;
// back into the party, and the cap of four still holds
S.followers.party = ['gia_rosavelle']; r = G.residentRejoin('kira_kingswell'); assert.ok(r.ok, r.msg); assert.ok(S.followers.party.includes('kira_kingswell') && !S.followers.waiting.kira_kingswell && !S.household.where.kira_kingswell);
S.followers.party = ['gia_rosavelle', 'kira_kingswell', 'kora_kingswell', 'madi_bellrose']; delete S.household.where.klea_kingswell; S.followers.waiting.klea_kingswell = 'estate:gia_rosavelle'; assert.ok(!G.residentRejoin('klea_kingswell').ok, 'party full');
assert.ok(G.propertyList().some(p => p.dest === 'estate:gia_rosavelle'));
console.log('Household tests passed.');
