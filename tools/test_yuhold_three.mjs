// v0.42.8 Colette Vision, Ellen Juniper and Tom Jeanchamp: three followers in different parts of Yuhold, each with a unique outfit, perk and voice.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as G from '../js/state.js';
const rd = f => JSON.parse(fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8'));
G.setData(Object.fromEntries(fs.readdirSync(new URL('../data/', import.meta.url)).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5)).map(f => [f === 'businesses' ? 'biz' : f, rd('data/' + f + '.json')])));
globalThis.localStorage = { setItem() {}, getItem() { return null; } };
const fresh = () => { G.setState(G.newState('T', 'H', { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] })); G.S.followers.cap = 6; return G.S; };
const D = G.D, W = D.world, y = W.places.find(p => p.id === 'yuhold').rect, N0 = W.north.rows.length, rows = [...W.north.rows, ...W.rows];
const IDS = ['colette_vision', 'ellen_juniper', 'tom_jeanchamp']; const spots = [];
for (const id of IDS) {
  const n = D.npcs.npcs.find(x => x.id === id), f = D.followers.followers.find(x => x.id === id), r = D.sprites.people[id];
  assert.ok(n && f && r, id); assert.ok(n.proposed && r.age >= 19, id + ' is a proposed adult');
  assert.ok(n.x >= y[0] && n.x <= y[2] && n.y >= y[1] && n.y <= y[3], id + ' lives in Yuhold'); assert.ok('.,nj%'.includes(rows[n.y + N0][n.x]), id + ' on open ground'); spots.push([n.x, n.y]);
  assert.ok(f.perk && Object.keys(f.perk).length && f.perkText, id + ' has a perk'); assert.equal(r.outfit, 'custom'); assert.ok(r.costume && r.costume.col, id + ' has its own V9 outfit');
  assert.ok(f.talk.join.length === 8 && f.talk.kinship.length === 4 && f.talk.romance.length === 6, id + ' unique dialogue banks'); assert.ok(n.lines.length === 3 && n.lines.every(l => l.length > 30), id + ' has three unique lines');
  assert.ok(G.weaponDef(f.weapon), id + ' weapon'); assert.ok(!/\u2014/.test(JSON.stringify([n, f])), id + ' no em dashes'); assert.ok(f.life?.milestones?.length, id + ' follower life');
  const reg = JSON.stringify(rd('docs/lore/characters.json').people['The 42, Yuhold three (proposed)']); assert.ok(reg.includes(n.name), id + ' is in the registry as proposed');
  assert.ok(!/Messala|Excel|Walter|Trunks|Briefs/.test(JSON.stringify([n, f, r])), 'inspiration names stay in docs');
}
for (let i = 0; i < 3; i++) for (let j = i + 1; j < 3; j++) assert.ok(Math.hypot(spots[i][0] - spots[j][0], spots[i][1] - spots[j][1]) > 20, 'they stand in different parts of town');
assert.equal(new Set(IDS.map(id => D.sprites.people[id].primary)).size, 3, 'three different outfits');
const P = D.sprites.people; assert.equal(P.tom_jeanchamp.hair, '#a8a0c8', 'Tom has purplish silver hair'); assert.equal(P.tom_jeanchamp.costume.col.top, '#2a56b8'); assert.equal(P.tom_jeanchamp.costume.col.legs, '#3a3c44', 'blue top, dark grey bottoms');
assert.ok(P.ellen_juniper.headwear === 'none' && P.ellen_juniper.hairstyle === 'long' && P.ellen_juniper.hair === '#2a4ad0', 'Ellen: royal blue flowing hair, no glasses, no headwear'); assert.equal(P.ellen_juniper.costume.top, 'robe');
assert.ok(P.colette_vision.headwear === 'glasses' && P.colette_vision.glassColor === '#3ab070' && P.colette_vision.hair === '#8a5230' && P.colette_vision.hairstyle === 'ponytail' && P.colette_vision.propColor === '#3a7af0', 'Colette: chestnut ponytail, green glasses, blue rune stick');
// perks work while they travel with you
let S = fresh(); const luck0 = G.luckBonus(), xp0 = S.skills.stewardship || 0; G.meet('colette_vision'); G.joinParty('colette_vision'); assert.equal(G.partyPerk('luckPct'), 5); assert.ok(G.luckBonus() - luck0 >= 0.05 - 1e-9); assert.equal(G.partyPerk('rangedDmg'), 1);
G.meet('ellen_juniper'); G.joinParty('ellen_juniper'); assert.equal(G.partyPerk('xp_stewardship'), 12); const before = S.skills.stewardship || 0; G.addXp('stewardship', 100); assert.ok((S.skills.stewardship || 0) - before >= 112, 'Ellen adds 12 percent stewardship XP');
G.meet('tom_jeanchamp'); G.joinParty('tom_jeanchamp'); assert.equal(G.partyPerk('meleeDmg'), 2); assert.equal(G.partyPerk('xp_melee'), 10);
// the lore doc remembers who they are based on, and says the in-game version is our own
const doc = fs.readFileSync(new URL('../docs/plans/yuhold-three.md', import.meta.url), 'utf8'); for (const k of ['Coleen Messala', 'Excel Walter', 'Trunks Briefs', 'Colette Vision', 'Ellen Juniper', 'Tom Jeanchamp']) assert.ok(doc.includes(k), 'doc names ' + k);
console.log('Yuhold three tests passed: Colette, Ellen and Tom with perks, outfits, voices and homes in three parts of town.');
