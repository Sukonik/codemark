// v0.46.7 Kingdom 9: living estates (deeds, daily profits, interiors), 14 adoptable pets and 16 partnerships.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as G from '../js/state.js';
const rd = f => JSON.parse(fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8'));
G.setData(Object.fromEntries(fs.readdirSync(new URL('../data/', import.meta.url)).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5)).map(f => [f === 'businesses' ? 'biz' : f, rd('data/' + f + '.json')])));
globalThis.localStorage = { setItem() {}, getItem() { return null; } };
const fresh = () => { G.setState(G.newState('T', 'H', { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] })); G.S.followers.cap = 6; return G.S; };
const D = G.D;
fresh(); const W = D.world, P = D.platinum, S = G.S, N = id => D.npcs.npcs.find(n => n.id === id), tile = (x, y) => W.rows[y][x];
const ids = P.sites.map(s => s.member); S.followers.cap = 6;
// 1. estates: every manor is an estate with a deed, wares, a culture activity and a walk-in interior
for (const s of P.sites) { const d = G.estateDef(s.member); assert.ok(d && d.society === 'platinum' && d.kingdom === 9 && d.estate === s.manor && d.gold[0] === s.gold[0] && d.gold[1] === s.gold[1], s.member);
  const b = W.buildings.find(x => x.id === 'pt_manor_' + s.id); assert.equal(b.estate, s.member); assert.ok(b.lines.some(l => /deed passes to you/.test(l)) && !b.lines.some(l => /\u2014/.test(l)));
  assert.ok(D.items.items.some(i => i.id === d.ware) && D.items.items.some(i => i.id === 'ks_pt_' + s.member), 'ware and keepsake items'); assert.ok(D.culture.activities[s.member], 'a signature activity');
  const h = G.homeFor(s.member); assert.ok(h && h.id === 'est_' + s.member && h.features.some(f => f.kind === 'culture') && h.features.filter(f => f.kind === 'note').length >= 2 && h.rooms[2].name, s.member + ' interior'); assert.equal(h.out[0], b.door[0]); assert.equal(h.out[1], b.door[1] + 1); }
assert.equal(G.estateList().filter(e => G.estateDef(e.id).society === 'platinum').length, 16); assert.equal(new Set(P.sites.map(s => G.homeFor(s.member).origin.join())).size, 16, 'sixteen distinct blocks');
// the deed arrives when a member joins; the daily profit lands at dawn; counts are per society
const sum = P.sites.reduce((a, s) => a + (s.gold[0] + s.gold[1]) / 2, 0); assert.ok(sum >= 2135 / 1.3 && sum <= 3220, 'proposed plan range: ' + sum);
S.followers.cap = 8; for (const id of ids.slice(0, 3)) { G.meet(id); assert.ok(G.joinParty(id), id); assert.ok(G.estateOwned(id), id + ' deed'); } assert.equal(Object.keys(S.estates.owned).length, 3);
assert.ok(S.log.some(l => /\(3 of 16\)/.test(l.text || l)), 'counts within the Platinum Society');
const g0 = S.gold; G.advance(24 * 60); const earned = S.gold - g0; const lo = ids.slice(0, 3).reduce((a, id) => a + G.estateDef(id).gold[0], 0); assert.ok(earned >= lo, `daily profits ${earned} >= ${lo}`);
S.gold = 1000; const w0 = G.estateBuy(ids[0]); assert.ok(w0.ok && S.inv['pt_ware_' + ids[0]] === 1);
// 2. pets: 14 adoptable, 8 dogs and 6 cats, never sold
const pets = G.regionalPets().filter(c => c.id.startsWith('pt_pet_')); assert.equal(pets.length, 14); assert.equal(pets.filter(c => G.petKind(c.breed) === 'dog').length, 8); assert.equal(pets.filter(c => G.petKind(c.breed) === 'cat').length, 6); assert.deepEqual(['Rhythm', 'Splash', 'Echo', 'Pixel', 'Bass', 'Melody', 'Sage', 'Velvet', 'Diamond', 'Lucky', 'Ruby', 'Emerald', 'Luna', 'Orchid'].sort(), pets.map(c => c.name).sort());
for (const c of pets) { assert.ok(D.sprites.animals[c.breed] && G.petDef(c.breed) && G.petDef(c.breed).adoptOnly, c.id + ' art and definition'); const o = N(c.owner); assert.ok(o && ids.includes(c.owner), 'owned by a Society member'); assert.ok(['.', ','].includes(tile(c.x, c.y)), c.id + ' stands on open ground'); assert.ok(Math.hypot(c.x - o.x, c.y - o.y) <= 8, c.id + ' near its owner'); }
assert.ok(!G.petDefs('dog').some(b => b.id.startsWith('pt_')) && !G.petDefs('cat').some(b => b.id.startsWith('cat_pt_')), 'not for sale and not in the starting dog choice');
assert.deepEqual(['gene_bowman', 'benji_goldman', 'willow_moonvale', 'amy_zandy', 'dia_valentine', 'ashley_luna'].sort(), pets.filter(c => G.petKind(c.breed) === 'cat').map(c => c.owner).sort());
const luna = pets.find(c => c.name === 'Luna'); assert.ok(G.regionalAdoptionWhy(luna.id, luna.owner), 'not before you are acquainted'); S.pets.petted[luna.id] = 3; S.pos.x = luna.x * 32 + 16; S.pos.y = luna.y * 32 + 24; assert.equal(G.regionalAdoptionWhy(luna.id, luna.owner), null); const ad = G.regionalAdopt(luna.id, luna.owner); assert.ok(ad.ok && G.petHas('cat_pt_british_blue') && G.petsOwned('cat') >= 1);
// 3. partnerships
const inv = G.investments().filter(i => i.society === 'platinum'); assert.equal(inv.length, 16); for (const i of inv) { assert.ok(ids.includes(i.npc) && i.cost >= 1100 && i.daily >= 36 && i.daily * 25 <= i.cost + 800 && i.pitch.length === 2 && i.thanks.length === 2 && i.later, i.id); assert.equal(G.investmentFor(i.npc).id, i.id); assert.ok(!/\u2014/.test(JSON.stringify(i))); }
S.gold = 10000; const pi = G.investmentFor('sean_carnival'); assert.ok(G.invest(pi.id).ok && S.gold === 10000 - pi.cost && !G.invest(pi.id).ok); const g1 = S.gold; G.advance(24 * 60); assert.ok(S.gold - g1 >= pi.daily, 'the partnership pays at dawn');
// old saves keep working
const old = JSON.parse(JSON.stringify(S)); G.setState(old); assert.ok(G.estateOwned(ids[0]) && Object.keys(G.S.estates.owned).length === 3);
const fresh2 = G.newState('T', 'H', { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] }); G.setState(fresh2); assert.equal(Object.keys(G.S.estates.owned).length, 0);
console.log('Kingdom 9 manors tests passed: 16 estates, interiors, 14 pets, 16 partnerships.');
