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
// the Wulff rescue
const dg = W.dungeons.find(d => d.id === 'voltguard_dungeon'); assert.ok(dg && t(...dg.entrance) === 'H' && G.dungeonDef('voltguard_dungeon')); const boss = G.bossOf('voltguard_dungeon'); assert.equal(boss.id, 'vexen'); assert.ok(boss.paper === true && boss.npc === 'vexen_crimsonveil' && D.sprites.people.vexen_crimsonveil);
const yuhold = W.places.find(p => p.id === 'yuhold').rect; assert.ok(Math.abs(dg.entrance[0] - (yuhold[0] + yuhold[2]) / 2) < 70 && Math.abs(dg.entrance[1] - yuhold[1]) < 15, 'the dungeon is by Yuhold, Kingdom 4');
const c = dg.cell; assert.equal(c.npc, 'clara_wulff'); const [bx, y0, y1] = c.bars; for (let y = y0; y <= y1; y++) assert.equal(t(bx, y), 'P'); assert.equal(t(...c.stand), 'P'); assert.equal(t(...c.at), 'P'); assert.ok(c.hintLines.length && c.freeLines.length);
assert.ok(boss.drops.some(d => d.item === c.key) && D.items.items.find(i => i.id === c.key));
const clara = D.npcs.npcs.find(x => x.id === 'clara_wulff'); assert.equal(clara.needsFlag, 'claraFreed', 'Clara is only seen at home after the rescue');
const q = D.quests.quests.find(x => x.id === 'wulff_mother'); assert.equal(q.giver, 'emma_wulff'); assert.equal(D.npcs.npcs.find(x => x.id === 'luna_wulff').quest, 'wulff_mother'); assert.ok(q.steps.some(s => s.wait?.flag === 'vexenSlain') && q.steps.some(s => s.wait?.flag === 'claraFreed'));
S = fresh(); S.inv.voltguard_cell_key = 1; const r = G.freeCell(c); assert.ok(S.flags.claraFreed && !S.inv.voltguard_cell_key && r.joined === false);
console.log('The 42 batch one tests passed: 17 characters with perks, schedules, the Voltguard rescue.');
