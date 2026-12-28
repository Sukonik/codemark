// v0.46.36.7 Sea routes: Kingdoms 8, 9 and 10 can be sailed between (and back), gates still control access, channels are wide enough.
import assert from 'node:assert/strict';
import fs from 'node:fs';
const rd = f => JSON.parse(fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8'));
const W = rd('data/world.json'), M = rd('data/worldmap.json'), rows = W.rows, H = rows.length, Wd = rows[0].length;
const water = (x, y) => x >= 0 && y >= 0 && x < Wd && y < H && rows[y][x] === '~';
const gateAt = (g, x, y) => x >= g.rect[0] && x <= g.rect[2] && y >= g.rect[1] && y <= g.rect[3];
const dock = id => W.docks.find(d => d.id === id).launch, gate = id => W.gates.find(g => g.id === id);
// a boat is a few pixels wide, but routes are checked with a whole tile of clearance on every side, so they are comfortable
function reach(from, open) {
  const key = (x, y) => y * Wd + x, seen = new Set([key(...from)]), q = [from], closed = W.gates.filter(g => !open.has(g.id));
  while (q.length) { const [x, y] = q.pop(); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, ny = y + dy; if (seen.has(key(nx, ny))) continue; let ok = true; for (let j = -1; j <= 1 && ok; j++) for (let i = -1; i <= 1; i++) if (!water(nx + i, ny + j)) { ok = false; break; } if (!ok || closed.some(g => gateAt(g, nx, ny))) continue; seen.add(key(nx, ny)); q.push([nx, ny]); } }
  return (to) => seen.has(key(...to));
}
const ALL = new Set(W.gates.map(g => g.id));
const legs = [['nanhai_harbor', 'platinum_pier'], ['platinum_pier', 'nanhai_harbor'], ['platinum_pier', 'ch_pier'], ['ch_pier', 'platinum_pier'], ['mb_pier', 'melos_harbor_pier'], ['melos_harbor_pier', 'mb_pier'], ['melos_harbor_pier', 'greenford_landing'], ['sunmere_harbor', 'melos_harbor_pier'], ['melos_harbor_pier', 'dragons_reach_harbor']];
for (const [a, b] of legs) assert.ok(reach(dock(a), ALL)(dock(b)), `${a} to ${b} is open when the gates are open`);
// the gates still control the routes: with all of them shut there is no way 8 to 9, or 9 to 10
assert.ok(!reach(dock('nanhai_harbor'), new Set())(dock('platinum_pier')), 'Heron Passage gate covers the whole width');
assert.ok(!reach(dock('platinum_pier'), new Set(['k9_passage', 'islesOpen']))(dock('melos_harbor_pier')), 'Kingdom 10 gate covers the whole width');
assert.ok(!reach(dock('mb_pier'), new Set(['isles_lane_gate', 'k9_passage']))(dock('melos_harbor_pier')), 'no way round the Kingdom 10 gate');
assert.ok(reach(dock('nanhai_harbor'), new Set(['k9_passage']))(dock('platinum_pier')), 'opening one gate opens exactly that route');
assert.ok(!reach(dock('nanhai_harbor'), new Set(['k9_passage']))(dock('melos_harbor_pier')), 'and not the next one');
// widths: Melos Strait at least 24 clear tiles everywhere, Heron Passage at least 11
const run = (xs, ys, vertical) => { let min = 99; for (const a of xs) { let n = 0, best = 0; for (const b of ys) { if (water(vertical ? a : b, vertical ? b : a)) { n++; best = Math.max(best, n); } else n = 0; } min = Math.min(min, best); } return min; };
const strait = run(Array.from({ length: 101 }, (_, i) => 449 + i), Array.from({ length: 60 }, (_, i) => 250 + i), false), heron = run([300, 304, 310], Array.from({ length: 30 }, (_, i) => 132 + i), true);
assert.ok(strait >= 24, 'Melos Strait width ' + strait); assert.ok(heron >= 11, 'Heron Passage width ' + heron);
// the gates sit across the water and cover it
const hg = gate('k9_passage'); for (let y = 140; y <= 150; y++) assert.ok(gateAt(hg, 296, y), 'Heron gate row ' + y);
// names: the passages and docks are on the map data and are real places
for (const p of M.passages) assert.ok(W.places.find(q => q.id === p.id), p.id);
for (const k of ['Kingdom 8', 'Kingdom 9', 'Kingdom 10']) { const q = M.kingdoms.find(x => x.text === k); assert.ok(q && q.seat, k); }
for (const id of ['melos_strait', 'heron_passage', 'southern_lane']) assert.ok(W.places.find(p => p.id === id));
assert.ok(!/[\u2013\u2014]/.test(JSON.stringify(M.passages)));
console.log(`Sea routes tests passed: 8-9-10 and back, gates cover the full width, strait ${strait} wide, Heron ${heron} wide.`);
