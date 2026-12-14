// v0.25.1 Hammerdeep, the Magma mobs and Yuhold housing.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as G from '../js/state.js';
import { SOLID } from '../js/textures.js';
import { ART } from '../js/desertart.js';
const rd = f => JSON.parse(fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8'));
G.setData(Object.fromEntries(fs.readdirSync(new URL('../data/', import.meta.url)).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5)).map(f => [f === 'businesses' ? 'biz' : f, rd('data/' + f + '.json')])));
globalThis.localStorage = { setItem() {}, getItem() { return null; } };
G.setState(G.newState('T', 'H', { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] }));
const D = G.D, W = D.world, S = G.S;
// the map: 70 new rows below the dungeons, the Deep Gate on the stair road, ten buildings and eleven people, all reachable from the Reach's South Gate
assert.equal(W.rows.length, 870); assert.deepEqual(W.dungeons.slice(0, 3).map(d => d.enter[1]), [531, 555, 579], 'the dungeons did not move');
const gate = W.gates.find(g => g.id === 'hammerdeep_gate'); assert.equal(gate.flag, 'hammerdeepOpen'); const hd = W.places.find(p => p.id === 'hammerdeep'); assert.ok(hd.rect[1] > 575);
const blocked = new Set(); for (const b of W.buildings) for (let j = b.y; j < b.y + b.h; j++) for (let i = b.x; i < b.x + b.w; i++) blocked.add(i + ',' + j);
const seen = new Set(['231,505']), q = [[231, 505]];
while (q.length) { const [x, y] = q.pop(); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, ny = y + dy, k = nx + ',' + ny; if (!seen.has(k) && nx >= 0 && ny >= 0 && ny < W.rows.length && !SOLID.has(W.rows[ny][nx]) && !blocked.has(k)) { seen.add(k); q.push([nx, ny]); } } }
const hb = W.buildings.filter(b => b.y >= hd.rect[1] && b.x < 260); assert.ok(hb.length >= 10); for (const b of hb) assert.ok(seen.has(b.door.join()), b.id + ' door');
for (const n of D.npcs.npcs.filter(n => n.y >= hd.rect[1] && n.x < 260 && n.y < 782)) assert.ok(seen.has(n.x + ',' + n.y), n.id + ' reachable');
assert.ok(D.npcs.npcs.filter(n => n.y >= hd.rect[1]).length >= 11);
// the gate warden and the quests
const yuna = D.npcs.npcs.find(n => n.id === 'yuna_ishikawa'); assert.equal(G.npcStage(yuna), undefined); S.flags.forgeFriend = true; assert.equal(G.npcStage(yuna).set[0], 'hammerdeepOpen');
S.flags.hammerdeepOpen = true; for (const [qid, who, has, flag] of [['ketta_sunlight', 'ketta_deepstone', { dune_glass: 3 }, 'kettaGlass'], ['bad_air', 'pavel_deepwell', { ash_pelt: 6 }, 'pavelPelts']]) {
  S.quests[qid] = { step: 1, done: false }; for (const [k, n] of Object.entries(has)) G.give(k, n); assert.equal(G.npcStage(D.npcs.npcs.find(n => n.id === who)).set[0], flag);
  S.flags[flag] = true; G.questWaitCheck(); assert.equal(S.quests[qid].step, 2); G.completeQuest(D.quests.quests.find(x => x.id === qid)); }
assert.ok(S.deeds.includes('hammerdeep:friend'));
// shops: the market sells at a profit, the forge is a forge
const mk = D.biz.shops.hd_market; for (const s of mk.sells) assert.ok(s.price > (G.item(Object.keys(s.give)[0])?.value || 0), s.id + ' is sold at a profit'); assert.ok(D.biz.shops.hd_forge.forge);
// the magma mobs: art, stats, drops, spawns, three tiers by size
const IDS = ['cinder_wyrm', 'slag_golem', 'magma_hound', 'basalt_bear', 'ember_ram', 'magma_snake', 'ember_goat', 'ash_weasel'];
for (const id of IDS) { assert.ok(ART[id], id + ' art'); assert.equal(D.sprites.mobs[id].art, id); const e = D.items.enemies[id]; assert.ok(e && e.hp > 0 && G.item(e.drop), id + ' stats and drop'); assert.ok(W.spawns.some(s => s.enemy === id), id + ' spawns'); }
assert.ok(D.sprites.mobs.slag_golem.size > D.sprites.mobs.magma_hound.size && D.sprites.mobs.magma_hound.size > D.sprites.mobs.magma_snake.size - 20);
assert.ok(D.items.enemies.cinder_wyrm.tier === 'super' && D.items.enemies.slag_golem.tier === 'super');
for (const s of W.spawns.filter(s => IDS.includes(s.enemy))) assert.ok(s.rect[1] > 550, s.enemy + ' stays in the south');
// housing: plots on the basalt, a castle to restore
for (const id of ['yh_basalt_row_a', 'yh_basalt_row_b', 'yh_forge_terrace', 'yh_sea_castle']) assert.ok(G.plotDef(id), id);
const sc = G.plotDef('yh_sea_castle'); assert.ok(sc.damaged && sc.size === 'castle'); const bps = G.blueprintsFor(sc); assert.deepEqual(bps.map(b => b.id), ['sea_castle_restore']); assert.ok(bps[0].castle && bps[0].restore);
assert.ok(G.blueprintsFor(G.plotDef('yh_basalt_row_a')).some(b => b.id === 'basalt_cottage'));
for (const b of D.land.blueprints.filter(b => ['basalt_cottage', 'forge_lodge', 'sea_castle_restore'].includes(b.id))) for (const st of b.stages) for (const k of Object.keys(st.needs)) assert.ok(G.item(k), 'item ' + k);
for (const id of ['borin_deepstone', 'hildra_deepstone', 'durik_deepstone', 'torvin_deepstone', 'gilda_deepstone', 'ketta_deepstone', 'bolverk_stonefist', 'dagna_flintvein', 'yrsa_flintbraid', 'pavel_deepwell', 'rolf_emberstone', 'marek_holtzen']) { const n = D.npcs.npcs.find(x => x.id === id); assert.ok(n && n.lines.length >= 3 && D.sprites.people[id].iris, id); for (const l of n.lines) assert.doesNotMatch(l, /[–—]/); }
console.log('hammerdeep ok');
