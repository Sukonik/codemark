// v0.14.1 Boss art, drawn in code like the rest of the sprites (swap for real art under the same keys: boss_<id>, plus dungeon props).
function cv(scene, key, w, h, draw) {
  if (scene.textures.exists(key)) return;
  const t = scene.textures.createCanvas(key, w, h), ctx = t.getContext();
  ctx.lineJoin = 'round'; ctx.lineCap = 'round'; draw(ctx, w, h); t.refresh();
}
const ell = (c, x, y, rx, ry, col) => { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); c.fill(); };
const poly = (c, pts, col, stroke) => { c.fillStyle = col; c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); c.fill(); if (stroke) { c.strokeStyle = stroke; c.lineWidth = 2; c.stroke(); } };

export function makeBossArt(scene) {
  // The Salt-Knight: dark salt-crusted plate, a curved greatsword, a tattered blue sash.
  cv(scene, 'boss_salt_knight', 64, 76, (c) => {
    ell(c, 32, 72, 20, 4, 'rgba(0,0,0,.35)');
    c.fillStyle = '#3a4650'; c.fillRect(21, 50, 9, 20); c.fillRect(34, 50, 9, 20);                               // legs
    c.fillStyle = '#26303a'; c.fillRect(19, 66, 12, 5); c.fillRect(33, 66, 12, 5);                                // boots
    poly(c, [[16, 52], [18, 24], [46, 24], [48, 52]], '#56646f', '#26303a');                                      // breastplate
    poly(c, [[20, 46], [44, 46], [47, 56], [17, 56]], '#4a6f86');                                                 // blue sash
    ell(c, 15, 28, 9, 7, '#6f7f8b'); ell(c, 49, 28, 9, 7, '#6f7f8b');                                             // pauldrons
    c.fillStyle = '#cfd9de'; for (const [x, y] of [[14, 24], [18, 30], [48, 26], [44, 31], [30, 36], [36, 44]]) c.fillRect(x, y, 3, 2);   // salt crust
    ell(c, 32, 17, 11, 12, '#56646f'); c.strokeStyle = '#26303a'; c.lineWidth = 2; c.beginPath(); c.ellipse(32, 17, 11, 12, 0, 0, Math.PI * 2); c.stroke();
    c.fillStyle = '#0d1418'; c.fillRect(24, 14, 16, 4); c.fillStyle = '#7fe0ff'; c.fillRect(27, 15, 3, 2); c.fillRect(34, 15, 3, 2);     // visor and eyes
    c.strokeStyle = '#cfd9de'; c.lineWidth = 4; c.beginPath(); c.moveTo(54, 66); c.quadraticCurveTo(66, 36, 52, 6); c.stroke();           // the curved greatsword
    c.strokeStyle = '#7fb6d6'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(55, 64); c.quadraticCurveTo(64, 36, 53, 8); c.stroke();
  });
  // The Rock-Giant: a boulder colossus with one glowing crystal eye in its chest.
  cv(scene, 'boss_rock_giant', 110, 124, (c) => {
    ell(c, 55, 118, 42, 6, 'rgba(0,0,0,.4)');
    poly(c, [[24, 118], [28, 78], [48, 78], [50, 118]], '#6b665d', '#3a3733'); poly(c, [[60, 118], [62, 78], [82, 78], [86, 118]], '#6b665d', '#3a3733');   // legs
    poly(c, [[14, 84], [8, 40], [30, 14], [80, 14], [102, 40], [96, 84], [70, 92], [40, 92]], '#7b766c', '#3a3733');                                     // torso
    poly(c, [[2, 96], [-2, 50], [12, 40], [20, 90]], '#6b665d', '#3a3733'); poly(c, [[108, 96], [112, 50], [98, 40], [90, 90]], '#6b665d', '#3a3733');
    ell(c, 55, 14, 20, 15, '#857f74'); c.fillStyle = '#26231f'; c.fillRect(44, 10, 6, 5); c.fillRect(60, 10, 6, 5);                                       // head
    c.strokeStyle = '#4e4a43'; c.lineWidth = 2; for (const [x1, y1, x2, y2] of [[30, 40, 44, 58], [80, 36, 70, 56], [34, 70, 50, 80], [76, 72, 64, 84]]) { c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); }
    const g = c.createRadialGradient(55, 58, 2, 55, 58, 24); g.addColorStop(0, '#ffffff'); g.addColorStop(.3, '#7fe8ff'); g.addColorStop(1, 'rgba(60,160,220,0)');
    c.fillStyle = g; c.fillRect(25, 28, 60, 60); poly(c, [[55, 44], [64, 58], [55, 72], [46, 58]], '#9ff1ff', '#2a7fa0');                                      // the crystal eye
    c.fillStyle = '#a5ac56'; for (const [x, y] of [[20, 24], [90, 26], [10, 70], [100, 64], [40, 20]]) c.fillRect(x, y, 6, 3);                           // moss
  });
  // The Ash-Golem: a four-legged obsidian hound with a molten core.
  cv(scene, 'boss_ash_golem', 104, 86, (c) => {
    ell(c, 52, 80, 40, 5, 'rgba(0,0,0,.4)');
    for (const x of [14, 30, 62, 80]) { poly(c, [[x, 80], [x + 2, 52], [x + 12, 52], [x + 14, 80]], '#241f26', '#0d0a0f'); }                                   // legs
    poly(c, [[8, 56], [14, 30], [50, 20], [86, 28], [96, 54], [70, 62], [28, 62]], '#2d2730', '#0d0a0f');                                                  // body
    poly(c, [[80, 30], [100, 20], [102, 44], [90, 56], [76, 52]], '#2d2730', '#0d0a0f');                                                                   // head
    poly(c, [[84, 24], [88, 10], [94, 22]], '#241f26'); poly(c, [[94, 22], [100, 10], [102, 24]], '#241f26');
    c.fillStyle = '#ff7a2e'; c.fillRect(94, 30, 6, 3); c.fillStyle = '#ffb35a'; c.fillRect(96, 31, 2, 1);                                                   // eye
    const g = c.createRadialGradient(46, 42, 2, 46, 42, 22); g.addColorStop(0, '#fff3c0'); g.addColorStop(.35, '#ff9a2e'); g.addColorStop(1, 'rgba(255,60,0,0)');
    c.fillStyle = g; c.fillRect(20, 18, 56, 52); c.strokeStyle = '#ff6a1e'; c.lineWidth = 2;                                                              // the molten core and its cracks
    for (const [x1, y1, x2, y2] of [[46, 42, 26, 32], [46, 42, 66, 30], [46, 42, 30, 56], [46, 42, 64, 56]]) { c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); }
  });
  // A torch bracket flame, a blade trap, a valve wheel and lava.
  cv(scene, 'dun_blade', 40, 18, (c) => { c.fillStyle = '#9aa4ab'; c.beginPath(); c.moveTo(0, 9); c.lineTo(14, 1); c.lineTo(40, 9); c.lineTo(14, 17); c.closePath(); c.fill(); c.strokeStyle = '#3a4046'; c.lineWidth = 2; c.stroke(); c.fillStyle = '#5b3b22'; c.fillRect(0, 7, 6, 4); });
  cv(scene, 'dun_valve', 32, 32, (c) => { ell(c, 16, 16, 13, 13, '#6a5a3a'); ell(c, 16, 16, 9, 9, '#2a241a'); c.strokeStyle = '#c9a85a'; c.lineWidth = 3; for (let a = 0; a < 6.28; a += 1.57) { c.beginPath(); c.moveTo(16, 16); c.lineTo(16 + Math.cos(a) * 13, 16 + Math.sin(a) * 13); c.stroke(); } });
  cv(scene, 'dun_door', 48, 56, (c) => { poly(c, [[2, 56], [2, 22], [24, 2], [46, 22], [46, 56]], '#4a4a52', '#26262c'); poly(c, [[10, 56], [10, 28], [24, 14], [38, 28], [38, 56]], '#0d0b0a'); c.fillStyle = '#ffb347'; c.fillRect(4, 30, 3, 6); c.fillRect(41, 30, 3, 6); });
  cv(scene, 'dun_exit', 32, 20, (c) => { c.fillStyle = '#3a3a42'; c.fillRect(0, 0, 32, 20); c.fillStyle = '#c9a85a'; c.fillRect(4, 6, 24, 8); c.fillStyle = '#26262c'; c.fillRect(8, 8, 16, 4); });
  cv(scene, 'dun_glyph', 28, 28, (c) => { c.strokeStyle = '#7fd6ff'; c.lineWidth = 2; c.beginPath(); c.arc(14, 14, 10, 0, 6.28); c.stroke(); c.beginPath(); c.moveTo(14, 4); c.lineTo(14, 24); c.moveTo(4, 14); c.lineTo(24, 14); c.stroke(); });
}
