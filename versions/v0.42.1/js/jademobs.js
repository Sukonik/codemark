// v0.38.33 Jade Sea life (DRAFT art): six sea creatures drawn in code as layered paper cut-outs, like the other sea mobs. Texture keys sm_<id>.
// Drawn at 2x and shown at half size. Stats live in data/items.json (enemies) and spawns in data/world.json.
const W = 64, H = 48;
const dark = (hex, k) => { const n = parseInt(hex.slice(1), 16), f = c => Math.max(0, Math.round(c * (1 - k))); return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`; };
const cut = (c, path, fill, lift = 1) => { c.save(); c.translate(1.4 * lift, 2.2 * lift); c.fillStyle = 'rgba(8,24,40,.28)'; c.beginPath(); path(c); c.fill(); c.restore(); c.beginPath(); path(c); c.fillStyle = fill; c.fill(); c.lineWidth = 1.4; c.strokeStyle = fill.startsWith('#') ? dark(fill, 0.5) : '#2a3a48'; c.stroke(); };
const dot = (c, x, y, r, col) => { c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
const PAINT = {
  jade_koi(c) {
    cut(c, p => { p.moveTo(8, 24); p.quadraticCurveTo(16, 12, 36, 14); p.quadraticCurveTo(50, 16, 52, 24); p.quadraticCurveTo(50, 34, 34, 36); p.quadraticCurveTo(16, 36, 8, 24); }, '#f0a040');
    cut(c, p => { p.moveTo(8, 24); p.lineTo(-2, 12); p.quadraticCurveTo(4, 24, -2, 36); p.closePath(); }, '#ffd8a0', 0.6);
    cut(c, p => { p.moveTo(28, 16); p.quadraticCurveTo(34, 6, 42, 14); p.closePath(); }, '#ffe0b0', 0.6);
    for (const [x, y, r] of [[24, 22, 4.6], [34, 28, 3.6], [40, 20, 3]]) dot(c, x, y, r, '#fff6e8'); dot(c, 46, 22, 2.2, '#1a2a30'); dot(c, 46, 21.4, 0.8, '#fff');
    c.strokeStyle = '#e07a20'; c.lineWidth = 1; c.beginPath(); c.moveTo(52, 25); c.quadraticCurveTo(58, 28, 58, 32); c.stroke();
  },
  glass_prawn(c) {
    cut(c, p => { p.moveTo(12, 30); p.quadraticCurveTo(10, 14, 28, 14); p.quadraticCurveTo(44, 14, 46, 26); p.quadraticCurveTo(42, 34, 30, 32); p.quadraticCurveTo(22, 30, 20, 34); p.quadraticCurveTo(16, 38, 12, 30); }, 'rgba(255,190,200,.95)');
    c.strokeStyle = '#ff8a9a'; c.lineWidth = 1; for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(18 + i * 5.6, 16 + i * 1.4); c.quadraticCurveTo(22 + i * 5.6, 24, 18 + i * 5.2, 30 - i * 0.8); c.stroke(); }
    cut(c, p => { p.moveTo(12, 30); p.lineTo(4, 38); p.lineTo(10, 40); p.lineTo(16, 34); p.closePath(); }, '#ffd0d8', 0.6);
    c.strokeStyle = '#ff8a9a'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(46, 22); c.quadraticCurveTo(56, 16, 62, 20); c.moveTo(46, 25); c.quadraticCurveTo(56, 26, 62, 30); c.stroke(); dot(c, 41, 20, 2, '#2a1a20');
  },
  lantern_ray(c) {
    cut(c, p => { p.moveTo(32, 8); p.quadraticCurveTo(58, 16, 62, 26); p.quadraticCurveTo(46, 30, 32, 40); p.quadraticCurveTo(18, 30, 2, 26); p.quadraticCurveTo(6, 16, 32, 8); }, '#4a8aa8');
    c.fillStyle = 'rgba(255,240,170,.35)'; c.beginPath(); c.arc(32, 26, 12, 0, 7); c.fill(); dot(c, 32, 26, 5, '#ffe9a0'); dot(c, 32, 26, 2.4, '#fff8d8');
    c.strokeStyle = '#5a7a8a'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(32, 40); c.quadraticCurveTo(30, 46, 38, 48); c.stroke(); dot(c, 38, 47, 2, '#ffe9a0');
    dot(c, 24, 18, 1.8, '#10202a'); dot(c, 40, 18, 1.8, '#10202a');
  },
  jade_crab(c) {
    cut(c, p => { p.moveTo(10, 30); p.quadraticCurveTo(8, 14, 32, 12); p.quadraticCurveTo(56, 14, 54, 30); p.quadraticCurveTo(50, 40, 32, 40); p.quadraticCurveTo(14, 40, 10, 30); }, '#3a9a6a');
    c.strokeStyle = '#2a6a48'; c.lineWidth = 1.2; for (const x of [22, 32, 42]) { c.beginPath(); c.moveTo(x, 16); c.lineTo(x, 36); c.stroke(); }
    for (const sx of [-1, 1]) { const x0 = sx < 0 ? 8 : 56; cut(c, p => { p.moveTo(x0, 28); p.lineTo(x0 + sx * 8, 16); p.quadraticCurveTo(x0 + sx * 16, 10, x0 + sx * 14, 20); p.lineTo(x0 + sx * 8, 26); p.closePath(); }, '#5acd8a', 0.7); }
    dot(c, 26, 20, 2.4, '#fff'); dot(c, 38, 20, 2.4, '#fff'); dot(c, 26, 20.4, 1, '#10202a'); dot(c, 38, 20.4, 1, '#10202a');
  },
  whisper_eel(c) {
    cut(c, p => { p.moveTo(4, 36); p.bezierCurveTo(12, 14, 24, 40, 34, 22); p.bezierCurveTo(42, 10, 52, 22, 58, 14); p.lineTo(60, 20); p.bezierCurveTo(50, 32, 42, 22, 34, 34); p.bezierCurveTo(24, 46, 14, 22, 8, 42); p.closePath(); }, '#2a6a7a');
    cut(c, p => { p.moveTo(54, 18); p.quadraticCurveTo(62, 10, 62, 22); p.quadraticCurveTo(58, 26, 54, 20); p.closePath(); }, '#3a8a9a', 0.6);
    dot(c, 58, 17, 1.8, '#e8f8ff'); c.strokeStyle = 'rgba(200,240,255,.8)'; c.lineWidth = 1; c.beginPath(); c.moveTo(60, 20); c.quadraticCurveTo(64, 28, 58, 32); c.stroke();
    c.strokeStyle = 'rgba(220,250,255,.5)'; c.lineWidth = 0.8; for (const [x, y] of [[16, 28], [30, 26], [44, 18]]) { c.beginPath(); c.arc(x, y, 3, 0, 7); c.stroke(); }
  },
  tide_warden(c) {
    cut(c, p => { p.moveTo(4, 30); p.quadraticCurveTo(6, 8, 32, 6); p.quadraticCurveTo(58, 8, 60, 30); p.quadraticCurveTo(56, 42, 32, 44); p.quadraticCurveTo(8, 42, 4, 30); }, '#3a8a72');
    for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) cut(c, p => { p.arc(14 + j * 12 + (i % 2) * 6, 14 + i * 9, 5.4, 0, 7); }, ['#6ad0a0', '#4ab08a'][(i + j) % 2], 0.4);
    cut(c, p => { p.moveTo(28, 8); p.lineTo(32, -2); p.lineTo(36, 8); p.closePath(); }, '#e8d098', 0.7);
    cut(c, p => { p.moveTo(2, 30); p.lineTo(-6, 22); p.lineTo(-4, 38); p.closePath(); }, '#2a6a58', 0.6); cut(c, p => { p.moveTo(62, 30); p.lineTo(70, 22); p.lineTo(68, 38); p.closePath(); }, '#2a6a58', 0.6);
    dot(c, 24, 34, 3, '#ffe9a0'); dot(c, 40, 34, 3, '#ffe9a0'); dot(c, 24, 34, 1.2, '#10202a'); dot(c, 40, 34, 1.2, '#10202a');
  },
  mist_deer(c) {   // v0.38.34: a land animal of the Jade Heartland, same paper-cut style
    cut(c, p => { p.moveTo(14, 20); p.quadraticCurveTo(30, 12, 46, 20); p.quadraticCurveTo(50, 30, 44, 32); p.quadraticCurveTo(30, 36, 16, 32); p.quadraticCurveTo(10, 28, 14, 20); }, '#b89868');
    for (const x of [18, 24, 38, 44]) cut(c, p => { p.rect(x, 30, 3, 14); }, '#8a6a42', 0.5);
    cut(c, p => { p.moveTo(42, 20); p.lineTo(50, 8); p.lineTo(58, 12); p.lineTo(56, 22); p.lineTo(46, 26); p.closePath(); }, '#c8a878');
    c.strokeStyle = '#6a4a2a'; c.lineWidth = 1.6; for (const [x, y] of [[50, 8], [55, 11]]) { c.beginPath(); c.moveTo(x, y); c.lineTo(x - 3, y - 7); c.lineTo(x - 6, y - 6); c.moveTo(x - 3, y - 7); c.lineTo(x - 1, y - 11); c.stroke(); }
    for (const [x, y] of [[24, 22], [30, 25], [36, 21], [20, 27]]) dot(c, x, y, 1.5, '#fff1d0'); dot(c, 54, 14, 1.4, '#1a1a20'); dot(c, 58, 16, 1.2, '#3a2a20'); dot(c, 13, 22, 3, '#f4ecd8');
  },
};
export const JADE_MOBS = Object.keys(PAINT);
export function makeJadeMobs(scene) {
  for (const id of JADE_MOBS) {
    const key = 'sm_' + id; if (scene.textures.exists(key)) scene.textures.remove(key);
    const t = scene.textures.createCanvas(key, W * 2, H * 2), c = t.getContext('2d'); c.scale(2, 2); c.lineJoin = 'round'; c.lineCap = 'round'; PAINT[id](c); t.refresh();
  }
}
