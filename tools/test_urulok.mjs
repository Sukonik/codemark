// v0.36.9 Urulok, the Great Fire Drake: deflects everything, regenerates, only a ranged hit in the rear-back window stuns him.
// Run: node tools/test_urulok.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { newBoss, bossHurt, bossStep, exposed } from '../js/boss.js';
const U = JSON.parse(fs.readFileSync(new URL('../data/bosses.json', import.meta.url), 'utf8')).bosses.find(b => b.id === 'urulok');
const W = JSON.parse(fs.readFileSync(new URL('../data/world.json', import.meta.url), 'utf8'));
assert.ok(U && U.mechanic === 'drake' && U.hp >= 3000 && U.meleeMult === 0.1 && U.jonAfter && U.drake.regenPerSec === 2);
assert.doesNotMatch(JSON.stringify(U), /[–—]/, 'no dashes');
const d = W.dungeons.find(x => x.id === 'urulok_hoard'); assert.ok(d && d.entrance[0] >= 858 && W.rows[d.entrance[1]][d.entrance[0]] === '%' && d.enter[1] >= 702);
// 1. scales deflect every shot, melee and magic: zero damage
let st = newBoss(U, 0);
for (const src of ['melee', 'ranged', 'magic', 'other']) assert.equal(bossHurt(U, st, 500, src, 100).dmg, 50, src + ' chips scales');
// 2. ranged hits ricochet (with a cooldown, so spraying costs you), melee does not
st = newBoss(U, 0); let r = bossHurt(U, st, 20, 'ranged', 1000); assert.ok(r.events.some(e => e.t === 'ricochet'));
r = bossHurt(U, st, 20, 'ranged', 1100); assert.ok(!r.events.some(e => e.t === 'ricochet'), 'cooldown'); r = bossHurt(U, st, 20, 'ranged', 1000 + U.drake.ricochetCdMs + 1); assert.ok(r.events.some(e => e.t === 'ricochet'));
assert.ok(!bossHurt(U, newBoss(U, 0), 20, 'melee', 1000).events.length);
// 3. the AI cycles attacks, then rears back for exactly the window; no ranged hit means he breathes
st = newBoss(U, 0); let now = 0; const seen = new Set(), ctx = { dist: 120, ux: 1, uy: 0 }; let rear = 0, breath = 0;
for (let i = 0; i < 6000; i++) { now += 50; for (const a of bossStep(U, st, ctx, now).acts) { seen.add(a.t); if (a.t === 'rear') rear++; if (a.t === 'breath') breath++; } }
for (const a of ['napalm', 'dive', 'gust', 'gaze', 'smoke', 'rear', 'breath', 'claw', 'tail', 'mirage']) assert.ok(seen.has(a), 'he does ' + a);
// v0.36.17: the close attacks (claw, tail) only come when you stand at his feet, and never starve the rear window
{ const far = newBoss(U, 0), seenFar = new Set(); let nw = 0; for (let i = 0; i < 4000; i++) { nw += 50; for (const a of bossStep(U, far, { dist: 400, ux: 1, uy: 0 }, nw).acts) seenFar.add(a.t); } assert.ok(!seenFar.has('claw') && !seenFar.has('tail') && seenFar.has('rear'), 'far away: no close attacks');
  assert.ok(U.drake.claw.dmg > 0 && U.drake.tail.radius > U.drake.close.range && U.drake.castMs.claw && U.drake.castMs.tail, 'close attack data');
  for (const k of ['crouch', 'roar', 'guard', 'breath', 'magma', 'smoke', 'claw', 'wing', 'tail', 'rest']) { const P = U.poses[k]; assert.ok(P && P.size[0] > 200 && P.eye && P.mouth && P.patch, 'pose ' + k); assert.ok(fs.existsSync(new URL('../art/urulok_' + k + '.webp', import.meta.url)), 'art for ' + k); } }
assert.ok(rear > 3 && (breath === rear || breath === rear-1), 'every rear ends in a breath when nobody shoots the patch');
// 4. shoot the patch in the window: stunned, then every hit counts; the stun ends
st = newBoss(U, 0); now = 0; let guard = 0; while (st.phase !== 'rear' && guard++ < 5000) { now += 50; bossStep(U, st, ctx, now); }
assert.equal(st.phase, 'rear'); assert.equal(bossHurt(U, st, 40, 'melee', now).dmg, 20, 'melee cannot open him');
r = bossHurt(U, st, 40, 'ranged', now + 800); assert.ok(r.events.some(e => e.t === 'stunned') && r.dmg === 40 && exposed(U, st, now + 900));
assert.equal(bossHurt(U, st, 40, 'melee', now + 1500).dmg, Math.round(40 * U.drake.exposedMult), 'exposed to everything while stunned');
let t = now + 800; while (st.phase === 'stunned' && t < now + 800 + U.drake.stunMs + 2000) { t += 50; bossStep(U, st, ctx, t); } assert.notEqual(st.phase, 'stunned'); assert.equal(bossHurt(U, st, 40, 'ranged', t).dmg, 4, 'armor is back');
// 5. he outheals a blind player: spraying all day is a net loss (regen 9/s vs a rear window every few attacks)
const cycle = (U.drake.prowlMs * 3 + U.drake.castMs.napalm * 2 + U.drake.rearMs) / 1000; assert.ok(U.drake.regenPerSec * cycle < 60, 'regen no longer outpaces modest sustained damage');
// 6. the hoard is a real lair: the shipped Jon check and loot
assert.ok(JSON.parse(fs.readFileSync(new URL('../data/gear.json', import.meta.url), 'utf8')).gear.find(g => g.id === 'urulok_heartscale').unique);
// 7. Shademere has four bosses in four dungeons; Urulok's is the largest; the others drop loot; only Urulok brings Jon
const all = JSON.parse(fs.readFileSync(new URL('../data/bosses.json', import.meta.url), 'utf8')).bosses, K6 = ['bakunawa', 'kapre', 'tikbalang', 'urulok'];
const six = all.filter(b => K6.includes(b.id)); assert.equal(six.length, 4);
const area = id => { const a = W.dungeons.find(x => x.id === six.find(b => b.id === id).dungeon).arena; return (a[2] - a[0] + 1) * (a[3] - a[1] + 1); };
for (const id of ['bakunawa', 'kapre', 'tikbalang']) { assert.ok(area('urulok') > area(id) * 2, 'the Hoard is the largest (' + id + ')'); assert.ok(six.find(b => b.id === id).drops.length && !six.find(b => b.id === id).jonAfter, id + ' drops loot, no Jon'); }
assert.deepEqual(all.filter(b => b.jonAfter).map(b => b.id), ['urulok'], 'Jon meets you only after Urulok');
const gear = JSON.parse(fs.readFileSync(new URL('../data/gear.json', import.meta.url), 'utf8')).gear; for (const id of ['moonwake_pearl', 'ember_cigar_band', 'wrongway_horseshoe', 'urulok_heartscale']) assert.ok(gear.find(g => g.id === id)?.unique, id);
for (const id of ['hollow_balete', 'wrong_way_trail']) { const dd = W.dungeons.find(x => x.id === id); assert.ok(dd && W.rows[dd.entrance[1]][dd.entrance[0]] === '%' && W.rows[dd.entrance[1] - 1][dd.entrance[0]] === '.', id + ' door'); }
// v0.36.17: which pose each phase uses
{ const { poseKey, poseData } = await import('../js/urulokfx.js'); const q = (ph, o = {}) => poseKey(U, { phaseAt: 0, ...o }, 100, ph);
  assert.equal(q('chase'), 'base'); assert.equal(q('chase', { enraged: true }), 'guard'); assert.equal(q('rear'), 'roar'); assert.equal(q('exhale'), 'breath'); assert.equal(q('stunned'), 'smoke');
  assert.equal(q('cast', { cur: 'napalm' }), 'magma'); assert.equal(q('cast', { cur: 'gust' }), 'wing'); assert.equal(q('cast', { cur: 'smoke' }), 'smoke'); assert.equal(q('cast', { cur: 'claw' }), 'claw'); assert.equal(q('cast', { cur: 'tail' }), 'tail');
  assert.equal(q('cast', { cur: 'dive' }), 'crouch'); assert.equal(poseKey(U, { phaseAt: 0, cur: 'dive' }, 900, 'cast'), 'wing', 'dive: crouch, then airborne');
  assert.equal(poseData(U, 'base').size[0], 547); assert.deepEqual(poseData(U, 'roar').mouth, U.poses.roar.mouth); assert.ok(poseData(U, 'wing').wings.length === 2); }
// v0.36.18: the heat mirage
{ const M = U.drake.mirage; assert.ok(M && M.clones === 2 && M.ms >= 5000 && U.drake.castMs.mirage > 0 && U.drake.attacks.includes('mirage'), 'mirage data');
  const { poseKey: pk } = await import('../js/urulokfx.js'); assert.equal(pk(U, { phaseAt: 0, cur: 'mirage' }, 100, 'cast'), 'guard'); }
console.log('Urulok tests passed.');

assert.deepEqual(d.size,[44,34]); assert.ok(d.arena[2]<d.origin[0]+d.size[0]);
for(const p of ['chase','rear','stunned']){const f=newBoss(U,0); f.phase=p;if(p==='stunned')f.stunUntil=8000;const r=bossHurt(U,f,34,'magic',100,['fire']);assert.equal(r.dmg,0);assert.equal(r.heal,34);assert.ok(r.events.some(x=>x.t==='fireAbsorb'));assert.equal(f.phase,p);}
{const f=newBoss(U,0);f.phase='rear';const r=bossHurt(U,f,20,'magic',100,['fire','water']);assert.equal(r.heal,10);assert.equal(r.dmg,10);assert.equal(f.phase,'stunned');}
{const f=newBoss(U,0);f.phase='rear';const r=bossHurt(U,f,6,'ranged',100,['water']);assert.equal(r.dmg,6);assert.equal(f.stunUntil,8100);}
{const f=newBoss(U,0);f.phase='stunned';f.stunUntil=8000;let rearAt=0;for(let n=8000;n<=13100;n+=50){if(bossStep(U,f,{dist:100,ux:1,uy:0},n).acts.some(a=>a.t==='rear')){rearAt=n;break;}}assert.equal(rearAt,13000);}
console.log('Real Battles balance and fire absorption passed.');

import * as G from '../js/state.js';
import {objectives} from '../js/quest-compass.js';
const dir=new URL('../data/',import.meta.url); const data=Object.fromEntries(fs.readdirSync(dir).filter(f=>f.endsWith('.json')).map(f=>[f==='businesses.json'?'biz':f.slice(0,-5),JSON.parse(fs.readFileSync(new URL(f,dir),'utf8'))]));G.setData(data);
for(let y=d.origin[1];y<d.origin[1]+d.size[1];y++)for(let x=d.origin[0];x<d.origin[0]+d.size[0];x++)if(W.rows[y][x]==='P')assert.equal(G.dungeonAtTile(x,y),d.id,'walkable hoard tile '+x+','+y);
const save={flags:{litLampFed:true},pos:{x:863*32,y:317*32}};assert.deepEqual(objectives(data,save).find(r=>r.id==='quest:great_fire_drake').points[0],{x:863,y:317,label:"Urulok's Hoard"});save.flags.urulokSlain=true;assert.ok(!objectives(data,save).some(r=>r.id==='quest:great_fire_drake'));
