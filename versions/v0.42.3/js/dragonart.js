// v0.40.9.5 Borook the little dragon (DRAFT art, drawn in code in the same torn-paper style as the bosses): blue back, yellow belly and wings, about 90 px long.
// Textures: npc_bryn (the follower picture), dragon_bryn (the same, used when you ride him), dragon_bolt (the red fire bolt).
const cut = (c, path, fill, lift = 1) => {
  c.save(); c.translate(2.5 * lift, 4 * lift); c.fillStyle = 'rgba(12,14,24,.30)'; c.beginPath(); path(c); c.fill(); c.restore();
  c.beginPath(); path(c); c.fillStyle = fill; c.fill(); c.lineWidth = 2; c.strokeStyle = 'rgba(255,252,232,.55)'; c.stroke();
};
const dot = (c, x, y, r, col) => { c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
function canvasTex(scene, key, w, h, draw) {
  if (scene.textures.exists(key)) scene.textures.remove(key);
  const t = scene.textures.createCanvas(key, w, h), c = t.getContext(); c.lineJoin = 'round'; c.lineCap = 'round'; draw(c, w, h); t.refresh();
}
export function drawBryn(c) {   // facing right, 2x resolution (220 x 170)
  const BLUE = '#3a78d6', DEEP = '#2a58a8', YEL = '#f2c84b', YEL2 = '#d9a928';
  c.save(); c.fillStyle = 'rgba(10,14,24,.28)'; c.beginPath(); c.ellipse(108, 160, 62, 8, 0, 0, 7); c.fill(); c.restore();
  cut(c, g => { g.moveTo(52, 96); g.bezierCurveTo(26, 98, 12, 118, 6, 140); g.bezierCurveTo(22, 132, 34, 128, 54, 116); g.closePath(); }, DEEP, .9);                       // tail
  cut(c, g => { g.moveTo(8, 134); g.lineTo(0, 122); g.lineTo(18, 124); g.lineTo(14, 142); g.closePath(); }, YEL, .5);                                                  // tail spade
  cut(c, g => { g.moveTo(84, 82); g.bezierCurveTo(60, 20, 96, 4, 140, 14); g.bezierCurveTo(124, 40, 112, 62, 108, 86); g.closePath(); }, YEL, 1.1);                   // far wing (yellow)
  cut(c, g => { g.moveTo(96, 84); g.bezierCurveTo(78, 34, 110, 10, 150, 20); g.bezierCurveTo(140, 46, 124, 66, 118, 90); g.closePath(); }, '#ffe07a', 1.3);            // wing membrane
  c.strokeStyle = 'rgba(120,80,10,.55)'; c.lineWidth = 2.4; for (const [x, y] of [[132, 28], [122, 46], [112, 64]]) { c.beginPath(); c.moveTo(100, 86); c.lineTo(x, y); c.stroke(); }
  cut(c, g => { g.ellipse(100, 108, 56, 34, -0.08, 0, 7); }, BLUE, 1.4);                                                                                                 // body
  cut(c, g => { g.ellipse(104, 122, 46, 18, -0.06, 0, 7); }, YEL, .8);                                                                                                   // belly
  for (let i = 0; i < 6; i++) { c.strokeStyle = 'rgba(160,110,10,.45)'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(66 + i * 15, 112); c.lineTo(70 + i * 15, 130); c.stroke(); }
  cut(c, g => { g.moveTo(138, 96); g.bezierCurveTo(158, 82, 164, 62, 170, 46); g.lineTo(190, 50); g.bezierCurveTo(186, 70, 176, 100, 150, 116); g.closePath(); }, BLUE, 1.1);   // neck
  cut(c, g => { g.ellipse(184, 48, 24, 17, -0.15, 0, 7); }, BLUE, 1.2);                                                                                                  // head
  cut(c, g => { g.moveTo(194, 44); g.bezierCurveTo(212, 42, 220, 50, 218, 58); g.bezierCurveTo(206, 62, 196, 60, 188, 56); g.closePath(); }, '#4a8ae6', .9);              // snout
  cut(c, g => { g.moveTo(190, 56); g.bezierCurveTo(204, 62, 214, 62, 218, 58); g.lineTo(212, 66); g.bezierCurveTo(200, 68, 192, 64, 188, 60); g.closePath(); }, YEL, .5);   // jaw
  cut(c, g => { g.moveTo(172, 34); g.lineTo(168, 12); g.lineTo(182, 28); g.closePath(); }, YEL2, .5); cut(c, g => { g.moveTo(184, 30); g.lineTo(184, 8); g.lineTo(194, 28); g.closePath(); }, YEL2, .5);   // horns
  dot(c, 188, 44, 5, '#fff8e0'); dot(c, 189, 44, 2.8, '#1a2a4a'); dot(c, 209, 52, 1.8, '#1a2a4a');                                                                       // eye, nostril
  cut(c, g => { g.ellipse(118, 140, 11, 14, 0.1, 0, 7); }, DEEP, .7); cut(c, g => { g.ellipse(82, 140, 11, 14, -0.1, 0, 7); }, DEEP, .7);                                 // legs
  for (const x of [112, 126, 76, 90]) dot(c, x, 152, 2.6, '#fff8e0');
  cut(c, g => { g.moveTo(96, 76); g.bezierCurveTo(104, 46, 130, 30, 164, 30); g.bezierCurveTo(144, 50, 126, 70, 112, 90); g.closePath(); }, '#7ab0f6', 1.6);   // near wing (blue, lifted)
  c.strokeStyle = 'rgba(20,50,110,.5)'; c.lineWidth = 2; for (const [x, y] of [[150, 34], [134, 48], [120, 64]]) { c.beginPath(); c.moveTo(100, 82); c.lineTo(x, y); c.stroke(); }
}
export function makeDragonArt(scene) {
  if (scene._dragonArt) return; scene._dragonArt = true;   // once per scene, before the first picture of Borook is placed
  canvasTex(scene, 'dun_bars', 32, 32, c => { c.fillStyle = 'rgba(20,16,12,.55)'; c.fillRect(0, 0, 32, 32); for (const x of [4, 12, 20, 28]) { c.fillStyle = '#6a6a72'; c.fillRect(x - 2, 0, 4, 32); c.fillStyle = '#9a9aa4'; c.fillRect(x - 2, 0, 1.5, 32); } c.fillStyle = '#4a4a52'; c.fillRect(0, 4, 32, 3); c.fillRect(0, 24, 32, 3); });
  canvasTex(scene, 'crest_lion', 56, 64, c => {   // v0.40.9.6: the Lionheart Guild's lion crest, a gold lion's head with a flowing mane on a red shield
    cut(c, g => { g.moveTo(6, 4); g.lineTo(50, 4); g.lineTo(50, 36); g.bezierCurveTo(50, 52, 34, 58, 28, 62); g.bezierCurveTo(22, 58, 6, 52, 6, 36); g.closePath(); }, '#a82a22', .6);
    for (let i = 0; i < 14; i++) { const a = -Math.PI / 2 + (i - 6.5) * 0.42, r0 = 11, r1 = 24; c.fillStyle = i % 2 ? '#e8a82a' : '#f4c84a'; c.beginPath(); c.moveTo(28 + Math.cos(a - .16) * r0, 30 + Math.sin(a - .16) * r0); c.lineTo(28 + Math.cos(a) * r1, 30 + Math.sin(a) * r1); c.lineTo(28 + Math.cos(a + .16) * r0, 30 + Math.sin(a + .16) * r0); c.closePath(); c.fill(); }
    dot(c, 28, 31, 12, '#f4d070'); dot(c, 23, 28, 2, '#3a1a10'); dot(c, 33, 28, 2, '#3a1a10');
    c.fillStyle = '#7a3a1a'; c.beginPath(); c.moveTo(25, 34); c.lineTo(31, 34); c.lineTo(28, 38); c.closePath(); c.fill(); c.strokeStyle = '#7a3a1a'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(28, 38); c.quadraticCurveTo(24, 42, 21, 40); c.moveTo(28, 38); c.quadraticCurveTo(32, 42, 35, 40); c.stroke();
  });
  canvasTex(scene, 'swim_ring', 64, 28, c => { c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 2.4; c.beginPath(); c.ellipse(32, 14, 26, 9, 0, 0, 7); c.stroke(); c.strokeStyle = 'rgba(120,200,240,.6)'; c.lineWidth = 2; c.beginPath(); c.ellipse(32, 14, 18, 6, 0, 0, 7); c.stroke(); });   // v0.42: the ring of water around a swimmer
  for (const key of ['npc_bryn', 'dragon_bryn']) canvasTex(scene, key, 240, 160, c => drawBryn(c));
  // v0.40.9.6.2: Borook's finished papercraft picture (art/borook.png) replaces the code-drawn stand-in as soon as it loads, on the same textures, so nothing already placed breaks
  const im = new Image(); im.onload = () => { for (const key of ['npc_bryn', 'dragon_bryn']) { const t = scene.textures.get(key); if (!t?.getSourceImage) continue; const c = t.getSourceImage().getContext('2d'); c.clearRect(0, 0, 240, 160); c.drawImage(im, 0, 0, 240, 160); t.refresh(); } }; im.src = 'art/borook.png';
  canvasTex(scene, 'dragon_bolt', 40, 24, c => {   // a red fire bolt, pointing right
    const g = c.createRadialGradient(24, 12, 1, 24, 12, 12); g.addColorStop(0, '#fff6c0'); g.addColorStop(.45, '#ff8a2a'); g.addColorStop(1, 'rgba(220,40,10,0)'); c.fillStyle = g; c.beginPath(); c.arc(24, 12, 12, 0, 7); c.fill();
    c.fillStyle = 'rgba(255,90,30,.55)'; c.beginPath(); c.moveTo(0, 12); c.quadraticCurveTo(14, 2, 28, 7); c.lineTo(28, 17); c.quadraticCurveTo(14, 22, 0, 12); c.fill();
    c.fillStyle = '#fff0a0'; c.beginPath(); c.arc(28, 12, 4, 0, 7); c.fill();
  });
}
