// v0.46.19: the island quests now finish (chain quests with stages), the five new recruits, May's Moon Guild reunion and Case I, The Missing Ferry.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as G from '../js/state.js';
const rd = f => JSON.parse(fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8'));
G.setData(Object.fromEntries(fs.readdirSync(new URL('../data/', import.meta.url)).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5)).map(f => [f === 'businesses' ? 'biz' : f, rd('data/' + f + '.json')])));
globalThis.localStorage = { setItem() {}, getItem() { return null; } };
const fresh = () => { G.setState(G.newState('T', 'H', { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] })); G.S.followers.cap = 6; return G.S; };
const D = G.D, W = D.world, N = id => D.npcs.npcs.find(n => n.id === id);
const talk = id => { const n = N(id), st = G.npcStage(n); if (st) { G.applyStage(st, n); return st; } return null; };   // what talking to someone does when they have a stage for you
const stepOf = q => G.S.quests[q.id].step;
function play(qid, setup, visits, gold, item, flags) {
  const S = fresh(); setup(S); const q = G.quest(qid); assert.ok(q.kind === 'chain', qid + ' is a chain quest'); assert.ok(G.questAvailable(q), qid + ' is offered'); assert.ok(G.npcQuestAction(N(q.giver)), 'the giver has the quest');
  G.acceptQuest(q); assert.equal(stepOf(q), 1);
  assert.ok(!G.npcStage(N(visits[1])), 'the second person has nothing to say yet');
  assert.ok(talk(visits[0]), 'first visit'); assert.equal(stepOf(q), 2, 'first visit moves the chain on');
  assert.ok(talk(visits[1]), 'second visit'); assert.equal(stepOf(q), 3, 'second visit moves the chain on');
  const g0 = S.gold; assert.equal(G.chainAdvance(q), 'done', 'the giver finishes it'); assert.ok(S.quests[q.id].done);
  assert.equal(S.gold - g0, gold, 'gold'); if (item) assert.equal(S.inv[item], 1, item); for (const f of flags) assert.ok(S.flags[f], f);
  return S;
}
play('southern_charter', S => { S.flags.k9AcrossSeaDone = true; }, ['ning_marlowe', 'wen_halloran'], 0, 'lane_charter', ['islesOpen', 'southernCharterDone']);
play('dans_slow_morning', S => { S.discovered.push('coralhearth'); }, ['teru_netley', 'gen_claybrook'], 400, 'dans_horseshoe', ['coralhearthDone']);
play('mays_first_bloom', S => { S.discovered.push('moonbell'); }, ['poppy_steepwell', 'asa_vatwright'], 400, 'mays_bellflower', ['moonbellDone']);
// ---- Case I, The Missing Ferry: from the first meeting to the closed case
{ const S = fresh(); S.discovered.push('coralhearth'); const q = G.quest('missing_ferry'); assert.ok(q.case && q.kind === 'chain' && N('ray_mercer').quest === 'missing_ferry' && G.questAvailable(q));
  G.acceptQuest(q); assert.equal(stepOf(q), 1); assert.ok(!G.npcStage(N('corin_palewick')), 'Corin waits until the harbormaster has been heard');
  assert.ok(talk('teru_netley')); assert.equal(stepOf(q), 2); assert.ok(talk('corin_palewick')); assert.equal(stepOf(q), 3);
  // the three clue objects: each needs the one before it
  const SG = id => D.platinum.signs.find(s => s.id === id), pl = SG('sign_ferry_plank'), wr = SG('sign_ferry_wreck'), ca = SG('sign_ferry_cache');
  assert.equal(pl.needFlag, 'ferryCorin'); assert.equal(wr.needFlag, 'ferryPlank'); assert.equal(ca.needFlag, 'ferryWreckFound'); assert.deepEqual([pl.setFlag, wr.setFlag, ca.setFlag], ['ferryPlank', 'ferryWreckFound', 'ferryLedger']); assert.deepEqual(ca.give, { smugglers_ledger: 1 }); assert.ok(G.item('smugglers_ledger').quest);
  for (const sg of [pl, wr, ca]) { S.flags[sg.setFlag] = true; for (const [k, n] of Object.entries(sg.give || {})) G.give(k, n); G.questWaitCheck(); }
  assert.equal(stepOf(q), 6, 'all five clues found'); const g0 = S.gold; assert.equal(G.chainAdvance(q), 'done'); assert.equal(S.gold - g0, 500); assert.ok(S.flags.caseFerryDone);
  assert.ok(q.clues.every(c => Object.values(S.flags).length && (c.flag in S.flags)), 'every clue was recorded');
  // the clues sit on the right beaches of Kairo Island, the cove is wild with bandits, and the ferry still runs
  const isl = W.places.find(p => p.id === 'coralhearth').rect; for (const sg of [pl, wr, ca]) { assert.ok(sg.x >= isl[0] && sg.x <= isl[2] && sg.y >= isl[1] && sg.y <= isl[3], sg.id + ' is on Kairo Island'); assert.ok(W.rows[sg.y][sg.x] !== '~', sg.id + ' is on land'); }
  const cove = W.places.find(p => p.id === 'kairo_smuggler_cove'); assert.ok(cove.wild && W.places.indexOf(cove) < W.places.findIndex(p => p.id === 'coralhearth'), 'the cove is wild and wins the place lookup'); assert.ok(ca.x >= cove.rect[0] && ca.x <= cove.rect[2] && ca.y >= cove.rect[1] && ca.y <= cove.rect[3], 'the cache is in the cove');
  assert.ok(W.spawns.some(s => s.enemy === 'bandit' && s.rect[0] >= cove.rect[0] && s.rect[2] <= cove.rect[2]), 'smugglers guard the cove'); assert.ok(W.docks.find(d => d.id === 'ch_pier').ferry.to.length >= 2, 'the Southern Ferry keeps running');
  for (const m of q.steps.flatMap(s => s.mapTargets || [])) if (m.npc) assert.ok(N(m.npc), m.npc); else assert.ok(W.rows[m.xy[1]][m.xy[0]] !== '~');
}
// ---- an existing save (made before this fix, with the quest accepted) keeps playing: load a real old save, put the island quests in the state v0.46.16 to v0.46.18 saved, and finish them
{ const files = fs.readdirSync(new URL('./saves/', import.meta.url)).sort(); const before = G.fromPacket(rd('tools/saves/' + files.at(-1))); G.setState(before); const S = G.S; S.flags.k9AcrossSeaDone = true;
  S.quests.southern_charter = { step: 1, done: false }; S.quests.dans_slow_morning = { step: 1, done: false }; S.discovered.push('coralhearth'); G.questWaitCheck();
  assert.ok(talk('ning_marlowe') && talk('wen_halloran'), 'the stages answer an old save'); const q = G.quest('southern_charter'); assert.equal(S.quests.southern_charter.step, 3); assert.equal(G.chainAdvance(q), 'done'); assert.ok(S.flags.islesOpen, 'the lane opens on an old save');
  const again = G.fromPacket(JSON.parse(JSON.stringify(G.toPacket()))); assert.ok(again.quests.southern_charter.done && again.flags.islesOpen && again.quests.dans_slow_morning.step === 1, 'and the progress is kept in the next save'); }
// ---- the five new recruits: art, follower cards, unique lines, homes
const NEW = ['ray_mercer', 'vera_ironspur', 'may_coldstone', 'pri_goldleaf', 'cana_ivycourt'];
for (const id of NEW) { const n = N(id), f = D.followers.followers.find(x => x.id === id), r = D.sprites.people[id]; assert.ok(n && n.proposed && f && r && r.version === 6 && r.age >= 19, id); assert.ok(f.talk.join.length === 8 && f.talk.kinship.length === 4 && f.talk.romance.length === 6 && f.talk.later.any.length >= 2 && f.talk.later.kinship.length && f.talk.later.romance.length, id + ' lines'); assert.ok(n.x > 0 && n.y > 0 && W.rows[n.y][n.x] !== '~', id + ' stands on land'); }
assert.equal(N('vera_ironspur').name, 'Vera Ironspur de Fau'); assert.equal(N('may_coldstone').name, 'May Coldstone de Fau'); assert.ok(!N('renna_voss') && !D.sprites.people.renna_voss, 'Renna Voss is replaced'); assert.ok(!N('pri_hearthwell'));
assert.equal(D.world.buildings.find(b => b.id === 'fc_camp').keeper, 'Vera Ironspur de Fau'); assert.ok(!D.k10.generals.fau.some(g => ['vera_ironspur', 'may_coldstone'].includes(g.id)), 'both stay separate from the Eight Generals of Silver'); assert.equal(D.k10.generals.fau.length, 8);
const lines = NEW.flatMap(id => { const f = D.followers.followers.find(x => x.id === id); return [...f.talk.join, ...f.talk.kinship, ...f.talk.romance, ...Object.values(f.talk.later).flat(), ...N(id).lines]; }); assert.equal(new Set(lines).size, lines.length, 'no line is said twice'); for (const l of lines) assert.doesNotMatch(l, /[\u2013\u2014]/, l);
for (const id of ['may_coldstone', 'vera_ironspur', 'pri_goldleaf', 'cana_ivycourt', 'ray_mercer']) assert.ok(!NJ_has(id, 'Renna'));
function NJ_has(id, s) { return JSON.stringify(N(id)).includes(s); }
// ---- May's reunion with Nora and Lima, and the three friends' banter
{ const S = fresh(); S.guilds.moon = { rank: 1 }; for (const id of ['nora_valcrest', 'lima_thorne']) G.meet(id); G.meet('may_coldstone'); assert.ok(!G.npcStage(N('may_coldstone')), 'no reunion without them');
  assert.ok(G.joinParty('nora_valcrest')); const s1 = talk('may_coldstone'); assert.ok(s1 && s1.set.includes('mayReunionNora') && S.flags.mayReunionNora); assert.ok(!G.npcStage(N('may_coldstone')), 'it plays once');
  assert.ok(G.joinParty('lima_thorne')); const s2 = talk('may_coldstone'); assert.ok(s2 && S.flags.mayReunionLima); }
{ const S = fresh(); S.guilds.moon = { rank: 1 }; for (const id of ['nora_valcrest', 'lima_thorne']) { G.meet(id); G.joinParty(id); } const st = talk('may_coldstone'); assert.ok(st.set.includes('mayReunionBoth') && S.flags.mayReunionNora && S.flags.mayReunionLima, 'both together play the extended scene'); }
for (const b of ['nora_valcrest', 'lima_thorne']) assert.ok(D.followers.pairs.some(p => p.a === 'may_coldstone' && p.b === b && p.talks.length >= 2), 'May and ' + b + ' have banter');
// ---- V9 options
import('../sprite-studio/versions/v9/engine.js').then(({ normalizeRecipe }) => {
  for (const id of [...NEW, 'corin_palewick']) { const r = D.sprites.people[id], m = normalizeRecipe(r); for (const k of ['hairstyle', 'outfit', 'prop', 'face', 'expression', 'body', 'pose', 'flow', 'asymmetry', 'headwear']) assert.equal(m[k], r[k], id + ' ' + k); if (r.gender === 'male') assert.ok(!['long', 'ponytail', 'braid'].includes(r.hairstyle) && r.face !== 'soft', id + ' masculine'); }
  console.log('Case tests passed: the island quests finish, five new recruits, the Moon Guild reunion and The Missing Ferry.');
});
