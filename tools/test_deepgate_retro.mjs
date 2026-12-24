// v0.40.7: the Deep Gate stays open for players who already earned it (old saves that never stored forgeFriend or hammerdeepOpen).
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as G from '../js/state.js';
const rd = f => JSON.parse(fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8'));
G.setData(Object.fromEntries(fs.readdirSync(new URL('../data/', import.meta.url)).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5)).map(f => [f === 'businesses' ? 'biz' : f, rd('data/' + f + '.json')])));
globalThis.localStorage = { setItem() {}, getItem() { return null; } };
const fresh = () => { G.setState(G.newState('T', 'H', { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] })); return G.S; };
let S = fresh(); G.questWaitCheck(); assert.ok(!S.flags.forgeFriend && !S.flags.hammerdeepOpen, 'a new player with no finished quest still has to do one');
S = fresh(); S.quests.some_other_quest = { step: 2, done: true }; G.questWaitCheck(); assert.ok(S.flags.hammerdeepOpen, 'any one finished quest opens the gate');
S = fresh(); S.quests.anvil_and_ember = { step: 3, done: true }; G.questWaitCheck(); assert.ok(S.flags.forgeFriend && S.flags.hammerdeepOpen, 'finished Anvil and Ember');
S = fresh(); S.discovered.push('hammerdeep'); G.questWaitCheck(); assert.ok(S.flags.hammerdeepOpen, 'already stood in Hammerdeep');
S = fresh(); S.deeds.push('yuhold:forge'); G.questWaitCheck(); assert.ok(S.flags.hammerdeepOpen, 'holds the Friend of the Forge deed');
S = fresh(); let opened = 0; G.on(t => { if (t === 'deep-gate') opened++; }); assert.ok(!S.flags.hammerdeepOpen); G.completeQuest(G.D.quests.quests[0]); assert.ok(S.flags.hammerdeepOpen && opened === 1, 'finishing any quest opens the gate and says so');
// an old save at an earlier rev is repaired on load
const old = G.newState('T', 'H', { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] }); old.rev = 0; old.quests.anvil_and_ember = { step: 3, done: true }; delete old.flags.forgeFriend; delete old.flags.hammerdeepOpen;
const m = G.migrate(old); assert.ok(m.flags.hammerdeepOpen, 'migration repairs the flag');
console.log('Deep Gate retro tests passed.');
