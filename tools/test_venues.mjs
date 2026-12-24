// v0.40.9.4: destination interiors (the Inside tab) have staff with lines and a working action, and the Travel Guide lists towns you have found.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as G from '../js/state.js';
import { venueStaff } from '../js/venue.js';
const rd = f => JSON.parse(fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8'));
G.setData(Object.fromEntries(fs.readdirSync(new URL('../data/', import.meta.url)).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5)).map(f => [f === 'businesses' ? 'biz' : f, rd('data/' + f + '.json')])));
globalThis.localStorage = { setItem() {}, getItem() { return null; } };
G.setState(G.newState('T', 'H', { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] })); const S = G.S;
const V = G.D.venues, dest = G.D.world.buildings.filter(b => b.destination);
assert.ok(dest.length >= 40);
for (const t of new Set(dest.map(b => b.destination))) assert.ok(V.types[t] && V.types[t].scene && V.types[t].staff.length, 'room for ' + t);
let named = 0;
for (const b of dest) {
  const cfg = G.D.biz.shops[b.id], staff = venueStaff(b, cfg); assert.ok(staff.length >= 1 && staff.length <= 3, b.id + ' has staff');
  for (const p of staff) { assert.ok(p.name && p.role && p.lines.length >= 1, b.id + ' ' + p.name); for (const l of p.lines) assert.ok(!/—/.test(l), b.id); if (p.named) named++; }
  const act = staff.find(p => p.action); assert.ok(act, b.id + ' has someone who runs the counter'); assert.ok(act.action === 'rooms' ? !!cfg.rooms : true, b.id + ' action matches the shop');
}
assert.ok(named >= 10, 'named people work in the rooms: ' + named);
assert.ok(venueStaff(G.D.world.buildings.find(b => b.id === 'slag_tap'), G.D.biz.shops.slag_tap).some(p => p.name === 'Cora Bellweather'), 'Cora works at the Slag Tap');
// the Travel Guide
let g = G.destinationGuide(); assert.equal(g.length, dest.length); assert.ok(g.every(d => d.label && d.town !== undefined && d.services !== undefined));
const known0 = g.filter(d => d.known).length; G.noteDestination('slag_tap'); g = G.destinationGuide(); assert.ok(g.find(d => d.id === 'slag_tap').known && g.find(d => d.id === 'slag_tap').seen, 'visiting one reveals it');
S.discovered.push('yuhold'); g = G.destinationGuide(); assert.ok(g.filter(d => d.town === 'Yuhold').every(d => d.known), 'finding a town reveals its places');
console.log('Venue tests passed:', dest.length, 'destinations,', named, 'named staff.');
