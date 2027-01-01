// v0.46.23 Reserved Lands: southern Mori for the Rift Guild, and the Ivycourt, Goldleaf and disputed estate sites. Reserve first, build later.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as G from '../js/state.js';
const rd = f => JSON.parse(fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8'));
G.setData(Object.fromEntries(fs.readdirSync(new URL('../data/', import.meta.url)).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5)).map(f => [f === 'businesses' ? 'biz' : f, rd('data/' + f + '.json')])));
const D = G.D, W = D.world, RF = D.riftguild, HS = D.k10houses, N = id => D.npcs.npcs.find(n => n.id === id), tile = (x, y) => W.rows[y][x];
const inside = (r, x, y) => x >= r[0] && x <= r[2] && y >= r[1] && y <= r[3], overlap = (a, b) => !(a[2] < b[0] || a[0] > b[2] || a[3] < b[1] || a[1] > b[3]);
const SOLID = new Set(['~', 'H', 'T', 'R', 'Q', 'J', 'V', 'A', 'Y', 'G', 'K', 'b']), walk = (x, y) => !SOLID.has(tile(x, y)) && !W.treeChars[tile(x, y)];
const rune = D.runeguild; const mori = W.places.find(p => p.id === 'rift_shore'), moriW = W.places.find(p => p.id === 'rift_shore_west');
// ---- southern Mori
assert.ok(RF.land >= 900 && RF.land <= 1200, 'about 1.5 to 2 times the Rune meadow (605): ' + RF.land);
let land = 0; const cells = new Set(); for (const [x0, y0, x1, y1] of Object.values(RF.areas)) for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { cells.add(x + ',' + y); if (tile(x, y) !== '~') land++; } assert.equal(land, RF.land, 'land count matches the map');
const plan = Object.entries(RF.plan); for (const need of ['hall', 'zelt_embassy', 'merchant_settlement', 'barracks', 'duel_courtyard', 'shooting_range', 'martial_yard', 'magic_yard', 'southern_landing', 'open_battle_ground']) assert.ok(RF.plan[need], need + ' is planned');
const BUILT_RIFT = RF.stage >= 1;   // v0.46.31: the Rift Guild is built on this plan; the strict reserve checks stop at stage 1
for (const [k, r] of plan) { for (let y = r[1]; y <= r[3]; y++) for (let x = r[0]; x <= r[2]; x++) { assert.ok(cells.has(x + ',' + y) && tile(x, y) !== '~', k + ' is on land: ' + x + ',' + y); assert.ok(BUILT_RIFT || !':P=H'.includes(tile(x, y)), k + ' holds no road: ' + x + ',' + y); assert.ok(!inside(RF.futureRoadCorridor, x, y), k + ' keeps off the road corridor'); }
  if (BUILT_RIFT) continue;
  for (const [k2, r2] of plan) if (k2 < k) assert.ok(!overlap(r, [r2[0] - 1, r2[1] - 1, r2[2] + 1, r2[3] + 1]), k + ' and ' + k2 + ' keep a tile apart');
  for (const b of W.buildings) assert.ok(!overlap(r, [b.x, b.y, b.x + b.w - 1, b.y + b.h - 1]), k + ' holds no building: ' + b.id);
  for (const s of D.platinum.signs) if (!s.id.startsWith('sign_rift_')) assert.ok(!inside(r, s.x, s.y), k + ' holds no sign: ' + s.id);
  for (const n of D.npcs.npcs) { assert.ok(!inside(r, n.x, n.y), k + ' holds no person: ' + n.id); if (n.relocate) assert.ok(!inside(r, n.relocate.x, n.relocate.y)); }
  for (const sp of W.spawns) assert.ok(!overlap(r, sp.rect), k + ' has no monster spawn: ' + sp.enemy); }
// nothing is built: no Rift building, NPC or Rift quest yet, and the space is only grass, sand and a few removable plants
assert.ok(BUILT_RIFT || (!W.buildings.some(b => /rift/i.test(b.id)) && !D.npcs.npcs.some(n => /^(sakura_kikka|miyuki_neko|shio_pinku|fani_juhoshu|dina_mitsuri|cam_pike|jin_matchwell)$/.test(n.id)), 'the Rift Guild is reserved, not built'));
if (!BUILT_RIFT) for (const [x0, y0, x1, y1] of Object.values(RF.areas)) for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const c = tile(x, y); assert.ok('.n:'.includes(c) || RF.decor.some(d => d[0] === x && d[1] === y && d[2] === c), 'natural ground at ' + x + ',' + y + ': ' + c); }
assert.ok(RF.decor.length >= 10 && (BUILT_RIFT || RF.decor.every(([x, y, c]) => tile(x, y) === c)));
// walkable from the Silkwood road down the new spine to every part of the reserve
const start = [276, 418], seen = new Set([start.join(',')]), q = [start]; while (q.length) { const [x, y] = q.pop(); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const a = x + dx, b = y + dy, k = a + ',' + b; if (!seen.has(k) && walk(a, b) && (cells.has(k) || (a >= 262 && a <= 285 && b >= 395 && b <= 420))) { seen.add(k); q.push([a, b]); } } }
for (const [k, r] of plan) assert.ok(seen.has(r[0] + ',' + r[1]) && seen.has(r[2] + ',' + r[3]), k + ' can be walked to from the Silkwood road'); assert.ok(RF.entryRoad && tile(276, 425) === ':' && tile(277, 431) === ':');
// the Rune meadow, the pier, the lantern trail, the tower and the lane gate are untouched
assert.ok(overlap(RF.areas.east, rune.meadow) === false && overlap(RF.areas.strip, rune.meadow) === false);
for (const id of ['sign_lantern_1', 'sign_lantern_2', 'sign_lantern_3', 'sign_lantern_4', 'sign_tower_door', 'sign_southern_gate']) { const s = D.platinum.signs.find(x => x.id === id); assert.ok(s && !cells.has(s.x + ',' + s.y), id); }
const moon = W.places.find(p => p.id === 'moonbell'); assert.deepEqual(moon.wildRects, [[219, 396, 233, 430], [234, 422, 262, 431]], 'the wild forest is exactly as it was');
const gate = W.gates.find(g => g.id === 'k10_lane_gate'); assert.deepEqual(gate.rect, [206, 442, 294, 443]); for (let x = 214; x <= 293; x++) { assert.equal(tile(x, 441), '~'); assert.ok(tile(x, 440) === 'n' || tile(x, 440) === '~'); }
assert.ok(mori && moriW && !mori.wild && !moriW.wild && W.places.indexOf(mori) < W.places.findIndex(p => p.id === 'moonbell'), 'the south shore is its own peaceful place');
assert.ok(BUILT_RIFT || D.platinum.signs.some(s => s.id === 'sign_rift_stakes'));
// ---- the rival houses: three reserved sites in the Central Territories
assert.equal(HS.sites.length, 3); const near = { silverbrook: W.places.find(p => p.id === 'silverbrook').rect, goldwick: W.places.find(p => p.id === 'goldwick').rect };
const BUILT = new Set(['ivycourt_manor', 'goldleaf_estate', 'disputed_estate']);   // v0.46.30 builds on these three
for (const s of HS.sites) { const r = s.rect; if (BUILT.has(s.id)) { assert.ok(HS.built && HS.built['v0.46.30'], s.id + ' is recorded as built'); continue; } assert.ok(r[2] - r[0] >= 20 && r[3] - r[1] >= 14, s.id + ' is big enough'); for (let y = r[1]; y <= r[3]; y++) for (let x = r[0]; x <= r[2]; x++) assert.ok(!'~H:P=nTRQJVAYGKb'.includes(tile(x, y)), s.id + ' is open ground (only removable plants): ' + x + ',' + y);
  for (const b of W.buildings) assert.ok(!overlap(r, [b.x - 2, b.y - 2, b.x + b.w + 1, b.y + b.h + 1]), s.id + ' keeps clear of ' + b.id); for (const n of D.npcs.npcs) assert.ok(!inside(r, n.x, n.y), s.id + ' holds no one: ' + n.id); for (const sg of D.platinum.signs) assert.ok(!inside(r, sg.x, sg.y), s.id + ' holds no sign');
  for (const sp of W.spawns) assert.ok(!overlap(r, sp.rect), s.id + ' has no monster spawn: ' + sp.enemy); for (const bf of D.k10.battlefields) assert.ok(!overlap(r, bf.rect), s.id + ' is not a battlefield'); for (const o of HS.sites) if (o.id < s.id) assert.ok(!overlap(r, o.rect)); }
const dist = (r, t) => Math.hypot((r[0] + r[2]) / 2 - (t[0] + t[2]) / 2, (r[1] + r[3]) / 2 - (t[1] + t[3]) / 2); const S = id => HS.sites.find(s => s.id === id).rect;
assert.ok(dist(S('goldleaf_estate'), near.goldwick) < 40 && dist(S('ivycourt_manor'), near.silverbrook) < 40, 'each house is beside its settlement'); assert.ok(S('disputed_estate')[0] > S('goldleaf_estate')[2] && S('disputed_estate')[2] < S('ivycourt_manor')[0], 'the disputed estate lies between the two houses');
assert.deepEqual(HS.houses.map(h => h.id), ['ivycourt', 'goldleaf']); assert.deepEqual(HS.houses[0].members, ['cana_ivycourt', 'romina_ivycourt']); assert.deepEqual(HS.houses[1].members, ['pri_goldleaf', 'ona_goldleaf']);
// ---- identities: Cana and Pri keep their ids and follower data; Siara is a Dark Elf everywhere the player reads
for (const id of ['cana_ivycourt', 'pri_goldleaf']) assert.ok(N(id) && D.followers.followers.find(f => f.id === id), id + ' keeps its id and follower card'); assert.match(N('cana_ivycourt').role, /Baroness/); assert.match(N('pri_goldleaf').role, /estate owner/);
const sia = N('sia_ambergale'), sf = D.followers.followers.find(f => f.id === 'sia_ambergale'); assert.equal(sia.species, 'Dark Elf'); assert.match(sia.role, /Dark Elf/); assert.match(sia.bio, /Dark Elf/); assert.match(sf.roleLabel, /^Dark Elf/); assert.equal(D.sprites.people.sia_ambergale.species, 'elf', 'art stays on the existing Elf framework');
const reg = JSON.stringify(rd('docs/lore/characters.json')); assert.match(reg, /Dark Elf ranger/);
for (const s of JSON.stringify([HS, RF.challenges]).split('"')) assert.doesNotMatch(s, /[\u2013\u2014]/);
console.log('Reserved lands tests passed: southern Mori (' + RF.land + ' land tiles, ' + plan.length + ' planned footprints), the three Central estate sites and the Dark Elf identity.');
