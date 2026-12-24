// v0.38.21 The Ring of Summon (Kora's ring): an elemental familiar that follows you like a dog and zaps nearby foes. Fire burns, electric stuns now and then,
// ice slows. Switch it on or off, and choose the element, in Menu > People > Rings. State: S.rings.elemental { on, kind }; numbers in data/ringperks.json.
import * as G from './state.js';
const COL = { fire: [0xff8a30, 0xffd36a], electric: [0xffe46a, 0xffffff], ice: [0x7fd0ff, 0xe8f8ff] };
export function updateElemental(sc, time) {
  const S = G.S, E = S.rings?.elemental, on = !!E?.on && G.hasPerk('elemental') && !sc.sailing && !G.underwater() && !G.inHome();
  if (!on) { if (sc.elemS) { sc.elemS.destroy(); sc.elemC.destroy(); sc.elemS = sc.elemC = null; } return; }
  const [c1, c2] = COL[E.kind] || COL.fire;
  if (!sc.elemS) { sc.elemS = sc.add.circle(S.pos.x - 24, S.pos.y - 8, 7, c1, 0.92).setStrokeStyle(2, c2); sc.elemC = sc.add.circle(S.pos.x - 24, S.pos.y - 8, 3, c2, 1); sc.elemKind = E.kind; }
  if (sc.elemKind !== E.kind) { sc.elemS.setFillStyle(c1, 0.92).setStrokeStyle(2, c2); sc.elemC.setFillStyle(c2, 1); sc.elemKind = E.kind; }
  const P = G.RP().elemental, dt = Math.min(0.05, (time - (sc.elemT || time)) / 1000); sc.elemT = time;
  let tgt = null, bd = P.range;
  for (const sl of sc.slimes) { if (sl.hp <= 0 || (sl.cfg.neutral && !sl.provoked)) continue; const d = Math.hypot(sl.x - S.pos.x, sl.y - S.pos.y); if (d < bd) { bd = d; tgt = sl; } }
  const tx = tgt ? tgt.x - 18 : S.pos.x - 24 + Math.cos(time / 700) * 6, ty = tgt ? tgt.y - 20 : S.pos.y - 22 + Math.sin(time / 380) * 5, dx = tx - sc.elemS.x, dy = ty - sc.elemS.y, d = Math.hypot(dx, dy);
  if (d > 380) { sc.elemS.setPosition(S.pos.x - 24, S.pos.y - 22); } else if (d > 3) { const m = Math.min(d, Math.min(P.speed, d * 7) * dt); sc.elemS.x += dx / d * m; sc.elemS.y += dy / d * m; }
  sc.elemC.setPosition(sc.elemS.x, sc.elemS.y).setDepth(S.pos.y + 3); sc.elemS.setDepth(S.pos.y + 2.9).setScale(1 + Math.sin(time / 200) * 0.08);
  if (tgt && d < 40 && time > (sc.elemHit || 0)) {
    sc.elemHit = time + P.everyMs; tgt.by = null; const k = E.kind, dmg = P[k]?.damage || 2;
    sc.hurtSlime(tgt, dmg); sc.float(tgt.x, tgt.y - 44, k === 'fire' ? '🔥' : k === 'ice' ? '❄' : '⚡', '#ffe9a0');
    if (tgt.hp > 0) {
      if (k === 'fire') { tgt.shock = tgt.shock || { n: 3, dmg: P.fire.burn, every: 700, next: sc.time.now + 500 }; }
      else if (k === 'electric' && Math.random() < P.electric.stunChance) { tgt.stunUntil = sc.time.now + P.electric.stunMs; sc.float(tgt.x, tgt.y - 56, 'stunned', '#fff3a0'); }
      else if (k === 'ice') { tgt.slowUntil = sc.time.now + P.ice.slowMs; }
    }
  }
}
