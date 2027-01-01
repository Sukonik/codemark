// v0.35 World Map (DRAFT). Pure logic plus a canvas drawing, no menus. The map is drawn from world.json
// (one colour per tile kind), hidden under fog that you clear by walking and by discovering places.
// Undiscovered land shows only as a pale outline, so you always know how big the world is without seeing what is in it.
import * as G from './state.js';

const cfg = () => G.D.worldmap || { cell: 8, reveal: 14, scale: 2, icons: {}, markers: [], kinds: {}, kingdoms: [], regions: [] };
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export const oy = () => G.D.world.north?.rows?.length || 0;   // the land above row 0 (Teahaven and the bamboo forest) is drawn too, so map rows are tile y + oy
export const dims = () => ({ w: G.D.world.width, h: G.D.world.height + oy() });
export const cols = () => Math.ceil(G.D.world.width / cfg().cell);
export const rowsN = () => Math.ceil((G.D.world.height + oy()) / cfg().cell);
let allRows = null;
const mapRows = () => allRows ||= [...(G.D.world.north?.rows || []), ...G.D.world.rows];

// ---- fog: S.worldmap.fog is a string of '0'/'1', one per cell, row by row ----
let cache = null;   // { str, arr } so a tick does not decode the string every time
function fogArr() {
  const wm = G.S.worldmap, n = cols() * rowsN();
  if (!cache || cache.str !== wm.fog) { const a = new Uint8Array(n); for (let i = 0; i < Math.min(n, wm.fog.length); i++) a[i] = wm.fog.charCodeAt(i) === 49 ? 1 : 0; cache = { str: wm.fog, arr: a }; }
  return cache.arr;
}
function commit(a) { let s = ''; for (let i = 0; i < a.length; i++) s += a[i] ? '1' : '0'; G.S.worldmap.fog = s; cache = { str: s, arr: a }; }
export function revealRect(x0, y0, x1, y1) {   // tile rect; returns true when something new was uncovered
  y0 += oy(); y1 += oy(); const c = cfg().cell, a = fogArr(), C = cols(), R = rowsN(); let ch = false;
  for (let cy = Math.max(0, Math.floor(y0 / c)); cy <= Math.min(R - 1, Math.floor(y1 / c)); cy++) for (let cx = Math.max(0, Math.floor(x0 / c)); cx <= Math.min(C - 1, Math.floor(x1 / c)); cx++) if (!a[cy * C + cx]) { a[cy * C + cx] = 1; ch = true; }
  if (ch) commit(a); return ch;
}
export function revealAround(tx, ty, r = cfg().reveal) {   // a round patch, so the edge of the fog looks natural
  ty += oy(); const c = cfg().cell, a = fogArr(), C = cols(), R = rowsN(); let ch = false;
  for (let cy = Math.max(0, Math.floor((ty - r) / c)); cy <= Math.min(R - 1, Math.floor((ty + r) / c)); cy++) for (let cx = Math.max(0, Math.floor((tx - r) / c)); cx <= Math.min(C - 1, Math.floor((tx + r) / c)); cx++) {
    const mx = cx * c + c / 2, my = cy * c + c / 2; if (Math.hypot(mx - tx, my - ty) <= r + c / 2 && !a[cy * C + cx]) { a[cy * C + cx] = 1; ch = true; }
  }
  if (ch) commit(a); return ch;
}
export const atlas = () => cfg().atlas || [];
export const chartHas = id => (G.S.worldmap?.charts || []).includes(id);
export function readChart(id) {   // a regional map opens its area on the World Map and shows its places as charted
  const a = atlas().find(x => x.id === id); if (!a) return null; if (!chartHas(id)) G.S.worldmap.charts.push(id);
  revealRect(a.rect[0], a.rect[1], a.rect[2], a.rect[3]); return a;
}
const charted = (x, y) => atlas().some(a => chartHas(a.id) && x >= a.rect[0] && x <= a.rect[2] && y >= a.rect[1] && y <= a.rect[3]);
export function syncDiscovered() {   // places you have already found open up (also fills in old saves the first time)
  const wm = G.S.worldmap, c = cfg(); let ch = false;
  for (const id of G.S.discovered || []) { const pl = (G.D.world.places || []).find(p => p.id === id); if (pl?.rect && (c.markers.some(m => m.id === id) || c.regions.some(r => r.place === id))) ch = revealRect(pl.rect[0] - 2, pl.rect[1] - 2, pl.rect[2] + 2, pl.rect[3] + 2) || ch; }
  if (!wm.init) { wm.init = true; revealAround(G.S.pos.x / 32, G.S.pos.y / 32); ch = true; }
  return ch;
}
let lastTick = '';
export function tick() {   // called twice a second by the scene; cheap when you have not moved to a new cell
  if (!G.S?.worldmap) return; const k = Math.floor(G.S.pos.x / 32 / 4) + ',' + Math.floor(G.S.pos.y / 32 / 4) + ',' + (G.S.discovered?.length || 0);
  if (k === lastTick) return; lastTick = k; revealAround(G.S.pos.x / 32, G.S.pos.y / 32); syncDiscovered();
}
export function exploredPct() {
  const a = fogArr(), land = landCells(); let n = 0, t = 0; for (let i = 0; i < a.length; i++) if (land[i]) { t++; if (a[i]) n++; } return t ? Math.round(n / t * 100) : 0;
}

// ---- terrain: tiles are grouped into a few calm classes (sea, grass, forest, sand, rock, town), 4 tiles per pixel, then smoothed when scaled up ----
const CLS = { '~': 1, n: 1, k: 1, '.': 2, ',': 2, A: 2, Y: 2, G: 2, K: 2, b: 2, T: 3, J: 3, V: 3, B: 3, j: 3, s: 4, W: 4, d: 4, '^': 5, R: 5, Q: 5, ':': 6, P: 6, '%': 6, '=': 6 };
let TCL = null;   // tree and coral letters from world.json treeChars: forest, or reef for coral and kelp
const clsOf = c => { const q = CLS[c]; if (q) return q; if (!TCL) { TCL = {}; for (const [k, v] of Object.entries(G.D.world.treeChars || {})) TCL[k] = /^(coral|kelp)/.test(v[0]) ? 7 : 3; TCL.b = 3; } return TCL[c] || 0; };
const WT = { ':': 3, P: 3, '%': 4, '=': 3, T: 2, J: 2, V: 2, B: 2, j: 2, '^': 2, R: 2, Q: 2 };   // roads, buildings, trees and rock count extra so they show through the grass
const COL = [null, [118, 172, 202], [166, 204, 128], [92, 150, 92], [228, 213, 164], [156, 152, 144], [214, 190, 140], [96, 170, 160]];
const INK = [96, 78, 50];   // the coast line
const GHOST_LAND = [222, 212, 188], GHOST_SEA = [206, 216, 214], PARCH = '#f0e7d0';
let cls = null, terrain = null, ghost = null, land = null;
function classify() {   // the calm class grid (no canvas needed, so tests can use it)
  if (cls) return cls; const rows = mapRows(), W = G.D.world.width, H = rows.length, k = 4, cw = Math.ceil(W / k), ch = Math.ceil(H / k), s = cfg().scale;
  const grid = new Uint8Array(cw * ch);
  for (let cy = 0; cy < ch; cy++) for (let cx = 0; cx < cw; cx++) {
    const n = [0, 0, 0, 0, 0, 0, 0, 0]; let tot = 0;
    for (let dy = 0; dy < k; dy++) { const r = rows[cy * k + dy]; if (!r) continue; for (let dx = 0; dx < k; dx++) { const c = r[cx * k + dx]; if (!c || c === 'H') continue; const q = clsOf(c); if (q) { n[q] += (WT[c] || (q === 3 ? 2 : 1)); tot++; } } }
    if (tot < k * k * 0.3) continue;   // mostly wall: leave it as paper
    let best = 2, bw = -1; for (let q = 1; q < 8; q++) if (n[q] > bw) { bw = n[q]; best = q; } grid[cy * cw + cx] = best;
  }
  return cls = grid;
}
function build() {
  if (terrain) return; const grid = classify(), W = G.D.world.width, H = mapRows().length, k = 4, cw = Math.ceil(W / k), ch = Math.ceil(H / k), s = cfg().scale;
  const paint = (col, coast) => { const c = document.createElement('canvas'); c.width = cw; c.height = ch; const x = c.getContext('2d'), im = x.createImageData(cw, ch);
    for (let i = 0; i < grid.length; i++) { const q = grid[i]; if (!q) continue; let rgb = col(q);
      if (coast && q !== 1) { const cx = i % cw, cy = (i / cw) | 0; if ([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => { const j = (cy + b) * cw + cx + a; return cx + a >= 0 && cx + a < cw && cy + b >= 0 && cy + b < ch && grid[j] === 1; })) rgb = INK; }
      im.data.set([rgb[0], rgb[1], rgb[2], 255], i * 4); }
    x.putImageData(im, 0, 0); return c; };
  const small = paint(q => COL[q], true), smallG = paint(q => (q === 1 ? GHOST_SEA : GHOST_LAND), false);
  const up = src => { const c = document.createElement('canvas'); c.width = Math.ceil(W / s); c.height = Math.ceil(H / s); const x = c.getContext('2d'); x.fillStyle = PARCH; x.fillRect(0, 0, c.width, c.height); x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high'; x.drawImage(src, 0, 0, cw * k / s, ch * k / s); return c; };
  terrain = up(small); ghost = up(smallG);
}
function landCells() {
  if (land) return land; classify(); const c = cfg().cell, C = cols(), R = rowsN(), k = 4, cw = Math.ceil(G.D.world.width / k); land = new Uint8Array(C * R);
  for (let cy = 0; cy < R; cy++) for (let cx = 0; cx < C; cx++) { let any = 0; for (let y = Math.floor(cy * c / k); y < Math.ceil((cy * c + c) / k); y++) for (let x = Math.floor(cx * c / k); x < Math.ceil((cx * c + c) / k); x++) { const q = cls[y * cw + x]; if (q > 1) any = 1; } land[cy * C + cx] = any; }
  return land;
}
export function draw(canvas) {   // paints the fogged world onto a canvas of (world / scale) pixels; the fog edge is soft
  build(); const a = fogArr(), C = cols(), R = rowsN(), pw = terrain.width, ph = terrain.height, s = cfg().scale;
  canvas.width = pw; canvas.height = ph; const x = canvas.getContext('2d'); x.drawImage(ghost, 0, 0); planArt(x);
  const mk = document.createElement('canvas'); mk.width = C; mk.height = R; const mx = mk.getContext('2d'), im = mx.createImageData(C, R); for (let i = 0; i < a.length; i++) if (a[i]) im.data.set([255, 255, 255, 255], i * 4); mx.putImageData(im, 0, 0);
  const t = document.createElement('canvas'); t.width = pw; t.height = ph; const tx = t.getContext('2d'); tx.drawImage(terrain, 0, 0);
  tx.globalCompositeOperation = 'destination-in'; tx.imageSmoothingEnabled = true; tx.imageSmoothingQuality = 'high'; tx.drawImage(mk, 0, 0, C * cfg().cell / s, R * cfg().cell / s);
  x.drawImage(t, 0, 0);
  const g = x.createRadialGradient(pw / 2, ph / 2, Math.min(pw, ph) * 0.45, pw / 2, ph / 2, Math.max(pw, ph) * 0.75); g.addColorStop(0, 'rgba(120,90,40,0)'); g.addColorStop(1, 'rgba(120,90,40,.22)'); x.fillStyle = g; x.fillRect(0, 0, pw, ph);   // paper vignette
  rose(x, pw * 0.66, ph * 0.11, Math.min(pw, ph) * 0.07); scaleBar(x, pw * 0.74, ph * 0.84, 100 / s);
  x.strokeStyle = 'rgba(80,60,30,.7)'; x.lineWidth = 3; x.strokeRect(1.5, 1.5, pw - 3, ph - 3);
}

// v0.35.3: the chart holds space for the kingdoms still to come (data/worldmap.json "plan"). It is drawn as faint paper marks: dashed coasts for Kingdoms 6 and 7 on the east arm of the L, a dotted route north from Coral Square, and open water with far isles for the endgame.
function planArt(x) {
  const pl = cfg().plan; if (!pl) return; const s = cfg().scale, o = oy(), px = v => v / s, py = v => (v + o) / s, ink = 'rgba(96,78,50,';
  x.save(); x.lineJoin = 'round';
  for (const z of pl.zones || []) {
    const [x0, y0, x1, y1] = z.rect; if (z.kind === 'far') continue;
    const sea = z.kind === 'sea'; x.fillStyle = sea ? 'rgba(150,185,200,.16)' : 'rgba(214,190,140,.22)';
    x.beginPath(); x.roundRect(px(x0), py(y0), px(x1 - x0), px(y1 - y0), sea ? 26 : 12); x.fill();
    x.strokeStyle = ink + (sea ? '.22)' : '.34)'); x.lineWidth = 1.5; x.setLineDash(sea ? [2, 6] : [7, 5]); x.stroke();
    if (sea) { x.setLineDash([]); x.strokeStyle = ink + '.14)'; x.lineWidth = 1;   // gentle wave ticks
      for (let wy = y0 + 30; wy < y1 - 10; wy += 46) for (let wx = x0 + 24; wx < x1 - 20; wx += 58) { const ax = px(wx + ((wy / 46) % 2 ? 22 : 0)), ay = py(wy); x.beginPath(); x.moveTo(ax, ay); x.quadraticCurveTo(ax + 4, ay - 4, ax + 8, ay); x.quadraticCurveTo(ax + 12, ay + 4, ax + 16, ay); x.stroke(); } }
  }
  const far = (pl.zones || []).find(z => z.kind === 'far');
  if (far) { const [x0, y0, x1, y1] = far.rect; x.setLineDash([3, 5]); x.strokeStyle = ink + '.3)'; x.fillStyle = 'rgba(190,176,140,.2)'; x.lineWidth = 1.5;
    x.beginPath(); x.ellipse(px((x0 + x1) / 2), py((y0 + y1) / 2), px((x1 - x0) / 2), px((y1 - y0) / 2), 0, 0, 7); x.fill(); x.stroke(); }
  x.setLineDash([]); x.fillStyle = ink + '.28)';
  for (const [ix, iy] of pl.isles || []) { x.beginPath(); x.ellipse(px(ix), py(iy), 5, 3.4, 0.4, 0, 7); x.fill(); }
  if (pl.route?.length) { x.setLineDash([2, 6]); x.strokeStyle = ink + '.5)'; x.lineWidth = 2; x.beginPath(); pl.route.forEach(([rx, ry], i) => i ? x.lineTo(px(rx), py(ry)) : x.moveTo(px(rx), py(ry))); x.stroke(); }
  x.restore();
}
function rose(x, cx, cy, r) {   // a small compass rose in the empty corner: north is up
  x.save(); x.translate(cx, cy); x.strokeStyle = 'rgba(96,78,50,.7)'; x.fillStyle = 'rgba(96,78,50,.55)'; x.lineWidth = 1.5;
  x.beginPath(); x.arc(0, 0, r, 0, 7); x.stroke(); x.beginPath(); x.arc(0, 0, r * 0.82, 0, 7); x.stroke();
  for (let i = 0; i < 4; i++) { x.save(); x.rotate(i * Math.PI / 2); x.beginPath(); x.moveTo(0, -r * 0.95); x.lineTo(r * 0.16, -r * 0.16); x.lineTo(0, 0); x.lineTo(-r * 0.16, -r * 0.16); x.closePath(); x.globalAlpha = i ? 0.45 : 0.9; x.fill(); x.restore(); }
  x.font = `700 ${Math.round(r * 0.34)}px Georgia, serif`; x.textAlign = 'center'; x.fillStyle = 'rgba(96,78,50,.85)'; x.fillText('N', 0, -r * 1.06); x.restore();
}
function scaleBar(x, px, py, len) {   // 100 tiles
  x.save(); x.strokeStyle = 'rgba(96,78,50,.7)'; x.fillStyle = 'rgba(96,78,50,.75)'; x.lineWidth = 2; x.beginPath(); x.moveTo(px, py); x.lineTo(px + len, py); x.moveTo(px, py - 4); x.lineTo(px, py + 4); x.moveTo(px + len, py - 4); x.lineTo(px + len, py + 4); x.stroke();
  x.font = '600 11px Georgia, serif'; x.textAlign = 'center'; x.fillText('100 tiles', px + len / 2, py - 7); x.restore();
}

// ---- markers: shown once the place is found ----
export const iconSvg = (id, size = 20, stroke = 'currentColor') => `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="${stroke}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${esc(cfg().icons[id] || cfg().icons.pin)}"/></svg>`;
const place = id => (G.D.world.places || []).find(p => p.id === id) || (G.D.world.dives || []).find(p => p.id === id);   // v0.39.2.1: a dive pier can be a map marker too
const centre = pl => ({ x: Math.round((pl.rect[0] + pl.rect[2]) / 2), y: Math.round((pl.rect[1] + pl.rect[3]) / 2) });
export const found = id => id === 'emberwell' || (G.S.discovered || []).includes(id);
export function markers() {   // what the map shows right now (v0.39.2.1: a marker can carry showIf, a place that, once found, puts it on the map: the Tirtana dive pier)
  const c = cfg(), out = [];
  for (const m of c.markers) { if (m.hideIf && (found(m.hideIf) || G.S.flags?.coralSquareOpen)) continue; const pl = place(m.place || m.id); if (!pl) continue; const p = { x: m.x ?? centre(pl).x, y: m.y ?? centre(pl).y }, f = found(m.id), hint = !!((m.showWith && G.S.quests?.[m.showWith]) || (m.showIf && found(m.showIf)) || m.always); if (!f && !hint && !charted(p.x, p.y)) continue;  out.push({ ...m, name: m.name || pl.name, ...p, my: p.y + oy(), kindLabel: c.kinds[m.kind] || '', charted: !f && !hint }); }
  return out;
}
export const inset = () => cfg().inset || { x: 400, y: 86, w: 360 };
// v0.35.4: a region is named on the chart once the fog is cleared at its middle, so the gaps between places get names as you walk them
export function revealedAt(tx, ty) { const c = cfg().cell, C = cols(); return !!fogArr()[Math.floor((ty + oy()) / c) * C + Math.floor(tx / c)]; }
export function labels() {   // kingdom and region names. v0.46.36.7: every kingdom is always labelled with its number and crest (the names and local details still wait for the seat); regions and sea passages appear as you reveal them
  const c = cfg(), out = [];
  for (const k of c.kingdoms) {
    const on = k.seat ? found(k.seat) : false, nm = c.kingdomNames[k.seat], mk = c.markers.find(m => m.id === k.seat);
    out.push({ text: k.text, sub: on && nm ? nm : '', x: k.x, y: k.y, my: k.y + oy(), on, unknown: !!k.unknown, sea: !!k.sea, kingdom: !k.unknown, icon: k.unknown ? '' : (k.icon || mk?.icon || 'crown'), crest: k.crest || '', id: k.text });
  }
  for (const r of c.regions) { const pl = place(r.place); if (pl && (found(r.place) || charted(r.x, r.y) || revealedAt(r.x, r.y))) out.push({ text: pl.name, x: r.x, y: r.y, my: r.y + oy(), on: true, minZoom: 2 }); }
  for (const s of seaLabels()) out.push(s);
  return out;
}
// v0.46.36.7: named sea passages show once the water there is charted (zoom 2 and closer), docks once their harbour is charted (zoom 3 and closer)
export function seaLabels() {
  const c = cfg(), out = [];
  for (const p of c.passages || []) if (found(p.id) || charted(p.x, p.y) || revealedAt(p.x, p.y)) { const gi = passageGate(p); out.push({ text: p.text, x: p.x, y: p.y, my: p.y + oy(), on: true, passage: true, minZoom: 2, note: p.note || '', id: p.id, gated: gi.gated, open: gi.open }); }
  for (const d of G.D.world.docks || []) { const lx = d.launch[0], ly = d.launch[1]; if (found(d.id) || charted(lx, ly) || revealedAt(lx, ly)) out.push({ text: d.name, x: lx, y: ly, my: ly + oy(), on: true, dock: true, minZoom: 3, id: d.id }); }
  return out;
}
export const kingdomList = () => cfg().kingdoms.filter(k => !k.unknown).map(k => ({ id: k.text, text: k.text, x: k.x, y: k.y, my: k.y + oy() }));
export function youAt() { const y = Math.round(G.S.pos.y / 32); return { x: Math.round(G.S.pos.x / 32), y, my: y + oy() }; }
export function counts() { const c = cfg(); const real = c.markers.filter(m => !m.always), all = real.length, got = real.filter(m => found(m.id)).length; // charted places are not counted as found
   return { got, all, pct: exploredPct() }; }

// ---- the current region, drawn crisp from the tiles around you (it sits in the empty corner of the L-shaped chart) ----
export const REGION_HALF = 56;
let regionHalf = REGION_HALF;   // v0.35.4: tap the inset to enlarge it, and it shows a wider window
export const setRegionBig = on => { regionHalf = on ? 96 : REGION_HALF; };
export function regionWindow() { const y = G.S.pos.y / 32, x = G.S.pos.x / 32, h = regionHalf; return { x0: Math.round(x - h), y0: Math.round(y - h), n: h * 2 }; }
export function regionName() { const pl = G.placeNow ? G.placeNow() : null; const id = typeof pl === 'string' ? pl : pl?.id; const d = (G.D.world.places || []).find(p => p.id === id); if (d) return d.name; let best = null, bd = 45; for (const q of G.D.world.places || []) { if (!q.rect) continue; const c = centre(q), dd = Math.hypot(c.x - G.S.pos.x / 32, c.y - G.S.pos.y / 32); if (dd < bd) { bd = dd; best = q; } } return best ? 'Near ' + best.name : 'The open land'; }
export function drawRegion(canvas) {
  classify(); const w = regionWindow(), rows = mapRows(), px = 3, a = fogArr(), C = cols(), c = cfg().cell, o = oy();
  canvas.width = canvas.height = w.n * px; const x = canvas.getContext('2d'), im = x.createImageData(w.n, w.n);
  for (let j = 0; j < w.n; j++) for (let i = 0; i < w.n; i++) {
    const tx = w.x0 + i, ty = w.y0 + j + o, ch = rows[ty]?.[tx]; let rgb = [240, 231, 208];
    if (ch && ch !== 'H' && tx >= 0) { const q = clsOf(ch); if (q) rgb = a[Math.floor(ty / c) * C + Math.floor(tx / c)] ? (q === 6 && ch === '%' ? [150, 112, 78] : COL[q]) : (q === 1 ? GHOST_SEA : GHOST_LAND); }
    im.data.set([rgb[0], rgb[1], rgb[2], 255], (j * w.n + i) * 4);
  }
  const t = document.createElement('canvas'); t.width = t.height = w.n; t.getContext('2d').putImageData(im, 0, 0);
  x.imageSmoothingEnabled = false; x.drawImage(t, 0, 0, w.n * px, w.n * px);
}
export function regionMarkers() {   // markers inside the window, as percentages of it
  const w = regionWindow(); return markers().filter(m => m.x >= w.x0 && m.x < w.x0 + w.n && m.y >= w.y0 && m.y < w.y0 + w.n).map(m => ({ ...m, rx: (m.x - w.x0) / w.n * 100, ry: (m.y - w.y0) / w.n * 100 }));
}

// v0.46.36.10: is a sea passage open, and if not, what opens it and who to see
const gateOf = id => (G.D.world.gates || []).find(g => g.id === id);
function passageGate(p) { const g = p.gate && gateOf(p.gate); return { gated: !!g, open: !g || !!G.S.flags?.[g.flag] }; }
const npcOf = id => (G.D.npcs?.npcs || []).find(n => n.id === id);
export function passageInfo(id) {
  const p = (cfg().passages || []).find(x => x.id === id); if (!p) return null;
  const gi = passageGate(p), q = p.quest && G.quest?.(p.quest), n = p.contact && npcOf(p.contact), qs = q && G.S.quests?.[q.id];
  return { id: p.id, name: p.text, note: p.note || '', open: gi.open, gated: gi.gated, quest: q ? { id: q.id, title: q.title, status: qs?.done ? 'done' : qs ? 'in progress' : 'not started' } : null,
    contact: n ? { id: n.id, name: n.name, where: n.where, x: n.x, y: n.y } : null, alt: p.alt || '' };
}
// where to go in a kingdom: its harbor and its main settlement, named only once you have found them (otherwise just the direction)
export function kingdomDestinations(label) {
  const c = cfg(), k = c.kingdoms.find(x => x.text === label); if (!k) return null;
  const out = [], dock = k.harbor && (G.D.world.docks || []).find(d => d.id === k.harbor), mk = k.town && c.markers.find(m => m.id === k.town);
  if (dock && (found(dock.id) || revealedAt(dock.launch[0], dock.launch[1]))) out.push({ kind: 'Harbor', name: dock.name, x: dock.launch[0], y: dock.launch[1] });
  if (mk) { const pl = place(mk.place || mk.id); if (pl && (found(mk.id) || revealedAt(centre(pl).x, centre(pl).y))) out.push({ kind: 'Settlement', name: mk.name || pl.name, x: mk.x ?? centre(pl).x, y: mk.y ?? centre(pl).y }); }
  const nm = k.seat && c.kingdomNames[k.seat] && found(k.seat) ? c.kingdomNames[k.seat] : '';
  return { text: k.text, sub: nm, x: k.x, y: k.y, dests: out };
}

// v0.46.36.12: how to get around by sea: every ferry with its fare and stops, and every sea passage with what opens it. Piers you have not found are counted, not named.
export function travelInfo() {
  const docks = G.D.world.docks || [], byId = new Map(docks.map(d => [d.id, d])), groups = new Map();
  for (const d of docks) for (const tid of [].concat(d.ferry?.to || [])) {
    const label = G.ferryLabelFor(d, tid), g = groups.get(label) || { label, fares: new Set(), stops: new Set() };
    g.fares.add(G.ferryFareFor(d, tid)); g.stops.add(d.id); g.stops.add(tid); groups.set(label, g);
  }
  const ferries = [...groups.values()].map(g => { const stops = [...g.stops].map(id => byId.get(id)).filter(Boolean), known = stops.filter(d => found(d.id) || revealedAt(d.launch[0], d.launch[1])); return { label: g.label, fare: Math.min(...g.fares), fareMax: Math.max(...g.fares), stops: known.map(d => d.name), hidden: stops.length - known.length }; });
  const passages = (cfg().passages || []).filter(p => p.gate && (found(p.id) || revealedAt(p.x, p.y))).map(p => passageInfo(p.id));
  return { ferries, passages };
}
