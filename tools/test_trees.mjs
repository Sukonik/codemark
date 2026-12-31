// v0.24.1 More Trees and Plants: regional trees, their drops, and their map characters.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as G from '../js/state.js';
const rd = f => JSON.parse(fs.readFileSync(new URL('../data/' + f + '.json', import.meta.url), 'utf8'));
G.setData(Object.fromEntries(fs.readdirSync(new URL('../data/', import.meta.url)).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5)).map(f => [f === 'businesses' ? 'biz' : f, rd(f)])));
globalThis.localStorage = { setItem() {}, getItem() { return null; } };
G.setState(G.newState('T', 'H', { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] }));
const W = G.D.world, S = G.S, TR = G.D.trees;
assert.equal(TR.trees.length, 59, '59 tree kinds (53 and the young trees and the unique trees)');
const ids = new Set(TR.trees.map(t => t.id)); assert.equal(ids.size, 59);
for (const t of TR.trees) {
  assert.ok(['logs', 'plant_fiber', 'coral_shard'].includes(t.item) && G.item(t.item), t.id + ' gives wood or fibre');
  assert.ok(t.drops.length >= 1, t.id + ' has its own drop');
  for (const d of t.drops) { assert.ok(G.item(d.item), d.item + ' exists'); assert.ok(d.chance > 0 && d.chance <= 1); }
}
for (const it of TR.items) { const g = G.item(it.id); assert.ok(g && g.name && g.value > 0, it.id); }
// every tree character on the map has a resource, a ground tile and sits in a region the data names
const tc = W.treeChars; assert.ok(Object.keys(tc).length >= 30, 'tree characters exist');
for (const [ch, [tid, gr]] of Object.entries(tc)) { assert.ok(ids.has(tid), tid); assert.ok([0, 8, 9].includes(gr)); assert.equal(G.D.items.resources[ch].tex, 'tree_' + tid); assert.equal(G.D.items.resources[ch].skill, 'woodcutting'); }
const count = {};
const all = [...W.north.rows, ...W.rows];
for (const row of all) for (const ch of row) if (tc[ch]) count[tc[ch][0]] = (count[tc[ch][0]] || 0) + 1;
for (const id of ['coconut_palm', 'date_palm', 'cherry_blossom', 'sitka_spruce', 'sugar_maple', 'acacia', 'baobab', 'quiver_tree', 'dwarf_birch']) assert.ok(count[id] > 0, id + ' grows somewhere');
const inP = (pid, id) => { const r = W.places.find(p => p.id === pid).rect; let n = 0; for (let y = r[1]; y <= r[3]; y++) for (let x = r[0]; x <= r[2]; x++) { const ch = (y < 0 ? W.north.rows[y + W.north.rows.length] : W.rows[y])[x]; if (tc[ch]?.[0] === id) n++; } return n; };
assert.ok(inP('barren_reach', 'joshua_tree') + inP('barren_reach', 'quiver_tree') > 20, 'the desert has desert trees');
assert.ok(inP('isla_brisa', 'coconut_palm') > 0, 'Brisa has palms');
assert.ok(inP('teahaven', 'cherry_blossom') > 0, 'Teahaven has sakura');
assert.ok(inP('western_fells', 'dwarf_birch') > 0, 'the fells have birch');
assert.equal(W.rows.length, 910);
// old saves and the water items
S.inv = { coconuts: 2 }; assert.equal(G.item('coconuts').use.water, 30); assert.equal(G.item('baobab_pulp').use.water, 40);
const old = G.newState('T', 'H', { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] }); G.setState(G.migrate(JSON.parse(JSON.stringify(old)))); assert.ok(G.S.inv);
console.log('trees ok');
