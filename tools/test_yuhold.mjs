// v0.25 Yuhold: the South Gate, the forge city's map, its people, the two spells, the forge and the Anvil and Ember quest.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as G from '../js/state.js';
import { SOLID } from '../js/textures.js';
const rd = f => JSON.parse(fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8'));
G.setData(Object.fromEntries(fs.readdirSync(new URL('../data/', import.meta.url)).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5)).map(f => [f === 'businesses' ? 'biz' : f, rd('data/' + f + '.json')])));
globalThis.localStorage = { setItem() {}, getItem() { return null; } };
G.setState(G.newState('T', 'H', { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] }));
const D = G.D, W = D.world, S = G.S;
const place = W.places.find(p => p.id === 'yuhold'); assert.ok(place && place.rect[1] > 509, 'Yuhold lies south of the Reach');
const gate = W.gates.find(g => g.id === 'yuhold_gate'); assert.equal(gate.flag, 'yuholdOpen');
for (const row of [W.rows[0]]) assert.equal(row.length, 920);   // v0.27.4: the Gate Isles added 110 columns on the east

// map: lava and basalt exist, are known tiles, and lava is solid
assert.ok(SOLID.has('^') && !SOLID.has('%'));
// every Yuhold door, person and the stair road can be walked to from the Reach side of the gate
const blocked = new Set(); for (const b of W.buildings) for (let j = b.y; j < b.y + b.h; j++) for (let i = b.x; i < b.x + b.w; i++) blocked.add(i + ',' + j);
const seen = new Set(['231,505']), q = [[231, 505]];
while (q.length) { const [x, y] = q.pop(); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, ny = y + dy, k = nx + ',' + ny; if (!seen.has(k) && nx >= 0 && ny >= 0 && ny < W.rows.length && !SOLID.has(W.rows[ny][nx]) && !blocked.has(k)) { seen.add(k); q.push([nx, ny]); } } }
const yh = W.buildings.filter(b => b.x >= place.rect[0] && b.x <= place.rect[2] && b.y >= place.rect[1] && b.y <= place.rect[3]); assert.ok(yh.length >= 10, 'ten buildings');
for (const b of yh) assert.ok(seen.has(b.door.join()), b.id + ' door is reachable');
for (const n of D.npcs.npcs.filter(n => n.x >= place.rect[0] && n.x <= place.rect[2] && n.y >= place.rect[1] && n.y <= place.rect[3])) assert.ok(seen.has(n.x + ',' + n.y), n.id + ' is reachable');
assert.ok(seen.has('231,560'), 'the stair road past the Cinder Bridge is reachable');
// the Cobra and Moon halls are real guild halls, and the guilds are open
for (const [h, g, k] of [['cobra_hall', 'cobra', 'Asu Vexley'], ['moon_hall', 'moon', 'Nora Valcrest']]) { const b = W.buildings.find(x => x.id === h); assert.ok(b && b.kind === 'guild' && b.guild === g && b.keeper === k); assert.ok(!G.guildDef(g).locked); }
// the gate warden, the spells, the forge
const rag = D.npcs.npcs.find(n => n.id === 'ragnar_holt'); S.stats.kills = { x: 40 }; assert.equal(G.npcStage(rag)?.set[0], 'yuholdOpen'); S.stats.kills = { x: 10 }; assert.equal(G.npcStage(rag), undefined);
S.flags.yuholdOpen = true; for (const [id, sp] of [['oskar_brandt', 'red.magmaburst'], ['ruo_lan', 'white.foundation']]) { const st = G.npcStage(D.npcs.npcs.find(n => n.id === id)); assert.equal(st.spell, sp); assert.ok(D.magic.spells.find(s => s.id === sp)); }
assert.ok(D.biz.shops.yh_forge.forge && W.buildings.find(b => b.id === 'yh_forge').kind === 'blacksmith');
// the quest
const aq = D.quests.quests.find(x => x.id === 'anvil_and_ember'); S.quests.anvil_and_ember = { step: 1, done: false }; G.give('ore', 8); G.give('logs', 4);
const js = G.npcStage(D.npcs.npcs.find(n => n.id === 'jin_yun')); assert.equal(js.set[0], 'jinOre'); S.flags.jinOre = true; G.questWaitCheck(); assert.equal(S.quests.anvil_and_ember.step, 2);
G.completeQuest(aq); assert.ok(S.flags.forgeFriend && S.deeds.includes('yuhold:forge'));
// people: registry names, own recipe with an iris, no dashes
for (const id of ['ragnar_holt', 'haldor_yun', 'jin_yun', 'brunna_halvek', 'aren_brannoch', 'oskar_brandt', 'ruo_lan', 'mei_yun', 'ayumi_takahara', 'yuna_ishikawa', 'kael_yun', 'sigrun_bjorn']) { const n = D.npcs.npcs.find(x => x.id === id); assert.ok(n && n.lines.length >= 3, id); assert.match(D.sprites.people[id].iris, /^#/); for (const l of n.lines) assert.doesNotMatch(l, /[–—]/); }
console.log('yuhold ok');
