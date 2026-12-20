// v0.39.8.2 Living Estates II: farm props are decorations only, sit on open ground, and upgrade extras match real upgrades.
import assert from 'node:assert/strict';
import fs from 'node:fs';
const rd = f => JSON.parse(fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8'));
const P = rd('data/estate_props.json'), W = rd('data/world.json'), V = rd('data/ventures.json').ventures, H = rd('data/heartland.json').sites, N = rd('data/npcs.json').npcs, A = rd('data/animals.json').animals;
const N0 = W.north.rows.length, rows = [...W.north.rows, ...W.rows], tile = (x, y) => rows[y + N0][x];
const KINDS = new Set(['basket', 'sorting_table', 'trough', 'fence', 'cask', 'crate', 'hive']);
const tex = fs.readFileSync(new URL('../js/textures.js', import.meta.url), 'utf8');
for (const k of KINDS) if (k !== 'hive') assert.ok(tex.includes(`'ep_${k}'`), 'texture ' + k);
const seen = new Set();
for (const p of P.props) {
  assert.ok(KINDS.has(p.kind) && H.find(s => s.id === p.site), 'prop ' + p.kind + ' ' + p.site);
  assert.ok('.,'.includes(tile(p.x, p.y)), `${p.kind} at ${p.x},${p.y} stands on ${tile(p.x, p.y)}`);
  assert.ok(!seen.has(p.x + ',' + p.y), 'no two props on one tile'); seen.add(p.x + ',' + p.y);
  for (const n of N) assert.ok(!(n.x === p.x && n.y === p.y), `${p.kind} on ${n.id}`);
  if (p.needs) { const v = V.find(v => v.id === p.site); assert.ok(v.upgrades.some(u => u.id === p.needs), p.site + ' has upgrade ' + p.needs); }
}
for (const h of P.herds) { assert.ok(A[h.animal]?.kind === 'farm', h.animal); assert.ok(V.find(v => v.id === h.site).upgrades.some(u => u.id === h.needs)); }
// every upgrade kind shows something: hives (apiary), casks (winery), crates (manor), a second herd (ranch)
for (const [site, kind] of [['tropical_honey', 'hive'], ['sunset_winery', 'cask'], ['golden_pineapple', 'crate']]) assert.ok(P.props.some(p => p.site === site && p.kind === kind && p.needs), site + ' shows ' + kind);
assert.ok(P.herds.some(h => h.site === 'green_valley_ranch') && P.props.some(p => p.kind === 'fence') && P.props.some(p => p.kind === 'trough'));
for (const k of ['basket', 'sorting_table']) assert.ok(P.props.filter(p => p.kind === k).length >= 10, k + ' count');
assert.equal(W.treeChars['ℓ'][0], 'lime_tree'); assert.ok(rows.join('').includes('ℓ'), 'a lime grove');
console.log('Estate props tests passed:', P.props.length, 'props,', P.herds.length, 'herd extras.');
