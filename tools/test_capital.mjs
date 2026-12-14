// v0.12.2 The Capital: Kingsreach, King Aldric and land for sale.
// Run: node tools/test_gloomwild.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as G from '../js/state.js';
import { SOLID } from '../js/textures.js';

const rd = f => JSON.parse(fs.readFileSync(new URL('../data/' + f + '.json', import.meta.url), 'utf8'));
G.setData(Object.fromEntries(['world', 'skills', 'items', 'crops', 'businesses', 'crest', 'quests', 'npcs', 'familiar', 'magic', 'alignment', 'controls', 'addons', 'land', 'guilds', 'weapons', 'buffs', 'archive', 'enchant', 'gear', 'chests', 'followers', 'music', 'boats', 'bards', 'treasure', 'sea'].map(f => [f === 'businesses' ? 'biz' : f, rd(f)])));
globalThis.localStorage = { setItem() {}, getItem() { return null; } };
const crest = { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'star', marks: [] };
let S; const fresh = () => { G.setState(G.newState('Test', 'Hero', crest)); S = G.S; return S; };
const D = G.D, W = D.world, npc = id => D.npcs.npcs.find(n => n.id === id);
assert.equal(W.height, 830); assert.ok(W.rows.every(r => r.length === W.width));
const blocked = new Set(); for (const b of W.buildings) for (let j = b.y; j < b.y + b.h; j++) for (let i = b.x; i < b.x + b.w; i++) blocked.add(i + ',' + j);
for (const [x, y] of W.fires) blocked.add(x + ',' + y);
const gate = W.gates[0]; const inGate = (x, y) => x >= gate.rect[0] && x <= gate.rect[2] && y >= gate.rect[1] && y <= gate.rect[3];
const walk = shut => (x, y) => W.rows[y]?.[x] && !SOLID.has(W.rows[y][x]) && W.rows[y][x] !== '~' && !blocked.has(x + ',' + y) && !(shut && inGate(x, y));
const flood = (start, ok) => { const seen = new Set([start.join(',')]), q = [start]; while (q.length) { const [x, y] = q.pop(); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = (x + dx) + ',' + (y + dy); if (!seen.has(k) && ok(x + dx, y + dy)) { seen.add(k); q.push([x + dx, y + dy]); } } } return seen; };
const near = (seen, x, y) => { for (let j = y - 1; j <= y + 1; j++) for (let i = x - 1; i <= x + 1; i++) if (seen.has(i + ',' + j)) return true; return false; };
const shut = flood([94, 76], walk(true)), open = flood([94, 76], walk(false));
assert.ok(!near(shut, 110, 250), 'the capital stays behind the gate'); assert.ok(near(open, 110, 250), 'the capital is reachable once the gate is open');
const cap = W.places.find(p => p.id === 'kingsreach'); assert.ok(cap && !cap.wild);
for (const id of ['kingsreach_inn', 'kingsreach_forge', 'kingsreach_market', 'valcrest_keep']) { const b = W.buildings.find(b => b.id === id); assert.ok(b, id); assert.ok(b.door[0] >= cap.rect[0] && b.door[0] <= cap.rect[2] && b.door[1] <= cap.rect[3]); assert.ok(near(open, b.door[0], b.door[1]), id + ' door reachable'); }
assert.ok(D.biz.shops.kingsreach_inn.rooms.length === 3 && D.biz.shops.kingsreach_forge.forge && D.biz.shops.kingsreach_market.sells.length);
assert.ok(!W.spawns.some(s => !G.enemyDef(s.enemy)?.desert && !G.enemyDef(s.enemy)?.sea && !G.enemyDef(s.enemy)?.reef && s.rect[3] >= cap.rect[1] && s.rect[0] < cap.rect[2] + 60), 'no monsters in or near the capital');   // the desert mobs live far south, in the Barren Reach, and sea mobs stay on water (the Yuhold sea lane is far south and east)
for (const id of ['aldric', 'elinor', 'cedric']) { const n = npc(id); assert.ok(n && !n.proposed && n.where === 'Kingsreach' && near(open, n.x, n.y), id); }
for (const id of ['rennick', 'hartley', 'corin']) { const n = npc(id); assert.ok(n && n.proposed && n.where === 'Kingsreach' && near(open, n.x, n.y), id); }
// ---- the king receives those who are known ----
fresh(); const king = npc('aldric');
assert.equal(G.npcStage(king).set, undefined, 'a stranger is told to come back'); G.S.kingdom.standing = 10;
let st = G.npcStage(king); assert.deepEqual(st.set, ['kingMet']); G.applyStage(st); assert.equal(G.standing(), 15); assert.equal(G.S.flags.kingMet, true);
assert.equal(G.npcStage(king).set, undefined); const s0 = G.standing(); G.applyStage(G.npcStage(king)); assert.equal(G.standing(), s0, 'the audience is given once');
// ---- plots need standing ----
const plots = D.land.plots.filter(p => p.place === 'kingsreach' && !p.prebuilt); assert.equal(plots.length, 4);
fresh(); G.S.gold = 5000; G.S.pos = { x: 110 * 32, y: 250 * 32 };
const pl = plots[0]; assert.match(G.plotWhy(pl), /standing/); assert.equal(G.buyPlot(pl.id), false);
G.S.kingdom.standing = 10; assert.equal(G.plotWhy(pl), ''); assert.equal(G.buyPlot(pl.id), true); assert.equal(G.S.gold, 5000 - pl.price);
const rook = plots.find(p => p.id === 'kr_rookery'); assert.match(G.plotWhy(rook), /standing/, 'the rookery needs 20'); G.S.kingdom.standing = 20; assert.equal(G.plotWhy(rook), '');
assert.match(G.plotSign(rook).join(' '), /For sale/);
// plots are on open grass inside the walls, clear of buildings, people and each other
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
for (const p of plots) { const [x, y, w, h] = p.rect; assert.ok(x > cap.rect[0] && x + w < cap.rect[2] && y > cap.rect[1] && y + h < cap.rect[3], p.id + ' inside the walls');
  for (let j = y; j < y + h + 1; j++) for (let i = x; i < x + w; i++) assert.ok(W.rows[j][i] === '.', p.id + ' on open grass');
  for (const b of W.buildings) assert.ok(!(x < b.x + b.w + 1 && x + w > b.x - 1 && y < b.y + b.h + 1 && y + h + 1 > b.y - 1), p.id + ' touches ' + b.id);
  for (const n of D.npcs.npcs) assert.ok(!(n.x >= x - 1 && n.x <= x + w && n.y >= y - 1 && n.y <= y + h + 1), p.id + ' is on ' + n.id); }
for (const a of plots) for (const b of plots) if (a.id < b.id) assert.ok(!(a.rect[0] < b.rect[0] + b.rect[2] + 1 && a.rect[0] + a.rect[2] + 1 > b.rect[0] && a.rect[1] < b.rect[1] + b.rect[3] + 2 && a.rect[1] + a.rect[3] + 2 > b.rect[1]), a.id + ' and ' + b.id + ' overlap');
// ---- text, and old saves ----
const txt = [...D.npcs.npcs.flatMap(n => [...(n.lines || []), ...(n.stages || []).flatMap(s => [...s.lines.map(l => Array.isArray(l) ? l[1] : l), s.toast || '', s.log || ''])]), ...W.buildings.flatMap(b => [...(b.lines || []), ...(b.openLines || [])]), ...plots.map(p => p.blurb + p.requires.hint)];
for (const t of txt) assert.doesNotMatch(t, /[\u2013\u2014]/, t);
const old = JSON.parse(fs.readFileSync(new URL('./saves/era13-v012-gate.json', import.meta.url), 'utf8')); G.setState(G.fromPacket(old)); assert.equal(G.S.kingdom.standing, 0); assert.ok(G.S.flags.aldermarkOpen);
console.log('Capital tests passed: Kingsreach behind the gate, the king\'s audience, and plots that need standing.');
