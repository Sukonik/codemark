// v0.46.36.10 Travel usability: every gated passage says what opens it and who to see; Find Kingdom offers destinations without leaking undiscovered places.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as G from '../js/state.js';
import * as WM from '../js/worldmap.js';
const rd = f => JSON.parse(fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8'));
G.setData(Object.fromEntries(fs.readdirSync(new URL('../data/', import.meta.url)).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5)).map(f => [f === 'businesses' ? 'biz' : f, rd('data/' + f + '.json')])));
globalThis.localStorage = { setItem() {}, getItem() { return null; } };
G.setState(G.newState('T', 'H', { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] }));
const D = G.D, S = G.S, M = D.worldmap;
// every passage that has a gate: the gate exists, its flag is given by the named quest, and the contact exists
for (const p of M.passages) {
  if (!p.gate) continue; const g = D.world.gates.find(x => x.id === p.gate), q = D.quests.quests.find(x => x.id === p.quest), n = D.npcs.npcs.find(x => x.id === p.contact);
  assert.ok(g && q && n, p.id); assert.equal(q.reward.flags[g.flag], true, `${p.id}: ${q.id} opens ${g.flag}`); assert.equal(q.giver, p.contact, `${p.id}: the contact gives the quest`);
}
// open and closed
S.flags.k9Open = false; let i = WM.passageInfo('heron_passage'); assert.ok(!i.open && i.gated && i.quest.title === 'Across the Shared Sea' && i.contact.name === 'Bo Vesper');
S.flags.k9Open = true; i = WM.passageInfo('heron_passage'); assert.ok(i.open);
assert.ok(WM.passageInfo('southern_sea').open && !WM.passageInfo('southern_sea').gated, 'a passage with no gate is simply open');
i = WM.passageInfo('melos_strait'); assert.ok(!i.open && /Southern Ferry/.test(i.alt) && i.contact.name === 'Pell Harrow');
// the Southern Charter now opens Melos Strait too, and saves that already hold the charter get it
assert.ok(D.quests.quests.find(q => q.id === 'southern_charter').reward.flags.k10Open);
{ const old = G.newState('O', 'H', { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] }); old.flags.islesOpen = true; delete old.flags.k10Open; old.rev = old.rev - 1; G.setState(old); assert.equal(G.S.flags.k10Open, true, 'migration'); }
// Find Kingdom: undiscovered places are not named, discovered ones are
G.setState(G.newState('T2', 'H', { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] }));
let k = WM.kingdomDestinations('Kingdom 8'); assert.equal(k.dests.length, 0, 'nothing named before you have been there'); assert.ok(k.x > 0);
G.S.worldmap.fog = '1'.repeat(WM.cols() * WM.rowsN()); k = WM.kingdomDestinations('Kingdom 8'); assert.ok(k.dests.some(d => d.kind === 'Harbor') && k.dests.some(d => d.kind === 'Settlement'));
assert.equal(k.sub, '', 'the kingdom name waits for its seat'); G.discover('kjade'); assert.equal(WM.kingdomDestinations('Kingdom 8').sub, 'Jade');
for (const t of ['Kingdom 1', 'Kingdom 9', 'Kingdom 10']) assert.ok(WM.kingdomDestinations(t).dests.length >= 1, t);
assert.ok(WM.labels().filter(l => l.passage).every(l => typeof l.open === 'boolean' && typeof l.gated === 'boolean'));
assert.ok(!/[\u2013\u2014]/.test(JSON.stringify(M.passages) + D.world.gates.find(g => g.id === 'k10_lane_gate').msg));
console.log('Travel polish tests passed: every gated passage names its quest and contact, Melos Strait opens with the Southern Charter, Find Kingdom names only what you have found.');
