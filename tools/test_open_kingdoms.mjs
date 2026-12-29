// v0.47.0 Open Kingdoms: finding Kingdom 8 opens the way to 9 and 10, the stone block beside Melos Strait is coast, and a three-way ferry with harbor inns joins the three kingdoms.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as G from '../js/state.js';
const rd = f => JSON.parse(fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8'));
G.setData(Object.fromEntries(fs.readdirSync(new URL('../data/', import.meta.url)).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5)).map(f => [f === 'businesses' ? 'biz' : f, rd('data/' + f + '.json')])));
globalThis.localStorage = { setItem() {}, getItem() { return null; } };
const fresh = () => { G.setState(G.newState('T', 'H', { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] })); return G.S; };
const D = G.D, W = D.world, dock = id => W.docks.find(d => d.id === id), OPEN = ['k9Open', 'islesOpen', 'k10Open'];
// 1. progression: nothing opens before Kingdom 8 is found; finding any part of it opens 9 and 10; the quests stay optional
for (const id of ['nanhai', 'sunmere', 'kjade']) { const S = fresh(); G.questWaitCheck(); assert.ok(OPEN.every(f => !S.flags[f]), 'closed before Kingdom 8'); G.discover(id); G.questWaitCheck(); assert.ok(OPEN.every(f => S.flags[f]), id + ' opens the sea routes'); }
{ const S = fresh(); assert.ok(!S.flags.k8Open, 'the original discovery challenge is untouched'); G.discover('emberwell'); G.discover('platinum'); G.questWaitCheck(); assert.ok(OPEN.every(f => !S.flags[f]), 'finding Kingdom 9 alone opens nothing'); }
for (const q of ['across_shared_sea', 'southern_charter']) { const S = fresh(); G.discover('nanhai'); G.questWaitCheck(); assert.ok(!S.quests[q], q + ' is not required'); }
{ const old = fresh(); old.discovered.push('kjade'); for (const f of OPEN) delete old.flags[f]; old.rev -= 1; G.setState(old); assert.ok(OPEN.every(f => G.S.flags[f]), 'an old save that has found Kingdom 8 gets the open routes'); }
// 2. the coast: no stone is left in the old block, nothing solid blocks the banks, the strait is water
const rows = W.rows, solid = new Set(JSON.parse('[' + /SOLID = new Set\(\[([^\]]*)\]\)/.exec(fs.readFileSync(new URL('../js/textures.js', import.meta.url), 'utf8'))[1].replace(/'/g, '"') + ']'));
let stone = 0, bad = 0; for (let y = 449; y <= 549; y++) for (let x = 244; x <= 345; x++) { const c = rows[y][x]; if (c === 'H') stone++; if ((x >= 252 && x < 264) || (x > 291 && x <= 320)) if (solid.has(c) || (c === '~' && x < 262)) bad++; }
assert.equal(stone, 0, 'the stone block is gone'); assert.equal(bad, 0, 'banks are open ground');
for (let y = 449; y <= 549; y++) for (let x = 264; x <= 291; x++) assert.ok(rows[y][x] === '~' || rows[y][x] === 'P', `the strait stays open at ${x},${y}`);
const Wd = rows[0].length, H = rows.length, blocked = new Set(); for (const b of W.buildings) for (let y = b.y; y < b.y + b.h; y++) for (let x = b.x; x < b.x + b.w; x++) blocked.add(y * Wd + x);
const walk = (sx, sy) => { const seen = new Set([sy * Wd + sx]), q = [[sx, sy]]; while (q.length) { const [x, y] = q.pop(); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, ny = y + dy, k = ny * Wd + nx; if (nx < 0 || ny < 0 || nx >= Wd || ny >= H || seen.has(k) || solid.has(rows[ny][nx]) || rows[ny][nx] === '~' || blocked.has(k)) continue; seen.add(k); q.push([nx, ny]); } } return seen; };
for (const [name, x] of [['west bank', 256], ['east bank', 300]]) { const seen = walk(x, 452); for (const y of [470, 500, 525, 546]) assert.ok(seen.has(y * Wd + x), `${name} can be walked end to end (${y})`); }
// 3. the three harbors, each with a pier, a ferry to the other two at 20 to 30 G, and an inn with a bed on the shore
const NAMES = { jade_south_pier: 'jade_coast_inn', platinum_pier: 'silver_anchor_inn', melos_harbor_pier: 'melos_harbor_inn' };
for (const [p, inn] of Object.entries(NAMES)) {
  const d = dock(p), b = W.buildings.find(x => x.id === inn); assert.ok(d && b, p + ' ' + inn); assert.equal(rows[d.launch[1]][d.launch[0]], '~', p + ' launches into water');
  for (const q of Object.keys(NAMES)) if (q !== p) { assert.ok(d.ferry.to.includes(q), `${p} runs to ${q}`); const f = G.ferryFareFor(d, q); assert.ok(f >= 20 && f <= 30, `fare ${f}`); assert.equal(G.ferryLabelFor(d, q), 'Three Kingdoms Ferry'); }
  const sign = D.platinum.signs.find(s => s.id === { jade_coast_inn: 'sign_inn_jade', silver_anchor_inn: 'sign_inn_silver_anchor', melos_harbor_inn: 'sign_inn_melos' }[inn]); assert.ok(sign && sign.restore && sign.fee === 50 && !sign.needFlag, inn + ' is open to anyone');
  assert.ok(Math.hypot(sign.x - d.rect[2], sign.y - d.rect[1]) < 22, inn + ' is close to the pier'); const seen = walk(d.rect[0] - 1 < 0 ? d.rect[0] : d.rect[2] + 1, d.rect[1]) ; }
const S = fresh(); S.gold = 500; for (const [a, b, fare] of [['jade_south_pier', 'platinum_pier', 20], ['platinum_pier', 'melos_harbor_pier', 25], ['melos_harbor_pier', 'jade_south_pier', 30], ['platinum_pier', 'jade_south_pier', 20], ['melos_harbor_pier', 'platinum_pier', 25], ['jade_south_pier', 'melos_harbor_pier', 30]]) { const g = S.gold, r = G.ferryRide(a, b); assert.ok(r.ok, `${a} to ${b}`); assert.equal(g - S.gold, fare); }
// the island ferries are kept, and private boats still work
assert.ok(dock('terrace_pier').ferry.to.includes('ch_pier') && dock('ch_pier').ferry.to.includes('melos_harbor_pier'));
assert.ok(!/[\u2013\u2014]/.test(JSON.stringify(W.buildings.filter(b => /inn$/.test(b.id)).map(b => b.lines)) + JSON.stringify(D.platinum.signs.filter(s => /^sign_inn_/.test(s.id)))));
console.log('Open Kingdoms tests passed: Kingdom 8 opens 9 and 10, the stone block is coast, three harbors with a ferry and an inn each.');
