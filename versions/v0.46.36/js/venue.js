// v0.40.9.4 Destination interiors (DRAFT art): the "Inside" tab of a hotel, restaurant, venue, retreat, bath or residence. A painted room and the people who work there.
// Painted on a 2D canvas in code (no map changes), with paper-cut style figures. Staff: named npcs whose `where` is the building, plus procedural helpers.
import * as G from './state.js';
const hash = s => { let h = 7; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };
const R = (c, col, x, y, w, h) => { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
const O = (c, col, x, y, rx, ry) => { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 7); c.fill(); };
const shade = (hex, f) => { const n = parseInt(hex.slice(1), 16), k = i => Math.max(0, Math.min(255, Math.round(((n >> i) & 255) * f))); return `rgb(${k(16)},${k(8)},${k(0)})`; };
const W = 640, H = 300;
export function venueStaff(b, cfg) {   // named people first, then procedural helpers for the roles the room needs
  const T = G.D.venues?.types?.[cfg.destination]; if (!T) return [];
  const named = (G.D.npcs.npcs || []).filter(n => n.where === b.name).map(n => ({ id: n.id, name: n.name, role: (n.role || '').split(' at ')[0] || 'Staff', cloak: n.cloak, skin: n.skin, lines: n.lines || [], named: true, kin: n.bio?.split('.')[0] }));
  const keeperName = b.keeper && b.keeper !== b.name ? b.keeper : (cfg.keeper && !/^The /.test(cfg.keeper) ? cfg.keeper : '');
  const out = [...named]; const names = G.D.venues.names, person = /^[A-Z][\w'’.-]+(\s+[A-Z][\w'’.-]+)+$/.test(keeperName) && !/^The /.test(keeperName);   // a job title ("Innkeeper") is not a name
  if (keeperName && !out.some(x => x.name === keeperName)) out.unshift({ name: person ? keeperName : names[hash(b.id + 'keeper') % names.length], role: person ? 'Keeper' : keeperName, cloak: '#7a4a2a', skin: '#e0b090', lines: (b.lines || []).slice(0, 2), named: person });
  for (const s of T.staff) { if (out.length >= 3) break; const nm = names[hash(b.id + s.role) % names.length]; out.push({ name: nm, role: s.role, cloak: s.cloak, skin: ['#e8c8a0', '#c89060', '#8a5a3a', '#f0d4bc', '#a87048'][hash(b.id + nm) % 5], lines: s.lines, action: s.action, button: s.button, helper: true }); }
  for (const s of T.staff) { const h = out.find(x => x.role === s.role); if (h && !h.action && s.action) { h.action = s.action; h.button = s.button; } }   // a named person can also run the counter
  if (!out.some(x => x.action)) { const f = out[0]; const s = T.staff.find(x => x.action); if (f && s) { f.action = s.action; f.button = s.button; } }
  return out.slice(0, 3);
}
function person(c, x, y, p, sc = 1) {   // a small paper-cut person standing at (x, y) on the floor
  const cl = p.cloak || '#556', sk = p.skin || '#e0b090', hr = shade(cl, .55);
  O(c, 'rgba(0,0,0,.28)', x, y + 2, 16 * sc, 5 * sc);
  c.fillStyle = shade(cl, .8); c.beginPath(); c.moveTo(x - 13 * sc, y); c.lineTo(x - 9 * sc, y - 34 * sc); c.lineTo(x + 9 * sc, y - 34 * sc); c.lineTo(x + 13 * sc, y); c.closePath(); c.fill();
  c.fillStyle = cl; c.beginPath(); c.moveTo(x - 11 * sc, y - 2 * sc); c.lineTo(x - 8 * sc, y - 33 * sc); c.lineTo(x + 8 * sc, y - 33 * sc); c.lineTo(x + 11 * sc, y - 2 * sc); c.closePath(); c.fill();
  R(c, 'rgba(255,255,255,.18)', x - 8 * sc, y - 33 * sc, 16 * sc, 4 * sc);
  O(c, hr, x, y - 43 * sc, 10 * sc, 10.5 * sc); O(c, sk, x, y - 41 * sc, 8.6 * sc, 9 * sc); O(c, hr, x, y - 48 * sc, 9.4 * sc, 5 * sc);
  R(c, '#2a1c14', x - 4 * sc, y - 42 * sc, 2 * sc, 2 * sc); R(c, '#2a1c14', x + 2.4 * sc, y - 42 * sc, 2 * sc, 2 * sc);
  c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 1; c.strokeRect(x - 10 * sc, y - 34 * sc, 20 * sc, 33 * sc);
}
const SCENE = {
  lobby(c, T, st) { R(c, shade(T.accent, .7), 60, 118, 250, 34); R(c, T.accent, 60, 114, 250, 8); R(c, '#e8c870', 150, 106, 10, 8); O(c, '#e8c870', 155, 104, 6, 3);   // desk and bell
    for (let i = 0; i < 6; i++) R(c, i % 2 ? '#8a6a4a' : '#7a5a3a', 470 + i * 16, 80 + i * 14, 16 + 40 - i * 4, 14);   // stairs
    R(c, '#4a3a2a', 520, 70, 6, 28); R(c, shade(T.accent, .85), 360, 190, 90, 30); R(c, shade(T.accent, 1.1), 360, 176, 90, 16);   // sofa
    O(c, '#3a7a3a', 40, 170, 14, 18); R(c, '#6a4a2a', 34, 180, 12, 14); O(c, '#ffd36a', 330, 70, 7, 9); R(c, '#6a5a4a', 328, 40, 4, 22); },
  dining(c, T, st) { for (const [x, y] of [[120, 170], [300, 190], [470, 170], [560, 230]]) { O(c, '#5a3a22', x, y + 12, 34, 12); O(c, shade(T.accent, 1), x, y, 32, 12); O(c, '#f4efe2', x - 8, y - 2, 5, 2.6); O(c, '#f4efe2', x + 9, y + 1, 5, 2.6); }
    R(c, '#3a2a22', 40, 70, 560, 40); for (let i = 0; i < 4; i++) { O(c, '#9a9a9a', 90 + i * 130, 80, 22, 8); R(c, '#7a7a7a', 70 + i * 130, 80, 40, 22); } O(c, '#ff9a3a', 120, 66, 10, 5); },
  stage(c, T, st) { R(c, '#3a2a22', 150, 60, 340, 70); R(c, '#6a3a22', 150, 124, 340, 10); R(c, shade(T.accent, .9), 120, 40, 60, 96); R(c, shade(T.accent, .9), 460, 40, 60, 96); R(c, T.accent, 150, 40, 340, 14);
    for (let r = 0; r < 3; r++) for (let i = 0; i < 6; i++) R(c, '#6a4a2a', 110 + i * 78, 176 + r * 34, 56, 12); O(c, '#ffd36a', 320, 96, 10, 5); },
  garden(c, T, st) { R(c, '#e8e0c4', 70, 110, 500, 150); for (let i = 0; i < 9; i++) { c.strokeStyle = 'rgba(160,150,120,.7)'; c.lineWidth = 2; c.beginPath(); c.ellipse(320, 190, 40 + i * 24, 12 + i * 6, 0, 0, 7); c.stroke(); }
    for (const [x, y, r] of [[300, 180, 18], [350, 195, 12], [255, 205, 10]]) { O(c, '#6a6660', x, y, r, r * .7); O(c, '#8a8680', x - 2, y - 3, r * .6, r * .4); }
    R(c, '#7a5a3a', 70, 260, 500, 10); R(c, '#4a3a2a', 70, 96, 6, 24); R(c, '#4a3a2a', 564, 96, 6, 24); },
  bath(c, T, st) { R(c, '#aac8d0', 90, 110, 460, 130); R(c, '#5ab0d0', 110, 124, 420, 100); for (let i = 0; i < 9; i++) { c.strokeStyle = 'rgba(255,255,255,.5)'; c.beginPath(); c.arc(140 + i * 46, 150 + (i % 3) * 24, 10, 0, 6.3); c.stroke(); }
    for (let i = 0; i < 4; i++) { O(c, 'rgba(255,255,255,.35)', 190 + i * 90, 100 - (i % 2) * 8, 14, 18); } R(c, '#e8e0d0', 570, 150, 40, 14); R(c, '#e8e0d0', 570, 170, 40, 14); },
  parlor(c, T, st) { R(c, '#3a2a22', 250, 50, 140, 64); R(c, '#1a1210', 266, 66, 108, 48); O(c, '#ff8a2a', 320, 100, 14, 10); R(c, shade(T.accent, .9), 120, 170, 80, 40); R(c, shade(T.accent, 1.1), 120, 156, 80, 16);
    R(c, '#5a3a22', 460, 60, 100, 50); for (let i = 0; i < 4; i++) R(c, ['#a8503a', '#3a6a8a', '#6a8a3a', '#8a6a3a'][i], 466 + i * 24, 66, 18, 38); R(c, '#7a2a2a', 240, 210, 160, 50); },
};
export function paintVenue(canvas, b, cfg, staff) {
  const T = G.D.venues.types[cfg.destination], c = canvas.getContext('2d'), dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = W * dpr; canvas.height = H * dpr; c.setTransform(dpr, 0, 0, dpr, 0, 0); c.imageSmoothingEnabled = false;
  R(c, T.wall, 0, 0, W, 120); R(c, shade(T.wall, .75), 0, 100, W, 20); R(c, 'rgba(255,255,255,.07)', 0, 0, W, 6);
  for (let y = 120; y < H; y += 20) for (let x = 0; x < W; x += 40) R(c, ((x / 40 + y / 20) % 2) ? T.floor[0] : T.floor[1], x, y, 40, 20);
  c.strokeStyle = 'rgba(0,0,0,.12)'; for (let y = 120; y < H; y += 20) { c.beginPath(); c.moveTo(0, y + .5); c.lineTo(W, y + .5); c.stroke(); }
  (SCENE[T.scene] || SCENE.lobby)(c, T, staff);
  const spots = { 1: [320], 2: [210, 430], 3: [150, 320, 490] }[staff.length] || [320];
  c.font = '600 12px system-ui,sans-serif'; c.textAlign = 'center';
  const hits = staff.map((p, i) => { const x = spots[i], y = T.scene === 'stage' ? 150 : T.scene === 'bath' ? 252 : 236; person(c, x, y, p, 1.5); R(c, 'rgba(10,14,12,.72)', x - 56, y + 9, 112, 17); c.fillStyle = '#f2e6c8'; c.fillText(p.name, x, y + 21); return { x, y, p }; });
  return hits;
}
export function insideHtml(b, cfg) {
  const T = G.D.venues.types[cfg.destination], staff = venueStaff(b, cfg);
  return { staff, html: `<p class="note">${esc2(T.label)} of <b>${esc2(b.name)}</b>. ${esc2(cfg.greeting || '')}</p><canvas class="venue-room" data-venue="${esc2(b.id)}" role="img" aria-label="Inside ${esc2(b.name)}: ${staff.map(s => s.name + ', ' + s.role).join('; ')}"></canvas>
    <ul class="list venue-staff">${staff.map((p, i) => `<li class="row"><span class="grow"><b>${esc2(p.name)}</b><small>${esc2(p.role)}${p.kin ? ' · ' + esc2(p.kin) : ''}</small></span><button class="ghost" data-vtalk="${i}">Talk</button>${p.action ? `<button data-vact="${i}">${esc2(p.button || 'Visit')}</button>` : ''}</li>`).join('')}</ul>` };
}
const esc2 = s => String(s ?? '').replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
