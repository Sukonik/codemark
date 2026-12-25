// Saltby Update: the road, the town, its shops and its quest.
// Run: node tools/test_saltby.mjs
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as G from '../js/state.js';

const rd = f => JSON.parse(readFileSync(new URL('../data/' + f + '.json', import.meta.url), 'utf8'));
G.setData(Object.fromEntries(['world', 'skills', 'items', 'crops', 'businesses', 'crest', 'quests', 'npcs', 'familiar', 'magic', 'alignment', 'controls', 'addons', 'trees'].map(f => [f === 'businesses' ? 'biz' : f, rd(f)])));
globalThis.localStorage = { setItem() {}, getItem() { return null; } };
const crest = { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] };
const fresh = () => { G.setState(G.newState('Test', 'Hero', crest)); return G.S; };
const W = G.D.world;

// map shape
assert.equal(W.width, 920);   // v0.27.4: the Gate Isles added 110 columns on the east
 assert.equal(W.rows.length, W.height); assert.ok(W.rows.every(r => r.length === W.width));

// walking from the spawn to every door and every NPC (trees, rocks, wheat, water and buildings block)
const blocked = new Set();
const NH = W.north.rows.length;   // v0.21.6.1: Teahaven lives north of row 0
for (let y = -NH; y < W.height; y++) for (let x = 0; x < W.width; x++) if ('TRWb~H'.includes(G.tileAt(x, y))) blocked.add(y * W.width + x);
for (const b of W.buildings) for (let y = b.y; y < b.y + b.h; y++) for (let x = b.x; x < b.x + b.w; x++) blocked.add(y * W.width + x);
const seen = new Set(), q = [[W.spawn[0], W.spawn[1]]];
while (q.length) {
  const [x, y] = q.pop(); const k = y * W.width + x;
  if (x < 0 || y < -NH || x >= W.width || y >= W.height || seen.has(k) || blocked.has(k)) continue;
  seen.add(k); q.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]);
}
for (const b of W.buildings.filter(b => b.x < 124)) assert.ok(seen.has(b.door[1] * W.width + b.door[0]), `door of ${b.id} reachable`);
for (const n of G.D.npcs.npcs.filter(n => n.x < 124 && n.y < 782)) assert.ok(seen.has(n.y * W.width + n.x), `${n.id} reachable on foot`);
const place = W.places.find(p => p.id === 'saltby'); assert.ok(place);

// every shop building has a shop config
for (const b of W.buildings.filter(b => b.kind === 'shop' || b.kind === 'store' || b.kind === 'tavern')) {
  const s = G.D.biz.shops[b.id]; assert.ok(s, `shop for ${b.id}`);
  for (const id of s.buys) assert.ok(G.item(id), 'sellable item ' + id);
}
assert.equal(W.buildings.filter(b => b.kind === 'shop' && b.y < 40 && b.x >= 80 && b.x < 125 && !b.id.startsWith('cl_cairn')).length, 8, 'eight Saltby shops (the baths, the watch, the Boathouse, and v0.42.2 clothing and swim shops)');
for (const b of W.buildings.filter(b => b.kind === 'hall' || b.kind === 'guild')) assert.ok(b.keeper && b.lines.length, `hall ${b.id} has a keeper and lines`);
assert.equal(W.buildings.filter(b => ['shop', 'hall', 'guild'].includes(b.kind) && b.x >= 80 && b.x < 124 && b.y < 40 && !b.id.startsWith('cl_')).length, 9, 'nine Saltby buildings (with the Boathouse; the v0.42.2 clothing and swim shops are counted separately)');
// no NPC stands within 1.5 tiles of a door (talk would steal the Enter prompt)
for (const n of G.D.npcs.npcs) for (const b of W.buildings) assert.ok(Math.hypot(n.x - b.door[0], n.y - b.door[1]) > 1.5, `${n.id} too close to ${b.id}`);
// every NPC has a MarkBook profile
for (const n of G.D.npcs.npcs) { assert.ok(n.role && n.where && n.bio && n.tags, n.id + ' profile'); for (const l of n.likes || []) assert.ok(G.item(l), n.id + ' likes real item ' + l); }

// Wren's quest only appears once Georgy's is done, rewards once, and old Emberwell content is intact
let S = fresh(); const wq = G.quest('saltby_welcome');
assert.equal(G.questAvailable(wq), false);
S.quests.georgy_arrives = { step: 1, done: true };
assert.equal(G.questAvailable(wq), true);
assert.equal(G.completeQuest(wq), true); assert.equal(G.completeQuest(wq), false);
assert.equal(S.gold, 50); assert.equal(S.inv.sea_salt, 4); assert.equal(S.flags.jonSeenSaltby, true);
assert.equal(G.sell('sea_salt', 4) > 0, true);
G.discover('saltby'); G.discover('saltby'); assert.equal(S.discovered.filter(x => x === 'saltby').length, 1);
assert.ok(G.D.quests.quests.some(x => x.id === 'mark_remembers') && G.D.quests.quests.some(x => x.id === 'georgy_arrives'));

// the original town, camp and shrine are where they were
assert.equal(W.rows[21][18], 'P'); assert.equal(W.buildings.find(b => b.id === 'store').x, 24);
assert.deepEqual(W.pois[0], { id: 'shrine', name: 'Shrine of the First Mark', x: 58, y: 20, w: 2, h: 2 });

// Hamish and Pell appear after the right quests, and reward once
S = fresh(); assert.equal(G.questAvailable(G.quest('hamish_rod')), false);
S.quests.georgy_arrives = { step: 1, done: true }; assert.equal(G.questAvailable(G.quest('hamish_rod')), true); assert.equal(G.questAvailable(G.quest('pell_mend')), false);
G.completeQuest(G.quest('hamish_rod')); G.completeQuest(G.quest('hamish_rod')); assert.equal(S.inv.fishing_rod, 1);
G.completeQuest(G.quest('saltby_welcome')); assert.equal(G.questAvailable(G.quest('pell_mend')), true);
G.completeQuest(G.quest('pell_mend')); assert.ok(S.magic.entries.includes('white.mend')); assert.equal(G.learnSpell('white.mend'), 'ok');

// fishing: needs the rod, is deterministic with a seeded roll, levels up
S = fresh(); assert.equal(G.fishOnce().ok, false);
G.give('fishing_rod'); const seq = [0.1, 0.1, 0.9, 0.9]; let i = 0;
assert.equal(G.rollCatch(1, () => seq[i++ % 4]), 'mackerel');
assert.equal(G.rollCatch(1, () => 0.99), null);
const early = new Set(); for (let k = 0; k < 400; k++) early.add(G.rollCatch(1, Math.random)); assert.ok(!early.has('snapper'), 'no snapper below level 3');
const xp0 = S.skills.fishing; assert.equal(G.fishOnce(() => 0.1).item, 'mackerel'); assert.ok(S.skills.fishing > xp0); assert.equal(S.inv.mackerel, 1);

// cooking: consumes ingredients, needs level, gives xp
const kit = G.D.biz.shops.saltby_tavern.kitchen, grill = kit[0], stew = kit[1];
G.give('sea_salt', 2); assert.equal(G.cook(grill).ok, true); assert.equal(S.inv.grilled_mackerel, 1); assert.equal(S.inv.mackerel || 0, 0); assert.ok(S.skills.cooking > 0);
assert.equal(G.cook(grill).ok, false, 'out of mackerel'); G.give('snapper'); G.give('grain'); assert.equal(G.cook(stew).ok, false, 'level too low');

// MarkBook: first meeting adds one profile, gains are bounded daily, gifts are capped, 100 is the ceiling
S = fresh(); let r = G.meet('mina'); assert.equal(r.first, true); assert.equal(r.gain, 2); assert.equal(G.meet('mina').first, false); assert.equal(G.meet('mina').gain, 0, 'repeat talk gives nothing the same day');
assert.equal(Object.keys(S.markbook.met).length, 1); assert.equal(G.meet('not-a-person').first, false);
G.give('mackerel', 5); assert.equal(G.giveGift('mina', 'mackerel').liked, true); assert.equal(S.markbook.met.mina.affection, 10);
assert.equal(G.giveGift('mina', 'mackerel').gain, 2, 'daily cap trims the gain'); assert.equal(G.giveGift('mina', 'mackerel').ok, false, 'cap reached');
assert.equal(S.markbook.met.mina.affection, 12); G.give('mackerel', 5);
S.time.day = 2; assert.equal(G.giveGift('mina', 'mackerel').ok, true, 'a new day resets the cap');
G.give('fishing_rod'); assert.equal(G.giveGift('mina', 'fishing_rod').ok, false, 'quest items cannot be gifted');
S.markbook.met.mina.affection = 99; S.time.day = 3; G.give('mackerel', 3); G.giveGift('mina', 'mackerel'); assert.equal(S.markbook.met.mina.affection, 100);
assert.equal(G.stageOf(5), 'Acquaintance'); assert.equal(G.stageOf(45), 'Friend'); assert.equal(G.stageOf(100), 'Max affection');

// MarkBook migration for saves from before it existed
const old = G.newState('Old', 'Hero', crest); delete old.markbook; old.rev = 1; old.quests.mark_remembers = { step: 3, done: true }; old.quests.georgy_arrives = { step: 1, done: true };
G.setState(old); assert.ok(G.S.markbook.met.oren && G.S.markbook.met.georgy); assert.equal(G.S.flags.markbookUpgrade, true); assert.equal(G.S.rev, G.newState('Test', 'Hero', crest).rev);

// a real v0.3 save (made by the frozen v0.3 build) upgrades without losing anything
const v3 = G.fromPacket(readFileSync(new URL('./saves/era3-two-towns.json', import.meta.url), 'utf8'));
G.setState(v3); assert.equal(G.S.rev, G.newState('Test', 'Hero', crest).rev); assert.equal(G.S.gold, 350); assert.equal(G.S.controls.keys.magic, 'KeyQ'); assert.ok(G.S.discovered.includes('saltby'));
assert.ok(G.S.markbook.met.oren && G.S.markbook.met.georgy); assert.equal(G.S.flags.markbookUpgrade, true); assert.equal(G.S.magic.known[0], 'red.flamewheel'); assert.equal(G.S.magic.active, null);

// every save file name carries the in-game day and time plus the real date and time
S = fresh(); S.time = { day: 1, min: 14 * 60 + 35 };
assert.equal(G.saveStamp(), 'Day 1 2:35 pm'); assert.match(G.packetName(), /^codemark-test-day1-235pm-\d{4}-\d\d-\d\d-\d{4}\.json$/);
const a = G.packetName(); S.time.min = 18 * 60 + 34; assert.notEqual(G.packetName(), a); assert.equal(G.saveStamp(), 'Day 1 6:34 pm'); assert.equal(G.toPacket().summary.gameTime, 'Day 1 6:34 pm');
console.log('Saltby tests passed.');
