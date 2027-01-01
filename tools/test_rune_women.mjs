// v0.47.13 Mara Irontown and Raina Bluesea: outfits, gifts, growth, and latent talents that only awaken while you travel together.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as G from '../js/state.js';
const rd = f => JSON.parse(fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8'));
const names = fs.readdirSync(new URL('../data/', import.meta.url)).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5));
G.setData(Object.fromEntries(names.map(f => [f === 'businesses' ? 'biz' : f, rd('data/' + f + '.json')])));
const fresh = () => { G.setState(G.newState('T', 'H', { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] })); G.S.followers.cap = 6; return G.S; };
for (const [id, pre, perkKey] of [['mara_ironpetal', 'mara_', 'meleeDmg'], ['rai_bluewell', 'raina_', 'luckPct'], ['sia_ambergale', 'siara_', 'rangedDmg'], ['yu_ashmark', 'yu_', 'swordDmg'], ['sakura_kikka', 'sakura_', 'unarmedDmg'], ['miyuki_neko', 'miyuki_', 'luckPct'], ['shio_pinku', 'shio_', 'rangedDmg'], ['fani_juhoshu', 'fani_', 'rangedDmg'], ['dina_mitsuri', 'dina_', 'unarmedDmg'], ['cam_pike', 'cam_', 'luckPct']]) {
  const f = G.D.followers.followers.find(x => x.id === id); assert.equal(f.talents.length, 4, id + ' has four talents'); assert.ok(!/[\u2013\u2014]/.test(JSON.stringify(f)));
  assert.ok(f.talents.every((t, i) => t.days > (i ? f.talents[i - 1].days : 0) && t.name && t.text && t.perk), id + ' talents ascend');
  const outs = G.D.wardrobe.styles.filter(s => s.id.startsWith(pre) && s.exclusiveTo === id); assert.ok(outs.length >= 2, id + ' has private outfits'); for (const o of outs) assert.ok(o.free && o.costume && G.D.items.items.find(i => i.id === o.item), o.id);
  const S = fresh(); S.markbook.met[id] = { affection: 0, bond: {} }; const m = G.rel(id);
  assert.equal(G.talentStatus(id).filter(t => t.unlocked).length, 0);
  // not travelling: nothing awakens, however many days pass
  m.travel.actualDays = 100; G.followerGiftCheck(); assert.equal(G.talentStatus(id).filter(t => t.unlocked).length, 0, id + ' needs you to travel together');
  S.followers.party.push(id); const base = G.partyPerk(perkKey); let heard = []; G.on((t, i) => { if (t === 'talent') heard.push(i.talent); });
  m.travel.actualDays = 4; G.followerGiftCheck(); assert.equal(heard.length, 0, 'nothing before day 5');
  m.travel.actualDays = 5; G.followerGiftCheck(); assert.equal(heard.length, 1, 'the first talent awakens at 5 days'); m.travel.actualDays = 12; G.followerGiftCheck(); assert.equal(heard.length, 2);
  m.travel.actualDays = 40; G.followerGiftCheck(); assert.equal(heard.length, 4, 'all four by 40 days'); G.followerGiftCheck(); assert.equal(heard.length, 4, 'each awakens once');
  assert.ok(G.partyPerk(perkKey) > base, id + ' talents raise perks'); S.followers.party.length = 0; assert.equal(G.partyPerk(perkKey), 0, 'perks only apply while with you');
}
{ const S = fresh(); S.markbook.met.mara_ironpetal = { affection: 0, bond: {} }; S.followers.party.push('mara_ironpetal'); S.markbook.met.mara_ironpetal.affection = 60; let said = null; G.on((t, i) => { if (t === 'gift') said = i; }); G.followerGiftCheck(); assert.ok(said && said.gear === 'mara_crimson_clasp' && S.gearOwned.includes('mara_crimson_clasp')); }
for (const [id, gear] of [['sia_ambergale', 'siara_amber_quiver'], ['yu_ashmark', 'yu_rune_pin']]) { const S = fresh(); S.markbook.met[id] = { affection: 60, bond: {} }; S.followers.party.push(id); G.followerGiftCheck(); assert.ok(S.gearOwned.includes(gear), id + ' gift'); }
console.log('Guild follower tests passed: the Rune Guild four and the Rift Guild six, 40 talents that need travel, outfits, growth, gifts.');
