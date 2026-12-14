// v0.38.17 The Unclaimed Fortune: refusing the rival's reward leaves a cache (two weapons, banknotes, a bank deed) and opens the Eighth Signal Gate.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as G from '../js/state.js';
const rd = f => JSON.parse(fs.readFileSync(new URL('../data/' + f + '.json', import.meta.url), 'utf8'));
G.setData(Object.fromEntries(['world', 'skills', 'items', 'crops', 'businesses', 'crest', 'quests', 'npcs', 'familiar', 'magic', 'alignment', 'controls', 'addons', 'land', 'guilds', 'weapons', 'buffs', 'enchant', 'gear', 'chests', 'followers', 'music', 'boats', 'bards', 'treasure', 'sea', 'golden_society', 'estates', 'k7story', 'seazones'].map(f => [f === 'businesses' ? 'biz' : f === 'golden_society' ? 'golden' : f, rd(f)])));
globalThis.localStorage = { setItem() {}, getItem() { return null; } };
G.setState(G.newState('T', 'H', { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] })); const S = G.S, D = G.D;
assert.ok(!G.k7CacheOpen(), 'nothing to open before you refuse');
assert.ok(G.k7Refuse() && S.flags.k7Refused && !G.k7Refuse(), 'refusing counts once');
const r = G.k7CacheOpen(); assert.ok(r); assert.ok(S.inv.banknote_stack === 1 && S.inv.bank_deed === 1); assert.ok(S.weapons?.owned?.includes?.('tranter_revolver') || G.hasWeapon?.('tranter_revolver') || JSON.stringify(S).includes('tranter_revolver'));
assert.ok(S.flags.k8Open && S.flags.k7CacheOpened); assert.ok(!G.k7CacheOpen(), 'claimable once');
assert.ok(G.item('banknote_stack').quest && G.item('bank_deed').quest, 'quest items can never be sold');
for (const id of ['tranter_revolver', 'blacksmith_knife']) { const w = G.weaponDef(id); assert.ok(w && w.unique && w.tier === 'super', id); }
assert.equal(G.weaponDef('tranter_revolver').humGold, 5); assert.equal(G.weaponDef('blacksmith_knife').armorBonus, 0.5);
const C = D.k7story.cache; for (const l of [...C.hint, ...C.open, C.surprise, C.empty]) assert.ok(!/—/.test(l));
const W = D.world, N0 = W.north.rows.length, tile = (x, y) => [...W.north.rows, ...W.rows][y + N0][x];
const gate = W.gates.find(g => g.id === 'k8_gateway'); assert.equal(gate.flag, 'k8Open');
for (let x = 690; x <= 715; x++) for (let y = 40; y <= 43; y++) assert.ok('.=n'.includes(tile(x, y)), `tunnel ${x},${y}`);
assert.equal(tile(684, 41), '~'); assert.ok(W.docks.some(d => d.id === 'k8_landing'));
assert.ok(D.seazones.zones.some(z => z.id === 'sz_uncharted'));
assert.ok('P'.includes(tile(C.x, C.y)), 'the cache is on lair floor');
// the old save keeps loading
const old = JSON.parse(JSON.stringify(S)); delete old.flags.k8Open; assert.ok(G.migrate(old).flags);
console.log('Outlaw cache tests passed.');
