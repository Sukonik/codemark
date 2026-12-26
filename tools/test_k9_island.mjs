// v0.45.3 Kingdom 9: the Island of Platinum, the Shared Sea, and the Across the Shared Sea access quest.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as G from '../js/state.js';
const rd = f => JSON.parse(fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8'));
G.setData(Object.fromEntries(fs.readdirSync(new URL('../data/', import.meta.url)).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5)).map(f => [f === 'businesses' ? 'biz' : f, rd('data/' + f + '.json')])));
globalThis.localStorage = { setItem() {}, getItem() { return null; } };
const fresh = () => { G.setState(G.newState('T', 'H', { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] })); G.S.followers.cap = 6; return G.S; };
const D = G.D;
fresh(); const W = D.world, N0 = W.north.rows.length, tile = (x, y) => (y < 0 ? W.north.rows[y + N0] : W.rows[y])[x];
const SOLID = new Set(['κ', '^', '~', 'T', 'R', 'Q', 'H', 'J', 'V', 'A', 'Y', 'G', 'K', 'b']); const treeCh = ch => !!W.treeChars[ch], walk = (x, y) => { const c = tile(x, y); return c !== undefined && !SOLID.has(c) && !treeCh(c); };
// the sea and the island
for (const id of ['platinum', 'platinum_harbor', 'pt_highlands', 'pt_central', 'pt_emerald', 'pt_plains', 'pt_moonwater', 'pt_orchid']) assert.ok(W.places.find(p => p.id === id), id);
const isl = W.places.find(p => p.id === 'platinum').rect; for (const id of ['platinum_harbor', 'pt_highlands', 'pt_central', 'pt_emerald', 'pt_plains', 'pt_moonwater', 'pt_orchid']) { const r = W.places.find(p => p.id === id).rect; assert.ok(r[0] >= isl[0] - 2 && r[2] <= isl[2] + 2 && r[1] >= isl[1] && r[3] <= isl[3] + 2, id + ' inside the island'); }
assert.equal(W.places.filter(p => ['platinum_harbor', 'pt_highlands', 'pt_central', 'pt_emerald', 'pt_plains', 'pt_moonwater', 'pt_orchid'].includes(p.id)).length, 7, 'seven districts');
let landTiles = 0, treeTiles = 0; for (let y = isl[1]; y <= isl[3]; y++) for (let x = isl[0]; x <= isl[2]; x++) { const c = tile(x, y); if (c !== '~' && c !== 'H') landTiles++; if (treeCh(c)) treeTiles++; } assert.ok(landTiles > 4000, 'a proper island: ' + landTiles + ' tiles'); assert.ok(treeTiles > 300, 'orchards, tea and forest');
for (const ch of ['σ', 'μ', 'π', 'Z', 'a', 'g', 'φ', 'ψ']) { let n = 0; for (let y = isl[1]; y <= isl[3]; y++) for (let x = isl[0]; x <= isl[2]; x++) if (tile(x, y) === ch) n++; assert.ok(n > 0, 'plants: ' + ch); }
// buildings, doors, people
const pts = W.buildings.filter(b => b.id.startsWith('pt_') && !b.id.startsWith('pt_manor_')); assert.equal(pts.length, 5); for (const b of pts) { assert.ok(walk(...b.door), b.id + ' door is walkable'); for (let y = b.y; y < b.y + b.h; y++) for (let x = b.x; x < b.x + b.w; x++) assert.notEqual(tile(x, y), '~', b.id + ' on dry land'); }
for (const id of ['ning_marlowe', 'wen_halloran', 'suyin_plumlane', 'orla_sterling']) { const n = D.npcs.npcs.find(q => q.id === id); assert.ok(n && n.proposed && D.sprites.people[id], id); assert.ok(walk(n.x, n.y), id + ' stands on ground'); assert.ok(D.sprites.people[id].gender === 'female' || id === 'wen_halloran'); }
// everything on the island is reachable on foot from the pier
const seen = new Set(), q = [[271, 141]]; seen.add('271,141'); while (q.length) { const [x, y] = q.pop(); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const a = x + dx, b = y + dy, k = a + ',' + b; if (!seen.has(k) && a >= 204 && a <= 282 && b >= 117 && b <= 252 && (walk(a, b) || tile(a, b) === '=')) { seen.add(k); q.push([a, b]); } } }
for (const b of pts) assert.ok(seen.has(b.door.join(',')), b.id + ' reachable from the pier'); for (const id of ['pt_highlands', 'pt_central', 'pt_emerald', 'pt_plains', 'pt_moonwater', 'pt_orchid']) { const r = W.places.find(p => p.id === id).rect; let any = false; for (let y = r[1]; y <= r[3] && !any; y++) for (let x = r[0]; x <= r[2]; x++) if (seen.has(x + ',' + y)) { any = true; break; } assert.ok(any, id + ' reachable on foot'); }
assert.ok(seen.size > 3500, 'most of the island is walkable: ' + seen.size);
// the pier and the sea lane
const dk = W.docks.find(d => d.id === 'platinum_pier'); assert.equal(tile(...dk.launch), '~'); for (let x = dk.rect[0]; x <= dk.rect[2]; x++) assert.equal(tile(x, dk.rect[1]), '=');
const gate = W.gates.find(g => g.id === 'k9_passage'); const water = (x, y) => tile(x, y) === '~' && !(x >= gate.rect[0] && x <= gate.rect[2] && y >= gate.rect[1] && y <= gate.rect[3]);
const bfs = (from, to, ok) => { const s = new Set([from.join(',')]), st = [from]; while (st.length) { const [x, y] = st.pop(); if (x === to[0] && y === to[1]) return true; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const a = x + dx, b = y + dy, k = a + ',' + b; if (!s.has(k) && a >= 190 && a <= 460 && b >= 100 && b <= 270 && ok(a, b)) { s.add(k); st.push([a, b]); } } } return false; };
assert.equal(bfs(dk.launch, [330, 140], water), false, 'closed gate: no way through by sea'); assert.equal(bfs(dk.launch, [330, 140], (x, y) => tile(x, y) === '~'), true, 'open gate: the Shared Sea joins the Jade Sea'); assert.equal(bfs([330, 140], [310, 145], (x, y) => tile(x, y) === '~'), true);
const sz = D.seazones.zones.find(z => z.id === 'sz_shared_sea'); assert.ok(sz && G.seaZoneAt(250, 120).id === 'sz_shared_sea');
// access: two rumors, then Bo's charter opens the gate
const qs = D.quests.quests.find(x => x.id === 'across_shared_sea'); assert.ok(qs && qs.giver === 'bo_vesper'); assert.deepEqual(qs.appearsWhen, [{ type: 'discovered', id: 'nanhai' }]); assert.equal(qs.reward.flags.k9Open, true); assert.equal(qs.reward.give.heron_charter, 1);
const stageSets = f => D.npcs.npcs.flatMap(n => (n.stages || []).filter(s => (s.set || []).includes(f)).map(s => n.id)); assert.deepEqual(stageSets('k9RumorA'), ['oro_haji']); assert.deepEqual(stageSets('k9RumorB'), ['lian_quill']); assert.equal(D.npcs.npcs.find(n => n.id === 'bo_vesper').quest, 'across_shared_sea');
assert.ok(G.item('heron_charter').quest); assert.ok(!G.S.flags.k9Open, 'closed until you finish the quest');
for (const f of ['js/state.js', 'js/world.js', 'js/ui.js']) assert.ok(!/flags\.k9Open\s*=(?!=)/.test(fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8')), 'only the quest opens it');
assert.ok(!/\u2014/.test(JSON.stringify([qs, D.npcs.npcs.filter(n => ['ning_marlowe', 'wen_halloran', 'suyin_plumlane', 'orla_sterling'].includes(n.id))])));
console.log('Kingdom 9 island tests passed: sea, island, districts, harbor, access quest.');
