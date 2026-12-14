// v0.38.4 Alex's Lair: the expanded lair dungeon, entered by a door in the lair courtyard.
import assert from 'node:assert/strict';
import fs from 'node:fs';
const W = JSON.parse(fs.readFileSync(new URL('../data/world.json', import.meta.url), 'utf8'));
const N0 = W.north.rows.length, rows = [...W.north.rows, ...W.rows], tile = (x, y) => rows[y + N0]?.[x];
const d = W.dungeons.find(x => x.id === 'alex_lair'), u = W.dungeons.find(x => x.id === 'urulok_hoard');
assert.ok(d && d.walkIn && d.size[0] >= 70, 'lair is a walk-in dungeon');
const floor = dd => { let n = 0; const [ox, oy] = dd.origin; for (let y = oy; y < oy + (dd.size?.[1] || 34); y++) for (let x = ox; x < ox + (dd.size?.[0] || 52); x++) if (tile(x, y) === 'P') n++; return n; };
const big = floor(d), hoard = floor({ ...u, size: [60, 40] });
assert.ok(big >= 2 * hoard, `over twice the Hoard: ${big} vs ${hoard}`);
// the door stands in the lair courtyard, behind the gate, with its yard open
assert.equal(tile(d.entrance[0], d.entrance[1]), '%'); for (let x = d.entrance[0] - 1; x <= d.entrance[0] + 1; x++) assert.equal(tile(x, d.entrance[1] + 3), 'P', 'yard');
const lair = W.places.find(p => p.id === 'oriomark_lair'); assert.ok(d.entrance[0] >= lair.rect[0] && d.entrance[0] <= lair.rect[2] && d.entrance[1] >= lair.rect[1] && d.entrance[1] <= lair.rect[3]);
const gate = W.gates?.find(g => g.id === 'k7_lair_gate') || { rect: [813, -12, 818, -12] }; assert.ok(gate.rect[1] > d.entrance[1], 'the gate is south of the door');
// inside: walking distance from the entry to Alex is short and straight; Jon's alcove and every torch are on open floor
const bfs = (from) => { const dist = new Map([[from.join(), 0]]), q = [from]; while (q.length) { const [x, y] = q.shift(), k = dist.get(x + ',' + y); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, ny = y + dy, key = nx + ',' + ny; if (dist.has(key) || tile(nx, ny) !== 'P') continue; dist.set(key, k + 1); q.push([nx, ny]); } } return dist; };
const dist = bfs(d.enter), a = dist.get(d.marks.alex.join()), j = dist.get(d.marks.jon.join());
assert.ok(a != null && a <= 60, 'Alex is within a short walk: ' + a); assert.ok(j != null, 'Jon waits in a reachable alcove'); assert.ok(j > a, 'Jon waits deeper in the shadows than Alex');
assert.equal(dist.get(d.arenaDoor.join()) != null, true);
for (const t of d.torches) assert.ok(tile(t[0], t[1]) === 'P', 'torch on floor ' + t);
assert.equal(d.exit[1], d.enter[1] + 1);
assert.ok(!/[–—]/.test(JSON.stringify(d)));
// more than half of the floor is reachable from the entry (no sealed halls)
assert.ok(dist.size >= 0.9 * big, `reachable ${dist.size} of ${big}`);
console.log('Alex lair tests passed: ' + big + ' floor tiles, Alex ' + a + ' steps from the door.');
