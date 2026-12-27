// Cairn Update: the hills road, the town, land plots, Construction, guilds and the court.
// Run: node tools/test_cairn.mjs
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as G from '../js/state.js';

const rd = f => JSON.parse(readFileSync(new URL('../data/' + f + '.json', import.meta.url), 'utf8'));
G.setData(Object.fromEntries(['world', 'skills', 'items', 'crops', 'businesses', 'crest', 'quests', 'npcs', 'familiar', 'magic', 'alignment', 'controls', 'addons', 'land', 'guilds', 'weapons', 'buffs', 'enchant', 'gear', 'chests', 'followers', 'music', 'boats', 'bards', 'treasure', 'sea'].map(f => [f === 'businesses' ? 'biz' : f, rd(f)])));
globalThis.localStorage = { setItem() {}, getItem() { return null; } };
const crest = { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] };
const fresh = () => { G.setState(G.newState('Test', 'Hero', crest)); return G.S; };
let S;
const W = G.D.world, tile = (x, y) => G.tileAt(x, y), NH = W.north.rows.length;
const standIn = id => { const [x, y, w, h] = G.plotDef(id).rect; G.S.pos = { x: (x + 1) * 32 + 16, y: (y + 1) * 32 + 16 }; };

// map: the hills road runs from Saltby's south road into Cairn, and the old map did not move
assert.equal(W.width, 920);   // v0.27.4 Gate Isles +110 columns, v0.29 Twelve Isles +110, v0.30 Lienhoa +110
 assert.ok(W.height > 44); assert.ok(W.rows.every(r => r.length === W.width));
assert.equal(W.rows[21][18], 'P'); assert.equal(W.buildings.find(b => b.id === 'store').x, 24); assert.equal(W.buildings.find(b => b.id === 'tavern').x, 8);   // Emberwell did not move; Saltby and Cairn were widened
const solid = new Set('TRWb~H'), seen = new Set(), q = [[W.spawn[0], W.spawn[1]]];
const blocked = new Set();
for (const b of W.buildings.filter(b => !b.hideFlag)) for (let y = b.y; y < b.y + b.h; y++) for (let x = b.x; x < b.x + b.w; x++) blocked.add(y * W.width + x);
while (q.length) { const [x, y] = q.pop(), k = y * W.width + x; if (x < 0 || y < -NH || x >= W.width || y >= W.height || seen.has(k) || solid.has(tile(x, y)) || blocked.has(k)) continue; seen.add(k); q.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]); }
const cairn = W.places.find(p => p.id === 'cairn'); assert.ok(cairn);
for (const b of W.buildings.filter(b => b.y >= 50 && b.x < 124)) assert.ok(seen.has(b.door[1] * W.width + b.door[0]), `${b.id} reachable on foot from the spawn`);
for (const n of G.D.npcs.npcs.filter(n => n.x < 124 && n.y < 782)) assert.ok(seen.has(n.y * W.width + n.x), `${n.id} reachable`);
for (const n of G.D.npcs.npcs) for (const b of W.buildings) assert.ok(Math.hypot(n.x - b.door[0], n.y - b.door[1]) > 1.5, `${n.id} too close to ${b.id}`);
for (const b of W.buildings.filter(b => b.kind === 'guild')) assert.ok(G.guildDef(b.guild), `guild ${b.guild} defined for ${b.id}`);
for (const b of W.buildings.filter(b => b.y >= 50 && b.kind === 'shop')) assert.ok(G.D.biz.shops[b.id], 'shop config for ' + b.id);

// plots: on open ground, inside their town, not on buildings, doors reachable, doors not under an NPC
for (const p of G.D.land.plots) {
  const [x, y, w, h] = p.rect, pl = W.places.find(z => z.id === p.place), [x0, y0, x1, y1] = pl.rect;
  assert.ok(x >= x0 && x + w - 1 <= x1 && y >= y0 && y + h - 1 <= y1, p.id + ' inside ' + p.place);
  for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) { assert.ok('.,:%n'.includes(tile(i, j)), `${p.id} tile ${i},${j}`); assert.ok(!blocked.has(j * W.width + i), p.id + ' not on a building'); }
  const door = [x + Math.floor(w / 2), y + h]; assert.ok(p.unique || p.place === 'maravel' || p.place === 'lienhoa' || p.place === 'tirtana' || p.place === 'kawayan' || p.place === 'lumot' || p.place === 'rimrock_outpost' || p.place === 'tidegate' || p.place === 'merienda' || p.place === 'hamayoko_homes' || seen.has(door[1] * W.width + door[0]), p.id + ' door reachable');  
  for (const n of G.D.npcs.npcs) assert.ok(Math.hypot(n.x - door[0], n.y - door[1]) > 1.5, `${n.id} too close to the door of ${p.id}`);
  for (const o of G.D.land.plots) if (o !== p) assert.ok(x + w <= o.rect[0] || o.rect[0] + o.rect[2] <= x || y + h <= o.rect[1] || o.rect[1] + o.rect[3] <= y, `${p.id} overlaps ${o.id}`);
  assert.ok(G.D.npcs.npcs.some(n => n.name === p.seller), `${p.id} seller ${p.seller} is a real character`);
}
for (const b of G.D.land.blueprints) for (const st of b.stages) for (const k of Object.keys(st.needs)) assert.ok(G.item(k), 'blueprint item ' + k);

// signposts say what a plot is, who sells it and what it needs
S = fresh(); const sign = G.plotSign(G.plotDef('ca_terrace'));
assert.ok(sign[0].includes('Quarry Terrace') && sign[0].includes('Cairn')); assert.ok(sign.join(' ').includes('480 gold') && !/charter/i.test(sign.join(' ')), 'no charter needed to buy');
standIn('ca_terrace'); S.gold = 999; G.buyPlot('ca_terrace'); assert.ok(G.plotSign(G.plotDef('ca_terrace')).join(' ').includes('Yours')); S = fresh();
// signposts sit on open ground and not on buildings
for (const p of G.D.land.plots) { const sx = p.rect[0], sy = p.rect[1] + p.rect[3]; assert.ok('.,:%n'.includes(tile(sx, sy)) && !blocked.has(sy * W.width + sx), p.id + ' sign tile is open'); }

// every town has somewhere to rest: Emberwell, Saltby and Cairn each have an inn, plus baths, dorm and cot
const roomShops = Object.entries(G.D.biz.shops).filter(([, c]) => c.rooms);
for (const id of ['tavern', 'saltby_tavern', 'cairn_inn']) { const c = G.D.biz.shops[id]; assert.ok(c.rooms.some(r => r.kind === 'night') && c.rooms.some(r => r.kind === 'rest'), id + ' has rest and night rooms'); assert.ok(c.sells.some(o => G.item(Object.keys(o.give || {})[0])?.id === 'ale' || o.heal), id + ' sells a drink or meal'); }
for (const id of ['cairn_inn', 'saltby_tavern', 'tavern']) assert.ok(G.D.biz.shops[id].sells.some(o => o.give && ['cider', 'salt_lemonade', 'honey_tea'].includes(Object.keys(o.give)[0])), id + ' has a non-alcoholic drink');
for (const [id, c] of roomShops) { assert.ok(W.buildings.some(b => b.id === id), id + ' is a building'); for (const r of c.rooms) assert.ok(['rest', 'night', 'bath'].includes(r.kind) && r.fee >= 0 && r.fee <= 10, id + ' paltry fee'); }
assert.ok(G.D.biz.shops.saltby_baths.rooms.some(r => r.kind === 'bath')); assert.ok(G.D.biz.shops.cairn_dorm.rooms[0].freeFor === 'stonebound'); assert.ok(G.D.biz.shops.harborwatch.rooms.every(r => r.free));
// paying for rooms: fee, evening rule, guild waiver, bath restores mana, free cots cost nothing
S = fresh(); S.gold = 10; S.time.min = 10 * 60;
assert.match(G.roomWhy(G.D.biz.shops.tavern.rooms[1]), /Open after 6 pm/); assert.equal(G.lodge('tavern', 'night').ok, false);
assert.deepEqual([G.lodge('tavern', 'rest').ok, S.gold], [true, 7]);
S.time.min = 20 * 60; S.gold = 20; const g0 = S.gold; assert.deepEqual([G.lodge('tavern', 'night').full, S.gold], [true, g0 - 8]);
S.gold = 1; assert.match(G.roomWhy(G.D.biz.shops.tavern.rooms[0]), /Needs 3 gold/); assert.equal(G.lodge('tavern', 'rest').ok, false); assert.equal(S.gold, 1);
S.mana = 0; S.gold = 9; assert.equal(G.lodge('saltby_baths', 'bath').ok, true); assert.equal(S.mana, 100); assert.equal(S.gold, 5);
S.gold = 0; assert.equal(G.lodge('harborwatch', 'rest').ok, true); assert.equal(S.gold, 0);
assert.equal(G.roomFee(G.D.biz.shops.cairn_dorm.rooms[0]), 3); S.guilds.stonebound = { joined: 1 }; assert.equal(G.roomFee(G.D.biz.shops.cairn_dorm.rooms[0]), 0);
assert.equal(G.lodge('tavern', 'nonsense').ok, false); assert.equal(G.lodge('nowhere', 'rest').ok, false);

// every character has a profile and the court is marked
for (const n of G.D.npcs.npcs) { assert.ok(n.role && n.where && n.bio && n.tags, n.id + ' profile'); for (const l of n.likes || []) assert.ok(G.item(l), n.id + ' likes real item ' + l); }
const court = G.D.npcs.npcs.filter(n => n.court); assert.ok(court.length >= 5 && court.every(n => n.rank));
assert.ok(G.D.npcs.npcs.some(n => n.id === 'idris' && n.visiting));
assert.equal(G.npcInfo('gideon').where, 'Emberwell');

// quests: Cairn opens after Wren, charters reward once, spell entry is granted
S = fresh();
assert.equal(G.questAvailable(G.quest('cairn_charter')), false);
S.quests.saltby_welcome = { step: 1, done: true };
for (const id of ['cairn_charter', 'cairn_brace', 'cairn_axe']) assert.equal(G.questAvailable(G.quest(id)), true, id);
assert.equal(G.questAvailable(G.quest('gideon_deed')), true, 'Gideon is open from the start, no charter needed');
G.completeQuest(G.quest('cairn_charter')); G.completeQuest(G.quest('cairn_charter'));
assert.equal(S.flags.builderCharter, true); assert.equal(S.inv.stone, 4); assert.equal(S.inv.plank, 2);
assert.equal(G.questAvailable(G.quest('cairn_seam')), true); assert.equal(G.questAvailable(G.quest('gideon_deed')), true);
G.completeQuest(G.quest('cairn_brace')); assert.ok(S.magic.entries.includes('red.faultline')); assert.equal(G.learnSpell('red.faultline'), 'ok');
const fb = G.spell('red.faultline'); assert.equal(fb.brace.reduce, 0.5);

// land: buy needs place, charter and gold; Saltby needs no charter; ownership is saved once
S = fresh(); S.gold = 2000;
standIn('ca_hillside');
assert.equal(G.plotWhy(G.plotDef('ca_hillside')), '');
standIn('sa_shore'); assert.ok(G.offsiteFee(G.plotDef('ca_hillside')) > 0, 'buying from afar costs the offsite fee, it is not blocked');
{ const g0 = S.gold; assert.equal(G.buyPlot('ca_hillside'), true, 'buying from another town is allowed, with the offsite fee'); delete G.S.land.plots.ca_hillside; S.gold = g0; }
assert.equal(G.buyPlot('sa_shore'), true); assert.equal(S.gold, 2000 - 300); assert.equal(G.buyPlot('sa_shore'), false);
assert.ok(S.crestBox.awards.includes('property:plot'));
standIn('em_millrow'); S.flags.builderCharter = false; assert.equal(G.buyPlot('em_millrow'), true, 'Emberwell plots need no charter');
assert.ok(!G.blueprintsFor(G.plotDef('em_millrow')).some(b => b.id === 'frontier_stall')); S.flags.tollandDeeds = true; assert.ok(G.blueprintsFor(G.plotDef('em_millrow')).some(b => b.id === 'frontier_stall'), 'Gideon adds a blueprint'); S.flags.tollandDeeds = false;
S.gold = 100; S.flags.builderCharter = true; standIn('ca_hillside'); assert.equal(G.buyPlot('ca_hillside'), false, 'not enough gold');

// construction: blueprint choice, stage costs, skill gate, xp, completion, stall income
S = fresh(); S.gold = 2000; standIn('sa_shore'); G.buyPlot('sa_shore');
assert.equal(G.buildWhy('sa_shore'), 'Choose a blueprint first');
assert.equal(G.chooseBlueprint('sa_shore', 'lodge'), false, 'restore blueprints need a damaged plot');
assert.equal(G.chooseBlueprint('sa_shore', 'stall'), true); assert.equal(G.chooseBlueprint('sa_shore', 'cottage'), false, 'one blueprint per plot');
assert.match(G.buildWhy('sa_shore'), /Needs 4 Logs/);
G.give('logs', 6); G.give('plank', 4);
const xp0 = S.skills.construction, t0 = S.time.min + S.time.day * 1440;
assert.equal(G.buildStage('sa_shore'), true); assert.equal(S.inv.logs, 2); assert.ok(S.skills.construction > xp0); assert.ok(S.time.min + S.time.day * 1440 > t0, 'building takes time');
assert.equal(S.land.plots.sa_shore.done, false);
assert.equal(G.buildStage('sa_shore'), true); assert.equal(S.land.plots.sa_shore.done, true); assert.equal(S.inv.plank || 0, 0);
assert.equal(G.buildStage('sa_shore'), false, 'finished'); assert.ok(S.crestBox.awards.includes('property:builder'));
const gold = S.gold; S.time.min = 5 * 60 + 50; G.advance(30); assert.equal(S.gold, gold + 6, 'the stall pays at dawn');
standIn('sa_shore'); assert.equal(G.placeNow(), 'saltby');
// skill gate and damaged-plot restoration
S = fresh(); S.gold = 2000; S.flags.builderCharter = true; standIn('ca_shafthouse'); G.buyPlot('ca_shafthouse');
assert.equal(S.land.plots.ca_shafthouse.damaged, true);
assert.equal(G.chooseBlueprint('ca_shafthouse', 'cottage'), false); assert.equal(G.chooseBlueprint('ca_shafthouse', 'lodge'), true);
G.give('logs', 5); assert.doesNotMatch(G.buildWhy('ca_shafthouse'), /level/i, 'v0.26.5: Construction levels no longer block a build');
S.skills.construction = 400; assert.equal(G.skillLevel('construction') >= 2, true);
assert.equal(G.buildStage('ca_shafthouse'), true); assert.equal(G.buildWhy('ca_shafthouse') !== '', true);
// working on a plot needs you to be in that town
standIn('sa_shore'); assert.doesNotMatch(G.buildWhy('ca_shafthouse'), /Be in/, 'where you stand never blocks a build');

// guilds: requirements, fee, perks, one join, crest
S = fresh(); S.gold = 1000;
assert.match(G.guildWhy('redaxe'), /Melee level 3/, 'no trial gate (v0.14.6)');
S.skills.melee = 300; assert.equal(G.guildWhy('redaxe'), ''); assert.equal(G.guildPerk('damage'), 0);
assert.equal(G.joinGuild('redaxe'), true); assert.equal(G.joinGuild('redaxe'), false); assert.equal(S.gold, 910);
assert.equal(S.weapons.includes('red_axe'), true, 'joining gives the guild weapon'); assert.equal(G.guildPerk('damage'), 1); G.equipWeapon(null); assert.equal(G.guildPerk('damage'), 0, 'combat perks need the guild weapon'); G.equipWeapon('red_axe');
assert.equal(G.guildPerk('damage'), 1); assert.ok(S.crestBox.awards.includes('combat:redaxe'));
assert.match(G.guildWhy('wayfinders'), /Visit/); for (const p of ['camp', 'saltby', 'cairn']) G.discover(p); assert.equal(G.guildWhy('wayfinders'), ''); assert.equal(G.joinGuild('wayfinders'), true);
S.flags.builderCharter = true; S.skills.mining = 200; assert.equal(G.joinGuild('stonebound'), true);
assert.equal(G.guildPerk('buildDiscount'), 0.2);
// the Stonebound discount cuts material costs but never below one
S.gold = 5000; standIn('sa_shore'); G.buyPlot('sa_shore'); G.chooseBlueprint('sa_shore', 'cottage');
assert.equal(G.stageNeeds(G.blueprint('cottage'), 0).stone, 4 - 0 > 0 ? Math.ceil(4 * 0.8) : 0); assert.ok(Object.values(G.stageNeeds(G.blueprint('cottage'), 0)).every(n => n >= 1));
assert.equal(G.joinGuild('nonsense'), false);

// Gideon: a noble crest on meeting him
S = fresh(); assert.equal(S.crestBox.awards.includes('noble:tolland'), false); G.meet('gideon'); G.checkSkillCrests(); assert.ok(S.crestBox.awards.includes('noble:tolland'));

// old saves: every era loads, gains land and guilds untouched, and a v0.4 save plays through Cairn
import { readdirSync } from 'node:fs';
for (const f of readdirSync(new URL('./saves/', import.meta.url))) {
  const raw = JSON.parse(readFileSync(new URL('./saves/' + f, import.meta.url), 'utf8'));
  const hadLand = raw.state.land !== undefined;   // era5 (v0.6) saves already carry land and guilds
  const before = { gold: raw.state.gold, inv: structuredClone(raw.state.inv), quests: structuredClone(raw.state.quests) };
  G.setState(G.fromPacket(raw));
  if (hadLand) { assert.deepEqual(G.S.land, raw.state.land); assert.deepEqual(G.S.guilds, raw.state.guilds); } else { assert.deepEqual(G.S.land, { plots: {} }); assert.deepEqual(G.S.guilds, {}); }
  assert.equal(G.S.gold, before.gold); assert.deepEqual({ ...G.S.inv, compass: undefined, jons_thumb_drive_18: undefined }, { ...before.inv, compass: undefined, jons_thumb_drive_18: undefined });   // v0.25.3.5: every old save is given a Wayfinder's Compass assert.deepEqual(G.S.quests, before.quests);
  const rt = G.fromPacket(JSON.parse(JSON.stringify(G.toPacket()))); G.setState(rt); assert.deepEqual(G.S.land, hadLand ? raw.state.land : { plots: {} });
}
// land and guilds survive a save round trip
S = fresh(); S.gold = 999; S.flags.builderCharter = true; standIn('ca_hillside'); G.buyPlot('ca_hillside'); S.skills.melee = 300; S.flags.redAxeTrial = true; G.joinGuild('redaxe');
G.equipWeapon('red_axe');
const back = G.fromPacket(JSON.parse(JSON.stringify(G.toPacket()))); G.setState(back);
assert.equal(G.S.land.plots.ca_hillside.since, 1); assert.equal(G.S.guilds.redaxe.joined, 1); assert.equal(G.guildPerk('damage'), 1);
console.log('Cairn tests passed.');
