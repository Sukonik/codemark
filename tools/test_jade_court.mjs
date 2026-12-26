// v0.45.7 Kingdom 8: the Jade Court, gate, standing and titles, and the Eighth Signal.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as G from '../js/state.js';
const rd = f => JSON.parse(fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8'));
G.setData(Object.fromEntries(fs.readdirSync(new URL('../data/', import.meta.url)).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5)).map(f => [f === 'businesses' ? 'biz' : f, rd('data/' + f + '.json')])));
globalThis.localStorage = { setItem() {}, getItem() { return null; } };
const fresh = () => { G.setState(G.newState('T', 'H', { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] })); G.S.followers.cap = 6; return G.S; };
const D = G.D;
fresh(); const W = D.world, J = D.jade, N = id => D.npcs.npcs.find(n => n.id === id);
const SOLID = new Set(['κ', '^', '~', 'T', 'R', 'Q', 'H', 'J', 'V', 'A', 'Y', 'G', 'K', 'b']); const walk = (x, y) => { const c = W.rows[y][x]; return !SOLID.has(c) && !W.treeChars[c]; };
const gate = W.gates.find(g => g.id === 'jade_palace_gate'); assert.ok(gate && gate.flag === 'jadeAdmitted' && !G.S.flags.jadeAdmitted);
const reach = (open) => { const seen = new Set(['484,506']), q = [[484, 506]]; while (q.length) { const [x, y] = q.pop(); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const a = x + dx, b = y + dy, k = a + ',' + b; if (seen.has(k) || a < 440 || a > 520 || b < 495 || b > 531 || !walk(a, b)) continue; if (!open && a >= gate.rect[0] && a <= gate.rect[2] && b >= gate.rect[1] && b <= gate.rect[3]) continue; seen.add(k); q.push([a, b]); } } return seen; };
const closed = reach(false), open = reach(true);
const inside = (S) => [...S].filter(k => { const [x, y] = k.split(',').map(Number); return x > 472 && x < 497 && y > 511 && y < 528; }).length;
assert.equal(inside(closed), 0, 'the walls keep everyone out until the gate opens'); assert.ok(inside(open) > 150, 'the courtyard is a real space: ' + inside(open));
for (const b of ['jc_palace', 'jc_archive']) { const bl = W.buildings.find(x => x.id === b); assert.ok(bl && open.has(bl.door.join(',')), b + ' door reachable once admitted'); assert.ok(bl.keeper && bl.lines.length >= 2); }
// the court
const people = ['dao_meiren', 'yun_haolan', 'wen_zhiyuan', 'yun_tairan', 'mo_gaoyin', 'fen_aoyue']; let f = 0; for (const id of people) { const n = N(id); assert.ok(n && n.proposed && n.lines.length >= 3 && D.sprites.people[id].age >= 19, id); if (D.sprites.people[id].gender === 'female') f++; assert.ok(!/\u2014/.test(JSON.stringify(n))); if (id !== 'dao_meiren') assert.ok(open.has(n.x + ',' + n.y), id + ' is inside the courtyard'); } assert.equal(f, 4, 'four women and two men');
assert.equal(N('fen_aoyue').jcourt, true); assert.equal(N('mo_gaoyin').quest, 'signal_archive'); assert.ok(N('dao_meiren').stages[0].set.includes('jadeAdmitted') && N('dao_meiren').stages[0].if.includes('k8LandingSeen'));
// standing and titles
const S = G.S; assert.equal(G.jadeStanding(), 0); assert.equal(G.jadeTier().id, 'visitor'); assert.equal(G.jadeNext().id, 'friend');
G.give('green_tea', 12); G.give('pearl', 3); const g0 = S.gold; let r = G.jadeGift('green_tea'); assert.ok(r.ok && r.n === 3 && G.jadeStanding() === 3 && S.inv.green_tea === 11); r = G.jadeGift('green_tea'); assert.deepEqual([r.ok, r.why], [false, 'done'], 'one gift a day'); assert.equal(G.jadeGift('banknote_stack').ok, false, 'only gifts the Court accepts');
let day = 2; for (let i = 0; i < 4; i++) { S.time.day = day++; r = G.jadeGift('green_tea'); } assert.equal(G.jadeStanding(), 15); S.time.day = day++; r = G.jadeGift('pearl'); assert.equal(G.jadeStanding(), 21); S.time.day = day++; r = G.jadeGift('pearl'); assert.equal(G.jadeStanding(), 27); assert.ok(r.tiers.some(t => t.id === 'friend'), 'Friend of the Court'); assert.equal(S.gold, g0 + 300); assert.equal(G.jadeTier().title, 'Friend of the Court');
// deeds add standing: the bank, the signal, the Society
S.flags.bankOwned = true; assert.equal(G.jadeStanding(), 47); S.flags.jadeEmpressTold = true; S.flags.platinumSociety = true; assert.equal(G.jadeStanding(), 72); G.jadeCheck(); assert.equal(G.jadeTier().id, 'guest'); S.flags.bankMagnate = true; S.jade.standing += 10; const gold1 = S.gold; G.jadeCheck(); assert.equal(G.jadeTier().id, 'merchant'); assert.ok(S.flags.jadeHonored && S.gold > gold1, 'the top title pays once'); const gold2 = S.gold; G.jadeCheck(); assert.equal(S.gold, gold2, 'only once');
// the Eighth Signal: a sign that needs the JumpDrive, and the Empress
const sg = J.signs[0]; assert.equal(sg.setFlag, 'eighthProof'); assert.equal(sg.needFlag, 'jumpDrive'); assert.ok(open.has(sg.x + ',' + sg.y) || walk(sg.x, sg.y)); assert.ok(N('yun_haolan').stages[0].if.includes('eighthProof') && N('yun_haolan').stages[0].set.includes('jadeEmpressTold'));
const q = D.quests.quests.find(x => x.id === 'signal_archive'); assert.ok(q && q.steps[1].wait.flag === 'eighthProof' && q.steps[2].wait.flag === 'jadeEmpressTold'); assert.ok(D.crest.box.awards.find(a => a.id === 'story:oldest_log') && D.crest.box.awards.find(a => a.id === 'royal:jade_honored'));
const old = JSON.parse(JSON.stringify(S)); delete old.jade; G.setState(old); assert.deepEqual(G.S.jade, { standing: 0, giftDay: 0, tiers: {} });
const w = fs.readFileSync(new URL('../js/world.js', import.meta.url), 'utf8'); assert.ok(/courtTalk\(n\)/.test(w) && /allSigns\(\)/.test(w) && /needFlag/.test(w)); assert.ok(!/\u2014/.test(JSON.stringify(J)));
console.log('Jade Court tests passed: gate, courtyard, standing, titles, Eighth Signal.');
