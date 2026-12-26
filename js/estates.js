// v0.38.14 Country estates (DRAFT art): one painter per European country home style, drawn in code like every other building.
// Each look is 'c_<country>'. The roof colour comes from the building (b.roof); walls and trim live in STYLE below.
// Used by the 16 Golden Society estates and the 4 inheritable family homes (see data/estates.json).
const R = (c, col, x, y, w, h) => { c.fillStyle = col; c.fillRect(x, y, w, h); };
const P = (c, col, pts) => { c.fillStyle = col; c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (const p of pts.slice(1)) c.lineTo(p[0], p[1]); c.closePath(); c.fill(); };
const shade = (c, x, y, w, h) => R(c, 'rgba(0,0,0,.14)', x, y, w, h);
const win = (c, x, y, w, h, o = {}) => {                       // a window, optionally arched, shuttered or with a flower box
  R(c, o.frame || '#f4efe2', x - 2, y - 2, w + 4, h + 4); R(c, o.glass || '#35465a', x, y, w, h);
  if (o.arch) { c.fillStyle = o.frame || '#f4efe2'; c.beginPath(); c.arc(x + w / 2, y, w / 2 + 2, Math.PI, 0); c.fill(); c.fillStyle = o.glass || '#35465a'; c.beginPath(); c.arc(x + w / 2, y, w / 2, Math.PI, 0); c.fill(); }
  R(c, 'rgba(255,255,255,.25)', x + 1, y + 1, 2, h - 2);
  if (o.shut) { R(c, o.shut, x - 7, y - 1, 5, h + 2); R(c, o.shut, x + w + 2, y - 1, 5, h + 2); }
  if (o.box) { R(c, '#6a4a2c', x - 2, y + h + 2, w + 4, 4); for (let i = 0; i < w; i += 5) R(c, o.box, x + i, y + h - 1, 4, 4); }
};
const door = (c, dx, y, col, big, arch) => {
  const dw = big ? 24 : 18, dh = big ? 34 : 28; R(c, col, dx - dw / 2 + 4, y - dh, dw, dh);
  if (arch) { c.fillStyle = col; c.beginPath(); c.arc(dx + 4, y - dh, dw / 2, Math.PI, 0); c.fill(); }
  R(c, 'rgba(0,0,0,.22)', dx - dw / 2 + 4, y - dh, 3, dh); R(c, '#e8c870', dx + dw / 2 - 2, y - dh / 2, 3, 3);
};
const row = (n, w, margin) => Array.from({ length: n }, (_, i) => margin + (w - 2 * margin) * (i + 0.5) / n);   // evenly spaced centres
const ground = (c, ox, top, w, h, col) => R(c, col || 'rgba(60,50,30,.18)', ox + 2, top + h - 6, w - 4, 6);
const keep = (xs, dx, gap = 16) => xs.filter(x => Math.abs(x - dx) > gap);   // windows never sit on the door

// the looks: wall, trim, accent and a painter name
export const ESTATE_STYLE = {
  c_uk:         { wall: '#efe4c8', trim: '#3a2a1c', acc: '#2f6a3a', k: 'tudor', name: 'England: Tudor timber' },
  c_france:     { wall: '#eadfc4', trim: '#f4efe2', acc: '#5f86b8', k: 'chateau', name: 'France: shuttered chateau' },
  c_germany:    { wall: '#f1ead8', trim: '#4a2f1c', acc: '#b8403a', k: 'fachwerk', name: 'Germany: half-timbered' },
  c_austria:    { wall: '#f3eee0', trim: '#7a4a28', acc: '#c24a3a', k: 'tyrol', name: 'Austria: Tyrolean balconies' },
  c_italy:      { wall: '#e2b46a', trim: '#f4e6c2', acc: '#4a6a3a', k: 'villa', name: 'Italy: terracotta villa' },
  c_netherlands:{ wall: '#a8503c', trim: '#f4efe2', acc: '#2f4a6a', k: 'canal', name: 'Netherlands: stepped canal house' },
  c_spain:      { wall: '#f6f0e4', trim: '#c8602a', acc: '#2a5a8a', k: 'hacienda', name: 'Spain: white hacienda' },
  c_czech:      { wall: '#e8b8c0', trim: '#f6efe0', acc: '#6a8aa8', k: 'baroque', name: 'Czechia: pastel baroque' },
  c_greece:     { wall: '#fbfaf4', trim: '#2a6ab8', acc: '#2a6ab8', k: 'cycladic', name: 'Greece: whitewashed dome' },
  c_ireland:    { wall: '#f4f0e2', trim: '#2f7a4a', acc: '#2f7a4a', k: 'thatch', name: 'Ireland: thatched farmhouse' },
  c_poland:     { wall: '#9a4a38', trim: '#e8dcc4', acc: '#3a4a58', k: 'gothic', name: 'Poland: brick gothic' },
  c_croatia:    { wall: '#e8dcc0', trim: '#c9b890', acc: '#3a7a5a', k: 'dalmatian', name: 'Croatia: Dalmatian stone' },
  c_portugal:   { wall: '#f4f2ea', trim: '#2a58a8', acc: '#2a58a8', k: 'azulejo', name: 'Portugal: azulejo palace' },
  c_hungary:    { wall: '#f1e2b8', trim: '#b88a2a', acc: '#2a8a78', k: 'secession', name: 'Hungary: secession gold' },
  c_switzerland:{ wall: '#7a4a2c', trim: '#f0e6d0', acc: '#c8402a', k: 'chalet', name: 'Switzerland: alpine chalet' },
  c_malta:      { wall: '#e6c888', trim: '#d8b070', acc: '#2a8ab8', k: 'maltese', name: 'Malta: limestone balconies' },
  c_belgium:    { wall: '#b8603a', trim: '#e8c860', acc: '#4a4a5a', k: 'flemish', name: 'Belgium: guild gables' },
  c_cyprus:     { wall: '#e8d4a0', trim: '#a8703a', acc: '#3a7a8a', k: 'cypriot', name: 'Cyprus: stone courtyard house' },
  c_tw_courtyard:{ wall: '#c0553a', trim: '#f4e6c2', acc: '#2f6a5a', k: 'villa', name: 'Platinum: red brick courtyard' },        // v0.46.7 Kingdom 9
  c_tw_jade:    { wall: '#e8e4d0', trim: '#2f8a6a', acc: '#2f8a6a', k: 'chateau', name: 'Platinum: jade garden house' },
  c_tw_tea:     { wall: '#d8c8a0', trim: '#4a3220', acc: '#6a8a4a', k: 'tyrol', name: 'Platinum: highland tea house' },
  c_tw_coast:   { wall: '#f4f0e0', trim: '#3a8ab8', acc: '#e0a040', k: 'villa', name: 'Platinum: coastal resort' },
  c_tw_modern:  { wall: '#e8e8ee', trim: '#2a2a34', acc: '#c8a040', k: 'chateau', name: 'Platinum: glass and marble' },
  c_albania:    { wall: '#f2eee2', trim: '#8a8478', acc: '#5a5a62', k: 'kulla', name: 'Albania: stone tower house' },
  c_montenegro: { wall: '#e0d2b2', trim: '#8a7a5a', acc: '#a8503a', k: 'kotor', name: 'Montenegro: Kotor townhouse' },
};

const PAINT = {
  tudor(c, S, b, w, h, ox, top, dx) {                           // cream walls, dark timber, steep gables and brick chimneys
    const wy = top + h * 0.34; R(c, S.wall, ox + 2, wy, w - 4, h - h * 0.34); R(c, S.trim, ox + 2, wy, w - 4, 4); R(c, S.trim, ox + 2, top + h * 0.66, w - 4, 4);
    for (let x = ox + 6; x < ox + w - 4; x += 28) R(c, S.trim, x, wy, 3, h * 0.66);
    for (const x of [ox + w * 0.24, ox + w * 0.76]) P(c, b.roof, [[x - 34, wy + 2], [x, top - 4], [x + 34, wy + 2]]);
    P(c, b.roof, [[ox - 4, wy + 4], [ox + 12, top + 10], [ox + w - 12, top + 10], [ox + w + 4, wy + 4]]);
    for (const x of [ox + w * 0.12, ox + w * 0.88]) { R(c, '#8a4a3a', x - 5, top - 6, 10, 22); R(c, '#5a2a1e', x - 6, top - 8, 12, 3); }
    for (const x of keep(row(5, w, 12).map(v => ox + v), dx)) { win(c, x - 5, top + h * 0.44, 10, 12, { frame: S.trim, box: '#d8506a' }); win(c, x - 5, top + h * 0.74, 10, 10, { frame: S.trim }); }
  },
  chateau(c, S, b, w, h, ox, top, dx) {                         // pale stone, tall blue mansard with dormers, blue shutters
    const wy = top + h * 0.3; R(c, S.wall, ox + 2, wy, w - 4, h - h * 0.3); shade(c, ox + w - 14, wy, 12, h - h * 0.3);
    P(c, b.roof, [[ox - 4, wy + 4], [ox + 14, top + 2], [ox + w - 14, top + 2], [ox + w + 4, wy + 4]]);
    c.strokeStyle = 'rgba(20,30,50,.3)'; c.lineWidth = 1; for (let y = top + 8; y < wy; y += 5) { c.beginPath(); c.moveTo(ox + 4, y); c.lineTo(ox + w - 4, y); c.stroke(); }
    for (const x of row(3, w, 30).map(v => ox + v)) { P(c, S.trim, [[x - 9, wy + 2], [x, top + 6], [x + 9, wy + 2]]); win(c, x - 4, wy - 12, 8, 12, { frame: S.trim }); }
    R(c, S.trim, ox + 2, wy + 3, w - 4, 3);
    for (const x of keep(row(5, w, 12).map(v => ox + v), dx)) { win(c, x - 5, top + h * 0.5, 10, 18, { arch: true, shut: S.acc, frame: S.trim }); }
    for (const x of [ox + w * 0.15, ox + w * 0.85]) { R(c, S.trim, x - 12, top + h * 0.72, 24, 3); win(c, x - 5, top + h * 0.78, 10, 14, { shut: S.acc, frame: S.trim }); }
  },
  fachwerk(c, S, b, w, h, ox, top, dx) {                        // a grid of dark timber, a high red roof, flower boxes
    const wy = top + h * 0.38; R(c, S.wall, ox + 2, wy, w - 4, h - h * 0.38);
    c.strokeStyle = S.trim; c.lineWidth = 3; for (let x = ox + 6; x < ox + w; x += 26) { c.beginPath(); c.moveTo(x, wy); c.lineTo(x, top + h); c.stroke(); }
    for (const y of [wy + 2, top + h * 0.68, top + h - 2]) { c.beginPath(); c.moveTo(ox + 2, y); c.lineTo(ox + w - 2, y); c.stroke(); }
    for (let x = ox + 6; x < ox + w - 26; x += 52) { c.lineWidth = 2; c.beginPath(); c.moveTo(x, wy + 2); c.lineTo(x + 26, top + h * 0.68); c.moveTo(x + 26, wy + 2); c.lineTo(x, top + h * 0.68); c.stroke(); }
    P(c, b.roof, [[ox - 6, wy + 4], [ox + w * 0.3, top], [ox + w * 0.7, top], [ox + w + 6, wy + 4]]);
    P(c, '#8a2e2a', [[ox + w * 0.42, wy + 2], [ox + w / 2, top - 8], [ox + w * 0.58, wy + 2]]);
    for (const x of keep(row(5, w, 14).map(v => ox + v), dx)) win(c, x - 5, top + h * 0.5, 10, 12, { frame: S.trim, box: '#e0507a' });
    for (const x of keep(row(4, w, 20).map(v => ox + v), dx, 20)) win(c, x - 5, top + h * 0.76, 10, 10, { frame: S.trim });
  },
  tyrol(c, S, b, w, h, ox, top, dx) {                           // white base, wooden upper storey with balconies under a wide low roof
    const wy = top + h * 0.36; R(c, S.wall, ox + 2, top + h * 0.62, w - 4, h * 0.38); R(c, '#9a6a3a', ox + 2, wy + 6, w - 4, h * 0.26);
    for (let x = ox + 6; x < ox + w - 4; x += 8) R(c, 'rgba(60,30,10,.25)', x, wy + 6, 1, h * 0.26);
    P(c, b.roof, [[ox - 10, wy + 12], [ox + w * 0.18, top + 4], [ox + w * 0.82, top + 4], [ox + w + 10, wy + 12]]);
    R(c, 'rgba(0,0,0,.2)', ox - 6, wy + 12, w + 12, 4);
    R(c, S.trim, ox + 8, top + h * 0.6, w - 16, 4);
    for (let x = ox + 10; x < ox + w - 10; x += 6) R(c, S.trim, x, top + h * 0.5, 2, h * 0.1);
    for (const x of row(5, w, 14).map(v => ox + v)) { win(c, x - 5, wy + 14, 10, 14, { shut: S.acc, frame: '#f4efe2' }); }
    for (const x of keep(row(4, w, 18).map(v => ox + v), dx, 18)) win(c, x - 5, top + h * 0.72, 10, 12, { shut: S.acc, frame: '#f4efe2', box: '#e04a5a' });
    for (const x of [ox + 8, ox + w - 12]) { R(c, '#8a5a30', x, wy + 12, 4, h * 0.5); }
  },
  villa(c, S, b, w, h, ox, top, dx) {                           // ochre walls, a low terracotta hip roof, an arched loggia and cypresses
    const wy = top + h * 0.3; R(c, S.wall, ox + 4, wy + 6, w - 8, h - h * 0.3 - 6); shade(c, ox + w - 16, wy + 6, 12, h - h * 0.3);
    P(c, b.roof, [[ox - 6, wy + 10], [ox + w * 0.16, top + 4], [ox + w * 0.84, top + 4], [ox + w + 6, wy + 10]]);
    c.strokeStyle = 'rgba(80,30,10,.3)'; c.lineWidth = 1; for (let x = ox + 14; x < ox + w - 14; x += 8) { c.beginPath(); c.moveTo(x, top + 6); c.lineTo(x - 3, wy + 8); c.stroke(); }
    R(c, S.trim, ox + w * 0.3, top + h * 0.46, w * 0.4, h * 0.4); for (const x of row(4, w * 0.4, 6).map(v => ox + w * 0.3 + v)) { c.fillStyle = '#4a2a1a'; c.beginPath(); c.arc(x, top + h * 0.62, 10, Math.PI, 0); c.fillRect(x - 10, top + h * 0.62, 20, h * 0.2); c.fill(); }
    for (const x of [ox + 8, ox + w - 12]) { c.fillStyle = S.acc; c.beginPath(); c.ellipse(x + 2, top + h * 0.55, 5, 24, 0, 0, 7); c.fill(); }
    for (const x of [ox + w * 0.14, ox + w * 0.86]) win(c, x - 5, top + h * 0.5, 10, 16, { arch: true, shut: S.acc, frame: S.trim });
  },
  canal(c, S, b, w, h, ox, top, dx) {                           // tall brick, a stepped gable, big white-framed windows
    const gx = ox + w * 0.22, gw = w * 0.56; R(c, S.wall, ox + 2, top + h * 0.3, w - 4, h * 0.7);
    for (let y = top + h * 0.3; y < top + h; y += 7) { c.fillStyle = 'rgba(40,10,5,.22)'; c.fillRect(ox + 2, y, w - 4, 1); }
    const steps = 5, sh = (h * 0.3) / steps; for (let i = 0; i < steps; i++) { const inset = (i + 1) * (gw * 0.4 / steps); R(c, S.wall, gx + inset, top + h * 0.3 - (i + 1) * sh, gw - 2 * inset, sh + 1); R(c, S.trim, gx + inset - 2, top + h * 0.3 - (i + 1) * sh, 2, sh + 1); R(c, S.trim, gx + gw - inset, top + h * 0.3 - (i + 1) * sh, 2, sh + 1); }
    P(c, b.roof, [[ox - 4, top + h * 0.3], [ox + 10, top + h * 0.22], [gx, top + h * 0.22], [gx, top + h * 0.3]]); P(c, b.roof, [[gx + gw, top + h * 0.3], [gx + gw, top + h * 0.22], [ox + w - 10, top + h * 0.22], [ox + w + 4, top + h * 0.3]]);
    for (const x of row(4, w, 20).map(v => ox + v)) { for (const y of [0.42, 0.62]) if (!(y === 0.62 && Math.abs(x - dx) < 18)) win(c, x - 6, top + h * y, 12, 20, { frame: S.trim }); }
    R(c, S.trim, ox + w / 2 - 3, top + h * 0.1, 6, 10); R(c, '#d8b030', ox + w / 2 - 2, top + h * 0.04, 4, 8);
  },
  hacienda(c, S, b, w, h, ox, top, dx) {                        // whitewash, a red barrel-tile roof, a bell gable and deep arches
    const wy = top + h * 0.36; R(c, S.wall, ox + 2, wy, w - 4, h - h * 0.36); shade(c, ox + w - 14, wy, 12, h - h * 0.36);
    R(c, b.roof, ox - 4, wy - 8, w + 8, 14); for (let x = ox - 2; x < ox + w + 2; x += 5) R(c, 'rgba(90,30,10,.35)', x, wy - 8, 1, 14);
    P(c, S.wall, [[ox + w / 2 - 20, wy - 8], [ox + w / 2 - 20, top + 6], [ox + w / 2, top - 6], [ox + w / 2 + 20, top + 6], [ox + w / 2 + 20, wy - 8]]); R(c, '#3a2a1c', ox + w / 2 - 6, top + 8, 12, 14); c.fillStyle = '#d8b030'; c.beginPath(); c.arc(ox + w / 2, top + 22, 4, 0, 7); c.fill();
    for (const x of row(5, w, 14).map(v => ox + v)) { if (Math.abs(x - dx) > 18) { c.fillStyle = '#2a3a58'; c.beginPath(); c.arc(x, top + h * 0.6, 8, Math.PI, 0); c.fillRect(x - 8, top + h * 0.6, 16, 22); c.fill(); R(c, S.trim, x - 10, top + h * 0.6 + 22, 20, 3); } }
    for (const x of [ox + 10, ox + w - 16]) { R(c, '#6a8a3a', x, top + h - 18, 8, 14); c.fillStyle = '#d8506a'; c.beginPath(); c.arc(x + 4, top + h - 20, 5, 0, 7); c.fill(); }
  },
  baroque(c, S, b, w, h, ox, top, dx) {                         // a pastel palace: central pediment, mansard wings, rows of tall windows
    const wy = top + h * 0.32; R(c, S.wall, ox + 2, wy, w - 4, h - h * 0.32); R(c, S.trim, ox + 2, wy, w - 4, 4);
    P(c, b.roof, [[ox - 4, wy + 2], [ox + 12, top + 8], [ox + w * 0.3, top + 8], [ox + w * 0.3, wy + 2]]); P(c, b.roof, [[ox + w * 0.7, wy + 2], [ox + w * 0.7, top + 8], [ox + w - 12, top + 8], [ox + w + 4, wy + 2]]);
    R(c, S.wall, ox + w * 0.3, top + 14, w * 0.4, wy - top - 12); P(c, S.trim, [[ox + w * 0.28, top + 20], [ox + w / 2, top - 6], [ox + w * 0.72, top + 20]]);
    c.fillStyle = S.acc; c.beginPath(); c.arc(ox + w / 2, top + 22, 7, 0, 7); c.fill(); R(c, S.trim, ox + w * 0.3, wy - 2, w * 0.4, 4);
    for (const y of [0.42, 0.64]) for (const x of row(7, w, 12).map(v => ox + v)) if (!(y > 0.6 && Math.abs(x - dx) < 18)) win(c, x - 4, top + h * y, 8, 15, { arch: y < 0.5, frame: S.trim });
    for (const x of [ox + w * 0.3, ox + w * 0.7]) R(c, S.trim, x - 3, wy, 6, h * 0.68);
  },
  cycladic(c, S, b, w, h, ox, top, dx) {                        // white cubes, blue domes, a bougainvillea splash
    const wy = top + h * 0.34; R(c, S.wall, ox + 2, wy, w * 0.62, h - h * 0.34); R(c, S.wall, ox + w * 0.5, top + h * 0.5, w * 0.48, h * 0.5); shade(c, ox + w * 0.6 - 4, wy, 6, h * 0.66);
    c.fillStyle = S.acc; c.beginPath(); c.arc(ox + w * 0.3, wy, w * 0.2, Math.PI, 0); c.fill(); R(c, S.wall, ox + w * 0.3 - 3, wy - w * 0.2 - 8, 6, 10); R(c, S.acc, ox + w * 0.3 - 1, wy - w * 0.2 - 12, 2, 6); R(c, S.acc, ox + w * 0.3 - 3, wy - w * 0.2 - 10, 6, 2);
    c.fillStyle = b.roof; c.beginPath(); c.arc(ox + w * 0.76, top + h * 0.5, w * 0.12, Math.PI, 0); c.fill();
    for (const x of [ox + w * 0.14, ox + w * 0.46]) win(c, x - 5, top + h * 0.5, 10, 16, { arch: true, frame: S.wall, glass: S.acc });
    for (const x of [ox + w * 0.64, ox + w * 0.9]) win(c, x - 5, top + h * 0.66, 10, 14, { frame: S.wall, glass: S.acc });
    c.fillStyle = '#d8408a'; for (let i = 0; i < 16; i++) { c.beginPath(); c.arc(ox + w * 0.58 + (i % 5) * 4, top + h * 0.5 + Math.floor(i / 5) * 5, 3.5, 0, 7); c.fill(); }
    R(c, S.acc, ox + w * 0.5, top + h * 0.5 - 2, w * 0.48, 3);
  },
  thatch(c, S, b, w, h, ox, top, dx) {                          // low white walls, a deep golden thatch, a green half-door
    const wy = top + h * 0.4; R(c, S.wall, ox + 4, wy + 4, w - 8, h - h * 0.4 - 4); shade(c, ox + w - 16, wy + 4, 12, h - h * 0.4);
    P(c, b.roof, [[ox - 8, wy + 12], [ox + 8, top + 6], [ox + w - 8, top + 6], [ox + w + 8, wy + 12]]); c.strokeStyle = 'rgba(70,50,10,.35)'; c.lineWidth = 1; for (let y = top + 10; y < wy + 8; y += 4) { c.beginPath(); c.moveTo(ox + 4, y); c.lineTo(ox + w - 4, y + 2); c.stroke(); }
    for (const x of [ox + 18, ox + w - 22]) { R(c, '#9a9488', x, top - 2, 10, 20); R(c, '#6a645a', x - 1, top - 4, 12, 3); }
    for (const x of [ox + w * 0.2, ox + w * 0.8]) { win(c, x - 7, top + h * 0.6, 14, 14, { frame: S.trim, box: '#d8506a' }); }
    for (const dxp of [dx - 30, dx + 30]) if (dxp > ox + 14 && dxp < ox + w - 14) win(c, dxp - 5, top + h * 0.62, 10, 12, { frame: S.trim });
    c.fillStyle = S.acc; for (let i = 0; i < 6; i++) { c.beginPath(); c.arc(ox + 6 + i * 6, top + h - 4, 4, 0, 7); c.fill(); }
  },
  gothic(c, S, b, w, h, ox, top, dx) {                          // red brick, stepped gables, tall pointed windows, a copper spire
    const wy = top + h * 0.3; R(c, S.wall, ox + 2, wy, w - 4, h - h * 0.3);
    for (let y = wy; y < top + h; y += 6) R(c, 'rgba(30,5,5,.2)', ox + 2, y, w - 4, 1);
    P(c, b.roof, [[ox - 4, wy + 2], [ox + w * 0.14, top + 10], [ox + w * 0.86, top + 10], [ox + w + 4, wy + 2]]);
    for (const x of [ox + w * 0.18, ox + w * 0.5, ox + w * 0.82]) { for (let i = 0; i < 4; i++) { const inset = i * 5; R(c, S.wall, x - 18 + inset, top + 12 - i * 5 + 8, 36 - 2 * inset, 6); R(c, S.trim, x - 18 + inset, top + 12 - i * 5 + 8, 36 - 2 * inset, 1); } }
    R(c, S.acc, ox + w / 2 - 3, top - 12, 6, 12); P(c, '#4a9a8a', [[ox + w / 2 - 6, top - 12], [ox + w / 2, top - 30], [ox + w / 2 + 6, top - 12]]);
    for (const x of keep(row(6, w, 14).map(v => ox + v), dx, 18)) { c.fillStyle = S.trim; c.beginPath(); c.moveTo(x - 6, top + h * 0.7); c.lineTo(x - 6, top + h * 0.5); c.lineTo(x, top + h * 0.4); c.lineTo(x + 6, top + h * 0.5); c.lineTo(x + 6, top + h * 0.7); c.fill(); R(c, S.acc, x - 4, top + h * 0.52, 8, h * 0.16); }
  },
  dalmatian(c, S, b, w, h, ox, top, dx) {                       // pale stone, orange tile, green shutters, a little bell tower
    const wy = top + h * 0.36; R(c, S.wall, ox + 2, wy, w * 0.78, h - h * 0.36); R(c, S.wall, ox + w * 0.74, top + h * 0.12, w * 0.2, h * 0.88);
    for (let y = wy; y < top + h; y += 8) { c.fillStyle = 'rgba(90,70,40,.18)'; c.fillRect(ox + 2, y, w * 0.78, 1); }
    P(c, b.roof, [[ox - 6, wy + 4], [ox + w * 0.12, top + h * 0.1], [ox + w * 0.68, top + h * 0.1], [ox + w * 0.82, wy + 4]]);
    P(c, b.roof, [[ox + w * 0.72, top + h * 0.14], [ox + w * 0.84, top - 6], [ox + w * 0.96, top + h * 0.14]]);
    c.fillStyle = '#3a2a1c'; c.beginPath(); c.arc(ox + w * 0.84, top + h * 0.3, 7, Math.PI, 0); c.fillRect(ox + w * 0.84 - 7, top + h * 0.3, 14, 12); c.fill();
    for (const x of keep(row(5, w * 0.78, 12).map(v => ox + v), dx)) win(c, x - 5, top + h * 0.5, 10, 18, { arch: true, shut: S.acc, frame: S.trim, box: '#d8506a' });
    for (const x of keep(row(3, w * 0.78, 24).map(v => ox + v), dx, 20)) win(c, x - 5, top + h * 0.76, 10, 12, { shut: S.acc, frame: S.trim });
  },
  azulejo(c, S, b, w, h, ox, top, dx) {                         // a tiled facade of blue and white, an arched gallery, a tile roof
    const wy = top + h * 0.34; R(c, S.wall, ox + 2, wy, w - 4, h - h * 0.34);
    for (let y = wy + 3; y < top + h - 3; y += 8) for (let x = ox + 5 + ((y - wy) % 16 ? 4 : 0); x < ox + w - 8; x += 8) { R(c, S.acc, x, y, 5, 5); R(c, '#cfe0f4', x + 1, y + 1, 3, 3); }
    P(c, b.roof, [[ox - 6, wy + 4], [ox + w * 0.1, top + 4], [ox + w * 0.9, top + 4], [ox + w + 6, wy + 4]]); R(c, '#f6f2e6', ox - 4, wy + 1, w + 8, 5);
    R(c, '#f6f2e6', ox + w / 2 - 22, top + 6, 44, 20); c.fillStyle = S.acc; c.beginPath(); c.arc(ox + w / 2, top + 6, 22, Math.PI, 0); c.fill(); c.fillStyle = '#f6f2e6'; c.beginPath(); c.arc(ox + w / 2, top + 6, 17, Math.PI, 0); c.fill();
    for (const x of keep(row(5, w, 14).map(v => ox + v), dx, 18)) win(c, x - 5, top + h * 0.5, 10, 20, { arch: true, frame: '#f6f2e6' });
    for (const x of keep(row(5, w, 14).map(v => ox + v), dx, 18)) R(c, '#c89a3a', x - 8, top + h * 0.5 + 20, 16, 2);
  },
  secession(c, S, b, w, h, ox, top, dx) {                       // cream and gold, a green glazed roof, a round turret
    const wy = top + h * 0.34; R(c, S.wall, ox + 2, wy, w - 4, h - h * 0.34); R(c, S.trim, ox + 2, wy + 2, w - 4, 3);
    P(c, b.roof, [[ox - 4, wy + 4], [ox + w * 0.1, top + 8], [ox + w * 0.9, top + 8], [ox + w + 4, wy + 4]]);
    c.strokeStyle = S.acc; c.lineWidth = 1; for (let x = ox + 10; x < ox + w - 6; x += 10) { c.beginPath(); c.moveTo(x, top + 12); c.lineTo(x - 2, wy); c.stroke(); }
    R(c, S.wall, ox + w * 0.78, top + h * 0.2, w * 0.16, h * 0.8); c.fillStyle = b.roof; c.beginPath(); c.moveTo(ox + w * 0.76, top + h * 0.2); c.quadraticCurveTo(ox + w * 0.86, top - 14, ox + w * 0.96, top + h * 0.2); c.fill(); R(c, S.trim, ox + w * 0.86 - 1, top - 16, 2, 8);
    c.strokeStyle = S.trim; c.lineWidth = 2; c.beginPath(); c.moveTo(ox + 8, top + h * 0.45); for (let x = 0; x <= w - 16; x += 12) c.quadraticCurveTo(ox + 8 + x + 6, top + h * 0.38, ox + 8 + x + 12, top + h * 0.45); c.stroke();
    for (const x of keep(row(5, w * 0.76, 14).map(v => ox + v), dx, 18)) win(c, x - 5, top + h * 0.52, 10, 18, { arch: true, frame: S.trim, glass: '#3a6a6a' });
  },
  chalet(c, S, b, w, h, ox, top, dx) {                          // dark timber, a very wide low roof, carved balconies, shutters with hearts
    const wy = top + h * 0.34; R(c, S.wall, ox + 2, wy + 6, w - 4, h - h * 0.34 - 6); for (let y = wy + 8; y < top + h; y += 5) R(c, 'rgba(0,0,0,.2)', ox + 2, y, w - 4, 1);
    R(c, '#e8dcc4', ox + 2, top + h * 0.7, w - 4, h * 0.3); R(c, '#5a3a22', ox + 2, top + h * 0.7, w - 4, 3);
    P(c, b.roof, [[ox - 14, wy + 14], [ox + w * 0.2, top + 2], [ox + w * 0.8, top + 2], [ox + w + 14, wy + 14]]); R(c, 'rgba(0,0,0,.22)', ox - 10, wy + 14, w + 20, 4);
    for (const x of row(4, w, 20).map(v => ox + v)) { win(c, x - 5, wy + 16, 10, 12, { shut: S.acc, frame: S.trim }); R(c, '#c8402a', x - 9, wy + 18, 3, 3); }
    R(c, '#a8723a', ox + 8, top + h * 0.5, w - 16, 5); for (let x = ox + 10; x < ox + w - 10; x += 6) R(c, '#a8723a', x, top + h * 0.5 + 5, 2, 10);
    for (const x of keep(row(4, w, 20).map(v => ox + v), dx, 20)) win(c, x - 5, top + h * 0.76, 10, 12, { shut: S.acc, frame: S.trim, box: '#e04a5a' });
  },
  maltese(c, S, b, w, h, ox, top, dx) {                         // honey limestone, flat roof and parapet, closed wooden balconies
    const wy = top + h * 0.3; R(c, S.wall, ox + 2, wy, w - 4, h - h * 0.3); for (let y = wy; y < top + h; y += 9) { R(c, 'rgba(120,90,40,.25)', ox + 2, y, w - 4, 1); }
    R(c, S.trim, ox, wy - 6, w, 10); for (let x = ox + 4; x < ox + w - 6; x += 12) R(c, S.wall, x, wy - 14, 8, 10);
    R(c, b.roof, ox + w * 0.4, top + 6, w * 0.2, wy - top - 4); c.fillStyle = b.roof; c.beginPath(); c.arc(ox + w / 2, top + 6, w * 0.1, Math.PI, 0); c.fill(); R(c, S.trim, ox + w / 2 - 1, top - w * 0.1 - 6, 2, 8);
    for (const x of [ox + w * 0.22, ox + w * 0.78]) { R(c, S.acc, x - 14, top + h * 0.42, 28, 26); R(c, '#1c5a7a', x - 14, top + h * 0.42, 28, 3); for (let i = 0; i < 4; i++) R(c, 'rgba(255,255,255,.35)', x - 11 + i * 7, top + h * 0.42 + 6, 5, 16); R(c, S.trim, x - 16, top + h * 0.42 + 26, 32, 4); }
    for (const x of keep(row(5, w, 14).map(v => ox + v), dx, 18)) if (Math.abs(x - (ox + w * 0.22)) > 20 && Math.abs(x - (ox + w * 0.78)) > 20) win(c, x - 4, top + h * 0.5, 8, 16, { arch: true, frame: S.trim, shut: S.acc });
  },
  flemish(c, S, b, w, h, ox, top, dx) {                         // brick with sandstone bands and a gilded guild gable
    const wy = top + h * 0.3; R(c, S.wall, ox + 2, wy, w - 4, h - h * 0.3); for (let y = wy + 10; y < top + h; y += 22) R(c, S.trim, ox + 2, y, w - 4, 3);
    P(c, b.roof, [[ox - 4, wy + 2], [ox + w * 0.14, top + 10], [ox + w * 0.86, top + 10], [ox + w + 4, wy + 2]]);
    const gx = ox + w * 0.35, gw = w * 0.3; R(c, S.wall, gx, top + 4, gw, wy - top); c.fillStyle = S.wall; c.beginPath(); c.moveTo(gx, top + 14); c.quadraticCurveTo(gx - 6, top + 8, gx + 4, top + 2); c.quadraticCurveTo(gx + gw / 2, top - 14, gx + gw - 4, top + 2); c.quadraticCurveTo(gx + gw + 6, top + 8, gx + gw, top + 14); c.fill(); R(c, S.trim, gx + gw / 2 - 1, top - 12, 2, 12);
    c.fillStyle = S.trim; c.beginPath(); c.arc(gx + gw / 2, top + 16, 5, 0, 7); c.fill();
    for (const x of keep(row(5, w, 14).map(v => ox + v), dx, 18)) { win(c, x - 5, top + h * 0.42, 10, 14, { frame: S.trim }); win(c, x - 5, top + h * 0.68, 10, 14, { frame: S.trim }); }
  },
  cypriot(c, S, b, w, h, ox, top, dx) {                         // flat-roofed stone with a cool arcade and a courtyard wall
    const wy = top + h * 0.32; R(c, S.wall, ox + 2, wy, w - 4, h - h * 0.32); for (let y = wy + 6; y < top + h; y += 8) R(c, 'rgba(90,60,20,.18)', ox + 2, y, w - 4, 1);
    R(c, S.trim, ox, wy - 6, w, 8); R(c, b.roof, ox + 8, wy - 12, w * 0.28, 8); R(c, b.roof, ox + w * 0.62, wy - 12, w * 0.3, 8);
    R(c, '#5a3a22', ox + 8, wy + 8, w - 16, 4); for (let x = ox + 12; x < ox + w - 12; x += 8) R(c, '#5a3a22', x, wy + 12, 2, 10);
    for (const x of row(4, w * 0.8, 8).map(v => ox + w * 0.1 + v)) { c.fillStyle = '#4a3220'; c.beginPath(); c.arc(x, top + h * 0.62, 11, Math.PI, 0); c.fillRect(x - 11, top + h * 0.62, 22, 24); c.fill(); }
    for (const x of keep([ox + 12, ox + w - 12], dx)) { R(c, S.acc, x - 6, top + h * 0.45, 12, 16); }
    c.fillStyle = '#3a7a3a'; for (const x of [ox + 6, ox + w - 10]) { c.beginPath(); c.ellipse(x + 2, top + h * 0.82, 7, 10, 0, 0, 7); c.fill(); }
  },
  kulla(c, S, b, w, h, ox, top, dx) {                           // a tall whitewashed stone tower house on a heavy base, slate roof, tiny windows
    const tx = ox + w * 0.16, tw = w * 0.68; R(c, '#7a7468', tx, top + h * 0.7, tw, h * 0.3); for (let x = tx + 6; x < tx + tw - 10; x += 12) R(c, 'rgba(0,0,0,.25)', x, top + h * 0.72, 1, h * 0.28);
    R(c, S.wall, tx + 4, top + h * 0.22, tw - 8, h * 0.5); shade(c, tx + tw - 18, top + h * 0.22, 12, h * 0.5); R(c, S.trim, tx, top + h * 0.5, tw, 6);
    P(c, b.roof, [[tx - 8, top + h * 0.26], [tx + 14, top + 2], [tx + tw - 14, top + 2], [tx + tw + 8, top + h * 0.26]]);
    for (const x of row(4, tw, 8).map(v => tx + v)) { R(c, '#1e222a', x - 2, top + h * 0.34, 4, 11); }
    R(c, '#7a5a3a', tx - 6, top + h * 0.5, tw + 12, 5); for (const x of row(4, tw, 8).map(v => tx + v)) { R(c, '#1e222a', x - 2, top + h * 0.58, 5, 9); R(c, S.trim, x - 4, top + h * 0.56, 9, 2); }
    for (const x of [ox + 6, ox + w - 14]) { R(c, '#8a8478', x, top + h * 0.6, 8, h * 0.4); R(c, b.roof, x - 2, top + h * 0.58, 12, 4); }
  },
  kotor(c, S, b, w, h, ox, top, dx) {                           // stone townhouse, terracotta hip roof, tall louvred shutters, a stone loggia
    const wy = top + h * 0.34; R(c, S.wall, ox + 2, wy, w - 4, h - h * 0.34); for (let y = wy + 4; y < top + h; y += 9) R(c, 'rgba(70,55,30,.2)', ox + 2, y, w - 4, 1);
    P(c, b.roof, [[ox - 6, wy + 6], [ox + w * 0.14, top + 6], [ox + w * 0.86, top + 6], [ox + w + 6, wy + 6]]); c.strokeStyle = 'rgba(70,20,10,.3)'; c.lineWidth = 1; for (let x = ox + 12; x < ox + w - 12; x += 7) { c.beginPath(); c.moveTo(x, top + 8); c.lineTo(x - 2, wy + 4); c.stroke(); }
    R(c, S.trim, ox + w * 0.42, top - 6, w * 0.16, 16); P(c, b.roof, [[ox + w * 0.4, top - 6], [ox + w / 2, top - 18], [ox + w * 0.6, top - 6]]);
    for (const x of keep(row(5, w, 14).map(v => ox + v), dx, 18)) { win(c, x - 4, top + h * 0.48, 8, 20, { arch: true, frame: S.trim, shut: S.acc }); for (let y = top + h * 0.5; y < top + h * 0.48 + 20; y += 4) R(c, 'rgba(0,0,0,.2)', x - 11, y, 5, 1); }
    R(c, S.trim, ox + 8, top + h * 0.8, w - 16, 3);
  },
};

export const ESTATE_LOOKS = {};
for (const [k, S] of Object.entries(ESTATE_STYLE)) {
  ESTATE_LOOKS[k] = (ctx, b, w, h, ox, top, T, dx) => {
    ctx.save(); PAINT[S.k](ctx, S, b, w, h, ox, top, dx);
    const bot = top + h; door(ctx, dx, bot, S.k === 'tudor' || S.k === 'gothic' ? '#3a2412' : S.acc === S.wall ? '#3a2a1c' : S.acc, b.w >= 7, ['villa', 'azulejo', 'secession', 'baroque', 'chateau', 'kotor', 'hacienda', 'cypriot'].includes(S.k));
    ground(ctx, ox, top, w, h); ctx.restore();
  };
}
