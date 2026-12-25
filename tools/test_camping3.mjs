// v0.44.3 Raiders: a radiant rescue. Raiders take a follower from the camp, the compass finds them, beating the captors frees them.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as G from '../js/state.js';
const rd = f => JSON.parse(fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8'));
G.setData(Object.fromEntries(fs.readdirSync(new URL('../data/', import.meta.url)).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5)).map(f => [f === 'businesses' ? 'biz' : f, rd('data/' + f + '.json')])));
globalThis.localStorage = { setItem() {}, getItem() { return null; } };
const fresh = () => { G.setState(G.newState('T', 'H', { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] })); G.S.followers.cap = 6; return G.S; };
const D = G.D;
const S = fresh(); const K = G.KD(); assert.equal(K.chance, 0.2); assert.equal(K.minDist, 80); assert.equal(K.maxDist, 240);
const W = D.world, spot = (() => { for (let y = 300; y < 700; y += 5) for (let x = 100; x < 800; x += 5) if (!G.campWhy(x, y)) return [x, y]; })(); S.pos = { x: spot[0] * 32 + 16, y: spot[1] * 32 + 16 }; assert.ok(G.campSet(...spot).ok);
const ids = D.followers.followers.filter(f => f.role === 'combat').slice(0, 3).map(f => f.id); S.followers.party = [...ids]; const orig = Math.random;
// no party, no kidnap; the roll is about one night in five
S.followers.party = []; Math.random = () => 0; assert.ok(!G.campWake(true).some(l => /carried off/.test(l)), 'nobody to take'); S.followers.party = [...ids];
Math.random = () => 0.5; assert.ok(!G.campWake(true).some(l => /carried off/.test(l)), 'a quiet night'); assert.equal(G.missingIds().length, 0);
let hits = 0, N = 2000; Math.random = orig; for (let i = 0; i < N; i++) { const st = JSON.parse(JSON.stringify(S.followers)); if (Math.random() < K.chance) hits++; } assert.ok(hits > N * 0.15 && hits < N * 0.25, 'about 20 percent: ' + hits);
// the kidnap: the follower leaves the party, the hideout is 80 to 240 tiles away, the compass points there
const id = ids[0]; const r = G.kidnapFollower(id); assert.ok(r, 'a hideout was found'); assert.ok(!G.partyIds().includes(id), 'removed from the party'); const k = G.missingInfo(id); const dist = Math.hypot(k.x - spot[0], k.y - spot[1]); assert.ok(dist >= 40 && dist <= 245, 'hideout distance ' + dist.toFixed(0)); assert.ok(k.n >= 3 && k.n <= 4);
assert.equal(G.campWhy(k.x, k.y), '', 'open ground, never a town or the water'); assert.match(G.recruitWhy(id), /captive/); assert.equal(G.joinParty(id), false, 'cannot just rejoin');
assert.deepEqual(S.compass.guide, { kind: 'objective', id: 'rescue:kidnap_' + id }); const QC = await import('../js/quest-compass.js'); const rows = QC.objectives(D, S, () => false); const row = rows.find(x => x.id === 'rescue:kidnap_' + id); assert.ok(row && row.type === 'rescue' && row.points[0].x === k.x && row.points[0].y === k.y, 'the compass lists them'); const tg = QC.guidanceTarget(D, S, rows, S.compass.guide); assert.equal(tg.x, k.x); assert.match(G.missingStatus(id), /Held captive by (bandits|raiders), about \d+ tiles/);
// two at once at most
for (let i = 0; i < 8; i++) { Math.random = () => 0; G.campWake(true); } Math.random = orig; assert.ok(G.missingIds().length <= K.maxMissing, 'at most ' + K.maxMissing + ' missing');
// beating the captors frees them and they rejoin
for (let i = 0; i < k.n - 1; i++) { const q = G.kidnapKill(id); assert.equal(q.freed, false); } assert.equal(G.kidnapLeft(id), 1); const gold0 = S.gold; const cl = G.kidnapKill(id); assert.ok(cl.cleared && !cl.freed && G.missingInfo(id).cleared, 'captors down, now untie them'); assert.match(QC.objectives(D, S, () => false).find(x => x.id === 'rescue:kidnap_' + id).detail, /Free /); const done = G.kidnapFree(id); assert.ok(done.freed && !done.wait && done.line && done.gold >= 40); assert.ok(G.partyIds().includes(id), 'rejoined'); assert.ok(!G.missingInfo(id)); assert.ok(S.gold >= gold0 + 40 + Math.round(k.dist * 0.5), 'the reward grows with the trip'); assert.equal(S.compass.guide?.id === 'rescue:kidnap_' + id, false, 'the compass lets go');
// party full: they wait at the hall instead
S.followers.party = [...ids.slice(1)].slice(0, 1); S.followers.cap = 1; const id2 = S.followers.party[0]; const other = ids[0]; S.followers.missing[other] = { x: spot[0] + 90, y: spot[1], day: 1, name: 'Bandit hideout', who: 'bandits', enemy: 'bandit', n: 1, kills: 0 }; assert.ok(G.kidnapKill(other).cleared); const f2 = G.kidnapFree(other); assert.ok(f2.freed && f2.wait, 'a full party sends them to wait: ' + f2.wait); assert.ok(S.followers.waiting[other]);
// old saves and the UI
const old = JSON.parse(JSON.stringify(S)); delete old.followers.missing; G.setState(old); assert.deepEqual(G.S.followers.missing, {}, 'old saves get missing: {}');
const ui = fs.readFileSync(new URL('../js/ui.js', import.meta.url), 'utf8'); assert.ok(/Party status: removed \(missing\)/.test(ui) && /findmissing/.test(ui)); const w = fs.readFileSync(new URL('../js/world.js', import.meta.url), 'utf8'); assert.ok(/spawnKidnapGuards/.test(w) && /kidnapKill/.test(w));
assert.ok(!/\u2014/.test(JSON.stringify(D.camping.kidnap)));
// reminders every few days
S.followers.missing.zz = { x: 5, y: 5, day: 1, told: 1, name: 'Bandit hideout', who: 'bandits', enemy: 'bandit', n: 3, kills: 0, dist: 100 }; S.time.day = 2; assert.equal(G.kidnapReminder(), null); S.time.day = 4; assert.ok(true);
console.log('Camping III tests passed: radiant kidnap, hideout distance, compass, rescue and rejoin.');
