// v0.47.1 Piers and Shipyards: the pier menu is reached before Swim everywhere, every pier has a tier and its own services, shipyards are real decks over water.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as G from '../js/state.js';
const rd = f => JSON.parse(fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8')), src = f => fs.readFileSync(new URL('../js/' + f, import.meta.url), 'utf8');
G.setData(Object.fromEntries(fs.readdirSync(new URL('../data/', import.meta.url)).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5)).map(f => [f === 'businesses' ? 'biz' : f, rd('data/' + f + '.json')])));
const W = G.D.world, rows = W.rows;
// 1. the interaction order: the pier is chosen before Swim (this was the bug: Swim won and the pier menu could not be opened)
const w = src('world.js'), iDock = w.indexOf("best = { kind: 'dock', ref: dock, label: 'Pier', d: 0 }"), iSwim = w.indexOf("best = { kind: 'swim', label: 'Swim', d: 0 }");
assert.ok(iDock > 0 && iSwim > 0 && iDock < iSwim, 'the pier comes before Swim');
// ...and Swim is a choice inside the pier menu, handled in both menus
const u = src('ui.js'); assert.ok((u.match(/data-d="swim"/g) || []).length === 1 && (u.match(/b\.dataset\.d === 'swim'/g) || []).length >= 2, 'a Swim row, and both menus act on it'); assert.ok(w.includes('swim: () => this.startSwim()'));
// 2. every pier has a tier, services that match it, and a regional style; shipyards are where the ferries and rentals are
const STYLES = new Set(['dockshed', 'sukiya', 'gassho', 'quayhouse']); let yards = 0, houses = 0;
for (const d of W.docks) {
  const ship = !!(d.ferry || d.rent); assert.equal(d.tier, ship ? 'shipyard' : 'pier', d.id); assert.ok(STYLES.has(d.style), d.id + ' style'); assert.equal(typeof d.yard, 'string');
  assert.equal(rows[d.launch[1]][d.launch[0]], '~', d.id + ' launches into water'); for (let y = d.rect[1]; y <= d.rect[3]; y++) for (let x = d.rect[0]; x <= d.rect[2]; x++) assert.ok('=:P'.includes(rows[y][x]), `${d.id} deck tile ${x},${y} is ${rows[y][x]}`);
  if (ship) yards++; if (!ship) assert.ok(!d.ferry && !d.rent && d.yard === '', d.id + ' small piers run no ferry or hire');
  const b = W.buildings.find(q => q.id === d.id + '_shipyard');
  if (b) { houses++; assert.equal(b.shipyard, d.id); assert.ok(ship, 'only shipyards get a building'); assert.equal(b.look, d.style); for (let y = b.y; y < b.y + b.h; y++) for (let x = b.x; x < b.x + b.w; x++) assert.equal(rows[y][x], '=', 'the house stands on deck planks'); assert.ok('=:P'.includes(rows[b.door[1]][b.door[0]]), 'the door opens onto the deck'); assert.ok(Math.hypot(b.door[0] - d.launch[0], b.door[1] - d.launch[1]) >= 3, 'the launch stays clear'); }
}
assert.ok(yards >= 20 && houses >= 12, `shipyards ${yards}, deck houses ${houses}`);
for (const d of W.docks.filter(q => q.ferry)) assert.equal(d.tier, 'shipyard');
for (const id of ['platinum_pier', 'melos_harbor_pier', 'jade_south_pier', 'yh_harbor_pier']) assert.equal(W.docks.find(q => q.id === id).tier, 'shipyard');
for (const id of ['saltby_pier', 'marisol_dock', 'strait_west_landing', 'mv_fishers_dock']) assert.equal(W.docks.find(q => q.id === id).tier, 'pier');
// 3. a shipyard's boatyard is the local one, a small pier sells the standard boats
const y = W.docks.find(q => q.id === 'yh_harbor_pier'); assert.ok(G.D.biz.shops[y.yard]?.boatyard || y.yard === '');
assert.ok(G.boatsFor('').every(b => b.std), 'a small pier offers only standard boats');
assert.ok(!/[\u2013\u2014]/.test(JSON.stringify(W.buildings.filter(b => b.shipyard).map(b => b.lines))));
console.log(`Pier tests passed: pier before Swim, ${W.docks.length} piers (${yards} shipyards, ${houses} deck houses over the water), Swim in the menu.`);
