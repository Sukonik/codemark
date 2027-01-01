// v0.38.6 Alex and Jon in Alex's Lair (data/k7story.json, DRAFT lines). The meeting and its choices; the fights, follower and
// banish choices, prizes and the Sovereign path are added by later slices. State: S.k7story.stage ('start', 'refused', 'join', 'help', 'sovereign').
import { bossDisplaySize, bossTex } from './bossart.js';
import * as G from './state.js';
import { UI, dialog, ask, choose, toast, refreshHud } from './ui.js';
import { startFight, stopFight } from './jon.js';
const T = 32;
let busy = false;
const lines = (arr, who) => arr.map(t => [who, t]);
function refused(name, next) {                 // v0.38.17: turning down what the rival offers leaves a hidden cache (js/cache.js)
  return () => { if (!G.k7Refuse()) return next(); const ca = G.D.k7story.cache; dialog([[name, ca.surprise], ...lines(ca.hint, name)], next); };
}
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
    const s = sc.add.image(x, y, bossTex(sc, def.art)).setOrigin(0.5, def.art === 'jon_saphir' ? 0.88 : 0.92).setDisplaySize(...bossDisplaySize(sc, def)).setDepth(y);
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
  const prize = (yes, no) => ask(P.name, A.prizeAsk, () => { toast(`+${G.k7Prize()} gold`, 'gold big'); refreshHud(); yes(); }, refused(P.name, no), A.prizeYes, A.prizeNo);
  choose(P.name, A.ask[who], [{ id: 'follow', label: A.follow, sub: A.followSub }, { id: 'banish', label: A.banish, sub: A.banishSub }], id => {
    const r = G.k7Verdict(who, id); if (r === 'full') return dialog([[P.name, A.full]], end);
    if (id === 'follow') dialog(lines(A.followSay[who], P.name), () => ask(P.name, A.deedAsk[who], () => { G.awardDeed(G.k7DeedFlag(who)); toast('You now own a house', 'gold big'); end(); }, () => { G.refuseDeed(G.k7DeedFlag(who)); refused(P.name, end)(); }, A.deedYes, A.deedNo));
    else dialog(lines(A.banishSay[who], P.name), () => prize(end, end));
  });
}
// ---- v0.38.9 The Sovereign path ----
function duelScene(sc, end) {                  // you watch; the winner is random
  const C = G.D.k7story, V = C.sov, a = npcOf(sc, 'alex'), j = npcOf(sc, 'jon'); if (!a || !j) return end();
  sc.ensureNpcArt('alex_oriomark'); sc.ensureNpcArt('jon_lair'); const ax = a.s.x, ay = a.s.y; j.s.setVisible(true);
  const home = { x: j.s.x, y: j.s.y }, rnd = sc.k7Rng || Math.random, rounds = 6, T0 = 700;
  sc.tweens.add({ targets: j.s, x: ax + 3 * T, y: ay, duration: 900, onUpdate: () => j.s.setDepth(j.s.y) });
  for (let i = 0; i < rounds; i++) sc.time.delayedCall(1200 + i * T0 * 2, () => {
    const att = i % 2 ? j : a, def = i % 2 ? a : j, dir = def.s.x > att.s.x ? 1 : -1;
    sc.float(att.s.x, att.s.y - 70, V.duelRounds[i % V.duelRounds.length].split('!')[0] + '!', '#ffe9a0'); sc.cameras.main.shake(180, 0.006);
    sc.tweens.add({ targets: att.s, x: att.s.x + dir * 26, duration: 160, yoyo: true });
  });
  sc.time.delayedCall(1200 + rounds * T0 * 2 + 400, () => {
    const winner = rnd() < 0.5 ? 'alex' : 'jon', loser = winner === 'alex' ? j : a, win = winner === 'alex' ? a : j;
    sc.tweens.add({ targets: loser.s, angle: 80, duration: 500 }); sc.cameras.main.flash(250, 255, 255, 255);
    dialog(lines(V.duelEnd[winner], win === a ? C.alex.name : C.jon.name), () => {
      G.k7DuelWin(winner); const lname = loser === a ? C.alex.name : C.jon.name;
      choose(win === a ? C.alex.name : C.jon.name, V.fateAsk[winner], [{ id: 'banish', label: V.banish, sub: V.banishSub }, { id: 'sentence', label: V.sentence, sub: V.sentenceSub }], kind => {
        G.k7Fate(kind); loser.s.setAngle(0); j.s.setPosition(home.x, home.y); a.s.setPosition(ax, ay);
        dialog(lines(V.fateSay[kind][winner], lname), () => ask(win === a ? C.alex.name : C.jon.name, V.winPrizeAsk, () => { toast(`+${G.k7Gold(V.winPrize)} gold`, 'gold big'); refreshHud(); end(); }, refused(win === a ? C.alex.name : C.jon.name, end), C.after.prizeYes, C.after.prizeNo));
      });
    });
  });
}
function k7Sov(sc, fromId) {
  const C = G.D.k7story, V = C.sov, name = fromId === 'alex_oriomark' ? C.alex.name : C.jon.name; if (busy) return; busy = true;
  const end = () => { busy = false; sc.updateQuestNpcs(); };
  const prize = (text, amt, next) => ask(name, text, () => { toast(`+${G.k7Gold(amt)} gold`, 'gold big'); refreshHud(); next(); }, refused(name, next), C.after.prizeYes, C.after.prizeNo);
  const joins = who => ask(who === 'alex' ? C.alex.name : C.jon.name, V.joinAsk[who], () => { G.k7Ally(who); sc.updateQuestNpcs(); who === 'alex' ? joins('jon') : end(); }, () => who === 'alex' ? joins('jon') : end(), V.joinYes, V.joinNo);
  choose(name, V.ask, [{ id: 'peace1', label: V.peace1, sub: V.peace1Sub }, { id: 'peace2', label: V.peace2, sub: V.peace2Sub }, { id: 'duel', label: V.duel, sub: V.duelSub }], id => {
    if (id === 'duel') return dialog(lines(V.duelIntro, name), () => duelScene(sc, end));
    dialog(lines(V.talk, name), () => {
      if (id === 'peace1') return dialog(lines(V.treaty, name), () => { G.k7Peace('peace1'); toast('The Treaty of Oriomark', 'gold big'); prize(V.treatyPrize, 1000, end); });
      if (G.k7Peace('peace2') === 'fail') return dialog(lines(V.reconcileFail, name), () => duelScene(sc, end));
      toast('Alex and Jon reconcile', 'gold big'); dialog(lines(V.reconcile, name), () => prize(V.reconcilePrize, 500, () => joins('alex')));
    });
  });
}
function k7Outcome() {
  const K = G.S.k7story, F = G.S.flags;
  if (!K || (!K.done && !K.result)) return null;
  if (G.partyIds().includes('alex_oriomark')) return 'follower';
  if (F.alexBanished || F.alexSentenced) return 'banished';
  if (K.done === 'peace1') return 'treaty';
  if (K.done === 'peace2') return 'reconcile';
  if (F.jonBanished || F.jonSentenced) return 'jonout';
  return null;
}
function k7GoldenOutcome() {
  const K = G.S.k7story, F = G.S.flags; if (!K || (!K.done && !K.result)) return null;
  if (G.partyIds().includes('alex_oriomark')) return 'follower';
  if (F.alexSentenced) return 'sentenced';
  if (F.alexBanished) return 'banished';
  if (K.done === 'peace1') return 'treaty';
  if (K.done === 'peace2') return 'reconcile';
  if (K.done === 'duel') return K.winner === 'jon' ? 'jonWon' : 'alexWon';
  if (K.result) return K.result === 'jon' ? 'jonWon' : 'alexWon';
  return null;
}
export function k7Golden(sc, n) {               // v0.38.13: the Golden Society reacts once
  const C = G.D.k7story?.golden, K = G.S.k7story; if (!C || !K || !C.members.includes(n.id)) return false;
  const out = k7GoldenOutcome(), key = 'g_' + n.id; if (!out || K.heard?.[key]) return false;
  const st = C.stance[n.id] || 'neutral', line = (out === 'sentenced' && C.kingswellSentenced[n.id]) || C.lines[st][out]; if (!line) return false;
  (K.heard ||= {})[key] = out; dialog([[n.name, line]]); return true;
}
export function k7React(sc, n) {                // v0.38.10: guards and innkeepers react once to how the lair ended
  if (k7Golden(sc, n)) return true;
  const R = G.D.k7story?.react, K = G.S.k7story; if (!R || !K) return false;
  const kind = /AI guard/.test(n.role || '') ? 'guard' : n.role === 'Innkeeper' ? 'folk' : null; if (!kind) return false;
  const out = k7Outcome(); if (!out || K.heard?.[n.id]) return false;
  const pool = R[kind][out]; if (!pool) return false;
  (K.heard ||= {})[n.id] = out; dialog([[n.name, pool[(n.id.length + out.length) % pool.length]]]); return true;
}
export function k7Talk(sc, n) {               // returns true when it took over the conversation
  if (n.id !== 'alex_oriomark' && n.id !== 'jon_lair') return false;
  const C = G.D.k7story, st = G.k7stage(), who = n.id === 'alex_oriomark' ? C.alex : C.jon;
  if (st === 'start') return k7Meeting(sc) || true;
  const K = G.S.k7story;
  if (st === 'sovereign') {
    if (!K.done) { k7Sov(sc, n.id); return true; }
    const w = n.id === 'alex_oriomark' ? 'alex' : 'jon', line = C.sov.done[K.done]?.[K.done === 'duel' && K.winner !== w ? '' : w]; if (line && !G.isActive(n.id)) { dialog([[who.name, line]]); return true; } return false;
  }
  if (K.done) return false;
  if (K.result && ((K.result === 'alex' && n.id === 'alex_oriomark') || (K.result === 'jon' && n.id === 'jon_lair'))) { k7Verdict(sc, K.result); return true; }
  if (K.result) return false;   // the one who stood with you is an ordinary follower now
  if ((st === 'join' && n.id === 'jon_lair') || (st === 'help' && n.id === 'alex_oriomark')) { k7Fight(sc, n.id === 'alex_oriomark' ? 'alex' : 'jon'); return true; }
  const key = st === 'refused' ? 'help' : st; dialog([[who.name, who.ready[key] || who.ready.help]]); return true;
}
