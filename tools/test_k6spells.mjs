// v0.37.1 The Spells of the Two Kingdoms: four spells, two mages, four notes, Lumen's memories, and the lair gate.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as G from '../js/state.js';
const rd = f => JSON.parse(fs.readFileSync(new URL('../data/' + f + '.json', import.meta.url), 'utf8'));
G.setData(Object.fromEntries(fs.readdirSync(new URL('../data/', import.meta.url)).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5)).map(f => [f === 'businesses' ? 'biz' : f, rd(f)])));
globalThis.localStorage = { setItem() {}, getItem() { return null; } };
G.setState(G.newState('T', 'H', { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] }));
const S = G.S, D = G.D;
const want = { 'white.swampsalve': 'shademere', 'red.lanternflare': 'shademere', 'red.dustdevil': 'oriomark', 'white.billabong': 'oriomark' };
for (const [id, land] of Object.entries(want)) { const sp = G.spell(id); assert.ok(sp && sp.land === land && sp.mana > 0 && sp.cooldown > 0 && !/[—–]/.test(JSON.stringify(sp)), id); }
const mages = { mayumi_dalangin: ['white.swampsalve', 'red.lanternflare'], hari_dimasalang: ['red.dustdevil', 'white.billabong'] };
for (const [mid, spells] of Object.entries(mages)) {
  const n = D.npcs.npcs.find(x => x.id === mid); assert.ok(n && n.proposed && D.sprites.people[mid], mid);
  assert.ok(!/[—–]/.test(JSON.stringify(n)), mid + ' style');
  for (const spid of spells) {
    const st = G.npcStage(n); assert.ok(st && st.spell === spid, `${mid} teaches ${spid} first`); assert.ok(!st.has && !st.atQuest && !st.guild && !st.minKills, 'free, no gate');
    G.applyStage(st, n);
    assert.ok(S.magic.known.includes(spid), spid + ' learned'); const note = Object.keys(st.give)[0]; assert.equal(S.inv[note], 1, 'note given');
    const it = G.item(note); assert.equal(it.opens, 'note'); assert.equal(it.note.spell, spid); assert.ok(it.note.lines.length >= 3 && !/[—–]/.test(JSON.stringify(it.note)));
    assert.ok(it.note.lines.join(' ').includes(String(G.spell(spid).mana)), 'the note says what the spell costs');
  }
  assert.equal(G.npcStage(n), undefined, mid + ' has nothing more to teach');
}
// Lumen remembers each one
for (const m of D.familiar.memories.filter(m => m.id.startsWith('lumen-') && m.id !== 'lumen-origin')) assert.ok(S.flags[m.flag], m.id + ' flag was set by the lesson');
assert.equal(D.familiar.memories.filter(m => /^lumen-(salve|flare|dust|pool)$/.test(m.id)).length, 4);
// the lair gate needs one spell of each land
const gate = D.world.gates.find(g => g.id === 'k7_lair_gate'); assert.deepEqual(gate.needSpells, ['shademere', 'oriomark']);
G.setState(G.newState('T', 'H', { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] }));
const S2 = G.S; assert.ok(!G.lairReady());
for (const id of ['white.swampsalve', 'red.lanternflare']) { S2.magic.entries.push(id); G.learnSpell(id); } assert.ok(!G.lairReady(), 'Shademere alone is not enough');
S2.magic.entries.push('red.dustdevil'); G.learnSpell('red.dustdevil'); assert.ok(G.lairReady());
assert.ok(!S2.flags.k7LairOpen); assert.equal(G.openLair(), true); assert.ok(S2.flags.k7LairOpen && S2.flags.k7Bypass && [1, 2, 3, 4].every(n => S2.flags['k7Lit' + n]), 'the lair opens once and lifts every seal');
assert.equal(G.openLair(), false, 'it only opens once'); assert.equal(G.resealRoad(1), 0);
console.log('K6 spells tests passed.');
