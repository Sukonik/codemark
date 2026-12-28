// v0.46.32 The Six Rift Trials: one-on-one, real-time battles at the Rift Guild's duel courtyard, registered by Jin Matchwell.
// A loss costs nothing and can be retried at once. A first win records the Guardian in the Rift Trial Ledger and unlocks their recruitment.
// Winning all six opens the guild's facilities (not membership). A seventh, optional trial pits Dina and Cam together against you.
// Fights reuse the boss engine (js/dungeon.js, js/boss.js) the way the wand duels do (js/jon.js). Data: data/rift.json.
import { bossDisplaySize, bossTex } from './bossart.js';
import * as G from './state.js';
import { UI, dialog, choose, toast, refreshHud } from './ui.js';
import { newBoss } from './boss.js';
import { startFight, stopFight } from './jon.js';
const T = 32;
let busy = false;
const L = (arr, who) => arr.map(t => Array.isArray(t) ? t : [who, t]);
const open = (x, y) => '.,:nP'.includes(G.D.world.rows[Math.floor(y / T)]?.[Math.floor(x / T)] || '#');
const near = (sc, r) => sc.slimes.some(m => m.hp > 0 && !m.cfg.dboss && Math.hypot(m.x - G.S.pos.x, m.y - G.S.pos.y) < r);
function spot(from, dist) { for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [1, 1], [1, -1], [-1, 1]]) { const x = from.x + dx * dist * T, y = from.y + dy * dist * T; if (open(x, y)) return { x, y }; } return null; }
export const riftIds = () => Object.keys(G.D.rift?.trials || {}).filter(k => !G.D.rift.trials[k].hidden);
const statusOf = id => { const t = G.S.rift?.trials?.[id]; return t?.wins ? `Won${t.wins > 1 ? ' x' + t.wins : ''}` : t?.losses ? `Not yet (${t.losses} loss${t.losses > 1 ? 'es' : ''})` : 'Not yet'; };
export function ledgerLines() { const C = G.D.rift; return riftIds().map(id => `${C.trials[id].name}, ${C.trials[id].style}: ${statusOf(id)}`); }
function spawn(sc, def, npcId, from, flip) {
  const n = sc.npcs?.find(x => x.id === npcId); if (n?.s) { n.s.setVisible(false); (sc.riftHidden ||= []).push(n); }
  const s = sc.add.image(from.x, from.y, bossTex(sc, def.art)).setOrigin(0.5, 0.92).setDisplaySize(...bossDisplaySize(sc, def)).setDepth(from.y).setFlipX(!!flip);
  return s;
}
function begin(sc, id) {
  const C = G.D.rift, t = C.trials[id], S = G.S, def = t.def;
  const from = spot(S.pos, 3) || spot(S.pos, 2) || { x: S.pos.x + 70, y: S.pos.y };
  busy = true; sc.riftTrial = id;
  const intro = L(t.intro, t.name);
  dialog(intro, () => {
    if (t.partner) {   // the optional seventh trial: Dina and Cam together
      const p = C.trials[t.partner], from2 = spot(from, 2) || { x: from.x + 50, y: from.y };
      const sCam = spawn(sc, p.def, p.npc, from2, false);
      const sDina = spawn(sc, def, t.npc, from, false);
      startFight(sc, sDina, def);
      const cam = { kind: p.def.id, cfg: { name: p.def.name, tier: 'boss', hp: p.def.hp, damage: p.def.damage, speed: p.def.speed, xp: p.def.xp, hitMs: p.def.hitMs, big: true, dboss: p.def }, sp: { dboss: true, rect: [0, 0, 0, 0] }, x: from2.x, y: from2.y, s: sCam, hp: p.def.hp, hitAt: 0, dir: 0, turn: 0, stunUntil: 0, tint: 0, base: 1, bst: newBoss(p.def, sc.time.now), noted: true, w: bossDisplaySize(sc, p.def)[0], h: bossDisplaySize(sc, p.def)[1] };
      sc.slimes.push(cam);
    } else startFight(sc, spawn(sc, def, t.npc, from, false), def);
    busy = false;
  });
}
// ---- v0.46.33 Liberation of Mori: the occupation lands, then the stronghold fights (real-time battles, followers welcome)
const STRONG = [214, 432, 236, 439];
export function curtainWatch(sc) {
  const S = G.S, CU = G.D.curtain; if (!CU || !S.quests?.crown_behind_curtain || S.quests.crown_behind_curtain.done) return;
  const tx = S.pos.x / T, ty = S.pos.y / T;
  for (const b of CU.order) if (!S.flags[b.done] && S.flags[b.need] && tx >= b.rect[0] && tx <= b.rect[2] && ty >= b.rect[1] && ty <= b.rect[3]) return beginBattle(sc, b.key);
}
export function moriWatch(sc) {
  { const S0 = G.S; if (!busy && !sc.jonFight && !sc.sailing && !G.inDungeon() && S0.hp > 0 && !UI.busy()) curtainWatch(sc); }
  const S = G.S, C = G.D.rift; if (!S.mori || !C?.mori || busy || sc.jonFight || sc.sailing || G.inDungeon() || S.hp <= 0 || UI.busy()) return;
  if (S.mori.state === 'free') { if (G.moriDue() && G.moriOccupy()) { const here = G.placeOfTile(Math.floor(S.pos.x / T), Math.floor(S.pos.y / T)); if (/moonbell|rift|silkwood|mori/i.test(String(here?.id || here || ''))) { busy = true; dialog(L(C.mori.proclaim, 'Gareth Goldshore'), () => { busy = false; toast('Zelt has occupied Mori', 'gold big'); refreshHud(); sc.updateQuestNpcs?.(); }); } else toast('News from Mori: Zelt has occupied the island. Check the Terminal.', 'gold big'); } return; }
  if (S.mori.state !== 'occupied' || !S.flags.moriStronghold) return;
  if (!S.mori.hostile.length && !S.flags.moriGuardsDown) { S.flags.moriGuardsDown = true; G.questWaitCheck(); }   // every Guardian stands with you: only Zelt's own forces remain
  const tx = S.pos.x / T, ty = S.pos.y / T; if (tx < STRONG[0] || tx > STRONG[2] + 3 || ty < STRONG[1] || ty > STRONG[3] + 1) return;
  const m = S.mori, left = m.hostile.filter(id => !m.down[id]);
  if (S.flags.moriGarrison && left.length) { const duo = left.includes('dina_mitsuri') && left.includes('cam_pike'); const next = left.find(id => id !== 'cam_pike' || !duo) && (duo ? 'duo_dina' : left[0]); return beginBattle(sc, next); }
  if (S.flags.moriGarrison && S.flags.moriGuardsDown && !S.flags.moriCommanderDown) beginBattle(sc, 'commander');
}
const curtainOf = key => G.D.curtain?.battles?.[key] || G.D.silvermoon?.battles?.[key];
// a named NPC who offers a real-time spar once their quest has asked for it (the Silver Moon Company)
export function sparTalk(sc, n) {
  const sp = n.spar, S = G.S; if (!sp || !S.flags[sp.need] || S.flags[sp.done] || busy || sc.jonFight || sc.sailing || G.inDungeon() || near(sc, 200)) return false;
  beginBattle(sc, sp.key); return true;
}
function beginBattle(sc, key) {
  const C = G.D.rift, S = G.S, B = key === 'commander' ? C.mori.commander : curtainOf(key) || C.trials[key], def = B.def, from = spot(S.pos, 3) || spot(S.pos, 2) || { x: S.pos.x + 70, y: S.pos.y };
  busy = true; sc.riftBattle = key; const m = S.mori, other = key === 'dina_mitsuri' ? 'cam_pike' : key === 'cam_pike' ? 'dina_mitsuri' : null;
  const bl = key === 'commander' ? C.mori.commander.intro : curtainOf(key) ? curtainOf(key).intro : [...(C.mori.battle[key]?.intro || []), ...(other && !m.hostile.includes(other) ? C.mori.battle[key]?.divided || [] : [])];
  dialog(L(bl, B.name), () => {
    if (B.partner) { const p = C.trials[B.partner], from2 = spot(from, 2) || { x: from.x + 50, y: from.y }; const sCam = spawn(sc, p.def, p.npc, from2, false), sDina = spawn(sc, def, B.npc, from, false); startFight(sc, sDina, def);
      sc.slimes.push({ kind: p.def.id, cfg: { name: p.def.name, tier: 'boss', hp: p.def.hp, damage: p.def.damage, speed: p.def.speed, xp: p.def.xp, hitMs: p.def.hitMs, big: true, dboss: p.def }, sp: { dboss: true, rect: [0, 0, 0, 0] }, x: from2.x, y: from2.y, s: sCam, hp: p.def.hp, hitAt: 0, dir: 0, turn: 0, stunUntil: 0, tint: 0, base: 1, bst: newBoss(p.def, sc.time.now), noted: true, w: bossDisplaySize(sc, p.def)[0], h: bossDisplaySize(sc, p.def)[1] }); }
    else startFight(sc, spawn(sc, def, B.npc, from, false), def);
    busy = false;
  });
}
const showHidden = sc => { for (const n of sc.riftHidden || []) n.s?.setVisible(true); sc.riftHidden = []; sc.riftTrial = null; };
function removeDuo(sc, keep) { for (const m of [...sc.slimes]) if (m !== keep && m.cfg.dboss?.riftDuo) { const i = sc.slimes.indexOf(m); if (i >= 0) sc.slimes.splice(i, 1); sc.tweens.killTweensOf(m.s); m.s.destroy(); } }
// Jin's counter: the Rift Trial Ledger and the choice of Guardian
export function riftTalk(sc, n) {
  const C = G.D.rift; if (!C || n.id !== 'jin_matchwell') return false;
  if (busy || sc.jonFight || sc.sailing || G.inDungeon()) return false;
  const S = G.S; S.rift ||= { trials: {}, duo: { wins: 0, losses: 0 }, trained: {} };
  if (S.mori?.state === 'occupied') { dialog(L(C.mori.jinClosed, n.name)); return true; }   // v0.46.33: the trials are closed by the occupation
  const won = G.riftWonCount(), all = won >= riftIds().length;
  const pick = () => choose(n.name, C.jin.pickAsk, [
    ...riftIds().map(id => ({ id, label: `${C.trials[id].name}`, sub: `${C.trials[id].style} · ${statusOf(id)}` })),
    ...(all ? [{ id: 'duo', label: 'Dina and Cam together', sub: `Optional seventh trial · ${S.rift.duo.wins ? 'Won' : 'Not yet'}` }] : []),
    { id: 'ledger', label: 'Read the Ledger', sub: `${won} of ${riftIds().length} Guardians recorded` }, { id: 'no', label: 'Not today' }], id => {
    if (id === 'no') return dialog(L([C.jin.later], n.name));
    if (id === 'ledger') return dialog([[n.name, C.jin.ledgerIntro], ...ledgerLines().map(l => ['Rift Trial Ledger', l]), ['Rift Trial Ledger', all ? (S.rift.duo.wins ? 'All six recorded. Dina and Cam: won.' : 'All six recorded. The seventh trial stands open.') : `${won} of ${riftIds().length} recorded.`]], pick);
    if (near(sc, 260)) return dialog([[n.name, C.jin.busy]]);
    const key = id === 'duo' ? 'duo_dina' : id;
    dialog(L(C.jin.rules, n.name), () => choose(n.name, `${C.trials[key].name}: ${C.trials[key].warn || 'Ready?'}`, [{ id: 'go', label: 'Register the trial', sub: 'One against one. No followers.' }, { id: 'back', label: 'Choose again' }], r => r === 'go' ? begin(sc, key) : pick()));
  });
  dialog(L(won ? (all ? C.jin.allSix : C.jin.some) : C.jin.first, n.name), pick); return true;
}
function winLines(sc, id, def) {
  const C = G.D.rift, t = C.trials[id], S = G.S, first = !(S.rift.trials[id]?.wins);
  return { first, lines: L(first ? t.winFirst : t.win, t.name) };
}
export function riftDown(sc, sl) {
  const def = sl.cfg.dboss, C = G.D.rift, S = G.S, id = def.riftId;
  if (def.riftDuo) { const other = sc.slimes.find(m => m !== sl && m.hp > 0 && m.cfg.dboss?.riftDuo); if (other) { sc.jonFight = other; const i = sc.slimes.indexOf(sl); if (i >= 0) sc.slimes.splice(i, 1); sc.tweens.add({ targets: sl.s, alpha: 0, duration: 700, onComplete: () => sl.s.destroy() }); sc.float(sl.x, sl.y - sl.h, def.name + ' is down!', '#ffd36a'); return; } }
  stopFight(sc); removeDuo(sc, sl); sc.cameras.main.flash(250, 255, 255, 255); G.addXp('melee', def.xp);
  if (sc.riftBattle) {   // v0.46.33: a stronghold battle, not a formal trial: no ledger, no gold, but they stay down and may join you afterwards
    const key = sc.riftBattle, cu = curtainOf(key), B = key === 'commander' ? C.mori.commander : cu || C.trials[key]; busy = true; sc.riftBattle = null;
    const lines = key === 'commander' ? C.mori.commander.down : cu ? cu.down : C.mori.battle[key]?.down || [];
    if (cu) { for (const f of cu.flags || []) S.flags[f] = true; G.questWaitCheck(); }
    else if (key !== 'commander') G.moriDown(key === 'duo_dina' ? ['dina_mitsuri', 'cam_pike'] : [key]);
    dialog(L(lines, B.name), () => { sl.s.destroy(); showHidden(sc); busy = false; if (key === 'commander') { G.moriLiberate(); toast('Mori is free', 'gold big'); dialog(L(C.mori.liberated, 'Mara Ironpetal'), refreshHud); } else toast(cu ? `${B.name} is beaten` : `${B.name} stands down`, 'good'); refreshHud(); sc.updateQuestNpcs?.(); });
    return;
  }
  const r = G.riftOutcome(id, true), t = C.trials[id]; busy = true;
  const finish = () => { sl.s.destroy(); showHidden(sc); busy = false; refreshHud(); sc.updateQuestNpcs?.(); };
  dialog(L(r.first ? t.winFirst : t.win, t.name), () => {
    toast(`+${r.gold} gold`, 'gold big');
    if (r.first && id !== 'duo_dina') toast(`${C.trials[id].name} can now be recruited. Menu > People > Followers.`, 'good big');
    if (r.all && r.firstAll) { toast('All six recorded. The Rift Guild facilities are open to you.', 'gold big'); dialog(L(C.jin.facilities, 'Jin Matchwell'), finish); } else finish();
  });
}
export function riftLost(sc, def) {
  const C = G.D.rift, S = G.S, t = C.trials[def.riftId] || curtainOf(def.riftId) || C.mori.commander, sl = stopFight(sc); removeDuo(sc, sl); if (!sl) return; S.hp = S.maxHp; refreshHud();
  if (sc.riftBattle) { const key = sc.riftBattle; sc.riftBattle = null; busy = true; dialog(L(key === 'commander' ? C.mori.commander.loss : curtainOf(key) ? curtainOf(key).loss : C.mori.battle[key]?.loss || t.loss, t.name), () => { sl.s.destroy(); showHidden(sc); busy = false; toast('You wake at the edge of the stronghold. The fight is waiting.', 'good'); }); return; }
  G.riftOutcome(def.riftId, false); busy = true;
  dialog(L(t.loss, t.name), () => { sl.s.destroy(); showHidden(sc); busy = false; toast('You can register the trial again at once.', 'good'); });
}
export function riftEnd(sc, def) {
  const t = G.D.rift.trials[def.riftId] || curtainOf(def.riftId) || G.D.rift.mori.commander, sl = stopFight(sc); removeDuo(sc, sl); if (!sl) return; sl.s.destroy(); sc.riftBattle = null; showHidden(sc); busy = false; toast(t.flee || 'You step back from the fight.', 'good');
}
