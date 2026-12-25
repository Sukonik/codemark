// v0.17.2 Dog breeds: twenty-three pets with their own silhouettes, coats and collars, drawn in the same flat cutout style.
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

  } else if (id === 'bloodhound') {
    legs([-25,-12,22,34],99,4.6,b,null);
    p('M35 89 Q53 81 57 66 Q62 79 53 92 L35 98Z',b);
    e(4,94,38,23,b);p('M-18 80 Q8 66 32 81 L36 94 Q11 100 -18 91Z',t,null);
    e(-30,91,18,19,b);e(-43,80,17,17,b);e(-58,91,11,9,mix(b,'#332823',.32));e(-66,89,4,3,I,null);
    p('M-43 70 Q-26 67 -25 97 Q-25 112 -36 110 Q-45 105 -45 86Z',d);
    p('M-53 73 Q-45 68 -39 75 M-52 78 Q-45 74 -39 80',null,d,1.6);eye(-50,81,2);collar('#476a8d');
  } else if (id === 'great_pyrenees') {
    legs([-27,-13,23,36],96,5.2,b,WH);
    fur(49,91,14,22,b,.19,13);p('M39 83 Q59 82 61 61 Q66 78 57 94Z',b);
    fur(5,89,40,27,b,.12,24);fur(-25,91,20,25,WH,.17,18);fur(-40,77,17,16,WH,.1,15);
    e(-54,87,12,8,b);e(-65,85,4,3,I,null);p('M-42 66 Q-29 65 -27 84 Q-36 92 -44 80Z',t);
    eye(-47,77,2.3);collar('#557e78');
  } else if (id === 'saint_bernard') {
    legs([-27,-13,22,35],97,5.9,b,WH);
    p('M38 88 Q60 94 61 113 Q50 110 37 100Z',b);fur(51,105,7,9,WH,.13,10);
    fur(6,91,40,26,WH,.08,24);p('M-16 75 Q9 62 37 76 L43 91 Q23 104 -7 93Z',b,null);
    fur(-24,91,20,22,WH,.1,16);fur(-43,77,19,17,b,.06,14);
    p('M-50 65 Q-44 62 -40 68 L-47 88 -55 86Z',WH,null);e(-52,78,8,6,'#4b352d',null);e(-57,88,13,9,WH);e(-66,86,4.3,3.3,I,null);
    p('M-37 66 Q-21 67 -25 94 Q-37 98 -43 78Z',d);eye(-49,77,2.4);collar('#a43c39');
  } else if (id === 'irish_wolfhound') {
    legs([-26,-13,24,35],80,3.7,d,null);
    p('M36 80 Q53 92 59 116 Q54 121 50 110 Q47 96 33 91Z',b);
    fur(5,83,39,19,b,.13,24);fur(-23,76,16,24,t,.18,16);
    p('M-33 74 Q-35 50 -45 48 Q-60 48 -57 65 L-37 78Z',b);
    fur(-48,57,15,12,b,.15,13);fur(-59,68,12,8,t,.25,11);e(-69,65,3.5,2.5,I,null);
    p('M-45 48 Q-33 45 -32 62 L-43 64Z',d);fur(-47,52,9,4,t,.28,8);eye(-54,56,2);collar('#657a46');
  } else if (id === 'komondor') {
    legs([-26,-12,21,34],94,5.5,t,null);fur(48,89,10,17,b,.17,12);
    fur(5,90,41,25,b,.12,24);fur(-38,80,19,20,b,.15,20);
    // Long, rounded corded locks overlap in alternating shades, not floating strokes.
    for(let i=0;i<9;i++){let x=-31+i*8,y=75+Math.abs(i-4)*1.3,l=32+i%3*4;
      p(`M${x-4} ${y} Q${x-7} ${y+l*.7} ${x-3} ${y+l} Q${x+1} ${y+l+4} ${x+5} ${y+l} Q${x+7} ${y+l*.6} ${x+4} ${y}Z`,i%2?b:t,mix(t,I,.24),1.2);}
    for(let i=0;i<5;i++){let x=-52+i*7;p(`M${x-4} 65 Q${x-7} 82 ${x-3} 97 Q${x+3} 102 ${x+6} 94 L${x+4} 65Z`,i%2?b:t,mix(t,I,.24),1.1);}
    e(-53,90,10,7,b);e(-62,86,3.8,3,I,null);eye(-45,81,1.9);collar('#805546');
  } else if (id === 'briard') {
    legs([-25,-12,22,32],91,3.7,b,null);
    p('M34 84 Q55 96 59 114 Q47 112 36 99Z',t);fur(48,105,8,12,t,.2,10);
    fur(4,88,38,23,b,.12,22);
    for(let i=0;i<8;i++){let x=-29+i*9;p(`M${x-5} 81 Q${x+7} 94 ${x+3} 117 L${x-2} 110 ${x-7} 118 Q${x-9} 102 ${x-5} 81Z`,i%2?b:t,null);}
    fur(-38,77,18,17,b,.12,15);fur(-50,88,13,9,t,.22,12);e(-62,86,3.7,3,I,null);
    p('M-46 65 Q-28 53 -23 71 L-29 94 -37 85 -38 69Z',b);fur(-43,70,12,7,t,.23,11);eye(-48,79,2);collar('#6a4c8a');
  } else if (id === 'borzoi') {
    legs([-28,-15,24,34],80,2.8,b,null);
    p('M35 80 Q57 91 61 112 Q60 123 51 119 Q54 108 43 97 L32 91Z',WH);fur(44,98,7,13,b,.13,10);
    p('M-30 82 Q-13 61 5 67 Q29 63 42 82 L36 98 Q18 83 4 87 Q-9 98 -28 100Z',b);
    p('M-7 69 Q6 67 18 72 L25 84 Q14 86 0 82Z',t,null);
    fur(-25,72,12,17,WH,.12,12);p('M-35 76 Q-38 52 -47 48 Q-57 45 -59 55 L-72 64 Q-69 70 -54 67 L-39 78Z',b);
    e(-68,65,3.1,2,I,null);p('M-43 50 Q-30 45 -28 55 L-41 59Z',t);eye(-53,54,1.9);collar('#7e405b');
  } else if (id === 'airedale_terrier') {
    legs([-24,-12,23,32],91,3.3,b,null);
    p('M36 85 L41 60 Q46 59 46 70 L43 89Z',b);
    fur(5,89,36,20,b,.08,20);p('M-19 72 Q8 62 33 76 L36 94 Q12 97 -15 90Z',t,null);
    fur(-27,84,14,18,b,.12,14);fur(-42,72,15,12,b,.09,12);p('M-41 64 Q-27 61 -27 74 L-36 84Z',d);
    fur(-53,81,12,9,b,.21,12);e(-63,78,3.5,2.8,I,null);fur(-52,89,8,6,t,.18,10);eye(-48,71,2);collar('#35758a');
  } else if (id === 'australian_shepherd') {
    legs([-23,-11,18,30],99,3.8,b,WH);fur(36,88,8,7,b,.16,9);
    fur(4,93,35,22,b,.12,23);
    for(const [x,y,rx,ry] of [[-11,83,9,5],[4,99,8,5],[19,84,6,4],[29,97,5,4],[-3,105,5,3]])e(x,y,rx,ry,'#48505b',null);
    fur(-22,97,16,16,WH,.2,14);fur(-39,82,15,13,b,.1,13);
    p('M-47 70 Q-36 66 -29 72 L-33 84 -43 78Z','#49515d',null);p('M-45 72 L-42 59 -31 75Z',b);
    p('M-44 79 L-41 72 -38 77 -42 93 -52 92Z',WH,null);e(-51,91,10,7,WH);e(-59,89,3.3,2.7,I,null);e(-45,81,3,2,'#b77a47',null);eye(-45,82,2.3,'#75b7db');collar('#dc9e35');
  } else if (id === 'chow_chow') {
    legs([-21,-11,17,26],101,4.8,b,null);
    fur(34,76,13,13,b,.21,14);fur(34,76,6,6,t,.17,12);fur(4,95,32,23,b,.13,24);
    fur(-27,89,23,24,t,.18,20);fur(-39,80,16,15,b,.12,15);tri(-49,72,-48,59,-37,71,b);tri(-35,69,-29,58,-24,74,b);
    e(-49,91,9,7,d);e(-58,87,3.8,3,I,null);p('M-52 96 Q-48 100 -44 95',null,'#43335b',2.3);eye(-44,81,2.2);collar('#755247');
  } else if (id === 'belgian_tervuren') {
    legs([-24,-12,22,33],91,3.4,b,null);
    p('M35 84 Q55 96 60 115 Q49 113 37 98Z',b);fur(46,105,7,13,t,.18,11);
    fur(5,90,36,21,b,.1,22);p('M-18 77 Q8 66 33 79 L34 90 Q10 86 -18 90Z',mix(b,t,.6),null);fur(-24,86,18,22,b,.18,17);
    fur(-39,71,15,14,b,.1,14);tri(-48,64,-43,43,-34,65,t);tri(-35,64,-27,43,-22,67,t);
    p('M-46 63 Q-35 59 -34 75 L-43 85 -57 88 -60 81Z',t);e(-58,82,3.8,2.8,I,null);eye(-46,71,2.1);collar('#9c4447');
  } else if (id === 'giant_schnauzer') {
    legs([-26,-12,23,34],86,4.2,b,null);
    p('M36 82 Q45 59 53 70 L42 92Z',b);fur(5,85,38,23,b,.06,22);
    fur(-27,78,16,22,b,.08,16);p('M-55 56 L-29 55 -27 78 -42 87 -59 80Z',b);
    p('M-40 56 Q-28 49 -23 59 L-29 74Z',d);fur(-53,83,15,11,t,.16,14);e(-66,76,4,3,I,null);
    p('M-58 66 Q-48 60 -41 65 L-44 69 -58 70Z',t,null);eye(-52,69,2.2);collar('#416784');
  } else if (id === 'rhodesian_ridgeback') {
    legs([-25,-12,22,34],88,3.5,b,null);
    p('M36 83 Q56 69 66 77 Q60 84 38 94Z',b);
    p('M-31 86 Q-12 66 15 71 Q36 72 42 86 Q35 101 9 103 L-7 96 -27 106Z',b);
    p('M-22 78 Q7 67 29 76 L20 81 Q0 75 -22 83Z',t,null);e(-23,88,15,18,b);
    e(-39,73,15,13,b);e(-51,81,11,7,t);e(-60,79,3.5,2.7,I,null);p('M-40 64 Q-27 64 -27 79 Q-34 86 -41 76Z',d);
    eye(-45,72,2.1);collar('#36786a');
  } else if (id === 'bernese_mountain_dog') {
    legs([-26,-13,22,34],98,5,b,t);
    p('M36 87 Q57 93 60 115 Q47 114 36 99Z',b);fur(53,108,7,10,b,.18,10);
    fur(5,90,40,25,b,.11,24);fur(-24,94,20,22,WH,.2,17);fur(-41,78,18,16,b,.1,15);
    e(-48,76,5,3.2,t,null);e(-48,89,10,7,t,null);p('M-46 65 L-39 66 -41 84 -51 94 -55 84Z',WH,null);e(-55,90,10,7,WH);e(-64,87,3.7,3,I,null);
    p('M-38 65 Q-23 63 -24 89 Q-36 98 -41 79Z',b);eye(-48,78,2.2);collar('#b8443c');
  }
}
