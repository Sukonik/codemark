// v0.46.32 The Six Rift Trials: one-on-one, real-time battles at the Rift Guild's duel courtyard, registered by Jin Matchwell.
// A loss costs nothing and can be retried at once. A first win records the Guardian in the Rift Trial Ledger and unlocks their recruitment.
// Winning all six opens the guild's facilities (not membership). A seventh, optional trial pits Dina and Cam together against you.
// Fights reuse the boss engine (js/dungeon.js, js/boss.js) the way the wand duels do (js/jon.js). Data: data/rift.json.
import { bossDisplaySize } from './bossart.js';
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
  const s = sc.add.image(from.x, from.y, 'boss_' + def.art).setOrigin(0.5, 0.92).setDisplaySize(...bossDisplaySize(sc, def)).setDepth(from.y).setFlipX(!!flip);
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
const showHidden = sc => { for (const n of sc.riftHidden || []) n.s?.setVisible(true); sc.riftHidden = []; sc.riftTrial = null; };
function removeDuo(sc, keep) { for (const m of [...sc.slimes]) if (m !== keep && m.cfg.dboss?.riftDuo) { const i = sc.slimes.indexOf(m); if (i >= 0) sc.slimes.splice(i, 1); sc.tweens.killTweensOf(m.s); m.s.destroy(); } }
// Jin's counter: the Rift Trial Ledger and the choice of Guardian
export function riftTalk(sc, n) {
  const C = G.D.rift; if (!C || n.id !== 'jin_matchwell') return false;
  if (busy || sc.jonFight || sc.sailing || G.inDungeon()) return false;
  const S = G.S; S.rift ||= { trials: {}, duo: { wins: 0, losses: 0 }, trained: {} };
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
  const r = G.riftOutcome(id, true), t = C.trials[id]; busy = true;
  const finish = () => { sl.s.destroy(); showHidden(sc); busy = false; refreshHud(); sc.updateQuestNpcs?.(); };
  dialog(L(r.first ? t.winFirst : t.win, t.name), () => {
    toast(`+${r.gold} gold`, 'gold big');
    if (r.first && id !== 'duo_dina') toast(`${C.trials[id].name} can now be recruited. Menu > People > Followers.`, 'good big');
    if (r.all && r.firstAll) { toast('All six recorded. The Rift Guild facilities are open to you.', 'gold big'); dialog(L(C.jin.facilities, 'Jin Matchwell'), finish); } else finish();
  });
}
export function riftLost(sc, def) {
  const C = G.D.rift, S = G.S, t = C.trials[def.riftId], sl = stopFight(sc); removeDuo(sc, sl); if (!sl) return; S.hp = S.maxHp; refreshHud(); G.riftOutcome(def.riftId, false); busy = true;
  dialog(L(t.loss, t.name), () => { sl.s.destroy(); showHidden(sc); busy = false; toast('You can register the trial again at once.', 'good'); });
}
export function riftEnd(sc, def) {
  const t = G.D.rift.trials[def.riftId], sl = stopFight(sc); removeDuo(sc, sl); if (!sl) return; sl.s.destroy(); showHidden(sc); busy = false; toast(t.flee, 'good');
}
