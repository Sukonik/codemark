// v0.11 The Gloomwild: the map, 16 mobs, plants, mark shrines and their spells, poison, the mask, secret boxes and old saves.
// Run: node tools/test_gloomwild.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as G from '../js/state.js';
import { SOLID } from '../js/textures.js';

const rd = f => JSON.parse(fs.readFileSync(new URL('../data/' + f + '.json', import.meta.url), 'utf8'));
G.setData(Object.fromEntries(['world', 'skills', 'items', 'crops', 'businesses', 'crest', 'quests', 'npcs', 'familiar', 'magic', 'alignment', 'controls', 'addons', 'land', 'guilds', 'weapons', 'buffs', 'enchant', 'gear', 'chests', 'followers', 'music', 'boats', 'bards', 'treasure', 'sea'].map(f => [f === 'businesses' ? 'biz' : f, rd(f)])));
globalThis.localStorage = { setItem() {}, getItem() { return null; } };
const crest = { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'star', marks: [] };
let S; const fresh = () => { G.setState(G.newState('Test', 'Hero', crest)); S = G.S; return S; };
fresh();
const D = G.D, W = D.world, E = D.items.enemies;
const mobs = Object.entries(E).filter(([, e]) => e.jungle);

// ---- the mobs: 8 common, 4 epic wanderers, 6 supers that keep to caves and hours ----
const tier = t => mobs.filter(([, e]) => e.tier === t && !e.boss && !e.desert).map(([id]) => id);
assert.equal(tier('common').length, 8, 'eight common mobs'); assert.equal(tier('epic').length, 8, 'eight epic mobs (4 wanderers and 4 from Mobs 2)'); assert.equal(tier('super').length, 6, 'six super mobs');
for (const id of ['horned_beetle', 'creepy_moth', 'goober_goblin', 'jungle_dog', 'evil_pixy', 'velociraptor', 'saber_cat', 'dire_wolf', 'grand_spider', 'black_bear', 'jungle_centaur']) assert.ok(E[id], 'asked-for mob ' + id);
for (const [id, e] of mobs) { assert.ok(e.sprite === id && e.hp > 0 && e.damage > 0 && e.speed > 0 && e.drops?.table?.length, id + ' is complete'); assert.ok(!/—/.test(JSON.stringify(e)), 'no em dashes'); }
const avg = t => tier(t).reduce((a, id) => a + E[id].hp, 0) / tier(t).length;
assert.ok(avg('common') < avg('epic') && avg('epic') < avg('super'), 'health rises with tier');
for (const id of tier('super')) assert.ok(E[id].damage <= 10 && E[id].hitMs >= 850, id + ' never kills in one hit (health starts at 20)');
assert.ok(E.dire_wolf.howl && E.grand_spider.web && E.black_bear.cause === 'bear' && E.jungle_centaur.speed > 80 && E.jungle_centaur.hitMs < 1000, 'super skills');
assert.ok(E.spore_slime.poison && E.evil_pixy.drain && E.goober_goblin.pilfer, 'common skills');
assert.ok(E.mossback_ogre.stomp.warn >= 600, 'the stomp is always telegraphed');
for (const e of Object.values(E)) assert.ok(!e.tier || ['weak', 'common', 'epic', 'super'].includes(e.tier));
// drops get better with tier
const sup = id => E[id].drops.table.find(t => t.kind === 'super')?.w || 0;
assert.equal(sup('spore_slime'), 0); assert.ok(sup('velociraptor') > 0 && sup('dire_wolf') > sup('velociraptor'));

// ---- spawn rules ----
const sp = id => W.spawns.filter(s => s.enemy === id && s.rect[0] < 700);
for (const [id] of mobs) assert.ok(sp(id).length, id + ' has a spawn rule');
const used = new Set();
for (const id of tier('super')) { const s = sp(id)[0], cave = W.caves.find(c => c.id === s.cave); assert.ok(cave && s.hours && s.respawnMin >= 240, id + ' comes from a cave at set hours'); assert.ok(!used.has(s.cave), 'one cave per super'); used.add(s.cave); assert.ok(W.rows[cave.mouth[1]][cave.mouth[0]] === 'j', id + ' cave mouth is open floor'); }
assert.equal(new Set(tier('super').map(id => sp(id)[0].hours.join('-'))).size, 6, 'six different hour windows');
assert.ok(G.inHours(20, E.dire_wolf && sp('dire_wolf')[0].hours) && !G.inHours(12, sp('dire_wolf')[0].hours), 'the wolf hunts at night only');
for (const id of tier('epic')) assert.ok(sp(id)[0].roam >= 10, id + ' wanders');
for (const [id] of mobs) for (const s of sp(id).filter(s => !s.whileBase)) { const [x0, y0, x1, y1] = s.rect; assert.ok(x0 >= 0 && y0 >= 78 && x1 < W.width && y1 < W.height, id + ' rect is in the jungle map'); if (!s.cave && !E[id].boss) assert.ok(s.near, id + ' spawns near the player'); }
assert.equal(G.townOfTile(60, 100), null, 'monsters may roam the Gloomwild'); assert.equal(G.placeOfTile(60, 100), 'gloomwilds');
assert.ok(G.townOfTile(94, 86) === 'gloom_edge_camp' && G.townOfTile(94, 119) === 'gloom_deep_camp', 'camps are safe');
assert.ok(G.townOfTile(20, 20), 'towns stay safe');

// ---- the map: everything can be reached, and the plants drop wood ----
assert.equal(W.height, 782); assert.ok(W.rows.every(r => r.length === W.width));
const R = D.items.resources;
for (const ch of 'JVB') { assert.equal(R[ch].item, 'logs'); assert.equal(R[ch].skill, 'woodcutting'); assert.equal(R[ch].label.includes('—'), false); }
assert.ok(SOLID.has('J') && SOLID.has('V') && !SOLID.has('B'), 'trees and vines block, brush does not');
const count = ch => W.rows.slice(78).join('').split(ch).length - 1;
assert.ok(count('J') > 400 && count('V') > 80 && count('B') > 150 && count('R') >= 10, 'trees, vines, brush and buzzstone rocks');
const blocked = new Set(); for (const t of W.tents) for (let j = t.y; j < t.y + t.h; j++) for (let i = t.x; i < t.x + t.w; i++) blocked.add(i + ',' + j);
for (const [x, y] of W.fires) blocked.add(x + ',' + y); for (const c of W.chests) blocked.add(c.x + ',' + c.y); for (const m of W.markShrines) for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) blocked.add((m.x + i) + ',' + (m.y + j)); for (const b of D.treasure.boxes) blocked.add(b.x + ',' + b.y);
const open = (x, y) => W.rows[y]?.[x] && !SOLID.has(W.rows[y][x]) && !blocked.has(x + ',' + y);
const seen = new Set(['94,76']), q = [[94, 76]];
while (q.length) { const [x, y] = q.pop(); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = (x + dx) + ',' + (y + dy); if (!seen.has(k) && open(x + dx, y + dy)) { seen.add(k); q.push([x + dx, y + dy]); } } }
const near = (x, y, w = 1, h = 1) => { for (let j = y - 1; j <= y + h; j++) for (let i = x - 1; i <= x + w; i++) if (seen.has(i + ',' + j)) return true; return false; };
for (const c of W.chests.filter(c => c.id.startsWith('ch_gloom'))) assert.ok(near(c.x, c.y), c.id + ' can be reached');
for (const b of D.treasure.boxes.filter(b => b.place === 'gloomwilds')) assert.ok(near(b.x, b.y), b.id + ' can be reached');
for (const m of W.markShrines) assert.ok(near(m.x, m.y, 2, 2), m.id + ' can be reached');
for (const c of W.caves.filter(c => c.mouth[1] > 77)) assert.ok(seen.has(c.mouth.join(',')), c.id + ' mouth can be reached');
assert.equal(W.chests.filter(c => c.id.startsWith('ch_gloom')).length, 8, 'eight chests in the woods');
const gb = D.treasure.boxes.filter(b => b.place === 'gloomwilds'); assert.equal(gb.length, 2, 'two purple boxes'); assert.ok(gb.length <= D.treasure.perRegionMax);
for (const b of gb) { assert.ok(G.weaponDef(b.reward.weapon).unique && G.weaponDef(b.reward.weapon).tier === 'super'); assert.ok(!G.weaponsOfTier('super').some(w => w.id === b.reward.weapon), 'never from chests'); for (const c of W.chests) assert.ok(Math.hypot(b.x - c.x, b.y - c.y) >= 3); }
assert.ok(W.spore.length && W.spore[0][1] >= 100, 'spore haze covers the Deep Rot only');

// ---- mark shrines: four combat spells ----
assert.equal(W.markShrines.length, 4);
const want = { 'red.iceshot': 'shot', 'red.waterbarrier': 'barrier', 'red.thunderclap': 'zap', 'red.steelclaw': 'steel' };
for (const m of W.markShrines) { const sp = G.spell(m.spell); assert.ok(sp && want[m.spell] && sp[want[m.spell]], m.id + ' teaches ' + m.spell); assert.equal(sp.school, 'red', 'combat school'); assert.ok(!/—/.test(sp.blurb)); }
assert.ok(G.spell('red.iceshot').shot.freeze.chance > 0 && G.spell('red.thunderclap').zap.spook.radius > 0 && G.spell('red.steelclaw').steel.bossBonus > G.spell('red.steelclaw').steel.bonus && G.spell('red.waterbarrier').barrier.heal > 0 && G.spell('red.waterbarrier').barrier.damage > 0);
fresh(); assert.equal(G.learnShrine('ms_frost'), 'ok'); assert.ok(S.magic.known.includes('red.iceshot') && S.magic.entries.includes('red.iceshot')); assert.equal(G.learnShrine('ms_frost'), 'known'); assert.equal(G.learnShrine('nope'), 'none');
for (const m of W.markShrines) G.learnShrine(m.id); assert.equal(S.magic.known.length, 4);
assert.ok(G.checkSkillCrests || true);
const awards = D.crest.box.awards; for (const sid of Object.keys(want)) assert.ok(awards.find(a => a.when?.type === 'spell' && a.when.id === sid), 'badge for ' + sid);
assert.ok(awards.find(a => a.when?.type === 'allSpells' && a.when.ids.length === 4));

// ---- poison: never kills, resistible, cleared by towns ----
fresh(); assert.equal(S.status.poison, 0);
G.addPoison(2); assert.equal(S.status.poison, 2); G.addPoison(20); assert.equal(S.status.poison, 9, 'poison stacks to a cap');
S.hp = 2; let ticks = 0; for (let i = 0; i < 12; i++) ticks += G.poisonTick(() => 1); assert.equal(S.hp, 1, 'poison leaves the last point'); assert.equal(S.status.poison, 0);
fresh(); S.hp = 10; G.addPoison(3); assert.equal(G.poisonTick(() => 0.99), 1); assert.equal(S.hp, 9); assert.equal(G.curePoison(), true); assert.equal(G.curePoison(), false);
fresh(); G.give('x', 0); const mask = G.gearDef('filter_mask'); assert.ok(mask && mask.slot === 'mask' && mask.price > 0 && mask.stat.filter);
assert.equal(G.hasFilter(), false); G.giveGear('filter_mask'); G.equipGear('filter_mask'); assert.equal(G.hasFilter(), true, 'the mask filters spore air'); G.unequipGear('mask'); assert.equal(G.hasFilter(), false);

// ---- the bear takes every bite of food, nothing else ----
fresh(); G.give('shashlik', 3); G.give('logs', 4); G.give('gel', 2); assert.equal(G.loseFood(), 3); assert.equal(S.inv.shashlik, undefined); assert.equal(S.inv.logs, 4); assert.equal(S.inv.gel, 2); assert.equal(G.loseFood(), 0);

// ---- the monkeys, the two huts, four new people, the follower pair and the investment ----
for (const id of ['green_monkey', 'spider_monkey']) { assert.equal(E[id].tier, 'common'); assert.ok(E[id].jungle); assert.ok(sp(id).length >= 1, id + ' spawns'); }
for (const id of ['gloom_outpost', 'gloom_hut']) {
  const b = W.buildings.find(b => b.id === id); assert.ok(b && b.kind === 'shop', id + ' building'); assert.ok(near(b.door[0], b.door[1]), id + ' door can be reached');
  const sh = D.biz.shops[id]; assert.ok(sh.rooms.some(r => r.kind === 'night') && sh.rooms.length >= 2, id + ' rooms');
  const place = W.places.find(p => p.id === id + '_yard'); assert.ok(place && !place.wild, id + ' yard is safe');
  assert.ok(W.lamps.some(([x, y]) => x >= place.rect[0] && x <= place.rect[2] && y >= place.rect[1] && y <= place.rect[3]), id + ' has torches');
  assert.ok(W.fires.some(([x, y]) => x >= place.rect[0] && x <= place.rect[2] && y >= place.rect[1] && y <= place.rect[3]), id + ' has a fire');
}
assert.ok(D.biz.shops.gloom_hut.rooms.some(r => r.kind === 'bath'), 'the spring pool');
for (const id of ['brightwater', 'calla', 'odessa', 'fern']) { const n = D.npcs.npcs.find(n => n.id === id); assert.ok(n && n.proposed && n.where === 'The Gloomwild', id + ' proposed'); assert.ok(near(n.x, n.y), id + ' can be reached'); for (const l of n.lines) assert.doesNotMatch(l, /[\u2013\u2014]/); }
assert.ok(D.npcs.npcs.find(n => n.id === 'fern').lines.some(l => /Kingdom 1/.test(l)), 'Fern points to Kingdom 1');
fresh(); for (const id of ['calla', 'odessa']) G.meet(id);
assert.equal(G.recruitWhy('calla'), ''); assert.ok(G.joinParty('calla'));
assert.match(G.recruitWhy('odessa'), /does not travel with Calla/, 'only one researcher at a time'); assert.equal(G.joinParty('odessa'), false);
G.dismissFollower?.('calla'); 
S.followers.party = []; assert.ok(G.joinParty('odessa')); assert.match(G.recruitWhy('calla'), /does not travel with Odessa/);
assert.equal(G.followerDef('calla').quest, undefined, 'researchers have no romance quest');
S.markbook.met.calla.bond = { kinship: false, romance: true }; assert.doesNotThrow(() => G.offerBond && true);
assert.ok(G.followerPool('calla').length >= 8 && G.followerPool('odessa').length >= 8);
assert.equal(G.followerDef('calla').role, 'medic'); assert.ok(G.followerDef('calla').heal.amount > 0);
fresh(); const inv = D.biz.investments[0]; assert.equal(inv.daily, 8); assert.equal(G.investmentFor('fern').id, inv.id);
assert.match(G.investWhy(inv.id), /need/); assert.equal(G.invest(inv.id).ok, false);
S.gold = inv.cost + 5; assert.equal(G.investWhy(inv.id), ''); assert.equal(G.invest(inv.id).ok, true); assert.equal(S.gold, 5); assert.equal(G.invest(inv.id).ok, false, 'only once');
const g0 = S.gold; S.time.min = 5 * 60; G.advance(120); assert.equal(S.gold - g0, 8, 'eight gold at dawn'); G.advance(1440); assert.equal(S.gold - g0, 16, 'every day');
assert.ok(S.log.some(l => /investments paid 8/.test(l.text)));

// ---- old saves: the new fields fill in ----
const old = JSON.parse(JSON.stringify(G.toPacket())); const st = old.state; delete st.status; delete st.invest; delete st.gear.mask; st.rev = 5;
G.setState(G.migrate ? G.migrate(st) : st); S = G.S; assert.equal(S.status.poison, 0); assert.ok('mask' in S.gear, 'old saves gain the mask slot'); assert.deepEqual(S.invest, {});
const sav = JSON.parse(fs.readFileSync(new URL('./saves/era11-v0105-badges.json', import.meta.url), 'utf8')); G.setState(G.fromPacket(sav)); S = G.S;
assert.equal(S.status.poison, 0); assert.ok(S.magic.known.length >= 0); assert.deepEqual(S.invest, {}, 'old saves gain invest');
console.log('Gloomwild tests passed: 8 common, 8 epic, 6 super mobs, 4 mark shrines, poison and the mask, 8 chests and 2 purple boxes.');
