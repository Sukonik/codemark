// v0.47.2 The Grand Transporter: Kingdoms 8, 9 and 10 destinations, physical discovery first, old destinations kept, K10 inns reachable on foot.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as G from '../js/state.js';
const rd = f => JSON.parse(fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8'));
const names = fs.readdirSync(new URL('../data/', import.meta.url)).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5));
G.setData(Object.fromEntries(names.map(f => [f === 'businesses' ? 'biz' : f, rd('data/' + f + '.json')])));
const D = G.D, T = D.transporter, W = D.world;
const old = rd('data/transporter.json'); assert.ok(['frontier', 'k1', 'k2', 'k3', 'k4', 'k5', 'k6', 'k7'].every(id => T.regions.find(r => r.id === id)), 'earlier kingdoms are kept');
const k = id => T.regions.find(r => r.id === id); for (const id of ['k8', 'k9', 'k10']) assert.ok(k(id) && k(id).inns.length >= 8, id + ' has destinations');
const places = new Set(W.places.map(p => p.id)); let inns = 0, harbors = 0;
for (const r of T.regions.filter(r => ['k8', 'k9', 'k10'].includes(r.id))) for (const i of r.inns) {
  assert.ok(places.has(i.place), `${i.shop}: place ${i.place} exists`); assert.ok(i.group, i.shop + ' has a region group');
  if (i.dock) { harbors++; const d = W.docks.find(x => x.id === i.dock); assert.ok(d && i.shop === 'dock:' + i.dock, i.dock); assert.ok('=P:'.includes(W.rows[d.rect[1]][d.rect[0] + 1]), i.dock + ' arrival is a deck tile'); }
  else { inns++; const b = W.buildings.find(x => x.id === i.shop); assert.ok(b, i.shop); assert.ok(':n.,P='.includes(W.rows[b.door[1] + 1][b.door[0]]), i.shop + ' arrival tile ' + W.rows[b.door[1] + 1][b.door[0]]); }
}
assert.ok(inns >= 16 && harbors >= 12, `${inns} inns, ${harbors} harbors`);
for (const id of ['jade_coast_inn', 'silver_anchor_inn', 'melos_harbor_inn', 'zc_inn', 'fc_inn']) assert.ok(T.regions.some(r => r.inns.some(i => i.shop === id)), id);
// the rules: nothing before you have discovered the place and reached the kingdom; then it works; harbors arrive on the deck
G.setState(G.newState('T', 'H', { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] })); const S = G.S; S.inv.inn_transporter = 1;
assert.match(G.transporterWhy('mk_inn'), /not reached Kingdom 10|No such inn/); const list0 = G.transporterList(); assert.ok(!list0.find(r => r.id === 'k10'), 'Kingdom 10 stays hidden until reached');
S.discovered.push('greenford'); assert.ok(G.transporterList().find(r => r.id === 'k10').reached, 'arriving anywhere in Kingdom 10 counts');
assert.match(G.transporterWhy('mk_inn'), /not visited Markmel/, 'a place you have not walked to is not a destination'); const mk = G.transporterList().find(r => r.id === 'k10').inns.find(i => i.shop === 'mk_inn'); assert.ok(mk.dist > 0 && mk.dir, 'it shows how far and which way');
assert.equal(G.transporterWhy('gf_inn'), ''); S.discovered.push('central_territories'); assert.equal(G.transporterWhy('dock:greenford_landing'), '');
const go = G.transporterGo('dock:greenford_landing'); assert.ok(go.ok && go.inn.name.length && /harbor|Landing/i.test(go.inn.name + ' ' + go.inn.town)); assert.equal(W.rows[go.inn.door[1] + 1][go.inn.door[0]], '=', 'harbor arrival is on the deck');
S.discovered.push('nanhai'); assert.ok(G.transporterList().find(r => r.id === 'k8').inns.length >= 8, 'Kingdom 8 lists its destinations once reached');
// walking: every Kingdom 10 inn door can be reached on foot from Markmel (no artificial barrier)
const src = fs.readFileSync(new URL('../js/textures.js', import.meta.url), 'utf8'); const SOLID = new Set(JSON.parse('[' + src.match(/SOLID = new Set\(\[([^\]]*)\]\)/)[1].replace(/'/g, '"') + ']')); const TREES = new Set(W.treeChars ? Object.keys(W.treeChars) : []);
const ok = c => !SOLID.has(c) && c !== '~' && !TREES.has(c); const bl = new Set(); for (const b of W.buildings) for (let y = b.y; y < b.y + b.h; y++) for (let x = b.x; x < b.x + b.w; x++) bl.add(x + ',' + y);
const start = (b => [b.door[0], b.door[1] + 1])(W.buildings.find(x => x.id === 'mk_inn')), seen = new Set([start.join()]), q = [start];
while (q.length) { const [x, y] = q.shift(); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, ny = y + dy, key = nx + ',' + ny; if (seen.has(key) || nx < 0 || ny < 0 || ny >= W.rows.length || nx >= W.rows[0].length || bl.has(key) || !ok(W.rows[ny][nx])) continue; seen.add(key); q.push([nx, ny]); } }
for (const id of ['zc_inn', 'fc_inn', 'gf_inn', 'ab_inn', 'gw_inn', 'melos_harbor_inn']) { const b = W.buildings.find(x => x.id === id); assert.ok(seen.has(b.door[0] + ',' + (b.door[1] + 1)), id + ' is reachable on foot from Markmel'); }
console.log(`Grand Transporter tests passed: ${inns} inns and ${harbors} harbors in Kingdoms 8 to 10, discovery rules, deck arrival, K10 inns walkable from Markmel.`);
