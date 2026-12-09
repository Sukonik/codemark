// v0.12.5 Houses, Curses and v6 Mobs: house quests, curse breaking, the Power Metal Bard Guild and tournament, v6 mobs.
// Run: node tools/test_houses.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as G from '../js/state.js';
import { SOLID } from '../js/textures.js';
import { normalizeRecipe } from '../sprite-studio/versions/v6/engine.js';

const rd = f => JSON.parse(fs.readFileSync(new URL('../data/' + f + '.json', import.meta.url), 'utf8'));
G.setData(Object.fromEntries(['world', 'skills', 'items', 'crops', 'businesses', 'crest', 'quests', 'npcs', 'familiar', 'magic', 'alignment', 'controls', 'addons', 'land', 'guilds', 'weapons', 'buffs', 'archive', 'sprites', 'houses', 'bards', 'animals'].map(k => [k === 'businesses' ? 'biz' : k, rd(k)])));
globalThis.localStorage = { setItem() {}, getItem() { return null; } };
const crest = { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'star', marks: [] };
let S; const fresh = () => { G.setState(G.newState('Test', 'Hero', crest)); S = G.S; return S; };
const D = G.D, W = D.world, npc = id => D.npcs.npcs.find(n => n.id === id);
const meet = id => { G.S.markbook.met[id] ||= { first: 1, last: 1, affection: 0, today: 0, todayDay: 1 }; };
const talk = id => { const n = npc(id), st = G.npcStage(n); if (st) G.applyStage(st, n); return st; };

// ---- people and places ----
const blocked = new Set(); for (const b of W.buildings) for (let j = b.y; j < b.y + b.h; j++) for (let i = b.x; i < b.x + b.w; i++) blocked.add(i + ',' + j);
const walk = (x, y) => W.rows[y]?.[x] && !SOLID.has(W.rows[y][x]) && W.rows[y][x] !== '~' && !blocked.has(x + ',' + y);
for (const id of ['hollis', 'ferris', 'agnes', 'edmund', 'celia', 'corvin', 'beatrix', 'hal', 'dagny']) { const n = npc(id); assert.ok(n && n.where === 'Kingsreach' && walk(n.x, n.y), id + ' stands on open ground'); assert.ok(D.sprites.people[id], id + ' has a v6 recipe'); for (const l of n.likes) assert.ok(D.items.items.find(i => i.id === l), id + ' likes ' + l); }
assert.ok(npc('dagny').proposed && !npc('hollis').proposed, 'only Dagny is proposed');
const hall = W.buildings.find(b => b.id === 'power_hall'); assert.ok(hall && hall.kind === 'guild' && D.guilds.guilds.find(g => g.id === hall.guild), 'the Thunderhall');
// ---- the six houses ----
fresh(); G.S.flags.kingMet = true; G.S.kingdom.standing = 25;
let hs = G.houseStatus(); assert.equal(hs.length, 6); assert.ok(hs.find(h => h.id === 'ashcombe').honest); assert.equal(hs.filter(h => h.curse).length, 2);
// Dunmore: Ferris asks, Hollis does the rite, Ferris finishes
for (const id of ['ferris', 'hollis', 'celia']) meet(id);
assert.ok(talk('ferris').set.includes('dunmoreAsked')); assert.equal(G.houseStatus().find(h => h.id === 'dunmore').quest.state, 'active');
assert.equal(npc('hollis') && G.npcStage(npc('hollis')).set, undefined, 'Hollis wants the ingredients first (hint only)'); G.give('honey_tea', 2); G.give('honey', 2);
assert.ok(talk('hollis').set.includes('dunmoreRite')); assert.equal(G.S.inv.honey_tea || 0, 0, 'the ingredients are taken');
assert.equal(G.houseStatus().find(h => h.id === 'dunmore').curse.state, 'rite');
const g0 = G.S.gold; assert.ok(talk('ferris').set.includes('dunmoreCurseBroken')); assert.ok(G.S.gold > g0); assert.equal(G.houseStatus().find(h => h.id === 'dunmore').curse.state, 'broken');
// Ravelle
assert.ok(talk('celia').set.includes('ravelleAsked')); G.give('sea_salt', 2); G.give('gel', 2); assert.ok(talk('hollis').set.includes('ravelleRite')); assert.ok(talk('celia').set.includes('ravelleCurseBroken'));
// Morrow, Caddell, Penhallow, Ashcombe
meet('corvin'); meet('beatrix'); meet('hal'); meet('benedict'); G.S.flags.archiveRead = true;
assert.ok(talk('corvin').set.includes('morrowAsked')); assert.ok(talk('beatrix').set.includes('morrowDone'));
assert.equal(G.npcStage(npc('hal')).set, undefined); G.give('grain', 5); assert.ok(talk('hal').set.includes('penhallowDone'));
G.give('logs', 2); assert.ok(talk('benedict').set.includes('ashcombeDone'));
assert.equal(G.houseStatus().filter(h => h.quest.state === 'done').length, 6, 'all six houses answered');
// ---- the Power Metal Bard Guild and the Silver Lute tournament ----
fresh(); G.S.flags.kingMet = true; G.S.kingdom.standing = 25; meet('rowan'); G.S.flags.rowanMet = true; G.S.skills.music = 1e6; G.S.gold = 500;
const dagny = D.bards.bards.find(b => b.id === 'dagny'); assert.ok(dagny && dagny.always && D.bards.talk.dagny.lines.length >= 3);
const before = G.npcStage(npc('rowan')); assert.ok(!before?.set?.includes('tourneyRound1'), 'the tournament needs the guild');
assert.equal(G.guildWhy('power_metal_bards'), ''); assert.ok(G.joinGuild('power_metal_bards'));
G.S.bards.best.dagny = 50; assert.ok(!G.npcStage(npc('rowan'))?.set?.includes('tourneyRound1'), '50 percent is not enough');
G.S.bards.best.dagny = 65; assert.ok(talk('rowan').set.includes('tourneyRound1'));
assert.ok(!G.npcStage(npc('rowan'))?.set?.includes('tourneyWon')); G.S.bards.best.dagny = 85; assert.ok(talk('rowan').set.includes('tourneyWon'));
assert.ok(G.S.flags.tourneyWon && G.S.gold > 500);
const du = G.duetSetup('dagny'); assert.ok(du.bpm >= 160 && du.windowMs > 0);
// ---- v6 mobs ----
const enemies = new Set(W.spawns.map(s => s.enemy)); const M = D.sprites.mobs;
for (const id of enemies) { if (D.items.enemies[id]?.cutout) continue; /* v0.22.4: the sea cutouts are drawn in textures.js */ assert.ok(M[id], id + ' has a v6 creature'); const r = normalizeRecipe(M[id].recipe); assert.ok(r.version === 6 && r.preset.animation_frames.idle >= 1 && r.preset.animation_frames.walk >= 1 && r.preset.animation_frames.action >= 1, id); assert.ok(M[id].size >= (D.items.enemies[id]?.desert ? 13 : 28) && M[id].size <= 130 && [96, 128].includes(M[id].px)); }
assert.ok(M.kraken.size >= 100 && M.rot_mother.size >= 100, 'bosses are big');
assert.ok(!JSON.stringify([D.npcs, D.houses, D.guilds, D.bards]).includes('—'), 'no em dashes');
console.log('House tests passed.');
