// v0.33 Coral Square (DRAFT): diving, the Coral Wilds and Coral Square.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as G from '../js/state.js';
const rd = f => JSON.parse(fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8'));
G.setData(Object.fromEntries(fs.readdirSync(new URL('../data/', import.meta.url)).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5)).map(f => [f === 'businesses' ? 'biz' : f, rd('data/' + f + '.json')])));
globalThis.localStorage = { setItem() {}, getItem() { return null; } };
G.setState(G.newState('T', 'H', { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] }));
const D = G.D, W = D.world, S = G.S, tile = (x, y) => W.rows[y][x];
assert.equal(W.width, 920); assert.ok(W.places.find(p => p.id === 'coral_wilds').wild, 'reef mobs only spawn where the place is wild');
for (const id of ['coral_wilds', 'coral_square']) assert.ok(W.places.find(p => p.id === id && p.underwater), id + ' is underwater');
const B = W.buildings.filter(b => b.id.startsWith('cs_')); assert.equal(B.length, 15);
for (const b of B) { assert.ok(b.keeper && b.lines.length === 2 && !/—/.test(b.lines.join('')), b.id); assert.ok(':'.includes(tile(b.door[0], b.door[1])), b.id + ' door on a path'); }
for (const id of ['cs_pinisi_armory', 'cs_warung_arus', 'cs_pasar_terapung', 'cs_balai_gamelan', 'cs_anemone_inn', 'cs_tidepool_lodge', 'cs_thatch_inn']) { const s = D.biz.shops[id]; assert.ok(s && s.sells.length, id); for (const r of s.rooms || []) assert.ok(r.fee <= 10, id + ' room'); }
// diving: a set is required, any of six colors works, and the pier and the surface point link up
const sets = Object.keys(D.items.diveGear.sets); assert.equal(sets.length, 6);
const dv = W.dives[0], sf = W.surfaces[0]; assert.equal(tile(dv.to[0], dv.to[1]), 'n'); assert.ok('=:'.includes(tile(sf.to[0], sf.to[1])));
S.pos.x = 100; S.pos.y = 100; assert.ok(!G.underwater()); assert.ok(!G.diveIn(dv).ok, 'no set, no dive');
for (const id of sets) { G.setState(G.newState('T', 'H', { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] })); G.give(id, 1); const r = G.diveIn(dv); assert.ok(r.ok, id); assert.ok(G.underwater(), id + ' underwater'); G.surfaceFrom(sf); assert.ok(!G.underwater()); }
// keys: Pak Dimas hands out a set and a key, and the warden opens the gate for either key
G.setState(G.newState('T', 'H', { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] }));
const dimas = D.npcs.npcs.find(n => n.id === 'pak_dimas'), st = G.npcStage(dimas); assert.ok(st && st.give.coral_key && st.give.dive_set_azure); G.applyStage(st, dimas); assert.ok(G.S.inv.coral_key === 1 && G.diveGearOwned()); assert.ok(!G.npcStage(dimas), 'only once');
const warden = D.npcs.npcs.find(n => n.id === 'sitti_aminah'); let w = G.npcStage(warden); assert.ok(w && w.set.includes('coralSquareOpen')); G.applyStage(w, warden); assert.ok(G.S.flags.coralSquareOpen);
G.setState(G.newState('T', 'H', { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] })); G.S.inv.scarlet_key = 1; w = G.npcStage(warden); assert.ok(w && w.has.scarlet_key === 1, 'the scarlet key works too');
assert.ok(D.world.gates.find(g => g.id === 'coral_gate_wall' && g.flag === 'coralSquareOpen'));
for (const id of ['sb_reef_shore', 'sb_scarlet_hoard']) assert.ok(D.treasure.boxes.find(b => b.id === id), id);
assert.ok(D.treasure.boxes.find(b => b.id === 'sb_scarlet_hoard').reward.items.scarlet_key);
// mobs: peaceful unless struck, gimmicks are data, hunters keep hours or hunt key-bearers
const mobs = Object.entries(D.items.enemies).filter(([, e]) => e.reef); assert.equal(mobs.length, 21);
for (const [id, e] of mobs) assert.ok(e.sprite === 'sm_' + id && e.hp > 0, id);
assert.ok(G.enemyDef('reef_parrotfish').neutral && G.enemyDef('reef_parrotfish').maxHit && G.enemyDef('mirage_octopus').thorns && G.enemyDef('key_snatcher_crab').keyHunt && G.enemyDef('great_barracuda').hours);
assert.ok(G.enemyDef('scarlet_octopus').maxHit && G.enemyDef('scarlet_octopus').tier === 'super');
for (const sp of W.spawns.filter(s => G.enemyDef(s.enemy)?.reef)) assert.ok(tile(Math.floor((sp.rect[0] + sp.rect[2]) / 2), Math.floor((sp.rect[1] + sp.rect[3]) / 2)) !== undefined);
// the siblings: free followers at the inn, no guild lock, kinship and romance open
for (const id of ['lela_thatch', 'audina_thatch', 'manuel_thatch']) { const f = G.followerDef(id); assert.ok(f && !f.guild && f.talk.romance.length === 6, id); const n = D.npcs.npcs.find(x => x.id === id); assert.ok(n && n.proposed); assert.ok(Math.hypot(n.x - D.world.buildings.find(b => b.id === 'cs_thatch_inn').door[0], n.y - 584) < 12, id + ' stands by the inn'); }
assert.equal(G.followerDef('lela_thatch').power.kind, 'pulse'); assert.equal(G.followerDef('audina_thatch').power.kind, 'dash'); assert.equal(G.followerDef('manuel_thatch').power.kind, 'ping');
for (const id of ['lela_thatch', 'audina_thatch', 'manuel_thatch']) { assert.equal(G.followerDef(id).weapon, 'ketak_harpoon', id + ' throws the harpoon'); assert.ok(G.weaponDef('ketak_harpoon').ranged, 'it is a ranged weapon'); }
assert.ok(G.followerDef('lela_thatch').heal);
const gk = D.guilds.guilds.find(g => g.id === 'ketak'); assert.ok(gk && gk.kind === 'combat' && gk.weaponId === 'ketak_harpoon'); assert.equal(G.weaponDef('ketak_harpoon').guild, 'ketak'); assert.ok(D.world.buildings.find(b => b.id === 'cs_ketak_guild').guild === 'ketak');
console.log('Coral Square tests passed.');
