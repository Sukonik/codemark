// v0.43 The Realist Hero five: Lisa Friedman, Alice Guardian, June Tide, Jean Light and Ellen Juniper as mother of June.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as G from '../js/state.js';
const rd = f => JSON.parse(fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8'));
G.setData(Object.fromEntries(fs.readdirSync(new URL('../data/', import.meta.url)).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5)).map(f => [f === 'businesses' ? 'biz' : f, rd('data/' + f + '.json')])));
globalThis.localStorage = { setItem() {}, getItem() { return null; } };
const fresh = () => { G.setState(G.newState('T', 'H', { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] })); G.S.followers.cap = 6; return G.S; };
const D = G.D, N = id => D.npcs.npcs.find(n => n.id === id), F = id => D.followers.followers.find(f => f.id === id), P = D.sprites.people;
// where they live: all early in the game, none in Kingdom 8
assert.match(N('lisa_friedman').where, /Builders/); assert.match(N('jean_light').where, /Jewel Enchanters/); assert.match(N('alice_guardian').where, /Lamplit Cup/, 'Alice is in Lyceria'); assert.match(N('june_tide').where, /Harbor Watch/, 'June is at the Saltby harbor');
const W = D.world, place = id => W.places.find(p => p.id === id).rect, inside = (n, r) => n.x >= r[0] && n.x <= r[2] && n.y >= r[1] && n.y <= r[3];
assert.ok(inside(N('alice_guardian'), place('lyceria')) && inside(N('june_tide'), place('saltby')) && inside(N('lisa_friedman'), place('yuhold')), 'early towns');
// Lisa: blond, red royal, fur-lined booties, short sword, admin, pelts
assert.equal(P.lisa_friedman.hair, '#f4d878'); assert.ok(P.lisa_friedman.costume.col.top.startsWith('#b8') && P.lisa_friedman.costume.col.boots === '#f4efe6', 'red royal with fur booties'); assert.equal(F('lisa_friedman').weapon, 'sword');
assert.equal(F('lisa_friedman').perk.xp_stewardship, 15); assert.ok(N('lisa_friedman').pelts.mink_pelt && N('lisa_friedman').pelts.fox_pelt && N('lisa_friedman').likes.includes('mink_pelt'));
let S = fresh(); G.meet('lisa_friedman'); G.joinParty('lisa_friedman'); S.inv.mink_pelt = 2; S.inv.fox_pelt = 2; const w0 = S.weapons.length;
let r = G.giveGift('lisa_friedman', 'mink_pelt'); assert.ok(r.ok && r.liked, 'she loves pelts'); assert.equal(S.pelts.length, 1); assert.equal(S.weapons.length, w0, 'nothing yet, she looks on the road');
G.advance(24 * 60); assert.equal(S.pelts.length, 0, 'she found it the next day'); assert.ok(S.weapons.length > w0, 'a new weapon arrived'); const tier = D.weapons.weapons.find(w => w.id === S.weapons[S.weapons.length - 1]).tier; assert.ok(['epic', 'super'].includes(tier), 'mink finds better blades: ' + tier);
// Jean: blonde, bulky silver armor, large blade, swimming
assert.equal(P.jean_light.outfit, 'armor'); assert.equal(P.jean_light.hair, '#f4e0a0'); assert.equal(P.jean_light.hairstyle, 'ponytail'); assert.equal(F('jean_light').weapon, 'greatsword'); assert.equal(F('jean_light').perk.swimXpPct, 5); assert.ok(D.swimming.chat.byId.jean_light.length >= 3, 'she talks about swimming');
// Alice: dark elf, lighter than Peri, lilac ponytail, red and brown leather with steel, greatsword, charges, romance
assert.equal(P.alice_guardian.species, 'elf'); assert.equal(P.alice_guardian.hair, '#c8a8f0'); assert.notEqual(P.alice_guardian.skin, P.peri_velshara.skin, 'slightly lighter than Peri'); const lum = h => parseInt(h.slice(1, 3), 16) + parseInt(h.slice(3, 5), 16) + parseInt(h.slice(5, 7), 16); assert.ok(lum(P.alice_guardian.skin) > lum(P.peri_velshara.skin) && lum(P.alice_guardian.skin) < 3 * 140, 'lighter, still dark elf skin');
assert.ok(/Peri/.test(JSON.stringify(N('alice_guardian').lines)), 'she mentions Peri'); assert.equal(F('alice_guardian').weapon, 'greatsword'); assert.ok(F('alice_guardian').charge.minFoes <= 1, 'she charges often'); assert.ok(F('alice_guardian').romFrom < 20 && F('alice_guardian').kinFrom < 10, 'quick to warm');
const ac = F('alice_guardian').charge; assert.ok(ac.askRomance.length === 3 && ac.callBackRomance.length === 3 && ac.listenMult > 1, 'after romance she listens more');
assert.ok(F('alice_guardian').talk.romance.length === 6 && /listen/.test(F('alice_guardian').talk.romance.join(' ')), 'she promises to listen');
S = fresh(); G.meet('alice_guardian'); G.joinParty('alice_guardian'); const l = G.S.markbook.met.alice_guardian; for (let i = 0; i < 9; i++) G.advance(24 * 60); assert.equal(G.offerWhy('alice_guardian', 'romance').includes('Romance opens'), false, 'romance opens after 8 days, not 20');
// June: sailor, swimmer, singer, teacher
assert.ok(P.june_tide.age >= 19 && P.ellen_juniper.age - P.june_tide.age >= 18, 'June is Ellen\'s adult daughter'); assert.equal(P.june_tide.hairstyle, 'long'); assert.notEqual(P.june_tide.hair, P.ellen_juniper.hair, 'a lighter shade than her mother'); assert.ok(lum(P.june_tide.hair) > lum(P.ellen_juniper.hair), 'lighter'); assert.equal(P.june_tide.costume.col.top, '#f4f6fa', 'white flowing dress'); assert.ok(P.june_tide.costume.extras.includes('pendant') && P.june_tide.costume.extras.includes('gems'), 'silver necklace with a sapphire');
assert.equal(F('june_tide').perk.sailPct, 10); assert.ok(F('june_tide').perk.swimXpPct && F('june_tide').perk.xp_music); assert.ok(F('june_tide').sing.length >= 5, 'sings as you quest'); assert.ok(/bards guild/i.test(JSON.stringify([N('june_tide').lines, F('june_tide').sing, F('june_tide').life])), 'encourages bards guilds');
const songs = F('june_tide').life.milestones.map(m => m.song); assert.equal(songs.length, 4); for (const sg of songs) assert.ok(D.bards.songs.find(x => x.id === sg), 'song exists ' + sg);
S = fresh(); G.meet('june_tide'); G.joinParty('june_tide'); assert.ok(!S.bards.songs.includes('saltlight_lullaby')); G.advance(3 * 24 * 60); G.followerLifeCheck(); assert.ok(S.bards.songs.includes('saltlight_lullaby'), 'she teaches Saltlight Lullaby after a day'); assert.ok(G.playSong('saltlight_lullaby'));
S.bards.songs.push('morning_swimsong'); const sp0 = G.swimSpeed(); G.playSong('morning_swimsong'); assert.ok(G.swimSpeed() > sp0, 'Morning Swimsong speeds swimming');
G.meet('ellen_juniper'); G.joinParty('ellen_juniper'); const pair = D.followers.pairs.find(q => q.a === 'ellen_juniper' && q.b === 'june_tide'); assert.ok(pair && G.nextPairTalk(), 'mother and daughter talk when together'); assert.ok(/June/.test(JSON.stringify(N('ellen_juniper').lines)), 'Ellen mentions her daughter');
for (const id of ['lisa_friedman', 'jean_light', 'alice_guardian', 'june_tide']) { assert.ok(N(id).proposed && !/\u2014/.test(JSON.stringify([N(id), F(id)])), id); assert.ok(F(id).talk.join.length === 8 && F(id).talk.romance.length === 6, id + ' banks'); }
const doc = fs.readFileSync(new URL('../docs/plans/realist-hero-five.md', import.meta.url), 'utf8'); for (const k of ['Liscia Elfrieden', 'Aisha Udgard', 'Juna Doma', 'Jeanne Euphoria', 'Excel Walter']) assert.ok(doc.includes(k), k);
console.log('Realist Hero tests passed: Lisa with pelts, Alice who charges and listens, June who sings and teaches, Jean in silver, Ellen as June\'s mother.');
