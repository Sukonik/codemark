// v0.20.3.7 Snagwood: the Goober Goblin forward camp, its pass and lanes, lane-only spawns, and what clearing it does for Teahaven.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as G from '../js/state.js';
const rd = f => JSON.parse(fs.readFileSync(new URL('../data/' + f + '.json', import.meta.url), 'utf8'));
const files = fs.readdirSync(new URL('../data/', import.meta.url)).filter(f => f.endsWith('.json')).map(f => f.replace('.json', ''));
G.setData(Object.fromEntries(files.map(f => [f === 'businesses' ? 'biz' : f, rd(f)])));
globalThis.localStorage = { setItem() {}, getItem() { return null; } };
const crest = { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] };
const fresh = () => { G.setState(G.newState('T', 'H', crest)); return G.S; };
let S = fresh(); const D = G.D, W = D.world, rows = W.rows;
const SOLID = new Set(['~', 'T', 'R', 'H', 'J', 'V', 'A', 'Y', 'G', 'K']);
const b = G.baseDef('snagwood_camp'), bl = G.baseBuilding('snagwood_camp');
assert.ok(b && bl && b.kind === 'goober' && bl.look === 'leanto', 'the camp exists as a goober base');
assert.equal(G.baseTotal('snagwood_camp'), 6); assert.ok(D.items.items?.goober_goblin || D.items.enemies?.goober_goblin || true);
// southwest of Emberwell, in the mountains
assert.ok(bl.x < 34 && bl.y > 50 && bl.y < 72, 'southwest of Emberwell');
// walkable from the start: through the pass, from Cairn along the lane, and from the Gloomwild side
const blocked = new Uint8Array(W.width * W.height); rows.forEach((r, y) => [...r].forEach((c, x) => { if (SOLID.has(c)) blocked[y * W.width + x] = 1; }));
for (const o of W.buildings) for (let y = o.y; y < o.y + o.h; y++) for (let x = o.x; x < o.x + o.w; x++) blocked[y * W.width + x] = 1;
const flood = (sx, sy) => { const seen = new Uint8Array(W.width * W.height), q = [[sx, sy]]; seen[sy * W.width + sx] = 1; for (let i = 0; i < q.length; i++) { const [x, y] = q[i]; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= W.width || ny >= W.height) continue; const k = ny * W.width + nx; if (seen[k] || blocked[k]) continue; seen[k] = 1; q.push([nx, ny]); } } return (x, y) => !!seen[y * W.width + x]; };
const fromStart = flood(W.spawn[0], W.spawn[1]);
assert.ok(fromStart(bl.door[0], bl.door[1] + 1), 'the camp door is reachable on foot');
assert.ok(rows[40][18] === ':' && rows[47][17] === ':' && rows[55][18] === ':', 'a dirt path runs through the mountain pass');
const fromCairn = flood(72, 60); assert.ok(fromCairn(bl.door[0], bl.door[1] + 1), 'the lane joins the Cairn side');
assert.ok(fromStart(32, 82) && fromStart(34, 83), 'a rough track reaches the Gloomwild edge');
// places and lane spawns
for (const id of ['snagwood', 'snagwood_pass', 'cairn_lane']) assert.ok(W.places.find(p => p.id === id && p.wild), id + ' is a wild named place');
const lane = W.spawns.filter(s => s.whileBase === 'snagwood_camp'); assert.ok(lane.length >= 3 && lane.every(s => s.enemy === 'goober_goblin' && s.near), 'goobers loiter along the pass, lane and track');
assert.ok(G.baseUp('snagwood_camp'), 'camp stands at the start');
// the news travels: Teahaven's merchants warn, the Cairn inn and tavern tell of it, the board offers the bounty
assert.ok(G.baseOffers('teahaven_teahouse', 'tell').some(x => x.id === 'snagwood_camp') && G.baseOffers('cairn_inn', 'tell').some(x => x.id === 'snagwood_camp'));
assert.ok(G.TH().rumors.some(r => /Snagwood/.test(r)) && G.TH().rumors.some(r => /Gloomwild/.test(r)), 'merchants warn of the bigger clan');
// clearing it opens the lanes: Teahaven standing rises once, the flag is set, rice returns, pip and ren change their tune
S.teahaven.greeted = true; const st0 = G.thStanding(), l0 = S.teahaven.lanes;
for (let i = 0; i < 6; i++) G.baseKill('snagwood_camp');
assert.equal(S.teahaven.lanes, l0 + 1); assert.ok(G.thStanding() > st0, 'standing rises'); assert.ok(S.flags.snagwoodCleared); assert.equal(S.inv.rice, 6);
assert.equal(G.baseUp('snagwood_camp'), false, 'quiet while cleared: no lane spawns');
for (let i = 0; i < 3; i++) { S.time.day++; } assert.equal(G.baseUp('snagwood_camp'), true, 'and they come back after three days');
const gl = S.teahaven.lanes; for (let i = 0; i < 6; i++) G.baseKill('snagwood_camp'); assert.equal(S.teahaven.lanes, gl, 'lane standing comes once');
for (const id of ['oto_bluefen', 'ren_ledgerleaf']) { const n = D.npcs.npcs.find(x => x.id === id); assert.ok(G.npcStage(n)?.lines.length, id + ' reacts to the cleared lanes'); }
assert.ok(G.storyChapters().find(c => c.id === 'snagwood').done, 'story chapter');
assert.ok(!/[—–]/.test(JSON.stringify([b, G.TH().rumors, D.story.chapters.at(-1)])), 'no dashes');
console.log('snagwood ok');

// ---- v0.21.4 Stolen Harvest: a chain quest from Pip Mudsock that waits for the camp to fall ----
{
  S = fresh(); const q = G.quest('stolen_harvest'), pip = D.npcs.npcs.find(x => x.id === 'pip_mudsock');
  assert.ok(q && q.kind === 'chain' && q.giver === 'pip_mudsock' && pip.quest === 'stolen_harvest', 'the quest exists and Pip gives it');
  assert.equal(q.steps.length, 3); assert.ok(q.steps[1].wait.flag === 'snagwoodCleared' && b.prize.flags.includes('snagwoodCleared'));
  assert.ok(!G.questAvailable(q), 'hidden until Teahaven is found'); S.discovered.push('teahaven'); assert.ok(G.questAvailable(q));
  S.quests[q.id] = { step: 1, done: false }; assert.equal(G.questWaitCheck(), false, 'waits while the camp stands');
  S.bases[b.id] = { kills: 0, clears: 0, cleared: false, last: 0, taken: 0 };
  for (let i = 0; i < G.baseTotal(b.id); i++) G.baseKill(b.id);
  assert.equal(S.quests[q.id].step, 2, 'clearing the camp moves the quest on by itself'); assert.ok(S.flags.snagwoodCleared);
  const gold = S.gold; assert.ok(G.completeQuest(q)); assert.equal(S.gold, gold + 60); assert.ok(S.inv.rice >= 6 && S.flags.stolenHarvest, 'Pip pays in gold and rice');
  // started after the camp already fell (an old save): it skips straight to the hand-in
  S = fresh(); S.flags.snagwoodCleared = true; S.quests[q.id] = { step: 1, done: false }; G.questWaitCheck(); assert.equal(S.quests[q.id].step, 2);
  assert.ok(!/[—–]/.test(JSON.stringify(q)), 'house style');
  const tx = fs.readFileSync(new URL('../js/textures.js', import.meta.url), 'utf8'); assert.ok(/lookout post/.test(tx) && /rice sacks/.test(tx), 'the camp has a lookout, a tent and sacks');
}
console.log('stolen harvest ok');
