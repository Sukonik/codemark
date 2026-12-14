// v0.38.5 Kingdom 7 properties: three prize houses, deeds, refusal and conditional occupancy.
import assert from 'node:assert/strict';
import fs from 'node:fs';
const rd = f => JSON.parse(fs.readFileSync(new URL('../data/' + f + '.json', import.meta.url), 'utf8'));
import * as G from '../js/state.js';
G.setData(Object.fromEntries(['world', 'skills', 'items', 'crops', 'businesses', 'crest', 'quests', 'npcs', 'familiar', 'magic', 'alignment', 'controls', 'addons', 'land', 'guilds', 'weapons', 'buffs', 'enchant', 'gear', 'chests', 'followers', 'music', 'boats', 'bards', 'treasure', 'sea', 'properties'].map(f => [f === 'businesses' ? 'biz' : f === 'golden_society' ? 'golden' : f, rd(f)])));
globalThis.localStorage = { setItem() {}, getItem() { return null; } };
const crest = { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] };
G.setState(G.newState('T', 'H', crest)); const S = G.S, D = G.D;
const W = D.world, N0 = W.north.rows.length, rows = [...W.north.rows, ...W.rows], tile = (x, y) => rows[y + N0]?.[x];
const P = D.properties; assert.equal(P.houses.filter(h => !h.plot.startsWith('inh_')).length, 3);
const want = { al_tiger_lily: ['deedTigerLily', 1], ly_orange_colonial: ['deedOrangeColonial', 2], tg_haven_house: ['deedHavenHouse', 5] };
for (const h of P.houses.filter(x => !x.plot.startsWith('inh_'))) {
  const def = G.plotDef(h.plot); assert.ok(def, h.plot); assert.equal(def.grant, h.deed); assert.equal(h.deed, want[h.plot][0]); assert.equal(h.kingdom, want[h.plot][1]);
  assert.ok(def.prebuilt && G.blueprint(def.prebuilt), 'comes built'); assert.ok(G.plotWhy(def).startsWith('Not for sale'));
  for (let y = def.rect[1]; y < def.rect[1] + def.rect[3]; y++) for (let x = def.rect[0]; x < def.rect[0] + def.rect[2]; x++) assert.ok('.,'.includes(tile(x, y)), `${h.plot} ground ${x},${y}`);
  for (const o of h.occupants) assert.ok(!/[–—]/.test(JSON.stringify(o)));
}
// the story hands out a deed; occupancy follows the flags
assert.equal(G.houseNote('al_tiger_lily'), 'Empty for now');
S.flags.alexBanished = true; assert.deepEqual(G.houseOccupants('al_tiger_lily'), ['alex_exile']); assert.deepEqual(G.houseOccupants('tg_haven_house'), []);
S.flags.alexSentenced = true; assert.deepEqual(G.houseOccupants('tg_haven_house'), ['alex_haven']);
assert.ok(G.awardDeed('deedTigerLily') && S.land.plots.al_tiger_lily.done, 'deed grants a built house'); assert.ok(!G.awardDeed('deedTigerLily'), 'only once');
// refusing a deed grants nothing, and stays refused
assert.ok(G.refuseDeed('deedOrangeColonial')); assert.ok(!G.awardDeed('deedOrangeColonial') && !S.land.plots.ly_orange_colonial);
assert.ok(!G.refuseDeed('deedTigerLily'), 'cannot refuse what you own');
console.log('Properties tests passed.');
