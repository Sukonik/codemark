// v0.23.3: the first encounter with Jon Saphir, in the manner of a rival: a courier warns you, then he finds you in the city centre,
// asks for a friendly bout (now, or at a time you pick), fights like a boss, and either way offers friendship. Data: data/jon.json.
import { bossDisplaySize, bossTex } from './bossart.js';
import * as G from './state.js';
import { UI, dialog, ask, choose, toast, refreshHud } from './ui.js';
import { newBoss } from './boss.js';
import { storyDown, storyLost, storyEnd, allyTick } from './k7story.js';
import { riftDown, riftLost, riftEnd } from './rift.js';   // v0.46.32
// jonWatch, jonDown, jonLost and jonEnd run the scene; duelTalk starts a wand duel from a conversation
const T = 32;
let busy = false, readyAt = 0;   // readyAt: after the courier, Jon waits a little so it feels like later
const lines = (arr, who) => arr.flat().map(t => [who, t]);
const open = (x, y) => '.,:P'.includes(G.D.world.rows[Math.floor(y / T)]?.[Math.floor(x / T)] || '#');
const near = (sc, r) => sc.slimes.some(m => m.hp > 0 && !m.cfg.dboss && Math.hypot(m.x - G.S.pos.x, m.y - G.S.pos.y) < r);

function spot(from, dist) {                 // a free spot some tiles from a point, trying the four sides
  for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [1, 1], [1, -1], [-1, 1]]) { const x = from.x + dx * dist * T, y = from.y + dy * dist * T; if (open(x, y)) return { x, y }; }
  return null;
}

export function jonWatch(sc) {              // called once a second from the world scene
  const S = G.S, J = S.jon, C = G.D.jon; if (!J || !C) return;
  if (sc.jonFight) { allyTick(sc); if (Math.hypot(sc.jonFight.x - S.pos.x, sc.jonFight.y - S.pos.y) > C.fleeDistance) jonEnd(sc, 'flee'); return; }
  if (busy || UI.busy() || sc.sailing || G.inDungeon() || S.hp <= 0 || near(sc, 260)) return;
  const tx = S.pos.x / T, ty = S.pos.y / T, [x0, y0, x1, y1] = C.cityRect;
  if (!J.courier) { if (tx >= x0 && tx <= x1 && ty >= y0 && ty <= y1) courier(sc); return; }
  if (J.state === 'done' || sc.time.now < readyAt) return;
  if (J.state === 'scheduled') { if (G.nowMin() >= J.dueAt) appear(sc, 'due'); return; }
  if (S.time.day >= J.nextDay && Math.hypot(tx - C.center[0], ty - C.center[1]) <= C.radius) appear(sc, J.losses ? 'again' : 'meet');
}

function courier(sc) {                      // the courier runs up, says her piece and runs off again
  const S = G.S, C = G.D.jon, K = C.courier, n = sc.npcs.find(q => q.id === K.npc);
  busy = true; const done = () => { S.jon.courier = true; busy = false; readyAt = sc.time.now + 25000; G.logEvent('A courier says Jon Saphir may be passing through Voltgard'); G.autosave(); };
  if (!n) return dialog(lines(K.lines, K.name), done);
  const home = { x: n.s.x, y: n.s.y }, p = spot(S.pos, 2) || { x: S.pos.x, y: S.pos.y };
  sc.tweens.add({ targets: n.s, x: p.x, y: p.y + 6, duration: 900, onComplete: () => dialog(lines(K.lines, K.name), () => { sc.tweens.add({ targets: n.s, x: home.x, y: home.y, duration: 1100 }); done(); }) });
}

function appear(sc, mode) {                 // he walks up to you from a few tiles away
  const S = G.S, C = G.D.jon, def = C.def, from = spot(S.pos, 8) || spot(S.pos, 5), to = spot(S.pos, 2) || { x: S.pos.x + 40, y: S.pos.y };
  if (!from) return;
  busy = true;
  const s = sc.add.image(from.x, from.y, bossTex(sc, def.art)).setOrigin(0.5, def.art === 'jon_saphir' ? 0.88 : 0.92).setDisplaySize(...bossDisplaySize(sc, def)).setDepth(from.y).setAlpha(0);
  sc.tweens.add({ targets: s, alpha: 1, duration: 500 });
  sc.tweens.add({ targets: s, x: to.x, y: to.y, duration: 1700, onUpdate: () => { s.setDepth(s.y); s.setFlipX(s.x > S.pos.x); }, onComplete: () => talk(sc, s, mode) });
}
function leave(sc, s, msg) { sc.tweens.add({ targets: s, alpha: 0, x: s.x + (s.x > G.S.pos.x ? 160 : -160), duration: 1600, onComplete: () => s.destroy() }); if (msg) toast(msg); busy = false; }

function talk(sc, s, mode) {
  const C = G.D.jon, J = G.S.jon, name = C.name;
  const fight = () => dialog(lines(C.start, name), () => startFight(sc, s));
  const pick = () => choose(name, C.schedule.ask, C.schedule.options.map(o => ({ id: o.id, label: o.label })), id => {
    const o = C.schedule.options.find(x => x.id === id), set = G.jonSchedule(o);
    dialog([[name, set ? C.schedule.set[0] : C.schedule.set[1]]], () => { leave(sc, s, set ? 'Jon will meet you on solid ground at the time you picked.' : ''); busy = false; });
  });
  const offer = () => ask(name, mode === 'due' ? C.dueNow : C.askNow, fight, () => { if (mode === 'due') { J.state = 'idle'; J.nextDay = G.S.time.day + 1; dialog([[name, C.flee[0][0]]], () => leave(sc, s)); } else pick(); }, C.yesNow, C.later);
  if (mode === 'due') return offer();
  dialog(lines(mode === 'again' ? C.again : C.meet, name), offer);
}

export function startFight(sc, s, def = G.D.jon.def) {
  const S = G.S, x = s.x, y = s.y;
  const cfg = { name: def.name, tier: 'boss', hp: def.hp, damage: def.damage, speed: def.speed, xp: def.xp, hitMs: def.hitMs, big: true, dboss: def };
  const sl = { kind: def.id, cfg, sp: { dboss: true, rect: [0, 0, 0, 0] }, x, y, s, hp: def.hp, hitAt: 0, dir: 0, turn: 0, stunUntil: 0, tint: 0, base: 1, bst: newBoss(def, sc.time.now), noted: true, w: bossDisplaySize(sc, def)[0], h: bossDisplaySize(sc, def)[1] };
  sc.slimes.push(sl); sc.jonFight = sl; busy = false;
}
export function stopFight(sc) { const sl = sc.jonFight; if (!sl) return null; const i = sc.slimes.indexOf(sl); if (i >= 0) sc.slimes.splice(i, 1); sc.tweens.killTweensOf(sl.s); sc.jonFight = null; sl.s.clearTint(); sl.s.setAlpha(1); return sl; }

function after(sc, s, win) {                // friendship and the goodbye, the same either way
  const C = G.D.jon, J = G.S.jon, name = C.name;
  const bye = () => { if (!J.destLogged && C.destinationLog) { J.destLogged = true; G.logEvent(C.destinationLog); }   // he always says where he is going, win or lose
    dialog(lines(win ? C.farewell : C.farewellLoss, name), () => leave(sc, s, C.leave)); };
  if (J.friendAsked) return bye();
  ask(name, C.friend.ask, () => { G.jonFriend(true); dialog([[name, C.friend.yesLine]], bye); }, () => { G.jonFriend(false); dialog([[name, C.friend.noLine]], bye); }, C.friend.yes, C.friend.no);
}
export function jonDown(sc, sl) {           // you won
  if (!sc.jonFight) return; const C = G.D.jon, S = G.S, dd = sl.cfg.dboss; if (dd.story) return storyDown(sc, sl); if (dd.riftId) return riftDown(sc, sl); if (dd.duelId) return duelDown(sc, sl, dd); stopFight(sc); sc.cameras.main.flash(250, 255, 255, 255); G.addXp('melee', C.def.xp);
  busy = true; const had = G.S.magic.known.includes(C.teach?.spell), gold = G.jonOutcome(true), taught = !!C.teach && !had && G.S.magic.known.includes(C.teach.spell);
  dialog(lines(taught ? [...C.win, C.teach.lines] : C.win, C.name), () => { toast(`+${gold} gold`, 'gold big'); if (taught) toast(C.teach.toast); refreshHud(); after(sc, sl.s, true); });
}
export function jonLost(sc) {               // you were knocked out: no penalty, he just encourages you
  const C = G.D.jon, S = G.S, dd = sc.jonFight?.cfg.dboss; if (dd?.story) return storyLost(sc); if (dd?.riftId) return riftLost(sc, dd); if (dd?.duelId) return duelLost(sc, dd); const sl = stopFight(sc); if (!sl) return; S.hp = S.maxHp; refreshHud(); G.jonOutcome(false); busy = true;
  dialog(lines(C.loss, C.name), () => after(sc, sl.s, false));
}
export function jonEnd(sc, why) {           // you ran off: it is not counted
  const C = G.D.jon, dd = sc.jonFight?.cfg.dboss, sl = stopFight(sc); if (!sl) return; busy = false; if (dd?.story) return storyEnd(sc, sl); if (dd?.riftId) return riftEnd(sc, dd); if (dd?.duelId) { duelEnd(sc, sl); toast(G.D.jon.duels[dd.duelId].flee, 'good'); return; } sl.s.destroy(); G.S.jon.nextDay = G.S.time.day;
  toast(C.flee[0][0], 'good');
}

// ---- wand duels at the Spark Wands Hall (v0.23.5): the same boss rules, no stakes beyond a little gold ----
export function duelTalk(sc, n) {           // returns true when it took over the conversation
  const key = Object.keys(G.D.jon?.duels || {}).find(k => G.D.jon.duels[k].npc === n.id), C = G.D.jon?.duels?.[key]; if (!C || !G.duelReady(key) || busy || sc.jonFight || sc.sailing || G.inDungeon()) return false;
  if (near(sc, 260)) { dialog([[n.name, C.busy]]); return true; }
  ask(n.name, C.ask, () => dialog(lines(C.start, n.name), () => {
    const from = spot(G.S.pos, 2) || { x: G.S.pos.x + 60, y: G.S.pos.y }, def = C.def;
    n.s.setVisible(false); sc.duelNpc = n;
    const s = sc.add.image(from.x, from.y, bossTex(sc, def.art)).setOrigin(0.5, def.art === 'jon_saphir' ? 0.88 : 0.92).setDisplaySize(...bossDisplaySize(sc, def)).setDepth(from.y);
    startFight(sc, s, def);
  }), () => {}, C.yes, C.no);
  return true;
}
function duelEnd(sc, sl) { sl.s.destroy(); if (sc.duelNpc) { sc.duelNpc.s.setVisible(true); sc.duelNpc = null; } }
function duelDown(sc, sl, def) {
  const C = G.D.jon.duels[def.duelId], S = G.S, first = !(S.jon.duels[def.duelId]?.wins); stopFight(sc); sc.cameras.main.flash(250, 255, 255, 255); G.addXp('melee', def.xp);
  const gold = G.duelOutcome(def.duelId, true); busy = true;
  dialog(lines(first ? C.winFirst : C.win, C.name), () => { toast(`+${gold} gold`, 'gold big'); if (C.teaParty && first) toast(`The Roll of Seven: ${C.name} signs`, 'good'); refreshHud(); duelEnd(sc, sl); busy = false; });
}
function duelLost(sc, def) {
  const C = G.D.jon.duels[def.duelId], S = G.S, sl = stopFight(sc); if (!sl) return; S.hp = S.maxHp; refreshHud(); G.duelOutcome(def.duelId, false); busy = true;
  dialog(lines(C.loss, C.name), () => { duelEnd(sc, sl); busy = false; });
}

// v0.36.8 After the Bakunawa falls, Jon Saphir steps out of the roots: praise, a random unique super weapon, then yes, no or maybe.
export function jonAfterBoss(sc) {
  const S = G.S, K = G.D.jon?.k6, C = G.D.jon; if (!K || S.flags.jonK6 || busy) return;
  const def = C.def, from = spot(S.pos, 6) || spot(S.pos, 4) || spot(S.pos, 3) || { x: S.pos.x + 3 * T, y: S.pos.y }, to = spot(S.pos, 2) || { x: S.pos.x + 40, y: S.pos.y };
  busy = true;
  const s = sc.add.image(from.x, from.y, bossTex(sc, def.art)).setOrigin(0.5, 0.88).setDisplaySize(...bossDisplaySize(sc, def)).setDepth(from.y).setAlpha(0);
  const name = K.name, finish = (sayLines, toastMsg, beside) => dialog(lines(sayLines, name), () => { if (toastMsg) toast(toastMsg, 'good big'); if (beside) sc.float(s.x, s.y - 90, beside, '#ffe9a0'); refreshHud(); sc.updateQuestNpcs?.(); sc.tweens.add({ targets: s, alpha: 0, duration: 1200, delay: beside ? 1400 : 0, onComplete: () => s.destroy() }); busy = false; });
  const team = () => dialog(lines(K.kit || [], name), () => choose(name, K.ask, K.options, id => { const r = G.jonK6Team(id); if (r === 'yes') finish(K.yes, K.toastYes, K.yesBeside); else if (r === 'yesFull') finish(K.yesFull); else if (r === 'maybe') finish(K.maybe, K.toastMaybe); else finish(K.no); }));
  const gift = () => { const g = G.jonK6Gift(); dialog(lines(g.weapon ? K.gift : K.giftNone, name), () => { toast(g.weapon ? `Jon gives you the ${g.weapon.name}` : `+${g.gold} gold`, 'gold big'); refreshHud(); const show = g.weapon && K.giftShow ? [['', K.giftShow.replace('{weapon}', g.weapon.name).replace('{family}', g.weapon.family).replace('{buff}', g.weapon.buff || 'something odd')]] : []; dialog(show.length ? show : lines(['Take care of it.'], name), team); }); };
  const reply = () => K.replies ? choose(name, K.replyAsk, K.replies, id => dialog(lines(K.replies.find(r => r.id === id).say, name), gift)) : gift();
  sc.tweens.add({ targets: s, alpha: 1, duration: 500 });
  sc.tweens.add({ targets: s, x: to.x, y: to.y, duration: 1500, onUpdate: () => { s.setDepth(s.y); s.setFlipX(s.x > S.pos.x); }, onComplete: () => dialog(lines(K.praise, name), reply) });
}
