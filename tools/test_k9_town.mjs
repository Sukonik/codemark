// v0.45.9 Kingdom 9: estate staff, local people, companion shops, clothier and swim shop with regional styles.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as G from '../js/state.js';
const rd = f => JSON.parse(fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8'));
G.setData(Object.fromEntries(fs.readdirSync(new URL('../data/', import.meta.url)).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5)).map(f => [f === 'businesses' ? 'biz' : f, rd('data/' + f + '.json')])));
globalThis.localStorage = { setItem() {}, getItem() { return null; } };
const fresh = () => { G.setState(G.newState('T', 'H', { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] })); G.S.followers.cap = 6; return G.S; };
const D = G.D;
fresh(); const W = D.world, P = D.platinum, N = id => D.npcs.npcs.find(n => n.id === id);
const SOLID = new Set(['κ', '^', '~', 'T', 'R', 'Q', 'H', 'J', 'V', 'A', 'Y', 'G', 'K', 'b']); const walk = (x, y) => { const c = W.rows[y][x]; return !SOLID.has(c) && !W.treeChars[c]; };
// staff: 85 in all, the right number at each estate, all adults, on open ground, never on the pads' roads
let total = 0; const staffIds = new Set(); for (const s of P.sites) { assert.equal(s.staffIds.length, s.staff, s.id + ' staff count'); for (const id of s.staffIds) { const n = N(id); assert.ok(n && n.estate === s.id && n.staffRole && n.proposed && n.lines.length >= 2, id); assert.ok(walk(n.x, n.y) && W.rows[n.y][n.x] !== ':', id + ' on open ground'); assert.ok(D.sprites.people[id].age >= 19); assert.ok(n.pavilion || Math.hypot(n.x - (s.rect[0] + s.rect[2]) / 2, n.y - (s.rect[1] + s.rect[3]) / 2) <= 18, id + ' near their estate'); assert.ok(!/\u2014/.test(JSON.stringify(n))); staffIds.add(id); total++; } }
assert.equal(total, 85, 'the plan says 85 permanent staff'); assert.equal(staffIds.size, 85, 'unique people');
const roles = new Set([...staffIds].map(id => N(id).staffRole)); assert.ok(roles.size >= 8, 'butlers, cooks, waiters, gardeners and more: ' + [...roles].join(', ')); for (const r of ['Butler', 'Waiter', 'Cook', 'Gardener']) assert.ok(roles.has(r), r);
const women = [...staffIds].filter(id => D.sprites.people[id].gender === 'female').length; assert.ok(women > 40, 'a majority are women: ' + women);
// local people
const locals = D.npcs.npcs.filter(n => n.where === 'Island of Platinum, Kingdom 9'); assert.ok(locals.length >= 12); for (const n of locals) assert.ok(walk(n.x, n.y) && n.lines.length >= 2, n.id);
// shops
const SH = { pc_kennel: ['dogs', 'tali_brightwater'], pc_cattery: ['pets', 'neve_ashgrove'], pc_aviary: ['pets', 'hugo_marlow'], pc_aquarium: ['pets', 'mira_oakridge'], cl_platinum_cloth: ['clothing', 'priya_rowan'], cl_platinum_swim: ['swimshop', 'rafe_sedgewick'] };
const SOLIDB = id => W.buildings.find(b => b.id === id); const seen = new Set(['271,141']), q = [[271, 141]]; while (q.length) { const [x, y] = q.pop(); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const a = x + dx, b = y + dy, k = a + ',' + b; if (!seen.has(k) && a >= 204 && a <= 282 && b >= 117 && b <= 252 && (walk(a, b) || W.rows[b][a] === '=')) { seen.add(k); q.push([a, b]); } } }
for (const [id, [kind, keeper]] of Object.entries(SH)) { const b = SOLIDB(id), cfg = D.biz.shops[id]; assert.ok(b && cfg && cfg.proposed && b.kind === 'shop' && b.keeper, id); assert.ok(kind === 'pets' ? ['cat', 'eagle', 'fish'].includes(cfg.pets) : !!cfg[kind], id + ' ' + kind); assert.ok(seen.has(b.door.join(',')), id + ' door reachable from the pier'); const k = N(keeper); assert.ok(k && k.proposed && D.sprites.people[keeper], keeper); assert.ok(seen.has(k.x + ',' + k.y), keeper + ' reachable'); }
assert.deepEqual(['cat', 'eagle', 'fish'].sort(), ['pc_cattery', 'pc_aviary', 'pc_aquarium'].map(i => D.biz.shops[i].pets).sort());
// regional styles: eight new, sold only in the clothier and swim shop, shown in the fitting mirror
const ST = D.wardrobe.styles.filter(s => s.only === 'platinum'); assert.equal(ST.length, 8); const clo = D.biz.shops.cl_platinum_cloth.sells, sw = D.biz.shops.cl_platinum_swim.sells;
for (const s of ST) { assert.ok(G.item(s.item), s.item); const where = s.set === 'swim' ? sw : clo; assert.ok(where.some(o => o.give?.[s.item]), s.id + ' is sold here'); for (const [id, sh] of Object.entries(D.biz.shops)) if (!['cl_platinum_cloth', 'cl_platinum_swim'].includes(id)) assert.ok(!(sh.sells || []).some(o => o.give?.[s.item]), s.id + ' is not sold at ' + id); }
assert.ok(D.wardrobe.shops.clothing.includes('cl_platinum_cloth') && D.wardrobe.shops.swimshop.includes('cl_platinum_swim')); assert.ok(ST.some(s => s.set === 'swim' && s.gender === 'male') && ST.some(s => s.set === 'swim' && s.gender === 'female'));
const ui = fs.readFileSync(new URL('../js/ui.js', import.meta.url), 'utf8'); assert.ok(/fitRoomData\(cfg\)/.test(ui));
console.log('Kingdom 9 town tests passed: 85 staff, locals, six shops, eight regional styles.');
