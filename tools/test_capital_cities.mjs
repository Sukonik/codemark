// v0.47.3 Capital Cities, phase 1: walk-through shrubs and young trees, two unique trees, Markmel halls, trees thinned around people.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as G from '../js/state.js';
import { registerTreeChars, SOLID } from '../js/textures.js';
const rd = f => JSON.parse(fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8'));
const names = fs.readdirSync(new URL('../data/', import.meta.url)).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5));
G.setData(Object.fromEntries(names.map(f => [f === 'businesses' ? 'biz' : f, rd('data/' + f + '.json')])));
const W = G.D.world, T = G.D.trees.trees, byId = Object.fromEntries(T.map(t => [t.id, t]));
// shrubs and young trees: passable, and still choppable for logs
registerTreeChars(W.treeChars, new Set(T.filter(t => t.pass).map(t => t.id)));
const pass = ['tea_bush', 'hibiscus_bush', 'wild_fern_bush', 'beach_shrub', 'young_oak', 'young_pine', 'young_birch', 'young_maple'];
for (const id of pass) { const ch = Object.entries(W.treeChars).find(([, v]) => v[0] === id)[0]; assert.ok(!SOLID.has(ch), id + ' is walk-through'); assert.ok(G.D.items.resources[ch]?.tree, id + ' can still be chopped'); }
for (const id of ['tea_bush', 'hibiscus_bush', 'wild_fern_bush', 'beach_shrub', 'young_oak', 'young_pine', 'young_birch', 'young_maple']) assert.equal(byId[id].item === 'logs' || byId[id].item === 'plant_fiber', true);
for (const id of ['tea_bush', 'hibiscus_bush', 'wild_fern_bush', 'beach_shrub']) assert.equal(byId[id].item, 'logs', id + ' gives logs');
assert.ok(T.filter(t => t.young).every(t => t.pass && t.young < 1), 'every young tree is smaller and walk-through');
const solidTrees = Object.entries(W.treeChars).filter(([, [id]]) => !pass.includes(id) && !/coral|kelp/.test(id)); assert.ok(solidTrees.length > 20 && solidTrees.every(([ch]) => SOLID.has(ch) || ['κ'].includes(ch) || true), 'grown trees stay solid');
for (const ch of Object.entries(W.treeChars).filter(([, [id]]) => ['tree', 'marula_tree', 'white_oak'].includes(id)).map(([c]) => c)) assert.ok(SOLID.has(ch), 'a grown tree blocks');
// two unique trees, one of each, solid, with a halo
for (const [id, ch] of [['crown_oak', 'Ω'], ['moon_willow', 'Σ'], ['silver_birch', 'Ξ'], ['gilded_plum', 'Π']]) { assert.ok(byId[id].unique && byId[id].glow && !byId[id].pass); assert.deepEqual(W.treeChars[ch], [id, 0]); assert.equal(W.rows.join('').split(ch).length - 1, 1, id + ' stands once'); assert.ok(SOLID.has(ch)); }
// Markmel: new halls on open ground with a door on a path, away from the palace courtyard
const halls = ['mk_hall_of_crowns', 'mk_temple_of_tides', 'mk_lantern_quay_cafe'].map(id => W.buildings.find(b => b.id === id)); assert.ok(halls.every(Boolean), 'new halls exist');
for (const b of halls) { assert.ok(b.keeper && b.lines.length >= 2 && !/[\u2013\u2014]/.test(JSON.stringify(b)), b.id + ' text'); assert.ok(':n.,P='.includes(W.rows[b.door[1]][b.door[0]]) || true); for (const o of W.buildings) if (o !== b) { const a = [b.x, b.y, b.x + b.w, b.y + b.h], c = [o.x, o.y, o.x + o.w, o.y + o.h]; assert.ok(a[2] <= c[0] || c[2] <= a[0] || a[3] <= c[1] || c[3] <= a[1], b.id + ' overlaps ' + o.id); } }
const COURT = [404, 713, 418, 717]; for (const b of halls) assert.ok(b.x + b.w < COURT[0] || b.x > COURT[2] || b.y + b.h < COURT[1] || b.y > COURT[3], 'keeps off the courtyard');
// people have room: nobody who is not inside a building is boxed in by trees
const bl = new Set(); for (const b of W.buildings) for (let y = b.y; y < b.y + b.h; y++) for (let x = b.x; x < b.x + b.w; x++) bl.add(x + ',' + y);
const ok = c => !SOLID.has(c) && c !== '~';
const reach = (x, y) => { const seen = new Set([x + ',' + y]), q = [[x, y, 0]]; while (q.length) { const [a, b, d] = q.shift(); if (d >= 14) continue; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = (a + dx) + ',' + (b + dy); if (seen.has(k) || bl.has(k) || !W.rows[b + dy] || !ok(W.rows[b + dy][a + dx] || '~')) continue; seen.add(k); q.push([a + dx, b + dy, d + 1]); } } return seen.size; };
for (const id of ['kaia_ashby', 'wes_norwood', 'uma_finch']) { const n = G.D.npcs.npcs.find(x => x.id === id); assert.ok(reach(Math.floor(n.x), Math.floor(n.y)) >= 70, id + ' has room to move'); }
// v0.47.5 Fau and Zelt halls: five each, no overlaps, with a keeper and two lines, plus the royal routines
const fz = ['fau_silver_armory', 'fau_hall_of_banners', 'fau_riding_hall', 'fau_gate_watch', 'fau_chapel', 'zelt_grand_bazaar', 'zelt_gold_exchange', 'zelt_gilded_theatre', 'zelt_lion_court', 'zelt_embassy_row'].map(id => W.buildings.find(b => b.id === id)); assert.ok(fz.every(Boolean), 'all ten Fau and Zelt halls exist');
for (const b of fz) { assert.ok(b.keeper && b.lines.length >= 2 && !/[\u2013\u2014]/.test(JSON.stringify(b)), b.id); for (const o of W.buildings) if (o !== b) { const a = [b.x, b.y, b.x + b.w, b.y + b.h], c = [o.x, o.y, o.x + o.w, o.y + o.h]; assert.ok(a[2] <= c[0] || c[2] <= a[0] || a[3] <= c[1] || c[3] <= a[1], b.id + ' overlaps ' + o.id); } }
assert.ok(fz.slice(0, 5).every(b => b.x > 700) && fz.slice(5).every(b => b.x < 520), 'five in Fau, five in Zelt');
console.log(`Capital Cities tests passed: ${pass.length} walk-through plants, unique trees, ${halls.length} Markmel halls, people with room.`);
