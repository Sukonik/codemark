// Emberwell Update rules: Georgy's rewards, the path choice, Terminal safety, Flamewheel limits.
// Run: node tools/test_emberwell.mjs
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import * as G from '../js/state.js';
import { runCommand, tryCast } from '../js/terminal.js';
import * as C from '../js/controls.js';

const rd = f => JSON.parse(readFileSync(new URL('../data/' + f + '.json', import.meta.url), 'utf8'));
G.setData(Object.fromEntries(['world', 'skills', 'items', 'crops', 'businesses', 'crest', 'quests', 'npcs', 'familiar', 'magic', 'alignment', 'controls', 'addons'].map(f => [f === 'businesses' ? 'biz' : f, rd(f)])));
globalThis.localStorage = { setItem() {}, getItem() { return null; } };
const crest = { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] };
const fresh = (city) => { const s = G.newState('Test', 'Hero', crest, city); G.setState(s); return G.S; };
const text = r => r.lines.join('\n');

// origin city: optional, cleaned, no effect on stats
let S = fresh('  New   York <b>');
assert.equal(S.profile.originCity, 'New York b');
assert.equal(fresh().profile.originCity, '');
assert.equal(G.cleanCity('x'.repeat(100)).length, 40);

// six new skills exist and start at 0 xp; Cooking and Fishing went live in Saltby, Construction in Cairn, Smithing in v0.13, the rest stay planned
for (const id of ['smithing', 'cooking', 'fishing', 'construction', 'kinship', 'romance']) {
  assert.equal(!!G.D.skills.skills.find(s => s.id === id).planned, !['smithing', 'cooking', 'fishing', 'construction'].includes(id)); assert.equal(S.skills[id], 0);
}
// three schools, all learnable on either path
assert.deepEqual(G.D.magic.schools.map(s => s.id), ['red', 'white', 'black', 'tech']);

// Light/Dark: not due early, due after play, chosen once, persists, locks nothing
S = fresh(); assert.equal(G.pathDue(), false);
S.stats.played = 300; assert.equal(G.pathDue(), true);
G.deferPath(); assert.equal(G.pathDue(), false);
assert.equal(G.choosePath('nonsense'), false);
assert.equal(G.choosePath('dark'), true); assert.equal(G.choosePath('light'), false); assert.equal(S.profile.path, 'dark');
assert.equal(G.pathDue(), false);

// Georgy: rewards exactly once; unlocks JumpDrive; Lumen origin flag
S = fresh(); const q = G.quest('georgy_arrives');
assert.equal(G.questAvailable(q), false);                               // needs the shrine quest first
S.quests.mark_remembers = { step: 3, done: true }; assert.equal(G.questAvailable(q), true);
assert.equal(G.hasJumpDrive(), false);
assert.equal(G.completeQuest(q), true); assert.equal(G.completeQuest(q), false);
assert.equal(S.inv.jumpdrive, 1); assert.equal(S.inv.shashlik, 3); assert.deepEqual(S.magic.entries, ['red.flamewheel']);
assert.equal(G.hasJumpDrive(), true); assert.equal(S.flags.lumenOrigin, true);

// Terminal: allowlist only, never evaluates input
S = fresh(); S.flags.jumpDrive = true;
assert.match(text(runCommand('help')), /Commands/);
for (const bad of ['constructor', '__proto__', 'toString', 'alert(1)', 'fetch("http://x")', 'a'.repeat(200), 'learn ../../x', 'rm -rf /', '`ls`', '${1+1}', 'help; cast x'])
  assert.doesNotMatch(text(runCommand(bad)), /EXECUTION|learned/, bad);
assert.match(text(runCommand('constructor')), /Unknown command/);
assert.match(text(runCommand('')), /^$/);
assert.match(text(runCommand('learn red.flamewheel')), /not hold an entry/);   // entry required
S.magic.entries.push('red.flamewheel');
assert.match(text(runCommand('learn red.flamewheel')), /Spell learned/);
assert.match(text(runCommand('learn red.flamewheel')), /Already learned/);   // idempotent
assert.equal(S.magic.known.length, 1);
assert.equal(runCommand('clear').clear, true);
assert.match(text(runCommand('status')), /Internet connection: UNAVAILABLE/);

// Flamewheel: mana cost and cooldown cannot be bypassed
const sp = G.spell('red.flamewheel'); S.mana = 100;
let r = tryCast('red.flamewheel', 1000); assert.equal(r.ok, true); assert.equal(S.mana, 100 - sp.mana);
r = tryCast('red.flamewheel', 1000 + 1000); assert.equal(r.ok, false); assert.match(r.lines[0], /cooling down/);
r = tryCast('red.flamewheel', 1000 + sp.cooldown * 1000); assert.equal(r.ok, true);
S.mana = 3; r = tryCast('red.flamewheel', 1e9); assert.equal(r.ok, false); assert.match(r.lines[0], /mana/);
S.magic.known = []; assert.equal(tryCast('red.flamewheel', 2e9).ok, false);     // not learned
// cooldowns do not travel with a save
S.magic.known = ['red.flamewheel']; S.magic.cooldownUntil = { 'red.flamewheel': Date.now() + 9e6 };
G.setState(JSON.parse(JSON.stringify(S))); assert.deepEqual(G.S.magic.cooldownUntil, {});

// places are discovered once
S = fresh(); assert.equal(G.discover('camp'), true); assert.equal(G.discover('camp'), false); assert.equal(G.discover('nowhere'), false);

// the camp exists on the map and Georgy stands on walkable ground
const W = G.D.world, g = G.D.npcs.npcs.find(n => n.id === 'georgy');
assert.equal(W.rows.length, W.height); assert.ok(W.rows.every(row => row.length === W.width));
assert.ok(':.P'.includes(W.rows[g.y][g.x]), 'Georgy on open ground');

// old saves from every era load and gain the new fields without losing anything
for (const f of readdirSync(new URL('./saves/', import.meta.url))) {
  const old = G.fromPacket(JSON.parse(readFileSync(new URL('./saves/' + f, import.meta.url), 'utf8')));
  const gold = old.gold; delete old.profile; delete old.magic; delete old.flags; delete old.mana; delete old.discovered;
  G.setState(old);
  assert.equal(G.S.gold, gold); assert.equal(G.S.profile.path, null); assert.deepEqual(G.S.magic.known, []); assert.equal(G.S.mana, 100);
  assert.equal(G.hasJumpDrive(), false);
}

// Flamewheel Initiate crest: locked until the spell is actually learned, then earned once
S = fresh(); assert.equal(S.crestBox.awards.includes('mage:flamewheel'), false);
S.magic.entries.push('red.flamewheel'); assert.equal(S.crestBox.awards.includes('mage:flamewheel'), false);
G.learnSpell('red.flamewheel'); assert.equal(S.crestBox.awards.filter(a => a === 'mage:flamewheel').length, 1);
G.learnSpell('red.flamewheel'); assert.equal(S.crestBox.awards.filter(a => a === 'mage:flamewheel').length, 1);

// custom controls: defaults, rebinding, conflicts, reserved keys, old saves
G.setState(G.newState('Test', 'Hero', { shape: 'heater', division: 'plain', c1: '#123456', c2: '#abcdef', charge: 'none' }));
assert.equal(C.resolve('KeyZ').id, 'magic'); assert.equal(C.resolve('KeyX').id, 'weapon'); assert.equal(C.resolve('KeyC').id, 'build');
assert.equal(C.resolve('KeyF').id, 'followers'); assert.equal(C.resolve('KeyK').target, 'terminal'); assert.equal(C.resolve('KeyI').target, 'bag'); assert.equal(C.resolve('KeyL').id, 'lamp'); assert.equal(C.resolve('KeyM').id, 'music');
assert.equal(C.resolve('KeyA'), null, 'WASD keys never trigger hotkeys'); assert.equal(C.resolve('KeyQ').id, 'wheel');
for (const k of ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'Space', 'Enter', 'Escape', 'ArrowUp']) assert.equal(C.setKey('magic', k).ok, false, k + ' reserved');
assert.equal(C.setKey('magic', 'F1').ok, false);
assert.equal(C.setKey('magic', 'KeyQ').ok, true); assert.equal(C.resolve('KeyQ').id, 'magic'); assert.equal(C.resolve('KeyZ'), null);
C.setKey('weapon', 'KeyQ'); assert.equal(C.resolve('KeyQ').id, 'weapon'); assert.equal(G.S.controls.keys.magic, '', 'conflict unbinds the old action');
assert.equal(C.setSlot('slotK', 'eat').ok, true); assert.equal(C.resolve('KeyK').target, 'eat'); assert.equal(C.setSlot('slotK', 'rm -rf').ok, false);
assert.equal(C.setKey('weapon', 'Backspace').ok, true); assert.equal(G.S.controls.keys.weapon, '');
C.resetControls(); assert.equal(C.resolve('KeyZ').id, 'magic'); assert.ok(C.hintText().includes('Magic: Z'));
const rt = G.fromPacket(G.toPacket ? G.toPacket() : JSON.parse(JSON.stringify(G.S))); assert.equal(rt.controls.keys.followers, 'KeyF');
console.log('Emberwell Update tests passed.');
