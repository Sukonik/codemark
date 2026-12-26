// v0.45.4 Kingdom 9: sixteen estate sites, the southern jungle with two L trails, the Hidden Stone, Kagemori Village and island wildlife.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as G from '../js/state.js';
const rd = f => JSON.parse(fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8'));
G.setData(Object.fromEntries(fs.readdirSync(new URL('../data/', import.meta.url)).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5)).map(f => [f === 'businesses' ? 'biz' : f, rd('data/' + f + '.json')])));
globalThis.localStorage = { setItem() {}, getItem() { return null; } };
const fresh = () => { G.setState(G.newState('T', 'H', { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] })); G.S.followers.cap = 6; return G.S; };
const D = G.D;
fresh(); const W = D.world, tile = (x, y) => W.rows[y][x], P = D.platinum;
const SOLID = new Set(['κ', '^', '~', 'T', 'R', 'Q', 'H', 'J', 'V', 'A', 'Y', 'G', 'K', 'b']); const walk = (x, y, stoneOpen) => { const c = tile(x, y); if (c === undefined || SOLID.has(c) || W.treeChars[c]) return false; if (!stoneOpen && P.stones.some(s => s.x === x && s.y === y)) return false; return true; };
const bfs = (from, stoneOpen) => { const seen = new Set([from.join(',')]), q = [from]; while (q.length) { const [x, y] = q.pop(); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const a = x + dx, b = y + dy, k = a + ',' + b; if (!seen.has(k) && a >= 198 && a <= 289 && b >= 108 && b <= 298 && (walk(a, b, stoneOpen) || tile(a, b) === '=')) { seen.add(k); q.push([a, b]); } } } return seen; };
const fromPier = bfs([271, 141], false), fromPierOpen = bfs([271, 141], true);
// sixteen sites
assert.equal(P.sites.length, 16); assert.deepEqual(P.sites.map(s => s.id), Array.from({ length: 16 }, (_, i) => String(i + 1).padStart(2, '0')));
const byD = {}; for (const s of P.sites) (byD[s.district] ||= []).push(s.id); assert.deepEqual(Object.fromEntries(Object.entries(byD).map(([k, v]) => [k, v.length])), { central: 3, harbor: 2, orchid: 4, highlands: 2, moonwater: 2, plains: 1, emerald: 2 });
for (const s of P.sites) { assert.ok(s.proposed && s.manor && s.staff > 0 && s.gold.length === 2); const [x0, y0, x1, y1] = s.rect; assert.equal(x1 - x0, 9); assert.equal(y1 - y0, 6); for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) assert.ok(walk(x, y), `${s.id} pad ${x},${y} is open ground: ${tile(x, y)}`); assert.ok(fromPier.has(`${x0 + 5},${y1 + 1}`) || fromPier.has(`${x0 + 5},${y1}`), s.id + ' reachable on foot'); }
for (let i = 0; i < 16; i++) for (let j = i + 1; j < 16; j++) { const a = P.sites[i].rect, b = P.sites[j].rect; assert.ok(a[2] < b[0] || b[2] < a[0] || a[3] < b[1] || b[3] < a[1], `${P.sites[i].id} and ${P.sites[j].id} do not overlap`); }
for (const b of W.buildings.filter(b => (b.id.startsWith('pt_') && !b.id.startsWith('pt_manor_')) || b.id.startsWith('nv_'))) for (const s of P.sites) { const r = s.rect; assert.ok(b.x + b.w < r[0] || b.x > r[2] || b.y + b.h < r[1] || b.y > r[3], b.id + ' clear of site ' + s.id); }
// the last two border the two jungle entrances, at opposing ends
const e = Object.fromEntries(P.jungle.entrances.map(x => [x.id, x])); assert.ok(e.west.x < 230 && e.east.x > 260, 'opposite ends'); for (const id of ['west', 'east']) { const en = e[id], s = P.sites.find(q => q.id === en.estate).rect; assert.ok(['15', '16'].includes(en.estate)); const dx = Math.max(s[0] - en.x, 0, en.x - s[2]), dy = Math.max(s[1] - en.y, 0, en.y - s[3]); assert.ok(dx <= 4 && dy <= 4, id + ' estate borders its entrance (' + dx + ',' + dy + ')'); assert.ok(walk(en.x, en.y) && fromPier.has(en.x + ',' + en.y), id + ' entrance reachable'); }
// both trails are L shaped and meet in the stone glade; the stone hides the way to the village
const [gx0, gy0, gx1, gy1] = P.jungle.glade; assert.ok(fromPier.has(`${gx0},${gy0 + 2}`) && fromPier.has(`${gx1},${gy0 + 2}`), 'the glade is reachable by foot');
let trailTurns = 0; const trail = (x, y0, y1, x1) => { for (let y = y0; y <= y1; y++) assert.ok(walk(x, y), 'trail down ' + x + ',' + y); for (let x2 = Math.min(x, x1); x2 <= Math.max(x, x1); x2++) assert.ok(walk(x2, y1), 'trail across ' + x2 + ',' + y1); trailTurns++; };
trail(224, 252, 260, 242); trail(263, 252, 260, 249); assert.equal(trailTurns, 2, 'two L trails');
for (const s of P.stones) { assert.equal(tile(s.x, s.y), ':', 'the path runs under the stone'); assert.ok(s.y > gy1, 'the stone is on the glade wall'); }
const v = P.jungle.village; const inV = k => { const [x, y] = k.split(',').map(Number); return x >= v[0] && x <= v[2] && y >= v[1] + 5 && y <= v[3]; };
assert.ok(![...fromPier].some(inV), 'before the stone moves, nobody walks to the village'); assert.ok([...fromPierOpen].some(inV), 'after the stone moves, the village is reachable on foot');
assert.ok(fromPierOpen.has('247,283') && fromPierOpen.has('247,285') && [...fromPierOpen].filter(inV).length > 150, 'the village plaza and streets');
for (const b of W.buildings.filter(b => b.id.startsWith('nv_'))) assert.ok(fromPierOpen.has(b.door.join(',')), b.id + ' door reachable once the stone is gone');
// nothing else leads in: the jungle belt is walled by trees and thick jungle
let openJ = 0; for (let y = 256; y <= 278; y++) for (let x = 210; x <= 278; x++) if (walk(x, y) && !(x >= 222 && x <= 226) && !(x >= 262 && x <= 266) && !(y >= 257 && y <= 263) && !(x >= 244 && x <= 248 && y >= 264)) openJ++; assert.ok(openJ < 700, 'dense jungle: ' + openJ);
// signs
assert.ok(P.signs.length >= 3 && P.signs.every(s => !s.id.startsWith('sign_site_')), 'estate boards come down when the manor is built'); for (const s of P.signs) { assert.ok(walk(s.x, s.y) || tile(s.x, s.y) === '.', s.id); assert.ok(s.lines.length >= 2 && !/\u2014/.test(JSON.stringify(s))); }
// wildlife
const A = D.animals.animals; for (const id of ['mountain_boar', 'highland_stag', 'jade_barking_deer', 'jade_pheasant', 'island_rabbit', 'moonwater_duck']) { assert.equal(A[id].kind, 'wild'); assert.ok(A[id].drops.length && A[id].hp > 0 && D.sprites.animals[id].recipe.name === A[id].name); }
for (const id of ['jade_mountain_bear', 'island_macaque', 'platinum_blue_magpie', 'emerald_pangolin']) { assert.equal(A[id].kind, 'watch'); assert.ok(A[id].blurb && D.sprites.animals[id]); assert.ok(!A[id].drops && !A[id].hp, 'never hunted'); }
const zones = W.fauna.filter(f => f.zone.startsWith('pt_') && !f.zone.startsWith('pt_beach_')); assert.ok(zones.length >= 12); for (const z of zones) { assert.ok(D.sprites.animals[z.animal], z.animal); const r = z.rect; assert.ok(r[0] >= 204 && r[2] <= 282 && r[1] >= 118 && r[3] <= 296, z.zone); }
assert.equal(G.huntTarget === undefined, true);
// photographing
const ph = G.photograph('jade_mountain_bear'); assert.ok(ph.first && ph.count === 1); const g0 = G.S.gold; const ph2 = G.photograph('jade_mountain_bear'); assert.ok(!ph2.first && ph2.count === 2 && G.S.gold === g0, 'gold only for the first picture'); assert.equal(G.photograph('mountain_boar'), null, 'huntable animals are not photographed'); assert.equal(G.wildlifeList().length, 8); assert.equal(G.wildlifeList().filter(r => r.seen).length, 1);
const old = JSON.parse(JSON.stringify(G.S)); delete old.wildlife; G.setState(old); assert.deepEqual(G.S.wildlife, { seen: {} });
const w = fs.readFileSync(new URL('../js/world.js', import.meta.url), 'utf8'); assert.ok(/pushStone\(st\)/.test(w) && /makeStones\(\)/.test(w) && /'Photograph'/.test(w));
console.log('Kingdom 9 south tests passed: sixteen sites, L trails, Hidden Stone, Kagemori, wildlife.');
