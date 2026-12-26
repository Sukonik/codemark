// v0.46.4 Kingdom 9: Hamayoko beachfront town, UNIMODE, SHOHAN SUN, restaurants, homes for sale and the Hamayoko Matsuri.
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
const seen = new Set(['271,141']), q = [[271, 141]]; while (q.length) { const [x, y] = q.pop(); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const a = x + dx, b = y + dy, k = a + ',' + b; if (!seen.has(k) && a >= 204 && a <= 345 && b >= 117 && b <= 322 && (walk(a, b) || tile(a, b) === '=')) { seen.add(k); q.push([a, b]); } } }
// the town: ten buildings reachable from the beach, with keepers, stock and no em dashes
const ids = ['hm_yakitori', 'hm_sushi', 'hm_ramen', 'hm_mixology', 'hm_club', 'hm_apothecary', 'cl_unimode_cloth', 'hm_drygoods', 'hm_sweets', 'cl_shohan_swim'];
for (const id of ids) { const b = W.buildings.find(x => x.id === id), sh = D.biz.shops[id]; assert.ok(b && sh && sh.proposed && sh.sells.length >= 3, id); assert.ok(seen.has(b.door.join(',')) && tile(...b.door) === '.', id + ' door reachable'); assert.ok(b.door[1] >= 299 && b.door[1] <= 321, id + ' in Hamayoko'); assert.ok(!/\u2014/.test(JSON.stringify([b, sh]))); for (const o of sh.sells) for (const i of Object.keys(o.give)) assert.ok(D.items.items.some(x => x.id === i), i + ' exists'); }
for (const [id, name] of [['hm_yakitori', 'Kemuri Yakitori'], ['hm_sushi', 'Shio Sushi'], ['hm_ramen', 'Nami Ramen Bar'], ['hm_mixology', 'Moonwake Mixology Bar'], ['cl_unimode_cloth', 'UNIMODE'], ['cl_shohan_swim', 'SHOHAN SUN']]) assert.equal(W.buildings.find(b => b.id === id).name, name);
assert.ok(D.biz.shops.hm_mixology.sells.length === 4 && D.biz.shops.hm_mixology.sells.some(o => o.give.mixology_flight), 'a unique mixology bar'); assert.ok(W.places.find(p => p.id === 'hamayoko'));
// UNIMODE and SHOHAN SUN: basics, with the fitting mirror
const um = D.biz.shops.cl_unimode_cloth, sh = D.biz.shops.cl_shohan_swim; assert.ok(um.clothing && sh.swimshop && D.wardrobe.shops.clothing.includes('cl_unimode_cloth') && D.wardrobe.shops.swimshop.includes('cl_shohan_swim')); assert.equal(D.wardrobe.styles.filter(s => s.only === 'unimode').length, 4); assert.equal(D.wardrobe.styles.filter(s => s.only === 'shohan').length, 4);
// food and drink items have meals
for (const id of ['yakitori_skewers', 'sushi_plate', 'ramen_bowl', 'tide_pool_fizz', 'mixology_flight']) { const it = D.items.items.find(i => i.id === id); assert.ok(it && it.use.heal > 0 && it.use.meal, id); }
// homes for sale: four Japanese style homes
const homes = D.land.plots.filter(p => p.id.startsWith('hm_home_')); assert.equal(homes.length, 4); for (const p of homes) { const bp = D.land.blueprints.find(b => b.id === p.prebuilt); assert.ok(bp && bp.look && p.price >= 1500 && p.showBuilt && p.vacantLine, p.id); const [x, y, w, h] = p.rect; for (let yy = y; yy < y + h; yy++) for (let xx = x; xx < x + w; xx++) assert.ok(walk(xx, yy), p.id + ' footprint is open'); assert.ok(seen.has(`${x + (w >> 1)},${y + h}`), p.id + ' door reachable'); assert.ok(W.places.find(pl => pl.id === p.place)); }
S.gold = 5000; assert.equal(G.canBuyPlot?.(homes[0].id) ?? null, null);
// people by time of day
const at = (n, h) => n.sched.find(r => G.inHours(h, [r.from, r.to])), hama = D.npcs.npcs.filter(n => n.tags?.endsWith('hamayoko')); assert.equal(hama.length, 12); for (const n of hama) { assert.ok(D.sprites.people[n.id].version === 6 && D.sprites.people[n.id].age >= 19, n.id); for (let h = 0; h < 24; h += 0.5) assert.ok(at(n, h)); assert.ok(!/\u2014/.test(JSON.stringify(n.lines))); }
assert.equal(hama.filter(n => at(n, 12).street).length, 6, 'six by day'); assert.equal(hama.filter(n => at(n, 21).street).length, 6, 'six by evening');
// the festival: every 10th day, 9 am to midnight
const F = P.festival; assert.equal(F.every, 10); S.time.day = 10; S.time.min = 12 * 60; assert.ok(G.festivalOn()); S.time.min = 7 * 60; assert.ok(!G.festivalOn()); S.time.min = 12 * 60; S.time.day = 11; assert.ok(!G.festivalOn()); assert.equal(G.daysToFestival(), 9); S.time.day = 20; assert.ok(G.festivalOn()); S.time.day = 10;
assert.ok(F.lanterns.length >= 15 && F.trees.length >= 4); for (const [x, y] of F.trees) assert.ok(W.treeChars[tile(x, y)], 'a tree for a lantern'); assert.equal(F.games.length, 4);
for (const g of F.games) { assert.ok(seen.has(g.x + ',' + g.y) && tile(g.x, g.y) === 'P', g.id + ' stands on the street'); assert.ok(g.prizes.every(([i]) => D.items.items.some(x => x.id === i)) && !/\u2014/.test(g.text)); }
S.gold = 100; let r = G.festivalPlay('ringtoss'); assert.ok(r.ok && S.gold === 90); let wins = 0; for (let i = 0; i < 200; i++) { S.gold = 50; const rr = G.festivalPlay('kingyo'); if (rr.win) { wins++; assert.ok(rr.prize); } } assert.ok(wins > 70 && wins < 150, 'goldfish win rate ' + wins);
S.followers.cap = 6; const fid = P.sites[0].member; G.meet(fid); assert.ok(G.joinParty(fid)); const a0 = S.markbook.met[fid].affection; S.gold = 50; r = G.festivalPlay('mochi'); assert.ok(r.bonded === 1 && S.markbook.met[fid].affection > a0 && S.inv.apple_tart >= 1); S.gold = 50; assert.equal(G.festivalPlay('mochi').bonded, 0, 'once a day');
S.time.day = 11; S.gold = 50; r = G.festivalPlay('ringtoss'); assert.ok(!r.ok && /shut/.test(r.msg)); S.gold = 0; S.time.day = 10; assert.ok(!G.festivalPlay('ringtoss').ok);
const old = JSON.parse(JSON.stringify(S)); delete old.festival; G.setState(old); assert.deepEqual(G.S.festival, { day: 0, played: 0, bondDay: 0 });
const w = fs.readFileSync(new URL('../js/world.js', import.meta.url), 'utf8'); assert.ok(/makeFestival\(\)/.test(w) && /festivalTick\(\)/.test(w) && /kind: 'festival'/.test(w));
console.log('Kingdom 9 Hamayoko tests passed: town, UNIMODE, SHOHAN SUN, homes, crowds, Matsuri.');
