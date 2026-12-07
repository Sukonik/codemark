// v0.19.0 Lyceria Opens: the gate, the city, standing with the Sahrani court, lair plots and the Duke or Duchess.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as G from '../js/state.js';
const rd = f => JSON.parse(fs.readFileSync(new URL('../data/' + f + '.json', import.meta.url), 'utf8'));
const files = fs.readdirSync(new URL('../data/', import.meta.url)).filter(f => f.endsWith('.json')).map(f => f.replace('.json', ''));
G.setData(Object.fromEntries(files.map(f => [f === 'businesses' ? 'biz' : f, rd(f)])));
globalThis.localStorage = { setItem() {}, getItem() { return null; } };
const crest = { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] };
const fresh = () => { G.setState(G.newState('T', 'H', crest)); return G.S; };
let S = fresh(); const D = G.D;
// the city exists in data
for (const id of ['lamplit_cup', 'frost_clinic', 'lantern_market']) assert.ok(D.biz.shops[id], id);
for (const id of ['ly_ninja_keep', 'ly_ninja_temple', 'ly_lion_stronghold', 'ly_tiger_mansion']) { const p = G.plotDef(id); assert.ok(p.grant && G.blueprint(p.prebuilt), id); assert.match(G.plotWhy(p), /Not for sale/); }
for (const id of ['ly_lamplight_townhouse', 'ly_saffron_court', 'ly_fort']) assert.ok(G.plotDef(id).price > 0, id);
// the gate opens through Kofi once you have freed someone
const kofi = G.npcInfo('kofi_mensah'); assert.ok(kofi);
assert.ok(!S.flags.lyceriaOpen);
// standing, lairs, Duke
assert.equal(G.lyStanding(), 0); assert.equal(G.lyTier(), 'Stranger to Lyceria'); assert.ok(!G.lyDukeReady());
for (const key of ['ninja', 'lion']) assert.ok(G.lyceriaClear(key).ok);
assert.ok(!G.lyceriaClear('ninja').ok, 'a lair clears once'); assert.ok(!G.lyDukeReady()); assert.equal(G.lyStanding(), 20);
assert.ok(S.flags.ninjaKeepFree && S.flags.ninjaTempleFree && S.flags.lionBeaten);
assert.ok(S.land.plots.ly_ninja_keep?.done && S.land.plots.ly_lion_stronghold?.done && !S.land.plots.ly_tiger_mansion);
assert.ok(G.lyceriaClear('tiger').ok && S.land.plots.ly_tiger_mansion?.done);
assert.ok(G.lyDukeReady()); const gold = S.gold, disc = G.annaDisc('property'); assert.ok(G.lyceriaDuke()); assert.equal(S.gold, gold + D.lyceria.duke.gold);
assert.ok(G.annaDisc('property') > disc && !G.lyceriaDuke()); assert.match(G.dukeTitle(), /Duke|Duchess/);
// old saves: dungeon positions move down 96 rows, everything else stays
const old = JSON.parse(JSON.stringify(G.S)); old.rev = 10; old.pos = { x: 15 * 32, y: 367 * 32 }; delete old.lyceria;
const m = G.migrate(old); assert.equal(m.pos.y, 463 * 32); assert.equal(m.lyceria.standing, 0); assert.equal(m.lyceria.duke, false);
const land = JSON.parse(JSON.stringify(G.S)); land.rev = 10; land.pos = { x: 100 * 32, y: 300 * 32 }; assert.equal(G.migrate(land).pos.y, 300 * 32);
// the world grew and the gate is where Kofi says
assert.equal(D.world.rows.length, 514); const gate = D.world.gates.find(g => g.id === 'lyceria_gate'); assert.equal(gate.flag, 'lyceriaOpen');
console.log('lyceria ok');
