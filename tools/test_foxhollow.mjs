// v0.22.1 Foxhollow: the second beastfolk town, its pass, the road between the towns, the night bonus.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as G from '../js/state.js';

const rd = f => JSON.parse(fs.readFileSync(new URL('../data/' + f + '.json', import.meta.url), 'utf8'));
const files = fs.readdirSync(new URL('../data/', import.meta.url)).filter(f => f.endsWith('.json')).map(f => f.replace('.json', ''));
G.setData(Object.fromEntries(files.map(f => [f === 'businesses' ? 'biz' : f, rd(f)])));
globalThis.localStorage = { setItem() {}, getItem() { return null; } };
const crest = { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] };
G.setState(G.newState('T', 'H', crest)); const S = G.S;
const W = G.D.world, npcs = G.D.npcs.npcs;
const tile = (x, y) => W.rows[y][x];

const place = W.places.find(p => p.id === 'foxhollow'); assert.ok(place);
assert.ok(W.places.findIndex(p => p.id === 'foxhollow') < W.places.findIndex(p => p.id === 'dustwind_plain'));
for (const id of ['fox_lanternburrow', 'fox_moot', 'fox_fence', 'fox_stash', 'fox_nightwatch']) { const b = W.buildings.find(x => x.id === id); assert.ok(b, id); assert.equal(b.look, 'burrow'); assert.ok(b.x >= place.rect[0] && b.x + b.w <= place.rect[2] && b.y + b.h <= place.rect[3], id + ' inside'); }
for (const id of ['fox_moot', 'fox_fence', 'fox_lanternburrow']) assert.equal(G.D.biz.shops[id].beast, 'foxhollow');
const gate = W.gates.find(g => g.id === 'foxhollow_gate'); assert.equal(gate.flag, G.BF().gate.foxhollow.flag); assert.equal(tile(gate.rect[0], gate.rect[1]), ':', 'the gate stands on the pass');

// the pass keeper: Hawkfall's word (10 standing) or the Quiet Knives
const gk = npcs.find(n => n.id === 'fox_gatekeeper');
assert.equal(G.npcStage(gk), undefined, 'shut to a stranger');
G.bfGain('hawkfall', 10); assert.ok(G.npcStage(gk), 'open on Hawkfall\'s word');
S.beastfolk.hawkfall.standing = 0; assert.equal(G.npcStage(gk), undefined);
S.guilds.quietknives = { joined: 1 }; assert.ok(G.npcStage(gk), 'open to a Quiet Knife'); delete S.guilds.quietknives;
for (const id of ['fox_gatekeeper', 'fox_elder', 'fox_innkeeper', 'fox_trader', 'fox_kit']) { const n = npcs.find(x => x.id === id); assert.ok(n && n.proposed, id); assert.ok(G.D.sprites.people[id], id + ' recipe'); }

// the Wanderers' Road links both passes: the west pass road and the east pass road are walkable and joined
const walk = (x0, y0, x1, y1) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) assert.ok(tile(x, y) === ':', `road at ${x},${y}`); };
walk(62, 430, 104, 431); walk(106, 419, 147, 420); walk(146, 410, 147, 420); walk(44, 404, 45, 429);

// night market: a bonus after dark, on top of tiers, only at Foxhollow
G.give('fox_pelt', 100);
S.time.min = 12 * 60; const day = G.bfSellPerk('fox_fence'); S.time.min = 22 * 60; const night = G.bfSellPerk('fox_fence');
assert.ok(night > day && Math.abs(night - day - 0.05) < 1e-9, 'night adds 5%'); assert.equal(G.bfSellPerk('store'), 0);
assert.ok(G.bfGreet('foxhollow'));
const c = G.bfTown('foxhollow').contracts[0]; G.give(c.item, c.n); const g0 = S.gold; assert.ok(G.bfDeliver('foxhollow', c.id)); assert.equal(S.gold, g0 + c.gold);
// each town keeps its own standing
assert.notEqual(G.bfStanding('foxhollow'), G.bfStanding('hawkfall'));
console.log('foxhollow ok');
