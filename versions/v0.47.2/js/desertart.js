// v0.24.7 Desert art: original paper-cut creatures drawn in code (the way the sea mobs are), not recolored clones.
// Every creature faces LEFT on a 96-unit canvas (feet near y=86) and has idle, walk and action frames.
// Quadrupeds share a flexible builder (body, neck, head, legs, tail, mane, ears, patterns), so thickness, muscle,
// leg length, neck arch and markings differ by breed. Everything else is hand-built.
const T = Math.PI * 2, G = 86;
const rng = seed => () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296;
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
export const shade = (h, k) => { const [r, g, b] = hex(h), t = k < 0 ? 0 : 255, a = Math.abs(k); return '#' + [r, g, b].map(v => Math.round(v + (t - v) * a).toString(16).padStart(2, '0')).join(''); };
const mix = (a, b, k) => { const A = hex(a), B = hex(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * k).toString(16).padStart(2, '0')).join(''); };
// one cut-paper piece: fill, a darker edge and an optional lighter crease
function P(c, path, fill, o = {}) {
  c.beginPath(); path(c); c.fillStyle = fill; c.fill(); c.lineJoin = 'round'; c.lineWidth = o.w ?? .8; c.strokeStyle = o.edge ?? shade(fill, -.34); c.stroke();
}
const ell = (c, x, y, rx, ry, rot = 0) => { c.ellipse(x, y, Math.max(.1, rx), Math.max(.1, ry), rot, 0, T); };
const dot = (c, x, y, r, fill) => { c.beginPath(); c.arc(x, y, r, 0, T); c.fillStyle = fill; c.fill(); };
const eye = (c, x, y, r = 1.5, col = '#1a1410', glow) => { if (glow) { c.fillStyle = glow; c.globalAlpha = .35; c.beginPath(); c.arc(x, y, r * 2.6, 0, T); c.fill(); c.globalAlpha = 1; } dot(c, x, y, r, col); dot(c, x - r * .3, y - r * .35, r * .35, '#fff'); };
const atop = (c, fn) => { c.save(); c.globalCompositeOperation = 'source-atop'; fn(c); c.restore(); };
const smoothBlob = (g, pts) => { const n = pts.length, mid = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]; g.moveTo(...mid(pts[n - 1], pts[0])); for (let i = 0; i < n; i++) { const m = mid(pts[i], pts[(i + 1) % n]); g.quadraticCurveTo(pts[i][0], pts[i][1], m[0], m[1]); } g.closePath(); };
const lobes = (cx, cy, rx, ry, n, amp, seed) => { const r = rng(seed); return Array.from({ length: n }, (_, i) => { const a = i / n * T, k = 1 - (i % 2 ? 0 : amp) + (r() - .5) * amp * .5; return [cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]; }); };
const poly = (g, pts) => { g.moveTo(...pts[0]); for (const p of pts.slice(1)) g.lineTo(...p); g.closePath(); };

// ---------- coat patterns (painted onto what is already drawn) ----------
const PAT = {
  spots: (c, g, o) => { const r = rng(o.seed || 7); for (let i = 0; i < (o.n || 40); i++) { const x = g.x0 - 4 + r() * (g.x1 - g.x0 + 8), y = g.top + r() * (g.bot - g.top + 6); dot(c, x, y, (o.r || 1.6) * (.6 + r() * .8), o.col); } for (let i = 0; i < (o.legs ?? 8); i++) dot(c, g.x0 + r() * (g.x1 - g.x0), g.bot + 4 + r() * 16, (o.r || 1.6) * .6, o.col); },
  rosettes: (c, g, o) => { const r = rng(o.seed || 3); for (let i = 0; i < (o.n || 22); i++) { const x = g.x0 + r() * (g.x1 - g.x0), y = g.top + 1 + r() * (g.bot - g.top - 1), s = (o.r || 2.4) * (.8 + r() * .5); c.lineWidth = o.lw || 1.1; c.strokeStyle = o.col; c.beginPath(); c.ellipse(x, y, s, s * .8, r() * 3, 0, T); c.stroke(); if (o.fill) dot(c, x, y, s * .35, o.fill); } for (let i = 0; i < 6; i++) dot(c, g.x0 + r() * (g.x1 - g.x0), g.bot + 4 + r() * 14, 1, o.col); },
  stripes: (c, g, o) => { const r = rng(o.seed || 5); c.strokeStyle = o.col; c.lineCap = 'round'; for (let i = 0; i < (o.n || 9); i++) { const x = g.x0 + 4 + i * (g.x1 - g.x0 - 6) / (o.n || 9); c.lineWidth = o.lw || 1.5; c.beginPath(); c.moveTo(x, g.top - 1); c.quadraticCurveTo(x - 2 + r() * 3, (g.top + g.bot) / 2, x + 2 - r() * 3, g.bot - 2 - r() * 3); c.stroke(); } },
  bars: (c, g, o) => { c.fillStyle = o.col; for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) c.fillRect(g.legX[i] - 3.2, G - 6 - j * 5.5, 6.4, 1.9); },   // zebra bars on the legs
  flecks: (c, g, o) => { const r = rng(o.seed || 9); for (let i = 0; i < (o.n || 110); i++) { c.fillStyle = o.col; c.globalAlpha = .45 + r() * .4; c.fillRect(g.x0 - 6 + r() * (g.x1 - g.x0 + 14), g.top - 4 + r() * (g.bot - g.top + 26), 1.3, .8); } c.globalAlpha = 1; },
  dapples: (c, g, o) => { const r = rng(o.seed || 4); for (let i = 0; i < (o.n || 22); i++) { const x = g.x0 + r() * (g.x1 - g.x0), y = g.top + 1 + r() * (g.bot - g.top); c.lineWidth = 1.2; c.strokeStyle = o.col; c.beginPath(); c.ellipse(x, y, 2.4, 1.7, 0, 0, T); c.stroke(); } },
  patches: (c, g, o) => { const r = rng(o.seed || 2); c.fillStyle = o.col; for (const [fx, fy, rx, ry] of o.blobs) { c.beginPath(); const x = g.x0 + fx * (g.x1 - g.x0), y = g.top + fy * (g.bot - g.top), n = 9; for (let i = 0; i < n; i++) { const a = i / n * T, k = .75 + r() * .5; c[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * rx * k, y + Math.sin(a) * ry * k); } c.closePath(); c.fill(); } },
  belly: (c, g, o) => { c.fillStyle = o.col; c.beginPath(); ell(c, (g.x0 + g.x1) / 2, g.bot + 1 + (o.dy || 0), (g.x1 - g.x0) * .46, (g.bot - g.top) * (o.ry ?? .34)); c.fill(); },
  dorsal: (c, g, o) => { c.strokeStyle = o.col; c.lineWidth = o.lw || 1.6; c.lineCap = 'round'; c.beginPath(); c.moveTo(g.x0 + 4, g.top + 1.5); c.quadraticCurveTo((g.x0 + g.x1) / 2, g.top - 1 + (o.sag || 1), g.x1 - 1, g.top + 3); c.stroke(); },
  socks: (c, g, o) => { c.fillStyle = o.col; for (let i = 0; i < 4; i++) if (!o.which || o.which[i]) c.fillRect(g.legX[i] - 4.5, G - (o.h || 8), 9, (o.h || 8) + 2); },
  band: (c, g, o) => { c.fillStyle = o.col; c.fillRect(g.x0 + (g.x1 - g.x0) * o.at, g.top - 6, o.wd, g.bot - g.top + 28); },
  shoulder: (c, g, o) => { c.fillStyle = o.col; c.beginPath(); ell(c, g.x0 + 5, g.top + (g.bot - g.top) * .45, 5, (g.bot - g.top) * .5); c.fill(); },
  tiger: (c, g, o) => PAT.stripes(c, g, { ...o, n: o.n || 11 }),
};

// ---------- the quadruped builder ----------
function headShape(c, h) {                                   // local space: poll at (0,0), nose to the left
  const len = h.len, dp = h.dp, dm = h.dm, drop = h.drop || 0, cv = h.cv || 0, jaw = h.jaw || 0, col = h.col;
  if (h.k === 'cat') {                                       // round skull with a short muzzle
    P(c, g => ell(c, -len * .38, dp * .5, len * .52, dp * .56), col);
    P(c, g => ell(c, -len * .82, dp * .72, len * .26, dm * .5), h.muz || shade(col, .2));
    P(c, g => ell(c, -len * .68, dp * 1.0, len * .3, dp * .17), h.muz || shade(col, .2), { w: .4 });
    return;
  }
  P(c, g => {
    g.moveTo(3, -1); g.bezierCurveTo(-len * .25, -1 - cv, -len * .7, drop - cv * .5, -len, drop);
    g.bezierCurveTo(-len - 1.6, drop + dm * .3, -len - 1.2, drop + dm * .95, -len + dm * .7, drop + dm);
    g.bezierCurveTo(-len * .5, drop + dm + jaw, -len * .2, dp + jaw * .4, 3, dp); g.closePath();
  }, col);
  if (h.muz) { c.save(); c.beginPath(); c.rect(-len - 3, drop - 2, len * .34 + 3, dm + 5); c.clip(); P(c, g => ell(c, -len + dm * .35, drop + dm * .55, dm * .8, dm * .62), h.muz, { w: 0 }); c.restore(); }
}
function ear(c, t, s, col, inner, dark) {                    // drawn at the poll, tilted back a little
  c.save();
  if (t === 'leaf') P(c, g => { g.moveTo(-.5, -.5); g.quadraticCurveTo(-3.5 * s, -4 * s, -1.6 * s, -7.5 * s); g.quadraticCurveTo(1.6 * s, -4.5 * s, 2.6 * s, -.5); g.closePath(); }, col);
  else if (t === 'tri') P(c, g => poly(g, [[-3.4 * s, -.5], [-3.6 * s, -6 * s], [.6 * s, -3 * s], [2.4 * s, -.2]]), col);
  else if (t === 'big') { P(c, g => { g.moveTo(-2.5 * s, -.5); g.quadraticCurveTo(-6 * s, -11 * s, -1 * s, -13 * s); g.quadraticCurveTo(4 * s, -9 * s, 3 * s, -.5); g.closePath(); }, col); if (inner) P(c, g => { g.moveTo(-1.6 * s, -1.5); g.quadraticCurveTo(-3.6 * s, -9 * s, -.6 * s, -10.5 * s); g.quadraticCurveTo(2.2 * s, -7 * s, 1.8 * s, -1.5); g.closePath(); }, inner, { w: 0 }); }
  else if (t === 'tuft') { P(c, g => poly(g, [[-3 * s, -.5], [-4.6 * s, -7 * s], [.8 * s, -3.5 * s], [2.4 * s, -.2]]), col); c.strokeStyle = dark || '#14100c'; c.lineWidth = 1.2; c.lineCap = 'round'; c.beginPath(); c.moveTo(-4.4 * s, -6.4 * s); c.lineTo(-6 * s, -11.5 * s); c.stroke(); dot(c, -6.1 * s, -12 * s, .9, dark || '#14100c'); }
  else if (t === 'round') P(c, g => ell(c, -1.2 * s, -2.8 * s, 2.7 * s, 2.7 * s), col);
  else if (t === 'long') P(c, g => { g.moveTo(-1, -.5); g.quadraticCurveTo(-4 * s, -8 * s, -.5 * s, -12 * s); g.quadraticCurveTo(3 * s, -7 * s, 2.5, -.5); g.closePath(); }, col);
  c.restore();
}
function neckPath(g, a, b, hx, hy, hd, th, arch, S) {
  if (S) {                                                     // camel: up from the shoulder, then forward into a small head
    const dy = b[1] - hy - hd;
    g.moveTo(a[0], a[1]); g.bezierCurveTo(a[0] - 3, a[1] - (a[1] - hy) * .55, hx + 9, hy + (a[1] - hy) * .5, hx + 2, hy - 1);
    g.lineTo(hx + 1, hy + hd); g.bezierCurveTo(hx + 8, hy + hd + dy * .35, b[0] - 6, b[1] - dy * .45, b[0], b[1]); g.closePath(); return;
  }            // a = top base, b = bottom base, head poll (hx,hy), throat (hx-?, hy+hd)
  g.moveTo(a[0], a[1]); g.quadraticCurveTo((a[0] + hx) / 2 - arch * .4, Math.min(a[1], hy) - arch, hx + 2, hy - 1);
  g.lineTo(hx + 1 - th * .1, hy + hd); g.quadraticCurveTo((b[0] + hx) / 2 - arch * .15, (b[1] + hy + hd) / 2 + arch * .15, b[0], b[1]); g.closePath();
}
function leg(c, hx, hy, ph0, far, hind, f, o, legc) {
  const walk = f.a === 'walk', act = f.a === 'action', ph = f.ph, w = (o.legW ?? 4.4) * (hind && o.hindW ? o.hindW : 1);
  const stance = ph0 === 0 ? .42 : -.42;                       // a relaxed stance: the pairs stand apart even when idle
  const s = walk ? Math.sin(ph * T + ph0) : act ? Math.sin(ph0) * .35 + stance * .6 : stance, lift = walk ? Math.max(0, Math.cos(ph * T + ph0)) * (o.lift ?? 3.5) : 0;
  const fx = hx + s * 7 * (o.stride ?? 1) + (hind ? 1 : -1), fy = G - lift, bend = hind ? (o.hock ?? 4) : (o.knee ?? -.5), kx = (hx + fx) / 2 + bend + s * 1.5, ky = hy + (fy - hy) * (o.kneeAt ?? .52);
  const col = far ? shade(legc, -.2) : legc, low = o.sock && !far ? o.sock : (o.sock ? shade(o.sock, -.15) : col);
  const tw = w * (o.thigh ?? 1.2), w1 = tw * 1.1, w2 = w * .74;
  c.lineCap = 'round'; c.lineJoin = 'round';
  for (const [d, up] of [[1.1, 0], [0, 1]]) {            // edge pass first, then fills, so the knee joins without a seam
    c.strokeStyle = up ? col : shade(col, -.34); c.lineWidth = w1 + d; c.beginPath(); c.moveTo(hx, hy); c.lineTo(kx, ky); c.stroke();
    c.strokeStyle = up ? low : shade(low, -.34); c.lineWidth = w2 + d; c.beginPath(); c.moveTo(kx, ky); c.lineTo(fx, fy - 2); c.stroke();
    if (o.knob) { dot(c, kx, ky, o.knob + d * .5, up ? col : shade(col, -.34)); }
  }
  if (o.feather) { c.fillStyle = o.feather; c.beginPath(); c.moveTo(fx - w * .9, fy - 8); c.quadraticCurveTo(fx - w * 1.7, fy - 2, fx - w * 1.3, fy); c.lineTo(fx + w * 1.3, fy); c.quadraticCurveTo(fx + w * 1.5, fy - 3, fx + w * .8, fy - 8); c.closePath(); c.fill(); c.strokeStyle = shade(o.feather, -.3); c.lineWidth = .5; c.stroke(); }
  const foot = o.foot || 'hoof';
  if (foot === 'hoof') P(c, g => { g.moveTo(fx - w * .6, fy - 3.2); g.lineTo(fx + w * .6, fy - 3.2); g.quadraticCurveTo(fx + w * 1.05, fy - 1, fx + w * .85, fy); g.lineTo(fx - w * .85, fy); g.quadraticCurveTo(fx - w * 1.05, fy - 1, fx - w * .6, fy - 3.2); g.closePath(); }, o.hoofc || '#2a2420');
  else if (foot === 'paw') P(c, g => ell(c, fx - 1, fy - 1.2, w * .95, w * .6), shade(low, .1));
  else if (foot === 'pad') P(c, g => ell(c, fx - .5, fy - 1.1, w * 1.25, w * .55), shade(low, -.1));
  return fx;
}
export function quad(c, f, o) {
  const ph = f.ph, walk = f.a === 'walk', act = f.a === 'action', col = o.c, legH = o.legH ?? 24, D = o.D ?? 20, L = o.L ?? 36, bx = o.bx ?? 54, legc = o.legc || col;
  const bob = walk ? -Math.abs(Math.sin(ph * T)) * (o.bounce ?? 1.4) : Math.sin(ph * T) * .6, lunge = act ? -Math.sin(ph * Math.PI) * 5 : 0;
  c.save(); c.translate(lunge, bob);
  const by = G - legH - D / 2 + 3, x0 = bx - L / 2, x1 = bx + L / 2, top = by - D / 2, bot = by + D / 2, ch = o.chest ?? 2, rp = o.rump ?? 2, sag = o.sag ?? 1, tuck = o.tuck ?? 0;
  const hd = o.head, nx = x0 + (o.nx ?? -8), ny = top + (o.ny ?? -8), thN = o.neckTh ?? 9;
  const g = { x0, x1, top, bot, legX: [x0 + 6, x0 + 11, x1 - 12, x1 - 7] };
  // tail (behind the body)
  const ty = top + 3 + (o.tailY ?? 0), sw = Math.sin(ph * T * (walk ? 2 : 1)) * (walk ? 2.2 : 1.4);
  const tail = o.tail || {};
  c.lineCap = 'round';
  if (tail.k === 'horse') P(c, q => { q.moveTo(x1 - 2, ty); q.bezierCurveTo(x1 + 5 + sw, ty - 2, x1 + 9 + sw, ty + (tail.len ?? 18) * .5, x1 + 5 + sw * 1.5, ty + (tail.len ?? 18)); q.bezierCurveTo(x1 + 1, ty + (tail.len ?? 18) * .7, x1 + 2, ty + 6, x1 - 2, ty + 5); q.closePath(); }, tail.col || o.mane || col);
  else if (tail.k === 'whip' || tail.k === 'long') { const len = tail.len ?? 26, tw = tail.w ?? 3.2; c.strokeStyle = shade(tail.col || col, -.34); c.lineWidth = tw + 1.1; c.beginPath(); c.moveTo(x1 - 2, ty + 2); c.bezierCurveTo(x1 + 8, ty + 6 + sw, x1 + 14 + sw, ty - len * .2, x1 + 10 + sw * 1.5, ty - len * (tail.up ?? .5)); c.stroke(); c.strokeStyle = tail.col || col; c.lineWidth = tw; c.stroke(); if (tail.tip) { c.strokeStyle = tail.tip; c.lineWidth = tw + .2; c.beginPath(); c.moveTo(x1 + 11 + sw, ty - len * .32); c.bezierCurveTo(x1 + 13 + sw, ty - len * .4, x1 + 12 + sw * 1.4, ty - len * .46, x1 + 10 + sw * 1.5, ty - len * (tail.up ?? .5)); c.stroke(); } if (tail.rings) { c.strokeStyle = tail.rings; c.lineWidth = 1.2; for (let i = 0; i < 5; i++) { const t = .25 + i * .14, xx = x1 + 3 + t * 12 + sw * t, yy = ty + 4 - t * len * .55; c.beginPath(); c.moveTo(xx - 2, yy); c.lineTo(xx + 2.4, yy - .6); c.stroke(); } } }
  else if (tail.k === 'tuft') { c.strokeStyle = shade(col, -.3); c.lineWidth = 3; c.beginPath(); c.moveTo(x1 - 2, ty + 2); c.bezierCurveTo(x1 + 8, ty + 8, x1 + 10 + sw, ty + 16, x1 + 7 + sw, ty + (tail.len ?? 24)); c.stroke(); c.strokeStyle = col; c.lineWidth = 2; c.stroke(); P(c, q => ell(c, x1 + 7 + sw, ty + (tail.len ?? 24) + 2, 3.4, 5.6, .1), tail.col || '#3a2616'); }
  else if (tail.k === 'bushy') P(c, q => { q.moveTo(x1 - 3, ty + 1); q.bezierCurveTo(x1 + 8, ty - 6 + sw, x1 + 20 + sw, ty + 6, x1 + 16 + sw, ty + 14); q.bezierCurveTo(x1 + 10, ty + 18, x1 + 2, ty + 9, x1 - 3, ty + 6); q.closePath(); }, col), tail.tip && P(c, q => { q.moveTo(x1 + 12 + sw, ty + 10); q.bezierCurveTo(x1 + 18 + sw, ty + 6, x1 + 19 + sw, ty + 12, x1 + 15 + sw, ty + 15); q.closePath(); }, tail.tip, { w: .5 });
  else if (tail.k === 'short') P(c, q => ell(c, x1 + 2, ty + 3, tail.len ?? 4, 2.4, .6), tail.col || col);
  else if (tail.k === 'thick') P(c, q => { q.moveTo(x1 - 2, ty); q.bezierCurveTo(x1 + 12, ty - 4 + sw, x1 + 22 + sw, ty + 8, x1 + 14 + sw, ty + 20); q.bezierCurveTo(x1 + 8, ty + 14, x1 + 4, ty + 10, x1 - 2, ty + 7); q.closePath(); }, col);
  const a = [x0 + 9 + (o.neckBack ?? 0), top + 2], b = [x0 - 1, bot - 5];
  const neck = () => { P(c, q => neckPath(q, a, b, nx, ny, hd.dp, thN, o.arch ?? 3, o.neckS), o.neckc || col); if (o.neckExtra) o.neckExtra(c, { a, b, nx, ny, x0, top, bot }); };
  if (o.neckFirst) neck();
  // far legs, then the body
  const farF = leg(c, x0 + 11, bot - 2, Math.PI, true, false, f, o, legc), farH = leg(c, x1 - 12, bot - 3, 0, true, true, f, o, legc);
  P(c, q => {
    q.moveTo(x0 + 4, top + 2); q.bezierCurveTo(bx - L * .15, top - sag, bx + L * .2, top - (o.rumpUp ?? 1.5), x1 - 2, top + (o.rumpDrop ?? 3));
    q.bezierCurveTo(x1 + rp, top + D * .2, x1 + rp, bot - D * .3, x1 - 6, bot);
    q.bezierCurveTo(bx + L * .1, bot + (o.belly ?? 1) - tuck, bx - L * .2, bot + ch * .3 + (o.belly ?? 1), x0 + 2, bot - 1);
    q.bezierCurveTo(x0 - ch, bot - D * .3, x0 - ch, top + D * .3, x0 + 4, top + 2); q.closePath();
  }, col);
  if (o.humps) for (const hp of o.humps) {                       // fill the hump, then outline only its curve so no ledge shows where it joins the back
    const lean = hp.lean || 0, path = q => { q.moveTo(hp.x - hp.w, top + 5); q.bezierCurveTo(hp.x - hp.w * .9, top - hp.h * .5, hp.x - hp.w * .4 + lean, top - hp.h, hp.x + lean, top - hp.h); q.bezierCurveTo(hp.x + hp.w * .6 + lean, top - hp.h, hp.x + hp.w * .95, top - hp.h * .3, hp.x + hp.w, top + 5); };
    c.beginPath(); path(c); c.closePath(); c.fillStyle = o.humpc || col; c.fill(); c.beginPath(); path(c); c.strokeStyle = shade(o.humpc || col, -.34); c.lineWidth = .8; c.lineJoin = 'round'; c.stroke();
  }
  if (o.shoulder) P(c, q => ell(c, x0 + 7, by - 1, o.shoulder[0], o.shoulder[1]), shade(col, .06), { w: .4 });
  // neck, mane behind the head (lion), head
  if (o.mane === 'lion') {
    const R = o.maneR ?? 14, mcx = nx + 2, mcy = ny + hd.dp * .5 + 2;
    if (o.maneBelly) P(c, q => smoothBlob(q, lobes(x0 + 7, bot - 4, 11, 7, 10, .14, 4)), shade(o.maneC, -.08), { w: .8 });
    P(c, q => smoothBlob(q, lobes(mcx, mcy, R * 1.22, R, 14, .13, 5)), shade(o.maneC, -.1), { w: .9 });
    P(c, q => smoothBlob(q, lobes(mcx + 1.5, mcy + 1, R * .98, R * .8, 12, .1, 6)), o.maneC, { w: .5 });
    P(c, q => smoothBlob(q, lobes(mcx + 3, mcy + 1.5, R * .62, R * .55, 10, .1, 7)), shade(o.maneC, .16), { w: .4 });
  }
  if (!o.neckFirst) neck();
  c.save(); c.translate(nx, ny); c.rotate(hd.pitch || 0);
  if (o.earBack) ear(c, o.ear.t, o.ear.s, o.ear.col || shade(col, -.12), o.ear.inner, o.ear.dark);
  headShape(c, { ...hd, col: o.headc || col }); c.restore();
  // near legs
  const nF = leg(c, x0 + 6, bot - 2, 0, false, false, f, o, legc), nH = leg(c, x1 - 7, bot - 3, Math.PI, false, true, f, o, legc);
  const hm = o.muscle ?? 0; if (hm) { P(c, q => ell(c, x1 - 8, by + 2, 5.5 * hm, D * .48, .55), shade(col, .05), { w: .4, edge: shade(col, -.12) }); P(c, q => ell(c, x0 + 8, by + 1, 4.5 * hm, D * .42, -.45), shade(col, .04), { w: .4, edge: shade(col, -.1) }); }
  // patterns on the coat, then details
  atop(c, cc => { for (const p of o.pats || []) PAT[p.k](cc, g, p); });
  if (o.pats2) atop(c, cc => { c.save(); c.translate(nx, ny); c.rotate(hd.pitch || 0); for (const p of o.pats2) p(cc, hd); c.restore(); });
  if (o.mane && o.mane !== 'lion') horseMane(c, o, { a, nx, ny, hd, x0, top, ph });
  c.save(); c.translate(nx, ny); c.rotate(hd.pitch || 0);
  if (o.farEar && o.ear) { c.save(); c.translate(o.farEar, .9); ear(c, o.ear.t, o.ear.s, shade(o.ear.col || col, -.22), o.ear.inner, o.ear.dark); c.restore(); }
  if (!o.earBack && o.ear) ear(c, o.ear.t, o.ear.s, o.ear.col || shade(col, -.12), o.ear.inner, o.ear.dark);
  if (o.ear2) ear(c, o.ear2.t, o.ear2.s, o.ear2.col || shade(col, -.2), o.ear2.inner, o.ear2.dark);
  const ex = -hd.len * (hd.ex ?? .4), ey = (hd.drop || 0) * .2 + hd.dp * (hd.ey ?? .42);
  if (o.marks) o.marks(c, hd, ex, ey);
  eye(c, ex, ey, o.eyeR ?? 1.5, o.eyec || '#1a1410', o.eyeGlow);
  if (hd.k === 'cat') { const nxp = -hd.len * .99, nyp = hd.dp * .62; P(c, q => poly(q, [[nxp - 1.5, nyp - 1.1], [nxp + 1.7, nyp - 1.4], [nxp + .1, nyp + 1.5]]), o.nosec || '#c0807a', { w: .3 }); c.strokeStyle = '#3a2418'; c.lineWidth = .6; c.beginPath(); c.moveTo(nxp + .1, nyp + 1.5); c.lineTo(nxp + .4, nyp + 3); c.quadraticCurveTo(nxp + 2.8, nyp + 4.3, nxp + 5.4, nyp + 3.2); c.stroke(); for (const [dx, dy] of [[2.6, 1.1], [4.2, 2.2], [1.4, 2.4]]) dot(c, nxp + dx + 1, nyp + dy, .35, 'rgba(30,20,12,.5)'); }
  else dot(c, -hd.len + .8, (hd.drop || 0) + hd.dm * .35, o.noseR ?? 1.2, o.nosec || '#2a1a16');
  if (o.headExtra) { c.save(); if (o.hornsUp) c.rotate(-(hd.pitch || 0) + (o.hornTilt || 0)); o.headExtra(c, hd); c.restore(); }
  c.restore();
  if (o.decor) o.decor(c, { ...g, nx, ny, hd, ph, f, G, tailX: x1, tailY: ty, a, b });
  c.restore();
}
function horseMane(c, o, m) {
  const { a, nx, ny, hd, x0, top, ph } = m, col = o.mane, sw = Math.sin(ph * T) * 1.2;
  if (o.maneStyle === 'spiky') { c.fillStyle = col; for (let i = 0; i < 8; i++) { const t = i / 7, px = a[0] + (nx + 2 - a[0]) * t, py = a[1] + (ny - a[1]) * t - Math.sin(t * Math.PI) * (o.arch ?? 3) * .6; c.beginPath(); c.moveTo(px - 1.4, py + 1); c.lineTo(px + 1, py - 5.5 - (i % 2) * 1.5); c.lineTo(px + 2, py + 1.5); c.closePath(); c.fill(); } return; }
  const th = o.maneTh ?? 4.5, ar = o.arch ?? 3, cx = (a[0] + nx) / 2 - ar * .4, cy = Math.min(a[1], ny) - ar, p0 = [a[0] + 1, a[1] - 1], p2 = [nx + 2, ny - 1], inn = [], out = [];
  for (let k = 0; k <= 9; k++) { const t = k / 9, u = 1 - t, x = u * u * p0[0] + 2 * u * t * cx + t * t * p2[0], y = u * u * p0[1] + 2 * u * t * cy + t * t * p2[1], tx = 2 * u * (cx - p0[0]) + 2 * t * (p2[0] - cx), ty = 2 * u * (cy - p0[1]) + 2 * t * (p2[1] - cy), d = Math.hypot(tx, ty) || 1, wv = th * (.5 + .7 * Math.sin(Math.PI * Math.min(1, t * 1.05))) + sw * t; inn.push([x, y]); out.push([x + (-ty / d) * wv, y + (tx / d) * wv + Math.sin(t * 6 + m.ph * T) * .5]); }
  P(c, q => { q.moveTo(...inn[0]); for (const pt of inn) q.lineTo(...pt); for (const pt of out.slice().reverse()) q.lineTo(...pt); q.closePath(); }, col, { w: .6 });
  if (o.maneFlow) { c.strokeStyle = col; c.lineWidth = 1.7; c.lineCap = 'round'; for (let k = 1; k < 9; k += 2) { const [px, py] = out[k]; c.beginPath(); c.moveTo(px - 1, py); c.quadraticCurveTo(px + 3 + sw, py + o.maneFlow * .5, px + 1 + sw * 1.6, py + o.maneFlow); c.stroke(); } c.strokeStyle = shade(col, .25); c.lineWidth = .6; for (let k = 2; k < 9; k += 3) { const [px, py] = out[k]; c.beginPath(); c.moveTo(px, py); c.quadraticCurveTo(px + 2, py + o.maneFlow * .4, px + 1 + sw, py + o.maneFlow * .8); c.stroke(); } }
  c.save(); c.translate(nx, ny); c.rotate(hd.pitch || 0); P(c, q => { q.moveTo(-1, -1); q.quadraticCurveTo(-4, 1, -3 - (o.forelock ?? 2), (o.forelock ?? 2) + 5); q.quadraticCurveTo(1, 3, 3, -1); q.closePath(); }, col, { w: .5 }); c.restore();
}

// ---------- horses and camels: thickness, muscle, neck, coat patterns ----------
const H = o => ({ muscle: 1, L: 36, D: 19, legH: 29, legW: 4, chest: 3, rump: 3, nx: -7, ny: -16, neckTh: 10, arch: 4, hock: 4, tail: { k: 'horse', len: 20 }, ear: { t: 'leaf', s: 1 }, mane: '#3a2a20', ...o, head: { k: 'horse', len: 17, dp: 7.2, dm: 5, pitch: -.78, cv: 1.2, jaw: 1.2, ...(o.head || {}) } });
const blaze = w => (c, h) => { c.fillStyle = '#f6f0e4'; c.beginPath(); c.moveTo(-h.len * .08, -1); c.lineTo(-h.len * .08 + w, -1); c.lineTo(-h.len, (h.drop || 0) + h.dm * .5 + w * .4); c.lineTo(-h.len, (h.drop || 0) + h.dm * .1); c.closePath(); c.fill(); };
const bald = (c, h) => { c.fillStyle = '#f6f0e4'; c.beginPath(); c.moveTo(-h.len * .05, -2); c.lineTo(3, h.dp * .9); c.lineTo(-h.len * 1.05, (h.drop || 0) + h.dm * 1.1); c.lineTo(-h.len, (h.drop || 0) - 1); c.closePath(); c.fill(); };
const star = (c, h, ex, ey) => dot(c, ex + 3.2, ey - 2.2, 1.1, '#f6f0e4');
const camelLip = (c, h) => { P(c, g => ell(c, -h.len + 1.5, (h.drop || 0) + h.dm + 1.6, 3.2, 2.2, .3), '#a07a58', { w: .5 }); dot(c, -h.len + 1, (h.drop || 0) + 1.3, 1.1, '#3a2418'); c.strokeStyle = '#3a2418'; c.lineWidth = .6; c.beginPath(); c.moveTo(-h.len, (h.drop || 0) + h.dm * .6); c.lineTo(-h.len + 6, (h.drop || 0) + h.dm * .7); c.stroke(); };
const camelFace = (c, h, ex, ey) => { c.strokeStyle = '#2a1a10'; c.lineWidth = .7; c.lineCap = 'round'; for (const k of [-.4, .4]) { c.beginPath(); c.moveTo(ex + .6, ey - 1.2); c.lineTo(ex + 1.6 + k, ey - 2.4 + k * .6); c.stroke(); }
  };
const shaggy = (c, x1, y1, x2, y2, col, n, sz) => { c.fillStyle = col; for (let i = 0; i < n; i++) { const t = i / (n - 1), x = x1 + (x2 - x1) * t, y = y1 + (y2 - y1) * t; c.beginPath(); c.moveTo(x - sz * .6, y); c.lineTo(x + sz * .2, y + sz * (1.2 + (i % 2) * .6)); c.lineTo(x + sz * .8, y - .3); c.closePath(); c.fill(); c.lineJoin = 'round'; c.strokeStyle = col; c.lineWidth = .8; c.stroke(); } };
const HORSE = {
  dromedary: H({ c: '#d0a36a', L: 37, D: 19, legH: 31, legW: 3.4, thigh: 1.15, knob: 2.1, chest: 1.5, rump: 1.2, nx: -13, ny: -30, neckTh: 8, tuck: 2.4, bx: 58, hock: 3.4, knee: -1.2, neckS: true, foot: 'pad', hoofc: '#9a7448', humps: [{ x: 56, w: 9.5, h: 15, lean: 3 }], humpc: '#c89a5e', tail: { k: 'tuft', len: 12, col: '#7a5230' }, ear: { t: 'round', s: .75 }, mane: null, eyeR: 1.5, eyec: '#2a1a10',
    head: { len: 12.5, dp: 6.4, dm: 5, pitch: -.12, cv: -.5, jaw: 2.4, muz: '#dcb88a' }, pats: [{ k: 'belly', col: '#e8cf9e', ry: .2, dy: 1 }], headExtra: camelLip, marks: camelFace,
    decor: (c, g) => P(c, q => ell(c, g.x0 + 3.5, g.bot + 1.5, 3.4, 2.2), '#a07a52', { w: .4 }), bounce: 1.8, stride: 1.05 }),
  bactrian: H({ c: '#7a5636', L: 37, D: 21, legH: 25, legW: 4.1, thigh: 1.15, knob: 2.4, chest: 3, rump: 2, nx: -12, ny: -25, neckTh: 9, tuck: 1.2, bx: 57, hock: 3, knee: -1, neckS: true, foot: 'pad', hoofc: '#4a3624', humps: [{ x: 49, w: 6.5, h: 12, lean: -1.5 }, { x: 64, w: 6.5, h: 11, lean: 2 }], humpc: '#6a482a', tail: { k: 'tuft', len: 13, col: '#4a3020' }, ear: { t: 'round', s: .7 }, mane: null, eyeR: 1.5, eyec: '#2a1a10',
    head: { len: 12, dp: 6.8, dm: 5.4, pitch: -.14, cv: -.4, jaw: 2.4, muz: '#a07c58' }, headExtra: camelLip, marks: camelFace, bounce: 1,
    neckExtra: (c, n) => { shaggy(c, n.nx + 5, n.ny + 10, n.b[0] + 2, n.b[1] - 2, '#4e3622', 6, 3.2); },
    decor: (c, g) => { shaggy(c, g.x0 + 2, g.bot - 2, g.x1 - 10, g.bot - 1, '#3e2a1a', 7, 3.6); shaggy(c, g.x0 + 3, g.bot + 1, g.x0 + 3, g.bot + 11, '#3e2a1a', 4, 3); for (const hx of [49, 64]) shaggy(c, hx - 4, g.top - 7, hx + 3, g.top - 7, '#3e2a1a', 4, 2.8); } }),
  przewalski: H({ c: '#cfa468', L: 33, D: 21, legH: 24, legW: 4.7, chest: 3.5, rump: 2.5, nx: -6, ny: -12, neckTh: 13, arch: 2, mane: '#2a2018', maneStyle: 'spiky', tail: { k: 'horse', len: 17, col: '#2a2018' }, legc: '#8a6a44', sock: '#3a2a1e', ear: { t: 'leaf', s: .9 },
    head: { len: 16, dp: 8.2, dm: 6.6, pitch: -.72, cv: .6, jaw: 2, muz: '#eddcb8' }, pats: [{ k: 'belly', col: '#ecd9b2' }, { k: 'dorsal', col: '#3a2a1e', lw: 1.8 }, { k: 'bars', col: '#3a2a1e' }, { k: 'shoulder', col: '#a87a46' }] }),
  mongolian: H({ c: '#8a5a38', L: 31, D: 20, legH: 23, legW: 4.4, chest: 3, rump: 2.5, nx: -6, ny: -11, neckTh: 12, arch: 2.5, mane: '#26180f', maneTh: 7, maneFlow: 7, forelock: 5, tail: { k: 'horse', len: 21, col: '#26180f' }, ear: { t: 'leaf', s: .9 },
    head: { len: 15, dp: 8, dm: 6, pitch: -.72, cv: .8, jaw: 1.8 }, pats: [{ k: 'patches', col: '#f0e6d4', seed: 4, blobs: [[.25, .3, 6.5, 5], [.62, .55, 9, 6], [.88, .25, 5, 5], [.45, .95, 8, 5]] }, { k: 'socks', col: '#f0e6d4', which: [1, 0, 0, 1], h: 7 }], pats2: [blaze(3)] }),
  andalusian: H({ c: '#c4c8ce', L: 35, D: 20, legH: 28, legW: 4, chest: 4, rump: 3.6, nx: -6, ny: -19, neckTh: 11.5, arch: 8, mane: '#e6e8ec', maneTh: 6, maneFlow: 9, forelock: 3, tail: { k: 'horse', len: 25, col: '#e6e8ec' }, legc: '#a4a8b0', hoofc: '#4a4650',
    head: { len: 15.5, dp: 7.4, dm: 4.8, pitch: -.8, cv: 2.4, jaw: 1.2 }, pats: [{ k: 'dapples', col: '#8f949e', n: 26, seed: 6 }, { k: 'belly', col: '#d8dbe0' }] }),
  friesian: H({ c: '#18171c', L: 36, D: 21, legH: 27, legW: 4.6, chest: 4, rump: 3.6, nx: -6, ny: -19, neckTh: 12, arch: 8, mane: '#0e0d11', maneTh: 7, maneFlow: 11, forelock: 4, tail: { k: 'horse', len: 28, col: '#0e0d11' }, feather: '#222127', hoofc: '#0c0b0e', eyec: '#3a2a20',
    head: { len: 15.5, dp: 7.6, dm: 5, pitch: -.78, cv: 1.6, jaw: 1.6 }, marks: star, pats: [{ k: 'dapples', col: '#26252c', n: 14 }] }),
  lipizzaner: H({ c: '#f0ede4', L: 33, D: 21, legH: 26, legW: 4.3, chest: 4.5, rump: 3.6, nx: -5, ny: -19, neckTh: 13, arch: 9, mane: '#e2dccd', maneTh: 7, maneFlow: 6, forelock: 3, tail: { k: 'horse', len: 22, col: '#e2dccd' }, legc: '#e2ded2', hoofc: '#8a7e70', sag: 2, eyec: '#2a2018',
    head: { len: 14.5, dp: 7.6, dm: 4.8, pitch: -.85, cv: 2, jaw: 1.2, muz: '#d8cfc2' }, pats: [{ k: 'flecks', col: '#bdb6a6', n: 70 }, { k: 'dapples', col: '#dcd6c8', n: 18 }, { k: 'belly', col: '#e3ddd0' }] }),
  shire: H({ c: '#6e4026', L: 37, D: 23, legH: 24, legW: 5.4, hindW: 1.1, chest: 4.5, rump: 4, nx: -6, ny: -13, neckTh: 13, arch: 3.5, stride: .85, bounce: .9, mane: '#1c120c', maneTh: 6.5, maneFlow: 5, tail: { k: 'horse', len: 20, col: '#1c120c' }, feather: '#f4f0e4', sock: '#f4f0e4', hoofc: '#2a2420', hock: 3.6,
    head: { len: 17, dp: 8.6, dm: 6.2, pitch: -.72, cv: 2.2, jaw: 2 }, pats: [{ k: 'belly', col: '#7e4e30' }], pats2: [blaze(4)], eyeR: 1.6 }),
  criollo: H({ c: '#a8542a', L: 33, D: 20, legH: 26, legW: 4.4, chest: 3.5, rump: 3, nx: -6, ny: -15, neckTh: 10.5, arch: 4, mane: '#3a2014', tail: { k: 'horse', len: 21, col: '#3a2014' }, head: { len: 16, dp: 7.8, dm: 5.4, pitch: -.78, cv: 1, jaw: 1.5 },
    pats: [{ k: 'patches', col: '#f3ece0', seed: 8, blobs: [[.5, 1, 13, 6.5], [.15, .8, 6, 4.5], [.9, .9, 6, 5], [.75, .35, 4, 3]] }, { k: 'socks', col: '#f3ece0', which: [0, 1, 1, 0], h: 6 }], pats2: [bald] }),
  paso_fino: H({ c: '#e4b25e', L: 33, D: 17, legH: 29, legW: 3.6, chest: 2.6, rump: 2.4, nx: -7, ny: -17, neckTh: 8.8, arch: 6, mane: '#f7edd2', maneTh: 5, maneFlow: 10, forelock: 4, tail: { k: 'horse', len: 25, col: '#f7edd2' }, sock: '#f7f0e0', hoofc: '#6a5a48',
    head: { len: 16, dp: 6.5, dm: 4.4, pitch: -.78, cv: .8, jaw: .8 }, pats: [{ k: 'socks', col: '#f7f0e0', h: 8 }, { k: 'dorsal', col: '#c48a3a', lw: 1.2 }], pats2: [blaze(2.4)] }),
  peruvian_paso: H({ c: '#5a2e1c', L: 34, D: 19, legH: 27, legW: 4.2, chest: 3.5, rump: 3.2, nx: -6, ny: -17, neckTh: 10.4, arch: 6.5, hock: 5.5, mane: '#e8d2a0', maneTh: 7, maneFlow: 13, forelock: 5, tail: { k: 'horse', len: 29, col: '#e8d2a0' }, hoofc: '#241812',
    head: { len: 15.5, dp: 7.4, dm: 5, pitch: -.8, cv: 1.2, jaw: 1.4 }, pats: [{ k: 'belly', col: '#6c3a24' }, { k: 'flecks', col: '#7a4a30', n: 40 }] }),
  mangalarga: H({ c: '#b86a4a', L: 37, D: 17.5, legH: 30, legW: 3.7, chest: 2.6, rump: 2.6, nx: -7, ny: -16, neckTh: 8.6, arch: 4.5, mane: '#7a3a2c', maneTh: 4.6, maneFlow: 6, tail: { k: 'horse', len: 23, col: '#7a3a2c' }, hoofc: '#3a2a22',
    head: { len: 17, dp: 6.8, dm: 4.6, pitch: -.76, cv: .6, jaw: .9 }, pats: [{ k: 'flecks', col: '#f4e8dc', n: 170 }, { k: 'belly', col: '#d89a78' }] }),
};

// ---------- wild cats: each one its own build ----------
PAT.lattice = (c, g, o) => { const rows = o.rows || 3, cols = o.cols || 7, r = rng(o.seed || 3); c.lineCap = 'round';
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { const x = g.x0 + 3 + (i + (j % 2 ? .5 : 0)) * (g.x1 - g.x0 - 4) / cols + (r() - .5), y = g.top + 2 + j * ((g.bot - g.top - 2) / rows) + (r() - .5), s = (o.r || 2.4) * (.92 + r() * .2);
    if (o.fill) dot(c, x, y, s * .85, o.fill); c.strokeStyle = o.col; c.lineWidth = o.lw || 1.2; const a0 = r() * T; c.beginPath(); c.arc(x, y, s, a0, a0 + T * .82); c.stroke(); }
  for (let i = 0; i < (o.legs ?? 10); i++) dot(c, g.x0 + 3 + r() * (g.x1 - g.x0 - 6), g.bot + 3 + r() * 12, .9, o.col); };
const headSpots = col => (c, h) => { for (const [fx, fy] of [[.3, .12], [.46, .16], [.2, .3], [.36, .78], [.2, .82], [.78, .62], [.74, .76], [.55, .55]]) dot(c, -h.len * fx, h.dp * fy, .75, col); };
PAT.flank = (c, g, o) => { c.strokeStyle = o.col; c.lineWidth = o.lw || 2; c.lineCap = 'round'; c.beginPath(); c.moveTo(g.x0 + 8, g.top + (g.bot - g.top) * .62); c.lineTo(g.x1 - 3, g.top + (g.bot - g.top) * .5); c.stroke(); };
const C = o => ({ neckFirst: true, farEar: 3.2, L: 32, D: 15, legH: 15, legW: 4.2, foot: 'paw', chest: 3, rump: 2, nx: -9, ny: -4, neckTh: 10, arch: 1, sag: 1, belly: 0, bounce: 1.8, hock: 3, thigh: 1.2, ear: { t: 'round', s: 1 }, tail: { k: 'long', len: 24, w: 3.4 }, eyeR: 1.4, ...o, head: { k: 'cat', len: 13, dp: 12, dm: 7, pitch: 0, ...(o.head || {}) } });
const tears = (c, h, ex, ey) => { c.strokeStyle = '#1e160e'; c.lineWidth = 1.2; c.lineCap = 'round'; c.beginPath(); c.moveTo(ex - .5, ey + 1); c.quadraticCurveTo(ex - 3, ey + 4, ex - 2.6, ey + 6.4); c.stroke(); };
const cheek = (c, h, ex, ey) => { c.strokeStyle = '#4a2c14'; c.lineWidth = 1; c.lineCap = 'round'; for (const k of [0, 1]) { c.beginPath(); c.moveTo(ex + 1, ey + 1 + k * 2.4); c.lineTo(ex - 5, ey + 3 + k * 2.6); c.stroke(); } c.strokeStyle = '#f2e8d0'; c.beginPath(); c.moveTo(ex - 1.2, ey - 2.4); c.lineTo(ex + 2.4, ey - 3.6); c.stroke(); };
const soft = c => { c.lineJoin = 'round'; c.strokeStyle = c.fillStyle; c.lineWidth = .7; c.stroke(); };
const mantle = (c, g) => { c.fillStyle = '#8a98a4'; for (let i = 0; i < 9; i++) { const x = g.x0 + 5 + i * 2.8; c.beginPath(); c.moveTo(x - 1.5, g.top + 2); c.lineTo(x + .5, g.top - 4 - (i % 3)); c.lineTo(x + 2.2, g.top + 2); c.closePath(); c.fill(); soft(c); } };
const cheekFur = (c, h) => { c.fillStyle = '#f4ead2'; for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(-h.len * .3, h.dp * .62 + i * 1.6); c.lineTo(-h.len * .3 + 4.5, h.dp * .78 + i * 2.1); c.lineTo(-h.len * .06, h.dp * .56 + i * 2); c.closePath(); c.fill(); soft(c); } };
const CAT = {
  cat_cheetah: C({ c: '#e6bd6e', L: 36, D: 14, legH: 24, legW: 3.3, tuck: 3, chest: 4, rump: 1.5, nx: -11, ny: -3, neckTh: 7, sag: 3, head: { len: 11, dp: 9.5, dm: 5 }, ear: { t: 'round', s: .8, col: '#2a2016' }, tail: { k: 'long', len: 32, w: 3, rings: '#2a2016', tip: '#f6f0e0', up: .55 }, marks: tears, stride: 1.4,
    pats: [{ k: 'belly', col: '#f6e8c8' }, { k: 'spots', col: '#2a2016', n: 60, r: 1.2, legs: 10 }] }),
  cat_cheetah_teen: C({ c: '#ecc47a', L: 28, D: 12.5, legH: 19, legW: 3.1, tuck: 2, chest: 3.4, nx: -9, ny: -3, neckTh: 6.5, sag: 2.4, head: { len: 10.5, dp: 9.5, dm: 5 }, ear: { t: 'round', s: .9, col: '#2a2016' }, tail: { k: 'long', len: 26, w: 3, rings: '#2a2016', tip: '#f6f0e0', up: .5 }, marks: tears, decor: mantle, stride: 1.3,
    pats: [{ k: 'belly', col: '#f8ecd0' }, { k: 'spots', col: '#2e2418', n: 40, r: 1.1, legs: 6 }] }),
  cat_lion_male: C({ c: '#c9984f', L: 41, D: 21, legH: 23, legW: 5.2, chest: 5, rump: 1.2, nx: -7, ny: -5, neckTh: 13, sag: 2, rumpDrop: 4, belly: 1.4, muscle: .7, head: { len: 13.5, dp: 12, dm: 8.2, muz: '#ead3a0' }, ear: { t: 'round', s: .9, col: '#8a5a2a' }, mane: 'lion', maneC: '#5e3216', maneR: 14.5, maneBelly: 1, tail: { k: 'tuft', len: 27, col: '#2e1a0c' }, bounce: 1, stride: .85, eyec: '#3a2410',
    marks: (c, h, ex, ey) => { c.strokeStyle = '#6a4220'; c.lineWidth = .8; c.lineCap = 'round'; c.beginPath(); c.moveTo(ex - 3, ey - 1); c.lineTo(ex - 5.5, ey - 2.4); c.moveTo(ex + 3, ey - 3.2); c.lineTo(ex + .2, ey - 4.4); c.stroke(); }, pats: [{ k: 'belly', col: '#dcba7c', ry: .2, dy: 1 }] }),
  cat_lion_female: C({ c: '#d7ac68', L: 38, D: 16.5, legH: 22, legW: 4.2, chest: 3.6, rump: 1.6, nx: -9, ny: -6, neckTh: 9.5, sag: 1.4, head: { len: 13.5, dp: 10.6, dm: 7.2, muz: '#efdcb2' }, tail: { k: 'tuft', len: 28, col: '#3e2410' }, ear: { t: 'round', s: 1, col: '#c89a58' }, stride: 1.2, bounce: 1.4, eyec: '#3a2410',
    marks: (c, h, ex, ey) => { c.strokeStyle = '#7a5630'; c.lineWidth = .8; c.lineCap = 'round'; c.beginPath(); c.moveTo(ex - 2, ey + 1.6); c.lineTo(ex - 5.4, ey + 3.2); c.stroke(); }, pats: [{ k: 'belly', col: '#efdcb2', ry: .2, dy: 1 }] }),
  cat_leopard: C({ c: '#dcaa50', L: 37, D: 17, legH: 15, legW: 4.8, thigh: 1.2, chest: 3.4, rump: 2, nx: -9, ny: -3, neckTh: 11, sag: 2.4, head: { len: 12.5, dp: 12, dm: 7.4, muz: '#f2e2b6' }, ear: { t: 'round', s: .9, col: '#2a1c10' }, tail: { k: 'long', len: 34, w: 3.8, rings: '#2a1c10', tip: '#2a1c10', up: .35 }, stride: .95,
    pats2: [headSpots('#2a1c10')], pats: [{ k: 'belly', col: '#f2e2b6' }, { k: 'lattice', col: '#3a2514', fill: '#c28a36', rows: 3, cols: 5, r: 1.9, lw: 1 }] }),
  cat_leopard_teen: C({ c: '#e0b462', L: 28, D: 14, legH: 12, legW: 4, chest: 2.8, nx: -8, ny: -3, neckTh: 8.6, head: { len: 12, dp: 12.4, dm: 7.2, muz: '#f4e6bc' }, ear: { t: 'round', s: 1, col: '#2a1c10' }, tail: { k: 'long', len: 25, w: 3.3, rings: '#2a1c10', tip: '#2a1c10', up: .45 },
    pats2: [headSpots('#2a1c10')], pats: [{ k: 'belly', col: '#f4e6bc' }, { k: 'lattice', col: '#3a2514', fill: '#c8923e', rows: 2, cols: 4, r: 1.8, lw: 1, legs: 7 }] }),
  cat_panther: C({ c: '#1f1d27', L: 37, D: 17, legH: 15, legW: 4.8, thigh: 1.2, chest: 3.4, rump: 2, nx: -9, ny: -3, neckTh: 11, sag: 2.4, head: { len: 12.5, dp: 12, dm: 7.4, muz: '#2d2b38' }, ear: { t: 'round', s: .9, col: '#17151d' }, eyec: '#e8f070', eyeGlow: '#c8e850', eyeR: 1.7, nosec: '#4a3a44', tail: { k: 'long', len: 35, w: 3.9, up: .35 }, stride: .95,
    pats: [{ k: 'belly', col: '#2b2935' }, { k: 'lattice', col: '#34323f', rows: 3, cols: 5, r: 1.9, lw: 1, legs: 6 }] }),
  cat_serval: C({ c: '#dcae5a', L: 30, D: 12, legH: 27, legW: 3.1, tuck: 2, chest: 2.5, rump: 1.5, nx: -9, ny: -12, neckTh: 6, arch: 1.5, head: { len: 9.5, dp: 8.5, dm: 4.6 }, ear: { t: 'big', s: 1.25, col: '#d4a450', inner: '#3a2a1c' }, tail: { k: 'long', len: 14, w: 3, rings: '#241a10', tip: '#241a10', up: .25 }, stride: 1.3, bounce: 2.2,
    pats: [{ k: 'belly', col: '#f8f0dc' }, { k: 'spots', col: '#241a10', n: 30, r: 1.8, legs: 8 }, { k: 'stripes', col: '#241a10', n: 3, lw: 1.3 }], marks: tears }),
  cat_serval_teen: C({ c: '#dfb464', L: 23, D: 10.5, legH: 21, legW: 2.9, tuck: 1.4, nx: -8, ny: -10, neckTh: 5.6, head: { len: 9.5, dp: 9, dm: 4.8 }, ear: { t: 'big', s: 1.35, col: '#d8aa58', inner: '#3a2a1c' }, tail: { k: 'long', len: 12, w: 2.8, rings: '#241a10', tip: '#241a10', up: .25 }, stride: 1.2, bounce: 2,
    pats: [{ k: 'belly', col: '#f8f0dc' }, { k: 'spots', col: '#241a10', n: 22, r: 1.5, legs: 5 }] }),
  cat_caracal: C({ c: '#b9764a', L: 31, D: 15, legH: 19, legW: 3.8, chest: 3, nx: -9, ny: -5, neckTh: 8.5, head: { len: 11, dp: 10.5, dm: 5.8, muz: '#f4e2c6' }, ear: { t: 'tuft', s: 1.1, col: '#14100c', dark: '#14100c' }, tail: { k: 'long', len: 17, w: 3.4, up: .3 }, bounce: 2.4,
    marks: (c, h, ex, ey) => { c.strokeStyle = '#14100c'; c.lineWidth = 1.1; c.lineCap = 'round'; c.beginPath(); c.moveTo(ex - 1, ey - 3.2); c.lineTo(ex + 3.2, ey - 4.6); c.moveTo(ex - .6, ey + 1); c.lineTo(ex - 3.6, ey + 5); c.stroke(); }, pats: [{ k: 'belly', col: '#f0dcc0' }] }),
  cat_caracal_teen: C({ c: '#c0805a', L: 24, D: 12.5, legH: 15, legW: 3.4, nx: -8, ny: -4, neckTh: 7.5, head: { len: 11, dp: 10.8, dm: 5.8, muz: '#f6e6cc' }, ear: { t: 'tuft', s: 1.15, col: '#14100c', dark: '#14100c' }, tail: { k: 'long', len: 14, w: 3.1, up: .3 }, bounce: 2,
    pats: [{ k: 'belly', col: '#f2e0c4' }] }),
  cat_sand_cat: C({ c: '#e6d2a4', L: 24, D: 13, legH: 9, legW: 3.8, chest: 2.4, rump: 1.4, nx: -8, ny: -3, neckTh: 9, head: { len: 14, dp: 11, dm: 6.4 }, ear: { t: 'big', s: 1.5, col: '#d8c08c', inner: '#efd6c0' }, tail: { k: 'long', len: 19, w: 4.3, rings: '#6a4e2a', tip: '#6a4e2a', up: .35 }, headExtra: cheekFur, stride: .8, bounce: 1,
    pats: [{ k: 'belly', col: '#faf2dc' }, { k: 'stripes', col: '#b49a68', n: 4, lw: .9 }] }),
  cat_golden_cat: C({ c: '#c88a3a', L: 34, D: 17, legH: 18, legW: 4.5, chest: 3, rump: 2, nx: -10, ny: -5, neckTh: 10.5, head: { len: 12.5, dp: 12, dm: 7.2, muz: '#e8cf92' }, ear: { t: 'round', s: 1, col: '#5a3a1a' }, tail: { k: 'long', len: 26, w: 3.8, tip: '#e8cf92', up: .45 }, marks: cheek,
    pats: [{ k: 'belly', col: '#ecd49a' }, { k: 'flecks', col: '#f4d890', n: 60 }] }),
};

// ---------- huntable desert animals (quadrupeds) ----------
const lyre = (c, s) => { c.strokeStyle = '#4a3a2a'; c.lineCap = 'round'; for (const [k, a] of [[1, 0], [.75, .5]]) { c.lineWidth = 2.1 * k; c.beginPath(); c.moveTo(-1 - a, -1); c.bezierCurveTo(-4 * s - a, -7 * s, -1 * s, -12 * s, -5 * s, -15 * s); c.stroke(); } };
const scimitar = (c, s, big) => { c.lineCap = 'round'; for (const col of ['#3a2c20', '#8a7658']) { c.strokeStyle = col; c.lineWidth = col === '#3a2c20' ? 4.4 * s + 1 : 4.4 * s; c.beginPath(); c.moveTo(-1, -1); c.bezierCurveTo(-1 * s, -10 * s, 7 * s, -16 * s, 18 * s * big, -10 * s); c.stroke(); } c.strokeStyle = '#3a2c20'; c.lineWidth = .8; for (let i = 1; i < 7; i++) { const t = i / 7, x = -1 + t * 20 * big, y = -1 - Math.sin(t * Math.PI) * 11 * s; c.beginPath(); c.moveTo(x - 1, y - 2 * s); c.lineTo(x + 1, y + 2 * s); c.stroke(); } };
const beard = (c, h) => P(c, g => poly(g, [[-h.len * .7, h.dm + 4], [-h.len * .5, h.dm + 10], [-h.len * .35, h.dm + 4]]), '#2e241a', { w: .4 });
const HUNT = {
  gazelle: { hornsUp: 1, L: 30, D: 12, legH: 28, legW: 2.6, tuck: 1.5, chest: 2, rump: 1.5, nx: -8, ny: -13, neckTh: 6, arch: 2.2, c: '#c88c54', ear: { t: 'leaf', s: 1.1 }, tail: { k: 'short', len: 3, col: '#2a2018' }, bounce: 2.6, stride: 1.3, hock: 3.5,
    head: { len: 12, dp: 5, dm: 3.6, pitch: -.5, cv: .4, jaw: .6 }, pats: [{ k: 'belly', col: '#f4ecd8' }, { k: 'flank', col: '#5a3a22', lw: 2.2 }, { k: 'band', col: '#f6efe0', at: .88, wd: 5 }], headExtra: c => lyre(c, 1),
    marks: (c, h, ex, ey) => { c.strokeStyle = '#4a2c18'; c.lineWidth = .9; c.beginPath(); c.moveTo(ex - 1, ey + .5); c.lineTo(ex - 7, ey + 4.6); c.stroke(); } },
  fennec_fox: { farEar: 3.4, L: 24, D: 10, legH: 13, legW: 2.8, foot: 'paw', chest: 2, rump: 1.5, nx: -7, ny: -4, neckTh: 6, c: '#ecc890', ear: { t: 'big', s: 2, col: '#e4bc84', inner: '#f6d8c8' }, tail: { k: 'bushy', tip: '#3a2a1c' }, bounce: 1.6, head: { len: 10, dp: 8, dm: 3.2, pitch: .05, cv: .2, jaw: .4 },
    pats: [{ k: 'belly', col: '#fbf2e2' }], marks: (c, h, ex, ey) => { c.strokeStyle = '#6a4a2a'; c.lineWidth = .8; c.beginPath(); c.moveTo(ex - 1, ey + 1); c.lineTo(ex - 3, ey + 4); c.stroke(); } },
  ibex_male: { hornsUp: 1, L: 34, D: 20, legH: 22, legW: 4, chest: 4, rump: 2, nx: -8, ny: -9, neckTh: 11, arch: 1.5, c: '#8c6a4a', ear: { t: 'leaf', s: .8 }, tail: { k: 'short', len: 3, col: '#2e2018' }, bounce: 1.2, stride: .9, hock: 3,
    head: { len: 12, dp: 7.6, dm: 5.2, pitch: -.42, cv: .8, jaw: 1.4 }, pats: [{ k: 'belly', col: '#d8c4a0' }, { k: 'dorsal', col: '#2e2018', lw: 2 }, { k: 'shoulder', col: '#5a4030' }], headExtra: (c, h) => { scimitar(c, 1.15, 1); beard(c, h); }, legc: '#6a4e36', sock: '#d8c4a0' },
  ibex_female: { hornsUp: 1, L: 30, D: 15.5, legH: 21, legW: 3.4, chest: 3, rump: 2, nx: -8, ny: -9, neckTh: 8.5, c: '#a58260', ear: { t: 'leaf', s: .85 }, tail: { k: 'short', len: 3, col: '#3a2c20' }, bounce: 1.8, head: { len: 11.5, dp: 6.4, dm: 4.4, pitch: -.45, cv: .5, jaw: .8 },
    pats: [{ k: 'belly', col: '#e0cfae' }, { k: 'dorsal', col: '#4a3626', lw: 1.5 }], headExtra: c => scimitar(c, .6, .6), legc: '#8a6a4a', sock: '#e0cfae' },
  ibex_kid: { hornsUp: 1, L: 19, D: 9.5, legH: 15, legW: 2.6, chest: 2, rump: 1.2, nx: -6, ny: -6, neckTh: 5.6, c: '#c8a478', ear: { t: 'leaf', s: .75 }, tail: { k: 'short', len: 2.4, col: '#5a4a3a' }, bounce: 2.4, head: { len: 8.5, dp: 6, dm: 4, pitch: -.4, cv: .3, jaw: .6 }, eyeR: 1.4,
    pats: [{ k: 'belly', col: '#f0e0c4' }], headExtra: c => { dot(c, -1, -1.5, 1.2, '#6a5a44'); dot(c, 1.2, -1.2, 1.1, '#6a5a44'); } },
};

// ---------- Gobi mobs built on the quadruped frame ----------
const fur = (c, x1, y1, x2, y2, col, n, sz, dir = 1) => { c.fillStyle = col; for (let i = 0; i < n; i++) { const t = i / (n - 1), x = x1 + (x2 - x1) * t, y = y1 + (y2 - y1) * t; c.beginPath(); c.moveTo(x - sz * .7, y); c.lineTo(x + sz * .1, y + dir * sz * (1.3 + (i % 3) * .35)); c.lineTo(x + sz * .8, y); c.closePath(); c.fill(); c.lineJoin = 'round'; c.strokeStyle = col; c.lineWidth = .8; c.stroke(); } };
const spiral = (c, s, dir) => { c.lineCap = 'round'; for (const [w, col] of [[5.6 * s + 1, '#3a2c20'], [5.6 * s, '#cdb88a']]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(-1, -1); c.bezierCurveTo(-5 * s, -9 * s, 4 * s, -15 * s, 10 * s, -9 * s); c.bezierCurveTo(14 * s, -4 * s, 9 * s, 3 * s, 5 * s, 0); c.stroke(); } c.strokeStyle = '#7a6444'; c.lineWidth = .8; for (const [x, y] of [[-2, -6], [2, -11], [8, -12], [11, -6], [9, -1]]) { c.beginPath(); c.moveTo(x * s - 1.4, y * s + 1); c.lineTo(x * s + 1.4, y * s - 1); c.stroke(); } };
const smoke = (c, x, y, r, a) => { c.save(); c.globalAlpha = a; c.fillStyle = '#6a4a9a'; c.beginPath(); c.ellipse(x, y, r, r * .7, 0, 0, T); c.fill(); c.restore(); };
const MOBQ = {
  gobi_bear: { L: 42, D: 27, legH: 18, legW: 7, foot: 'paw', chest: 5, rump: 4, nx: -10, ny: -7, neckTh: 15, arch: 2, c: '#705c48', shoulder: [9, 12], sag: 0, rumpUp: 3, bounce: .8, stride: .7, hock: 3, thigh: 1.2,
    head: { k: 'cat', len: 17, dp: 14, dm: 9.5, muz: '#c4a880' }, ear: { t: 'round', s: 1.2, col: '#5a4838' }, tail: { k: 'short', len: 4, col: '#5a4838' }, eyeR: 1.3, nosec: '#14100c',
    pats: [{ k: 'belly', col: '#5a4838' }],
    marks: (c, h, ex, ey) => { c.strokeStyle = '#e8dcc4'; c.lineWidth = 1.1; c.lineCap = 'round'; c.beginPath(); c.moveTo(ex - 2, ey - 4); c.lineTo(ex + 2, ey + 4); c.stroke(); },
    decor: (c, g) => { fur(c, g.x0 + 2, g.top - 2, g.x1 - 4, g.top + 2, '#8a7458', 11, 3.2, -1); fur(c, g.x0 + 3, g.bot - 1, g.x1 - 12, g.bot, '#5a4838', 9, 3.4); c.fillStyle = '#f0e6cc'; for (const x of [g.legX[0], g.legX[3]]) for (const k of [-2, 0, 2]) { c.beginPath(); c.moveTo(x - 6 + k, G - 1); c.lineTo(x - 8.4 + k, G + 1.6); c.lineTo(x - 4.5 + k, G - .4); c.fill(); } } },
  snow_leopard: { L: 34, D: 16, legH: 15, legW: 5, foot: 'paw', chest: 3, rump: 2.5, nx: -10, ny: -4, neckTh: 10, c: '#dcdfe2', sag: 1.5, bounce: 1.6, thigh: 1.25, head: { k: 'cat', len: 11, dp: 11, dm: 6.6, muz: '#f2f4f6' }, ear: { t: 'round', s: .9, col: '#aab0b8' }, eyec: '#7ab088', eyeR: 1.5,
    tail: { k: 'long', len: 34, w: 6, rings: '#4a525c', tip: '#4a525c', up: .25, col: '#d0d4d8' }, pats: [{ k: 'belly', col: '#f6f8fa' }, { k: 'rosettes', col: '#454d58', fill: '#8a929c', n: 22, r: 2.7 }],
    decor: (c, g) => fur(c, g.x0 + 4, g.bot - 1, g.x1 - 10, g.bot, '#f4f6f8', 8, 2.6) },
  argali_ram: { hornsUp: 1, L: 32, D: 19, legH: 20, legW: 4.6, chest: 4.5, rump: 2.5, nx: -8, ny: -8, neckTh: 13, arch: 1, c: '#a89070', ear: { t: 'leaf', s: .7 }, tail: { k: 'short', len: 3, col: '#f0e6d0' }, bounce: 1.1, stride: .95,
    head: { len: 12, dp: 8.4, dm: 5.8, pitch: -.45, cv: 1.4, jaw: 1.6, muz: '#d8c8a8' }, pats: [{ k: 'belly', col: '#ece0c8' }, { k: 'patches', col: '#f4ecda', blobs: [[.92, .35, 7, 8]] }, { k: 'shoulder', col: '#6a5238' }], legc: '#8a7456', sock: '#ece0c8', headExtra: c => spiral(c, 1.2),
    decor: (c, g) => fur(c, g.x0 - 2, g.top + 6, g.x0 + 5, g.bot - 4, '#f0e6d0', 5, 3, 1) },
  saiga_antelope: { hornsUp: 1, L: 28, D: 12.5, legH: 22, legW: 2.8, tuck: 1.5, chest: 2, rump: 2, nx: -8, ny: -11, neckTh: 7, arch: 1.5, c: '#d6bf92', ear: { t: 'leaf', s: .8 }, tail: { k: 'short', len: 2.6, col: '#c8ac7e' }, bounce: 2.2, stride: 1.2,
    head: { len: 10.5, dp: 6.8, dm: 6, pitch: -.3, cv: 3, jaw: 1.2, muz: '#e8d8b4' }, pats: [{ k: 'belly', col: '#f6efde' }], headExtra: (c, h) => { P(c, g => ell(c, -h.len + 1.5, 2.4, 5.4, 4.6, -.25), '#e6d3a8'); dot(c, -h.len - 1.5, 3.4, 1.5, '#4a3a28'); dot(c, -h.len + 2, 3.8, 1.2, '#4a3a28'); c.strokeStyle = '#8a7650'; c.lineWidth = 1.5; c.lineCap = 'round'; c.beginPath(); c.moveTo(-1, -1); c.lineTo(-1.5, -9); c.stroke(); } },
  magma_hound: { L: 33, D: 16, legH: 17, legW: 4, foot: 'paw', tuck: 1.5, chest: 3, rump: 2.5, nx: -9, ny: -5, neckTh: 9, c: '#2c2226', sag: 1.5, bounce: 1.8, head: { k: 'cat', len: 12, dp: 11, dm: 7, muz: '#3c2e32' }, ear: { t: 'tuft', s: 1.1, col: '#1c1418', dark: '#ff7a1a' }, eyec: '#ffd070', eyeGlow: '#ff8a20', eyeR: 1.8,
    tail: { k: 'long', len: 28, w: 4, up: .5, col: '#2c2226', tip: '#ff7a1a' }, pats: [{ k: 'belly', col: '#4a2c28' }, { k: 'rosettes', col: '#5a2a1a', fill: '#ff7a1a', n: 14, r: 2 }] },
  basalt_bear: { L: 40, D: 26, legH: 17, legW: 7, foot: 'paw', chest: 5, rump: 4, nx: -10, ny: -7, neckTh: 15, arch: 2, c: '#3a3438', shoulder: [9, 12], sag: 0, rumpUp: 3, bounce: .8, stride: .7, hock: 3, thigh: 1.2,
    head: { k: 'cat', len: 16, dp: 13, dm: 9, muz: '#5a4a4c' }, ear: { t: 'round', s: 1.1, col: '#2a2428' }, tail: { k: 'short', len: 4, col: '#2a2428' }, eyec: '#ffd070', eyeGlow: '#ff8a20', eyeR: 1.4, nosec: '#14100c', pats: [{ k: 'belly', col: '#2a2428' }],
    marks: (c, h, ex, ey) => { c.strokeStyle = '#ff7a1a'; c.lineWidth = 1.2; c.lineCap = 'round'; c.beginPath(); c.moveTo(ex - 2, ey - 4); c.lineTo(ex + 2, ey + 4); c.stroke(); },
    decor: (c, g) => { c.strokeStyle = '#ff7a1a'; c.lineWidth = 1.3; c.lineCap = 'round'; for (const [x, y, d] of [[g.x0 + 8, g.top + 4, 5], [g.x0 + 16, g.top + 6, -4], [g.x1 - 12, g.top + 5, 5], [g.x0 + 12, g.bot - 6, -5]]) { c.beginPath(); c.moveTo(x, y); c.lineTo(x + d, y + 5); c.lineTo(x + d * .3, y + 9); c.stroke(); } } },
  ember_ram: { hornsUp: 1, L: 30, D: 18, legH: 19, legW: 4.4, chest: 4.5, rump: 2.5, nx: -8, ny: -8, neckTh: 12, arch: 1, c: '#4a3a38', ear: { t: 'leaf', s: .7 }, tail: { k: 'short', len: 3, col: '#ff7a1a' }, bounce: 1.1, stride: .95,
    head: { len: 12, dp: 8.4, dm: 5.8, pitch: -.45, cv: 1.4, jaw: 1.6, muz: '#6a4a44' }, pats: [{ k: 'belly', col: '#5a4440' }, { k: 'shoulder', col: '#2a2024' }], legc: '#3a2e2c', sock: '#ff7a1a', headExtra: c => spiral(c, 1.2) },
  ember_goat: { hornsUp: 1, L: 21, D: 10.5, legH: 16, legW: 2.8, chest: 2.2, rump: 1.4, nx: -6, ny: -7, neckTh: 6, c: '#3a2e30', bounce: 1.6, stride: 1.1, head: { len: 9, dp: 6.4, dm: 5, pitch: -.4, cv: 1.5, jaw: 1.2, muz: '#6a4a44' }, ear: { t: 'leaf', s: .6 }, tail: { k: 'short', len: 2.6, col: '#ff7a1a' }, pats: [{ k: 'belly', col: '#5a4440' }], legc: '#2a2024', sock: '#ff7a1a' },
  ash_weasel: { L: 20, D: 7, legH: 8, legW: 2.4, foot: 'paw', tuck: 1.5, chest: 1.5, nx: -6, ny: -2, neckTh: 5, c: '#8a8084', sag: 1, bounce: 1.6, head: { k: 'cat', len: 7, dp: 6.6, dm: 4, muz: '#b4aaae' }, ear: { t: 'round', s: .7, col: '#6a6064' }, eyec: '#ffb040', eyeR: 1.3,
    tail: { k: 'long', len: 18, w: 3, up: .3, col: '#8a8084', tip: '#ff7a1a' }, pats: [{ k: 'belly', col: '#cfc6c8' }] },
  shadow_cat: { L: 31, D: 13, legH: 17, legW: 3.4, foot: 'paw', tuck: 2, chest: 3, nx: -9, ny: -4, neckTh: 8, c: '#2a2833', sag: 2, bounce: 2, head: { k: 'cat', len: 11, dp: 10.6, dm: 5.6, muz: '#3a3844' }, ear: { t: 'tuft', s: 1.2, col: '#1c1a24', dark: '#6a4aaa' }, eyec: '#ecd0ff', eyeGlow: '#b070ff', eyeR: 1.9,
    tail: { k: 'long', len: 30, w: 3.4, up: .6, col: '#2a2833' }, decor: (c, g) => { for (let i = 0; i < 6; i++) smoke(c, g.x0 + 4 + i * 5, g.bot + 6 + Math.sin(g.ph * T + i) * 2, 3.6 - i * .2, .32); smoke(c, g.tailX + 10, g.tailY - 10 + Math.sin(g.ph * T) * 3, 4, .3); smoke(c, g.x0 + 8, g.top - 4, 3, .25); } },
};

// ---------- creatures built by hand ----------
const limb = (c, pts, w, col, edge) => { c.lineCap = 'round'; c.lineJoin = 'round'; for (const [ww, cc] of [[w + 1.1, edge || shade(col, -.35)], [w, col]]) { c.strokeStyle = cc; c.lineWidth = ww; c.beginPath(); c.moveTo(...pts[0]); for (const p of pts.slice(1)) c.lineTo(...p); c.stroke(); } };
function deathWorm(c, f, o = {}) {
  const K = { sand: '#d8ba7c', b1: '#b4513a', b2: '#d27648', head: '#c05a3c', horn: '#e8a030', maw: '#240a0c', eye: '#ffd040', spit: '#7ad84a', dust: '#e4c88a', ...o };
  const ph = f.ph, act = f.a === 'action', sway = Math.sin(ph * T) * (f.a === 'walk' ? 3.2 : 1.6), lunge = act ? Math.sin(ph * Math.PI) * 11 : 0;
  P(c, g => { g.moveTo(4, 90); g.quadraticCurveTo(26, 68, 50, 76); g.quadraticCurveTo(74, 64, 94, 90); g.closePath(); }, K.sand, { w: .6 });
  const N = 10, pts = []; for (let i = 0; i <= N; i++) { const t = i / N; pts.push([60 - 22 * t + sway * t * t + Math.sin(t * 4 + ph * T) * 1.4 - lunge * t * t, 80 - 46 * t + lunge * .35 * t * t, 10.6 - t * 1.4]); }
  pts.forEach(([x, y, r], i) => P(c, g => ell(c, x, y, r, r * .92), i % 2 ? K.b1 : K.b2));
  const [hx, hy] = pts[N];
  P(c, g => ell(c, hx - 1, hy - 1, 13, 11.5, -.2), K.head);
  for (const [dx, dy, k] of [[2, -9, 1], [8, -8, .8]]) P(c, g => poly(g, [[hx + dx - 3, hy + dy + 3], [hx + dx - 1, hy + dy - 9 * k], [hx + dx + 3, hy + dy + 3]]), K.horn, { w: .6 });
  P(c, g => ell(c, hx - 9.5, hy + 1, 5.2, 8.6, .12), K.maw, { w: .8 });
  c.fillStyle = '#f6efd8'; for (let i = 0; i < 9; i++) { const a = i / 9 * T, x = hx - 9.5 + Math.cos(a) * 5.4, y = hy + 1 + Math.sin(a) * 8.8; c.beginPath(); c.moveTo(x, y); c.lineTo(x - Math.cos(a) * 3.2 + Math.sin(a) * 1.3, y - Math.sin(a) * 4.6 - Math.cos(a) * 1.3); c.lineTo(x - Math.cos(a) * 3.2 - Math.sin(a) * 1.3, y - Math.sin(a) * 4.6 + Math.cos(a) * 1.3); c.fill(); }
  eye(c, hx + 1.5, hy - 5, 1.6, '#1a1410', K.eye);
  for (let i = 0; i < 3; i++) { const t = (ph * 2 + i / 3) % 1; dot(c, hx - 11 + i, hy + 8 + t * 14, 1.5 - t * .6, K.spit); }
  for (let i = 0; i < 7; i++) { const t = (ph + i / 7) % 1; dot(c, 20 + i * 9, 84 - Math.sin(t * Math.PI) * 9, 1, K.dust); }
}
function wraith(c, f) {
  const ph = f.ph, act = f.a === 'action', hv = Math.sin(ph * T) * 2.2 + (f.a === 'walk' ? Math.sin(ph * T * 2) : 0), o = act ? -Math.sin(ph * Math.PI) * 7 : 0;
  c.save(); c.translate(0, hv);
  for (let k = 0; k < 3; k++) { c.strokeStyle = '#ecdcae'; c.globalAlpha = .55 - k * .12; c.lineWidth = 1.4; c.beginPath(); c.ellipse(46, 84 - hv + k * 1.5, 22 - k * 3, 4 - k * .5, 0, ph * T + k, ph * T + k + 4.2); c.stroke(); } c.globalAlpha = 1;
  P(c, g => { g.moveTo(40, 32); g.quadraticCurveTo(24, 58, 20, 76); for (let x = 26; x < 74; x += 8) { const d = Math.sin(ph * T + x) * 1.4; g.quadraticCurveTo(x + 3, 86 + d, x + 6, 72 + d * .5); g.quadraticCurveTo(x + 7, 72, x + 8, 73 + d * .3); } g.quadraticCurveTo(70, 56, 56, 32); g.closePath(); }, '#dbc99c');
  for (const [x1, y1, x2, y2] of [[40, 46, 34, 70], [48, 44, 48, 74], [56, 46, 62, 70]]) { c.strokeStyle = '#a8946a'; c.lineWidth = 1; c.beginPath(); c.moveTo(x1, y1); c.quadraticCurveTo((x1 + x2) / 2 - 2, (y1 + y2) / 2, x2, y2); c.stroke(); }
  P(c, g => { g.moveTo(32, 42); g.lineTo(64, 42); g.lineTo(60, 48); g.lineTo(36, 48); g.closePath(); }, '#7ae0f0', { w: .5 });
  limb(c, [[38, 44], [28 + o, 50], [20 + o, 44 + o * .4]], 4, '#cdb988'); limb(c, [[58, 46], [68, 56], [74, 66]], 4, '#cdb988');
  for (const [x, y] of [[20 + o, 44 + o * .4], [74, 66]]) { c.strokeStyle = '#1a1a26'; c.lineWidth = 1; for (let k = -1; k <= 1; k++) { c.beginPath(); c.moveTo(x, y); c.lineTo(x + (x < 40 ? -4 : 4), y + k * 3); c.stroke(); } }
  c.save(); c.globalAlpha = .5; dot(c, 14 + o, 38 + o * .4, 6 + Math.sin(ph * T) * .8, '#7ae8ff'); c.restore(); dot(c, 14 + o, 38 + o * .4, 3, '#d8f8ff');
  P(c, g => { g.moveTo(34, 30); g.quadraticCurveTo(34, 12, 48, 11); g.quadraticCurveTo(62, 12, 62, 30); g.quadraticCurveTo(56, 38, 48, 36); g.quadraticCurveTo(40, 38, 34, 30); g.closePath(); }, '#c8b484');
  P(c, g => ell(c, 47, 26, 9, 9.5), '#141420', { w: .5 }); eye(c, 43, 25, 1.9, '#d8faff', '#7ae8ff'); eye(c, 51, 25, 1.9, '#d8faff', '#7ae8ff');
  for (let i = 0; i < 6; i++) { const t = (ph + i / 6) % 1; dot(c, 28 + i * 8, 66 - t * 40, 1.1, '#ecdcae'); }
  c.restore();
}
function treant(c, f) {
  const ph = f.ph, walk = f.a === 'walk', act = f.a === 'action', sw = Math.sin(ph * T), arm = act ? Math.sin(ph * Math.PI) * 9 : sw * 1.5;
  P(c, g => ell(c, 48, 86, 30, 4), '#d8ba7c', { w: 0 });
  for (const [x, ph0, w] of [[30, 0, 5], [46, Math.PI, 5.6], [62, 0, 4.6]]) { const s = walk ? Math.sin(ph * T + ph0) * 5 : 0; limb(c, [[x, 66], [x - 6 + s * .5, 78], [x - 9 + s, 86]], w, '#6a5230'); }
  P(c, g => { g.moveTo(34, 70); g.bezierCurveTo(30, 56, 40, 52, 36, 40); g.bezierCurveTo(32, 28, 42, 24, 46, 18); g.lineTo(56, 20); g.bezierCurveTo(62, 28, 54, 36, 60, 46); g.bezierCurveTo(66, 56, 62, 64, 64, 70); g.closePath(); }, '#7e6a40');
  c.strokeStyle = '#5a4828'; c.lineWidth = .8; for (const [a, b] of [[40, 66], [46, 60], [52, 64]]) { c.beginPath(); c.moveTo(a, b); c.bezierCurveTo(a - 2, b - 10, a + 3, b - 20, a, b - 28); c.stroke(); }
  limb(c, [[38, 40], [26, 36 - arm * .3], [16 - arm, 28 - arm * .5]], 4.4, '#7e6a40'); limb(c, [[58, 40], [70, 34], [80, 38 + arm * .2]], 4.4, '#7e6a40');
  for (const [x, y, d] of [[16 - arm, 28 - arm * .5, -1], [80, 38 + arm * .2, 1]]) for (let k = -1; k <= 1; k++) limb(c, [[x, y], [x + d * 4, y + k * 3]], 1.6, '#5a4828');
  P(c, g => poly(g, [[42, 40], [50, 36], [58, 40], [52, 46]]), '#2a1a0c', { w: 0 });
  P(c, g => ell(c, 44, 33, 3.4, 4.2, -.3), '#1c1208', { w: .5 }); P(c, g => ell(c, 55, 33, 3.4, 4.2, .3), '#1c1208', { w: .5 }); dot(c, 44, 33.6, 1.8, '#ffb030'); dot(c, 55, 33.6, 1.8, '#ffb030'); c.save(); c.globalAlpha = .35; dot(c, 44, 33.6, 5, '#ffb030'); dot(c, 55, 33.6, 5, '#ffb030'); c.restore();
  c.strokeStyle = '#1c1208'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(44, 44); c.quadraticCurveTo(50, 48 + (act ? 3 : 0), 56, 44); c.stroke();
  const r = rng(11); c.lineCap = 'round'; for (let i = 0; i < 26; i++) { const ang = -Math.PI * (.12 + .76 * r()), L0 = 12 + r() * 14, bx = 50 + Math.cos(ang) * 4, by = 20; let x = bx, y = by; c.strokeStyle = r() < .5 ? '#98a866' : '#7e9254'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(x, y); for (let k = 1; k <= 4; k++) { x = bx + Math.cos(ang + Math.sin(ph * T + i) * .04) * L0 * k / 4 + (k % 2 ? 1.2 : -1.2); y = by + Math.sin(ang) * L0 * k / 4; c.lineTo(x, y); } c.stroke(); dot(c, x, y, 1.3, '#c8d888'); }
}
// ---------- v0.25.1 Magma creatures (Yuhold and Hammerdeep) ----------
function slagGolem(c, f) {
  const ph = f.ph, walk = f.a === 'walk', act = f.a === 'action', sw = Math.sin(ph * T), arm = act ? Math.sin(ph * Math.PI) * 10 : sw * 1.8;
  P(c, g => ell(c, 48, 87, 30, 4), '#4a3a40', { w: 0 });
  for (const [x, ph0] of [[36, 0], [60, Math.PI]]) { const s2 = walk ? Math.sin(ph * T + ph0) * 4 : 0; limb(c, [[x, 66], [x - 2 + s2 * .4, 78], [x - 3 + s2, 87]], 9, '#3a3238'); }
  P(c, g => { g.moveTo(28, 66); g.lineTo(24, 40); g.lineTo(36, 24); g.lineTo(60, 24); g.lineTo(72, 40); g.lineTo(68, 66); g.closePath(); }, '#46404a');
  c.strokeStyle = '#ff7a1a'; c.lineWidth = 1.5; c.lineCap = 'round'; for (const [a, b2, d, e] of [[34, 36, 42, 50], [58, 34, 54, 48], [40, 56, 50, 62], [62, 54, 60, 64], [48, 30, 46, 40]]) { c.beginPath(); c.moveTo(a, b2); c.lineTo((a + d) / 2 + 3, (b2 + e) / 2); c.lineTo(d, e); c.stroke(); }
  c.save(); c.globalAlpha = .4; c.strokeStyle = '#ffc040'; c.lineWidth = 3; c.beginPath(); c.moveTo(48, 30); c.lineTo(46, 40); c.stroke(); c.restore();
  limb(c, [[28, 36], [14, 44 + arm * .2], [10 - arm, 62 - arm * .4]], 9, '#3a3238'); limb(c, [[68, 36], [82, 44], [86, 62 + arm * .3]], 9, '#3a3238');
  for (const [x, y] of [[10 - arm, 62 - arm * .4], [86, 62 + arm * .3]]) { P(c, g => ell(c, x, y, 8, 7), '#2a2428'); dot(c, x, y + 1, 3, '#ff7a1a'); }
  P(c, g => { g.moveTo(36, 26); g.lineTo(40, 10); g.lineTo(56, 10); g.lineTo(60, 26); g.closePath(); }, '#3a3238');
  P(c, g => poly(g, [[38, 12], [42, 3], [46, 10]]), '#2a2428', { w: .5 }); P(c, g => poly(g, [[50, 10], [54, 3], [58, 12]]), '#2a2428', { w: .5 });
  dot(c, 43, 18, 2.4, '#ffc040'); dot(c, 53, 18, 2.4, '#ffc040'); c.save(); c.globalAlpha = .4; dot(c, 43, 18, 6, '#ff7a1a'); dot(c, 53, 18, 6, '#ff7a1a'); c.restore();
  c.strokeStyle = '#ff7a1a'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(42, 23); c.lineTo(54, 23); c.stroke();
  for (let i = 0; i < 6; i++) { const t = (ph + i / 6) % 1; dot(c, 30 + i * 8, 62 - t * 36, 1.1, '#ffb030'); }
}
function vulture(c, f) {
  const ph = f.ph, walk = f.a === 'walk', act = f.a === 'action', b = walk ? Math.abs(Math.sin(ph * T)) * -1.6 : Math.sin(ph * T) * .5, spread = act ? Math.sin(ph * Math.PI) : 0;
  c.save(); c.translate(0, b);
  for (const [x, p0] of [[44, 0], [54, Math.PI]]) { const s = walk ? Math.sin(ph * T + p0) * 3.5 : 0; limb(c, [[x, 66], [x + 1 + s, 78], [x - 2 + s, 85 - b]], 2.6, '#c8b898'); c.strokeStyle = '#3a3226'; c.lineWidth = 1; for (const k of [-3, -1, 1]) { c.beginPath(); c.moveTo(x - 2 + s, 85 - b); c.lineTo(x - 5 + s + k * .6, 86.5 - b); c.stroke(); } }
  P(c, g => { g.moveTo(66, 70); g.quadraticCurveTo(80, 76, 90, 84); g.lineTo(76, 78); g.lineTo(80, 86); g.lineTo(64, 76); g.closePath(); }, '#8a7a60');
  P(c, g => { g.moveTo(34, 50); g.bezierCurveTo(32, 66, 44, 76, 58, 74); g.bezierCurveTo(70, 72, 72, 58, 64, 48); g.bezierCurveTo(54, 40, 40, 42, 34, 50); g.closePath(); }, '#e8decb');
  if (spread > .05) { const u = spread * 24; P(c, g => { g.moveTo(52, 52); g.lineTo(34, 52 - u); g.lineTo(40, 46 - u * 1.1); g.lineTo(28, 40 - u); g.lineTo(46, 42 - u * .3); g.lineTo(60, 44); g.closePath(); }, '#8a7a60'); }
  P(c, g => { g.moveTo(66, 52); g.bezierCurveTo(60, 44, 46, 48, 42, 58); g.bezierCurveTo(46, 72, 62, 74, 78, 70); g.lineTo(88, 74); g.lineTo(76, 62); g.closePath(); }, '#8a7a60');
  c.strokeStyle = '#c8b898'; c.lineWidth = 1; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(50 + i * 5, 52); c.quadraticCurveTo(52 + i * 5, 60, 56 + i * 5, 66); c.stroke(); }
  c.fillStyle = '#f6f0e0'; c.strokeStyle = '#b8a888'; c.lineWidth = .5; for (let i = 0; i < 9; i++) { const a = Math.PI * (.9 + i * .13), x = 34 + Math.cos(a) * 7, y = 46 + Math.sin(a) * 7; c.beginPath(); c.moveTo(x, y); c.lineTo(x - 5 + Math.sin(i) * 1.4, y - 2 + i * .8); c.lineTo(x + 2, y + 4); c.closePath(); c.fill(); c.stroke(); }
  P(c, g => { g.moveTo(32, 46); g.bezierCurveTo(26, 36, 18, 36, 18, 44); g.bezierCurveTo(18, 52, 26, 54, 34, 50); g.closePath(); }, '#d0a498');
  P(c, g => { g.moveTo(19, 41); g.quadraticCurveTo(8, 42, 9, 52); g.quadraticCurveTo(14, 48, 19, 48); g.closePath(); }, '#efe2b4');
  eye(c, 23, 41, 1.7, '#2a1a08', '#ffb030');
  c.strokeStyle = '#e8dcc0'; c.lineWidth = 1.1; for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(50 + i * 5, 54, 5, Math.PI * 1.15, Math.PI * 1.9); c.stroke(); }
  c.restore();
}
function stalker(c, f) {
  const ph = f.ph, walk = f.a === 'walk', act = f.a === 'action', b = walk ? -Math.abs(Math.sin(ph * T)) * 2.2 : Math.sin(ph * T) * .6, jaw = act ? Math.sin(ph * Math.PI) * 6 : 0, lunge = act ? -Math.sin(ph * Math.PI) * 6 : 0;
  c.save(); c.translate(lunge, b);
  P(c, g => { g.moveTo(66, 44); g.bezierCurveTo(76, 44, 88, 40, 92, 50); g.bezierCurveTo(84, 50, 76, 56, 64, 54); g.closePath(); }, '#8a5a3a');
  for (const [x, p0, far] of [[50, Math.PI, 1], [58, 0, 0]]) { const s = walk ? Math.sin(ph * T + p0) * 6 : 0, lift = walk ? Math.max(0, Math.cos(ph * T + p0)) * 4 : 0, col = far ? '#a8804e' : '#c4985c'; limb(c, [[x, 52], [x + 4 + s * .5, 66], [x - 2 + s, 77 - lift], [x - 5 + s, 85 - lift]], 5, col); c.strokeStyle = '#2a1e12'; c.lineWidth = 1.1; c.lineCap = 'round'; for (const k of [-3, -1, 1]) { c.beginPath(); c.moveTo(x - 5 + s, 85 - lift); c.lineTo(x - 9 + s + k * .4, 86 - lift + k * .4); c.stroke(); } if (!far) { c.fillStyle = '#f0e8d0'; c.beginPath(); c.moveTo(x - 4 + s, 82 - lift); c.lineTo(x - 11 + s, 78 - lift); c.lineTo(x - 7 + s, 85 - lift); c.fill(); } }
  P(c, g => { g.moveTo(34, 46); g.bezierCurveTo(36, 34, 56, 32, 72, 42); g.bezierCurveTo(70, 54, 60, 62, 48, 60); g.bezierCurveTo(40, 58, 34, 54, 34, 46); g.closePath(); }, '#d0a868');
  P(c, g => ell(c, 50, 54, 14, 6, .15), '#f0e0b8', { w: 0 });
  c.strokeStyle = '#6a4228'; c.lineWidth = 1.5; c.lineCap = 'round'; for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(42 + i * 6, 35 + (i > 3 ? 4 : 0)); c.lineTo(44 + i * 6, 44 + i * .5); c.stroke(); }
  c.fillStyle = '#b07a42'; for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(38 + i * 6, 36 + Math.min(i, 3) * 0); c.lineTo(36 + i * 6 + 2, 28 - (i % 2) * 2); c.lineTo(42 + i * 6, 35); c.closePath(); c.fill(); c.strokeStyle = '#b07a42'; c.lineWidth = .8; c.stroke(); }
  limb(c, [[40, 50], [32, 56], [26, 54]], 2.6, '#c4985c'); c.strokeStyle = '#f0e8d0'; c.lineWidth = 1.2; for (const k of [-1, 1]) { c.beginPath(); c.moveTo(26, 54); c.lineTo(21, 54 + k * 2.4); c.stroke(); }
  limb(c, [[40, 42], [32, 30], [26, 26]], 5.4, '#d0a868');
  P(c, g => { g.moveTo(32, 24); g.bezierCurveTo(26, 18, 14, 22, 8, 26); g.lineTo(9, 30 + jaw * .3); g.bezierCurveTo(16, 30, 26, 32, 31, 32); g.closePath(); }, '#d4ac6c');
  P(c, g => { g.moveTo(10, 30 + jaw * .3); g.lineTo(9, 32 + jaw); g.bezierCurveTo(16, 34 + jaw, 26, 36 + jaw * .6, 30, 33); g.lineTo(31, 32); g.closePath(); }, '#b8905a');
  c.fillStyle = '#fffbe8'; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(12 + i * 4, 30 + jaw * .3); c.lineTo(13.4 + i * 4, 33 + jaw * .5); c.lineTo(15 + i * 4, 30 + jaw * .3); c.fill(); }
  c.fillStyle = '#e8a040'; for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(30 + i * 2, 21); c.lineTo(30 + i * 3.4, 12 - i * .6); c.lineTo(33 + i * 3, 23); c.closePath(); c.fill(); }
  eye(c, 22, 24, 1.5, '#1a1008', '#ffd030');
  c.restore();
}
function viperCoil(c, f, o) {   // the horned viper: a tidy coil with a raised head
  const ph = f.ph, sw = Math.sin(ph * T) * 1.6, up = f.a === 'action' ? Math.sin(ph * Math.PI) * 8 : 0;
  for (const [y, rx, k] of [[80, 24, 0], [71, 20, 1], [62, 16, 0]]) P(c, g => ell(c, 50, y, rx, 7.4), k ? shade(o.c, -.08) : o.c);
  for (let i = 0; i < 12; i++) { const a = i / 12 * T; if (Math.sin(a) > -.2) { dot(c, 50 + Math.cos(a) * 20, 80 + Math.sin(a) * 6.8, 1.5, o.p); } }
  for (let i = 0; i < 10; i++) { const a = i / 10 * T; if (Math.sin(a) > -.2) dot(c, 50 + Math.cos(a) * 16, 71 + Math.sin(a) * 6.4, 1.3, o.p); }
  limb(c, [[48, 62], [44 + sw, 48 - up * .5], [38 + sw * 1.4, 38 - up]], 7, o.c);
  P(c, g => { g.moveTo(40 + sw * 1.4, 36 - up); g.quadraticCurveTo(26 + sw * 1.4, 34 - up, 24 + sw, 40 - up); g.quadraticCurveTo(30 + sw, 46 - up, 42 + sw * 1.4, 44 - up); g.closePath(); }, shade(o.c, .06));
  for (const dx of [0, 5]) { c.strokeStyle = '#f0e6c8'; c.lineWidth = 2; c.lineCap = 'round'; c.beginPath(); c.moveTo(33 + dx + sw, 36 - up); c.lineTo(33 + dx + sw - 2, 28 - up); c.stroke(); }
  eye(c, 31 + sw, 38 - up, 1.7, '#1a1008', '#ffd030'); c.strokeStyle = '#d02a2a'; c.lineWidth = 1; c.beginPath(); c.moveTo(24 + sw, 41 - up); c.lineTo(18 + sw, 41 - up); c.lineTo(15 + sw, 39 - up); c.moveTo(18 + sw, 41 - up); c.lineTo(15 + sw, 43 - up); c.stroke();
}
function viperSide(c, f) {      // the dune viper: a sidewinder in a sharp S with diamond blotches
  const ph = f.ph, sp = f.a === 'walk' ? 2 : 1, act = f.a === 'action', pts = [];
  for (let i = 0; i <= 18; i++) { const t = i / 18; pts.push([80 - t * 56 - (act ? t * 6 : 0), 74 - Math.sin(t * 7 + ph * T * sp) * (8 + t * 5) - t * 4]); }
  c.lineCap = 'round'; c.lineJoin = 'round'; for (const [w, col] of [[10.2, '#6a4a2a'], [9, '#d8c088']]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(...pts[0]); for (const p of pts) c.lineTo(...p); c.stroke(); }
  pts.forEach(([x, y], i) => { if (i % 2 && i < 17) { c.fillStyle = '#7a5a2a'; c.beginPath(); c.moveTo(x, y - 3.4); c.lineTo(x + 2.6, y); c.lineTo(x, y + 3.4); c.lineTo(x - 2.6, y); c.closePath(); c.fill(); } });
  const [hx, hy] = pts[18]; P(c, g => { g.moveTo(hx + 4, hy - 4); g.lineTo(hx - 9, hy - 1); g.lineTo(hx + 4, hy + 5); g.closePath(); }, '#d4bc82'); eye(c, hx - 2, hy - 1.4, 1.5, '#1a1008', '#ffd030');
  c.strokeStyle = '#d02a2a'; c.lineWidth = 1; c.beginPath(); c.moveTo(hx - 9, hy); c.lineTo(hx - 15, hy); c.lineTo(hx - 18, hy - 2); c.moveTo(hx - 15, hy); c.lineTo(hx - 18, hy + 2); c.stroke();
  P(c, g => poly(g, [[pts[0][0] - 2, pts[0][1] - 2], [pts[0][0] + 9, pts[0][1] + 3], [pts[0][0] - 2, pts[0][1] + 3]]), '#9a7a4a', { w: .5 });
}
function jerboa(c, f) {
  const ph = f.ph, walk = f.a === 'walk', act = f.a === 'action', hop = walk ? Math.abs(Math.sin(ph * T)) * 14 : act ? Math.sin(ph * Math.PI) * 6 : Math.sin(ph * T) * .6;
  c.save(); c.translate(0, -hop);
  c.strokeStyle = '#6a5438'; c.lineWidth = 1.6; c.lineCap = 'round'; c.beginPath(); c.moveTo(66, 66); c.bezierCurveTo(80, 70, 88, 56, 82 + Math.sin(ph * T) * 3, 44); c.stroke(); P(c, g => ell(c, 82 + Math.sin(ph * T) * 3, 41, 3, 6, .2), '#3a2c1c', { w: .4 }); P(c, g => ell(c, 83 + Math.sin(ph * T) * 3, 47, 2.6, 3.6, .2), '#f6f0e0', { w: .4 });
  limb(c, [[58, 66], [66, 70], [58 - (walk ? 6 : 0), 84 + hop]], 5, '#d4b078'); P(c, g => ell(c, 53 - (walk ? 6 : 0), 85 + hop, 8, 2.6), '#c09a62', { w: .5 });
  P(c, g => ell(c, 50, 62, 17, 14, -.2), '#d8b47c'); P(c, g => ell(c, 46, 69, 11, 6), '#f6ecd4', { w: 0 });
  limb(c, [[40, 66], [36, 72], [34, 76]], 2.4, '#c8a468');
  P(c, g => ell(c, 36, 50, 11, 10), '#dcb880'); P(c, g => ell(c, 26, 55, 6, 4.6, .2), '#f0e0c4', { w: .4 });
  for (const [dx, rot] of [[0, -.2], [8, .1]]) P(c, g => ell(c, 40 + dx, 33, 4.4, 12, rot), '#d4ae74'), P(c, g => ell(c, 40 + dx, 34, 2.2, 9, rot), '#f0c8b4', { w: 0 });
  eye(c, 31, 48, 2.7, '#1a1008'); dot(c, 22, 56, 1.1, '#3a2418'); c.restore();
}
function galah(c, f) {
  const ph = f.ph, walk = f.a === 'walk', act = f.a === 'action', b = walk ? Math.abs(Math.sin(ph * T)) * -2 : Math.sin(ph * T) * .6, fl = act ? Math.sin(ph * Math.PI * 2) * 12 : 0;
  c.save(); c.translate(0, b);
  for (const [x, p0] of [[44, 0], [52, Math.PI]]) { const s = walk ? Math.sin(ph * T + p0) * 3 : 0; limb(c, [[x, 68], [x + s, 80], [x - 2 + s, 85 - b]], 2.4, '#8a8a92'); }
  P(c, g => { g.moveTo(64, 70); g.lineTo(80, 82); g.lineTo(68, 80); g.lineTo(60, 74); g.closePath(); }, '#7a7a88');
  P(c, g => { g.moveTo(34, 44); g.bezierCurveTo(32, 62, 42, 74, 56, 72); g.bezierCurveTo(68, 68, 70, 52, 62, 44); g.bezierCurveTo(52, 38, 40, 38, 34, 44); g.closePath(); }, '#e07f95');
  P(c, g => { g.moveTo(62, 46); g.bezierCurveTo(70, 52, 68, 66, 58, 72); g.bezierCurveTo(54, 62, 54, 52, 50, 46); g.closePath(); }, '#9a9aa8');
  if (fl) P(c, g => { g.moveTo(56, 50); g.lineTo(46, 36 - fl); g.lineTo(60, 42 - fl); g.lineTo(70, 40 - fl * .6); g.lineTo(66, 54); g.closePath(); }, '#aeaebb');
  P(c, g => ell(c, 36, 40, 8, 8), '#f4c0cc');
  const cr = 4 + (act ? 4 : 0) + Math.sin(ph * T) * 1; for (let i = 0; i < 5; i++) P(c, g => poly(g, [[34 + i * 2, 36], [30 + i * 4 - cr * .4, 22 - cr + i % 2 * 2], [40 + i * 2, 36]]), i % 2 ? '#f4a8b8' : '#fbe0e4', { w: .4 });
  P(c, g => { g.moveTo(30, 40); g.quadraticCurveTo(22, 40, 22, 47); g.quadraticCurveTo(26, 50, 30, 46); g.closePath(); }, '#e8e4dc');
  eye(c, 33, 39, 1.8, '#1a1008'); c.strokeStyle = '#f6f2ea'; c.lineWidth = .6; c.beginPath(); c.arc(33, 39, 2.6, 0, T); c.stroke();
  c.restore();
}
const FROG_PAL = { a: '#7a8a46', b: '#8c9c52', c: '#5a6a2e', d: '#e8e0b0', e: '#6a7a3a', f: '#94a458', g: '#f0ead0', h: '#f2d860', i: '#1a1008', j: '#3a4a1e' };
function frog(c, f, p = FROG_PAL) {
  const ph = f.ph, walk = f.a === 'walk', act = f.a === 'action', hop = walk ? Math.abs(Math.sin(ph * T)) * 14 : act ? Math.sin(ph * Math.PI) * 8 : 0, pulse = 1 + Math.sin(ph * T) * .08;
  c.save(); c.translate(0, -hop);
  P(c, g => { g.moveTo(58, 66); g.quadraticCurveTo(84, 62, 84, 84 + hop); g.lineTo(72 - (walk ? 7 : 0), 86 + hop); g.quadraticCurveTo(66, 74, 54, 76); g.closePath(); }, p.a);
  P(c, g => ell(c, 50, 66, 22, 14 * pulse), p.b);
  c.fillStyle = p.c; for (const [x, y, r] of [[44, 58, 4], [56, 62, 5], [64, 70, 3.4], [38, 66, 3]]) { c.beginPath(); c.arc(x, y, r, 0, T); c.fill(); }
  P(c, g => ell(c, 40, 74, 12, 6), p.d, { w: 0 });
  limb(c, [[36, 74], [28, 80], [22, 85]], 3.4, p.a); for (const k of [-1, 0, 1]) limb(c, [[22, 85], [17, 85 + k * 1.4]], 1.4, p.e);
  P(c, g => ell(c, 30, 58, 13, 9), p.f); P(c, g => ell(c, 24, 64, 8, 4 * pulse), p.g, { w: .4 });
  for (const dx of [0, 9]) { P(c, g => ell(c, 28 + dx, 48, 4.6, 4.6), p.f); dot(c, 28 + dx - .6, 48, 2.8, p.h); dot(c, 28 + dx - 1, 48, 1.6, p.i); }
  c.strokeStyle = p.j; c.lineWidth = .9; c.beginPath(); c.moveTo(17, 62); c.quadraticCurveTo(26, 66, 38, 62); c.stroke();
  if (p.lamp) { const gl = 0.55 + Math.sin(ph * T) * 0.25; c.save(); c.globalAlpha = gl; dot(c, 27, 36, 9, p.lamp); c.restore(); dot(c, 27, 36, 3.4, '#f4fbff'); c.strokeStyle = p.j; c.lineWidth = .9; c.beginPath(); c.moveTo(29, 44); c.quadraticCurveTo(32, 40, 27, 36); c.stroke(); }   // the glowing lure of the Lantern Frog
  c.restore();
}

// ---------- Cerberus: one mastiff body, three necks, three heads that move on their own ----------
// Top head breathes fire, the middle head bites (lunges), the low head howls (calls hounds). Action frames: 0 fire, 1 bite, 2 howl, 3 all three snap.
function cerberusHead(c, x, y, rot, open, o = {}) {
  const col = o.col, dk = shade(col, -.3);
  c.save(); c.translate(x, y); c.rotate(rot);
  P(c, q => ell(q, 5, -7, 2.6, 4.2, -.3), dk);                                    // far ear
  P(c, q => { q.moveTo(-3, 1.5); q.lineTo(-14, 3 + open * .5); q.lineTo(-13, 5.5 + open); q.lineTo(-2, 6.5 + open * .4); q.closePath(); }, shade(col, -.12));   // lower jaw
  if (open > 1.5) { P(c, q => { q.moveTo(-3, 1); q.lineTo(-13.5, 2.6); q.lineTo(-13, 3.4 + open * .55); q.lineTo(-3, 3 + open * .3); q.closePath(); }, '#8a1a1a', { w: .4 }); for (let k = 0; k < 3; k++) P(c, q => { q.moveTo(-6 - k * 3, 2.4 + open * .1); q.lineTo(-5 - k * 3, 4.4 + open * .2); q.lineTo(-7 - k * 3, 2.7 + open * .1); q.closePath(); }, '#fff4e0', { w: .3 }); }
  P(c, q => ell(q, 0, 0, 8, 6.3), col);                                             // skull
  P(c, q => { q.moveTo(-3, -4); q.lineTo(-15.5, -1.6); q.lineTo(-15.5, 1.6); q.lineTo(-13, 2.4); q.lineTo(-3, 3.6); q.closePath(); }, col);   // snout
  P(c, q => { q.moveTo(-5, -3.6); q.lineTo(-14, -1.2); q.lineTo(-14, 0); q.lineTo(-5, -1.5); q.closePath(); }, shade(o.glow, -.1), { w: .2 });  // ember stripe on the muzzle
  dot(c, -15.2, -1, 1.5, '#120c10');                                                // nose
  for (let k = 0; k < 2; k++) P(c, q => { q.moveTo(-8.4 - k * 3, 2.2); q.lineTo(-7.4 - k * 3, 4.6 + open * .2); q.lineTo(-9.4 - k * 3, 2.4); q.closePath(); }, '#fff4e0', { w: .3 });   // fangs
  P(c, q => { q.moveTo(1, -5.4); q.lineTo(4.5, -12.5); q.lineTo(7, -4.4); q.closePath(); }, col);   // near ear
  P(c, q => ell(q, 1, -1, 1.4, 2.4, .4), '#2a1018', { w: .1 });
  c.lineCap = 'round'; c.strokeStyle = '#120c10'; c.lineWidth = 1; c.beginPath(); c.moveTo(-6.4, -4.8); c.lineTo(-1.4, -3.6); c.stroke();   // angry brow
  eye(c, -3.4, -2.2, 1.3, o.glow, o.glow);
  c.restore();
}
function cerberus(c, f) { c.save(); c.translate(11, 9); c.scale(.87, .87); cerberusDraw(c, f); c.restore(); }
function cerberusDraw(c, f) {
  const ph = f.ph, act = f.a === 'action', walk = f.a === 'walk', fr = f.i | 0;
  const col = '#2c2329', hi = '#44363e', glow = '#ff8a2a';
  const bob = Math.sin(ph * T) * (walk ? 1.3 : .6), lift = walk ? Math.abs(Math.sin(ph * T)) * -1.2 : 0;
  c.lineCap = 'round'; c.lineJoin = 'round';
  // tail: a thick tail with a flame tip
  const tw = Math.sin(ph * T * (walk ? 2 : 1)) * (walk ? 3 : 2);
  c.strokeStyle = '#150e12'; c.lineWidth = 6; c.beginPath(); c.moveTo(80, 48); c.bezierCurveTo(88, 40 + tw, 92, 36 + tw, 91, 28 + tw); c.stroke();
  c.strokeStyle = col; c.lineWidth = 4.6; c.beginPath(); c.moveTo(80, 48); c.bezierCurveTo(88, 40 + tw, 92, 36 + tw, 91, 28 + tw); c.stroke();
  P(c, q => { q.moveTo(89, 29 + tw); q.quadraticCurveTo(88, 20 + tw, 92, 15 + tw); q.quadraticCurveTo(95, 21 + tw, 93.5, 29 + tw); q.closePath(); }, '#ff9a2a', { w: .5 });
  P(c, q => { q.moveTo(90.4, 28 + tw); q.quadraticCurveTo(90, 22 + tw, 92, 19 + tw); q.quadraticCurveTo(93, 23 + tw, 92.6, 28 + tw); q.closePath(); }, '#ffe070', { w: .2 });
  // legs: far pair first, near pair last; dark-to-light so the body reads as one animal
  const legs = [[44, 1], [75, 0], [37, 0], [68, 1]];
  const drawLeg = ([x, far], idx) => {
    const sw = walk ? Math.sin((ph + (idx % 2 ? .5 : 0)) * T) * 5 : 0, up = walk ? Math.max(0, -Math.cos((ph + (idx % 2 ? .5 : 0)) * T)) * 3 : 0;
    const fill = far ? shade(hi, -.25) : hi, hipy = 50 + lift, fy = G - up;
    P(c, q => { q.moveTo(x - 4.6, hipy); q.lineTo(x + 4.6, hipy); q.lineTo(x + 3.2 + sw, fy - 4); q.lineTo(x + 3.6 + sw, fy); q.lineTo(x - 5.4 + sw, fy); q.lineTo(x - 3 + sw, fy - 4); q.closePath(); }, fill);
    P(c, q => ell(q, x - 1 + sw, fy - .6, 5.6, 2.3), shade(fill, -.12), { w: .5 });
    for (let k = 0; k < 3; k++) { c.strokeStyle = '#d8c8a8'; c.lineWidth = .7; c.beginPath(); c.moveTo(x - 4.6 + sw + k * 2.6, fy + .6); c.lineTo(x - 5.4 + sw + k * 2.6, fy + 1.6); c.stroke(); }
    if (!far) { c.strokeStyle = glow; c.lineWidth = 1; c.globalAlpha = .8; c.beginPath(); c.moveTo(x - 2, hipy + 8); c.lineTo(x - 1 + sw * .6, hipy + 13); c.stroke(); c.globalAlpha = 1; }
  };
  legs.slice(0, 2).forEach((l, i) => drawLeg(l, i));
  // body: deep chest, tucked waist, heavy haunch, drawn as one smooth piece
  P(c, q => { q.moveTo(33, 50 + bob); q.bezierCurveTo(34, 36 + bob, 48, 34 + bob, 58, 37 + bob); q.bezierCurveTo(70, 36 + bob, 84, 38 + bob, 85, 52 + bob); q.bezierCurveTo(84, 62 + bob, 76, 64 + bob, 66, 62 + bob); q.bezierCurveTo(56, 60 + bob, 50, 66 + bob, 42, 64 + bob); q.bezierCurveTo(34, 62 + bob, 32, 56 + bob, 33, 50 + bob); q.closePath(); }, col);
  P(c, q => ell(q, 72, 51 + bob, 11, 12), hi, { w: .4, edge: shade(hi, -.2) });                       // haunch
  P(c, q => ell(q, 44, 50 + bob, 11, 13), hi, { w: .4, edge: shade(hi, -.2) });                      // shoulder
  c.fillStyle = shade(col, .2); c.globalAlpha = .5; c.beginPath(); ell(c, 57, 60 + bob, 15, 3.4); c.fill(); c.globalAlpha = 1;   // pale belly
  // ember ridge down the back and glowing rosettes
  c.strokeStyle = glow; c.lineWidth = 1.6; c.beginPath(); c.moveTo(40, 38 + bob); c.bezierCurveTo(52, 34 + bob, 70, 35 + bob, 82, 42 + bob); c.stroke();
  for (let k = 0; k < 8; k++) { const x = 46 + k * 4.6, y = 38 + bob + Math.sin(k) * 1.2; P(c, q => { q.moveTo(x - 2, y); q.lineTo(x, y - 4.6); q.lineTo(x + 2, y); q.closePath(); }, '#16100f', { w: .4 }); }
  for (const [x, y, r] of [[50, 48, 2.6], [60, 45, 3], [68, 52, 2.6], [76, 47, 2.4], [58, 54, 2.2], [46, 56, 1.8], [78, 56, 1.8]]) { c.strokeStyle = glow; c.lineWidth = 1.1; c.globalAlpha = .85; c.beginPath(); c.arc(x, y + bob, r, 0, T); c.stroke(); c.globalAlpha = 1; }
  legs.slice(2).forEach((l, i) => drawLeg(l, i + 2));
  // collar of dark mane where the three necks join
  const ax = 40, ay = 44 + bob;
  P(c, q => { q.moveTo(ax + 8, ay - 8); q.lineTo(ax + 1, ay - 14); q.lineTo(ax - 1, ay - 4); q.lineTo(ax - 8, ay - 6); q.lineTo(ax - 4, ay + 6); q.lineTo(ax + 4, ay + 12); q.lineTo(ax + 12, ay + 8); q.closePath(); }, shade(col, -.15), { w: .5 });
  // three heads. each has its own phase, so they never nod together
  const H = [
    { nx: 21, ny: 18, rot: -.42, p: 0, w: 7.4 },     // top head: fire
    { nx: 12, ny: 38, rot: .04, p: .33, w: 8.6 },    // middle head: the biter
    { nx: 20, ny: 58, rot: .5, p: .66, w: 7.4 },     // low head: the howler
  ];
  H.forEach((h, k) => {
    let nx = h.nx, ny = h.ny + bob * .6, rot = h.rot, open = 1 + Math.max(0, Math.sin((ph + h.p) * T)) * (walk ? 1.2 : 1.8);
    const sway = Math.sin((ph + h.p) * T) * 1.4; nx += sway * .6; ny += Math.cos((ph + h.p) * T) * 1.1; rot += Math.sin((ph + h.p) * T) * .05;
    if (act) {
      if (k === 0) { open = fr === 0 ? 7.5 : fr === 3 ? 5 : 2; if (fr === 0) { rot -= .12; nx -= 2; } }
      if (k === 1) { open = fr === 1 ? 8 : fr === 3 ? 5 : 1.4; if (fr === 1) { nx -= 9; rot += .06; } else if (fr === 0) nx += 2; }
      if (k === 2) { open = fr === 2 ? 7 : fr === 3 ? 5 : 1.4; if (fr === 2) { rot -= .75; ny -= 3; nx += 1; } }
    }
    // neck: a thick cut-paper band from the collar to the head
    const ex = nx + 6 * Math.cos(rot), ey = ny + 6 * Math.sin(rot) * .2;
    for (const [lw, st] of [[h.w + 1.8, '#150e12'], [h.w, col]]) { c.strokeStyle = st; c.lineWidth = lw; c.beginPath(); c.moveTo(ax + 4, ay + (k - 1) * 6); c.bezierCurveTo(ax - 8, ay + (k - 1) * 9, ex + 8, ey + (k === 0 ? 10 : k === 2 ? -10 : 0), ex, ey); c.stroke(); }
    c.strokeStyle = hi; c.lineWidth = 1.4; c.globalAlpha = .55; c.beginPath(); c.moveTo(ax + 3, ay + (k - 1) * 6 - 2); c.bezierCurveTo(ax - 8, ay + (k - 1) * 9 - 2, ex + 8, ey + (k === 0 ? 8 : k === 2 ? -12 : -2), ex, ey - 2); c.stroke(); c.globalAlpha = 1;
    cerberusHead(c, nx, ny, rot, open, { col: k === 1 ? shade(col, .05) : col, glow });
    // what each head does
    if (act && k === 0 && fr === 0) { for (let n = 0; n < 4; n++) { const L0 = 5 + n * 3.2; P(c, q => { q.moveTo(nx - 13 * Math.cos(.42), ny - 9); q.quadraticCurveTo(nx - 13 - L0, ny - 14 - n * 2, nx - 14 - L0 * 1.5, ny - 8 + n * 4); q.quadraticCurveTo(nx - 13 - L0, ny - 3 + n * 3, nx - 12, ny - 6); q.closePath(); }, n % 2 ? '#ffd24a' : '#ff6a1a', { w: .3 }); } }
    if (act && k === 2 && fr === 2) { c.strokeStyle = '#fff4e0'; c.lineWidth = 1.2; for (let n = 0; n < 3; n++) { c.globalAlpha = 1 - n * .28; c.beginPath(); c.arc(nx - 8 - n * 4, ny - 12 - n * 2.4, 5 + n * 3.4, 3.7, 5.2); c.stroke(); } c.globalAlpha = 1; }
    if (act && k === 1 && fr === 1) { c.strokeStyle = '#fff4e0'; c.lineWidth = 1; c.globalAlpha = .7; for (let n = 0; n < 3; n++) { c.beginPath(); c.moveTo(nx + 4 + n * 3, ny - 11 + n * 2); c.lineTo(nx + 14 + n * 3, ny - 11 + n * 2); c.stroke(); } c.globalAlpha = 1; }
  });
}

// ---------- registry and frame renderer ----------
export const ART = {};
for (const [id, o] of Object.entries(HORSE)) ART['horse_' + id] = (c, f) => quad(c, f, o);
for (const [id, o] of Object.entries(CAT)) ART[id] = (c, f) => quad(c, f, o);
for (const [id, o] of Object.entries(HUNT)) ART[id] = (c, f) => quad(c, f, o);
for (const [id, o] of Object.entries(MOBQ)) ART[id] = (c, f) => quad(c, f, o);
Object.assign(ART, { lantern_frog: (c, f) => frog(c, f, { a: '#2f5a6a', b: '#3a7080', c: '#1e3e4e', d: '#cfe8f0', e: '#274c5a', f: '#4a8898', g: '#e8f4fa', h: '#9af0ff', i: '#06121a', j: '#14303c', lamp: '#7ad8ff' }), cerberus, cinder_wyrm: (c, f) => deathWorm(c, f, { sand: '#4a3a40', b1: '#3a2a30', b2: '#5a3a3a', head: '#4a2a2a', horn: '#ff9a2a', maw: '#ff5a10', eye: '#ffe070', spit: '#ff8a20', dust: '#ff9a40' }), slag_golem: slagGolem, magma_snake: (c, f) => viperCoil(c, f, { c: '#3a2a2e', p: '#ff7a1a' }), death_worm: deathWorm, dune_wraith: wraith, saxaul_treant: treant, bone_vulture: vulture, sand_stalker: stalker, horned_viper: (c, f) => viperCoil(c, f, { c: '#cdaa6a', p: '#6a4a26' }), dune_viper: viperSide, sand_jerboa: jerboa, galah_cockatoo: galah, sahara_frog: frog });
// v0.46.34 the Wild Crownlands: three frogs of the Central marshes (same drawing as the Lantern Frog, green and gold palettes)
const FROGS = { giant_frog: { a: '#4a8a3a', b: '#5aa84a', c: '#2e5a28', d: '#e8f0c8', e: '#3a7030', f: '#78c060', g: '#f4f8d8', h: '#c8f070', i: '#0a1a06', j: '#1e3e1a', lamp: '#c8f070' }, marsh_giant_frog: { a: '#5a6a34', b: '#6e8040', c: '#3a4624', d: '#dcdca8', e: '#4a5a2c', f: '#88a050', g: '#eeeec0', h: '#d8c860', i: '#0a1006', j: '#262e18', lamp: '#d8c860' }, alpha_frog: { a: '#8a9a2a', b: '#a8b83a', c: '#586618', d: '#f4ecb0', e: '#6e7e20', f: '#c8d860', g: '#fff8c8', h: '#ffd040', i: '#14180a', j: '#3a4414', lamp: '#ffd040' } };
for (const [id, pal] of Object.entries(FROGS)) ART[id] = (c, f) => frog(c, f, pal);
export const hasArt = id => !!ART[id];
// returns a 384x384 canvas (96 units at 4x) with a cream paper edge; the caller halves it down to 96 so every edge is smooth
export function artFrame(id, action, i, n = 4) {
  const W = 384, mk = () => { const k = document.createElement('canvas'); k.width = k.height = W; return k; };
  const L = mk(), lc = L.getContext('2d'); lc.scale(4, 4); lc.lineJoin = 'round'; lc.lineCap = 'round'; ART[id](lc, { a: action, i, ph: i / n });
  const S = mk(), sc = S.getContext('2d'); sc.drawImage(L, 0, 0); sc.globalCompositeOperation = 'source-in'; sc.fillStyle = '#fff8e6'; sc.fillRect(0, 0, W, W);
  const out = mk(), oc = out.getContext('2d'); for (let a = 0; a < 16; a++) oc.drawImage(S, Math.cos(a * Math.PI / 8) * 5.2, Math.sin(a * Math.PI / 8) * 5.2); oc.drawImage(L, 0, 0);
  return out;
}
