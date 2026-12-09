// v0.11.4 The Rot Mother, the Gate and the sea road.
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
const D = G.D, W = D.world, E = D.items.enemies;
// ---- the map: the gateway can be reached on foot and by river ----
assert.equal(W.height, 676); assert.ok(W.rows.every(r => r.length === W.width));
const blocked = new Set(); for (const t of W.tents) for (let j = t.y; j < t.y + t.h; j++) for (let i = t.x; i < t.x + t.w; i++) blocked.add(i + ',' + j);
for (const [x, y] of W.fires) blocked.add(x + ',' + y); for (const c of W.chests) blocked.add(c.x + ',' + c.y); for (const m of W.markShrines) for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) blocked.add((m.x + i) + ',' + (m.y + j));
for (const b of W.buildings) for (let j = b.y; j < b.y + b.h; j++) for (let i = b.x; i < b.x + b.w; i++) blocked.add(i + ',' + j);
const walk = (x, y) => W.rows[y]?.[x] && !SOLID.has(W.rows[y][x]) && W.rows[y][x] !== '~' && !blocked.has(x + ',' + y);
const flood = (start, ok) => { const seen = new Set([start.join(',')]), q = [start]; while (q.length) { const [x, y] = q.pop(); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = (x + dx) + ',' + (y + dy); if (!seen.has(k) && ok(x + dx, y + dy)) { seen.add(k); q.push([x + dx, y + dy]); } } } return seen; };
const land = flood([94, 76], walk);
const near = (seen, x, y) => { for (let j = y - 1; j <= y + 1; j++) for (let i = x - 1; i <= x + 1; i++) if (seen.has(i + ',' + j)) return true; return false; };
const gw = W.places.find(p => p.id === 'gateway'); assert.ok(gw && !gw.wild, 'the gateway is a safe place');
assert.ok(near(land, 100, 160), 'the Gate road reaches the gateway on foot');
for (const id of ['gateway_inn', 'gateway_forge', 'aldermark_gate']) { const b = W.buildings.find(b => b.id === id); assert.ok(b, id); assert.ok(near(land, b.door[0], b.door[1]), id + ' door can be reached'); assert.ok(b.door[0] >= gw.rect[0] && b.door[0] <= gw.rect[2] && b.door[1] <= gw.rect[3]); }
assert.match(W.buildings.find(b => b.id === 'aldermark_gate').lines.join(' '), /To be continued/);
const water = flood([133, 56], (x, y) => W.rows[y]?.[x] === '~');
const dock = W.docks.find(d => d.id === 'gateway_dock'); assert.ok(dock && water.has(dock.launch.join(',')), 'the river runs from Port Marisol to the gateway dock');
assert.ok(W.rows[dock.rect[1]].slice(dock.rect[0], dock.rect[2] + 1).split('').every(c => c === '='), 'a real pier');
assert.ok(water.has('175,80'), 'the river passes the toll');
assert.ok(!W.spawns.some(s => s.rect[3] >= gw.rect[1] && s.rect[1] <= gw.rect[3] && s.rect[0] <= gw.rect[2] && s.rect[2] >= gw.rect[0]), 'no monsters spawn at the gateway');
for (const id of ['voss', 'hob', 'wren_ashdown', 'pim']) { const n = D.npcs.npcs.find(n => n.id === id); assert.ok(n && n.proposed && n.where === 'Aldermark Gateway', id + ' proposed'); assert.ok(near(land, n.x, n.y), id + ' can be reached'); for (const l of n.lines) assert.doesNotMatch(l, /[\u2013\u2014]/); }
assert.ok(D.biz.shops.gateway_inn.rooms.some(r => r.kind === 'night') && D.biz.shops.gateway_forge.forge);
const priced = D.gear.gear.filter(g => g.price).map(g => g.id); assert.ok(priced.includes('rot_weave_coat') && priced.includes('spore_charm'), 'gateway gear is for sale');
// ---- the toll ----
fresh(); const t = W.tolls[0]; assert.equal(t.gold, 15); assert.equal(G.tollAt(175, 80).id, t.id); assert.equal(G.tollAt(175, 70), undefined);
S.gold = 10; assert.equal(G.payToll(t).ok, false); assert.equal(S.gold, 10); S.gold = 40; assert.deepEqual([G.payToll(t).ok, G.payToll(t).paid], [true, false]);
fresh(); S.gold = 40; assert.equal(G.payToll(t).paid, true); assert.equal(S.gold, 25); assert.equal(G.payToll(t).paid, false, 'a paid toll is good for the window'); assert.equal(S.gold, 25);
S.time.day += 1; assert.equal(G.payToll(t).paid, true, 'it expires'); assert.equal(S.gold, 10);
// ---- the Rot Mother ----
const M = E.rot_mother; assert.ok(M.boss && M.tier === 'super' && M.hp > E.dire_wolf.hp * 2 && M.damage <= 10 && M.hitMs >= 850, 'a big boss that never one-shots'); assert.ok(M.stomp.warn >= 600 && M.burst.warn >= 600, 'attacks are telegraphed');
assert.ok(M.summon.max <= 4 && E[M.summon.kind]); assert.equal(M.guaranteed.weapon, 'heartroot_staff');
const sp = W.spawns.find(s => s.enemy === 'rot_mother'); assert.deepEqual(sp.rect, [62, 124, 78, 136]); assert.ok(sp.max === 1 && sp.respawnMin >= 300, 'one boss, slow to return');
assert.ok(near(flood([94, 76], walk), 70, 130), 'her hollow can be reached'); assert.ok(!W.chests.some(c => c.x >= 62 && c.x <= 78 && c.y >= 124 && c.y <= 136));
const hs = D.weapons.weapons.find(w => w.id === 'heartroot_staff'); assert.ok(hs.unique && hs.tier === 'super' && hs.buff === 'sporeWard');
fresh(); assert.equal(G.motherFalls(), true, 'the first fall drops the super weapon'); assert.equal(G.motherFalls(), false, 'never again'); assert.equal(S.gate.motherDown, 2);
// ---- the spore ward and the lullaby ----
fresh(); S.status.poison = 0; G.addPoison(4); const plain = S.status.poison; S.status.poison = 0; G.giveWeapon('heartroot_staff', 'drop'); G.equipWeapon('heartroot_staff'); assert.ok(G.buffTotal('sporeWard') >= 30); G.addPoison(4); assert.ok(S.status.poison <= plain, 'the ward cuts poison');
const song = D.bards.songs.find(s => s.id === 'rot_lullaby'); assert.ok(song && song.buff.kind === 'calmJungle'); assert.ok(!/\u2014/.test(song.text));
// ---- Ines points to camps ----
fresh(); assert.match(G.campHint(60, 100), /Camp|Hut|Outpost/);
// ---- old saves gain the gate record ----
const sv = JSON.parse(JSON.stringify(G.toPacket())); delete sv.state.gate; sv.state.rev = 5; G.setState(G.migrate ? G.migrate(sv.state) : sv.state); assert.deepEqual(G.S.gate, { tollUntil: 0, motherDown: 0, motherDrop: false });
const old = JSON.parse(fs.readFileSync(new URL('./saves/era12-v0113-studio.json', import.meta.url), 'utf8')); G.setState(G.fromPacket(old)); assert.equal(G.S.gate.motherDrop, false);
console.log('Gate tests passed: the gateway by foot and by river, the toll, the Rot Mother and her one drop, the spore ward and old saves.');
