// v0.25.4 Anvil Plaza: fourteen proposed people, four stalls and Market Day.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { SOLID } from '../js/textures.js';
import * as G from '../js/state.js';
const rd = f => JSON.parse(fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8'));
G.setData(Object.fromEntries(fs.readdirSync(new URL('../data/', import.meta.url)).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5)).map(f => [f === 'businesses' ? 'biz' : f, rd('data/' + f + '.json')])));
globalThis.localStorage = { setItem() {}, getItem() { return null; }, removeItem() {} };
const D = G.D, W = D.world, crest = { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] };
const IDS = ['nneka_obuya', 'dorje_tashi', 'haruka_mori', 'lucia_marron', 'samir_haddad', 'ingvar_holm', 'anzor_beridze', 'priya_venkat', 'mateus_ferreira', 'oyuun_batbayar', 'ayo_balogun', 'kalani_akana', 'wren_tolliver', 'teodor_sandvik'];
const npc = id => D.npcs.npcs.find(n => n.id === id);
// people
const tiles = new Set();
for (const id of IDS) {
  const n = npc(id); assert.ok(n, id + ' exists'); assert.equal(n.proposed, true, id + ' is proposed'); assert.ok(n.lines.length >= 3, id + ' has lines');
  assert.ok(!n.lines.join(' ').includes('—'), id + ' has no em dashes'); assert.ok(D.sprites.people[id], id + ' has a sprite recipe');
  assert.ok(n.x >= 224 && n.x <= 240 && n.y >= 516 && n.y <= 527, id + ' stands on Anvil Plaza');
  assert.equal(W.rows[n.y][n.x], 'P', id + ' stands on paving'); const k = n.x + ',' + n.y; assert.ok(!tiles.has(k), id + ' has its own tile'); tiles.add(k);
  assert.ok(!W.buildings.some(b => n.x >= b.x && n.x < b.x + b.w && n.y >= b.y && n.y < b.y + b.h), id + ' is not inside a building');
}
assert.equal(new Set(IDS.map(i => D.sprites.people[i].seed)).size, IDS.length, 'unique art seeds');
assert.ok(new Set(IDS.map(i => npc(i).bio.split(', from ')[1])).size >= 9, 'many homelands');
// the two compass people talk about the compass
for (const id of ['wren_tolliver', 'teodor_sandvik']) assert.ok(/compass/i.test(npc(id).lines.join(' ')), id + ' talks about the compass');
assert.ok(/ribbon/i.test(npc('wren_tolliver').lines.join(' ')) && /waypoint/i.test(npc('teodor_sandvik').lines.join(' ')));
// stalls: buildings, shops, reachable doors with the people standing in the way
const stalls = ['ap_spice', 'ap_tea', 'ap_lantern', 'ap_pastry'];
const solidTile = (x, y) => SOLID.has(W.rows[y][x]) || W.rows[y][x] === '~' || W.buildings.some(b => x >= b.x && x < b.x + b.w && y >= b.y && y < b.y + b.h) || tiles.has(x + ',' + y);
const seen = new Set(['231,520']), q = [[231, 520]]; while (q.length) { const [x, y] = q.pop(); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, ny = y + dy, k = nx + ',' + ny; if (!seen.has(k) && nx >= 223 && nx <= 241 && ny >= 515 && ny <= 528 && !solidTile(nx, ny)) { seen.add(k); q.push([nx, ny]); } } }
for (const id of stalls) {
  const b = W.buildings.find(b => b.id === id); assert.ok(b && b.kind === 'shop', id + ' is a shop building'); const sh = D.biz.shops[id]; assert.ok(sh && sh.sells.length && sh.buys.length, id + ' has a shop');
  assert.ok(seen.has(b.door.join(',')), id + ' door can be reached from the avenue'); for (const o of sh.sells) for (const k of Object.keys(o.give)) assert.ok(G.item(k), id + ' sells a real item ' + k); for (const k of sh.buys) assert.ok(G.item(k), id + ' buys a real item ' + k);
}
for (const id of IDS) { const n = npc(id); assert.ok([[0, 1], [0, -1], [1, 0], [-1, 0]].some(([dx, dy]) => seen.has((n.x + dx) + ',' + (n.y + dy))), id + ' can be talked to'); }
// Market Day
G.setState(G.newState('T', 'H', crest)); const S = G.S;
assert.equal(D.market.every, 5); S.time.day = 5; assert.equal(G.marketOn(), true, 'day 5 is Market Day'); S.time.day = 6; assert.equal(G.marketOn(), false); assert.equal(G.marketDaysLeft(), 4);
const o = D.biz.shops.ap_pastry.sells[0];
S.time.day = 6; const normalBuy = G.stallDeal(o.price, 'ap_pastry'), normalSell = G.priceFor('berry_jam', 'ap_pastry'), other = G.priceFor('berry_jam', 'store');
S.time.day = 10; assert.ok(G.stallDeal(o.price, 'ap_pastry') < normalBuy, 'Market Day lowers what stalls charge'); assert.ok(G.priceFor('berry_jam', 'ap_pastry') > normalSell, 'Market Day raises what stalls pay'); assert.equal(G.priceFor('berry_jam', 'store'), other, 'other shops are unchanged');
assert.equal(G.stallDeal(o.price, 'store'), G.deal(o.price), 'other shops never get the Market Day price');
// an old save without the new data still loads
const old = JSON.parse(JSON.stringify(S)); assert.ok(G.migrate(old).time.day === 10);
console.log('anvil plaza ok');
