import { frame } from '../sprite-studio/versions/v6/engine.js';
// v0.14.1 Boss art, drawn in code like the rest of the sprites (swap for real art under the same keys: boss_<id>, plus dungeon props).
function cv(scene, key, w, h, draw) {
  if (scene.textures.exists(key)) return;
  const t = scene.textures.createCanvas(key, w, h), ctx = t.getContext();
  ctx.lineJoin = 'round'; ctx.lineCap = 'round'; draw(ctx, w, h); t.refresh();
}
const ell = (c, x, y, rx, ry, col) => { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); c.fill(); };
const poly = (c, pts, col, stroke) => { c.fillStyle = col; c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); c.fill(); if (stroke) { c.strokeStyle = stroke; c.lineWidth = 2; c.stroke(); } };

// Paper-cut style, like the Rot Mother: flat layered shapes, smooth edges, a pale rim and a soft drop shadow under every layer.
// Drawn at 2x and shown at the size in data/bosses.json, so the edges stay smooth.
function cut(c, path, fill, lift = 1) {
  c.save(); c.translate(2.5 * lift, 4 * lift); c.fillStyle = 'rgba(12,14,24,.32)'; c.beginPath(); path(c); c.fill(); c.restore();
  c.beginPath(); path(c); c.fillStyle = fill; c.fill(); c.lineWidth = 2; c.strokeStyle = 'rgba(255,252,232,.5)'; c.stroke();
}
const dot = (c, x, y, r, col) => { c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };

// v0.36.6 The Tea Party Guild duelists: drawn by Sprite Studio v6 from each member's own recipe in data/sprites.json (the same Royal Papercraft art as their town sprite), shown as one idle frame, like Jon Saphir.
function v6Figure(scene, key, rec) {
  if (!rec || scene.textures.exists(key)) return;
  try { const f = frame(rec, 'idle', 0), t = scene.textures.createCanvas(key, f.width, f.height); t.getContext().drawImage(f, 0, 0); t.refresh(); } catch (e) { console.warn('duel art failed', key, e); }
}
// v0.36.11 Layered torn-paper art: shingles of pointed paper leaves (scales), seeded so every run draws the same dragon.
function seeded(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function leaf(c, x, y, L, W, ang, fill, edge = 'rgba(46,8,8,.5)') {
  c.save(); c.translate(x, y); c.rotate(ang); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(L * 0.42, -W, L, 0); c.quadraticCurveTo(L * 0.42, W, 0, 0); c.closePath();
  c.fillStyle = fill; c.fill(); c.lineWidth = 1.1; c.strokeStyle = edge; c.stroke();
  c.beginPath(); c.moveTo(L * 0.1, 0); c.lineTo(L * 0.78, 0); c.strokeStyle = 'rgba(255,236,190,.22)'; c.lineWidth = 1; c.stroke(); c.restore();
}
function shingle(c, path, box, o, rnd) {                       // a shape filled with overlapping leaves, top row first so lower rows overlap
  c.save(); c.translate(2.5, 4.5); c.fillStyle = 'rgba(12,8,16,.34)'; c.beginPath(); path(c); c.fill(); c.restore();
  c.save(); c.beginPath(); path(c); c.fillStyle = o.base; c.fill(); c.clip();
  for (let y = box[1]; y < box[3]; y += o.step * 0.62) for (let x = box[0] + (Math.floor(y / o.step) % 2) * o.step / 2; x < box[2]; x += o.step) {
    const jx = x + (rnd() - 0.5) * o.step * 0.7, jy = y + (rnd() - 0.5) * o.step * 0.5, k = 0.8 + rnd() * 0.45;
    leaf(c, jx, jy, o.L * k, o.W * k, o.ang(jx, jy) + (rnd() - 0.5) * (o.spread ?? 0.5), o.pal[Math.floor(rnd() * o.pal.length)]);
  }
  c.restore(); c.save(); c.beginPath(); path(c); c.lineWidth = 2.2; c.strokeStyle = 'rgba(40,6,6,.55)'; c.stroke(); c.restore();
}
function along(c, pts, n, f) { const bz = (t, a, b, d, e) => { const u = 1 - t; return u * u * u * a + 3 * u * u * t * b + 3 * u * t * t * d + t * t * t * e; }; for (let i = 0; i <= n; i++) { const t = i / n, x = bz(t, pts[0], pts[2], pts[4], pts[6]), y = bz(t, pts[1], pts[3], pts[5], pts[7]), t2 = Math.min(1, t + 0.01), x2 = bz(t2, pts[0], pts[2], pts[4], pts[6]), y2 = bz(t2, pts[1], pts[3], pts[5], pts[7]); f(x, y, Math.atan2(y2 - y, x2 - x), t, i); } }

function spline(pts, n = 8) { const out = []; for (let i = 0; i < pts.length - 1; i++) { const p0 = pts[Math.max(i - 1, 0)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(i + 2, pts.length - 1)]; for (let k = 0; k < n; k++) { const t = k / n, t2 = t * t, t3 = t2 * t; out.push([0, 1].map(d => 0.5 * (2 * p1[d] + (-p0[d] + p2[d]) * t + (2 * p0[d] - 5 * p1[d] + 4 * p2[d] - p3[d]) * t2 + (-p0[d] + 3 * p1[d] - 3 * p2[d] + p3[d]) * t3))); } } out.push(pts[pts.length - 1]); return out; }
function limb(pts, ws, a = -1, b = 1) {                      // a tapering limb along a centerline; the -1 side is always the front (smaller x), so a front strip is limb(..., -1, -0.2)
  const d = spline(pts), N = d.length, wAt = j => { const f = j / (N - 1) * (ws.length - 1), i = Math.min(ws.length - 2, Math.floor(f)); return ws[i] + (ws[i + 1] - ws[i]) * (f - i); };
  const nr = d.map((p, j) => { const q = d[Math.min(N - 1, j + 1)], o = d[Math.max(0, j - 1)], dx = q[0] - o[0], dy = q[1] - o[1], l = Math.hypot(dx, dy) || 1; return [dy / l, -dx / l]; });
  const off = (f, sg) => d.map((p, j) => [p[0] + sg * nr[j][0] * wAt(j) / 2 * f, p[1] + sg * nr[j][1] * wAt(j) / 2 * f]);
  const sg = off(-1, 1).reduce((s, p) => s + p[0], 0) <= off(1, 1).reduce((s, p) => s + p[0], 0) ? 1 : -1, A = off(a, sg), B = off(b, sg);
  const xs = [...A, ...B].map(p => p[0]), ys = [...A, ...B].map(p => p[1]);
  return { path: (c) => { A.forEach((p, j) => j ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); for (let j = B.length - 1; j >= 0; j--) c.lineTo(B[j][0], B[j][1]); c.closePath(); }, box: [Math.min(...xs) - 6, Math.min(...ys) - 6, Math.max(...xs) + 6, Math.max(...ys) + 6] };
}
// v0.36.12 Urulok's real art: Nate's layered-paper dragon (art/urulok.webp, transparent, already facing right). The code-drawn dragon below stays as the fallback until the file loads.
function loadFileArt(scene, key, url) {
  const img = new Image(); img.onload = () => { try { if (scene.textures.exists(key)) scene.textures.remove(key); scene.textures.addImage(key, img); } catch (e) { console.warn('boss art swap failed', key, e); } }; img.src = url;
}
// v0.36.17: Urulok's battle poses (art/urulok_<pose>.webp), loaded when the fight starts; a missing file just keeps the base art
export function loadPoseArt(scene, def) {
  for (const k of Object.keys(def.poses || {})) { const key = 'boss_urulok_' + k; if (!scene.textures.exists(key)) loadFileArt(scene, key, 'art/urulok_' + k + '.webp'); }
}
export function makeBossArt(scene, recipe, duels, people) {
  for (const d of Object.values(duels || {})) if (d?.def?.paper) v6Figure(scene, 'boss_' + d.def.art, people?.[d.npc]);
  // The Salt-Knight: a duelist only a little taller than you. Dark salt-crusted plate, a tattered blue sash, one curved blade.
  cv(scene, 'boss_salt_knight', 120, 150, (c) => {
    ell(c, 56, 142, 34, 6, 'rgba(10,14,24,.35)');
    cut(c, g => { g.rect(38, 98, 16, 40); }, '#3a4650', .6); cut(c, g => { g.rect(62, 98, 16, 40); }, '#3a4650', .6);                          // legs
    cut(c, g => { g.ellipse(46, 138, 14, 6, 0, 0, 7); }, '#26303a', .4); cut(c, g => { g.ellipse(70, 138, 14, 6, 0, 0, 7); }, '#26303a', .4);   // boots
    cut(c, g => { g.moveTo(28, 100); g.bezierCurveTo(24, 70, 28, 52, 38, 46); g.lineTo(78, 46); g.bezierCurveTo(88, 52, 92, 70, 88, 100); g.closePath(); }, '#56646f', 1.1);   // breastplate
    cut(c, g => { g.moveTo(30, 88); g.lineTo(86, 78); g.lineTo(88, 96); g.lineTo(30, 104); g.closePath(); }, '#4a6f86', .7);                        // blue sash
    cut(c, g => { g.moveTo(80, 98); g.lineTo(96, 126); g.lineTo(84, 124); g.lineTo(74, 100); g.closePath(); }, '#4a6f86', .5);                       // sash tail
    cut(c, g => { g.ellipse(28, 54, 16, 12, 0, 0, 7); }, '#6f7f8b', .8); cut(c, g => { g.ellipse(88, 54, 16, 12, 0, 0, 7); }, '#6f7f8b', .8);       // pauldrons
    for (const [x, y] of [[24, 48], [30, 58], [84, 50], [92, 58], [54, 66], [66, 80], [44, 92]]) dot(c, x, y, 2.6, '#e4ecef');                       // salt crust
    cut(c, g => { g.ellipse(58, 30, 20, 22, 0, 0, 7); }, '#56646f', 1);                                                                            // helm
    cut(c, g => { g.rect(44, 26, 28, 8); }, '#0d1418', .2); dot(c, 51, 30, 3, '#7fe0ff'); dot(c, 65, 30, 3, '#7fe0ff');                              // visor and eyes
    c.strokeStyle = 'rgba(12,14,24,.3)'; c.lineWidth = 7; c.beginPath(); c.moveTo(103, 130); c.quadraticCurveTo(122, 80, 100, 14); c.stroke();
    c.strokeStyle = '#d8e2e6'; c.lineWidth = 6; c.beginPath(); c.moveTo(100, 126); c.quadraticCurveTo(118, 78, 97, 12); c.stroke();                 // the curved blade
    c.strokeStyle = '#7fb6d6'; c.lineWidth = 2; c.beginPath(); c.moveTo(102, 124); c.quadraticCurveTo(114, 78, 99, 16); c.stroke();
  });
  // Jon Saphir: drawn by Sprite Studio v6 from the recipe in data/jon.json (his official design), shown as one idle frame.
  if (recipe && !scene.textures.exists('boss_jon_saphir')) {
    try { const f = frame(recipe, 'idle', 0), t = scene.textures.createCanvas('boss_jon_saphir', f.width, f.height); t.getContext().drawImage(f, 0, 0); t.refresh(); } catch (e) { console.warn('jon art failed', e); }
  }
  // Vera Lindt (v0.23.5): the fastest wand draw in Voltgard. A violet bob, a white-and-black magitech jacket, a lightning wand held low.
  cv(scene, 'boss_vera_lindt', 120, 150, (c) => {
    ell(c, 56, 142, 28, 6, 'rgba(10,14,24,.35)');
    cut(c, g => { g.rect(42, 100, 12, 38); }, '#2a2a34', .6); cut(c, g => { g.rect(62, 100, 12, 38); }, '#2a2a34', .6);
    cut(c, g => { g.ellipse(46, 138, 12, 6, 0, 0, 7); }, '#14141c', .4); cut(c, g => { g.ellipse(68, 138, 12, 6, 0, 0, 7); }, '#14141c', .4);
    cut(c, g => { g.moveTo(32, 112); g.bezierCurveTo(28, 84, 30, 60, 40, 48); g.lineTo(76, 48); g.bezierCurveTo(86, 60, 88, 84, 84, 112); g.closePath(); }, '#e8e8f0', 1.1);   // white jacket
    cut(c, g => { g.moveTo(32, 112); g.lineTo(58, 100); g.lineTo(84, 112); g.lineTo(84, 120); g.lineTo(32, 120); g.closePath(); }, '#24242e', .7);   // black hem
    c.strokeStyle = '#b070ff'; c.lineWidth = 2; c.beginPath(); c.moveTo(44, 62); c.lineTo(52, 76); c.lineTo(46, 80); c.lineTo(56, 96); c.stroke();   // a lightning seam
    cut(c, g => { g.ellipse(34, 58, 10, 9, 0, 0, 7); }, '#c8c8d8', .8); cut(c, g => { g.ellipse(82, 58, 10, 9, 0, 0, 7); }, '#c8c8d8', .8);
    cut(c, g => { g.ellipse(58, 32, 16, 18, 0, 0, 7); }, '#e0b896', 1);
    cut(c, g => { g.moveTo(38, 36); g.bezierCurveTo(32, 10, 84, 10, 78, 36); g.lineTo(76, 46); g.lineTo(70, 30); g.bezierCurveTo(60, 22, 52, 22, 46, 30); g.lineTo(40, 46); g.closePath(); }, '#7a3a9a', .6);   // the violet bob
    dot(c, 52, 34, 2, '#1a1a22'); dot(c, 64, 34, 2, '#1a1a22');
    c.strokeStyle = 'rgba(12,14,24,.3)'; c.lineWidth = 6; c.beginPath(); c.moveTo(92, 92); c.lineTo(108, 82); c.stroke();
    c.strokeStyle = '#d8d8e4'; c.lineWidth = 4; c.beginPath(); c.moveTo(90, 90); c.lineTo(106, 80); c.stroke();                                    // the wand, held low
    dot(c, 109, 78, 6, 'rgba(176,112,255,.4)'); dot(c, 109, 78, 3, '#d8b0ff');
  });
  // The Rock-Giant: stacked boulder sheets with one glowing crystal eye in its chest.
  cv(scene, 'boss_rock_giant', 220, 248, (c) => {
    ell(c, 110, 236, 84, 10, 'rgba(10,14,24,.4)');
    cut(c, g => { g.moveTo(46, 236); g.lineTo(54, 156); g.lineTo(98, 156); g.lineTo(100, 236); g.closePath(); }, '#6b665d', .9);
    cut(c, g => { g.moveTo(120, 236); g.lineTo(124, 156); g.lineTo(166, 156); g.lineTo(174, 236); g.closePath(); }, '#6b665d', .9);                    // legs
    cut(c, g => { g.moveTo(28, 168); g.bezierCurveTo(10, 100, 26, 52, 64, 30); g.lineTo(158, 30); g.bezierCurveTo(198, 52, 212, 100, 194, 168); g.bezierCurveTo(150, 190, 70, 190, 28, 168); }, '#7b766c', 1.3);   // torso
    cut(c, g => { g.moveTo(4, 192); g.bezierCurveTo(-6, 120, 8, 88, 34, 80); g.lineTo(48, 176); g.closePath(); }, '#6b665d', 1);
    cut(c, g => { g.moveTo(216, 192); g.bezierCurveTo(226, 120, 212, 88, 186, 80); g.lineTo(172, 176); g.closePath(); }, '#6b665d', 1);                 // arms
    cut(c, g => { g.ellipse(110, 30, 40, 30, 0, 0, 7); }, '#857f74', 1); cut(c, g => g.rect(88, 22, 12, 9), '#26231f', .1); cut(c, g => g.rect(120, 22, 12, 9), '#26231f', .1);   // head
    c.strokeStyle = '#4e4a43'; c.lineWidth = 3; for (const [a, b, d, e] of [[60, 80, 88, 116], [160, 72, 140, 112], [68, 140, 100, 160], [152, 144, 128, 168]]) { c.beginPath(); c.moveTo(a, b); c.lineTo(d, e); c.stroke(); }
    const gl = c.createRadialGradient(110, 116, 4, 110, 116, 48); gl.addColorStop(0, '#ffffff'); gl.addColorStop(.3, '#7fe8ff'); gl.addColorStop(1, 'rgba(60,160,220,0)'); c.fillStyle = gl; c.fillRect(50, 56, 120, 120);
    cut(c, g => { g.moveTo(110, 88); g.lineTo(128, 116); g.lineTo(110, 144); g.lineTo(92, 116); g.closePath(); }, '#9ff1ff', .5);                       // the crystal eye
    for (const [x, y] of [[40, 48], [180, 52], [20, 140], [200, 128], [80, 40]]) { c.fillStyle = '#a5ac56'; c.beginPath(); c.ellipse(x, y, 10, 4, 0.3, 0, 7); c.fill(); }   // moss
  });
  // The Ash-Golem: layered obsidian plates, four legs, and a molten core that shows through the cracks.
  cv(scene, 'boss_ash_golem', 208, 172, (c) => {
    ell(c, 104, 162, 80, 9, 'rgba(10,14,24,.4)');
    for (const x of [26, 58, 122, 158]) cut(c, g => { g.moveTo(x, 160); g.lineTo(x + 4, 104); g.lineTo(x + 26, 104); g.lineTo(x + 30, 160); g.closePath(); }, '#241f26', .8);    // legs
    cut(c, g => { g.moveTo(14, 112); g.bezierCurveTo(10, 64, 40, 40, 100, 38); g.bezierCurveTo(160, 36, 190, 66, 192, 108); g.bezierCurveTo(140, 128, 60, 128, 14, 112); }, '#2d2730', 1.3);   // body
    cut(c, g => { g.moveTo(150, 60); g.lineTo(194, 38); g.lineTo(204, 88); g.lineTo(178, 112); g.lineTo(148, 102); g.closePath(); }, '#38303c', 1.1);        // head
    cut(c, g => { g.moveTo(160, 48); g.lineTo(166, 18); g.lineTo(178, 44); g.closePath(); }, '#241f26', .5); cut(c, g => { g.moveTo(182, 42); g.lineTo(194, 14); g.lineTo(200, 44); g.closePath(); }, '#241f26', .5);   // ears
    cut(c, g => { g.moveTo(182, 62); g.lineTo(200, 66); g.lineTo(198, 74); g.lineTo(180, 70); g.closePath(); }, '#ff7a2e', .2);                            // eye
    const gl = c.createRadialGradient(92, 82, 4, 92, 82, 44); gl.addColorStop(0, '#fff3c0'); gl.addColorStop(.35, '#ff9a2e'); gl.addColorStop(1, 'rgba(255,60,0,0)'); c.fillStyle = gl; c.fillRect(40, 36, 112, 100);
    c.strokeStyle = '#ff6a1e'; c.lineWidth = 3; for (const [a, b, d, e] of [[92, 82, 52, 62], [92, 82, 132, 58], [92, 82, 60, 110], [92, 82, 128, 112]]) { c.beginPath(); c.moveTo(a, b); c.lineTo(d, e); c.stroke(); }
  });
  // The Bakunawa (v0.36.8): a long silver serpent coiled out of the roots, a crescent of moonlight caught in its open jaws.
  cv(scene, 'boss_bakunawa', 240, 180, (c) => {
    ell(c, 120, 170, 96, 9, 'rgba(10,14,24,.4)');
    cut(c, g => { g.moveTo(20, 160); g.bezierCurveTo(10, 110, 50, 96, 84, 120); g.bezierCurveTo(112, 138, 140, 128, 150, 96); g.lineTo(176, 104); g.bezierCurveTo(160, 160, 100, 176, 20, 160); }, '#6f8fa0', 1.2);   // the long coil
    cut(c, g => { g.moveTo(30, 152); g.bezierCurveTo(24, 118, 56, 108, 84, 128); g.bezierCurveTo(112, 146, 150, 140, 160, 108); g.lineTo(168, 112); g.bezierCurveTo(150, 152, 100, 164, 30, 152); }, '#8fb0c0', 1);
    c.strokeStyle = 'rgba(40,70,90,.5)'; c.lineWidth = 3; for (let x = 36; x < 160; x += 14) { c.beginPath(); c.arc(x, 144 - Math.sin(x / 22) * 8, 6, 0, Math.PI); c.stroke(); }                      // scales
    cut(c, g => { g.moveTo(150, 100); g.bezierCurveTo(150, 60, 160, 30, 188, 24); g.lineTo(206, 38); g.bezierCurveTo(186, 50, 184, 80, 176, 104); g.closePath(); }, '#6f8fa0', 1.1);             // the neck rising
    cut(c, g => { g.moveTo(180, 22); g.bezierCurveTo(196, 4, 226, 8, 236, 26); g.lineTo(212, 40); g.lineTo(196, 36); g.closePath(); }, '#8fb0c0', 1.3);                                       // the upper jaw
    cut(c, g => { g.moveTo(186, 44); g.lineTo(214, 48); g.bezierCurveTo(222, 58, 214, 66, 200, 62); g.closePath(); }, '#5a7888', .9);                                                           // the lower jaw
    c.strokeStyle = '#f4f9ff'; c.lineWidth = 6; c.beginPath(); c.arc(206, 42, 15, 0.7, 5.6); c.stroke();                                                                                      // the crescent in its jaws
    const gl = c.createRadialGradient(206, 42, 2, 206, 42, 34); gl.addColorStop(0, 'rgba(240,250,255,.8)'); gl.addColorStop(1, 'rgba(160,200,255,0)'); c.fillStyle = gl; c.fillRect(170, 8, 70, 70);
    dot(c, 196, 20, 4, '#e8f4ff'); dot(c, 197, 20, 2, '#0a1018');                                                                                                                              // the eye
    cut(c, g => { g.moveTo(166, 60); g.lineTo(150, 36); g.lineTo(170, 44); g.lineTo(164, 22); g.lineTo(184, 38); g.closePath(); }, '#4a6a80', .7);                                               // fin
    for (const [x, y] of [[24, 120], [60, 104], [120, 100], [196, 96]]) { c.fillStyle = '#4e6a3a'; c.beginPath(); c.ellipse(x, y, 12, 4, 0.3, 0, 7); c.fill(); }                                   // swamp moss
  });
  // Urulok, the Great Fire Drake (v0.36.11, redrawn): layered torn paper, overlapping leaf scales, big orange-edged wings, a golden belly, a glowing maw. Drawn facing left, then mirrored so he faces right like the other bosses.
  cv(scene, 'boss_urulok', 700, 470, (c, W, H) => {
    const rnd = seeded(36011), RED = ['#b8322a', '#a62a22', '#c9452f', '#8f2420', '#d05a34', '#b02e26'], DARK = ['#7e1f1a', '#6f1a18', '#8c2520', '#5c1614'], GOLD = ['#f1c05a', '#e8a83e', '#f6d47e', '#d9962f', '#fbdc92'], ORG = '#f08a2a';
    c.translate(W, 0); c.scale(-1, 1); c.translate(30, 0);   // mirrored: everything below is drawn facing left
    ell(c, 330, 458, 290, 13, 'rgba(10,8,14,.5)');
    const wing = (path, pivot, layers) => { layers.forEach(([col, k]) => { c.save(); c.translate(pivot[0] * (1 - k), pivot[1] * (1 - k)); c.scale(k, k); c.translate(2.5 / k, 4 / k); c.fillStyle = 'rgba(12,8,16,.3)'; c.beginPath(); path(c); c.fill(); c.translate(-2.5 / k, -4 / k); c.beginPath(); path(c); c.fillStyle = col; c.fill(); c.lineWidth = 1.6 / k; c.strokeStyle = 'rgba(255,225,170,.35)'; c.stroke(); c.restore(); }); };
    const bones = (from, wrist, tips) => { for (const [x, y, bend] of tips) { c.beginPath(); c.moveTo(wrist[0], wrist[1]); c.quadraticCurveTo((wrist[0] + x) / 2 + bend[0], (wrist[1] + y) / 2 + bend[1], x, y); c.strokeStyle = '#5c1815'; c.lineWidth = 9; c.stroke(); c.strokeStyle = '#8f2d24'; c.lineWidth = 3; c.stroke(); } c.beginPath(); c.moveTo(from[0], from[1]); c.lineTo(wrist[0], wrist[1]); c.strokeStyle = '#5c1815'; c.lineWidth = 12; c.stroke(); c.strokeStyle = '#8f2d24'; c.lineWidth = 4.5; c.stroke(); };
    // the far wing, behind the head
    wing((cc) => { cc.moveTo(280, 196); cc.lineTo(150, 46); cc.quadraticCurveTo(84, 64, 36, 110); cc.quadraticCurveTo(54, 150, 30, 200); cc.quadraticCurveTo(76, 206, 70, 252); cc.quadraticCurveTo(116, 228, 132, 270); cc.quadraticCurveTo(170, 214, 226, 224); cc.closePath(); }, [190, 150], [[ORG, 1], ['#d9522a', 0.84], ['#a8281f', 0.66], ['#7a1d1a', 0.46]]);
    bones([280, 196], [150, 46], [[36, 110, [16, -6]], [30, 200, [20, -20]], [70, 252, [26, -26]], [132, 270, [24, -20]]]);
    leaf(c, 152, 50, 78, 20, -2.4, GOLD[0]); leaf(c, 152, 50, 58, 14, -2.0, GOLD[2]);
    // the near wing, large and raised
    wing((cc) => { cc.moveTo(350, 204); cc.lineTo(424, 38); cc.quadraticCurveTo(520, 40, 606, 76); cc.quadraticCurveTo(590, 116, 636, 160); cc.quadraticCurveTo(584, 170, 592, 226); cc.quadraticCurveTo(536, 206, 520, 262); cc.quadraticCurveTo(480, 204, 430, 214); cc.closePath(); }, [400, 140], [[ORG, 1], ['#d9522a', 0.86], ['#a8281f', 0.7], ['#7a1d1a', 0.52]]);
    bones([350, 204], [424, 38], [[606, 76, [10, -30]], [636, 160, [10, -26]], [592, 226, [4, -18]], [520, 262, [-6, -20]]]);
    leaf(c, 420, 44, 96, 24, -0.75, GOLD[0]); leaf(c, 420, 44, 72, 17, -0.45, GOLD[2]);
    // the tail
    const tl = limb([[440, 268], [520, 330], [590, 372], [640, 350], [632, 292]], [56, 44, 30, 18, 6]);
    shingle(c, tl.path, tl.box, { base: '#6a1a16', pal: RED, step: 14, L: 28, W: 12, ang: () => 0.5, spread: 0.7 }, rnd);
    { const td = spline([[440, 268], [520, 330], [590, 372], [640, 350], [632, 292]], 6), N = td.length; td.forEach((p, j) => { if (j % 3 || j > N - 4) return; const t = j / (N - 1), q = td[j + 2] || td[N - 1], a = Math.atan2(q[1] - p[1], q[0] - p[0]), w = 56 * (1 - t) + 6; leaf(c, p[0] + Math.sin(a) * w * 0.1, p[1] - Math.cos(a) * w * 0.1, 54 * (1 - t * 0.55), 15 * (1 - t * 0.4), a - 1.25, GOLD[j % GOLD.length]); }); }   // golden tail spikes, sitting on the upper edge
    // the far legs (darker)
    const claws = (x, y, k = 1) => { for (let i = 0; i < 4; i++) leaf(c, x + 8 - i * 11, y - 6, 40 * k, 13 * k, 2.3 + i * 0.28, GOLD[i % 2 ? 2 : 0]); };
    for (const [pts, ws] of [[[[292, 282], [268, 338], [266, 392], [276, 428], [284, 450]], [60, 42, 28, 24, 28]], [[[360, 272], [350, 336], [340, 392], [350, 430], [358, 450]], [70, 46, 30, 24, 28]]]) { const l = limb(pts, ws); shingle(c, l.path, l.box, { base: '#5c1614', pal: DARK, step: 13, L: 26, W: 11, ang: () => 1.6, spread: 0.6 }, rnd); claws(pts[4][0], 452, 0.9); }
    // the torso
    const torso = (cc) => { cc.moveTo(196, 244); cc.bezierCurveTo(190, 172, 270, 160, 334, 170); cc.bezierCurveTo(410, 178, 472, 200, 470, 264); cc.bezierCurveTo(440, 324, 330, 334, 250, 324); cc.bezierCurveTo(210, 314, 196, 282, 196, 244); };
    shingle(c, torso, [180, 150, 490, 345], { base: '#7a1d18', pal: RED, step: 17, L: 36, W: 16, ang: (x, y) => 0.5 + (y - 240) * 0.004, spread: 0.7 }, rnd);
    along(c, [216, 160, 270, 170, 370, 172, 468, 230], 18, (x, y, a, t) => leaf(c, x, y + 6, 54 - t * 16, 16, a - 1.15, GOLD[Math.floor(rnd() * GOLD.length)]));   // the golden dorsal spikes
    // the golden belly and chest
    shingle(c, (cc) => { cc.moveTo(198, 236); cc.bezierCurveTo(194, 304, 250, 330, 330, 332); cc.bezierCurveTo(404, 330, 446, 304, 460, 274); cc.bezierCurveTo(400, 304, 300, 306, 252, 274); cc.bezierCurveTo(226, 258, 218, 244, 214, 214); cc.closePath(); }, [180, 200, 470, 340], { base: '#c8832a', pal: GOLD, step: 15, L: 30, W: 15, ang: () => 1.25, spread: 0.4 }, rnd);
    // the near legs: a big haunch behind, a shoulder in front
    for (const [pts, ws] of [[[[400, 252], [434, 322], [402, 386], [412, 430], [420, 450]], [104, 72, 40, 28, 32]], [[[246, 268], [214, 336], [198, 390], [212, 430], [224, 450]], [84, 56, 34, 26, 32]]]) { const l = limb(pts, ws); shingle(c, l.path, l.box, { base: '#7a1d18', pal: RED, step: 15, L: 30, W: 13, ang: () => 1.6, spread: 0.6 }, rnd); claws(pts[4][0], 452); }
    // the neck, up to the head, with a golden throat
    const nk = limb([[252, 262], [226, 196], [206, 146], [192, 114]], [100, 80, 64, 58]);
    shingle(c, nk.path, nk.box, { base: '#7a1d18', pal: RED, step: 16, L: 34, W: 14, ang: () => 0.7, spread: 0.6 }, rnd);
    const th = limb([[252, 262], [226, 196], [206, 146], [192, 114]], [100, 80, 64, 58], -1, -0.1);
    shingle(c, th.path, th.box, { base: '#c8832a', pal: GOLD, step: 14, L: 28, W: 14, ang: () => 1.0, spread: 0.4 }, rnd);
    // the bare patch over his heart, glowing under shifting gold plates
    const g1 = c.createRadialGradient(236, 262, 2, 236, 262, 44); g1.addColorStop(0, 'rgba(255,248,200,.95)'); g1.addColorStop(.4, 'rgba(255,150,40,.6)'); g1.addColorStop(1, 'rgba(255,70,0,0)'); c.fillStyle = g1; c.fillRect(186, 214, 100, 100);
    ell(c, 236, 262, 15, 18, '#3a0c08'); ell(c, 236, 262, 9, 12, '#ffcf6a');
    for (const [x, y, a] of [[212, 246, 0.2], [226, 284, 1.0], [254, 254, -0.5]]) { leaf(c, x, y, 38, 15, a, GOLD[0]); leaf(c, x + 4, y, 26, 10, a, GOLD[2]); }
    // the head: a long snout, an open glowing maw, gold horns and a frill of leaves
    c.save(); c.translate(32, -44); c.scale(1.28, 1.28);
    const g2 = c.createRadialGradient(54, 120, 2, 54, 120, 64); g2.addColorStop(0, 'rgba(255,250,200,1)'); g2.addColorStop(.35, 'rgba(255,170,40,.9)'); g2.addColorStop(1, 'rgba(255,80,0,0)'); c.fillStyle = g2; c.fillRect(-20, 50, 160, 140);
    shingle(c, (cc) => { cc.moveTo(40, 138); cc.lineTo(136, 142); cc.bezierCurveTo(118, 168, 70, 174, 30, 160); cc.closePath(); }, [20, 130, 140, 178], { base: '#8c2520', pal: RED, step: 11, L: 22, W: 9, ang: () => 0.5, spread: 0.5 }, rnd);
    shingle(c, (cc) => { cc.moveTo(24, 116); cc.bezierCurveTo(30, 90, 70, 66, 112, 62); cc.bezierCurveTo(140, 62, 150, 90, 142, 126); cc.lineTo(80, 124); cc.closePath(); }, [20, 56, 156, 132], { base: '#8c2520', pal: RED, step: 11, L: 24, W: 10, ang: () => 0.45, spread: 0.5 }, rnd);
    for (const [x, y, L] of [[44, 128, 15], [58, 130, 17], [72, 131, 16], [90, 134, 14]]) leaf(c, x, y, L, 5, 1.85, '#fff1d0');   // lower fangs
    for (const [x, y, L] of [[40, 116, 15], [56, 112, 17], [74, 114, 16]]) leaf(c, x, y, L, 5, 1.35, '#fff1d0');                   // upper fangs
    dot(c, 84, 90, 7, '#ffb347'); dot(c, 84, 90, 3.4, '#fff4c0'); dot(c, 85, 91, 1.4, '#3a0c08');                                    // the burning eye
    c.beginPath(); c.moveTo(62, 80); c.lineTo(104, 88); c.strokeStyle = '#4a0f0c'; c.lineWidth = 4; c.stroke();
    leaf(c, 118, 70, 96, 20, -1.2, GOLD[0]); leaf(c, 118, 70, 74, 15, -0.95, GOLD[2]); leaf(c, 100, 66, 80, 16, -1.75, GOLD[1]); leaf(c, 100, 66, 58, 12, -1.5, GOLD[4]);   // horns
    for (let i = 0; i < 14; i++) leaf(c, 126 + (i % 5) * 7, 76 + Math.floor(i / 5) * 18, 40 - (i % 3) * 5, 11, -0.35 + i * 0.1, i % 3 ? RED[(i * 2) % RED.length] : GOLD[i % GOLD.length]);   // the frill
    for (const [x, y, ang] of [[8, 126, 3.2], [0, 112, 3.5], [10, 140, 2.9], [-2, 98, 3.6]]) leaf(c, x + 20, y, 26, 8, ang + 0.15, ORG, 'rgba(255,200,80,.5)');   // sparks of flame
    c.restore();
    // paper grain over everything
    c.save(); c.globalCompositeOperation = 'source-atop'; for (let i = 0; i < 4000; i++) { c.fillStyle = i % 2 ? 'rgba(255,240,210,.07)' : 'rgba(40,6,6,.08)'; c.fillRect(rnd() * W - 30, rnd() * H, 2, 2); } c.restore();
  });
  // The Old Kapre (v0.36.10): a huge shaggy bark-brown giant sitting in a balete tree's lap, with a glowing cigar ember on his chest.
  // v0.40.9.5 The Ape Tyrant of Dragon's Reach: a huge jungle ape in vines and a crown of leaves, with an ember-stone on his chest (the weak spot for ranged hits).
  cv(scene, 'boss_ape_tyrant', 240, 270, (c) => {
    ell(c, 120, 260, 70, 9, 'rgba(10,14,24,.35)');
    cut(c, g => { g.ellipse(86, 234, 22, 24, 0, 0, 7); }, '#3a2c20', .7); cut(c, g => { g.ellipse(154, 234, 22, 24, 0, 0, 7); }, '#3a2c20', .7);                       // legs
    cut(c, g => { g.moveTo(52, 190); g.bezierCurveTo(30, 150, 44, 96, 80, 84); g.lineTo(160, 84); g.bezierCurveTo(196, 96, 210, 150, 188, 190); g.closePath(); }, '#4a3a2a', 1.2);   // torso
    cut(c, g => { g.ellipse(120, 150, 50, 44, 0, 0, 7); }, '#8a6a4a', .8);                                                                                              // chest
    cut(c, g => { g.moveTo(24, 96); g.bezierCurveTo(4, 150, 10, 210, 40, 232); g.lineTo(62, 220); g.bezierCurveTo(44, 180, 44, 130, 58, 96); g.closePath(); }, '#3c2e22', 1);   // left arm
    cut(c, g => { g.moveTo(216, 96); g.bezierCurveTo(236, 150, 230, 210, 200, 232); g.lineTo(178, 220); g.bezierCurveTo(196, 180, 196, 130, 182, 96); g.closePath(); }, '#3c2e22', 1);   // right arm
    cut(c, g => { g.ellipse(38, 236, 22, 16, 0, 0, 7); }, '#2c2018', .6); cut(c, g => { g.ellipse(202, 236, 22, 16, 0, 0, 7); }, '#2c2018', .6);                        // fists
    for (const [x1, y1, x2, y2] of [[60, 100, 180, 190], [180, 100, 70, 200], [70, 120, 170, 140]]) { c.strokeStyle = '#2a7a3a'; c.lineWidth = 6; c.beginPath(); c.moveTo(x1, y1); c.quadraticCurveTo((x1 + x2) / 2, (y1 + y2) / 2 + 14, x2, y2); c.stroke(); for (let i = 1; i < 4; i++) { const t = i / 4; dot(c, x1 + (x2 - x1) * t, y1 + (y2 - y1) * t + 8 * Math.sin(t * 3), 5, '#4aa84a'); } }   // vines
    ell(c, 120, 146, 17, 17, 'rgba(255,120,40,.35)'); ell(c, 120, 146, 11, 11, '#ff8a2a'); ell(c, 120, 146, 6, 6, '#fff0a0');                                              // the ember-stone
    cut(c, g => { g.ellipse(120, 62, 40, 38, 0, 0, 7); }, '#4a3a2a', 1.2); cut(c, g => { g.ellipse(120, 76, 28, 24, 0, 0, 7); }, '#a07a58', .8);                         // head and muzzle
    cut(c, g => { g.ellipse(80, 62, 10, 12, 0, 0, 7); }, '#a07a58', .6); cut(c, g => { g.ellipse(160, 62, 10, 12, 0, 0, 7); }, '#a07a58', .6);                           // ears
    dot(c, 106, 56, 5, '#fff3d8'); dot(c, 134, 56, 5, '#fff3d8'); dot(c, 107, 57, 2.6, '#7a1a1a'); dot(c, 135, 57, 2.6, '#7a1a1a');                                       // eyes
    c.strokeStyle = '#2a1a12'; c.lineWidth = 3; c.beginPath(); c.moveTo(106, 84); c.quadraticCurveTo(120, 92, 134, 84); c.stroke(); dot(c, 112, 72, 2, '#2a1a12'); dot(c, 128, 72, 2, '#2a1a12');
    for (let i = 0; i < 7; i++) { const a = -2.6 + i * 0.36; leaf(c, 120 + Math.cos(a) * 34, 40 + Math.sin(a) * 30, 20, 6, a, '#3aa04a', 'rgba(10,50,10,.5)'); }   // crown of leaves
  });
  cv(scene, 'boss_purslane', 200, 280, (c) => {   // v0.40.9.6: Purslane, a green-haired goddess mage (paper-cut)
    ell(c, 100, 270, 60, 8, 'rgba(10,14,24,.35)');
    const hair = (x0, w, col, lift) => cut(c, g => { g.moveTo(100 + x0, 40); g.bezierCurveTo(100 + x0 + w, 80, 100 + x0 + w * 1.2, 190, 100 + x0 + w * .4, 262); g.bezierCurveTo(100 + x0 - 10, 220, 100 + x0 - w * .8, 130, 100 + x0 - w * .6, 70); g.closePath(); }, col, lift);
    hair(-26, -34, '#1e9a58', .8); hair(26, 34, '#1e9a58', .8);                                                                                              // long green hair behind
    cut(c, g => { g.moveTo(66, 100); g.bezierCurveTo(40, 160, 36, 220, 52, 262); g.lineTo(148, 262); g.bezierCurveTo(164, 220, 160, 160, 134, 100); g.closePath(); }, '#12a860', 1.2);   // emerald cape
    cut(c, g => { g.moveTo(80, 112); g.lineTo(120, 112); g.lineTo(126, 188); g.lineTo(74, 188); g.closePath(); }, '#f0e8c0', .9);                              // light bodice and sash
    cut(c, g => { g.moveTo(74, 188); g.lineTo(126, 188); g.lineTo(150, 252); g.lineTo(50, 252); g.closePath(); }, '#2ac878', 1);                              // skirt of light
    cut(c, g => { g.ellipse(100, 140, 14, 10, 0, 0, 7); }, '#e8c0a0', .4);                                                                                    // bare midriff
    cut(c, g => { g.ellipse(100, 82, 22, 24, 0, 0, 7); }, '#e8c0a0', 1);                                                                                      // face
    cut(c, g => { g.ellipse(100, 62, 28, 22, 0, 0, 7); }, '#3ad878', 1);                                                                                      // hair on top
    dot(c, 92, 84, 3, '#1a3a2a'); dot(c, 108, 84, 3, '#1a3a2a'); c.strokeStyle = '#9a3a3a'; c.lineWidth = 2; c.beginPath(); c.moveTo(92, 95); c.quadraticCurveTo(100, 100, 109, 94); c.stroke();   // eyes and smirk
    cut(c, g => { g.moveTo(74, 118); g.lineTo(34, 190); g.lineTo(46, 196); g.lineTo(84, 130); g.closePath(); }, '#e8c0a0', .6);                              // left arm
    cut(c, g => { g.moveTo(126, 118); g.lineTo(168, 96); g.lineTo(172, 108); g.lineTo(130, 134); g.closePath(); }, '#e8c0a0', .6);                              // raised right arm
    c.strokeStyle = '#7a5a2a'; c.lineWidth = 5; c.beginPath(); c.moveTo(38, 170); c.lineTo(38, 264); c.stroke();                                              // staff
    const gl = c.createRadialGradient(168, 100, 2, 168, 100, 28); gl.addColorStop(0, '#ffffff'); gl.addColorStop(.35, '#7af0a0'); gl.addColorStop(1, 'rgba(60,220,120,0)'); c.fillStyle = gl; c.fillRect(138, 70, 60, 60);
    c.strokeStyle = '#a8ffc8'; c.lineWidth = 5; c.beginPath(); c.arc(168, 100, 14, 0, 7); c.stroke();                                                        // a ring of green light
    for (const [x, y] of [[40, 60], [160, 40], [30, 130], [176, 170]]) { c.fillStyle = 'rgba(160,255,200,.8)'; c.beginPath(); c.arc(x, y, 3, 0, 7); c.fill(); }
  });
  cv(scene, 'boss_kapre', 240, 280, (c) => {
    ell(c, 120, 268, 96, 10, 'rgba(10,14,24,.4)');
    for (const x of [30, 70, 150, 190]) cut(c, g => { g.moveTo(x, 268); g.bezierCurveTo(x - 20, 240, x + 4, 220, x + 18, 214); g.lineTo(x + 30, 226); g.bezierCurveTo(x + 22, 250, x + 36, 262, x + 40, 268); g.closePath(); }, '#4a3a22', .8);   // balete roots
    cut(c, g => { g.moveTo(58, 250); g.lineTo(62, 176); g.lineTo(102, 176); g.lineTo(106, 250); g.closePath(); }, '#4e3a28', .9);
    cut(c, g => { g.moveTo(134, 250); g.lineTo(138, 176); g.lineTo(178, 176); g.lineTo(182, 250); g.closePath(); }, '#4e3a28', .9);                                          // legs
    cut(c, g => { g.moveTo(40, 190); g.bezierCurveTo(22, 120, 46, 66, 84, 50); g.lineTo(156, 50); g.bezierCurveTo(194, 66, 218, 120, 200, 190); g.bezierCurveTo(160, 210, 80, 210, 40, 190); }, '#6a4e32', 1.4);   // torso
    c.strokeStyle = '#3a2a18'; c.lineWidth = 3; for (let i = 0; i < 22; i++) { const x = 58 + (i * 37) % 130, y = 72 + (i * 23) % 100; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 8, y + 14); c.stroke(); }   // shaggy fur
    cut(c, g => { g.moveTo(22, 206); g.bezierCurveTo(8, 140, 22, 104, 46, 96); g.lineTo(62, 190); g.closePath(); }, '#5a4228', 1);
    cut(c, g => { g.moveTo(218, 206); g.bezierCurveTo(232, 140, 218, 104, 194, 96); g.lineTo(178, 190); g.closePath(); }, '#5a4228', 1);                                      // arms
    cut(c, g => { g.ellipse(120, 44, 40, 32, 0, 0, 7); }, '#7a5a3a', 1.1); dot(c, 104, 40, 5, '#ffe9a0'); dot(c, 136, 40, 5, '#ffe9a0'); dot(c, 104, 41, 2, '#1a1008'); dot(c, 136, 41, 2, '#1a1008');   // head and eyes
    cut(c, g => { g.moveTo(112, 62); g.lineTo(154, 66); g.lineTo(152, 72); g.lineTo(112, 68); g.closePath(); }, '#e8e0c8', .3);                                                // the cigar
    const gl = c.createRadialGradient(120, 126, 4, 120, 126, 46); gl.addColorStop(0, '#ffffff'); gl.addColorStop(.3, '#ffa23a'); gl.addColorStop(1, 'rgba(255,90,0,0)'); c.fillStyle = gl; c.fillRect(66, 76, 108, 100);
    cut(c, g => { g.moveTo(120, 100); g.lineTo(138, 126); g.lineTo(120, 152); g.lineTo(102, 126); g.closePath(); }, '#ffd08a', .5);                                              // the ember on his chest
    for (const [x, y] of [[30, 70], [200, 76], [24, 170], [214, 160]]) { c.fillStyle = '#6a8a3a'; c.beginPath(); c.ellipse(x, y, 12, 5, 0.3, 0, 7); c.fill(); }                   // leaves
  });
  // The Tikbalang (v0.36.10): a tall horse-headed figure on long legs, a mane like windblown grass.
  cv(scene, 'boss_tikbalang', 190, 260, (c) => {
    ell(c, 95, 250, 70, 9, 'rgba(10,14,24,.4)');
    cut(c, g => { g.moveTo(66, 248); g.lineTo(76, 140); g.lineTo(96, 140); g.lineTo(88, 248); g.closePath(); }, '#4a3a2e', .8);
    cut(c, g => { g.moveTo(104, 248); g.lineTo(98, 140); g.lineTo(118, 140); g.lineTo(130, 248); g.closePath(); }, '#4a3a2e', .8);                                           // long legs
    for (const x of [64, 104]) cut(c, g => { g.moveTo(x, 248); g.lineTo(x + 26, 248); g.lineTo(x + 22, 256); g.lineTo(x - 2, 256); g.closePath(); }, '#2a2218', .5);        // hooves
    cut(c, g => { g.moveTo(58, 150); g.bezierCurveTo(48, 100, 66, 76, 96, 72); g.bezierCurveTo(130, 76, 146, 100, 136, 150); g.closePath(); }, '#7a5a42', 1.2);               // torso
    cut(c, g => { g.moveTo(52, 138); g.bezierCurveTo(30, 112, 34, 84, 48, 76); g.lineTo(62, 108); g.closePath(); }, '#6a4e38', .9);
    cut(c, g => { g.moveTo(142, 138); g.bezierCurveTo(164, 112, 160, 84, 146, 76); g.lineTo(132, 108); g.closePath(); }, '#6a4e38', .9);                                      // arms
    cut(c, g => { g.moveTo(84, 74); g.lineTo(90, 30); g.bezierCurveTo(96, 8, 128, 6, 138, 26); g.lineTo(142, 50); g.bezierCurveTo(126, 56, 112, 70, 108, 76); g.closePath(); }, '#8a6a4e', 1.1);   // the horse head
    cut(c, g => { g.moveTo(84, 28); g.lineTo(78, 6); g.lineTo(96, 20); g.closePath(); }, '#6a4e38', .5);                                                                       // ear
    for (const [x, y, h] of [[88, 40, 34], [80, 56, 30], [78, 74, 26], [84, 90, 22]]) cut(c, g => { g.moveTo(x, y); g.lineTo(x - h, y + 8); g.lineTo(x - 4, y + 14); g.closePath(); }, '#d8c890', .4);   // mane
    dot(c, 120, 32, 4, '#ffe9a0'); dot(c, 121, 32, 2, '#1a1008');                                                                                                               // the eye
    cut(c, g => { g.rect(70, 112, 56, 10); }, '#d8c890', .5);                                                                                                                  // a grass-rope belt
  });
  // The Geode Colossus (v0.25.5): a hunched boulder split open like a geode, violet crystal teeth in its belly and one amethyst eye.
  cv(scene, 'boss_geode_colossus', 208, 236, (c) => {
    ell(c, 104, 226, 80, 9, 'rgba(10,14,24,.4)');
    cut(c, g => { g.moveTo(38, 226); g.lineTo(44, 150); g.lineTo(88, 150); g.lineTo(92, 226); g.closePath(); }, '#5d5a66', .9);
    cut(c, g => { g.moveTo(116, 226); g.lineTo(120, 150); g.lineTo(162, 150); g.lineTo(168, 226); g.closePath(); }, '#5d5a66', .9);                       // legs
    cut(c, g => { g.moveTo(22, 164); g.bezierCurveTo(4, 96, 24, 44, 64, 26); g.lineTo(150, 26); g.bezierCurveTo(190, 44, 206, 96, 188, 164); g.bezierCurveTo(146, 186, 66, 186, 22, 164); }, '#6e6a78', 1.3);   // body
    cut(c, g => { g.moveTo(2, 184); g.bezierCurveTo(-8, 116, 6, 86, 30, 78); g.lineTo(44, 172); g.closePath(); }, '#5d5a66', 1);
    cut(c, g => { g.moveTo(206, 184); g.bezierCurveTo(216, 116, 202, 86, 178, 78); g.lineTo(164, 172); g.closePath(); }, '#5d5a66', 1);                  // arms
    cut(c, g => { g.ellipse(104, 28, 36, 26, 0, 0, 7); }, '#7a7685', 1);                                                                                 // head
    cut(c, g => { g.moveTo(52, 96); g.bezierCurveTo(56, 70, 152, 70, 156, 96); g.bezierCurveTo(150, 150, 58, 150, 52, 96); }, '#2a1a3a', .6);               // the split belly
    for (const [x, y, h] of [[70, 118, 30], [88, 126, 40], [106, 128, 46], [124, 126, 38], [140, 116, 28], [80, 100, 22], [128, 100, 24]]) cut(c, g => { g.moveTo(x - 8, y); g.lineTo(x, y - h); g.lineTo(x + 8, y); g.closePath(); }, '#b078f0', .4);   // crystal teeth
    const gl = c.createRadialGradient(104, 100, 4, 104, 100, 46); gl.addColorStop(0, '#ffffff'); gl.addColorStop(.3, '#e0a8ff'); gl.addColorStop(1, 'rgba(150,60,220,0)'); c.fillStyle = gl; c.fillRect(48, 50, 112, 100);
    cut(c, g => { g.moveTo(104, 78); g.lineTo(120, 102); g.lineTo(104, 126); g.lineTo(88, 102); g.closePath(); }, '#f0c8ff', .5);                         // the amethyst eye
    for (const [x, y, col] of [[40, 50, '#e0b0ff'], [172, 54, '#8fe0c8'], [18, 132, '#f08aa8'], [190, 120, '#e0b0ff'], [70, 38, '#8fd0ff']]) cut(c, g => { g.moveTo(x - 5, y + 8); g.lineTo(x, y - 10); g.lineTo(x + 5, y + 8); g.closePath(); }, col, .3);   // surface gems
  });
  loadFileArt(scene, 'boss_urulok', 'art/urulok.webp');
  // A torch bracket flame, a blade trap, a valve wheel and lava.
  cv(scene, 'dun_blade', 40, 18, (c) => { c.fillStyle = '#9aa4ab'; c.beginPath(); c.moveTo(0, 9); c.lineTo(14, 1); c.lineTo(40, 9); c.lineTo(14, 17); c.closePath(); c.fill(); c.strokeStyle = '#3a4046'; c.lineWidth = 2; c.stroke(); c.fillStyle = '#5b3b22'; c.fillRect(0, 7, 6, 4); });
  cv(scene, 'dun_valve', 32, 32, (c) => { ell(c, 16, 16, 13, 13, '#6a5a3a'); ell(c, 16, 16, 9, 9, '#2a241a'); c.strokeStyle = '#c9a85a'; c.lineWidth = 3; for (let a = 0; a < 6.28; a += 1.57) { c.beginPath(); c.moveTo(16, 16); c.lineTo(16 + Math.cos(a) * 13, 16 + Math.sin(a) * 13); c.stroke(); } });
  cv(scene, 'dun_door', 48, 56, (c) => { poly(c, [[2, 56], [2, 22], [24, 2], [46, 22], [46, 56]], '#4a4a52', '#26262c'); poly(c, [[10, 56], [10, 28], [24, 14], [38, 28], [38, 56]], '#0d0b0a'); c.fillStyle = '#ffb347'; c.fillRect(4, 30, 3, 6); c.fillRect(41, 30, 3, 6); });
  cv(scene, 'dun_exit', 32, 20, (c) => { c.fillStyle = '#3a3a42'; c.fillRect(0, 0, 32, 20); c.fillStyle = '#c9a85a'; c.fillRect(4, 6, 24, 8); c.fillStyle = '#26262c'; c.fillRect(8, 8, 16, 4); });
  cv(scene, 'dun_glyph', 28, 28, (c) => { c.strokeStyle = '#7fd6ff'; c.lineWidth = 2; c.beginPath(); c.arc(14, 14, 10, 0, 6.28); c.stroke(); c.beginPath(); c.moveTo(14, 4); c.lineTo(14, 24); c.moveTo(4, 14); c.lineTo(24, 14); c.stroke(); });
}
