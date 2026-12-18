// v0.39.8 The Eighth Signal: Roads to Jade. A second way through the Eighth Signal Gate (Whispers Beyond the Western Wall), the locator quest, retroactive recognition, gold map pins.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as G from '../js/state.js';
const rd = f => JSON.parse(fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8'));
const Q = rd('data/quests.json').quests, NJ = rd('data/npcs.json').npcs, WM = rd('data/worldmap.json'), W = rd('data/world.json');
const q1 = Q.find(q => q.id === 'whispers_western_wall'), q2 = Q.find(q => q.id === 'eighth_signal');
assert.ok(q1 && q2 && q1.steps.length === 5 && q2.steps.length === 6 && q1.mapPin && q2.mapPin, 'both quests');
for (const id of ['tobias_merrin', 'josephine_tarrant', 'thessaly_brook']) { const n = NJ.find(x => x.id === id); assert.ok(n && n.proposed && n.lines.length === 2 && !/—/.test(JSON.stringify(n)), id); }
for (const id of ['tobias_merrin', 'josephine_tarrant']) assert.equal(NJ.find(n => n.id === id).quest, 'whispers_western_wall');
assert.ok(!/—/.test(JSON.stringify([q1, q2])), 'no em dashes');
for (const q of [q1, q2]) for (const s of q.steps) for (const t of s.mapTargets || []) assert.ok(t.xy ? t.xy.length === 2 : NJ.find(n => n.id === t.npc), 'target resolves');
for (const id of ['eighth_signal_wattle', 'eighth_signal_ironbark', 'eighth_gate_sight', 'eighth_landing_sight']) assert.ok(WM.rumors.find(r => r.id === id), id);
assert.ok(W.docks.find(d => d.id === 'k8_landing') && W.gates.find(g => g.id === 'k8_gateway'));
const stages = id => NJ.find(n => n.id === id).stages;
G.setData({ ...Object.fromEntries(['world', 'skills', 'items', 'crops', 'businesses', 'crest', 'quests', 'npcs', 'familiar', 'magic', 'alignment', 'controls', 'addons', 'land', 'guilds', 'weapons', 'buffs', 'enchant', 'gear', 'chests', 'followers', 'music', 'boats', 'bards', 'treasure', 'sea', 'ventures', 'staff', 'recipes', 'market', 'transporter', 'estates', 'interiors', 'pets', 'bonds', 'worldmap'].map(f => { try { return [f === 'businesses' ? 'biz' : f, rd('data/' + f + '.json')]; } catch { return [f, {}]; } })) });
globalThis.localStorage = { setItem() {}, getItem() { return null; } };
G.setState(G.newState('T', 'H', { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] })); const S = G.S;
// the lock: Kingdom 7 reached, rewards taken, no Unclaimed Fortune
assert.ok(!G.questAvailable(G.quest('whispers_western_wall')), 'not before the Unlit Road'); S.flags.k7RoadOpen = true; S.flags.k7Follower_alex = true; assert.ok(!S.flags.k8Open);
assert.ok(G.questAvailable(G.quest('whispers_western_wall')), 'offered to someone who took the rewards (retroactive)');
const wq = G.quest('whispers_western_wall'); G.acceptQuest(wq); assert.equal(S.quests.whispers_western_wall.step, 1);
const apply = id => { const n = G.D.npcs.npcs.find(x => x.id === id), st = G.npcStage(n); assert.ok(st, id + ' has a stage now'); G.applyStage(st, n); G.questWaitCheck(); };
assert.ok(!G.npcStage(G.D.npcs.npcs.find(x => x.id === 'mayak_zhenya')), 'not before the survey'); apply('thessaly_brook'); assert.equal(S.quests.whispers_western_wall.step, 2);
apply('felix_orrow'); assert.equal(S.quests.whispers_western_wall.step, 3);
assert.ok(!G.npcStage(G.D.npcs.npcs.find(x => x.id === 'mayak_zhenya')), 'the repair needs materials'); S.inv.ore = 4; S.inv.logs = 4; apply('mayak_zhenya'); assert.equal(S.quests.whispers_western_wall.step, 4); assert.ok(!S.inv.ore && !S.inv.logs);
assert.ok(!S.flags.k8Open); apply('shchit_vanya'); assert.ok(S.flags.k8Open, 'the gate opens'); assert.ok(S.quests.whispers_western_wall.done && S.flags.wbDone, 'the quest finishes and pays'); assert.ok(!G.questAvailable(wq));
// The Eighth Signal: starts by itself, recognizes what you have already done
S.flags.eighthSignalHeard = true; G.acceptQuest(G.quest('eighth_signal')); assert.ok(S.quests.eighth_signal.step >= 3, 'the gate is already found and open');
S.discovered.push('nanhai'); G.questWaitCheck(); assert.ok(S.flags.disc_nanhai && S.quests.eighth_signal.step >= 5, 'Nanhai counts, from an old save too');
S.discovered.push('kjade'); G.questWaitCheck(); assert.ok(S.quests.eighth_signal.done && S.flags.eighthSignalDone, 'done');
// compass points are plain tiles with names
const qc = await import('../js/quest-compass.js'); const pts = qc.resolve(G.D, S, { xy: [708, 41], name: 'The Eighth Signal Gate' }); assert.equal(pts[0].x, 708); assert.equal(pts[0].label, 'The Eighth Signal Gate');
const ui = fs.readFileSync(new URL('../js/ui.js', import.meta.url), 'utf8'); assert.ok(ui.includes('wmQuest')); const css = fs.readFileSync(new URL('../css/style.css', import.meta.url), 'utf8'); assert.ok(css.includes('.wmQuest'));
// a player who already had the gate: the original route is untouched
G.setState(G.newState('T2', 'H', { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] })); G.S.flags.k7RoadOpen = true; G.S.flags.k8Open = true; assert.ok(!G.questAvailable(G.quest('whispers_western_wall')), 'no whispers quest once the gate is open');
console.log('Roads to Jade tests passed.');
