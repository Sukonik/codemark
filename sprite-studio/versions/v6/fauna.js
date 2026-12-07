import { drawDogBreed } from './dogs.js';
import { drawCatBreed } from './cats.js';
import { drawEagle } from './eagles.js';
// v0.12.6 Paper Design: farm animals, wild animals and the new mob designs, in the same flat cutout style as drawBeast.
// All draw facing LEFT (head at negative x), feet on y=134, centred on x=0, inside the same 160-wide frame.
// k = { c, p, e, b (primary), t (accent), d (dark), h (light), I (ink), mix, walk, bob, attack, v (variant), f (frame) }
export const FAUNA = ['sheep','cow','pig','wild_boar','snow_monkey','goat','horse','hen','rooster','duck','deer','rabbit','mink','skunk','fox','black_bear','dog','rot_hound','crocodile','raptor','goblin','ogre','pixy','centaur','vine','rot_mother','mermaid'];
export function drawFauna(k) {
  const { c, p, e, b, t, d, h, I, mix, walk, v } = k, fr = k.f || 0;
  const legs = (xs, top, w, col, hoof, len = 132) => xs.forEach((x, i) => { const s = (i % 2 ? 1 : -1) * walk; p(`M${x - w} ${top} H${x + w} L${x + w + s * .6} ${len} H${x - w + s * .6}Z`, col); if (hoof) p(`M${x - w + s * .6} ${len - 5} H${x + w + s * .6} V${len + 1} H${x - w + s * .6}Z`, hoof); });
  const eye = (x, y, r = 2.4) => { e(x, y, r, r, I, null); e(x - .6, y - .8, r * .35, r * .35, '#fff', null); };
  const tri = (x1, y1, x2, y2, x3, y3, col, edge) => p(`M${x1} ${y1} L${x2} ${y2} ${x3} ${y3}Z`, col, edge);
  const WH = '#f4efe4', PINK = '#e8a0a6';
  if (v === 'sheep') {
    legs([-24, -12, 20, 32], 100, 3.2, '#3b3537');
    for (const [x, y, r] of [[-14, 92, 22], [8, 86, 24], [26, 94, 20], [-2, 102, 20], [16, 102, 19], [-26, 100, 15]]) e(x, y, r, r, b || WH);
    e(-45, 92, 10.5, 13, '#3b3537'); tri(-40, 82, -29, 78, -36, 90, '#3b3537'); tri(-50, 82, -60, 80, -52, 90, '#4a4346'); eye(-48, 90); e(-52, 98, 3, 2, '#6b5a5c', null);
    e(-38, 77, 9, 6, b || WH);
  } else if (v === 'cow') {
    legs([-26, -13, 18, 32], 104, 4.2, b, '#3b3033');
    p('M42 84 Q58 90 52 116', null, I, 2.4); e(52, 117, 4, 6, '#3b3033');
    e(4, 92, 42, 25, b);
    p('M-16 72 Q-4 66 8 74 Q14 88 0 96 Q-16 92 -20 82Z', t, null); p('M18 84 Q34 80 38 94 Q32 108 18 104Z', t, null); p('M-36 98 Q-28 108 -16 106 Q-20 96 -36 98Z', t, null);
    e(12, 116, 8, 5, PINK);
    e(-46, 86, 14, 15, b); p('M-52 72 Q-48 62 -44 72Z', '#e8dcc8'); p('M-38 74 Q-30 64 -30 76Z', '#e8dcc8'); tri(-42, 78, -30, 72, -34, 84, b); e(-52, 80, 5, 6, t, null);
    e(-55, 98, 9, 7, PINK); e(-58, 98, 1.5, 1.5, I, null); e(-52, 98, 1.5, 1.5, I, null); eye(-50, 84, 2.6);
  } else if (v === 'pig') {
    legs([-22, -10, 18, 30], 110, 4, b, '#b86a74', 131);
    p('M40 92 Q52 84 48 96 Q44 104 52 102', null, '#b86a74', 2.2);
    e(4, 98, 38, 23, b); e(4, 108, 30, 9, mix(b, '#fff', .35), null);
    e(-38, 96, 16, 16, b); tri(-44, 84, -32, 78, -34, 90, mix(b, I, .2)); tri(-30, 82, -20, 82, -26, 92, mix(b, I, .2));
    e(-52, 102, 9, 7.5, '#e88a98'); e(-55, 102, 1.6, 2, I, null); e(-49, 102, 1.6, 2, I, null); eye(-42, 92, 2.6);
  } else if (v === 'wild_boar') {   // v0.21.8: the pig's cutout style, but brown, hairy, with a bristle mane and tusks
    const M = mix(b, I, .4), L = mix(b, '#fff', .3), TU = t || '#f1ead6';
    legs([-24, -12, 20, 32], 108, 4.4, d, '#241a14', 132);
    p('M42 92 Q56 84 54 98 Q52 106 58 104', null, d, 2.6);
    e(4, 98, 40, 24, b); e(10, 108, 30, 9, mix(b, '#fff', .18), null);
    for (let i = 0; i < 10; i++) { const x = -30 + i * 7, y = 76 + Math.abs(i - 4.5) * 1.8; tri(x - 5, y + 8, x + 1, y - 10 - (i % 2) * 4, x + 7, y + 9, i % 2 ? M : d); }
    for (const [x, y] of [[-10, 96], [2, 90], [16, 102], [28, 94], [-18, 104], [10, 110], [-2, 106]]) p(`M${x} ${y} l3 -8 l2 8`, null, L, 1.5);
    e(-40, 98, 18, 16, b); for (let i = 0; i < 4; i++) tri(-52 + i * 7, 86, -49 + i * 7, 74 - (i % 2) * 3, -44 + i * 7, 86, i % 2 ? M : d);
    tri(-48, 88, -42, 72, -36, 88, M); tri(-34, 88, -27, 74, -24, 90, d);
    p('M-52 90 Q-76 98 -72 108 Q-64 114 -48 110Z', mix(b, '#000', .08)); e(-73, 104, 5.2, 4.6, mix(b, PINK, .4)); e(-74.5, 103, 1.3, 1.6, I, null); e(-71.5, 105, 1.3, 1.6, I, null);
    p('M-63 108 Q-75 112 -73 94 Q-68 102 -56 106Z', TU);
    eye(-47, 94, 2.7); p('M-52 90 L-43 92', null, I, 1.6);
  } else if (v === 'snow_monkey') {   // v0.21.8: a seated Japanese macaque (shaggy grey-tan fur, red face, dark hands and feet) with limbs you can read: arms rest on the knees and swing, feet step when it walks
    const FUR = b, FL = mix(b, '#fff', .34), LIMB = mix(b, '#8a6a3a', .28), FD = mix(b, I, .42), RED = t || '#e0806c', HAND = '#b89a6a', sw = walk * 1.3;
    const limb = (x0, y0, x1, y1, w, col) => p(`M${x0} ${y0} L${x1} ${y1}`, null, col, w);
    p('M26 120 Q50 118 46 100', null, FD, 5);                                                // short tail
    for (const [x, y, r] of [[0, 100, 27], [-16, 94, 16], [16, 94, 16], [0, 86, 18]]) e(x, y, r, r * 1.04, FUR);
    e(0, 106, 15, 18, FL, null); for (let i = 0; i < 9; i++) { const a2 = -2.9 + i * .45; e(Math.cos(a2) * 26, 98 + Math.sin(a2) * 24, 6.5, 6.5, i % 2 ? FUR : FL, null); }
    e(-18, 118 - sw * .6, 12, 11, LIMB); e(18, 118 + sw * .6, 12, 11, LIMB);                  // thighs
    e(-19 - sw * .5, 131, 11, 5.5, HAND); e(19 + sw * .5, 131, 11, 5.5, HAND);               // feet
    limb(-22, 88, -33 + sw, 106, 11, LIMB); limb(-33 + sw, 106, -26 + sw * 1.2, 121, 10, LIMB); e(-26 + sw * 1.2, 124, 8, 6, HAND);   // arms: shoulder, elbow out, hand on the knee
    limb(22, 88, 33 - sw, 106, 11, LIMB); limb(33 - sw, 106, 26 - sw * 1.2, 121, 10, LIMB); e(26 - sw * 1.2, 124, 8, 6, HAND);
    for (let i = 0; i < 11; i++) { const a2 = Math.PI + i * (Math.PI / 10); e(Math.cos(a2) * 22, 64 + Math.sin(a2) * 21, 7.5, 7.5, i % 2 ? FL : FUR, null); }
    e(0, 64, 24, 23, FUR); e(0, 49, 16, 7, FL, null);
    e(-24, 66, 5.5, 6, '#e8b8a0'); e(24, 66, 5.5, 6, '#e8b8a0');
    e(0, 68, 18, 16, RED); e(0, 77, 11, 7.5, mix(RED, '#fff', .38), null); e(-3, 78, 1.2, 1.5, I, null); e(3, 78, 1.2, 1.5, I, null);
    eye(-8, 63, 2.6); eye(8, 63, 2.6); p('M-12 57 Q-8 54 -4 57', null, FD, 1.6); p('M4 57 Q8 54 12 57', null, FD, 1.6); p('M-4 82 Q0 84 4 82', null, I, 1.2);
  } else if (v === 'goat') {
    legs([-22, -10, 18, 30], 100, 2.8, d, I);
    p('M30 82 Q40 70 36 82Z', b); e(4, 92, 32, 18, b); e(2, 100, 22, 8, h, null);
    p('M-30 84 Q-36 70 -36 58 L-24 56 Q-22 70 -18 84Z', b);
    e(-35, 56, 10, 12, b); p('M-31 47 Q-26 30 -14 26 Q-20 38 -24 50Z', '#cdbf9e'); p('M-38 48 Q-42 34 -50 28 Q-48 42 -44 52Z', '#cdbf9e'); tri(-26, 54, -14, 56, -26, 60, d); tri(-42, 54, -52, 58, -42, 61, d);
    p('M-42 65 Q-44 78 -38 74 Z', '#e8dcc8'); e(-41, 58, 4, 3, '#cbbfa5', null); eye(-38, 54, 2.2);
  } else if (v === 'horse' || (v && v.startsWith('horse_'))) {
    const coat = v === 'horse' ? 'bay' : v.slice(6), CR = '#f4efe4';
    legs([-34, -20, 24, 38], 96, 3.6, b, '#2d2a2c');
    p('M46 80 Q64 84 62 110 Q58 124 54 112 Q56 96 44 94Z', t);
    e(4, 86, 42, 21, b);
    p('M-30 80 Q-38 58 -34 38 L-20 34 Q-22 58 -14 78Z', b);
    p('M-34 38 Q-46 28 -56 36 Q-62 46 -58 56 Q-48 58 -34 54Z', b); e(-56, 52, 5, 4, mix(b, '#fff', .3), null); eye(-44, 42, 2.4);
    tri(-32, 38, -26, 24, -22, 38, b); p('M-26 34 Q-18 52 -12 74 L-18 76 Q-24 54 -30 38Z', t);
    p('M-24 26 Q-30 34 -22 40Z', t);
    // v0.18.5 coat markings
    if (coat === 'chestnut' || coat === 'palomino') p('M-48 36 L-52 54 L-47 55 L-44 38Z', CR, null);
    if (coat === 'chestnut') [-34, -20, 24, 38].forEach((x, i) => { if (i % 3 === 0) p(`M${x - 3.6} 124 H${x + 3.6} V132 H${x - 3.6}Z`, CR, null); });
    if (coat === 'grey') for (const [x, y] of [[-8, 80], [6, 90], [20, 82], [32, 92], [-22, 88], [12, 98], [-28, 60], [-36, 46]]) e(x, y, 3.2, 2.6, mix(b, '#fff', .4), null);
    if (coat === 'dun') { p('M-20 66 Q4 62 40 72', null, '#3a2c20', 2); [-34, -20, 24, 38].forEach(x => p(`M${x - 3.6} 118 H${x + 3.6} V128 H${x - 3.6}Z`, '#3a2c20', null)); }
    if (coat === 'roan') for (let i = 0; i < 16; i++) e(-30 + (i * 19) % 76, 74 + (i * 7) % 28, 1.3, 1.3, mix(b, '#fff', .55), null);
    if (coat === 'pinto') { e(-6, 80, 14, 9, t, null); e(26, 92, 11, 8, t, null); p('M-30 80 Q-38 58 -34 40 L-24 38 Q-24 60 -18 74Z', t, null); e(-46, 44, 5, 5, t, null); }
    if (coat === 'appaloosa') { for (const [x, y] of [[22, 80], [30, 88], [38, 82], [26, 96], [36, 96], [16, 90], [42, 92]]) e(x, y, 2.6, 2.4, t, null); e(30, 86, 12, 11, mix(b, t, .22), null); for (const [x, y] of [[24, 82], [34, 90], [28, 94], [38, 84]]) e(x, y, 2.4, 2.2, t, null); }
  } else if (v === 'deer') {
    legs([-26, -14, 22, 32], 98, 2.4, d, '#3b3033');
    tri(40, 84, 52, 76, 44, 92, '#fff4e6');
    e(4, 90, 33, 17, b); for (const [x, y] of [[-8, 84], [6, 80], [20, 86], [-2, 94], [14, 92]]) e(x, y, 2.2, 2.2, '#fff4e6', null); e(2, 98, 24, 8, mix(b, '#fff', .45), null);
    p('M-28 84 Q-36 66 -38 54 L-27 52 Q-24 68 -16 82Z', b);
    e(-40, 52, 9, 10, b); e(-46, 58, 5, 4, mix(b, '#fff', .4), null); e(-49, 57, 1.6, 1.4, I, null); eye(-41, 49, 2); tri(-32, 46, -22, 40, -30, 52, b); tri(-44, 46, -52, 38, -46, 50, b);
    for (const s of [-1, 1]) p(`M${-40 + s * 3} 44 Q${-40 + s * 10} 30 ${-40 + s * 6} 20 M${-40 + s * 8} 34 Q${-40 + s * 16} 30 ${-40 + s * 16} 24 M${-40 + s * 7} 28 Q${-40 + s * 2} 22 ${-40 + s * 4} 16`, null, '#8a6a4a', 2.2);
  } else if (v === 'rabbit') {
    const hop = Math.abs(Math.sin(fr * Math.PI / 2)) * (walk ? 5 : 0);
    c.translate(0, -hop);
    p('M20 110 Q36 100 34 118 Q30 130 18 128Z', d);
    legs([-10, 20], 118, 5, d, null, 131);
    e(8, 108, 22, 17, b); e(8, 114, 14, 9, h, null);
    e(33, 106, 8, 8, '#fff4e6');
    e(-16, 100, 12, 11, b); e(-24, 104, 4, 3, '#e8a0a6', null);
    p('M-14 92 Q-20 62 -10 58 Q-4 66 -6 90Z', b); p('M-12 88 Q-16 66 -10 62 Q-7 70 -8 86Z', '#e8a0a6', null); p('M-4 94 Q-2 64 10 62 Q12 72 4 94Z', d);
    eye(-19, 98, 2.2);
  } else if (v === 'fox') {
    legs([-22, -10, 16, 28], 108, 2.8, '#4a3a2e', '#2d2a2c');
    p('M26 100 Q60 80 68 104 Q60 126 30 112Z', b); p('M54 88 Q68 90 68 104 Q64 100 54 96Z', '#fff4e6', null);
    e(4, 100, 30, 16, b); e(-6, 108, 18, 8, '#fff4e6', null);
    p('M-26 96 Q-34 86 -42 90 Q-56 98 -62 104 L-44 110 Q-30 114 -22 106Z', b); p('M-62 104 L-44 110 Q-52 112 -62 104Z', '#fff4e6'); e(-61, 103, 2, 1.6, I, null);
    tri(-34, 88, -30, 70, -22, 86, b); tri(-24, 86, -16, 72, -12, 88, b); tri(-32, 84, -30, 74, -26, 84, '#2d2a2c', null); eye(-40, 94, 2);
  } else if (v === 'mink') {
    legs([-26, -12, 22, 34], 112, 3, d, null, 131);
    p('M36 108 Q60 100 66 112 Q54 118 36 114Z', d);
    e(6, 108, 36, 12, b); e(6, 114, 26, 6, h, null);
    e(-36, 104, 10, 9, b); e(-45, 108, 4, 3, I, null); e(-40, 112, 4, 2.5, '#fff4e6', null); tri(-36, 97, -30, 90, -28, 100, d); eye(-39, 102, 1.8);
  } else if (v === 'skunk') {
    legs([-16, -4, 14, 24], 112, 3, I, null, 131);
    p('M24 96 Q44 60 54 78 Q58 104 36 116Z', I); p('M30 92 Q42 66 48 80 Q46 100 36 108Z', '#fff4e6', null);
    e(2, 106, 28, 16, I); p('M-22 98 Q4 90 28 100 L24 105 Q4 96 -18 104Z', '#fff4e6', null);
    e(-28, 102, 11, 10, I); p('M-30 92 L-24 100 L-28 100Z', '#fff4e6', null); e(-38, 106, 4, 3, '#4a4346', null); tri(-28, 94, -24, 88, -20, 96, I); eye(-32, 100, 1.8);
  } else if (v === 'black_bear') {
    legs([-26, -12, 20, 34], 100, 7, d, null, 133);
    e(4, 88, 40, 32, b); e(6, 96, 26, 18, mix(b, '#fff', .12), null);
    e(-38, 76, 18, 17, b); e(-48, 62, 6, 6, b); e(-28, 60, 6, 6, b); e(-48, 62, 3, 3, '#8a6a5a', null); e(-28, 60, 3, 3, '#8a6a5a', null); e(-54, 82, 10, 8, '#c8a878'); e(-60, 80, 3, 2.6, I, null); e(-42, 72, 3.2, 3.2, '#fff', null); eye(-42, 72, 2.2);
    p('M-26 96 Q-12 112 8 108', null, mix(b, '#fff', .25), 2); e(-30, 112, 8, 6, mix(b, '#fff', .12), null);
    p('M-60 114 L-60 124 M-56 114 L-56 124', null, '#e8e0d0', 1.6);
  } else if (v === 'dog') {
    legs([-24, -12, 18, 30], 100, 3.4, d, null);
    p('M32 88 Q48 70 54 82 Q50 90 38 96Z', b);
    e(4, 94, 34, 20, b); e(0, 102, 22, 8, h, null); p('M-12 82 Q4 78 18 86 Q4 92 -12 90Z', t, null);
    e(-36, 84, 15, 14, b); e(-50, 92, 11, 8, h); e(-58, 90, 3.2, 2.6, I, null); p('M-52 98 Q-46 104 -40 98', null, I, 1.6);
    p('M-36 74 Q-26 70 -24 86 Q-32 88 -38 80Z', t); eye(-42, 84, 2.4);
  } else if (v && v.startsWith('dog_')) {
    drawDogBreed(k, v.slice(4));
  } else if (v && v.startsWith('cat_')) {
    drawCatBreed(k, v.slice(4));
  } else if (v && v.startsWith('eagle_')) {
    drawEagle(k, v.slice(6));
  } else if (v === 'rot_hound') {
    legs([-24, -12, 18, 30], 100, 3.2, d, null);
    p('M30 86 Q50 74 56 90 Q48 96 36 98Z', d);
    e(4, 94, 34, 20, b); for (const [x, y, r] of [[-8, 90, 5], [10, 86, 4], [20, 98, 5], [-18, 100, 3.5]]) e(x, y, r, r, t, null);
    p('M-30 84 Q-38 78 -46 82 Q-58 88 -62 96 L-46 102 Q-34 104 -26 98Z', b); p('M-62 96 L-46 102 L-50 106 Q-60 104 -62 96Z', d); tri(-38, 80, -34, 64, -26, 80, b); tri(-28, 80, -20, 66, -16, 82, b); e(-40, 88, 3, 3, t, null);
    for (const [x, y] of [[-18, 70], [-2, 66], [14, 70]]) e(x, y - Math.abs(Math.sin(fr)) * 4, 3, 3, t, null);
  } else if (v === 'hen' || v === 'rooster') {
    const roo = v === 'rooster', s = roo ? 1.15 : 1;
    c.save(); c.translate(0, 134 * (1 - s)); c.scale(s, s);
    legs([-4, 8], 118, 1.6, '#e0a040', null, 132); p('M-8 132 H-14 M8 132 H2', null, '#e0a040', 2);
    if (roo) { p('M26 100 Q52 52 44 40 Q58 56 56 92 Q50 112 34 114Z', t); p('M26 106 Q64 70 62 52 Q68 78 54 106Z', mix(t, '#2d6a8a', .5), null); }
    else p('M24 100 L46 84 L44 98 L52 100 L40 110 L26 112Z', mix(b, I, .25));
    e(4, 104, 24, 20, b); e(6, 108, 14, 11, mix(b, '#fff', .3), null); p('M2 96 Q16 92 22 104 Q12 114 0 108Z', mix(b, I, .18), null);
    e(-18, 80, 9, 10, roo ? '#7a3a2a' : b);
    p('M-24 72 Q-22 62 -18 70 Q-14 60 -10 70 Q-6 64 -8 74Z', '#d93a3a');
    p('M-28 80 L-40 84 L-28 88Z', '#f0b030'); p('M-24 88 Q-22 98 -18 90Z', '#d93a3a'); eye(-21, 78, 2);
    c.restore();
  } else if (v === 'duck') {
    legs([-4, 10], 122, 1.6, '#f0a030', null, 132); p('M-8 132 H-16 M6 132 H-2', null, '#f0a030', 2.6);
    p('M26 106 L44 96 L40 110 L26 114Z', b);
    e(4, 108, 28, 17, b); p('M-2 100 Q14 96 22 108 Q10 118 -4 110Z', t, null);
    p('M-20 98 Q-22 82 -24 76 L-12 76 Q-12 92 -6 100Z', '#2d7a5a'); e(-26, 74, 10, 9, '#2d7a5a'); p('M-22 80 H-18', null, '#fff', 2);
    p('M-34 74 Q-44 74 -42 80 Q-36 82 -30 80Z', '#f0b030'); eye(-27, 72, 1.8);
  } else if (v === 'crocodile') {
    legs([-36, 26], 112, 5, d, null, 128);
    p('M60 110 Q86 112 100 120 Q70 124 44 120Z', b);
    p('M-66 112 Q-50 100 -26 100 Q14 96 52 108 Q60 118 44 124 Q0 130 -36 122 Q-54 124 -66 118Z', b);
    p('M-66 112 L-30 116 L-66 118Z', t, I, 1.4); for (let i = 0; i < 6; i++) tri(-60 + i * 7, 112, -57 + i * 7, 108, -54 + i * 7, 112, '#fff4e6', null);
    for (let i = 0; i < 7; i++) tri(-24 + i * 10, 100 - (i % 2), -20 + i * 10, 93, -16 + i * 10, 100, d);
    e(-26, 98, 4, 3.4, '#e8c040'); e(-26, 98, 1, 3, I, null);
  } else if (v === 'raptor') {
    p('M20 96 Q60 90 84 112 Q56 108 22 112Z', d);
    p('M-6 96 Q-2 120 -10 126 L-16 132 H2 L8 128 Q14 112 10 96Z', d); p('M-2 98 Q4 120 -2 128 L-8 132 H14 L12 126 Q18 112 14 98Z', b);
    for (const x of [-12, 12]) p(`M${x - 8 + walk * .4} 130 L${x - 14 + walk * .4} 134 M${x - 3 + walk * .4} 130 L${x - 6 + walk * .4} 135`, null, '#e8e0d0', 1.6);
    e(4, 88, 24, 19, b); e(2, 94, 14, 9, h, null);
    p('M-14 84 Q-24 68 -30 62 L-38 62 Q-52 60 -56 70 L-48 76 Q-36 74 -28 80 Q-22 90 -10 96Z', b); p('M-56 70 L-48 76 L-52 78 Q-58 76 -56 70Z', d); for (let i = 0; i < 3; i++) tri(-54 + i * 5, 72, -52 + i * 5, 76, -50 + i * 5, 72, '#fff4e6', null);
    p('M-8 76 Q-2 70 4 78', null, t, 3); p('M-14 86 L-26 94 L-16 95Z', b); eye(-40, 66, 2.2);
    for (let i = 0; i < 3; i++) p(`M${8 + i * 7} 84 L${14 + i * 7} 98`, null, t, 2.4);
  } else if (v === 'goblin') {
    legs([-8, 8], 112, 4, d, null, 132);
    e(0, 96, 15, 17, '#6c9a4a'); p('M-14 104 H14 L10 118 H-10Z', '#7a5a3a');
    for (const s of [-1, 1]) { p(`M${s * 12} 88 Q${s * 28} 80 ${s * 34} 92 Q${s * 28} 92 ${s * 14} 98Z`, '#6c9a4a'); tri(s * 14, 66, s * 36, 56, s * 20, 74, '#6c9a4a'); }
    e(0, 76, 14, 13, '#6c9a4a'); eye(-5, 74, 2.4); eye(5, 74, 2.4); tri(-3, 80, 3, 80, 0, 86, '#4a7a3a'); p('M-6 84 Q0 88 6 84', null, I, 1.5); tri(-5, 84, -3, 87, -2, 84, '#fff4e6', null);
    p('M22 94 L36 64 L42 68 L28 98Z', '#7a5a3a'); e(39, 63, 7, 8, '#8a6a4a');
  } else if (v === 'ogre') {
    legs([-14, 14], 112, 8, d, null, 134);
    e(0, 90, 34, 34, b); e(0, 100, 22, 22, h, null);
    for (const s of [-1, 1]) { p(`M${s * 28} 66 Q${s * 50} 72 ${s * 52} 96 Q${s * 50} 112 ${s * 40} 114 Q${s * 36} 90 ${s * 26} 84Z`, b); e(s * 46, 116, 9, 8, d); }
    e(0, 54, 18, 17, b); tri(-14, 46, -24, 38, -12, 52, d); tri(14, 46, 24, 38, 12, 52, d); p('M-14 48 H14', null, I, 3); eye(-7, 54, 2.4); eye(7, 54, 2.4);
    p('M-8 66 Q0 70 8 66', null, I, 2); tri(-8, 64, -10, 56, -5, 63, '#fff4e6'); tri(8, 64, 10, 56, 5, 63, '#fff4e6');
    p('M44 100 L56 40 L64 44 L52 104Z', '#7a5a3a'); e(60, 42, 10, 11, '#8a6a4a');
  } else if (v === 'pixy') {
    const fl = Math.sin(fr * Math.PI) * 6;
    c.save(); c.globalAlpha = .72;
    for (const s of [-1, 1]) { p(`M${s * 4} 84 Q${s * 40} ${54 + fl} ${s * 36} 96 Q${s * 20} 100 ${s * 4} 92Z`, '#cfeaff'); p(`M${s * 4} 92 Q${s * 30} 100 ${s * 26} ${114 - fl} Q${s * 10} 108 ${s * 4} 96Z`, '#b8dcff'); }
    c.restore();
    c.save(); c.globalAlpha = .35; e(0, 92, 30, 30, '#e8a0ff', null); c.restore();
    e(0, 96, 9, 12, b); e(0, 82, 9, 9, '#f1c9a5'); tri(-8, 78, -14, 70, -5, 76, '#f1c9a5'); tri(8, 78, 14, 70, 5, 76, '#f1c9a5'); eye(-3, 82, 1.6); eye(3, 82, 1.6); p('M-3 87 Q0 90 3 87', null, I, 1.2);
    p('M-9 74 Q0 66 9 74 Q4 70 0 66 Q-4 70 -9 74Z', t); p('M12 100 L22 110', null, '#b8a040', 1.6); tri(22, 110, 26, 104, 28, 112, '#ffe46a', null);
  } else if (v === 'centaur') {
    legs([-34, -20, 24, 38], 96, 3.8, d, '#2d2a2c');
    p('M46 84 Q64 90 60 112 Q56 122 52 110 Q56 98 44 96Z', t);
    e(6, 90, 42, 21, b);
    e(-30, 66, 14, 24, '#f1c9a5'); p('M-36 52 Q-30 44 -22 52 L-20 78 Q-30 84 -40 78Z', '#7a4a2a');
    e(-30, 38, 11, 12, '#f1c9a5'); p('M-42 34 Q-30 20 -18 34 Q-20 28 -30 26 Q-40 28 -42 34Z', t); eye(-34, 38, 1.8); p('M-36 44 Q-32 46 -28 44', null, I, 1.2);
    p('M-18 60 L-8 74', null, '#f1c9a5', 5); p('M-50 54 Q-36 36 -46 24 M-46 24 L-48 78', null, '#7a5a3a', 2.4);
  } else if (v === 'vine') {
    const sw = Math.sin(fr * Math.PI / 2) * 6;
    e(0, 122, 38, 12, '#4a3a2a');
    for (const [x, a2] of [[-30, -1], [-16, 1], [14, -1], [28, 1]]) p(`M${x} 126 Q${x + a2 * 20 + sw} 96 ${x + a2 * 8} 64 Q${x + a2 * 14 + sw} 58 ${x + a2 * 18} 52 Q${x + a2 * 4} 90 ${x - a2 * 4} 126Z`, '#4a8a3a');
    e(0, 96, 22, 26, '#5aa04a'); e(0, 100, 14, 16, '#3a6a2a', null);
    for (let i = 0; i < 6; i++) { const an = i / 6 * 6.28; p(`M0 70 L${Math.cos(an) * 26} ${70 + Math.sin(an) * 14} L${Math.cos(an + .5) * 14} ${70 + Math.sin(an + .5) * 8}Z`, '#c94a6a'); }
    e(0, 74, 12, 8, '#7a2a3a'); for (let i = -2; i <= 2; i++) tri(i * 4 - 2, 70, i * 4, 76, i * 4 + 2, 70, '#fff4e6', null); eye(-6, 92, 2.2); eye(6, 92, 2.2);
  } else if (v === 'rot_mother') {
    const sw = Math.sin(fr * Math.PI / 2) * 5;
    for (let i = 0; i < 7; i++) { const x = -48 + i * 16; p(`M${x} 132 Q${x + (i % 2 ? 14 : -14) + sw} 104 ${x + (i % 2 ? 8 : -8)} 84 Q${x + 6} 108 ${x + 8} 132Z`, '#3a4a2a'); }
    e(0, 96, 44, 38, b); e(0, 104, 30, 24, mix(b, '#c8d868', .3), null);
    for (const [x, y, r] of [[-26, 84, 6], [28, 90, 7], [-14, 118, 5], [22, 116, 6], [0, 76, 5]]) e(x, y, r, r, t, null);
    for (let i = 0; i < 9; i++) { const an = Math.PI + i / 8 * Math.PI; p(`M${Math.cos(an) * 20} ${68 + Math.sin(an) * 12} L${Math.cos(an) * 46} ${58 + Math.sin(an) * 34} L${Math.cos(an + .35) * 22} ${68 + Math.sin(an + .35) * 12}Z`, '#8a4a5a'); }
    e(0, 100, 20, 15, '#4a1a2a'); for (let i = -4; i <= 4; i++) { tri(i * 4.4 - 2.2, 91, i * 4.4, 99, i * 4.4 + 2.2, 91, '#fff4e6', null); tri(i * 4.4 - 2.2, 111, i * 4.4, 103, i * 4.4 + 2.2, 111, '#fff4e6', null); }
    eye(-16, 80, 3.2); eye(16, 80, 3.2); e(-16, 80, 3.2, 3.2, t, null); e(16, 80, 3.2, 3.2, t, null);
  } else if (v === 'mermaid') {
    const sw = Math.sin(fr * Math.PI / 2) * 4;
    p(`M-12 92 Q-18 116 -8 126 Q-26 132 -32 ${124 + sw} Q-14 134 0 130 Q14 134 32 ${124 - sw} Q26 132 8 126 Q18 116 12 92Z`, b);
    for (let i = 0; i < 4; i++) p(`M-9 ${98 + i * 8} Q0 ${104 + i * 8} 9 ${98 + i * 8}`, null, mix(b, I, .3), 1.3);
    p('M-12 66 Q0 60 12 66 L13 94 Q0 100 -13 94Z', '#f1c9a5');
    p('M-12 70 Q0 80 12 70 L12 78 Q0 86 -12 78Z', t); for (const s of [-1, 1]) p(`M${s * 12} 70 Q${s * 22} 82 ${s * 16} 94 Q${s * 10} 86 ${s * 12} 76Z`, '#f1c9a5');
    e(0, 52, 11, 12, '#f1c9a5'); p('M-14 54 Q-18 36 0 34 Q18 36 14 54 L18 80 Q8 70 12 52 Q0 44 -12 52 Q-8 70 -18 80Z', mix(t, '#2a8a9a', .5)); eye(-4, 53, 1.6); eye(4, 53, 1.6); p('M-3 59 Q0 61 3 59', null, I, 1.2);
  }
}
