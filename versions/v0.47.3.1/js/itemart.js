// v0.12.7 paper-cut item icons. Every item is a few flat sheets of coloured paper:
// a cast shadow (light from the upper left), a darker under-sheet, the face sheet, a lighter cut-out highlight and a little seeded grain.
// Drawn in plain canvas, cached as data URLs. An item picks its shape with `icon` and its colour with `color`.
const cache = {};
const hex = h => { h = h.replace('#', ''); if (h.length === 3) h = [...h].map(c => c + c).join(''); return [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)); };
const toHex = a => '#' + a.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
export const shade = (h, k) => toHex(hex(h).map(v => k < 0 ? v * (1 + k) : v + (255 - v) * k));
const rng = seed => () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296;
const hash = t => { let h = 5; for (const c of String(t)) h = (h * 33 + c.charCodeAt(0)) >>> 0; return h; };

// one sheet: shadow, under-sheet, face, highlight
function sheet(ctx, path, color, o = {}) {
  ctx.save(); ctx.shadowColor = 'rgba(20,12,4,.38)'; ctx.shadowBlur = 1.6; ctx.shadowOffsetX = 0.8; ctx.shadowOffsetY = 1.4;
  ctx.fillStyle = shade(color, -0.32); ctx.fill(path); ctx.restore();                                        // under-sheet, a hair larger look via offset
  ctx.save(); ctx.translate(-0.6, -0.6); ctx.fillStyle = color; ctx.fill(path); ctx.restore();             // face sheet sits up and left of the under-sheet
  if (o.hi !== false) { ctx.save(); ctx.translate(-0.6, -0.6); ctx.clip(path); ctx.fillStyle = shade(color, 0.28); ctx.globalAlpha = 0.55; ctx.beginPath(); ctx.ellipse(11, 9, 7, 4, -0.6, 0, 6.3); ctx.fill(); ctx.restore(); }
}
const P = f => { const p = new Path2D(); f(p); return p; };
const circ = (x, y, r) => P(p => p.arc(x, y, r, 0, 6.3));
const ell = (x, y, rx, ry, rot = 0) => P(p => p.ellipse(x, y, rx, ry, rot, 0, 6.3));
const poly = pts => P(p => { p.moveTo(...pts[0]); for (const q of pts.slice(1)) p.lineTo(...q); p.closePath(); });
const GREEN = '#3f8a3a';
function stem(ctx, x, y, c = '#5a3b22') { ctx.strokeStyle = c; ctx.lineWidth = 2; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 1, y - 5); ctx.stroke(); }
function leafAt(ctx, x, y, rot, c = GREEN) { sheet(ctx, ell(x, y, 5, 2.4, rot), c, { hi: false }); }

const SHAPES = {
  watch(ctx, c) { sheet(ctx, poly([[12, 2], [20, 2], [20, 30], [12, 30]]), '#4a5a52'); sheet(ctx, circ(16, 16, 8.5), '#dfe6e2'); sheet(ctx, circ(16, 16, 6.2), '#1f2e28', { hi: false }); sheet(ctx, poly([[15, 11], [17, 11], [17, 17], [15, 17]]), c, { hi: false }); sheet(ctx, poly([[16, 15], [21, 15], [21, 17], [16, 17]]), c, { hi: false }); },   // v0.39.3.3: the Digital Bio-Based Watch
  watchcalc(ctx, c) { sheet(ctx, poly([[11, 2], [21, 2], [21, 30], [11, 30]]), '#b8862a'); sheet(ctx, poly([[7, 9], [25, 9], [25, 23], [7, 23]]), c); sheet(ctx, poly([[9, 11], [23, 11], [23, 14], [9, 14]]), '#2a3a2a', { hi: false }); for (const x of [10, 14, 18, 22]) for (const y of [16, 19.5]) sheet(ctx, circ(x, y, 1.3), '#5a3b22', { hi: false }); },   // the 8 Digit Calculator Resin Watch
  drive(ctx, c) { sheet(ctx, poly([[10, 12], [22, 12], [22, 28], [10, 28]]), c); sheet(ctx, poly([[12, 4], [20, 4], [20, 12], [12, 12]]), '#c9ced6', { hi: false }); sheet(ctx, circ(14.2, 7.6, 1.1), '#2a3040', { hi: false }); sheet(ctx, circ(17.8, 7.6, 1.1), '#2a3040', { hi: false }); sheet(ctx, poly([[13, 19], [19, 19], [19, 24], [13, 24]]), '#7ad0e8', { hi: false }); },   // v0.39.3.2: the USB-C Traveler Thumb Drive
  round(ctx, c) { sheet(ctx, circ(16, 18, 10.5), c); stem(ctx, 16, 8); leafAt(ctx, 21, 8, -0.5); },
  pear(ctx, c) { sheet(ctx, ell(16, 22, 9, 8), c); sheet(ctx, ell(16, 12, 5.5, 6.5), c, { hi: false }); stem(ctx, 16, 7); leafAt(ctx, 21, 7, -0.4); },
  lemon(ctx, c) { sheet(ctx, ell(16, 17, 12.5, 8.5, -0.3), c); sheet(ctx, circ(4.4, 20.4, 2), c, { hi: false }); sheet(ctx, circ(27.6, 13.6, 2), c, { hi: false }); },
  cluster(ctx, c) { for (const [x, y] of [[10, 14], [17, 12], [23, 15], [12, 20], [19, 19], [15, 25], [22, 23]]) sheet(ctx, circ(x, y, 4.6), c, { hi: false }); stem(ctx, 17, 9); leafAt(ctx, 22, 8, -0.4); },
  berry(ctx, c, ctx2) { sheet(ctx, P(p => { p.moveTo(16, 28); p.bezierCurveTo(4, 20, 5, 9, 16, 11); p.bezierCurveTo(27, 9, 28, 20, 16, 28); }), c); ctx.fillStyle = shade(c, 0.6); for (const [x, y] of [[12, 15], [18, 14], [15, 19], [20, 19], [11, 20], [16, 24]]) ctx.fillRect(x, y, 1.5, 1.5); leafAt(ctx, 12, 9, 0.3); leafAt(ctx, 20, 9, -0.3); },
  pine(ctx, c) { sheet(ctx, ell(16, 20, 8, 10), c); ctx.strokeStyle = shade(c, -0.35); ctx.lineWidth = 1; for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(16 + i * 3 - 6, 12); ctx.lineTo(16 + i * 3 + 6, 28); ctx.stroke(); ctx.beginPath(); ctx.moveTo(16 + i * 3 + 6, 12); ctx.lineTo(16 + i * 3 - 6, 28); ctx.stroke(); } for (const [x, y, r] of [[16, 8, -1.57], [12, 9, -2.2], [20, 9, -0.9]]) leafAt(ctx, x, y, r, '#3f8a3a'); },
  nut(ctx, c) { sheet(ctx, circ(16, 17, 11), c); ctx.fillStyle = shade(c, -0.5); for (const [x, y] of [[12, 13], [20, 13], [16, 20]]) { ctx.beginPath(); ctx.arc(x, y, 1.8, 0, 6.3); ctx.fill(); } },
  spiky(ctx, c) { ctx.strokeStyle = shade(c, -0.1); ctx.lineWidth = 2; ctx.lineCap = 'round'; for (let a = 0; a < 6.28; a += 0.5) { ctx.beginPath(); ctx.moveTo(16 + Math.cos(a) * 9, 17 + Math.sin(a) * 9); ctx.lineTo(16 + Math.cos(a) * 13, 17 + Math.sin(a) * 13); ctx.stroke(); } sheet(ctx, circ(16, 17, 10), c); ctx.fillStyle = '#f5ecd8'; ctx.beginPath(); ctx.arc(14, 15, 3, 0, 6.3); ctx.fill(); },
  kiwi(ctx, c) { sheet(ctx, ell(16, 17, 12, 9, -0.2), c); ctx.save(); ctx.clip(ell(16, 17, 12, 9, -0.2)); ctx.fillStyle = '#8fc94a'; ctx.beginPath(); ctx.ellipse(17, 17, 8, 5.5, -0.2, 0, 6.3); ctx.fill(); ctx.fillStyle = '#e8f0c0'; ctx.beginPath(); ctx.arc(17, 17, 2, 0, 6.3); ctx.fill(); ctx.fillStyle = '#2a2a20'; for (let a = 0; a < 6.28; a += 0.8) ctx.fillRect(17 + Math.cos(a) * 4.5, 17 + Math.sin(a) * 3.2, 1, 1); ctx.restore(); },
  banana(ctx, c) { sheet(ctx, P(p => { p.moveTo(5, 10); p.bezierCurveTo(8, 27, 24, 30, 28, 14); p.lineTo(25, 12); p.bezierCurveTo(21, 23, 11, 22, 8, 9); p.closePath(); }), c); ctx.fillStyle = '#5a4a2a'; ctx.fillRect(4, 7, 3, 3); },
  jack(ctx, c) { sheet(ctx, ell(16, 17, 11, 12), c); ctx.fillStyle = shade(c, -0.25); for (const [x, y] of [[11, 11], [17, 10], [21, 15], [12, 18], [18, 20], [14, 25], [22, 22]]) { ctx.beginPath(); ctx.moveTo(x, y - 2); ctx.lineTo(x + 2, y + 1); ctx.lineTo(x - 2, y + 1); ctx.fill(); } stem(ctx, 16, 6); },
  ear(ctx, c) { ctx.strokeStyle = '#6a8a3a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(16, 30); ctx.lineTo(16, 12); ctx.stroke(); leafAt(ctx, 10, 24, -0.8); leafAt(ctx, 22, 22, 0.8); for (let i = 0; i < 5; i++) { sheet(ctx, ell(12.5, 14 - i * 2.2 + 8, 2.4, 3.2, -0.4), c, { hi: false }); sheet(ctx, ell(19.5, 14 - i * 2.2 + 8, 2.4, 3.2, 0.4), c, { hi: false }); } sheet(ctx, ell(16, 5, 2.4, 3.4), c, { hi: false }); },
  leaf(ctx, c) { for (const [x, y, r] of [[11, 18, -1.1], [21, 18, 1.1], [16, 15, -1.57]]) sheet(ctx, ell(x, y, 11, 6, r), shade(c, r === -1.57 ? 0.12 : 0), { hi: false }); ctx.strokeStyle = shade(c, -0.4); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(16, 26); ctx.lineTo(16, 6); ctx.stroke(); },
  head(ctx, c) { sheet(ctx, circ(16, 17, 11), c); ctx.strokeStyle = shade(c, -0.4); ctx.lineWidth = 1.2; for (const r of [4, 8]) { ctx.beginPath(); ctx.arc(16, 17, r, 3.6, 5.8); ctx.stroke(); } ctx.beginPath(); ctx.moveTo(16, 6); ctx.quadraticCurveTo(12, 17, 16, 28); ctx.stroke(); },
  root(ctx, c) { sheet(ctx, poly([[9, 11], [23, 11], [17, 29], [15, 29]]), c); ctx.strokeStyle = shade(c, -0.35); ctx.lineWidth = 1; for (const y of [15, 19, 23]) { ctx.beginPath(); ctx.moveTo(12 + (y - 15) * 0.3, y); ctx.lineTo(18 - (y - 15) * 0.3, y); ctx.stroke(); } for (const [x, r] of [[12, -2.2], [16, -1.57], [20, -0.9]]) leafAt(ctx, x, 7, r); },
  tuber(ctx, c) { sheet(ctx, P(p => { p.moveTo(6, 17); p.bezierCurveTo(5, 8, 20, 6, 25, 11); p.bezierCurveTo(30, 18, 24, 27, 14, 26); p.bezierCurveTo(8, 25, 6, 21, 6, 17); }), c); ctx.fillStyle = shade(c, -0.4); for (const [x, y] of [[11, 14], [19, 12], [16, 20], [22, 19]]) ctx.fillRect(x, y, 1.6, 1.6); },
  cuke(ctx, c) { ctx.save(); ctx.translate(16, 17); ctx.rotate(-0.5); ctx.translate(-16, -17); sheet(ctx, P(p => p.roundRect(3, 11, 26, 11, 5.5)), c); ctx.fillStyle = shade(c, -0.35); for (const x of [8, 13, 18, 23]) ctx.fillRect(x, 14 + (x % 2) * 3, 1.4, 1.4); ctx.restore(); },
  bulb(ctx, c) { sheet(ctx, P(p => { p.moveTo(16, 6); p.bezierCurveTo(18, 12, 28, 14, 26, 21); p.bezierCurveTo(24, 28, 8, 28, 6, 21); p.bezierCurveTo(4, 14, 14, 12, 16, 6); }), c); ctx.strokeStyle = shade(c, -0.35); ctx.lineWidth = 1; for (const x of [11, 16, 21]) { ctx.beginPath(); ctx.moveTo(16, 8); ctx.quadraticCurveTo(x < 16 ? x - 5 : x + 5, 18, x, 26); ctx.stroke(); } },
  gourd(ctx, c) { sheet(ctx, ell(16, 19, 12, 9.5), c); ctx.strokeStyle = shade(c, -0.35); ctx.lineWidth = 1.2; for (const k of [-6, -2, 2, 6]) { ctx.beginPath(); ctx.moveTo(16 + k * 0.4, 10); ctx.quadraticCurveTo(16 + k * 1.6, 19, 16 + k * 0.4, 28); ctx.stroke(); } stem(ctx, 16, 10, '#5a7a2a'); },
  pod(ctx, c) { sheet(ctx, P(p => { p.moveTo(4, 24); p.bezierCurveTo(6, 8, 22, 4, 28, 8); p.bezierCurveTo(26, 22, 14, 28, 4, 24); }), c); ctx.fillStyle = shade(c, 0.35); for (const [x, y] of [[10, 18], [15, 14], [20, 11]]) { ctx.beginPath(); ctx.arc(x, y, 2.2, 0, 6.3); ctx.fill(); } },
  steak(ctx, c) { sheet(ctx, P(p => { p.moveTo(5, 14); p.bezierCurveTo(8, 4, 22, 5, 27, 12); p.bezierCurveTo(30, 22, 18, 28, 9, 25); p.bezierCurveTo(4, 22, 3, 18, 5, 14); }), c); ctx.fillStyle = shade(c, 0.5); ctx.beginPath(); ctx.ellipse(18, 15, 5, 3, 0.5, 0, 6.3); ctx.fill(); ctx.fillStyle = shade(c, -0.25); ctx.fillRect(9, 17, 6, 1.5); },
  drumstick(ctx, c) { sheet(ctx, P(p => { p.moveTo(8, 12); p.bezierCurveTo(10, 2, 26, 4, 25, 14); p.bezierCurveTo(24, 20, 14, 22, 10, 19); p.bezierCurveTo(8, 17, 8, 14, 8, 12); }), c); ctx.save(); ctx.strokeStyle = '#efe6d0'; ctx.lineWidth = 3.4; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(11, 19); ctx.lineTo(5, 26); ctx.stroke(); ctx.fillStyle = '#efe6d0'; ctx.beginPath(); ctx.arc(4, 25, 2.2, 0, 6.3); ctx.arc(6.5, 27.5, 2.2, 0, 6.3); ctx.fill(); ctx.restore(); },
  pelt(ctx, c) { for (const [x, y] of [[7, 8], [25, 8], [6, 24], [26, 24]]) sheet(ctx, ell(x, y, 4.6, 3.6, x < 16 ? -0.6 : 0.6), shade(c, -0.08), { hi: false }); sheet(ctx, ell(16, 16, 10.5, 9), c); sheet(ctx, ell(16, 5.5, 4, 3.4), shade(c, -0.08), { hi: false }); sheet(ctx, P(p => { p.moveTo(14, 25); p.quadraticCurveTo(16, 31, 18, 25); }), shade(c, 0.1), { hi: false }); ctx.strokeStyle = shade(c, -0.3); ctx.lineWidth = 1; for (const [x, y] of [[11, 12], [16, 11], [21, 12], [12, 17], [18, 17], [14, 21], [20, 21]]) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 0.6, y + 2.6); ctx.stroke(); } },
  antler(ctx, c) { ctx.strokeStyle = shade(c, -0.3); ctx.lineWidth = 4.6; ctx.lineCap = 'round'; const br = (a) => { ctx.beginPath(); ctx.moveTo(16, 28); ctx.lineTo(16 + a * 4, 18); ctx.lineTo(16 + a * 9, 6); ctx.moveTo(16 + a * 4, 18); ctx.lineTo(16 + a * 11, 16); ctx.moveTo(16 + a * 7, 11); ctx.lineTo(16 + a * 3, 6); }; br(-1); ctx.stroke(); br(1); ctx.stroke(); ctx.strokeStyle = c; ctx.lineWidth = 2.6; br(-1); ctx.stroke(); br(1); ctx.stroke(); },
  fish(ctx, c) { sheet(ctx, poly([[24, 16], [30, 9], [30, 23]]), shade(c, -0.12), { hi: false }); sheet(ctx, ell(14, 16, 12, 7), c); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(7, 14, 2, 0, 6.3); ctx.fill(); ctx.fillStyle = '#222'; ctx.beginPath(); ctx.arc(7, 14, 0.9, 0, 6.3); ctx.fill(); },
  egg(ctx, c) { sheet(ctx, P(p => { p.moveTo(16, 4); p.bezierCurveTo(26, 6, 28, 26, 16, 28); p.bezierCurveTo(4, 26, 6, 6, 16, 4); }), c); },
  bottle(ctx, c) { sheet(ctx, P(p => p.roundRect(9, 12, 14, 17, 4)), '#f4f1e8'); sheet(ctx, P(p => p.roundRect(12, 5, 8, 8, 2)), '#f4f1e8', { hi: false }); ctx.fillStyle = shade(c, 0.1); ctx.fillRect(11, 17, 10, 8); },
  wool(ctx, c) { for (const [x, y, r] of [[10, 17, 6], [17, 12, 6.5], [22, 19, 6], [14, 22, 6], [16, 17, 6]]) sheet(ctx, circ(x, y, r), c, { hi: false }); },
  feather(ctx, c) { sheet(ctx, P(p => { p.moveTo(6, 28); p.bezierCurveTo(4, 12, 16, 2, 28, 4); p.bezierCurveTo(28, 16, 18, 26, 6, 28); }), c); ctx.strokeStyle = shade(c, -0.4); ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(5, 29); ctx.lineTo(24, 8); ctx.stroke(); },
  log(ctx, c) { sheet(ctx, P(p => p.roundRect(3, 11, 26, 13, 3)), c); sheet(ctx, ell(26, 17.5, 3.6, 6.5), shade(c, 0.3), { hi: false }); ctx.strokeStyle = shade(c, -0.3); ctx.lineWidth = 1; ctx.beginPath(); ctx.ellipse(26, 17.5, 1.6, 3.2, 0, 0, 6.3); ctx.stroke(); },
  plank(ctx, c) { sheet(ctx, P(p => p.roundRect(3, 10, 26, 12, 1.5)), c); ctx.strokeStyle = shade(c, -0.3); ctx.lineWidth = 1; for (const y of [14, 18]) { ctx.beginPath(); ctx.moveTo(5, y); ctx.lineTo(27, y); ctx.stroke(); } },
  ore(ctx, c) { sheet(ctx, poly([[5, 22], [8, 11], [16, 6], [25, 10], [28, 21], [20, 27], [10, 27]]), '#7a7f86'); ctx.fillStyle = c; for (const [x, y] of [[12, 14], [19, 12], [17, 20], [22, 18]]) { ctx.beginPath(); ctx.arc(x, y, 2.4, 0, 6.3); ctx.fill(); } },
  rock(ctx, c) { sheet(ctx, poly([[4, 23], [8, 12], [17, 7], [26, 12], [28, 23], [16, 27]]), c === '#000' ? '#8a8a86' : c); },
  gem(ctx, c) { sheet(ctx, poly([[16, 4], [27, 12], [22, 27], [10, 27], [5, 12]]), c); ctx.strokeStyle = shade(c, 0.5); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(5, 12); ctx.lineTo(27, 12); ctx.moveTo(16, 4); ctx.lineTo(12, 12); ctx.lineTo(16, 27); ctx.lineTo(20, 12); ctx.lineTo(16, 4); ctx.stroke(); },
  mug(ctx, c) { ctx.strokeStyle = '#8a8a86'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(25, 17, 4.5, -1.2, 1.2); ctx.stroke(); sheet(ctx, P(p => p.roundRect(6, 8, 18, 20, 3)), '#c9c2b0'); ctx.fillStyle = c; ctx.fillRect(8, 11, 14, 5); ctx.fillStyle = '#fff'; ctx.globalAlpha = 0.8; ctx.fillRect(8, 8, 14, 3); ctx.globalAlpha = 1; },
  jar(ctx, c) { sheet(ctx, P(p => p.roundRect(7, 10, 18, 18, 5)), shade(c, 0.1)); sheet(ctx, P(p => p.roundRect(9, 5, 14, 6, 2)), '#a88a52', { hi: false }); },
  bowl(ctx, c) { sheet(ctx, P(p => { p.moveTo(4, 14); p.lineTo(28, 14); p.bezierCurveTo(28, 28, 4, 28, 4, 14); }), '#c9c2b0'); sheet(ctx, ell(16, 14, 12, 3.5), c, { hi: false }); },
  skewer(ctx, c) { ctx.strokeStyle = '#8a6a46'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(3, 27); ctx.lineTo(29, 5); ctx.stroke(); for (const [x, y] of [[10, 21], [16, 16], [22, 11]]) sheet(ctx, P(p => p.roundRect(x - 4, y - 3.5, 8, 7, 2)), c, { hi: false }); },
  rod(ctx, c) { ctx.strokeStyle = '#6a4a2c'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(4, 28); ctx.lineTo(26, 5); ctx.stroke(); ctx.strokeStyle = '#ddd'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(26, 5); ctx.quadraticCurveTo(30, 16, 24, 26); ctx.stroke(); },
  boot(ctx, c) { sheet(ctx, P(p => { p.moveTo(10, 5); p.lineTo(20, 5); p.lineTo(20, 18); p.lineTo(28, 22); p.lineTo(28, 27); p.lineTo(7, 27); p.lineTo(7, 12); p.closePath(); }), c || '#5a3b22'); },
  pile(ctx, c) { sheet(ctx, poly([[4, 27], [11, 14], [16, 9], [21, 14], [28, 27]]), '#e8e4d8'); },
  blob(ctx, c) { sheet(ctx, P(p => { p.moveTo(5, 24); p.bezierCurveTo(2, 10, 14, 4, 22, 8); p.bezierCurveTo(30, 14, 28, 26, 16, 27); p.bezierCurveTo(10, 27, 6, 26, 5, 24); }), c); },
  compass(ctx, c) { sheet(ctx, circ(16, 17, 12.5), shade(c, -0.1)); sheet(ctx, circ(16, 17, 9.5), '#f4ecd6', { hi: false }); sheet(ctx, poly([[16, 8], [19.4, 17], [16, 15.2], [12.6, 17]]), '#a8322c', { hi: false }); sheet(ctx, poly([[16, 26], [19.4, 17], [16, 18.8], [12.6, 17]]), '#3b4a5c', { hi: false }); ctx.fillStyle = shade(c, 0.2); ctx.beginPath(); ctx.arc(16, 17, 1.4, 0, 6.3); ctx.fill(); },
  usb(ctx, c) { sheet(ctx, P(p => p.roundRect(4, 11, 20, 11, 2)), c); sheet(ctx, P(p => p.roundRect(22, 13, 7, 7, 1)), '#cfd4da', { hi: false }); ctx.fillStyle = '#2a2a30'; ctx.fillRect(25, 15, 2, 1.5); ctx.fillRect(25, 17.5, 2, 1.5); ctx.fillStyle = '#fff'; ctx.globalAlpha = 0.6; ctx.fillRect(7, 14, 8, 2); ctx.globalAlpha = 1; },
};

// gear and weapons use plain dots elsewhere; this is for items. Returns a data URL (or '' without a DOM).
export function itemIcon(it, px = 40) {
  if (typeof document === 'undefined' || !it) return '';
  const key = it.id + '@' + px; if (cache[key]) return cache[key];
  const c = document.createElement('canvas'); c.width = c.height = px; const ctx = c.getContext('2d'); ctx.scale(px / 32, px / 32);
  (SHAPES[it.icon] || SHAPES.round)(ctx, it.color || '#aaa');
  const r = rng(hash(it.id)); ctx.save(); ctx.globalCompositeOperation = 'source-atop'; for (let i = 0; i < 70; i++) { ctx.fillStyle = r() < 0.5 ? 'rgba(255,255,255,.10)' : 'rgba(0,0,0,.08)'; ctx.fillRect(r() * 32, r() * 32, 0.9, 0.9); } ctx.restore();   // paper grain, seeded so it never shimmers
  return cache[key] = c.toDataURL();
}
export const iconShapes = () => Object.keys(SHAPES);
