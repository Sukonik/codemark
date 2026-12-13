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

// v0.36.6 The Tea Party Guild: seven paper-cut duelists, one painter, a data spec each (data/jon.json duels[*].def.paper).
function paperFigure(scene, key, a) {
  cv(scene, key, 120, 150, (c) => {
    const k = a.tall ? 0 : a.small ? 10 : 4;   // small figures sit lower on the sheet, tall ones fill it
    ell(c, 58, 142, 30, 6, 'rgba(10,14,24,.35)');
    cut(c, g => { g.rect(42, 100 + k, 12, 38 - k); }, '#2a2a34', .6); cut(c, g => { g.rect(62, 100 + k, 12, 38 - k); }, '#2a2a34', .6);
    cut(c, g => { g.ellipse(46, 138, 12, 6, 0, 0, 7); }, '#14141c', .4); cut(c, g => { g.ellipse(68, 138, 12, 6, 0, 0, 7); }, '#14141c', .4);
    if (a.cape) cut(c, g => { g.moveTo(34, 52); g.lineTo(18, 124); g.lineTo(58, 114); g.lineTo(98, 124); g.lineTo(82, 52); g.closePath(); }, a.cape, .8);
    const body = {
      robe: g => { g.moveTo(30, 126); g.bezierCurveTo(26, 90, 30, 60, 40, 48); g.lineTo(76, 48); g.bezierCurveTo(86, 60, 90, 90, 86, 126); g.closePath(); },
      armor: g => { g.moveTo(24, 108); g.bezierCurveTo(20, 76, 26, 54, 36, 46); g.lineTo(80, 46); g.bezierCurveTo(92, 54, 96, 76, 92, 108); g.closePath(); },
      dress: g => { g.moveTo(26, 126); g.bezierCurveTo(32, 98, 36, 70, 42, 48); g.lineTo(74, 48); g.bezierCurveTo(80, 70, 84, 98, 90, 126); g.closePath(); },
      coat: g => { g.moveTo(30, 122); g.bezierCurveTo(26, 90, 30, 58, 40, 46); g.lineTo(76, 46); g.bezierCurveTo(86, 58, 90, 90, 86, 122); g.closePath(); },
      jacket: g => { g.moveTo(32, 112 + k / 2); g.bezierCurveTo(28, 84, 30, 60, 40, 48 + k / 2); g.lineTo(76, 48 + k / 2); g.bezierCurveTo(86, 60, 88, 84, 84, 112 + k / 2); g.closePath(); }
    }[a.coat] || (g => { g.rect(34, 48, 48, 66); });
    cut(c, body, a.coatc, 1.1);
    cut(c, g => { g.moveTo(34, 96); g.lineTo(82, 96); g.lineTo(84, 104); g.lineTo(32, 104); g.closePath(); }, a.trim, .7);                 // the trim band
    c.strokeStyle = a.trim; c.lineWidth = 3; c.beginPath(); c.moveTo(58, 48); c.lineTo(58, 100); c.stroke();                                  // the front seam
    cut(c, g => { g.ellipse(34, 58, 10, 9, 0, 0, 7); }, a.trim, .8); cut(c, g => { g.ellipse(82, 58, 10, 9, 0, 0, 7); }, a.trim, .8);        // shoulders
    cut(c, g => { g.ellipse(58, 32, 16, 18, 0, 0, 7); }, a.skin, 1);
    const hair = {
      short: g => { g.moveTo(40, 34); g.bezierCurveTo(36, 8, 80, 8, 76, 34); g.lineTo(70, 24); g.bezierCurveTo(60, 18, 54, 18, 46, 24); g.closePath(); },
      spiky: g => { g.moveTo(38, 36); g.lineTo(34, 8); g.lineTo(48, 22); g.lineTo(54, 2); g.lineTo(62, 22); g.lineTo(76, 6); g.lineTo(78, 36); g.lineTo(70, 22); g.lineTo(46, 22); g.closePath(); },
      pixie: g => { g.moveTo(40, 38); g.bezierCurveTo(36, 12, 80, 10, 76, 38); g.lineTo(72, 26); g.lineTo(60, 20); g.lineTo(46, 28); g.closePath(); },
      long: g => { g.moveTo(40, 34); g.bezierCurveTo(30, 6, 86, 6, 76, 34); g.lineTo(84, 78); g.lineTo(72, 70); g.lineTo(70, 30); g.lineTo(46, 30); g.lineTo(44, 70); g.lineTo(32, 78); g.closePath(); },
      slick: g => { g.moveTo(40, 34); g.bezierCurveTo(34, 6, 84, 6, 76, 32); g.lineTo(70, 20); g.bezierCurveTo(58, 14, 50, 16, 44, 26); g.closePath(); },
      ponytail: g => { g.moveTo(40, 34); g.bezierCurveTo(34, 8, 82, 8, 76, 34); g.lineTo(70, 22); g.lineTo(46, 22); g.closePath(); g.moveTo(76, 22); g.bezierCurveTo(104, 14, 100, 56, 86, 66); g.lineTo(84, 54); g.bezierCurveTo(92, 44, 90, 28, 76, 30); g.closePath(); },
      bob: g => { g.moveTo(38, 38); g.bezierCurveTo(30, 8, 86, 8, 78, 38); g.lineTo(80, 54); g.lineTo(70, 46); g.lineTo(70, 28); g.lineTo(46, 28); g.lineTo(46, 46); g.lineTo(36, 54); g.closePath(); }
    }[a.style] || (g => { g.ellipse(58, 22, 20, 12, 0, 0, 7); });
    cut(c, hair, a.hair, .6);
    dot(c, 52, 34, 2, '#1a1a22'); dot(c, 64, 34, 2, '#1a1a22');
    if (a.glasses) { c.strokeStyle = '#202028'; c.lineWidth = 2; c.beginPath(); c.arc(52, 34, 5, 0, 7); c.moveTo(63, 34); c.arc(64, 34, 5, 0, 7); c.moveTo(57, 34); c.lineTo(59, 34); c.stroke(); }
    if (a.scarf) { cut(c, g => { g.moveTo(44, 48); g.lineTo(72, 48); g.lineTo(76, 58); g.lineTo(78, 100); g.lineTo(70, 98); g.lineTo(68, 58); g.lineTo(46, 58); g.closePath(); }, a.scarf, .7); }
    if (a.ribbon) { cut(c, g => { g.moveTo(44, 50); g.lineTo(58, 56); g.lineTo(72, 50); g.lineTo(72, 62); g.lineTo(58, 60); g.lineTo(44, 62); g.closePath(); }, a.ribbon, .6); }
    const pc = a.propc, ln = (x1, y1, x2, y2, w, col) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); };
    ln(92, 92, 108, 82, 6, 'rgba(12,14,24,.3)');
    if (a.prop === 'wand') { ln(90, 92, 108, 76, 4, '#d8d8e4'); dot(c, 111, 74, 6, 'rgba(143,184,255,.45)'); dot(c, 111, 74, 3, pc); }
    else if (a.prop === 'shield') { cut(c, g => { g.moveTo(88, 62); g.lineTo(112, 62); g.lineTo(112, 100); g.lineTo(100, 118); g.lineTo(88, 100); g.closePath(); }, pc, 1); ln(100, 66, 100, 112, 3, '#7a5a3a'); }
    else if (a.prop === 'knives') { ln(88, 96, 110, 74, 4, pc); ln(90, 100, 112, 90, 4, pc); dot(c, 88, 96, 3, '#d03a3a'); }
    else if (a.prop === 'staff') { ln(92, 126, 92, 36, 5, '#8a6a3a'); cut(c, g => { g.ellipse(92, 32, 9, 8, 0, 0, 7); }, pc, .8); dot(c, 92, 32, 3, '#fff6c8'); }
    else if (a.prop === 'estoc') { ln(86, 100, 114, 36, 3, pc); ln(82, 98, 96, 104, 4, '#d8c070'); }
    else if (a.prop === 'katana') { ln(88, 100, 114, 30, 4, pc); ln(84, 100, 94, 104, 5, '#e08030'); }
    else if (a.prop === 'bow') { c.strokeStyle = pc; c.lineWidth = 4; c.beginPath(); c.arc(88, 76, 24, -1.1, 1.1); c.stroke(); ln(99, 54, 99, 98, 1.5, '#ffe8ff'); dot(c, 100, 44, 3, '#fff0a0'); }
  });
}
export function makeBossArt(scene, recipe, duels) {
  for (const d of Object.values(duels || {})) if (d?.def?.paper) paperFigure(scene, 'boss_' + d.def.art, d.def.paper);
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
  // A torch bracket flame, a blade trap, a valve wheel and lava.
  cv(scene, 'dun_blade', 40, 18, (c) => { c.fillStyle = '#9aa4ab'; c.beginPath(); c.moveTo(0, 9); c.lineTo(14, 1); c.lineTo(40, 9); c.lineTo(14, 17); c.closePath(); c.fill(); c.strokeStyle = '#3a4046'; c.lineWidth = 2; c.stroke(); c.fillStyle = '#5b3b22'; c.fillRect(0, 7, 6, 4); });
  cv(scene, 'dun_valve', 32, 32, (c) => { ell(c, 16, 16, 13, 13, '#6a5a3a'); ell(c, 16, 16, 9, 9, '#2a241a'); c.strokeStyle = '#c9a85a'; c.lineWidth = 3; for (let a = 0; a < 6.28; a += 1.57) { c.beginPath(); c.moveTo(16, 16); c.lineTo(16 + Math.cos(a) * 13, 16 + Math.sin(a) * 13); c.stroke(); } });
  cv(scene, 'dun_door', 48, 56, (c) => { poly(c, [[2, 56], [2, 22], [24, 2], [46, 22], [46, 56]], '#4a4a52', '#26262c'); poly(c, [[10, 56], [10, 28], [24, 14], [38, 28], [38, 56]], '#0d0b0a'); c.fillStyle = '#ffb347'; c.fillRect(4, 30, 3, 6); c.fillRect(41, 30, 3, 6); });
  cv(scene, 'dun_exit', 32, 20, (c) => { c.fillStyle = '#3a3a42'; c.fillRect(0, 0, 32, 20); c.fillStyle = '#c9a85a'; c.fillRect(4, 6, 24, 8); c.fillStyle = '#26262c'; c.fillRect(8, 8, 16, 4); });
  cv(scene, 'dun_glyph', 28, 28, (c) => { c.strokeStyle = '#7fd6ff'; c.lineWidth = 2; c.beginPath(); c.arc(14, 14, 10, 0, 6.28); c.stroke(); c.beginPath(); c.moveTo(14, 4); c.lineTo(14, 24); c.moveTo(4, 14); c.lineTo(24, 14); c.stroke(); });
}
