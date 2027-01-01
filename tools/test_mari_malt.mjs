// v0.47.8 Mari and Malt: followers with a quest gate, perk growth, a gift, four private outfits each.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as G from '../js/state.js';
const rd = f => JSON.parse(fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8'));
const names = fs.readdirSync(new URL('../data/', import.meta.url)).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5));
G.setData(Object.fromEntries(names.map(f => [f === 'businesses' ? 'biz' : f, rd('data/' + f + '.json')])));
const fresh = () => { G.setState(G.newState('T', 'H', { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] })); G.S.followers.cap = 6; return G.S; };
const WS = G.D.wardrobe.styles;
for (const [id, flag, pre] of [['queen_mari_melos', 'mqDone', 'mari_'], ['princess_malt_melos', 'mtDone', 'malt_']]) {
  const f = G.D.followers.followers.find(x => x.id === id); assert.ok(f && f.needsFlag === flag); assert.deepEqual([f.talk.join.length, f.talk.kinship.length, f.talk.romance.length], [8, 4, 6]); assert.ok(!/[\u2013\u2014]/.test(JSON.stringify(f)));
  const outs = WS.filter(s => s.id.startsWith(pre) && s.exclusiveTo === id); assert.equal(outs.length, 4, id + ' has four private outfits'); for (const o of outs) { assert.ok(o.free && o.costume && G.D.items.items.find(i => i.id === o.item), o.id); assert.equal(o.gender, 'female'); }
  const S = fresh(); S.markbook.met[id] = { affection: 0, bond: {} }; assert.match(G.recruitWhy(id), /first|Finish/, id + ' is gated by the chain'); S.flags[flag] = true; assert.notEqual(G.recruitWhy(id), f.needsWhy, 'gate opens');
  assert.equal(G.recruitWhy(id).includes('Finish'), false);
}
// growth and gift
{ const S = fresh(); S.flags.mqDone = true; S.markbook.met.queen_mari_melos = { affection: 0, bond: {} }; S.followers.party.push('queen_mari_melos'); const base = G.partyPerk('defense'); S.markbook.met.queen_mari_melos.affection = 90; assert.equal(G.partyPerk('defense') - base, 2, 'defense grows with the bond and stops at its cap'); S.markbook.met.queen_mari_melos.affection = 1000; assert.equal(G.partyPerk('defense') - base, 2);
  let said = null; G.on((t, i) => { if (t === 'gift') said = i; }); S.markbook.met.queen_mari_melos.affection = 59; G.followerGiftCheck(); assert.equal(said, null, 'no gift before the bond'); S.markbook.met.queen_mari_melos.affection = 60; G.followerGiftCheck(); assert.ok(said && said.gear === 'mari_signet_ring' && S.gearOwned.includes('mari_signet_ring')); said = null; G.followerGiftCheck(); assert.equal(said, null, 'the gift comes once'); }
console.log('Mari and Malt tests passed: gated followers, 8 private outfits, growth, gifts.');
