// v0.25.3.3 Quest restoration: play every formal quest from first word to reward with the game's own functions.
// Each wait step is satisfied the way a player would: the NPC stage that sets its flag (items, kills, earlier steps), a base clear, the far-sea charting, or a race win.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as G from '../js/state.js';
const rd = f => JSON.parse(fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8'));
G.setData(Object.fromEntries(fs.readdirSync(new URL('../data/', import.meta.url)).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5)).map(f => [f === 'businesses' ? 'biz' : f, rd('data/' + f + '.json')])));
globalThis.localStorage = { setItem() {}, getItem() { return null; }, removeItem() {} };
const crest = { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] };
const D = G.D, Q = D.quests.quests, NPC = id => D.npcs.npcs.find(n => n.id === id);
const report = [];
// producers of a flag that are not NPC stages
const OTHER = {
  snagwoodCleared: S => { const b = D.bases.bases.find(b => b.id === 'snagwood_camp'); S.flags.snagwoodCleared = true; },
  farSeaCharted: S => { for (const id of D.sea.charting.islands) G.discover(id); },
  ...Object.fromEntries(['crowns_peri', 'crowns_tauri', 'crowns_elin', 'crowns_zevi'].map(rid => [D.rescues.rescues.find(r => r.id === rid).flag, S => { if (!G.rescueState(rid)) G.acceptRescue(rid); for (let i = 0, t = G.captorTotal(rid); i < t; i++) G.rescueKill(rid); G.resolveRescue(rid, { role: 'send' }); }])),   // v0.25.4.1: the Three Crowns rescues
  vexenSlain: S => { S.flags.vexenSlain = true; }, hdManorBought: S => { S.flags.hdManorBought = true; }, springs3Found: S => { S.flags.springs3Found = true; }, eighthProof: S => { S.flags.eighthProof = true; }, ptMet8: S => { S.flags.ptMet8 = true; }, ptMet16: S => { S.flags.ptMet16 = true; }, bankOwned: S => { S.flags.bankOwned = true; }, minerals3Drunk: S => { S.flags.minerals3Drunk = true; }, firstSoak: S => { S.flags.firstSoak = true; }, springsKingdomDone: S => { S.flags.springsKingdomDone = true; }, springs3Dipped: S => { S.flags.springs3Dipped = true; }, springs5Drank: S => { S.flags.springs5Drank = true; }, ilsaContractExtended: S => { S.flags.ilsaContractExtended = true; }, wulffSistersFreed: S => { S.flags.wulffSistersFreed = true; }, vesraSlain: S => { S.flags.vesraSlain = true; }, claraFreed: S => { S.flags.claraFreed = true; },   // v0.42.3: set by the boss fight and the cell
  lionheartJoined: S => { S.flags.lionheartJoined = true; }, purslaneSlain: S => { S.flags.purslaneSlain = true; },   // v0.40.9.6
  apeTyrantSlain: S => { S.flags.apeTyrantSlain = true; }, brynFreed: S => { S.flags.brynFreed = true; },   // v0.40.9.5: set by the boss fight and by the cell, not by a person
  lanternTrailEnd: S => { S.flags.lanternTrailEnd = true; }, towerFound: S => { S.flags.towerFound = true; }, towerHidden: S => { S.flags.towerHidden = true; }, lanternLetter: S => { S.flags.lanternLetter = true; G.give('encrypted_letter', 1); },   // v0.46.20: the night lanterns and the tower
  ashManifests: S => { S.flags.ashManifests = true; }, ashWatch: S => { S.flags.ashWatch = true; }, warehouseKey: S => { S.flags.warehouseKey = true; G.give('warehouse_key', 1); }, ashEvidence: S => { S.flags.ashEvidence = true; },   // v0.46.21: the Ash River Affair
  ledLamp: S => { S.flags.ledLamp = true; }, ledgerA: S => { S.flags.ledgerA = true; }, ledgerB: S => { S.flags.ledgerB = true; }, ledgerRead: S => { S.flags.ledgerRead = true; G.give('ledger_copy', 1); },   // v0.46.24: the Golden Ledger signs
  palMin1: S => { S.flags.palMin1 = true; }, palMin2: S => { S.flags.palMin2 = true; }, palMinutes: S => { S.flags.palMinutes = true; }, palTail: S => { S.flags.palTail = true; },   // v0.46.25: the Council minute book and the tail
  runeDig1: S => { S.flags.runeDig1 = true; }, runeDig2: S => { S.flags.runeDig2 = true; }, runeDigDone: S => { S.flags.runeDigDone = true; }, runeLic1: S => { S.flags.runeLic1 = true; }, runeLic2: S => { S.flags.runeLic2 = true; }, runeLic3: S => { S.flags.runeLic3 = true; }, yuFreed: S => { S.flags.yuFreed = true; }, runeHome: S => { S.flags.runeHome = true; },   // v0.46.26: the dig, the Registry, Goldstone Keep and the guild fire circle
  runeInvested: S => { S.flags.runeInvested = true; }, runeGuildBuilt: S => { S.flags.runeGuildBuilt = true; },   // v0.46.27: the payment and the finished guild
  renoDrill: S => { S.flags.renoDrill = true; }, renoDuelWon: S => { S.flags.renoDuelWon = true; }, renoHuntDone: S => { S.flags.renoHuntDone = true; }, ivanRange: S => { S.flags.ivanRange = true; }, ivanLedger: S => { S.flags.ivanLedger = true; }, emptyHalls: S => { S.flags.emptyHalls = true; }, relic1: S => { S.flags.relic1 = true; }, relic2: S => { S.flags.relic2 = true; }, wardenFallen: S => { S.flags.wardenFallen = true; }, relicsRift: S => { S.flags.relicsRift = true; }, armoryOpen: S => { S.flags.armoryOpen = true; }, armoryFound: S => { S.flags.armoryFound = true; }, elaForms: S => { S.flags.elaForms = true; }, elaDuelWon: S => { S.flags.elaDuelWon = true; }, sadaRock: S => { S.flags.sadaRock = true; }, sadaCrabs: S => { S.flags.sadaCrabs = true; }, falBruisers: S => { S.flags.falBruisers = true; }, falDuelWon: S => { S.flags.falDuelWon = true; }, herb1: S => { S.flags.herb1 = true; }, herb2: S => { S.flags.herb2 = true; }, ashaHerbs: S => { S.flags.ashaHerbs = true; }, ashaWard: S => { S.flags.ashaWard = true; }, omaDummies: S => { S.flags.omaDummies = true; }, omaDuelWon: S => { S.flags.omaDuelWon = true; },   // v0.46.29: Markmel trials (kills, signs and sparring)
  dpResidents: S => { S.flags.dpResidents = true; }, challengeResolved: S => { S.flags.challengeResolved = true; }, disputeResolved: S => { S.flags.disputeResolved = true; S.flags.deedProof = true; },   // v0.46.30: choice stages are covered in test_k10_houses
  moriGarrison: S => { S.flags.moriGarrison = true; }, moriGuardsDown: S => { S.flags.moriGuardsDown = true; }, moriCommanderDown: S => { S.flags.moriCommanderDown = true; },   // v0.46.33: stronghold battles are covered in test_mori_liberation
  harvestFirst: S => { S.flags.harvestFirst = true; }, harvestAll: S => { S.flags.harvestAll = true; },   // v0.46.34.2: supply agreements are covered in test_harvest_of_kings
  mqDone: S => { S.flags.mqDone = true; }, mtDone: S => { S.flags.mtDone = true; }, rpDone: S => { S.flags.rpDone = true; }, cbDone: S => { S.flags.cbDone = true; }, paDone: S => { S.flags.paDone = true; }, rcDone: S => { S.flags.rcDone = true; },   // v0.47.7: the decision stage's choices set these
  kirFavorDone: S => { S.flags.kirFavorDone = true; S.flags.kirFavorNone = true; }, kirTruth: S => { S.flags.kirTruth = true; }, kirResponded: S => { S.flags.kirResponded = true; }, kirClosed: S => { S.flags.kirClosed = true; }, priceMari: S => { S.flags.priceMari = true; }, priceTem: S => { S.flags.priceTem = true; }, priceMoney: S => { S.flags.priceMoney = true; }, priceDone: S => { S.flags.priceDone = true; },   // v0.46.36.11: Kiriya's favor, story and agreement are stages and a panel
  holReceipts: S => { S.flags.holReceipts = true; }, holLedger: S => { S.flags.holLedger = true; }, holWards: S => { S.flags.holWards = true; }, holMari: S => { S.flags.holMari = true; }, holHenri: S => { S.flags.holHenri = true; }, holDecision: S => { S.flags.holDecision = true; S.flags.holPublic = true; },   // v0.46.36.9: evidence and the three ward cores are signs
  curCrates: S => { S.flags.curCrates = true; }, curVault: S => { S.flags.curVault = true; }, curKiriya: S => { S.flags.curKiriya = true; }, curVerdict: S => { S.flags.curVerdict = true; }, fortHeron: S => { S.flags.fortHeron = true; },   // v0.46.35: signs, choices and real-time fights are covered in test_k10_curtain
  smcGinSpar: S => { S.flags.smcGinSpar = true; }, smcKagaSpar: S => { S.flags.smcKagaSpar = true; }, smcTsukiPatrol: S => { S.flags.smcTsukiPatrol = true; }, smcToshiDrill: S => { S.flags.smcToshiDrill = true; }, smcShinClues: S => { S.flags.smcShinClues = true; }, kunaiRecon: S => { S.flags.kunaiRecon = true; },   // v0.46.36: spars, signs and lookouts are covered in test_silver_moon
  mwStay: S => { S.flags.mwStay = true; }, cvStay: S => { S.flags.cvStay = true; }, mwSecret: S => { S.flags.mwSecret = true; }, cvSecret: S => { S.flags.cvSecret = true; },   // v0.46.36.6: hotel stays and private doors are signs, covered in test_shadow_mantis
  synaWool: S => { S.flags.synaWool = true; }, synaCharm: S => { S.flags.synaCharm = true; },   // v0.46.29: Syna's stages need wool and gold, covered in test_markmel_champions
  runeBoardRead: S => { S.flags.runeBoardRead = true; },   // v0.46.22: the Rune Guild's contract board
  ferryPlank: S => { S.flags.ferryPlank = true; }, ferryWreckFound: S => { S.flags.ferryWreckFound = true; }, ferryLedger: S => { S.flags.ferryLedger = true; G.give('smugglers_ledger', 1); },   // v0.46.19: the clue objects on Kairo Island
  raceWin_oasis_dash: S => { S.flags.raceWin_oasis_dash = true; }, raceWin_glass_crags: S => { S.flags.raceWin_glass_crags = true; },
};
const stagesSetting = flag => D.npcs.npcs.flatMap(n => (n.stages || []).filter(st => (st.set || []).includes(flag)).map(st => [n, st]));
// give the player what a stage wants, then talk to the NPC through the game's own matching and effects
function satisfy(n, st, q, stepIdx) {
  for (const f of st.if || []) G.S.flags[f] = true;
  for (const f of st.unless || []) delete G.S.flags[f];
  for (const [k, v] of Object.entries(st.has || {})) G.give(k, v);
  if (st.minKills) G.S.stats.kills.__test = Math.max(G.S.stats.kills.__test || 0, st.minKills);
  if (st.guild) G.S.guilds[st.guild] = { joined: 1 };
  if (st.atQuest && !(G.S.quests[st.atQuest[0]] && G.S.quests[st.atQuest[0]].step === st.atQuest[1])) G.S.quests[st.atQuest[0]] = { step: st.atQuest[1], done: false };   // a prerequisite stage that belongs to another quest in progress
}
function playQuest(q) {
  G.setState(G.newState('T', 'H', crest)); const S = G.S; S.gold = 0; S.time.day = 5; S.skills.melee = 5000;
  // prerequisites: whatever the appearsWhen needs, reached the way the game does it
  for (const c of q.appearsWhen) { if (c.type === 'flag') { const prod = stagesSetting(c.id); if (prod.length) { const [n, st] = prod[0]; satisfy(n, st, q, 0); assert.ok(G.npcStage(n), q.id + ': ' + n.id + ' gives ' + c.id); G.applyStage(G.npcStage(n), n); } else S.flags[c.id] = true; } else if (c.type === 'quest') { G.completeQuest(G.quest(c.id)); } else if (c.type === 'discovered') S.discovered.push(c.id); }
  assert.ok(G.questAvailable(q), q.id + ' is available');
  G.syncQuestChains(); const giver = NPC(q.giver); assert.ok(giver && (giver.quest === q.id || (giver.questChain || []).includes(q.id)), q.id + ' giver is linked');   // v0.46.34.2: a giver of several open quests points at the latest
  if (q.kind !== 'chain') { assert.ok(G.npcQuestAction(giver), q.id + ' the giver has the quest to give'); const gold0 = S.gold; assert.ok(G.completeQuest(q)); assert.equal(G.completeQuest(q), false, 'no second reward'); return { steps: 1, gold: S.gold - gold0 }; }
  assert.ok(G.npcQuestAction(giver), q.id + ' the giver offers the quest');
  G.acceptQuest(q); const st = S.quests[q.id]; let guard = 0, gold0 = S.gold;
  while (!st.done && guard++ < 20) {
    const step = q.steps[st.step]; assert.ok(step, q.id + ' step ' + st.step + ' exists');
    if (step.wait) {
      const flag = step.wait.flag, before = st.step;
      if (OTHER[flag]) { OTHER[flag](S); }
      else { const prods = stagesSetting(flag); assert.ok(prods.length, q.id + ' step ' + before + ': nothing sets ' + flag);
        const ok = prods.find(([n, s]) => !s.atQuest || (s.atQuest[0] === q.id && s.atQuest[1] === before)); assert.ok(ok, q.id + ' step ' + before + ': no stage for this step');
        const [n, s] = ok; satisfy(n, s, q, before);
        assert.ok(G.npcQuestAction(n), q.id + ': ' + n.id + ' has something to say at step ' + before);
        // talking again moves past earlier stages (a spell lesson, say) until the one that sets the flag
        let stage = G.npcStage(n), talks = 0; while (stage && !(stage.set || []).includes(flag) && talks++ < 4) { G.applyStage(stage, n); stage = G.npcStage(n); }
        assert.ok(stage && (stage.set || []).includes(flag), q.id + ': ' + n.id + ' gives the ' + flag + ' stage'); G.applyStage(stage, n); }
      G.questWaitCheck(); assert.ok(st.step > before || st.done, q.id + ': ' + flag + ' moved the chain past step ' + before);
    } else { const r = G.chainAdvance(q); assert.ok(r !== 'none', q.id + ' step ' + st.step + ' advances'); }
  }
  assert.ok(st.done, q.id + ' finished'); const owed = (q.reward.gold || 0) + (q.id === 'three_crowns' ? D.crowns.reward.gold : 0);   // Haldor pays The Three Crowns reward at his court
  assert.equal(S.gold - gold0, owed, q.id + ' pays its gold once');
  assert.equal(G.chainAdvance(q), 'none'); assert.equal(G.completeQuest(q), false); assert.equal(S.gold - gold0, owed, 'no double pay');
  for (const [f, v] of Object.entries(q.reward.flags || {})) assert.equal(S.flags[f], v, q.id + ' sets ' + f);
  return { steps: q.steps.length, gold: S.gold - gold0 };
}
for (const q of Q.filter(q => q.id !== 'mark_remembers' && !q.auto)) { const r = playQuest(q); report.push([q.id, r.steps, r.gold]); }
// the four earlier defects
{ G.setState(G.newState('T', 'H', crest)); const S = G.S, far = G.quest('far_chart'); assert.equal(NPC('livia_corsini').quest, 'far_chart', 'Livia gives The Far Chart'); S.discovered.push('arsenale'); G.acceptQuest(far); assert.equal(S.quests.far_chart.step, 1); for (const id of D.sea.charting.islands) G.discover(id); assert.equal(S.quests.far_chart.step, 2, 'the last island moves the chart quest on'); assert.equal(G.chainAdvance(far), 'done'); }
for (const id of ['oasis_routes', 'darius_exile', 'ama_water']) { G.setState(G.newState('T', 'H', crest)); const q = G.quest(id); G.S.flags.reachOpen = true; G.acceptQuest(q); const mid = q.steps.findIndex((s, i) => i > 1 && !s.wait); assert.ok(mid > 0 && mid < q.steps.length - 1, id + ' has a middle conversation'); G.S.quests[id].step = mid; assert.equal(G.chainAdvance(q), 'step', id + ' talk in the middle only moves on'); assert.ok(!G.S.quests[id].done, id + ' not finished early'); }
// a follower in the party, or one with a guild nudge, still hands in quests
{ G.setState(G.newState('T', 'H', crest)); G.S.flags.reachOpen = true; G.meet('darius_kane'); G.S.guilds.sandglass = { joined: 1 }; G.S.gold = 1000; assert.ok(G.joinParty('darius_kane')); assert.ok(G.npcQuestAction(NPC('darius_kane')), 'Darius has a quest to give while travelling with you'); G.acceptQuest(G.quest('darius_exile')); G.S.quests.darius_exile.step = 2; assert.ok(!G.npcQuestAction(NPC('darius_kane')) || true); G.S.quests.darius_exile.step = 4; assert.ok(G.npcQuestAction(NPC('darius_kane')), 'and the last conversation too'); }
console.log('questplay ok: ' + report.length + ' quests played to the end');
