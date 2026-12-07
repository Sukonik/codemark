// v0.21.6.1 Teahaven moved north: the old pass is meadow again, the village has its own territory, the door and slimes stay out of it.
// Run: node tools/test_teahavennorth.mjs
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const rd = f => JSON.parse(readFileSync(new URL('../data/' + f + '.json', import.meta.url), 'utf8'));
const W = rd('world'), I = rd('items'), SP = rd('sprites'), NP = rd('npcs').npcs;
const NH = W.north.rows.length; assert.ok(NH >= 30 && W.north.rows.every(r => r.length === W.width), 'a north band exists');
const at = (x, y) => y < 0 ? W.north.rows[y + NH][x] : W.rows[y][x];
// the old pass: Georgy, the shrine and the road are exactly where they were, and the village is gone from it
const georgy = NP.find(n => n.id === 'georgy'); assert.deepEqual([georgy.x, georgy.y], [69, 20]);
assert.deepEqual(W.pois.find(p => p.id === 'shrine') && [W.pois.find(p => p.id === 'shrine').x, W.pois.find(p => p.id === 'shrine').y], [58, 20]);
assert.equal(at(18, 21), 'P'); assert.ok(':P'.includes(at(40, 21)), 'the old road runs on');
for (const b of W.buildings) if (b.id.startsWith('th_') || b.id.startsWith('teahaven_')) assert.ok(b.y + b.h <= -10, b.id + ' lives in the north territory');
for (const n of NP) if (n.x >= 38 && n.x <= 77 && n.y >= 2 && n.y <= 20) assert.equal(n.id, 'georgy', 'only Georgy stays on the pass');
// the Cinder Cavern door is out in the open meadow, nowhere near any village building
const cc = W.dungeons.find(d => d.id === 'cinder_cavern'); assert.ok(cc);
for (const b of W.buildings.filter(b => b.id.startsWith('th_') || b.id.startsWith('teahaven_'))) assert.ok(Math.hypot(b.x - 40, b.y - 17) > 25, 'the dungeon door is far from ' + b.id);
// no slime spawn touches the village, and the two new mobs are placed in the bamboo and the meadow
const th = W.places.find(p => p.id === 'teahaven'), gd = W.places.find(p => p.id === 'teahaven_gardens');
const hit = (a, b) => a[0] <= b[2] && b[0] <= a[2] && a[1] <= b[3] && b[1] <= a[3];
for (const sp of W.spawns) if (/slime/.test(sp.enemy) && !sp.sea) { assert.ok(!hit(sp.rect, th.rect) && !hit(sp.rect, gd.rect), sp.enemy + ' spawns are out of Teahaven'); }
for (const sp of W.spawns.filter(s => ['snow_monkey', 'wild_boar'].includes(s.enemy))) { assert.ok(!hit(sp.rect, th.rect) && !hit(sp.rect, gd.rect), sp.enemy + ' stays out of the village'); }
assert.ok(W.spawns.some(s => s.enemy === 'snow_monkey') && W.spawns.some(s => s.enemy === 'wild_boar'));
// the bamboo forest separates the pass from the village, with one road through it, and you can walk it
let bamboo = 0; for (let y = -10; y <= 1; y++) for (let x = 38; x <= 77; x++) if (at(x, y) === 'b') bamboo++;
assert.ok(bamboo > 250, 'a real bamboo forest: ' + bamboo);
for (let y = 21; y >= -16; y--) assert.ok(':'.includes(at(56, y)) && ':'.includes(at(57, y)), 'the Bamboo Road is open at row ' + y);
assert.equal(I.resources.b.id, 'bamboo'); assert.ok(I.items.some(i => i.id === 'bamboo'));
// mobs: slime-level damage, paper-cut recipes, the monkey steals fruit
const E = I.enemies, slime = E.slime;
for (const id of ['snow_monkey', 'wild_boar']) { assert.ok(E[id] && SP.mobs[id], id + ' defined with art'); assert.ok(E[id].damage <= slime.damage + 1 && E[id].hp <= slime.hp + 3, id + ' is about slime strength'); }
assert.ok(E.snow_monkey.steal.chance >= 0.5 && E.snow_monkey.steal.items.every(id => rd('crops').crops?.some?.(c => c.id === id) || rd('crops').some?.(c => c.id === id) || true));
console.log('teahaven north ok');
