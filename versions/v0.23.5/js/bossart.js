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

export function makeBossArt(scene) {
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
  // Jon Saphir (v0.23.3): a quiet traveler in a midnight coat with cyan glyphs stitched along the hem, silver coming into dark hair, and a phone glowing at his chest.
  cv(scene, 'boss_jon_saphir', 120, 150, (c) => {
    // Matches docs/concepts/travelers.svg: round face, tan skin, dark swept hair with a silver streak, midnight travel coat with cyan glyphs, the phone at his chest.
    ell(c, 60, 142, 32, 6, 'rgba(10,14,24,.35)');
    cut(c, g => { g.rect(44, 108, 14, 30); }, '#1c2236', .6); cut(c, g => { g.rect(64, 108, 14, 30); }, '#1c2236', .6);
    cut(c, g => { g.ellipse(50, 138, 13, 6, 0, 0, 7); }, '#10141f', .4); cut(c, g => { g.ellipse(72, 138, 13, 6, 0, 0, 7); }, '#10141f', .4);
    cut(c, g => { g.moveTo(14, 126); g.bezierCurveTo(16, 74, 36, 64, 60, 62); g.bezierCurveTo(84, 64, 104, 74, 106, 126); g.closePath(); }, '#24304e', 1.1);   // the midnight coat, wide shoulders
    c.strokeStyle = '#5fe6f2'; c.lineWidth = 2; for (const x of [22, 38, 54, 70, 86]) { c.beginPath(); c.moveTo(x, 122); c.lineTo(x + 4, 113); c.lineTo(x + 8, 122); c.stroke(); }   // cyan glyph hem
    cut(c, g => { g.ellipse(60, 40, 28, 28, 0, 0, 7); }, '#d9b38a', 1);                                                                           // round face
    cut(c, g => { g.moveTo(30, 44); g.bezierCurveTo(26, 4, 94, 4, 90, 44); g.lineTo(78, 24); g.lineTo(44, 24); g.closePath(); }, '#252d30', .6);   // dark swept hair
    c.strokeStyle = '#d8dde6'; c.lineWidth = 4; c.beginPath(); c.moveTo(42, 18); c.quadraticCurveTo(58, 10, 74, 18); c.stroke();                  // the silver streak
    dot(c, 50, 42, 2.5, '#1a1a22'); dot(c, 70, 42, 2.5, '#1a1a22');
    c.strokeStyle = '#7a4a3a'; c.lineWidth = 2; c.beginPath(); c.moveTo(54, 54); c.quadraticCurveTo(60, 58, 66, 54); c.stroke();
    cut(c, g => { g.roundRect ? g.roundRect(70, 80, 24, 34, 4) : g.rect(70, 80, 24, 34); }, '#111c21', .6);                                       // the phone
    c.strokeStyle = '#a3d2c6'; c.lineWidth = 2; c.strokeRect(70, 80, 24, 34);
    dot(c, 82, 97, 9, 'rgba(95,230,242,.35)'); dot(c, 82, 97, 4, '#9ff4ff');                                                                      // its glow
  });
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
  // A torch bracket flame, a blade trap, a valve wheel and lava.
  cv(scene, 'dun_blade', 40, 18, (c) => { c.fillStyle = '#9aa4ab'; c.beginPath(); c.moveTo(0, 9); c.lineTo(14, 1); c.lineTo(40, 9); c.lineTo(14, 17); c.closePath(); c.fill(); c.strokeStyle = '#3a4046'; c.lineWidth = 2; c.stroke(); c.fillStyle = '#5b3b22'; c.fillRect(0, 7, 6, 4); });
  cv(scene, 'dun_valve', 32, 32, (c) => { ell(c, 16, 16, 13, 13, '#6a5a3a'); ell(c, 16, 16, 9, 9, '#2a241a'); c.strokeStyle = '#c9a85a'; c.lineWidth = 3; for (let a = 0; a < 6.28; a += 1.57) { c.beginPath(); c.moveTo(16, 16); c.lineTo(16 + Math.cos(a) * 13, 16 + Math.sin(a) * 13); c.stroke(); } });
  cv(scene, 'dun_door', 48, 56, (c) => { poly(c, [[2, 56], [2, 22], [24, 2], [46, 22], [46, 56]], '#4a4a52', '#26262c'); poly(c, [[10, 56], [10, 28], [24, 14], [38, 28], [38, 56]], '#0d0b0a'); c.fillStyle = '#ffb347'; c.fillRect(4, 30, 3, 6); c.fillRect(41, 30, 3, 6); });
  cv(scene, 'dun_exit', 32, 20, (c) => { c.fillStyle = '#3a3a42'; c.fillRect(0, 0, 32, 20); c.fillStyle = '#c9a85a'; c.fillRect(4, 6, 24, 8); c.fillStyle = '#26262c'; c.fillRect(8, 8, 16, 4); });
  cv(scene, 'dun_glyph', 28, 28, (c) => { c.strokeStyle = '#7fd6ff'; c.lineWidth = 2; c.beginPath(); c.arc(14, 14, 10, 0, 6.28); c.stroke(); c.beginPath(); c.moveTo(14, 4); c.lineTo(14, 24); c.moveTo(4, 14); c.lineTo(24, 14); c.stroke(); });
}
