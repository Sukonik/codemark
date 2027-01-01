// v0.47.10 City walls and gates (DRAFT). Data: data/citywalls.json (built by tools/build_city_walls.py).
// The wall itself is stone tiles in the map, so collisions, routes and tests already see it. This module dresses it:
// colored wall faces with battlements, taller gate towers, arches, and gates that rise when you come near and drop when you leave.
// style "stone" is the city wall; style "wood" is a palisade, ready for the later wooden forts. Concept only (a ring wall with gates); all art is drawn here in code.
const T = 32;
function tex(scene, key, w, h, draw) {
  if (scene.textures.exists(key)) return key;
  const c = scene.textures.createCanvas(key, w, h), ctx = c.getContext(); draw(ctx); c.refresh(); return key;
}
const shade = (hex, k) => { const n = parseInt(hex.slice(1), 16), f = v => Math.max(0, Math.min(255, Math.round(v * k))); return '#' + [n >> 16 & 255, n >> 8 & 255, n & 255].map(v => f(v).toString(16).padStart(2, '0')).join(''); };
function wallArt(ctx, C, tall) {
  const H = tall ? 64 : 48, face = 30, top = H - face;
  if (C.style === 'wood') {   // palisade: pointed logs
    for (let i = 0; i < 4; i++) { const x = i * 8; ctx.fillStyle = i % 2 ? shade(C.color, .92) : C.color; ctx.fillRect(x, 10, 8, H - 10); ctx.beginPath(); ctx.moveTo(x, 10); ctx.lineTo(x + 4, 0); ctx.lineTo(x + 8, 10); ctx.closePath(); ctx.fill(); ctx.fillStyle = C.shade; ctx.fillRect(x + 7, 10, 1, H - 10); }
    ctx.fillStyle = C.trim; ctx.fillRect(0, H - 14, T, 3); return;
  }
  ctx.fillStyle = C.shade; ctx.fillRect(0, top, T, face);                                   // face
  ctx.fillStyle = C.color; ctx.fillRect(0, top - 6, T, 10);                                 // walkway lip
  for (let x = 0; x < T; x += 11) { ctx.fillStyle = C.cap; ctx.fillRect(x, top - 14, 7, 9); ctx.fillStyle = C.color; ctx.fillRect(x, top - 6, 7, 2); }   // battlements
  ctx.fillStyle = shade(C.shade, .8);                                                       // brick lines
  for (let y = top + 6; y < H; y += 8) ctx.fillRect(0, y, T, 1);
  for (let y = top + 6, r = 0; y < H; y += 8, r++) for (let x = (r % 2) * 8; x < T; x += 16) ctx.fillRect(x, y, 1, 8);
  ctx.fillStyle = C.trim; ctx.fillRect(0, top + 2, T, 3);                                   // colored band
  if (tall) { ctx.fillStyle = C.trim; ctx.fillRect(10, 2, 2, 12); ctx.beginPath(); ctx.moveTo(12, 2); ctx.lineTo(24, 6); ctx.lineTo(12, 10); ctx.closePath(); ctx.fill(); }   // a pennant on gate towers
}
function archArt(ctx, C, w) {
  const W = w * T; ctx.fillStyle = C.color; ctx.fillRect(0, 6, W, 16); ctx.fillStyle = C.cap; for (let x = 0; x < W; x += 11) ctx.fillRect(x, 0, 7, 8);
  ctx.fillStyle = C.trim; ctx.fillRect(0, 18, W, 4); ctx.fillStyle = shade(C.shade, .7); ctx.fillRect(0, 22, W, 2);
}
function grilleArt(ctx, C, w, h) {
  const W = w * T; ctx.fillStyle = '#3a3a42'; for (let x = 3; x < W; x += 8) ctx.fillRect(x, 0, 3, h);
  ctx.fillStyle = '#54545e'; for (let y = 6; y < h; y += 12) ctx.fillRect(0, y, W, 3);
  ctx.fillStyle = '#74747e'; for (let x = 3; x < W; x += 8) { ctx.beginPath(); ctx.moveTo(x - 1, h); ctx.lineTo(x + 1.5, h + 6); ctx.lineTo(x + 4, h); ctx.closePath(); ctx.fill(); }
}
export function makeCityWalls(scene, data, oy, cols, solid) {
  const list = data?.cities || [], ctl = { gates: [], tiles: new Set(), open: data?.open || { range: 4, speedMs: 700 } };
  for (const C of list) {
    const kw = 'cw_' + C.id + '_w', kt = 'cw_' + C.id + '_t';
    tex(scene, kw, T, 48, ctx => wallArt(ctx, C, false)); tex(scene, kt, T, 64, ctx => wallArt(ctx, C, true));
    for (const [x, y, tw] of C.tiles) scene.add.image(x * T, y * T + T, tw ? kt : kw).setOrigin(0, 1).setDepth(y * T + T + (tw ? 1 : 0));
    for (const g of C.gates) {
      const w = g.w, horiz = g.dir === 'h', gx = g.x * T, gy = g.y * T, gw = horiz ? w * T : T, gh = horiz ? T : w * T;
      const cells = []; for (let i = 0; i < w; i++) cells.push((g.y + (horiz ? 0 : i) + oy) * cols + g.x + (horiz ? i : 0));
      const ka = 'cw_' + C.id + '_a' + w, kg = 'cw_' + C.id + '_g' + g.dir + w;
      if (horiz) {
        tex(scene, ka, w * T, 24, ctx => archArt(ctx, C, w)); scene.add.image(gx, gy - 2, ka).setOrigin(0, 1).setDepth(gy + T + 2);
        tex(scene, kg, w * T, 30, ctx => grilleArt(ctx, C, w, 30));
      } else tex(scene, kg, T, w * T, ctx => grilleArt(ctx, C, 1, w * T - 6));
      const grille = scene.add.image(gx, horiz ? gy : gy, kg).setOrigin(0, 0).setDepth(horiz ? gy + T + 1 : gy + gh);
      // the drawbridge: the bridge tiles just outside the gate. Raised, it leans against the wall over open water; lowered, it is the bridge you walk on.
      const off = { north: [0, -1], south: [0, 1], west: [-1, 0], east: [1, 0] }[g.side], bset = new Set((C.bridges || []).map(b => b[0] + ',' + b[1])), bcells = [], bt = [];
      for (let i = 0; i < w; i++) { const bx = g.x + (horiz ? i : 0) + off[0], by = g.y + (horiz ? 0 : i) + off[1]; if (bset.has(bx + ',' + by)) { bcells.push((by + oy) * cols + bx); bt.push([bx, by]); } }
      let water = null, deck = null;
      if (bt.length) {
        const bx0 = Math.min(...bt.map(b => b[0])), by0 = Math.min(...bt.map(b => b[1])), bw = horiz ? bt.length : 1, bh = horiz ? 1 : bt.length;
        tex(scene, 'cw_water', T, T, ctx => { ctx.fillStyle = '#2f6aa8'; ctx.fillRect(0, 0, T, T); ctx.fillStyle = '#4a86c4'; for (let y = 6; y < T; y += 10) ctx.fillRect(4 + (y % 20), y, 12, 2); });
        tex(scene, 'cw_deck' + (horiz ? 'h' : 'v') + bt.length, bw * T, bh * T, ctx => { ctx.fillStyle = '#8a6a3a'; ctx.fillRect(0, 0, bw * T, bh * T); ctx.fillStyle = '#6a4e28'; if (horiz) for (let y = 4; y < bh * T; y += 8) ctx.fillRect(0, y, bw * T, 1); else for (let x = 4; x < bw * T; x += 8) ctx.fillRect(x, 0, 1, bh * T); ctx.fillStyle = '#3a2a18'; if (horiz) { ctx.fillRect(0, 0, 3, bh * T); ctx.fillRect(bw * T - 3, 0, 3, bh * T); } else { ctx.fillRect(0, 0, bw * T, 3); ctx.fillRect(0, bh * T - 3, bw * T, 3); } });
        water = scene.add.image(bx0 * T, by0 * T, 'cw_water').setOrigin(0, 0).setDisplaySize(bw * T, bh * T).setDepth(-998800);
        const ox = off[0] > 0 ? bx0 * T : off[0] < 0 ? (bx0 + bw) * T : bx0 * T, oy2 = off[1] > 0 ? by0 * T : off[1] < 0 ? (by0 + bh) * T : by0 * T;   // the wall side edge is the hinge
        deck = scene.add.image(ox, oy2, 'cw_deck' + (horiz ? 'h' : 'v') + bt.length).setOrigin(off[0] > 0 ? 0 : off[0] < 0 ? 1 : 0, off[1] > 0 ? 0 : off[1] < 0 ? 1 : 0).setDepth(by0 * T + bh * T + 3);
        deck.hinge = horiz ? 'y' : 'x';
      }
      const gate = { ...g, cells, grille, bcells, water, deck, hasLever: !!g.lever, holdUntil: 0, isOpen: false, moving: false, cx: gx + gw / 2, cy: gy + gh / 2, toast: false };
      for (const b of bcells) { solid[b] = 1; ctl.tiles.add(b); }
      if (deck) deck.setScale(horiz ? 1 : 0.22, horiz ? 0.22 : 1);
      for (const c of cells) { solid[c] = 1; ctl.tiles.add(c); }
      ctl.gates.push(gate);
    }
  }
  const set = (gate, open, instant) => {
    if (gate.isOpen === open) return; gate.isOpen = open; gate.moving = true;
    scene.tweens.killTweensOf(gate.grille);
    const done = () => { gate.moving = false; };
    const target = open ? 0.06 : 1, dk = gate.deck, hz = gate.dir === 'h', dkTo = open ? 1 : 0.22;
    const setSolid = v => { for (const c of gate.cells) solid[c] = v; for (const b of gate.bcells) solid[b] = v; gate.water?.setVisible(!open); };
    if (instant) { gate.grille.setScale(1, target); if (dk) dk.setScale(hz ? 1 : dkTo, hz ? dkTo : 1); setSolid(open ? 0 : 1); done(); return; }
    if (!open) { for (const c of gate.cells) solid[c] = 1; for (const b of gate.bcells) solid[b] = 1; gate.water?.setVisible(true); }   // a falling gate blocks at once
    scene.tweens.add({ targets: gate.grille, scaleY: target, duration: ctl.open.speedMs, ease: open ? 'Cubic.easeOut' : 'Bounce.easeOut', onComplete: done });
    if (dk) scene.tweens.add({ targets: dk, [hz ? 'scaleY' : 'scaleX']: dkTo, duration: ctl.open.speedMs * 1.2, ease: 'Sine.easeInOut' });
    if (open) scene.time.delayedCall(ctl.open.speedMs * 0.45, () => { if (gate.isOpen) setSolid(0); });
  };
  ctl.hold = (id, now) => {   // the lever: keeps a gate open for a while, even at night
    const g = ctl.gates.find(x => x.id === id); if (!g) return null;
    g.holdUntil = now + (ctl.open.holdMs || 25000); set(g, true); return 'The lever clunks. ' + g.name + ' stays open for a little while.';
  };
  ctl.update = (px, py, toast, night, now) => {   // px, py in pixels: rising when you are near, dropping once you are clear of it. At night a gate with a lever stays shut until the lever is pulled.
    const r = ctl.open.range * T;
    for (const g of ctl.gates) {
      const half = (g.dir === 'h' ? g.w : 1) * T / 2, halfY = (g.dir === 'h' ? 1 : g.w) * T / 2;
      const near = Math.abs(px - g.cx) < half + r && Math.abs(py - g.cy) < halfY + r, held = now < g.holdUntil, shut = night && g.hasLever && !held;
      const inside = Math.abs(px - g.cx) < half + T * 1.6 && Math.abs(py - g.cy) < halfY + T * 1.6;   // never drop a gate on someone standing in it
      if (near && !g.isOpen && !shut) { set(g, true); if (toast && !g.toast) { g.toast = true; toast(g.name + ' rises.'); } }
      else if (near && shut && !g.isOpen && toast && now > (g.shutAt || 0)) { g.shutAt = now + 9000; toast(g.name + ' is shut for the night. Look for the lever beside it.'); }
      else if (g.isOpen && !g.moving && !inside && (shut || !near) && (shut || (Math.abs(px - g.cx) > half + r + T * 2 || Math.abs(py - g.cy) > halfY + r + T * 2))) set(g, false);
    }
  };
  ctl.settle = (px, py) => { const r = ctl.open.range * T; for (const g of ctl.gates) { if (g.hasLever && false) continue; const half = (g.dir === 'h' ? g.w : 1) * T / 2, halfY = (g.dir === 'h' ? 1 : g.w) * T / 2; if (Math.abs(px - g.cx) < half + r && Math.abs(py - g.cy) < halfY + r) set(g, true, true); } };
  return ctl;
}
