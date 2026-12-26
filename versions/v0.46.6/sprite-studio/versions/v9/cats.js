// v0.18.4 Cat breeds: twelve house and show cats in the same fuzzy paper-cut style as the dogs.
// Faces LEFT (head at negative x), feet on y=134. Recipe colours: b = coat, t = points or pattern, h = belly or pale, d = dark.
const PINK = '#e8a0a6', INK2 = '#2b2622';
export function drawCatBreed(k, id) {
  const { p, e, b, t, d, h, I, mix, walk } = k;
  const fur = (x, y, rx, ry, col, amp = .1, n = 18) => {
    const pts = (dx, dy, kk) => Array.from({ length: n * 2 }, (_, i) => { const a = i / (n * 2) * Math.PI * 2, r = (i % 2 ? 1 + amp : 1 - amp * .25) * (1 + Math.sin(i * 2.3 + x) * amp * .35 * kk); return [x + dx + Math.cos(a) * rx * r, y + dy + Math.sin(a) * ry * r]; });
    const path = q => 'M' + q.map(([a, c]) => a.toFixed(1) + ' ' + c.toFixed(1)).join(' L') + 'Z';
    p(path(pts(1.4, 2, 1.4)), mix(col, I, .3), null); p(path(pts(0, 0, 1)), col);
  };
  const tri = (x1, y1, x2, y2, x3, y3, col) => p(`M${x1} ${y1} L${x2} ${y2} ${x3} ${y3}Z`, col);
  // per breed: coat, pale (belly and muzzle), points (ears, mask, legs, tail tip), eye colour, fuzz, size, ear tufts, tail thickness, flat face, long legs
  const B = {
    bengal: { c: '#d9a24a', pale: '#f3e2bd', pts: '#3a2a1c', eye: '#8ac04a', f: .07, s: 1, tail: 5, mark: 'rosette' },
    maine_coon: { c: '#8a6a48', pale: '#d9c4a0', pts: '#3d2d20', eye: '#d8b040', f: .24, s: 1.14, tail: 9, tuft: 1, mark: 'tabby', ruff: 1 },
    siamese: { c: '#efe3cc', pale: '#f8f1e2', pts: '#4a3a32', eye: '#5aa8e8', f: .05, s: .96, tail: 4, mark: 'points', lean: 1 },
    abyssinian: { c: '#b5703a', pale: '#d89a58', pts: '#6a3a1c', eye: '#c8c040', f: .06, s: .98, tail: 5, mark: 'ticked', bigEar: 1 },
    savannah: { c: '#d8b070', pale: '#f0e0b8', pts: '#1e1812', eye: '#c8a030', f: .05, s: 1.05, tail: 5, mark: 'spots', tall: 1, bigEar: 1 },
    american_shorthair: { c: '#9aa0a8', pale: '#eceae4', pts: '#3a3e46', eye: '#c8a830', f: .07, s: 1, tail: 6, mark: 'tabby' },
    siberian: { c: '#a8784a', pale: '#f1e4cc', pts: '#4a3220', eye: '#7ab85a', f: .22, s: 1.08, tail: 9, tuft: 1, mark: 'tabby', ruff: 1 },
    russian_blue: { c: '#7d8794', pale: '#9aa4b0', pts: '#5a636e', eye: '#58b868', f: .04, s: .98, tail: 5, mark: 'none' },
    ragdoll: { c: '#efe6d6', pale: '#fbf6ea', pts: '#6b5648', eye: '#5aa8e8', f: .16, s: 1.1, tail: 8, mark: 'points', mitts: 1, ruff: 1 },
    norwegian_forest: { c: '#6b5a48', pale: '#f1e8d6', pts: '#2e251c', eye: '#c8b040', f: .22, s: 1.1, tail: 10, tuft: 1, mark: 'tabby', ruff: 1 },
    persian: { c: '#f0eadc', pale: '#fbf7ee', pts: '#c8b898', eye: '#d8802c', f: .27, s: 1.02, tail: 9, mark: 'none', flat: 1, ruff: 1 },
    british_shorthair: { c: '#7f8a98', pale: '#9aa4b2', pts: '#5a6472', eye: '#d8902c', f: .06, s: 1.06, tail: 7, mark: 'none', round: 1 },
    // v0.24.6 desert cats (coat, pale belly, points, eye colour, shape flags); wild and owned cats of the Barren Reach
    cheetah: { c: '#e2b868', pale: '#f6e8c8', pts: '#2e2214', eye: '#b8902c', f: .04, s: 1.02, tail: 5, mark: 'spots', tall: 1, lean: 1 },
    cheetah_teen: { c: '#e8c27a', pale: '#f8ecd0', pts: '#34281a', eye: '#b8902c', f: .06, s: .95, tail: 5, mark: 'spots', tall: 1, lean: 1 },
    lion_male: { c: '#c8964e', pale: '#e8cf9a', pts: '#4a2c12', eye: '#c89a30', f: .3, s: 1.22, tail: 7, tuft: 1, mark: 'none', ruff: 1, round: 1 },
    lion_female: { c: '#d4a862', pale: '#ecd8aa', pts: '#6a4a2a', eye: '#c8a030', f: .08, s: 1.1, tail: 6, mark: 'none' },
    leopard: { c: '#d8a850', pale: '#f0dcae', pts: '#241a10', eye: '#a8b040', f: .06, s: 1.04, tail: 7, mark: 'rosette' },
    leopard_teen: { c: '#dcb060', pale: '#f2e0b4', pts: '#241a10', eye: '#a8b040', f: .07, s: .96, tail: 6, mark: 'rosette' },
    serval: { c: '#d8b068', pale: '#f4e6c4', pts: '#241c12', eye: '#c8a030', f: .04, s: 1.0, tail: 4, mark: 'spots', tall: 1, bigEar: 1, lean: 1 },
    serval_teen: { c: '#dcb874', pale: '#f6e8c8', pts: '#241c12', eye: '#c8a030', f: .05, s: .94, tail: 4, mark: 'spots', tall: 1, bigEar: 1, lean: 1 },
    caracal: { c: '#b8744a', pale: '#ecd8b8', pts: '#14100c', eye: '#d8a030', f: .05, s: .98, tail: 4, mark: 'none', bigEar: 1, tuft: 1, lean: 1 },
    caracal_teen: { c: '#c0805a', pale: '#f0dcbc', pts: '#14100c', eye: '#d8a030', f: .05, s: .92, tail: 4, mark: 'none', bigEar: 1, tuft: 1, lean: 1 },
    sand_cat: { c: '#e8d4a8', pale: '#faf2dc', pts: '#a88a5a', eye: '#c8b048', f: .1, s: .9, tail: 6, mark: 'ticked', bigEar: 1, round: 1 },
    golden_cat: { c: '#d09a3a', pale: '#f0d08a', pts: '#7a4a1a', eye: '#78b848', f: .06, s: 1.0, tail: 6, mark: 'ticked' },
  }[id]; if (!B) return;
  const sc = B.s, UP = 6, X = x => x * sc, Y = y => 134 - (134 - y + UP) * sc; B.f = Math.min(B.f, .15);           // scale about the paws
  const ex = (x, y, rx, ry, col, edge) => e(X(x), Y(y), rx * sc, ry * sc, col, edge);
  const pp = (path, col, edge, w) => p(path.replace(/(-?\d+\.?\d*) (-?\d+\.?\d*)/g, (m, a, c) => `${(+a * sc).toFixed(1)} ${(134 - (134 - +c + UP) * sc).toFixed(1)}`), col, edge, w);
  const fu = (x, y, rx, ry, col, amp, n) => fur(X(x), Y(y), rx * sc, ry * sc, col, amp, n);
  const pts = B.mark === 'points' ? B.pts : B.c, legC = B.mark === 'points' ? B.pts : B.c, lh = B.tall ? 104 : 109;
  // legs first, so the body covers their tops
  const leg = (x, i, col) => { const s2 = (i ? 1 : -1) * walk, top = (B.tall ? 104 : 108) , w = 2.7 * sc; p(`M${X(x) - w} ${Y(top)} L${X(x) + w} ${Y(top)} L${X(x) + w + s2 * .6} 132 L${X(x) - w + s2 * .6} 132Z`, col); return s2; };
  [-14, 13].forEach((x, i) => leg(x, i, mix(legC, I, .22)));
  [-6, 22].forEach((x, i) => { const s2 = leg(x, i, legC); if (B.mitts) e(X(x) + s2 * .6, 131, 4, 2.6, '#fbf6ea', null); });
  pp(`M24 112 Q${44 + B.tail} 110 ${42 + B.tail / 2} 90 Q${40 + B.tail / 2} 80 ${34 + B.tail / 3} 78`, null, B.mark === 'points' ? B.pts : B.c, B.tail);
  if (B.mark === 'rosette' || B.mark === 'tabby' || B.mark === 'points') pp(`M${38 + B.tail / 2} 84 Q${40 + B.tail / 2} 80 ${34 + B.tail / 3} 78`, null, B.pts, B.tail * .9);
  fu(4, B.tall ? 108 : 113, 25, B.tall ? 12 : 14, B.c, B.f, 22);
  if (B.mark !== 'points') ex(-6, 119, 15, 4.5, B.pale, null);
  if (B.ruff) fu(-18, 108, 11, 11, B.mark === 'points' ? B.pale : mix(B.c, '#fff', .2), B.f * 1.2, 14);
  // markings
  if (B.mark === 'tabby') for (let i = 0; i < 5; i++) pp(`M${-8 + i * 8} ${101 + (i % 2)} Q${-6 + i * 8} 108 ${-9 + i * 8} 116`, null, B.pts, 2);
  if (B.mark === 'rosette') for (const [x, y] of [[-8, 106], [4, 103], [16, 107], [-2, 114], [12, 115], [24, 112]]) { ex(x, y, 3.3, 2.8, B.pts, null); ex(x, y, 1.4, 1.2, B.c, null); }
  if (B.mark === 'spots') for (const [x, y] of [[-10, 104], [0, 101], [10, 103], [20, 108], [-4, 113], [8, 114], [22, 116]]) ex(x, y, 2.6, 2.2, B.pts, null);
  if (B.mark === 'ticked') for (let i = 0; i < 12; i++) ex(-14 + i * 3.4, 104 + (i * 5) % 11, 1.1, 1.1, B.pts, null);
  // head
  const hx = -27, hy = B.tall ? 94 : 99;
  fu(hx, hy, B.round ? 14 : 12.5, B.round ? 12.5 : 11, B.c, B.f * .8, 14);
  if (B.ruff) fu(hx + 6, hy + 8, 9, 7, B.mark === 'points' ? B.pale : mix(B.c, '#fff', .2), B.f * 1.3, 10);
  const ew = B.bigEar ? 1.25 : 1;
  const ec = B.mark === 'points' ? B.pts : B.c, T2 = (x1, y1, x2, y2, x3, y3, col, edge) => pp(`M${x1} ${y1} L${x2} ${y2} L${x3} ${y3}Z`, col, edge);
  T2(hx - 11, hy - 4, hx - 8, hy - 24 * ew, hx + 1, hy - 9, ec); T2(hx - 1, hy - 9, hx + 9, hy - 24 * ew, hx + 12, hy - 3, ec);
  T2(hx - 8, hy - 7, hx - 7, hy - 18 * ew, hx - 2, hy - 9, PINK, null); T2(hx + 2, hy - 9, hx + 8, hy - 18 * ew, hx + 9, hy - 6, PINK, null);
  if (B.tuft) { T2(hx - 8, hy - 24 * ew, hx - 9, hy - 30, hx - 5, hy - 21, B.pts); T2(hx + 9, hy - 24 * ew, hx + 10, hy - 30, hx + 6, hy - 21, B.pts); }
  if (B.mark === 'points') ex(hx - 6, hy + 3, 7, 6, mix(B.pts, B.c, .3), null);
  if (B.mark === 'tabby' || B.mark === 'rosette') { pp(`M${hx - 3} ${hy - 9} L${hx - 3} ${hy - 4}`, null, B.pts, 1.6); pp(`M${hx + 2} ${hy - 9} L${hx + 2} ${hy - 4}`, null, B.pts, 1.6); }
  const mz = B.flat ? 2.5 : 5; ex(hx - 8, hy + 4, mz + 1.5, 3.8, B.pale, null);
  ex(hx - 8 - (B.flat ? 1 : 3), hy + 2.5, 1.6, 1.2, PINK, null);                                       // nose
  const eyeAt = (x, y) => { ex(x, y, 2.6, 2.8, B.eye, null); ex(x, y, .8, 2.3, INK2, null); ex(x - .7, y - 1, .7, .7, '#fff', null); };
  eyeAt(hx - 7, hy - 1); eyeAt(hx + 3.500, hy - 1);
  pp(`M${hx - 13} ${hy + 4} L${hx - 19} ${hy + 3} M${hx - 13} ${hy + 6} L${hx - 19} ${hy + 7}`, null, '#ffffff', 1);   // two short whiskers
  pp(`M${hx - 3} ${hy + 8} Q${hx + 4} ${hy + 10} ${hx + 6} ${hy + 6} L${hx + 11} ${hy + 14} Q${hx + 2} ${hy + 15} ${hx - 6} ${hy + 12}Z`, '#d94a4a', null);   // collar
  ex(hx + 4, hy + 13.5, 1.8, 1.8, '#e8c04a');
}
