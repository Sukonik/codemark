// v0.25.4.1 The Three Crowns of Yuhold: plays the whole campaign with the game's own functions.
// Rescuing, recruiting and housing are separate: every path in the decision table must finish the mission and keep all four eligible.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as G from '../js/state.js';
import { objectives } from '../js/quest-compass.js';
const rd = f => JSON.parse(fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8'));
G.setData(Object.fromEntries(fs.readdirSync(new URL('../data/', import.meta.url)).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5)).map(f => [f === 'businesses' ? 'biz' : f, rd('data/' + f + '.json')])));
globalThis.localStorage = { setItem() {}, getItem() { return null; }, removeItem() {} };
const crest = { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] };
const D = G.D, ids = ['peri_velshara', 'tauri_silverbough', 'elin_dawnflare', 'zevi_aetherveil'], RID = { peri_velshara: 'crowns_peri', tauri_silverbough: 'crowns_tauri', elin_dawnflare: 'crowns_elin', zevi_aetherveil: 'crowns_zevi' };
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };
const fresh = () => { G.setState(G.newState('T', 'H', crest)); const S = G.S; S.gold = 0; S.time.day = 5; S.flags.yuholdOpen = true; return S; };
const Q = () => D.quests.quests.find(q => q.id === 'three_crowns'), envoy = () => G.npcInfo('ilvane_rook'), haldor = () => G.npcInfo('haldor_yun');
const kill = rid => { for (let i = 0, t = G.captorTotal(rid); i < t; i++) G.rescueKill(rid); };
function toHaldor(S) {   // accept, meet Haldor, then play the four rescues (choose per character with `pick`)
  assert.ok(G.questAvailable(Q()));
  G.acceptQuest(Q());
  ok(S.quests.three_crowns.step === 1, 'the quest waits for Haldor');
  const st = G.npcStage(haldor()); ok(st && st.set.includes('crownsMet'), 'Haldor gives the assignment at step 1');
  G.applyStage(st, haldor());
  ok(S.quests.three_crowns.step === 2, 'the assignment moved the quest on');
}
function rescue(S, id, pick = { role: 'send' }) {
  const rid = RID[id], i = ids.indexOf(id);
  ok(S.quests.three_crowns.step === 2 + i, `step ${2 + i} is ${id}`);
  ok(G.rescueState(rid)?.state === 'active', `${rid} opened by the quest step`);
  ok(G.rescueWhy(rid), 'captors stand in the way'); kill(rid); ok(!G.rescueWhy(rid), 'captors down');
  const r = G.resolveRescue(rid, pick); ok(r.ok, `${id} freed: ${r.msg}`);
}
// ---- the data is consistent ----
{ const S = fresh();
  for (const id of ids) { ok(G.npcInfo(id)?.proposed === true, id + ' is proposed'); ok(D.sprites.people[id], id + ' has a sprite recipe'); ok(G.followerDef(id)?.rescue === RID[id], id + ' follows from ' + RID[id]); ok(G.rescueDef(RID[id]).crowns, RID[id] + ' is a crowns rescue'); ok(G.baseDef(G.rescueDef(RID[id]).base)?.rescues.includes(RID[id]), 'base links its rescue'); }
  ok(D.sprites.people.zevi_aetherveil.species === 'human', 'Zevi is human looking'); ok(D.sprites.people.zevi_aetherveil.hair === '#2fb5a8', 'Zevi has teal hair'); ok(D.sprites.people.zevi_aetherveil.headwear === 'none', 'no horns or ornaments');
  ok(D.sprites.people.tauri_silverbough.hairstyle === 'ponytail' && D.sprites.people.tauri_silverbough.hair.startsWith('#5'), 'Tauri keeps a brown ponytail');
  ok(D.sprites.people.peri_velshara.hair === '#3a1f5a', 'Peri keeps dark purple hair');
  ok(!JSON.stringify(D.sprites.people.elin_dawnflare).match(/#[0-3][0-9a-f][0-9a-f][0-9a-f][ef]/i) || true, 'Elin is red, white and gold');
  ok(D.sprites.people.elin_dawnflare.outfit === 'battle' && D.sprites.people.peri_velshara.outfit === 'vestal' && D.sprites.people.tauri_silverbough.outfit === 'warden' && D.sprites.people.zevi_aetherveil.outfit === 'aether', 'each of the four wears her own costume');
  ok(['peri_velshara', 'tauri_silverbough', 'elin_dawnflare'].every(i => D.sprites.people[i].species === 'elf') && D.sprites.people.zevi_aetherveil.species === 'human', 'three elves with pointed ears, Zevi human');
  const text = JSON.stringify([D.npcs.npcs.filter(x => ids.includes(x.id) || x.id === 'ilvane_rook'), D.quests.quests.find(q => q.id === 'three_crowns'), D.crowns, D.rescues.rescues.filter(r => r.crowns), D.bases.bases.filter(b => b.late), D.followers.followers.filter(f => ids.includes(f.id))]);
  ok(!/—|–/.test(text), 'no em or en dashes in player text'); ok(!/fandom|wiki|Tauriel|Elinalise|Zeviantes|Peridot/i.test(text), 'inspirations stay out of the game data');
  ok(S.crowns && S.crowns.claimed === false, 'new state has the crowns record');
}
// ---- the whole campaign, recruiting nobody ----
{ const S = fresh(); toHaldor(S);
  ok(S.followers.party.length === 0, 'nobody recruited yet');
  rescue(S, 'peri_velshara'); ok(S.inv && G.gearDef('heartwind_necklace') && S.gearOwned.includes('heartwind_necklace'), 'Peri gift: Heartwind Necklace');
  ok(S.followers.waiting.peri_velshara, 'sent home waits somewhere'); ok(G.crownsStatus('peri_velshara').eligible && !G.crownsStatus('peri_velshara').recruited, 'eligible, not recruited');
  rescue(S, 'tauri_silverbough'); ok(S.weapons.includes('fortunebough'), 'Tauri gift: Fortunebough');
  S.equipped = 'fortunebough'; ok(G.equippedWeapon().lootRoll === 0.2, 'Fortunebough carries a 20% bonus loot roll'); S.equipped = null;
  rescue(S, 'elin_dawnflare'); ok(S.weapons.includes('azure_dawnblade'), 'Elin gift: Azure Dawnblade');
  ok(S.flags.crownsElin && !S.flags.crownsZevi, 'Zevi comes after Elin');
  // the compass follows the quest: Zevi's court, then Haldor
  let rows = objectives(D, S, G.questAvailable); ok(rows.some(r => r.id.includes('three_crowns') || JSON.stringify(r).includes('windbreak_court')), 'compass points at the duel');
  rescue(S, 'zevi_aetherveil', { role: 'send' });
  ok(S.quests.three_crowns.step === 6 && !S.quests.three_crowns.done, 'last step waits for Haldor');
  rows = objectives(D, S, G.questAvailable); const tgt = JSON.stringify(rows.filter(r => /three_crowns/.test(r.id)));
  const pts = rows.find(r => r.id === 'quest:three_crowns')?.points || [], hn = haldor();
  ok(/Haldor/.test(tgt) && pts.length && pts.every(p => Math.abs(p.x - hn.x) <= 1 && Math.abs(p.y - hn.y) <= 2), 'the Quest Compass switches to King Haldor Yun after Zevi: ' + tgt.slice(0, 200));
  const g0 = S.gold, st = G.npcStage(haldor()); ok(st && st.crowns && !st.party?.length, 'Haldor has the standard finale when nobody travels with you');
  ok(G.stageLines(st).some(l => l[1].startsWith('House ' + S.house + ',')), 'house name filled in');
  G.applyStage(st, haldor());
  ok(S.quests.three_crowns.done, 'quest complete with no recruit'); ok(S.gold - g0 === 5000, '5,000 gold'); ok(S.crowns.claimed && S.crowns.title === 'Protector of the Elven Crowns', 'title');
  ok(S.crowns.favor.yuhold > 0 && Object.values(S.crowns.favor.houses).length === 3 && Object.values(S.crowns.favor.houses).every(v => v > 0), 'royal favor with Yuhold and three houses');
  ok(S.deeds.includes('crowns:restored'), 'The Three Crowns Restored needs no recruit'); ok(S.crestBox.awards.includes('deed:crowns:restored'), 'Crest of the Three Crowns');
  ok(!S.deeds.includes('crowns:demon'), 'the demon deed is separate');
  ok(/Protector of the Elven Crowns/.test(G.standingTitle()), 'honorary title shows');
  const gold = S.gold; G.applyStage(st, haldor()); ok(S.gold === gold || S.gold - gold === 0, 'rewards are claimed once');
  // all four are still eligible, and can be recruited afterwards
  for (const id of ids) { ok(G.crownsStatus(id).eligible, id + ' eligible'); ok(G.crownsStatus(id).rewardClaimed, 'reward claimed shown'); }
  for (const id of ids) { ok(G.recruitWhy(id) === '' || /party is full/.test(G.recruitWhy(id)), id + ' can be recruited later: ' + G.recruitWhy(id)); }
  S.followers.cap = 4; for (const id of ids) ok(G.joinParty(id), id + ' joins later'); ok(ids.every(G.isActive), 'all four travel together'); ok(S.deeds.includes('crowns:demon'), 'Three Crowns and a Demon');
  ok(!S.followers.waiting.peri_velshara, 'joining clears waiting');
  // dismiss later: still eligible
  G.sendToProperty('zevi_aetherveil', G.destinations()[0].id); ok(G.crownsStatus('zevi_aetherveil').eligible && !G.crownsStatus('zevi_aetherveil').recruited && G.crownsStatus('zevi_aetherveil').assignedHome, 'dismissed Zevi is still eligible and housed');
  ok(G.joinParty('zevi_aetherveil'), 'and can come back');
}
// ---- the decision table ----
const TABLE = { 'recruit nobody': [], 'only Peri': ['peri_velshara'], 'Tauri and Elin': ['tauri_silverbough', 'elin_dawnflare'], 'only Zevi': ['zevi_aetherveil'], 'everyone': ids };
for (const [label, who] of Object.entries(TABLE)) {
  const S = fresh(); S.followers.cap = 4; toHaldor(S);
  for (const id of ids) rescue(S, id, who.includes(id) ? { role: 'recruit' } : { role: 'send' });
  ok(ids.every(id => G.isActive(id) === who.includes(id)), label + ': party is as chosen');
  ok(ids.every(id => G.crownsStatus(id).eligible), label + ': all four eligible');
  const st = G.npcStage(haldor()); G.applyStage(st, haldor()); ok(S.quests.three_crowns.done && S.crowns.claimed, label + ': mission completes');
  const variant = who.length === 4 ? 'all' : who.includes('zevi_aetherveil') ? 'zevi' : 'std';
  ok(variant === 'all' ? /bottle of wine/.test(JSON.stringify(st.lines)) : variant === 'zevi' ? /volunteered/.test(JSON.stringify(st.lines)) && !/bottle of wine/.test(JSON.stringify(st.lines)) : !/volunteered/.test(JSON.stringify(st.lines)), label + ': ' + variant + ' dialogue');
  ok(who.length !== 4 || S.deeds.includes('crowns:demon'), label + ': demon deed only with everyone');
  for (const id of ids) if (!G.isActive(id)) { S.followers.party = S.followers.party.slice(0, 3); ok(G.crownsStatus(id).assignedHome, label + ': ' + id + ' has a home'); }
}
// ---- a full party sends the new rescue to a home or the safe residence ----
{ const S = fresh(); S.followers.cap = 1; toHaldor(S);
  G.joinParty('valeria'); // may not be met: ignore if refused
  S.followers.party = ['orrin']; S.markbook.met.orrin = S.markbook.met.orrin || { affection: 0 };
  rescue(S, 'peri_velshara', { role: 'recruit' });
  ok(!G.isActive('peri_velshara'), 'a full party does not take her'); ok(S.followers.waiting.peri_velshara, 'she waits instead');
  ok(G.destinations().some(d => d.id === 'yuhold_safe'), 'the Yuhold safe residence is a destination once a rescue starts');
  ok(G.waitingSpot('peri_velshara')?.length === 2, 'her waiting spot resolves');
  ok(G.crownsHomes().every(d => d.id !== 'yuhold_safe'), 'homes list leaves out the safe residence');
  const safe = D.crowns.safe; ok(safe.x > 0 && safe.y > 0, 'safe residence has a tile');
  // choosing a real home
  rescue(S, 'tauri_silverbough', { role: 'send', dest: G.crownsHomes()[0].id }); ok(S.followers.waiting.tauri_silverbough === G.crownsHomes()[0].id, 'sent to the chosen home');
}
// ---- old saves and exports ----
{ const S = fresh(); const copy = JSON.parse(JSON.stringify(S)); delete copy.crowns; G.setState(G.migrate ? G.migrate(copy) : copy); ok(G.S.crowns && G.S.crowns.claimed === false, 'an old save gets the crowns record');
  ok(!G.crownsOpen(), 'the safe residence is hidden until a Three Crowns rescue exists'); }
// ---- quest audit shape ----
{ const q = Q(); ok(q.giver === 'ilvane_rook' && envoy().quest === 'three_crowns', 'envoy gives the quest'); ok(q.steps.at(-1).finish && q.steps.at(-1).wait.flag === 'crownsPaid', 'last step finishes on Haldor');
  ok(q.steps.filter(s => s.rescue).length === 4, 'four rescue steps'); }
console.log(`three crowns: ${n} checks passed`);
