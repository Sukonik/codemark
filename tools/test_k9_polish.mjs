// v0.46.6 Kingdom 9: Kagemori Landing, the Sunmere road, real menus and opening hours.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as G from '../js/state.js';
const rd = f => JSON.parse(fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8'));
G.setData(Object.fromEntries(fs.readdirSync(new URL('../data/', import.meta.url)).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5)).map(f => [f === 'businesses' ? 'biz' : f, rd('data/' + f + '.json')])));
globalThis.localStorage = { setItem() {}, getItem() { return null; } };
const fresh = () => { G.setState(G.newState('T', 'H', { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] })); G.S.followers.cap = 6; return G.S; };
const D = G.D;
fresh(); const W = D.world, P = D.platinum, S = G.S, tile = (x, y) => W.rows[y][x];
const SOLID = new Set(['κ', '^', '~', 'T', 'R', 'Q', 'H', 'J', 'V', 'A', 'Y', 'G', 'K', 'b']); const walk = (x, y) => { const c = tile(x, y); return !SOLID.has(c) && !W.treeChars[c]; };
const land = new Set(['271,141']), q = [[271, 141]]; while (q.length) { const [x, y] = q.pop(); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const a = x + dx, b = y + dy, k = a + ',' + b; if (!land.has(k) && a >= 204 && a <= 420 && b >= 117 && b <= 330 && (walk(a, b) || tile(a, b) === '=')) { land.add(k); q.push([a, b]); } } }
// Kagemori Landing: a short pier, a path from the village square, a sign and lanterns
const d = W.docks.find(x => x.id === 'kagemori_landing'); assert.deepEqual(d.rect, [236, 294, 239, 296]); for (let y = 294; y <= 296; y++) for (let x = 236; x <= 239; x++) assert.equal(tile(x, y), '='); assert.equal(tile(...d.launch), '~');
for (let y = 290; y <= 293; y++) for (const x of [237, 238]) assert.equal(tile(x, y), ':'); assert.ok(land.has('237,289') && land.has('237,295'), 'village square to the pier on foot'); assert.ok(land.has('240,285'), 'the village square is reachable');
assert.ok(P.signs.some(s => s.id === 'sign_kagemori_landing') && P.beachlife.decor.filter(x => x.kind === 'lights' && x.y === 293).length === 2);
// Sunmere is open: you can walk from Hamayoko to the Sunmere beach
assert.ok(land.has('340,320') && land.has('345,322'), 'the Sunmere road'); assert.ok(land.has('360,322') || land.has('350,324'), 'onto Sunmere Isle'); assert.ok(P.signs.some(s => s.id === 'sign_sunmere_road'));
// real menus
const MENU = { hm_yakitori: 10, hm_sushi: 10, hm_ramen: 8, hm_mixology: 9, hm_club: 8 }; for (const [id, n] of Object.entries(MENU)) { const sh = D.biz.shops[id]; assert.ok(sh.sells.length >= n, `${id} has ${sh.sells.length} items`); for (const o of sh.sells) for (const i of Object.keys(o.give)) { const it = D.items.items.find(x => x.id === i); assert.ok(it, id + ' ' + i); } assert.equal(new Set(sh.sells.map(o => o.id)).size, sh.sells.length, id + ' unique offers'); }
// opening hours
const H = { hm_yakitori: [11, 23], hm_sushi: [11, 22], hm_ramen: [11, 2], hm_mixology: [17, 3], hm_club: [21, 5], hm_apothecary: [8, 18], cl_unimode_cloth: [9, 21], hm_drygoods: [7, 20], hm_sweets: [9, 21], cl_shohan_swim: [8, 20], rb_grill: [10, 22], rb_sundries: [8, 20] };
for (const [id, h] of Object.entries(H)) { assert.deepEqual(D.biz.shops[id].hours, h, id); assert.ok(/opens at .* and closes at/.test(D.biz.shops[id].closed) && !/\u2014/.test(D.biz.shops[id].closed), id + ' closed line'); assert.ok(W.buildings.find(b => b.id === id).lines.some(l => /^Open /.test(l)), id + ' door says so'); }
S.time.min = 14 * 60; assert.ok(G.shopOpen('hm_sushi') && !G.shopOpen('hm_club') && !G.shopOpen('hm_mixology') && G.shopOpen('hm_ramen')); S.time.min = 23.5 * 60; assert.ok(!G.shopOpen('hm_sushi') && G.shopOpen('hm_club') && G.shopOpen('hm_mixology') && G.shopOpen('hm_ramen')); S.time.min = 1 * 60; assert.ok(G.shopOpen('hm_club') && G.shopOpen('hm_ramen') && !G.shopOpen('hm_drygoods')); S.time.min = 4 * 60; assert.ok(G.shopOpen('hm_club') && !G.shopOpen('hm_ramen')); assert.ok(G.shopOpen('store'), 'shops without hours are always open');
const ui = fs.readFileSync(new URL('../js/ui.js', import.meta.url), 'utf8'); assert.ok(/G\.shopOpen\(kind\)/.test(ui));
console.log('Kingdom 9 polish tests passed: landing, Sunmere road, menus, opening hours.');
