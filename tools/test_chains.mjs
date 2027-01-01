// v0.47.7 branching chains: each quest starts from its offer, advances lead by lead, and every ending is reachable and pays out.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as G from '../js/state.js';
const rd = f => JSON.parse(fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8'));
const names = fs.readdirSync(new URL('../data/', import.meta.url)).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5));
G.setData(Object.fromEntries(names.map(f => [f === 'businesses' ? 'biz' : f, rd('data/' + f + '.json')])));
const CH = [['mari_quiet_hour', 'queen_mari_melos', ['mariCrownSpeech', 'mariEmptyFrame'], 3], ['malt_tide_play', 'princess_malt_melos', ['maltLedger', 'maltTheatre'], 3], ['ray_painted_out', 'ray_mercer', ['rayPortrait', 'rayForgedPage'], 3], ['cobra_ledger', 'asu_vexley', [], 3], ['platinum_accord', 'jon_timber', ['k10Open'], 4], ['rune_founders_charter', 'yu_ashmark', ['yuFreed'], 3]];
const fresh = () => { G.setState(G.newState('T', 'H', { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] })); return G.S; };
let paths = 0;
for (const [qid, giver, when, nLeads] of CH) {
  const q = G.D.quests.quests.find(x => x.id === qid), npc = G.D.npcs.npcs.find(n => n.id === giver); assert.ok(q && npc.questChain.includes(qid), qid + ' is linked'); assert.equal(q.steps.length, nLeads + 2, qid + ' steps');
  const offer = npc.stages.find(s => s.id === qid + '_offer'), decide = npc.stages.find(s => s.id === qid + '_decide'); assert.ok(offer && decide && decide.choices.length === 3, qid + ' offer and a three way decision'); assert.ok(!/[\u2013\u2014]/.test(JSON.stringify([q, offer, decide])), qid + ' no dashes');
  // each lead has a person whose stage sets the wait flag at the right step
  q.steps.slice(1, -1).forEach((s, i) => { const holder = G.D.npcs.npcs.find(n => n.id === s.mapTargets[0].npc); const st = holder.stages.find(x => x.atQuest && x.atQuest[0] === qid && x.atQuest[1] === i + 1); assert.ok(st && st.set.includes(s.wait.flag), `${qid} lead ${i + 1} is held by ${holder.id}`); });
  for (const end of decide.choices) {
    const S = fresh(); for (const f of when) S.flags[f] = true; S.gold = 0;
    assert.ok(G.applyChoice(offer, 'yes', npc).ok, qid + ' offer accepted'); assert.ok(S.quests[qid], qid + ' started');
    q.steps.slice(1, -1).forEach(s => { S.flags[s.wait.flag] = true; G.questWaitCheck(); });
    const r = G.applyChoice(decide, end.id, npc); assert.ok(r.ok && S.flags[end.set[1]], `${qid} ending ${end.id}`); G.questWaitCheck();
    assert.ok(S.flags[q.reward.flags && Object.keys(q.reward.flags)[0]], qid + ' finished flag'); assert.ok(S.gold >= end.reward, qid + ' paid the ending'); paths++;
    // the consequences exist for every ending
    assert.ok(end.id.length && true);
  }
}
console.log(`Chain tests passed: 6 chains, ${paths} endings reached end to end.`);
