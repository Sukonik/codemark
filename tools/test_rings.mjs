// v0.38.21 Signature rings: sixteen romance quests, caches, rings (+21 health and a perk each) and the engine behind the perks.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as G from '../js/state.js';
const rd = f => JSON.parse(fs.readFileSync(new URL('../data/' + f + '.json', import.meta.url), 'utf8'));
G.setData(Object.fromEntries(['world', 'skills', 'items', 'crops', 'businesses', 'crest', 'quests', 'npcs', 'familiar', 'magic', 'alignment', 'controls', 'addons', 'land', 'guilds', 'weapons', 'buffs', 'enchant', 'gear', 'chests', 'followers', 'music', 'boats', 'bards', 'treasure', 'sea', 'golden_society', 'estates', 'interiors', 'ringperks'].map(f => [f === 'businesses' ? 'biz' : f === 'golden_society' ? 'golden' : f, rd(f)])));
globalThis.localStorage = { setItem() {}, getItem() { return null; } };
const crest = { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] };
G.setState(G.newState('T', 'H', crest)); const S = G.S, D = G.D;
const ids = D.golden.members.map(m => m.id); assert.equal(ids.length, 16);
const perks = new Set();
for (const id of ids) {
  const f = D.followers.followers.find(x => x.id === id), q = f?.quest; assert.ok(q, id + ' has a romance quest');
  const ring = D.gear.gear.find(g => g.id === q.reward.gear); assert.ok(ring && ring.slot === 'ring' && ring.stat.maxHp === 21 && ring.perk && ring.member === id, id + ' ring');
  assert.ok(D.ringperks[ring.perk]?.text, ring.perk); perks.add(ring.perk);
  assert.ok(D.items.items.find(i => i.id === q.item)?.quest, 'quest item'); const c = D.world.caches.find(c => c.id === q.cache); assert.ok(c, 'cache');
  assert.ok('.%'.includes([...D.world.north.rows, ...D.world.rows][c.y + D.world.north.rows.length][c.x]), id + ' cache on open ground');
  assert.equal(q.cutscene.lines.length, 3); for (const t of [q.accept, q.clue, q.found, ring.blurb, ...q.cutscene.lines.map(l => l[1])]) assert.ok(!/—/.test(t), id);
  assert.ok(D.npcs.npcs.find(n => n.id === id).hideFlag === 'away_' + id);
}
assert.equal(perks.size, 16, 'sixteen different perks');
assert.ok(G.spell('red.vocalblast')?.stunSecs);
// engine
const wear = id => { G.giveGear(id); }; const ringOf = m => 'ring_gs_' + m;
S.gold = 0; wear(ringOf('rena_hartwell')); assert.equal(S.maxHp, 20 + 21); assert.ok(G.hasPerk('regen_drops')); assert.equal(G.perkVal('regen_drops', 'regen', 1), 2);
wear(ringOf('vera_highgarden')); const sp = { mana: 15 }; assert.equal(G.manaCost(sp), 8, 'half mana');
wear(ringOf('gia_rosavelle')); assert.equal(G.coinMult(), 3); const g0 = S.gold; G.claimLoot({ kind: 'gold', n: 20 }); assert.equal(S.gold - g0, 60);
wear(ringOf('bella_kingsley')); assert.ok(S.magic.known.includes('red.vocalblast'), 'the ring teaches Vocal Blast');
// estates pay double (Kira)
G.grantEstate('gia_rosavelle'); S.gear.ring1 = ringOf('kira_kingswell'); G.giveGear(ringOf('kira_kingswell')); S.gear.ring2 = ringOf('kira_kingswell'); S.gear.ring3 = null; assert.equal(G.perkVal('estate2', 'mult', 1), 2);
// envoy (Priya)
G.setState(G.newState('T', 'H', crest)); const S2 = G.S; G.giveGear(ringOf('priya_chandara')); assert.ok(G.hasPerk('envoy'));
assert.ok(G.envoyWhy(1).includes('traveling'), 'she has to be with you');
S2.markbook.met.priya_chandara = { first: 1, last: 1, affection: 0, today: 0, todayDay: 0 }; S2.followers.party = ['priya_chandara']; const r = G.envoySend(3); assert.ok(r.ok, r.msg); assert.ok(!S2.followers.party.includes('priya_chandara') && S2.flags.away_priya_chandara);
assert.ok(!G.envoySend(2).ok, 'only one away at a time'); S2.time.day += 2; S2.time.min = 5 * 60 + 50; G.advance(20); assert.equal(S2.rings.standing[3], 10); assert.ok(!S2.flags.away_priya_chandara && !S2.rings.envoy, 'back after two days');
// weekly and daily gifts
G.setState(G.newState('T', 'H', crest)); const S3 = G.S; G.giveGear(ringOf('stella_highgarden')); G.giveGear(ringOf('cora_kestrel')); const before = S3.gearOwned.length, wb = S3.weapons.length;
S3.time.day += 8; S3.time.min = 5 * 60 + 50; G.advance(20); assert.ok(S3.gearOwned.length > before || S3.gold > 0, 'a new outfit or its gold'); assert.ok(S3.weapons.length > wb || S3.gold > 0, 'a weekly weapon');
assert.equal(G.gearStat('damage') >= 6, true, "Cora's ring adds strength");
// old saves
const old = JSON.parse(JSON.stringify(S3)); delete old.rings; assert.deepEqual(G.migrate(old).rings.elemental, { on: false, kind: 'fire' });
console.log('Ring tests passed.');
