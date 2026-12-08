// v0.23 Voltgard: the city is carved, the gates work, wards and lightning are taught, the rebel code chain runs, old saves in dungeons move south.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as G from '../js/state.js';
const rd = f => JSON.parse(fs.readFileSync(new URL('../data/' + f + '.json', import.meta.url), 'utf8'));
G.setData(Object.fromEntries(fs.readdirSync(new URL('../data/', import.meta.url)).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5)).map(f => [f === 'businesses' ? 'biz' : f, rd(f)])));
globalThis.localStorage = { setItem() {}, getItem() { return null; } };
G.setState(G.newState('T', 'H', { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] }));
const W = G.D.world, S = G.S;
const VG = W.places.find(p => p.id === 'voltgard'); assert.ok(VG, 'voltgard place');
for (const id of ['vg_gatehouse', 'vg_mill', 'vg_wardhall', 'vg_lampworks', 'vg_kitchen', 'vg_wands', 'vg_numberdoor']) assert.ok(W.buildings.find(b => b.id === id), id);
for (const id of ['vg_lampworks', 'vg_kitchen']) assert.ok(G.D.biz.shops[id].sells.length, id + ' sells');
const gate = id => W.gates.find(g => g.id === id); assert.equal(gate('voltgard_gate').flag, 'voltgardOpen'); assert.equal(gate('rebel_gate').flag, 'rebelCode');
const ids = ['ilse_werner', 'bastian_krol', 'ingrid_falk', 'magda_voss', 'mila_ehlert', 'greta_ehlert', 'lukas_ehlert', 'henrik_ehlert', 'anja_ehlert', 'mira_tal', 'odo_brisk', 'lio_fenwick', 'vera_lindt', 'saskia_kessler'];
const npc = id => G.D.npcs.npcs.find(n => n.id === id);
for (const id of ids) { const n = npc(id); assert.ok(n && !n.proposed, id + ' is a registry character'); assert.ok(G.D.sprites.people[id], id + ' has a recipe'); const t = W.rows[n.y][n.x]; assert.ok('.,P'.includes(t), id + ' stands on open ground, not road: ' + t); }
// the stage chain: warden, then Anja, then Mira
const stage = id => G.npcStage(npc(id));
assert.equal(stage('ilse_werner'), undefined, 'a fresh hero is not passed');
S.stats ||= {}; S.stats.kills = {};
S.stats.kills = { slime: 10 }; assert.ok(stage('ilse_werner'), 'ten kills pass the ward check'); S.stats.kills = {};
assert.equal(stage('mira_tal'), undefined); assert.equal(stage('magda_voss'), undefined);
S.flags.voltgardOpen = true;
let st = stage('magda_voss'); assert.equal(st.spell, 'red.stormcircuit'); G.applyStage(st, npc('magda_voss')); assert.ok(S.magic.known.includes('red.stormcircuit') || S.magic.entries.includes('red.stormcircuit'));
st = stage('mila_ehlert'); assert.equal(st.spell, 'white.citylattice');
S.flags.rebelHint = true; st = stage('mira_tal'); G.applyStage(st, npc('mira_tal')); assert.equal(S.flags.rebelCode, true);
// spells exist and are real
for (const id of ['red.stormcircuit', 'white.citylattice']) assert.ok(G.D.magic.spells.find(s => s.id === id), id);
// old saves saved inside a dungeon (rows 442+) move with the dungeons
const old = JSON.parse(JSON.stringify(S)); old.rev = 12; old.pos = { x: 15 * 32, y: 463 * 32 }; assert.equal(G.migrate(old).pos.y, 531 * 32);
const on = JSON.parse(JSON.stringify(S)); on.rev = 12; on.pos = { x: 15 * 32, y: 300 * 32 }; assert.equal(G.migrate(on).pos.y, 300 * 32);
console.log('voltgard ok');
