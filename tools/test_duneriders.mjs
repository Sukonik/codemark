// v0.24.8 The Dune Riders: two timed races, Tobias Penhallow, and Darius's and Ama's quests.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as G from '../js/state.js';
const rd = f => JSON.parse(fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8'));
G.setData(Object.fromEntries(fs.readdirSync(new URL('../data/', import.meta.url)).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5)).map(f => [f === 'businesses' ? 'biz' : f, rd('data/' + f + '.json')])));
globalThis.localStorage = { setItem() {}, getItem() { return null; } };
G.setState(G.newState('T', 'H', { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] }));
const D = G.D, W = D.world, S = G.S;
// the post and its people stand on the sand, clear of doors
const post = W.buildings.find(b => b.id === 'br_riders'); assert.ok(post && post.keeper === 'Tobias Penhallow');
const tob = D.npcs.npcs.find(n => n.id === 'tobias_penhallow'); assert.ok(tob.proposed && tob.lines.length >= 3 && W.rows[tob.y][tob.x] === 'n');
assert.ok(D.sprites.people.tobias_penhallow.iris);
// route tiles: every ring is open sand or road, and every ring can be reached on foot from the start
const open = new Set(), q = [[...D.races.races[0].start]]; open.add(q[0].join());
while (q.length) { const [x, y] = q.pop(); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, ny = y + dy, k = nx + ',' + ny; if (!open.has(k) && ny >= 452 && ny <= 506 && nx >= 142 && nx <= 256 && ':n'.includes(W.rows[ny][nx])) { open.add(k); q.push([nx, ny]); } } }
for (const r of D.races.races) { assert.ok(open.has(r.start.join()), r.id + ' start'); for (const c of r.checkpoints) assert.ok(open.has(c.join()), `${r.id} ring ${c}`); assert.deepEqual(r.checkpoints.at(-1), r.start, 'the last ring is the post'); assert.equal(r.tiers.at(-1).max, r.limit, 'the last tier ends at the limit'); assert.ok(r.tiers.every((t, i) => !i || t.max > r.tiers[i - 1].max && t.gold < r.tiers[i - 1].gold)); }
// racing: locked until the first is won, best times, pay only for a better tier
const dash = G.raceDef('oasis_dash'), crags = G.raceDef('glass_crags');
assert.ok(G.raceOpen(dash) === false || S.flags.reachOpen === undefined); S.flags.reachOpen = true; assert.ok(G.raceOpen(dash)); assert.ok(!G.raceOpen(crags), 'the Crags wait for the Dash');
let g0 = S.gold; let r = G.raceFinish('oasis_dash', 30); assert.equal(r.tier, 'Silver'); assert.equal(S.gold - g0, 180); assert.ok(G.raceOpen(crags));
g0 = S.gold; r = G.raceFinish('oasis_dash', 31); assert.equal(S.gold - g0, D.races.repeatGold, 'the same tier again pays little'); assert.ok(!r.record);
g0 = S.gold; r = G.raceFinish('oasis_dash', 20); assert.equal(r.tier, 'Gold'); assert.equal(S.gold - g0, 300); assert.ok(r.record); assert.equal(S.races.best.oasis_dash, 20);
g0 = S.gold; r = G.raceFinish('oasis_dash', 99); assert.ok(r.over && S.gold === g0, 'over the limit pays nothing');
// quests: Tobias's chain moves on its own when the races are won
const oq = D.quests.quests.find(x => x.id === 'oasis_routes'); S.quests.oasis_routes = { step: 1, done: false }; S.flags.raceWin_oasis_dash = true; G.questWaitCheck(); assert.equal(S.quests.oasis_routes.step, 2);
S.quests.oasis_routes.step = 3; G.raceFinish('glass_crags', 50); assert.equal(S.quests.oasis_routes.step, 4);
G.completeQuest(oq); assert.ok(S.flags.duneRider && S.deeds.includes('reach:rider'));
// Darius and Ama: stages at the right step
for (const [id, who, step, has, flag] of [['darius_exile', 'samira_vale', 1, {}, 'dariusLetter'], ['darius_exile', 'samira_vale', 3, { glass_flask: 2 }, 'dariusFlasks'], ['ama_water', 'rosa_lindqvist', 1, { dune_glass: 4 }, 'amaGlass'], ['ama_water', 'tarek_basma', 3, { dune_viper_scale: 3 }, 'amaSeal']]) {
  S.quests[id] = { step, done: false }; for (const [k, n] of Object.entries(has)) G.give(k, n);
  const st = G.npcStage(D.npcs.npcs.find(n => n.id === who)); assert.ok(st && st.set.includes(flag), `${who} step ${step}`);
}
for (const id of ['oasis_routes', 'darius_exile', 'ama_water']) { const qq = D.quests.quests.find(x => x.id === id); for (const st of qq.steps) for (const [, t] of [...(st.dialog || []), ...(st.again || [])]) assert.doesNotMatch(t, /[–—]/, 'no dashes: ' + t); }
const c0 = G.waterCap(); S.flags.oasisSteward = true; assert.equal(G.waterCap(), c0 + 20, 'the steward carries twenty more');
console.log('dune riders ok');
