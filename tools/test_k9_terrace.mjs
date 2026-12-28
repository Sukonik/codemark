// v0.46.1 Kingdom 9: the Platinum Terrace, its bridge, annex pavilions, hamlet, plots, and the south pier and lane toward Kingdom 10.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as G from '../js/state.js';
const rd = f => JSON.parse(fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8'));
G.setData(Object.fromEntries(fs.readdirSync(new URL('../data/', import.meta.url)).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5)).map(f => [f === 'businesses' ? 'biz' : f, rd('data/' + f + '.json')])));
globalThis.localStorage = { setItem() {}, getItem() { return null; } };
const fresh = () => { G.setState(G.newState('T', 'H', { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] })); G.S.followers.cap = 6; return G.S; };
const D = G.D;
fresh(); const W = D.world, P = D.platinum, tile = (x, y) => W.rows[y][x];
const SOLID = new Set(['κ', '^', '~', 'T', 'R', 'Q', 'H', 'J', 'V', 'A', 'Y', 'G', 'K', 'b']); const walk = (x, y) => { const c = tile(x, y); return !SOLID.has(c) && !W.treeChars[c]; };
const reach = from => { const seen = new Set([from.join(',')]), q = [from]; while (q.length) { const [x, y] = q.pop(); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const a = x + dx, b = y + dy, k = a + ',' + b; if (!seen.has(k) && a >= 204 && a <= 324 && b >= 117 && b <= 270 && (walk(a, b) || tile(a, b) === '=')) { seen.add(k); q.push([a, b]); } } } return seen; };
const seen = reach([271, 141]);
// the bridge: planks over water, joined at both ends, and the terrace is reachable on foot from the pier
for (let x = 281; x <= 293; x++) for (const y of [186, 187]) assert.equal(tile(x, y), '=', `bridge ${x},${y}`); assert.ok(tile(280, 186) !== '~' && tile(294, 186) !== '~', 'land at both ends');
assert.ok(seen.has('306,186') && seen.has('306,250') && seen.has('300,188'), 'the terrace is reachable by the bridge');
let land = 0; for (let y = 164; y <= 260; y++) for (let x = 291; x <= 321; x++) if (seen.has(x + ',' + y)) land++; assert.ok(land > 1200, 'a real extension: ' + land + ' walkable tiles');
for (const id of ['pt_terrace', 'pt_terrace_gardens', 'pt_terrace_shore', 'pt_terrace_bridge']) assert.ok(W.places.find(p => p.id === id), id);
// more pavilions: eight on the terrace for estates the island had no room for
const annex = P.pools.filter(p => p.annex); assert.equal(annex.length, 8); assert.equal(P.pools.length, 12); assert.deepEqual(P.pools.map(p => p.estate).sort(), ['01', '02', '03', '04', '05', '10', '11', '12', '13', '14', '15', '16'], 'twelve houses with pavilions');
for (const p of annex) { assert.ok(p.deck[0] >= 293 && p.deck[2] <= 319, p.id + ' on the terrace'); assert.ok(seen.has(p.service.join(',')), p.id + ' lounge reachable'); }
// the south pier and the lane toward Kingdom 10 stay closed
const dk = W.docks.find(d => d.id === 'terrace_pier'); assert.ok(dk && tile(...dk.launch) === '~'); for (let y = dk.rect[1]; y <= dk.rect[3]; y++) assert.equal(tile(306, y), '=', 'pier plank ' + y); assert.ok(seen.has('306,259'), 'the pier starts on dry land');
const gate = W.gates.find(g => g.id === 'isles_lane_gate'); assert.ok(gate && gate.flag === 'islesOpen' && !G.S.flags.islesOpen && tile(...gate.back) === '~'); const g10 = W.gates.find(g => g.id === 'k10_lane_gate'); assert.ok(g10 && g10.flag === 'k10Open' && !G.S.flags.k10Open && tile(...g10.back) === '~', 'Kingdom 10 stays closed at the south end of the Southern Sea');
const water = (x, y, gateClosed) => tile(x, y) === '~' && !(gateClosed && x >= gate.rect[0] && x <= gate.rect[2] && y >= gate.rect[1] && y <= gate.rect[3]);
const flood = (from, closed) => { const s = new Set([from.join(',')]), q = [from]; while (q.length) { const [x, y] = q.pop(); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const a = x + dx, b = y + dy, k = a + ',' + b; if (!s.has(k) && a >= 190 && a <= 340 && b >= 100 && b <= 300 && water(a, b, closed)) { s.add(k); q.push([a, b]); } } } return s; };
const sea = flood(dk.launch, true); assert.ok(sea.has('304,260'), 'the pier water runs up to the terrace shore'); assert.ok(sea.has('306,287') && !sea.has('306,291'), 'the gate stops boats at y 288');
assert.ok(flood(dk.launch, false).has('306,296'), 'open, the lane runs on south');
assert.ok(D.seazones.zones.find(z => z.id === 'sz_terrace_lane') && D.seazones.zones.find(z => z.id === 'sz_terrace_channel')); assert.equal(G.seaZoneAt(306, 270).id, 'sz_terrace_lane');
// plots and signs; the rock rim to Sunmere is intact
assert.equal(P.plots.length, 2); for (const p of P.plots) { const r = p.rect; for (let y = r[1]; y <= r[3]; y++) for (let x = r[0]; x <= r[2]; x++) assert.ok(walk(x, y), 'plot ' + p.id); }
for (let y = 160; y <= 262; y++) assert.notEqual(tile(325, y), '~', 'the channel stops short of Sunmere at ' + y); assert.ok(P.signs.some(s => s.id === 'sign_terrace_pier') && P.future.flag === 'k10Open');
for (const id of ['eh_16_1', 'eh_16_2', 'eh_16_3']) { const b = W.buildings.find(x => x.id === id); assert.ok(b && seen.has(b.door.join(',')) && D.biz.shops[id], id); }
assert.ok(!/\u2014/.test(JSON.stringify([P.signs.filter(s => /terrace/.test(s.id)), gate])));
for (const f of ['js/state.js', 'js/world.js', 'js/ui.js']) assert.ok(!/flags\.k10Open\s*=(?!=)/.test(fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8').replace(/^.*rev -> next \(v0\.46\.36\.10\).*$/m, '')), 'nothing opens the lane yet');
console.log('Kingdom 9 terrace tests passed: bridge, annex pavilions, pier, closed southern lane.');
