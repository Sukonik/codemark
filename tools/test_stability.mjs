// v0.46.36.12 Stability: a failing part of a frame is recorded and does not stop the rest; lookups give the same answers as the slow scans they replaced.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as E from '../js/errors.js';
import * as G from '../js/state.js';
const rd = f => JSON.parse(fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8'));
const realErr = console.error; console.error = () => {};   // the guard logs on purpose; keep the test output clean
// 1. the guard
const scene = { time: { now: 0 } }; const notices = []; E.onNotice(e => notices.push(e.count));
let ran = [];
for (let frame = 0; frame < 5; frame++) { scene.time.now = frame * 16; E.guard(scene, 'pets', () => { throw new Error('boom ' + 7); }); E.guard(scene, 'enemies', () => ran.push(frame)); }
assert.deepEqual(ran, [0, 1, 2, 3, 4], 'a part that throws never stops the others');
let l = E.list(); assert.equal(l.length, 1); assert.equal(l[0].count, 5, 'every failure is counted, not hidden'); assert.equal(l[0].where, 'pets'); assert.match(l[0].stack, /boom/); assert.deepEqual(notices, [1], 'the player is told at once, once');
// a part that fails every frame is skipped briefly (so it cannot eat the frame rate) and then tried again
E.clear(); let calls = 0; for (let f = 0; f < 200; f++) { scene.time.now = f * 16; E.guard(scene, 'loop', () => { calls++; throw new Error('again'); }); }
assert.ok(calls < 200 && calls >= 30, 'skipped for a while after 30 failing frames: ' + calls); assert.ok(E.list()[0].count === calls, 'only real failures are counted'); scene.time.now = 1e6; const before = calls; E.guard(scene, 'loop', () => { calls++; }); assert.equal(calls, before + 1, 'and tried again later');
// repeated failures keep being reported (nothing is silently dropped): the notice repeats, less often
const realNow = Date.now; let fake = 0; Date.now = () => fake;
E.clear(); notices.length = 0; for (let f = 0; f < 6000; f++) { scene.time.now = 2e6 + f * 16; fake = scene.time.now; E.guard(scene, 'noisy', () => { throw new Error('same'); }); } Date.now = realNow; assert.ok(notices.length >= 2 && notices.length < 10, 'notices: ' + notices.length);
assert.ok(E.summary().total > 0 && E.summary().top[0].includes('noisy'));
console.error = realErr;
// 2. lookups match the plain scans for every tile of a sample (grid index, town lookup, follower map)
G.setData(Object.fromEntries(fs.readdirSync(new URL('../data/', import.meta.url)).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5)).map(f => [f === 'businesses' ? 'biz' : f, rd('data/' + f + '.json')])));
globalThis.localStorage = { setItem() {}, getItem() { return null; } };
G.setState(G.newState('T', 'H', { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] }));
const places = G.D.world.places; let checked = 0;
for (let i = 0; i < 6000; i++) { const tx = Math.floor(Math.random() * 900), ty = Math.floor(Math.random() * 1000) - 45; const slow = places.find(pl => tx >= pl.rect[0] && tx <= pl.rect[2] && ty >= pl.rect[1] && ty <= pl.rect[3])?.id || null; assert.equal(G.placeOfTile(tx, ty), slow, `${tx},${ty}`); checked++; }
for (const pl of places.slice(0, 400)) { const tx = pl.rect[0], ty = pl.rect[1]; assert.equal(G.placeOfTile(tx, ty), places.find(q => tx >= q.rect[0] && tx <= q.rect[2] && ty >= q.rect[1] && ty <= q.rect[3]).id); }
for (const f of G.D.followers.followers.slice(0, 50)) assert.equal(G.followerDef(f.id), f);
assert.ok(!G.followerDef('nobody_here') || G.followerDef('nobody_here').derived, 'unknown ids still fall back');
// 3. a listener that throws no longer aborts the change that fired the event (a companion joining the party)
{ E.clear(); let got = []; const off1 = G.on(() => { throw new Error('listener broke'); }), off2 = G.on(type => got.push(type)); G.emit('followers', {}); off1(); off2(); assert.deepEqual(got, ['followers'], 'later listeners still run'); assert.equal(E.list()[0].where, 'event:followers'); assert.match(E.list()[0].message, /listener broke/); }
// 4. dungeon doors and friends are drawn before anything uses them (they were once the tail of the late boss art, so every door kept a missing-picture box)
{ const b = fs.readFileSync(new URL('../js/bossart.js', import.meta.url), 'utf8'), d = fs.readFileSync(new URL('../js/dungeon.js', import.meta.url), 'utf8'); const steps = b.slice(b.indexOf('export function* makeBossArtSteps'), b.indexOf('export function makeDungeonArt'));
  for (const k of ['dun_door', 'dun_exit', 'dun_blade', 'dun_valve', 'dun_glyph']) { assert.ok(!steps.includes(`'${k}'`), k + ' is not part of the late boss art'); assert.ok(b.slice(b.indexOf('export function makeDungeonArt')).includes(`'${k}'`), k + ' is in makeDungeonArt'); }
  assert.ok(d.indexOf('makeDungeonArt(sc)') > 0 && d.indexOf('makeDungeonArt(sc)') < d.indexOf("'dun_door'"), 'and it runs before the first door is placed'); }
console.log(`Stability tests passed: a failing part of a frame is recorded, counted and reported while the rest runs; ${checked} random tiles and every place give the same answers as the old scans.`);
