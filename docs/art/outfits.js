// CONCEPT overlays for the Three Crowns outfit review (idle frame only, 288px frame space). Not in the game yet.
const INK = '#232a38', SK = { elin: '#f0d4bc', peri: '#5a3a2a', zevi: '#f0d8c4', tauri: '#ecd0b4' };
const poly = (x, pts, fill, lw = 2.6) => { x.beginPath(); x.moveTo(...pts[0]); for (const p of pts.slice(1)) x.lineTo(...p); x.closePath(); if (fill) { x.fillStyle = fill; x.fill(); } if (lw) { x.strokeStyle = INK; x.lineWidth = lw; x.lineJoin = 'round'; x.stroke(); } };
const circ = (x, cx, cy, r, fill, lw = 2) => { x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fillStyle = fill; x.fill(); if (lw) { x.strokeStyle = INK; x.lineWidth = lw; x.stroke(); } };
const line = (x, pts, col, lw) => { x.beginPath(); x.moveTo(...pts[0]); for (const p of pts.slice(1)) x.lineTo(...p); x.strokeStyle = col; x.lineWidth = lw; x.lineCap = 'round'; x.stroke(); };
const scallops = (x, x0, x1, y, n, r, fill) => { const w = (x1 - x0) / n; for (let k = 0; k < n; k++) circ(x, x0 + w * (k + .5), y, r, fill, 2); };
const flower = (x, cx, cy, r, petal, mid) => { for (let k = 0; k < 5; k++) { const a = k / 5 * 6.283; circ(x, cx + Math.cos(a) * r, cy + Math.sin(a) * r, r * .8, petal, 1.8); } circ(x, cx, cy, r * .6, mid, 1.6); };

const BASE = {
  elin: { outfit: 'tunic', primary: '#f4f0e8', accent: '#b8282a', shade: '#2a2024' },
  peri: { outfit: 'tunic', primary: '#f1ede2', accent: '#d8b040', shade: '#3a2a1a' },
  tauri: { outfit: 'leather', primary: '#244a2e', accent: '#7a5430', shade: '#1a2a1a' },
  zevi: { outfit: 'tunic', primary: '#8ac8e8', accent: '#f4f8fb', shade: '#2a4a6a' },
};
const key = id => id.split('_')[0];
const painters = {
  elin(x, o) {
    const sk = SK.elin, red = '#b8282a', white = '#f6f2ea', gold = '#e0b43c', brown = '#5e3b20';
    // boots: tall brown
    x.fillStyle = brown; x.fillRect(100, 212, 100, 40);
    for (const bx of [112, 150]) { x.fillStyle = '#7a4e2c'; x.fillRect(bx, 212, 28, 4); }
    if (o === 'A') {
      poly(x, [[116, 98], [178, 98], [180, 114], [114, 114]], sk);                                    // bare shoulders
      poly(x, [[120, 112], [172, 112], [168, 134], [124, 134]], red);                                  // corset
      poly(x, [[140, 112], [152, 112], [152, 134], [140, 134]], white, 1.6);
      for (let k = 0; k < 3; k++) line(x, [[142, 116 + k * 6], [150, 119 + k * 6]], INK, 1.2);
      poly(x, [[126, 134], [166, 134], [166, 148], [126, 148]], sk, 0);                               // midriff
      poly(x, [[110, 114], [126, 114], [128, 140], [112, 142]], white); poly(x, [[166, 114], [184, 114], [182, 138], [168, 136]], white);   // detached sleeves
      for (const [a, b] of [[[112, 138], [128, 137]], [[168, 133], [182, 134]]]) line(x, [a, b], gold, 4);
      poly(x, [[122, 146], [170, 146], [170, 156], [122, 156]], brown);
      poly(x, [[128, 158], [166, 158], [164, 178], [130, 178]], '#1a1a22');                            // black shorts
      poly(x, [[102, 158], [138, 158], [130, 196], [96, 196]], white); poly(x, [[154, 158], [192, 158], [198, 196], [162, 196]], white);   // open overskirt
      scallops(x, 96, 138, 197, 5, 4.5, white); scallops(x, 160, 200, 197, 5, 4.5, white);
      poly(x, [[126, 198], [168, 198], [168, 212], [126, 212]], '#c8323a', 0);                         // red stockings above boots
      circ(x, 118, 162, 11, '#9aa6b4', 2.4); circ(x, 118, 162, 6, '#c8d0da', 1.5); circ(x, 118, 162, 2, gold, 0);   // buckler
      circ(x, 146, 114, 3.4, red, 1.8); line(x, [[138, 100], [146, 114], [154, 100]], gold, 1.4);          // pendant
    } else {
      poly(x, [[118, 100], [176, 100], [178, 148], [116, 148]], '#17171e'); poly(x, [[116, 98], [178, 98], [180, 110], [114, 110]], sk);   // black armoured bodice, bare shoulders
      line(x, [[122, 124], [172, 124]], red, 3); poly(x, [[120, 146], [172, 146], [172, 156], [120, 156]], brown);
      poly(x, [[110, 114], [126, 114], [128, 140], [112, 142]], white); poly(x, [[166, 114], [184, 114], [182, 138], [168, 136]], white);
      for (const [a, b] of [[[112, 138], [128, 137]], [[168, 133], [182, 134]]]) line(x, [a, b], gold, 4);
      poly(x, [[100, 158], [194, 158], [198, 190], [96, 190]], white); scallops(x, 96, 198, 191, 9, 5, white);
      circ(x, 118, 162, 11, '#9aa6b4', 2.4); circ(x, 118, 162, 2, gold, 0);
    }
  },
  peri(x, o) {
    const sk = SK.peri, green = '#244a2e', white = '#f4f0e6', gold = '#d8b040';
    if (o === 'A') {
      poly(x, [[150, 96], [188, 98], [196, 142], [196, 198], [150, 198]], green); line(x, [[150, 98], [150, 198]], '#17321f', 3);   // big dark green robe over the far shoulder
      line(x, [[196, 150], [196, 196]], gold, 3);
      poly(x, [[104, 98], [128, 98], [128, 138], [106, 140]], sk);                                        // exposed shoulder and arm
      poly(x, [[118, 102], [152, 102], [150, 150], [116, 150]], white);                                   // light tunic
      poly(x, [[118, 100], [136, 100], [126, 112]], sk, 0);
      line(x, [[118, 102], [152, 102]], gold, 3.2); circ(x, 134, 106, 3, gold, 1.5);
      poly(x, [[114, 150], [182, 150], [190, 198], [106, 198]], white); line(x, [[110, 192], [186, 192]], gold, 3.4);
      for (let k = 0; k < 6; k++) circ(x, 118 + k * 13, 186, 2.2, gold, 1);
      poly(x, [[120, 146], [172, 146], [172, 154], [120, 154]], gold); circ(x, 146, 150, 4, '#7a5a9a', 1.8);
      line(x, [[110, 140], [128, 138]], gold, 4);
    } else {
      poly(x, [[110, 96], [182, 96], [194, 142], [196, 198], [100, 198], [100, 142]], green);              // both shoulders under the dark green robe
      poly(x, [[132, 100], [160, 100], [156, 198], [136, 198]], white); line(x, [[132, 100], [136, 198]], gold, 2.6); line(x, [[160, 100], [156, 198]], gold, 2.6);
      for (let k = 0; k < 5; k++) circ(x, 146, 114 + k * 17, 2.6, gold, 1);
      line(x, [[104, 190], [192, 190]], gold, 3);
    }
  },
  tauri(x, o) {
    const green = o === 'A' ? '#1f4228' : '#3a6a3a', brown = '#6a4524', leaf = '#4f8a46';
    poly(x, [[114, 92], [180, 92], [186, 108], [108, 108]], green);                                         // hooded collar
    line(x, [[114, 94], [180, 94]], '#14301a', 2.5);
    poly(x, [[104, 100], [128, 100], [126, 116], [102, 114]], brown); poly(x, [[170, 100], [192, 100], [190, 114], [168, 116]], brown);   // leather pauldrons
    poly(x, [[106, 128], [130, 128], [130, 142], [108, 142]], brown); poly(x, [[164, 126], [188, 126], [186, 140], [166, 142]], brown);   // bracers
    poly(x, [[118, 146], [172, 146], [172, 157], [118, 157]], brown); circ(x, 146, 151, 4, '#c8a040', 1.6); poly(x, [[170, 148], [184, 148], [184, 164], [170, 164]], brown, 2);   // belt and pouch
    for (const [px, py] of [[140, 112], [150, 130]]) { poly(x, [[px, py], [px + 6, py - 5], [px + 12, py], [px + 6, py + 6]], leaf, 1.6); }   // leaf brooch and stitching
    if (o === 'B') { for (let k = 0; k < 7; k++) { const lx = 108 + k * 13; poly(x, [[lx, 176], [lx + 5, 170], [lx + 10, 176], [lx + 5, 184]], leaf, 1.4); } }
    line(x, [[112, 196], [182, 196]], brown, 3.4);
  },
  zevi(x, o) {
    const sk = SK.zevi, blue = '#8ac8e8', white = '#f8fafc', gold = '#e0b43c', teal = '#2fb5a8';
    poly(x, [[112, 84], [180, 84], [182, 108], [110, 108]], sk, 0);                                         // bare shoulders, low neckline
    line(x, [[128, 88], [146, 98], [164, 88]], '#5a9ac8', 3); circ(x, 146, 99, 2.4, gold, 1.2);               // choker
    poly(x, [[118, 108], [174, 108], [170, 134], [122, 134]], blue); poly(x, [[138, 108], [154, 108], [152, 134], [140, 134]], white, 1.6);
    line(x, [[118, 109], [174, 109]], gold, 2.4); line(x, [[122, 133], [170, 133]], gold, 2.4);
    poly(x, [[126, 134], [166, 134], [166, 146], [126, 146]], sk, 0);
    poly(x, [[110, 106], [127, 106], [129, 140], [112, 143]], white); poly(x, [[166, 106], [184, 106], [182, 138], [168, 137]], white);     // long opera sleeves
    for (const [a, b] of [[[111, 128], [128, 127]], [[168, 126], [183, 127]]]) line(x, [a, b], blue, 3);
    poly(x, [[116, 146], [176, 146], [176, 158], [116, 158]], gold); poly(x, [[116, 150], [176, 150], [176, 156], [116, 156]], blue, 0);
    poly(x, [[116, 158], [176, 158], [184, 184], [108, 184]], white); scallops(x, 108, 184, 185, 8, 4.4, white);    // bloomers
    poly(x, [[166, 158], [176, 158], [178, 184], [170, 182]], blue, 1.8); circ(x, 118, 160, 4, gold, 1.4);   // sash tail and hip accent
    x.fillStyle = white; x.fillRect(120, 198, 56, 16); line(x, [[120, 203], [176, 203]], '#7ab8e0', 3);      // white thigh-high stockings with blue band
  },
};
const front = {
  elin(x, o) {
    const hair = '#e8d890';
    for (const [cx, cy] of [[106, 96], [103, 106], [106, 116], [188, 90], [190, 100]]) { circ(x, cx, cy, 5.2, hair, 1.8); circ(x, cx, cy, 2, '#f4e7a8', 0); }
    poly(x, [[128, 34], [140, 40], [128, 46]], '#c8323a', 1.8); poly(x, [[150, 34], [138, 40], [150, 46]], '#c8323a', 1.8); circ(x, 139, 40, 3, '#a02028', 1.6);   // ribbon
  },
  peri() {},
  tauri() {},
  zevi(x, o) {
    flower(x, o === 'A' ? 112 : 178, 46, 5, '#fdfdfd', '#f4c6d8');
    if (o === 'A') { poly(x, [[154, 42], [166, 44], [164, 70], [158, 66]], '#2fb5a8', 1.6); }      // peek-a-boo bang over one eye
  },
};
export const dress = {
  recipe: (id, o, rec) => ({ ...rec, ...BASE[key(id)] }),
  draw(x, id, o) {
    const k = key(id), t = document.createElement('canvas'); t.width = t.height = 288; const tc = t.getContext('2d');
    painters[k](tc, o);
    x.save(); x.globalCompositeOperation = 'source-atop'; x.drawImage(t, 0, 0); x.restore();
    front[k]?.(x, o);
  },
};
