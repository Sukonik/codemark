// v0.12.1 Crest Law and the Alder Archive.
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
// ---- the map: the Archive can be reached once the gate is open, and is a real hall ----
const blocked = new Set(); for (const b of W.buildings) for (let j = b.y; j < b.y + b.h; j++) for (let i = b.x; i < b.x + b.w; i++) blocked.add(i + ',' + j);
const walk = (x, y) => W.rows[y]?.[x] && !SOLID.has(W.rows[y][x]) && W.rows[y][x] !== '~' && !blocked.has(x + ',' + y);
const flood = (start, ok) => { const seen = new Set([start.join(',')]), q = [start]; while (q.length) { const [x, y] = q.pop(); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = (x + dx) + ',' + (y + dy); if (!seen.has(k) && ok(x + dx, y + dy)) { seen.add(k); q.push([x + dx, y + dy]); } } } return seen; };
const near = (seen, x, y) => { for (let j = y - 1; j <= y + 1; j++) for (let i = x - 1; i <= x + 1; i++) if (seen.has(i + ',' + j)) return true; return false; };
const open = flood([94, 76], walk); const ar = W.buildings.find(b => b.id === 'alder_archive');
assert.ok(ar && ar.kind === 'hall' && near(open, ar.door[0], ar.door[1]), 'the Archive door is reachable');
assert.ok(W.places.some(p => p.id === 'alder_archive' && !p.wild));
for (const id of ['benedict', 'imogen', 'bryony']) { const n = npc(id); assert.ok(n && !n.proposed && n.where === 'The Alder Archive' && near(open, n.x, n.y), id); }
// ---- standing starts at zero in old saves ----
fresh(); assert.equal(G.S.kingdom.standing, 0); assert.equal(G.standingTitle(), 'Stranger to Aldermark');
const old = JSON.parse(fs.readFileSync(new URL('./saves/era13-v012-gate.json', import.meta.url), 'utf8')); G.setState(G.fromPacket(old)); assert.equal(G.S.kingdom.standing, 0, 'the v0.12 fixture gains standing'); assert.equal(G.S.flags.aldermarkOpen, true);
// ---- the whole Archive chain, in order, each step once ----
G.S.gold = 0; G.S.inv = {};
assert.equal(G.npcStage(npc('nessa')), undefined, 'the letter waits for the Archive reading');
let st = G.npcStage(npc('benedict')); assert.ok(st.history); const lines = G.stageLines(st); assert.ok(lines.length >= 5 && lines.some(l => l.includes(G.S.house)), 'the reading includes your crest history'); G.applyStage(st);
assert.equal(G.S.gold, 20); assert.equal(G.standing(), 5); assert.equal(G.standingTitle(), 'On the rolls');
assert.notEqual(G.npcStage(npc('benedict')).set, ['archiveRead'], 'no second reading reward');
st = G.npcStage(npc('nessa')); assert.deepEqual(st.set, ['letterTaken']); G.applyStage(st);
assert.equal(G.npcStage(npc('imogen')).set[0], 'letterDelivered'); G.applyStage(G.npcStage(npc('imogen'))); assert.equal(G.standing(), 10); assert.equal(G.S.gold, 45);
assert.equal(G.npcStage(npc('imogen')).set, undefined);
G.applyStage(G.npcStage(npc('dorian'))); assert.equal(G.S.flags.storyAsked, true);
assert.equal(G.npcStage(npc('bryony')).set, undefined, 'no tea, no story'); assert.equal(G.S.flags.storyTold, undefined);
G.give('honey_tea', 1); st = G.npcStage(npc('bryony')); assert.deepEqual(st.set, ['storyTold']); G.applyStage(st); assert.equal(G.S.inv.honey_tea || 0, 0, 'the tea is spent'); assert.equal(G.S.flags.storyTold, true);
assert.equal(G.S.deeds.includes('archive_friend'), false);
st = G.npcStage(npc('benedict')); assert.deepEqual(st.set, ['archiveDone']); G.applyStage(st); assert.equal(G.standing(), 20); assert.equal(G.S.gold, 85); assert.equal(G.standingTitle(), 'Trusted by Ashcombe');
assert.ok(G.S.deeds.includes('archive_friend'), 'the crest deed arrives at 20 standing');
st = G.npcStage(npc('benedict')); assert.ok(st.history && !st.set, 'afterwards the Archive just reads the history again');
const g = G.S.gold; G.applyStage(st); assert.equal(G.S.gold, g);
// ---- every crest has a history ----
for (const c of D.crest.charges) assert.ok(D.archive.charges[c.id], c.id + ' has a history');
for (const d of D.crest.divisions) assert.ok(D.archive.divisions[d], d + ' has a line');
const txt = [...Object.values(D.archive.charges), ...Object.values(D.archive.divisions), D.archive.intro, D.archive.closing, ...D.npcs.npcs.flatMap(n => [...(n.lines || []), ...(n.stages || []).flatMap(s => [...s.lines.map(l => Array.isArray(l) ? l[1] : l), s.toast || '', s.log || ''])]), ...W.buildings.flatMap(b => b.lines || [])];
for (const t of txt) assert.doesNotMatch(t, /[\u2013\u2014]/, t);
console.log('Archive tests passed: the crest histories, the letter and story chain, standing and old saves.');
