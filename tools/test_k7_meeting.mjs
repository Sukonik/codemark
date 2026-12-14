// v0.38.6 Alex and Jon: the meeting in the lair.
import assert from 'node:assert/strict';
import fs from 'node:fs';
const rd = f => JSON.parse(fs.readFileSync(new URL('../data/' + f + '.json', import.meta.url), 'utf8'));
import * as G from '../js/state.js';
G.setData(Object.fromEntries(['world', 'skills', 'items', 'crops', 'businesses', 'crest', 'quests', 'npcs', 'familiar', 'magic', 'alignment', 'controls', 'addons', 'land', 'guilds', 'weapons', 'buffs', 'enchant', 'gear', 'chests', 'followers', 'music', 'boats', 'bards', 'treasure', 'sea', 'properties', 'k7story', 'jon'].map(f => [f === 'businesses' ? 'biz' : f === 'golden_society' ? 'golden' : f, rd(f)])));
globalThis.localStorage = { setItem() {}, getItem() { return null; } };
const crest = { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] };
G.setState(G.newState('T', 'H', crest)); const S = G.S, D = G.D;
const W = D.world, d = W.dungeons.find(x => x.id === 'alex_lair'), tile = (x, y) => W.rows[y]?.[x];
// the two people stand on lair floor at the marks, Jon deeper than Alex, Jon hidden until the meeting
const alex = D.npcs.npcs.find(n => n.id === 'alex_oriomark'), jon = D.npcs.npcs.find(n => n.id === 'jon_lair');
assert.ok(alex && jon && alex.still && jon.still); assert.deepEqual([alex.x, alex.y], d.marks.alex); assert.deepEqual([jon.x, jon.y], d.marks.jon);
assert.equal(tile(alex.x, alex.y), 'P'); assert.equal(tile(jon.x, jon.y), 'P'); assert.equal(jon.needsFlag, 'k7Met');
for (const id of ['alex_oriomark', 'jon_lair']) assert.ok(rd('sprites').people[id], 'art recipe ' + id);
// the script: every line is a string, no dashes, both choices have labels
const C = D.k7story; const all = JSON.stringify(C); assert.ok(!/[–—]/.test(all), 'no em or en dashes');
for (const k of ['meet', 'joinSay', 'noSay']) assert.ok(C.alex[k].length >= 2); for (const k of ['step', 'yesSay', 'declineSay', 'joinWarn']) assert.ok(C.jon[k].length >= 2);
for (const k of ['join', 'help', 'sovereign']) { assert.ok(C.alex.ready[k]); assert.ok(C.jon.ready[k]); }
// state: new games start at 'start'; the choices set the stage and a flag; old saves get the field from defaults
assert.equal(G.k7stage(), 'start'); assert.deepEqual(S.k7story, { stage: 'start' });
G.k7Decide('refused'); assert.equal(G.k7stage(), 'refused'); G.k7Decide('help'); assert.equal(G.k7stage(), 'help'); assert.ok(S.flags.k7Stage_help);
G.k7Decide('sovereign'); assert.equal(G.k7stage(), 'sovereign'); G.k7Decide('join'); assert.equal(G.k7stage(), 'join');
// the lair is a walk-in dungeon, so the meeting can happen
assert.ok(G.dungeonDef('alex_lair'));
console.log('Alex and Jon meeting tests passed.');
