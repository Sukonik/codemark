// v0.38.15 Estate interiors (DRAFT art). You go in and out through the front door. Each home is a 26 x 17 block at the bottom of the map
// (data/interiors.json, built by tools/build_estate_interiors.py). The room is painted here in the colours and style of the home's exterior
// (js/estates.js ESTATE_STYLE). Features: a bed (sleep or rest), a hearth (a warm-up once a day), a drawer (a few coins, once), notes, and the door.
import * as G from './state.js';
import { UI, dialog, ask, choose, toast, refreshHud, openMenu } from './ui.js';
import { ESTATE_STYLE } from './estates.js';
import { makeWeapon } from './textures.js';
const T = 32;
// floor and wall dressing by exterior style: [floor colour, second floor colour, pattern, wainscot]
const DRESS = {
  tudor: ['#9a7448', '#8a6640', 'planks', 'timber'], chateau: ['#d2bf98', '#c4b08a', 'parquet', 'panel'], fachwerk: ['#a67c4c', '#966e42', 'planks', 'timber'],
  tyrol: ['#b88a54', '#a87c4a', 'planks', 'paint'], villa: ['#c8744a', '#b8683f', 'tiles', 'stripe'], canal: ['#8a6a46', '#7a5c3c', 'planks', 'brick'],
  hacienda: ['#c06a40', '#b05e38', 'tiles', 'tile'], baroque: ['#e0c8a0', '#d2b88e', 'parquet', 'panel'], cycladic: ['#f2efe6', '#e4e0d4', 'stone', 'paint'],
  thatch: ['#8a8478', '#7a746a', 'stone', 'stripe'], gothic: ['#6a4a34', '#5c4030', 'planks', 'brick'], dalmatian: ['#d8cfb4', '#cabfa2', 'stone', 'stripe'],
  azulejo: ['#d8d2c0', '#cac4b0', 'stone', 'tile'], secession: ['#e8d6a0', '#dcc88e', 'parquet', 'panel'], chalet: ['#a87a4a', '#986e40', 'planks', 'timber'],
  maltese: ['#e6d09a', '#d8c28a', 'stone', 'stripe'], flemish: ['#7a5a3a', '#6c4e32', 'planks', 'brick'], cypriot: ['#d8c08a', '#cab07a', 'tiles', 'stripe'],
  kulla: ['#7a7468', '#6c675c', 'stone', 'brick'], kotor: ['#cfbf9a', '#c0b08a', 'tiles', 'stripe'],
};
const shade = (hex, f) => { const n = parseInt(hex.slice(1), 16), c = i => Math.max(0, Math.min(255, Math.round(((n >> i) & 255) * f))); return `rgb(${c(16)},${c(8)},${c(0)})`; };
const R = (c, col, x, y, w, h) => { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
const O = (c, col, x, y, rx, ry) => { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 7); c.fill(); };
const L = (c, col, w, pts) => { c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (const p of pts.slice(1)) c.lineTo(p[0], p[1]); c.stroke(); };
const wallAt = (x, y) => {                                   // the shell, as laid out by the builder
  if (x < 1 || x > 24 || y < 0 || y > 15) return !(y === 16 && (x === 12 || x === 13));
  if (y === 0) return true;
  if (y === 9) return ![4, 5, 12, 13, 20, 21].includes(x);
  if (y >= 1 && y <= 8 && (x === 9 || x === 17)) return !(y === 4 || y === 5);
  return false;
};
function paintFloor(c, th, S) {
  const [f1, f2, pat] = th;
  for (let y = 0; y < 17; y++) for (let x = 0; x < 26; x++) {
    if (wallAt(x, y) || x < 1 || x > 24 || y > 16) continue;
    const px = x * T, py = y * T; R(c, (x + y) % 2 ? f1 : f2, px, py, T, T);
    c.strokeStyle = 'rgba(0,0,0,.14)'; c.lineWidth = 1;
    if (pat === 'planks') { for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(px, py + i * 8 + .5); c.lineTo(px + T, py + i * 8 + .5); c.stroke(); } c.beginPath(); c.moveTo(px + ((y * 7 + x * 3) % 3) * 9 + 8, py); c.lineTo(px + ((y * 7 + x * 3) % 3) * 9 + 8, py + 8); c.stroke(); }
    else if (pat === 'parquet') { for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(px + (x + y) % 2 * 0, py + i * 8); c.lineTo(px + T, py + i * 8); c.stroke(); } if ((x + y) % 2) { c.beginPath(); c.moveTo(px + 16, py); c.lineTo(px + 16, py + T); c.stroke(); } }
    else if (pat === 'tiles') { c.strokeRect(px + .5, py + .5, T - 1, T - 1); R(c, 'rgba(255,255,255,.12)', px + 3, py + 3, 8, 3); }
    else { c.strokeRect(px + .5, py + .5, T - 1, T / 2); c.strokeRect(px + .5 + ((y % 2) ? 16 : 0) - 8, py + T / 2 + .5, T, T / 2 - 1); }
  }
}
function paintWainscot(c, kind, x, y, S) {                    // the face of a wall that looks onto a room
  const px = x * T, py = y * T;
  if (kind === 'timber') { R(c, S.trim, px, py + 10, T, 4); R(c, S.trim, px, py + T - 5, T, 5); for (const dx of [2, 15, 28]) R(c, S.trim, px + dx, py, 3, T); c.strokeStyle = S.trim; c.lineWidth = 2; c.beginPath(); c.moveTo(px + 5, py + 14); c.lineTo(px + 15, py + 5); c.stroke(); }
  else if (kind === 'tile') { for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { R(c, (i + j) % 2 ? S.acc : '#f3f6fb', px + i * 8, py + j * 8, 8, 8); R(c, 'rgba(255,255,255,.4)', px + i * 8 + 2, py + j * 8 + 2, 3, 3); } }
  else if (kind === 'panel') { R(c, S.trim, px, py + T - 12, T, 12); R(c, shade(S.trim, .82), px + 3, py + T - 9, T - 6, 6); R(c, S.trim, px, py + 8, T, 3); }
  else if (kind === 'brick') { for (let j = 0; j < 4; j++) { for (let i = -1; i < 3; i++) R(c, 'rgba(60,20,10,.28)', px + i * 16 + (j % 2 ? 8 : 0), py + j * 8, 14, 7); } R(c, S.trim, px, py + T - 5, T, 5); }
  else if (kind === 'paint') { R(c, S.acc, px, py + T - 10, T, 4); R(c, S.trim, px, py + T - 5, T, 5); for (let i = 0; i < 4; i++) R(c, S.trim, px + 3 + i * 8, py + 6, 2, 8); }
  else { R(c, S.trim, px, py + T - 8, T, 3); R(c, S.acc, px, py + T - 4, T, 4); }
}
function paintWalls(c, th, S) {
  for (let y = 0; y < 17; y++) for (let x = 0; x < 26; x++) {
    if (!wallAt(x, y) && !(x < 1 || x > 24 || y > 15)) continue;
    const px = x * T, py = y * T; R(c, S.wall, px, py, T, T); R(c, 'rgba(0,0,0,.1)', px, py + T - 6, T, 6);
    const floorBelow = y + 1 < 17 && !wallAt(x, y + 1) && x >= 1 && x <= 24, floorAbove = y > 0 && !wallAt(x, y - 1) && x >= 1 && x <= 24 && y <= 16;
    if (floorBelow) paintWainscot(c, th[3], x, y, S);
    if (floorAbove || !floorBelow) { R(c, 'rgba(0,0,0,.35)', px, py + T - 3, T, 3); }
    R(c, 'rgba(255,255,255,.18)', px, py, T, 2);
  }
}
const wood = S => shade(S.trim.length ? '#8a6038' : '#8a6038', 1);
const P = {   // furniture painters: (ctx, x, y, w, h, S) in pixels
  bed(c, x, y, w, h, S) { R(c, '#6a4a2c', x, y, w, h); R(c, '#f4efe4', x + 3, y + 8, w - 6, h - 12); R(c, S.acc, x + 3, y + h * 0.5, w - 6, h * 0.5 - 4); R(c, '#fff', x + 6, y + 10, w - 12, 10); R(c, 'rgba(0,0,0,.18)', x + 3, y + h - 8, w - 6, 4); },
  nightstand(c, x, y, w, h, S) { R(c, '#7a5a38', x + 3, y + 5, w - 6, h - 8); R(c, '#e8c870', x + w / 2 - 3, y + 10, 6, 6); R(c, '#e8d8a0', x + w / 2 - 4, y + 1, 8, 5); },
  wardrobe(c, x, y, w, h, S) { R(c, '#6a4a2c', x, y, w, h); R(c, '#8a6038', x + 3, y + 3, w / 2 - 4, h - 6); R(c, '#8a6038', x + w / 2 + 1, y + 3, w / 2 - 4, h - 6); R(c, S.acc, x + w / 2 - 2, y + 12, 4, 8); },
  rug(c, x, y, w, h, S) { c.globalAlpha = .62; R(c, S.acc, x + 6, y + 6, w - 12, h - 12); R(c, S.trim, x + 11, y + 11, w - 22, h - 22); R(c, S.acc, x + 16, y + 16, w - 32, h - 32); c.globalAlpha = 1; c.strokeStyle = 'rgba(0,0,0,.25)'; c.strokeRect(x + 6.5, y + 6.5, w - 13, h - 13); for (let i = 0; i < (w - 12) / 8; i++) R(c, 'rgba(255,255,255,.35)', x + 8 + i * 8, y + 4, 3, 3); },
  window(c, x, y, w, h, S) { R(c, S.trim, x + 4, y + 4, w - 8, h - 8); R(c, '#bfe0f4', x + 7, y + 7, w - 14, h - 14); R(c, 'rgba(255,255,255,.55)', x + 8, y + 8, 5, h - 16); R(c, S.trim, x + w / 2 - 1, y + 7, 2, h - 14); },
  hearth(c, x, y, w, h, S) { R(c, '#7a7468', x, y, w, h); R(c, '#2a1a12', x + 8, y + 8, w - 16, h - 8); R(c, '#e8742a', x + w / 2 - 10, y + h - 14, 20, 10); R(c, '#f4c04a', x + w / 2 - 5, y + h - 12, 10, 8); R(c, S.trim, x - 2, y, w + 4, 6); },
  sofa(c, x, y, w, h, S) { R(c, shade(S.acc, .7), x, y + 4, w, h - 4); R(c, S.acc, x + 3, y + 8, w - 6, h - 12); R(c, shade(S.acc, .55), x, y + 4, 5, h - 4); R(c, shade(S.acc, .55), x + w - 5, y + 4, 5, h - 4); },
  table(c, x, y, w, h, S) { R(c, 'rgba(0,0,0,.2)', x + 3, y + 5, w - 4, h - 3); R(c, '#8a6038', x, y + 2, w, h - 6); R(c, '#a8784a', x + 2, y + 4, w - 4, h - 10); R(c, '#f4efe2', x + w / 2 - 8, y + h / 2 - 5, 16, 8); R(c, S.acc, x + w / 2 - 3, y + h / 2 - 3, 6, 4); },
  shelf(c, x, y, w, h, S) { R(c, '#6a4a2c', x, y, w, h); for (let j = 0; j < 2; j++) { R(c, '#3a2a1c', x + 2, y + 3 + j * ((h - 6) / 2), w - 4, 2); for (let i = 0; i < (w - 6) / 6; i++) R(c, [S.acc, '#e8d8a0', S.trim, '#7a3a2a'][(i + j) % 4], x + 4 + i * 6, y + 6 + j * ((h - 6) / 2) - 2, 5, (h - 6) / 2 - 6); } },
  plant(c, x, y, w, h, S) { R(c, '#8a5a38', x + 9, y + 18, 14, 11); c.fillStyle = '#3a8a3a'; for (const [dx, dy] of [[16, 10], [10, 14], [22, 14], [16, 4], [12, 8], [20, 8]]) { c.beginPath(); c.arc(x + dx, y + dy, 6, 0, 7); c.fill(); } },
  bench(c, x, y, w, h, S) { R(c, '#6a4a2c', x + 2, y + 12, w - 4, 10); R(c, S.acc, x + 4, y + 8, w - 8, 8); R(c, '#4a3220', x + 4, y + 22, 4, 6); R(c, '#4a3220', x + w - 8, y + 22, 4, 6); },
  portrait(c, x, y, w, h, S) { R(c, '#c8a04a', x + 6, y + 4, w - 12, h - 10); R(c, '#e8d8b8', x + 9, y + 7, w - 18, h - 16); R(c, shade(S.acc, .9), x + w / 2 - 6, y + 10, 12, 12); R(c, '#e8c8a0', x + w / 2 - 3, y + 12, 6, 7); },
  lamp(c, x, y, w, h, S) { R(c, '#4a3220', x + 14, y + 12, 4, 16); R(c, '#f4e0a0', x + 8, y + 4, 16, 10); R(c, 'rgba(255,230,140,.28)', x - 4, y - 4, 40, 36); },
  chest(c, x, y, w, h, S) { R(c, '#6a4a2c', x + 3, y + 8, w - 6, h - 12); R(c, '#8a6038', x + 3, y + 8, w - 6, 8); R(c, '#e8c870', x + w / 2 - 3, y + 14, 6, 6); },
  trunk(c, x, y, w, h, S) { R(c, '#5a3a22', x + 4, y + 6, w - 8, h - 10); R(c, '#c8a050', x + 4, y + 12, w - 8, 3); R(c, '#e8c870', x + w / 2 - 3, y + 13, 6, 6); },
  case(c, x, y, w, h, S) { R(c, S.trim, x, y, w, h); R(c, '#bfe0f4', x + 3, y + 4, w - 6, h - 10); for (let i = 0; i < (w - 8) / 10; i++) R(c, [S.acc, '#e8c870', '#d86a8a'][i % 3], x + 6 + i * 10, y + h - 14, 6, 6); },
  stage(c, x, y, w, h, S) { R(c, '#7a5a38', x, y, w, h); R(c, '#a8784a', x + 2, y + 2, w - 4, h - 6); R(c, 'rgba(0,0,0,.2)', x, y + h - 4, w, 4); for (let i = 0; i < w / 16; i++) R(c, 'rgba(255,255,255,.12)', x + 3 + i * 16, y + 3, 2, h - 8); },
  curtain(c, x, y, w, h, S) { R(c, shade(S.acc, .75), x, y + 2, w, h - 4); for (let i = 0; i < w / 8; i++) R(c, 'rgba(0,0,0,.18)', x + i * 8, y + 2, 2, h - 4); },
  counter(c, x, y, w, h, S) { R(c, '#5a3a22', x, y + 4, w, h - 4); R(c, '#9a6a3a', x, y, w, 10); for (let i = 0; i < w / 40; i++) { R(c, '#f4efe2', x + 10 + i * 40, y - 3, 7, 8); } },
  stool(c, x, y, w, h, S) { R(c, '#4a3220', x + 11, y + 20, 3, 8); R(c, '#4a3220', x + 18, y + 20, 3, 8); R(c, S.acc, x + 8, y + 14, 16, 8); },
  barrel(c, x, y, w, h, S) { R(c, '#7a4a2c', x + 6, y + 6, 20, 22); R(c, '#3a2a1c', x + 6, y + 11, 20, 2); R(c, '#3a2a1c', x + 6, y + 21, 20, 2); },
  mannequin(c, x, y, w, h, S) { R(c, '#4a3220', x + 15, y + 22, 3, 8); R(c, S.acc, x + 9, y + 6, 14, 18); R(c, S.trim, x + 9, y + 6, 14, 3); R(c, '#e8d8b8', x + 13, y + 1, 6, 6); },
  loom(c, x, y, w, h, S) { R(c, '#6a4a2c', x + 2, y + 2, w - 4, h - 4); for (let i = 0; i < (w - 8) / 4; i++) R(c, i % 2 ? S.acc : S.trim, x + 5 + i * 4, y + 6, 2, h - 14); R(c, '#4a3220', x + 2, y + h - 10, w - 4, 6); },
  mirror(c, x, y, w, h, S) { R(c, '#c8a04a', x + 6, y + 3, w - 12, h - 6); R(c, '#cfe4ee', x + 9, y + 6, w - 18, h - 12); R(c, 'rgba(255,255,255,.5)', x + 11, y + 8, 4, h - 16); },
  runway(c, x, y, w, h, S) { R(c, '#c8a878', x + 6, y, w - 12, h); R(c, S.acc, x + 6, y, 4, h); R(c, S.acc, x + w - 10, y, 4, h); },
  mat(c, x, y, w, h, S) { R(c, shade(S.acc, .85), x + 3, y + 3, w - 6, h - 6); R(c, '#f4efe2', x + 8, y + 8, w - 16, 2); R(c, '#f4efe2', x + 8, y + h - 10, w - 16, 2); },
  weights(c, x, y, w, h, S) { for (let i = 0; i < w / 32; i++) { R(c, '#3a3a42', x + 4 + i * 32, y + 16, 24, 5); R(c, '#2a2a30', x + 2 + i * 32, y + 11, 6, 15); R(c, '#2a2a30', x + 24 + i * 32, y + 11, 6, 15); } },
  gong(c, x, y, w, h, S) { R(c, '#5a3a22', x + 3, y + 4, 4, 26); R(c, '#5a3a22', x + 25, y + 4, 4, 26); R(c, '#5a3a22', x + 3, y + 4, 26, 4); c.fillStyle = '#d8a83a'; c.beginPath(); c.arc(x + 16, y + 18, 9, 0, 7); c.fill(); },
  rack(c, x, y, w, h, S) { R(c, '#5a3a22', x + 3, y + 8, w - 6, 4); for (let i = 0; i < (w - 8) / 12; i++) { R(c, '#c8ccd2', x + 6 + i * 12, y + 4, 3, 22); R(c, '#7a4a2c', x + 5 + i * 12, y + 22, 5, 5); } },
  dummy(c, x, y, w, h, S) { R(c, '#6a4a2c', x + 14, y + 8, 4, 22); R(c, '#9a7448', x + 6, y + 8, 20, 6); R(c, '#c8a878', x + 9, y + 1, 14, 10); },
  anvil(c, x, y, w, h, S) { R(c, '#3a3a42', x + 4, y + 10, 24, 8); R(c, '#4a4a52', x + 8, y + 18, 16, 8); R(c, '#5a5a62', x + 2, y + 10, 8, 3); },
  saddle(c, x, y, w, h, S) { R(c, '#6a4a2c', x + 4, y + 8, w - 8, 14); R(c, '#8a5a38', x + 8, y + 5, w - 16, 8); R(c, '#c8a050', x + 4, y + 20, w - 8, 3); },
  armorstand(c, x, y, w, h, S) { R(c, '#5a3a22', x + 15, y + 12, 3, 18); R(c, '#d8a83a', x + 8, y + 4, 16, 16); R(c, '#f4d870', x + 12, y + 8, 8, 8); },
  stove(c, x, y, w, h, S) { R(c, '#4a4a52', x + 2, y + 2, w - 4, h - 4); R(c, '#2a2a30', x + 8, y + 6, 14, 8); c.fillStyle = '#5a8a4a'; c.beginPath(); c.arc(x + 16, y + 10, 5, 0, 7); c.fill(); },
  tub(c, x, y, w, h, S) { R(c, '#8a6038', x + 3, y + 3, w - 6, h - 6); R(c, '#9ad4e0', x + 8, y + 8, w - 16, h - 16); R(c, 'rgba(255,255,255,.4)', x + 12, y + 12, 14, 3); },
  bolts(c, x, y, w, h, S) { for (let i = 0; i < w / 24; i++) { R(c, [S.acc, S.trim, '#d86a8a', '#e8c870'][i % 4], x + 4 + i * 24, y + 8, 18, 18); R(c, 'rgba(0,0,0,.2)', x + 4 + i * 24, y + 20, 18, 5); } },
  piano(c, x, y, w, h, S) { R(c, '#1c1c22', x + 2, y + 2, w - 4, h - 6); R(c, '#f4efe2', x + 6, y + h - 16, w - 12, 8); for (let i = 0; i < (w - 14) / 6; i++) R(c, '#1c1c22', x + 9 + i * 6, y + h - 16, 3, 5); R(c, '#d8a83a', x + w / 2 - 6, y + 6, 12, 4); },
  mic(c, x, y, w, h, S) { R(c, '#5a5a62', x + 15, y + 10, 3, 18); R(c, '#2a2a30', x + 10, y + 26, 13, 4); c.fillStyle = '#d8a83a'; c.beginPath(); c.arc(x + 16, y + 8, 5, 0, 7); c.fill(); },
  drums(c, x, y, w, h, S) { for (let i = 0; i < w / 32; i++) { c.fillStyle = S.acc; c.beginPath(); c.ellipse(x + 16 + i * 32, y + 18, 11, 9, 0, 0, 7); c.fill(); c.fillStyle = '#f4efe2'; c.beginPath(); c.ellipse(x + 16 + i * 32, y + 15, 10, 7, 0, 0, 7); c.fill(); } },
  lute(c, x, y, w, h, S) { c.fillStyle = '#a8703a'; c.beginPath(); c.ellipse(x + 16, y + 20, 9, 8, 0, 0, 7); c.fill(); R(c, '#6a4a2c', x + 14, y + 2, 4, 14); R(c, '#2a1a12', x + 13, y + 17, 6, 5); },
  fountain(c, x, y, w, h, S) { c.fillStyle = '#9a9488'; c.beginPath(); c.ellipse(x + w / 2, y + h / 2, w / 2 - 3, h / 2 - 3, 0, 0, 7); c.fill(); c.fillStyle = '#7ac4de'; c.beginPath(); c.ellipse(x + w / 2, y + h / 2, w / 2 - 9, h / 2 - 9, 0, 0, 7); c.fill(); R(c, '#cfd4d8', x + w / 2 - 3, y + h / 2 - 12, 6, 14); },
  bowl(c, x, y, w, h, S) { c.fillStyle = '#b87a3a'; c.beginPath(); c.ellipse(x + 16, y + 20, 11, 7, 0, 0, 7); c.fill(); c.fillStyle = '#6a3a1a'; c.beginPath(); c.ellipse(x + 16, y + 19, 8, 4, 0, 0, 7); c.fill(); },
  bell(c, x, y, w, h, S) { R(c, '#5a3a22', x + 6, y + 2, w - 12, 5); c.fillStyle = '#d8a83a'; c.beginPath(); c.arc(x + w / 2, y + 18, 9, Math.PI, 0); c.fill(); R(c, '#d8a83a', x + w / 2 - 9, y + 18, 18, 4); },
};
Object.assign(P, {   // v0.38.22 furniture and decorations
  armchair(c, x, y, w, h, S) { R(c, 'rgba(0,0,0,.18)', x + 5, y + 24, 22, 5); R(c, shade(S.acc, .62), x + 5, y + 8, 22, 18); R(c, S.acc, x + 8, y + 12, 16, 12); R(c, shade(S.acc, .5), x + 4, y + 12, 5, 14); R(c, shade(S.acc, .5), x + 23, y + 12, 5, 14); R(c, '#4a3220', x + 7, y + 26, 3, 3); R(c, '#4a3220', x + 22, y + 26, 3, 3); },
  painting(c, x, y, w, h, S) { R(c, '#c8a04a', x + 4, y + 5, 24, 20); R(c, '#e8dcc0', x + 7, y + 8, 18, 14); R(c, '#7ab0d8', x + 7, y + 8, 18, 7); R(c, '#5a8a4a', x + 7, y + 15, 18, 7); O(c, '#f4d870', x + 20, y + 11, 2.6, 2.6); },
  vase(c, x, y, w, h, S) { c.fillStyle = S.acc; c.beginPath(); c.moveTo(x + 11, y + 28); c.quadraticCurveTo(x + 7, y + 18, x + 12, y + 14); c.lineTo(x + 20, y + 14); c.quadraticCurveTo(x + 25, y + 18, x + 21, y + 28); c.fill(); for (const [dx, dy, col] of [[16, 8, '#e86a8a'], [11, 11, '#f0c04a'], [21, 11, '#f4efe4']]) O(c, col, x + dx, y + dy, 3.4, 3.4); R(c, '#3a7a3a', x + 15.4, y + 9, 1.4, 6); },
  statue(c, x, y, w, h, S) { R(c, '#9a9488', x + 8, y + 22, 16, 6); R(c, '#d8d4c8', x + 11, y + 8, 10, 15); O(c, '#e8e4d8', x + 16, y + 6, 4.4, 4.4); R(c, '#c8c4b8', x + 7, y + 12, 5, 3); R(c, '#c8c4b8', x + 20, y + 12, 5, 3); },
  clock(c, x, y, w, h, S) { R(c, '#5a3a22', x + 9, y + 2, 14, 28); R(c, '#7a5230', x + 11, y + 4, 10, 8); O(c, '#f4efe2', x + 16, y + 8, 3.6, 3.6); L(c, '#2a2a30', 0.9, [[x + 16, y + 8], [x + 16, y + 5.6]]); L(c, '#2a2a30', 0.9, [[x + 16, y + 8], [x + 18, y + 9]]); R(c, '#3a2412', x + 12, y + 14, 8, 13); O(c, '#d8a83a', x + 16, y + 22, 2.4, 2.4); },
  banner(c, x, y, w, h, S) { R(c, '#5a3a22', x + 6, y + 3, 20, 2.4); c.fillStyle = S.acc; c.beginPath(); c.moveTo(x + 8, y + 5); c.lineTo(x + 24, y + 5); c.lineTo(x + 24, y + 22); c.lineTo(x + 16, y + 27); c.lineTo(x + 8, y + 22); c.fill(); R(c, S.trim, x + 14, y + 9, 4, 8); R(c, S.trim, x + 11, y + 12, 10, 3); },
  candles(c, x, y, w, h, S) { R(c, '#4a3a22', x + 14, y + 14, 3, 14); R(c, '#4a3a22', x + 9, y + 26, 14, 2.4); for (const dx of [10, 16, 22]) { R(c, '#f4efe2', x + dx - 1, y + 9, 3, 8); O(c, '#ffd36a', x + dx + 0.5, y + 7, 1.8, 2.8); O(c, 'rgba(255,214,106,.28)', x + dx + 0.5, y + 8, 6, 6); } L(c, '#4a3a22', 1.4, [[x + 10, y + 17], [x + 22, y + 17]]); },
  chandelier(c, x, y, w, h, S) { L(c, '#4a3a22', 1, [[x + 16, y], [x + 16, y + 7]]); L(c, '#d8a83a', 2.2, [[x + 5, y + 10], [x + 27, y + 10]]); for (const dx of [6, 12, 20, 26]) { R(c, '#f4efe2', x + dx - 1, y + 5, 2.4, 5); O(c, '#ffd36a', x + dx, y + 4, 1.6, 2.4); } O(c, 'rgba(255,214,106,.22)', x + 16, y + 9, 16, 12); },
  tree(c, x, y, w, h, S) { R(c, '#8a5a38', x + 10, y + 21, 12, 8); R(c, '#5a3a22', x + 14.4, y + 11, 3.4, 11); for (const [dx, dy, r] of [[16, 8, 8], [10, 12, 6], [22, 12, 6]]) O(c, '#3a8a3a', x + dx, y + dy, r, r); },
  flowers(c, x, y, w, h, S) { R(c, '#6a4a2c', x + 4, y + 20, 24, 8); R(c, '#4a3220', x + 4, y + 20, 24, 2); for (let i = 0; i < 6; i++) { R(c, '#3a7a3a', x + 7 + i * 3.4, y + 13, 1.2, 8); O(c, ['#e86a8a', '#f0c04a', '#f4efe2', '#b88aff', '#ff9a5a', '#8ad0ff'][i], x + 7.6 + i * 3.4, y + 12, 2.4, 2.4); } },
});
function drawWeaponAt(scene, c, wid, cx, cy) {                                  // the weapon's own picture, on a small wooden mount
  const w = G.weaponDef(wid); if (!w) return; const key = 'wpn_' + w.id; if (!scene.textures.exists(key)) makeWeapon(scene, w);
  R(c, 'rgba(0,0,0,.25)', cx - 12, cy + 6, 24, 6); R(c, '#5a3a22', cx - 11, cy + 3, 22, 4); R(c, '#7a5230', cx - 11, cy + 3, 22, 1.4); R(c, '#e8c870', cx - 10, cy + 5, 2, 2); R(c, '#e8c870', cx + 8, cy + 5, 2, 2);
  try { const img = scene.textures.get(key).getSourceImage(); c.save(); c.translate(cx, cy - 9); c.rotate(-0.5); c.drawImage(img, -10, -14, 20, 28); c.restore(); } catch (e) { /* the picture is optional */ }
}
function drawPlaque(c, key, cx, cy, S) {
  R(c, 'rgba(0,0,0,.25)', cx - 12, cy - 9, 25, 22); R(c, '#c8a04a', cx - 12, cy - 11, 24, 22); R(c, '#2a1c10', cx - 10, cy - 9, 20, 18); const [k, id] = key.split(':');
  if (k === 'f') { const n = G.npcInfo(id), col = n?.cloak || S.acc; R(c, col, cx - 8, cy - 7, 16, 14); O(c, n?.skin || '#e8c8a0', cx, cy - 2, 4.6, 4.6); c.fillStyle = col; c.beginPath(); c.arc(cx, cy + 9, 7, Math.PI, 0); c.fill(); c.fillStyle = '#fff'; c.font = 'bold 8px sans-serif'; c.textAlign = 'center'; c.fillText((n?.name || '?')[0], cx, cy - 0.4); }
  else if (k === 'b') { R(c, '#5a3a22', cx - 6, cy + 6, 12, 3); R(c, '#d8a83a', cx - 1.4, cy + 1, 2.8, 6); c.fillStyle = '#e8c870'; c.beginPath(); c.moveTo(cx - 7, cy - 7); c.lineTo(cx + 7, cy - 7); c.quadraticCurveTo(cx + 7, cy + 2, cx, cy + 2); c.quadraticCurveTo(cx - 7, cy + 2, cx - 7, cy - 7); c.fill(); L(c, '#e8c870', 1.6, [[cx - 7, cy - 5], [cx - 10, cy - 2], [cx - 6, cy]]); L(c, '#e8c870', 1.6, [[cx + 7, cy - 5], [cx + 10, cy - 2], [cx + 6, cy]]); O(c, '#fff0b8', cx - 2, cy - 4, 1.6, 2.4); }
  else if (k === 'k') { O(c, '#e8c870', cx, cy, 5, 5); O(c, '#fff0b8', cx - 1.4, cy - 1.4, 1.8, 1.8); L(c, '#b88a2a', 1, [[cx - 5, cy + 6], [cx + 5, cy + 6]]); }
  else if (k === 'c') { O(c, '#e8c870', cx, cy, 6.4, 6.4); O(c, '#b88a2a', cx, cy, 4.2, 4.2); c.fillStyle = '#f6e090'; c.beginPath(); for (let i = 0; i < 5; i++) { const a = -1.57 + i * 1.2566; c.lineTo(cx + Math.cos(a) * 3.4, cy + Math.sin(a) * 3.4); c.lineTo(cx + Math.cos(a + 0.628) * 1.4, cy + Math.sin(a + 0.628) * 1.4); } c.fill(); }
  else { c.fillStyle = G.S.crest?.c1 || S.acc; c.beginPath(); c.moveTo(cx - 6, cy - 6); c.lineTo(cx + 6, cy - 6); c.lineTo(cx + 6, cy + 2); c.lineTo(cx, cy + 8); c.lineTo(cx - 6, cy + 2); c.fill(); R(c, G.S.crest?.c2 || S.trim, cx - 1.4, cy - 5, 2.8, 11); }
  c.textAlign = 'start';
}
function paintExtras(scene, c, home, S) {                                      // furniture, weapons and memories, in that order
  const dec = G.S.household?.decor?.[home.id] || {};
  for (const sl of home.slots || []) { const id = dec[sl.id], it = id && G.furnItem(id); if (it) (P[it.paint] || P.chest)(c, sl.x * T, sl.y * T, T, T, it.color ? { ...S, acc: it.color } : S); }
  (G.S.household?.weapons?.[home.id] || []).forEach((wid, i) => { const m = home.mounts[i]; if (wid && m) drawWeaponAt(scene, c, wid, m[0] * T + 16, m[1] * T + 24); });
  (G.S.household?.memories?.[home.id] || []).forEach((key, i) => { const m = home.plaques[i]; if (key && m) drawPlaque(c, key, m[0] * T + 16, m[1] * T + 11, S); });
}
export function paintHome(scene, home) {
  const S = ESTATE_STYLE[home.look], th = DRESS[S.k] || DRESS.tudor, key = homeKey(home); if (scene.textures.exists(key)) return key;
  const ct = scene.textures.createCanvas(key, home.size[0] * T, home.size[1] * T), c = ct.getContext('2d'); c.imageSmoothingEnabled = false;
  R(c, shade(S.wall, .6), 0, 0, home.size[0] * T, home.size[1] * T);
  paintFloor(c, th, S); paintWalls(c, th, S);
  for (const f of home.furniture) (P[f.t] || P.chest)(c, f.x * T, f.y * T, f.w * T, f.h * T, S);
  paintExtras(scene, c, home, S);
  const dx = 12 * T;                                                       // the front door, with a mat, in the bottom wall
  R(c, S.trim, dx - 4, 15 * T, 2 * T + 8, T + 2); R(c, S.acc, dx + 2, 15 * T + 6, 2 * T - 4, T - 6); c.fillStyle = S.acc; c.beginPath(); c.arc(dx + T, 15 * T + 8, T - 2, Math.PI, 0); c.fill(); R(c, 'rgba(0,0,0,.25)', dx + 2, 15 * T + 6, 3, T - 6); R(c, '#e8c870', dx + 2 * T - 10, 16 * T - 6, 4, 4);
  R(c, S.trim, dx - 2, 15 * T + T - 6, 2 * T + 4, 6);
  ct.refresh(); return key;
}
const homeKey = h => `int_${h.id}_${G.S.household?.ver?.[h.id] || 0}`;
export function updateHomeArt(sc) {                                         // the painted room is only on stage while you are inside
  const S = G.S, h = G.homeAt(Math.floor(S.pos.x / T), Math.floor(S.pos.y / T));
  if (sc.homeArt && (!h || sc.homeArt.key !== homeKey(h))) { sc.homeArt.img.destroy(); if (sc.textures.exists(sc.homeArt.key)) sc.textures.remove(sc.homeArt.key); sc.homeArt = null; }
  if (h && !sc.homeArt) { const key = paintHome(sc, h); sc.homeArt = { id: h.id, key, img: sc.add.image(h.origin[0] * T, h.origin[1] * T, key).setOrigin(0).setDepth(2) }; }
}
export function homeTargets(sc) {
  const S = G.S, h = G.homeAt(Math.floor(S.pos.x / T), Math.floor(S.pos.y / T)); if (!h) return [];
  return h.features.map(f => ({ home: h, f, x: (h.origin[0] + f.x) * T + (Number.isInteger(f.x) ? 16 : 0), y: (h.origin[1] + f.y) * T + (Number.isInteger(f.y) ? 16 : 0) }));
}
export function enterHome(sc, h) {
  const S = G.S; S.pos.x = h.enter[0] * T; S.pos.y = h.enter[1] * T; sc.cameras.main.flash(250, 12, 10, 8); sc.trail.length = 0; sc.refollow();
  toast(h.name, 'gold big'); G.logEvent(`Went inside ${h.name}`); G.autosave(); setTimeout(() => playEvent(h), 1400);
  const who = G.residentsOf(h).find(r => r.where === 'in'); if (who) { setTimeout(() => toast(`${who.name.split(' ')[0]}: Welcome home!`, 'good'), 600); }
}
function playEvent(h) {                                                    // v0.38.26: whatever has been waiting for you here
  const p = G.pendingEvent(); if (!p || p.h.id !== h.id || !G.homeAt(Math.floor(G.S.pos.x / T), Math.floor(G.S.pos.y / T))) return;
  const who = p.who ? G.npcInfo(p.who)?.name.split(' ')[0] : 'Someone', say = l => l.replace(/\{r\}/g, who).replace(/\{boss\}/g, G.bossDef?.(p.boss)?.name || 'the great beast'), ask0 = p.e.ask;
  if (ask0) { if (!(G.S.inv[ask0.item] >= ask0.n)) return; return ask(p.e.name, say(ask0.text), () => { G.take(ask0.item, ask0.n); dialog([[p.e.name, say(ask0.yes)]], () => { const r = G.eventFinish(true); toast(r.msg || p.e.name, 'good big'); refreshHud(); }); }, () => dialog([[p.e.name, say(ask0.no)]], () => { G.eventFinish(false); }), 'Yes, happily', 'Not now'); }
  dialog(p.e.lines.map(l => [p.e.name, say(l)]), () => { const r = G.eventFinish(true); toast(`${p.e.name}${r.msg ? ': ' + r.msg : ''}`, 'gold big'); refreshHud(); });
}
export function leaveHome(sc, h) {
  const S = G.S, open = (x, y) => !sc.solid[(y + sc.oy) * sc.cols + x];
  // v0.39.1.1: stand in the middle of a free tile at or below the front door. (The old spot was one tile below the door at the tile's edge: at Rosegold Manor that is inside the workshop wall next door, so nothing could move until a reload.)
  const spot = [[h.out[0], h.out[1] + 1], [h.out[0], h.out[1]], [h.out[0], h.out[1] - 1], [h.out[0] - 1, h.out[1] + 1], [h.out[0] + 1, h.out[1] + 1]].find(([x, y]) => open(x, y)) || [h.out[0], h.out[1] + 1];
  S.pos.x = spot[0] * T + 16; S.pos.y = spot[1] * T + 16; sc.cameras.main.flash(250, 240, 230, 200); sc.trail.length = 0; sc.refollow(); sc.nudgePlayerOut?.(); G.autosave();
}
export function homeDoor(sc, h, extra) {                                    // the front door, seen from the street
  const opts = [{ id: 'in', label: 'Enter Home' }, { id: 'sleep', label: 'Sleep until morning' }, { id: 'rest', label: 'Rest an hour' }, ...(extra ? [{ id: 'menu', label: extra.label }] : []), { id: 'x', label: 'Not now' }];
  choose(h.name, `The front door of ${h.name}.`, opts, id => { if (id === 'in') enterHome(sc, h); else if (id === 'sleep') UI.handlers.onSleep(true); else if (id === 'rest') UI.handlers.onSleep(false); else if (id === 'menu') extra.run(); });
}
export function useHomeFeature(sc, t) {
  const { home: h, f } = t, S = G.S;
  if (f.kind === 'door') return leaveHome(sc, h);
  if (f.kind === 'culture') { const a = G.cultureDef(h), why = G.cultureWhy(h); if (!a) return; if (why) return dialog([[f.label, why]]); return dialog([[f.label, a.intro]], () => { const r = G.cultureDo(h); if (!r.ok) return toast(r.msg, ''); dialog([[f.label, a.result]], () => { toast(r.msg, 'gold big'); refreshHud(); }); }); }
  if (f.kind === 'bed') return choose(h.name, 'A made bed with clean sheets.', [{ id: 'sleep', label: 'Sleep until morning' }, { id: 'rest', label: 'Rest an hour' }, { id: 'x', label: 'Not now' }], id => { if (id === 'sleep') UI.handlers.onSleep(true); else if (id === 'rest') UI.handlers.onSleep(false); });
  if (f.kind === 'hearth') { const w = S.estates.warmed ||= {}; if (w[h.id] === S.time.day) return dialog([['Hearth', 'The fire is low and warm. You have already warmed up here today.']]); w[h.id] = S.time.day; S.hp = S.maxHp; toast('You warm up by the fire. Fully healed.', 'good big'); refreshHud(); return; }
  if (f.kind === 'loot') { const k = 'homeLoot_' + h.id; if (S.flags[k]) return dialog([['Drawer', 'Empty now, apart from a dried flower.']]); S.flags[k] = true; const g = 20 + (h.id.length * 7) % 41; S.gold += g; toast(`A few coins in the drawer: +${g} gold`, 'gold big'); refreshHud(); return; }
  dialog((f.lines || ['Nothing here.']).map(l => [f.label, l]));
}
