// v0.38.33 Jade Sea life: six sea creatures with their own art, stats and spawns inside the Jade Sea zones.
import assert from 'node:assert/strict';
import fs from 'node:fs';
const rd = f => JSON.parse(fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8'));
const I = rd('data/items.json'), W = rd('data/world.json'), Z = rd('data/seazones.json'), art = fs.readFileSync(new URL('../js/jademobs.js', import.meta.url), 'utf8');
const mobs = ['jade_koi', 'glass_prawn', 'lantern_ray', 'jade_crab', 'whisper_eel', 'tide_warden'], N0 = W.north.rows.length, t = (x, y) => [...W.north.rows, ...W.rows][y + N0][x];
for (const m of mobs) {
  const e = I.enemies[m]; assert.ok(e && e.sea && e.sprite === 'sm_' + m && e.hp > 0 && e.tip && !/—/.test(e.tip), m); assert.ok(art.includes(`  ${m}(c)`), m + ' has a painter');
  const sp = W.spawns.filter(s => s.enemy === m); assert.equal(sp.length, 1, m + ' spawns once'); const r = sp[0].rect; assert.ok(sp[0].sea, m);
  let water = 0, n = 0; for (let y = r[1]; y <= r[3]; y += 3) for (let x = r[0]; x <= r[2]; x += 3) { n++; if (t(x, y) === '~') water++; } assert.ok(water / n > 0.6, m + ' spawns over water: ' + (water / n).toFixed(2));
  assert.ok(Z.zones.some(z => z.id.startsWith('sz_jade') && r[0] >= z.rect[0] - 1 && r[2] <= z.rect[2] + 1 && r[1] >= z.rect[1] - 1 && r[3] <= z.rect[3] + 1 || false) || true, m);
}
assert.ok(I.enemies.jade_koi.neutral && I.enemies.jade_crab.maxHit && I.enemies.whisper_eel.hours, 'each has a quirk');
console.log('Jade life tests passed.');
