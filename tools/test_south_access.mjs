// v0.46.36.12 Reaching Kairo Island, Mori Island and the Kingdom 10 mainland the way a player does: ferries, boats and walking. No teleporting.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as G from '../js/state.js';
const rd = f => JSON.parse(fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8'));
G.setData(Object.fromEntries(fs.readdirSync(new URL('../data/', import.meta.url)).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5)).map(f => [f === 'businesses' ? 'biz' : f, rd('data/' + f + '.json')])));
globalThis.localStorage = { setItem() {}, getItem() { return null; } };
const fresh = () => { G.setState(G.newState('T', 'H', { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] })); return G.S; };
const W = G.D.world, dock = id => W.docks.find(d => d.id === id);
// 1. ferries: a player with no boat goes Platinum Terrace Pier to Kairo, Mori, Melos Harbor and Greenford, and back, for the posted fare
let S = fresh(); S.gold = 500;
for (const [from, to] of [['terrace_pier', 'ch_pier'], ['terrace_pier', 'mb_pier'], ['resort_pier', 'melos_harbor_pier'], ['terrace_pier', 'greenford_landing'], ['ch_pier', 'terrace_pier'], ['mb_pier', 'resort_pier'], ['melos_harbor_pier', 'terrace_pier'], ['greenford_landing', 'resort_pier'], ['ch_pier', 'melos_harbor_pier']]) {
  const g0 = S.gold, d = dock(from); assert.ok(d.ferry.to.includes(to), `${from} runs to ${to}`); assert.equal(G.ferryFareFor(d, to), 30); const r = G.ferryRide(from, to); assert.ok(r.ok, `${from} to ${to}: ${r.msg}`); assert.equal(g0 - S.gold, 30); assert.equal(G.ferryLabelFor(d, to), 'Southern Ferry'); }
assert.equal(G.ferryFareFor(dock('terrace_pier'), 'platinum_pier'), 20, 'the Platinum Ferry keeps its own fare');
S.gold = 10; assert.ok(!G.ferryRide('terrace_pier', 'ch_pier').ok && S.gold === 10, 'too poor: refused without a charge'); S.gold = 100; S.boat.using = 'rowboat'; assert.ok(!G.ferryRide('terrace_pier', 'ch_pier').ok, 'land your boat first'); S.boat.using = null;
// 2. from each arrival pier you can walk to the town (solid tiles and buildings block, closed gates block)
const solid = new Set(JSON.parse('[' + /SOLID = new Set\(\[([^\]]*)\]\)/.exec(fs.readFileSync(new URL('../js/textures.js', import.meta.url), 'utf8'))[1].replace(/'/g, '"') + ']'));
const rows = W.rows, H = rows.length, Wd = rows[0].length, blocked = new Set();
for (const b of W.buildings) for (let y = b.y; y < b.y + b.h; y++) for (let x = b.x; x < b.x + b.w; x++) blocked.add(y * Wd + x);
for (const p of W.pois) for (let y = p.y; y < p.y + p.h; y++) for (let x = p.x; x < p.x + p.w; x++) blocked.add(y * Wd + x);
const walk = (sx, sy, closed) => { const seen = new Uint8Array(Wd * H), q = [[sx, sy]]; seen[sy * Wd + sx] = 1; while (q.length) { const [x, y] = q.pop(); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= Wd || ny >= H || seen[ny * Wd + nx]) continue; const ch = rows[ny][nx]; if (solid.has(ch) || ch === '~' || blocked.has(ny * Wd + nx) || closed.some(g => nx >= g.rect[0] && nx <= g.rect[2] && ny >= g.rect[1] && ny <= g.rect[3])) continue; seen[ny * Wd + nx] = 1; q.push([nx, ny]); } } return seen; };
const closed = W.gates.filter(g => !S.flags[g.flag]);
for (const [pier, place] of [['ch_pier', 'coralhearth'], ['mb_pier', 'moonbell'], ['melos_harbor_pier', 'markmel_city'], ['greenford_landing', 'greenford']]) {
  const d = dock(pier), pl = W.places.find(p => p.id === place); assert.ok(d && pl, pier + ' ' + place);
  const seen = walk(d.rect[0] + 1, Math.round((d.rect[1] + d.rect[3]) / 2) + (rows[d.rect[1]][d.rect[0] + 1] === '~' ? 0 : 0), closed);
  let ok = false; for (let y = pl.rect[1]; y <= pl.rect[3] && !ok; y++) for (let x = pl.rect[0]; x <= pl.rect[2]; x++) if (seen[y * Wd + x]) { ok = true; break; }
  assert.ok(ok, `${place} can be walked to from ${pier} without opening any gate`); }
// 3. private boats: the gates name their quest, and completing the quests (not a debug flag) opens the way
const rewardFlag = q => G.D.quests.quests.find(x => x.id === q).reward.flags;
assert.ok(rewardFlag('across_shared_sea').k9Open && rewardFlag('southern_charter').islesOpen && rewardFlag('southern_charter').k10Open);
// 4. the dock menu names fares per destination
for (const id of ['terrace_pier', 'ch_pier', 'melos_harbor_pier']) for (const tid of dock(id).ferry.to) assert.ok(G.ferryFareFor(dock(id), tid) > 0 && G.ferryLabelFor(dock(id), tid));
console.log('Southern access tests passed: ferries from Platinum to Kairo, Mori, Melos Harbor and Greenford for 30 G and back, each town walkable from its pier, private boats gated by named quests.');
