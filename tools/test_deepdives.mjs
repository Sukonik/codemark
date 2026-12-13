// v0.34.2 Deep dives (DRAFT).
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as G from '../js/state.js';
const rd = f => JSON.parse(fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8'));
G.setData(Object.fromEntries(fs.readdirSync(new URL('../data/', import.meta.url)).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5)).map(f => [f === 'businesses' ? 'biz' : f, rd('data/' + f + '.json')])));
globalThis.localStorage = { setItem() {}, getItem() { return null; } };
const mk = () => G.setState(G.newState('T', 'H', { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] }));
mk(); const D = G.D, S = G.S, W = D.world, rows = W.north.rows.concat(W.rows), wilds = W.places.find(p => p.id === 'coral_wilds');
const spots = G.deepSpots(); assert.equal(spots.length, 6);
for (const sp of spots) { assert.ok(sp.x > wilds.rect[0] && sp.x < wilds.rect[2] && sp.y > wilds.rect[1] && sp.y < wilds.rect[3], sp.id + ' in the Wilds');
  for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) assert.equal(rows[sp.y + j + W.north.rows.length][sp.x + i], 'n', sp.id + ' sits on open reef floor'); }
for (const t of D.items.deepDive.tiers) for (const c of t.catch) assert.ok(G.item(c.item), c.item);
const [shallow, , mid, , deep] = spots;
const r1 = G.deepSearch(shallow); assert.ok(r1.ok && S.inv[r1.item] >= 1 && S.deepDive[shallow.id] === S.time.day, 'shallow works');
assert.ok(!G.deepSearch(shallow).ok, 'once a day'); S.time.day++; assert.ok(G.deepSearch(shallow).ok, 'refreshes tomorrow');
assert.ok(!G.deepSearch(mid).ok && /Joko/.test(G.deepSearch(mid).msg), 'mid needs an upgrade');
S.flags.marineRank1 = true; assert.ok(G.deepSearch(mid).ok, 'mid with 1 upgrade'); assert.ok(!G.deepSearch(deep).ok, 'deep needs 3');
S.flags.marineRank2 = S.flags.marineRank3 = true; assert.ok(G.deepSearch(deep, () => 0.99).ok);
assert.ok(!/—/.test(JSON.stringify(D.items.deepDive)));
G.setState(G.migrate(JSON.parse(JSON.stringify({ ...G.newState('T', 'H', { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] }), deepDive: undefined })))); assert.deepEqual(G.S.deepDive, {}, 'old saves fill deepDive');
console.log('Deep dive tests passed.');
