// v0.38.32 Nanhai Island: the gateway town of Kingdom 8. Districts, a harbor, six proposed people, and the Bank Manager who notices the Banknote Stack.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as G from '../js/state.js';
const rd = f => JSON.parse(fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8'));
const W = rd('data/world.json'), NJ = rd('data/npcs.json'), N0 = W.north.rows.length, rows = [...W.north.rows, ...W.rows], t = (x, y) => rows[y + N0]?.[x];
const place = W.places.find(p => p.id === 'nanhai'); assert.ok(place);
const bs = W.buildings.filter(b => b.id.startsWith('nh_')); assert.equal(bs.length, 12);
for (const need of ['Harbor Office', 'Grand Marketplace', 'Exchange Bank', 'Tea Gardens', 'Botanical', 'Maritime Guild', 'Mountain Temple', 'Spa', 'Sand Garden', 'Residential']) assert.ok(bs.some(b => b.name.includes(need)), need);
// everything is reachable on foot from the harbor pier
const dock = W.docks.find(d => d.id === 'nanhai_harbor'); assert.ok(dock); const start = [dock.rect[0] + 1, dock.rect[1]]; assert.equal(t(...start), '=');
const seen = new Set([start.join(',')]), q = [start]; while (q.length) { const [x, y] = q.pop(); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, ny = y + dy, k = nx + ',' + ny; if (!seen.has(k) && '.:Pn='.includes(t(nx, ny) || '#')) { seen.add(k); q.push([nx, ny]); } } }
for (const b of bs) { assert.ok(seen.has(b.door.join(',')), b.id + ' door is reachable'); assert.ok(b.kind === 'hall' || b.destination, b.id + ' hall or destination'); for (const l of b.lines) assert.ok(!/—/.test(l), b.id); }
for (const c of W.chests.filter(c => c.id.startsWith('ch_nanhai_'))) assert.ok(seen.has(c.x + ',' + c.y) || [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => seen.has((c.x + dx) + ',' + (c.y + dy))), 'chest reachable');
// people
const people = NJ.npcs.filter(n => n.where === 'Nanhai Island'); assert.equal(people.length, 6);
for (const n of people) { assert.ok(n.proposed && n.lines.length === 3 && !/—/.test(n.lines.join('')), n.id); assert.ok('.n'.includes(t(n.x, n.y)), n.id + ' on open ground'); assert.ok(seen.has(n.x + ',' + n.y), n.id + ' reachable'); }
assert.equal(rd('docs/lore/characters.json').people['Kingdom 8: Nanhai (proposed)'].length, 6);
// the Bank Manager recognizes the papers from the Unclaimed Fortune
G.setData({ ...Object.fromEntries(['world', 'skills', 'items', 'crops', 'businesses', 'crest', 'quests', 'npcs', 'familiar', 'magic', 'alignment', 'controls', 'addons', 'land', 'guilds', 'weapons', 'buffs', 'enchant', 'gear', 'chests', 'followers', 'music', 'boats', 'bards', 'treasure', 'sea'].map(f => [f === 'businesses' ? 'biz' : f, rd('data/' + f + '.json')])) });
globalThis.localStorage = { setItem() {}, getItem() { return null; } };
G.setState(G.newState('T', 'H', { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] })); const lian = G.D.npcs.npcs.find(n => n.id === 'lian_quill');
assert.ok(!G.npcStage(lian), 'nothing to see without the papers'); G.S.inv.banknote_stack = 1; G.S.inv.bank_deed = 1; const st = G.npcStage(lian); assert.ok(st && st.set.includes('nanhaiBankSeen')); G.applyStage(st, lian); assert.ok(G.S.flags.nanhaiBankSeen && !G.npcStage(lian), 'she says it once');
console.log('Nanhai tests passed.');
