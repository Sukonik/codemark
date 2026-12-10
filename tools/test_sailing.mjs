// v0.27.3 Sailing out of Yuhold Harbor: the sea lane, two docks, the harbor ferry and three sea mobs.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as G from '../js/state.js';
const rd = f => JSON.parse(fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8'));
G.setData(Object.fromEntries(fs.readdirSync(new URL('../data/', import.meta.url)).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5)).map(f => [f === 'businesses' ? 'biz' : f, rd('data/' + f + '.json')])));
globalThis.localStorage = { setItem() {}, getItem() { return null; } };
G.setState(G.newState('T', 'H', { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] }));
const D = G.D, W = D.world, S = G.S;
// map: the lane is water from the inlet down to the Gate Pier, and both launches are water tiles
const at = (x, y) => W.rows[y][x];
for (const y of [560, 580, 600, 620, 633]) for (const x of [252, 255, 258]) assert.equal(at(x, y), '~', `lane water at ${x},${y}`);
assert.equal(at(259, 600), '~', 'v0.27.4: the lane opens into the strait'); assert.equal(at(250, 600), 'H');
for (const d of ['yh_harbor_pier', 'yh_gate_pier']) { const k = W.docks.find(x => x.id === d); assert.ok(k, d); assert.equal(at(...k.launch), '~'); assert.equal(at(k.rect[0], k.rect[1]), '='); assert.ok([].concat(k.ferry.to).every(t => W.docks.find(x => x.id === t))); }
// three mobs, all data, all with art and a spawn
for (const id of ['phantom_jelly', 'bolt_triggerfish', 'harmony_dugong']) {
  const e = G.enemyDef(id); assert.ok(e && e.sea && e.cutout && e.sprite.startsWith('sm_'), id);
  assert.ok(W.spawns.some(s => s.enemy === id && s.sea), 'spawn ' + id);
  assert.ok(new RegExp(`cv\\('${e.sprite}'`).test(fs.readFileSync(new URL('../js/textures.js', import.meta.url), 'utf8')), 'art ' + id);
}
const slime = G.enemyDef('slime').damage;
assert.equal(G.enemyDef('phantom_jelly').damage, slime * 2); assert.ok(G.enemyDef('phantom_jelly').stun > 0);
assert.ok(G.enemyDef('bolt_triggerfish').thunder && G.enemyDef('bolt_triggerfish').rebound);
assert.ok(G.enemyDef('harmony_dugong').neutral && G.enemyDef('harmony_dugong').drops.every === 1);
for (const sp of W.spawns.filter(s => ['phantom_jelly', 'bolt_triggerfish', 'harmony_dugong'].includes(s.enemy))) {
  const [x0, y0, x1, y1] = sp.rect; for (let y = y0; y <= y1; y += 7) for (let x = x0; x <= x1; x++) assert.ok('~='.includes(at(x, y)), 'spawn rect is water or pier');
}
// the ferry
assert.equal(G.ferryFare(), 40);
S.gold = 10; assert.match(G.ferryRide('yh_harbor_pier').msg, /fare is 40/); assert.equal(S.gold, 10);
S.gold = 100; let r = G.ferryRide('yh_harbor_pier'); assert.ok(r.ok && r.to.id === 'yh_gate_pier' && S.gold === 60);
r = G.ferryRide('yh_gate_pier'); assert.ok(r.ok && r.to.id === 'yh_harbor_pier' && S.gold === 20);
assert.equal(G.ferryRide('saltby_pier').ok, false);
S.boat.using = 'rowboat'; S.gold = 100; assert.match(G.ferryRide('yh_harbor_pier').msg, /Land your boat/); assert.equal(S.gold, 100); S.boat.using = null;
// the world code handles the new behavior
const w = fs.readFileSync(new URL('../js/world.js', import.meta.url), 'utf8');
for (const t of ['cfg.stun', 'cfg.rebound', 'ferryRide(dock, toId)', 'cfg.hum', 'sl.cfg.phase']) assert.ok(w.includes(t), t);
console.log('Sailing out of Yuhold Harbor tests passed.');
