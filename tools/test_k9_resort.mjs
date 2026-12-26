// v0.46.2 Kingdom 9: Terrace estate towns and the Platinum Resort Beach (activities, vacationers, followers).
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as G from '../js/state.js';
const rd = f => JSON.parse(fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8'));
G.setData(Object.fromEntries(fs.readdirSync(new URL('../data/', import.meta.url)).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5)).map(f => [f === 'businesses' ? 'biz' : f, rd('data/' + f + '.json')])));
globalThis.localStorage = { setItem() {}, getItem() { return null; } };
const fresh = () => { G.setState(G.newState('T', 'H', { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] })); G.S.followers.cap = 6; return G.S; };
const D = G.D;
fresh(); const W = D.world, P = D.platinum, S = G.S, tile = (x, y) => W.rows[y][x], N = id => D.npcs.npcs.find(n => n.id === id);
const SOLID = new Set(['κ', '^', '~', 'T', 'R', 'Q', 'H', 'J', 'V', 'A', 'Y', 'G', 'K', 'b']); const walk = (x, y) => { const c = tile(x, y); return !SOLID.has(c) && !W.treeChars[c]; };
const seen = new Set(['271,141']), q = [[271, 141]]; while (q.length) { const [x, y] = q.pop(); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const a = x + dx, b = y + dy, k = a + ',' + b; if (!seen.has(k) && a >= 204 && a <= 340 && b >= 117 && b <= 299 && (walk(a, b) || tile(a, b) === '=')) { seen.add(k); q.push([a, b]); } } }
// estate towns: two, three shops each, reachable by boardwalk from the plots
assert.equal(P.towns.length, 2); assert.deepEqual(P.towns.flatMap(t => t.estates).sort(), ['06', '07', '08', '09']);
for (const t of P.towns) { assert.equal(t.shops.length, 3); assert.equal(t.locals.length, 2, t.id + ' locals'); assert.ok(W.places.find(p => p.id === t.id)); for (const id of t.shops) { const b = W.buildings.find(x => x.id === id), c = D.biz.shops[id]; assert.ok(b && c && c.proposed && c.sells.length, id); assert.ok(seen.has(b.door.join(',')), id + ' door reachable'); assert.equal(tile(...b.door), '.', id + ' door row is grass'); } for (const id of t.locals) { const n = N(id); assert.ok(n && n.proposed && seen.has(n.x + ',' + n.y) && tile(n.x, n.y) !== ':', id); assert.ok(D.sprites.people[id] && D.sprites.people[id].version === 6, id + ' V9 recipe'); } }
assert.ok(P.plots.every(p => p.built), 'the plots are built'); for (const x of [297, 298, 314, 315]) for (let y = 251; y <= 263; y++) assert.ok(tile(x, y) === '=' || walk(x, y), `boardwalk ${x},${y}`); for (const [x, y] of [[297, 264], [314, 264], [306, 188]]) assert.ok(seen.has(x + ',' + y), 'reachable on foot: ' + x + ',' + y);
// resort beach
const RS = P.resort; assert.equal(RS.vacationers.length, 8); assert.equal(RS.activities.length, 5);
for (const id of RS.vacationers) { const n = N(id); assert.ok(n && n.proposed && n.resort && n.lines.length >= 2 && seen.has(n.x + ',' + n.y) && tile(n.x, n.y) === 'n', id); assert.ok(D.sprites.people[id].version === 6, id + ' V9'); assert.ok(!/\u2014/.test(JSON.stringify(n.lines))); }
for (const a of RS.activities) { assert.ok(seen.has(a.x + ',' + a.y) && tile(a.x, a.y) === 'n', a.id + ' reachable on sand'); assert.ok(!/\u2014/.test(a.text)); }
let sand = 0, cove = 0; for (let y = 264; y <= 297; y++) for (let x = 314; x <= 334; x++) { if (tile(x, y) === 'n') sand++; if (tile(x, y) === '~') cove++; } assert.ok(sand >= 350 && cove >= 90, `a large beach: ${sand} sand, ${cove} cove`);
for (const [x, y] of [[327, 288], [330, 292]]) { const b = G.waterBodyAt(x, y); assert.equal(tile(x, y), '~'); } for (let x = 313; x <= 335; x++) assert.ok(tile(x, 299) === 'H' || tile(x, 300) === 'H', 'rock rim below'); assert.ok(tile(336, 280) !== '~' && !seen.has('337,280'), 'Sunmere stays sealed');
for (const id of ['rb_grill', 'rb_sundries']) { const b = W.buildings.find(x => x.id === id); assert.ok(b && seen.has(b.door.join(',')) && D.biz.shops[id], id); }
// activities: once a day, followers warm up, loot, buffs, Beach Day
S.hp = 5; S.maxHp = 50; S.gold = 0; S.followers.cap = 6; const FID = P.sites.map(s => s.member).slice(0, 2); for (const id of FID) { G.meet(id); assert.ok(G.joinParty(id)); }
const aff = () => FID.map(id => S.markbook.met[id].affection), a0 = aff(); let r = G.beachDo('volley'); assert.ok(r.ok && r.first && r.bonded === 2 && S.hp > 5 && /you, .* and|you and/.test(r.msg), r.msg); assert.ok(aff().every((a, i) => a >= a0[i]));
r = G.beachDo('volley'); assert.ok(r.ok && !r.first && /already/.test(r.msg), 'once a day');
r = G.beachDo('castle'); assert.ok(r.first && S.gold === 25); r = G.beachDo('sun'); assert.ok(r.day && S.springs.buff.label === 'Beach Day', 'three activities make a Beach Day'); r = G.beachDo('mingle'); assert.ok(!r.day, 'Beach Day once a day');
const ml = G.beachMingle(RS.vacationers[0]); assert.ok(ml && ml.msg.includes('"')); S.time.day += 1; r = G.beachDo('volley'); assert.ok(r.first, 'a new day resets the beach');
let pearls = 0; for (let i = 0; i < 60; i++) { S.time.day += 1; const rr = G.beachDo('shells'); if (rr.got.includes('pearl')) pearls++; assert.ok(rr.got.length === 1); } assert.ok(pearls > 3 && pearls < 40, 'shell hunting finds pearls sometimes: ' + pearls);
const old = JSON.parse(JSON.stringify(S)); delete old.beach; G.setState(old); assert.deepEqual(G.S.beach, { day: 0, done: [], bondDone: [], beachDay: 0 });
const w = fs.readFileSync(new URL('../js/world.js', import.meta.url), 'utf8'); assert.ok(/makeBeach\(\)/.test(w) && /kind: 'beach'/.test(w) && /beachSpot\(a\)/.test(w));
console.log('Kingdom 9 resort tests passed: two estate towns, resort beach, activities, mingling.');
