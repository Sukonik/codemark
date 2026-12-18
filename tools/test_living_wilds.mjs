// v0.39.8.1 Living Wilds: Sunmere and Jade have real hunting habitat, kept out of towns, estates and fields.
import assert from 'node:assert/strict';
import fs from 'node:fs';
const rd = f => JSON.parse(fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8'));
const W = rd('data/world.json'), A = rd('data/animals.json').animals, SP = rd('data/sprites.json').animals, H = rd('data/heartland.json');
const lw = W.fauna.filter(z => z.zone.startsWith('lw_'));
const total = r => lw.filter(z => z.region === r).reduce((a, z) => a + z.max, 0);
assert.ok(total('sunmere') >= 40 && total('sunmere') <= 60, 'Sunmere ' + total('sunmere'));
assert.ok(total('jade') >= 100 && total('jade') <= 150, 'Jade ' + total('jade'));
const N0 = W.north.rows.length, rows = [...W.north.rows, ...W.rows], tile = (x, y) => rows[y + N0][x];
const hit = (a, b) => a[0] <= b[2] && a[2] >= b[0] && a[1] <= b[3] && a[3] >= b[1];
for (const z of lw) {
  assert.ok(A[z.animal]?.kind === 'wild' && SP[z.animal], z.animal + ' is a wild animal with a sprite');
  for (const s of H.sites) assert.ok(!hit(z.rect, [s.rect[0], s.rect[1], s.rect[0] + s.rect[2], s.rect[1] + s.rect[3]]), z.zone + ' inside estate ' + s.id);
  for (const b of W.buildings) assert.ok(!hit(z.rect, [b.x, b.y, b.x + b.w, b.y + b.h]), z.zone + ' on building ' + b.id);
  let ground = 0, n = 0; for (let y = z.rect[1]; y <= z.rect[3]; y++) for (let x = z.rect[0]; x <= z.rect[2]; x++) { n++; if (!':=P%~'.includes(tile(x, y))) ground++; }
  assert.ok(ground / n > 0.7, z.zone + ' is open ground');
}
const ids = new Set(lw.map(z => z.zone)); assert.ok(ids.size >= 30, 'many habitats');
assert.ok(new Set(lw.map(z => z.animal)).size >= 5, 'a mix of species');
console.log('Living Wilds tests passed:', total('sunmere'), 'Sunmere,', total('jade'), 'Jade animals in', ids.size, 'habitats.');
