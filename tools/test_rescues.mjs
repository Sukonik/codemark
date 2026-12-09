// v0.15.1 Staff tasks and Rescues.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as G from '../js/state.js';

const rd = f => JSON.parse(fs.readFileSync(new URL('../data/' + f + '.json', import.meta.url), 'utf8'));
const files = fs.readdirSync(new URL('../data/', import.meta.url)).filter(f => f.endsWith('.json')).map(f => f.replace('.json', ''));
G.setData(Object.fromEntries(files.map(f => [f === 'businesses' ? 'biz' : f, rd(f)])));
globalThis.localStorage = { setItem() {}, getItem() { return null; } };
const crest = { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] };
const fresh = () => { G.setState(G.newState('T', 'H', crest)); return G.S; };
let S = fresh(); const D = G.D, W = D.world, rows = W.rows;

// ---- data ----
const R = D.rescues; assert.ok(R.lore.length >= 4 && R.rescues.length >= 3);
assert.deepEqual(R.roles.map(r => r.id), ['servant', 'steward', 'follower', 'thane']);
for (const r of R.rescues) {
  assert.ok(['inn', 'board', 'noble', 'quest'].includes(r.source), r.id + ' source');   // 'quest': opened by a chain quest step (The Three Crowns)
  const n = D.npcs.npcs.find(x => x.id === r.hostage); assert.ok(n && n.proposed && n.rescue === r.id, r.id + ' hostage npc, proposed');
  assert.ok(D.sprites.people[r.hostage], r.id + ' hostage sprite recipe');
  assert.equal(`${n.x},${n.y}`, r.site.join(','), r.id + ' hostage stands at the site');
  for (let y = r.site[1] - 2; y <= r.site[1] + 2; y++) for (let x = r.site[0] - 2; x <= r.site[0] + 2; x++) assert.ok((r.crowns ? '.n' : '.').includes(rows[y][x]), r.id + ' site is open ground');
  for (const b of W.buildings.filter(x => !(r.base && x.base === r.base))) assert.ok(!(r.site[0] >= b.x - 4 && r.site[0] <= b.x + b.w + 4 && r.site[1] >= b.y - 4 && r.site[1] <= b.y + b.h + 4), r.id + ' site is away from ' + b.id);
  for (const c of r.captors) { assert.ok(G.enemyDef(c.enemy), c.enemy); assert.ok(D.sprites.mobs[c.enemy], c.enemy + ' sprite'); }
  if (r.source === 'noble') assert.ok(D.npcs.npcs.find(x => x.id === r.giver && x.rescueGiver === r.id), r.id + ' noble giver');
  for (const t of [r.rumor, r.brief, ...(r.thanks || []), ...(r.intro || [])]) assert.doesNotMatch(t || '', /[–—]/, 'no dashes');
  if (r.return && r.return.weapon) { assert.ok(G.weaponDef(r.return.weapon)?.unique && G.gearDef(r.return.gear)?.unique, r.id + ' unique royal rewards'); }
  assert.ok((D.sprites.people[r.hostage].age ?? 30) >= 20, 'hostages are adults');
}
for (const id of R.boards) assert.ok(D.biz.shops[id], id + ' is a shop');
assert.ok(D.staff.tasks.length >= 4 && D.staff.tasks[0].id === 'rest');

// ---- offers and the job ----
assert.deepEqual(G.rescueOffers('inn').map(r => r.id), ['millers_apprentice', 'saltby_navigator']); assert.deepEqual(G.rescueOffers('board').map(r => r.id), ['inkwell_scribe', 'greywater_cook', 'fort_smith']);
assert.deepEqual(G.rescueOffers('noble', 'cedric').map(r => r.id), ['thessaly_ravelle']); assert.deepEqual(G.rescueOffers('noble', 'hal').map(r => r.id), ['carter_caravan']); assert.deepEqual(G.rescueOffers('noble', 'nobody'), []);
assert.ok(!G.rescueHostageVisible('millers_apprentice'));
assert.ok(G.acceptRescue('millers_apprentice') && !G.acceptRescue('millers_apprentice'));
assert.ok(G.rescueHostageVisible('millers_apprentice')); assert.equal(G.captorsLeft('millers_apprentice'), 3); assert.match(G.rescueWhy('millers_apprentice'), /3 captors/);
for (let i = 0; i < 3; i++) G.rescueKill('millers_apprentice'); assert.equal(G.captorsLeft('millers_apprentice'), 0); assert.equal(G.rescueWhy('millers_apprentice'), '');
const gold0 = S.gold; const res = G.resolveRescue('millers_apprentice', { role: 'servant', bond: 'kinship' });
assert.ok(res.ok && S.gold === gold0 + 60 && S.crew.length === 1 && S.crew[0].kind === 'servant' && S.crew[0].npc === 'wynne');
assert.equal(S.rescues.millers_apprentice.state, 'done'); assert.equal(G.bondKind('wynne'), 'kinship'); assert.ok(G.relDays('wynne').kin >= 100);
assert.ok(!G.resolveRescue('millers_apprentice').ok, 'only once'); assert.ok(!G.rescueHostageVisible('millers_apprentice'));

// ---- romance and the royal return ----
S = fresh(); G.acceptRescue('thessaly_ravelle'); assert.match(G.negotiateWhy('thessaly_ravelle'), /Commerce|gold/);
S.gold = 400; S.skills.commerce = 400; assert.equal(G.negotiateWhy('thessaly_ravelle'), ''); assert.ok(G.negotiate('thessaly_ravelle')); assert.equal(S.gold, 100); assert.equal(G.captorsLeft('thessaly_ravelle'), 0);
const g1 = S.gold, r2 = G.resolveRescue('thessaly_ravelle', { role: 'return', bond: 'romance' });
assert.ok(r2.ok && S.gold === g1 + 100 + 1200); assert.ok(S.weapons.includes('ravelle_rapier') && S.gearOwned.includes('ravelle_signet')); assert.equal(S.crew.length, 0);
assert.equal(G.bondKind('thessaly'), 'romance'); assert.equal(S.rescues.thessaly_ravelle.outcome, 'returned');
S = fresh(); G.acceptRescue('inkwell_scribe'); for (let i = 0; i < 2; i++) G.rescueKill('inkwell_scribe');
assert.ok(G.resolveRescue('inkwell_scribe', { role: 'role' }).ok && S.crew[0].kind === 'servant' && S.crew[0].trust === 10, 'everyone starts as a free servant');
S = fresh(); G.acceptRescue('thessaly_ravelle'); S.rescues.thessaly_ravelle.negotiated = true; assert.ok(G.resolveRescue('thessaly_ravelle', { role: 'return' }).ok);
assert.ok(!G.rescueDef('inkwell_scribe').return, 'only royals are returned for coin');

// ---- servants and their tasks ----
S = fresh(); S.crew.push({ id: 'c1', cid: 'x', name: 'Pell', kind: 'servant', assigned: null, task: 'rest', day: 1 }, { id: 'c2', cid: 'y', name: 'Ruth', kind: 'steward', assigned: null, day: 1 });
assert.ok(G.setCrewTask('c1', 'firewood').ok); assert.ok(!G.setCrewTask('c2', 'firewood').ok, 'only servants'); assert.ok(!G.setCrewTask('c1', 'nope').ok);
assert.ok(!G.setCrewRole('c1', 'thane').ok && !G.setCrewRole('c1', 'follower').ok, 'follower and thane must be earned'); S.crew[0].trust = 5; assert.match(G.setCrewRole('c1', 'steward').msg, /Trust 30/); S.crew[0].trust = 30; assert.ok(G.setCrewRole('c1', 'steward').ok); assert.equal(S.crew[0].kind, 'steward'); assert.ok(G.setCrewRole('c1', 'servant').ok);
G.setCrewTask('c1', 'firewood'); S.gold = 100; const logs0 = S.inv.logs || 0; G.advance(1440); assert.ok((S.inv.logs || 0) >= logs0 + 3, 'firewood arrives at dawn');
G.setCrewTask('c1', 'chores'); const gg = S.gold; G.advance(1440); assert.ok(S.gold >= gg - 8 + 4 - 1, 'chores pay'); 

// ---- v0.15.2: emancipation, Trust and stewards ----
S = fresh(); const cook = G.rescueDef('greywater_cook'); assert.ok(cook.enslaved && G.rescueMeans('greywater_cook').map(m => m.id).join() === 'buyout,stealth');
G.acceptRescue('greywater_cook'); assert.match(G.meansWhy('greywater_cook', 'buyout'), /250/); assert.match(G.meansWhy('greywater_cook', 'stealth'), /night/);
S.time.min = 23 * 60; assert.equal(G.meansWhy('greywater_cook', 'stealth'), ''); assert.ok(G.useMeans('greywater_cook', 'stealth')); assert.equal(G.captorsLeft('greywater_cook'), 0);
const g0 = S.gold, e0 = { ...S.emancipation }; const rr = G.resolveRescue('greywater_cook', { role: 'role', bond: 'romance' });
assert.ok(rr.ok && S.emancipation.freed === e0.freed + 1 && S.emancipation.k1 === e0.k1 - 2 && S.emancipation.k2 === e0.k2 + 1, 'freeing lowers the nobles\' opinion and raises Lyceria\'s');
assert.equal(G.bondKind('nell_garrow'), null, 'no instant bond for the freed'); assert.equal(S.crew[0].kind, 'servant'); assert.equal(S.crew[0].freed, true);
S = fresh(); G.acceptRescue('carter_caravan'); S.rescues.carter_caravan.negotiated = true; const k2a = S.emancipation.k2; assert.ok(G.resolveRescue('carter_caravan', { role: 'safety' }).ok && S.emancipation.k2 === k2a + 5 && S.emancipation.safe === 1 && S.crew.length === 0, 'send to safety');
S = fresh(); G.acceptRescue('millers_apprentice'); S.rescues.millers_apprentice.negotiated = true; G.resolveRescue('millers_apprentice', { role: 'safety' }); assert.equal(S.emancipation.k2, 0, 'not enslaved: no standing change');
// trust: wages and time, gifts and errands
S = fresh(); G.acceptRescue('inkwell_scribe'); S.rescues.inkwell_scribe.negotiated = true; G.resolveRescue('inkwell_scribe', { role: 'role' }); const sc = S.crew[0]; S.gold = 500;
assert.equal(G.trustOf(sc), 10); G.advance(1440); assert.equal(G.trustOf(sc), 11); assert.equal(sc.days, 1);
S.inv.honey = 2; const t1 = G.trustOf(sc); assert.ok(G.giftCrew(sc.id, 'honey').ok && G.trustOf(sc) > t1); assert.ok(!G.giftCrew(sc.id, 'honey').ok, 'one gift a day');
assert.match(G.errandWhy(sc), /Planks/i); S.inv.plank = 2; const t2 = G.trustOf(sc); assert.ok(G.doErrand(sc.id).ok && G.trustOf(sc) === t2 + 15 && sc.errandDone); assert.ok(!G.doErrand(sc.id).ok);
assert.match(G.setCrewRole(sc.id, 'steward').msg, /Trust 30/); sc.trust = 40; const k2b = S.emancipation.k2; assert.ok(G.setCrewRole(sc.id, 'steward').ok && S.emancipation.k2 === k2b + 1 && S.emancipation.folk === 1, 'promotion raises standing');
// a steward builds the next stage of a plot at dawn
S.land.plots.em_millrow = { since: 1, bp: 'cottage', stage: 0, done: false, damaged: false }; assert.ok(G.assignHome(sc.id, 'em_millrow').ok); assert.ok(!G.assignHome('nope', 'em_millrow').ok);
S.inv.stone = 20; S.inv.logs = 20; S.inv.plank = 20; G.advance(1440); assert.ok(S.land.plots.em_millrow.stage >= 1, 'a stage was built while you were away');
for (let i = 0; i < 8; i++) G.advance(1440); assert.equal(S.land.plots.em_millrow.done, true, 'the steward finishes the home');

// ---- v0.15.3: Followers and Thanes ----
S = fresh(); G.acceptRescue('greywater_cook'); S.rescues.greywater_cook.negotiated = true; G.resolveRescue('greywater_cook', { role: 'role' }); S.gold = 1000; G.meet('nell_garrow');
const fc = S.crew[0]; assert.equal(fc.freed, true); assert.equal(fc.disguise, true); assert.ok(!G.followerDef('nell_garrow'), 'servants are not followers');
assert.match(G.setCrewRole(fc.id, 'follower').msg, /Trust 60/); fc.trust = 70; assert.match(G.setCrewRole(fc.id, 'follower').msg, /10 days/); fc.days = 10;
assert.ok(G.setCrewRole(fc.id, 'follower').ok && fc.kind === 'follower'); assert.ok(G.followerDef('nell_garrow')?.derived && G.followerList().some(f => f.id === 'nell_garrow'));
assert.equal(G.recruitWhy('nell_garrow'), ''); assert.ok(G.joinParty('nell_garrow') && G.partyIds().includes('nell_garrow')); assert.ok(G.followerPool('nell_garrow').length >= 6, 'they have things to say');
// openly travelling in Aldermark is noticed once a day; disguised is not
const k1p = G.EM().kingdoms.k1.places[0], pl = G.D.world.places.find(p => p.id === k1p), cx = Math.floor((pl.rect[0] + pl.rect[2]) / 2) * 32, cy = Math.floor((pl.rect[1] + pl.rect[3]) / 2) * 32;
S.pos.x = cx; S.pos.y = cy; assert.equal(G.placeNow(), k1p); assert.equal(G.k1Watch(), '', 'disguised: nobody notices'); const k1b = S.emancipation.k1;
assert.ok(G.setDisguise(fc.id, false).ok); assert.match(G.k1Watch(), /noticed/); assert.equal(S.emancipation.k1, k1b - 1); assert.equal(G.k1Watch(), '', 'once a day');
S.pos.x = 30 * 32; S.pos.y = 30 * 32; S.time.day++; assert.equal(G.k1Watch(), '', 'not in Aldermark');
// thane: needs trust, days and a title
assert.match(G.setCrewRole(fc.id, 'thane').msg, /Trust 100/); fc.trust = 100; assert.match(G.setCrewRole(fc.id, 'thane').msg, /30 days/); fc.days = 30; S.gold = 100; assert.match(G.setCrewRole(fc.id, 'thane').msg, /400 gold/); S.gold = 600;
const kb = S.emancipation.k2; assert.ok(G.setCrewRole(fc.id, 'thane').ok && fc.kind === 'thane' && fc.title && S.gold === 200 && S.emancipation.k2 === kb + 3, 'a title costs gold and raises standing');
assert.ok(G.partyIds().includes('nell_garrow'), 'a thane can still ride with you'); S.land.plots.em_millrow = { since: 1, bp: 'cottage', stage: 1, done: true, damaged: true }; assert.ok(G.assignHome(fc.id, 'em_millrow').ok);
const f3 = S.emancipation.folk; G.advance(1440); assert.ok(S.land.plots.em_millrow.damaged, 'out with you, no rounds');
S.followers.party = S.followers.party.filter(x => x !== 'nell_garrow'); const g4 = S.gold; G.advance(1440);
assert.ok(!S.land.plots.em_millrow.damaged, 'at home the thane guards the plot'); assert.equal(S.gold, g4 + G.EM().thane.gold + G.EM().support.thane - G.D.staff.kinds.thane.wage, 'and brings in coin'); assert.ok(S.emancipation.folk > f3, 'and raises your name with the townsfolk');
assert.ok(G.joinParty('nell_garrow'), 'the thane can be called back as a follower');
assert.ok(G.setCrewRole(fc.id, 'servant').ok && !G.partyIds().includes('nell_garrow') && !G.followerDef('nell_garrow'), 'stepping down leaves the party');
for (const r of G.D.rescues.roles) assert.equal(r.open, true, r.id + ' open'); for (const t of [G.EM().followerTemplate.join, ...Object.values(G.EM().followerTemplate.talk).flat(2)]) assert.doesNotMatch(String(t), /[–—]/, 'no dashes');

// ---- v0.15.4: more rescues ----
S = fresh(); S.gold = 1000; G.acceptRescue('saltby_navigator'); assert.equal(G.captorsLeft('saltby_navigator'), 3); assert.match(G.meansWhy('saltby_navigator', 'ransom'), /Commerce/i);
S.skills.commerce = { xp: 99999 }; if (G.skillLevel('commerce') >= 2) { assert.ok(G.useMeans('saltby_navigator', 'ransom') && G.captorsLeft('saltby_navigator') === 0); const rr4 = G.resolveRescue('saltby_navigator', { role: 'role', bond: 'kinship' }); assert.ok(rr4.ok && G.bondKind('isolde_marr') === 'kinship', 'not enslaved: instant kinship allowed'); }
S = fresh(); S.gold = 400; G.acceptRescue('fort_smith'); assert.equal(G.captorsLeft('fort_smith'), 3); assert.ok(G.useMeans('fort_smith', 'buyout') && S.gold === 100); const e4 = S.emancipation.k2;
assert.ok(G.resolveRescue('fort_smith', { role: 'safety' }).ok && S.emancipation.k2 === e4 + 5 && S.emancipation.freed === 1);

// ---- old saves ----
S = fresh(); const pk = G.toPacket(); delete pk.state.rescues; G.setState(G.fromPacket(JSON.stringify(pk))); assert.deepEqual(G.S.rescues, {}, 'old saves fill in'); delete pk.state.emancipation; G.setState(G.fromPacket(JSON.stringify(pk))); assert.equal(G.S.emancipation.freed, 0);
console.log('rescues ok');
