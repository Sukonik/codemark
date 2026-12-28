// v0.35 World Map (DRAFT).
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as G from '../js/state.js';
const rd = f => JSON.parse(fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8'));
G.setData(Object.fromEntries(fs.readdirSync(new URL('../data/', import.meta.url)).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5)).map(f => [f === 'businesses' ? 'biz' : f, rd('data/' + f + '.json')])));
globalThis.localStorage = { setItem() {}, getItem() { return null; } };
G.setState(G.newState('T', 'H', { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] }));
const D = G.D, W = D.world, S = G.S, tile = (x, y) => W.rows[y][x];
import * as WM from '../js/worldmap.js';
const wm = D.worldmap; assert.ok(wm && wm.cell > 0 && wm.markers.length >= 30);
for (const m of wm.markers) { assert.ok(W.places.find(p => p.id === (m.place || m.id)) || (W.dives || []).find(d => d.id === m.id), 'place ' + m.id); assert.ok(wm.icons[m.icon], 'icon ' + m.icon); assert.ok(wm.kinds[m.kind], 'kind ' + m.kind); }
for (const r of wm.regions) assert.ok(W.places.find(p => p.id === r.place), r.place);
assert.ok(wm.icons.pin && !/—/.test(JSON.stringify(wm.kinds)));
assert.equal(S.worldmap.fog, ''); assert.equal(S.worldmap.init, false);
assert.equal(WM.oy(), W.north.rows.length); assert.equal(WM.dims().h, W.height + WM.oy());
// fog: nothing is open at first; walking and discovering open cells
S.pos.x = 18 * 32; S.pos.y = 18 * 32; WM.syncDiscovered(); assert.ok(S.worldmap.init && S.worldmap.fog.includes('1'), 'start area open');
const open0 = S.worldmap.fog.split('1').length - 1; assert.equal(S.worldmap.fog.length, WM.cols() * WM.rowsN());
assert.ok(!WM.revealAround(18, 18), 'same place reveals nothing new');
G.discover('saltby'); WM.syncDiscovered(); assert.ok(S.worldmap.fog.split('1').length - 1 > open0, 'discovering opens the place');
assert.ok(WM.markers().some(m => m.id === 'emberwell') && WM.markers().some(m => m.id === 'saltby') && !WM.markers().some(m => m.id === 'yuhold'), 'only found places show');
assert.ok(WM.labels().some(l => l.text === 'Kingdom 1' && !l.on), 'a kingdom is a faint rumour until its seat is found');
G.discover('kingsreach'); assert.ok(WM.labels().some(l => l.text === 'Kingdom 1' && l.sub === 'Aldermark'), 'found seat names the kingdom');
assert.ok(WM.labels().some(l => l.unknown), 'the lands beyond the chart are hinted');
assert.ok(WM.exploredPct() > 0 && WM.exploredPct() <= 100);
S.pos.x = 50 * 32; S.pos.y = -20 * 32; assert.ok(WM.revealAround(50, -20), 'the north (negative y) can be revealed'); // Teahaven side
// v0.35.1 regional charts: items, shops, and what reading one does
assert.equal(wm.atlas.length, 9);
for (const a of wm.atlas) { const it = G.item('map_' + a.id); assert.ok(it && it.use.map === a.id && !/—/.test(it.blurb + a.name), a.id); assert.ok(a.price > 0 && a.rect.length === 4); for (const sid of a.sold) assert.ok(D.biz.shops[sid]?.sells.some(x => x.give['map_' + a.id]), a.id + ' sold in ' + sid); }
assert.ok(S.worldmap.charts.length === 0 && Array.isArray(S.worldmap.charts));
const f0 = S.worldmap.fog.split('1').length - 1, a1 = WM.readChart('aldermark'); assert.ok(a1 && WM.chartHas('aldermark')); assert.ok(S.worldmap.fog.split('1').length - 1 > f0, 'a chart opens its area');
assert.ok(WM.markers().some(m => m.id === 'lyceria' || m.id === 'kingsreach' || m.id === 'gateway') , 'charted places show');
assert.ok(WM.markers().filter(m => m.charted).every(m => !G.S.discovered.includes(m.id)), 'charted means not yet found');
assert.ok(!WM.readChart('nope'));
// v0.35.2: the blue goblin village (Teahaven) is on the map, and the region inset follows you
const th = wm.markers.find(m => m.id === 'teahaven'); assert.ok(th && th.kind === 'goblin' && wm.kinds.goblin === 'Blue goblin village' && wm.icons.goblin);
G.discover('teahaven'); assert.ok(WM.markers().some(m => m.id === 'teahaven' && m.kind === 'goblin'));
S.pos.x = 50 * 32; S.pos.y = -20 * 32; assert.equal(WM.regionName(), 'Teahaven'); const rw = WM.regionWindow(); assert.equal(rw.n, WM.REGION_HALF * 2); assert.ok(WM.regionMarkers().some(m => m.id === 'teahaven' && m.rx >= 0 && m.rx <= 100));
S.pos.x = 600 * 32; S.pos.y = 200 * 32; assert.ok(/open land|Near/.test(WM.regionName()), 'empty square has a name');
console.log('World Map tests passed.');
