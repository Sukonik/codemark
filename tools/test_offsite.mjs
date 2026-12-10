// v0.27.2 offsite home changes (flat builder fee) and in-world upgrade art.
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
assert.equal(D.land.offsiteFee, 100);
S.gold = 20000; S.skills.construction = 100000; for (const [k, n] of [['plank', 60], ['logs', 30], ['stone', 60], ['nails', 10]]) G.give(k, n);
const mill = G.plotDef('em_millrow'); const [x, y] = mill.rect;
at(x + 1, y + 1); assert.equal(G.offsiteFee(mill), 0, 'no fee at the plot');
let g = S.gold; assert.ok(G.buyPlot('em_millrow')); const price = g - S.gold; assert.equal(price, G.deal(mill.price, 'property'));
// away: a flat 100 extra on every home change, nothing is blocked
at(5, 5); assert.equal(G.offsiteFee(mill), 100);
assert.ok(G.chooseBlueprint('em_millrow', 'cottage'));
assert.equal(G.buildWhy('em_millrow'), '', 'building from afar is allowed');
g = S.gold; assert.ok(G.buildStage('em_millrow')); assert.equal(g - S.gold, 100, 'one stage away costs the flat fee');
at(x + 1, y + 1); g = S.gold; assert.ok(G.buildStage('em_millrow')); assert.equal(g - S.gold, 0, 'no fee at the plot');
at(5, 5); const cost = G.autoCost('em_millrow'); g = S.gold; assert.ok(G.autoBuild('em_millrow')); assert.equal(g - S.gold, cost + 100);
g = S.gold; const up = G.upgradeDef('coop'); assert.equal(G.upgradeWhy('em_millrow', 'coop'), ''); assert.ok(G.upgradeBuy('em_millrow', 'coop')); assert.equal(g - S.gold, up.price + 100);
// buy and build from afar charges the fee once
const r = G.plotDef('em_riverside'); at(5, 5); const t = G.deal(r.price, 'property') + G.autoCost('em_riverside', 'cottage') + 100; assert.equal(G.buyAndBuildWhy('em_riverside', 'cottage'), '');
g = S.gold; assert.ok(G.buyAndBuild('em_riverside', 'cottage')); assert.equal(g - S.gold, t, 'the fee is charged once');
S.gold = 150; assert.match(G.upgradeWhy('em_millrow', 'trophy'), /Needs \d+ gold/);
// every upgrade has in-world art, and the world draws it
const tx = fs.readFileSync(new URL('../js/textures.js', import.meta.url), 'utf8'), wd = fs.readFileSync(new URL('../js/world.js', import.meta.url), 'utf8');
for (const u of D.land.upgrades) assert.ok(new RegExp('\\b' + u.id + ': ctx').test(tx), 'art for ' + u.id);
assert.ok(wd.includes("'upg_' + uid") && wd.includes('makeUpgradeArt(this)'));
console.log('offsite and art ok');
