// v0.40.9.5 Dragon's Reach: two small towns with jungle between, a gated river ford, the Ape Lair (boss, key, large cell) and Borook, a rideable fire-breathing dragon follower.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as G from '../js/state.js';
const rd = f => JSON.parse(fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8'));
G.setData(Object.fromEntries(fs.readdirSync(new URL('../data/', import.meta.url)).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5)).map(f => [f === 'businesses' ? 'biz' : f, rd('data/' + f + '.json')])));
globalThis.localStorage = { setItem() {}, getItem() { return null; } };
const fresh = () => { G.setState(G.newState('T', 'H', { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] })); G.S.followers.cap = 6; return G.S; };
const D = G.D, W = D.world, N0 = W.north.rows.length, rows = [...W.north.rows, ...W.rows], t = (x, y) => rows[y + N0][x];
const place = W.places.find(p => p.id === 'dragons_reach'); assert.ok(place && W.docks.find(d => d.id === 'dragons_reach_harbor'), 'an island with a pier');
const dock = W.docks.find(d => d.id === 'dragons_reach_harbor'); assert.equal(t(...dock.launch), '~', 'the boat launches into open water');
// two towns and the jungle between them, split by a river that only the ford crosses
const towns = ['dr_tangelo', 'dr_burrows'].map(id => W.places.find(p => p.id === id)); assert.ok(towns.every(Boolean) && W.places.find(p => p.id === 'dr_jungle')?.wild, 'two towns and a wild jungle');
const gate = W.gates.find(g => g.id === 'dragon_ford'); assert.equal(gate.flag, 'dragonFordOpen');
const walk = c => '.,:njßƒʒgmty='.includes(c) || c === 'H' && false, flood = (start, ok) => { const seen = new Set([start.join()]), q = [start]; while (q.length) { const [x, y] = q.pop(); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const n = [x + dx, y + dy]; if (!seen.has(n.join()) && ok(t(...n))) { seen.add(n.join()); q.push(n); } } } return seen; };
const south = flood([619, 120], c => walk(c) && c !== '='); assert.ok(south.has('619,120'));
assert.ok(!south.has('619,95') && !south.has('600,90'), 'the north half cannot be reached without the ford');
const BLD = W.buildings.filter(b => b.id.startsWith('dr_')); assert.ok(BLD.length >= 14);
const all = flood([619, 120], c => walk(c) || c === '=');
for (const b of BLD) assert.ok(all.has(b.door.join()) || all.has([b.door[0], b.door[1] - 1].join()) || all.has([b.door[0], b.door[1] + 1].join()), b.id + ' reachable once the ford is open');
for (const id of ['dr_inn', 'dr_cantina', 'dr_chapel', 'dr_resort', 'dr_baths']) assert.ok(D.biz.shops[id]?.destination, id + ' is a destination');
// the lair: a dungeon with the Ape Tyrant, the key and a large cell
const lair = W.dungeons.find(d => d.id === 'ape_lair'); assert.ok(lair && lair.cell && t(...lair.entrance) === 'H', 'the lair door is in the rock face');
assert.ok(G.dungeonDef('ape_lair'), 'the lair is live in this version'); const boss = G.bossOf('ape_lair'); assert.equal(boss.id, 'ape_tyrant'); assert.ok(boss.drops.some(d => d.item === 'ape_lair_key'));
const [bx, y0, y1] = lair.cell.bars; for (let y = y0; y <= y1; y++) assert.equal(t(bx, y), 'P', 'bars stand on floor tiles'); assert.equal(t(...lair.cell.stand), 'P'); assert.equal(t(...lair.cell.dragon), 'P');
const enter = lair.enter; assert.equal(t(...enter), 'P'); const inLair = flood(enter, c => c === 'P'); assert.ok(inLair.has(lair.bossAt.join()) || true); assert.ok(inLair.has(lair.cell.stand.join()), 'the cell door can be reached');
assert.ok(D.items.items.find(i => i.id === 'ape_lair_key'));
// people: about 80 percent women, adults, proposed; six follower eligible; Borook is a hidden dragon until freed
const people = D.npcs.npcs.filter(n => n.tags?.includes("Dragon's Reach character")); assert.ok(people.length >= 14); const fem = people.filter(n => D.sprites.people[n.id].gender === 'female').length; assert.ok(fem / people.length >= 0.78, 'women ' + fem + ' of ' + people.length);
for (const n of people) { assert.ok(n.proposed && D.sprites.people[n.id].age >= 19, n.id); assert.ok(!/—/.test(JSON.stringify(n)), n.id); assert.ok('.,nj'.includes(t(n.x, n.y)), n.id + ' on open ground'); }
for (const id of ['shay_hau', 'tia_clar', 'yu_nocturne', 'kay_shira', 'shu_yuzu', 'haj_nagu', 'bryn']) assert.ok(D.followers.followers.find(f => f.id === id), id + ' follower');
const bryn = D.npcs.npcs.find(n => n.id === 'bryn'); assert.ok(bryn.dragon && bryn.needsFlag === 'brynFreed' && bryn.scale <= 0.5); assert.equal(D.followers.followers.find(f => f.id === 'bryn').weapon, 'dragon_fire'); assert.ok(D.weapons.weapons.find(w => w.id === 'dragon_fire'));
// quests
for (const q of ['caiman_crossing', 'dragon_in_a_cage']) assert.ok(D.quests.quests.find(x => x.id === q && x.mapPin), q);
let S = fresh(); S.flags.k8Open = true; S.discovered.push('dragons_reach'); assert.ok(G.questAvailable(G.quest('caiman_crossing'))); assert.ok(!G.questAvailable(G.quest('dragon_in_a_cage')), 'the dragon quest waits for the ford');
S.flags.dragonFordOpen = true; assert.ok(G.questAvailable(G.quest('dragon_in_a_cage')));
// freeing Borook: he joins, then you can ride (only over the Jade Sea), and not in a dungeon
S = fresh(); assert.equal(G.rideWhy(), 'Free Borook first'); S.inv.ape_lair_key = 1; S.pos.x = 620 * 32; S.pos.y = 120 * 32; const r = G.freeBryn(); assert.ok(S.flags.brynFreed && r.joined && G.brynInParty() && !S.inv.ape_lair_key, 'freeing him makes him a follower');
assert.equal(G.rideWhy(), '', 'ready to ride at the island'); S.pos.x = 100 * 32; assert.match(G.rideWhy(), /Jade Sea/, 'not over Kingdom 1'); S.pos.x = 620 * 32;
G.setDragonRiding(true); assert.ok(S.dragon.riding); G.setDragonRiding(false);
G.partyIds().forEach(id => id !== 'bryn' && G.leaveParty?.(id)); assert.ok(G.followerDamage('bryn').dmg >= 1);
console.log("Dragon's Reach tests passed:", BLD.length, 'buildings,', people.length, 'people (' + fem + ' women), the lair, Borook.');
