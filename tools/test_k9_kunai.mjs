// v0.46.8 Kingdom 9: the Kunai Guild: eleven members, where they stay, followers, the Storm Kunai and gift kunai.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as G from '../js/state.js';
const rd = f => JSON.parse(fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8'));
G.setData(Object.fromEntries(fs.readdirSync(new URL('../data/', import.meta.url)).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5)).map(f => [f === 'businesses' ? 'biz' : f, rd('data/' + f + '.json')])));
globalThis.localStorage = { setItem() {}, getItem() { return null; } };
const fresh = () => { G.setState(G.newState('T', 'H', { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] })); G.S.followers.cap = 6; return G.S; };
const D = G.D;
fresh(); const W = D.world, K = D.kunai, S = G.S, N = id => D.npcs.npcs.find(n => n.id === id), tile = (x, y) => W.rows[y][x];
// the roster: eleven members, six in Kagemori and five on the road, all with V9 art and a follower card
assert.equal(K.members.length, 14); assert.equal(K.village.length, 9); assert.equal(K.abroad.length, 5); assert.deepEqual([...K.village].sort(), ['elder_mori', 'ina_shinyu', 'ren_yard', 'roc_daitoshi', 'sake_daien', 'shi_mushio', 'sumi_tea', 'ten_nigeki', 'tsu_yakushi']);
const towns = new Set(K.abroad.map(id => N(id).where)); assert.equal(towns.size, 5, 'five different towns'); assert.ok([...towns].some(t => /Kingdom 8/.test(t)) && [...towns].some(t => /Kingdom 1/.test(t)) && [...towns].some(t => /Kingdom 2/.test(t)) && [...towns].some(t => /Kingdom 3/.test(t)) && [...towns].some(t => /frontier/.test(t)), 'across the kingdoms');
const V = D.platinum.jungle.village; for (const m of K.members) { const n = N(m.id), r = D.sprites.people[m.id], f = D.followers.followers.find(x => x.id === m.id); assert.ok(n && n.guild === 'kunai' && n.proposed && r && r.version === 6 && r.age >= 19 && f && f.weapon === 'kunai', m.id); assert.ok(m.stays && m.where, m.id + ' says where they stay'); assert.ok(!/\u2014/.test(JSON.stringify([n.lines, f.talk, m]))); assert.ok(f.talk.join.length === 8 && f.talk.kinship.length === 4 && f.talk.romance.length === 6, m.id + ' talk');
  if (K.village.includes(m.id)) assert.ok(n.x >= V[0] && n.x <= V[2] && n.y >= V[1] && n.y <= V[3], m.id + ' lives in Kagemori'); else { assert.ok(n.traveler && ['.', ','].includes(tile(n.x, n.y)), m.id + ' stands on open ground in their town'); assert.ok(!(n.x >= V[0] && n.x <= V[2] && n.y >= V[1] && n.y <= V[3])); } }
assert.equal(new Set(K.members.map(m => JSON.stringify(D.followers.followers.find(f => f.id === m.id).perk))).size, 14, 'fourteen different perks'); assert.equal(K.members.filter(m => D.sprites.people[m.id].gender === 'female').length, 6, 'six women and eight men, as listed'); assert.equal(D.sprites.people.ren_yard.gender, 'male', 'Ren is a man'); assert.deepEqual(K.members.map(m => N(m.id).name), ['Tsu Yakushi', 'Sake Daien', 'Roc Daitoshi', 'Ina Shinyu', 'Ten Nigeki', 'Shi Mushio', 'Elder Mori', 'Sumi', 'Ren', 'Nar Kazama', 'Ka Raiden', 'Kuri Seiren', 'Shiko Kageshi', 'Tem Ogi'], 'the names from the list');
const every = K.members.flatMap(m => { const f = D.followers.followers.find(x => x.id === m.id), t = f.talk; return [...t.join, ...t.kinship, ...t.romance, ...t.later.any, ...t.later.kinship, ...t.later.romance, ...N(m.id).lines]; }); assert.equal(new Set(every).size, every.length, 'not one line is shared between two people'); assert.ok(every.length >= 14 * 24, 'a full set each: ' + every.length);
const tsu = D.sprites.people.tsu_yakushi; assert.equal(tsu.hair, '#e6c25a', 'Tsu is blonde'); for (const id of K.members.map(m => m.id)) assert.ok(D.followers.followers.find(f => f.id === id).talk.later.any.length >= 2);
// everyone can join, no quest gate
S.followers.cap = 6; for (const id of ['tsu_yakushi', 'nar_kazama']) { G.meet(id); assert.ok(G.joinParty(id), id); }
// the board always says where they are
let L = G.kunaiRosterLines(); assert.ok(L.length === 3 && L.some(l => /Traveling with you/.test(l)) && /Emberwell|Kagemori/.test(L.join()) && L[1].includes('Sake Daien') && L[2].includes('Tem Ogi') && L[1].includes('Ren') && L[1].includes('Elder Mori') && L.every(l => !/\u2014/.test(l)), L.join('\n'));
const sg = D.platinum.signs.find(s => s.id === 'sign_kunai_board'); assert.ok(sg && sg.dynamic === 'kunai' && tile(sg.x, sg.y) !== '~');
// the Storm Kunai: Tsu, plus another guild member
const w = G.weaponDef('kagemori_stormkunai'); assert.ok(w && w.unique && w.ranged && w.buff === 'stun' && w.fx?.chain && w.reach >= 200, 'bow range, stun and shock'); G.partyIds().forEach(id => G.leaveParty?.(id));
S.followers.party = []; let r = G.kunaiClaim(); assert.ok(!r.ok && /Bring me someone/.test(r.msg)); G.meet('sake_daien'); assert.ok(G.joinParty('sake_daien')); r = G.kunaiClaim(); assert.ok(r.ok && /Sake Daien/.test(r.msg) && S.weapons.includes('kagemori_stormkunai') && G.kunaiHasStorm()); assert.ok(!G.kunaiClaim().ok, 'only once');
// gift kunai: once a day, stronger when closer
const pm = S.markbook.met.sake_daien; pm.affection = 0; S.time.day = 3; let g = G.kunaiGift('sake_daien'); assert.ok(g.ok && ['kunai', 'iron_kunai', 'reinforced_kunai'].includes(g.weapon), g.msg); assert.ok(!G.kunaiGift('sake_daien').ok, 'once a day');
pm.affection = 100; const got = []; for (let d = 4; d < 12; d++) { S.time.day = d; const x = G.kunaiGift('sake_daien'); if (x.ok) got.push(x.weapon); } assert.ok(got.length >= 4 && got.some(w2 => ['stormcall_kunai', 'legendary_kunai', 'nightfang_kunai'].includes(w2)), 'closer means better kunai: ' + got); assert.ok(!G.kunaiGift('nobody').ok);
const old = JSON.parse(JSON.stringify(S)); delete old.kunai; G.setState(old); assert.deepEqual(G.S.kunai, { claimed: false, giftDay: {} });
const wl = fs.readFileSync(new URL('../js/world.js', import.meta.url), 'utf8'); assert.ok(/kunaiMenu\(n\)/.test(wl) && /dynamic === 'kunai'/.test(wl) && /skipKunai/.test(wl)); assert.ok(fs.existsSync(new URL('../docs/lore/kunai-guild.md', import.meta.url)));
console.log('Kingdom 9 Kunai Guild tests passed: roster, followers, board, Storm Kunai, gifts.');
