// No keyboard key may do two jobs. Act is Space (Enter as backup); the main menu is Esc only.
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import * as G from '../js/state.js';
import * as C from '../js/controls.js';

const rd = f => JSON.parse(readFileSync(new URL('../data/' + f + '.json', import.meta.url), 'utf8'));
G.setData(Object.fromEntries(['world', 'skills', 'items', 'crops', 'businesses', 'crest', 'quests', 'npcs', 'familiar', 'magic', 'alignment', 'controls', 'addons', 'land', 'guilds', 'weapons', 'buffs', 'enchant', 'gear', 'chests', 'followers', 'music', 'boats', 'bards', 'treasure', 'sea'].map(f => [f === 'businesses' ? 'biz' : f, rd(f)])));
globalThis.localStorage = { setItem() {}, getItem() { return null; } };

const cfg = G.D.controls, FIXED = ['Space', 'Enter', 'NumpadEnter', 'Escape', 'KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'];
for (const k of FIXED) assert.ok(cfg.reserved.includes(k), k + ' is reserved');
for (const k of ['KeyE', 'KeyM', 'KeyQ', 'KeyB', 'KeyI']) assert.ok(!cfg.reserved.includes(k), k + ' is a normal rebindable key');
const noDupes = (keys, why) => { const used = Object.values(keys).filter(Boolean); assert.equal(new Set(used).size, used.length, why + ': a key does two jobs: ' + used); for (const k of used) assert.ok(!FIXED.includes(k), why + ': ' + k + ' is a fixed key'); };
noDupes(cfg.defaults.keys, 'defaults');
assert.equal(cfg.defaults.keys.slotL, 'KeyI'); assert.equal(cfg.defaults.slots.slotL, 'bag');
assert.deepEqual([cfg.defaults.keys.wheel, cfg.defaults.keys.enhance, cfg.defaults.keys.buffs], ['KeyQ', 'KeyE', 'KeyB']);
for (const a of cfg.actions) assert.ok(a.id in cfg.defaults.keys, 'default key for ' + a.id);

// fixed keys cannot be rebound; a rebind takes the key from whoever had it
G.setState(G.newState('T', 'H', { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] }));
for (const k of ['Space', 'Enter', 'Escape', 'KeyW']) assert.equal(C.setKey('magic', k).ok, false, k + ' refused');
assert.equal(C.setKey('magic', 'KeyQ').ok, true); assert.equal(G.S.controls.keys.wheel, '', 'wheel lost Q to magic'); noDupes(G.S.controls.keys, 'after rebind');
assert.equal(C.resolve('Space'), null); assert.equal(C.resolve('KeyU'), null); assert.match(C.hintText(), /Act: Space/); assert.match(C.hintText(), /Menu: Esc/); assert.doesNotMatch(C.hintText(), /Act: Space or E/);

// every old save loads with no duplicate or fixed keys, and the Bag is on I
for (const f of readdirSync(new URL('./saves/', import.meta.url)).filter(f => f.endsWith('.json'))) {
  G.setState(G.fromPacket(JSON.parse(readFileSync(new URL('./saves/' + f, import.meta.url), 'utf8')))); const st = G.S;
  noDupes(st.controls.keys, f); if (st.controls.slots.slotL === 'bag') assert.equal(st.controls.keys.slotL, 'KeyI', f + ': Bag on I');
}
// an old save that bound Q to something else keeps it; the new wheel key goes unbound
const old = JSON.parse(readFileSync(new URL('./saves/era6-arms-and-smiths.json', import.meta.url), 'utf8'));
old.state.rev = 2; delete old.state.controls.keys.wheel; old.state.controls.keys.build = 'KeyQ'; old.state.controls.keys.slotL = 'KeyL';
G.setState(G.fromPacket(old)); const mig = G.S; assert.equal(mig.controls.keys.build, 'KeyQ'); assert.equal(mig.controls.keys.wheel, ''); assert.equal(mig.controls.keys.slotL, 'KeyI'); noDupes(mig.controls.keys, 'migrated');
console.log('Key tests passed.');
