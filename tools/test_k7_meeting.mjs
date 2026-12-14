// v0.38.6 Alex and Jon: the meeting in the lair.
import assert from 'node:assert/strict';
import fs from 'node:fs';
const rd = f => JSON.parse(fs.readFileSync(new URL('../data/' + f + '.json', import.meta.url), 'utf8'));
import * as G from '../js/state.js';
G.setData(Object.fromEntries(['world', 'skills', 'items', 'crops', 'businesses', 'crest', 'quests', 'npcs', 'familiar', 'magic', 'alignment', 'controls', 'addons', 'land', 'guilds', 'weapons', 'buffs', 'enchant', 'gear', 'chests', 'followers', 'music', 'boats', 'bards', 'treasure', 'sea', 'properties', 'k7story', 'jon'].map(f => [f === 'businesses' ? 'biz' : f === 'golden_society' ? 'golden' : f, rd(f)])));
globalThis.localStorage = { setItem() {}, getItem() { return null; } };
const crest = { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] };
G.setState(G.newState('T', 'H', crest)); const S = G.S, D = G.D;
const W = D.world, d = W.dungeons.find(x => x.id === 'alex_lair'), tile = (x, y) => W.rows[y]?.[x];
// the two people stand on lair floor at the marks, Jon deeper than Alex, Jon hidden until the meeting
const alex = D.npcs.npcs.find(n => n.id === 'alex_oriomark'), jon = D.npcs.npcs.find(n => n.id === 'jon_lair');
assert.ok(alex && jon && alex.still && jon.still); assert.deepEqual([alex.x, alex.y], d.marks.alex); assert.deepEqual([jon.x, jon.y], d.marks.jon);
assert.equal(tile(alex.x, alex.y), 'P'); assert.equal(tile(jon.x, jon.y), 'P'); assert.equal(jon.needsFlag, 'k7Met');
for (const id of ['alex_oriomark', 'jon_lair']) assert.ok(rd('sprites').people[id], 'art recipe ' + id);
// the script: every line is a string, no dashes, both choices have labels
const C = D.k7story; const all = JSON.stringify(C); assert.ok(!/[–—]/.test(all), 'no em or en dashes');
for (const k of ['meet', 'joinSay', 'noSay']) assert.ok(C.alex[k].length >= 2); for (const k of ['step', 'yesSay', 'declineSay', 'joinWarn']) assert.ok(C.jon[k].length >= 2);
for (const k of ['join', 'help', 'sovereign']) { assert.ok(C.alex.ready[k]); assert.ok(C.jon.ready[k]); }
// state: new games start at 'start'; the choices set the stage and a flag; old saves get the field from defaults
assert.equal(G.k7stage(), 'start'); assert.deepEqual(S.k7story, { stage: 'start', heard: {} });
G.k7Decide('refused'); assert.equal(G.k7stage(), 'refused'); G.k7Decide('help'); assert.equal(G.k7stage(), 'help'); assert.ok(S.flags.k7Stage_help);
G.k7Decide('sovereign'); assert.equal(G.k7stage(), 'sovereign'); G.k7Decide('join'); assert.equal(G.k7stage(), 'join');
// the lair is a walk-in dungeon, so the meeting can happen
assert.ok(G.dungeonDef('alex_lair'));
// v0.38.7 the duels: both fighters are real duel defs flagged for the story, Alex has paper-cut art and the ally mends you
for (const [who, P] of [['alex', C.alex], ['jon', C.jon]]) {
  const df = P.def; assert.equal(df.story, who); assert.equal(df.mechanic, 'duel'); assert.ok(df.jon && df.hp >= 500 && df.xp > 0 && df.size.length === 2 && df.duel.waveEvery > 0 && df.duel.ai.open.name);
  assert.ok(C.fight['start' + (who === 'alex' ? 'Alex' : 'Jon')].length >= 2 && C.fight['win' + (who === 'alex' ? 'Alex' : 'Jon')].length >= 2 && C.fight['loss' + (who === 'alex' ? 'Alex' : 'Jon')].length >= 2);
}
assert.equal(C.alex.def.art, 'tp_alex'); assert.ok(C.alex.def.paper && C.alex.def.paper.coatc); assert.ok(C.fight.ally.everyMs >= 3000 && C.fight.ally.yourHealth > 0);
S.k7story = { stage: 'help' }; assert.ok(G.k7Won('alex')); assert.equal(S.k7story.result, 'alex'); assert.ok(S.flags.k7Won_alex);
// v0.38.8 the aftermath: followers, the verdict, deeds, exile residents
{ const A = C.after; assert.ok(!/[–—]/.test(JSON.stringify(A)) && A.prize > 0);
  for (const who of ['alex', 'jon']) { assert.ok(A.ask[who] && A.followSay[who].length >= 2 && A.banishSay[who].length >= 2 && A.deedAsk[who] && A.done.follow[who] && A.done.banish[who]); }
  assert.ok(G.followerDef('alex_oriomark'), 'Alex is a follower'); assert.ok(G.followerDef('jon_saphir'));
  const ex = id => D.npcs.npcs.find(n => n.id === id), ph = id => rd('land').plots.find(p => p.id === id);
  assert.equal(ex('alex_exile').needsFlag, 'alexBanished'); assert.equal(ex('jon_exile').needsFlag, 'jonBanished'); assert.ok(ph('al_tiger_lily') && ph('ly_orange_colonial'));
  for (const id of ['alex_exile', 'jon_exile']) assert.ok(rd('sprites').people[id], id + ' art');
  // help path: Jon joins, Alex is beaten and is sent away: Tiger Lily Mansion is his
  G.setState(G.newState('T', 'H', crest)); let S2 = G.S; G.k7Decide('help'); assert.ok(G.k7Ally('jon')); assert.ok(G.partyIds().includes('jon_saphir')); assert.ok(S2.flags.jonGone);
  G.k7Won('alex'); assert.equal(G.k7Verdict('alex', 'banish'), 'ok'); assert.ok(S2.flags.alexBanished && S2.k7story.done === 'banish'); assert.deepEqual(G.houseOccupants('al_tiger_lily'), ['alex_exile']);
  const g0 = S2.gold; assert.equal(G.k7Prize(), 500); assert.equal(S2.gold, g0 + 500);
  // join path: Alex joins, Jon is beaten and keeps you company; the deed can be taken or refused
  G.setState(G.newState('T', 'H', crest)); S2 = G.S; G.k7Decide('join'); assert.ok(G.k7Ally('alex')); G.k7Won('jon');
  assert.equal(G.k7Verdict('jon', 'follow'), 'ok'); assert.ok(G.partyIds().includes('jon_saphir') && G.partyIds().includes('alex_oriomark')); assert.equal(S2.k7story.done, 'follow');
  assert.ok(G.awardDeed(G.k7DeedFlag('jon')) && S2.land.plots.ly_orange_colonial.done); assert.deepEqual(G.houseOccupants('ly_orange_colonial'), []);
}
// v0.38.9 the Sovereign path
{ const V = C.sov; assert.ok(!/[–—]/.test(JSON.stringify(V)) && V.winPrize > 0);
  for (const k of ['talk', 'treaty', 'reconcile', 'reconcileFail', 'duelIntro', 'duelRounds']) assert.ok(V[k].length >= 2, k);
  for (const w of ['alex', 'jon']) assert.ok(V.duelEnd[w].length >= 2 && V.fateAsk[w] && V.joinAsk[w] && V.fateSay.banish[w] && V.fateSay.sentence[w] && V.done.peace1[w] && V.done.peace2[w] && V.done.duel[w]);
  for (const id of ['alex_haven', 'jon_haven']) { const n = D.npcs.npcs.find(q => q.id === id); assert.ok(n && n.needsFlag && rd('sprites').people[id]); }
  const fresh = st => { G.setState(G.newState('T', 'H', crest)); G.k7Decide(st); return G.S; };
  let S3 = fresh('sovereign'); assert.equal(G.k7Peace('peace2'), 'fail', 'reconciliation needs Jon as a friend'); assert.ok(!S3.k7story.done);
  assert.equal(G.k7Peace('peace1'), 'ok'); assert.equal(S3.k7story.done, 'peace1'); assert.ok(S3.flags.k7Peace1 && S3.flags.jonGone); const g = S3.gold; G.k7Gold(1000); assert.equal(S3.gold, g + 1000);
  S3 = fresh('sovereign'); S3.jon.friend = true; assert.equal(G.k7Peace('peace2'), 'ok'); assert.ok(S3.flags.k7Peace2 && !S3.flags.jonGone);
  S3 = fresh('sovereign'); assert.equal(G.k7DuelWin('alex'), 'jon'); assert.equal(G.k7Fate('banish'), 'jon'); assert.ok(S3.flags.jonBanished && S3.flags.jonGone && S3.k7story.done === 'duel'); assert.deepEqual(G.houseOccupants('ly_orange_colonial'), ['jon_exile']);
  S3 = fresh('sovereign'); G.k7DuelWin('jon'); assert.equal(G.k7Fate('sentence'), 'alex'); assert.ok(S3.flags.alexSentenced); assert.deepEqual(G.houseOccupants('tg_haven_house'), ['alex_haven']);
}
{ const R = D.k7story.react; for (const k of ['guard','folk']) for (const o of ['follower','banished','treaty','reconcile','jonout']) { assert.ok(R[k][o]?.length >= 1, k + o); assert.ok(!/—/.test(R[k][o].join(''))); } }
{ const Gd = D.k7story.golden; assert.equal(Gd.members.length, 16); for (const m of Gd.members) assert.ok(D.npcs.npcs.some(n => n.id === m), m); for (const st of ['fan','jon','ban','neutral']) for (const o of ['alexWon','jonWon','treaty','reconcile','follower','banished','sentenced']) { assert.ok(Gd.lines[st][o], st + o); assert.ok(!/—/.test(Gd.lines[st][o])); } for (const id in Gd.stance) assert.ok(Gd.members.includes(id)); }
console.log('Alex and Jon meeting tests passed.');
