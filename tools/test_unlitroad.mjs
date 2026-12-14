// v0.36.20 The Unlit Road: the Kingdom 6 gate and the way to Kingdom 7.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as G from '../js/state.js';
const rd = f => JSON.parse(fs.readFileSync(new URL('../data/' + f + '.json', import.meta.url), 'utf8'));
const files = fs.readdirSync(new URL('../data/', import.meta.url)).filter(f => f.endsWith('.json')).map(f => f.replace('.json', ''));
G.setData(Object.fromEntries(files.map(f => [f === 'businesses' ? 'biz' : f, rd(f)])));
globalThis.localStorage = { setItem() {}, getItem() { return null; } };
const crest = { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] };
G.setState(G.newState('T', 'H', crest)); const S = G.S, D = G.D;
const gate = D.world.gates.find(g => g.id === 'unlit_road_gate'); assert.ok(gate && gate.flag === 'k7RoadOpen');
assert.ok(gate.rect[1] > 252 && gate.rect[1] < 297, 'gate sits inside Merienda Green');
const pia = D.npcs.npcs.find(n => n.id === 'pia_lacson'); assert.ok(pia && pia.proposed && D.sprites.people.pia_lacson);
assert.ok(pia.y > gate.rect[1] && Math.hypot(pia.x - gate.back[0], pia.y - gate.back[1]) < 6, 'warden stands just south of the gate');
assert.equal(D.npcs.npcs.find(n => n.id === 'ramon_abiad').quest, 'unlit_road');
const q = D.quests.quests.find(x => x.id === 'unlit_road'); assert.ok(q && q.appearsWhen[0].id === 'lampTrailDone');
assert.ok(!/[—–]/.test(JSON.stringify([q, pia])), 'no em dashes');
// Kingdom 8 stays locked
assert.ok(D.world.gates.filter(g => /k8|kingdom8/i.test(g.id + g.flag)).every(g => g.id === 'k8_gateway' && g.flag === 'k8Open'), 'the only Kingdom 8 gate is the Eighth Signal Gate (v0.38.17), opened by the Unclaimed Fortune');
assert.equal(fs.readFileSync(new URL('../js/state.js', import.meta.url), 'utf8').match(/flags\.k8Open = true/g).length, 1, 'k8Open is set in exactly one place');
// play it
assert.equal(G.npcStage(pia)?.set, undefined, 'warden has nothing for you at the start');
G.acceptQuest(q); assert.equal(S.quests.unlit_road.step, 1);
assert.equal(G.npcStage(pia), undefined, 'needs the folio, coconuts and rope');
S.inv.lamplit_folio = 1; S.inv.coconut = 6; S.inv.abaca_rope = 2;
const st = G.npcStage(pia); assert.deepEqual(st.set, ['k7RoadOpen']);
for (const k of st.take ? Object.keys(st.take) : []) S.inv[k] -= st.take[k];
for (const f of st.set) S.flags[f] = true;
assert.equal(S.inv.lamplit_folio, 1, 'the folio is kept'); assert.equal(S.inv.coconut, 0);
const after = G.npcStage(pia); assert.ok(after && after.if.includes('k7RoadOpen') && !after.if.includes('jonK7Meet'));
S.flags.jonK7Meet = true; assert.ok(G.npcStage(pia).if.includes('jonK7Meet'), 'Jon teaser after "maybe"');
console.log('Unlit Road tests passed.');
