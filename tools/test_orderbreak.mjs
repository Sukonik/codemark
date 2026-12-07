// v0.21 Break the Order: Nadia, the Moon Key, freeing bound hands, burning the ledgers at night, the Order relocating, freed hands hired back.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as G from '../js/state.js';
const rd = f => JSON.parse(fs.readFileSync(new URL('../data/' + f + '.json', import.meta.url), 'utf8'));
const files = fs.readdirSync(new URL('../data/', import.meta.url)).filter(f => f.endsWith('.json')).map(f => f.replace('.json', ''));
G.setData(Object.fromEntries(files.map(f => [f === 'businesses' ? 'biz' : f, rd(f)])));
globalThis.localStorage = { setItem() {}, getItem() { return null; } };
const crest = { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] };
const fresh = () => { G.setState(G.newState('T', 'H', crest)); return G.S; };
let S = fresh(); const D = G.D, O = G.OR(), B = O.break, W = D.world;
// data
assert.ok(B && B.npc === 'nadia_sahrani' && D.npcs.npcs.find(n => n.id === B.npc), 'Nadia is the registry ally');
assert.ok(D.items.items.find(i => i.id === B.key) && D.items.items.find(i => i.id === 'indigo_token'), 'key and token are items');
assert.ok(!/[—–]/.test(JSON.stringify(B)), 'no dashes in the new text');
// the relocated Order stands in Kingsreach on open ground, clear of doors and people
const kr = W.places.find(p => p.id === 'kingsreach').rect, doors = W.buildings.map(b => b.door);
for (const [id, [x, y]] of Object.entries(B.relocate)) {
  assert.ok(x >= kr[0] && x <= kr[2] && y >= kr[1] && y <= kr[3], id + ' moves to Kingsreach'); assert.ok('.P'.includes(W.rows[y][x]), id + ' stands on open ground');
  for (const d of doors) assert.ok(Math.hypot(x - d[0], y - d[1]) >= 2, id + ' clear of a door');
  for (const n of D.npcs.npcs) assert.ok(Math.hypot(x - n.x, y - n.y) >= 3, id + ' clear of ' + n.id);
  for (const [id2, [x2, y2]] of Object.entries(B.relocate)) if (id < id2) assert.ok(Math.hypot(x - x2, y - y2) >= 3, 'the two are not shoulder to shoulder');
}
// the quest is optional and opens with the letter
assert.equal(G.orderBreakOpen(), false, 'closed until the black seal arrives'); assert.equal(G.orderMeetNadia(), false);
S.flags.orderInvited = true; assert.equal(G.orderBreakOpen(), true); assert.equal(G.orderBreakStage(), 'new');
assert.equal(G.orderKeyWhy(), 'Talk to Nadia first'); assert.ok(G.orderMeetNadia()); assert.equal(G.orderBreakStage(), 'met');
// bound hands: freeing them lowers status; the key waits until they are all free
G.orderJoin(); S.gold = 2000; assert.ok(G.orderHire('steward').ok && G.orderHire('servant').ok); assert.equal(G.orderStatus(), 3);
assert.equal(G.orderKeyWhy(), 'free', 'free your bound hands first'); assert.equal(G.orderGiveKey(), false);
const [a, b] = G.orderBound(); let r = G.orderFree(a.id); assert.ok(r.ok && r.drop === 1); assert.equal(G.orderStatus(), 2); assert.equal(G.orderBound().length, 1);
r = G.orderFree(b.id); assert.equal(r.drop, 2); assert.equal(G.orderStatus(), 0); assert.equal(G.orderFree('nope').ok, false);
assert.equal(G.orderKeyWhy(), ''); assert.ok(G.orderGiveKey()); assert.equal(S.inv.moon_key, 1); assert.equal(G.orderBreakStage(), 'key'); assert.equal(G.orderGiveKey(), false, 'one key');
// the ledgers burn only at night, and only with the key
S.time.min = 12 * 60; assert.equal(G.orderBurnWhy(), 'night'); assert.equal(G.orderBurn().ok, false);
// a bound hand taken after the key is released by the burn too
G.orderHire('servant'); S.time.min = 23 * 60; const g0 = S.gold, ly0 = S.lyceria.standing; assert.equal(G.orderBurnWhy(), '');
r = G.orderBurn(); assert.ok(r.ok); assert.ok(S.order.broken && S.flags.orderBroken); assert.equal(G.orderBound().length, 0, 'every binding ends');
assert.equal(S.gold, g0 + B.reward.gold); assert.equal(S.lyceria.standing, ly0 + B.reward.lyceria); assert.equal(S.inv.indigo_token, 1); assert.equal(S.inv.moon_key || 0, 0);
assert.equal(G.orderTitle(), B.brokenTitle); assert.equal(G.orderBreakStage(), 'done'); assert.equal(G.orderBurn().ok, false, 'only once');
// the teaching ends: no hires, no arts, no rejoining; arts already learned are kept
assert.equal(G.orderHireWhy('steward'), 'The Order is broken'); assert.ok(/broken/.test(G.orderArtWhy(G.orderNextArt() || { spell: 'x' }))); assert.equal(G.orderJoin(), false);
// freed hands come back as ordinary staff: normal price, normal wage, bound to nobody
const pool = G.orderFreedPool(); assert.equal(pool.length, 10, 'the Order\'s ten named people are free to hire');
const st = pool.find(p => p.kind === 'steward'); S.gold = 500; const gold = S.gold; r = G.orderFreedHire(st.name); assert.ok(r.ok); assert.equal(S.gold, gold - D.staff.kinds.steward.hire);
const c = S.crew.find(x => x.name === st.name); assert.ok(c && !c.bound && c.kind === 'steward'); assert.equal(G.crewWage(c), D.staff.kinds.steward.wage, 'an ordinary wage');
assert.equal(G.orderFreedPool().length, 9); assert.equal(G.orderFreedHire(st.name).ok, false, 'hired once');
// people who care about oaths warm up
assert.ok(B.reactionsBroken.knight.lines.includes(G.orderReaction({ id: 'k', role: 'Knight of the Oath' })));
// the follower: Nadia travels with you once met, with no quest in the way
S = fresh(); G.meet('nadia_sahrani'); const f = G.followerDef('nadia_sahrani'); assert.ok(f && f.role === 'advice' && !f.guild && !f.quest && !f.rescue); assert.equal(G.recruitWhy('nadia_sahrani'), '');
// story chapter
S = fresh(); assert.ok(!G.storyChapters().find(c => c.id === 'break_order').done); S.flags.orderBroken = true; assert.ok(G.storyChapters().find(c => c.id === 'break_order').done);
console.log('order break ok');
