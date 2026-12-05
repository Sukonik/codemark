// v0.12.7 Design Skills & Drops: item icons, crops and farming, horse, follower packs, equipment screen, quick access, tech.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as G from '../js/state.js';
import { iconShapes } from '../js/itemart.js';

const rd = f => JSON.parse(fs.readFileSync(new URL('../data/' + f + '.json', import.meta.url), 'utf8'));
const files = ['world', 'skills', 'items', 'crops', 'businesses', 'crest', 'quests', 'npcs', 'familiar', 'magic', 'alignment', 'controls', 'addons', 'land', 'guilds', 'weapons', 'buffs', 'enchant', 'gear', 'chests', 'followers', 'music', 'boats', 'bards', 'treasure', 'sea', 'houses', 'animals', 'sprites'];
G.setData(Object.fromEntries(files.map(f => [f === 'businesses' ? 'biz' : f, rd(f)])));
globalThis.localStorage = { setItem() {}, getItem() { return null; } };
const crest = { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] };
const fresh = () => { G.setState(G.newState('T', 'H', crest)); return G.S; };
const D = G.D; let S = fresh();

// ---- every item has a paper-cut shape; every crop is an item ----
const shapes = new Set(iconShapes());
for (const it of D.items.items) assert.ok(!it.icon || shapes.has(it.icon), `icon shape for ${it.id}: ${it.icon}`);
const wanted = ['apple', 'plum', 'peach', 'pear', 'avocado', 'lime', 'lemon', 'grapes', 'strawberry', 'raspberry', 'blueberry', 'clementine', 'mandarin', 'navel_orange', 'grapefruit_red', 'grapefruit_white', 'pineapple', 'mango', 'papaya', 'coconut', 'rambutan', 'passionfruit', 'kiwi', 'banana_cavendish', 'banana_red', 'banana_nam_wah', 'banana_blue_java', 'banana_royal_orange', 'tamarind', 'lulo', 'jackfruit',
  'grain', 'bulgur', 'oats', 'spinach', 'arugula', 'radish', 'potato', 'tomato', 'kirby', 'onion', 'garlic', 'cabbage', 'beet', 'carrot', 'lettuce', 'kale', 'corn', 'pumpkin', 'eggplant', 'pinto_beans', 'snap_peas', 'black_beans'];
for (const id of wanted) { const c = G.cropDef(id); assert.ok(c, 'crop ' + id); assert.ok(G.item(id), 'item ' + id); assert.ok(shapes.has(c.icon), 'shape ' + c.icon); assert.ok(c.days > 0 && c.yield[0] <= c.yield[1] && c.seed > 0); }
for (const id of ['venison', 'rabbit_meat', 'raw_meat', 'hide', 'fur', 'mink_pelt', 'fox_pelt', 'skunk_pelt', 'rabbit_pelt', 'antler']) assert.ok(G.item(id)?.icon, 'meat or fur item ' + id);
assert.ok(D.biz.shops.kingsreach_market.buys.includes('mango') && D.biz.shops.kingsreach_market.buys.includes('venison'), 'the market buys produce and game');
for (const c of D.crops.crops.filter(c => c.group === 'fruit')) assert.ok(c.regrow > 0, c.id + ' regrows');

// ---- farming: beds on land you own ----
S = fresh(); assert.equal(G.beds().length, 0, 'no land, no beds');
S.land.plots.kr_rookery = { bp: null, stage: 0, done: false }; S.gold = 200;

S.farm.beds = {}; assert.equal(G.plant('kr_rookery', 0, 'carrot').ok, true, 'planting works before the Farm tab is opened'); assert.equal(S.gold, 200 - G.cropDef('carrot').seed);
assert.equal(G.plant('kr_rookery', 0, 'carrot').ok, false, 'a bed holds one crop');
assert.equal(G.harvest('kr_rookery', 0).ok, false, 'not ready yet');
S.time.day += G.cropDef('carrot').days; const h = G.harvest('kr_rookery', 0); assert.equal(h.ok, true); assert.ok(S.inv.carrot >= 3 && S.inv.carrot <= 6); assert.equal(S.farm.beds.kr_rookery[0], null, 'a carrot bed clears');
G.plant('kr_rookery', 1, 'apple'); S.time.day += 8; assert.equal(G.harvest('kr_rookery', 1).ok, true); assert.ok(S.farm.beds.kr_rookery[1], 'fruit stays'); assert.equal(G.bedReady(S.farm.beds.kr_rookery[1]), false); S.time.day += 4; assert.equal(G.bedReady(S.farm.beds.kr_rookery[1]), true, 'and regrows in 4 days');
assert.ok(S.skills.farming > 0);

// ---- horse: adopt, feed, kin, ride ----
S = fresh(); assert.equal(G.adoptHorse('').ok, false, 'needs land'); S.land.plots.kr_rookery = { bp: null, stage: 0, done: false }; S.gold = 100; assert.equal(G.adoptHorse('').ok, false, 'needs gold'); S.gold = 400;
assert.equal(G.adoptHorse('Star').ok, true); assert.equal(G.horse().name, 'Star'); assert.equal(S.gold, 250);
assert.equal(G.rideFactor(), 1); assert.equal(G.setRiding(true), true); assert.equal(G.rideFactor(), 2, 'riding is double speed'); G.setRiding(false);
assert.equal(G.feedHorse('logs').ok, false, 'only carrots and oats'); G.give('carrot', 10); assert.equal(G.horseKin(), false);
for (let i = 0; i < 3; i++) assert.equal(G.feedHorse('carrot').ok, true); assert.equal(G.feedHorse('carrot').ok, false, 'full for today'); assert.equal(G.horse().bond, 30);
S.time.day++; G.give('oats', 5); for (let i = 0; i < 2; i++) G.feedHorse(i ? 'oats' : 'carrot'); assert.equal(G.horse().bond, 50); assert.equal(G.horseKin(), true, 'bond 50 is kin');
assert.equal(G.renameHorse('<b>Dobbin</b>'), true); assert.ok(!/[<>]/.test(G.horse().name));

// ---- follower packs: the weapon is sheathed, the pack holds cash and items, you can trade ----
S = fresh(); S.followers.party = ['tova'];
const pk = G.packOf('tova'); assert.ok(pk.gold >= 5 && pk.gold <= 40); assert.equal(G.packWeapon('tova').id, 'axe', 'her axe is carried, not floating');
S.gold = 100; assert.equal(G.packGive('tova', 'gold', 10).ok, true); assert.equal(S.gold, 90); assert.equal(G.packTake('tova', 'gold', 10).ok, true);
G.give('mango', 2); assert.equal(G.packSell('tova', 'mango').ok, true); assert.equal(G.packSellPrice('mango'), Math.floor(G.item('mango').value * 0.8)); assert.equal(G.packBuy('tova', 'mango').ok, true); assert.equal(G.packGive('tova', 'mango').ok, true); assert.equal(G.packTake('tova', 'mango').ok, true);
assert.equal(G.packGive('tova', 'logs').ok, false, 'cannot give what you lack');

// ---- the old save (v0.12.6) loads: ring moves to ring 1, new fields appear ----
const old = JSON.parse(fs.readFileSync(new URL('./saves/era16-v0126-paper.json', import.meta.url), 'utf8'));
G.setState(G.fromPacket(old)); S = G.S; assert.equal(S.gear.ring1, 'copper_ring'); assert.equal(S.gear.jewelry, null); assert.equal(S.gear.armor, 'padded_vest'); assert.equal(S.gear.mask, 'filter_mask');
assert.deepEqual(S.farm, { beds: {} }); assert.equal(S.mounts.horse, null); assert.deepEqual(S.followers.packs, {}); assert.ok(G.hasFilter(), 'the mask still filters');
assert.equal(S.maxHp, 25, 'the ring still gives its health');

// ---- the quick icons and menu stay in sync with the page: markup in both entry points ----
for (const f of ['../index.html', '../m/index.html']) { const html = fs.readFileSync(new URL(f, import.meta.url), 'utf8'); for (const id of ['qiBag', 'qiArms', 'qiMagic', 'btnRide']) assert.ok(html.includes(`id="${id}"`), `${f} has ${id}`); }
// no em dashes in new player-facing data
for (const f of ['crops', 'gear', 'magic', 'animals']) assert.ok(!/—/.test(JSON.stringify(rd(f))), f + ' has no em dash');
console.log('design, farm, horse, packs and gear ok');
{ const v = await import('../js/version.js'); assert.match(v.VERSION, /^v\d+\.\d+/, 'js/version.js exports a version'); assert.ok(v.VERSION_NAME, 'and a name'); }
// ---- v0.12.8: quick spell slots ----
{ G.setState(G.newState('T', 'H', crest)); const S2 = G.S; S2.magic.entries.push('red.flamewheel', 'white.mend', 'tech.patch');
  assert.equal(G.learnSpell('red.flamewheel'), 'ok'); assert.equal(S2.magic.slots[0], 'red.flamewheel', 'a new spell takes the first free slot');
  G.learnSpell('white.mend'); G.learnSpell('tech.patch'); assert.deepEqual(S2.magic.slots, ['red.flamewheel', 'white.mend', 'tech.patch', null]);
  assert.equal(G.setSpellSlot(3, 'red.flamewheel'), true); assert.deepEqual(S2.magic.slots, [null, 'white.mend', 'tech.patch', 'red.flamewheel'], 'a spell sits in one slot');
  assert.equal(G.setSpellSlot(0, 'red.iceshot'), false, 'only learned spells'); assert.equal(G.setSpellSlot(9, 'white.mend'), false);
  const old = structuredClone(S2); old.magic.slots = undefined; delete old.magic.slots; old.rev = 6; const m = G.migrate(old); assert.equal(m.magic.slots.filter(Boolean).length, 3, 'old saves fill slots from known spells'); }
for (const f of ['../index.html', '../m/index.html']) assert.ok(fs.readFileSync(new URL(f, import.meta.url), 'utf8').includes('id="spellBar"'), 'spell bar markup in ' + f);
// ---- v0.12.9: rebindable spell keys and the magic wheel ----
{ const ids = D.controls.actions.map(a => a.id); for (const id of ['spellwheel', 'spell1', 'spell2', 'spell3', 'spell4']) assert.ok(ids.includes(id), id);
  assert.equal(D.controls.defaults.keys.spellwheel, 'KeyU'); assert.equal(D.controls.defaults.keys.spell1, 'Digit1');
  G.setState(G.newState('T', 'H', crest)); const S3 = G.S; assert.equal(S3.controls.keys.spellwheel, 'KeyU');
  const old = structuredClone(S3); delete old.controls.keys.spellwheel; delete old.controls.keys.spell1; old.controls.keys.build = 'KeyU'; old.rev = 7; const m = G.migrate(old);
  assert.equal(m.controls.keys.spellwheel, '', 'a new action never steals a key'); assert.equal(m.controls.keys.build, 'KeyU'); assert.equal(m.controls.keys.spell1, 'Digit1');
  S3.magic.entries.push('red.flamewheel', 'white.mend', 'red.iceshot', 'tech.patch'); for (const i of ['red.flamewheel', 'white.mend', 'red.iceshot', 'tech.patch']) G.learnSpell(i);
  G.setSpellSlot(0, null); G.setSpellSlot(3, null); G.setSpellSlot(1, 'tech.patch'); S3.magic.active = 'red.iceshot';
  const w = G.wheelSpells(); assert.equal(w[0], 'tech.patch'); assert.equal(w[1], 'red.iceshot', 'starred spells come first'); assert.equal(w.length, 4); assert.ok(w.includes('red.iceshot')); }
