// v0.29 Ocean 2: The Twelve Isles, first slice.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as G from '../js/state.js';
const rd = f => JSON.parse(fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8'));
G.setData(Object.fromEntries(fs.readdirSync(new URL('../data/', import.meta.url)).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5)).map(f => [f === 'businesses' ? 'biz' : f, rd('data/' + f + '.json')])));
globalThis.localStorage = { setItem() {}, getItem() { return null; } };
G.setState(G.newState('T', 'H', { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] }));
const D = G.D, W = D.world, S = G.S;
assert.equal(W.width, 590); assert.ok(W.rows.every(r => r.length === 590), 'every row is 590 wide'); assert.equal(W.north.rows[0].length, 590);
const ti = W.places.filter(p => p.id.startsWith('ti_')); assert.equal(ti.length, 12, 'twelve isles');
const SOLID = new Set(['^', '~', 'T', 'R', 'Q', 'H', 'J', 'V', 'A', 'Y', 'G', 'K', 'b']);
const at = (x, y) => W.rows[y][x];
for (const p of ti) { const [x0, y0, x1, y1] = p.rect; let sand = 0; for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (at(x, y) === 'n' || at(x, y) === '.' || at(x, y) === '%') sand++; assert.ok(sand >= 6, p.name + ' has land'); assert.ok(p.name && !/—/.test(p.name)); }
assert.equal(new Set(ti.map(p => p.name)).size, 12);
// docks: the pier is planks, the launch is open water, the ferry runs both ways
const dk = id => W.docks.find(d => d.id === id);
for (const id of ['mv_east_pier', 'ti_pier']) { const d = dk(id); assert.ok(d, id); for (let x = d.rect[0]; x <= d.rect[2]; x++) assert.equal(at(x, d.rect[1]), '=', id + ' plank'); assert.equal(at(d.launch[0], d.launch[1]), '~', id + ' launch is water'); }
S.gold = 100; let r = G.ferryRide('mv_east_pier'); assert.ok(r.ok && r.to.id === 'ti_pier' && S.gold === 60);
r = G.ferryRide('ti_pier'); assert.ok(r.ok && r.to.id === 'mv_east_pier' && S.gold === 20);
// a boat can sail from Maravel's east pier to Bodu Cay Pier over open water
const row = y => { for (let x = 363; x <= 379; x++) assert.equal(at(x, y), '~', `water at ${x},${y}`); }; row(599);
// people and buildings
for (const id of ['aishath_naseem', 'ibrahim_rasheed', 'mariyam_shifa', 'hassan_didi']) { const n = D.npcs.npcs.find(n => n.id === id); assert.ok(n && n.proposed, id + ' proposed'); assert.ok(!SOLID.has(at(n.x, n.y)), id + ' stands on walkable ground'); assert.ok(n.lines.every(l => !/—/.test(l))); assert.ok(D.sprites.people[id], id + ' has a sprite record'); }
for (const id of ['ti_pearl_hut', 'ti_boatyard', 'ti_reef_cafe', 'ti_raa_light']) { const b = W.buildings.find(b => b.id === id); assert.ok(b, id); assert.ok(!SOLID.has(at(b.door[0], b.door[1])), id + ' door is walkable'); assert.ok(b.lines.every(l => !/—/.test(l))); }
const items = new Set(D.items.items.map(i => i.id));
for (const id of ['ti_pearl_hut', 'ti_reef_cafe']) { const s = D.biz.shops[id]; assert.ok(s && s.proposed); for (const k of s.buys) assert.ok(items.has(k), id + ' buys ' + k); for (const o of s.sells) if (o.give) for (const k of Object.keys(o.give)) assert.ok(items.has(k), id + ' sells ' + k); }
// the sea chip knows the lagoon
assert.equal(G.seaZoneAt(420, 600).id, 'sz_lagoon'); assert.equal(G.seaZoneAt(374, 560).id, 'sz_outer_reef');
assert.ok(W.spawns.some(s => s.enemy === 'harmony_dugong' && s.rect[0] >= 380), 'lagoon wildlife');
console.log('twelve isles ok');

// ---- v0.29.1 diving and v0.29.2 isle chests ----
{
  const { default: assertM } = await import('node:assert/strict');
  const W2 = JSON.parse((await import('node:fs')).readFileSync(new URL('../data/world.json', import.meta.url)));
  const items = JSON.parse((await import('node:fs')).readFileSync(new URL('../data/items.json', import.meta.url)));
  const d = items.diving; assertM.ok(d && d.places.length >= 3, 'diving data');
  for (const c of d.catch) assertM.ok(items.items.find(i => i.id === c.item), 'dive item ' + c.item);
  assertM.ok(items.items.find(i => i.id === d.gear), 'dive gear');
  for (const id of d.places) assertM.ok(W2.places.find(p => p.id === id), 'dive place ' + id);
  const ch = W2.chests.filter(c => c.id.startsWith('ch_ti_')); assertM.equal(ch.length, 10, 'ten isle chests');
  for (const c of ch) { const t = W2.rows[c.y][c.x]; assertM.ok('n.'.includes(t), `${c.id} on land, got ${t}`); }
  console.log('diving and chests ok');
}
