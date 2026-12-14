// v0.37.0 Oriomark (Kingdom 7): the terrain, the Unlit Road, four seals, the lamp posts and the lair's front gate.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as G from '../js/state.js';
const rd = f => JSON.parse(fs.readFileSync(new URL('../data/' + f + '.json', import.meta.url), 'utf8'));
G.setData(Object.fromEntries(fs.readdirSync(new URL('../data/', import.meta.url)).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5)).map(f => [f === 'businesses' ? 'biz' : f, rd(f)])));
globalThis.localStorage = { setItem() {}, getItem() { return null; } };
G.setState(G.newState('T', 'H', { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] }));
const W = G.D.world, S = G.S;
const at = (x, y) => G.tileAt(x, y);
const SOLID = new Set(['^', '~', 'T', 'R', 'Q', 'H', 'J', 'V', 'A', 'Y', 'G', 'K', 'b']);
// the road runs unbroken from Merienda Green's north gate to the lair's front
for (let y = 256; y >= -9; y--) for (const x of [815, 816]) assert.equal(at(x, y), ':', `road at ${x},${y}`);
assert.equal(at(816, -11), ':', 'the lair gate gap'); assert.equal(at(816, -14), 'P', 'the court inside');
// walking the map (seals ignored): the lair court, the coast, the Bush Wilds and the dry ground are all reachable from the road
const seen = new Set(), q = [[816, 256]]; const key = (x, y) => x + ',' + y;
while (q.length) { const [x, y] = q.pop(); if (x < 700 || x > 919 || y < -40 || y > 260 || seen.has(key(x, y))) continue; const c = at(x, y); if (c === undefined || SOLID.has(c)) continue; seen.add(key(x, y)); q.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]); }
for (const [n, x, y] of [['lair court', 816, -20], ['east beach', 894, 100], ['Bush Wilds', 740, 100], ['dry ground behind the Wilds', 740, -8], ['central kingdom', 800, 120], ['corridor', 816, 240]]) assert.ok(seen.has(key(x, y)), n + ' is reachable');
assert.ok(seen.size > 15000, 'a vast kingdom: ' + seen.size + ' tiles');
// the wilds are jungle floor, the coast is sea, no dwarves' mountain here
const count = (x0, y0, x1, y1, ch) => { let n = 0; for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (at(x, y) === ch) n++; return n; };
assert.ok(count(704, 60, 780, 160, 'j') > 1500, 'Bush Wilds are jungle'); assert.ok(count(898, -12, 919, 205, '~') > 3000, 'coastal sea');
assert.ok(count(700, -40, 919, 251, '~') > count(898, -12, 919, 205, '~'), 'billabongs too');
// places
for (const id of ['unlit_road', 'oriomark', 'bush_wilds', 'oriomark_coast', 'oriomark_lair']) assert.ok(W.places.find(p => p.id === id), id);
assert.ok(W.places.filter(p => /oriomark|bush_wilds|unlit_road/.test(p.id)).every(p => p.wild || p.id === 'oriomark_lair'), 'no town semantics yet');
assert.equal(G.placeOfTile(816, 100), 'oriomark'); assert.equal(G.placeOfTile(740, 100), 'bush_wilds'); assert.equal(G.placeOfTile(816, 240), 'unlit_road');
// four seals and four lamp posts, each post just south of its seal
const seals = W.gates.filter(g => /^k7_seal\d$/.test(g.id)); assert.equal(seals.length, 4);
const posts = W.lampPosts; assert.equal(posts.length, 4);
seals.forEach((g, i) => { assert.equal(g.flag, 'k7Lit' + (i + 1)); assert.equal(posts[i].flag, g.flag); assert.ok(posts[i].y > g.rect[1] && posts[i].y - g.rect[1] < 10, 'post ' + (i + 1) + ' is just south of its seal'); assert.ok(!SOLID.has(at(posts[i].x, posts[i].y)), 'post stands on open ground'); assert.ok(!/[—–]/.test(g.msg)); });
assert.ok(seals[0].rect[1] > seals[1].rect[1] && seals[1].rect[1] > seals[2].rect[1] && seals[2].rect[1] > seals[3].rect[1], 'seals run north');
const lair = W.gates.find(g => g.id === 'k7_lair_gate'); assert.equal(lair.flag, 'k7LairOpen'); assert.ok(!S.flags.k7LairOpen);
// relighting needs the Lamplit Folio, and is free once you have it
assert.equal(G.relightLamp('k7_lamp1'), 'nofolio'); assert.ok(!S.flags.k7Lit1);
S.inv.lamplit_folio = 1; assert.equal(G.relightLamp('k7_lamp1'), 'ok'); assert.ok(S.flags.k7Lit1); assert.equal(S.inv.lamplit_folio, 1, 'the folio is kept'); assert.equal(G.relightLamp('k7_lamp1'), 'lit'); assert.equal(G.relightLamp('nope'), 'none');
// re-sealing: never behind you, never after the bypass
for (const n of [2, 3, 4]) S.flags['k7Lit' + n] = true;
S.pos.y = (seals[1].rect[1] + 3) * 32;                       // south of seal 2: seals 2, 3, 4 are ahead of you, seal 1 is behind
assert.equal(G.resealRoad(1), 3); assert.ok(S.flags.k7Lit1, 'seal 1 is behind you and stays open'); assert.ok(!S.flags.k7Lit2 && !S.flags.k7Lit3 && !S.flags.k7Lit4);
for (const n of [2, 3, 4]) S.flags['k7Lit' + n] = true; S.pos.y = (seals[3].rect[1] - 5) * 32;   // past every seal
assert.equal(G.resealRoad(1), 0, 'nothing ahead of you to seal'); assert.ok(S.flags.k7Lit4);
S.flags.k7Lit3 = false; S.pos.y = 250 * 32; G.openRoadBypass(); assert.ok(S.flags.k7Lit3 && S.flags.k7Bypass); assert.equal(G.resealRoad(1), 0, 'no re-sealing after the bypass');
// the old map did not move
assert.equal(W.width, 920); assert.equal(W.rows.length, 870); assert.equal(G.D.world.gates.find(g => g.id === 'unlit_road_gate').flag, 'k7RoadOpen');
console.log('Oriomark tests passed (' + seen.size + ' walkable tiles).');
