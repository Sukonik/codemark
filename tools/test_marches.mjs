// v0.12 The Gate Opens: the Marches, Fort Dunmore and crest law.
// Run: node tools/test_gloomwild.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as G from '../js/state.js';
import { SOLID } from '../js/textures.js';

const rd = f => JSON.parse(fs.readFileSync(new URL('../data/' + f + '.json', import.meta.url), 'utf8'));
G.setData(Object.fromEntries(['world', 'skills', 'items', 'crops', 'businesses', 'crest', 'quests', 'npcs', 'familiar', 'magic', 'alignment', 'controls', 'addons', 'land', 'guilds', 'weapons', 'buffs', 'enchant', 'gear', 'chests', 'followers', 'music', 'boats', 'bards', 'treasure', 'sea'].map(f => [f === 'businesses' ? 'biz' : f, rd(f)])));
globalThis.localStorage = { setItem() {}, getItem() { return null; } };
const crest = { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'star', marks: [] };
let S; const fresh = () => { G.setState(G.newState('Test', 'Hero', crest)); S = G.S; return S; };
const D = G.D, W = D.world;
assert.equal(W.height, 870); assert.ok(W.rows.every(r => r.length === W.width));
const blocked = new Set(); for (const b of W.buildings) for (let j = b.y; j < b.y + b.h; j++) for (let i = b.x; i < b.x + b.w; i++) blocked.add(i + ',' + j);
for (const [x, y] of W.fires) blocked.add(x + ',' + y);
const gate = W.gates.find(g => g.id === 'aldermark_gate'); const inGate = (x, y) => x >= gate.rect[0] && x <= gate.rect[2] && y >= gate.rect[1] && y <= gate.rect[3];
const walk = (x, y, shut) => W.rows[y]?.[x] && !SOLID.has(W.rows[y][x]) && W.rows[y][x] !== '~' && !blocked.has(x + ',' + y) && !(shut && inGate(x, y));
const flood = (start, ok) => { const seen = new Set([start.join(',')]), q = [start]; while (q.length) { const [x, y] = q.pop(); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = (x + dx) + ',' + (y + dy); if (!seen.has(k) && ok(x + dx, y + dy)) { seen.add(k); q.push([x + dx, y + dy]); } } } return seen; };
const near = (seen, x, y) => { for (let j = y - 1; j <= y + 1; j++) for (let i = x - 1; i <= x + 1; i++) if (seen.has(i + ',' + j)) return true; return false; };
const shut = flood([94, 76], (x, y) => walk(x, y, true)), open = flood([94, 76], (x, y) => walk(x, y, false));
assert.ok(near(shut, 100, 170), 'the gateway is reachable with the gate shut');
const fort = W.places.find(p => p.id === 'fort_dunmore'), marches = W.places.find(p => p.id === 'marches'); assert.ok(fort && marches && !fort.wild && !marches.wild);
assert.ok(!near(shut, 100, 200) && !near(shut, 100, 185), 'nothing south of the gate can be reached while it is shut, by any route');
assert.ok(near(open, 100, 200), 'Fort Dunmore can be reached once the gate is open');
for (const id of ['dunmore_inn', 'dunmore_forge', 'dunmore_ward']) { const b = W.buildings.find(b => b.id === id); assert.ok(b && b.door[1] >= fort.rect[1] && b.door[1] <= fort.rect[3]); assert.ok(near(open, b.door[0], b.door[1]), id + ' door reachable'); }
assert.ok(D.biz.shops.dunmore_inn.rooms.length === 3 && D.biz.shops.dunmore_forge.forge);
assert.ok(W.spawns.filter(s => !s.sea && s.rect[0] >= marches.rect[0] && s.rect[0] <= marches.rect[2] + 40 && s.rect[1] >= marches.rect[1] && s.rect[1] <= marches.rect[3]).every(s => s.enemy === 'slime'), 'only weak slimes in the Marches');
// ---- crest law: the stages walk Voss, Naomi, Voss ----
const npc = id => D.npcs.npcs.find(n => n.id === id);
fresh(); const voss = npc('voss'), naomi = npc('naomi');
assert.equal(naomi.proposed, undefined, 'Naomi is a registry person');
assert.equal(G.npcStage(naomi), undefined, 'Naomi waits until the Captain sends you');
let st = G.npcStage(voss); assert.deepEqual(st.set, ['crestAsked']); G.applyStage(st); assert.equal(G.S.flags.crestAsked, true);
assert.equal(G.npcStage(voss).set, undefined, 'a reminder, not a repeat');
st = G.npcStage(naomi); assert.deepEqual(st.set, ['crestFiled']); G.applyStage(st);
st = G.npcStage(voss); const g0 = G.S.gold; assert.deepEqual(st.set, ['aldermarkOpen']); G.applyStage(st); assert.equal(G.S.gold, g0 + 25); assert.equal(G.S.flags.aldermarkOpen, true);
assert.equal(G.npcStage(voss).set, undefined); const g1 = G.S.gold; G.applyStage(G.npcStage(voss)); assert.equal(G.S.gold, g1, 'the purse is paid once');
// ---- people and text ----
for (const id of ['isaura', 'odo', 'ysolde']) { const n = npc(id); assert.ok(n && n.proposed && n.where === 'Fort Dunmore', id + ' proposed'); assert.ok(near(open, n.x, n.y), id + ' reachable'); }
for (const id of ['dorian', 'nessa', 'naomi']) { const n = npc(id); assert.ok(n && !n.proposed); assert.ok(near(open, n.x, n.y) || id === 'naomi'); }
const texts = [...D.npcs.npcs.flatMap(n => [...(n.lines || []), ...(n.stages || []).flatMap(s => [...s.lines.map(l => Array.isArray(l) ? l[1] : l), s.toast || '', s.log || ''])]), ...W.buildings.flatMap(b => [...(b.lines || []), ...(b.openLines || [])]), gate.msg];
for (const t of texts) assert.doesNotMatch(t, /[\u2013\u2014]/, t);
assert.match(W.buildings.find(b => b.id === 'aldermark_gate').openLines.join(' '), /open/);
// ---- no new save field: an old fixture just has no flags set ----
const old = JSON.parse(fs.readFileSync(new URL('./saves/era12-v0113-studio.json', import.meta.url), 'utf8')); G.setState(G.fromPacket(old)); assert.ok(!G.S.flags.aldermarkOpen);
console.log('Marches tests passed: the gate holds until crest law is done, then Fort Dunmore opens, with its inn, forge and people.');
