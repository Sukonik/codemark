// v0.36.8 The Moon-Drinker's Hollow, the Bakunawa and Jon Saphir's Kingdom 6 encounter (yes, no or maybe).
// Run: node tools/test_moonhollow.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as G from '../js/state.js';
const rd = f => JSON.parse(fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8'));
G.setData(Object.fromEntries(fs.readdirSync(new URL('../data/', import.meta.url)).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5)).map(f => [f === 'businesses' ? 'biz' : f, rd('data/' + f + '.json')])));
globalThis.localStorage = { setItem() {}, getItem() { return null; } };
const W = rd('data/world.json'), crest = { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] };
const fresh = () => { G.setState(G.newState('T', 'H', crest)); G.preferAddon('the-entourage', false); return G.S; };   // the classic four-follower party; The Entourage is on by default and raises the cap to 6
// the dungeon: a root-door off a plank spur in the swamp, west of the boardwalk
const d = W.dungeons.find(x => x.id === 'moon_hollow'); assert.ok(d && d.name.includes('Moon-Drinker'));
assert.equal(W.rows[d.entrance[1]][d.entrance[0]], '%', 'the door tile'); assert.equal(W.rows[d.entrance[1] - 1][d.entrance[0]], '=', 'reached by a plank spur');
for (let x = 804; x <= 816; x++) assert.equal(W.rows[372][x], '=', 'spur to the boardwalk at x' + x);
const sw = W.places.find(p => p.id === 'shademere_swamp'); assert.ok(d.entrance[0] >= sw.rect[0] && d.entrance[0] <= sw.rect[2] && d.entrance[1] >= sw.rect[1] && d.entrance[1] <= sw.rect[3], 'in the swamp');
assert.ok(d.enter[1] >= 676 && W.height >= 782, 'carved below everything else');
assert.ok(G.dungeonDef('moon_hollow') && G.bossOf('moon_hollow').id === 'bakunawa');
const U = G.bossDef('urulok'); assert.ok(U.jonAfter && G.bossOf('urulok_hoard').id === 'urulok', 'Jon steps out after Urulok');
// the boss: paper-cut art key, the jaws mechanic, a pearl that drops once
const b = G.bossDef('bakunawa'); assert.ok(b.mechanic === 'breath' && b.art === 'bakunawa' && !b.jonAfter && b.breath.bodyMult < 0.1 && b.breath.exposedMult > 1);
assert.ok(G.gearDef('moonwake_pearl').unique); assert.doesNotMatch(JSON.stringify([b, rd('data/jon.json').k6]), /[–—]/, 'no dashes');
let S = fresh(); const r = G.bossWon('bakunawa'); assert.ok(r.first && S.flags.bakunawaSlain && S.gearOwned.includes('moonwake_pearl'));
// Jon's gift: a random unique super weapon you do not own, never a follower's signature, never a repeat
const K = G.D.jon.k6; assert.deepEqual(K.options.map(o => o.id), ['yes', 'no', 'maybe']);
const seen = new Set(); for (let i = 0; i < 40; i++) { S = fresh(); const g = G.jonK6Gift(); assert.ok(g.weapon.unique && g.weapon.tier === 'super' && g.weapon.source?.kind !== 'follower' && S.weapons.includes(g.weapon.id)); seen.add(g.weapon.id); }
assert.ok(seen.size > 8, 'it is random: ' + seen.size);
S = fresh(); const owned = G.D.weapons.weapons.filter(w => w.unique && w.tier === 'super' && w.source?.kind !== 'follower'); for (const w of owned) S.weapons.push(w.id); const g0 = S.gold; assert.equal(G.jonK6Gift().gold, K.giftGold); assert.equal(S.gold, g0 + K.giftGold, 'gold when you own them all');
// yes: he becomes a follower (F menu)
const jf = G.followerDef('jon_saphir'); assert.ok(jf && jf.role === 'combat' && jf.power.kind === 'shock' && G.weaponDef(jf.weapon).source?.kind === 'follower' && !jf.quest && !jf.duel);
assert.equal(jf.talk.join.length, 8); assert.equal(jf.talk.kinship.length, 4); assert.equal(jf.talk.romance.length, 6); assert.doesNotMatch(JSON.stringify(jf), /[–—]/);
S = fresh(); assert.equal(G.jonK6Team('yes'), 'yes'); assert.ok(G.partyIds().includes('jon_saphir') && S.flags.jonK6 === 'yes' && S.flags.jonK6Yes && S.jon.friend === true);
// party full: he waits in Kawayan and can be recruited later
S = fresh(); for (const f of ['tova', 'orrin', 'ines', 'kaia', 'jon_saphir_x']) { if (G.partyIds().length >= G.followerCap()) break; if (G.followerDef(f)) S.followers.party.push(f); } assert.ok(G.partyIds().length >= G.followerCap(), 'party filled'); assert.equal(G.jonK6Team('yes'), 'yesFull'); assert.ok(!G.partyIds().includes('jon_saphir') && S.flags.jonK6Yes); S.followers.party.length = 0; assert.equal(G.recruitWhy('jon_saphir'), ''); assert.ok(G.joinParty('jon_saphir'));
// no: he stays unaligned; maybe: he is due again in Kingdom 7
S = fresh(); assert.equal(G.jonK6Team('no'), 'no'); assert.ok(!G.partyIds().includes('jon_saphir') && S.flags.jonK6 === 'no' && !S.flags.jonK6Yes && !S.flags.jonK7Meet);
S = fresh(); assert.equal(G.jonK6Team('maybe'), 'maybe'); assert.ok(!G.partyIds().includes('jon_saphir') && S.flags.jonK6 === 'maybe' && S.flags.jonK7Meet && !S.flags.jonK6Yes);
const N = rd('data/npcs.json').npcs.find(n => n.id === 'jon_saphir'); assert.ok(N && N.needsFlag === 'jonK6Yes' && rd('data/sprites.json').people.jon_saphir.name === N.name);
console.log('Moon-Drinker\'s Hollow tests passed.');
// v0.36.14: the victory and the longer Jon encounter (data only)
{ const K2 = rd('data/jon.json').k6, U2 = rd('data/bosses.json').bosses.find(b => b.id === 'urulok');
  assert.ok(K2.replies.length === 3 && K2.replies.every(r => r.id && r.label && r.say.length) && K2.kit.length && K2.giftShow.includes('{weapon}') && K2.options.every(o => o.sub) && U2.victory.banner && U2.victory.coins > 0, 'victory and Jon reply data');
  assert.ok(!JSON.stringify(K2).includes('—'), 'no em dashes in Jon lines'); console.log('victory data ok'); }
