// v0.38.20 Proper rides (DRAFT art): sleek, HD paper-cut drawings of the Three Brothers' 18 models. Each model has its own shape, loosely inspired by
// well-known kinds of machines (our own designs, no badges or logos): sports coupes, grand tourers, electric glide cars, family wagons, city hatchbacks,
// commuter, trail, classic, climbing and racing bikes. Two layers per model, drawn at twice the size and shown at half: a white BODY with soft shading
// that takes your paint colour (tinted by the game) and an untinted DETAIL layer (tyres, alloys, chrome, glass, lamps, racks, crests).
export const VEHICLE_SCALE = 2;
export const VEHICLE_SIZE = { bike: [60, 38], motorcycle: [68, 40], car: [88, 46] };
// where a rider sits, in picture pixels: the line the visible torso ends on, how far from the middle, and how much of the rider shows
export const SEAT = { bike: { y: 17, dx: -6, frac: 0.7 }, motorcycle: { y: 18, dx: -5, frac: 0.7 }, car: { y: 25, dx: -3, frac: 0.36 }, horse: { frac: 0.74 } };
const R = (c, col, x, y, w, h) => { c.fillStyle = col; c.fillRect(x, y, w, h); };
const O = (c, col, x, y, rx, ry, rot = 0) => { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, 7); c.fill(); };
const path = (c, fill, f) => { c.beginPath(); f(c); c.closePath(); c.fillStyle = fill; c.fill(); };
const L = (c, col, w, pts, cap = 'round') => { c.strokeStyle = col; c.lineWidth = w; c.lineCap = cap; c.lineJoin = 'round'; c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (const p of pts.slice(1)) c.lineTo(p[0], p[1]); c.stroke(); };
const vg = (c, y0, y1, a, b) => { const g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, a); g.addColorStop(1, b); return g; };
const shadow = (d, w, h, rx) => { d.fillStyle = 'rgba(0,0,0,.24)'; d.beginPath(); d.ellipse(w / 2, h - 3.5, rx, 3, 0, 0, 7); d.fill(); };
const alloy = (d, x, y, r, o = {}) => {                       // a tyre with a bright rim and fine spokes
  O(d, o.tyre || '#16161c', x, y, r, r);
  if (o.knob) { d.strokeStyle = '#2e2e38'; d.lineWidth = 1.1; for (let a = 0; a < 6.3; a += 0.42) { d.beginPath(); d.moveTo(x + Math.cos(a) * (r - 0.4), y + Math.sin(a) * (r - 0.4)); d.lineTo(x + Math.cos(a) * (r + 1.3), y + Math.sin(a) * (r + 1.3)); d.stroke(); } }
  if (o.white) O(d, '#f4efe4', x, y, r * 0.84, r * 0.84);
  O(d, '#2a2a32', x, y, r * 0.7, r * 0.7); O(d, o.rim || '#d4d8de', x, y, r * 0.64, r * 0.64); O(d, '#20202a', x, y, r * 0.5, r * 0.5);
  d.strokeStyle = o.rim || '#d4d8de'; d.lineWidth = o.thin ? 0.5 : 0.9; const n = o.spokes || 5; for (let i = 0; i < n; i++) { const a = i * 6.2832 / n + 0.3; d.beginPath(); d.moveTo(x, y); d.lineTo(x + Math.cos(a) * r * 0.62, y + Math.sin(a) * r * 0.62); d.stroke(); }
  O(d, '#eef1f4', x, y, r * 0.14, r * 0.14); O(d, 'rgba(255,255,255,.22)', x - r * 0.25, y - r * 0.3, r * 0.25, r * 0.12, -0.6);
};
const sheen = (b, x, y, w, h) => { b.fillStyle = 'rgba(255,255,255,.7)'; b.beginPath(); b.ellipse(x, y, w, h, -0.05, 0, 7); b.fill(); };
const glass = (d, y0, y1) => vg(d, y0, y1, 'rgba(176,214,236,.55)', 'rgba(90,130,160,.62)');
// ================= bikes (60 x 38) =================
function bike(b, d, w, h, m) {
  const big = m === 'bike_trail' || m === 'bike_cairn', r = big ? 9.4 : m === 'bike_saffron' ? 8.6 : 9, w1 = 14, w2 = 46, wy = 29 - (r - 9) * 0.5;
  shadow(d, w, h, 25);
  const cx = 28, tubes = m === 'bike_saffron' ? 3.4 : m === 'bike_cairn' ? 3.1 : 2.4;
  const seat = [m === 'bike_cairn' ? 21 : 22, 13], head = [m === 'bike_saffron' ? 39 : 40, 14.5], bb = [cx, wy];
  const frame = (pts, t) => { L(b, '#d8d8d8', t + 0.8, pts); L(b, '#fbfbfb', t, pts); };
  frame([[w1, wy], seat, head], tubes); frame([[w1, wy], bb], tubes - 0.3); frame([seat, bb], tubes); frame([head, bb], tubes + 0.4); frame([head, [w2, wy]], tubes - 0.5);
  if (m === 'bike_cairn') { frame([[seat[0] + 2, seat[1] + 3], [w1 + 3, wy - 4]], 2.2); }
  if (m === 'bike_courier' || m === 'bike_trail' || m === 'bike_gearwheel') { path(b, '#f0f0f0', c => { c.moveTo(w1 - r - 1, wy - 2); c.quadraticCurveTo(w1 - 2, wy - r - 3, w1 + 5, wy - r + 0.5); c.lineTo(w1 + 4, wy - r + 2.2); c.quadraticCurveTo(w1 - 3, wy - r - 1, w1 - r + 0.5, wy - 1); }); path(b, '#f0f0f0', c => { c.moveTo(w2 - 5, wy - r + 0.5); c.quadraticCurveTo(w2 + 2, wy - r - 3, w2 + r + 1, wy - 2); c.lineTo(w2 + r - 0.5, wy - 1); c.quadraticCurveTo(w2 + 3, wy - r - 1, w2 - 4, wy - r + 2.2); }); }
  alloy(d, w1, wy, r, { knob: big, thin: true, spokes: 8 }); alloy(d, w2, wy, r, { knob: big, thin: true, spokes: 8 });
  L(d, '#1e1e26', 2.2, [[head[0], head[1] - 1], [head[0] + 1.6, head[1] - 7]]); L(d, '#32323c', 1.6, [[head[0] + 0.5, head[1]], [w2, wy]]);
  const drop = m === 'bike_saffron'; L(d, '#1e1e26', 2, drop ? [[head[0] + 1.6, head[1] - 8], [head[0] + 7, head[1] - 7], [head[0] + 8.5, head[1] - 3]] : [[head[0] - 2.5, head[1] - 8], [head[0] + 5.5, head[1] - 8]]); R(d, '#0e0e14', head[0] + 4.8, head[1] - 10, 4.4, 2.4);
  path(d, '#1e1e26', c => { c.moveTo(seat[0] - 7, seat[1] - 4.2); c.quadraticCurveTo(seat[0] - 1, seat[1] - 5.6, seat[0] + 3.4, seat[1] - 3.6); c.lineTo(seat[0] + 2.4, seat[1] - 2.2); c.lineTo(seat[0] - 6, seat[1] - 2.2); }); L(d, '#6a6a74', 1.4, [[seat[0], seat[1] - 2], [seat[0] - 0.6, seat[1] + 3]]);
  O(d, '#b8bec6', cx, wy, 3.6, 3.6); O(d, '#8a909a', cx, wy, 2.4, 2.4); L(d, '#16161c', 1.8, [[cx - 3, wy + 4.5], [cx + 3, wy - 4.5]]); R(d, '#16161c', cx + 1.6, wy - 5.8, 3, 1.4); L(d, '#9aa0aa', 0.9, [[w1, wy - 0.6], [cx, wy - 2.6]]); L(d, '#9aa0aa', 0.9, [[w1, wy + 0.8], [cx, wy + 2.6]]);
  if (m === 'bike_courier') { path(d, '#b07a3c', c => { c.moveTo(head[0] + 3, head[1] - 5); c.lineTo(head[0] + 14, head[1] - 5); c.lineTo(head[0] + 12, head[1] + 3.4); c.lineTo(head[0] + 4.4, head[1] + 3.4); }); for (let i = 0; i < 5; i++) L(d, '#8a5a2a', 0.8, [[head[0] + 4 + i * 2.2, head[1] - 5], [head[0] + 4.6 + i * 2, head[1] + 3.4]]); R(d, '#7a4a22', head[0] + 2.8, head[1] - 6.2, 12, 1.6); O(d, '#f0cc54', head[0] + 1, head[1] - 9.4, 1.9, 1.9); }
  if (m === 'bike_trail') { path(d, '#7a6a42', c => { c.roundRect(5, 13, 13, 6.4, 2.4); }); R(d, '#a8946a', 6, 14, 11, 1.4); L(d, '#4a3a22', 0.9, [[9, 13], [9, 19.4]]); L(d, '#4a3a22', 0.9, [[14, 13], [14, 19.4]]); }
  if (m === 'bike_lantern') { L(d, '#9aa0aa', 1.4, [[head[0] + 3, head[1] - 6], [head[0] + 10, head[1] - 6], [head[0] + 10, head[1] - 2]]); path(d, '#5a4a2a', c => c.roundRect(head[0] + 7.6, head[1] - 2, 5, 7, 1.4)); R(d, '#ffd36a', head[0] + 8.8, head[1] - 0.6, 2.6, 4.4); O(d, 'rgba(255,214,106,.32)', head[0] + 10.1, head[1] + 1.6, 8.5, 8.5); L(d, '#7ad8d0', 1.6, [[w1 + 4, wy - 3.2], [cx - 2, wy - 1.6]]); }
  if (m === 'bike_cairn') { R(d, '#3a3a46', head[0] - 0.8, head[1] + 1.2, 3.2, 12); R(d, '#b8bec6', head[0] - 0.2, head[1] + 3.6, 2, 5.4); path(d, '#c83a2a', c => c.roundRect(cx - 9, wy - 9, 5, 3, 1)); L(d, '#9aa0aa', 1.2, [[cx - 10, wy - 9], [cx - 4, wy - 6]]); }
  if (m === 'bike_saffron') { path(d, '#e2e6ea', c => c.roundRect(cx + 2, 15, 2.6, 5.4, 1)); R(d, '#d8402a', cx + 2.2, 14, 2.2, 1.6); O(d, '#c8cdd4', w2, wy, r * 0.82, r * 0.82); O(d, '#24242c', w2, wy, r * 0.3, r * 0.3); }
  if (m === 'bike_gearwheel') { path(d, '#5a4a2e', c => c.roundRect(3.5, 14, 7.5, 11, 2)); R(d, '#7a6a42', 4.6, 15.2, 5.4, 3); path(d, '#5a4a2e', c => c.roundRect(w2 + 1.5, 18, 6.5, 9, 2)); for (let i = 0; i < 5; i++) O(d, '#c8ccd2', w1 + 2.6 - i * 1.2, wy, 1 + i * 0.36, 1 + i * 0.36); O(d, '#fff0b8', head[0] + 6.4, head[1] - 4.2, 2, 2); }
}
// ================= motorcycles (68 x 40) =================
function moto(b, d, w, h, m) {
  const r = m === 'moto_dune' ? 10 : m === 'moto_scout' ? 8.6 : 9.4, w1 = 14, w2 = 54, wy = 30 - (r - 9) * 0.4, cruiser = m === 'moto_night' || m === 'moto_gold', sport = m === 'moto_ember';
  shadow(d, w, h, 28);
  L(b, '#dcdcdc', 3.6, [[w1, wy], [30, wy - 3]]); L(b, '#fbfbfb', 2.8, [[w1, wy], [30, wy - 3]]);
  path(b, vg(b, 8, 30, '#ffffff', '#d4d4d4'), c => { c.moveTo(cruiser ? 18 : 22, 14); c.quadraticCurveTo(30, 9, 44, 11); c.quadraticCurveTo(52, 12, 51, 19); c.lineTo(46, 24); c.lineTo(36, wy - 3); c.lineTo(24, wy - 5); c.closePath(); });
  path(b, vg(b, 6, 18, '#ffffff', '#cfcfcf'), c => { c.moveTo(27, 12); c.quadraticCurveTo(31, 5.6, 40, 6.6); c.quadraticCurveTo(48, 8, 49, 14); c.lineTo(44, 15); c.quadraticCurveTo(38, 12.4, 30, 15); c.closePath(); });
  sheen(b, 38, 8.8, 6.4, 1.2);
  const fend = (x, up) => path(b, '#f2f2f2', c => { c.moveTo(x - r - 1.6, wy - 1.5); c.quadraticCurveTo(x - 2, wy - r - (up ? 5 : 3), x + r + 1.6, wy - 2); c.lineTo(x + r - 0.5, wy - 1.2); c.quadraticCurveTo(x, wy - r - (up ? 3 : 1.2), x - r + 0.5, wy - 0.4); });
  fend(w1, false); fend(w2, m === 'moto_dune');
  if (sport) path(b, vg(b, 8, 26, '#ffffff', '#cdcdcd'), c => { c.moveTo(47, 8); c.quadraticCurveTo(58, 8, 62, 15); c.lineTo(60, 20); c.quadraticCurveTo(52, 19, 46, 22); c.closePath(); });
  if (m === 'moto_courier') { path(b, '#f0f0f0', c => c.roundRect(8, 7, 15, 11, 2)); }
  alloy(d, w1, wy, r, { knob: m === 'moto_dune', thin: true, spokes: 6 }); alloy(d, w2, wy, r, { knob: m === 'moto_dune', thin: true, spokes: 6 });
  path(d, '#34343e', c => c.roundRect(26, wy - 9, 17, 9.6, 2)); path(d, '#52525e', c => c.roundRect(28, wy - 7.4, 13, 5.4, 1.4)); O(d, '#a2a8b0', 33, wy - 4.6, 3, 3); R(d, '#8a909a', 28.4, wy - 8.4, 12, 1.2);
  path(d, '#cdd1d7', c => { c.moveTo(41, wy - 0.6); c.quadraticCurveTo(30, wy + 2.6, 8, wy + 2.4); c.lineTo(8, wy + 0.4); c.quadraticCurveTo(30, wy + 0.2, 40, wy - 2.6); }); L(d, '#f4f6f8', 0.9, [[39, wy - 1.2], [10, wy + 0.8]]);
  L(d, '#c8ccd2', 2.4, [[49, 17], [w2 + 1, wy - 1]]); L(d, '#8a909a', 1.2, [[51, 12], [58.4, 10.4]]); R(d, '#14141a', 57, 8.4, 3, 5.6);
  path(d, '#24242c', c => { c.moveTo(cruiser ? 15 : 17, 13.4); c.quadraticCurveTo(cruiser ? 23 : 22, 10, 29, 12.4); c.lineTo(28, 15.6); c.lineTo(cruiser ? 16 : 18, 15.6); }); R(d, '#6a4c30', cruiser ? 16.4 : 18.4, 13.4, 10, 1.2);
  O(d, '#fff0b8', 60.4, 14, 3.4, 3.4); O(d, 'rgba(255,240,184,.34)', 62.6, 14, 7, 7); O(d, '#d83a2a', 11.5, 13.8, 1.8, 1.8);
  if (m === 'moto_scout') { O(d, '#eef1f4', 59, 8.4, 2.8, 2.8); }
  if (sport) { path(d, '#ff9a3a', c => { c.moveTo(29, 9.4); c.quadraticCurveTo(38, 7, 46, 10); c.lineTo(43, 12.6); c.quadraticCurveTo(37, 10.6, 30, 13); }); path(d, '#ffd36a', c => { c.moveTo(32, 10); c.quadraticCurveTo(38, 8.6, 43, 10.4); c.lineTo(41.4, 11.6); c.quadraticCurveTo(37, 10.2, 32.4, 11.8); }); path(d, glass(d, 8, 14), c => { c.moveTo(51, 9.4); c.quadraticCurveTo(56, 9.4, 58, 12.6); c.lineTo(52, 13); }); }
  if (m === 'moto_courier') { path(d, '#a8743a', c => c.roundRect(6.4, 5.4, 17.4, 12.6, 2)); path(d, '#c08a46', c => c.roundRect(7.6, 6.6, 15, 10.2, 1.4)); R(d, '#7a4a22', 6.4, 11.4, 17.4, 1.2); R(d, '#ecdca8', 11, 8, 7, 2.6); L(d, '#7a4a22', 1, [[9, 18], [22, 18]]); }
  if (m === 'moto_dune') { path(d, '#eef1f4', c => c.roundRect(61.2, wy - 13, 5.6, 4.6, 1)); R(d, '#24242c', 62.4, wy - 11.8, 3.2, 1.4); path(d, '#7a6a3a', c => c.roundRect(5, 11, 11, 4.4, 1.4)); L(d, '#c8ccd2', 1.2, [[44, 20], [44, 26]]); }
  if (m === 'moto_night') { path(d, '#16161c', c => c.roundRect(16, 10.6, 22, 5.6, 2.4)); L(d, '#aab0b8', 1, [[18, 11.6], [36, 11.6]]); }
  if (m === 'moto_gold') { L(d, '#f4d874', 1.8, [[46, 21], [26, 21], [10, 23]]); path(d, '#f6e290', c => c.ellipse(37, 8.4, 5, 2.4, 0, 0, 7)); R(d, '#f4d874', 23, 10.2, 18, 1.4); for (const x of [28, 34, 40]) O(d, '#fff6c8', x, wy - 7, 1.4, 1.4); L(d, '#f4d874', 1.2, [[58, 17], [62, 17]]); }
}
// ================= cars (88 x 46) =================
const CAR = {
  car_pony:   { rx: 6,  roofY: 11, roofA: 24, roofB: 56, foot: 70, hoodY: 22, nose: 83, belt: 25, tailY: 18 },
  car_wagon:  { rx: 5,  roofY: 9,  roofA: 15, roofB: 62, foot: 72, hoodY: 21, nose: 84, belt: 24, tailY: 10 },
  car_coupe:  { rx: 4,  roofY: 14, roofA: 30, roofB: 50, foot: 63, hoodY: 24, nose: 86, belt: 26, tailY: 22 },
  car_cruiser:{ rx: 4,  roofY: 12, roofA: 24, roofB: 52, foot: 65, hoodY: 23, nose: 85, belt: 26, tailY: 21 },
  car_tourer: { rx: 4,  roofY: 12, roofA: 22, roofB: 56, foot: 68, hoodY: 23, nose: 85, belt: 26, tailY: 21 },
  car_royal:  { rx: 3,  roofY: 12, roofA: 28, roofB: 54, foot: 66, hoodY: 23, nose: 86, belt: 26, tailY: 21 },
};
function car(b, d, w, h, m) {
  const k = CAR[m], w1 = m === 'car_pony' ? 23 : 21, w2 = m === 'car_pony' ? 65 : 67, wy = 36.5, r = m === 'car_pony' ? 7.8 : 8.6, long = m === 'car_royal' || m === 'car_cruiser';
  shadow(d, w, h, 38);
  path(b, vg(b, k.roofY, 40, '#ffffff', '#cfcfcf'), c => {
    c.moveTo(k.rx, 37); c.lineTo(k.rx - 0.6, k.belt - 1); c.quadraticCurveTo(k.rx - 0.4, k.tailY, k.rx + 5, k.tailY - 1.2);
    if (m === 'car_wagon') { c.lineTo(k.rx + 4, k.roofY + 2); c.quadraticCurveTo(k.rx + 4.5, k.roofY, k.roofA, k.roofY); } else c.quadraticCurveTo(k.roofA - 8, k.tailY - 4, k.roofA, k.roofY + 0.6);
    c.quadraticCurveTo((k.roofA + k.roofB) / 2, k.roofY - 1.2, k.roofB, k.roofY + 0.6); c.quadraticCurveTo(k.foot - 4, k.hoodY - 4, k.foot + 3, k.hoodY - 0.6);
    c.quadraticCurveTo(k.nose - 8, k.hoodY - 0.4, k.nose - 1, k.hoodY + 3); c.quadraticCurveTo(k.nose + 1.4, k.hoodY + 6, k.nose, 31); c.lineTo(k.nose - 0.6, 37); c.closePath();
  });
  b.fillStyle = 'rgba(0,0,0,.12)'; b.fillRect(k.rx, 33.4, k.nose - k.rx, 3.6);
  sheen(b, 46, k.belt - 2.2, 22, 0.9); b.fillStyle = 'rgba(0,0,0,.10)'; b.fillRect(k.rx + 2, k.belt + 4.4, k.nose - k.rx - 5, 0.8);
  for (const wx of [w1, w2]) O(b, '#f4f4f4', wx, wy - 2.4, r + 3.4, r + 2.6);
  b.fillStyle = 'rgba(0,0,0,.18)'; for (const wx of [w1, w2]) { b.beginPath(); b.ellipse(wx, wy - 2, r + 3.4, r + 2.6, 0, Math.PI, 0); b.fill(); }
  const g = glass(d, k.roofY, k.belt), top = k.roofY + 1.8, gx0 = k.roofA - 6, gx1 = k.foot + 3, mid = (k.roofA + k.roofB) / 2 + 2;
  path(d, g, c => { c.moveTo(gx0 + (m === 'car_wagon' ? -7 : 2), k.belt - 1.4); c.lineTo(k.roofA - (m === 'car_wagon' ? 8 : 0), top); c.quadraticCurveTo(mid, top - 1.2, k.roofB - 2, top); c.lineTo(gx1 - 4, k.belt - 1.4); c.closePath(); });
  L(d, '#2a2a34', 1.5, [[mid, top - 0.4], [mid, k.belt - 1]]); if (m === 'car_wagon') L(d, '#2a2a34', 1.3, [[k.roofA + 12, top - 0.4], [k.roofA + 12, k.belt - 1]]);
  if (m === 'car_tourer') path(d, 'rgba(24,34,48,.7)', c => { c.moveTo(k.roofA + 1, top + 0.4); c.quadraticCurveTo(mid, top - 1.4, k.roofB - 3, top + 0.4); c.lineTo(k.roofB - 5, top + 4); c.lineTo(k.roofA + 3, top + 4); });
  d.fillStyle = 'rgba(255,255,255,.34)'; d.beginPath(); d.moveTo(k.roofA + 3, top + 1.4); d.lineTo(k.roofA + 8, top + 1.2); d.lineTo(k.roofA + 3.6, k.belt - 2); d.lineTo(k.roofA, k.belt - 2); d.fill();
  R(d, 'rgba(24,24,32,.55)', k.rx + 14, k.belt + 1.6, 12, 0.9); R(d, 'rgba(24,24,32,.55)', mid + 3, k.belt + 1.6, 12, 0.9); R(d, '#e0e4ea', k.rx + 17, k.belt + 2.8, 4.4, 0.9); R(d, '#e0e4ea', mid + 7, k.belt + 2.8, 4.4, 0.9);
  path(d, '#e4e8ee', c => c.roundRect(k.nose - 2, 31.4, 3.4, 5.4, 1)); path(d, '#e4e8ee', c => c.roundRect(k.rx - 1.4, 32.4, 3.4, 4.6, 1));
  O(d, '#fff2c0', k.nose - 1.6, k.hoodY + 3.6, 2.6, 1.9, -0.3); O(d, 'rgba(255,240,184,.3)', k.nose + 1.5, k.hoodY + 3.6, 6.5, 5); path(d, '#d8362a', c => c.roundRect(k.rx - 0.6, k.tailY + 2.6, 2.6, 4.2, 1)); R(d, '#e8d88a', k.rx + 1.5, 34.6, 4, 1.2);
  path(d, '#1a1a22', c => c.roundRect(k.nose - 3.4, k.hoodY + 8, 4.6, 3.2, 1)); L(d, '#6a6a76', 0.6, [[k.nose - 3, k.hoodY + 9.6], [k.nose + 0.6, k.hoodY + 9.6]]);
  alloy(d, w1, wy, r, { white: long, spokes: m === 'car_tourer' ? 9 : 5 }); alloy(d, w2, wy, r, { white: long, spokes: m === 'car_tourer' ? 9 : 5 });
  if (m === 'car_pony') { O(d, '#fff6c8', k.nose - 2, k.hoodY + 3.6, 3.2, 3); path(d, '#cfd4da', c => c.roundRect(7, k.belt + 1, 11, 2.4, 1)); R(d, '#e8ecf0', k.rx + 4, k.tailY + 7.4, 10, 1.2); L(d, '#2a2a34', 1, [[k.roofB - 3, k.belt - 7], [k.foot - 6, k.belt - 2]]); }
  if (m === 'car_wagon') { L(d, '#2a2a34', 1.6, [[k.roofA - 6, k.roofY - 1.6], [k.roofB - 1, k.roofY - 1.6]]); for (const x of [k.roofA - 4, k.roofB - 3]) L(d, '#2a2a34', 1.2, [[x, k.roofY - 1.6], [x, k.roofY + 0.4]]); path(d, '#9a6a36', c => c.roundRect(k.roofA - 2, k.roofY - 7.4, 15, 5.6, 1.2)); R(d, '#7a4a22', k.roofA - 2, k.roofY - 7.4, 15, 1.2); path(d, '#4a6a3a', c => c.roundRect(k.roofA + 15, k.roofY - 6.6, 12, 4.8, 1.6)); for (const wx of [w1, w2]) path(d, 'rgba(42,42,52,.85)', c => { c.moveTo(wx - r - 4, wy - 2); c.quadraticCurveTo(wx, wy - r - 5.6, wx + r + 4, wy - 2); c.lineTo(wx + r + 2.4, wy - 2); c.quadraticCurveTo(wx, wy - r - 3.2, wx - r - 2.4, wy - 2); }); R(d, '#2a2a34', k.rx + 4, 33.6, k.nose - k.rx - 8, 1.6); }
  if (m === 'car_coupe') { path(d, '#1c1c24', c => { c.moveTo(k.rx + 1, k.tailY - 1); c.lineTo(k.rx + 14, k.tailY - 3); c.lineTo(k.rx + 14, k.tailY - 1.4); c.lineTo(k.rx + 2.4, k.tailY + 0.6); }); R(d, '#1c1c24', k.rx + 3, k.tailY - 0.4, 2, 4.4); path(d, '#16161c', c => { c.moveTo(k.roofB + 2, k.belt + 0.4); c.quadraticCurveTo(w2 - 8, k.belt + 5.4, w2 - r - 2, k.belt + 5.6); c.lineTo(w2 - r - 3, k.belt + 7.4); c.lineTo(k.roofB, k.belt + 3); }); L(d, '#e8ecf0', 0.9, [[k.rx + 2, 30.6], [k.nose - 2, 30.6]]); L(d, '#d8362a', 1.2, [[k.rx + 3, 28.4], [k.nose - 4, 28.4]]); }
  if (m === 'car_cruiser') { O(d, '#fff6c8', k.nose - 2, k.hoodY + 3.4, 3.3, 3.1); O(d, '#fff6c8', k.nose - 9, k.hoodY + 1.6, 2.4, 1.2, -0.1); L(d, '#d8362a', 1.4, [[k.rx, k.tailY + 3.6], [k.rx + 1.4, k.tailY + 3.6]]); L(d, '#e6eaf0', 1, [[k.rx + 3, k.belt - 3.6], [k.nose - 8, k.belt - 3.6]]); path(d, '#e8ecf0', c => c.roundRect(k.rx + 5, k.tailY - 2.4, 9, 1.4, 0.7)); }
  if (m === 'car_tourer') { L(d, '#bfeaff', 1.4, [[k.nose - 3, k.hoodY + 3.6], [k.nose - 13, k.hoodY + 3.6]]); L(d, '#d8362a', 1.4, [[k.rx, k.tailY + 3.2], [k.rx + 1.6, k.tailY + 3.2]]); O(d, 'rgba(120,220,255,.3)', k.nose - 2, k.hoodY + 3, 8, 5.5); L(d, '#e2e6ec', 0.9, [[k.rx + 18, k.belt + 3.2], [k.rx + 24, k.belt + 3.2]]); path(d, '#16161c', c => c.roundRect(k.rx + 3, k.tailY - 1.4, 10, 1.4, 0.7)); }
  if (m === 'car_royal') { path(d, '#2a2a34', c => { c.moveTo(k.nose - 3.2, k.hoodY + 6.4); c.quadraticCurveTo(k.nose - 5.6, k.hoodY + 8.6, k.nose - 3.2, k.hoodY + 11); c.lineTo(k.nose - 1, k.hoodY + 10.6); c.lineTo(k.nose - 1.4, k.hoodY + 6.8); }); L(d, '#e8c870', 0.8, [[k.nose - 3, k.hoodY + 7], [k.nose - 1.4, k.hoodY + 7]]);
    L(d, '#e8c870', 1, [[k.roofA + 2, k.belt + 3.4], [k.roofA + 6, k.belt + 7], [k.roofA + 16, k.belt + 7.8], [k.roofA + 22, k.belt + 3.8]]); L(d, '#e8c870', 1.2, [[k.rx + 1, 33], [k.nose - 4, 33]]);
    path(d, '#b8402a', c => { c.moveTo(38, k.belt + 3.6); c.lineTo(44, k.belt + 3.6); c.lineTo(44, k.belt + 7); c.lineTo(41, k.belt + 9); c.lineTo(38, k.belt + 7); }); L(d, '#e8c870', 0.8, [[41, k.belt + 3.8], [41, k.belt + 8.6]]);
    L(d, '#e8c870', 1.2, [[k.nose - 16, k.hoodY - 0.6], [k.nose - 16, k.hoodY - 8]]); path(d, '#b8402a', c => { c.moveTo(k.nose - 16, k.hoodY - 8); c.lineTo(k.nose - 9, k.hoodY - 6.2); c.lineTo(k.nose - 16, k.hoodY - 4.2); }); }
}
export const VEHICLE_ART = { bike, motorcycle: moto, car };
export function makeVehicleArt(scene, models) {            // textures veh_<model>_b (body, to be tinted) and veh_<model>_d (details), drawn at twice the size
  const S = VEHICLE_SCALE;
  for (const m of models) {
    const [w, h] = VEHICLE_SIZE[m.type] || VEHICLE_SIZE.car, paint = VEHICLE_ART[m.type]; if (!paint) continue;
    const mk = k => { const key = `veh_${m.id}_${k}`; if (scene.textures.exists(key)) scene.textures.remove(key); return scene.textures.createCanvas(key, w * S, h * S); };
    const tb = mk('b'), td = mk('d'), cb = tb.getContext(), cd = td.getContext(); cb.scale(S, S); cd.scale(S, S); paint(cb, cd, w, h, m.id); tb.refresh(); td.refresh();
  }
}
export function vehiclePreview(scene, modelId, color) {   // a small picture of one model in one colour, for the shop and the Vehicle page
  const kb = `veh_${modelId}_b`, kd = `veh_${modelId}_d`; if (!scene.textures.exists(kb)) return '';
  const sb = scene.textures.get(kb).getSourceImage(), sd = scene.textures.get(kd).getSourceImage(), c = document.createElement('canvas'); c.width = sb.width; c.height = sb.height;
  const x = c.getContext('2d'); x.drawImage(sb, 0, 0); x.globalCompositeOperation = 'multiply'; x.fillStyle = color; x.fillRect(0, 0, c.width, c.height); x.globalCompositeOperation = 'destination-in'; x.drawImage(sb, 0, 0);
  x.globalCompositeOperation = 'source-over'; x.drawImage(sd, 0, 0); return c.toDataURL();
}
