// Urulok's visual effects (v0.36.13). Pure presentation: sparks, scale glints, smoke, flames, fireballs and magma tiles.
// Attacks start at the right part of his body (mouth, eye, wings); numbers live in data/bosses.json (urulok.fx).
import * as G from './state.js';
import { calm } from './calm.js';

const ADD = () => Phaser.BlendModes.ADD;
const T = 32, MZ = 2;   // magma tiles are 2x2 floor tiles so they read at fight zoom

// v0.36.17: the pose a phase uses (art/urulok_<pose>.webp, data/bosses.json urulok.poses). 'base' is the original art.
export function poseKey(def, st, time, ph) {
  const cast = { mirage: 'guard', napalm: 'magma', gust: 'wing', gaze: 'guard', smoke: 'smoke', claw: 'claw', tail: 'tail' };
  if (ph === 'rear') return 'roar';
  if (ph === 'exhale') return 'breath';
  if (ph === 'stunned' || ph === 'recover') return 'smoke';
  if (ph === 'cast') return st.cur === 'dive' ? (time - st.phaseAt < 500 ? 'crouch' : 'wing') : cast[st.cur] || 'base';
  return st.enraged ? 'guard' : 'base';
}
export function poseData(def, key) {
  const b = { size: def.size, eye: def.eye, mouth: def.mouth, patch: def.patch, chest: def.chest, wings: def.wings, nostril: def.nostril };
  return key === 'base' || !def.poses?.[key] ? b : { ...b, chest: null, nostril: null, wings: null, ...def.poses[key] };
}
// body points in world space (for the current pose), flipped with him; set every tick
export function bodyPoints(sl, def, kx, ky, pose) {
  const flip = sl.s.flipX ? -1 : 1, pw = pose.size[0], ph = pose.size[1];
  const at = (f) => [sl.x + (f[0] - 0.5) * pw * kx * flip, sl.y - (sl.lift || 0) - 0.92 * ph * ky + f[1] * ph * ky];
  sl.pt = { at, mouth: at(pose.mouth), eye: at(pose.eye), nostril: at(pose.nostril || pose.mouth), chest: at(pose.chest || pose.patch), wings: (pose.wings || def.wings || []).map(at), flip };
  return sl.pt;
}

function live(sc) { return (sc.fxN = sc.fxN || 0); }
// one short-lived particle; capped so a long fight never piles up objects
export function puff(sc, x, y, o) {
  if (live(sc) > (calm() ? 70 : 170)) return null;
  sc.fxN++;
  const c = sc.add.circle(x, y, o.r || 4, o.col || 0xff8a2a, o.a == null ? 0.8 : o.a).setDepth(o.depth || 7002);
  if (o.add !== false) c.setBlendMode(ADD());
  sc.tweens.add({ targets: c, x: x + (o.vx || 0), y: y + (o.vy || 0), scale: o.grow == null ? 0.2 : o.grow, alpha: 0, duration: o.ms || 700, ease: o.ease || 'Sine.easeOut', onComplete: () => { c.destroy(); sc.fxN--; } });
  return c;
}

// ---- always on: rising embers, scale glints on the chest, smoke from the nostrils ----
export function ambient(sc, sl, def, st, time, dt, ph) {
  const fx = def.fx || {}, pt = sl.pt, rage = st.enraged ? 1.8 : 1, quiet = ph === 'stunned' ? 0.3 : 1;
  if (!pt || calm()) return;   // v0.36.21: calm motion skips the always-on embers, glints and nostril smoke
  // embers drift up off his back and wings
  if (Math.random() < dt * (fx.emberRate || 7) * rage * quiet) {
    const w = pt.wings.length ? pt.wings[Math.floor(Math.random() * pt.wings.length)] : pt.chest, ex = w[0] + (Math.random() - 0.5) * 120, ey = w[1] + Math.random() * 60;
    puff(sc, ex, ey, { r: 1.6 + Math.random() * 1.6, col: Math.random() < 0.5 ? 0xffb347 : 0xff6a1a, vx: (Math.random() - 0.3) * 40, vy: -50 - Math.random() * 60, ms: 1100 + Math.random() * 700, grow: 0.3 });
  }
  // the chest scales catch the light: bright diamonds that bloom and fade, one after another
  if (time > (sl.glintAt || 0)) {
    sl.glintAt = time + (fx.glintMs || 420) * (0.5 + Math.random()) * (ph === 'rear' ? 0.4 : 1);
    const ch = def.chest || [0.64, 0.5, 0.08, 0.1], g = pt.at([ch[0] + (Math.random() - 0.5) * 2 * ch[2], ch[1] + (Math.random() - 0.5) * 2 * ch[3]]);
    const star = sc.add.star(g[0], g[1], 4, 1.8, 10, 0xfff1b0, 0.95).setBlendMode(ADD()).setDepth(7003).setScale(0.2).setAngle(Math.random() * 40);
    sc.tweens.add({ targets: star, scale: 1.1, alpha: 0, angle: star.angle + 35, duration: 480, onComplete: () => star.destroy() });
  }
  // a thin curl of smoke from the nostrils (more when he is angry or about to breathe)
  if (Math.random() < dt * (ph === 'cast' || ph === 'rear' ? 9 : 2.2) * rage) {
    puff(sc, pt.nostril[0], pt.nostril[1], { r: 4, col: 0x6b625c, a: 0.5, add: false, vx: pt.flip * (10 + Math.random() * 20), vy: -34 - Math.random() * 24, ms: 1300, grow: 3.2, depth: 7002 });
  }
}

// ---- flames ----
// a flickering flame (outer red-orange, inner gold) with a glow; returns a kill() that fades it out
export function flame(sc, x, y, size, depth) {
  const parts = [], mk = (w, h, col, a, dy) => { const e = sc.add.ellipse(x, y - dy, w, h, col, a).setBlendMode(ADD()).setDepth(depth || 6001); parts.push(e); return e; };
  const glow = mk(size * 2.6, size * 1.2, 0xff5a1a, 0.18, 0), out = mk(size * 0.9, size * 1.7, 0xff5a1a, 0.75, size * 0.7), inn = mk(size * 0.5, size * 1.1, 0xffd56a, 0.85, size * 0.45);
  const tw = [out, inn].map((e, i) => sc.tweens.add({ targets: e, scaleY: 0.7 + 0.5 * (i ? 0.6 : 1), scaleX: 0.85 + 0.3 * Math.random(), duration: 130 + Math.random() * 120, yoyo: true, repeat: -1 }));
  tw.push(sc.tweens.add({ targets: glow, alpha: 0.32, duration: 400, yoyo: true, repeat: -1 }));
  return () => { tw.forEach(t => t.remove()); sc.tweens.add({ targets: parts, alpha: 0, duration: 350, onComplete: () => parts.forEach(p => p.destroy()) }); };
}

// a stream of fire from the mouth along (ux,uy): dozens of fireballs spreading out, for the cone breath
export function flameJet(sc, from, ux, uy, range, ms) {
  const n = 46, ang = Math.atan2(uy, ux);
  for (let i = 0; i < n; i++) {
    sc.time.delayedCall(i * (ms / n) * 0.5, () => {
      const a = ang + (Math.random() - 0.5) * 0.9, d = range * (0.55 + Math.random() * 0.5), s = 8 + Math.random() * 9;
      puff(sc, from[0], from[1], { r: s, col: Math.random() < 0.35 ? 0xffe28a : Math.random() < 0.6 ? 0xff8a2a : 0xff4a14, a: 0.9, vx: Math.cos(a) * d, vy: Math.sin(a) * d, ms: 520 + Math.random() * 300, grow: 1.9, ease: 'Quad.easeOut' });
    });
  }
}

// a fireball spat from the mouth that lands at (tx,ty)
export function spit(sc, from, tx, ty, ms, then) {
  const b = sc.add.circle(from[0], from[1], 9, 0xffb347, 0.95).setBlendMode(ADD()).setDepth(7004), core = sc.add.circle(from[0], from[1], 4, 0xfff3c0, 1).setBlendMode(ADD()).setDepth(7005);
  const dist = Math.hypot(tx - from[0], ty - from[1]);
  sc.tweens.addCounter({ from: 0, to: 1, duration: ms, ease: 'Quad.easeIn', onUpdate: (t) => {
    const k = t.getValue(), x = from[0] + (tx - from[0]) * k, y = from[1] + (ty - from[1]) * k - Math.sin(k * Math.PI) * Math.min(60, dist * 0.25);
    b.setPosition(x, y); core.setPosition(x, y);
    if (Math.random() < 0.7) puff(sc, x, y, { r: 4, col: 0xff6a1a, vy: 8, ms: 320, grow: 0.1 });
  }, onComplete: () => { b.destroy(); core.destroy(); then && then(); } });
}

// ---- wing gust: rings and streaks leave from each wing ----
export function wingGust(sc, sl, radius) {
  const pts = sl.pt?.wings?.length ? sl.pt.wings : [[sl.x, sl.y - sl.h * 0.6]];
  pts.forEach((w, i) => sc.time.delayedCall(i * 160, () => {
    const c = sc.add.circle(w[0], w[1], 10, 0xcfe8ff, 0.18).setStrokeStyle(2, 0xe8f4ff).setDepth(7000);
    sc.tweens.add({ targets: c, radius: radius * 0.8, alpha: 0, duration: 700, onComplete: () => c.destroy() });
    for (let k = 0; k < 7; k++) { const a = Math.random() * Math.PI * 2; puff(sc, w[0], w[1], { r: 2, col: 0xdff0ff, vx: Math.cos(a) * radius * 0.7, vy: Math.sin(a) * radius * 0.5, ms: 600, grow: 0.5 }); }
  }));
}

// ---- gaze: two thin red beams from the eye to you ----
export function gazeBeam(sc, sl, tx, ty, ms) {
  const e = sl.pt?.eye || [sl.x, sl.y - sl.h * 0.7], g = sc.add.graphics().setDepth(7003).setBlendMode(ADD()), t0 = sc.time.now;
  const ev = sc.time.addEvent({ delay: 30, loop: true, callback: () => {
    const k = (sc.time.now - t0) / ms; if (k >= 1 || !sl.s.active) { ev.remove(); g.destroy(); return; }
    g.clear(); g.lineStyle(1 + 4 * k, 0xff3030, 0.25 + 0.55 * k); g.lineBetween(e[0], e[1], tx, ty - 10);
    g.lineStyle(1, 0xffd0d0, 0.5 * k); g.lineBetween(e[0], e[1], tx, ty - 10);
  } });
}

// ---- dive: he lifts off (sl.lift), a dark shadow grows where he will land, dust on impact ----
export function diveShadow(sc, tx, ty, radius, ms) {
  const sh = sc.add.ellipse(tx, ty + 6, radius * 0.4, radius * 0.22, 0x000000, 0.1).setDepth(5000);
  sc.tweens.add({ targets: sh, scaleX: 5, scaleY: 5, alpha: 0.5, duration: ms, ease: 'Quad.easeIn', onComplete: () => sc.tweens.add({ targets: sh, alpha: 0, duration: 400, onComplete: () => sh.destroy() }) });
}
export function dust(sc, x, y, radius) {
  for (let k = 0; k < 18; k++) { const a = Math.random() * Math.PI * 2; puff(sc, x, y, { r: 7, col: 0xb8a98f, a: 0.55, add: false, vx: Math.cos(a) * radius, vy: Math.sin(a) * radius * 0.5, ms: 800, grow: 2.4, depth: 6500 }); }
}

// ---- smoke: dark clouds pour from the mouth and nostrils and roll outward ----
export function smokeBurst(sc, sl, ms) {
  const m = sl.pt?.mouth || [sl.x, sl.y - sl.h * 0.6];
  for (let k = 0; k < 28; k++) sc.time.delayedCall(k * (ms / 28), () => {
    const a = (Math.random() - 0.5) * Math.PI * 1.4 + (sl.pt?.flip < 0 ? Math.PI : 0);
    puff(sc, m[0], m[1], { r: 10, col: 0x2a2523, a: 0.7, add: false, vx: Math.cos(a) * (120 + Math.random() * 200), vy: Math.sin(a) * 90 - 20, ms: 2200, grow: 4, depth: 6950 });
  });
}

// ---- magma tiles: cracks glow, erupt, linger as lava, then cool. Data: urulok.fx ----
export function magmaTick(sc, sl, def, st, time, arena) {
  const fx = def.fx; if (!fx || sl.hp <= 0) return;
  const M = (sc.magma = sc.magma || { next: time + 2500, tiles: [] });
  if (time >= M.next && M.tiles.length < 9) {
    M.next = time + (st.enraged ? fx.magmaEnragedMs : fx.magmaEveryMs);
    const S = G.S;
    for (let i = 0; i < fx.magmaTiles; i++) {
      // the first tile always cracks near you, the rest anywhere in the arena
      const px = i === 0 ? S.pos.x + (Math.random() - 0.5) * 120 : arena[0] + 40 + Math.random() * (arena[2] - arena[0] - 80);
      const py = i === 0 ? S.pos.y + (Math.random() - 0.5) * 100 : arena[1] + 40 + Math.random() * (arena[3] - arena[1] - 80);
      const Q = T * MZ, tx = Math.floor(Math.min(arena[2] - Q, Math.max(arena[0], px)) / Q) * Q, ty = Math.floor(Math.min(arena[3] - Q, Math.max(arena[1], py)) / Q) * Q;
      if (M.tiles.some(t => t.x === tx && t.y === ty)) continue;
      makeMagma(sc, M, sl, fx, tx, ty);
    }
  }
}
function makeMagma(sc, M, sl, fx, tx, ty) {
  const Q = T * MZ, cx = tx + Q / 2, cy = ty + Q / 2, S = G.S;
  const base = sc.add.rectangle(cx, cy, Q - 2, Q - 2, 0x2a0f08, 0.7).setStrokeStyle(2, 0xff5a1a).setDepth(5200);
  const crack = sc.add.graphics().setDepth(5201).setBlendMode(ADD());
  const t = { x: tx, y: ty, base, crack, state: 'crack', objs: [base, crack], stops: [] };
  M.tiles.push(t);
  const t0 = sc.time.now;
  const pulse = sc.time.addEvent({ delay: 60, loop: true, callback: () => {
    if (t.state !== 'crack') return; const k = Math.min(1, (sc.time.now - t0) / fx.magmaWarnMs);
    crack.clear(); crack.lineStyle(2, 0xff7a2a, 0.3 + 0.6 * k * (0.6 + 0.4 * Math.sin(sc.time.now / 50)));
    crack.lineBetween(tx + 6, ty + 10, cx, cy - 3); crack.lineBetween(cx, cy - 3, tx + Q - 8, ty + 14); crack.lineBetween(cx, cy - 3, cx - 5, ty + Q - 6); crack.lineBetween(cx, cy - 3, tx + Q - 5, ty + Q - 10);
  } });
  t.stops.push(() => pulse.remove());
  const erupt = sc.time.delayedCall(fx.magmaWarnMs, () => {
    t.state = 'erupt'; crack.clear(); base.setFillStyle(0xff5a1a, 0.9).setStrokeStyle(2, 0xffe28a);
    sc.cameras.main.shake(120, 0.004);
    for (let k = 0; k < 10; k++) puff(sc, cx, cy, { r: 3 + Math.random() * 3, col: Math.random() < 0.4 ? 0xffe28a : 0xff7a1e, vx: (Math.random() - 0.5) * 70, vy: -50 - Math.random() * 70, ms: 700, grow: 0.4 });
    const kills = [flame(sc, cx - 12, cy + 8, 26, 5300), flame(sc, cx + 14, cy + 6, 22, 5300), flame(sc, cx, cy - 4, 32, 5300)]; kills.forEach(k => t.stops.push(k));
    if (Math.hypot(S.pos.x - cx, S.pos.y - 10 - cy) < Q * 0.62) sc.hitPlayer(sl, { damage: fx.magmaDmg, cause: 'boss' });
    t.state = 'magma';
    const burn = sc.time.addEvent({ delay: 500, loop: true, callback: () => { if (Math.hypot(S.pos.x - cx, S.pos.y - 10 - cy) < Q * 0.56) sc.hitPlayer(sl, { damage: fx.magmaTickDmg, cause: 'boss' }); if (Math.random() < 0.5) puff(sc, cx + (Math.random() - 0.5) * 16, cy, { r: 2, col: 0xff9a3a, vy: -34, ms: 600 }); } });
    t.stops.push(() => burn.remove());
    sc.time.delayedCall(fx.magmaLingerMs, () => { t.state = 'cool'; t.stops.forEach(f => f()); sc.tweens.add({ targets: base, fillAlpha: 0, alpha: 0, duration: 700, onComplete: () => { base.destroy(); crack.destroy(); M.tiles.splice(M.tiles.indexOf(t), 1); } }); });
  });
  t.stops.push(() => erupt.remove());
}
// stop everything (he is gone, defeated, or you ran away)
export function clearFx(sc) {
  for (const cl of [...(sc.clones || [])]) { const i = sc.slimes.indexOf(cl); if (i >= 0) sc.slimes.splice(i, 1); cl.fake?.destroy(); sc.tweens.killTweensOf(cl.s); cl.s.destroy(); } sc.clones = [];
  const M = sc.magma; if (!M) return;
  for (const t of M.tiles) { t.stops.forEach(f => f()); t.objs.forEach(o => o.destroy()); }
  sc.magma = null;
}

// victory: a fountain of gold coins and glints over where he fell
export function victoryBurst(sc, x, y, n) {
  if (calm()) n = Math.ceil(n / 3);
  for (let i = 0; i < n; i++) sc.time.delayedCall(i * 40, () => {
    const a = -Math.PI / 2 + (Math.random() - 0.5) * 1.6, v = 90 + Math.random() * 170;
    puff(sc, x + (Math.random() - 0.5) * 80, y, { r: 3 + Math.random() * 3, col: Math.random() < 0.3 ? 0xfff3c0 : 0xffc83a, a: 1, vx: Math.cos(a) * v * 0.6, vy: Math.sin(a) * v + 90, ms: 1300 + Math.random() * 600, grow: 0.9, ease: 'Quad.easeOut' });
  });
}

// ---- close attacks (v0.36.17) ----
// claw strike: a fan in front of him fills in, then three gold slashes land
export function clawFan(sc, sl, a, then) {
  const ox = sl.x + a.ux * 40, oy = sl.y - 40, ang = Math.atan2(a.uy, a.ux), r = a.range, h = a.arc / 2;
  const fan = sc.add.triangle(ox, oy, 0, 0, r * Math.cos(ang - h), r * Math.sin(ang - h), r * Math.cos(ang + h), r * Math.sin(ang + h), 0xff5a1a, 0.12).setOrigin(0, 0).setStrokeStyle(2, 0xffd36a).setDepth(7000);
  sc.tweens.add({ targets: fan, fillAlpha: 0.5, duration: a.warn, onComplete: () => {
    fan.destroy();
    for (let i = -1; i <= 1; i++) { const g = sc.add.graphics().setDepth(7003).setBlendMode(ADD()); g.lineStyle(5, 0xffd36a, 0.95); const aa = ang + i * 0.28; g.lineBetween(ox + Math.cos(aa) * 20, oy + Math.sin(aa) * 20, ox + Math.cos(aa) * r, oy + Math.sin(aa) * r); sc.tweens.add({ targets: g, alpha: 0, duration: 260, onComplete: () => g.destroy() }); }
    for (let k = 0; k < 10; k++) puff(sc, ox + Math.cos(ang) * r * 0.7, oy + Math.sin(ang) * r * 0.7, { r: 3, col: 0xffb347, vx: (Math.random() - 0.5) * 90, vy: (Math.random() - 0.5) * 60, ms: 420 });
    then && then(ang, h);
  } });
}
// tail sweep: a ring of fire marks his reach, then the tail lashes round it
export function tailSweep(sc, sl, a, then) {
  const ring = sc.add.circle(sl.x, sl.y - 10, 10, 0xff5a1a, 0.1).setStrokeStyle(2, 0xffd36a).setDepth(7000);
  sc.tweens.add({ targets: ring, radius: a.radius, fillAlpha: 0.32, duration: a.warn, onComplete: () => {
    ring.destroy();
    const g = sc.add.graphics().setDepth(7003).setBlendMode(ADD()), t0 = sc.time.now;
    const ev = sc.time.addEvent({ delay: 20, loop: true, callback: () => {
      const k = (sc.time.now - t0) / 280; if (k >= 1) { ev.remove(); g.destroy(); return; }
      g.clear(); g.lineStyle(6, 0xffe28a, 1 - k); g.beginPath(); g.arc(sl.x, sl.y - 10, a.radius * 0.92, k * Math.PI * 2 - 1.0, k * Math.PI * 2); g.strokePath();
    } });
    dust(sc, sl.x, sl.y, a.radius);
    then && then();
  } });
}

// ---- heat mirage (v0.36.18): phantom copies that mimic him. Real targets for your aim; a shot at one pops it. ----
const hazeUp = (sc, x, y, w) => puff(sc, x + (Math.random() - 0.5) * w, y, { r: 7, col: 0xffd9a0, a: 0.13, vx: (Math.random() - 0.5) * 16, vy: -50 - Math.random() * 40, ms: 1500, grow: 2.2, depth: 6400 });
export function mirageSpawn(sc, boss, def, arena) {
  const M = def.drake.mirage; if (!M || sc.clones?.length) return;
  sc.clones = []; const S = G.S, now = sc.time.now;
  for (let i = 0; i < M.clones; i++) {
    let x = boss.x, y = boss.y;
    for (let t = 0; t < 14; t++) {   // somewhere inside the arena, away from him and from you
      const cx = arena[0] + 70 + Math.random() * (arena[2] - arena[0] - 140), cy = arena[1] + 90 + Math.random() * (arena[3] - arena[1] - 140);
      if (Math.hypot(cx - boss.x, cy - boss.y) >= M.minFromBoss && Math.hypot(cx - S.pos.x, cy - S.pos.y) >= M.minFromPlayer) { x = cx; y = cy; break; }
    }
    const s = sc.add.image(x, y, boss.s.texture.key).setOrigin(0.5, 0.92).setFlipX(boss.s.flipX).setDisplaySize(boss.s.displayWidth, boss.s.displayHeight).setTint(0xffd0a0).setAlpha(0).setDepth(y);
    sc.tweens.add({ targets: s, alpha: 0.5, duration: 500 });
    const cl = { kind: 'urulok_mirage', cfg: { name: 'Mirage', tier: 'illusion', hp: 1, damage: 0, speed: 0, big: true, dboss: { mirage: true, name: 'Mirage' } }, sp: { dboss: true, rect: [0, 0, 0, 0] }, x, y, s, hp: 1, hitAt: 0, dir: 0, turn: 0, stunUntil: 0, tint: 0, base: 1, noted: true, w: boss.w, h: boss.h, bornAt: now, off: { dx: x - boss.x, dy: y - boss.y }, ph: Math.random() * 6 };
    sc.slimes.push(cl); sc.clones.push(cl);
    for (let k = 0; k < 8; k++) hazeUp(sc, x, y, 80);
  }
}
const dropClone = (sc, cl) => { const i = sc.slimes.indexOf(cl); if (i >= 0) sc.slimes.splice(i, 1); const j = sc.clones?.indexOf(cl); if (j >= 0) sc.clones.splice(j, 1); cl.fake?.destroy(); sc.tweens.killTweensOf(cl.s); cl.hp = 0; };
export function popClone(sc, cl) {
  sc.float(cl.x, cl.y - cl.s.displayHeight, 'a mirage! (wasted shot)', '#ffd0a0');
  for (let k = 0; k < 16; k++) puff(sc, cl.x + (Math.random() - 0.5) * 60, cl.y - Math.random() * 120, { r: 8, col: 0x5a5048, a: 0.5, add: false, vx: (Math.random() - 0.5) * 60, vy: -30 - Math.random() * 40, ms: 900, grow: 2.6, depth: 6900 });
  const s = cl.s; dropClone(sc, cl); sc.tweens.add({ targets: s, alpha: 0, duration: 160, onComplete: () => s.destroy() });
}
export function mirageTick(sc, cl, time, dt) {
  const D = sc.dun, boss = D?.boss, M = boss?.cfg.dboss.drake?.mirage;
  if (!boss || !M || boss.hp <= 0 || time - cl.bornAt > M.ms) { const s = cl.s; dropClone(sc, cl); sc.tweens.add({ targets: s, alpha: 0, duration: 500, onComplete: () => s.destroy() }); return; }
  const k = Math.min(1, dt * 2.2);   // drifts after him, a little behind, so it reads as an echo
  cl.x += (boss.x + cl.off.dx - cl.x) * k; cl.y += (boss.y + cl.off.dy - cl.y) * k;
  if (cl.s.texture.key !== boss.s.texture.key && sc.textures.exists(boss.s.texture.key)) cl.s.setTexture(boss.s.texture.key);
  cl.s.setFlipX(boss.s.flipX).setDisplaySize(boss.s.displayWidth, boss.s.displayHeight).setPosition(cl.x + 2.5 * Math.sin(time / 70 + cl.ph), cl.y).setDepth(cl.y);
  if (!cl.s.scene.tweens.isTweening(cl.s)) cl.s.setAlpha(0.38 + 0.14 * Math.sin(time / 120 + cl.ph));
  if (Math.random() < dt * 9) hazeUp(sc, cl.x, cl.y, 120);
  // in the rear window their chest patch flickers pale; only the real one burns solid gold
  const rear = boss.bst?.phase === 'rear', c = boss.pt?.chest;
  if (rear && c) { cl.fake ||= sc.add.ellipse(0, 0, 40, 46, 0xdff4ff, 0.4).setBlendMode(Phaser.BlendModes.ADD).setDepth(7001); cl.fake.setPosition(cl.x + (c[0] - boss.x), cl.y + (c[1] - boss.y)).setAlpha(0.18 + 0.3 * Math.abs(Math.sin(time / 55 + cl.ph))); }
  else if (cl.fake) { cl.fake.destroy(); cl.fake = null; }
}
// the real one casts a shadow; the mirages never do
export function realShadow(sc, sl, w) {
  sl.shadow ||= sc.add.ellipse(0, 0, w * 0.7, 30, 0x000000, 0.34).setDepth(1);
  sl.shadow.setPosition(sl.x, sl.y + 3).setDepth(Math.max(0, sl.y - 3));
}
