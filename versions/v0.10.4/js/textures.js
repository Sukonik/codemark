// All art is drawn in code for now, so the prototype needs no asset files.
// Swap any of these for real sprites later by loading an image under the same key.

function rng(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }

function canvas(scene, key, w, h, draw) {
  if (scene.textures.exists(key)) scene.textures.remove(key);
  const t = scene.textures.createCanvas(key, w, h);
  const ctx = t.getContext();
  draw(ctx, w, h);
  t.refresh();
  return t;
}
function ellipse(ctx, x, y, rx, ry, fill) { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); ctx.fillStyle = fill; ctx.fill(); }
function circle(ctx, x, y, r, fill) { ellipse(ctx, x, y, r, r, fill); }

export const TILE_INDEX = { '.': 0, ',': 1, ':': 2, 'P': 3, '~': 4, '=': 5, 's': 6, 'H': 7, 'n': 8, 'T': 0, 'R': 1, 'W': 6 };
export const SOLID = new Set(['~', 'T', 'R', 'H']);

export function makeTileset(scene) {
  const T = 32;
  canvas(scene, 'tiles', T * 9, T, (ctx) => {
    const r = rng(11);
    const speckle = (ox, base, dots, n) => {
      ctx.fillStyle = base; ctx.fillRect(ox, 0, T, T);
      for (let i = 0; i < n; i++) { ctx.fillStyle = dots[i % dots.length]; ctx.fillRect(ox + r() * T, r() * T, 2, 2 + (r() * 3 | 0)); }
    };
    speckle(0, '#5d8f3e', ['#6fa24a', '#507e35', '#78ad52'], 26);           // grass
    speckle(T, '#4d7d36', ['#5b8d40', '#426e2e', '#3c6529'], 30);           // dark grass
    speckle(T * 2, '#b08d5a', ['#c09c66', '#9c7a4a', '#a7845a'], 22);       // road
    // plaza stones
    ctx.fillStyle = '#8d8a80'; ctx.fillRect(T * 3, 0, T, T);
    ctx.fillStyle = '#a19e93';
    [[1, 1, 14, 9], [17, 1, 14, 9], [1, 12, 9, 9], [12, 12, 19, 9], [1, 23, 17, 8], [20, 23, 11, 8]]
      .forEach(([x, y, w, h]) => ctx.fillRect(T * 3 + x, y, w, h));
    // water
    const g = ctx.createLinearGradient(0, 0, 0, T); g.addColorStop(0, '#2f6f9a'); g.addColorStop(1, '#255a80');
    ctx.fillStyle = g; ctx.fillRect(T * 4, 0, T, T);
    ctx.strokeStyle = '#6fb0d6'; ctx.lineWidth = 1.5;
    [[4, 9], [16, 20], [6, 27]].forEach(([x, y]) => { ctx.beginPath(); ctx.moveTo(T * 4 + x, y); ctx.quadraticCurveTo(T * 4 + x + 5, y - 3, T * 4 + x + 10, y); ctx.stroke(); });
    // bridge
    ctx.fillStyle = '#7b5532'; ctx.fillRect(T * 5, 0, T, T);
    ctx.fillStyle = '#8f6740'; for (let i = 0; i < 4; i++) ctx.fillRect(T * 5 + i * 8 + 1, 0, 6, T);
    ctx.fillStyle = '#4e3520'; ctx.fillRect(T * 5, 0, T, 2); ctx.fillRect(T * 5, T - 2, T, 2);
    // tilled soil
    ctx.fillStyle = '#6b4c2e'; ctx.fillRect(T * 6, 0, T, T);
    ctx.fillStyle = '#5a3f25'; for (let y = 3; y < T; y += 8) ctx.fillRect(T * 6, y, T, 3);
    // hill cliff (Cairn): grey rock with ledges, solid and not minable
    speckle(T * 7, '#6f6c66', ['#7d7a73', '#5f5c57', '#86837b'], 34);
    ctx.fillStyle = 'rgba(0,0,0,.18)'; [[0, 9, 22, 3], [8, 20, 24, 3]].forEach(([x, y, w, h]) => ctx.fillRect(T * 7 + x, y, w, h));
    ctx.fillStyle = 'rgba(255,255,255,.08)'; ctx.fillRect(T * 7, 3, 18, 2); ctx.fillRect(T * 7 + 10, 14, 20, 2);
    speckle(T * 8, '#d9c89a', ['#e6d8ae', '#c9b684', '#efe3bf'], 24);                                   // sand (v0.10 islands)
  });
}

export function makeProps(scene) {
  for (const [key, board, edge] of [['sign', '#d9d4c4', '#b03a2e'], ['sign_own', '#e8c15a', '#7a5a1c']]) canvas(scene, key, 34, 44, (ctx) => {
    ellipse(ctx, 17, 40, 9, 3, 'rgba(0,0,0,.25)');
    ctx.fillStyle = '#5a3b22'; ctx.fillRect(15, 18, 4, 22);
    ctx.fillStyle = edge; ctx.fillRect(3, 5, 28, 16);
    ctx.fillStyle = board; ctx.fillRect(5, 7, 24, 12);
    ctx.fillStyle = edge; ctx.fillRect(8, 10, 18, 2); ctx.fillRect(8, 14, 12, 2);
  });
  canvas(scene, 'tree', 44, 56, (ctx) => {
    ellipse(ctx, 22, 50, 15, 5, 'rgba(0,0,0,.28)');
    ctx.fillStyle = '#5a3b22'; ctx.fillRect(18, 30, 8, 20);
    circle(ctx, 14, 26, 12, '#2f5e2a'); circle(ctx, 30, 26, 12, '#2f5e2a'); circle(ctx, 22, 15, 14, '#376b30');
    circle(ctx, 18, 12, 7, '#4f8a3c'); circle(ctx, 27, 21, 5, '#4a8338');
  });
  canvas(scene, 'stump', 32, 32, (ctx) => {
    ellipse(ctx, 16, 24, 10, 4, 'rgba(0,0,0,.25)');
    ctx.fillStyle = '#5a3b22'; ctx.fillRect(10, 14, 12, 10); ellipse(ctx, 16, 14, 6, 3, '#b08a5c');
  });
  canvas(scene, 'rock', 34, 32, (ctx) => {
    ellipse(ctx, 17, 27, 14, 4, 'rgba(0,0,0,.28)');
    ctx.fillStyle = '#6e6b66'; ctx.beginPath(); ctx.moveTo(4, 26); ctx.lineTo(8, 10); ctx.lineTo(18, 4); ctx.lineTo(29, 10); ctx.lineTo(31, 26); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#8d8a84'; ctx.beginPath(); ctx.moveTo(8, 10); ctx.lineTo(18, 4); ctx.lineTo(22, 14); ctx.lineTo(10, 18); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#d0843f'; [[12, 20], [22, 18], [19, 24], [25, 12]].forEach(([x, y]) => ctx.fillRect(x, y, 3, 3));
  });
  canvas(scene, 'rubble', 32, 32, (ctx) => {
    [[10, 22, 5], [20, 24, 4], [16, 19, 3]].forEach(([x, y, r]) => circle(ctx, x, y, r, '#6e6b66'));
  });
  canvas(scene, 'wheat', 32, 32, (ctx) => {
    for (let i = 0; i < 6; i++) {
      const x = 4 + i * 5;
      ctx.strokeStyle = '#a7862f'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(x, 30); ctx.lineTo(x + 1, 10); ctx.stroke();
      ellipse(ctx, x + 1, 9, 2.4, 6, i % 2 ? '#e2bf55' : '#d4ab3c');
    }
  });
  canvas(scene, 'stubble', 32, 32, (ctx) => {
    ctx.fillStyle = '#a7862f'; for (let i = 0; i < 6; i++) ctx.fillRect(4 + i * 5, 24, 1.5, 6);
  });
  for (const [key, body] of [['slime', '#58b04c'], ['slime_orange', '#f08a2c']]) canvas(scene, key, 30, 26, (ctx) => {
    ellipse(ctx, 15, 23, 11, 3, 'rgba(0,0,0,.3)');
    ctx.fillStyle = body; ctx.beginPath(); ctx.moveTo(3, 22); ctx.quadraticCurveTo(2, 4, 15, 4); ctx.quadraticCurveTo(28, 4, 27, 22); ctx.closePath(); ctx.fill();
    ellipse(ctx, 10, 10, 4, 3, 'rgba(255,255,255,.45)');
    circle(ctx, 11, 14, 2.4, '#14240f'); circle(ctx, 19, 14, 2.4, '#14240f');
  });
  canvas(scene, 'lamp', 12, 34, (ctx) => {
    ctx.fillStyle = '#2a2520'; ctx.fillRect(5, 8, 2, 26);
    ctx.fillStyle = '#f3c76a'; ctx.fillRect(2, 2, 8, 8); ctx.strokeStyle = '#2a2520'; ctx.strokeRect(2, 2, 8, 8);
  });
  canvas(scene, 'shrine', 68, 80, (ctx) => {
    ellipse(ctx, 34, 74, 30, 6, 'rgba(0,0,0,.3)');
    ctx.fillStyle = '#5f6266'; ctx.fillRect(4, 62, 60, 12);
    ctx.fillStyle = '#7b7f84'; ctx.fillRect(10, 14, 14, 50); ctx.fillRect(44, 14, 14, 50); ctx.fillRect(6, 6, 56, 12);
    ctx.fillStyle = '#93979c'; ctx.fillRect(6, 6, 56, 3); ctx.fillRect(10, 14, 3, 50); ctx.fillRect(44, 14, 3, 50);
    ctx.strokeStyle = '#3a3d41'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(34, 42, 9, 0, Math.PI * 2); ctx.stroke();
  });
  canvas(scene, 'light', 256, 256, (ctx) => {
    const g = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
    g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.55, 'rgba(255,255,255,.75)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, 256, 256);
  });
  canvas(scene, 'glow', 64, 64, (ctx) => {
    const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, 'rgba(255,248,214,1)'); g.addColorStop(.25, 'rgba(255,226,140,.8)'); g.addColorStop(1, 'rgba(255,200,90,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, 64, 64);
  });
  canvas(scene, 'spark', 8, 8, (ctx) => { circle(ctx, 4, 4, 3, '#fff'); });
}

export function makePerson(scene, key, { cloak, trim = '#e8c15a', skin = '#d9a77c', hair = '#2b1d14', stache = false }) {
  canvas(scene, key, 26, 36, (ctx) => {
    ellipse(ctx, 13, 33, 9, 3, 'rgba(0,0,0,.3)');
    ctx.fillStyle = '#2b2622'; ctx.fillRect(8, 24, 4, 9); ctx.fillRect(14, 24, 4, 9);       // legs
    ctx.fillStyle = cloak; ctx.beginPath(); ctx.moveTo(4, 28); ctx.lineTo(7, 13); ctx.lineTo(19, 13); ctx.lineTo(22, 28); ctx.closePath(); ctx.fill();
    ctx.fillStyle = trim; ctx.fillRect(7, 17, 12, 2); ctx.fillRect(12, 19, 2, 8);           // trim + clasp line
    circle(ctx, 13, 9, 6, skin);
    ctx.fillStyle = hair; ctx.beginPath(); ctx.arc(13, 8, 6.4, Math.PI, 0); ctx.fill(); ctx.fillRect(7, 7, 2, 4);
    ctx.fillStyle = '#1b1410'; ctx.fillRect(10, 9, 1.6, 1.6); ctx.fillRect(14.6, 9, 1.6, 1.6);
    if (stache) { ctx.fillStyle = '#2b1d14'; ctx.fillRect(9, 12, 8, 2); ctx.fillRect(8, 13, 2, 2); ctx.fillRect(16, 13, 2, 2); }
  });
}

// Weapon sprites: small, drawn in code, one per weapon family (see data/weapons.json). The same drawing feeds the
// Phaser texture (leaders, ground drops) and the DOM icons (HUD, wheel, menus), so each shape exists once.
function drawWeapon(ctx, w) {
  const col = w.color || '#ccc', wood = '#7a5a34';
  const line = (x1, y1, x2, y2, c, lw) => { ctx.strokeStyle = c; ctx.lineWidth = lw; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); };
  const t = w.type.toLowerCase();
  if (t === 'fists') { circle(ctx, 7, 16, 5, col); circle(ctx, 14, 12, 5, col); }
  else if (t === 'dual blades') { line(6, 25, 6, 5, col, 2); line(14, 25, 14, 5, col, 2); line(3, 21, 9, 21, wood, 2); line(11, 21, 17, 21, wood, 2); }
  else if (t === 'bow') { ctx.strokeStyle = wood; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(4, 14, 11, -1.2, 1.2); ctx.stroke(); line(10, 4, 10, 24, '#ddd', 1); }
  else if (t === 'slingshot') { line(10, 26, 10, 14, wood, 3); line(10, 14, 4, 4, wood, 2); line(10, 14, 16, 4, wood, 2); line(4, 4, 16, 4, '#d9c9a0', 1); circle(ctx, 10, 5, 2.5, col); }
  else if (t === 'throwing axe') { line(10, 26, 10, 12, wood, 2); ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(10, 4); ctx.lineTo(17, 8); ctx.lineTo(10, 14); ctx.lineTo(5, 9); ctx.fill(); }
  else if (t === 'axe') { line(10, 26, 10, 4, wood, 3); ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(10, 4); ctx.lineTo(18, 7); ctx.lineTo(18, 14); ctx.lineTo(10, 12); ctx.fill(); }
  else if (t === 'hammer') { line(10, 26, 10, 6, wood, 3); ctx.fillStyle = col; ctx.fillRect(4, 2, 12, 7); }
  else if (t === 'staff' || t === 'wand') { line(10, 26, 10, 6, wood, t === 'wand' ? 2 : 3); circle(ctx, 10, 5, t === 'wand' ? 3 : 4, col); }
  else if (t === 'spear' || t === 'trident') { line(10, 27, 10, 4, wood, 2); ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(10, 0); ctx.lineTo(13, 8); ctx.lineTo(7, 8); ctx.fill(); if (t === 'trident') { line(5, 3, 5, 9, col, 2); line(15, 3, 15, 9, col, 2); line(5, 9, 15, 9, col, 2); } }
  else if (t === 'shield') { ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(3, 5); ctx.lineTo(17, 5); ctx.lineTo(17, 15); ctx.lineTo(10, 25); ctx.lineTo(3, 15); ctx.fill(); line(10, 6, 10, 22, '#e8c15a', 2); }
  else if (t === 'dagger') { line(10, 24, 10, 10, col, 3); line(6, 24, 14, 24, wood, 2); }
  else { line(10, 25, 10, 3, col, 3); line(5, 20, 15, 20, wood, 3); }          // sword, greatsword
}
export function makeWeapon(scene, w) { canvas(scene, 'wpn_' + w.id, 20, 28, ctx => drawWeapon(ctx, w)); }
// DOM icon for the HUD, the wheel and the menus. Drawn once per family and kept as a small data URL.
const iconCache = new Map();
export function weaponIconURL(w) {
  const key = w.family || w.id; if (iconCache.has(key)) return iconCache.get(key);
  let url = '';
  try { const c = document.createElement('canvas'); c.width = 20; c.height = 28; drawWeapon(c.getContext('2d'), w); url = c.toDataURL(); } catch { /* no canvas: the icon stays blank */ }
  iconCache.set(key, url); return url;
}

// A treasure chest (closed and open), the troll's cave mouth and the troll. All drawn once, on first use.
export function makeChest(scene) {
  const draw = open => ctx => {
    ellipse(ctx, 14, 25, 12, 3, 'rgba(0,0,0,.3)');
    ctx.fillStyle = '#6b4424'; ctx.fillRect(3, 12, 22, 12);
    ctx.fillStyle = '#8a5a30'; ctx.fillRect(3, open ? 4 : 8, 22, open ? 5 : 6);
    ctx.fillStyle = '#e8c15a'; ctx.fillRect(3, 14, 22, 2); ctx.fillRect(12, 13, 4, 5);
    if (open) { ctx.fillStyle = '#1b1410'; ctx.fillRect(5, 10, 18, 3); }
  };
  canvas(scene, 'chest', 28, 28, draw(false)); canvas(scene, 'chest_open', 28, 28, draw(true));
}
export function makeBuzz(scene) {   // a buzzstone: black and yellow
  canvas(scene, 'buzz', 14, 14, ctx => { ctx.fillStyle = '#16120a'; ctx.beginPath(); ctx.moveTo(7, 0); ctx.lineTo(13, 7); ctx.lineTo(7, 13); ctx.lineTo(1, 7); ctx.fill(); ctx.fillStyle = '#e8c01a'; ctx.beginPath(); ctx.moveTo(7, 3); ctx.lineTo(10, 7); ctx.lineTo(7, 10); ctx.lineTo(4, 7); ctx.fill(); });
}
export function makeCave(scene) {
  canvas(scene, 'cave', 64, 64, ctx => {
    ctx.fillStyle = '#4a4a52'; ctx.beginPath(); ctx.moveTo(0, 64); ctx.lineTo(4, 22); ctx.quadraticCurveTo(32, -8, 60, 22); ctx.lineTo(64, 64); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#15110f'; ctx.beginPath(); ctx.moveTo(14, 64); ctx.lineTo(16, 34); ctx.quadraticCurveTo(32, 14, 48, 34); ctx.lineTo(50, 64); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#5d5d66'; for (const [x, y] of [[8, 30], [52, 28], [22, 14], [42, 14]]) circle(ctx, x, y, 4, '#5d5d66');
  });
}
export function makeTroll(scene) {
  canvas(scene, 'troll', 44, 56, ctx => {
    ellipse(ctx, 22, 53, 17, 4, 'rgba(0,0,0,.35)');
    ctx.fillStyle = '#3d3a2e'; ctx.fillRect(11, 38, 8, 14); ctx.fillRect(25, 38, 8, 14);               // legs
    ctx.fillStyle = '#5f7a4e'; ctx.beginPath(); ctx.moveTo(5, 42); ctx.lineTo(8, 16); ctx.lineTo(36, 16); ctx.lineTo(39, 42); ctx.closePath(); ctx.fill();   // body
    ctx.fillStyle = '#4a6240'; ctx.fillRect(2, 20, 7, 20); ctx.fillRect(35, 20, 7, 20);                 // arms
    ctx.fillStyle = '#6b4a2e'; ctx.fillRect(10, 30, 24, 6);                                             // belt
    circle(ctx, 22, 11, 9, '#6b8a58');                                                                  // head
    ctx.fillStyle = '#e8e0c8'; ctx.fillRect(15, 17, 3, 5); ctx.fillRect(26, 17, 3, 5);                  // tusks
    ctx.fillStyle = '#ffcf4a'; ctx.fillRect(16, 9, 3, 3); ctx.fillRect(25, 9, 3, 3);                    // eyes
  });
}

export function makeBuilding(scene, b) {
  const T = 32, w = b.w * T, h = b.h * T, roofH = Math.round(h * 0.58);
  canvas(scene, 'bld_' + b.id, w + 8, h + 20, (ctx) => {
    const ox = 4, top = 16;
    ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.fillRect(ox + 6, top + h - 4, w, 10);
    // walls
    ctx.fillStyle = '#d8c7a4'; ctx.fillRect(ox, top + roofH - 8, w, h - roofH + 8);
    ctx.fillStyle = '#6a4a2c';
    for (let x = 0; x <= w; x += T) ctx.fillRect(ox + Math.min(x, w - 4), top + roofH - 8, 4, h - roofH + 8);
    ctx.fillRect(ox, top + h - 4, w, 4);
    // windows
    ctx.fillStyle = '#3b3a36';
    for (let x = T / 2; x < w; x += T) if (Math.abs(x - ((b.door[0] - b.x) * T + T / 2)) > 10) ctx.fillRect(ox + x - 6, top + roofH + 6, 12, 10);
    // roof
    ctx.fillStyle = b.roof; ctx.beginPath(); ctx.moveTo(ox - 4, top + roofH); ctx.lineTo(ox + 10, top - 12); ctx.lineTo(ox + w - 10, top - 12); ctx.lineTo(ox + w + 4, top + roofH); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.12)'; for (let y = top - 6; y < top + roofH; y += 8) ctx.fillRect(ox, y, w, 2);
    ctx.fillStyle = 'rgba(0,0,0,.2)'; ctx.fillRect(ox - 4, top + roofH - 4, w + 8, 4);
    // door
    const dx = ox + (b.door[0] - b.x) * T + 8;
    ctx.fillStyle = '#4a3020'; ctx.fillRect(dx, top + h - 22, 16, 22);
    ctx.fillStyle = '#e8c15a'; ctx.fillRect(dx + 11, top + h - 12, 2, 2);
  });
}

// Camp props for Wayfarers' Rest: a campfire and tents (colour per tent).
export function makeCamp(scene, tents) {
  canvas(scene, 'campfire', 40, 36, (ctx) => {
    ellipse(ctx, 20, 30, 15, 5, 'rgba(0,0,0,.3)');
    ctx.fillStyle = '#6a4a2c'; ctx.fillRect(8, 24, 24, 4); ctx.fillRect(12, 20, 4, 8); ctx.fillRect(24, 20, 4, 8);
    ctx.fillStyle = '#e8923a'; ctx.beginPath(); ctx.moveTo(20, 4); ctx.lineTo(29, 24); ctx.lineTo(11, 24); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffd36a'; ctx.beginPath(); ctx.moveTo(20, 11); ctx.lineTo(25, 24); ctx.lineTo(15, 24); ctx.closePath(); ctx.fill();
  });
  tents.forEach((t, i) => canvas(scene, 'tent_' + i, t.w * 32, t.h * 32 + 14, (ctx) => {
    const w = t.w * 32, h = t.h * 32;
    ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.fillRect(4, h - 2, w, 10);
    ctx.fillStyle = t.color; ctx.beginPath(); ctx.moveTo(w / 2, 2); ctx.lineTo(w, h); ctx.lineTo(0, h); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,.28)'; ctx.beginPath(); ctx.moveTo(w / 2, 2); ctx.lineTo(w / 2 + 8, h); ctx.lineTo(w / 2 - 8, h); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.25)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(w / 2, 2); ctx.lineTo(0, h); ctx.moveTo(w / 2, 2); ctx.lineTo(w, h); ctx.stroke();
  }));
}

// ---- v0.10 sea art: boats, the four sea monsters, the purple treasure box and the sunken ship. Swap for real sprites under the same keys. ----
export function makeSea(scene) {
  canvas(scene, 'foamy', 30, 26, ctx => {                                          // a white slime, same shape as the green one
    ellipse(ctx, 15, 23, 11, 3, 'rgba(0,0,0,.25)');
    ctx.fillStyle = '#eaf4f7'; ctx.beginPath(); ctx.moveTo(3, 22); ctx.quadraticCurveTo(2, 4, 15, 4); ctx.quadraticCurveTo(28, 4, 27, 22); ctx.closePath(); ctx.fill();
    for (const [x, y, r] of [[8, 5, 3], [15, 3, 3.5], [22, 5, 3]]) circle(ctx, x, y, r, '#ffffff');                // foam crest
    ellipse(ctx, 10, 10, 4, 3, 'rgba(255,255,255,.8)');
    circle(ctx, 11, 14, 2.4, '#1c2c33'); circle(ctx, 19, 14, 2.4, '#1c2c33');
  });
  canvas(scene, 'serpent', 64, 52, ctx => {
    ellipse(ctx, 32, 48, 26, 4, 'rgba(0,0,0,.3)');
    ctx.strokeStyle = '#2f6a5a'; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(6, 44); ctx.bezierCurveTo(16, 20, 26, 50, 34, 30); ctx.bezierCurveTo(40, 14, 50, 30, 52, 16); ctx.stroke();
    ctx.strokeStyle = '#4a9a80'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(6, 42); ctx.bezierCurveTo(16, 18, 26, 48, 34, 28); ctx.stroke();
    circle(ctx, 54, 13, 8, '#2f6a5a'); ctx.fillStyle = '#ffcf4a'; ctx.fillRect(55, 9, 3, 3); ctx.fillStyle = '#d9402a'; ctx.fillRect(58, 16, 6, 2);
    ctx.fillStyle = '#3e8a74'; for (const x of [18, 30, 44]) { ctx.beginPath(); ctx.moveTo(x, 24); ctx.lineTo(x + 4, 14); ctx.lineTo(x + 8, 24); ctx.fill(); }
  });
  canvas(scene, 'mermaid', 30, 40, ctx => {
    ellipse(ctx, 15, 37, 10, 3, 'rgba(0,0,0,.2)');
    ctx.fillStyle = '#3aa0a8'; ctx.beginPath(); ctx.moveTo(10, 22); ctx.lineTo(20, 22); ctx.lineTo(19, 33); ctx.lineTo(26, 38); ctx.lineTo(15, 36); ctx.lineTo(4, 38); ctx.lineTo(11, 33); ctx.closePath(); ctx.fill();   // tail
    ctx.fillStyle = '#e8c0a0'; ctx.fillRect(10, 12, 10, 11);
    circle(ctx, 15, 9, 6, '#f0cfae'); ctx.fillStyle = '#c4406a'; ctx.beginPath(); ctx.arc(15, 7, 7, Math.PI, 0); ctx.fill(); ctx.fillRect(7, 7, 3, 14); ctx.fillRect(20, 7, 3, 14);
    ctx.fillStyle = '#2d1a22'; ctx.fillRect(12, 10, 2, 2); ctx.fillRect(17, 10, 2, 2);
  });
  canvas(scene, 'kraken', 96, 84, ctx => {
    ellipse(ctx, 48, 78, 40, 5, 'rgba(0,0,0,.35)');
    ctx.strokeStyle = '#7a2f5a'; ctx.lineWidth = 8; ctx.lineCap = 'round';
    for (const [x0, x1, c] of [[16, 4, 60], [30, 22, 74], [66, 76, 74], [80, 92, 60]]) { ctx.beginPath(); ctx.moveTo(x0 + 8, 54); ctx.quadraticCurveTo(x0 - 6, c, x1, 78); ctx.stroke(); }
    ctx.fillStyle = '#9a3f74'; ctx.beginPath(); ctx.moveTo(14, 54); ctx.quadraticCurveTo(10, 4, 48, 4); ctx.quadraticCurveTo(86, 4, 82, 54); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.14)'; ctx.beginPath(); ctx.ellipse(34, 20, 12, 7, -0.4, 0, 6.3); ctx.fill();
    circle(ctx, 34, 36, 7, '#f6e9b0'); circle(ctx, 62, 36, 7, '#f6e9b0'); circle(ctx, 35, 37, 3.4, '#1a0c14'); circle(ctx, 61, 37, 3.4, '#1a0c14');
  });
  canvas(scene, 'tentacle', 22, 22, ctx => { circle(ctx, 11, 11, 9, '#7a2f5a'); circle(ctx, 8, 8, 3, '#c46a9a'); });
  for (const [key, hull, trim] of [['boat_rowboat', '#8a5a30', '#c49a5a'], ['boat_skiff', '#3f6a8a', '#e8e0c8'], ['boat_sloop', '#a8323a', '#f0e6c0']]) canvas(scene, key, 44, 34, ctx => {
    ellipse(ctx, 22, 28, 18, 4, 'rgba(0,0,0,.25)');
    ctx.fillStyle = hull; ctx.beginPath(); ctx.moveTo(2, 18); ctx.lineTo(42, 18); ctx.lineTo(36, 29); ctx.lineTo(8, 29); ctx.closePath(); ctx.fill();
    ctx.fillStyle = trim; ctx.fillRect(2, 16, 40, 3);
    if (key !== 'boat_rowboat') { ctx.fillStyle = '#4a3220'; ctx.fillRect(21, 2, 2, 16); ctx.fillStyle = trim; ctx.beginPath(); ctx.moveTo(23, 3); ctx.lineTo(37, 15); ctx.lineTo(23, 15); ctx.closePath(); ctx.fill(); }
  });
  canvas(scene, 'secret_box', 28, 26, ctx => {                                      // the purple plastic box: lid, latch and a little shine
    ellipse(ctx, 14, 23, 11, 3, 'rgba(0,0,0,.3)');
    ctx.fillStyle = '#6a2fa8'; ctx.fillRect(3, 9, 22, 13); ctx.fillStyle = '#8a4fd0'; ctx.fillRect(3, 6, 22, 5);
    ctx.fillStyle = '#4a1f7a'; ctx.fillRect(3, 20, 22, 2); ctx.fillStyle = '#d8c0ff'; ctx.fillRect(12, 10, 4, 5); ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.fillRect(5, 7, 8, 2);
  });
  canvas(scene, 'secret_box_open', 28, 26, ctx => {
    ellipse(ctx, 14, 23, 11, 3, 'rgba(0,0,0,.3)');
    ctx.fillStyle = '#6a2fa8'; ctx.fillRect(3, 11, 22, 11); ctx.fillStyle = '#8a4fd0'; ctx.fillRect(3, 2, 22, 4); ctx.fillStyle = '#1b1020'; ctx.fillRect(5, 11, 18, 3);
  });
  canvas(scene, 'wreck', 192, 96, ctx => {                                          // a broken hull, a snapped mast and tangled sails
    ellipse(ctx, 96, 82, 84, 8, 'rgba(0,0,0,.28)');
    ctx.fillStyle = '#4a3a2a'; ctx.beginPath(); ctx.moveTo(10, 50); ctx.lineTo(182, 40); ctx.lineTo(160, 80); ctx.lineTo(30, 84); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#6a5238'; for (let x = 24; x < 170; x += 14) ctx.fillRect(x, 46 - (x > 100 ? 2 : 0), 6, 32);
    ctx.fillStyle = '#2e2218'; ctx.fillRect(86, 4, 6, 50); ctx.fillStyle = '#cfc8b0'; ctx.beginPath(); ctx.moveTo(92, 8); ctx.lineTo(128, 26); ctx.lineTo(92, 40); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(47,111,154,.45)'; ctx.beginPath(); ctx.ellipse(96, 84, 90, 10, 0, 0, 6.3); ctx.fill();   // waterline
  });
  canvas(scene, 'dock_glow', 8, 8, ctx => circle(ctx, 4, 4, 3, '#ffe38a'));
}
