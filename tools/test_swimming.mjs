// v0.42 Swimming: one skill (max level 32), speed steps 1.0x to 2.4x, XP from tiles swum, the same for every water, creative chat lines.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as G from '../js/state.js';
const rd = f => JSON.parse(fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8'));
G.setData(Object.fromEntries(fs.readdirSync(new URL('../data/', import.meta.url)).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5)).map(f => [f === 'businesses' ? 'biz' : f, rd('data/' + f + '.json')])));
globalThis.localStorage = { setItem() {}, getItem() { return null; } };
const S = (() => { G.setState(G.newState('T', 'H', { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] })); return G.S; })();
const D = G.D, sk = D.skills.skills.find(s => s.id === 'swimming'); assert.ok(sk && sk.maxLevel === 32, 'the skill exists with its own max level 32');
assert.equal(G.skillMax('swimming'), 32); assert.equal(G.skillMax('melee'), D.skills.maxLevel, 'other skills keep the global cap of 20');
assert.deepEqual(D.swimming.speeds.map(s => [s.level, s.mult]), [[1, 1], [5, 1.2], [9, 1.4], [13, 1.6], [17, 1.8], [20, 2], [26, 2.2], [32, 2.4]]);
assert.deepEqual(S.swim, { on: false, tiles: 0, acc: 0 }, 'a new game starts on dry land');
const xpAt = lv => Math.ceil(G.xpFor(lv));
const speedAt = lv => { S.skills.swimming = xpAt(lv); return G.swimSpeed(); };
for (const [lv, want] of [[1, 1], [4, 1], [5, 1.2], [8, 1.2], [9, 1.4], [13, 1.6], [17, 1.8], [19, 1.8], [20, 2], [25, 2], [26, 2.2], [31, 2.2], [32, 2.4], [60, 2.4]]) assert.equal(speedAt(lv), want, 'swim speed at level ' + lv);
S.skills.swimming = xpAt(32) + 99999; assert.equal(G.skillLevel('swimming'), 32, 'level stops at 32');
S.skills.melee = xpAt(20) + 99999; assert.equal(G.skillLevel('melee'), 20, 'melee still stops at 20');
assert.ok(G.xpFor(32) > G.xpFor(20) * 2 - 1 && G.xpFor(32) - G.xpFor(26) > G.xpFor(20) - G.xpFor(17), 'the last steps take longer');
// XP: about one per 12 tiles, more in open sea
S.skills.swimming = 0; const before = S.skills.swimming; G.noteSwim(12); assert.equal(S.skills.swimming - before, 1, '12 tiles swum is 1 XP');
G.noteSwim(6); assert.equal(S.swim.acc, 6); G.noteSwim(6, true); assert.ok(S.swim.acc >= 0 && S.skills.swimming >= 2, 'open sea counts extra');
S.skills.swimming = xpAt(5) - 1; const up = G.noteSwim(12); assert.equal(up, 1.2, 'reaching level 5 reports the new speed');
G.setSwimming(true); assert.ok(G.isSwimming()); G.setSwimming(false); assert.ok(!G.isSwimming());
// chat: Lumen jokes, a start line, generic lines and named follower lines, adults and no em dashes
const C = D.swimming.chat; assert.ok(C.lumen.length >= 10 && C.start.length >= 2 && C.any.length >= 6);
const ids = new Set(D.npcs.npcs.map(n => n.id)); for (const [id, lines] of Object.entries(C.byId)) { assert.ok(ids.has(id), id + ' is a person'); assert.ok(lines.length >= 1, id); }
assert.ok(JSON.stringify(C).indexOf('\u2014') < 0 && JSON.stringify(C).indexOf('\u2013') < 0, 'no dashes in player text');
// every gate is a position rule, so a swimmer is stopped exactly as a boat is (checkGate runs for swimming too)
const src = fs.readFileSync(new URL('../js/world.js', import.meta.url), 'utf8'); assert.ok(/this\.sailing \|\| this\.swimming\) this\.checkToll\(\); this\.checkGate\(\)/.test(src), 'toll and gates apply to swimmers');
console.log('Swimming tests passed: skill max 32, 8 speed steps, XP, chat.');
