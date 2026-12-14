// v0.27.4 The Gate Isles: Maravel, the beach town (map, docks, ferry, shops, housing, the Robot Guild and its six followers).
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as G from '../js/state.js';
const rd = f => JSON.parse(fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8'));
G.setData(Object.fromEntries(fs.readdirSync(new URL('../data/', import.meta.url)).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5)).map(f => [f === 'businesses' ? 'biz' : f, rd('data/' + f + '.json')])));
globalThis.localStorage = { setItem() {}, getItem() { return null; } };
G.setState(G.newState('T', 'H', { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] }));
const D = G.D, W = D.world, S = G.S, at = (x, y) => W.rows[y]?.[x];
const SOLID = new Set(['~', 'T', 'R', 'H', 'J', 'V', 'A', 'Y', 'G', 'K', 'b']);
// the map grew east and every row is the new width; the old map did not move
assert.equal(W.width, 920); assert.ok(W.rows.every(r => r.length === 920) && W.north.rows.every(r => r.length === 920));   // v0.29 added 110 more
assert.equal(at(252, 600), '~'); assert.equal(at(259, 600), '~', 'the lane opens into the strait'); assert.equal(at(250, 600), 'H');
// every Maravel building has a free door, a free footprint tile row and a keeper; looks all have art
const place = W.places.find(p => p.id === 'maravel'); assert.ok(place);
const mv = W.buildings.filter(b => b.id.startsWith('mv_')); assert.equal(mv.length, 7);
const tex = fs.readFileSync(new URL('../js/textures.js', import.meta.url), 'utf8');
for (const b of mv) { assert.ok(b.keeper && b.lines?.length, b.id); assert.ok(b.door[0] >= place.rect[0] && b.door[0] <= place.rect[2] && b.door[1] >= place.rect[1] && b.door[1] <= place.rect[3], b.id + ' door in Maravel'); assert.ok(!SOLID.has(at(b.door[0], b.door[1])), b.id + ' door is walkable'); if (b.look) assert.ok(new RegExp(`\\n  ${b.look}\\(ctx, b, w, h`).test(tex), 'art for look ' + b.look); }
// walkable from the landing: flood fill from the pier to every door, plot and NPC
const blocked = new Set(); for (const b of W.buildings) for (let j = b.y; j < b.y + b.h; j++) for (let i = b.x; i < b.x + b.w; i++) blocked.add(i + ',' + j);
const open = (x, y) => at(x, y) && !SOLID.has(at(x, y)) && !blocked.has(x + ',' + y);
const seen = new Set(['297,599']), q = [[297, 599]]; while (q.length) { const [x, y] = q.pop(); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = (x + dx) + ',' + (y + dy); if (!seen.has(k) && open(x + dx, y + dy)) { seen.add(k); q.push([x + dx, y + dy]); } } }
for (const b of mv) assert.ok(seen.has(b.door[0] + ',' + b.door[1]), b.id + ' reachable from the landing');
assert.ok(seen.has('296,599') || [...seen].some(k => k.startsWith('296,')), 'the pier joins the beach');
// docks and the ferry
const dk = id => W.docks.find(d => d.id === id);
for (const id of ['mv_landing', 'mv_fishers_dock']) { assert.ok(dk(id), id); assert.equal(at(...dk(id).launch), '~', id + ' launch is water'); assert.equal(at(dk(id).rect[0], dk(id).rect[1]), '='); }
assert.deepEqual([].concat(dk('yh_gate_pier').ferry.to), ['yh_harbor_pier', 'mv_landing']);
S.gold = 100; let r = G.ferryRide('yh_gate_pier', 'mv_landing'); assert.ok(r.ok && r.to.id === 'mv_landing' && S.gold === 60);
r = G.ferryRide('mv_landing'); assert.ok(r.ok && r.to.id === 'yh_gate_pier' && S.gold === 20);
assert.equal(G.ferryRide('mv_landing', 'yh_harbor_pier').ok, false, 'only listed destinations');
// shops: every shop has a keeper, stock that exists, and the inn sells the ring and has rooms
for (const id of ['mv_tea_terrace', 'mv_spice_market', 'mv_fishers_coop', 'mv_lagoon_inn']) { const sh = D.biz.shops[id]; assert.ok(sh && sh.keeper && sh.sells.length && sh.buys.length, id); for (const o of sh.sells) for (const k of Object.keys(o.give || {})) assert.ok(G.item(k), k); }
assert.ok(D.biz.shops.mv_lagoon_inn.rooms.some(x => x.kind === 'night')); assert.equal(G.innOffers('mv_lagoon_inn').find(o => o.item === 'gold_union_ring').price, 100);
// housing along the water: ten plots on land, no overlaps, two unique designs only offered in Maravel, a farm
const plots = D.land.plots.filter(p => p.place === 'maravel'); assert.equal(plots.length, 10);
for (const p of plots) { const [x, y, w, h] = p.rect; for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) { assert.ok(open(i, j) || blocked.has(i + ',' + j) === false, p.id); assert.notEqual(at(i, j), '~', p.id + ' on land'); assert.ok(!blocked.has(i + ',' + j), p.id + ' clear of buildings'); }
  assert.ok(x >= place.rect[0] && x + w <= place.rect[2] && y >= place.rect[1] && y + h <= place.rect[3], p.id + ' in Maravel'); assert.ok(D.npcs.npcs.some(n => n.name === p.seller), p.id + ' seller exists'); }
for (let a = 0; a < plots.length; a++) for (let b = a + 1; b < plots.length; b++) { const A = plots[a].rect, B = plots[b].rect; assert.ok(A[0] + A[2] <= B[0] || B[0] + B[2] <= A[0] || A[1] + A[3] <= B[1] || B[1] + B[3] <= A[1], `${plots[a].id} and ${plots[b].id} overlap`); }
const stilt = plots.find(p => p.id === 'ml_stilt_nw1'), manor = plots.find(p => p.id === 'ml_walawwa_e1'), farm = plots.find(p => p.id === 'ml_paddy_farm');
assert.ok(G.blueprintsFor(stilt).some(b => b.id === 'maravel_stilt') && G.blueprintsFor(manor).some(b => b.id === 'walawwa_house') && G.blueprintsFor(farm).some(b => b.id === 'farmstead'));
const other = D.land.plots.find(p => p.place === 'emberwell' && p.size === 'small'); assert.ok(!G.blueprintsFor(other).some(b => b.id === 'maravel_stilt'), 'Maravel designs are not offered elsewhere');
for (const b of D.land.blueprints.filter(b => b.look)) assert.ok(b.look.startsWith('c_') ? fs.readFileSync(new URL('../js/estates.js', import.meta.url), 'utf8').includes('  ' + b.look + ':') : new RegExp(`\\n  ${b.look}\\(ctx, b, w, h`).test(tex), b.look);
// the Robot Guild: a guild, a weapon, a deed, six members (four fighters need the membership, never a quest)
const g = G.guildDef('robot_guild'); assert.ok(g && g.kind === 'combat' && g.leader === 'Damon Cash' && g.base === 'Maravel' && g.weaponId === 'gantry_gauntlets');
assert.ok(mv.find(b => b.guild === 'robot_guild' && b.keeper === 'Damon Cash')); const w = G.weaponDef('gantry_gauntlets'); assert.ok(w && w.guild === 'robot_guild' && w.source.ref === 'robot_guild');
assert.ok(D.crest.deeds.some(d => d.id === 'combat:robot_guild'));
const six = ['damon_cash', 'chip_croc', 'george_dachamp', 'rayna_kimura', 'lina_beardsley', 'natali_zabigov'];
for (const id of six) { const f = D.followers.followers.find(x => x.id === id); assert.ok(f, id); assert.equal(f.talk.join.length, 8, id + ' 8 join lines'); assert.equal(f.talk.kinship.length, 4); assert.equal(f.talk.romance.length, 6); const n = G.npcInfo(id); assert.ok(n && n.proposed, id + ' npc'); assert.ok(open(n.x, n.y), id + ' stands on open ground'); assert.ok(D.sprites.people[id], id + ' sprite'); assert.ok(seen.has(n.x + ',' + n.y), id + ' reachable'); assert.equal(f.guild, 'robot_guild', id + ' joins once you are in the guild, never behind a quest'); }
// the town's people: proposed, on open ground, no em dashes anywhere in player text
const people = ['kasun_perera', 'dilini_fernando', 'amara_jayasinghe', 'priya_nadarajah', 'ravi_selvaraj', 'bhante_sumana', 'malini_gunawardena', 'thilak_ranasinghe', 'nuwan_silva', 'sanduni_wickrama', ...six];
for (const id of people) { const n = G.npcInfo(id); assert.ok(n && n.proposed && n.lines.length >= 3, id); assert.ok(seen.has(n.x + ',' + n.y), id + ' reachable'); }
const txt = JSON.stringify([D.followers.followers.filter(f => six.includes(f.id)), people.map(G.npcInfo), mv, plots, D.biz.shops.mv_lagoon_inn, D.land.blueprints.filter(b => b.places)]); assert.ok(!/—/.test(txt), 'no em dashes');
const reg = rd('docs/lore/characters.json'); const grp = reg.people['Gate Isles: Maravel (proposed)']; for (const id of people) assert.ok(grp.some(x => x.name === G.npcInfo(id).name), id + ' in the registry'); assert.ok(reg.combat_guilds.some(x => x.name === 'The Robot Guild'));
// palms on the beach
assert.ok(D.trees.groves.some(x => x.place === 'maravel')); assert.ok(D.trees.biomes.find(b => b.id === 'islands').places.includes('maravel'));
console.log('Gate Isles tests passed: Maravel, ' + mv.length + ' buildings, ' + plots.length + ' plots, the Robot Guild and its six.');
