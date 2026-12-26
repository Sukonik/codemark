// v0.45.5 Outfit presets: six slots for you and your followers, apply, clear, and back to default outfits.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as G from '../js/state.js';
const rd = f => JSON.parse(fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8'));
G.setData(Object.fromEntries(fs.readdirSync(new URL('../data/', import.meta.url)).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5)).map(f => [f === 'businesses' ? 'biz' : f, rd('data/' + f + '.json')])));
globalThis.localStorage = { setItem() {}, getItem() { return null; } };
const fresh = () => { G.setState(G.newState('T', 'H', { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] })); G.S.followers.cap = 6; return G.S; };
const D = G.D;
const S = fresh(); const fol = D.followers.followers.filter(f => G.followerWardrobeAvailable(f.id)).slice(0, 2).map(f => f.id); assert.equal(fol.length, 2, 'two followers with wardrobes');
for (const id of fol) { S.markbook.met[id] = { first: 1, last: 1, affection: 0, today: 0, todayDay: 0 }; S.followers.party.push(id); }
assert.deepEqual(G.PRESET_SLOTS, [1, 2, 3, 4, 5, 6]); assert.equal(G.savePreset(7), false); assert.equal(G.applyPreset(1), null, 'an empty slot does nothing');
// own a swim style and a casual style that fit each person, dress everyone, save as 1
const fits = (id, set) => G.wardrobeStyles(set).find(st => G.styleFits(st, id) && (st.free || st.item) && !st.exclusiveTo); const own = (id, set) => { const st = fits(id, set); if (st.item) S.inv[st.item] = 1; return st; };
const people = ['you', ...fol]; const swim = {}, casual = {}; for (const id of people) { swim[id] = own(id, 'swim'); casual[id] = own(id, 'casual'); }
for (const id of people) { assert.ok(G.setOutfit(id, 'swim', swim[id].id), 'swim for ' + id); G.setWornSet(id, 'swim'); }
assert.ok(G.savePreset(1)); const p1 = G.outfitPreset(1); assert.deepEqual(Object.keys(p1.people).sort(), [...people].sort()); for (const id of people) assert.equal(p1.people[id].worn, 'swim');
// everyone changes to casual and saves as 2
for (const id of people) { assert.ok(G.setOutfit(id, 'casual', casual[id].id)); G.setWornSet(id, 'casual'); } assert.ok(G.savePreset(2));
for (const id of people) assert.equal(G.wornSet(id), 'casual');
// apply 1: everybody is back in swimwear
let r = G.applyPreset(1); assert.equal(r.applied, 3); assert.equal(r.skipped, 0); for (const id of people) { assert.equal(G.wornSet(id), 'swim'); assert.equal(G.outfitChoice(id).style.id, swim[id].id); }
r = G.applyPreset(2); for (const id of people) assert.equal(G.wornSet(id), 'casual');
// a follower who left the party is skipped, the rest are dressed
S.followers.party = S.followers.party.filter(x => x !== fol[0]); S.markbook.met[fol[0]] = undefined; delete S.markbook.met[fol[0]]; r = G.applyPreset(1); assert.equal(r.applied, 2); assert.equal(r.skipped, 1);
// a style you no longer own is skipped but the preset still applies
S.followers.party.push(fol[0]); S.markbook.met[fol[0]] = { first: 1, last: 1, affection: 0, today: 0, todayDay: 0 }; if (swim.you.item) delete S.inv[swim.you.item]; G.setWornSet('you', 'casual'); r = G.applyPreset(1); assert.ok(r.applied >= 2);
// default outfits for the party: followers go back to everyday, you are left alone
for (const id of fol) G.setWornSet(id, 'formal' in {} ? 'formal' : 'swim'); G.setWornSet('you', 'casual'); const n = G.partyToDefault(); assert.equal(n, 2); for (const id of fol) assert.equal(G.wornSet(id), 'everyday'); assert.equal(G.wornSet('you'), 'casual', 'you are not changed');
// clearing and slots
assert.ok(G.clearPreset(2) && !G.outfitPreset(2)); assert.equal(G.clearPreset(2), false); for (const n2 of [3, 4, 5, 6]) assert.ok(G.savePreset(n2)); assert.equal(Object.keys(S.wardrobe.presets).length, 5);
// survives save and load, and old saves get an empty set of presets
const copy = JSON.parse(JSON.stringify(G.toPacket().state)); G.setState(copy); assert.ok(G.outfitPreset(1) && G.outfitPreset(6));
const old = JSON.parse(JSON.stringify(G.S)); delete old.wardrobe.presets; G.setState(old); assert.deepEqual(G.S.wardrobe.presets, {});
const ui = fs.readFileSync(new URL('../js/ui.js', import.meta.url), 'utf8'); for (const k of ['🤖', 'Wearing Every Day Clothes', 'Return my Party to Default Outfits', 'data-w="preset-save"', 'data-w="preset-apply"', 'presetsHtml']) assert.ok(ui.includes(k), k);
console.log('Outfit presets tests passed: six slots, apply, clear, party defaults, old saves.');
