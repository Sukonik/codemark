// v0.29.1 Shortcut Cabinet and pearl diving.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as G from '../js/state.js';
const rd = f => JSON.parse(fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8'));
G.setData(Object.fromEntries(fs.readdirSync(new URL('../data/', import.meta.url)).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5)).map(f => [f === 'businesses' ? 'biz' : f, rd('data/' + f + '.json')])));
globalThis.localStorage = { setItem() {}, getItem() { return null; } };
G.setState(G.newState('T', 'H', { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] }));
const D = G.D, W = D.world, S = G.S;
// cabinet
assert.equal(G.cabinetMode(), 'open', 'default open');
assert.ok(G.setCabinet('min') && G.cabinetMode() === 'min');
assert.ok(G.setCabinet('closed') && G.S.prefs.cabinet === 'closed');
assert.ok(!G.setCabinet('bogus') && G.cabinetMode() === 'closed');
G.S.prefs.cabinet = undefined; assert.equal(G.cabinetMode(), 'open', 'old saves fall back to open');
// diving
const th = W.places.find(p => p.id === 'ti_thila');
G.S.pos.x = (th.rect[0] + 3) * 32; G.S.pos.y = (th.rect[1] + 3) * 32;
assert.ok(G.diveSpot(), 'thila is a dive spot');
G.S.pos.x = 100 * 32; G.S.pos.y = 20 * 32; assert.ok(!G.diveSpot(), 'not on land elsewhere');
G.S.pos.x = (th.rect[0] + 3) * 32; G.S.pos.y = (th.rect[1] + 3) * 32;
let seq = [0.99, 0.0, 0.0]; const r1 = G.diveOnce(() => seq.shift() ?? 0);
assert.equal(r1.item, null, 'high roll finds nothing');
G.S.inv.dive_mask = 1; const got = {};
for (let i = 0; i < 400; i++) { const r = G.diveOnce(); if (r.item) got[r.item] = (got[r.item] || 0) + 1; }
assert.ok(got.pearl > 10 && got.conch_shell > 10 && got.sea_glass > 5, JSON.stringify(got));
console.log('cabinet and diving ok', JSON.stringify(got));
