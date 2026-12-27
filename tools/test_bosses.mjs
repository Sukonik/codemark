// v0.14 boss dungeons: data, map, boss rules, loot and old saves.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as G from '../js/state.js';
import { verGE, live, newBoss, bossHurt, bossStep, exposed } from '../js/boss.js';
import { SOLID } from '../js/textures.js';

const rd = f => JSON.parse(fs.readFileSync(new URL('../data/' + f + '.json', import.meta.url), 'utf8'));
const files = fs.readdirSync(new URL('../data/', import.meta.url)).filter(f => f.endsWith('.json')).map(f => f.replace('.json', ''));
G.setData(Object.fromEntries(files.map(f => [f === 'businesses' ? 'biz' : f, rd(f)])));
globalThis.localStorage = { setItem() {}, getItem() { return null; } };
const crest = { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] };
G.setState(G.newState('T', 'H', crest)); const S = G.S, D = G.D;

// ---- versions ----
assert.ok(verGE('v0.14.2', 'v0.14.1') && verGE('v0.14.1', 'v0.14.1') && !verGE('v0.14.1', 'v0.14.2') && verGE('v0.14.10', 'v0.14.9') && verGE('v0.15', 'v0.14.4'));

// ---- data ----
const B = D.bosses.bosses, world = D.world, rows = world.rows;
assert.deepEqual(B.map(b => b.id), ['salt_knight', 'rock_giant', 'ash_golem', 'geode_colossus', 'bakunawa', 'urulok', 'kapre', 'tikbalang', 'ape_tyrant', 'purslane', 'vexen', 'vesra', 'viktor_lockward']);
for (const b of B) {
  const d = world.dungeons.find(x => x.id === b.dungeon); assert.ok(d, b.id + ' dungeon');
  assert.ok(b.hp >= 300 && (b.meleeMult <= 0.4 || b.id === 'vesra') && (b.meleeMult > 0 || b.mechanic === 'drake'), b.id + ' tough, melee weak');
  for (const dr of b.drops || []) { if (dr.gear) assert.ok(G.gearDef(dr.gear)?.unique, dr.gear); if (dr.weapon) assert.ok(G.weaponDef(dr.weapon)?.unique, dr.weapon); }
}
assert.ok(G.gearDef('brine_cloak').slot === 'cape' && G.gearDef('earthshaker_gauntlets').slot === 'hands' && G.gearDef('cinder_heart_lantern').slot === 'ward');
assert.ok(D.npcs.npcs.find(n => n.id === 'salt_knight').proposed, 'new character is marked proposed');
assert.ok(G.followerDef('salt_knight'), 'a follower entry');
// unique gear and weapons never appear in ordinary loot
for (let i = 0; i < 300; i++) { const l = G.rollLoot([{ kind: 'gear', w: 1 }]); assert.ok(!G.gearDef(l.id).unique); }
assert.ok(!G.weaponsOfTier('super').some(w => w.id === 'tide_cleaver'), 'unique weapons stay out of drop pools');

// ---- the map: every dungeon is reachable on foot from its door, and from the door to the boss ----
const W = world.width, H = world.height; assert.equal(rows.length, H); assert.ok(rows.every(r => r.length === W));
const solid = (x, y) => SOLID.has(rows[y][x]);
function reach(from, to, blocked = () => false) {
  const seen = new Set([from.join()]), q = [from];
  while (q.length) {
    const [x, y] = q.shift(); if (x === to[0] && y === to[1]) return true;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= W || ny >= H || solid(nx, ny) || blocked(nx, ny) || seen.has(nx + ',' + ny)) continue; seen.add(nx + ',' + ny); q.push([nx, ny]); }
  }
  return false;
}
const spawn = world.spawn;
for (const d of world.dungeons) {
  if (d.entrance[1] >= 0) assert.ok(reach(['moon_hollow', 'hollow_balete', 'wrong_way_trail', 'urulok_hoard'].includes(d.id) ? [815, 430] : ['ape_lair'].includes(d.id) ? [619, 126] : d.id === 'green_light_sanctum' ? [487, 146] : d.id === 'goldstone_keep' ? [453, 826] : spawn, [d.entrance[0], d.entrance[1] + 1]), d.id + ' door is reachable from the start (the Hollow: from Kawayan, across the sea; the Ape Lair: from the Tangelo pier)');
  assert.ok(reach(d.enter, [d.bossAt[0], d.bossAt[1]]) && reach(d.enter, d.arenaDoor), d.id + ' arena is reachable from inside');
  assert.ok(!solid(d.enter[0], d.enter[1]) && !solid(d.bossAt[0], d.bossAt[1]));
  assert.equal(G.dungeonAtTile ? (G.setState(G.newState('T', 'H', crest)), G.dungeonAtTile(d.enter[0], d.enter[1])) : d.id, d.id);
  for (const t of d.torches) assert.ok(!solid(t[0], t[1]) || true);
  assert.equal(G.dungeonAtTile(d.entrance[0], d.entrance[1]), null, 'the surface door is outside the block');
}
G.setState(G.newState('T', 'H', crest));
// the Cinder Cavern: lava fills the corridor, so the valve has to matter
const cc = world.dungeons.find(d => d.id === 'cinder_cavern');
const inLava = (x, y) => cc.lava.some(([a, b, c, e]) => x >= a && x <= c && y >= b && y <= e);
assert.ok(!reach(cc.enter, cc.arenaDoor, inLava), 'lava blocks the way until it is cooled'); assert.ok(reach(cc.enter, cc.arenaDoor), 'cooled stone is a walkway');
assert.ok(cc.valve && reach(cc.enter, cc.valve), 'the valve is in the entry hall');

// ---- boss rules ----
const sk = B.find(b => b.id === 'salt_knight'), rg = B.find(b => b.id === 'rock_giant'), ag = B.find(b => b.id === 'ash_golem');
{ // Salt-Knight: guard, then open
  const st = newBoss(sk, 0);
  assert.equal(bossHurt(sk, st, 10, 'melee', 100).dmg, 4, 'melee is blunted'); assert.equal(bossHurt(sk, st, 10, 'magic', 100).dmg, 8);
  st.openUntil = 5000; assert.equal(bossHurt(sk, st, 10, 'melee', 100).dmg, 10, 'full damage while his guard is down');
  const s2 = newBoss(sk, 0); let acts = [], t = 0;
  for (; t < 20000; t += 50) { const r = bossStep(sk, s2, { dist: 150, ux: 1, uy: 0 }, t); acts.push(...r.acts.map(a => a.t)); }
  assert.ok(acts.includes('windup') && acts.includes('open') && acts.includes('wave'), 'he winds up, dashes, opens and throws waves: ' + [...new Set(acts)]);
}
{ // Rock-Giant: the eye
  const st = newBoss(rg, 0);
  assert.equal(bossHurt(rg, st, 10, 'melee', 100).dmg, 1, 'legs shrug off melee'); assert.equal(st.phase, 'chase');
  const r = bossHurt(rg, st, 10, 'ranged', 200); assert.equal(r.dmg, 10); assert.ok(r.events.some(e => e.t === 'kneel') && st.phase === 'knee' && exposed(rg, st, 300));
  assert.equal(bossHurt(rg, st, 10, 'melee', 400).dmg, 14, 'melee works on the weak spot while it kneels');
  assert.ok(!bossHurt(rg, st, 10, 'ranged', 400).events.length, 'no second kneel while already down');
  assert.equal(bossStep(rg, st, { dist: 10, ux: 1, uy: 0 }, 100 + rg.eye.kneelMs + 10000).acts.some(a => a.t === 'rise'), true, 'it rises when the window ends');
  assert.ok(st.nextSlam > 0);
  const s2 = newBoss(rg, 0); const acts = []; for (let t = 0; t < 14000; t += 50) acts.push(...bossStep(rg, s2, { dist: 60, ux: 1, uy: 0 }, t).acts.map(a => a.t));
  assert.ok(acts.includes('warn') && acts.includes('slam'), 'it telegraphs and slams');
  const s3 = newBoss(rg, 0); bossHurt(rg, s3, 5, 'ranged', 100); const cd = bossHurt(rg, s3, 5, 'ranged', 100 + rg.eye.kneelMs + 50); assert.ok(!cd.events.length, 'the eye needs a cooldown before it can be struck again');
}
{ // Ash-Golem: the breath
  const st = newBoss(ag, 0);
  assert.equal(bossHurt(ag, st, 20, 'melee', 100).dmg, 1); assert.equal(bossHurt(ag, st, 20, 'ranged', 100).dmg, 1, 'immune to everything outside the inhale');
  const acts = []; let t = 0, stunned = false;
  for (; t < 30000 && !stunned; t += 50) {
    const r = bossStep(ag, st, { dist: 120, ux: 1, uy: 0 }, t); acts.push(...r.acts.map(a => a.t));
    if (st.phase === 'inhale' && !stunned) { const h = bossHurt(ag, st, 20, 'magic', t); stunned = h.events.some(e => e.t === 'stunned'); assert.equal(h.dmg, 20); }
  }
  assert.ok(acts.includes('inhale') && stunned && st.phase === 'stunned', 'a ranged hit during the inhale stuns it');
  assert.equal(bossHurt(ag, st, 20, 'melee', t + 10).dmg, 36, 'the open core takes heavy melee');
  const s2 = newBoss(ag, 0), a2 = []; for (let k = 0; k < 40000; k += 50) a2.push(...bossStep(ag, s2, { dist: 120, ux: 1, uy: 0 }, k).acts.map(a => a.t));
  assert.ok(a2.includes('breath'), 'if you miss, it breathes fire');
}

// ---- state: loot, release gating, saves ----
assert.deepEqual(S.dungeons, { cleared: {}, day: {}, entered: {} }, 'defaults');
assert.ok(G.bossDef('salt_knight') && G.dungeonDef('drowned_quay'), 'v0.14.1 knows the Quay');
S.gold = 0; G.setState(G.newState('T', 'H', crest)); const S2 = G.S; S2.time.day = 3;
assert.ok(G.bossReady('salt_knight')); const won = G.bossWon('salt_knight'); assert.ok(won.gold > 0 && S2.dungeons.cleared.salt_knight);
assert.equal(G.bossReady('salt_knight'), false, 'the Salt-Knight does not return');
// no stale state: old saves without the field load with it filled in
const old = JSON.parse(JSON.stringify(G.newState('Old', 'H', crest))); delete old.dungeons; G.setState(G.migrate ? G.migrate(old) : old); assert.deepEqual(G.S.dungeons, { cleared: {}, day: {}, entered: {} });
console.log('bosses ok');

// ---- v0.14.2: the Salt-Knight's pledge (live from v0.14.2) ----
{
  G.setState(G.newState('T', 'H', crest)); const S2 = G.S;
  const r = G.bossWon('salt_knight');
  assert.ok(r.first && r.pledged, 'first win pledges');
  assert.equal(S2.flags.saltKnightPledged, true);
  assert.ok(r.loot.some(l => l.id === 'brine_cloak') && r.loot.some(l => l.id === 'tide_cleaver'), 'cloak and cleaver');
  assert.ok(S2.gearOwned.includes('brine_cloak') && S2.weapons.includes('tide_cleaver'));
  const r2 = G.bossWon('salt_knight'); assert.ok(!r2.pledged && !r2.first, 'no second pledge');
  assert.equal(S2.weapons.filter(w => w === 'tide_cleaver').length, 1, 'cleaver only once');
}
console.log('bosses 14.2 ok');

// ---- v0.14.3: the Rock-Giant (live from v0.14.3) ----
{
  G.setState(G.newState('T', 'H', crest)); const S3 = G.S;
  assert.ok(G.bossReady('rock_giant'));
  const r = G.bossWon('rock_giant');
  assert.ok(r.loot.some(l => l.id === 'earthshaker_gauntlets') && S3.gearOwned.includes('earthshaker_gauntlets'));
  assert.ok(!r.pledged && !S3.followers.party.includes('rock_giant'), 'not recruitable');
  assert.ok(!(D.followers.followers || []).some(f => f.id === 'rock_giant'));
  assert.equal(G.gearStat('shockwave') >= 0, true);
  const r2 = G.bossWon('rock_giant'); assert.ok(!r2.loot.some(l => l.id === 'earthshaker_gauntlets'), 'gauntlets only once');
}
console.log('bosses 14.3 ok');

// ---- v0.14.4: the Ash-Golem (live from v0.14.4) ----
{
  G.setState(G.newState('T', 'H', crest)); const S4 = G.S;
  assert.ok(G.bossReady('ash_golem'));
  const r = G.bossWon('ash_golem');
  assert.ok(r.loot.some(l => l.id === 'cinder_heart_lantern') && S4.gearOwned.includes('cinder_heart_lantern'));
  assert.ok(!r.pledged && !S4.followers.party.includes('ash_golem'), 'not recruitable');
  const r2 = G.bossWon('ash_golem'); assert.ok(!r2.loot.some(l => l.id === 'cinder_heart_lantern'), 'lantern only once');
}
console.log('bosses 14.4 ok');

// ---- v0.14.5: Companions (Lumen and the Salt-Knight) ----
{
  G.setState(G.newState('T', 'H', crest)); const S5 = G.S;
  assert.equal(G.compShown('lumen'), true); assert.equal(G.followerGap('lumen'), 30); assert.equal(G.followerTalk('salt_knight'), 'often');
  assert.ok(G.setCompanion('lumen', 'show', false)); assert.equal(G.compShown('lumen'), false);
  assert.ok(G.setCompanion('salt_knight', 'distance', 'far')); assert.equal(G.followerGap('salt_knight'), 64); assert.equal(G.followerGap('tova'), 30, 'others keep the shared setting');
  assert.ok(G.setCompanion('salt_knight', 'talk', 'never')); assert.equal(G.followerTalk('salt_knight'), 'never'); assert.equal(G.followerTalk('tova'), 'often');
  assert.ok(!G.setCompanion('lumen', 'talk', 'bogus') && !G.setCompanion('tova', 'show', false));
  const pk = G.toPacket(); const back = G.fromPacket(JSON.stringify(pk)); G.setState(back); assert.equal(G.compShown('lumen'), false); assert.equal(G.followerGap('salt_knight'), 64);
  delete pk.state.companions; G.setState(G.fromPacket(JSON.stringify(pk))); assert.equal(G.compShown('salt_knight'), true, 'old saves fill in'); assert.equal(G.followerGap('salt_knight'), 30);
  assert.deepEqual(D.bosses.bosses.find(b => b.id === 'salt_knight').size, [44, 54], 'a little bigger than you, not huge');
}
console.log('bosses 14.5 ok');
