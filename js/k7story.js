// v0.38.6 Alex and Jon in Alex's Lair (data/k7story.json, DRAFT lines). The meeting and its choices; the fights, follower and
// banish choices, prizes and the Sovereign path are added by later slices. State: S.k7story.stage ('start', 'refused', 'join', 'help', 'sovereign').
import * as G from './state.js';
import { UI, dialog, ask, choose, toast, refreshHud } from './ui.js';
import { startFight, stopFight } from './jon.js';
const T = 32;
let busy = false;
const lines = (arr, who) => arr.map(t => [who, t]);
const jonNpc = sc => sc.npcs.find(n => n.id === 'jon_lair');

function jonSteps(sc, say, done) {            // Jon leaves the shadows and walks up to you
  const n = jonNpc(sc), S = G.S; if (!n) return done();
  sc.ensureNpcArt('jon_lair'); const home = { x: n.s.x, y: n.s.y }; G.S.flags.k7Met = true; sc.updateQuestNpcs(); n.s.setVisible(true).setAlpha(0);
  const to = { x: S.pos.x + 2 * T, y: S.pos.y };
  sc.tweens.add({ targets: n.s, alpha: 1, duration: 400 });
  sc.tweens.add({ targets: n.s, x: to.x, y: to.y, duration: 1500, onUpdate: () => n.s.setDepth(n.s.y), onComplete: () => say(() => { n.home = home; done(); }) });
}
function jonHome(sc) { const n = jonNpc(sc); if (n?.home) sc.tweens.add({ targets: n.s, x: n.home.x, y: n.home.y, duration: 1500, onUpdate: () => n.s.setDepth(n.s.y) }); }

export function k7Meeting(sc) {
  const C = G.D.k7story, A = C.alex, J = C.jon, S = G.S;
  if (busy || UI.busy() || G.k7stage() !== 'start') return false; busy = true;
  const end = () => { busy = false; };
  dialog(lines(A.meet, A.name), () => choose(A.name, A.ask, [{ id: 'join', label: A.join, sub: A.joinSub }, { id: 'no', label: A.no, sub: A.noSub }], id => {
    S.flags.k7Met = true;
    if (id === 'join') {
      G.k7Decide('join'); G.k7Ally('alex'); toast('You stand with Alex', 'gold big');
      dialog(lines(A.joinSay, A.name), () => jonSteps(sc, d => dialog(lines(J.joinWarn, J.name), d), () => { jonHome(sc); end(); }));
    } else {
      G.k7Decide('refused');
      dialog(lines(A.noSay, A.name), () => jonSteps(sc, d => dialog(lines(J.step, J.name), () => choose(J.name, J.ask, [{ id: 'help', label: J.yes, sub: J.yesSub }, { id: 'sovereign', label: J.decline, sub: J.declineSub }], pick => {
        G.k7Decide(pick); if (pick === 'help') G.k7Ally('jon'); toast(pick === 'help' ? 'You stand with Jon' : 'You stand with no one', 'gold big');
        dialog(lines(pick === 'help' ? J.yesSay : J.declineSay, J.name), d);
      })), () => { jonHome(sc); end(); }));
    }
  }));
  return true;
}
export function k7Enter(sc) { if (G.k7stage() === 'start' && !sc.jonFight && !sc.sailing && G.S.hp > 0) k7Meeting(sc); }
// ---- v0.38.7 The Duels: Jon fights you and Alex (stage join), or Alex fights you and Jon (stage help) ----
const npcOf = (sc, who) => sc.npcs.find(n => n.id === (who === 'alex' ? 'alex_oriomark' : 'jon_lair'));
function k7Fight(sc, who) {
  const C = G.D.k7story, F = C.fight, P = who === 'alex' ? C.alex : C.jon, n = npcOf(sc, who); if (!n || busy || sc.jonFight || UI.busy()) return;
  busy = true;
  ask(P.name, who === 'alex' ? F.askAlex : F.askJon, () => dialog(lines(who === 'alex' ? F.startAlex : F.startJon, P.name), () => {
    sc.ensureNpcArt(n.id); const def = P.def, x = n.s.x, y = n.s.y; n.s.setVisible(false); sc.storyNpc = n;
    const s = sc.add.image(x, y, 'boss_' + def.art).setOrigin(0.5, def.art === 'jon_saphir' ? 0.88 : 0.92).setDisplaySize(def.size[0], def.size[1]).setDepth(y);
    busy = false; startFight(sc, s, def);
  }), () => { busy = false; }, F.go, F.wait);
}
function restoreNpc(sc) { if (sc.storyNpc) { sc.storyNpc.s.setVisible(true); sc.storyNpc = null; } }
export function storyDown(sc, sl) {            // you won
  const C = G.D.k7story, F = C.fight, def = sl.cfg.dboss, who = def.story; stopFight(sc); sc.cameras.main.flash(250, 255, 255, 255); G.addXp('melee', def.xp);
  busy = true; G.k7Won(who);
  dialog(lines(who === 'alex' ? F.winAlex : F.winJon, def.name), () => { toast(`${def.name} yields`, 'gold big'); refreshHud(); sl.s.destroy(); restoreNpc(sc); busy = false; });
}
export function storyLost(sc) {                // you were knocked out: no penalty, they encourage you
  const C = G.D.k7story, F = C.fight, sl = stopFight(sc); if (!sl) return; const def = sl.cfg.dboss; G.S.hp = G.S.maxHp; refreshHud(); busy = true;
  dialog(lines(def.story === 'alex' ? F.lossAlex : F.lossJon, def.name), () => { sl.s.destroy(); restoreNpc(sc); busy = false; });
}
export function storyEnd(sc, sl) { sl.s.destroy(); restoreNpc(sc); toast(G.D.k7story.fight.flee, 'good'); }
export function allyTick(sc) {                 // the ally mends you every few seconds while the duel lasts
  const dd = sc.jonFight?.cfg.dboss; if (!dd?.story) return; const F = G.D.k7story.fight.ally, S = G.S, now = sc.time.now;
  if (now < (sc.allyAt || 0) || S.hp >= S.maxHp) return; sc.allyAt = now + F.everyMs; S.hp = Math.min(S.maxHp, S.hp + F.yourHealth);
  sc.float(S.pos.x, S.pos.y - 50, '+' + F.yourHealth, '#9fe8ff'); refreshHud();
}
function k7Verdict(sc, who) {                // the beaten one asks what happens to them
  const C = G.D.k7story, A = C.after, P = who === 'alex' ? C.alex : C.jon; if (busy) return; busy = true; const end = () => { busy = false; sc.updateQuestNpcs(); };
  const prize = (yes, no) => ask(P.name, A.prizeAsk, () => { toast(`+${G.k7Prize()} gold`, 'gold big'); refreshHud(); yes(); }, no, A.prizeYes, A.prizeNo);
  choose(P.name, A.ask[who], [{ id: 'follow', label: A.follow, sub: A.followSub }, { id: 'banish', label: A.banish, sub: A.banishSub }], id => {
    const r = G.k7Verdict(who, id); if (r === 'full') return dialog([[P.name, A.full]], end);
    if (id === 'follow') dialog(lines(A.followSay[who], P.name), () => ask(P.name, A.deedAsk[who], () => { G.awardDeed(G.k7DeedFlag(who)); toast('You now own a house', 'gold big'); end(); }, () => { G.refuseDeed(G.k7DeedFlag(who)); end(); }, A.deedYes, A.deedNo));
    else dialog(lines(A.banishSay[who], P.name), () => prize(end, end));
  });
}
export function k7Talk(sc, n) {               // returns true when it took over the conversation
  if (n.id !== 'alex_oriomark' && n.id !== 'jon_lair') return false;
  const C = G.D.k7story, st = G.k7stage(), who = n.id === 'alex_oriomark' ? C.alex : C.jon;
  if (st === 'start') return k7Meeting(sc) || true;
  const K = G.S.k7story; if (K.done) return false;
  if (K.result && ((K.result === 'alex' && n.id === 'alex_oriomark') || (K.result === 'jon' && n.id === 'jon_lair'))) { k7Verdict(sc, K.result); return true; }
  if (K.result) return false;   // the one who stood with you is an ordinary follower now
  if ((st === 'join' && n.id === 'jon_lair') || (st === 'help' && n.id === 'alex_oriomark')) { k7Fight(sc, n.id === 'alex_oriomark' ? 'alex' : 'jon'); return true; }
  const key = st === 'refused' ? 'help' : st; dialog([[who.name, who.ready[key] || who.ready.help]]); return true;
}
