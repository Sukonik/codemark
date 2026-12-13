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
  // Urulok, the Great Fire Drake (v0.36.9): a crimson drake the size of a hill, gold plates over a gem-crusted belly, one patch over his heart hidden by shifting gold, eyes gold on the inside.
  cv(scene, 'boss_urulok', 320, 244, (c) => {
    ell(c, 160, 232, 132, 10, 'rgba(10,14,24,.45)');
    cut(c, g => { g.moveTo(40, 200); g.bezierCurveTo(10, 186, -4, 150, 14, 116); g.bezierCurveTo(24, 150, 44, 160, 70, 156); g.closePath(); }, '#6e1d1a', 1);                                       // tail
    cut(c, g => { g.moveTo(22, 196); g.lineTo(2, 190); g.lineTo(20, 176); g.closePath(); }, '#e0b43a', .6);                                                                                 // tail spade
    cut(c, g => { g.moveTo(96, 120); g.bezierCurveTo(70, 40, 120, 6, 176, 12); g.bezierCurveTo(150, 40, 152, 76, 160, 110); g.closePath(); }, '#7e2420', 1.2);                              // back wing
    cut(c, g => { g.moveTo(190, 112); g.bezierCurveTo(206, 34, 262, 8, 304, 40); g.bezierCurveTo(268, 58, 254, 84, 246, 116); g.closePath(); }, '#8f2a24', 1.2);                           // front wing
    c.strokeStyle = '#4a100e'; c.lineWidth = 3; for (const [a, b, d, e] of [[112, 110, 92, 56], [136, 108, 142, 38], [210, 108, 232, 40], [232, 110, 282, 52]]) { c.beginPath(); c.moveTo(a, b); c.lineTo(d, e); c.stroke(); }   // wing bones
    for (const x of [92, 134, 184, 226]) cut(c, g => { g.moveTo(x, 214); g.lineTo(x + 2, 168); g.lineTo(x + 30, 168); g.lineTo(x + 34, 214); g.closePath(); }, '#5a1614', .8);              // legs
    for (const x of [90, 132, 182, 224]) for (let i = 0; i < 3; i++) cut(c, g => { g.moveTo(x + i * 10, 212); g.lineTo(x + i * 10 + 4, 226); g.lineTo(x + i * 10 + 8, 212); g.closePath(); }, '#e8d8a8', .3);   // claws
    cut(c, g => { g.moveTo(40, 170); g.bezierCurveTo(30, 100, 80, 72, 150, 76); g.bezierCurveTo(222, 70, 270, 96, 268, 150); g.bezierCurveTo(240, 206, 100, 214, 40, 170); }, '#9a2a22', 1.4);          // body
    c.strokeStyle = 'rgba(60,10,8,.55)'; c.lineWidth = 3; for (let y = 94; y < 160; y += 16) for (let x = 54 + (y % 32 ? 0 : 9); x < 250; x += 18) { c.beginPath(); c.arc(x, y, 8, 0, Math.PI); c.stroke(); }   // scales
    cut(c, g => { g.moveTo(88, 176); g.bezierCurveTo(100, 200, 220, 204, 252, 168); g.bezierCurveTo(230, 150, 110, 150, 88, 176); }, '#e0b43a', 1);                                          // the gold belly plates
    for (const [x, y, col] of [[112, 180, '#ff5a7a'], [140, 186, '#6fe0ff'], [168, 187, '#ffffff'], [196, 184, '#7fff9a'], [224, 176, '#ff5a7a'], [126, 172, '#c8a0ff'], [210, 170, '#6fe0ff']]) cut(c, g => { g.moveTo(x - 6, y); g.lineTo(x, y - 9); g.lineTo(x + 6, y); g.lineTo(x, y + 7); g.closePath(); }, col, .3);   // gems
    cut(c, g => { g.ellipse(236, 130, 26, 22, -0.2, 0, 7); }, '#2a0a08', .6);                                                                                                               // the bare patch over his heart
    const gl = c.createRadialGradient(236, 130, 2, 236, 130, 34); gl.addColorStop(0, 'rgba(255,230,140,.9)'); gl.addColorStop(.5, 'rgba(255,120,30,.5)'); gl.addColorStop(1, 'rgba(255,60,0,0)'); c.fillStyle = gl; c.fillRect(196, 94, 80, 72);
    for (const [x, y, r] of [[222, 120, 14], [244, 118, 12], [232, 140, 13], [250, 136, 10]]) cut(c, g => { g.ellipse(x, y, r, r * .8, 0.4, 0, 7); }, '#e0b43a', .8);    // gold plates sliding over it
    cut(c, g => { g.moveTo(236, 104); g.bezierCurveTo(260, 70, 270, 40, 276, 30); g.lineTo(296, 36); g.bezierCurveTo(290, 70, 280, 104, 264, 120); g.closePath(); }, '#9a2a22', 1.1);               // neck
    cut(c, g => { g.moveTo(268, 20); g.bezierCurveTo(284, 4, 312, 12, 318, 34); g.lineTo(296, 50); g.lineTo(272, 44); g.closePath(); }, '#b03228', 1.3);                                   // head
    cut(c, g => { g.moveTo(272, 24); g.lineTo(258, 2); g.lineTo(284, 14); g.closePath(); }, '#e8d8a8', .5); cut(c, g => { g.moveTo(290, 14); g.lineTo(290, -6); g.lineTo(304, 14); g.closePath(); }, '#e8d8a8', .5);   // horns
    cut(c, g => { g.moveTo(278, 46); g.lineTo(312, 46); g.bezierCurveTo(314, 56, 296, 62, 282, 56); g.closePath(); }, '#7e2420', .9);                                                   // jaw
    cut(c, g => { g.moveTo(284, 26); g.lineTo(300, 24); g.lineTo(298, 32); g.lineTo(284, 32); g.closePath(); }, '#ffd36a', .2); dot(c, 292, 28, 2, '#2a0a08');                                  // the gold eye
    for (const [x, y] of [[110, 76], [150, 70], [190, 72], [230, 82], [70, 96]]) cut(c, g => { g.moveTo(x - 6, y + 4); g.lineTo(x, y - 14); g.lineTo(x + 6, y + 4); g.closePath(); }, '#5a1614', .4);   // back spikes
  });
  // The Old Kapre (v0.36.10): a huge shaggy bark-brown giant sitting in a balete tree's lap, with a glowing cigar ember on his chest.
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
  // A torch bracket flame, a blade trap, a valve wheel and lava.
  cv(scene, 'dun_blade', 40, 18, (c) => { c.fillStyle = '#9aa4ab'; c.beginPath(); c.moveTo(0, 9); c.lineTo(14, 1); c.lineTo(40, 9); c.lineTo(14, 17); c.closePath(); c.fill(); c.strokeStyle = '#3a4046'; c.lineWidth = 2; c.stroke(); c.fillStyle = '#5b3b22'; c.fillRect(0, 7, 6, 4); });
  cv(scene, 'dun_valve', 32, 32, (c) => { ell(c, 16, 16, 13, 13, '#6a5a3a'); ell(c, 16, 16, 9, 9, '#2a241a'); c.strokeStyle = '#c9a85a'; c.lineWidth = 3; for (let a = 0; a < 6.28; a += 1.57) { c.beginPath(); c.moveTo(16, 16); c.lineTo(16 + Math.cos(a) * 13, 16 + Math.sin(a) * 13); c.stroke(); } });
  cv(scene, 'dun_door', 48, 56, (c) => { poly(c, [[2, 56], [2, 22], [24, 2], [46, 22], [46, 56]], '#4a4a52', '#26262c'); poly(c, [[10, 56], [10, 28], [24, 14], [38, 28], [38, 56]], '#0d0b0a'); c.fillStyle = '#ffb347'; c.fillRect(4, 30, 3, 6); c.fillRect(41, 30, 3, 6); });
  cv(scene, 'dun_exit', 32, 20, (c) => { c.fillStyle = '#3a3a42'; c.fillRect(0, 0, 32, 20); c.fillStyle = '#c9a85a'; c.fillRect(4, 6, 24, 8); c.fillStyle = '#26262c'; c.fillRect(8, 8, 16, 4); });
  cv(scene, 'dun_glyph', 28, 28, (c) => { c.strokeStyle = '#7fd6ff'; c.lineWidth = 2; c.beginPath(); c.arc(14, 14, 10, 0, 6.28); c.stroke(); c.beginPath(); c.moveTo(14, 4); c.lineTo(14, 24); c.moveTo(4, 14); c.lineTo(24, 14); c.stroke(); });
}
