// v0.46.36.6 The Shadow Mantis: two working hotels, six commanders, 11 and 32, discovery quests.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as G from '../js/state.js';
const rd = f => JSON.parse(fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8'));
G.setData(Object.fromEntries(fs.readdirSync(new URL('../data/', import.meta.url)).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5)).map(f => [f === 'businesses' ? 'biz' : f, rd('data/' + f + '.json')])));
globalThis.localStorage = { setItem() {}, getItem() { return null; } };
const fresh = () => { G.setState(G.newState('T', 'H', { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] })); return G.S; };
const D = G.D, W = D.world, N = id => D.npcs.npcs.find(n => n.id === id), Q = id => D.quests.quests.find(q => q.id === id), SG = id => D.platinum.signs.find(s => s.id === id), tile = (x, y) => W.rows[y][x];
const O = D.shadowmantis;
// 43 order members: 11 + 32, named commanders inside the totals, hotel staff not counted
assert.equal(O.eleven.named.length + O.eleven.unnamed, 11); assert.equal(O.thirtyTwo.named.length + O.thirtyTwo.unnamed, 32); assert.equal(O.total, 43); assert.equal(11 + 32, O.total);
for (const id of [...O.eleven.named, ...O.thirtyTwo.named, ...O.ordinaryStaff]) { const n = N(id); assert.ok(n && n.proposed && D.sprites.people[id], id); assert.ok(!/[\u2013\u2014]/.test(n.lines.join(' '))); assert.ok('.,n'.includes(tile(n.x, n.y)), id + ' on open ground'); }
assert.ok(JSON.stringify(O.names).includes('Kage Kamakiri') && !/Veiled/.test(JSON.stringify([D.npcs, D.quests, O])), 'the order is the Shadow Mantis Ninja Order');
for (const id of O.ordinaryStaff) assert.ok(!/Shadow Mantis/.test(N(id).role), id + ' is ordinary staff');
// both estates are real, work as hotels before the secret, and have the planned areas
for (const b of ['mw_manor', 'mw_guest', 'mw_tea', 'mw_inner', 'mw_service', 'mw_pavilion', 'cv_manor', 'cv_wing_a', 'cv_wing_b', 'cv_tea', 'cv_residence', 'cv_workshop', 'cv_stables', 'cv_gallery']) assert.ok(W.buildings.find(x => x.id === b), b);
for (const p of ['moonwater_onsen', 'cedarveil_onsen']) { assert.ok(W.places.find(x => x.id === p) && D.worldmap.markers.some(m => m.id === p) && D.maps.towns.includes(p), p); }
for (const [id, fee] of [['sign_mw_suite', 60], ['sign_cv_suite', 50], ['sign_mw_onsen', 30], ['sign_cv_onsen', 30], ['sign_mw_tea', 15], ['sign_cv_tea', 15]]) { const s = SG(id); assert.equal(s.fee, fee); assert.ok(!s.needFlag, id + ' is public'); }
{ const S = fresh(); const s = SG('sign_mw_suite'); S.gold = 20; S.hp = 1; assert.equal(G.riftTrain(s).why, 'gold'); assert.equal(S.gold, 20, 'no charge when you cannot pay'); S.gold = 100; S.status.poison = 5; assert.ok(G.riftTrain(s).ok); assert.equal(S.gold, 40); assert.equal(S.hp, S.maxHp); assert.equal(S.status.poison, 0); assert.ok(!G.riftTrain(s).ok && S.gold === 40, 'once a day, and no second charge'); S.time.day++; S.gold = 100; assert.ok(G.riftTrain(s).ok && S.gold === 40, 'the next day you can stay again'); }
// the private wings are only opened by a lead, never by wandering in
for (const [id, need] of [['sign_mw_private', 'leadTsukishiro'], ['sign_cv_private', 'leadMorikage']]) assert.equal(SG(id).needFlag, need);
// the leads: Tsu's network (v0.46.36), Tem's warning and Ray after the Curtain
assert.ok(Q('shadows_southern_crown').reward.flags.leadTsukishiro && Q('shadows_southern_crown').reward.flags.leadMorikage); assert.ok(N('ray_mercer').stages.some(s => (s.if || []).includes('curtainKnown') && s.set.includes('leadTsukishiro') && s.set.includes('leadMorikage')));
for (const [id, lead, flag] of [['mantis_moonwater', 'leadTsukishiro', 'mantisMoonwater'], ['mantis_cedarveil', 'leadMorikage', 'mantisCedarveil']]) { const S = fresh(); const q = Q(id); assert.ok(q.kind === 'chain' && !G.questAvailable(q), 'needs the lead'); S.flags[lead] = true; assert.ok(G.questAvailable(q)); assert.ok(q.reward.flags[flag]); assert.ok(!/Hollowglass|embargo|Buzzstone/i.test(JSON.stringify(q) + JSON.stringify(N(id === 'mantis_moonwater' ? 'hiyori_tsukishiro' : 'akito_morikage').stages.filter(s => s.atQuest?.[0] === id))), 'no Hollowglass spoilers yet'); }
{ const h = N('hiyori_tsukishiro').stages.find(s => s.atQuest?.[0] === 'mantis_moonwater').lines.flat().join(' '), a = N('akito_morikage').stages.find(s => s.atQuest?.[0] === 'mantis_cedarveil').lines.flat().join(' '); assert.match(h, /eleven/i); assert.match(h, /Queen Mari personally/); assert.match(a, /thirty-two/i); assert.match(a, /defend the kingdom/); }
// nothing recruitable, no war, no coronation
{ const S = fresh(); for (const f of ['coronation', 'southernUltimatum']) assert.ok(!S.flags[f]); assert.ok(!D.followers.followers.some(f => [...O.eleven.named, ...O.thirtyTwo.named].includes(f.id))); }
console.log('Shadow Mantis tests passed: 43 members (11 and 32), two working hotels, private wings behind leads, two discovery quests, no Hollowglass yet.');
