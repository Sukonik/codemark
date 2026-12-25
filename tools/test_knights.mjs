// v0.12.3 Knights and PaperCraft People: the knighthood chain and Sprite Studio v6 people.
// Run: node tools/test_gloomwild.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as G from '../js/state.js';
import { SOLID } from '../js/textures.js';

const rd = f => JSON.parse(fs.readFileSync(new URL('../data/' + f + '.json', import.meta.url), 'utf8'));
G.setData(Object.fromEntries(['world', 'skills', 'items', 'crops', 'businesses', 'crest', 'quests', 'npcs', 'familiar', 'magic', 'alignment', 'controls', 'addons', 'land', 'guilds', 'weapons', 'buffs', 'archive', 'sprites', 'enchant', 'gear', 'chests', 'followers', 'music', 'boats', 'bards', 'treasure', 'sea'].map(f => [f === 'businesses' ? 'biz' : f, rd(f)])));
globalThis.localStorage = { setItem() {}, getItem() { return null; } };
const crest = { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'star', marks: [] };
let S; const fresh = () => { G.setState(G.newState('Test', 'Hero', crest)); S = G.S; return S; };
import { normalizeRecipe, isHuman } from '../sprite-studio/versions/v6/engine.js';
const D = G.D, W = D.world, npc = id => D.npcs.npcs.find(n => n.id === id);
// ---- every person has a v6 recipe, with a clear gender ----
const P = D.sprites.people; assert.equal(Object.keys(P).length, D.npcs.npcs.filter(n => !n.dragon).length, 'a recipe for every person (Bryn the dragon has his own picture)'); assert.ok(D.sprites.size >= 36 && D.sprites.size <= 64 && D.sprites.px >= 64);
for (const n of D.npcs.npcs.filter(n => !n.dragon)) { const r = P[n.id]; assert.ok(r, n.id + ' has a v6 recipe'); const x = normalizeRecipe(r); assert.ok(isHuman(x) && x.preset.animation_frames.idle >= 1 && x.version === 6, n.id);
  assert.ok(['male', 'female'].includes(r.gender), n.id + ' reads as male or female'); assert.equal(r.name, n.name);
  if (r.gender === 'male') { assert.ok((n.id === 'george_dachamp' || !['long', 'ponytail', 'braid'].includes(r.hairstyle)) && r.face !== 'soft', n.id + ' masculine'); }
  else { assert.ok(!['buzz', 'spiky', 'swept'].includes(r.hairstyle) && (r.body !== 'broad' || ['gina_castellan', 'becky_soma'].includes(n.id)) && r.body !== 'hunched', n.id + ' feminine'); } }
assert.ok(Object.values(P).filter(r => r.gender === 'male').length >= 20 && Object.values(P).filter(r => r.gender === 'female').length >= 20, 'both genders are well covered');
assert.equal(new Set(Object.values(P).map(r => r.seed)).size, Object.keys(P).length, 'every person has their own seed');
// ---- the map ----
const blocked = new Set(); for (const b of W.buildings) for (let j = b.y; j < b.y + b.h; j++) for (let i = b.x; i < b.x + b.w; i++) blocked.add(i + ',' + j);
for (const [x, y] of W.fires) blocked.add(x + ',' + y);
const walk = (x, y) => W.rows[y]?.[x] && !SOLID.has(W.rows[y][x]) && W.rows[y][x] !== '~' && !blocked.has(x + ',' + y);
const flood = (start, ok) => { const seen = new Set([start.join(',')]), q = [start]; while (q.length) { const [x, y] = q.pop(); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = (x + dx) + ',' + (y + dy); if (!seen.has(k) && ok(x + dx, y + dy)) { seen.add(k); q.push([x + dx, y + dy]); } } } return seen; };
const near = (seen, x, y) => { for (let j = y - 1; j <= y + 1; j++) for (let i = x - 1; i <= x + 1; i++) if (seen.has(i + ',' + j)) return true; return false; };
const gate = W.gates[0]; const open = flood([94, 76], (x, y) => walk(x, y));
for (const id of ['oath_hall', 'silver_edge']) { const b = W.buildings.find(b => b.id === id); assert.ok(b && (b.kind === 'hall' || b.guild === 'silveredge') && near(open, b.door[0], b.door[1]), id); }
for (const id of ['galen', 'rosalind', 'ansel', 'valeria', 'odette']) { const n = npc(id); assert.ok(n && !n.proposed && n.where === 'Kingsreach' && near(open, n.x, n.y), id); }
// ---- the knighthood chain, in order ----
fresh(); G.S.kingdom.standing = 25; G.S.flags.kingMet = true; G.S.gold = 0;
const galen = npc('galen'), ros = npc('rosalind'), ans = npc('ansel'), odette = npc('odette'), king = npc('aldric');
G.S.kingdom.standing = 10; assert.equal(G.npcStage(galen).set, undefined, 'the Order trains only the trusted'); G.S.kingdom.standing = 20;
G.applyStage(G.npcStage(galen)); assert.equal(G.S.flags.oathAsked, true);
assert.equal(G.npcStage(ros).set, undefined, 'the drill needs fifteen foes'); G.S.stats.kills = { slime: 15 }; assert.equal(G.totalKills(), 15);
assert.deepEqual(G.npcStage(ros).set, ['drillDone']); G.applyStage(G.npcStage(ros));
assert.equal(G.npcStage(odette).set, undefined, 'the duel needs melee 3'); G.S.skills.melee = 1e6; assert.ok(G.skillLevel('melee') >= 3);
assert.deepEqual(G.npcStage(odette).set, ['duelDone']); G.applyStage(G.npcStage(odette));
assert.notEqual(G.npcStage(king).set?.[0], 'knighted', 'not before the ward');
assert.deepEqual(G.npcStage(ans).set, ['oathWarded']); G.applyStage(G.npcStage(ans));
const st = G.npcStage(king); assert.deepEqual(st.set, ['knighted']); const gold0 = G.S.gold; G.applyStage(st);
assert.equal(G.S.gold, gold0 + 100); assert.ok(G.S.weapons?.owned?.includes?.('oathkeeper_blade') || JSON.stringify(G.S).includes('oathkeeper_blade'), 'the blade is given');
assert.equal(G.standingTitle(), 'Knight of the Oath'); assert.ok(G.S.deeds.includes('knighted'));
const again = G.npcStage(king); assert.ok(!again.set, 'knighted once'); const g2 = G.S.gold; G.applyStage(again); assert.equal(G.S.gold, g2);
// ---- the oath ward cuts damage ----
const wp = D.weapons.weapons.find(w => w.id === 'oathkeeper_blade'); assert.ok(wp.unique && wp.buff === 'oathWard' && D.buffs.kinds.oathWard);
G.S.weapon = 'oathkeeper_blade'; const f = G.damageTakenFactor(); assert.ok(f < 1, 'the ward reduces damage: ' + f);
assert.ok(D.crest.box.awards.some(a => a.id === 'deed:knighted' && a.category === 'royal'));
// ---- old saves ----
for (const f of ['era12-v0113-studio.json', 'era13-v012-gate.json']) { G.setState(G.fromPacket(JSON.parse(fs.readFileSync(new URL('./saves/' + f, import.meta.url), 'utf8')))); assert.ok(!G.S.flags.knighted); }
// ---- text ----
const txt = [...D.npcs.npcs.flatMap(n => [...(n.lines || []), ...(n.stages || []).flatMap(s => [...s.lines.map(l => Array.isArray(l) ? l[1] : l), s.toast || '', s.log || ''])]), ...W.buildings.flatMap(b => b.lines || [])];
for (const t of txt) assert.doesNotMatch(t, /[\u2013\u2014]/, t);
console.log('Knights and PaperCraft tests passed: 63 people on v6, clear genders, and the knighthood chain.');
