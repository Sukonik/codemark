// v0.47.12 Props and floors (DRAFT). Data: data/props.json. One small, reusable layer for set dressing: floors (planks, carpet, cobble, sand, straw, slate)
// and props (banners, braziers, racks, cots, shelves, rune circles, statues and more). Everything is drawn here in code; swap the art later under the same kinds.
// Props never block movement unless the entry says "solid": true. Braziers and the rune circle light their surroundings.
const T = 32;
const shade = (hex, k) => { const n = parseInt(hex.slice(1), 16), f = v => Math.max(0, Math.min(255, Math.round(v * k))); return '#' + [n >> 16 & 255, n >> 8 & 255, n & 255].map(v => f(v).toString(16).padStart(2, '0')).join(''); };
function tex(scene, key, w, h, draw) {
  if (scene.textures.exists(key)) return key;
  const c = scene.textures.createCanvas(key, w, h), ctx = c.getContext(); draw(ctx); c.refresh(); return key;
}
const rect = (ctx, c, x, y, w, h) => { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); };
const shadow = (ctx, cx, cy, rx) => { ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.beginPath(); ctx.ellipse(cx, cy, rx, rx / 3, 0, 0, 7); ctx.fill(); };
// kind -> [width, height, draw(ctx, opts)]; origin is the bottom centre unless "floor" is true
export const KINDS = {
  banner: [32, 64, (c, o) => { rect(c, '#3a2e24', 6, 2, 20, 3); rect(c, o.color, 9, 5, 14, 40); c.fillStyle = o.color; c.beginPath(); c.moveTo(9, 45); c.lineTo(16, 55); c.lineTo(23, 45); c.fill(); rect(c, o.trim, 9, 9, 14, 3); rect(c, o.trim, 14, 18, 4, 14); rect(c, o.trim, 11, 22, 10, 3); rect(c, shade(o.color, .8), 9, 5, 2, 40); }],
  flagpole: [32, 112, (c, o) => { shadow(c, 16, 108, 7); rect(c, '#5a4a3c', 15, 8, 3, 100); c.fillStyle = '#d8c070'; c.beginPath(); c.arc(16.5, 7, 3, 0, 7); c.fill(); rect(c, o.color, 18, 10, 20, 14); rect(c, o.trim, 18, 15, 20, 3); }],
  brazier: [32, 44, (c, o) => { shadow(c, 16, 40, 10); rect(c, '#3a3a40', 9, 22, 14, 3); c.fillStyle = '#4a4a52'; c.beginPath(); c.moveTo(7, 16); c.lineTo(25, 16); c.lineTo(21, 26); c.lineTo(11, 26); c.closePath(); c.fill(); rect(c, '#2e2e34', 14, 26, 4, 12); rect(c, '#2e2e34', 9, 38, 14, 3); c.fillStyle = '#ff8a2a'; c.beginPath(); c.moveTo(10, 16); c.quadraticCurveTo(12, 4, 16, 1); c.quadraticCurveTo(20, 6, 22, 16); c.closePath(); c.fill(); c.fillStyle = '#ffd060'; c.beginPath(); c.moveTo(13, 16); c.quadraticCurveTo(15, 8, 16, 6); c.quadraticCurveTo(18, 10, 19, 16); c.closePath(); c.fill(); }],
  rack: [40, 44, (c, o) => { shadow(c, 20, 40, 14); rect(c, '#5a4030', 3, 8, 34, 4); rect(c, '#5a4030', 3, 8, 3, 32); rect(c, '#5a4030', 34, 8, 3, 32); rect(c, '#4a3424', 3, 24, 34, 3); for (let i = 0; i < 5; i++) { rect(c, '#b8bcc8', 8 + i * 6, 2, 2, 30); rect(c, '#6a4a2a', 7 + i * 6, 28, 4, 8); } rect(c, '#8a8a94', 10, 0, 1, 3); }],
  cot: [32, 40, (c, o) => { rect(c, '#5a4030', 3, 6, 26, 28); rect(c, o.color || '#7a6a58', 5, 8, 22, 24); rect(c, shade(o.color || '#7a6a58', 1.2), 5, 8, 22, 6); rect(c, '#d8d0c0', 6, 9, 8, 5); rect(c, shade(o.color || '#7a6a58', .8), 5, 20, 22, 2); }],
  chains: [32, 48, (c) => { rect(c, '#3a3a40', 13, 2, 6, 6); c.strokeStyle = '#7a7a84'; c.lineWidth = 2; for (let i = 0; i < 6; i++) { c.beginPath(); c.ellipse(12, 12 + i * 5, 2, 3, 0, 0, 7); c.stroke(); c.beginPath(); c.ellipse(20, 12 + i * 5, 2, 3, 0, 0, 7); c.stroke(); } rect(c, '#5a5a64', 8, 42, 8, 4); rect(c, '#5a5a64', 16, 42, 8, 4); }],
  barrel: [28, 34, (c, o) => { shadow(c, 14, 31, 10); rect(c, '#6a4a2a', 4, 6, 20, 24); c.fillStyle = '#7a5a34'; c.beginPath(); c.ellipse(14, 6, 10, 4, 0, 0, 7); c.fill(); rect(c, '#3a3a40', 4, 11, 20, 2); rect(c, '#3a3a40', 4, 23, 20, 2); rect(c, '#54381e', 13, 6, 1, 24); }],
  crate: [32, 34, (c, o) => { shadow(c, 16, 31, 12); rect(c, '#7a5a34', 4, 6, 24, 24); rect(c, '#54381e', 4, 6, 24, 3); rect(c, '#54381e', 4, 27, 24, 3); rect(c, '#54381e', 4, 6, 3, 24); rect(c, '#54381e', 25, 6, 3, 24); c.strokeStyle = '#54381e'; c.lineWidth = 2; c.beginPath(); c.moveTo(6, 8); c.lineTo(26, 28); c.moveTo(26, 8); c.lineTo(6, 28); c.stroke(); if (o.color) rect(c, o.color, 12, 14, 8, 4); }],
  shelf: [32, 56, (c, o) => { rect(c, '#4a3424', 2, 2, 28, 52); rect(c, '#2e2018', 4, 4, 24, 48); const cols = ['#8a2a2a', '#2a4a8a', '#2a6a3a', '#8a6a2a', '#5a2a6a', '#6a6a72']; for (let r = 0; r < 4; r++) { rect(c, '#4a3424', 4, 15 + r * 12, 24, 2); for (let i = 0; i < 6; i++) rect(c, cols[(i + r * 2) % 6], 5 + i * 4, 5 + r * 12 + (i % 3), 3, 9 - (i % 3)); } }],
  table: [64, 40, (c, o) => { shadow(c, 32, 37, 26); rect(c, '#5a4030', 4, 12, 56, 6); rect(c, '#4a3424', 8, 18, 4, 16); rect(c, '#4a3424', 52, 18, 4, 16); rect(c, '#e8dfc8', 14, 8, 14, 6); rect(c, '#e8dfc8', 34, 9, 10, 5); rect(c, o.color || '#a83a3a', 46, 6, 6, 7); rect(c, '#2e2e34', 30, 4, 3, 6); }],
  rune_circle: [96, 96, (c, o) => { const col = o.color || '#6ab8ff'; c.strokeStyle = col; c.lineWidth = 3; c.beginPath(); c.arc(48, 48, 40, 0, 7); c.stroke(); c.lineWidth = 2; c.beginPath(); c.arc(48, 48, 30, 0, 7); c.stroke(); c.beginPath(); for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; c.lineTo(48 + Math.cos(a) * 30, 48 + Math.sin(a) * 30); } c.closePath(); c.stroke(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; c.fillStyle = col; c.fillRect(48 + Math.cos(a) * 35 - 2, 48 + Math.sin(a) * 35 - 4, 4, 8); } c.fillStyle = col; c.beginPath(); c.arc(48, 48, 5, 0, 7); c.fill(); }],
  statue: [32, 60, (c, o) => { shadow(c, 16, 56, 11); rect(c, '#6a6a72', 6, 46, 20, 8); rect(c, '#8a8a94', 9, 24, 14, 24); rect(c, '#9a9aa4', 11, 12, 10, 12); rect(c, '#8a8a94', 7, 26, 3, 16); rect(c, '#b8bcc8', 23, 12, 2, 30); c.fillStyle = '#7a7a84'; c.beginPath(); c.arc(16, 11, 5, Math.PI, 0); c.fill(); }],
  dummy: [32, 50, (c) => { shadow(c, 16, 46, 10); rect(c, '#5a4030', 14, 20, 4, 24); rect(c, '#5a4030', 6, 24, 20, 3); rect(c, '#b89a5a', 10, 10, 12, 16); rect(c, '#8a6a32', 10, 16, 12, 2); c.fillStyle = '#b89a5a'; c.beginPath(); c.arc(16, 8, 5, 0, 7); c.fill(); rect(c, '#6a4a2a', 14, 0, 4, 3); }],
  well: [48, 52, (c) => { shadow(c, 24, 48, 18); c.fillStyle = '#8a8a84'; c.beginPath(); c.ellipse(24, 34, 18, 9, 0, 0, 7); c.fill(); rect(c, '#8a8a84', 6, 26, 36, 10); c.fillStyle = '#1c2a3a'; c.beginPath(); c.ellipse(24, 26, 14, 6, 0, 0, 7); c.fill(); rect(c, '#5a4030', 6, 6, 3, 24); rect(c, '#5a4030', 39, 6, 3, 24); rect(c, '#6a4a2a', 4, 3, 40, 5); }],
  cart: [64, 44, (c) => { shadow(c, 32, 40, 26); rect(c, '#6a4a2a', 6, 12, 52, 16); rect(c, '#54381e', 6, 12, 52, 3); c.fillStyle = '#4a3424'; for (const x of [16, 48]) { c.beginPath(); c.arc(x, 32, 8, 0, 7); c.fill(); c.fillStyle = '#7a5a34'; c.beginPath(); c.arc(x, 32, 4, 0, 7); c.fill(); c.fillStyle = '#4a3424'; } rect(c, '#54381e', 56, 22, 8, 3); rect(c, '#c8b070', 12, 6, 16, 8); rect(c, '#8a6a3a', 32, 5, 14, 9); }],
  hay: [32, 28, (c) => { shadow(c, 16, 25, 12); rect(c, '#c8a850', 4, 8, 24, 16); rect(c, '#a88a38', 4, 13, 24, 2); rect(c, '#a88a38', 4, 19, 24, 2); rect(c, '#6a5a2a', 14, 8, 2, 16); }],
  tally: [32, 32, (c) => { c.strokeStyle = 'rgba(230,225,210,.75)'; c.lineWidth = 2; for (let g = 0; g < 3; g++) { for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(4 + g * 9 + i * 2, 6 + g * 8); c.lineTo(4 + g * 9 + i * 2, 13 + g * 8); c.stroke(); } c.beginPath(); c.moveTo(3 + g * 9, 12 + g * 8); c.lineTo(12 + g * 9, 7 + g * 8); c.stroke(); } }],
  desk: [48, 40, (c, o) => { shadow(c, 24, 37, 19); rect(c, '#5a4030', 3, 14, 42, 6); rect(c, '#4a3424', 5, 20, 3, 14); rect(c, '#4a3424', 40, 20, 3, 14); rect(c, '#e8dfc8', 10, 9, 12, 6); rect(c, '#2a4a8a', 28, 8, 8, 7); rect(c, '#e8c860', 38, 4, 3, 10); }],
  lectern: [28, 46, (c, o) => { shadow(c, 14, 42, 9); rect(c, '#4a3424', 11, 18, 6, 22); rect(c, '#4a3424', 6, 38, 16, 3); c.fillStyle = '#6a4a2a'; c.beginPath(); c.moveTo(3, 14); c.lineTo(25, 14); c.lineTo(22, 22); c.lineTo(6, 22); c.closePath(); c.fill(); rect(c, '#e8dfc8', 7, 9, 14, 6); rect(c, '#6a4aa8', 13, 10, 2, 4); }],
  guard: [32, 58, (c, o) => { shadow(c, 16, 54, 9); rect(c, '#3a3a44', 11, 40, 4, 12); rect(c, '#3a3a44', 17, 40, 4, 12); rect(c, o.color, 9, 20, 14, 22); rect(c, o.trim, 9, 24, 14, 3); rect(c, o.trim, 14, 27, 4, 10); rect(c, '#e0b898', 12, 9, 8, 9); c.fillStyle = '#9a9aa8'; c.beginPath(); c.arc(16, 9, 6.5, Math.PI, 0); c.fill(); rect(c, '#9a9aa8', 9, 9, 14, 2); rect(c, o.color, 15, 1, 2, 5); rect(c, '#5a4030', 25, 6, 2, 46); c.fillStyle = '#c8ccd8'; c.beginPath(); c.moveTo(24, 6); c.lineTo(26, 0); c.lineTo(28, 6); c.closePath(); c.fill(); rect(c, '#4a4a56', 6, 22, 4, 14); }],
  lever: [28, 40, (c, o) => { shadow(c, 14, 36, 9); rect(c, '#6a6a72', 8, 16, 12, 20); rect(c, '#54545c', 8, 16, 12, 3); rect(c, '#2e2e34', 12, 22, 4, 8); c.strokeStyle = '#8a8a94'; c.lineWidth = 3; c.beginPath(); c.moveTo(14, 20); c.lineTo(20, 5); c.stroke(); c.fillStyle = o.color; c.beginPath(); c.arc(20, 5, 3.5, 0, 7); c.fill(); }],
  tent: [56, 52, (c, o) => { shadow(c, 28, 48, 24); c.fillStyle = o.color; c.beginPath(); c.moveTo(4, 46); c.lineTo(28, 6); c.lineTo(52, 46); c.closePath(); c.fill(); c.fillStyle = shade(o.color, .8); c.beginPath(); c.moveTo(28, 6); c.lineTo(52, 46); c.lineTo(34, 46); c.closePath(); c.fill(); rect(c, '#2a1e16', 23, 30, 10, 16); rect(c, o.trim, 26, 2, 4, 8); c.fillStyle = o.trim; c.beginPath(); c.moveTo(30, 2); c.lineTo(40, 5); c.lineTo(30, 8); c.closePath(); c.fill(); }],
  bucket: [20, 22, (c) => { rect(c, '#6a6a72', 3, 6, 14, 12); rect(c, '#54545c', 3, 6, 14, 2); rect(c, '#3a3a40', 8, 2, 4, 4); }],
  gate_lamp: [32, 60, (c) => { shadow(c, 16, 56, 8); rect(c, '#3a3a40', 14, 14, 4, 42); rect(c, '#54545c', 10, 8, 12, 8); rect(c, '#ffd060', 12, 10, 8, 5); rect(c, '#2e2e34', 8, 5, 16, 4); }],
};
const FLOORS = {
  planks: (c, w, h, o) => { rect(c, o.color, 0, 0, w, h); c.fillStyle = shade(o.color, .8); for (let y = 0; y < h; y += 16) { rect(c, shade(o.color, .8), 0, y, w, 1); for (let x = ((y / 16) % 2) * 24; x < w; x += 48) rect(c, shade(o.color, .8), x, y, 1, 16); } },
  carpet: (c, w, h, o) => { rect(c, o.color, 0, 0, w, h); rect(c, o.trim || '#d8b858', 0, 0, w, 3); rect(c, o.trim || '#d8b858', 0, h - 3, w, 3); rect(c, o.trim || '#d8b858', 0, 0, 3, h); rect(c, o.trim || '#d8b858', w - 3, 0, 3, h); rect(c, shade(o.color, 1.25), 6, 6, w - 12, 2); rect(c, shade(o.color, 1.25), 6, h - 8, w - 12, 2); },
  cobble: (c, w, h, o) => { rect(c, shade(o.color, .85), 0, 0, w, h); for (let y = 0; y < h; y += 16) for (let x = ((y / 16) % 2) * 8; x < w; x += 16) { rect(c, o.color, x + 1, y + 1, 14, 14); rect(c, shade(o.color, 1.12), x + 2, y + 2, 12, 2); } },
  sand: (c, w, h, o) => { rect(c, o.color, 0, 0, w, h); c.fillStyle = shade(o.color, .9); for (let i = 0; i < w * h / 160; i++) rect(c, shade(o.color, .9), (i * 37) % w, (i * 53) % h, 3, 1); c.strokeStyle = shade(o.color, .85); for (let y = 8; y < h; y += 16) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); } },
  straw: (c, w, h, o) => { rect(c, o.color, 0, 0, w, h); c.strokeStyle = shade(o.color, .75); for (let i = 0; i < w * h / 90; i++) { const x = (i * 41) % w, y = (i * 29) % h; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 6, y + ((i % 3) - 1) * 2); c.stroke(); } },
  slate: (c, w, h, o) => { rect(c, o.color, 0, 0, w, h); c.fillStyle = shade(o.color, .8); for (let y = 0; y < h; y += 32) rect(c, shade(o.color, .8), 0, y, w, 1); for (let x = 0; x < w; x += 32) rect(c, shade(o.color, .8), x, 0, 1, h); rect(c, shade(o.color, 1.15), 2, 2, 28, 1); },
};
export function ensureKind(scene, kind, opts = {}) {   // a prop's texture on demand (guards and levers are drawn as signs)
  const K = KINDS[kind]; if (!K) return null; const o = { color: opts.color || '#8a2a2a', trim: opts.trim || '#d8b858' }, key = `pp_${kind}_${o.color}_${o.trim}`;
  return tex(scene, key, K[0], K[1], ctx => K[2](ctx, o));
}
export function makeDressing(scene, data, oy, cols, solid) {
  const ctl = { lights: [], flick: [] };
  for (const f of data?.floors || []) {
    const [x0, y0, x1, y1] = f.rect, w = (x1 - x0 + 1) * T, h = (y1 - y0 + 1) * T, key = `pf_${f.kind}_${f.color}_${f.trim || ''}_${w}x${h}`;
    tex(scene, key, w, h, ctx => (FLOORS[f.kind] || FLOORS.slate)(ctx, w, h, f));
    scene.add.image(x0 * T, y0 * T, key).setOrigin(0, 0).setDepth(-999000 + (f.z || 0)).setAlpha(f.alpha ?? 1);
  }
  for (const p of data?.props || []) {
    const K = KINDS[p.k]; if (!K) continue; const [w, h, draw] = K, o = { color: p.color || '#8a2a2a', trim: p.trim || '#d8b858' }, key = `pp_${p.k}_${o.color}_${o.trim}`;
    tex(scene, key, w, h, ctx => draw(ctx, o));
    const floor = p.k === 'rune_circle' || p.k === 'cot' && p.floor !== false;
    const im = scene.add.image(p.x * T + 16, p.y * T + (floor ? 16 : T - 2), key).setOrigin(0.5, floor ? 0.5 : 1).setDepth(floor ? -998900 : p.y * T + T - 1 + (p.dz || 0)).setFlipX(!!p.flip);
    if (p.k === 'rune_circle') { scene.tweens.add({ targets: im, alpha: { from: 0.55, to: 1 }, duration: 1600, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' }); im.setBlendMode('ADD'); }
    if (p.solid) solid[(p.y + oy) * cols + p.x] = 1;
    const lr = p.light ?? (p.k === 'brazier' ? 120 : p.k === 'rune_circle' ? 110 : 0);
    if (lr) {
      ctl.lights.push({ x: p.x * T + 16, y: p.y * T + 10, r: lr });
      const g = scene.add.image(p.x * T + 16, p.y * T + (p.k === 'rune_circle' ? 16 : 6), 'glow').setBlendMode('ADD').setTint(p.k === 'rune_circle' ? 0x6ab8ff : 0xff9a3a).setScale(p.k === 'rune_circle' ? 1.6 : 1.0).setAlpha(0.5).setDepth(5000);
      ctl.flick.push({ g, seed: p.x * 7 + p.y * 3, base: p.k === 'rune_circle' ? 0.35 : 0.5 });
    }
  }
  ctl.update = time => { for (const f of ctl.flick) f.g.setAlpha(f.base + 0.16 * Math.sin(time / 130 + f.seed) + 0.07 * Math.sin(time / 47 + f.seed * 2)); };
  return ctl;
}
