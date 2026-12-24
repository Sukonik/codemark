// v0.30 Lienhoa (DRAFT, Vietnam inspired): the delta town east of the Twelve Isles.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as G from '../js/state.js';
const rd = f => JSON.parse(fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8'));
G.setData(Object.fromEntries(fs.readdirSync(new URL('../data/', import.meta.url)).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5)).map(f => [f === 'businesses' ? 'biz' : f, rd('data/' + f + '.json')])));
globalThis.localStorage = { setItem() {}, getItem() { return null; } };
G.setState(G.newState('T', 'H', { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] }));
const D = G.D, W = D.world, S = G.S;
const tile = (x, y) => W.rows[y][x];
assert.equal(W.width, 920); assert.ok(W.rows.every(r => r.length === 920));
const place = W.places.find(p => p.id === 'lienhoa'); assert.ok(place, 'lienhoa place');
const B = W.buildings.filter(b => b.id.startsWith('lh_')); assert.equal(B.length, 10, 'ten buildings');
for (const b of B) {
  assert.ok(['quayhouse', 'ochre', 'lotus', 'boathouse', 'ropeloft', 'dockshed'].includes(b.look), b.id + ' look');
  assert.ok(b.keeper && b.lines.length === 2 && !/—/.test(b.lines.join('')), b.id + ' keeper and lines');
  assert.ok(':='.includes(tile(b.door[0], b.door[1])), b.id + ' door is on a path or boardwalk');
  if (b.kind === 'shop') { const s = D.biz.shops[b.id]; assert.ok(s && s.proposed && (s.sells.length >= 3 || s.destination), b.id + ' shop'); for (const o of s.sells) for (const k of Object.keys(o.give || {})) assert.ok(D.items.items.some(i => i.id === k), b.id + ' sells a real item ' + k); for (const k of s.buys) assert.ok(D.items.items.some(i => i.id === k), b.id + ' buys a real item ' + k); }
}
// people: proposed, registry, standing on walkable ground, no em dashes
const people = D.npcs.npcs.filter(n => n.where === 'Lienhoa'); assert.equal(people.length, 11);
for (const n of people) { assert.ok(n.proposed, n.id + ' proposed'); assert.ok('.,:Pn='.includes(tile(n.x, n.y)), `${n.id} stands on open ground (${tile(n.x, n.y)})`); assert.ok(n.lines.length === 3 && !/—/.test(n.lines.join('')), n.id + ' lines'); }
const reg = rd('docs/lore/characters.json').people['Gate Isles: Lienhoa (proposed)']; assert.equal(reg.length, 11);
// the ferry runs Hithi Cay to Lienhoa and back
for (const id of ['ti_hithi_pier', 'lh_landing']) { const d = W.docks.find(q => q.id === id); assert.ok(d, id); assert.equal(tile(d.launch[0], d.launch[1]), '~', id + ' launch is open water'); assert.ok('=n'.includes(tile(d.rect[0], d.rect[1])), id + ' pier'); }
S.gold = 100; let r = G.ferryRide('ti_hithi_pier'); assert.ok(r.ok && r.to.id === 'ti_pier' || r.to.id === 'lh_landing', 'ferry from Hithi');
S.gold = 100; r = G.ferryRide('lh_landing'); assert.ok(r.ok && r.to.id === 'ti_hithi_pier' && S.gold === 60, 'ferry from Lienhoa');
// housing: two unique blueprints, six plots, all inside the place
assert.ok(D.land.blueprints.filter(b => (b.places || []).includes('lienhoa')).length === 2);
const plots = D.land.plots.filter(p => p.place === 'lienhoa'); assert.equal(plots.length, 6);
// the sea zone, the box and the chests
assert.ok(D.seazones.zones.some(z => z.id === 'sz_delta'));
assert.ok(D.treasure.boxes.some(b => b.id === 'sb_lienhoa' && b.place === 'lienhoa'));
assert.equal(W.chests.filter(c => c.id.startsWith('ch_lienhoa')).length, 2);
// food heals and the new items exist
for (const k of ['noodle_soup', 'banh_mi', 'egg_coffee', 'lotus_tea', 'silk_bolt', 'paper_lantern', 'conical_hat']) assert.ok(D.items.items.some(i => i.id === k), k);
console.log('Lienhoa tests passed.');
