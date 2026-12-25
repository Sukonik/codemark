// v0.45.1 Kingdom 8: sailing hazards for the Jade Sea zones and the Heron Passage (closed until Kingdom 9).
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as G from '../js/state.js';
const rd = f => JSON.parse(fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8'));
G.setData(Object.fromEntries(fs.readdirSync(new URL('../data/', import.meta.url)).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5)).map(f => [f === 'businesses' ? 'biz' : f, rd('data/' + f + '.json')])));
globalThis.localStorage = { setItem() {}, getItem() { return null; } };
const fresh = () => { G.setState(G.newState('T', 'H', { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] })); G.S.followers.cap = 6; return G.S; };
const D = G.D;
const W = D.world, N0 = W.north.rows.length, tile = (x, y) => (y < 0 ? W.north.rows[y + N0] : W.rows[y])[x];
fresh();
const Z = D.seazones.zones, jade = Z.filter(z => z.id.startsWith('sz_jade_')); assert.ok(jade.length >= 7);
for (const z of jade) assert.ok(z.hazards?.length, z.id + ' has a hazard'); for (const z of jade) for (const h of z.hazards) { assert.ok(['current', 'fog', 'squall', 'scrape'].includes(h.kind), h.kind); assert.ok(h.text && !/\u2014/.test(h.text)); if (h.kind === 'current') assert.ok(h.px > 0 && h.px <= 20, 'gentle current'); if (h.kind === 'squall' || h.kind === 'scrape') assert.ok(h.every[0] >= 40 && h.dmg >= 1 && h.dmg <= 4, 'rare and small'); if (h.kind === 'fog') assert.ok(h.slow >= 0.75 && h.hours); }
// the three named seas all bite in their own way
for (const id of ['sz_jade_gate', 'sz_jade_reef', 'sz_jade_deep']) assert.ok(Z.find(z => z.id === id).hazards.length >= 1, id);
// damage is softened by the boat and your gear, and is never zero
assert.equal(G.seaHazardDamage(4, 0, 0), 4); assert.equal(G.seaHazardDamage(4, 0.5, 0), 2); assert.equal(G.seaHazardDamage(1, 0.9, 80), 1); assert.ok(G.seaHazardDamage(4, 0.3, 20) < 4);
assert.equal(G.hazardLive({ hours: [19, 6] }, 23), true); assert.equal(G.hazardLive({ hours: [19, 6] }, 12), false); assert.equal(G.hazardLive({}, 12), true);
assert.match(G.seaHazardNames(Z.find(z => z.id === 'sz_jade_deep')), /Current.*Squalls|Squalls.*Current/);
// the Heron Passage: a lane of water joined to the Third Sea, behind a gate that stays closed
const p = Z.find(z => z.id === 'sz_jade_passage'); assert.ok(p); assert.equal(Z.indexOf(p) < Z.findIndex(z => z.id === 'sz_jade_deep'), true, 'the small rect comes first'); assert.equal(G.seaZoneAt(300, 145).id, 'sz_jade_passage'); assert.equal(G.seaZoneAt(400, 150).id, 'sz_jade_deep');
const [x0, y0, x1, y1] = p.rect; for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) assert.equal(tile(x, y), '~', `lane tile ${x},${y}`);
const seen = new Set(), q = [[x0, y0]]; seen.add(x0 + ',' + y0); while (q.length) { const [x, y] = q.pop(); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const a = x + dx, b = y + dy, k = a + ',' + b; if (!seen.has(k) && tile(a, b) === '~' && a >= 280 && a <= 460 && b >= 100 && b <= 200) { seen.add(k); q.push([a, b]); } } }
assert.ok(seen.has('420,150'), 'the lane is joined to the Third Sea');
const gt = W.gates.find(g => g.id === 'k9_passage'); assert.ok(gt && gt.flag === 'k9Open' && !G.S.flags.k9Open, 'closed gate'); assert.ok(gt.rect[0] >= x0 && gt.rect[2] <= x1 && gt.rect[1] >= y0 && gt.rect[3] <= y1, 'the gate sits across the lane'); assert.equal(tile(...gt.back), '~', 'turned back onto water');
for (const f of ['js/state.js', 'js/world.js', 'js/ui.js']) assert.ok(!/flags\.k9Open\s*=|k9Open'\]\s*=/.test(fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8')), 'nothing opens it yet: ' + f);
const w = fs.readFileSync(new URL('../js/world.js', import.meta.url), 'utf8'); assert.ok(/Math\.max\(1, S\.hp - dmg\)/.test(w), 'never lethal'); assert.ok(/this\.hazSlow \|\| 1/.test(w));
console.log('Kingdom 8 passage tests passed: hazards, passage lane, closed gate.');
