// v0.36.9 Urulok, the Great Fire Drake: deflects everything, regenerates, only a ranged hit in the rear-back window stuns him.
// Run: node tools/test_urulok.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { newBoss, bossHurt, bossStep, exposed } from '../js/boss.js';
const U = JSON.parse(fs.readFileSync(new URL('../data/bosses.json', import.meta.url), 'utf8')).bosses.find(b => b.id === 'urulok');
const W = JSON.parse(fs.readFileSync(new URL('../data/world.json', import.meta.url), 'utf8'));
assert.ok(U && U.mechanic === 'drake' && U.hp >= 3000 && U.meleeMult === 0 && U.jonAfter && U.drake.regenPerSec >= 5);
assert.doesNotMatch(JSON.stringify(U), /[–—]/, 'no dashes');
const d = W.dungeons.find(x => x.id === 'urulok_hoard'); assert.ok(d && d.entrance[0] >= 858 && W.rows[d.entrance[1]][d.entrance[0]] === '%' && d.enter[1] >= 702);
// 1. scales deflect every shot, melee and magic: zero damage
let st = newBoss(U, 0);
for (const src of ['melee', 'ranged', 'magic', 'other']) assert.equal(bossHurt(U, st, 500, src, 100).dmg, 0, src + ' is deflected');
// 2. ranged hits ricochet (with a cooldown, so spraying costs you), melee does not
st = newBoss(U, 0); let r = bossHurt(U, st, 20, 'ranged', 1000); assert.ok(r.events.some(e => e.t === 'ricochet'));
r = bossHurt(U, st, 20, 'ranged', 1100); assert.ok(!r.events.some(e => e.t === 'ricochet'), 'cooldown'); r = bossHurt(U, st, 20, 'ranged', 1000 + U.drake.ricochetCdMs + 1); assert.ok(r.events.some(e => e.t === 'ricochet'));
assert.ok(!bossHurt(U, newBoss(U, 0), 20, 'melee', 1000).events.length);
// 3. the AI cycles attacks, then rears back for exactly the window; no ranged hit means he breathes
st = newBoss(U, 0); let now = 0; const seen = new Set(), ctx = { dist: 120, ux: 1, uy: 0 }; let rear = 0, breath = 0;
for (let i = 0; i < 6000; i++) { now += 50; for (const a of bossStep(U, st, ctx, now).acts) { seen.add(a.t); if (a.t === 'rear') rear++; if (a.t === 'breath') breath++; } }
for (const a of ['napalm', 'dive', 'gust', 'gaze', 'smoke', 'rear', 'breath']) assert.ok(seen.has(a), 'he does ' + a);
assert.ok(rear > 3 && breath === rear, 'every rear ends in a breath when nobody shoots the patch');
// 4. shoot the patch in the window: stunned, then every hit counts; the stun ends
st = newBoss(U, 0); now = 0; let guard = 0; while (st.phase !== 'rear' && guard++ < 5000) { now += 50; bossStep(U, st, ctx, now); }
assert.equal(st.phase, 'rear'); assert.equal(bossHurt(U, st, 40, 'melee', now).dmg, 0, 'melee cannot open him');
r = bossHurt(U, st, 40, 'ranged', now + 800); assert.ok(r.events.some(e => e.t === 'stunned') && r.dmg === 40 && exposed(U, st, now + 900));
assert.equal(bossHurt(U, st, 40, 'melee', now + 1500).dmg, Math.round(40 * U.drake.exposedMult), 'exposed to everything while stunned');
let t = now + 800; while (st.phase === 'stunned' && t < now + 800 + U.drake.stunMs + 2000) { t += 50; bossStep(U, st, ctx, t); } assert.notEqual(st.phase, 'stunned'); assert.equal(bossHurt(U, st, 40, 'ranged', t).dmg, 0, 'armor is back');
// 5. he outheals a blind player: spraying all day is a net loss (regen 9/s vs a rear window every few attacks)
const cycle = (U.drake.prowlMs * 3 + U.drake.castMs.napalm * 2 + U.drake.rearMs) / 1000; assert.ok(U.drake.regenPerSec * cycle > 60, 'regen outpaces idle chip damage');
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
console.log('Urulok tests passed.');
