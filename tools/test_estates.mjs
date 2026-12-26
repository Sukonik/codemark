// Golden Society estate engine (v0.37.4): recruit -> deed -> daily income -> ledger -> crests.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as G from '../js/state.js';

const rd = f => JSON.parse(fs.readFileSync(new URL('../data/' + f + '.json', import.meta.url), 'utf8'));
G.setData(Object.fromEntries(['world', 'skills', 'items', 'crops', 'businesses', 'crest', 'quests', 'npcs', 'familiar', 'magic', 'alignment', 'controls', 'addons', 'land', 'guilds', 'weapons', 'buffs', 'enchant', 'gear', 'chests', 'followers', 'music', 'boats', 'bards', 'treasure', 'sea', 'golden_society', 'estates'].map(f => [f === 'businesses' ? 'biz' : f === 'golden_society' ? 'golden' : f, rd(f)])));
globalThis.localStorage = { setItem() {}, getItem() { return null; } };
const crest = { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] };
G.setState(G.newState('T', 'H', crest)); const S = G.S, D = G.D; S.gold = 0;
const ids = D.golden.members.map(m => m.id);
assert.equal(ids.length, 16);

// data: every member has a follower entry, an estate, a ware item that exists and an NPC
for (const m of D.golden.members) {
  const f = G.followerDef(m.id), e = G.estateDef(m.id), it = G.item(e?.ware);
  assert.ok(f && f.society, m.id + ' follower'); assert.ok(e, m.id + ' estate'); assert.ok(it, m.id + ' ware exists');
  assert.deepEqual(e.gold, m.gold); assert.ok(!f.guild && !f.duel && !f.rescue, m.id + ' has no gate');
  assert.ok(G.npcInfo(m.id)?.proposed, m.id + ' npc is proposed');
  assert.ok(!/—|–/.test(JSON.stringify(f.talk) + f.join), m.id + ' no em dashes');
}
assert.deepEqual(S.estates, { owned: {}, inherit: {}, warmed: {} });

// recruiting needs no romance and no quest, and hands you the deed
G.meet('gia_rosavelle'); assert.equal(G.recruitWhy('gia_rosavelle'), '');
assert.ok(G.joinParty('gia_rosavelle'));
assert.ok(G.estateOwned('gia_rosavelle')); assert.equal(G.estateIds().length, 1);
assert.ok(S.crestBox.awards.includes('society:golden'), 'Golden Society Crest on the first estate');
assert.ok(!S.crestBox.awards.includes('society:sovereign'));
assert.equal(G.grantEstate('gia_rosavelle'), false, 'one deed per estate');

// income at dawn, within range, even while the member is in the party or at the estate
S.time.min = 5 * 60 + 50; const before = S.gold; G.advance(20);
const e = S.estates.owned.gia_rosavelle, [lo, hi] = G.estateDef('gia_rosavelle').gold;
assert.ok(e.today.gold >= lo && e.today.gold <= hi, 'income in range'); assert.equal(S.gold - before, e.today.gold);
assert.equal(e.ledger.length, 1); assert.equal(e.lifetime, e.today.gold); assert.ok(e.customers > 0);
assert.ok(S.books.days.at(-1).lines.some(l => l.id === 'estate:gia_rosavelle'), 'shows in Daily Profits');

// sending to the estate: the member leaves the party and the estate still pays
assert.ok(G.destinations().some(d => d.id === 'estate:gia_rosavelle'));
assert.ok(G.sendToProperty('gia_rosavelle', 'estate:gia_rosavelle')); assert.deepEqual(G.partyIds(), []);
assert.equal(G.waitingSpot('gia_rosavelle').length, 2);
const g1 = S.gold; G.advance(1440); assert.ok(S.gold > g1, 'pays while waiting at home'); assert.equal(e.ledger.length, 2);

// ledger keeps 14 days
for (let i = 0; i < 20; i++) G.advance(1440); assert.equal(e.ledger.length, 14);

// shop, banner, bed range
S.gold = 10; assert.equal(G.estateBuy('gia_rosavelle').ok, false);
S.gold = 1000; assert.ok(G.estateBuy('gia_rosavelle').ok); assert.equal(S.inv.gs_gia, 1);
assert.ok(G.estateBanner('gia_rosavelle', 'azure')); assert.equal(G.estateBanner('gia_rosavelle', 'nope'), false);
const n = G.npcInfo('gia_rosavelle'); S.pos = { x: n.x * 32, y: n.y * 32 }; assert.ok(G.estateNear('gia_rosavelle'));
S.pos = { x: 5 * 32, y: 5 * 32 }; assert.equal(G.estateNear('gia_rosavelle'), false);
assert.equal(G.estateCards().length, 1);

// all sixteen: party stays capped at four, the Sovereign crest arrives with the last estate
for (const id of ids) {
  G.meet(id); if (G.estateOwned(id)) continue;
  while (G.partyIds().length >= 4) G.sendToProperty(G.partyIds()[0], 'home');
  assert.ok(G.joinParty(id), id + ' joins: ' + G.recruitWhy(id));
  assert.ok(G.partyIds().length <= 4);
}
assert.equal(G.estateIds().length, 16); assert.ok(S.crestBox.awards.includes('society:sovereign'));
const g2 = S.gold; G.advance(1440 + 400);
const got = S.gold - g2, min = D.golden.members.reduce((a, m) => a + m.gold[0], 0), max = D.golden.members.reduce((a, m) => a + m.gold[1], 0);
assert.ok(got >= min && got <= max * 2, `16 estates pay ${got}`);

// saves: an old save with no estates fills in, a new one round-trips
const old = JSON.parse(JSON.stringify(S)); delete old.estates;
const loaded = G.migrate ? G.migrate(old) : old; assert.ok(loaded.estates && loaded.estates.owned);
// v0.38.14: estates on the street and the four family homes
{
  const Dd = G.D, st = [...new Set(Object.values(Dd.estates.members).filter(m => !m.society).map(m => m.look))]; assert.equal(st.length, 16, 'sixteen different country looks');
  for (const id of Object.keys(Dd.estates.members).filter(i => !Dd.estates.members[i].society)) { const b = rd('world').buildings.find(x => x.estate === id); assert.ok(b && b.look.startsWith('c_') && b.name === Dd.estates.members[id].estate, id); }
  assert.equal(Dd.estates.inherit.length, 4);
  for (const h of Dd.estates.inherit) { const p = rd('land').plots.find(x => x.id === h.plot); assert.ok(p && p.showBuilt && p.prebuilt === h.plot && rd('land').blueprints.find(x => x.id === h.plot).look.startsWith('c_')); assert.ok(rd('properties').houses.some(x => x.plot === h.plot && x.deed === h.deed)); }
}
{ const all = G.estateList(); assert.equal(all.length, 32, '16 Golden Society and 16 Platinum Society estates'); assert.ok(all.every(e => e.estate && e.kingdom && e.owner), 'every estate can be listed in the dropdown'); }
console.log('Estate tests passed.');
