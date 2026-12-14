// v0.26.3 Yuhold housing II: plots, furnishing, neighbors who move in, the block party, deeds and old saves.
import assert from 'node:assert/strict';
import fs from 'node:fs';
const rd = f => JSON.parse(fs.readFileSync(new URL('../data/' + f + '.json', import.meta.url), 'utf8'));
const G = await import('../js/state.js');
G.setData(Object.fromEntries(fs.readdirSync(new URL('../data/', import.meta.url)).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5)).map(f => [f === 'businesses' ? 'biz' : f, rd(f)])));
globalThis.localStorage = { setItem() {}, getItem() { return null; } };
const crest = { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] };
const H = rd('housing2'), L = rd('land'), items = new Set(rd('items').items.map(i => i.id)), npcs = rd('npcs').npcs;
// data
assert.equal(L.plots.filter(p => p.place === 'yuhold').length, 11, 'four old, four new, two castle plots and a family home in Yuhold');
for (const s of H.sets) { assert.ok(s.price > 0 && s.comfort > 0); for (const k of [...Object.keys(s.needs), ...Object.keys(s.gives)]) assert.ok(items.has(k), 'item ' + k); }
for (const n of H.neighbors) { const c = npcs.find(x => x.id === n.id); assert.ok(c?.proposed && c.needsFlag === n.flag, 'neighbor ' + n.id); for (const k of Object.keys(n.gift)) assert.ok(items.has(k), k); }
for (const p of L.plots.filter(p => p.place === 'yuhold')) for (const q of L.plots.filter(q => q.place === 'yuhold' && q.id < p.id)) { const [a, b, c, d] = p.rect, [e, f, g, h] = q.rect; assert.ok(a + c <= e || e + g <= a || b + d <= f || f + h <= b, `${p.id} overlaps ${q.id}`); }
// play it
G.setState(G.newState('T', 'H', crest)); const S = G.S;
S.gold = 5000; S.pos = { x: 160 * 32, y: 520 * 32 };
const place = G.placeNow(); assert.equal(place, 'yuhold', 'the test spot is in Yuhold');
const ids = ['yh_basalt_row_a', 'yh_basalt_row_b', 'yh_slag_row_c', 'yh_lantern_loft'];
for (const id of ids) { S.land.plots[id] = { since: 1, bp: 'basalt_cottage', stage: 3, done: true, damaged: false }; }
for (const [k, n] of [['iron_bar', 4], ['stone', 8], ['wool', 6], ['plank', 8], ['sun_lantern', 4], ['bread', 8]]) G.give(k, n);
assert.equal(G.furnishWhy('yh_basalt_row_a', 'forge_hearth'), ''); assert.ok(G.furnishBuy('yh_basalt_row_a', 'forge_hearth'));
assert.ok(G.furnishWhy('yh_basalt_row_a', 'forge_hearth'), 'cannot buy the same set twice');
assert.ok(G.furnishBuy('yh_basalt_row_a', 'basalt_comfort')); assert.ok(G.furnishBuy('yh_basalt_row_b', 'lantern_gallery'));
assert.equal(G.plotComfort('yh_basalt_row_a'), 4); assert.equal(G.yhComfort(), 7);
assert.ok(G.partyWhy().includes('neighbors'), 'no neighbors yet');
G.advance(24 * 60 * 3);   // three mornings pass
assert.equal(G.yhNeighbors().length, 4, 'four finished homes bring all four neighbors');
assert.ok(G.S.inv.honey_tea >= 1 && G.S.inv.nails >= 1, 'furnished homes stocked their shelves');
assert.equal(G.partyWhy(), '', 'the party is ready');
const gold0 = S.gold, r = G.hostParty(); assert.ok(r && r.neighbors === 4 && r.comfort === 7);
assert.equal(S.gold - gold0, -80 + 4 * 30 + 7 * 10, 'the street pays back more than the party cost');
assert.ok(G.partyWhy().includes('tired'), 'cooldown');
assert.equal(S.yuhold.parties, 1);
// deeds
G.checkDeeds(); const done = id => G.S.deeds?.[id] || G.S.deeds?.done?.includes?.(id) || JSON.stringify(G.S.deeds || {}).includes(id);
assert.ok(done('property:furnished') && done('property:good_neighbor'), 'both deeds');
// old saves load with the new state
const old = JSON.parse(JSON.stringify(G.S)); delete old.yuhold; const m = G.migrate(old); assert.equal(m.yuhold.parties, 0);
console.log('housing2: all checks passed');
