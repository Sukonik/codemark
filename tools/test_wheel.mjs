// v0.40.9.4: choose your weapon wheel slot by slot, see what a swap changed, and know which slices are chosen, automatic or borrowed.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as G from '../js/state.js';
const rd = f => JSON.parse(fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8'));
G.setData(Object.fromEntries(fs.readdirSync(new URL('../data/', import.meta.url)).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5)).map(f => [f === 'businesses' ? 'biz' : f, rd('data/' + f + '.json')])));
globalThis.localStorage = { setItem() {}, getItem() { return null; } };
G.setState(G.newState('T', 'H', { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] })); const S = G.S;
const all = G.D.weapons.weapons.map(w => w.id); S.weapons = all.slice(0, 12); S.favorites = []; S.equipped = S.weapons[0];
let slots = G.wheelSlots(); assert.equal(slots.length, 8); assert.ok(slots.every(x => x.kind === 'auto' || x.id === S.equipped), 'nothing chosen yet: automatic slices');
for (let i = 0; i < 8; i++) { const r = G.wheelAdd(S.weapons[i + 1]); assert.ok(r.ok && r.slot === i + 1, 'slot ' + (i + 1)); }
assert.equal(G.wheelChosen().length, 8); assert.ok(G.wheelSlots().every(x => x.kind === 'chosen' || x.kind === 'temp'));
assert.deepEqual(G.wheelAdd(S.weapons[10]), { ok: false, full: true }, 'a full wheel asks what to replace');
const out = G.wheelChosen()[2], inn = S.weapons[10], r = G.wheelAdd(inn, out); assert.ok(r.ok && r.slot === 3 && r.out === out); assert.equal(G.wheelChosen()[2], inn); assert.ok(!G.wheelChosen().includes(out));
assert.deepEqual({ in: S.wheelNote.in, out: S.wheelNote.out, slot: S.wheelNote.slot }, { in: inn, out, slot: 3 }, 'the swap is remembered so the game can show it');
assert.ok(G.wheelMove(inn, -1) && G.wheelSlot(inn) === 1, 'reorder'); assert.ok(G.wheelRemove(inn) && G.wheelSlot(inn) === -1 && G.wheelChosen().length === 7);
S.equipped = S.weapons[11]; assert.ok(!G.wheelChosen().includes(S.equipped)); slots = G.wheelSlots(); assert.equal(slots[slots.length - 1].id, S.equipped); assert.equal(slots[slots.length - 1].kind, 'temp', 'the wielded weapon always has a slice, marked as borrowed');
const best = G.wheelBest(); assert.equal(best.length, 8); const rank = id => ({ super: 4, epic: 3, guild: 3, ok: 1 })[G.weaponDef(id).tier] || 0; const rest = S.weapons.filter(i => !best.includes(i)); assert.ok(Math.min(...best.map(rank)) >= Math.max(...rest.map(rank)), 'the best are the strongest tiers');
// an old save with more than eight favorites keeps the first eight on the wheel and the rest in reserve
S.favorites = S.weapons.slice(0, 11); assert.equal(G.wheelChosen().length, 8); assert.equal(G.toggleFavorite(S.weapons[9]), false, 'full wheel: the sheet asks what to replace instead'); assert.equal(G.toggleFavorite(S.weapons[0]), true, 'a chosen weapon toggles off'); assert.ok(G.wheelSlot(S.weapons[0]) < 0);
console.log('Weapon wheel tests passed.');
