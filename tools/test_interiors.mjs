// v0.38.15: estate interiors. Every home has a reachable bed, hearth, drawer, notes and a front door, and the art has a style.
import assert from 'node:assert/strict';
import fs from 'node:fs';
const rd = f => JSON.parse(fs.readFileSync(new URL('../data/' + f + '.json', import.meta.url), 'utf8'));
const W = rd('world'), I = rd('interiors'), E = rd('estates'), N0 = W.north.rows.length;
const src = fs.readFileSync(new URL('../js/estates.js', import.meta.url), 'utf8');
assert.equal(I.homes.length, 20); assert.equal(W.height, W.rows.length);
for (const h of I.homes) {
  const [ox, oy] = h.origin; assert.ok(oy + 17 <= W.rows.length && ox + 26 <= W.width, h.id);
  assert.ok(src.includes('  ' + h.look + ':'), h.id + ' look ' + h.look);
  const tile = (x, y) => W.rows[y][x], open = (x, y) => '.,P:n'.includes(tile(x, y));
  const sx = Math.floor(h.enter[0]), sy = Math.floor(h.enter[1]); assert.ok(open(sx, sy), h.id + ' spawn is open');
  const seen = new Set([sx + ',' + sy]), q = [[sx, sy]];
  while (q.length) { const [x, y] = q.shift(); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, ny = y + dy, k = nx + ',' + ny; if (nx < ox || ny < oy || nx >= ox + 26 || ny >= oy + 17 || seen.has(k) || !open(nx, ny)) continue; seen.add(k); q.push([nx, ny]); } }
  const kinds = h.features.map(f => f.kind); for (const k of ['bed', 'hearth', 'loot', 'door']) assert.ok(kinds.includes(k), h.id + ' has ' + k);
  assert.ok(h.features.filter(f => f.kind === 'note').length >= 2, h.id + ' has notes');
  for (const f of h.features) {   // a feature can be used when some open tile sits within one tile of it
    const fx = ox + f.x, fy = oy + f.y; let ok = false;
    for (let y = Math.floor(fy) - 1; y <= Math.floor(fy) + 1 && !ok; y++) for (let x = Math.floor(fx) - 1; x <= Math.floor(fx) + 1; x++) if (seen.has(x + ',' + y) && Math.hypot(x + .5 - fx - .5, y + .5 - fy - .5) < 1.6) { ok = true; break; }
    assert.ok(ok, `${h.id} ${f.kind} ${f.label} is reachable`);
    if (f.lines) for (const l of f.lines) assert.ok(!/—/.test(l), h.id);
  }
  const door = tile(Math.floor(h.door[0]), oy + 16); assert.ok(open(Math.floor(h.door[0]), oy + 16), h.id + ' door gap');
  if (h.estate) assert.ok(E.members[h.estate] && W.buildings.some(b => b.estate === h.estate), h.id);
}
console.log('Interior tests passed.');
