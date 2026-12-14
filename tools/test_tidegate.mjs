// v0.31 The Link to Kingdom 5 (DRAFT): the Tidegate, the Writ of the Tides and Coral Gate Landing.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as G from '../js/state.js';
const rd = f => JSON.parse(fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8'));
G.setData(Object.fromEntries(fs.readdirSync(new URL('../data/', import.meta.url)).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5)).map(f => [f === 'businesses' ? 'biz' : f, rd('data/' + f + '.json')])));
globalThis.localStorage = { setItem() {}, getItem() { return null; } };
G.setState(G.newState('T', 'H', { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] }));
const D = G.D, W = D.world, S = G.S, tile = (x, y) => W.rows[y][x];
assert.equal(W.width, 920); assert.ok(W.rows.every(r => r.length === 920));
for (const id of ['tidegate', 'coral_gate']) assert.ok(W.places.some(p => p.id === id), id + ' place');
const B = W.buildings.filter(b => b.id.startsWith('tg_')); assert.equal(B.length, 6);
for (const b of B) { assert.ok(b.keeper && b.lines.length === 2 && !/—/.test(b.lines.join('')), b.id); assert.ok(':'.includes(tile(b.door[0], b.door[1])), b.id + ' door on a path'); if (b.kind === 'shop') assert.ok(D.biz.shops[b.id] && D.biz.shops[b.id].proposed, b.id + ' shop'); }
// docks: ferry from Lienhoa, launch in open water, the far dock needs no ferry
for (const id of ['lh_east_pier', 'tg_pier', 'tg_coral_dock']) { const d = W.docks.find(q => q.id === id); assert.ok(d, id); assert.equal(tile(d.launch[0], d.launch[1]), '~', id + ' launch'); assert.ok('='.includes(tile(d.rect[0], d.rect[1])), id + ' pier'); }
S.gold = 100; let r = G.ferryRide('lh_east_pier'); assert.ok(r.ok && r.to.id === 'tg_pier' && S.gold === 60, 'ferry Lienhoa to the Tidegate');
S.gold = 100; r = G.ferryRide('tg_pier'); assert.ok(r.ok && r.to.id === 'lh_east_pier', 'ferry back');
// the sea wall has one opening, and it is the gate
const gate = W.gates.find(g => g.id === 'tidegate'); assert.ok(gate && gate.flag === 'tidegateOpen');
for (let y = 550; y <= 648; y++) { const open = y >= gate.rect[1] && y <= gate.rect[3]; for (let x = gate.rect[0]; x <= gate.rect[2]; x++) assert.equal(tile(x, y) === '~', open, `sea wall at ${x},${y}`); }
assert.equal(tile(gate.back[0], gate.back[1]), '~', 'the gate turns you back into open water');
// the Writ: two ways to earn passage, one reward, never granted twice
const q = D.quests.quests.find(z => z.id === 'tidegate_writ'); assert.ok(q && q.giver === 'wayan_suryadi');
const env = D.npcs.npcs.find(n => n.id === 'dewi_anggraini'); S.flags.yuholdOpen = true; G.acceptQuest(q);
const stage = () => G.npcStage(env);
assert.ok(!stage(), 'no gift, no stage'); S.inv.pearl = 2; assert.ok(!stage(), 'two pearls are not enough');
S.inv.pearl = 3; let st = stage(); assert.ok(st && st.set.includes('tidegateOpen')); G.applyStage(st, env); assert.ok(S.flags.tidegateOpen); assert.ok(!(S.inv.pearl > 0), 'the pearls were taken');
// second route, from a fresh game
G.setState(G.newState('T', 'H', { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] }));
G.S.flags.yuholdOpen = true; G.acceptQuest(q); G.S.inv.black_pearl = 1; st = G.npcStage(env); assert.ok(st && st.has.black_pearl === 1); G.applyStage(st, env); assert.ok(G.S.flags.tidegateOpen && !(G.S.inv.black_pearl > 0));
G.questWaitCheck(); assert.equal(G.S.quests.tidegate_writ.step, 2, 'the chain moved on');
// people and text
const people = D.npcs.npcs.filter(n => /Tidegate|Coral Gate/.test(n.where) && !/_haven$/.test(n.id)); assert.equal(people.length, 6);
for (const n of people) { assert.ok(n.proposed && n.lines.length === 3 && !/—/.test(n.lines.join('')), n.id); assert.ok('.,:Pn='.includes(tile(n.x, n.y)), n.id + ' on open ground'); }
assert.equal(rd('docs/lore/characters.json').people['Gate Isles: The Tidegate (proposed)'].length, 6);
assert.ok(D.seazones.zones.some(z => z.id === 'sz_tidegate') && D.seazones.zones.some(z => z.id === 'sz_coral_approach'));
assert.ok(D.treasure.boxes.some(b => b.id === 'sb_tidegate'));
console.log('Tidegate tests passed.');
