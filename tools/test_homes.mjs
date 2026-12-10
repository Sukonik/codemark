// v0.26.5 homes: buy and build in one step, hired builders, Construction levels unlock upgrades and never block a build.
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
S.gold = 20000; stand('em_millrow'); assert.equal(G.placeNow(), 'emberwell');
// a level 2 blueprint no longer blocks (construction is level 1 on a new game)
assert.ok(G.skillLevel('construction') < 2);
assert.ok(G.buyPlot('em_millrow')); assert.ok(G.chooseBlueprint('em_millrow', 'cottage'));
const cost = G.autoCost('em_millrow'); assert.ok(cost > 0); assert.equal(G.autoWhy('em_millrow'), '');
const g0 = S.gold, xp0 = S.skills.construction; assert.ok(G.autoBuild('em_millrow')); assert.equal(g0 - S.gold, cost); assert.ok(S.land.plots.em_millrow.done && S.skills.construction > xp0, 'built, with xp');
// buy and build in one step
stand('em_riverside'); const total = G.deal(G.plotDef('em_riverside').price, 'property') + G.autoCost('em_riverside', 'forge_lodge');
assert.equal(G.buyAndBuildWhy('em_riverside', 'forge_lodge'), '', 'a level 2 blueprint is fine'); const g1 = S.gold; assert.ok(G.buyAndBuild('em_riverside', 'forge_lodge')); assert.equal(g1 - S.gold, total); assert.ok(S.land.plots.em_riverside.done);
S.gold = 10; assert.ok(G.buyAndBuildWhy('em_millrow', 'cottage')); // not for sale twice
// upgrades are the level gate
S.skills.construction = 0; S.gold = 5000; for (const [k, n] of [['plank', 20], ['logs', 10], ['nails', 4], ['stone', 30]]) G.give(k, n);
assert.equal(G.upgradeWhy('em_millrow', 'coop'), '', 'level 1 upgrade'); assert.match(G.upgradeWhy('em_millrow', 'cellar'), /level 2/); assert.match(G.upgradeWhy('em_millrow', 'trophy'), /level 3/);
assert.ok(G.upgradeBuy('em_millrow', 'coop')); assert.match(G.upgradeWhy('em_millrow', 'coop'), /Already/);
S.skills.construction = 100000; assert.ok(G.upgradeBuy('em_millrow', 'trophy'));
const gold2 = S.gold, eggs = S.inv.egg || 0; G.advance(24 * 60); assert.ok(S.gold - gold2 >= 10 && (S.inv.egg || 0) >= eggs + 2, 'upgrades pay out at dawn');
// old saves
const old = JSON.parse(JSON.stringify(S)); G.setState(G.migrate(old)); assert.ok(G.S.land.plots.em_millrow.up.includes('coop'));
console.log('homes: all checks passed');
