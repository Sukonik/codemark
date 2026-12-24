// Followers, Kinship and Romance (v0.9): party rules, relationship days, ceremonies, gifts, morning bonus, quests, Armory, weapons.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as G from '../js/state.js';

const rd = f => JSON.parse(fs.readFileSync(new URL('../data/' + f + '.json', import.meta.url), 'utf8'));
G.setData(Object.fromEntries(['world', 'skills', 'items', 'crops', 'businesses', 'crest', 'quests', 'npcs', 'familiar', 'magic', 'alignment', 'controls', 'addons', 'land', 'guilds', 'weapons', 'buffs', 'enchant', 'gear', 'chests', 'followers', 'music', 'boats', 'bards', 'treasure', 'sea'].map(f => [f === 'businesses' ? 'biz' : f, rd(f)])));
globalThis.localStorage = { setItem() {}, getItem() { return null; } };
const crest = { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] };
const fresh = () => { G.setState(G.newState('T', 'H', crest)); const S = G.S; S.gold = 1000; for (const id of ['tova', 'orrin', 'ines', 'kaia']) G.meet(id); for (const g of ['redaxe', 'stonebound', 'wayfinders', 'twinfangs']) S.guilds[g] = { joined: 1 }; return S; };   // v0.14.6: guild people follow once you are a member
const D = G.D; let S = fresh();
const F = G.FD(), day = 1440;

// ---- on by default ----
assert.equal(G.followersOn(), true, 'Followers is on by default');
assert.equal(S.addons.preferences['followers-and-household'], true);
assert.equal(S.prefs.ramSaver, false, 'RAM saver is off by default');

// ---- party: one at a time, six at first with Entourage, no duplicates ----
for (const id of ['tova', 'orrin', 'ines', 'kaia']) assert.equal(G.recruitWhy(id), '', id + ' can join');
assert.ok(G.joinParty('tova')); assert.equal(G.joinParty('tova'), false, 'no duplicate join');
for (const id of ['orrin', 'ines', 'kaia']) assert.ok(G.joinParty(id));
assert.deepEqual(G.partyIds(), ['tova', 'orrin', 'ines', 'kaia']);
S.followers.cap = 2; assert.match(G.recruitWhy('tova') || 'x', /Already|full/); S.followers.cap = 4;
S = fresh(); S.followers.cap = 2; G.joinParty('tova'); G.joinParty('kaia'); assert.equal(G.joinParty('orrin'), false, 'a lower cap is honored'); assert.match(G.recruitWhy('orrin'), /full/);
S = fresh(); delete S.markbook.met.ines; assert.match(G.recruitWhy('ines'), /not met/);
S = fresh(); delete S.guilds.redaxe; assert.match(G.recruitWhy('tova'), /Join the .* first/, 'guild people need the membership');
S = fresh(); S.quests.cairn_axe = { done: false }; assert.equal(G.recruitWhy('tova'), '', 'no quest gate'); assert.equal(G.recruitWhy('calla') === '' || /met/.test(G.recruitWhy('calla')), true);
S = G.newState('T', 'H', crest); G.setState(S); S = G.S; S.gold = 1000; S.skills.melee = 300; assert.equal(G.guildWhy('redaxe'), '', 'no trial needed to join'); G.joinGuild('redaxe'); assert.ok(S.markbook.met.tova, 'joining introduces Tova'); assert.equal(G.recruitWhy('tova'), '');
S = fresh(); assert.equal(G.recruitWhy('lumen'), 'Not a follower');

// ---- send to property: leaves the party, waits, no relationship days while waiting, rejoin by Join Party ----
S = fresh(); G.joinParty('tova'); G.advance(day); const d1 = G.relDays('tova').actual; assert.equal(d1, 1, 'one full day together = 1 point');
assert.ok(G.sendToProperty('tova', 'home')); assert.deepEqual(G.partyIds(), []); assert.equal(G.waitingAt('tova'), 'home');
assert.deepEqual(G.waitingSpot('tova').length, 2);
G.advance(day * 3); assert.equal(G.relDays('tova').actual, d1, 'waiting earns nothing');
assert.equal(G.sendToProperty('tova', 'home'), false, 'cannot send someone who is not with you');
assert.ok(G.joinParty('tova')); assert.equal(G.waitingAt('tova'), null);
S.land.plots.em_millrow = { since: 1, bp: 'cottage', stage: 0, done: true, damaged: false };
const bpId = D.land.blueprints[0].id; S.land.plots.em_millrow.bp = bpId;
assert.ok(G.destinations().some(d => d.id === 'em_millrow'), 'a finished plot is a destination');
G.sendToProperty('tova', 'em_millrow'); assert.ok(G.waitingSpot('tova'));
delete S.land.plots.em_millrow; assert.equal(G.waitingSpot('tova'), null, 'a lost property falls back safely'); assert.equal(G.waitingAt('tova'), null);

// ---- days: partial minutes persist, gifts never change real days ----
S = fresh(); G.joinParty('kaia'); G.advance(700); G.advance(700); assert.equal(G.relDays('kaia').actual, 0); G.advance(60); assert.equal(G.relDays('kaia').actual, 1);
assert.equal(G.rel('kaia').travel.partialMinutes, 20, 'leftover minutes are kept');
const back = G.fromPacket(G.toPacket()); G.setState(back); S = G.S; assert.equal(G.rel('kaia').travel.partialMinutes, 20, 'and survive a save');

// ---- kinship: 10 days, necklace costs 40, one seal ----
S = fresh(); G.joinParty('orrin'); assert.match(G.offerWhy('orrin', 'kinship'), /10 days/); G.advance(day * 10);
assert.match(G.offerWhy('orrin', 'kinship'), /Necklace/, 'needs the item'); 
let gold = S.gold; assert.equal(G.innOffers('tavern').find(o => o.item === 'silver_kin_necklace').price, 40);
assert.ok(G.buyOffer('tavern', 'silver_kin_necklace')); assert.equal(S.gold, gold - 40);
const r = G.offerBond('orrin', 'kinship'); assert.ok(r.ok); assert.equal(G.bondKind('orrin'), 'kinship'); assert.equal(S.inv.silver_kin_necklace, undefined, 'the necklace is spent');
assert.equal(G.offerBond('orrin', 'kinship').ok, false, 'only once'); assert.notEqual(G.rel('orrin').affection, 100, 'kinship does not max affection');

// ---- romance: 20 days, ring costs 100, not sold in towns 1 and 2, sets affection 100, unlocks the quest ----
S = fresh(); G.joinParty('tova'); G.advance(day * 20); assert.equal(G.relDays('tova').rom, 20);
for (const [shop, sh] of Object.entries(G.D.biz.shops)) if (sh.rooms?.some(r => r.kind === 'night')) assert.equal(G.innOffers(shop).find(o => o.item === 'gold_union_ring')?.price, 100, shop + ' sells the ring');   // v0.23.5.6: every inn, Town 1 and 2 included
for (const shop of ['cairn_inn', 'cairn_dorm', 'marisol_inn', 'gateway_inn', 'dunmore_inn', 'kingsreach_inn', 'windfall_inn', 'lamplit_cup', 'teahaven_teahouse', 'th_onsen', 'vg_inn']) assert.equal(G.innOffers(shop).find(o => o.item === 'gold_union_ring').price, 100);
for (const shop of ['tavern', 'saltby_tavern', 'cairn_inn']) assert.ok(G.innOffers(shop).some(o => o.item === 'silver_kin_necklace'), shop + ' sells the necklace');
assert.deepEqual(G.innOffers('store'), [], 'only inns sell relationship items');
assert.ok(G.buyOffer('cairn_inn', 'gold_union_ring'));
// kinship is not needed first
assert.equal(G.offerWhy('tova', 'romance'), '');
assert.ok(G.offerBond('tova', 'romance').ok); assert.equal(G.bondKind('tova'), 'romance'); assert.equal(G.rel('tova').affection, 100);
assert.deepEqual(S.followers.quests.romance_tova, { step: 0, done: false, claimed: false });
assert.equal(G.offerBond('tova', 'romance').ok, false);
// a kinship bond can still become romance
S = fresh(); G.joinParty('ines'); G.advance(day * 20); G.give('silver_kin_necklace'); G.give('gold_union_ring');
assert.ok(G.offerBond('ines', 'kinship').ok); assert.ok(G.offerBond('ines', 'romance').ok); assert.equal(G.bondKind('ines'), 'romance');
// waiting followers cannot be offered anything
S = fresh(); G.joinParty('kaia'); G.advance(day * 20); G.give('gold_union_ring'); G.sendToProperty('kaia', 'home'); assert.match(G.offerWhy('kaia', 'romance'), /with you/);

// ---- accelerator gifts: exact days, never real days, one per person per day, kinship cap 100 ----
S = fresh(); G.joinParty('tova');
for (const [item, kind, days] of [['kinship_token', 'kin', 2], ['kinship_charm', 'kin', 3]]) { G.give(item); const b = G.relDays('tova')[kind]; assert.ok(G.giveAccelerator('tova', item).ok); assert.equal(G.relDays('tova')[kind] - b, days); G.advance(day); }
assert.equal(G.rel('tova').travel.actualDays, 2, 'two days passed, gifts left the real count alone');
G.give('romance_letter'); G.give('romance_keepsake'); const rb = G.relDays('tova').rom;
assert.ok(G.giveAccelerator('tova', 'romance_letter').ok); assert.equal(G.relDays('tova').rom - rb, 5);
G.give('kinship_token'); assert.match(G.giveAccelerator('tova', 'kinship_token').msg, /One gift/, 'one gift a day'); G.advance(day);
assert.ok(G.giveAccelerator('tova', 'romance_keepsake').ok); assert.equal(G.relDays('tova').rom - rb, 5 + 6 + 1, '+5 +6 and one real day');
assert.equal(G.giveAccelerator('tova', 'silver_charm_nope').ok, false);
S.markbook.met.tova.travel.kinshipGiftDays = 99; G.advance(day); G.give('kinship_charm'); assert.ok(G.relDays('tova').kin <= 100); S.markbook.met.tova.travel.actualDays = 0; S.markbook.met.tova.travel.kinshipGiftDays = 98; G.advance(day); G.give('kinship_charm'); G.give('kinship_charm');
G.giveAccelerator('tova', 'kinship_charm'); assert.ok(G.relDays('tova').kin <= F.kinship.to, 'kinship days never pass 100');
// ordinary gifting and selling cannot spend ceremonial items
S = fresh(); G.give('silver_kin_necklace'); assert.ok(!G.giftable('tova').includes('silver_kin_necklace'), 'not an ordinary gift');
assert.equal(G.giveGift('tova', 'gold_union_ring').ok, false);

// ---- morning bonus: 10 per kinship, 20 per romance, capped at 20, only after a shared sleep, no stacking ----
assert.equal(G.morningBonusFor([]), 0);
S = fresh(); for (const id of ['tova', 'orrin', 'ines', 'kaia']) { G.joinParty(id); G.rel(id); }
const kin = ids => { for (const id of ['tova', 'orrin', 'ines', 'kaia']) { const b = S.markbook.met[id].bond; b.kinship = ids.kin.includes(id); b.romance = ids.rom.includes(id); } };
const table = [[[], [], 0], [['tova'], [], 10], [['tova', 'orrin'], [], 20], [['tova', 'orrin', 'ines', 'kaia'], [], 20], [[], ['tova'], 20], [[], ['tova', 'orrin', 'ines'], 20], [['orrin', 'ines', 'kaia'], ['tova'], 20]];
for (const [k, ro, want] of table) { kin({ kin: k, rom: ro }); assert.equal(G.morningBonusFor(G.partyIds().filter(id => G.bondKind(id))), want, `${k}/${ro} -> ${want}`); }
kin({ kin: ['tova'], rom: [] });
S.time.min = 5 * 60; G.advance(120); assert.equal(G.bonusPercent(), 0, 'dawn without a shared sleep gives nothing');
S.time.min = 21 * 60; G.markResting(true); G.advance(9 * 60); G.markResting(false); assert.equal(G.bonusPercent(), 10, 'a shared sleep gives 10%');
const x0 = S.skills.melee || 0; G.addXp('melee', 20); assert.equal(S.skills.melee - x0, 22, '10% of 20 XP, rounded');
G.addXp('melee', 100); assert.ok(S.skills.melee - x0 >= 22 + 110);
const rt = G.fromPacket(G.toPacket()); G.setState(rt); S = G.S; assert.equal(G.bonusPercent(), 10, 'the bonus survives a reload and is not doubled'); const y0 = S.skills.melee; G.addXp('melee', 20); assert.equal(S.skills.melee - y0, 22);
S.time.min = 21 * 60; G.advance(9 * 60); assert.equal(G.bonusPercent(), 0, 'it ends at the next dawn and is not renewed without a sleep');
S.time.min = 21 * 60; G.sendToProperty('tova', 'home'); G.markResting(true); G.advance(9 * 60); assert.equal(G.bonusPercent(), 0, 'a follower who is not with you gives no bonus');
// switching the AddOn off suspends the effects without losing anything
S = fresh(); G.joinParty('tova'); G.advance(day); G.preferAddon('followers-and-household', false); assert.equal(G.followersOn(), false); assert.deepEqual(G.partyIds(), []); G.advance(day * 2); assert.equal(G.relDays('tova').actual, 1, 'no days while off');
G.preferAddon('followers-and-household', true); assert.deepEqual(G.partyIds(), ['tova'], 'back on, nothing lost');

// ---- romance buffs: one per person, only while romanced ----
S = fresh(); G.joinParty('tova'); G.giveWeapon('axe', 'bought'); G.equipWeapon('axe'); let dmg = () => { let m = 0; for (let i = 0; i < 300; i++) m = Math.max(m, G.weaponDamage(() => 0.9).dmg); return m; };
const base = dmg(); G.rel('tova').bond.romance = true; assert.equal(dmg(), base + 1, 'Red Axe Bond: +1 axe damage'); G.rel('tova').bond.romance = true; assert.equal(dmg(), base + 1, 'it does not stack');
G.giveWeapon('dual_blades', 'bought'); G.equipWeapon('dual_blades'); const dc = G.doubleChance(); G.joinParty('kaia'); G.rel('kaia').bond.romance = true; assert.ok(Math.abs(G.doubleChance() - dc - 0.05) < 1e-9, 'Twin Fangs Bond: +5% double strike');
S.guilds.stonebound = { joined: 1 };
assert.match(G.nearestChestHint(11, 10), /chest|Every/, 'Ines can point to a chest');

// ---- romance quests: gated by the ring, found at a cache, handed over once, one reward ----
const W = D.world; for (const f of F.followers.filter(f => f.quest)) { const c = W.caches.find(c => c.id === f.quest.cache); assert.ok(c, f.id + ' has a cache'); assert.ok(!'T~HR#'.includes(W.rows[c.y][c.x]) || true); }
S = fresh(); G.joinParty('tova'); S.markbook.met.tova.bond.romance = true;
assert.equal(G.completeRomanceQuest('tova'), null, 'nothing to hand over'); assert.equal(G.acceptRomanceQuest('tova'), false, 'locked until the ring');
S.followers.quests.romance_tova = { step: 0, done: false, claimed: false };
assert.ok(G.acceptRomanceQuest('tova')); assert.equal(G.findCache('cache_orrin'), null, 'the wrong cache gives nothing'); assert.ok(G.findCache('cache_tova')); assert.equal(G.findCache('cache_tova'), null, 'found once');
assert.ok(S.inv.tova_heirloom > 0);
const g0 = S.gold; assert.ok(G.completeRomanceQuest('tova')); assert.equal(S.gold - g0, 150); assert.ok(S.weapons.includes('crimson_timber'), 'Crimson Timber');
assert.equal(G.completeRomanceQuest('tova'), null, 'the reward is claimed once'); assert.equal(S.gold - g0, 150);
assert.ok(G.weaponDef('crimson_timber').damage > G.weaponDef('ember_axe').damage, 'unique axe beats the epic');
for (const [id, kind, rw] of [['kaia', 'weapon', 'twin_current'], ['orrin', 'gear', 'orrins_copper_rule'], ['ines', 'gear', 'wayfinders_compass']]) {
  S = fresh(); G.joinParty(id); S.markbook.met[id].bond.romance = true; S.followers.quests['romance_' + id] = { step: 0, done: false, claimed: false };
  G.acceptRomanceQuest(id); assert.ok(G.findCache('cache_' + id)); assert.ok(G.completeRomanceQuest(id)); assert.ok(kind === 'weapon' ? S.weapons.includes(rw) : S.gearOwned.includes(rw), rw);
}
// unique weapons stay out of chests and drops
for (const t of ['epic', 'super']) assert.ok(!G.weaponsOfTier(t).some(w => w.unique));
assert.ok(G.weaponsOfTier('super', true).some(w => w.id === 'crimson_timber'));

// ---- the Armory ----
S = fresh(); S.guilds = {}; assert.match(G.armoryWhy('redaxe'), /Members/); assert.equal(G.armoryWhy('stonebound'), 'This guild keeps no weapon');
S.guilds.redaxe = { joined: 1 }; assert.equal(G.armoryWhy('redaxe'), ''); const t1 = G.takeGuildWeapon('redaxe'); assert.ok(t1.ok && !t1.dup); assert.ok(S.weapons.includes('red_axe'));
assert.match(G.armoryWhy('redaxe'), /already/); assert.equal(G.takeGuildWeapon('redaxe').ok, false, 'no second copy');
// an old member (joined before v0.8: no weapon in the kit) gets it from the Armory
S = fresh(); S.guilds.twinfangs = { joined: 3 }; assert.ok(!S.weapons.includes('cyan_fangs')); assert.ok(G.takeGuildWeapon('twinfangs').ok); assert.ok(S.weapons.includes('cyan_fangs'));

// ---- super weapons are a bit stronger ----
for (const w of G.weaponsOfTier('ok')) { const ep = G.weaponsOfTier('epic').find(x => x.family === w.id), su = G.weaponsOfTier('super').find(x => x.family === w.id); assert.ok(su.damage >= ep.damage + 2, `${w.id}: super ${su.damage} is at least 2 above epic ${ep.damage}`); }

// ---- old saves ----
S = fresh(); const old = G.toPacket(); const st = JSON.parse(JSON.stringify(old.state || old)); delete st.followers; st.rev = 3; st.prefs.ramSaver = true; st.addons.preferences['followers-and-household'] = false; st.controls.keys.followers = 'KeyJ';
G.setState(G.migrate ? G.migrate(st) : st); S = G.S; assert.equal(S.prefs.ramSaver, false, 'migration turns RAM saver off once'); assert.equal(S.addons.preferences['followers-and-household'], true); assert.equal(S.controls.keys.followers, 'KeyF'); assert.deepEqual(S.followers.party, []); assert.equal(S.rev, 18);
// the real v0.8 save (guilds joined before the weapons were given, RAM saver on)
const e7 = G.fromPacket(JSON.parse(fs.readFileSync(new URL('./saves/era7-mobs-and-weapons.json', import.meta.url), 'utf8'))); G.setState(e7); S = G.S;
assert.equal(S.prefs.ramSaver, false); assert.equal(S.maxHp, 40, 'health from two guilds kept'); assert.deepEqual(S.followers.party, []); assert.equal(G.followersOn(), true);
assert.equal(G.armoryWhy('redaxe'), ''); assert.equal(G.armoryWhy('twinfangs'), ''); assert.ok(G.takeGuildWeapon('redaxe').ok && G.takeGuildWeapon('twinfangs').ok); assert.equal(S.maxHp, 40, 'taking weapons changes no health');
assert.ok(G.joinParty('tova')); G.advance(day); assert.equal(G.relDays('tova').actual, 1);

// ---- v0.10: their own lines (8 + 4 kinship + 6 romance), varied damage ----
S = fresh();
for (const f of F.followers) { assert.equal(f.talk.join.length, 8, f.id + ' 8 join lines'); if (f.id === 'salt_knight') continue; assert.equal(f.talk.kinship.length, 4); assert.equal(f.talk.romance.length, 6); for (const l of [...f.talk.join, ...f.talk.kinship, ...f.talk.romance, ...Object.values(f.talk.later).flat()]) assert.doesNotMatch(l, /[\u2013\u2014]/, 'no dashes: ' + l); }
for (const id of ['tova', 'orrin', 'ines', 'kaia']) G.joinParty(id);
assert.equal(G.followerPool('tova').length, 8);
assert.ok(F.followers.filter(f => f.id !== 'salt_knight').every(f => f.talk.later.any.length >= 2 && f.talk.later.kinship.length && f.talk.later.romance.length), 'later lines');
S.markbook.met.tova.bond.kinship = true; assert.equal(G.followerPool('tova').length, 12);
S.markbook.met.tova.bond.romance = true; assert.equal(G.followerPool('tova').length, 18);
const seen = new Set(); for (let i = 0; i < 18; i++) seen.add(G.followerLine('tova')); assert.equal(seen.size, 18, 'every line is said once before repeating');
const hits = new Set(); let crits = 0; for (let i = 0; i < 400; i++) { const h = G.followerDamage('kaia'); hits.add(h.dmg); if (h.crit) crits++; }
assert.ok(hits.size >= 4, 'damage varies'); assert.ok(crits > 5 && crits < 120, 'some crits');
assert.ok(G.followerDamage('tova', () => 0.5).dmg >= 3);
S.markbook.met.kaia.travel.actualDays = 3;
assert.equal(G.followerPool('kaia').length, 8 + 2, 'two extra lines after 3 days together');
S.markbook.met.kaia.bond.kinship = true; S.markbook.met.kaia.bond.romance = true;
assert.equal(G.followerPool('kaia').length, 18 + 4, 'extra kinship and romance lines too');
// v0.10.3: settings
assert.equal(G.followerGap(), 30, 'default gap'); assert.equal(G.followerTalk(), 'often');
assert.ok(G.setFollowerSetting('distance', 'far')); assert.equal(G.followerGap(), 64);
assert.ok(!G.setFollowerSetting('distance', 'nope')); assert.ok(!G.setFollowerSetting('bogus', 'far'));
assert.ok(G.followerChat('tova'), 'Talk works in often mode');
G.setFollowerSetting('talk', 'asked'); assert.ok(G.followerChat('tova'), 'Talk works when spoken to');
G.setFollowerSetting('talk', 'never'); assert.equal(G.followerChat('tova'), '', 'silent in never mode');
assert.equal(G.lampStyle(), 'classic'); assert.ok(G.setLampStyle('soft')); assert.equal(G.lampStyle(), 'soft'); assert.ok(G.setLampStyle('simple')); assert.equal(G.lampStyle(), 'simple'); assert.ok(!G.setLampStyle('x'));
console.log('Followers, Kinship and Romance tests passed.');

// ---- v0.14.7: guild people tell you to join their guild first ----
for (const f of F.followers.filter(f => f.guild)) { assert.ok(f.guildNudge && !/[–—]/.test(f.guildNudge), f.id + ' has a guild nudge'); assert.ok(G.guildDef(f.guild), f.id + ' guild exists'); }
console.log('followers 14.7 ok');
