import { drawAquatic } from './fish-art.js';
import { ESTATE_LOOKS } from './estates.js';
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

export const TILE_INDEX = { '.': 0, ',': 1, ':': 2, 'P': 3, '~': 4, '=': 5, 's': 6, 'H': 7, 'n': 8, 'j': 9, 'k': 10, 'T': 0, 'R': 1, 'Q': 11, 'W': 6, 'J': 9, 'V': 9, 'B': 9, 'A': 0, 'Y': 0, 'G': 0, 'K': 0, 'b': 0, '%': 11, '^': 12, 'ρ': 13, 'τ': 14, 'κ': 15 };   // %: basalt floor and ^: lava (v0.25 Yuhold); j: jungle floor (v0.11); J, V, B stand on it
export const SOLID = new Set(['κ', '^', '~', 'T', 'R', 'Q', 'H', 'J', 'V', 'A', 'Y', 'G', 'K', 'b']);   // v0.18.5: apple, pear, grape and kiwi plants are solid too

// v0.33.1 reef fish companions: one small paper-cut fish per entry in data/pets.json "fishes" (color, fin, stripe)
export function makeFishPets(scene,list) {
 for (const f of list||[]) {
   for(let phase=0;phase<3;phase++)canvas(scene,'fishpet_'+f.id+(phase?'_'+phase:''),120,80,ctx=>drawAquatic(ctx,f,phase,false));
   if(f.id==='fish_pufferfish')canvas(scene,'fishpet_'+f.id+'_puff',120,80,ctx=>drawAquatic(ctx,f,0,true));
 }
}
export function makeTileset(scene) {
  const T = 32;
  canvas(scene, 'tiles', T * 16, T, (ctx) => {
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
    // v0.12.7 paper water: layered wave sheets, each a lighter strip with a soft shadow beneath it
    [[0, 8, '#2a6590'], [10, 7, '#3a7aa6'], [20, 7, '#4a8fba']].forEach(([y, h, col]) => { ctx.save(); ctx.beginPath(); ctx.rect(T * 4, 0, T, T); ctx.clip(); ctx.shadowColor = 'rgba(8,30,50,.45)'; ctx.shadowBlur = 2; ctx.shadowOffsetY = 1.5; ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(T * 4, y + 4); for (let x = 0; x <= T; x += 8) ctx.quadraticCurveTo(T * 4 + x + 4, y, T * 4 + x + 8, y + 4); ctx.lineTo(T * 4 + T, y + h + 12); ctx.lineTo(T * 4, y + h + 12); ctx.closePath(); ctx.fill(); ctx.restore(); });
    ctx.fillStyle = 'rgba(255,255,255,.08)'; for (let i = 0; i < 26; i++) ctx.fillRect(T * 4 + (i * 13 % 30), (i * 19 % 30), 1, 1);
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
    speckle(T * 9, '#3d5f2c', ['#46702f', '#324f24', '#58803a', '#2c4a2a'], 34);                          // jungle floor (v0.11)
    speckle(T * 11, '#4a4048', ['#5a4f58', '#3c333c', '#6a5a60', '#352c34'], 30);                                // basalt floor (v0.25 Yuhold)
    speckle(T * 12, '#c8400f', ['#ff8a1c', '#e0560f', '#ffcc3a', '#8a2a0a'], 40);                               // lava (v0.25 Yuhold): solid, glowing
    speckle(T * 10, '#2e5026', ['#3d6a2c', '#243e1f', '#6a9a34', '#7ab83a', '#4a3a5a'], 44);                          // dark Deep Rot floor (v0.11)
    // v0.38.34 Jade Heartland: flooded paddy (walkable), tea terrace (walkable) and karst limestone (solid)
    ctx.fillStyle = '#7aa85a'; ctx.fillRect(T * 13, 0, T, T);
    ctx.fillStyle = '#9ccbc0'; for (let y = 4; y < T; y += 8) { ctx.fillRect(T * 13 + 2, y, T - 4, 4); } ctx.fillStyle = '#5f9a4a'; for (let x = 6; x < T; x += 8) ctx.fillRect(T * 13 + x, 0, 2, T);
    ctx.fillStyle = '#4f8a3a'; ctx.fillRect(T * 14, 0, T, T);
    for (let y = 0; y < T; y += 8) { ctx.fillStyle = y % 16 ? '#5e9a44' : '#3f7a30'; ctx.fillRect(T * 14, y, T, 6); ctx.fillStyle = 'rgba(0,0,0,.22)'; ctx.fillRect(T * 14, y + 6, T, 2); }
    ctx.fillStyle = '#9fa89a'; ctx.fillRect(T * 15, 0, T, T);                                                   // karst: a limestone tower, vertical striations, dark crevices and moss
    for (let i = 0; i < 8; i++) { ctx.fillStyle = i % 2 ? '#b8c0b0' : '#8c9688'; ctx.fillRect(T * 15 + i * 4, 0, 3, T); }
    ctx.fillStyle = '#5c685a'; for (const [x, y, h] of [[5, 2, 12], [14, 10, 16], [23, 4, 14], [9, 20, 10]]) ctx.fillRect(T * 15 + x, y, 2, h);
    ctx.fillStyle = 'rgba(80,130,60,.7)'; for (const [x, y, w] of [[0, 0, 14], [16, 1, 16], [4, 26, 12], [20, 24, 10]]) ctx.fillRect(T * 15 + x, y, w, 3);
    ctx.fillStyle = 'rgba(255,255,255,.14)'; ctx.fillRect(T * 15, 0, 3, T);
  });
}

export function makeEstateProps(scene) {   // v0.39.8.2 Living Estates II: farm furniture drawn in code (baskets, tables, troughs, fences, casks, crates)
  canvas(scene, 'ep_basket', 28, 24, (ctx) => { ellipse(ctx, 14, 20, 10, 3, 'rgba(0,0,0,.22)'); ctx.fillStyle = '#b8863a'; ctx.beginPath(); ctx.moveTo(4, 10); ctx.lineTo(24, 10); ctx.lineTo(21, 20); ctx.lineTo(7, 20); ctx.closePath(); ctx.fill(); ctx.strokeStyle = '#8a5f24'; ctx.lineWidth = 1; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(5 + i * 5, 10); ctx.lineTo(8 + i * 4, 20); ctx.stroke(); } ellipse(ctx, 10, 9, 4, 3, '#e8a030'); ellipse(ctx, 17, 8, 4, 3, '#d98a24'); ellipse(ctx, 14, 7, 3.5, 3, '#f0c040'); });
  canvas(scene, 'ep_sorting_table', 44, 32, (ctx) => { ellipse(ctx, 22, 28, 18, 3, 'rgba(0,0,0,.22)'); ctx.fillStyle = '#6a4a28'; ctx.fillRect(5, 14, 3, 14); ctx.fillRect(36, 14, 3, 14); ctx.fillStyle = '#a87a42'; ctx.fillRect(2, 10, 40, 6); ctx.fillStyle = '#c89a58'; ctx.fillRect(2, 10, 40, 2); for (const [x, c] of [[10, '#e8a030'], [17, '#d98a24'], [24, '#b6d84a'], [31, '#f0c040']]) ellipse(ctx, x, 8, 3.2, 2.6, c); });
  canvas(scene, 'ep_trough', 40, 20, (ctx) => { ellipse(ctx, 20, 17, 16, 3, 'rgba(0,0,0,.2)'); ctx.fillStyle = '#7a5530'; ctx.fillRect(4, 8, 32, 8); ctx.fillStyle = '#4a7aa0'; ctx.fillRect(6, 9, 28, 3); ctx.fillStyle = '#5a3f22'; ctx.fillRect(4, 14, 3, 4); ctx.fillRect(33, 14, 3, 4); });
  canvas(scene, 'ep_fence', 32, 24, (ctx) => { ctx.fillStyle = '#8a6a40'; ctx.fillRect(2, 8, 3, 14); ctx.fillRect(27, 8, 3, 14); ctx.fillStyle = '#a88450'; ctx.fillRect(0, 10, 32, 3); ctx.fillRect(0, 16, 32, 3); });
  canvas(scene, 'ep_cask', 30, 32, (ctx) => { ellipse(ctx, 15, 28, 11, 3, 'rgba(0,0,0,.22)'); ctx.fillStyle = '#7a4a26'; ctx.beginPath(); ctx.ellipse(15, 17, 11, 12, 0, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = '#4a2c14'; ctx.lineWidth = 2; for (const y of [10, 17, 24]) { ctx.beginPath(); ctx.moveTo(5, y); ctx.lineTo(25, y); ctx.stroke(); } ellipse(ctx, 15, 17, 3, 3, '#c8a050'); });
  canvas(scene, 'ep_crate', 28, 24, (ctx) => { ellipse(ctx, 14, 21, 11, 3, 'rgba(0,0,0,.22)'); ctx.fillStyle = '#a87a42'; ctx.fillRect(3, 8, 22, 13); ctx.strokeStyle = '#6a4a28'; ctx.lineWidth = 1.5; ctx.strokeRect(3, 8, 22, 13); ctx.beginPath(); ctx.moveTo(3, 14); ctx.lineTo(25, 14); ctx.stroke(); ellipse(ctx, 9, 8, 3, 2.4, '#e8a030'); ellipse(ctx, 15, 7, 3, 2.4, '#f0c040'); ellipse(ctx, 20, 8, 3, 2.4, '#b6d84a'); });
}
export function makeProps(scene) {
  for (const [key, lit] of [['lantern_cold', false], ['lantern_lit', true]]) canvas(scene, key, 34, 52, (ctx) => {   // v0.46.20.1: a post with a small glass lantern, cold and grey-blue by day, glowing blue at night
    ellipse(ctx, 17, 48, 8, 3, 'rgba(0,0,0,.25)');
    ctx.fillStyle = '#5a4a3c'; ctx.fillRect(15, 18, 4, 30); ctx.fillStyle = '#4a3c30'; ctx.fillRect(10, 16, 14, 3);
    ctx.strokeStyle = '#3a2e24'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(17, 16); ctx.lineTo(17, 12); ctx.stroke();
    ctx.fillStyle = lit ? '#2a6a9a' : '#6a7e8a'; ctx.beginPath(); ctx.moveTo(11, 12); ctx.lineTo(23, 12); ctx.lineTo(21, 3); ctx.lineTo(13, 3); ctx.closePath(); ctx.fill();
    ctx.fillStyle = lit ? '#b8ecff' : '#a8bcc6'; ctx.fillRect(13, 4, 8, 7); if (lit) { ctx.fillStyle = '#ffffff'; ctx.fillRect(15, 6, 4, 3); }
    ctx.fillStyle = '#3a2e24'; ctx.fillRect(12, 2, 10, 2);
  });
  canvas(scene, 'lantern_glow', 96, 96, (ctx) => { const g = ctx.createRadialGradient(48, 48, 2, 48, 48, 46); g.addColorStop(0, 'rgba(150,225,255,.55)'); g.addColorStop(0.4, 'rgba(90,170,240,.22)'); g.addColorStop(1, 'rgba(60,120,220,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, 96, 96); });
  canvas(scene, 'sign_island', 34, 44, (ctx) => {   // v0.22.4: a weathered driftwood post with a rope and a shell, no white markings
    ellipse(ctx, 17, 40, 9, 3, 'rgba(0,0,0,.25)');
    ctx.fillStyle = '#6a5a48'; ctx.fillRect(15, 14, 4, 26); ctx.fillStyle = '#8a7a64'; ctx.save(); ctx.translate(17, 12); ctx.rotate(-0.08); ctx.fillRect(-14, -7, 28, 12); ctx.restore();
    ctx.strokeStyle = '#c8b27a'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(15, 20); ctx.lineTo(19, 22); ctx.moveTo(15, 24); ctx.lineTo(19, 26); ctx.stroke();
    ctx.fillStyle = '#e8b8a0'; ctx.beginPath(); ctx.arc(17, 10, 3.2, Math.PI, 0); ctx.fill(); ctx.fillStyle = '#c88a78'; ctx.fillRect(14, 10, 6, 1.4);
  });
  for (const [key, board, edge] of [['sign', '#d9d4c4', '#b03a2e'], ['sign_own', '#e8c15a', '#7a5a1c']]) canvas(scene, key, 34, 44, (ctx) => {
    ellipse(ctx, 17, 40, 9, 3, 'rgba(0,0,0,.25)');
    ctx.fillStyle = '#5a3b22'; ctx.fillRect(15, 18, 4, 22);
    ctx.fillStyle = edge; ctx.fillRect(3, 5, 28, 16);
    ctx.fillStyle = board; ctx.fillRect(5, 7, 24, 12);
    ctx.fillStyle = edge; ctx.fillRect(8, 10, 18, 2); ctx.fillRect(8, 14, 12, 2);
  });
  canvas(scene, 'tree', 44, 56, (ctx) => {
    // v0.12.7 paper-cut tree: a trunk sheet, then three canopy sheets stacked back to front, each with its own cast shadow
    ellipse(ctx, 22, 50, 15, 5, 'rgba(0,0,0,.28)');
    const sheet = (draw, col, edge) => { ctx.save(); ctx.shadowColor = 'rgba(10,20,6,.45)'; ctx.shadowBlur = 2; ctx.shadowOffsetX = 1; ctx.shadowOffsetY = 2; ctx.fillStyle = edge; draw(1, 1); ctx.restore(); ctx.fillStyle = col; draw(0, 0); };
    sheet((dx, dy) => ctx.fillRect(18 + dx, 30 + dy, 8, 20), '#6a4528', '#3c2616');
    sheet((dx, dy) => { for (const [x, y, r] of [[14, 27, 12], [30, 27, 12]]) { ctx.beginPath(); ctx.arc(x + dx, y + dy, r, 0, 6.3); ctx.fill(); } }, '#2f5e2a', '#1f4020');
    sheet((dx, dy) => { ctx.beginPath(); ctx.arc(22 + dx, 17 + dy, 14, 0, 6.3); ctx.fill(); }, '#3b7433', '#285226');
    sheet((dx, dy) => { ctx.beginPath(); ctx.arc(19 + dx, 12 + dy, 8, 0, 6.3); ctx.fill(); }, '#58963f', '#3b7433');
    ctx.fillStyle = 'rgba(255,255,255,.07)'; for (let i = 0; i < 40; i++) ctx.fillRect(8 + (i * 37 % 28), 5 + (i * 53 % 30), 1, 1);
  });
  // v0.18.5 the Orchard Road plants (paper-cut): apple and pear trees, a grapevine on a post, a kiwi vine on a trellis
  const fruitTree = (key, leaf1, leaf2, fruit) => canvas(scene, key, 44, 52, (ctx) => {
    ellipse(ctx, 22, 47, 14, 4, 'rgba(0,0,0,.28)'); ctx.fillStyle = '#5e3e24'; ctx.fillRect(19, 28, 6, 19);
    ellipse(ctx, 22, 20, 17, 15, leaf1); ellipse(ctx, 15, 17, 9, 8, leaf2); ellipse(ctx, 29, 24, 9, 7, leaf2);
    [[12, 18], [24, 12], [30, 22], [20, 26], [14, 26]].forEach(([x, y]) => { ellipse(ctx, x, y, 3, 3, fruit); ellipse(ctx, x - .8, y - 1, .9, .9, 'rgba(255,255,255,.5)'); });
  });
  fruitTree('apple_tree', '#2f6a2e', '#4c8a3c', '#d83a3a'); fruitTree('pear_tree', '#3f7a32', '#6a9a3e', '#d8d060');
  canvas(scene, 'grapevine', 32, 40, (ctx) => {
    ctx.fillStyle = '#5a3b22'; ctx.fillRect(5, 6, 2, 32); ctx.fillRect(25, 6, 2, 32); ctx.strokeStyle = '#8a6a44'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(6, 10); ctx.lineTo(26, 10); ctx.stroke();
    ellipse(ctx, 16, 17, 12, 8, '#3f7a32'); ellipse(ctx, 9, 20, 6, 5, '#5a9a3e'); ellipse(ctx, 23, 21, 6, 5, '#5a9a3e');
    [[10, 27], [16, 29], [22, 27], [13, 32], [19, 33]].forEach(([x, y]) => ellipse(ctx, x, y, 3.2, 3.6, '#5a2a7a'));
  });
  canvas(scene, 'kiwi_vine', 32, 40, (ctx) => {
    ctx.fillStyle = '#6a4a2c'; ctx.fillRect(15, 14, 2, 24); ctx.strokeStyle = '#6a4a2c'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(3, 12); ctx.lineTo(29, 12); ctx.moveTo(5, 22); ctx.lineTo(27, 22); ctx.stroke();
    ellipse(ctx, 16, 14, 14, 8, '#4a8a36'); ellipse(ctx, 8, 24, 7, 6, '#6aa044'); ellipse(ctx, 24, 24, 7, 6, '#6aa044');
    [[11, 30], [20, 31], [16, 35]].forEach(([x, y]) => { ellipse(ctx, x, y, 3.6, 2.8, '#8a6a3c'); ellipse(ctx, x, y, 1.6, 1.2, '#9ac03c'); });
  });
  canvas(scene, 'stump', 32, 32, (ctx) => {
    ellipse(ctx, 16, 24, 10, 4, 'rgba(0,0,0,.25)');
    ctx.fillStyle = '#5a3b22'; ctx.fillRect(10, 14, 12, 10); ellipse(ctx, 16, 14, 6, 3, '#b08a5c');
  });
  canvas(scene, 'bamboo', 44, 56, (ctx) => {   // v0.21.6.1: a clump of bamboo, paper-cut: flat green stalks with pale joints and a few leaf blades
    ellipse(ctx, 22, 52, 15, 4, 'rgba(0,0,0,.25)');
    for (const [x, top, c] of [[10, 8, '#4f9a4a'], [20, 2, '#63b055'], [30, 10, '#4f9a4a'], [37, 18, '#5aa84f'], [15, 16, '#5aa84f']]) {
      ctx.fillStyle = c; ctx.fillRect(x - 2.5, top, 5, 52 - top);
      ctx.fillStyle = '#d9e8a8'; for (let y = top + 9; y < 50; y += 11) ctx.fillRect(x - 3, y, 6, 2);
      ctx.fillStyle = '#2f6a35'; ctx.beginPath(); ctx.moveTo(x, top + 6); ctx.lineTo(x + 11, top + 2); ctx.lineTo(x + 2, top + 10); ctx.fill();
      ctx.beginPath(); ctx.moveTo(x, top + 14); ctx.lineTo(x - 10, top + 10); ctx.lineTo(x - 1, top + 18); ctx.fill();
    }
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
// v0.36 Ranged Weapons Pack: one small drawing per type (20 x 28 canvas). Magic weapons are tinted by their element colour.
const PACK_SHAPES = {
  kunai: (c, col, L, w) => { L(6, 24, 6, 7, col, 2); L(14, 24, 14, 7, col, 2); circle(c, 6, 26, 2, '#2a2a30'); circle(c, 14, 26, 2, '#2a2a30'); },
  darts: (c, col, L, w) => { L(10, 24, 10, 6, col, 1.5); L(7, 24, 10, 20, '#d85a5a', 2); L(13, 24, 10, 20, '#d85a5a', 2); },
  blowgun: (c, col, L, w) => { L(3, 24, 17, 6, '#8a9a5a', 4); L(3, 24, 17, 6, '#c8d89a', 1.2); circle(c, 17, 6, 2, '#d85a5a'); },
  shuriken: (c, col, L, w) => { c.fillStyle = col; c.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, r = i % 2 ? 4 : 10; c.lineTo(10 + r * Math.cos(a), 14 + r * Math.sin(a)); } c.fill(); circle(c, 10, 14, 2, '#222'); },
  boomerang: (c, col, L, w) => { c.strokeStyle = col; c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); c.moveTo(3, 6); c.quadraticCurveTo(3, 24, 17, 22); c.stroke(); },
  crossbow: (c, col, L, w) => { L(10, 26, 10, 6, w, 3); c.strokeStyle = col; c.lineWidth = 2.4; c.beginPath(); c.moveTo(2, 10); c.quadraticCurveTo(10, 2, 18, 10); c.stroke(); L(2, 10, 18, 10, '#ddd', 1); L(10, 10, 10, 3, col, 1.6); },
  longbow: (c, col, L, w) => { c.strokeStyle = w; c.lineWidth = 2.4; c.beginPath(); c.arc(2, 14, 14, -1.25, 1.25); c.stroke(); L(9, 1, 9, 27, '#ddd', 1); L(3, 14, 17, 14, col, 1.4); },
  repeater: (c, col, L, w) => { L(10, 26, 10, 8, w, 3); c.strokeStyle = col; c.lineWidth = 2.2; c.beginPath(); c.moveTo(3, 12); c.quadraticCurveTo(10, 4, 17, 12); c.stroke(); c.fillStyle = '#5a4a32'; c.fillRect(7, 14, 6, 8); L(3, 12, 17, 12, '#ddd', 1); },
  harpoon: (c, col, L, w) => { L(3, 24, 14, 10, '#5a5a62', 4); L(14, 10, 18, 4, col, 2.4); c.fillStyle = col; c.beginPath(); c.moveTo(19, 2); c.lineTo(15, 8); c.lineTo(19, 8); c.fill(); },
  pistol: (c, col, L, w) => { L(4, 12, 16, 12, '#4a4a52', 5); L(8, 14, 6, 24, '#7a5a3a', 5); c.fillStyle = col; c.fillRect(14, 10, 4, 3); },
  musket: (c, col, L, w) => { L(2, 25, 18, 5, '#5a5a62', 2.4); L(2, 25, 8, 20, '#7a5a3a', 4.4); L(8, 20, 12, 17, '#7a5a3a', 2.4); },
  'hand cannon': (c, col, L, w) => { L(3, 16, 17, 12, '#3a3a42', 7); L(6, 17, 5, 25, '#7a5a3a', 5); circle(c, 17, 12, 3.4, '#15151a'); },
  'abus gun': (c, col, L, w) => { L(1, 17, 19, 10, '#3a3a48', 4.4); L(1, 17, 6, 24, '#6a4a2a', 5); L(10, 14, 10, 8, col, 1.6); circle(c, 19, 10, 2, '#a8a8b8'); },
  grenade: (c, col, L, w) => { circle(c, 10, 17, 8, col); L(10, 9, 10, 3, '#7a7a80', 3); L(10, 3, 14, 2, '#d85a2a', 1.6); },
  'fire pot': (c, col, L, w) => { c.fillStyle = col; c.beginPath(); c.arc(10, 18, 8, 0, Math.PI * 2); c.fill(); c.fillStyle = '#e8c15a'; c.beginPath(); c.moveTo(10, 3); c.lineTo(14, 10); c.lineTo(6, 10); c.fill(); L(6, 11, 14, 11, '#6a3a1a', 3); },
  'smoke bomb': (c, col, L, w) => { circle(c, 10, 18, 7, '#4a4a52'); circle(c, 7, 8, 4, '#b8b8c0'); circle(c, 13, 6, 4, '#c8c8d0'); circle(c, 10, 11, 3, '#a8a8b0'); },
  chakram: (c, col, L, w) => { c.strokeStyle = col; c.lineWidth = 3; c.beginPath(); c.arc(10, 14, 8, 0, 7); c.stroke(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; L(10 + 8 * Math.cos(a), 14 + 8 * Math.sin(a), 10 + 11 * Math.cos(a), 14 + 11 * Math.sin(a), col, 2); } },
  'power chakram': (c, col, L, w) => { c.strokeStyle = col; c.lineWidth = 3; c.beginPath(); c.arc(10, 14, 8, 0, 7); c.stroke(); circle(c, 10, 14, 3, col); },
  'arcane wand': (c, col, L, w) => { L(5, 25, 14, 6, '#6a4a2a', 2.4); circle(c, 15, 5, 3.4, col); },
  'elemental staff': (c, col, L, w) => { L(10, 27, 10, 8, '#6a4a2a', 3); circle(c, 10, 6, 5, col); circle(c, 10, 6, 2, '#fff'); },
  'spirit orb': (c, col, L, w) => { circle(c, 10, 14, 8, col); circle(c, 10, 14, 4, '#fff'); },
  'arcane tome': (c, col, L, w) => { c.fillStyle = '#5a3a2a'; c.fillRect(3, 6, 14, 18); c.fillStyle = col; c.fillRect(5, 8, 10, 14); L(10, 8, 10, 22, '#2a1a12', 1.6); },
  'rune launcher': (c, col, L, w) => { L(2, 22, 18, 10, '#5a5a62', 6); L(3, 22, 17, 11, col, 1.6); circle(c, 18, 10, 3, col); },
  'crystal bow': (c, col, L, w) => { c.strokeStyle = col; c.lineWidth = 3; c.beginPath(); c.arc(3, 14, 12, -1.2, 1.2); c.stroke(); L(10, 3, 10, 25, '#eef', 1); },
  'mystic gauntlet': (c, col, L, w) => { c.fillStyle = '#5a5a68'; c.fillRect(4, 10, 12, 14); c.fillStyle = col; c.fillRect(6, 4, 3, 8); c.fillRect(10, 3, 3, 9); c.fillRect(14, 5, 3, 7); circle(c, 10, 17, 3, col); },
  'soul lantern': (c, col, L, w) => { L(10, 2, 10, 6, '#7a7a82', 2); c.fillStyle = '#3a3a42'; c.fillRect(5, 6, 10, 3); c.fillRect(5, 22, 10, 3); circle(c, 10, 15, 6, col); circle(c, 10, 15, 3, '#fff'); },
  'spell cannon': (c, col, L, w) => { L(2, 20, 17, 10, '#3a3a48', 8); circle(c, 17, 10, 4, col); L(5, 22, 5, 26, '#7a5a3a', 4); },
};
function drawWeapon(ctx, w) {
  const col = w.color || '#ccc', wood = '#7a5a34';
  const line = (x1, y1, x2, y2, c, lw) => { ctx.strokeStyle = c; ctx.lineWidth = lw; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); };
  const t = w.type.toLowerCase();
  if (t === 'fists') { circle(ctx, 7, 16, 5, col); circle(ctx, 14, 12, 5, col); }
  else if (t === 'dual blades') { line(6, 25, 6, 5, col, 2); line(14, 25, 14, 5, col, 2); line(3, 21, 9, 21, wood, 2); line(11, 21, 17, 21, wood, 2); }
  else if (t === 'katana') { line(10, 26, 10, 7, col, 2.5); line(11, 8, 12, 3, col, 2); line(6, 21, 14, 21, '#2a2a30', 2); line(10, 26, 10, 22, '#2a2a30', 3); }
  else if (t === 'yumi bow') { ctx.strokeStyle = wood; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.arc(3, 14, 13, -1.3, 1.3); ctx.stroke(); line(9, 2, 9, 26, '#ddd', 1); line(3, 14, 15, 14, col, 1.4); }
  else if (t === 'bow') { ctx.strokeStyle = wood; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(4, 14, 11, -1.2, 1.2); ctx.stroke(); line(10, 4, 10, 24, '#ddd', 1); }
  else if (t === 'slingshot') { line(10, 26, 10, 14, wood, 3); line(10, 14, 4, 4, wood, 2); line(10, 14, 16, 4, wood, 2); line(4, 4, 16, 4, '#d9c9a0', 1); circle(ctx, 10, 5, 2.5, col); }
  else if (t === 'throwing axe') { line(10, 26, 10, 12, wood, 2); ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(10, 4); ctx.lineTo(17, 8); ctx.lineTo(10, 14); ctx.lineTo(5, 9); ctx.fill(); }
  else if (t === 'axe') { line(10, 26, 10, 4, wood, 3); ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(10, 4); ctx.lineTo(18, 7); ctx.lineTo(18, 14); ctx.lineTo(10, 12); ctx.fill(); }
  else if (t === 'hammer') { line(10, 26, 10, 6, wood, 3); ctx.fillStyle = col; ctx.fillRect(4, 2, 12, 7); }
  else if (t === 'staff' || t === 'wand') { line(10, 26, 10, 6, wood, t === 'wand' ? 2 : 3); circle(ctx, 10, 5, t === 'wand' ? 3 : 4, col); }
  else if (t === 'spear' || t === 'trident') { line(10, 27, 10, 4, wood, 2); ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(10, 0); ctx.lineTo(13, 8); ctx.lineTo(7, 8); ctx.fill(); if (t === 'trident') { line(5, 3, 5, 9, col, 2); line(15, 3, 15, 9, col, 2); line(5, 9, 15, 9, col, 2); } }
  else if (t === 'shield') { ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(3, 5); ctx.lineTo(17, 5); ctx.lineTo(17, 15); ctx.lineTo(10, 25); ctx.lineTo(3, 15); ctx.fill(); line(10, 6, 10, 22, '#e8c15a', 2); }
  else if (t === 'dagger') { line(10, 24, 10, 10, col, 3); line(6, 24, 14, 24, wood, 2); }
  else if (PACK_SHAPES[t]) PACK_SHAPES[t](ctx, col, line, wood);              // v0.36 ranged pack
  else { line(10, 25, 10, 3, col, 3); line(5, 20, 15, 20, wood, 3); }          // sword, greatsword
}
export function makeWeapon(scene, w) { canvas(scene, 'wpn_' + w.id, 20, 28, ctx => drawWeapon(ctx, w)); }
// DOM icon for the HUD, the wheel and the menus. Drawn once per family and kept as a small data URL.
const iconCache = new Map();
export function weaponIconURL(w) {
  const key = (w.family || w.id) + (w.element || ''); if (iconCache.has(key)) return iconCache.get(key);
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

// v0.20.3.5: Teahaven's Japanese-style buildings and its blue goblin people (DRAFT art). Curved, upturned eaves, plaster and dark timber, shoji, thatch and tile.
function swept(ctx, xl, xr, yb, yt, inset, col, tile = true) {      // a roof with upturned eave corners
  const w = xr - xl;
  ctx.fillStyle = col; ctx.beginPath();
  ctx.moveTo(xl - 6, yb - 10); ctx.quadraticCurveTo(xl + w * 0.1, yb + 5, xl + w * 0.3, yb + 1); ctx.lineTo(xr - w * 0.3, yb + 1); ctx.quadraticCurveTo(xr - w * 0.1, yb + 5, xr + 6, yb - 10);
  ctx.quadraticCurveTo(xr - w * 0.08, yb - (yb - yt) * 0.5, xr - inset, yt); ctx.lineTo(xl + inset, yt); ctx.quadraticCurveTo(xl + w * 0.08, yb - (yb - yt) * 0.5, xl - 6, yb - 10); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,.28)'; ctx.fillRect(xl + w * 0.12, yb - 1, w * 0.76, 3);                                           // eave shadow
  if (tile) { ctx.strokeStyle = 'rgba(0,0,0,.22)'; ctx.lineWidth = 1.5; for (let x = xl + 8; x < xr - 4; x += 9) { ctx.beginPath(); ctx.moveTo(x, yt + 2); ctx.lineTo(x + (x - (xl + xr) / 2) * 0.12, yb - 2); ctx.stroke(); } }
  ctx.fillStyle = 'rgba(255,255,255,.14)'; ctx.fillRect(xl + inset, yt, xr - xl - 2 * inset, 3);                                  // ridge
}
function shoji(ctx, x, y, w, h) { ctx.fillStyle = '#f4ecd6'; ctx.fillRect(x, y, w, h); ctx.fillStyle = '#6a4a2c'; ctx.fillRect(x, y, w, 2); ctx.fillRect(x, y + h - 2, w, 2); ctx.fillRect(x, y, 2, h); ctx.fillRect(x + w - 2, y, 2, h); ctx.fillRect(x + w / 2 - 1, y, 2, h); for (let yy = y + h / 3; yy < y + h - 2; yy += h / 3) ctx.fillRect(x, yy, w, 1.5); }
function lantern(ctx, x, y) { ctx.fillStyle = '#4a3322'; ctx.fillRect(x - 1, y - 2, 2, 4); ctx.fillStyle = '#e04a3a'; ctx.beginPath(); ctx.ellipse(x, y + 7, 5, 7, 0, 0, 7); ctx.fill(); ctx.fillStyle = '#ffd35a'; ctx.fillRect(x - 2, y + 5, 4, 4); }
const JP = {
  machiya(ctx, b, w, h, ox, top, T, dx) {      // two-storey merchant townhouse: lattice upstairs, noren shopfront, tile roof, udatsu wall
    const rh = Math.round(h * 0.3), mid = top + rh + 10, bot = top + h;
    ctx.fillStyle = '#efe6d0'; ctx.fillRect(ox + 2, top + rh - 4, w - 4, h - rh + 4);                                            // plaster
    ctx.fillStyle = '#3a2a1c'; ctx.fillRect(ox + 2, mid + 20, w - 4, 4); ctx.fillRect(ox + 2, top + rh - 4, 4, h - rh + 4); ctx.fillRect(ox + w - 6, top + rh - 4, 4, h - rh + 4);   // beams and posts
    ctx.fillStyle = '#5a3f26'; ctx.fillRect(ox + 10, mid + 2, w - 20, 16);                                                       // upstairs koshi lattice
    ctx.fillStyle = '#c0a070'; for (let x = 12; x < w - 12; x += 5) ctx.fillRect(ox + x, mid + 3, 2, 14);
    ctx.fillStyle = '#2a1e14'; ctx.fillRect(ox + 8, mid + 28, w - 16, h - rh - 44);                                              // open stall front
    ctx.fillStyle = '#b89a62'; ctx.fillRect(ox + 8, bot - 20, w - 16, 5);                                                        // counter
    swept(ctx, ox + 2, ox + w - 2, top + rh + 4, top - 4, 10, b.roof);
    for (let i = 0; i < 4; i++) { ctx.fillStyle = i % 2 ? '#f4ecd6' : '#2a4a7a'; ctx.fillRect(dx - 12 + i * 8, mid + 26, 7, 24); ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.fillRect(dx - 12 + i * 8, mid + 48, 7, 2); }   // noren
    ctx.fillStyle = '#7a4a2a'; ctx.fillRect(ox + w - 12, mid + 24, 2, 8); ctx.fillStyle = '#e8c15a'; ctx.fillRect(ox + w - 16, mid + 31, 10, 8);   // hanging sign
  },
  gassho(ctx, b, w, h, ox, top, T, dx) {       // gassho-zukuri: a steep thatched A-roof like praying hands, a lattice gable, drying racks
    const eave = top + h - 34;
    ctx.fillStyle = '#efe6d0'; ctx.fillRect(ox + 8, eave, w - 16, 34);
    ctx.fillStyle = '#3a2a1c'; for (const x of [8, w / 3, 2 * w / 3, w - 12]) ctx.fillRect(ox + x, eave, 4, 34); ctx.fillRect(ox + 8, eave + 14, w - 16, 3);
    shoji(ctx, ox + 14, eave + 4, 22, 22); shoji(ctx, ox + w - 40, eave + 4, 22, 22);
    ctx.fillStyle = b.roof; ctx.beginPath(); ctx.moveTo(ox - 10, eave + 4); ctx.lineTo(ox + w / 2 - 6, top - 16); ctx.lineTo(ox + w / 2 + 6, top - 16); ctx.lineTo(ox + w + 10, eave + 4); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(90,60,20,.5)'; ctx.lineWidth = 2; for (let r = 0; r < 7; r++) { const y = top - 8 + r * ((eave - top + 10) / 7); ctx.beginPath(); ctx.moveTo(ox + w / 2 - 6 - (y - top + 16) * 0.55, y); ctx.lineTo(ox + w / 2 + 6 + (y - top + 16) * 0.55, y); ctx.stroke(); }
    ctx.fillStyle = '#6a4a26'; ctx.fillRect(ox + w / 2 - 12, top + 4, 24, 20);                                                  // attic gable
    ctx.fillStyle = '#c0a070'; for (let x = -9; x <= 9; x += 6) ctx.fillRect(ox + w / 2 + x - 1, top + 6, 2, 16); ctx.fillRect(ox + w / 2 - 11, top + 14, 22, 2);
    ctx.fillStyle = '#5f8a3a'; for (let i = 0; i < 4; i++) ctx.fillRect(ox + w / 2 - 24 + i * 7, top + 28, 4, 10);                // hanging tea
    ctx.fillStyle = '#e8c15a'; for (let i = 0; i < 4; i++) ctx.fillRect(ox + w / 2 + 4 + i * 7, top + 28, 4, 10);                 // hanging grain
    ctx.fillStyle = '#4a3322'; ctx.fillRect(ox + w / 2 - 28, top + 26, 56, 2);
  },
  pagoda(ctx, b, w, h, ox, top, T, dx) {       // five tiers: stone base, vermilion pillars, white plaster, swept roofs, gold finial
    const tiers = 5, th = Math.floor((h - 14) / tiers);
    ctx.fillStyle = '#8a8a84'; ctx.fillRect(ox + 2, top + h - 8, w - 4, 8); ctx.fillStyle = '#a0a09a'; ctx.fillRect(ox + 6, top + h - 12, w - 12, 5);   // stone base
    for (let i = 0; i < tiers; i++) {
      const tw = w - 14 - i * 22, tx = ox + (w - tw) / 2, y = top + h - 12 - (i + 1) * th;
      ctx.fillStyle = '#f0e8d4'; ctx.fillRect(tx + 8, y + 12, tw - 16, th - 8);
      ctx.fillStyle = '#b8402a'; ctx.fillRect(tx + 8, y + 12, 4, th - 8); ctx.fillRect(tx + tw - 12, y + 12, 4, th - 8); ctx.fillRect(tx + 8, y + 12, tw - 16, 3);
      if (i > 0) { ctx.fillStyle = '#3a2a1c'; ctx.fillRect(tx + tw / 2 - 5, y + 18, 10, 10); ctx.fillStyle = '#ffd35a'; ctx.fillRect(tx + tw / 2 - 2, y + 20, 4, 4); }
      swept(ctx, tx - 6, tx + tw + 6, y + 14, y - 2, 8, b.roof);
    }
    ctx.fillStyle = '#e8c15a'; ctx.fillRect(ox + w / 2 - 2, top - 22, 4, 26); for (let k = 0; k < 4; k++) ctx.fillRect(ox + w / 2 - 6 + (k % 2), top - 18 + k * 5, 12 - (k % 2) * 2, 2);   // sorin finial
    ctx.fillStyle = '#b8402a'; ctx.fillRect(dx - 4, top + h - 36, 24, 4); lantern(ctx, dx - 12, top + h - 30); lantern(ctx, dx + 28, top + h - 30);
  },
  shoin(ctx, b, w, h, ox, top, T, dx) {        // shoin-zukuri hall: irimoya roof, shoji bays, engawa veranda and steps
    const rh = Math.round(h * 0.46);
    ctx.fillStyle = '#6a4a2c'; ctx.fillRect(ox + 2, top + rh - 4, w - 4, h - rh - 6);
    for (let x = 8; x < w - 20; x += 24) shoji(ctx, ox + x, top + rh + 4, 22, h - rh - 22);
    ctx.fillStyle = '#a8864a'; ctx.fillRect(ox - 4, top + h - 14, w + 8, 8); ctx.fillStyle = '#7a5a34'; ctx.fillRect(ox - 4, top + h - 6, w + 8, 3);   // engawa
    ctx.fillStyle = '#8a8a84'; ctx.fillRect(dx - 4, top + h - 4, 24, 4);                                                           // steps
    swept(ctx, ox - 4, ox + w + 4, top + rh + 6, top - 6, 18, b.roof);
    ctx.fillStyle = b.roof; ctx.beginPath(); ctx.moveTo(ox + w / 2 - 26, top + rh + 2); ctx.quadraticCurveTo(ox + w / 2 - 10, top + rh - 4, ox + w / 2, top - 14); ctx.quadraticCurveTo(ox + w / 2 + 10, top + rh - 4, ox + w / 2 + 26, top + rh + 2); ctx.closePath(); ctx.fill();   // karahafu gable
    ctx.fillStyle = '#f0e8d4'; ctx.beginPath(); ctx.arc(ox + w / 2, top + rh - 8, 5, 0, 7); ctx.fill();
  },
  sukiya(ctx, b, w, h, ox, top, T, dx) {       // sukiya-zukuri tea house: deep eaves, thin posts, bamboo blinds, stepping stones to a koi pond
    const rh = Math.round(h * 0.4), by = top + h - 26;
    ctx.fillStyle = '#4a82a8'; ctx.fillRect(ox + 2, top + h - 20, w - 4, 18); ctx.fillStyle = 'rgba(255,255,255,.35)'; for (let x = 12; x < w - 12; x += 26) ctx.fillRect(ox + x, top + h - 14, 10, 2);
    ctx.fillStyle = '#e8903a'; ctx.fillRect(ox + 34, top + h - 12, 7, 3); ctx.fillRect(ox + w - 52, top + h - 9, 7, 3); ctx.fillStyle = '#f4f0e0'; ctx.fillRect(ox + 52, top + h - 10, 5, 2);
    ctx.fillStyle = '#8a8a84'; for (const [sx, sy] of [[dx + 4, top + h - 22], [dx + 12, top + h - 14], [dx + 4, top + h - 6]]) { ctx.beginPath(); ctx.ellipse(sx, sy, 6, 3.5, 0, 0, 7); ctx.fill(); }   // stepping stones
    ctx.fillStyle = '#2a2018'; ctx.fillRect(ox + 8, top + rh + 6, w - 16, by - top - rh - 6);
    ctx.fillStyle = '#c8b27a'; ctx.fillRect(ox + 10, top + rh + 8, w - 20, 14);                                                  // bamboo blinds, half down
    ctx.fillStyle = '#9a8450'; for (let y = top + rh + 12; y < top + rh + 22; y += 4) ctx.fillRect(ox + 10, y, w - 20, 1);
    ctx.fillStyle = '#d8d0a8'; ctx.beginPath(); ctx.arc(ox + w / 2, top + rh + 34, 9, 0, 7); ctx.fill(); ctx.strokeStyle = '#5a3f26'; ctx.lineWidth = 2; ctx.stroke();   // round window
    ctx.fillStyle = '#b8a070'; ctx.fillRect(ox + 4, by, w - 8, 8); ctx.fillStyle = '#6a4a2c'; ctx.fillRect(ox + 4, by + 8, w - 8, 2);   // veranda
    ctx.fillStyle = '#6a4a2c'; for (const x of [8, w / 3, 2 * w / 3, w - 12]) ctx.fillRect(ox + x, top + rh, 3, by - top - rh);
    lantern(ctx, ox + 18, top + rh + 4);
    swept(ctx, ox - 8, ox + w + 8, top + rh + 8, top - 8, 14, b.roof, false);
    ctx.strokeStyle = 'rgba(0,0,0,.2)'; ctx.lineWidth = 1; for (let y = top; y < top + rh; y += 5) { ctx.beginPath(); ctx.moveTo(ox + 4, y); ctx.lineTo(ox + w - 4, y); ctx.stroke(); }   // cedar-bark layers
  },
  sakagura(ctx, b, w, h, ox, top, T, dx) {     // sake brewery: namako-kabe lattice walls, heavy tile roof, a cedar-bough ball and stacked barrels
    const rh = Math.round(h * 0.42);
    ctx.fillStyle = '#f0e8d4'; ctx.fillRect(ox + 2, top + rh, w - 4, h - rh);
    ctx.fillStyle = '#26262e'; ctx.fillRect(ox + 2, top + h - 30, w - 4, 30);                                                    // black lower wall
    ctx.strokeStyle = '#f0e8d4'; ctx.lineWidth = 2; for (let x = 4; x < w; x += 12) { ctx.beginPath(); ctx.moveTo(ox + x, top + h - 30); ctx.lineTo(ox + x, top + h); ctx.stroke(); } for (let y = top + h - 30; y < top + h; y += 12) { ctx.beginPath(); ctx.moveTo(ox + 2, y); ctx.lineTo(ox + w - 2, y); ctx.stroke(); }   // namako lattice
    ctx.fillStyle = '#4a3322'; ctx.fillRect(ox + 20, top + rh + 6, 18, 14); ctx.fillRect(ox + w - 38, top + rh + 6, 18, 14); ctx.fillStyle = '#f4ecd6'; ctx.fillRect(ox + 22, top + rh + 8, 14, 10); ctx.fillRect(ox + w - 36, top + rh + 8, 14, 10);
    swept(ctx, ox - 4, ox + w + 4, top + rh + 6, top - 4, 14, b.roof);
    ctx.fillStyle = '#4a6a2a'; ctx.beginPath(); ctx.arc(dx + 8, top + rh + 4, 9, 0, 7); ctx.fill(); ctx.fillStyle = '#6a8a3a'; ctx.beginPath(); ctx.arc(dx + 5, top + rh + 2, 4, 0, 7); ctx.fill(); ctx.fillStyle = '#5a3f26'; ctx.fillRect(dx + 7, top + rh - 6, 2, 6);   // sugidama
    for (const [bx, by] of [[ox + 6, top + h - 18], [ox + w - 24, top + h - 18], [ox + w - 14, top + h - 34]]) { ctx.fillStyle = '#b88a4a'; ctx.fillRect(bx, by, 16, 18); ctx.fillStyle = '#6a4a26'; ctx.fillRect(bx, by + 4, 16, 2); ctx.fillRect(bx, by + 12, 16, 2); ctx.fillStyle = '#e8e0c8'; ctx.fillRect(bx + 4, by + 7, 8, 4); }   // taru barrels
    ctx.fillStyle = '#f0e8d4'; ctx.fillRect(dx - 2, top + h - 26, 20, 26); ctx.fillStyle = '#2a2a3a'; for (let i = 0; i < 3; i++) ctx.fillRect(dx + i * 6, top + h - 26, 5, 18);   // noren
  },
  boathouse(ctx, b, w, h, ox, top, T, dx) {    // v0.21.8 Boathouse: a plank shed on stilts with a wide arched boat door, a hull on racks, an anchor sign, nets and a lantern
    const rh = Math.round(h * 0.46), wy = top + rh;
    ctx.fillStyle = '#7d8a96'; ctx.fillRect(ox + 2, wy, w - 4, h - rh);
    ctx.strokeStyle = 'rgba(40,50,60,.45)'; ctx.lineWidth = 1.4; for (let y = wy + 8; y < top + h; y += 8) { ctx.beginPath(); ctx.moveTo(ox + 2, y); ctx.lineTo(ox + w - 2, y); ctx.stroke(); }
    ctx.fillStyle = '#3a2f26'; for (let x = 8; x < w - 4; x += 22) ctx.fillRect(ox + x, top + h - 8, 5, 8);                 // stilts
    swept(ctx, ox - 6, ox + w + 6, wy + 8, top - 6, 16, b.roof);
    ctx.fillStyle = '#2a2018'; ctx.beginPath(); ctx.moveTo(dx - 14, top + h); ctx.lineTo(dx - 14, top + h - 30); ctx.quadraticCurveTo(dx + 8, top + h - 54, dx + 30, top + h - 30); ctx.lineTo(dx + 30, top + h); ctx.fill();   // the arched door
    ctx.fillStyle = '#5a3f26'; ctx.fillRect(dx - 14, top + h - 4, 44, 4); ctx.fillStyle = '#9a6a3a'; ctx.fillRect(dx - 12, top + h - 28, 3, 24); ctx.fillRect(dx + 26, top + h - 28, 3, 24);
    ctx.fillStyle = '#d9d0b8'; ctx.beginPath(); ctx.ellipse(dx + 8, top + h - 10, 14, 6, 0, 0, 7); ctx.fill(); ctx.fillStyle = '#3f6a8a'; ctx.beginPath(); ctx.ellipse(dx + 8, top + h - 8, 12, 3.5, 0, 0, 7); ctx.fill();   // a little boat inside
    ctx.fillStyle = '#8a5a30'; ctx.beginPath(); ctx.moveTo(ox + 8, top + h - 6); ctx.quadraticCurveTo(ox + 28, top + h - 26, ox + 50, top + h - 6); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#5a3a1e'; ctx.fillRect(ox + 8, top + h - 8, 42, 3);   // an overturned hull on racks
    ctx.fillStyle = '#4a3322'; ctx.fillRect(ox + 12, top + h - 6, 3, 6); ctx.fillRect(ox + 44, top + h - 6, 3, 6);
    ctx.strokeStyle = '#2f4a5a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(ox + w - 22, wy + 16, 6, 0, 7); ctx.moveTo(ox + w - 22, wy + 4); ctx.lineTo(ox + w - 22, wy + 34); ctx.moveTo(ox + w - 30, wy + 12); ctx.lineTo(ox + w - 14, wy + 12); ctx.moveTo(ox + w - 30, wy + 28); ctx.quadraticCurveTo(ox + w - 22, wy + 38, ox + w - 14, wy + 28); ctx.stroke();   // an anchor sign
    ctx.strokeStyle = '#c8b27a'; ctx.lineWidth = 1; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(ox + w - 62, wy + 10 + i * 5); ctx.lineTo(ox + w - 40, wy + 10 + i * 5); ctx.moveTo(ox + w - 62 + i * 6, wy + 8); ctx.lineTo(ox + w - 62 + i * 6, wy + 30); ctx.stroke(); }   // a hanging net
    ctx.fillStyle = '#ffd36a'; ctx.beginPath(); ctx.arc(dx + 36, wy + 14, 4, 0, 7); ctx.fill(); ctx.fillStyle = '#4a3322'; ctx.fillRect(dx + 35, wy + 6, 2, 4);
  },
  // v0.22.2 boathouses of other shapes: a slipway (small, open cradle), a dock shed (long, low, painted ribbons), a rope loft (thatch and a hanging outrigger), a quay house (stone customs arch)
  // v0.22.3 Porto Arsenale: a Roman forum (pediment and columns) and the arcaded Arsenal with gondola prows and twelve pennants
  forum(ctx, b, w, h, ox, top, T, dx) {
    ctx.fillStyle = '#e8dcc0'; ctx.fillRect(ox + 2, top + 16, w - 4, h - 16);
    ctx.fillStyle = b.roof; ctx.beginPath(); ctx.moveTo(ox - 2, top + 18); ctx.lineTo(ox + w / 2, top - 4); ctx.lineTo(ox + w + 2, top + 18); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#f6efd8'; ctx.fillRect(ox + 2, top + 16, w - 4, 5);
    for (let x = ox + 8; x < ox + w - 6; x += 16) { ctx.fillStyle = '#fffaf0'; ctx.fillRect(x, top + 21, 6, h - 21); ctx.fillStyle = 'rgba(80,66,46,.3)'; ctx.fillRect(x + 4, top + 21, 2, h - 21); }
    ctx.fillStyle = '#2a2018'; ctx.fillRect(dx - 9, top + h - 26, 20, 26);
  },
  arsenal(ctx, b, w, h, ox, top, T, dx) {
    ctx.fillStyle = '#b08a68'; ctx.fillRect(ox + 2, top + 10, w - 4, h - 10);
    ctx.fillStyle = b.roof; ctx.fillRect(ox - 4, top + 4, w + 8, 10);
    for (let x = ox + 10; x < ox + w - 20; x += 22) { ctx.fillStyle = '#2a2018'; ctx.beginPath(); ctx.moveTo(x, top + h); ctx.lineTo(x, top + h - 20); ctx.quadraticCurveTo(x + 9, top + h - 32, x + 18, top + h - 20); ctx.lineTo(x + 18, top + h); ctx.fill(); }   // arched ship bays
    const cs = ['#15151c', '#a8222a', '#1c2a3a', '#8a1a1a', '#2a4a8a', '#e8e4d8']; for (let i = 0; i < 12; i++) { ctx.fillStyle = cs[i % 6]; ctx.fillRect(ox + 6 + i * ((w - 20) / 11), top - 2, 6, 5); ctx.fillStyle = '#4a3220'; ctx.fillRect(ox + 5 + i * ((w - 20) / 11), top - 2, 1.5, 9); }   // a pennant for every ship
    ctx.fillStyle = '#d9a933'; ctx.fillRect(dx - 6, top + 14, 14, 5);
  },
  slipway(ctx, b, w, h, ox, top, T, dx) {
    ctx.fillStyle = '#9a8a6a'; ctx.fillRect(ox + 2, top + h * 0.45, w - 4, h * 0.55);
    ctx.fillStyle = b.roof; ctx.beginPath(); ctx.moveTo(ox - 4, top + h * 0.5); ctx.lineTo(ox + w / 2, top - 4); ctx.lineTo(ox + w + 4, top + h * 0.5); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#2a2018'; ctx.fillRect(dx - 12, top + h - 30, 28, 30); ctx.fillStyle = '#6a8a9a'; ctx.beginPath(); ctx.moveTo(dx - 12, top + h); ctx.lineTo(dx + 16, top + h); ctx.lineTo(dx + 24, top + h + 8); ctx.lineTo(dx - 20, top + h + 8); ctx.fill();   // the ramp into the water
    ctx.fillStyle = '#8a5a30'; ctx.beginPath(); ctx.moveTo(dx - 8, top + h - 4); ctx.quadraticCurveTo(dx + 2, top + h - 22, dx + 12, top + h - 4); ctx.fill();
  },
  dockshed(ctx, b, w, h, ox, top, T, dx) {
    ctx.fillStyle = '#c8b890'; ctx.fillRect(ox + 2, top + h * 0.35, w - 4, h * 0.65);
    ctx.fillStyle = b.roof; ctx.fillRect(ox - 6, top + h * 0.2, w + 12, h * 0.2);
    for (let i = 0; i < 6; i++) { ctx.fillStyle = ['#c4406a', '#f0c040', '#3aa0a8'][i % 3]; ctx.fillRect(ox + 4 + i * ((w - 16) / 5), top + h * 0.4, 5, 16); }   // painted ribbons
    ctx.fillStyle = '#2a2018'; ctx.fillRect(dx - 14, top + h - 28, 30, 28); ctx.fillStyle = '#5a3f26'; ctx.fillRect(dx - 14, top + h - 4, 30, 4);
  },
  ropeloft(ctx, b, w, h, ox, top, T, dx) {
    ctx.fillStyle = '#b89a6a'; ctx.fillRect(ox + 4, top + h * 0.38, w - 8, h * 0.62);
    ctx.fillStyle = '#d8c070'; ctx.beginPath(); ctx.moveTo(ox - 4, top + h * 0.45); ctx.lineTo(ox + w * 0.5, top - 6); ctx.lineTo(ox + w + 4, top + h * 0.45); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#d97a50'; ctx.beginPath(); ctx.ellipse(ox + w * 0.5, top + h * 0.33, 22, 4, 0, 0, 7); ctx.fill();   // an outrigger hung under the ridge
    ctx.strokeStyle = '#8a6a3a'; ctx.lineWidth = 3; for (const x of [ox + 10, ox + w - 14]) { ctx.beginPath(); ctx.arc(x, top + h - 12, 7, 0, 7); ctx.stroke(); }   // rope coils
    ctx.fillStyle = '#2a2018'; ctx.fillRect(dx - 10, top + h - 26, 22, 26);
  },
  // v0.27.4 Maravel (Sri Lanka inspired, DRAFT): a white dagoba, a red-tiled walawwa with a pillared verandah, a stilt house over the shallows, a tiered tea pavilion and the Robot Guild's gantry hangar
  dagoba(ctx, b, w, h, ox, top, T, dx) {
    ctx.fillStyle = '#d8d0bc'; ctx.fillRect(ox, top + h * 0.8, w, h * 0.2); ctx.fillStyle = '#c0b8a4'; ctx.fillRect(ox + 4, top + h * 0.72, w - 8, h * 0.1);
    ctx.fillStyle = '#f6f2ea'; ctx.beginPath(); ctx.moveTo(ox + w * 0.1, top + h * 0.74); ctx.quadraticCurveTo(ox + w * 0.1, top + h * 0.2, ox + w / 2, top + h * 0.2); ctx.quadraticCurveTo(ox + w * 0.9, top + h * 0.2, ox + w * 0.9, top + h * 0.74); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(120,110,90,.25)'; ctx.beginPath(); ctx.moveTo(ox + w * 0.62, top + h * 0.3); ctx.quadraticCurveTo(ox + w * 0.9, top + h * 0.3, ox + w * 0.9, top + h * 0.74); ctx.lineTo(ox + w * 0.62, top + h * 0.74); ctx.fill();
    ctx.fillStyle = '#e8e0cc'; ctx.fillRect(ox + w / 2 - 9, top + h * 0.1, 18, h * 0.12); ctx.fillStyle = '#d9a933'; ctx.beginPath(); ctx.moveTo(ox + w / 2 - 6, top + h * 0.1); ctx.lineTo(ox + w / 2, top - 6); ctx.lineTo(ox + w / 2 + 6, top + h * 0.1); ctx.fill();
    ctx.fillStyle = '#2a2018'; ctx.beginPath(); ctx.moveTo(dx - 8, top + h); ctx.lineTo(dx - 8, top + h * 0.86); ctx.quadraticCurveTo(dx, top + h * 0.74, dx + 8, top + h * 0.86); ctx.lineTo(dx + 8, top + h); ctx.fill();
    ctx.fillStyle = '#ffd36a'; for (let x = ox + 10; x < ox + w - 6; x += 16) { ctx.beginPath(); ctx.arc(x, top + h * 0.78, 2.2, 0, 7); ctx.fill(); }
  },
  walawwa(ctx, b, w, h, ox, top, T, dx) {
    ctx.fillStyle = '#efe4cc'; ctx.fillRect(ox + 2, top + h * 0.4, w - 4, h * 0.6);
    ctx.fillStyle = b.roof; ctx.beginPath(); ctx.moveTo(ox - 8, top + h * 0.52); ctx.lineTo(ox + w * 0.16, top + 2); ctx.lineTo(ox + w * 0.84, top + 2); ctx.lineTo(ox + w + 8, top + h * 0.52); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(60,20,10,.35)'; ctx.lineWidth = 1; for (let y = top + 8; y < top + h * 0.5; y += 6) { ctx.beginPath(); ctx.moveTo(ox - 6 + (y - top) * 0.2, y); ctx.lineTo(ox + w + 6 - (y - top) * 0.2, y); ctx.stroke(); }
    ctx.fillStyle = '#d8c8a8'; ctx.fillRect(ox - 2, top + h * 0.5, w + 4, 5);
    for (let x = ox + 8; x < ox + w - 6; x += 16) { ctx.fillStyle = '#fffaf0'; ctx.fillRect(x, top + h * 0.55, 5, h * 0.45); ctx.fillStyle = 'rgba(80,66,46,.3)'; ctx.fillRect(x + 3, top + h * 0.55, 2, h * 0.45); }
    ctx.fillStyle = '#2a2018'; ctx.fillRect(dx - 8, top + h - 26, 18, 26); ctx.fillStyle = '#6a4a2a'; ctx.fillRect(ox + 2, top + h - 4, w - 4, 4);
  },
  stilt(ctx, b, w, h, ox, top, T, dx) {
    ctx.fillStyle = 'rgba(70,150,190,.55)'; ctx.fillRect(ox - 2, top + h * 0.86, w + 4, h * 0.14);
    ctx.fillStyle = '#6a4a2a'; for (let x = ox + 6; x < ox + w - 4; x += 14) ctx.fillRect(x, top + h * 0.6, 4, h * 0.4);
    ctx.fillStyle = '#9a7a4a'; ctx.fillRect(ox + 2, top + h * 0.56, w - 4, 6);
    ctx.fillStyle = '#d8b878'; ctx.fillRect(ox + 8, top + h * 0.3, w - 16, h * 0.28);
    ctx.fillStyle = b.roof; ctx.beginPath(); ctx.moveTo(ox - 2, top + h * 0.34); ctx.lineTo(ox + w / 2, top - 2); ctx.lineTo(ox + w + 2, top + h * 0.34); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(60,40,10,.4)'; ctx.lineWidth = 1; for (let i = 1; i < 5; i++) { ctx.beginPath(); ctx.moveTo(ox + w / 2 - i * 9, top + i * 6); ctx.lineTo(ox + w / 2 + i * 9, top + i * 6); ctx.stroke(); }
    ctx.fillStyle = '#2a2018'; ctx.fillRect(dx - 5, top + h * 0.36, 11, h * 0.22);
    ctx.strokeStyle = '#8a6a3a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(dx + 12, top + h * 0.58); ctx.lineTo(dx + 12, top + h); ctx.moveTo(dx + 20, top + h * 0.58); ctx.lineTo(dx + 20, top + h); for (let y = top + h * 0.66; y < top + h; y += 8) { ctx.moveTo(dx + 12, y); ctx.lineTo(dx + 20, y); } ctx.stroke();
  },
  // v0.30 Lienhoa (Vietnam inspired, DRAFT): an ochre shophouse with green shutters and hanging lanterns, and a one-pillar lotus pagoda standing in its pond
  ochre(ctx, b, w, h, ox, top, T, dx) {
    ctx.fillStyle = '#e6bf56'; ctx.fillRect(ox + 2, top + h * 0.34, w - 4, h * 0.66);
    ctx.fillStyle = 'rgba(110,70,20,.18)'; ctx.fillRect(ox + w - 12, top + h * 0.34, 10, h * 0.66);
    ctx.fillStyle = b.roof; ctx.beginPath(); ctx.moveTo(ox - 6, top + h * 0.4); ctx.lineTo(ox + 8, top + 4); ctx.lineTo(ox + w - 8, top + 4); ctx.lineTo(ox + w + 6, top + h * 0.4); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(30,50,30,.35)'; ctx.lineWidth = 1; for (let y = top + 10; y < top + h * 0.38; y += 5) { ctx.beginPath(); ctx.moveTo(ox + (y - top) * 0.3, y); ctx.lineTo(ox + w - (y - top) * 0.3, y); ctx.stroke(); }
    ctx.fillStyle = '#3f7a4a'; for (let x = ox + 10; x < ox + w - 18; x += 24) { ctx.fillRect(x, top + h * 0.48, 7, h * 0.22); ctx.fillRect(x + 11, top + h * 0.48, 7, h * 0.22); }
    ctx.fillStyle = '#d8402a'; for (let x = ox + 14; x < ox + w - 8; x += 28) { ctx.beginPath(); ctx.ellipse(x, top + h * 0.42, 4, 5, 0, 0, 7); ctx.fill(); }
    ctx.fillStyle = '#2a2018'; ctx.fillRect(dx - 8, top + h - 26, 18, 26); ctx.fillStyle = '#3f7a4a'; ctx.fillRect(dx - 12, top + h - 30, 26, 4);
  },
  lotus(ctx, b, w, h, ox, top, T, dx) {
    ctx.fillStyle = 'rgba(70,150,170,.6)'; ctx.fillRect(ox, top + h * 0.7, w, h * 0.3);
    ctx.fillStyle = '#e88aa8'; for (const x of [ox + 8, ox + 22, ox + w - 14, ox + w - 28]) { ctx.beginPath(); ctx.ellipse(x, top + h * 0.9, 6, 3, 0, 0, 7); ctx.fill(); }
    ctx.fillStyle = '#b8b0a0'; ctx.fillRect(ox + w / 2 - 7, top + h * 0.5, 14, h * 0.4);
    ctx.fillStyle = '#7a3a28'; ctx.fillRect(ox + w / 2 - 20, top + h * 0.34, 40, h * 0.18);
    ctx.fillStyle = '#c8402a'; ctx.beginPath(); ctx.moveTo(ox + w / 2 - 30, top + h * 0.36); ctx.quadraticCurveTo(ox + w / 2 - 14, top + h * 0.34, ox + w / 2, top + h * 0.08); ctx.quadraticCurveTo(ox + w / 2 + 14, top + h * 0.34, ox + w / 2 + 30, top + h * 0.36); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#d9a933'; ctx.fillRect(ox + w / 2 - 2, top, 4, h * 0.1);
    ctx.fillStyle = '#9a9488'; ctx.fillRect(dx - 10, top + h - 12, 22, 12); ctx.fillStyle = '#6a6458'; ctx.fillRect(dx - 6, top + h - 12, 14, 4);
  },
  // v0.31 The Tidegate (Indonesia inspired, DRAFT): a joglo pavilion, an open timber hall under a tall stepped roof on four carved posts
  joglo(ctx, b, w, h, ox, top, T, dx) {
    ctx.fillStyle = '#6a4a2e'; ctx.fillRect(ox + 4, top + h * 0.82, w - 8, h * 0.18);
    ctx.fillStyle = '#3a2a1c'; ctx.fillRect(ox + 10, top + h * 0.5, w - 20, h * 0.34);
    ctx.fillStyle = '#8a5a34'; for (const x of [ox + 12, ox + w * 0.36, ox + w * 0.62, ox + w - 18]) ctx.fillRect(x, top + h * 0.46, 6, h * 0.38);
    ctx.fillStyle = b.roof; ctx.beginPath(); ctx.moveTo(ox - 8, top + h * 0.5); ctx.lineTo(ox + w * 0.14, top + h * 0.3); ctx.lineTo(ox + w * 0.86, top + h * 0.3); ctx.lineTo(ox + w + 8, top + h * 0.5); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#a86a3a'; ctx.beginPath(); ctx.moveTo(ox + w * 0.2, top + h * 0.3); ctx.lineTo(ox + w * 0.32, top + h * 0.14); ctx.lineTo(ox + w * 0.68, top + h * 0.14); ctx.lineTo(ox + w * 0.8, top + h * 0.3); ctx.closePath(); ctx.fill();
    ctx.fillStyle = b.roof; ctx.beginPath(); ctx.moveTo(ox + w * 0.32, top + h * 0.14); ctx.lineTo(ox + w / 2, top - 2); ctx.lineTo(ox + w * 0.68, top + h * 0.14); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#d9a933'; ctx.fillRect(ox + w / 2 - 2, top - 8, 4, 8);
    ctx.fillStyle = '#2a2018'; ctx.fillRect(dx - 9, top + h - 26, 20, 26);
  },
  teahouse(ctx, b, w, h, ox, top, T, dx) {
    ctx.fillStyle = '#f0e6c8'; ctx.fillRect(ox + 4, top + h * 0.46, w - 8, h * 0.54);
    ctx.fillStyle = b.roof; ctx.beginPath(); ctx.moveTo(ox - 6, top + h * 0.5); ctx.lineTo(ox + 4, top + h * 0.38); ctx.lineTo(ox + w - 4, top + h * 0.38); ctx.lineTo(ox + w + 6, top + h * 0.5); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#6a9a58'; ctx.beginPath(); ctx.moveTo(ox + 8, top + h * 0.38); ctx.lineTo(ox + 16, top + h * 0.2); ctx.lineTo(ox + w - 16, top + h * 0.2); ctx.lineTo(ox + w - 8, top + h * 0.38); ctx.closePath(); ctx.fill();
    ctx.fillStyle = b.roof; ctx.beginPath(); ctx.moveTo(ox + 14, top + h * 0.2); ctx.lineTo(ox + w / 2, top - 4); ctx.lineTo(ox + w - 14, top + h * 0.2); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#c4406a'; for (const x of [ox + 10, ox + w - 14]) { ctx.beginPath(); ctx.arc(x, top + h * 0.58, 4, 0, 7); ctx.fill(); }
    ctx.fillStyle = '#2a2018'; ctx.fillRect(dx - 8, top + h - 26, 18, 26); ctx.fillStyle = '#e8c870'; ctx.fillRect(dx - 12, top + h * 0.5, 26, 5);
  },
  gantry(ctx, b, w, h, ox, top, T, dx) {
    ctx.fillStyle = '#8a94a8'; ctx.fillRect(ox + 2, top + h * 0.3, w - 4, h * 0.7);
    ctx.fillStyle = b.roof; ctx.fillRect(ox - 2, top + h * 0.22, w + 4, h * 0.1);
    ctx.strokeStyle = '#e8b830'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(ox + 10, top + h * 0.22); ctx.lineTo(ox + 10, top - 4); ctx.lineTo(ox + w - 10, top - 4); ctx.lineTo(ox + w - 10, top + h * 0.22); ctx.moveTo(ox + 10, top - 4); ctx.lineTo(ox + w - 10, top + h * 0.22); ctx.stroke();
    ctx.fillStyle = '#e8b830'; ctx.fillRect(ox + w * 0.5 - 3, top - 2, 6, 14); ctx.fillStyle = '#c0c0c0'; ctx.fillRect(ox + w * 0.5 - 6, top + 12, 12, 4);
    ctx.fillStyle = '#3a4252'; ctx.fillRect(dx - 18, top + h - 38, 36, 38); ctx.strokeStyle = '#5a6272'; ctx.lineWidth = 2; for (let y = top + h - 34; y < top + h; y += 8) { ctx.beginPath(); ctx.moveTo(dx - 18, y); ctx.lineTo(dx + 18, y); ctx.stroke(); }
    ctx.fillStyle = '#d8402a'; ctx.beginPath(); ctx.arc(ox + 26, top + h * 0.55, 10, 0, 7); ctx.fill(); ctx.fillStyle = '#fff'; ctx.fillRect(ox + 21, top + h * 0.55 - 4, 10, 8); ctx.fillStyle = '#d8402a'; for (let i = 0; i < 3; i++) ctx.fillRect(ox + 22 + i * 3, top + h * 0.55 - 6, 2, 4);
    ctx.fillStyle = '#d8c8a0'; for (let x = ox + 48; x < ox + w - 28; x += 24) { ctx.fillRect(x, top + h * 0.45, 14, 22); ctx.fillStyle = '#d8402a'; ctx.fillRect(x + 2, top + h * 0.45 + 2, 10, 4); ctx.fillStyle = '#d8c8a0'; }
  },
  voltmill(ctx, b, w, h, ox, top, T, dx) {       // v0.23 Voltgard: a brick mill with a copper coil tower, a glass sphere and sparks
    ctx.fillStyle = '#8a5a44'; ctx.fillRect(ox + 2, top + 22, w - 4, h - 22);
    ctx.strokeStyle = 'rgba(40,24,18,.4)'; ctx.lineWidth = 1.2; for (let y = top + 30; y < top + h; y += 9) { ctx.beginPath(); ctx.moveTo(ox + 2, y); ctx.lineTo(ox + w - 2, y); ctx.stroke(); }
    ctx.fillStyle = b.roof; ctx.fillRect(ox - 2, top + 16, w + 4, 9);
    const tx = ox + w * 0.72;
    ctx.fillStyle = '#b87333'; ctx.fillRect(tx - 7, top - 4, 14, 24);
    ctx.strokeStyle = '#6a3a1a'; ctx.lineWidth = 2; for (let y = top; y < top + 18; y += 5) { ctx.beginPath(); ctx.moveTo(tx - 7, y); ctx.lineTo(tx + 7, y + 3); ctx.stroke(); }   // the copper coil
    ctx.fillStyle = 'rgba(160,220,255,.85)'; ctx.beginPath(); ctx.arc(tx, top - 10, 9, 0, 7); ctx.fill(); ctx.strokeStyle = '#2a6a9a'; ctx.lineWidth = 1.5; ctx.stroke();   // the glass sphere
    ctx.strokeStyle = '#ffe36a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(tx - 4, top - 14); ctx.lineTo(tx + 1, top - 10); ctx.lineTo(tx - 2, top - 8); ctx.lineTo(tx + 4, top - 4); ctx.stroke();   // a bolt inside
    ctx.fillStyle = '#ffe36a'; for (const [sx, sy] of [[tx - 16, top - 6], [tx + 15, top - 12], [tx + 12, top + 2]]) ctx.fillRect(sx, sy, 3, 3);   // sparks
    ctx.fillStyle = '#2a2018'; ctx.fillRect(dx - 11, top + h - 26, 22, 26);
    ctx.fillStyle = '#ffe36a'; ctx.fillRect(ox + 14, top + 34, 10, 10); ctx.fillRect(ox + 32, top + 34, 10, 10);   // lit windows
  },
  wardhall(ctx, b, w, h, ox, top, T, dx) {       // v0.23 Voltgard: a pale hall with a hexagon grid of light across the front and a halo over the door
    ctx.fillStyle = '#ecebe2'; ctx.fillRect(ox + 2, top + 14, w - 4, h - 14);
    ctx.fillStyle = b.roof; ctx.beginPath(); ctx.moveTo(ox - 4, top + 18); ctx.lineTo(ox + w / 2, top - 4); ctx.lineTo(ox + w + 4, top + 18); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(70,200,225,.75)'; ctx.lineWidth = 1.5;
    for (let cx = ox + 14; cx < ox + w - 8; cx += 18) for (let cy = top + 30; cy < top + h - 12; cy += 16) { ctx.beginPath(); for (let k = 0; k < 6; k++) { const a = Math.PI / 3 * k; const px = cx + Math.cos(a) * 8, py = cy + Math.sin(a) * 8; k ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } ctx.closePath(); ctx.stroke(); }   // the Radiant Grid
    ctx.strokeStyle = 'rgba(120,230,245,.9)'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(dx + 3, top + h - 34, 12, Math.PI, 0); ctx.stroke();   // a halo
    ctx.fillStyle = '#2a2018'; ctx.fillRect(dx - 11, top + h - 26, 22, 26);
  },
  velvet(ctx, b, w, h, ox, top, T, dx) {         // v0.23.1 Voltgard: a plum hall trimmed in gold with a velvet curtain over the door
    ctx.fillStyle = '#5a3a6a'; ctx.fillRect(ox + 2, top + 14, w - 4, h - 14);
    ctx.fillStyle = b.roof; ctx.beginPath(); ctx.moveTo(ox - 4, top + 16); ctx.lineTo(ox + w / 2, top - 4); ctx.lineTo(ox + w + 4, top + 16); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#d9a933'; ctx.fillRect(ox + 2, top + 14, w - 4, 3); ctx.fillRect(ox + 2, top + h - 4, w - 4, 3);
    ctx.fillStyle = '#ffe9a0'; for (const fx of [0.2, 0.8]) { ctx.fillRect(ox + w * fx - 5, top + 24, 10, 14); }   // candle-lit windows
    ctx.fillStyle = '#7a1a3a'; ctx.beginPath(); ctx.moveTo(dx - 13, top + h); ctx.lineTo(dx - 13, top + h - 26); ctx.quadraticCurveTo(dx + 2, top + h - 40, dx + 17, top + h - 26); ctx.lineTo(dx + 17, top + h); ctx.fill();   // the curtain
    ctx.strokeStyle = '#d9a933'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(dx + 2, top + h - 34); ctx.lineTo(dx + 2, top + h); ctx.stroke();
  },
  quayhouse(ctx, b, w, h, ox, top, T, dx) {
    ctx.fillStyle = '#8a8e96'; ctx.fillRect(ox + 2, top + 8, w - 4, h - 8);
    ctx.strokeStyle = 'rgba(40,44,52,.4)'; ctx.lineWidth = 1.2; for (let y = top + 18; y < top + h; y += 9) { ctx.beginPath(); ctx.moveTo(ox + 2, y); ctx.lineTo(ox + w - 2, y); ctx.stroke(); }
    ctx.fillStyle = b.roof; for (let x = ox + 2; x < ox + w - 8; x += 14) ctx.fillRect(x, top, 9, 10);   // crenellations
    ctx.fillStyle = '#2a2018'; ctx.beginPath(); ctx.moveTo(dx - 14, top + h); ctx.lineTo(dx - 14, top + h - 24); ctx.quadraticCurveTo(dx + 2, top + h - 46, dx + 18, top + h - 24); ctx.lineTo(dx + 18, top + h); ctx.fill();
    ctx.fillStyle = '#c8a040'; ctx.fillRect(ox + w - 22, top + 20, 12, 10);   // the toll board
  },
  eyrie(ctx, b, w, h, ox, top, T, dx) {         // v0.22 Hawkfall: a tall stone tower with a perch deck, pole tips, feather banners, a small cone roof and arched windows
    const bx = ox + 6, bw = w - 12, by = top + 18;
    ctx.fillStyle = '#b9aa8c'; ctx.fillRect(bx, by, bw, h - 18);
    ctx.strokeStyle = 'rgba(80,66,46,.4)'; ctx.lineWidth = 1.2; for (let y = by + 8; y < top + h; y += 9) { ctx.beginPath(); ctx.moveTo(bx, y); ctx.lineTo(bx + bw, y); ctx.stroke(); for (let x = bx + ((y / 9) % 2 ? 6 : 14); x < bx + bw; x += 16) { ctx.beginPath(); ctx.moveTo(x, y - 9); ctx.lineTo(x, y); ctx.stroke(); } }
    ctx.fillStyle = 'rgba(60,46,30,.28)'; ctx.fillRect(bx + bw - 8, by, 8, h - 18);
    ctx.fillStyle = '#7a5a34'; ctx.fillRect(ox - 2, top + 12, w + 4, 9); ctx.fillStyle = '#5a3f22'; ctx.fillRect(ox - 2, top + 19, w + 4, 3);   // the perch deck
    for (let x = ox + 6; x < ox + w - 4; x += 16) { ctx.fillStyle = '#4a3220'; ctx.fillRect(x, top + 2, 3, 11); ctx.fillStyle = '#e8dcc0'; ctx.beginPath(); ctx.arc(x + 1.5, top + 2, 2.4, 0, 7); ctx.fill(); }   // perch poles
    ctx.fillStyle = b.roof; ctx.beginPath(); ctx.moveTo(ox + w * 0.3, top + 12); ctx.lineTo(ox + w / 2, top - 12); ctx.lineTo(ox + w * 0.7, top + 12); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,.3)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(ox + w / 2, top - 12); ctx.lineTo(ox + w / 2, top + 12); ctx.stroke();
    ctx.fillStyle = '#c0583a'; ctx.beginPath(); ctx.moveTo(ox + w / 2, top - 12); ctx.lineTo(ox + w / 2 + 14, top - 8); ctx.lineTo(ox + w / 2, top - 4); ctx.fill();   // a pennant
    ctx.fillStyle = '#2a2018'; for (const fx of [0.22, 0.78]) { const wx = ox + w * fx - 5; ctx.beginPath(); ctx.moveTo(wx, by + 34); ctx.lineTo(wx, by + 18); ctx.quadraticCurveTo(wx + 5, by + 10, wx + 10, by + 18); ctx.lineTo(wx + 10, by + 34); ctx.fill(); }   // arched windows
    ctx.fillStyle = '#2a2018'; ctx.beginPath(); ctx.moveTo(dx + 8, top + h - 36); ctx.lineTo(dx - 4, top + h - 30); ctx.lineTo(dx + 8, top + h - 32); ctx.lineTo(dx + 20, top + h - 30); ctx.closePath(); ctx.fill();   // a hawk over the door
  },
  perch(ctx, b, w, h, ox, top, T, dx) {         // v0.22 Hawkfall: a low timber house with a swept thatch roof, a long perch rail along the front and a feathered ridge
    const rh = Math.round(h * 0.5), wy = top + rh;
    ctx.fillStyle = '#c7a878'; ctx.fillRect(ox + 2, wy, w - 4, h - rh);
    ctx.strokeStyle = 'rgba(90,64,36,.5)'; ctx.lineWidth = 1.2; for (let x = ox + 10; x < ox + w - 4; x += 10) { ctx.beginPath(); ctx.moveTo(x, wy); ctx.lineTo(x, top + h); ctx.stroke(); }
    swept(ctx, ox - 6, ox + w + 6, wy + 8, top - 4, 16, b.roof);
    ctx.strokeStyle = '#e8dcc0'; ctx.lineWidth = 1.6; for (let x = ox + 10; x < ox + w - 6; x += 12) { ctx.beginPath(); ctx.moveTo(x, top + 2); ctx.lineTo(x + 3, top - 6); ctx.stroke(); }   // feathers along the ridge
    ctx.fillStyle = '#5a3f22'; ctx.fillRect(ox + 2, top + h - 12, w - 4, 3); for (let x = ox + 8; x < ox + w - 6; x += 22) ctx.fillRect(x, top + h - 12, 3, 12);   // the perch rail
    for (let x = ox + 14; x < ox + w - 10; x += 34) { ctx.fillStyle = '#8a6a4a'; ctx.beginPath(); ctx.ellipse(x, top + h - 17, 4, 5, 0, 0, 7); ctx.fill(); ctx.fillStyle = '#e8dcc0'; ctx.beginPath(); ctx.arc(x - 2, top + h - 22, 2.4, 0, 7); ctx.fill(); }   // little hawks on it
    ctx.fillStyle = '#2a2018'; for (let x = ox + 14; x < ox + w - 30; x += 40) if (Math.abs(x - dx) > 20) ctx.fillRect(x, wy + 10, 10, 12);
  },
  burrow(ctx, b, w, h, ox, top, T, dx) {       // v0.22.1 Foxhollow: an earth mound house with a grassy crown, a round door, a window slit, a chimney and strings of paper lanterns
    const cx = ox + w / 2, by = top + h;
    ctx.fillStyle = b.roof; ctx.beginPath(); ctx.moveTo(ox + 2, by); ctx.quadraticCurveTo(ox + 2, top + 8, cx, top + 6); ctx.quadraticCurveTo(ox + w - 2, top + 8, ox + w - 2, by); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,.18)'; ctx.beginPath(); ctx.moveTo(cx + w * 0.18, by); ctx.quadraticCurveTo(ox + w - 2, top + 14, ox + w - 2, by); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#5a8a3a'; ctx.beginPath(); ctx.moveTo(ox + w * 0.16, top + 26); ctx.quadraticCurveTo(cx, top - 2, ox + w * 0.84, top + 26); ctx.quadraticCurveTo(cx, top + 14, ox + w * 0.16, top + 26); ctx.fill();   // the grassy crown
    ctx.strokeStyle = '#3f6a28'; ctx.lineWidth = 1.4; for (let i = 0; i < 9; i++) { const gx = ox + w * (0.26 + i * 0.06); ctx.beginPath(); ctx.moveTo(gx, top + 16 + Math.abs(i - 4) * 2.4); ctx.lineTo(gx + 2, top + 10 + Math.abs(i - 4) * 2.4); ctx.stroke(); }
    ctx.fillStyle = '#6a5a4a'; ctx.fillRect(cx + w * 0.22, top - 2, 8, 14); ctx.fillStyle = 'rgba(220,220,220,.6)'; ctx.beginPath(); ctx.arc(cx + w * 0.22 + 4, top - 6, 4, 0, 7); ctx.fill();   // chimney and smoke
    ctx.fillStyle = '#2a2018'; ctx.beginPath(); ctx.arc(dx + 8, by - 10, 14, Math.PI, 0); ctx.lineTo(dx + 22, by); ctx.lineTo(dx - 6, by); ctx.closePath(); ctx.fill();   // the round door
    ctx.fillStyle = '#8a6a3a'; ctx.beginPath(); ctx.arc(dx + 8, by - 10, 11, Math.PI, 0); ctx.lineTo(dx + 19, by); ctx.lineTo(dx - 3, by); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#ffd36a'; ctx.beginPath(); ctx.arc(dx + 14, by - 8, 1.8, 0, 7); ctx.fill();
    ctx.fillStyle = '#2a2018'; ctx.fillRect(ox + w * 0.14, by - 30, 12, 5);                                                   // a window slit
    const cols = ['#e0603a', '#f0c040', '#e0603a', '#f0c040', '#e0603a']; ctx.strokeStyle = '#4a3a2a'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(ox + 6, by - 36); ctx.quadraticCurveTo(cx, by - 22, ox + w - 6, by - 36); ctx.stroke();
    cols.forEach((c, i) => { const f = (i + 0.5) / cols.length, lx = ox + 6 + (w - 12) * f, ly = by - 36 + Math.sin(f * Math.PI) * 9; ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(lx, ly + 3, 3.6, 4.6, 0, 0, 7); ctx.fill(); });   // paper lanterns
  },
  sandgarden(ctx, b, w, h, ox, top, T, dx) {   // karesansui: raked gravel in ripples around rocks, moss, a pine, a low wall with a gate
    const gy = top + 8, gh = h - 4;
    ctx.fillStyle = '#e0dac4'; ctx.fillRect(ox, gy, w, gh);
    ctx.strokeStyle = 'rgba(150,140,115,.8)'; ctx.lineWidth = 1.3;
    const rocks = [[0.18, 0.5, 10], [0.3, 0.58, 6], [0.52, 0.38, 12], [0.7, 0.6, 7], [0.82, 0.42, 9]];
    for (let y = gy + 5; y < gy + gh - 3; y += 5) { ctx.beginPath(); for (let x = 0; x <= w; x += 4) ctx.lineTo(ox + x, y + Math.sin(x / 11 + y / 9) * 1.6); ctx.stroke(); }
    for (const [sx, sy, sr] of rocks) {
      for (let r = sr + 5; r < sr + 17; r += 4) { ctx.strokeStyle = 'rgba(120,112,92,.9)'; ctx.beginPath(); ctx.ellipse(ox + w * sx, gy + gh * sy, r * 1.3, r * 0.85, 0, 0, 7); ctx.stroke(); }   // ripples round each rock
      ctx.fillStyle = '#5a5a58'; ctx.beginPath(); ctx.ellipse(ox + w * sx, gy + gh * sy, sr, sr * 0.7, 0, 0, 7); ctx.fill(); ctx.fillStyle = '#7a8a5a'; ctx.beginPath(); ctx.ellipse(ox + w * sx - 2, gy + gh * sy - sr * 0.4, sr * 0.6, sr * 0.28, 0, 0, 7); ctx.fill();   // moss
    }
    ctx.fillStyle = '#3a5a32'; for (const [px, py] of [[0.93, 0.28]]) { ctx.beginPath(); ctx.ellipse(ox + w * px, gy + gh * py, 14, 8, 0, 0, 7); ctx.fill(); ctx.fillStyle = '#4a7a3a'; ctx.beginPath(); ctx.ellipse(ox + w * px - 3, gy + gh * py - 6, 10, 6, 0, 0, 7); ctx.fill(); ctx.fillStyle = '#5a3f26'; ctx.fillRect(ox + w * px - 1, gy + gh * py + 2, 3, 8); }
    ctx.fillStyle = '#8a6a44'; ctx.fillRect(ox - 3, gy - 5, w + 6, 6); ctx.fillRect(ox - 3, gy + gh - 2, w + 6, 6); ctx.fillRect(ox - 3, gy - 5, 5, gh + 9); ctx.fillRect(ox + w - 2, gy - 5, 5, gh + 9);
    ctx.fillStyle = '#e0dac4'; ctx.fillRect(dx - 2, gy + gh - 3, 22, 8); ctx.fillStyle = '#b8402a'; ctx.fillRect(dx - 6, gy + gh - 14, 3, 14); ctx.fillRect(dx + 19, gy + gh - 14, 3, 14); ctx.fillRect(dx - 8, gy + gh - 16, 32, 3);   // little torii at the gate
  },
  onsen(ctx, b, w, h, ox, top, T, dx) {        // rotenburo: boulder-rimmed pools under steam, bamboo fence, wooden buckets, a noren bathhouse
    ctx.fillStyle = '#c8b070'; ctx.fillRect(ox, top + 14, w, h - 4);
    ctx.fillStyle = '#8a7a3a'; for (let x = 3; x < w; x += 9) ctx.fillRect(ox + x, top + 14, 3, h - 4); ctx.fillStyle = '#6a5a2a'; ctx.fillRect(ox, top + 26, w, 3); ctx.fillRect(ox, top + h - 18, w, 3);   // bamboo fence
    ctx.fillStyle = '#7a7a74'; ctx.beginPath(); ctx.ellipse(ox + 70, top + h - 38, 62, 30, 0, 0, 7); ctx.fill();                       // boulder rim
    ctx.fillStyle = '#6ac0d8'; ctx.beginPath(); ctx.ellipse(ox + 70, top + h - 38, 54, 23, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#8ad0e4'; ctx.beginPath(); ctx.ellipse(ox + 58, top + h - 42, 26, 9, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#8a8a82'; for (const [bx, by] of [[14, 64], [30, 78], [128, 64], [118, 80], [70, 70]]) { ctx.beginPath(); ctx.arc(ox + bx, top + h - 80 + by - 40, 6, 0, 7); ctx.fill(); }
    ctx.fillStyle = 'rgba(255,255,255,.6)'; for (let i = 0; i < 7; i++) { ctx.beginPath(); ctx.arc(ox + 30 + i * 16, top + h - 62 - (i % 3) * 9, 8 + (i % 2) * 4, 0, 7); ctx.fill(); }   // steam
    ctx.fillStyle = '#7a5a34'; ctx.fillRect(ox + 8, top + h - 22, 10, 8); ctx.fillRect(ox + 26, top + h - 20, 10, 7);                  // buckets
    ctx.fillStyle = '#5a4a3a'; ctx.fillRect(ox + w - 66, top + 24, 62, h - 30);                                                         // bathhouse
    swept(ctx, ox + w - 74, ox + w + 4, top + 38, top + 6, 12, b.roof);
    ctx.fillStyle = '#f0e8d4'; ctx.fillRect(dx - 2, top + h - 30, 20, 30); ctx.fillStyle = '#b8402a'; for (let i = 0; i < 3; i++) ctx.fillRect(dx + i * 6, top + h - 30, 5, 20); ctx.fillStyle = '#f0e8d4'; ctx.fillRect(dx + 2, top + h - 24, 3, 3);   // noren
  },
};
Object.assign(JP, ESTATE_LOOKS);   // v0.38.14: country estate looks (js/estates.js)
// Blue goblin townsfolk: built on the goober goblin's body (same 30x36 frame, round head, long ears) but gentler: kind eyes, a smile, a kimono and a hat. They talk; they do not fight.
export function makeGoblinPerson(scene, key, { cloak, trim = '#e8c15a', skin = '#4a9ad0', hat = 'kasa' }) {
  canvas(scene, key, 30, 46, (ctx) => {
    const cx = 15, by = 40;      // the goober goblin frame, with 10 extra rows on top for the hat
    ellipse(ctx, cx, 42, 11, 4, 'rgba(0,0,0,.3)');
    ctx.fillStyle = '#3a2a1c'; ctx.fillRect(cx - 6, by - 1, 5, 3); ctx.fillRect(cx + 1, by - 1, 5, 3);                       // sandals
    ctx.fillStyle = skin; ctx.fillRect(cx - 5, by - 4, 3, 4); ctx.fillRect(cx + 2, by - 4, 3, 4);
    ellipse(ctx, cx, by - 10, 8, 10, cloak);                                                                             // the goblin body, in a kimono
    ctx.fillStyle = cloak; ctx.beginPath(); ctx.moveTo(cx - 7, by - 17); ctx.lineTo(cx - 14, by - 8); ctx.lineTo(cx - 9, by - 6); ctx.lineTo(cx - 6, by - 12); ctx.closePath(); ctx.fill(); ctx.beginPath(); ctx.moveTo(cx + 7, by - 17); ctx.lineTo(cx + 14, by - 8); ctx.lineTo(cx + 9, by - 6); ctx.lineTo(cx + 6, by - 12); ctx.closePath(); ctx.fill();   // wide sleeves
    ctx.fillStyle = skin; circle(ctx, cx - 13, by - 7, 2, skin); circle(ctx, cx + 13, by - 7, 2, skin);                    // little hands
    ctx.fillStyle = '#f0e8d4'; ctx.beginPath(); ctx.moveTo(cx - 3, by - 19); ctx.lineTo(cx, by - 13); ctx.lineTo(cx + 3, by - 19); ctx.closePath(); ctx.fill();   // collar
    ctx.fillStyle = trim; ctx.fillRect(cx - 8, by - 10, 16, 4); ctx.fillRect(cx - 2, by - 6, 4, 4);                         // obi and knot
    ctx.fillStyle = skin; ctx.beginPath(); ctx.moveTo(cx - 8, by - 26); ctx.lineTo(cx - 17, by - 28); ctx.lineTo(cx - 8, by - 21); ctx.fill(); ctx.beginPath(); ctx.moveTo(cx + 8, by - 26); ctx.lineTo(cx + 17, by - 28); ctx.lineTo(cx + 8, by - 21); ctx.fill();   // long goblin ears, a little softer
    ctx.fillStyle = 'rgba(255,255,255,.28)'; ctx.beginPath(); ctx.moveTo(cx - 9, by - 25); ctx.lineTo(cx - 14, by - 27); ctx.lineTo(cx - 9, by - 22); ctx.fill(); ctx.beginPath(); ctx.moveTo(cx + 9, by - 25); ctx.lineTo(cx + 14, by - 27); ctx.lineTo(cx + 9, by - 22); ctx.fill();
    circle(ctx, cx, by - 25, 8, skin);
    ctx.fillStyle = '#fff'; circle(ctx, cx - 3.5, by - 26, 2.4, '#fff'); circle(ctx, cx + 3.5, by - 26, 2.4, '#fff'); ctx.fillStyle = '#1b2a3a'; ctx.fillRect(cx - 4, by - 26.5, 2, 2.5); ctx.fillRect(cx + 3, by - 26.5, 2, 2.5);   // kind round eyes
    ctx.fillStyle = 'rgba(255,140,150,.5)'; ctx.fillRect(cx - 7, by - 23, 3, 2); ctx.fillRect(cx + 4, by - 23, 3, 2);         // blush
    ctx.strokeStyle = 'rgba(20,40,70,.6)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(cx, by - 23, 3, 0.2, Math.PI - 0.2); ctx.stroke();   // gentle smile
    if (hat === 'kasa') { ctx.fillStyle = '#d8b868'; ctx.beginPath(); ctx.moveTo(cx - 13, by - 28); ctx.lineTo(cx, by - 40); ctx.lineTo(cx + 13, by - 28); ctx.closePath(); ctx.fill(); ctx.strokeStyle = 'rgba(120,80,20,.5)'; ctx.lineWidth = 1; for (let k = -3; k <= 3; k++) { ctx.beginPath(); ctx.moveTo(cx, by - 39); ctx.lineTo(cx + k * 4, by - 29); ctx.stroke(); } ctx.fillStyle = '#6a4a26'; ctx.fillRect(cx - 5, by - 28, 10, 1); }
    else if (hat === 'eboshi') { ctx.fillStyle = '#1a1a22'; ctx.beginPath(); ctx.moveTo(cx - 6, by - 31); ctx.lineTo(cx - 4, by - 41); ctx.lineTo(cx + 5, by - 40); ctx.lineTo(cx + 7, by - 31); ctx.closePath(); ctx.fill(); ctx.fillStyle = trim; ctx.fillRect(cx - 6, by - 32, 13, 1.5); }
    else if (hat === 'headband') { ctx.fillStyle = '#f4f0e0'; ctx.fillRect(cx - 7, by - 31, 14, 3); ctx.fillStyle = '#b8402a'; ctx.fillRect(cx - 1, by - 31, 2, 3); }
  });
}
export function makeBuilding(scene, b) {
  if (JP[b.look]) {
    const T = 32, w = b.w * T, h = b.h * T;
    return canvas(scene, 'bld_' + b.id, w + 8, h + 20, ctx => {
      const ox = 4, top = 16, dx = ox + (b.door[0] - b.x) * T + 8;
      if (b.look !== 'sandgarden') { ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.fillRect(ox + 6, top + h - 4, w, 10); }
      JP[b.look](ctx, b, w, h, ox, top, T, dx);
      if (!['sandgarden', 'onsen', 'sukiya', 'pagoda', 'boathouse', 'burrow', 'slipway', 'dockshed', 'ropeloft', 'quayhouse', 'forum', 'arsenal', 'voltmill', 'wardhall', 'velvet', 'dagoba', 'walawwa', 'stilt', 'teahouse', 'gantry', 'ochre', 'lotus', 'joglo'].includes(b.look) && !b.look.startsWith('c_')) { ctx.fillStyle = '#4a3020'; ctx.fillRect(dx, top + h - 22, 16, 22); }
    });
  }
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

// v0.20.3: enemy bases. Six looks, each unmistakable from across a meadow: no windows, a banner of the faction's colour, a door with a yard in front.
export function makeBase(scene, b, kind = {}) {
  const T = 32, w = b.w * T, h = b.h * T, mark = kind.mark || '#8a3a2a', look = b.look;
  canvas(scene, 'bld_' + b.id, w + 8, h + 20, (ctx) => {
    const ox = 4, top = 16, dx = ox + (b.door[0] - b.x) * T + 6, wallTop = top + Math.round(h * 0.42), R = (x, y, ww, hh, c) => { ctx.fillStyle = c; ctx.fillRect(ox + x, top + y, ww, hh); };
    ctx.fillStyle = 'rgba(0,0,0,.28)'; ctx.fillRect(ox + 6, top + h - 4, w, 10);
    const flag = (x, y) => { R(x, y - 6, 2, 26, '#3a2a1c'); ctx.fillStyle = mark; ctx.beginPath(); ctx.moveTo(ox + x + 2, top + y - 6); ctx.lineTo(ox + x + 20, top + y); ctx.lineTo(ox + x + 2, top + y + 8); ctx.closePath(); ctx.fill(); };
    const door = (c = '#2a1a10') => { R(dx - ox, h - 24, 20, 24, c); R(dx - ox + 2, h - 22, 16, 22, 'rgba(0,0,0,.35)'); };
    if (look === 'lodge') {                                        // bandits: rough log hut, hay roof, a stake fence and a skull flag
      R(0, wallTop - top, w, h - (wallTop - top), '#6a4a2c'); for (let y = wallTop - top + 4; y < h; y += 8) R(0, y, w, 2, '#3f2a18');
      ctx.fillStyle = '#9a7a3a'; ctx.beginPath(); ctx.moveTo(ox - 6, wallTop); ctx.lineTo(ox + w / 2, top - 12); ctx.lineTo(ox + w + 6, wallTop); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(60,40,10,.45)'; ctx.lineWidth = 2; for (let i = 1; i < 6; i++) { ctx.beginPath(); ctx.moveTo(ox + w / 2, top - 8); ctx.lineTo(ox - 6 + i * (w + 12) / 6, wallTop); ctx.stroke(); }
      for (let x = 2; x < w - 4; x += 12) { R(x, h - 10, 6, 14, '#4a3220'); ctx.fillStyle = '#4a3220'; ctx.beginPath(); ctx.moveTo(ox + x, top + h - 10); ctx.lineTo(ox + x + 3, top + h - 18); ctx.lineTo(ox + x + 6, top + h - 10); ctx.closePath(); ctx.fill(); }
      door(); flag(w - 26, wallTop - top - 14);
    } else if (look === 'leanto') {                                // goober goblins: stolen cart planks leaned into a heap, a patched tarp, a cart wheel and a crooked green flag
      R(6, wallTop - top + 6, w - 12, h - (wallTop - top) - 6, '#5a4630'); for (let y = wallTop - top + 10; y < h; y += 7) R(6, y, w - 12, 2, '#33261a');
      ctx.fillStyle = '#8a7a4a'; ctx.beginPath(); ctx.moveTo(ox - 4, wallTop + 8); ctx.lineTo(ox + w * 0.35, top - 6); ctx.lineTo(ox + w + 4, wallTop + 2); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#6f7f3a'; ctx.beginPath(); ctx.moveTo(ox + w * 0.35, top - 6); ctx.lineTo(ox + w + 4, wallTop + 2); ctx.lineTo(ox + w * 0.62, wallTop + 4); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(40,30,10,.5)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(ox + 10, wallTop + 4); ctx.lineTo(ox + w * 0.35, top); ctx.moveTo(ox + w * 0.35, top + 4); ctx.lineTo(ox + w - 10, wallTop); ctx.stroke();
      ctx.strokeStyle = '#3a2a18'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(ox + w - 22, top + h - 12, 12, 0, 6.28); ctx.stroke(); for (let a = 0; a < 6.28; a += 1.05) { ctx.beginPath(); ctx.moveTo(ox + w - 22, top + h - 12); ctx.lineTo(ox + w - 22 + Math.cos(a) * 12, top + h - 12 + Math.sin(a) * 12); ctx.stroke(); }
      ctx.fillStyle = '#e8e0c8'; ctx.fillRect(ox + 20, top + h - 20, 8, 8); ctx.fillStyle = '#2a2a1a'; ctx.fillRect(ox + 21, top + h - 18, 2, 2); ctx.fillRect(ox + 25, top + h - 18, 2, 2);
      // v0.21.4: a lookout post with a green goober peeking over the rail, a patched tent and a pile of stolen rice sacks
      R(12, wallTop - top - 30, 3, 40, '#3a2a18'); R(26, wallTop - top - 30, 3, 40, '#3a2a18'); R(6, wallTop - top - 34, 28, 5, '#5a4630'); R(6, wallTop - top - 46, 2, 14, '#3a2a18'); R(32, wallTop - top - 46, 2, 14, '#3a2a18'); R(6, wallTop - top - 46, 28, 2, '#3a2a18');
      ctx.fillStyle = '#7fae3a'; ctx.beginPath(); ctx.arc(ox + 20, top + wallTop - top - 40, 6, 0, 6.28); ctx.fill(); ctx.fillStyle = '#1a2a0a'; ctx.fillRect(ox + 17, top + wallTop - top - 42, 2, 2); ctx.fillRect(ox + 22, top + wallTop - top - 42, 2, 2);
      ctx.fillStyle = '#8f9a52'; ctx.beginPath(); ctx.moveTo(ox + 40, top + h); ctx.lineTo(ox + 62, top + h - 30); ctx.lineTo(ox + 84, top + h); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#5a6a30'; ctx.beginPath(); ctx.moveTo(ox + 62, top + h - 30); ctx.lineTo(ox + 84, top + h); ctx.lineTo(ox + 66, top + h); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#2a2014'; ctx.beginPath(); ctx.moveTo(ox + 56, top + h); ctx.lineTo(ox + 62, top + h - 14); ctx.lineTo(ox + 68, top + h); ctx.closePath(); ctx.fill();
      for (const [sx, sy] of [[96, 14], [110, 14], [103, 26]]) { ctx.fillStyle = '#e6dcb8'; ctx.beginPath(); ctx.ellipse(ox + sx, top + h - sy, 8, 9, 0, 0, 6.28); ctx.fill(); ctx.fillStyle = '#a89a62'; ctx.fillRect(ox + sx - 5, top + h - sy - 7, 10, 2); }
      door('#33261a'); R(w - 40, wallTop - top - 20, 2, 26, '#3a2a1c'); ctx.fillStyle = mark; ctx.beginPath(); ctx.moveTo(ox + w - 38, top + wallTop - top - 20); ctx.lineTo(ox + w - 18, top + wallTop - top - 14); ctx.lineTo(ox + w - 36, top + wallTop - top - 6); ctx.closePath(); ctx.fill();
    } else if (look === 'pagoda') {                                // ninjas: black walls, two curved red-edged roofs, one paper lantern
      R(8, wallTop - top, w - 16, h - (wallTop - top), '#22222c'); R(8, h - 6, w - 16, 6, '#14141a'); R(26, 2, w - 52, wallTop - top - 14, '#2c2c38'); for (let x = 36; x < w - 40; x += 22) R(x, 14, 4, 12, '#0a0a10');
      for (let x = 16; x < w - 20; x += 22) R(x, wallTop - top + 16, 4, 14, '#0a0a10');
      const roof = (y, inset, c) => { ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(ox + inset - 8, top + y + 14); ctx.quadraticCurveTo(ox + inset + 6, top + y + 14, ox + inset + 14, top + y); ctx.lineTo(ox + w - inset - 14, top + y); ctx.quadraticCurveTo(ox + w - inset - 6, top + y + 14, ox + w - inset + 8, top + y + 14); ctx.closePath(); ctx.fill(); ctx.fillStyle = mark; ctx.fillRect(ox + inset - 8, top + y + 12, w - 2 * inset + 16, 3); };
      roof(wallTop - top - 14, 2, b.roof || '#2a2a3a'); roof(-10, 22, b.roof || '#2a2a3a');
      door('#3a1a1a'); ctx.fillStyle = '#d8402a'; ctx.beginPath(); ctx.arc(dx + 10, top + h - 34, 6, 0, 6.3); ctx.fill(); R(dx - ox + 9, h - 52, 2, 12, '#3a2a1c');
    } else if (look === 'fort') {                                  // hirelings: grey stone block, battlements, arrow slits, an iron door
      R(0, wallTop - top, w, h - (wallTop - top), '#8a8a92'); for (let x = 0; x < w; x += 16) R(x, wallTop - top - 8, 10, 10, '#7a7a82');
      for (let y = wallTop - top + 10; y < h; y += 12) R(0, y, w, 1, 'rgba(0,0,0,.18)');
      for (let x = 14; x < w - 12; x += 28) R(x, wallTop - top + 12, 4, 14, '#1c1c22');
      R(0, wallTop - top - 10, w, 4, b.roof || '#5a6a9a'); door('#3a3a44'); R(dx - ox, h - 24, 20, 3, '#1c1c22'); flag(8, wallTop - top - 20);
    } else if (look === 'tower') {                                 // rebels: tall watchtower with a conical roof and a long banner
      const tw = Math.min(w - 8, 112), tx = Math.round((w - tw) / 2);
      R(tx, 24, tw, h - 24, '#7c7c78'); for (let y = 34; y < h; y += 12) R(tx, y, tw, 1, 'rgba(0,0,0,.2)');
      ctx.fillStyle = b.roof || '#3a6a4a'; ctx.beginPath(); ctx.moveTo(ox + tx - 8, top + 24); ctx.lineTo(ox + tx + tw / 2, top - 14); ctx.lineTo(ox + tx + tw + 8, top + 24); ctx.closePath(); ctx.fill();
      R(tx + tw / 2 - 8, 34, 16, 14, '#1c1c22'); R(tx + tw / 2 - 2, 50, 4, 24, 'rgba(0,0,0,.25)'); flag(tx + tw + 2, 24); door('#3a2a1c');
    } else if (look === 'redhall') {                               // cossacks: a long striped hall-tent, horse-head poles at each end
      R(0, wallTop - top + 8, w, h - (wallTop - top) - 8, '#c8b89a');
      ctx.fillStyle = b.roof || '#a82a2a'; ctx.beginPath(); ctx.moveTo(ox - 6, wallTop + 8); ctx.lineTo(ox + 16, top - 10); ctx.lineTo(ox + w - 16, top - 10); ctx.lineTo(ox + w + 6, wallTop + 8); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#e8dcc0'; for (let x = 14; x < w - 6; x += 26) { ctx.beginPath(); ctx.moveTo(ox + x, top - 10); ctx.lineTo(ox + x + 12, top - 10); ctx.lineTo(ox + x + 18, wallTop + 8); ctx.lineTo(ox + x + 6, wallTop + 8); ctx.closePath(); ctx.fill(); }
      R(-2, 0, 4, 32, '#3a2a1c'); R(w - 2, 0, 4, 32, '#3a2a1c'); ctx.fillStyle = '#e8e0d0'; ctx.fillRect(ox - 6, top - 2, 10, 6); ctx.fillRect(ox + w - 4, top - 2, 10, 6);
      door('#4a2a1a');
    } else {                                                       // longhouse (vikings): turf roof, dragon-prow gables, round shields along the wall
      R(0, wallTop - top, w, h - (wallTop - top), '#7a5a3a'); for (let y = wallTop - top + 4; y < h; y += 8) R(0, y, w, 2, '#4a3220');
      ctx.fillStyle = '#4a6a34'; ctx.beginPath(); ctx.moveTo(ox - 8, wallTop + 4); ctx.lineTo(ox + 12, top - 8); ctx.lineTo(ox + w - 12, top - 8); ctx.lineTo(ox + w + 8, wallTop + 4); ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.1)'; for (let y = top - 2; y < wallTop; y += 7) ctx.fillRect(ox + 4, y, w - 8, 2);
      ctx.strokeStyle = '#3a2a1c'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(ox + 10, top - 6); ctx.quadraticCurveTo(ox - 2, top - 14, ox + 6, top - 16); ctx.moveTo(ox + w - 10, top - 6); ctx.quadraticCurveTo(ox + w + 2, top - 14, ox + w - 6, top - 16); ctx.stroke();
      for (let x = 14; x < w - 20; x += 22) { if (Math.abs(x - (dx - ox)) < 20) continue; ctx.fillStyle = (x / 22) % 2 ? mark : '#d8c07a'; ctx.beginPath(); ctx.arc(ox + x + 8, top + h - 26, 8, 0, 6.3); ctx.fill(); ctx.strokeStyle = '#2a1a10'; ctx.lineWidth = 2; ctx.stroke(); }
      door(); flag(w - 18, wallTop - top - 10);
    }
  });
}

// Camp props for Wayfarers' Rest: a campfire and tents (colour per tent).
// v0.44 portable camping: a small wooden cabin and a small stone lodge (drawn in code; the campfire is the existing 'campfire' picture)
export function makeCampKit(scene) {
  canvas(scene, 'camp_f_camp_chest', 30, 26, (ctx) => { ellipse(ctx, 15, 23, 13, 3, 'rgba(0,0,0,.3)'); ctx.fillStyle = '#6a4326'; ctx.fillRect(3, 9, 24, 13); ctx.fillStyle = '#8a5a30'; ctx.fillRect(3, 9, 24, 4); ctx.fillStyle = '#3a3a3a'; ctx.fillRect(3, 13, 24, 2); ctx.fillStyle = '#e8c15a'; ctx.fillRect(13, 14, 4, 5); ctx.fillStyle = '#4a2f1c'; ctx.beginPath(); ctx.moveTo(3, 9); ctx.quadraticCurveTo(15, 0, 27, 9); ctx.fill(); });
  canvas(scene, 'camp_f_drying_rack', 38, 34, (ctx) => { ellipse(ctx, 19, 31, 16, 3, 'rgba(0,0,0,.3)'); ctx.fillStyle = '#6a4a2c'; ctx.fillRect(3, 6, 3, 25); ctx.fillRect(32, 6, 3, 25); ctx.fillRect(3, 6, 32, 3); for (const x of [10, 17, 24]) { ctx.fillStyle = '#9a4a3a'; ctx.fillRect(x, 9, 5, 12); ctx.fillStyle = '#c0705a'; ctx.fillRect(x + 1, 10, 2, 9); ctx.fillStyle = '#4a2f1c'; ctx.fillRect(x + 2, 9, 1, 2); } });
  canvas(scene, 'camp_f_cook_pot', 30, 28, (ctx) => { ellipse(ctx, 15, 25, 12, 3, 'rgba(0,0,0,.3)'); ctx.fillStyle = '#4a4a50'; ctx.beginPath(); ctx.ellipse(15, 15, 11, 9, 0, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#6a6a72'; ctx.fillRect(5, 8, 20, 3); ctx.fillStyle = '#c8803a'; ctx.beginPath(); ctx.ellipse(15, 9, 9, 2.500, 0, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.fillRect(12, 2, 2, 4); ctx.fillRect(17, 0, 2, 5); ctx.fillStyle = '#3a3a3a'; ctx.fillRect(3, 21, 3, 4); ctx.fillRect(24, 21, 3, 4); });
  canvas(scene, 'camp_f_lantern_pole', 20, 52, (ctx) => { ellipse(ctx, 10, 49, 6, 2, 'rgba(0,0,0,.3)'); ctx.fillStyle = '#5a3a22'; ctx.fillRect(9, 8, 3, 41); ctx.fillRect(9, 8, 9, 2); ctx.fillStyle = '#3a3a3a'; ctx.fillRect(14, 10, 7, 2); ctx.fillStyle = '#ffd36a'; ctx.fillRect(14, 12, 6, 8); ctx.fillStyle = '#fff0b0'; ctx.fillRect(16, 14, 2, 4); ctx.fillStyle = '#3a3a3a'; ctx.fillRect(13, 11, 8, 1); ctx.fillRect(13, 20, 8, 1); });
  canvas(scene, 'camp_f_bath_barrel', 32, 32, (ctx) => { ellipse(ctx, 16, 29, 13, 3, 'rgba(0,0,0,.3)'); ctx.fillStyle = '#7a5634'; ctx.fillRect(4, 8, 24, 20); for (const x of [8, 13, 18, 23]) { ctx.fillStyle = 'rgba(0,0,0,.2)'; ctx.fillRect(x, 8, 1, 20); } ctx.fillStyle = '#3a3a3a'; ctx.fillRect(4, 12, 24, 2); ctx.fillRect(4, 22, 24, 2); ctx.fillStyle = '#5ab4e0'; ctx.beginPath(); ctx.ellipse(16, 8, 12, 4, 0, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#9ad8f0'; ctx.fillRect(10, 7, 6, 1); ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.fillRect(20, 1, 2, 4); });
  canvas(scene, 'pt_lounger', 44, 24, (ctx) => {   // v0.46: a pool lounger
    ellipse(ctx, 22, 21, 19, 3, 'rgba(0,0,0,.25)'); ctx.fillStyle = '#e8e4d8'; ctx.fillRect(4, 10, 30, 8); ctx.fillStyle = '#d8d2c0'; ctx.fillRect(4, 16, 30, 2);
    ctx.fillStyle = '#6a9ad0'; ctx.beginPath(); ctx.moveTo(28, 10); ctx.lineTo(38, 4); ctx.lineTo(40, 8); ctx.lineTo(32, 14); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#5a4a3a'; ctx.fillRect(6, 18, 2, 4); ctx.fillRect(30, 18, 2, 4);
  });
  canvas(scene, 'pt_paperlantern', 24, 40, (ctx) => {   // v0.46.4: a red paper lantern on a string
    ctx.strokeStyle = '#3a2a1a'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(12, 0); ctx.lineTo(12, 10); ctx.stroke();
    ctx.fillStyle = '#7a2a1a'; ctx.fillRect(7, 9, 10, 3); ctx.fillStyle = '#e04a3a'; ctx.beginPath(); ctx.ellipse(12, 22, 9, 11, 0, 0, 7); ctx.fill(); ctx.fillStyle = '#ffb060'; ctx.beginPath(); ctx.ellipse(12, 22, 5, 8, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = '#8a2a1a'; for (const y of [17, 22, 27]) { ctx.beginPath(); ctx.moveTo(4, y); ctx.lineTo(20, y); ctx.stroke(); } ctx.fillStyle = '#7a2a1a'; ctx.fillRect(7, 32, 10, 3); ctx.fillStyle = '#f4d878'; ctx.fillRect(11, 35, 2, 5);
  });
  canvas(scene, 'pt_booth', 56, 56, (ctx) => {   // a carnival booth with a striped awning
    ellipse(ctx, 28, 53, 22, 3, 'rgba(0,0,0,.25)'); ctx.fillStyle = '#7a5a3a'; ctx.fillRect(6, 28, 4, 26); ctx.fillRect(46, 28, 4, 26); ctx.fillStyle = '#c8a070'; ctx.fillRect(10, 38, 36, 14); ctx.fillStyle = '#a07848'; ctx.fillRect(10, 38, 36, 3);
    for (let i = 0; i < 7; i++) { ctx.fillStyle = i % 2 ? '#f4ecd8' : '#d84a4a'; ctx.beginPath(); ctx.moveTo(4 + i * 7, 10); ctx.lineTo(11 + i * 7, 10); ctx.lineTo(11 + i * 7, 30); ctx.lineTo(4 + i * 7, 30); ctx.fill(); }
    ctx.fillStyle = '#e8b030'; ctx.beginPath(); ctx.arc(28, 22, 4, 0, 7); ctx.fill(); ctx.fillStyle = '#f4ecd8'; ctx.fillRect(16, 43, 6, 6); ctx.fillStyle = '#e07a8a'; ctx.fillRect(26, 43, 6, 6); ctx.fillStyle = '#4ab8c8'; ctx.fillRect(36, 43, 6, 6);
  });
  canvas(scene, 'pt_bonfire', 40, 40, (ctx) => {   // v0.46.3: the evening bonfire
    ellipse(ctx, 20, 36, 15, 3, 'rgba(0,0,0,.3)'); ctx.fillStyle = '#5a3a22'; ctx.save(); ctx.translate(20, 34); ctx.rotate(.5); ctx.fillRect(-12, -2, 24, 4); ctx.rotate(-1); ctx.fillRect(-12, -2, 24, 4); ctx.restore();
    ctx.fillStyle = '#e8601a'; ctx.beginPath(); ctx.moveTo(8, 32); ctx.quadraticCurveTo(10, 14, 20, 4); ctx.quadraticCurveTo(30, 14, 32, 32); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#f8b02a'; ctx.beginPath(); ctx.moveTo(13, 32); ctx.quadraticCurveTo(15, 20, 20, 13); ctx.quadraticCurveTo(26, 20, 27, 32); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#fff0a0'; ctx.beginPath(); ctx.arc(20, 29, 4, 0, 7); ctx.fill();
  });
  canvas(scene, 'pt_lightpost', 28, 64, (ctx) => {   // a post with string lights
    ellipse(ctx, 14, 61, 7, 2, 'rgba(0,0,0,.25)'); ctx.fillStyle = '#6a4a2a'; ctx.fillRect(12, 8, 4, 54);
    ctx.strokeStyle = '#3a2a1a'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(14, 10); ctx.quadraticCurveTo(2, 22, 0, 14); ctx.moveTo(14, 10); ctx.quadraticCurveTo(26, 22, 28, 14); ctx.stroke();
    for (const [x, y, c] of [[4, 19, '#ffd860'], [9, 20, '#ff9a60'], [19, 20, '#ffd860'], [24, 19, '#ff9a60'], [1, 15, '#ffe890'], [27, 15, '#ffe890']]) { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, 2.2, 0, 7); ctx.fill(); }
    ctx.fillStyle = '#ffe890'; ctx.beginPath(); ctx.arc(14, 8, 4, 0, 7); ctx.fill();
  });
  canvas(scene, 'pt_umbrella', 48, 56, (ctx) => {
    ellipse(ctx, 24, 53, 10, 2.500, 'rgba(0,0,0,.25)'); ctx.fillStyle = '#5a4a3a'; ctx.fillRect(23, 14, 3, 40);
    ctx.fillStyle = '#e0506a'; ctx.beginPath(); ctx.moveTo(2, 18); ctx.quadraticCurveTo(24, -6, 46, 18); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#f4f0e8'; ctx.beginPath(); ctx.moveTo(14, 11); ctx.quadraticCurveTo(24, 4, 34, 11); ctx.lineTo(30, 18); ctx.lineTo(18, 18); ctx.closePath(); ctx.fill();
  });
  canvas(scene, 'k9_stone', 44, 40, (ctx) => {   // v0.45.4 the Hidden Stone: a neat grey boulder with moss
    ellipse(ctx, 22, 37, 20, 4, 'rgba(0,0,0,.35)'); ctx.fillStyle = '#6e7078'; ctx.beginPath(); ctx.moveTo(4, 36); ctx.quadraticCurveTo(2, 14, 14, 6); ctx.quadraticCurveTo(24, 2, 34, 8); ctx.quadraticCurveTo(44, 18, 40, 36); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#8a8c94'; ctx.beginPath(); ctx.moveTo(10, 30); ctx.quadraticCurveTo(8, 14, 16, 10); ctx.quadraticCurveTo(24, 6, 30, 12); ctx.quadraticCurveTo(26, 24, 10, 30); ctx.fill();
    ctx.fillStyle = '#4a7a4a'; ctx.fillRect(6, 30, 10, 4); ctx.fillRect(26, 8, 8, 3); ctx.fillRect(32, 28, 6, 4); ctx.strokeStyle = 'rgba(0,0,0,.3)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(20, 12); ctx.lineTo(22, 26); ctx.stroke();
  });
  canvas(scene, 'hunt_arrow', 30, 8, (ctx) => {   // the brown hunting arrow (points right)
    ctx.fillStyle = '#8a5a2c'; ctx.fillRect(3, 3, 21, 2); ctx.fillStyle = '#a8763c'; ctx.fillRect(3, 3, 21, 1);
    ctx.fillStyle = '#d9d2c4'; ctx.beginPath(); ctx.moveTo(30, 4); ctx.lineTo(23, 0.500); ctx.lineTo(23, 7.500); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#b8483a'; ctx.beginPath(); ctx.moveTo(0, 0.500); ctx.lineTo(6, 3); ctx.lineTo(6, 5); ctx.lineTo(0, 7.500); ctx.lineTo(2, 4); ctx.closePath(); ctx.fill();
  });
  canvas(scene, 'camp_cabin_wood', 76, 66, (ctx) => {
    ellipse(ctx, 38, 60, 32, 6, 'rgba(0,0,0,.3)');
    ctx.fillStyle = '#6a4a2c'; ctx.fillRect(10, 28, 56, 30); for (let y = 31; y < 58; y += 7) { ctx.fillStyle = y % 14 === 3 ? '#7a5634' : '#8a6038'; ctx.fillRect(10, y, 56, 6); ctx.fillStyle = 'rgba(0,0,0,.22)'; ctx.fillRect(10, y + 6, 56, 1); }
    ctx.fillStyle = '#4a2f1c'; ctx.beginPath(); ctx.moveTo(4, 30); ctx.lineTo(38, 4); ctx.lineTo(72, 30); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#6a4326'; ctx.beginPath(); ctx.moveTo(10, 29); ctx.lineTo(38, 8); ctx.lineTo(66, 29); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#2a1a10'; ctx.fillRect(30, 38, 16, 20); ctx.fillStyle = '#f0c870'; ctx.fillRect(14, 36, 9, 9); ctx.fillStyle = '#5a3a22'; ctx.fillRect(18, 36, 1, 9); ctx.fillRect(14, 40, 9, 1); ctx.fillStyle = '#e8c15a'; ctx.fillRect(43, 49, 2, 2);
  });
  canvas(scene, 'camp_cabin_stone', 84, 70, (ctx) => {
    ellipse(ctx, 42, 64, 36, 6, 'rgba(0,0,0,.3)');
    ctx.fillStyle = '#6a665e'; ctx.fillRect(8, 28, 68, 34); for (let y = 30; y < 62; y += 8) for (let x = 8 + (y % 16 ? 0 : 8); x < 76; x += 16) { ctx.fillStyle = (x + y) % 3 ? '#8d8a80' : '#9a968a'; ctx.fillRect(x, y, 14, 6); }
    ctx.fillStyle = '#3a4252'; ctx.beginPath(); ctx.moveTo(2, 30); ctx.lineTo(42, 4); ctx.lineTo(82, 30); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#4e5a70'; ctx.beginPath(); ctx.moveTo(9, 29); ctx.lineTo(42, 8); ctx.lineTo(75, 29); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#6a665e'; ctx.fillRect(58, 8, 8, 18); ctx.fillStyle = '#4a463e'; ctx.fillRect(57, 6, 10, 4);
    ctx.fillStyle = '#2a1a10'; ctx.fillRect(34, 40, 16, 22); ctx.fillStyle = '#6a4326'; ctx.fillRect(36, 42, 12, 20); ctx.fillStyle = '#f0c870'; ctx.fillRect(14, 38, 10, 10); ctx.fillStyle = '#4a463e'; ctx.fillRect(18, 38, 2, 10); ctx.fillRect(14, 42, 10, 2);
  });
}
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
// v0.21.7: the Three Brothers' vehicles. The body is drawn light so setTint(colour) recolours it; wheels and glass stay dark.
export function makeVehicles(scene) {
  const wheel = (ctx, x, y, r) => { circle(ctx, x, y, r, '#1c1c22'); circle(ctx, x, y, r * 0.55, '#7a7a84'); circle(ctx, x, y, r * 0.2, '#1c1c22'); };
  canvas(scene, 'veh_bike', 46, 30, (ctx) => {
    ellipse(ctx, 23, 27, 19, 3, 'rgba(0,0,0,.25)'); wheel(ctx, 10, 21, 7); wheel(ctx, 36, 21, 7);
    ctx.strokeStyle = '#f4f4f4'; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(10, 21); ctx.lineTo(19, 11); ctx.lineTo(31, 11); ctx.lineTo(36, 21); ctx.moveTo(19, 11); ctx.lineTo(23, 21); ctx.lineTo(10, 21); ctx.moveTo(31, 11); ctx.lineTo(29, 5); ctx.stroke();
    ctx.strokeStyle = '#1c1c22'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(25, 5); ctx.lineTo(33, 5); ctx.moveTo(15, 9); ctx.lineTo(21, 9); ctx.stroke();
  });
  canvas(scene, 'veh_moto', 54, 32, (ctx) => {
    ellipse(ctx, 27, 29, 22, 3, 'rgba(0,0,0,.25)'); wheel(ctx, 11, 23, 8); wheel(ctx, 43, 23, 8);
    ctx.fillStyle = '#f4f4f4'; ctx.beginPath(); ctx.moveTo(11, 23); ctx.lineTo(20, 12); ctx.lineTo(36, 12); ctx.lineTo(43, 23); ctx.lineTo(30, 20); ctx.lineTo(19, 22); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#d9d9d9'; ctx.fillRect(24, 8, 12, 5); ctx.fillStyle = '#1c1c22'; ctx.fillRect(20, 13, 10, 4); ctx.fillRect(34, 5, 8, 3); ctx.fillStyle = '#ffe7a0'; ctx.fillRect(44, 11, 4, 4);
    ctx.strokeStyle = '#1c1c22'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(38, 8); ctx.lineTo(44, 12); ctx.stroke();
  });
  canvas(scene, 'veh_car', 66, 38, (ctx) => {
    ellipse(ctx, 33, 35, 28, 3.5, 'rgba(0,0,0,.28)');
    ctx.fillStyle = '#f4f4f4'; ctx.beginPath(); ctx.moveTo(4, 28); ctx.lineTo(4, 19); ctx.quadraticCurveTo(6, 15, 16, 14); ctx.lineTo(22, 6); ctx.lineTo(44, 6); ctx.lineTo(52, 14); ctx.quadraticCurveTo(62, 15, 62, 21); ctx.lineTo(62, 28); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#9fc8e0'; ctx.beginPath(); ctx.moveTo(24, 8); ctx.lineTo(32, 8); ctx.lineTo(32, 14); ctx.lineTo(19, 14); ctx.closePath(); ctx.fill(); ctx.beginPath(); ctx.moveTo(35, 8); ctx.lineTo(43, 8); ctx.lineTo(49, 14); ctx.lineTo(35, 14); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#c8c8c8'; ctx.fillRect(4, 24, 58, 4); ctx.fillStyle = '#ffe7a0'; ctx.fillRect(58, 19, 5, 4); ctx.fillStyle = '#c0302a'; ctx.fillRect(3, 19, 3, 4);
    wheel(ctx, 17, 29, 7); wheel(ctx, 49, 29, 7);
  });
}
export function makeSea(scene, boats = []) {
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
  // v0.22.2: boat art comes from data/boats.json (art.hull, art.trim, art.shape: oars, sail or cog)
  for (const bt of boats) canvas(scene, 'boat_' + bt.id, 44, 34, ctx => {
    const { hull, trim, shape } = bt.art || { hull: '#8a5a30', trim: '#c49a5a', shape: 'oars' };
    ellipse(ctx, 22, 28, 18, 4, 'rgba(0,0,0,.25)');
    if (shape === 'speed') {   // v0.46.5: a speedboat, sleek with a windshield and a wake
      ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.fillRect(0, 22, 8, 2); ctx.fillRect(1, 26, 6, 2);
      ctx.fillStyle = hull; ctx.beginPath(); ctx.moveTo(6, 18); ctx.lineTo(34, 16); ctx.lineTo(43, 21); ctx.lineTo(34, 28); ctx.lineTo(8, 28); ctx.closePath(); ctx.fill();
      ctx.fillStyle = trim; ctx.fillRect(8, 21, 30, 2); ctx.fillStyle = '#9ad8f0'; ctx.beginPath(); ctx.moveTo(18, 17); ctx.lineTo(26, 17); ctx.lineTo(29, 11); ctx.lineTo(21, 11); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#2a2a34'; ctx.fillRect(8, 15, 7, 4); return;
    }
    if (shape === 'jet') {     // a jet ski: low body, seat and handlebar
      ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.fillRect(2, 24, 8, 2); ctx.fillRect(3, 28, 6, 2);
      ctx.fillStyle = hull; ctx.beginPath(); ctx.moveTo(8, 20); ctx.lineTo(32, 18); ctx.lineTo(41, 22); ctx.lineTo(33, 27); ctx.lineTo(10, 27); ctx.closePath(); ctx.fill();
      ctx.fillStyle = trim; ctx.fillRect(10, 22, 26, 2); ctx.fillStyle = '#2a2a34'; ctx.fillRect(12, 15, 12, 4); ctx.fillStyle = '#4a4a54'; ctx.fillRect(27, 12, 2, 7); ctx.fillRect(25, 11, 6, 2); return;
    }
    ctx.fillStyle = hull; ctx.beginPath(); ctx.moveTo(2, 18); ctx.lineTo(42, 18); ctx.lineTo(36, 29); ctx.lineTo(8, 29); ctx.closePath(); ctx.fill();
    ctx.fillStyle = trim; ctx.fillRect(2, 16, 40, 3);
    if (bt.art?.flag) { const f = bt.art.flag; ctx.fillStyle = '#4a3220'; ctx.fillRect(21, 0, 2, 4); ctx.fillStyle = f.bg; ctx.fillRect(23, 0, 9, 6); ctx.fillStyle = f.fg; ctx.fillRect(26, 2, 3, 2); }   // v0.22.3: each pirate ship flies its flag
    if (shape === 'sail') { ctx.fillStyle = '#4a3220'; ctx.fillRect(21, 2, 2, 16); ctx.fillStyle = trim; ctx.beginPath(); ctx.moveTo(23, 3); ctx.lineTo(37, 15); ctx.lineTo(23, 15); ctx.closePath(); ctx.fill(); }
    else if (shape === 'cog') { ctx.fillStyle = hull; ctx.fillRect(4, 12, 10, 6); ctx.fillRect(30, 12, 10, 6); ctx.fillStyle = '#4a3220'; ctx.fillRect(21, 3, 2, 14); ctx.fillStyle = trim; ctx.fillRect(14, 5, 16, 9); ctx.fillStyle = hull; ctx.fillRect(21, 5, 2, 9); }
    else { ctx.strokeStyle = '#4a3220'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(12, 17); ctx.lineTo(4, 26); ctx.moveTo(32, 17); ctx.lineTo(40, 26); ctx.stroke(); }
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

// ---------- v0.11 The Gloomwild: jungle plants, mark shrines and the beasts ----------
// v0.24.1: map characters for the regional trees come from world.json (treeChars): [tree id, ground tile]
export function registerTreeChars(map, passIds = new Set()) { for (const [ch, [id, ground]] of Object.entries(map || {})) { TILE_INDEX[ch] = ground; if (passIds.has(id)) SOLID.delete(ch); else SOLID.add(ch); } }   // v0.47.3: shrubs and bushland (trees.json pass: true) are walkable but still choppable
export function makeTrees(scene, trees) {
  const shapes = {
    round: (c, t) => { ellipse(c, 22, 20, 17, 15, t.leaf); ellipse(c, 15, 17, 9, 8, t.leaf2); ellipse(c, 29, 24, 9, 7, t.leaf2); },
    tall: (c, t) => { ellipse(c, 22, 18, 11, 17, t.leaf); ellipse(c, 19, 14, 6, 10, t.leaf2); ellipse(c, 27, 22, 5, 8, t.leaf2); },
    shrub: (c, t) => { ellipse(c, 22, 30, 17, 11, t.leaf); ellipse(c, 14, 28, 8, 7, t.leaf2); ellipse(c, 30, 30, 8, 7, t.leaf2); },
    blossom: (c, t) => { ellipse(c, 22, 19, 18, 15, t.leaf); ellipse(c, 12, 22, 8, 7, t.leaf2); ellipse(c, 32, 20, 9, 7, t.leaf2); ellipse(c, 22, 10, 9, 6, t.leaf2); },
    conifer: (c, t) => { for (const [y, w, col] of [[34, 17, t.leaf], [24, 14, t.leaf2], [14, 11, t.leaf], [5, 7, t.leaf2]]) { c.fillStyle = col; c.beginPath(); c.moveTo(22, y - 12); c.lineTo(22 + w, y + 6); c.lineTo(22 - w, y + 6); c.fill(); } },
    spiky: (c, t) => { c.strokeStyle = t.trunk; c.lineWidth = 4; c.lineCap = 'round'; for (const [x0, y0, x1, y1] of [[22, 51, 22, 14], [22, 34, 12, 20], [22, 30, 33, 17]]) { c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); } for (const [x, y] of [[22, 12], [12, 18], [33, 15], [17, 8], [28, 9]]) { c.fillStyle = t.leaf; for (let a = 0; a < 6; a++) { c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * 9, y + Math.sin(a) * 6 - 2); c.lineTo(x + Math.cos(a + 0.5) * 3, y + Math.sin(a + 0.5) * 3); c.fill(); } } },
    palm: (c, t) => { for (let a = 0; a < 7; a++) { const ang = -Math.PI + a * (Math.PI / 6); c.strokeStyle = a % 2 ? t.leaf : t.leaf2; c.lineWidth = 4; c.beginPath(); c.moveTo(24, 16); c.quadraticCurveTo(24 + Math.cos(ang) * 12, 6 + Math.sin(ang) * 10, 24 + Math.cos(ang) * 19, 14 + Math.sin(ang) * 4 + 6); c.stroke(); } },
    flat: (c, t) => { ellipse(c, 22, 18, 20, 7, t.leaf); ellipse(c, 14, 15, 11, 5, t.leaf2); ellipse(c, 31, 14, 10, 5, t.leaf2); },
    baobab: (c, t) => { ellipse(c, 22, 10, 18, 7, t.leaf); ellipse(c, 12, 8, 8, 5, t.leaf2); ellipse(c, 32, 8, 8, 5, t.leaf2); },
    bamboo: (c, t) => { for (const [x, h] of [[12, 40], [19, 46], [26, 38], [33, 44]]) { c.fillStyle = t.leaf; c.fillRect(x, 50 - h, 4, h); c.fillStyle = t.leaf2; for (let y = 50 - h + 6; y < 50; y += 9) c.fillRect(x - 1, y, 6, 2); ellipse(c, x + 2, 50 - h, 6, 3, t.leaf2); } },
    hive: (c, t) => { for (const y of [38, 26]) { c.fillStyle = '#f4e4b0'; c.fillRect(10, y, 24, 11); c.fillStyle = '#d8b860'; c.fillRect(10, y + 4, 24, 2); c.fillStyle = '#8a6a3a'; c.fillRect(8, y - 2, 28, 3); c.fillStyle = '#3a2a18'; c.fillRect(18, y + 7, 8, 2); } c.fillStyle = '#6a4a2a'; c.fillRect(11, 49, 4, 3); c.fillRect(29, 49, 4, 3); c.fillStyle = '#2a2018'; for (const [x, y] of [[8, 22], [36, 30], [30, 16]]) { ellipse(c, x, y, 2.2, 1.6, '#f0c020'); c.fillRect(x - 1, y - 1, 1, 2); } },
    trellis: (c, t) => { c.strokeStyle = t.trunk; c.lineWidth = 3; for (const x of [6, 38]) { c.beginPath(); c.moveTo(x, 50); c.lineTo(x, 12); c.stroke(); } c.lineWidth = 1; for (const y of [16, 26, 36]) { c.beginPath(); c.moveTo(6, y); c.lineTo(38, y); c.stroke(); } for (let x = 9; x <= 35; x += 6) { ellipse(c, x, 18 + (x % 12), 5.5, 4, t.leaf); ellipse(c, x + 2, 30 + (x % 8), 4.5, 3.5, t.leaf2); } if (t.fruit) for (const [x, y] of [[12, 26], [24, 34], [32, 24], [18, 40], [28, 44]]) ellipse(c, x, y, 3, 3.6, t.fruit); },
    pineapple: (c, t) => { for (const [x, y, w] of [[12, 40, 8], [32, 40, 8], [22, 44, 9]]) { c.fillStyle = t.leaf; c.beginPath(); c.moveTo(22, 44); c.lineTo(x - w, y - 12); c.lineTo(x, y + 4); c.fill(); } ellipse(c, 22, 34, 8.5, 11, t.fruit); c.strokeStyle = 'rgba(120,70,10,.55)'; c.lineWidth = 1; for (let i = -8; i <= 8; i += 5) { c.beginPath(); c.moveTo(22 + i, 24); c.lineTo(22 + i + 6, 44); c.moveTo(22 + i, 44); c.lineTo(22 + i + 6, 24); c.stroke(); } c.fillStyle = t.leaf2; for (const [x, w] of [[22, 4], [17, 3], [27, 3]]) { c.beginPath(); c.moveTo(x - w, 25); c.lineTo(x, 8 + Math.abs(22 - x) * 1.5); c.lineTo(x + w, 25); c.fill(); } },
    cabbage: (c, t) => { ellipse(c, 22, 42, 14, 8, t.leaf); ellipse(c, 14, 40, 8, 6, t.leaf2); ellipse(c, 30, 40, 8, 6, t.leaf2); ellipse(c, 22, 38, 8, 6, t.leaf); ellipse(c, 22, 36, 4.5, 3.5, '#d4eca8'); },
    banana: (c, t) => { for (const [x, y, rx, ry] of [[10, 18, 10, 4], [34, 18, 10, 4], [14, 8, 11, 4], [30, 8, 11, 4], [22, 3, 4, 8]]) ellipse(c, x, y, rx, ry, t.leaf); ellipse(c, 22, 18, 5, 5, t.leaf2); },
  };
  for (const t of trees || []) canvas(scene, 'tree_' + t.id, 44, 56, (ctx) => {
    ellipse(ctx, 22, 50, 14, 4, 'rgba(0,0,0,.28)');
    if (t.young) { ctx.save(); ctx.translate(22, 50); ctx.scale(t.young, t.young); ctx.translate(-22, -50); }   // v0.47.3: a young tree is the same tree drawn smaller
    const wide = t.shape === 'baobab', trunkTop = t.shape === 'shrub' ? 36 : t.shape === 'conifer' ? 30 : t.shape === 'palm' ? 14 : t.shape === 'banana' ? 18 : 26;
    ctx.fillStyle = t.trunk;
    if (t.shape === 'palm') { ctx.beginPath(); ctx.moveTo(21, 50); ctx.quadraticCurveTo(26, 34, 24, 16); ctx.lineTo(28, 16); ctx.quadraticCurveTo(30, 34, 26, 50); ctx.fill(); }
    else if (wide) { ctx.beginPath(); ctx.moveTo(12, 50); ctx.quadraticCurveTo(15, 30, 17, 10); ctx.lineTo(27, 10); ctx.quadraticCurveTo(29, 30, 32, 50); ctx.fill(); }
    else if (!['spiky', 'hive', 'trellis', 'pineapple', 'cabbage'].includes(t.shape)) ctx.fillRect(19, trunkTop, 6, 50 - trunkTop);   // v0.39.7.4.1: crop and hive shapes carry no tree trunk
    (shapes[t.shape] || shapes.round)(ctx, t);
    if (t.glow) { ctx.save(); ctx.globalAlpha = .28; ellipse(ctx, 22, 20, 21, 19, t.glow); ctx.restore(); }   // a unique tree wears a soft halo
    if (t.fruit) [[12, 18], [24, 12], [30, 22], [20, 26], [15, 26]].forEach(([x, y], i) => { if (t.shape === 'conifer' || t.shape === 'spiky' || t.shape === 'flat' && i > 2) return; ellipse(ctx, x, Math.min(y + (t.shape === 'baobab' ? -6 : t.shape === 'palm' ? -4 : 0), 40), 2.6, 2.6, t.fruit); });
    if (t.young) ctx.restore();
  });
}
export const PLANT_FRAMES = { jtree: [0, 0, 54, 66], vine: [54, 0, 34, 48], bush: [88, 0, 36, 28] };   // one shared texture, so a screen full of jungle plants batches into few draw calls
export function makeJungle(scene) {
  canvas(scene, 'jplants', 124, 66, (ctx) => {
    ctx.save(); ctx.translate(0, 0);                                   // a broad, dark canopy tree wrapped in vines
    ellipse(ctx, 27, 60, 18, 5, 'rgba(0,0,0,.32)');
    ctx.fillStyle = '#4a3320'; ctx.fillRect(22, 34, 10, 26);
    circle(ctx, 14, 30, 14, '#1f4a2a'); circle(ctx, 40, 30, 14, '#1f4a2a'); circle(ctx, 27, 18, 17, '#265a31');
    circle(ctx, 20, 14, 8, '#3a7a40'); circle(ctx, 34, 24, 6, '#356e3a');
    ctx.strokeStyle = '#4d9a3a'; ctx.lineWidth = 2; for (const x of [12, 27, 42]) { ctx.beginPath(); ctx.moveTo(x, 28); ctx.quadraticCurveTo(x + 4, 42, x - 2, 54); ctx.stroke(); }
    ctx.restore(); ctx.save(); ctx.translate(54, 0);                    // a hanging curtain of vines
    ellipse(ctx, 17, 44, 12, 3, 'rgba(0,0,0,.25)');
    ctx.strokeStyle = '#3f8a3a'; ctx.lineWidth = 3;
    for (const [x, h] of [[7, 36], [14, 44], [21, 40], [28, 34]]) { ctx.beginPath(); ctx.moveTo(x, 2); ctx.quadraticCurveTo(x + 5, h / 2, x - 1, h); ctx.stroke(); ellipse(ctx, x - 1, h, 3, 2, '#5cb04a'); }
    ctx.fillStyle = '#6a4a2a'; ctx.fillRect(2, 0, 30, 4);
    ctx.restore(); ctx.save(); ctx.translate(88, 0);                    // canopy brush
    ellipse(ctx, 18, 24, 15, 4, 'rgba(0,0,0,.25)');
    circle(ctx, 10, 17, 9, '#2f6a35'); circle(ctx, 26, 17, 9, '#2f6a35'); circle(ctx, 18, 11, 10, '#3f8a43');
    [[8, 12], [20, 7], [27, 14], [15, 16]].forEach(([x, y]) => circle(ctx, x, y, 2, '#d85a7a'));
    ctx.restore();
  });
  const tex = scene.textures.get('jplants'); for (const [k, [x, y, w, h]] of Object.entries(PLANT_FRAMES)) if (!tex.has(k)) tex.add(k, 0, x, y, w, h);
  canvas(scene, 'web', 56, 56, (ctx) => {                                     // the Grand Spider's web, drawn over you
    ctx.strokeStyle = 'rgba(245,245,255,.9)'; ctx.lineWidth = 1.5;
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; ctx.beginPath(); ctx.moveTo(28, 28); ctx.lineTo(28 + Math.cos(a) * 26, 28 + Math.sin(a) * 26); ctx.stroke(); }
    for (const r of [8, 15, 22]) { ctx.beginPath(); for (let i = 0; i <= 8; i++) { const a = i * Math.PI / 4, rr = r * (i % 2 ? 0.9 : 1); ctx[i ? 'lineTo' : 'moveTo'](28 + Math.cos(a) * rr, 28 + Math.sin(a) * rr); } ctx.stroke(); }
  });
}
// One generator draws every jungle beast from a few parts. kind picks the silhouette, c is the body colour, a the accent.
const BEASTS = {
  spore_slime: ['blob', '#8f74b8', '#d4e58a', 30, 26], horned_beetle: ['beetle', '#3a4a6a', '#d9c48a', 34, 26], creepy_moth: ['moth', '#b8a4c9', '#5a3a6a', 32, 28],
  goober_goblin: ['goblin', '#a6b84e', '#c0763a', 30, 36], jungle_dog: ['dog', '#8a6a3a', '#d9c48a', 38, 28], evil_pixy: ['pixy', '#c8709c', '#a8dce8', 24, 30],
  vine_lurker: ['lurker', '#4f7a3a', '#c9d96a', 44, 40], rot_hound: ['dog', '#6a4a52', '#b8985a', 40, 30], mire_archer: ['archer', '#6d7a46', '#e0c86a', 46, 40], bog_troll: ['ogre', '#5f6e52', '#7a5a3a', 64, 68],
  snow_monkey: ['monkey', '#c9c2b4', '#d8604f', 20, 24], wild_boar: ['boar', '#5a4638', '#e8e0c8', 50, 36],
  green_monkey: ['monkey', '#93b04a', '#eadfae', 34, 40], spider_monkey: ['monkey', '#6b4a36', '#b8805a', 38, 44],
  velociraptor: ['raptor', '#86994a', '#e0b84a', 52, 44], saber_cat: ['cat', '#c8903a', '#f4eadb', 54, 38], thornback_boar: ['boar', '#6a4a3a', '#e8e0c8', 54, 38], mire_crocodile: ['croc', '#6d7a46', '#d9d29a', 62, 30],
  dire_wolf: ['dog', '#4a4f5a', '#c8d2e0', 66, 50], grand_spider: ['spider', '#2a2a32', '#c0302a', 68, 46], black_bear: ['bear', '#2a2420', '#c0a070', 66, 58],
  jungle_centaur: ['centaur', '#8a5a2a', '#d9b27a', 64, 66], mossback_ogre: ['ogre', '#80905a', '#8a6a3a', 62, 70], canopy_wyvern: ['wyvern', '#2f7a6a', '#e8c04a', 72, 56],
};
// Royal Field Art finish: a dark outline, a light rim on the upper left and a shaded underside, so every beast keeps a clear silhouette at game size.
function finishBeast(ctx, w, h) {
  const img = ctx.getImageData(0, 0, w, h), d = img.data, a = (x, y) => (x < 0 || y < 0 || x >= w || y >= h) ? 0 : d[(y * w + x) * 4 + 3];
  const solid = new Uint8Array(w * h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) solid[y * w + x] = a(x, y) > 150 ? 1 : 0;
  const s = (x, y) => (x < 0 || y < 0 || x >= w || y >= h) ? 0 : solid[y * w + x];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const o = (y * w + x) * 4;
    if (!solid[y * w + x]) { if (s(x - 1, y) || s(x + 1, y) || s(x, y - 1) || s(x, y + 1)) { d[o] = 16; d[o + 1] = 22; d[o + 2] = 16; d[o + 3] = 255; } continue; }
    const rim = !s(x - 2, y - 1) || !s(x - 1, y - 2) ? 26 : 0, shade = !s(x + 2, y + 1) || !s(x + 1, y + 2) ? -34 : 0, k = rim + shade;
    if (k) { d[o] = Math.max(0, Math.min(255, d[o] + k)); d[o + 1] = Math.max(0, Math.min(255, d[o + 1] + k)); d[o + 2] = Math.max(0, Math.min(255, d[o + 2] + k)); }
  }
  ctx.putImageData(img, 0, 0);
}
export const BEAST_KEYS = Object.keys(BEASTS);
export function makeBeasts(scene) {
  for (const [key, [kind, c, a, w, h]] of Object.entries(BEASTS)) canvas(scene, key, w, h, (ctx) => {
    const cx = w / 2, by = h - 6, line = (x0, y0, x1, y1, col, lw) => { ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); };
    const eyes = (x, y, col = '#fff', r = 2) => { circle(ctx, x - 4, y, r, col); circle(ctx, x + 4, y, r, col); ctx.fillStyle = '#111'; ctx.fillRect(x - 4.5, y - 0.5, 2, 2); ctx.fillRect(x + 3.5, y - 0.5, 2, 2); };
    ellipse(ctx, cx, h - 4, w * 0.36, 4, 'rgba(0,0,0,.3)');
    if (kind === 'blob') { ellipse(ctx, cx, by - 8, 13, 11, c); ellipse(ctx, cx - 4, by - 12, 5, 3, 'rgba(255,255,255,.3)'); [[-6, -4], [5, -10], [8, -3]].forEach(([x, y]) => circle(ctx, cx + x, by + y, 2.2, a)); eyes(cx, by - 9); }
    else if (kind === 'beetle') { ellipse(ctx, cx, by - 8, 14, 9, c); line(cx, by - 16, cx, by, '#1d2638', 2); [-9, 0, 9].forEach(x => { line(cx + x, by - 2, cx + x - 3, by + 3, '#222', 2); }); circle(ctx, cx + 11, by - 9, 5, '#222'); line(cx + 12, by - 13, cx + 17, by - 22, a, 3); line(cx + 14, by - 12, cx + 21, by - 17, a, 3); }
    else if (kind === 'moth') { ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(cx, by - 12); ctx.lineTo(cx - 15, by - 24); ctx.lineTo(cx - 12, by - 4); ctx.closePath(); ctx.fill(); ctx.beginPath(); ctx.moveTo(cx, by - 12); ctx.lineTo(cx + 15, by - 24); ctx.lineTo(cx + 12, by - 4); ctx.closePath(); ctx.fill(); circle(ctx, cx - 8, by - 15, 3, a); circle(ctx, cx + 8, by - 15, 3, a); ellipse(ctx, cx, by - 9, 3, 8, '#3a2a44'); eyes(cx, by - 14, '#f4ff8a', 1.6); }
    else if (kind === 'goblin') { ellipse(ctx, cx, by - 10, 8, 10, c); circle(ctx, cx, by - 25, 8, c); ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(cx - 8, by - 26); ctx.lineTo(cx - 17, by - 30); ctx.lineTo(cx - 8, by - 21); ctx.fill(); ctx.beginPath(); ctx.moveTo(cx + 8, by - 26); ctx.lineTo(cx + 17, by - 30); ctx.lineTo(cx + 8, by - 21); ctx.fill(); eyes(cx, by - 26, '#ffeb6a'); ctx.fillStyle = a; ctx.fillRect(cx - 7, by - 10, 14, 4); line(cx - 5, by - 1, cx - 6, by + 4, '#3a5a2a', 3); line(cx + 5, by - 1, cx + 6, by + 4, '#3a5a2a', 3); }
    else if (kind === 'monkey') {   // long limbs and a curled tail so it reads as a monkey, not a frog; the spider monkey is lankier
      const L = w > 36 ? 5 : 0;
      ctx.strokeStyle = c; ctx.lineWidth = 3.2; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(cx - 6, by - 10); ctx.bezierCurveTo(cx - 24, by - 8, cx - 26, by - 30 - L, cx - 14, by - 34 - L); ctx.stroke();
      line(cx - 8, by - 20, cx - 17, by - 6 - L, c, 3.4); line(cx + 8, by - 20, cx + 17, by - 6 - L, c, 3.4); circle(ctx, cx - 17, by - 5 - L, 2.4, a); circle(ctx, cx + 17, by - 5 - L, 2.4, a);
      [-4, 4].forEach(x => { line(cx + x, by - 6, cx + x + x / 2, by + 1, c, 4.2); ellipse(ctx, cx + x + x / 2, by + 2, 3.4, 1.8, a); });
      ellipse(ctx, cx, by - 15, 8.5, 10 + L / 2, c); ellipse(ctx, cx, by - 13, 5, 7, a);
      circle(ctx, cx - 10, by - 31 - L / 2, 4.4, c); circle(ctx, cx + 10, by - 31 - L / 2, 4.4, c); circle(ctx, cx - 10, by - 31 - L / 2, 2.2, a); circle(ctx, cx + 10, by - 31 - L / 2, 2.2, a);
      circle(ctx, cx, by - 28 - L / 2, 8.4, c); ellipse(ctx, cx, by - 26 - L / 2, 6, 5.2, a); eyes(cx, by - 30 - L / 2, '#fff', 1.7); ctx.fillStyle = '#2a1a12'; ctx.fillRect(cx - 1.2, by - 25 - L / 2, 2.4, 1.6);
    }
    else if (kind === 'lurker') {   // a mound of vines with a hungry mouth; it sits still until you step close
      ellipse(ctx, cx, by - 6, 18, 8, '#3a5a2a');
      [[-14, -26, -8], [14, -28, 8], [0, -34, 0], [-20, -14, -14], [20, -14, 14]].forEach(([x, y, k]) => { ctx.strokeStyle = c; ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(cx + x * 0.4, by - 8); ctx.quadraticCurveTo(cx + x + k, by + y * 0.5, cx + x, by + y); ctx.stroke(); circle(ctx, cx + x, by + y, 2.4, a); });
      ellipse(ctx, cx, by - 16, 11, 9, '#2a3a22'); ellipse(ctx, cx, by - 14, 8, 5.5, '#7a2a3a'); ctx.fillStyle = '#f4efe0'; for (let t = -3; t <= 3; t++) { ctx.beginPath(); ctx.moveTo(cx + t * 2.4 - 1, by - 19); ctx.lineTo(cx + t * 2.4, by - 15); ctx.lineTo(cx + t * 2.4 + 1, by - 19); ctx.fill(); }
      circle(ctx, cx - 6, by - 23, 2, '#e8f06a'); circle(ctx, cx + 6, by - 23, 2, '#e8f06a');
    }
    else if (kind === 'archer') {   // a bog lizard with a swollen throat sac, for spitting
      ellipse(ctx, cx - 2, by - 12, 14, 9, c); line(cx - 14, by - 10, cx - 24, by - 4, c, 5); [-8, 6].forEach(x => { line(cx + x, by - 5, cx + x - 2, by + 2, c, 4); ellipse(ctx, cx + x - 2, by + 3, 4, 1.8, c); });
      circle(ctx, cx + 14, by - 20, 7, c); ellipse(ctx, cx + 20, by - 18, 6, 4, c); circle(ctx, cx + 12, by - 26, 2.6, '#f4efe0'); circle(ctx, cx + 17, by - 25, 2.6, '#f4efe0'); circle(ctx, cx + 12, by - 26, 1.2, '#111'); circle(ctx, cx + 17, by - 25, 1.2, '#111');
      circle(ctx, cx + 12, by - 11, 6.5, a); circle(ctx, cx + 10, by - 13, 2, 'rgba(255,255,255,.5)'); ctx.fillStyle = '#3a4a2a'; for (let t = 0; t < 4; t++) ctx.fillRect(cx - 12 + t * 5, by - 21, 2, 3);
    }
    else if (kind === 'dog') { ellipse(ctx, cx - 2, by - 12, w * 0.3, h * 0.2, c); circle(ctx, cx + w * 0.3, by - 17, h * 0.15, c); ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(cx + w * 0.3 - 4, by - 17 - h * 0.15); ctx.lineTo(cx + w * 0.3, by - 17 - h * 0.3); ctx.lineTo(cx + w * 0.3 + 4, by - 17 - h * 0.15); ctx.fill(); line(cx - w * 0.3, by - 14, cx - w * 0.42, by - 22, c, 4); [-0.2, -0.05, 0.12, 0.24].forEach(f => line(cx + w * f, by - 6, cx + w * f, by + 2, c, 4)); ctx.fillStyle = a; ctx.fillRect(cx + w * 0.3 + 3, by - 15, 5, 3); circle(ctx, cx + w * 0.3 + 1, by - 19, 1.6, '#ffdd55'); }
    else if (kind === 'pixy') { ctx.fillStyle = 'rgba(159,232,255,.7)'; ctx.beginPath(); ctx.ellipse(cx - 8, by - 18, 8, 5, -0.6, 0, 7); ctx.ellipse(cx + 8, by - 18, 8, 5, 0.6, 0, 7); ctx.fill(); ellipse(ctx, cx, by - 10, 4, 7, c); circle(ctx, cx, by - 19, 5, '#f4d9c4'); eyes(cx, by - 19, '#fff', 1.4); ctx.fillStyle = '#7a2a9a'; ctx.beginPath(); ctx.moveTo(cx - 4, by - 22); ctx.lineTo(cx, by - 31); ctx.lineTo(cx + 4, by - 22); ctx.fill(); circle(ctx, cx + 9, by - 6, 2.5, a); }
    else if (kind === 'raptor') { ellipse(ctx, cx - 4, by - 18, 15, 10, c); line(cx - 16, by - 16, cx - 28, by - 8, c, 6); line(cx + 8, by - 22, cx + 16, by - 34, c, 7); ellipse(ctx, cx + 20, by - 36, 8, 5, c); ctx.fillStyle = '#fff'; [0, 3, 6].forEach(i => ctx.fillRect(cx + 17 + i, by - 33, 2, 3)); circle(ctx, cx + 22, by - 38, 1.8, a); [-6, 6].forEach(x => { line(cx + x, by - 10, cx + x - 2, by + 2, c, 5); line(cx + x - 2, by + 2, cx + x + 4, by + 3, a, 2); }); line(cx - 14, by - 22, cx - 12, by - 10, a, 3); }
    else if (kind === 'cat') { ellipse(ctx, cx - 2, by - 14, 20, 10, c); circle(ctx, cx + 20, by - 20, 8, c); ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(cx + 14, by - 26); ctx.lineTo(cx + 15, by - 33); ctx.lineTo(cx + 20, by - 27); ctx.fill(); ctx.beginPath(); ctx.moveTo(cx + 22, by - 27); ctx.lineTo(cx + 27, by - 33); ctx.lineTo(cx + 28, by - 25); ctx.fill(); ctx.fillStyle = a; ctx.fillRect(cx + 22, by - 17, 2, 8); ctx.fillRect(cx + 26, by - 17, 2, 8); circle(ctx, cx + 22, by - 22, 1.6, '#ffe46a'); line(cx - 20, by - 18, cx - 28, by - 28, c, 4); [-12, -2, 8, 16].forEach(x => line(cx + x, by - 8, cx + x, by + 2, c, 5)); ctx.fillStyle = '#7a4a1a'; [[-8, -18], [0, -20], [8, -17]].forEach(([x, y]) => ctx.fillRect(cx + x, by + y, 3, 6)); }
    else if (kind === 'boar') { ellipse(ctx, cx - 2, by - 14, 20, 12, c); circle(ctx, cx + 20, by - 14, 9, c); ctx.fillStyle = a; ctx.beginPath(); ctx.moveTo(cx + 24, by - 10); ctx.lineTo(cx + 32, by - 14); ctx.lineTo(cx + 25, by - 14); ctx.fill(); circle(ctx, cx + 22, by - 17, 1.6, '#fff'); ctx.fillStyle = '#3a2a22'; for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.moveTo(cx - 14 + i * 5, by - 24); ctx.lineTo(cx - 12 + i * 5, by - 31); ctx.lineTo(cx - 9 + i * 5, by - 24); ctx.fill(); } [-12, -2, 10, 18].forEach(x => line(cx + x, by - 6, cx + x, by + 2, '#3a2a22', 5)); }
    else if (kind === 'croc') { ellipse(ctx, cx, by - 8, 26, 8, c); ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(cx + 22, by - 14); ctx.lineTo(cx + 36, by - 10); ctx.lineTo(cx + 22, by - 4); ctx.fill(); ctx.fillStyle = '#fff'; for (let i = 0; i < 5; i++) ctx.fillRect(cx + 24 + i * 3, by - 10, 2, 3); line(cx - 24, by - 8, cx - 36, by - 4, c, 6); circle(ctx, cx + 18, by - 16, 2.4, '#ffdd55'); ctx.fillStyle = a; for (let i = 0; i < 7; i++) ctx.fillRect(cx - 18 + i * 6, by - 17, 3, 4); [-12, 8].forEach(x => line(cx + x, by - 3, cx + x - 3, by + 3, c, 5)); }
    else if (kind === 'spider') { ellipse(ctx, cx, by - 18, 15, 12, c); circle(ctx, cx + 14, by - 20, 7, c); ellipse(ctx, cx - 4, by - 20, 5, 5, a); [-1, 1].forEach(sd => [0, 1, 2, 3].forEach(i => { const x0 = cx + 4 - i * 6, ky = by - 26 + i * 3; line(x0, by - 16, x0 + sd * 2, ky, '#15151a', 3); line(x0 + sd * 2, ky, x0 + sd * 8, by + 4, '#15151a', 3); })); [0, 1, 2, 3].forEach(i => circle(ctx, cx + 16 + (i % 2) * 3, by - 24 + Math.floor(i / 2) * 4, 1.6, a)); }
    else if (kind === 'bear') { ellipse(ctx, cx, by - 22, 22, 18, c); circle(ctx, cx + 12, by - 38, 12, c); circle(ctx, cx + 4, by - 48, 4.5, c); circle(ctx, cx + 20, by - 48, 4.5, c); ellipse(ctx, cx + 18, by - 35, 6, 4.5, a); circle(ctx, cx + 20, by - 37, 2, '#111'); circle(ctx, cx + 11, by - 41, 1.8, '#ffdd55'); [-12, 12].forEach(x => { ellipse(ctx, cx + x, by - 5, 7, 8, c); ctx.fillStyle = '#e8e0d0'; for (const i of [0, 1, 2]) ctx.fillRect(cx + x - 4 + i * 3, by + 2, 2, 3); }); }
    else if (kind === 'centaur') { ellipse(ctx, cx - 6, by - 20, 22, 11, c); ellipse(ctx, cx - 14, by - 24, 8, 4, 'rgba(255,255,255,.14)'); [-18, -8, 6, 14].forEach(x => line(cx + x, by - 12, cx + x - 1, by + 2, '#5a3a1a', 4)); line(cx - 26, by - 22, cx - 34, by - 12, '#2a1a0a', 4); ellipse(ctx, cx + 12, by - 36, 7, 12, '#4a6a8a'); ellipse(ctx, cx + 12, by - 33, 7, 2.6, '#c9a14a'); line(cx + 5, by - 40, cx + 1, by - 30, '#e0b890', 3.5); line(cx + 19, by - 42, cx + 28, by - 56, '#e0b890', 3.5); circle(ctx, cx + 12, by - 53, 6.5, '#e0b890'); ctx.fillStyle = '#2a1a0a'; ctx.beginPath(); ctx.arc(cx + 12, by - 55, 7, Math.PI, 0); ctx.fill(); ctx.fillRect(cx + 5, by - 55, 3, 9); ctx.fillStyle = '#111'; ctx.fillRect(cx + 9, by - 53, 2, 2); ctx.fillRect(cx + 14, by - 53, 2, 2); line(cx + 28, by - 56, cx + 30, by - 22, a, 2.6); ctx.fillStyle = '#c9d2da'; ctx.beginPath(); ctx.moveTo(cx + 27, by - 56); ctx.lineTo(cx + 29, by - 66); ctx.lineTo(cx + 32, by - 56); ctx.fill(); }
    else if (kind === 'ogre') { ellipse(ctx, cx, by - 26, 22, 24, c); circle(ctx, cx + 2, by - 56, 11, c); ctx.fillStyle = '#e8e0c8'; ctx.beginPath(); ctx.moveTo(cx - 3, by - 49); ctx.lineTo(cx - 1, by - 43); ctx.lineTo(cx + 1, by - 49); ctx.fill(); ctx.beginPath(); ctx.moveTo(cx + 4, by - 49); ctx.lineTo(cx + 6, by - 43); ctx.lineTo(cx + 8, by - 49); ctx.fill(); eyes(cx + 2, by - 58, '#ffdd55', 2); ['#4d9a3a', '#3f8a3a'].forEach((col, i) => ellipse(ctx, cx - 10 + i * 18, by - 38, 8, 5, col)); line(cx - 22, by - 40, cx - 28, by - 14, c, 8); line(cx + 22, by - 40, cx + 30, by - 20, c, 8); line(cx + 30, by - 20, cx + 32, by - 60, a, 5); [-8, 9].forEach(x => line(cx + x, by - 8, cx + x, by + 2, c, 9)); }
    else if (kind === 'wyvern') { ellipse(ctx, cx, by - 22, 16, 9, c); ctx.fillStyle = '#245f52'; ctx.beginPath(); ctx.moveTo(cx - 4, by - 26); ctx.lineTo(cx - 30, by - 50); ctx.lineTo(cx - 16, by - 22); ctx.fill(); ctx.beginPath(); ctx.moveTo(cx + 4, by - 26); ctx.lineTo(cx + 30, by - 50); ctx.lineTo(cx + 16, by - 22); ctx.fill(); line(cx + 12, by - 26, cx + 22, by - 36, c, 6); circle(ctx, cx + 25, by - 38, 6, c); ctx.fillStyle = a; ctx.beginPath(); ctx.moveTo(cx + 30, by - 38); ctx.lineTo(cx + 38, by - 36); ctx.lineTo(cx + 30, by - 34); ctx.fill(); line(cx - 14, by - 22, cx - 32, by - 12, c, 4); ctx.fillStyle = '#c0302a'; ctx.beginPath(); ctx.moveTo(cx - 32, by - 14); ctx.lineTo(cx - 38, by - 10); ctx.lineTo(cx - 32, by - 8); ctx.fill(); circle(ctx, cx + 26, by - 40, 1.6, '#ffdd55'); [-4, 6].forEach(x => line(cx + x, by - 14, cx + x, by - 6, a, 3)); }
    finishBeast(ctx, w, h);
  });
}
export function makeMarkShrine(scene) {
  canvas(scene, 'mark_glow', 40, 40, (ctx) => { const g = ctx.createRadialGradient(20, 20, 2, 20, 20, 19); g.addColorStop(0, 'rgba(255,255,255,.9)'); g.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, 40, 40); });
}

// ---- Paper-cut art (the new direction): flat layered shapes, smooth edges, a pale paper rim and a soft drop shadow under every layer. No pixel outline pass. ----
function cutShape(ctx, path, fill, lift = 1) {
  ctx.save(); ctx.translate(2.5 * lift, 4 * lift); ctx.fillStyle = 'rgba(12,24,14,.30)'; ctx.beginPath(); path(ctx); ctx.fill(); ctx.restore();
  ctx.beginPath(); path(ctx); ctx.fillStyle = fill; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(255,252,232,.5)'; ctx.stroke();
}
// ---- v0.22.4: twelve paper-cut sea and river mobs (all face right; the world flips them) ----
export function makeSeaMobs(scene) {
  // v0.22.5.1: drawn at 2x and shown at half size for smooth edges, with a crisp darker outline per cutout piece
  const cv = (key, w, h, fn) => canvas(scene, key, w * 2, h * 2, ctx => { ctx.scale(2, 2); ctx.lineJoin = 'round'; ctx.lineCap = 'round'; fn(ctx); });
  const dark = (hex, k) => { const n = parseInt(hex.slice(1), 16), f = c => Math.max(0, Math.round(c * (1 - k))); return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`; };
  const cut = (ctx, path, fill, lift = 1) => {
    ctx.save(); ctx.translate(1.6 * lift, 2.6 * lift); ctx.fillStyle = 'rgba(8,24,40,.28)'; ctx.beginPath(); path(ctx); ctx.fill(); ctx.restore();
    ctx.beginPath(); path(ctx); ctx.fillStyle = fill; ctx.fill(); ctx.lineWidth = 1.5; ctx.strokeStyle = fill.startsWith('#') ? dark(fill, 0.5) : '#2a3a48'; ctx.stroke();
  };
  const scales = (ctx, path, cx, cy, rx, ry, col) => {   // rows of little overlapping arcs, clipped to the body shape
    ctx.save(); ctx.beginPath(); path(ctx); ctx.clip(); ctx.strokeStyle = col; ctx.lineWidth = 1; ctx.globalAlpha = 0.55;
    for (let r = -ry; r <= ry; r += 4.5) for (let x = cx - rx + ((Math.round(r / 4.5) % 2) ? 3 : 0); x < cx + rx; x += 6) { ctx.beginPath(); ctx.arc(x, cy + r, 3.2, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke(); }
    ctx.restore();
  };
  const eye = (ctx, x, y, r = 2.4) => { ctx.fillStyle = '#fffbe8'; ctx.beginPath(); ctx.arc(x, y, r + 1, 0, 7); ctx.fill(); ctx.strokeStyle = '#1a1a22'; ctx.lineWidth = 0.8; ctx.stroke(); ctx.fillStyle = '#1a1a22'; ctx.beginPath(); ctx.arc(x + 0.6, y, r * 0.6, 0, 7); ctx.fill(); };
  const teeth = (ctx, x, y, n, s = 3) => { ctx.fillStyle = '#fffbe8'; for (let i = 0; i < n; i++) { ctx.beginPath(); ctx.moveTo(x + i * s * 1.6, y); ctx.lineTo(x + i * s * 1.6 + s, y + s * 1.6); ctx.lineTo(x + i * s * 1.6 + s * 2, y); ctx.fill(); } };
  const fish = (ctx, o) => {   // a generic cut-paper fish: tail, back fin, body, belly, eye
    const { body, belly, fin, tail, cx = 32, cy = 24, rx = 22, ry = 11 } = o; ctx.lineJoin = 'round';
    cut(ctx, g => { g.moveTo(cx - rx + 2, cy); g.lineTo(cx - rx - 12, cy - ry); g.lineTo(cx - rx - 6, cy); g.lineTo(cx - rx - 12, cy + ry); g.closePath(); }, tail);
    cut(ctx, g => { g.moveTo(cx - 8, cy - ry + 2); g.lineTo(cx, cy - ry - 11); g.lineTo(cx + 8, cy - ry + 2); g.closePath(); }, fin);
    cut(ctx, g => { g.ellipse(cx, cy, rx, ry, 0, 0, 7); }, body);
    scales(ctx, g => { g.ellipse(cx, cy, rx, ry, 0, 0, 7); }, cx, cy, rx, ry, o.scale || dark(body, 0.4));
    cut(ctx, g => { g.ellipse(cx + 2, cy + ry * 0.4, rx * 0.8, ry * 0.5, 0, 0, 7); }, belly, 0.4);
    eye(ctx, cx + rx * 0.6, cy - ry * 0.25);
  };
  cv('sm_cinder_shark', 72, 48, ctx => { fish(ctx, { body: '#4a4650', belly: '#c8c0b8', fin: '#2a2830', tail: '#2a2830', cx: 34, cy: 26, rx: 24, ry: 11 });
    ctx.fillStyle = '#ff7a2a'; for (const [x, y] of [[20, 26], [28, 22], [36, 27], [44, 23]]) { ctx.beginPath(); ctx.arc(x, y, 2.2, 0, 7); ctx.fill(); }   // glowing embers on the flank
    teeth(ctx, 48, 30, 3, 2.2); });
  // v0.27.3 the Yuhold sea lane: a see-through jelly, a spiny triggerfish and a gentle dugong
  cv('sm_phantom_jelly', 48, 56, ctx => {
    ctx.globalAlpha = 0.85;
    for (const x of [14, 22, 30, 38]) { ctx.strokeStyle = '#d9ecf5'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(x, 30); ctx.bezierCurveTo(x - 5, 38, x + 5, 44, x - 2, 54); ctx.stroke(); }
    cut(ctx, g => { g.moveTo(5, 32); g.quadraticCurveTo(4, 3, 24, 3); g.quadraticCurveTo(44, 3, 43, 32); g.quadraticCurveTo(24, 38, 5, 32); g.closePath(); }, '#e8f4fa');
    ctx.fillStyle = 'rgba(180,220,255,.55)'; ctx.beginPath(); ctx.ellipse(18, 14, 8, 5, -0.4, 0, 7); ctx.fill();
    ctx.globalAlpha = 1; ctx.fillStyle = '#6a8aa8'; for (const x of [18, 30]) { ctx.beginPath(); ctx.arc(x, 24, 2.2, 0, 7); ctx.fill(); }
  });
  cv('sm_bolt_triggerfish', 64, 48, ctx => {
    fish(ctx, { body: '#3f6fa8', belly: '#d8e6f2', fin: '#e8c43a', tail: '#2a4a78', cx: 32, cy: 26, rx: 20, ry: 12 });
    cut(ctx, g => { g.moveTo(26, 14); g.lineTo(30, 1); g.lineTo(34, 14); g.closePath(); }, '#fff2a0');           // the locked dorsal spine
    ctx.strokeStyle = '#ffe85a'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(30, 1); ctx.lineTo(25, 5); ctx.lineTo(33, 6); ctx.lineTo(28, 10); ctx.stroke();   // a little arc of lightning
  });
  cv('sm_harmony_dugong', 76, 44, ctx => {
    cut(ctx, g => { g.moveTo(8, 26); g.lineTo(0, 12); g.lineTo(12, 18); g.lineTo(14, 30); g.closePath(); }, '#6a7e8e');                // fluke tail
    cut(ctx, g => { g.ellipse(36, 26, 26, 12, 0, 0, 7); }, '#8da0ae');
    cut(ctx, g => { g.ellipse(38, 31, 19, 6, 0, 0, 7); }, '#c8d4dc', 0.4);
    cut(ctx, g => { g.ellipse(58, 26, 10, 9, 0, 0, 7); }, '#8da0ae');                                                                     // the snout
    cut(ctx, g => { g.ellipse(34, 34, 8, 3, 0.5, 0, 7); }, '#6a7e8e');                                                                    // flipper
    eye(ctx, 56, 22, 1.8); ctx.strokeStyle = '#4a5a68'; ctx.lineWidth = 0.9; for (const y of [30, 32]) { ctx.beginPath(); ctx.moveTo(62, y); ctx.lineTo(68, y + 1); ctx.stroke(); }   // whiskers
    ctx.strokeStyle = 'rgba(200,230,255,.8)'; ctx.lineWidth = 1.2; for (const r of [6, 10]) { ctx.beginPath(); ctx.arc(66, 14, r, -0.9, 0.2); ctx.stroke(); }   // the hum, as little arcs
  });
  // v0.33 Coral Square: reef creatures, all paper-cut and colorful (DRAFT art)
  const rf = (id, w, h, fn) => cv('sm_' + id, w, h, fn);
  const spots = (ctx, pts, col, r = 1.6) => { ctx.fillStyle = col; for (const [x, y] of pts) { ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); } };
  const legs = (ctx, cx, cy, n, len, col) => { ctx.strokeStyle = col; ctx.lineWidth = 3; for (let i = 0; i < n; i++) { const a = Math.PI * (0.1 + 0.8 * i / (n - 1)); ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * 6 - 0, cy + 4); ctx.quadraticCurveTo(cx + Math.cos(a) * len, cy + len, cx + Math.cos(a) * len * 1.3 + (i % 2 ? 6 : -6), cy + len * 0.9 + 4); ctx.stroke(); } };
  rf('reef_parrotfish', 64, 48, ctx => { fish(ctx, { body: '#3aa89a', belly: '#c8f0d8', fin: '#e86a8a', tail: '#2a7a7a', cx: 32, cy: 26, rx: 21, ry: 15 }); cut(ctx, g => { g.ellipse(48, 22, 9, 8, 0, 0, 7); }, '#5ac8b0'); eye(ctx, 49, 20, 1.8); spots(ctx, [[22, 22], [28, 30], [34, 20]], '#2a6a6a'); });
  rf('napoleon_wrasse', 68, 48, ctx => { fish(ctx, { body: '#3a8aa8', belly: '#d8e8f0', fin: '#2a5a8a', tail: '#2a5a8a', cx: 34, cy: 26, rx: 24, ry: 12 }); cut(ctx, g => { g.ellipse(52, 18, 6, 6, 0, 0, 7); }, '#4aa0c0'); eye(ctx, 52, 20, 1.6); });
  rf('coral_trout', 56, 40, ctx => { fish(ctx, { body: '#e0503a', belly: '#f8d0b8', fin: '#c8301a', tail: '#a8281a', cx: 28, cy: 22, rx: 17, ry: 10 }); spots(ctx, [[20, 18], [26, 16], [32, 20], [24, 24], [34, 26]], '#6ac8f0', 1.4); eye(ctx, 40, 20, 1.5); });
  rf('reef_manta', 88, 56, ctx => { cut(ctx, g => { g.moveTo(44, 8); g.quadraticCurveTo(70, 8, 86, 28); g.quadraticCurveTo(62, 26, 44, 44); g.quadraticCurveTo(26, 26, 2, 28); g.quadraticCurveTo(18, 8, 44, 8); g.closePath(); }, '#3a4a6a'); cut(ctx, g => { g.ellipse(44, 30, 10, 8, 0, 0, 7); }, '#e8eef4'); ctx.strokeStyle = '#3a4a6a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(44, 44); ctx.lineTo(44, 54); ctx.stroke(); eye(ctx, 38, 14, 1.4); eye(ctx, 50, 14, 1.4); });
  rf('giant_clam', 60, 44, ctx => { cut(ctx, g => { g.ellipse(30, 30, 24, 10, 0, 0, 7); }, '#8a6aa8'); cut(ctx, g => { g.moveTo(6, 28); g.quadraticCurveTo(30, -4, 54, 28); g.quadraticCurveTo(30, 18, 6, 28); g.closePath(); }, '#e8d8c8'); ctx.strokeStyle = '#b8a090'; ctx.lineWidth = 1.2; for (const x of [16, 24, 30, 36, 44]) { ctx.beginPath(); ctx.moveTo(30, 26); ctx.lineTo(x, 12); ctx.stroke(); } cut(ctx, g => { g.ellipse(30, 30, 14, 4, 0, 0, 7); }, '#3aa8c8'); });
  rf('orangutan_crab', 44, 40, ctx => { legs(ctx, 22, 20, 4, 11, '#c8601a'); cut(ctx, g => { g.ellipse(22, 20, 13, 10, 0, 0, 7); }, '#d8702a'); spots(ctx, [[14, 14], [22, 12], [30, 14], [18, 24], [28, 24]], '#f0a050', 3); eye(ctx, 17, 18, 1.4); eye(ctx, 27, 18, 1.4); });
  rf('spine_veil_dancer', 64, 52, ctx => { ctx.strokeStyle = '#d86a3a'; ctx.lineWidth = 2; for (let i = 0; i < 11; i++) { const a = -Math.PI + i * (Math.PI / 10); ctx.beginPath(); ctx.moveTo(32, 26); ctx.lineTo(32 + Math.cos(a) * 28, 26 + Math.sin(a) * 22); ctx.stroke(); } fish(ctx, { body: '#e8c8a0', belly: '#fff0d8', fin: '#c8501a', tail: '#a8401a', cx: 32, cy: 28, rx: 16, ry: 10 }); ctx.strokeStyle = '#7a2a1a'; ctx.lineWidth = 2; for (const x of [24, 30, 36]) { ctx.beginPath(); ctx.moveTo(x, 20); ctx.lineTo(x, 36); ctx.stroke(); } eye(ctx, 44, 26, 1.5); });
  rf('mirage_octopus', 60, 56, ctx => { legs(ctx, 30, 24, 8, 14, '#c8a070'); cut(ctx, g => { g.ellipse(30, 20, 14, 15, 0, 0, 7); }, '#d8b888'); ctx.strokeStyle = '#6a4a2a'; ctx.lineWidth = 3; for (const y of [12, 20, 28]) { ctx.beginPath(); ctx.moveTo(20, y); ctx.lineTo(40, y); ctx.stroke(); } eye(ctx, 24, 24, 2); eye(ctx, 36, 24, 2); });
  rf('giant_trevally', 64, 48, ctx => fish(ctx, { body: '#a8b8c8', belly: '#f0f4f8', fin: '#e8d048', tail: '#7a8a9a', cx: 32, cy: 26, rx: 22, ry: 14 }));
  rf('great_barracuda', 80, 36, ctx => { fish(ctx, { body: '#6a7a8a', belly: '#d8e0e8', fin: '#4a5a6a', tail: '#4a5a6a', cx: 40, cy: 18, rx: 30, ry: 8 }); cut(ctx, g => { g.moveTo(56, 18); g.lineTo(74, 17); g.lineTo(74, 21); g.closePath(); }, '#8a9aaa'); spots(ctx, [[28, 16], [36, 18], [44, 16]], '#3a4a5a', 1.8); eye(ctx, 60, 16, 1.5); });
  rf('abyssal_krait', 72, 40, ctx => { ctx.strokeStyle = '#2a2a36'; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(6, 30); ctx.bezierCurveTo(20, 6, 34, 34, 48, 14); ctx.bezierCurveTo(56, 6, 62, 16, 66, 10); ctx.stroke(); ctx.strokeStyle = '#e8eef4'; ctx.lineWidth = 3; ctx.setLineDash([3, 6]); ctx.beginPath(); ctx.moveTo(6, 30); ctx.bezierCurveTo(20, 6, 34, 34, 48, 14); ctx.stroke(); ctx.setLineDash([]); eye(ctx, 64, 9, 1.4); });
  rf('ledge_lurker', 72, 40, ctx => { cut(ctx, g => { g.ellipse(36, 24, 28, 12, 0, 0, 7); }, '#9a7a4a'); ctx.fillStyle = '#c8a870'; for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.arc(10 + i * 6.5, 34, 3.4, 0, 7); ctx.fill(); } spots(ctx, [[22, 20], [34, 16], [46, 22], [54, 18], [30, 26]], '#6a4a2a', 3); eye(ctx, 60, 20, 1.5); });
  rf('cavitation_striker', 64, 44, ctx => { cut(ctx, g => { g.ellipse(32, 24, 20, 10, 0, 0, 7); }, '#3aa86a'); cut(ctx, g => { g.ellipse(46, 20, 8, 7, 0, 0, 7); }, '#e87a2a'); ctx.fillStyle = '#e8d048'; for (let i = 0; i < 4; i++) ctx.fillRect(16 + i * 6, 16, 3, 16); cut(ctx, g => { g.ellipse(54, 28, 6, 4, 0, 0, 7); }, '#e8502a'); eye(ctx, 48, 17, 1.8); });
  rf('key_snatcher_crab', 48, 40, ctx => { legs(ctx, 24, 20, 4, 11, '#6a3a8a'); cut(ctx, g => { g.ellipse(24, 20, 13, 9, 0, 0, 7); }, '#8a4ab0'); cut(ctx, g => { g.ellipse(8, 14, 6, 5, 0, 0, 7); }, '#c070f0'); cut(ctx, g => { g.ellipse(40, 14, 6, 5, 0, 0, 7); }, '#c070f0'); eye(ctx, 19, 16, 1.4); eye(ctx, 29, 16, 1.4); });
  rf('scarlet_octopus', 130, 110, ctx => { legs(ctx, 65, 50, 8, 34, '#b0201a'); cut(ctx, g => { g.ellipse(65, 38, 34, 34, 0, 0, 7); }, '#d8302a'); spots(ctx, [[48, 30], [64, 20], [80, 30], [56, 46], [74, 46]], '#f08a6a', 4); cut(ctx, g => { g.ellipse(52, 44, 7, 7, 0, 0, 7); }, '#f8e8a0'); cut(ctx, g => { g.ellipse(78, 44, 7, 7, 0, 0, 7); }, '#f8e8a0'); eye(ctx, 52, 44, 3); eye(ctx, 78, 44, 3); });
  // v0.33.2 more reef life (DRAFT art)
  rf('current_weaver', 80, 40, ctx => { ctx.strokeStyle = '#2a6a8a'; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(8, 28); ctx.bezierCurveTo(22, 6, 36, 34, 50, 16); ctx.bezierCurveTo(60, 8, 66, 18, 72, 12); ctx.stroke(); ctx.strokeStyle = '#8ad8f0'; ctx.lineWidth = 3; ctx.setLineDash([4, 6]); ctx.beginPath(); ctx.moveTo(8, 28); ctx.bezierCurveTo(22, 6, 36, 34, 50, 16); ctx.stroke(); ctx.setLineDash([]); cut(ctx, g => { g.ellipse(70, 12, 7, 5, 0, 0, 7); }, '#3a8aa8'); eye(ctx, 72, 11, 1.4); });
  rf('siren_cuttlefish', 64, 48, ctx => { legs(ctx, 32, 28, 6, 12, '#8a4a8a'); cut(ctx, g => { g.ellipse(32, 20, 22, 13, 0, 0, 7); }, '#c070b0'); spots(ctx, [[18, 18], [26, 14], [34, 18], [42, 14], [22, 24], [38, 24]], '#f8d0f0', 2.4); ctx.strokeStyle = '#70e0d0'; ctx.lineWidth = 1.6; for (const x of [14, 26, 38, 50]) { ctx.beginPath(); ctx.moveTo(x, 10); ctx.lineTo(x + 4, 30); ctx.stroke(); } eye(ctx, 46, 20, 2.2); });
  rf('bore_worm_bastion', 52, 56, ctx => { for (const [x, h, c] of [[10, 30, '#c8a878'], [20, 44, '#d8b888'], [32, 36, '#c8a878'], [42, 26, '#b89868']]) { cut(ctx, g => { g.moveTo(x - 6, 52); g.lineTo(x - 4, 52 - h); g.lineTo(x + 4, 52 - h); g.lineTo(x + 6, 52); g.closePath(); }, c); cut(ctx, g => { g.ellipse(x, 52 - h, 6, 4, 0, 0, 7); }, '#e84a6a'); } eye(ctx, 21, 30, 1.6); });
  rf('crown_spore_matriarch', 84, 76, ctx => { ctx.strokeStyle = '#8a2a3a'; ctx.lineWidth = 3; for (let i = 0; i < 14; i++) { const a = i * Math.PI * 2 / 14; ctx.beginPath(); ctx.moveTo(42 + Math.cos(a) * 20, 38 + Math.sin(a) * 20); ctx.lineTo(42 + Math.cos(a) * 36, 38 + Math.sin(a) * 36); ctx.stroke(); } cut(ctx, g => { g.arc(42, 38, 24, 0, 7); }, '#b83a4a'); spots(ctx, [[30, 28], [44, 22], [54, 34], [38, 46], [50, 48], [28, 42]], '#f0a0b0', 3); eye(ctx, 36, 36, 2.4); eye(ctx, 48, 36, 2.4); });
  rf('pistol_snapper_swarm', 56, 44, ctx => { for (const [x, y] of [[12, 14], [30, 10], [44, 20], [18, 30], [38, 34], [26, 22]]) { cut(ctx, g => { g.ellipse(x, y, 8, 5, 0.3, 0, 7); }, '#e8704a'); cut(ctx, g => { g.ellipse(x + 8, y - 2, 4, 3, 0, 0, 7); }, '#f0a050'); ctx.fillStyle = '#ffe85a'; ctx.beginPath(); ctx.arc(x + 12, y - 5, 1.6, 0, 7); ctx.fill(); } });
  rf('nautilus_anchor_drifter', 64, 56, ctx => { legs(ctx, 40, 34, 7, 10, '#e8c8a0'); cut(ctx, g => { g.arc(28, 26, 20, 0, 7); }, '#f0e0c0'); ctx.strokeStyle = '#c8402a'; ctx.lineWidth = 2.6; ctx.beginPath(); for (let a = 0; a < 9; a += 0.2) { const r = 2 + a * 2; ctx.lineTo(28 + Math.cos(a) * r, 26 + Math.sin(a) * r); } ctx.stroke(); ctx.fillStyle = '#d8a050'; ctx.fillRect(44, 22, 12, 12); eye(ctx, 50, 26, 1.8); });
  // v0.27.5 deep water around Maravel
  cv('sm_rift_hammerhead', 84, 52, ctx => {
    cut(ctx, g => { g.moveTo(14, 28); g.lineTo(2, 12); g.lineTo(8, 28); g.lineTo(2, 44); g.closePath(); }, '#3a4a5c');                     // tail
    cut(ctx, g => { g.moveTo(34, 18); g.lineTo(42, 2); g.lineTo(52, 18); g.closePath(); }, '#33414f');                                    // dorsal fin
    cut(ctx, g => { g.ellipse(40, 28, 28, 12, 0, 0, 7); }, '#5a7088');
    cut(ctx, g => { g.ellipse(42, 33, 20, 6, 0, 0, 7); }, '#d0dae4', 0.4);
    cut(ctx, g => { g.moveTo(62, 14); g.lineTo(76, 10); g.lineTo(80, 14); g.lineTo(80, 42); g.lineTo(76, 46); g.lineTo(62, 42); g.closePath(); }, '#6a8098');   // the hammer
    eye(ctx, 77, 15, 2.2); eye(ctx, 77, 41, 2.2);
    ctx.strokeStyle = '#8ad8ff'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(70, 18); ctx.lineTo(66, 28); ctx.lineTo(71, 28); ctx.lineTo(67, 38); ctx.stroke();   // the rift glow
  });
  cv('sm_vortex_barracuda', 88, 36, ctx => {
    cut(ctx, g => { g.moveTo(14, 18); g.lineTo(2, 4); g.lineTo(8, 18); g.lineTo(2, 32); g.closePath(); }, '#3a5a6a');
    cut(ctx, g => { g.ellipse(46, 18, 34, 8, 0, 0, 7); }, '#9ab4c4');
    scales(ctx, g => { g.ellipse(46, 18, 34, 8, 0, 0, 7); }, 46, 18, 34, 8, '#5a7888');
    cut(ctx, g => { g.ellipse(48, 22, 26, 3.4, 0, 0, 7); }, '#e8f0f4', 0.4);
    ctx.fillStyle = '#2a3a48'; for (const x of [30, 40, 50, 60]) { ctx.beginPath(); ctx.moveTo(x, 11); ctx.lineTo(x + 4, 11); ctx.lineTo(x + 2, 22); ctx.fill(); }   // the vortex stripes
    cut(ctx, g => { g.moveTo(64, 14); g.lineTo(84, 17); g.lineTo(64, 21); g.closePath(); }, '#8aa4b4'); teeth(ctx, 66, 19, 5, 2); eye(ctx, 70, 15, 2);
  });
  cv('sm_cold_manta', 88, 56, ctx => {
    cut(ctx, g => { g.moveTo(44, 46); g.lineTo(44, 56); g.lineTo(47, 56); g.lineTo(47, 44); g.closePath(); }, '#6a8aa8');
    cut(ctx, g => { g.moveTo(44, 8); g.quadraticCurveTo(24, 6, 3, 30); g.quadraticCurveTo(26, 36, 44, 46); g.quadraticCurveTo(62, 36, 85, 30); g.quadraticCurveTo(64, 6, 44, 8); g.closePath(); }, '#9ad0ec');
    cut(ctx, g => { g.moveTo(44, 14); g.quadraticCurveTo(30, 16, 18, 30); g.quadraticCurveTo(32, 34, 44, 40); g.quadraticCurveTo(56, 34, 70, 30); g.quadraticCurveTo(58, 16, 44, 14); g.closePath(); }, '#e8f6fc', 0.4);
    eye(ctx, 36, 20, 1.8); eye(ctx, 52, 20, 1.8);
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.2; for (const [x, y] of [[20, 24], [66, 24], [44, 30]]) { ctx.beginPath(); ctx.moveTo(x - 3, y); ctx.lineTo(x + 3, y); ctx.moveTo(x, y - 3); ctx.lineTo(x, y + 3); ctx.stroke(); }   // frost sparkles
  });
  cv('sm_aegis_sea_turtle', 80, 56, ctx => {
    for (const [x, y, a] of [[18, 14, -0.5], [62, 14, 0.5], [16, 44, 0.5], [64, 44, -0.5]]) cut(ctx, g => { g.ellipse(x, y, 11, 5, a, 0, 7); }, '#4a8a78');   // flippers
    cut(ctx, g => { g.ellipse(40, 8, 7, 7, 0, 0, 7); }, '#5a9a88'); eye(ctx, 38, 6, 1.6); eye(ctx, 43, 6, 1.6);    // the head
    cut(ctx, g => { g.ellipse(40, 30, 24, 20, 0, 0, 7); }, '#2f6a60');
    cut(ctx, g => { g.ellipse(40, 30, 18, 14, 0, 0, 7); }, '#e0b43c', 0.6);                                                               // the aegis shield plate
    ctx.strokeStyle = '#7a5a1a'; ctx.lineWidth = 1.2; for (const [x0, y0, x1, y1] of [[40, 16, 40, 44], [24, 30, 56, 30], [28, 20, 52, 40], [52, 20, 28, 40]]) { ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); }
    cut(ctx, g => { g.ellipse(40, 30, 5, 5, 0, 0, 7); }, '#4a8a78', 0.3);
  });
  cv('sm_topaz_octopus', 72, 64, ctx => {
    ctx.lineWidth = 5; ctx.lineCap = 'round';
    for (const [x, a] of [[14, -1], [24, -0.5], [34, 0], [44, 0.5], [54, 1]]) { ctx.strokeStyle = dark('#e0902a', 0.5); ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(36, 30); ctx.bezierCurveTo(x + a * 10, 44, x - a * 8, 52, x + a * 12, 60); ctx.stroke(); ctx.strokeStyle = '#e8a83a'; ctx.lineWidth = 4.6; ctx.stroke(); }
    cut(ctx, g => { g.moveTo(10, 32); g.quadraticCurveTo(8, 2, 36, 2); g.quadraticCurveTo(64, 2, 62, 32); g.quadraticCurveTo(36, 40, 10, 32); g.closePath(); }, '#f0b84a');
    ctx.fillStyle = 'rgba(255,240,170,.6)'; ctx.beginPath(); ctx.ellipse(26, 14, 8, 5, -0.4, 0, 7); ctx.fill();
    eye(ctx, 27, 28, 2.6); eye(ctx, 45, 28, 2.6);
    ctx.fillStyle = '#6a3a8a'; for (const [x, y] of [[22, 20], [36, 12], [48, 20]]) { ctx.beginPath(); ctx.arc(x, y, 2.2, 0, 7); ctx.fill(); }          // ink-dark spots
  });
  cv('sm_abyssal_eel', 92, 40, ctx => {
    const body = g => { g.moveTo(4, 24); g.bezierCurveTo(20, 4, 34, 36, 52, 20); g.bezierCurveTo(64, 10, 74, 14, 84, 18); g.lineTo(84, 28); g.bezierCurveTo(74, 24, 64, 28, 52, 32); g.bezierCurveTo(34, 46, 20, 16, 4, 28); g.closePath(); };
    cut(ctx, body, '#2a2c4a');
    ctx.strokeStyle = '#4af0e0'; ctx.lineWidth = 1.6; ctx.setLineDash([2, 5]); ctx.beginPath(); ctx.moveTo(8, 26); ctx.bezierCurveTo(22, 12, 34, 40, 52, 26); ctx.bezierCurveTo(64, 18, 74, 22, 82, 23); ctx.stroke(); ctx.setLineDash([]);   // glowing spots
    cut(ctx, g => { g.ellipse(80, 22, 10, 7, 0, 0, 7); }, '#3a3c60'); eye(ctx, 82, 19, 2); teeth(ctx, 84, 25, 3, 1.8);
  });
  cv('sm_barnacle_crab', 64, 48, ctx => {   // very crabby: raised open claws, eye stalks, an angry brow, jointed legs, a barnacled shell
    ctx.strokeStyle = '#5a3a2e'; ctx.lineWidth = 2.4;
    for (const sd of [-1, 1]) for (const [dx, dy] of [[10, 4], [14, 9], [16, 15]]) { ctx.beginPath(); ctx.moveTo(32 + sd * 10, 32 + dy * 0.3); ctx.lineTo(32 + sd * (dx + 8), 36 + dy * 0.6); ctx.lineTo(32 + sd * (dx + 12), 45); ctx.stroke(); }   // three jointed legs a side
    for (const sd of [-1, 1]) {
      ctx.strokeStyle = dark('#a05a42', 0.5); ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(32 + sd * 14, 28); ctx.lineTo(32 + sd * 22, 17); ctx.stroke();
      ctx.strokeStyle = '#a05a42'; ctx.lineWidth = 3.6; ctx.beginPath(); ctx.moveTo(32 + sd * 14, 28); ctx.lineTo(32 + sd * 22, 17); ctx.stroke();   // the arm
      for (const k of [-1, 1]) cut(ctx, g => { g.ellipse(32 + sd * 24 + k * sd * 4.2, 8, 4.6, 9, sd * k * 0.4, 0, 7); }, k < 0 ? '#c8704e' : '#a85a40');   // two open pincers
    }
    cut(ctx, g => { g.ellipse(32, 31, 20, 11.5, 0, 0, 7); }, '#c0623e');
    cut(ctx, g => { g.ellipse(32, 34, 15, 6, 0, 0, 7); }, '#e8a070', 0.4);
    for (const [x, y, r] of [[22, 27, 2.8], [30, 24, 3.2], [40, 28, 2.8], [34, 33, 2.4], [26, 34, 2.2]]) { ctx.fillStyle = '#ece4d0'; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); ctx.strokeStyle = '#8a7a60'; ctx.lineWidth = 0.7; ctx.stroke(); }   // barnacles
    ctx.strokeStyle = '#7a3a2a'; ctx.lineWidth = 2.2; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(32 + sd * 4, 24); ctx.lineTo(32 + sd * 5, 17); ctx.stroke(); }   // eye stalks
    eye(ctx, 28, 15, 2.6); eye(ctx, 36, 15, 2.6);
    ctx.strokeStyle = '#2a1410'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(24, 11); ctx.lineTo(31, 14); ctx.moveTo(40, 11); ctx.lineTo(33, 14); ctx.stroke();   // the angry brow
    ctx.beginPath(); ctx.moveTo(28, 38); ctx.quadraticCurveTo(32, 35, 36, 38); ctx.stroke(); });
  cv('sm_razor_manta', 80, 48, ctx => {
    cut(ctx, g => { g.moveTo(40, 12); g.bezierCurveTo(60, 8, 76, 18, 78, 24); g.bezierCurveTo(64, 28, 52, 34, 40, 36); g.bezierCurveTo(28, 34, 16, 28, 2, 24); g.bezierCurveTo(4, 18, 20, 8, 40, 12); g.closePath(); }, '#3a3a52');
    cut(ctx, g => { g.moveTo(40, 20); g.lineTo(40, 40); g.lineTo(44, 44); g.lineTo(36, 44); g.closePath(); }, '#c8c8d8', 0.4);
    cut(ctx, g => { g.moveTo(56, 14); g.lineTo(62, 4); g.lineTo(64, 16); g.closePath(); }, '#8a8aa8', 0.5);
    ctx.strokeStyle = '#e8e8f4'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(10, 24); ctx.lineTo(30, 22); ctx.moveTo(70, 24); ctx.lineTo(50, 22); ctx.stroke();   // razor edges
    eye(ctx, 56, 20, 2); eye(ctx, 62, 22, 2); });
  cv('sm_viper_skiff', 72, 52, ctx => {
    cut(ctx, g => { g.moveTo(6, 34); g.lineTo(66, 34); g.lineTo(58, 46); g.lineTo(14, 46); g.closePath(); }, '#6a4a2a');
    ctx.strokeStyle = '#4aa04a'; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(16, 36); ctx.bezierCurveTo(24, 14, 36, 40, 44, 22); ctx.bezierCurveTo(50, 10, 60, 22, 56, 12); ctx.stroke();
    ctx.strokeStyle = '#8ad88a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(16, 35); ctx.bezierCurveTo(24, 13, 36, 39, 44, 21); ctx.stroke();
    cut(ctx, g => { g.ellipse(56, 12, 8, 6, 0, 0, 7); }, '#4aa04a'); eye(ctx, 58, 10, 1.8); ctx.fillStyle = '#d02a2a'; ctx.fillRect(62, 13, 8, 1.6); });
  cv('sm_fog_siren', 56, 64, ctx => {
    for (const [x, y, r] of [[12, 50, 12], [28, 56, 14], [44, 50, 11]]) { ctx.fillStyle = 'rgba(220,235,240,.55)'; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); }   // fog bank
    cut(ctx, g => { g.moveTo(22, 34); g.lineTo(34, 34); g.lineTo(32, 50); g.lineTo(42, 58); g.lineTo(28, 54); g.lineTo(14, 58); g.lineTo(24, 50); g.closePath(); }, '#5a8a9a');
    cut(ctx, g => { g.rect(23, 20, 10, 15); }, '#d8c0a8');
    cut(ctx, g => { g.ellipse(28, 14, 8, 9, 0, 0, 7); g.rect(18, 12, 4, 20); g.rect(34, 12, 4, 20); }, '#a8c0d0');
    eye(ctx, 25, 14, 1.6); eye(ctx, 31, 14, 1.6); ctx.fillStyle = '#a04a5a'; ctx.fillRect(26, 19, 4, 2); });
  cv('sm_spark_piranha', 56, 40, ctx => { fish(ctx, { body: '#3a7a8a', belly: '#e8d890', fin: '#ffe040', tail: '#ffe040', cx: 28, cy: 22, rx: 17, ry: 12 });
    ctx.strokeStyle = '#fff070'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(10, 8); ctx.lineTo(16, 14); ctx.lineTo(12, 16); ctx.lineTo(20, 22); ctx.moveTo(40, 6); ctx.lineTo(36, 12); ctx.lineTo(42, 14); ctx.stroke();   // sparks
    teeth(ctx, 36, 25, 3, 2); });
  cv('sm_blaze_leviathan', 112, 80, ctx => {
    cut(ctx, g => { g.moveTo(4, 70); g.bezierCurveTo(10, 30, 40, 66, 52, 38); g.bezierCurveTo(60, 14, 84, 14, 90, 26); g.lineTo(88, 44); g.bezierCurveTo(70, 40, 66, 58, 52, 72); g.bezierCurveTo(36, 80, 14, 78, 4, 70); g.closePath(); }, '#8a2a22');
    cut(ctx, g => { g.moveTo(52, 72); g.bezierCurveTo(66, 58, 70, 44, 88, 44); g.lineTo(84, 52); g.bezierCurveTo(70, 56, 64, 70, 52, 76); g.closePath(); }, '#e8a050', 0.4);
    cut(ctx, g => { g.ellipse(92, 30, 16, 13, 0, 0, 7); }, '#a83a2a');
    ctx.fillStyle = '#ffb030'; ctx.beginPath(); ctx.moveTo(100, 34); ctx.lineTo(112, 28); ctx.lineTo(106, 36); ctx.lineTo(112, 44); ctx.lineTo(100, 40); ctx.fill(); ctx.fillStyle = '#ffe070'; ctx.beginPath(); ctx.moveTo(100, 35); ctx.lineTo(108, 33); ctx.lineTo(102, 39); ctx.fill();   // the blazing maw
    eye(ctx, 90, 24, 2.6); for (const x of [26, 44, 66]) cut(ctx, g => { g.moveTo(x, 44); g.lineTo(x + 5, 30); g.lineTo(x + 10, 44); g.closePath(); }, '#c8482a', 0.4); });
  cv('sm_vault_guardian', 88, 72, ctx => {
    cut(ctx, g => { g.moveTo(14, 66); g.lineTo(14, 34); g.quadraticCurveTo(44, 10, 74, 34); g.lineTo(74, 66); g.closePath(); }, '#5a4a3a');
    cut(ctx, g => { g.moveTo(20, 40); g.quadraticCurveTo(44, 20, 68, 40); g.lineTo(68, 48); g.lineTo(20, 48); g.closePath(); }, '#7a6048', 0.5);
    ctx.fillStyle = '#d9a933'; ctx.fillRect(14, 48, 60, 4); ctx.fillRect(40, 44, 8, 12); ctx.fillStyle = '#fff0a0'; ctx.fillRect(42, 47, 4, 5);   // iron band and the lock
    for (const [x, y] of [[26, 58], [44, 60], [62, 58]]) { ctx.fillStyle = '#e8c24a'; ctx.beginPath(); ctx.arc(x, y, 3.4, 0, 7); ctx.fill(); }   // spilled coins
    for (const sd of [-1, 1]) cut(ctx, g => { g.moveTo(44 + sd * 28, 42); g.lineTo(44 + sd * 44, 52); g.lineTo(44 + sd * 38, 60); g.lineTo(44 + sd * 26, 54); g.closePath(); }, '#8a8a92', 0.5);
    ctx.fillStyle = '#7ad8c0'; ctx.beginPath(); ctx.arc(34, 38, 3.4, 0, 7); ctx.arc(54, 38, 3.4, 0, 7); ctx.fill(); });
  cv('sm_blood_sawfish', 84, 44, ctx => { fish(ctx, { body: '#7a3a3a', belly: '#d8b8a0', fin: '#4a1a1a', tail: '#4a1a1a', cx: 32, cy: 24, rx: 20, ry: 10 });
    cut(ctx, g => { g.moveTo(50, 22); g.lineTo(82, 24); g.lineTo(50, 28); g.closePath(); }, '#e8e0d0', 0.5);
    ctx.fillStyle = '#e8e0d0'; for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.moveTo(56 + i * 4, 24); ctx.lineTo(58 + i * 4, 19); ctx.lineTo(60 + i * 4, 24); ctx.fill(); ctx.beginPath(); ctx.moveTo(56 + i * 4, 26); ctx.lineTo(58 + i * 4, 31); ctx.lineTo(60 + i * 4, 26); ctx.fill(); } });
  cv('sm_prism_swordfish', 88, 44, ctx => { fish(ctx, { body: '#6a9ad8', belly: '#e8f0ff', fin: '#c868d8', tail: '#e89a48', cx: 34, cy: 24, rx: 22, ry: 9 });
    cut(ctx, g => { g.moveTo(54, 22); g.lineTo(86, 24); g.lineTo(54, 26); g.closePath(); }, '#e8f4ff', 0.4);
    for (const [x, c] of [[22, '#e86a8a'], [30, '#f0c84a'], [38, '#6ad8a0']]) { ctx.fillStyle = c; ctx.globalAlpha = 0.55; ctx.fillRect(x, 16, 6, 16); ctx.globalAlpha = 1; } });
  cv('sm_scythe_thresher', 88, 48, ctx => {
    cut(ctx, g => { g.moveTo(26, 26); g.bezierCurveTo(14, 20, 6, 8, 12, 2); g.bezierCurveTo(16, 14, 26, 18, 38, 20); g.closePath(); }, '#8aa0b0', 0.5);
    cut(ctx, g => { g.ellipse(48, 28, 20, 10, 0, 0, 7); }, '#5a6a7a'); cut(ctx, g => { g.ellipse(50, 31, 15, 5, 0, 0, 7); }, '#d8dce0', 0.4);
    cut(ctx, g => { g.moveTo(44, 19); g.lineTo(50, 8); g.lineTo(56, 19); g.closePath(); }, '#3a4654', 0.5); eye(ctx, 60, 25, 2.4);
    ctx.strokeStyle = '#e0e8f0'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(14, 4); ctx.quadraticCurveTo(24, 16, 34, 20); ctx.stroke(); });
  cv('sm_swamp_gator', 88, 40, ctx => {
    cut(ctx, g => { g.moveTo(2, 22); g.lineTo(26, 16); g.lineTo(26, 28); g.closePath(); }, '#4a5a2a');
    cut(ctx, g => { g.moveTo(18, 14); g.lineTo(60, 12); g.lineTo(84, 18); g.lineTo(84, 26); g.lineTo(60, 28); g.lineTo(18, 28); g.closePath(); }, '#5a6a32');
    cut(ctx, g => { g.moveTo(60, 24); g.lineTo(84, 24); g.lineTo(84, 28); g.lineTo(60, 30); g.closePath(); }, '#d8d098', 0.4);
    ctx.fillStyle = '#3a4a1e'; for (let x = 22; x < 56; x += 7) { ctx.beginPath(); ctx.moveTo(x, 13); ctx.lineTo(x + 3, 7); ctx.lineTo(x + 6, 13); ctx.fill(); }
    eye(ctx, 62, 14, 2.4); teeth(ctx, 66, 26, 4, 1.8); ctx.fillStyle = 'rgba(90,130,60,.5)'; ctx.fillRect(0, 30, 88, 4); });
  // v0.28.5 island land mobs (cut paper): a beach crab, a night-flying fox bat, a shimmering heron and a basking skink
  cv('sm_coco_crab', 64, 44, ctx => {
    ctx.strokeStyle = '#6a3a1e'; ctx.lineWidth = 2.4; for (const [x, d] of [[18, -1], [24, -1], [40, 1], [46, 1]]) { ctx.beginPath(); ctx.moveTo(x, 30); ctx.lineTo(x + d * 10, 36); ctx.lineTo(x + d * 14, 42); ctx.stroke(); }
    for (const sx of [-1, 1]) { const cx = 32 + sx * 21; ctx.strokeStyle = '#c8602a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(32 + sx * 14, 24); ctx.lineTo(cx, 18); ctx.stroke();
      cut(ctx, g => { g.ellipse(cx + sx * 2, 14, 7, 6.5, 0, 0, 7); }, '#d8703a'); cut(ctx, g => { g.moveTo(cx + sx * 2, 9); g.lineTo(cx + sx * 9, 3); g.lineTo(cx + sx * 8, 13); g.closePath(); }, '#e8844a'); }
    cut(ctx, g => { g.ellipse(32, 28, 19, 12, 0, 0, 7); }, '#8a5a34');
    ctx.strokeStyle = '#5a3a20'; ctx.lineWidth = 1; for (const x of [22, 32, 42]) { ctx.beginPath(); ctx.moveTo(x, 18); ctx.lineTo(x, 38); ctx.stroke(); }   // coconut ridges
    for (const sx of [-1, 1]) { ctx.strokeStyle = '#6a3a1e'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(32 + sx * 5, 18); ctx.lineTo(32 + sx * 6, 12); ctx.stroke(); eye(ctx, 32 + sx * 6, 11, 1.9); }
  });
  cv('sm_eclipse_fox_bat', 76, 52, ctx => {
    for (const sx of [-1, 1]) cut(ctx, g => { g.moveTo(38 + sx * 6, 24); g.quadraticCurveTo(38 + sx * 30, 2, 38 + sx * 36, 20); g.lineTo(38 + sx * 28, 24); g.lineTo(38 + sx * 26, 32); g.lineTo(38 + sx * 18, 28); g.lineTo(38 + sx * 12, 36); g.closePath(); }, '#3a2a5a');
    cut(ctx, g => { g.ellipse(38, 32, 9, 12, 0, 0, 7); }, '#5a4a78');
    ctx.fillStyle = '#f5e0a0'; ctx.beginPath(); ctx.arc(38, 34, 5, 0, 7); ctx.fill(); ctx.fillStyle = '#5a4a78'; ctx.beginPath(); ctx.arc(40.5, 33, 4.4, 0, 7); ctx.fill();   // the eclipse on its chest
    for (const sx of [-1, 1]) cut(ctx, g => { g.moveTo(38 + sx * 3, 14); g.lineTo(38 + sx * 10, 3); g.lineTo(38 + sx * 9, 17); g.closePath(); }, '#5a4a78');
    cut(ctx, g => { g.ellipse(38, 18, 9, 8, 0, 0, 7); }, '#7a6a98'); cut(ctx, g => { g.ellipse(38, 22, 4, 3, 0, 0, 7); }, '#d8c8e8', 0.4);
    ctx.fillStyle = '#ffe070'; for (const sx of [-1, 1]) { ctx.beginPath(); ctx.arc(38 + sx * 4, 17, 1.8, 0, 7); ctx.fill(); }
    ctx.fillStyle = '#2a1a3a'; ctx.beginPath(); ctx.arc(38, 22, 1.2, 0, 7); ctx.fill();
  });
  cv('sm_mirage_heron', 56, 76, ctx => {
    ctx.strokeStyle = '#d8a860'; ctx.lineWidth = 2.4; for (const x of [26, 34]) { ctx.beginPath(); ctx.moveTo(x, 44); ctx.lineTo(x, 68); ctx.lineTo(x + (x < 30 ? -4 : 4), 72); ctx.stroke(); }
    ctx.globalAlpha = 0.25; cut(ctx, g => { g.ellipse(36, 40, 16, 11, -0.2, 0, 7); }, '#c8e8f0'); ctx.globalAlpha = 1;                       // the shimmer
    cut(ctx, g => { g.moveTo(14, 36); g.lineTo(2, 50); g.lineTo(18, 46); g.closePath(); }, '#7aa8b8');
    cut(ctx, g => { g.ellipse(30, 38, 16, 11, -0.2, 0, 7); }, '#9ac8d8'); cut(ctx, g => { g.ellipse(28, 42, 9, 5, -0.2, 0, 7); }, '#d8eef4', 0.4);
    ctx.strokeStyle = '#9ac8d8'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(40, 32); ctx.bezierCurveTo(52, 26, 30, 18, 42, 8); ctx.stroke();
    cut(ctx, g => { g.ellipse(43, 8, 6, 5, 0, 0, 7); }, '#b8dce8');
    cut(ctx, g => { g.moveTo(48, 6); g.lineTo(60, 10); g.lineTo(48, 11); g.closePath(); }, '#e8a030');
    ctx.strokeStyle = '#4a7a8a'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(40, 4); ctx.lineTo(30, 0); ctx.moveTo(40, 5); ctx.lineTo(32, 6); ctx.stroke();   // crest plumes
    eye(ctx, 44, 7, 1.7);
  });
  cv('sm_cinder_skink', 68, 32, ctx => {
    ctx.strokeStyle = '#3a3236'; ctx.lineWidth = 2.6; for (const [x, y] of [[20, 20], [26, 20], [44, 20], [50, 20]]) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + (x < 34 ? -4 : 4), y + 7); ctx.stroke(); }
    cut(ctx, g => { g.moveTo(14, 16); g.quadraticCurveTo(2, 12, 2, 24); g.quadraticCurveTo(8, 18, 16, 22); g.closePath(); }, '#c8602a');   // the glowing tail
    cut(ctx, g => { g.ellipse(34, 16, 22, 7.5, 0, 0, 7); }, '#3a3236');
    ctx.fillStyle = '#ff8a3a'; for (const x of [22, 30, 38, 46]) { ctx.beginPath(); ctx.ellipse(x, 14, 2.6, 1.6, 0, 0, 7); ctx.fill(); }
    cut(ctx, g => { g.ellipse(56, 15, 8, 5.5, 0, 0, 7); }, '#4a4246'); eye(ctx, 58, 13, 1.5);
    ctx.strokeStyle = '#ff6a2a'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(63, 17); ctx.lineTo(67, 19); ctx.stroke();
  });
}
export function makePaperBoss(scene) {   // The Rot Mother, drawn at 2x and shown at half size (scale 0.5 in data) so the edges stay smooth
  canvas(scene, 'rot_mother', 180, 170, (ctx, w, h) => {
    const cx = 90, by = 156; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    ellipse(ctx, cx, by + 2, 62, 8, 'rgba(10,20,12,.35)');
    [[-60, -22, '#2f4a2a'], [60, -22, '#2f4a2a'], [-44, -6, '#3a5a30'], [44, -6, '#3a5a30'], [-24, 2, '#3a5a30'], [24, 2, '#3a5a30']].forEach(([x, k, col]) => cutShape(ctx, g => { g.moveTo(cx + x * 0.35, by - 24); g.bezierCurveTo(cx + x * 0.8, by - 10 + k, cx + x * 1.1, by + k, cx + x * 1.15, by + 4); g.bezierCurveTo(cx + x * 0.9, by + 6, cx + x * 0.7, by - 2 + k, cx + x * 0.2, by - 6); g.closePath(); }, col));   // root tendrils
    cutShape(ctx, g => { g.moveTo(cx - 40, by - 4); g.bezierCurveTo(cx - 50, by - 60, cx - 30, by - 96, cx, by - 98); g.bezierCurveTo(cx + 30, by - 96, cx + 50, by - 60, cx + 40, by - 4); g.closePath(); }, '#587a3c', 1.2);       // body
    cutShape(ctx, g => { g.ellipse(cx, by - 42, 22, 30, 0, 0, Math.PI * 2); }, '#9bb35a', 0.6);                                                                                                            // pale belly
    [[-12, -52], [8, -36], [-4, -26], [14, -56]].forEach(([x, y]) => { ctx.fillStyle = 'rgba(70,90,40,.55)'; ctx.beginPath(); ctx.arc(cx + x, by + y, 4, 0, 7); ctx.fill(); });
    [[-1, '#486a34'], [1, '#486a34']].forEach(([sd, col]) => cutShape(ctx, g => { g.moveTo(cx + sd * 34, by - 78); g.bezierCurveTo(cx + sd * 66, by - 74, cx + sd * 78, by - 46, cx + sd * 70, by - 24); g.lineTo(cx + sd * 60, by - 26); g.bezierCurveTo(cx + sd * 66, by - 48, cx + sd * 56, by - 62, cx + sd * 32, by - 62); g.closePath(); }, col, 0.9));   // arms
    [[-1], [1]].forEach(([sd]) => [0, 1, 2].forEach(i => cutShape(ctx, g => { g.ellipse(cx + sd * (66 + i * 5), by - 20 + i * 5, 5, 11, sd * (0.5 - i * 0.5), 0, 7); }, '#8fb04a', 0.5)));   // leaf hands
    cutShape(ctx, g => { g.ellipse(cx, by - 92, 26, 22, 0, 0, 7); }, '#6a8a44', 1);                                                                                                                    // head
    cutShape(ctx, g => { g.moveTo(cx - 62, by - 100); for (let i = 0; i <= 6; i++) g.quadraticCurveTo(cx - 62 + i * 20.7 - 10, by - 140 - (i % 2) * 6, cx - 62 + i * 20.7, by - 100); g.lineTo(cx + 62, by - 96); g.lineTo(cx - 62, by - 96); g.closePath(); }, '#7a4a7a', 1.3);    // mushroom crown
    [[-38, -112, 7], [-10, -120, 9], [20, -114, 6], [44, -108, 7], [4, -106, 5]].forEach(([x, y, r]) => { ctx.fillStyle = '#e8dcc0'; ctx.beginPath(); ctx.arc(cx + x, by + y, r, 0, 7); ctx.fill(); });
    [-1, 1].forEach(sd => { cutShape(ctx, g => g.ellipse(cx + sd * 11, by - 92, 7.5, 8.5, 0, 0, 7), '#f2e46a', 0.3); ctx.fillStyle = '#2a3a1a'; ctx.beginPath(); ctx.ellipse(cx + sd * 11, by - 91, 2.6, 5, 0, 0, 7); ctx.fill(); });                       // eyes
    cutShape(ctx, g => { g.moveTo(cx - 14, by - 78); g.lineTo(cx - 8, by - 70); g.lineTo(cx - 3, by - 78); g.lineTo(cx + 3, by - 70); g.lineTo(cx + 8, by - 78); g.lineTo(cx + 14, by - 70); g.lineTo(cx + 12, by - 64); g.lineTo(cx - 12, by - 64); g.closePath(); }, '#3a2438', 0.4);   // mouth
    [[-10, -74], [-2, -74], [6, -74]].forEach(([x, y]) => { ctx.fillStyle = '#f4efe0'; ctx.beginPath(); ctx.moveTo(cx + x, by + y); ctx.lineTo(cx + x + 3, by + y + 6); ctx.lineTo(cx + x + 6, by + y); ctx.fill(); });
    [[-70, -120, 3], [74, -132, 2.5], [-84, -70, 2.5], [86, -84, 3], [-52, -150, 2], [60, -146, 2]].forEach(([x, y, r]) => { ctx.fillStyle = 'rgba(230,246,120,.85)'; ctx.beginPath(); ctx.arc(cx + x, by + y, r, 0, 7); ctx.fill(); });      // drifting spores
  });
}

// v0.27.2: small in-world props for home upgrades, drawn in code (swap for real art under the same keys: upg_<id>)
export function makeUpgradeArt(scene) {
  const W = 40, H = 44, sh = (ctx) => ellipse(ctx, 20, 40, 15, 4, 'rgba(0,0,0,.28)');
  const box = (ctx, x, y, w, h, c, e) => { ctx.fillStyle = e || '#3c2a1a'; ctx.fillRect(x - 1, y - 1, w + 2, h + 2); ctx.fillStyle = c; ctx.fillRect(x, y, w, h); };
  const roof = (ctx, x, y, w, h, c) => { ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(x - 2, y + h); ctx.lineTo(x + w / 2, y); ctx.lineTo(x + w + 2, y + h); ctx.closePath(); ctx.fill(); };
  const A = {
    coop: ctx => { box(ctx, 8, 24, 24, 14, '#a8743c'); roof(ctx, 6, 14, 28, 11, '#8a3a2a'); box(ctx, 17, 31, 6, 7, '#3c2a1a'); ctx.fillStyle = '#f2f0e6'; ctx.beginPath(); ctx.arc(11, 36, 3.5, 0, 6.3); ctx.fill(); ctx.fillStyle = '#d83a2a'; ctx.fillRect(9, 31, 3, 2); },
    workbench: ctx => { box(ctx, 5, 24, 30, 6, '#9a6a3a'); box(ctx, 8, 30, 4, 9, '#6a4524'); box(ctx, 28, 30, 4, 9, '#6a4524'); ctx.fillStyle = '#b8b8c0'; ctx.fillRect(11, 19, 10, 3); ctx.fillStyle = '#6a4524'; ctx.fillRect(14, 21, 3, 4); ctx.fillStyle = '#d9d4c4'; ctx.fillRect(24, 21, 7, 3); },
    cellar: ctx => { box(ctx, 5, 26, 30, 12, '#8d8a80'); ctx.fillStyle = '#5a5850'; ctx.beginPath(); ctx.arc(20, 26, 15, Math.PI, 0); ctx.fill(); box(ctx, 14, 26, 12, 12, '#6a4528'); ctx.fillStyle = '#e8c15a'; ctx.fillRect(23, 32, 2, 2); },
    trophy: ctx => { box(ctx, 14, 33, 12, 5, '#6a6a72'); ctx.fillStyle = '#e8c15a'; ctx.fillRect(18, 26, 4, 8); ctx.beginPath(); ctx.moveTo(11, 14); ctx.lineTo(29, 14); ctx.lineTo(25, 27); ctx.lineTo(15, 27); ctx.closePath(); ctx.fill(); ctx.strokeStyle = '#e8c15a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(10, 19, 4, 1.6, 4.7); ctx.arc(30, 19, 4, 4.7, 1.6); ctx.stroke(); },
    watchtower: ctx => { box(ctx, 12, 14, 16, 25, '#8d8a80'); box(ctx, 9, 8, 22, 7, '#6a665e'); for (const x of [10, 16, 22, 28]) box(ctx, x, 3, 4, 6, '#6a665e'); box(ctx, 17, 22, 6, 7, '#2a2a30'); ctx.fillStyle = '#b03a2e'; ctx.fillRect(19, -1, 2, 6); },
    private_spring: ctx => { box(ctx, 5, 24, 30, 14, '#8d8a80'); ctx.fillStyle = '#6fb8e0'; ctx.beginPath(); ctx.ellipse(20, 30, 11, 5, 0, 0, 7); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,.45)'; ctx.fillRect(14, 28, 8, 2); box(ctx, 7, 14, 4, 12, '#9a6a3a'); box(ctx, 29, 14, 4, 12, '#9a6a3a'); box(ctx, 6, 11, 28, 4, '#6a4524'); ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.beginPath(); ctx.arc(17, 20, 3, 0, 7); ctx.arc(23, 17, 2.4, 0, 7); ctx.fill(); },
    beehives: ctx => { for (const [x, y] of [[8, 28], [22, 28], [15, 18]]) { box(ctx, x, y, 12, 10, '#e8c15a', '#8a6418'); ctx.fillStyle = '#8a6418'; ctx.fillRect(x + 1, y + 3, 10, 2); ctx.fillStyle = '#2a2a30'; ctx.fillRect(x + 4, y + 6, 4, 3); } },
    dairy_shed: ctx => { box(ctx, 6, 22, 28, 16, '#d9d4c4', '#6a5a48'); roof(ctx, 3, 11, 34, 12, '#5a6a8a'); box(ctx, 16, 28, 8, 10, '#6a4524'); ctx.fillStyle = '#f2f0e6'; ctx.fillRect(9, 30, 5, 5); ctx.fillStyle = '#2a2a30'; ctx.fillRect(10, 31, 1, 1); ctx.fillRect(12, 33, 2, 1); },
    sheep_pen: ctx => { ctx.strokeStyle = '#6a4524'; ctx.lineWidth = 2; ctx.strokeRect(5, 22, 30, 16); for (const x of [5, 15, 25, 35]) { ctx.beginPath(); ctx.moveTo(x, 20); ctx.lineTo(x, 38); ctx.stroke(); } ctx.fillStyle = '#f2f0e6'; for (const [x, y] of [[14, 31], [26, 29]]) { ctx.beginPath(); ctx.arc(x, y, 5, 0, 6.3); ctx.fill(); ctx.fillStyle = '#2a2a30'; ctx.fillRect(x + 3, y - 1, 3, 3); ctx.fillStyle = '#f2f0e6'; } },
    cheese_cellar: ctx => { box(ctx, 5, 26, 30, 12, '#8d8a80'); ctx.fillStyle = '#5a5850'; ctx.beginPath(); ctx.arc(20, 26, 15, Math.PI, 0); ctx.fill(); ctx.fillStyle = '#e8c15a'; ctx.beginPath(); ctx.arc(20, 33, 6, 0, 6.3); ctx.fill(); ctx.fillStyle = '#c89a2c'; ctx.fillRect(14, 33, 12, 2); ctx.fillStyle = '#2a2a30'; ctx.fillRect(18, 30, 2, 2); },
    barn_loft: ctx => { box(ctx, 6, 20, 28, 18, '#a03a2a', '#5a1c14'); roof(ctx, 3, 8, 34, 13, '#5a3a2a'); box(ctx, 15, 27, 10, 11, '#d9d4c4'); ctx.strokeStyle = '#a03a2a'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(15, 27); ctx.lineTo(25, 38); ctx.moveTo(25, 27); ctx.lineTo(15, 38); ctx.stroke(); ctx.fillStyle = '#e8c15a'; ctx.fillRect(17, 15, 6, 3); },
    castle_kitchen: ctx => { box(ctx, 6, 22, 28, 16, '#b8a888', '#5a4a38'); roof(ctx, 4, 12, 32, 11, '#7a3a2a'); box(ctx, 26, 8, 6, 14, '#8d8a80'); ctx.fillStyle = 'rgba(220,220,220,.7)'; ctx.beginPath(); ctx.arc(29, 5, 3, 0, 6.3); ctx.arc(32, 2, 2.5, 0, 6.3); ctx.fill(); box(ctx, 10, 28, 8, 10, '#6a4524'); },
    great_hall: ctx => { box(ctx, 4, 20, 32, 18, '#c8b898', '#5a4a38'); roof(ctx, 2, 8, 36, 13, '#4a4a6a'); box(ctx, 15, 26, 10, 12, '#6a4524'); ctx.fillStyle = '#b03a2e'; ctx.fillRect(8, 24, 4, 9); ctx.fillRect(28, 24, 4, 9); ctx.fillStyle = '#e8c15a'; ctx.fillRect(9, 27, 2, 2); ctx.fillRect(29, 27, 2, 2); },
    garrison: ctx => { box(ctx, 5, 18, 30, 20, '#7a7a84', '#3c3c44'); for (const x of [5, 13, 21, 29]) box(ctx, x, 13, 6, 6, '#7a7a84', '#3c3c44'); box(ctx, 15, 26, 10, 12, '#4a3a2a'); ctx.strokeStyle = '#d9d4c4'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(9, 34); ctx.lineTo(13, 24); ctx.moveTo(31, 34); ctx.lineTo(27, 24); ctx.stroke(); },
  };
  for (const [id, draw] of Object.entries(A)) canvas(scene, 'upg_' + id, W, H, ctx => { sh(ctx); draw(ctx); });
}
