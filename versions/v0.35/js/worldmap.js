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

// ---- terrain: one colour per tile kind, sampled at 2 tiles per pixel ----
const PAL = { '~': '#6fa8c8', n: '#5a9ab8', k: '#5a9ab8', '.': '#9cc77a', ',': '#b5cf86', ':': '#d8c9a0', P: '#d8c9a0', s: '#e3d3a0', W: '#e3d3a0', '=': '#96704a', '%': '#8a6a4a', '^': '#969692', R: '#969692', Q: '#969692', j: '#3f7a4a', J: '#3f7a4a', V: '#3f7a4a', B: '#3f7a4a', T: '#4f8a4f', A: '#9cc77a', Y: '#9cc77a', G: '#9cc77a', K: '#9cc77a', b: '#9cc77a', d: '#e3d3a0' };
const PARCH = '#efe6cf', GHOST_LAND = '#d9d0b8', GHOST_SEA = '#c6d2cf';
const SOFT = new Set(['.', ',', '~']);
let terrain = null, ghost = null, land = null;
function sampleChar(rows, x, y, s) {   // the most telling tile in an s x s block (roads, buildings and trees beat plain grass)
  let best = null;
  for (let dy = 0; dy < s; dy++) { const r = rows[y + dy]; if (!r) continue; for (let dx = 0; dx < s; dx++) { const c = r[x + dx]; if (c && c !== 'H' && PAL[c] && (best === null || (SOFT.has(best) && !SOFT.has(c)))) best = c; } }
  return best;
}
function build() {
  if (terrain) return; const W = G.D.world, rows = mapRows(), s = cfg().scale, pw = Math.ceil(W.width / s), ph = Math.ceil(rows.length / s);
  const mk = () => { const c = document.createElement('canvas'); c.width = pw; c.height = ph; return c; };
  terrain = mk(); ghost = mk(); const t = terrain.getContext('2d'), g = ghost.getContext('2d');
  t.fillStyle = PARCH; t.fillRect(0, 0, pw, ph); g.fillStyle = PARCH; g.fillRect(0, 0, pw, ph);
  for (let py = 0; py < ph; py++) for (let px = 0; px < pw; px++) {
    const c = sampleChar(rows, px * s, py * s, s); if (!c) continue;
    t.fillStyle = PAL[c]; t.fillRect(px, py, 1, 1);
    g.fillStyle = c === '~' || c === 'n' || c === 'k' ? GHOST_SEA : GHOST_LAND; g.fillRect(px, py, 1, 1);
  }
}
function landCells() {
  if (land) return land; const c = cfg().cell, C = cols(), R = rowsN(), rows = mapRows(); land = new Uint8Array(C * R);
  for (let cy = 0; cy < R; cy++) for (let cx = 0; cx < C; cx++) { let any = false; for (let y = cy * c; y < Math.min(rows.length, cy * c + c) && !any; y += 2) for (let x = cx * c; x < cx * c + c; x += 2) if (rows[y]?.[x] && rows[y][x] !== 'H' && rows[y][x] !== '~') { any = true; break; } land[cy * C + cx] = any ? 1 : 0; }
  return land;
}
export function draw(canvas) {   // paints the fogged world onto a canvas of (world / scale) pixels
  build(); const s = cfg().scale, c = cfg().cell, a = fogArr(), C = cols(), R = rowsN(), pw = terrain.width, ph = terrain.height;
  canvas.width = pw; canvas.height = ph; const x = canvas.getContext('2d'); x.drawImage(ghost, 0, 0);
  const cs = c / s;
  for (let cy = 0; cy < R; cy++) for (let cx = 0; cx < C; cx++) if (a[cy * C + cx]) x.drawImage(terrain, cx * cs, cy * cs, cs, cs, cx * cs, cy * cs, cs, cs);
  x.strokeStyle = 'rgba(80,60,30,.55)'; x.lineWidth = 2; x.strokeRect(1, 1, pw - 2, ph - 2);   // the edge of the chart
}

// ---- markers: shown once the place is found ----
export const iconSvg = (id, size = 20, stroke = 'currentColor') => `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="${stroke}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${esc(cfg().icons[id] || cfg().icons.pin)}"/></svg>`;
const place = id => (G.D.world.places || []).find(p => p.id === id);
const centre = pl => ({ x: Math.round((pl.rect[0] + pl.rect[2]) / 2), y: Math.round((pl.rect[1] + pl.rect[3]) / 2) });
export const found = id => id === 'emberwell' || (G.S.discovered || []).includes(id);
export function markers() {   // what the map shows right now
  const c = cfg(), out = [];
  for (const m of c.markers) { const pl = place(m.id); if (!pl || !found(m.id)) continue; const p = { x: m.x ?? centre(pl).x, y: m.y ?? centre(pl).y }; out.push({ ...m, name: pl.name, ...p, my: p.y + oy(), kindLabel: c.kinds[m.kind] || '' }); }
  return out;
}
export function labels() {   // kingdom and region names: kingdoms are faint rumours until you find the seat
  const c = cfg(), out = [];
  for (const k of c.kingdoms) { const on = k.seat ? found(k.seat) : false; out.push({ text: on && c.kingdomNames[k.seat] ? `${k.text}: ${c.kingdomNames[k.seat]}` : k.text, x: k.x, y: k.y, my: k.y + oy(), on, unknown: !!k.unknown, kingdom: true }); }
  for (const r of c.regions) { const pl = place(r.place); if (pl && found(r.place)) out.push({ text: pl.name, x: r.x, y: r.y, my: r.y + oy(), on: true }); }
  return out;
}
export function youAt() { const y = Math.round(G.S.pos.y / 32); return { x: Math.round(G.S.pos.x / 32), y, my: y + oy() }; }
export function counts() { const c = cfg(); const all = c.markers.length, got = c.markers.filter(m => found(m.id)).length; return { got, all, pct: exploredPct() }; }
