// v0.17.2 Dog breeds: nine pets with their own silhouettes, coats and collars, drawn in the same flat cutout style.
// Faces LEFT (head at negative x), feet on y=134. Colour roles per breed (b = recipe primary, t = recipe accent):
//   akita b fawn t cream | brittany b white t orange | pointer b white t liver | collie b sable t white | beagle b brown t white
//   labrador b yellow t pale | husky b grey t white | dalmatian b white t black | shepherd b black t tan
export function drawDogBreed(k, id) {
  const { p, e, b, t, d, h, I, mix, walk } = k;
  const legs = (xs, top, w, col, sock) => xs.forEach((x, i) => { const s = (i % 2 ? 1 : -1) * walk; p(`M${x - w} ${top} H${x + w} L${x + w + s * .6} 132 H${x - w + s * .6}Z`, col); if (sock) p(`M${x - w + s * .6} 124 H${x + w + s * .6} V132 H${x - w + s * .6}Z`, sock); });
  const eye = (x, y, r = 2.3, col = I) => { e(x, y, r, r, col, null); e(x - .6, y - .8, r * .35, r * .35, '#fff', null); };
  const tri = (x1, y1, x2, y2, x3, y3, col) => p(`M${x1} ${y1} L${x2} ${y2} ${x3} ${y3}Z`, col);
  const collar = col => { p('M-30 77 Q-23 75 -20 90 Q-26 95 -32 88Z', col, null); e(-25, 95, 2.4, 2.4, '#e8c04a'); };   // every pet wears one
  // v0.17.3 fuzzy paper-cut: fur(...) is an ellipse with a ragged edge cut from two layered sheets (a darker one peeks out below)
  const fur = (x, y, rx, ry, col, amp = .1, n = 18) => {
    const pts = (dx, dy, k) => Array.from({ length: n * 2 }, (_, i) => { const a = i / (n * 2) * Math.PI * 2, r = (i % 2 ? 1 + amp : 1 - amp * .25) * (1 + Math.sin(i * 2.3 + x) * amp * .35 * k); return [x + dx + Math.cos(a) * rx * r, y + dy + Math.sin(a) * ry * r]; });
    const path = q => 'M' + q.map(([a, b2]) => a.toFixed(1) + ' ' + b2.toFixed(1)).join(' L') + 'Z';
    p(path(pts(1.6, 2.2, 1.4)), mix(col, I, .3), null); p(path(pts(0, 0, 1)), col);
  };
  const WH = '#f6f1e6', DK = '#2b2622';
  if (id === 'akita') {
    legs([-25, -12, 18, 31], 100, 4.4, b, WH);
    p('M32 86 Q46 62 58 72 Q64 84 50 92 Q54 80 46 76 Q40 80 38 94Z', b); fur(48, 76, 9, 9, WH, .24, 12);                 // big curled tail
    fur(4, 94, 35, 23, b, .08, 22); e(2, 108, 25, 7, '#fbf3e4', null); fur(-22, 94, 16, 16, '#fbf3e4', .2, 14);                           // body, belly, chest ruff
    fur(-39, 84, 17, 15, b, .08, 16); e(-49, 92, 9, 7, '#fbf3e4'); e(-45, 90, 8, 6, '#fbf3e4', null); e(-58, 90, 3.2, 2.7, I, null);
    tri(-46, 74, -42, 58, -32, 72, b); tri(-36, 72, -28, 58, -24, 74, b); tri(-43, 72, -41, 63, -36, 72, mix(b, '#e8a0a6', .5));
    eye(-45, 83, 2.2); collar('#b8323e');
  } else if (id === 'brittany') {
    legs([-22, -11, 16, 27], 102, 3, WH, null);
    p('M29 90 Q38 80 40 90 Q36 92 30 96Z', t);                                                                         // docked tail
    fur(3, 96, 30, 19, WH, .09); fur(-6, 86, 11, 8, t, .12, 10); e(14, 92, 10, 7, t, null); e(22, 100, 5, 4, t, null);
    for (const [x, y] of [[-14, 98], [0, 90], [8, 104], [-2, 98], [20, 86]]) e(x, y, 1.1, 1.1, mix(t, DK, .25), null);   // ticking
    e(-33, 86, 13, 12, WH); e(-38, 80, 6, 5, t, null); e(-46, 93, 8, 6, WH); e(-52, 91, 3, 2.6, I, null);
    p('M-33 77 Q-22 76 -21 94 Q-30 98 -37 86Z', t); eye(-41, 85, 2.1); collar('#2f7aa8');
  } else if (id === 'pointer') {
    const L = t;
    legs([-25, -13, 19, 32], 98, 2.9, WH, null);
    p('M36 88 Q54 80 66 84 L66 87 Q52 90 36 95Z', WH); e(65, 85, 2.6, 2, L, null);                                    // long thin tail
    fur(4, 92, 37, 17, WH, .06); e(-18, 99, 12, 11, WH, null); e(-6, 85, 11, 8, L, null); e(18, 90, 9, 6, L, null); e(-20, 94, 5, 4, L, null);
    for (const [x, y] of [[8, 98], [26, 96], [-2, 94], [12, 84]]) e(x, y, 1.1, 1.1, L, null);
    e(-38, 82, 13, 12, WH); e(-50, 88, 11, 6.5, WH); e(-60, 86, 3.4, 2.8, L, null); e(-42, 79, 5, 4, L, null);
    p('M-38 73 Q-27 74 -27 94 Q-36 96 -41 82Z', L); eye(-44, 82, 2); collar('#d9a933');
  } else if (id === 'collie') {
    legs([-24, -12, 18, 30], 100, 3.2, h, null);
    p('M32 90 Q54 94 58 120 Q52 114 44 108 Q36 102 30 98Z', t); p('M54 112 Q58 118 56 122 Q52 118 52 112Z', WH); fur(46, 106, 6, 10, t, .3, 8);       // plume tail
    fur(4, 94, 34, 21, b, .1, 22); for (let i = 0; i < 5; i++) fur(-18 + i * 11, 108, 7, 5, t, .3, 8);                               // feathered fringe
    fur(-24, 92, 14, 16, WH, .2, 16); fur(-38, 82, 12, 12, b, .1, 12); p('M-48 76 Q-42 72 -38 76 L-40 90 Q-46 90 -49 84Z', WH, null);       // ruff and blaze
    e(-53, 89, 12, 6, mix(b, '#fff', .4)); e(-64, 88, 3, 2.6, I, null); tri(-44, 74, -42, 56, -32, 72, b); tri(-38, 60, -42, 56, -36, 62, DK);
    eye(-44, 81, 2.1); collar('#3a8a5a');
  } else if (id === 'beagle') {
    legs([-21, -10, 15, 26], 103, 3.1, WH, null);
    p('M30 87 Q42 66 36 61 Q32 72 28 82Z', b); e(37, 63, 3, 3, WH, null);                                              // upright tail with a white tip
    fur(3, 96, 31, 19, WH, .06); p('M-14 82 Q6 74 26 84 Q28 94 8 96 Q-12 94 -14 82Z', DK, null); p('M-14 82 Q-10 80 -6 86 Q-12 90 -14 82Z', b, null);
    e(-36, 86, 13, 12, b); p('M-38 76 Q-24 76 -21 102 Q-32 104 -39 88Z', mix(b, DK, .45)); e(-48, 93, 8, 6, WH); e(-54, 91, 3, 2.6, I, null);
    p('M-42 78 Q-40 72 -38 78 L-40 90 Q-44 88 -42 78Z', WH, null); eye(-43, 85, 2.2); collar('#d94a4a');
  } else if (id === 'labrador') {
    legs([-25, -12, 19, 31], 100, 4, b, null);
    p('M34 90 Q52 90 59 104 Q50 106 36 100Z', b);                                                                      // thick otter tail
    fur(4, 95, 35, 22, b, .05); e(2, 107, 24, 7, t, null); fur(-20, 101, 14, 12, t, .08, 12);
    e(-38, 86, 16, 14, b); e(-53, 94, 11, 8, mix(b, '#fff', .18)); e(-63, 92, 3.6, 3, I, null);
    p('M-40 75 Q-27 75 -25 92 Q-36 94 -43 83Z', d); eye(-45, 84, 2.4); collar('#b8323e');
  } else if (id === 'husky') {
    legs([-25, -12, 18, 31], 100, 3.6, b, WH);
    fur(36, 78, 12, 11, b, .22, 14); fur(36, 79, 6, 6, WH, .25, 10); p('M28 84 Q40 70 44 80', null, d, 2);                              // curled bushy tail
    fur(4, 94, 34, 21, b, .12, 22); fur(-18, 99, 14, 13, WH, .16, 14); e(2, 107, 24, 7, WH, null);
    fur(-38, 84, 15, 14, b, .12, 14); p('M-52 91 Q-44 76 -34 84 Q-34 95 -46 99Z', WH); p('M-46 73 Q-38 67 -30 76 Q-34 82 -44 80Z', d, null);
    e(-52, 92, 8, 6, WH); e(-59, 90, 3, 2.6, I, null); tri(-44, 74, -40, 54, -32, 72, b); tri(-36, 72, -29, 54, -23, 74, b); tri(-41, 71, -40, 60, -35, 71, '#e8a0a6');
    eye(-44, 83, 2.6, '#7ec8f0'); e(-44, 83, 1.1, 1.1, I, null); collar('#2f6fd0');
  } else if (id === 'dalmatian') {
    const sp = t;
    legs([-24, -12, 19, 31], 98, 3, WH, null);
    p('M34 88 Q52 78 62 82 L62 86 Q50 88 34 96Z', WH); e(62, 84, 2, 2, sp, null);
    fur(4, 93, 35, 19, WH, .05); e(-20, 98, 13, 12, WH, null);
    for (const [x, y, r] of [[-10, 86, 3.2], [4, 82, 2.6], [16, 90, 3.4], [-2, 98, 2.4], [24, 98, 2.8], [-18, 94, 2.2], [10, 102, 2.6], [29, 88, 2.2], [-6, 104, 1.8], [20, 84, 1.8]]) e(x, y, r, r, sp, null);
    e(-37, 84, 13, 12, WH); e(-41, 82, 3.4, 3.2, sp, null); e(-50, 91, 10, 7, WH); e(-59, 89, 3.2, 2.7, I, null);
    p('M-39 75 Q-27 75 -25 92 Q-35 94 -41 84Z', sp); eye(-44, 83, 1.8); collar('#d94a4a');
  } else if (id === 'shepherd') {
    const tan = t;
    legs([-25, -12, 18, 31], 100, 3.6, tan, DK);
    p('M34 90 Q50 96 57 121 Q44 115 34 101Z', mix(b, tan, .15));                                                       // bushy tail, held low
    fur(4, 94, 36, 21, tan, .11); p('M-16 80 Q10 70 34 86 Q30 100 8 98 Q-12 94 -16 80Z', b, null); fur(-20, 99, 13, 12, tan, .16, 12);
    e(-38, 84, 14, 13, tan); e(-52, 91, 10, 7, b); e(-60, 89, 3.2, 2.7, I, null); p('M-46 78 Q-38 74 -32 82 Q-38 88 -46 86Z', b, null);
    tri(-46, 74, -41, 50, -31, 72, tan); tri(-37, 72, -28, 50, -21, 74, tan); tri(-43, 72, -40, 58, -35, 72, b);
    eye(-44, 82, 2.2); collar('#b8323e');
  }
}
