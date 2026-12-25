// v0.42.3 The 42, batch one: seventeen characters with unique perks, Bali and Becky's day and night homes, the Wulff rescue and the Voltguard Dungeon.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as G from '../js/state.js';
const rd = f => JSON.parse(fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8'));
G.setData(Object.fromEntries(fs.readdirSync(new URL('../data/', import.meta.url)).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5)).map(f => [f === 'businesses' ? 'biz' : f, rd('data/' + f + '.json')])));
globalThis.localStorage = { setItem() {}, getItem() { return null; } };
const fresh = () => { G.setState(G.newState('T', 'H', { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] })); G.S.followers.cap = 6; return G.S; };
const D = G.D, W = D.world, N0 = W.north.rows.length, rows = [...W.north.rows, ...W.rows], t = (x, y) => rows[y + N0][x];
const IDS = ['teo_coronado', 'silvia_melas', 'ayela_vesper', 'lasso_davidson', 'modi_spellwright', 'marina_duskwater', 'lex_magnor', 'margi_cinderwheel', 'lau_truehand', 'jake_goldsworth', 'emma_wulff', 'luna_wulff', 'clara_wulff', 'lisa_friedman', 'jean_light', 'bali_rose', 'becky_soma'];
const names = new Set(); let women = 0;
for (const id of IDS) { const n = D.npcs.npcs.find(x => x.id === id), f = D.followers.followers.find(x => x.id === id), r = D.sprites.people[id]; assert.ok(n && f && r, id);
  assert.ok(n.proposed && r.age >= 19, id + ' is a proposed adult'); assert.ok(!names.has(n.name), 'unique name ' + n.name); names.add(n.name); if (r.gender === 'female') women++;
  assert.ok(f.perk && Object.keys(f.perk).length && f.perkText, id + ' has a perk and says so'); assert.ok(f.talk.join.length === 8 && f.talk.kinship.length === 4 && f.talk.romance.length === 6, id + ' talk banks');
  assert.ok(!/\u2014/.test(JSON.stringify([n, f])), id + ' no em dashes'); assert.ok(G.weaponDef(f.weapon), id + ' weapon ' + f.weapon);
  if (id !== 'clara_wulff' && !n.sched) assert.ok('.,nj%'.includes(t(n.x, n.y)), id + ' on open ground'); }
assert.ok(women / IDS.length >= 0.65, 'mostly women ' + women);
// perks: a sword for Bali, Becky's defense and unarmed damage, nothing without them
let S = fresh(); const base = G.weaponDamage(() => 0.9).dmg, def0 = G.armorDefense(); G.meet('bali_rose'); G.joinParty('bali_rose'); G.meet('becky_soma'); G.joinParty('becky_soma');
assert.equal(G.partyPerk('swordDmg'), 2); assert.equal(G.partyPerk('defense'), 2); assert.equal(G.partyPerk('unarmedDmg'), 3); assert.equal(G.partyPerk('swimXpPct'), 10);
S.equipped = 'fists'; const unarmed = G.weaponDamage(() => 0.9).dmg; G.leaveParty?.('becky_soma'); S.followers.party = S.followers.party.filter(x => x !== 'becky_soma'); assert.equal(unarmed - G.weaponDamage(() => 0.9).dmg, 3, 'Becky adds 3 to fists');
S.followers.party.push('becky_soma'); assert.equal(G.armorDefense() - def0, 2, 'Becky adds 2 defense'); assert.ok(G.swimBonusPct() >= 10, 'they love swimming');
S = fresh(); S.weapons.push('sword'); S.equipped = 'sword'; const swordBase = G.weaponDamage(() => 0.9).dmg; G.meet('bali_rose'); G.joinParty('bali_rose'); assert.equal(G.weaponDamage(() => 0.9).dmg - swordBase, 2, '+2 with any sword');
S.weapons.push('hammer'); S.equipped = 'hammer'; const hb = G.weaponDamage(() => 0.9).dmg; S.followers.party = []; assert.equal(hb - G.weaponDamage(() => 0.9).dmg, 0, 'no sword bonus with a hammer');
// schedule data: Emberwell by day, Teahaven by night, for both
for (const id of ['bali_rose', 'becky_soma']) { const n = D.npcs.npcs.find(x => x.id === id); assert.equal(n.sched.length, 2); assert.equal(n.sched[0].where, 'Emberwell'); assert.equal(n.sched[1].where, 'Teahaven'); assert.ok(n.sched[0].from === 6 && n.sched[0].to === 20 && n.sched[1].from === 20 && n.sched[1].to === 6); for (const e of n.sched) assert.ok('.,nj%'.includes(t(e.x, e.y)), id + ' schedule spot'); }
const bali = D.npcs.npcs.find(x => x.id === 'bali_rose'), becky = D.npcs.npcs.find(x => x.id === 'becky_soma'); assert.ok(Math.abs(bali.sched[0].x - becky.sched[0].x) <= 6 && Math.abs(bali.sched[1].x - becky.sched[1].x) <= 6, 'they stand near each other');
// the Wulff rescue, part 1: the Voltguard Dungeon (the cliff north of Yuhold) holds Emma and Luna; part 2: the Abyssal Dungeon (Deepstone) holds Clara
const dv = W.dungeons.find(d => d.id === 'voltguard_dungeon'); assert.ok(dv && t(...dv.entrance) === 'H' && G.dungeonDef('voltguard_dungeon')); const vb = G.bossOf('voltguard_dungeon'); assert.equal(vb.id, 'vexen'); assert.ok(vb.paper === true && vb.npc === 'vexen_crimsonveil' && D.sprites.people.vexen_crimsonveil);
const yuhold = W.places.find(p => p.id === 'yuhold').rect; assert.ok(Math.abs(dv.entrance[0] - (yuhold[0] + yuhold[2]) / 2) < 70 && Math.abs(dv.entrance[1] - yuhold[1]) < 15, 'the Voltguard Dungeon is in the cliff north of Yuhold, Kingdom 4');
const vc = dv.cell; assert.deepEqual(vc.npcs, ['emma_wulff', 'luna_wulff']); assert.equal(vc.prisoners.length, 2); const [vbx, vy0, vy1] = vc.bars; for (let y = vy0; y <= vy1; y++) assert.equal(t(vbx, y), 'P'); for (const pr of vc.prisoners) assert.equal(t(...pr.at), 'P'); assert.equal(t(...vc.stand), 'P'); assert.ok(vc.joins && vc.hintLines.length && vc.freeLines.some(l => /mother|Clara/.test(l[1])), 'they say their mother is trapped too');
assert.ok(vb.drops.some(d => d.item === vc.key) && D.items.items.find(i => i.id === vc.key));
for (const id of ['emma_wulff', 'luna_wulff']) { const n = D.npcs.npcs.find(x => x.id === id); assert.equal(n.needsFlag, 'wulffSistersFreed', id + ' is only seen after the rescue'); assert.equal(n.where, 'The Crowned Stag', id + ' waits at the Crowned Stag in Aldermark'); }
const lasso = D.npcs.npcs.find(x => x.id === 'lasso_davidson'); assert.equal(lasso.quest, 'wulff_sisters'); const q1 = D.quests.quests.find(x => x.id === 'wulff_sisters'); assert.ok(q1.steps.some(s => s.wait?.flag === 'vexenSlain') && q1.steps.some(s => s.wait?.flag === 'wulffSistersFreed')); assert.ok(/liked/.test(JSON.stringify(q1)), 'he liked them both');
const dg = W.dungeons.find(d => d.id === 'abyssal_dungeon'); assert.ok(dg && t(...dg.entrance) === 'H' && G.dungeonDef('abyssal_dungeon')); const boss = G.bossOf('abyssal_dungeon'); assert.equal(boss.id, 'vesra'); assert.ok(boss.paper === true && boss.npc === 'vesra_nightthorn' && D.sprites.people.vesra_nightthorn);
const hd = W.places.find(p => p.id === 'hammerdeep').rect; assert.ok(dg.entrance[0] >= hd[0] && dg.entrance[0] <= hd[2] && dg.entrance[1] >= hd[1] && dg.entrance[1] <= hd[1] + 6, 'the Abyssal door is in the north-west wall of Deepstone (Hammerdeep), Kingdom 4'); assert.ok(dg.entrance[0] < G.dungeonDef('gem_vault').entrance[0], 'it is on the left of the Gem Vault');
for (const d of [dv, dg]) for (const o of [dv, dg]) if (d !== o) assert.ok(d.origin[1] + 24 <= o.origin[1] || o.origin[1] + 24 <= d.origin[1] || d.origin[0] + 40 <= o.origin[0], 'dungeon blocks do not overlap');
const c = dg.cell; assert.equal(c.npc, 'clara_wulff'); const [bx, y0, y1] = c.bars; for (let y = y0; y <= y1; y++) assert.equal(t(bx, y), 'P'); assert.equal(t(...c.stand), 'P'); assert.equal(t(...c.at), 'P'); assert.ok(c.hintLines.length && c.freeLines.length);
assert.ok(boss.drops.some(d => d.item === c.key) && D.items.items.find(i => i.id === c.key));
const clara = D.npcs.npcs.find(x => x.id === 'clara_wulff'); assert.equal(clara.needsFlag, 'claraFreed', 'Clara is only seen at home after the rescue');
const q = D.quests.quests.find(x => x.id === 'wulff_mother'); assert.equal(q.giver, 'emma_wulff'); assert.equal(D.npcs.npcs.find(x => x.id === 'luna_wulff').quest, 'wulff_mother'); assert.ok(q.steps.some(s => s.wait?.flag === 'vesraSlain') && q.steps.some(s => s.wait?.flag === 'claraFreed')); assert.deepEqual(q.appearsWhen, [{ type: 'flag', id: 'wulffSistersFreed' }], 'part 2 begins after part 1');
S = fresh(); S.inv.voltguard_cell_key = 1; S.followers.cap = 6; const r1 = G.freeCell(vc); assert.ok(S.flags.wulffSistersFreed && !S.inv.voltguard_cell_key && r1.joined && G.partyIds().includes('emma_wulff') && G.partyIds().includes('luna_wulff'), 'with room, both join at once');
S = fresh(); S.followers.cap = 1; S.inv.voltguard_cell_key = 1; const r2 = G.freeCell(vc); assert.ok(S.flags.wulffSistersFreed && !r2.joined && r2.joinedIds.length === 1, 'without room, one joins and one goes to the Crowned Stag');
S = fresh(); S.inv.abyssal_cell_key = 1; S.followers.cap = 6; const r3 = G.freeCell(c); assert.ok(S.flags.claraFreed && !S.inv.abyssal_cell_key && r3.joined === true && G.partyIds().includes('clara_wulff'), 'Clara joins if you let her');
S = fresh(); S.followers.cap = 6; S.followers.party = ['onette_ursula', 'nila_dawnflare', 'tor_kheth', 'mina_pearl', 'cora_field', 'wyn_hex']; S.inv.abyssal_cell_key = 1; const r4 = G.freeCell(c); assert.ok(S.flags.claraFreed && !r4.joined, 'or she rests at the inn in Deepstone');
assert.equal(clara.where, 'The Deepstone Rest', 'Clara waits at the Deepstone inn'); assert.ok(D.biz.shops.hd_inn.rooms.length && W.buildings.find(b => b.id === 'hd_inn').destination === 'hotel', 'Deepstone has an inn');
// v0.42.4 the Abyssal Dungeon: a caster at NPC size with arrows that steal health, a light regen, black akita summons and mobs on the path
import { compileSummons, allowedMob } from '../js/sovereign-summons.js';
const vd = boss.duel; assert.ok(vd.arrowMin === 4 && vd.arrowMax === 8 && vd.waveMin === 4 && vd.waveMax === 8, 'her strikes land for 4 to 8'); assert.ok(vd.arrowSteal > 0 && vd.regenPerSec > 0 && vd.keepAway > 0);
const ak = D.items.enemies.black_akita; assert.equal(ak.damage, 4, 'each akita bite is 4'); assert.ok(allowedMob(ak), 'akitas are legal summons'); assert.ok(D.sprites.mobs.black_akita && D.sprites.mobs.black_akita.recipe.primary === '#12121a', 'full black');
assert.ok(compileSummons(boss, D.items.enemies), 'her akita waves compile'); assert.ok(boss.sovereignSummons.waves.every(w => w.mobs.every(m => m === 'black_akita')));
for (const d of [dv, dg]) { assert.ok(d.mobs.length >= 3, d.id + ' has mobs on the path before the boss'); for (const sp of d.mobs) for (let y = sp.rect[1]; y <= sp.rect[3]; y++) for (let x = sp.rect[0]; x <= sp.rect[2]; x++) assert.equal(t(x, y), 'P', sp.enemy + ' spawn rect is dungeon floor'); }
// the Deepstone errands: each has a reachable source
const wz = W.spawns.find(sp => sp.enemy === 'ash_weasel'); assert.ok(wz.rect[1] <= 618 && wz.max >= 4 && D.items.enemies.ash_weasel.dropChance >= 0.7, 'ash weasels hunt a wider strip'); assert.ok(D.biz.shops.lens_works.sells.some(o => o.give.dune_glass) && W.buildings.find(b => b.id === 'lens_works').kind === 'shop', 'dune glass is sold at the Lens Works');
assert.ok(D.biz.shops.deep_lake_dock.sells.some(o => o.give.moonscale_carp)); for (const id of ['bad_air', 'ketta_sunlight', 'lake_lamp']) assert.ok(D.quests.quests.find(q => q.id === id).steps[1].mapTargets.length >= 2, id + ' marks where to go');
console.log('The 42 batch one tests passed: 17 characters with perks, schedules, the Abyssal rescue.');
