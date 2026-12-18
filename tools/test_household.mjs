// v0.38.16 Living Estates: followers live inside or outside owned homes, with capacities, a daily schedule and a way back into the party.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as G from '../js/state.js';
const rd = f => JSON.parse(fs.readFileSync(new URL('../data/' + f + '.json', import.meta.url), 'utf8'));
G.setData(Object.fromEntries(['world', 'skills', 'items', 'crops', 'businesses', 'crest', 'quests', 'npcs', 'familiar', 'magic', 'alignment', 'controls', 'addons', 'land', 'guilds', 'weapons', 'buffs', 'enchant', 'gear', 'chests', 'followers', 'music', 'boats', 'bards', 'treasure', 'sea', 'golden_society', 'estates', 'interiors', 'properties', 'furniture', 'bonds', 'occupations', 'culture', 'hevents', 'bosses', 'golden_bonds'].map(f => [f === 'businesses' ? 'biz' : f === 'golden_society' ? 'golden' : f === 'golden_bonds' ? 'goldenbonds' : f, rd(f)])));
globalThis.localStorage = { setItem() {}, getItem() { return null; } };
const crest = { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] };
G.setState(G.newState('T', 'H', crest)); const S = G.S, D = G.D; G.preferAddon('the-entourage', false);   // these rules are the classic four-follower party; The Entourage (v0.39.7.4) is on by default and raises the cap to 6
assert.deepEqual(S.household, { where: {}, activity: {}, decor: {}, weapons: {}, memories: {}, ver: {}, bond: {}, job: {}, culture: {}, overheard: {}, event: { last: 0, pending: null, seen: null } });
const old = JSON.parse(JSON.stringify(S)); delete old.household; assert.deepEqual(G.migrate(old).household.where, {}, 'old saves get the field');
const h = G.homeFor('gia_rosavelle'); assert.ok(h); assert.equal(G.homeCap(h).in, 10); assert.equal(G.homeDest(h), 'estate:gia_rosavelle');
assert.ok(!G.householdAssign('gia_rosavelle', h, 'in').ok, 'a home you do not own');
G.grantEstate('gia_rosavelle'); assert.ok(G.homeOwned(h));
S.followers.party = ['gia_rosavelle', 'kira_kingswell']; for (const id of S.followers.party) S.markbook.met[id] ||= { first: 1, last: 1, affection: 0, today: 0, todayDay: 0 };
let r = G.householdAssign('kira_kingswell', h, 'in'); assert.ok(r.ok, r.msg); assert.deepEqual(S.followers.party, ['gia_rosavelle'], 'a resident leaves the party');
assert.equal(S.followers.waiting.kira_kingswell, 'estate:gia_rosavelle'); assert.equal(G.residentsOf(h)[0].where, 'in');
S.time.min = 23 * 60; let slot = G.residentSlot('kira_kingswell'); assert.equal(slot.room, 'Bedroom'); S.time.min = 10 * 60; assert.equal(G.residentSlot('kira_kingswell').room, h.rooms[2].name);
S.time.min = 7 * 60; slot = G.residentSlot('kira_kingswell'); assert.equal(slot.room, 'Parlor');
const tx = Math.floor(slot.x / 32), ty = Math.floor(slot.y / 32); assert.ok(D.world.rows[ty][tx] !== 'H' && tx >= h.origin[0] && ty >= h.origin[1], 'stands on open floor inside the home');
const dest = G.destinations().find(d => d.id === 'estate:gia_rosavelle'); const b = D.world.buildings.find(x => x.estate === 'gia_rosavelle'); assert.deepEqual([dest.x, dest.y], [b.door[0], b.door[1] + 1], 'outside residents wait at the front door');
// capacity
for (let i = 0; i < 3; i++) { const id = ['klea_kingswell', 'kora_kingswell', 'madi_bellrose'][i]; S.followers.party.push(id); S.markbook.met[id] ||= { first: 1, last: 1, affection: 0, today: 0, todayDay: 0 }; }
G.HOME_CAP.estate.out = 1; assert.ok(G.householdAssign('klea_kingswell', h, 'out').ok); assert.ok(!G.householdAssign('kora_kingswell', h, 'out').ok, 'outside is full'); G.HOME_CAP.estate.out = 5;
// back into the party, and the cap of four still holds
S.followers.party = ['gia_rosavelle']; r = G.residentRejoin('kira_kingswell'); assert.ok(r.ok, r.msg); assert.ok(S.followers.party.includes('kira_kingswell') && !S.followers.waiting.kira_kingswell && !S.household.where.kira_kingswell);
S.followers.party = ['gia_rosavelle', 'kira_kingswell', 'kora_kingswell', 'madi_bellrose']; delete S.household.where.klea_kingswell; S.followers.waiting.klea_kingswell = 'estate:gia_rosavelle'; assert.ok(!G.residentRejoin('klea_kingswell').ok, 'party full');
assert.ok(G.propertyList().some(p => p.dest === 'estate:gia_rosavelle'));
// v0.38.22 furniture, weapon wall, memories, activities
const hh = G.homeFor('gia_rosavelle'); assert.ok(hh.slots.length >= 12 && hh.mounts.length === 6 && hh.plaques.length === 6);
const f0 = D.furniture.items[0]; S.gold = 1000; assert.ok(G.furnPlace(hh, hh.slots[0].id, f0.id).ok); assert.equal(S.gold, 1000 - f0.price); assert.equal(G.decorAt(hh, hh.slots[0].id), f0.id); assert.equal(S.household.ver[hh.id], 1);
assert.equal(G.homeStats(hh).comfort, D.furniture.comfort[f0.cat]); assert.ok(G.furnRemove(hh, hh.slots[0].id).ok); assert.equal(S.gold, 1000 - f0.price + Math.round(f0.price * 0.5));
S.gold = 5; assert.ok(!G.furnPlace(hh, hh.slots[0].id, 'piano').ok, 'cannot afford it'); assert.ok(!G.furnPlace(hh, 'nope', f0.id).ok);
S.weapons.push('sword'); assert.ok(G.mountSet(hh, 0, 'sword').ok); assert.equal(S.household.weapons[hh.id][0], 'sword'); assert.ok(S.weapons.includes('sword'), 'the weapon stays yours');
const h2 = G.homeFor('rena_hartwell'); G.grantEstate('rena_hartwell'); assert.ok(G.mountSet(h2, 1, 'sword').ok); assert.equal(S.household.weapons[hh.id][0], null, 'a weapon hangs in one place at a time');
assert.ok(!G.mountSet(hh, 0, 'no_such_weapon').ok);
assert.ok(G.memoryOptions().some(o => o.key === 'h:house')); assert.ok(G.memorySet(hh, 0, 'h:house').ok); assert.ok(!G.memorySet(hh, 0, 'f:nobody').ok);
S.followers.party = ['gia_rosavelle']; S.followers.waiting.kora_kingswell = 'estate:gia_rosavelle'; S.household.where.kora_kingswell = 'in'; S.markbook.met.kora_kingswell ||= { first: 1, last: 1, affection: 0, today: 0, todayDay: 0 };
G.residentActSet('kora_kingswell', 'read'); S.time.min = 10 * 60; assert.equal(G.residentSlot('kora_kingswell').room, 'Front hall', 'a chosen activity beats the hour'); G.residentActSet('kora_kingswell', null); assert.notEqual(G.residentSlot('kora_kingswell').room, 'Front hall');
// v0.38.23 household bonds
S.time.min = 19 * 60; S.followers.waiting.kora_kingswell = 'estate:gia_rosavelle'; S.household.where.kora_kingswell = 'in'; const kf = G.followerDef('kora_kingswell');
let opts = G.bondOptions('kora_kingswell'); assert.ok(opts.find(o => o.id === 'cook').ok && opts.find(o => o.id === 'hearth').ok); assert.ok(!opts.find(o => o.id === 'dance').ok, 'dancing is for romance'); assert.ok(!opts.find(o => o.id === 'breakfast').ok, 'breakfast is a morning thing');
const m = S.markbook.met.kora_kingswell, a0 = m.affection; let r2 = G.bondDo('kora_kingswell', 'cook'); assert.ok(r2.ok && m.affection === a0 + 4 && r2.lines.length >= 2);
assert.ok(!G.bondDo('kora_kingswell', 'cook').ok, 'once a day each'); assert.ok(G.bondDo('kora_kingswell', 'hearth').ok); S.gold = 100; assert.ok(G.bondDo('kora_kingswell', 'celebrate').ok); assert.equal(S.gold, 50);
assert.ok(!G.bondDo('kora_kingswell', 'read').ok, 'three a day at most'); S.time.day += 1; assert.ok(G.bondDo('kora_kingswell', 'read').ok, 'a new day');
G.rel('kora_kingswell').bond.romance = true; S.time.min = 18 * 60; assert.ok(G.bondOptions('kora_kingswell').find(o => o.id === 'dance').ok); assert.ok(!G.bondOptions('kora_kingswell').find(o => o.id === 'sunset').ok, 'the sunset is for the garden, outside');
for (const o of G.BONDS().activities) for (const k of Object.values(o.say)) for (const l of k) assert.ok(!/—/.test(l), o.id);
// v0.38.24 occupations
{ const h = G.homeFor('gia_rosavelle'); S.followers.waiting.kora_kingswell = 'estate:gia_rosavelle'; S.household.where.kora_kingswell = 'in';
  assert.ok(G.jobFit('kora_kingswell', 'steward', h) === '' && G.jobFit('kora_kingswell', 'guard', h) !== '', 'a guard has to be a fighter');
  assert.ok(G.jobSet('kora_kingswell', 'steward').ok); assert.equal(G.stewardMult('gia_rosavelle'), 1.1);
  S.followers.waiting.klea_kingswell = 'estate:gia_rosavelle'; S.household.where.klea_kingswell = 'in'; assert.ok(!G.jobSet('klea_kingswell', 'steward').ok, 'one steward per home');
  assert.ok(G.jobSet('klea_kingswell', 'cook').ok); S.inv.grain = 5; S.time.day += 1; S.time.min = 5 * 60 + 50; G.advance(20); assert.equal(S.inv.grain, 3); assert.equal(S.inv.bread, 2, 'grain became bread, and no more');
  assert.ok(G.jobSet('klea_kingswell', null).ok && !G.jobOf('klea_kingswell')); assert.ok(!G.jobSet('gia_rosavelle', 'cook').ok, 'only residents');
  for (const j of G.OCC().jobs) assert.ok(!/—/.test(j.text)); }
// v0.38.25 cultural activities
{ const h = G.homeFor('gia_rosavelle'), a = G.cultureDef(h); assert.ok(a && a.keepsake); const D2 = G.D; assert.equal(Object.keys(D2.culture.activities).length, 20);
  for (const hm of G.interiors()) { assert.ok(G.cultureDef(hm), hm.id + ' has an activity'); assert.ok(hm.features.some(f => f.kind === 'culture'), hm.id + ' has the feature'); }
  const x0 = S.skills?.gemcutting?.xp ?? 0; const r = G.cultureDo(h); assert.ok(r.ok && r.first && S.inv[a.keepsake.id] === 1); assert.ok(!G.cultureDo(h).ok, 'once a day'); S.time.day += 1; const r2 = G.cultureDo(h); assert.ok(r2.ok && !r2.first && S.inv[a.keepsake.id] === 1, 'one keepsake only');
  assert.ok(G.memoryOptions().some(o => o.key === 'k:' + a.keepsake.id), 'keepsakes hang on the memory wall'); assert.ok(G.memorySet(h, 3, 'k:' + a.keepsake.id).ok);
  for (const v of Object.values(D2.culture.activities)) for (const t of [v.intro, v.result, v.label, v.keepsake.blurb]) assert.ok(!/—/.test(t)); }
// v0.38.26 household events
{ const h = G.homeFor('gia_rosavelle'); for (const ev of G.HEV().events) { for (const t of [ev.name, ...ev.lines, ev.ask?.text, ev.ask?.yes, ev.ask?.no].filter(Boolean)) assert.ok(!/—/.test(t), ev.id); }
  S.followers.waiting.kora_kingswell = 'estate:gia_rosavelle'; S.household.where.kora_kingswell = 'in'; S.household.event = { last: 0, pending: null }; const orig = Math.random; Math.random = () => 0.1; S.time.day = 20; S.time.min = 5 * 60 + 50; G.advance(20); Math.random = orig;
  const p = G.pendingEvent(); assert.ok(p && p.h.id === h.id, 'an event is waiting at the home that has residents'); const gold0 = S.gold, hp0 = S.hp; const r = G.eventFinish(true); assert.ok(r && !G.pendingEvent() && S.household.event.last === S.time.day);
  S.time.day += 1; Math.random = () => 0.1; S.time.min = 5 * 60 + 50; G.advance(20); Math.random = orig; assert.ok(!G.pendingEvent(), 'not again for a few days'); S.time.day += 3; Math.random = () => 0.1; S.time.min = 5 * 60 + 50; G.advance(20); Math.random = orig; assert.ok(G.pendingEvent(), 'a new one after three days');
  S.household.event.pending.day -= 10; S.time.day += 0; G.eventFinish(false); assert.ok(!G.pendingEvent()); }
// v0.38.27 trophies and the victory celebration
{ const h = G.homeFor('gia_rosavelle'); S.household.event = { last: 0, pending: null, seen: null }; S.time.day = 60; S.time.min = 5 * 60 + 50; G.advance(20); assert.ok(Array.isArray(S.household.event.seen), 'old saves start from what they already beat');
  S.dungeons.cleared.salt_knight = true; S.time.day += 1; S.time.min = 5 * 60 + 50; G.advance(20); const p = G.pendingEvent(); assert.ok(p && p.e.id === 'victory' && p.boss === 'salt_knight', 'a boss victory is celebrated');
  assert.ok(G.memoryOptions().some(o => o.key === 'b:salt_knight'), 'the boss trophy can hang on the wall'); assert.ok(G.memorySet(h, 4, 'b:salt_knight').ok); G.eventFinish(true); }
// v0.38.28 Golden bonds
{ const GB = G.D.goldenbonds; assert.equal(Object.keys(GB.members).length, 16); for (const [id, m] of Object.entries(GB.members)) { assert.ok(m.kinship2.length === 3 && m.romance2.length === 3, id); for (const l of [...m.kinship2, ...m.romance2]) assert.ok(!/—/.test(l), id); }
  const h = G.homeFor('gia_rosavelle'); for (const id of ['kira_kingswell', 'klea_kingswell']) { S.followers.waiting[id] = 'estate:gia_rosavelle'; S.household.where[id] = 'in'; }
  S.household.overheard = {}; const ov = G.overhear(h, 'kira_kingswell'); assert.ok(ov && ov.length === 2, 'sisters in one home chat'); assert.ok(!G.overhear(h, 'kira_kingswell'), 'once a day per home'); delete S.followers.waiting.klea_kingswell; delete S.followers.waiting.kora_kingswell; S.time.day += 1; assert.ok(!G.overhear(h, 'kira_kingswell'), 'needs a mate');
  const f = id => G.followerPool(id).length; S.followers.waiting.kora_kingswell = 'estate:gia_rosavelle'; const m = G.rel('kora_kingswell'); m.bond.kinship = true; m.travel.actualDays = 10; const n1 = f('kora_kingswell'); m.travel.actualDays = 45; assert.ok(f('kora_kingswell') > n1, 'deeper kinship lines after 40 days'); m.bond.romance = true; m.travel.actualDays = 70; assert.ok(f('kora_kingswell') > n1 + 3, 'and romance lines after 60'); }
// v0.38.29 MarkBook profiles for the Golden Society
{ const roll = G.goldenRoll(); assert.equal(roll.length, 16); for (const p of roll) { assert.ok(p.estate && p.ring && p.ring.name && p.quest && p.bond && p.lives, p.id); assert.ok(!/—/.test(p.quest + p.politics), p.id); }
  const k = G.goldenProfile('kora_kingswell'); assert.equal(k.group, 'The Kingswell sisters'); assert.deepEqual(k.mates.sort(), ['kira_kingswell', 'klea_kingswell']); assert.equal(k.ring.owned, false); assert.ok(k.keepsake && !k.keepsake.owned); assert.equal(k.quest, 'Starts when you seal romance');
  G.giveGear('ring_gs_kora_kingswell'); assert.ok(G.goldenProfile('kora_kingswell').ring.owned); assert.equal(G.goldenProfile('tova'), null, 'only Golden Society members'); }
console.log('Household tests passed.');
