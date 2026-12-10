// v0.26.11 plots audit: every plot can be bought, seen and built from where it stands.
import assert from 'node:assert/strict';
import fs from 'node:fs';
const rd = f => JSON.parse(fs.readFileSync(new URL('../data/' + f + '.json', import.meta.url), 'utf8'));
const G = await import('../js/state.js');
G.setData(Object.fromEntries(fs.readdirSync(new URL('../data/', import.meta.url)).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5)).map(f => [f === 'businesses' ? 'biz' : f, rd(f)])));
globalThis.localStorage = { setItem() {}, getItem() { return null; } };
const crest = { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] };
const items = new Set(rd('items').items.map(i => i.id));
for (const u of rd('land').upgrades) for (const k of [...Object.keys(u.needs), ...Object.keys(u.gives || {})]) assert.ok(items.has(k), u.id + ' ' + k);
G.setState(G.newState('T', 'H', crest)); const S = G.S, D = G.D;
const at = (tx, ty) => { S.pos = { x: tx * 32 + 16, y: ty * 32 + 16 }; };
const places = new Set(D.world.places.map(p => p.id));
for (const p of D.land.plots) {
  assert.ok(places.has(p.place), p.id + ' has a real place');
  if (p.prebuilt) assert.ok(G.blueprint(p.prebuilt), p.id + ' prebuilt blueprint exists');
  else assert.ok(G.blueprintsFor(p).length > 0, p.id + ' offers at least one blueprint');
  const [x, y, w, h] = p.rect;
  for (const [tx, ty] of [[x, y], [x + w - 1, y], [x, y + h - 1], [x + w - 1, y + h - 1], [x + (w >> 1), y + h]]) { at(tx, ty); assert.ok(G.atPlot(p), `${p.id} counts as here at ${tx},${ty}`); assert.ok(G.plotsHere().includes(p)); }
}
// the Ashcombe Farmstead: its door row is in Fort Dunmore, but you can still buy it and see it
const f = D.land.plots.find(p => p.id === 'al_ashcombe_farmstead'); S.gold = 5000; (S.kingdom ||= {}).standing = 50;
at(118, 196); assert.notEqual(G.placeNow(), 'ashcombe_fields', 'the door row really is outside the town box');
assert.ok(!/^Be in/.test(G.plotWhy(f)), 'no wrong-town message at the farmstead: ' + G.plotWhy(f));
at(80, 100); assert.doesNotMatch(G.plotWhy(f), /^Be in/); assert.equal(G.offsiteFee(f), 100);
console.log('plots audit ok');
// v0.27 farm upgrades
for (const u of D.land.upgrades) for (const k of [...Object.keys(u.needs || {}), ...Object.keys(u.gives || {})]) assert.ok(items.has(k), u.id + ' ' + k);
at(118, 193); S.gold = 100000; assert.ok(G.buyPlot('al_ashcombe_farmstead') || S.land.plots.al_ashcombe_farmstead, 'farmstead bought'); assert.ok(S.land.plots.al_ashcombe_farmstead.done);
for (const [k, n] of [['plank', 40], ['stone', 40], ['logs', 20]]) G.give(k, n); S.skills.construction = 100000;
assert.equal(G.upgradeWhy('al_ashcombe_farmstead', 'beehives'), ''); assert.ok(G.upgradeBuy('al_ashcombe_farmstead', 'beehives'));
assert.match(G.upgradeWhy('al_ashcombe_farmstead', 'great_hall'), /castle/i);
const h0 = S.inv.honey || 0; G.advance(24 * 60); assert.ok((S.inv.honey || 0) > h0, 'beehives pay at dawn');
at(80, 100); assert.doesNotMatch(G.upgradeWhy('al_ashcombe_farmstead', 'sheep_pen'), /^Be in/);
console.log('farms ok');
assert.ok(fs.readFileSync(new URL('../js/ui.js', import.meta.url), 'utf8').includes('function upgradesTab'), 'homes show an Upgrades tab');
