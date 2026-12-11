// v0.29.2 Diver's Logbook pages and hidden boxes on the Twelve Isles.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as G from '../js/state.js';
const rd = f => JSON.parse(fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8'));
G.setData(Object.fromEntries(fs.readdirSync(new URL('../data/', import.meta.url)).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5)).map(f => [f === 'businesses' ? 'biz' : f, rd('data/' + f + '.json')])));
globalThis.localStorage = { setItem() {}, getItem() { return null; } };
G.setState(G.newState('T', 'H', { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] }));
const D = G.D, W = D.world, S = G.S;
const isles = W.places.filter(p => p.id.startsWith('ti_') && !['ti_bodu', 'ti_raa'].includes(p.id));
assert.equal(isles.length, 10);
const land = (x, y) => 'n.'.includes(W.rows[y][x]);
const inP = (p, x, y) => x >= p.rect[0] && x <= p.rect[2] && y >= p.rect[1] && y <= p.rect[3];
const notes = W.notes, boxes = D.treasure.boxes.filter(b => b.place.startsWith('ti_'));
assert.equal(notes.length, 10, 'ten pages'); assert.equal(boxes.length, 10, 'ten boxes');
const used = new Set(W.chests.map(c => c.x + ',' + c.y));
for (const p of isles) {
  const n = notes.filter(n => n.place === p.id), b = boxes.filter(b => b.place === p.id), c = W.chests.filter(c => c.id === 'ch_' + p.id);
  assert.equal(n.length, 1, p.id + ' has a page'); assert.equal(b.length, 1, p.id + ' has a box'); assert.equal(c.length, 1);
  for (const o of [n[0], b[0]]) { assert.ok(land(o.x, o.y), `${p.id} object on land`); assert.ok(inP(p, o.x, o.y), p.id + ' inside its place'); }
  assert.ok(Math.hypot(n[0].x - c[0].x, n[0].y - c[0].y) >= 2 && Math.hypot(b[0].x - c[0].x, b[0].y - c[0].y) >= 3 && Math.hypot(b[0].x - n[0].x, b[0].y - n[0].y) >= 3, p.id + ' objects spaced');
  assert.ok(b[0].rumor && b[0].reward && !/—/.test(b[0].rumor + n[0].lines.join('')), 'text clean'); assert.ok(n[0].lines.length === 2 && n[0].lines.every(l => l.length < 260));
}
assert.deepEqual(G.S.isleNotes, [], 'new save has the field');
let last;
for (const n of notes) { last = G.readNote(n.id); assert.ok(last.first); }
assert.equal(last.count, 10); assert.ok(last.reward, 'finishing pays'); assert.equal(G.S.inv.black_pearl, 1);
const g0 = G.S.gold; const again = G.readNote(notes[0].id); assert.ok(!again.first && !again.reward && G.S.gold === g0, 'paid once');
const r = G.openSecret('sb_giri'); assert.ok(r && r.label.includes('Black pearl'), 'box opens');
console.log('isle notes and hidden boxes ok');
