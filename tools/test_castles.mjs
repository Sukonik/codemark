// v0.26.10 castles: the Cinder Keep, the Tide Gate Castle and the castle household.
import assert from 'node:assert/strict';
import fs from 'node:fs';
const rd = f => JSON.parse(fs.readFileSync(new URL('../data/' + f + '.json', import.meta.url), 'utf8'));
const G = await import('../js/state.js');
G.setData(Object.fromEntries(fs.readdirSync(new URL('../data/', import.meta.url)).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5)).map(f => [f === 'businesses' ? 'biz' : f, rd(f)])));
globalThis.localStorage = { setItem() {}, getItem() { return null; } };
const crest = { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] };
const items = new Set(rd('items').items.map(i => i.id));
for (const u of rd('land').upgrades) for (const k of [...Object.keys(u.needs), ...Object.keys(u.gives || {})]) assert.ok(items.has(k), u.id + ' ' + k);
G.setState(G.newState('T', 'H', crest)); const S = G.S;
const stand = id => { const [x, y] = G.plotDef(id).rect; S.pos = { x: (x + 1) * 32, y: (y + 1) * 32 }; };
for (const [plot, bp] of [['yh_cinder_keep', 'cinder_keep'], ['yh_tide_gate', 'tide_gate_castle']]) {
  const def = G.plotDef(plot); assert.ok(def.size === 'castle' && def.unique);
  assert.deepEqual(G.blueprintsFor(def).map(b => b.id), [bp], plot + ' offers only its own castle (no free Hartwall)');
  assert.ok(G.blueprint(bp).castle && G.blueprint(bp).stages.length === 4);
}
S.gold = 100000; for (const [k, n] of [['stone', 400], ['plank', 200], ['logs', 120], ['ore', 100]]) G.give(k, n);
stand('yh_cinder_keep'); assert.equal(G.placeNow(), 'yuhold'); assert.ok(!G.castleOwned());
assert.ok(G.buyAndBuild('yh_cinder_keep', 'cinder_keep')); assert.ok(G.S.land.plots.yh_cinder_keep.done && G.castleOwned());
assert.ok(S.castle.stable, 'a finished castle brings the Horse Stable and a dog');
S.skills.construction = 100000; assert.equal(G.upgradeWhy('yh_cinder_keep', 'great_hall'), ''); assert.ok(G.upgradeBuy('yh_cinder_keep', 'great_hall'));
const g0 = S.gold; G.advance(24 * 60); assert.ok(S.gold - g0 >= 35, 'the Great Hall pays at dawn');
// castle-only upgrades are not offered to an ordinary house
stand('yh_basalt_row_a'); assert.ok(G.buyAndBuild('yh_basalt_row_a', 'basalt_cottage')); assert.match(G.upgradeWhy('yh_basalt_row_a', 'garrison'), /castle/i);
const old = JSON.parse(JSON.stringify(S)); G.setState(G.migrate(old)); assert.ok(G.S.land.plots.yh_cinder_keep.up.includes('great_hall'));
console.log('castles ok');
