// v0.38.19 Garage art (DRAFT): each of the 18 bikes, motorcycles and cars from the Three Brothers has its own drawing.
// Two layers per model: a white BODY that takes the paint colour you pick (tinted by the game), and an untinted DETAIL layer
// (tyres, chrome, glass, lamps, baskets, racks, crests) drawn on top, so chrome stays chrome in every colour.
const SIZE = { bike: [60, 38], motorcycle: [68, 40], car: [88, 46] };
const R = (c, col, x, y, w, h) => { c.fillStyle = col; c.fillRect(x, y, w, h); };
const O = (c, col, x, y, rx, ry, rot = 0) => { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, 7); c.fill(); };
const Pg = (c, col, pts) => { c.fillStyle = col; c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (const p of pts.slice(1)) c.lineTo(p[0], p[1]); c.closePath(); c.fill(); };
const L = (c, col, w, pts) => { c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (const p of pts.slice(1)) c.lineTo(p[0], p[1]); c.stroke(); };
const shadow = (d, w, h, rx) => O(d, 'rgba(0,0,0,.26)', w / 2, h - 4, rx, 3.5);
const wheelD = (d, x, y, r, o = {}) => {                       // a tyre with a bright rim and spokes
  O(d, o.tyre || '#1c1c22', x, y, r, r); if (o.knob) { d.strokeStyle = '#3a3a44'; d.lineWidth = 1.2; for (let a = 0; a < 6.3; a += 0.55) { d.beginPath(); d.moveTo(x + Math.cos(a) * (r - 0.5), y + Math.sin(a) * (r - 0.5)); d.lineTo(x + Math.cos(a) * (r + 1.5), y + Math.sin(a) * (r + 1.5)); d.stroke(); } }
  if (o.white) O(d, '#f4efe4', x, y, r * 0.82, r * 0.82);
  O(d, o.rim || '#c8ccd2', x, y, r * 0.62, r * 0.62); O(d, o.tyre || '#1c1c22', x, y, r * 0.5, r * 0.5);
  d.strokeStyle = o.rim || '#c8ccd2'; d.lineWidth = 0.9; for (let a = 0; a < 3.2; a += 0.52) { d.beginPath(); d.moveTo(x - Math.cos(a) * r * 0.55, y - Math.sin(a) * r * 0.55); d.lineTo(x + Math.cos(a) * r * 0.55, y + Math.sin(a) * r * 0.55); d.stroke(); }
  O(d, '#e8ecf0', x, y, r * 0.16, r * 0.16);
};
// ---- bikes (60 x 38): wheels at (13, 27) and (47, 27) unless a model says otherwise ----
function bike(b, d, w, h, m) {
  const big = m === 'bike_trail' || m === 'bike_cairn', r = big ? 9 : m === 'bike_saffron' ? 8 : 8.5, wx1 = 13, wx2 = 47, wy = 28 - (r - 8.5) * 0.4;
  shadow(d, w, h, 24);
  const fx = 40, fy = 15, sx = 22, sy = 14;                                                  // head tube and seat tube tops
  const tube = (pts, th) => L(b, '#f8f8f8', th, pts);
  if (m === 'bike_cairn') { tube([[wx1, wy], [26, 12], [40, 12], [wx2 - 3, wy]], 3.4); tube([[26, 12], [30, wy], [wx1, wy]], 3); tube([[40, 12], [34, wy]], 2.6); }
  else if (m === 'bike_saffron') { tube([[wx1, wy], [24, 13], [37, 13], [wx2, wy]], 2.6); tube([[24, 13], [26, wy], [wx1, wy]], 2.4); tube([[37, 13], [28, wy]], 2.4); }
  else { tube([[wx1, wy], [sx, sy], [fx, fy], [wx2 - 2, wy]], 3); tube([[sx, sy], [28, wy], [wx1, wy]], 2.8); tube([[fx, fy], [28, wy]], 2.6); }
  if (m === 'bike_courier' || m === 'bike_trail' || m === 'bike_gearwheel') { Pg(b, '#f8f8f8', [[wx1 - r - 1, wy - 3], [wx1 + 1, wy - r - 2], [wx1 + 4, wy - r], [wx1 - r + 2, wy - 1]]); Pg(b, '#f8f8f8', [[wx2 - 3, wy - r - 2], [wx2 + r + 1, wy - 3], [wx2 + r - 2, wy - 1], [wx2 - 4, wy - r]]); }   // mudguards
  wheelD(d, wx1, wy, r, { knob: big }); wheelD(d, wx2, wy, r, { knob: big });
  L(d, '#2a2a30', 2.2, [[fx, fy], [fx + 2, fy - 6]]); const drop = m === 'bike_saffron';                    // fork and bars
  L(d, '#2a2a30', 2.2, drop ? [[fx + 2, fy - 7], [fx + 8, fy - 6], [fx + 9, fy - 2]] : [[fx - 3, fy - 7], [fx + 6, fy - 7]]); R(d, '#14141a', fx + 5, fy - 9, 5, 2.4);
  R(d, '#2a2a30', sx - 6, sy - 4, 10, 3); L(d, '#2a2a30', 2, [[sx - 1, sy - 2], [sx, sy + 3]]);      // saddle and post
  L(d, '#9a9aa4', 1.4, [[wx1, wy], [28, wy]]); O(d, '#aab0b8', 28, wy, 3.4, 3.4); L(d, '#2a2a30', 1.8, [[26, wy + 3], [31, wy - 3]]);   // chain, chainring, pedal
  if (m === 'bike_courier') { R(d, '#a8743a', fx + 4, fy - 6, 11, 8); for (let i = 0; i < 4; i++) R(d, '#8a5a2a', fx + 5 + i * 3, fy - 6, 1, 8); R(d, '#7a4a22', fx + 4, fy - 7, 11, 2); O(d, '#e8c24a', fx + 2, fy - 8, 2, 2); }   // basket and bell
  if (m === 'bike_trail') { R(d, '#6a5a3a', 8, 14, 12, 7); R(d, '#8a7a52', 9, 15, 10, 5); }   // a rolled blanket on the rear rack
  if (m === 'bike_lantern') { L(d, '#8a8a92', 1.6, [[fx + 6, fy - 5], [fx + 11, fy - 5], [fx + 11, fy - 1]]); R(d, '#5a4a2a', fx + 9, fy - 1, 5, 6); R(d, '#ffd36a', fx + 10, fy, 3, 4); O(d, 'rgba(255,214,106,.28)', fx + 11.5, fy + 2, 8, 8); }
  if (m === 'bike_cairn') { R(d, '#4a4a54', fx - 1, fy + 1, 4, 11); R(d, '#9a9aa4', fx, fy + 3, 2, 5); O(d, '#c8402a', 22, 8, 0, 0); }   // a suspension fork
  if (m === 'bike_saffron') { R(d, '#d8402a', 30, 14, 2, 5); R(d, '#e8ecf0', 29, 13, 4, 2); }   // a water bottle
  if (m === 'bike_gearwheel') { R(d, '#4a3a2a', 4, 14, 7, 11); R(d, '#6a5a3a', 5, 15, 5, 9); R(d, '#4a3a2a', 49, 18, 6, 9); for (let i = 0; i < 4; i++) O(d, '#c8ccd2', wx1 + 3 - i * 1.4, wy, 1.4 + i * 0.4, 1.4 + i * 0.4); O(d, '#ffe7a0', fx + 6, fy - 5, 2, 2); }   // panniers, a rear cassette and a lamp
}
// ---- motorcycles (68 x 40): wheels at (14, 29) and (54, 29) ----
function moto(b, d, w, h, m) {
  const r = m === 'moto_dune' ? 9.5 : m === 'moto_scout' ? 8 : 9, w1 = 14, w2 = 54, wy = 29 - (r - 9) * 0.3;
  shadow(d, w, h, 27);
  wheelD(d, w1, wy, r, { knob: m === 'moto_dune' }); wheelD(d, w2, wy, r, { knob: m === 'moto_dune' });
  const cruiser = m === 'moto_night' || m === 'moto_gold';
  Pg(b, '#f8f8f8', [[w1 - 2, wy - 4], [24, 14], [42, 14], [50, 18], [47, wy - 3], [36, wy - 5], [28, wy - 2]]);                       // frame and tank
  O(b, '#f8f8f8', 36, 13, 10, 5.5);                                                                                                      // the tank
  Pg(b, '#f8f8f8', [[w2 - r - 2, wy - r - 3], [w2 + r, wy - r], [w2 + r + 1, wy - 3], [w2 - r + 2, wy - 4]]);                           // front fender
  Pg(b, '#f8f8f8', [[w1 - r - 2, wy - r + 1], [w1 + 2, wy - r - 4], [w1 + 6, wy - r - 3], [w1 - 3, wy - 2]]);                           // rear fender
  if (m === 'moto_dune') { Pg(b, '#f8f8f8', [[w2 - 3, wy - r - 8], [w2 + r + 2, wy - r - 4], [w2 + r, wy - r]]); }
  R(d, '#3a3a44', 26, wy - 8, 16, 9); R(d, '#5a5a66', 28, wy - 6, 12, 5); O(d, '#9aa0a8', 32, wy - 4, 3, 3);                           // engine block
  L(d, '#c8ccd2', 3, [[40, wy - 1], [30, wy + 1], [12, wy + 2]]); L(d, '#8a9098', 1.2, [[40, wy - 2], [12, wy + 1]]);                  // exhaust
  L(d, '#c8ccd2', 2.6, [[48, 18], [w2, wy]]); L(d, '#aab0b8', 1.6, [[50, 12], [58, 11]]);                                              // forks and bars
  R(d, '#1c1c22', 56, 9, 3, 6); R(d, '#2a2a30', cruiser ? 18 : 20, 12, cruiser ? 18 : 15, 4); R(d, '#4a3a2a', cruiser ? 19 : 21, 11, cruiser ? 16 : 13, 2);   // grip, seat
  O(d, '#ffe7a0', 56 + 6, 14, 3.4, 3.4); O(d, 'rgba(255,231,160,.3)', 62, 14, 6, 6); O(d, '#c8402a', 12, 15, 1.6, 1.6);                  // head and tail lamps
  if (m === 'moto_scout') { O(d, '#e8ecf0', 57, 9, 3, 3); }
  if (m === 'moto_ember') { Pg(d, '#ff9a3a', [[30, 10], [44, 11], [41, 14], [30, 15]]); Pg(d, '#ffd36a', [[32, 11], [42, 12], [40, 13.5], [32, 14]]); R(d, '#2a2a30', 51, 9, 9, 3); }   // flame stripe and a little fairing
  if (m === 'moto_courier') { R(d, '#9a6a36', 5, 6, 17, 13); R(d, '#b8843f', 6, 7, 15, 11); R(d, '#7a4a22', 5, 12, 17, 1.4); R(d, '#e8d8a0', 10, 9, 6, 3); L(d, '#6a4a22', 1.4, [[8, 19], [22, 19]]); }   // a parcel box on the rack
  if (m === 'moto_dune') { R(d, '#e8ecf0', 62, wy - 12, 5, 4); R(d, '#2a2a30', 63, wy - 11, 3, 1.4); R(d, '#7a6a3a', 6, 12, 10, 4); }
  if (m === 'moto_night') { R(d, '#14141a', 16, 11, 20, 5); O(d, '#c8ccd2', 14, wy - 7, 2, 2); }
  if (m === 'moto_gold') { L(d, '#f0d070', 2, [[46, 20], [26, 20], [10, 22]]); O(d, '#f4e08a', 36, 12, 4, 2.4); R(d, '#f0d070', 22, 10, 18, 1.6); for (const x of [30, 36, 42]) O(d, '#fff6c0', x, wy - 7, 1.4, 1.4); }
}
// ---- cars (88 x 46): wheels at (22, 36) and (66, 36) ----
function car(b, d, w, h, m) {
  const w1 = 22, w2 = 66, wy = 36, r = m === 'car_pony' ? 7.5 : 8.5; shadow(d, w, h, 37);
  const long = m === 'car_cruiser' || m === 'car_royal', box = m === 'car_wagon', low = m === 'car_coupe' || m === 'car_tourer';
  const top = box ? 10 : low ? 17 : m === 'car_pony' ? 12 : 13, x0 = long ? 3 : 5, x1 = long ? 85 : 83, hood = long ? 62 : 58, tail = box ? 22 : low ? 26 : m === 'car_pony' ? 28 : 24;
  Pg(b, '#f8f8f8', [[x0, 36], [x0, 25], [x0 + 3, 21], [tail - 5, 20], [tail, top + 1], [hood - 6, top], [hood + 2, 20], [x1 - 6, 22], [x1, 26], [x1, 36]]);      // body shell
  R(b, '#f8f8f8', x0, 24, x1 - x0, 12); R(b, 'rgba(0,0,0,.12)', x0, 33, x1 - x0, 3);
  O(b, '#f8f8f8', w1, wy - 2, r + 4, r + 3); O(b, '#f8f8f8', w2, wy - 2, r + 4, r + 3);
  // glass
  const glass = '#a8d0e4', gx0 = tail + 2, gx1 = hood - 8;
  Pg(d, glass, [[gx0 + 1, 21], [gx0 + 4, top + 3], [(gx0 + gx1) / 2 - 1, top + 3], [(gx0 + gx1) / 2 - 1, 21]]); Pg(d, glass, [[(gx0 + gx1) / 2 + 2, 21], [(gx0 + gx1) / 2 + 2, top + 3], [gx1 - 1, top + 3], [gx1 + 6, 21]]);
  R(d, 'rgba(255,255,255,.35)', gx0 + 5, top + 4, 4, 5); R(d, '#3a3a44', (gx0 + gx1) / 2 - 1, top + 3, 3, 21 - top - 3);
  R(d, '#3a3a44', x0 + 14, 27, 12, 1.4); R(d, '#3a3a44', hood - 24, 27, 12, 1.4); R(d, '#e8c870', hood - 25, 28, 3, 1.6);
  // bumpers, lights, plate
  R(d, '#c8ccd2', x0 - 1, 33, 6, 3); R(d, '#c8ccd2', x1 - 6, 33, 7, 3); R(d, '#d8d8e0', x1 - 5, 25, 4, 3); O(d, '#ffe7a0', x1 - 3, 27, 3, 2.6); O(d, 'rgba(255,231,160,.3)', x1 + 1, 27, 6, 5); R(d, '#c0302a', x0 - 1, 26, 3, 4);
  wheelD(d, w1, wy, r, { white: m === 'car_cruiser' || m === 'car_royal' }); wheelD(d, w2, wy, r, { white: m === 'car_cruiser' || m === 'car_royal' });
  if (m === 'car_pony') { O(d, '#fff6c0', x1 - 3, 27, 3.4, 3.4); R(d, '#2a2a30', x1 - 8, 22, 5, 1.4); R(d, '#e8ecf0', 6, 20, 14, 2); }
  if (m === 'car_wagon') { R(d, '#6a4a2a', 12, top - 4, 40, 2.4); for (const x of [16, 28, 40]) R(d, '#6a4a2a', x, top - 4, 2, 5); R(d, '#9a6a36', 17, top - 9, 14, 6); R(d, '#7a4a22', 17, top - 9, 14, 1.4); R(d, '#4a6a3a', 33, top - 8, 12, 5); R(d, '#a8743a', 8, 28, 36, 4); for (let x = 9; x < 43; x += 4) R(d, '#8a5a2a', x, 28, 1, 4); }   // roof rack and cargo, wood trim
  if (m === 'car_coupe') { R(d, '#2a2a30', 3, 18, 14, 2.4); R(d, '#2a2a30', 5, 20, 2.4, 5); R(d, '#2a2a30', 13, 20, 2.4, 5); R(d, '#d8402a', hood - 22, 24, 30, 1.6); R(d, '#e8ecf0', hood - 22, 26, 30, 1.2); }   // spoiler and a racing stripe
  if (m === 'car_cruiser') { Pg(d, '#c8ccd2', [[x0 + 8, 23], [x0 + 2, 17], [x0 + 5, 17], [x0 + 12, 23]]); R(d, '#c8ccd2', hood - 30, 24, 44, 1.6); R(d, '#f4efe4', hood + 4, 21, 10, 2); O(d, '#c8ccd2', x1 - 1, 31, 2, 2); }   // tail fin, chrome strip, hood bar
  if (m === 'car_tourer') { R(d, '#2a2a30', tail + 3, top + 2, hood - tail - 10, 2); O(d, 'rgba(120,220,255,.35)', x1 - 4, 22, 9, 6); O(d, '#8ae8ff', x1 - 2, 23, 3, 3); R(d, '#7a5a3a', 8, 18, 14, 4); R(d, '#9a7a4a', 9, 19, 12, 2); }   // a faint hum at the hood, a trunk case
  if (m === 'car_royal') { O(d, '#e8c870', 40, 29, 6, 5.5); Pg(d, '#b8402a', [[36, 27], [44, 27], [44, 31], [40, 34], [36, 31]]); R(d, '#e8c870', 39, 24, 2, 4); R(d, '#e8c870', x0, 24, x1 - x0, 1.6); R(d, '#e8c870', x0, 34, x1 - x0, 1.2); L(d, '#e8c870', 1.4, [[x1 - 16, top + 1], [x1 - 16, top - 7]]); Pg(d, '#b8402a', [[x1 - 16, top - 7], [x1 - 9, top - 5], [x1 - 16, top - 3]]); }   // a crest on the door, gold trim and a little pennant
}
export const VEHICLE_ART = { bike, motorcycle: moto, car };
export const VEHICLE_SIZE = SIZE;
export function makeVehicleArt(scene, models) {            // textures veh_<model>_b (body, to be tinted) and veh_<model>_d (details)
  for (const m of models) {
    const [w, h] = SIZE[m.type] || SIZE.car, paint = VEHICLE_ART[m.type]; if (!paint) continue;
    const mk = k => { const key = `veh_${m.id}_${k}`; if (scene.textures.exists(key)) scene.textures.remove(key); return scene.textures.createCanvas(key, w, h); };
    const tb = mk('b'), td = mk('d'); paint(tb.getContext(), td.getContext(), w, h, m.id); tb.refresh(); td.refresh();
  }
}
export function vehiclePreview(scene, modelId, color, scale = 1) {   // a small picture of one model in one colour, for the shop and the Vehicle page
  const kb = `veh_${modelId}_b`, kd = `veh_${modelId}_d`; if (!scene.textures.exists(kb)) return '';
  const sb = scene.textures.get(kb).getSourceImage(), sd = scene.textures.get(kd).getSourceImage(), c = document.createElement('canvas'); c.width = sb.width * scale; c.height = sb.height * scale;
  const x = c.getContext('2d'); x.imageSmoothingEnabled = false; x.drawImage(sb, 0, 0, c.width, c.height); x.globalCompositeOperation = 'multiply'; x.fillStyle = color; x.fillRect(0, 0, c.width, c.height); x.globalCompositeOperation = 'destination-in'; x.drawImage(sb, 0, 0, c.width, c.height);
  x.globalCompositeOperation = 'source-over'; x.drawImage(sd, 0, 0, c.width, c.height); return c.toDataURL();
}
