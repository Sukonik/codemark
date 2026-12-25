// v0.40.9.6 The Kingdom of Wisdom: one city with a Word District and a Number District, the Lionheart Guild and its Lion's Mane Inn, the Green Light Sanctum (needs a guild member), Purslane and the Green Light Chakram.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as G from '../js/state.js';
const rd = f => JSON.parse(fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8'));
G.setData(Object.fromEntries(fs.readdirSync(new URL('../data/', import.meta.url)).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5)).map(f => [f === 'businesses' ? 'biz' : f, rd('data/' + f + '.json')])));
globalThis.localStorage = { setItem() {}, getItem() { return null; } };
const fresh = () => { G.setState(G.newState('T', 'H', { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] })); G.S.followers.cap = 6; return G.S; };
const D = G.D, W = D.world, N0 = W.north.rows.length, rows = [...W.north.rows, ...W.rows], t = (x, y) => rows[y + N0][x];
assert.ok(W.places.find(p => p.id === 'wisdom_isle') && W.places.find(p => p.id === 'ws_city'), 'the island and its city');
const dock = W.docks.find(d => d.id === 'wisdom_harbor'); assert.equal(t(...dock.launch), '~');
const BLD = W.buildings.filter(b => b.id.startsWith('ws_')); assert.ok(BLD.length >= 12);
for (const id of ['ws_inn', 'ws_guild', 'ws_castle', 'ws_library', 'ws_wordmarket', 'ws_tally', 'ws_counting', 'ws_minegate', 'ws_fountain', 'ws_knights']) assert.ok(BLD.find(b => b.id === id), id);
assert.equal(BLD.find(b => b.id === 'ws_inn').name, "The Lion's Mane Inn"); assert.equal(BLD.find(b => b.id === 'ws_guild').name, 'The Lionheart Guild'); assert.equal(BLD.find(b => b.id === 'ws_inn').crest, 'lion');
const walk = c => '.,:njßƒʒgmtywde='.includes(c), seen = new Set(['487,146']), q = [[487, 146]];
while (q.length) { const [x, y] = q.pop(); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const n = [x + dx, y + dy]; if (!seen.has(n.join()) && walk(t(...n))) { seen.add(n.join()); q.push(n); } } }
for (const b of BLD) assert.ok([0, -1, 1].some(d => seen.has([b.door[0], b.door[1] + d].join())), b.id + ' reachable');
for (const id of ['ws_inn', 'ws_kitchen']) assert.ok(D.biz.shops[id]?.destination, id + ' is a destination');
// the sanctum
const dg = W.dungeons.find(d => d.id === 'green_light_sanctum'); assert.ok(dg && t(...dg.entrance) === 'H' && dg.needsPartyTag === 'lionheart'); assert.ok(G.dungeonDef('green_light_sanctum')); const boss = G.bossOf('green_light_sanctum');
assert.equal(boss.id, 'purslane'); assert.ok(boss.drops.some(d => d.weapon === 'green_light_chakram')); assert.ok(boss.pledge?.npc === 'purslane');
// the chakram: heals, luck, long reach, returns
const w = D.weapons.weapons.find(x => x.id === 'green_light_chakram'); assert.deepEqual(w.buff, ['heal', 'luck']); assert.ok(w.reach >= 240 && w.fx.return && w.ranged);
let S = fresh(); G.giveWeapon('green_light_chakram', 'found'); S.equipped = 'green_light_chakram'; const kinds = G.activeBuffs().map(b => b.kind); assert.ok(kinds.includes('heal') && kinds.includes('luck'), 'both buffs are live: ' + kinds);
// the guild: eight members, all follower eligible, any one offers the quest
const guild = D.npcs.npcs.filter(n => / Lionheart Guild/.test(n.tags || '') && n.id !== 'purslane'); assert.equal(guild.length, 8);
for (const n of guild) { assert.equal(n.quest, 'become_a_god', n.id); const f = D.followers.followers.find(x => x.id === n.id); assert.equal(f.tag, 'lionheart', n.id); }
const quest = D.quests.quests.find(x => x.id === 'become_a_god'); assert.equal(quest.title, 'To Become a God!!!'); assert.ok(quest.steps.some(s => s.wait?.flag === 'purslaneSlain'));
S = fresh(); assert.ok(!G.partyHasTag('lionheart')); S.flags.k8Open = true; G.meet('mel_lionheart'); assert.ok(G.joinParty('mel_lionheart')); assert.ok(G.partyHasTag('lionheart')); G.questWaitCheck(); assert.ok(S.flags.lionheartJoined, 'a guild member in the party sets the flag');
// Purslane: a hidden boss, then a follower who jokes about her sister
const pn = D.npcs.npcs.find(n => n.id === 'purslane'); assert.equal(pn.needsFlag, 'purslaneSlain'); const pf = D.followers.followers.find(x => x.id === 'purslane'); assert.equal(pf.weapon, 'green_light_chakram'); assert.ok(pf.talk.join.join(' ').match(/sister/));
const res = G.bossWon('purslane'); assert.ok(res.pledged && S.flags.purslaneSlain && S.weapons.includes('green_light_chakram'), 'beating her gives the chakram and she pledges');
// people
const people = D.npcs.npcs.filter(n => /Kingdom of Wisdom character/.test(n.tags || '')); assert.ok(people.length >= 16); const fem = people.filter(n => D.sprites.people[n.id].gender === 'female').length; assert.ok(fem / people.length >= 0.78, 'women ' + fem + ' of ' + people.length);
for (const n of people) { assert.ok(n.proposed, n.id); assert.ok(!/\u2014/.test(JSON.stringify(n)), n.id + ' no em dashes'); }
for (const n of people.filter(n => n.id !== 'purslane')) assert.ok('.,nj'.includes(t(n.x, n.y)), n.id + ' on open ground');
console.log('Kingdom of Wisdom tests passed:', BLD.length, 'buildings,', people.length, 'people (' + fem + ' women), the guild, the sanctum, Purslane, the Green Light Chakram.');
