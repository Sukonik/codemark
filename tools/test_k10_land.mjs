// v0.46.17 Kingdom 10: the land. Regions, six neutral towns, roads and reachability, the islands' ferry, battlefields, the royal rivals and the twelve generals.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as G from '../js/state.js';
const rd = f => JSON.parse(fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8'));
G.setData(Object.fromEntries(fs.readdirSync(new URL('../data/', import.meta.url)).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5)).map(f => [f === 'businesses' ? 'biz' : f, rd('data/' + f + '.json')])));
globalThis.localStorage = { setItem() {}, getItem() { return null; } };
G.setState(G.newState('T', 'H', { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] }));
const D = G.D, W = D.world, K = D.k10, tile = (x, y) => W.rows[y][x], N = id => D.npcs.npcs.find(n => n.id === id), place = id => W.places.find(p => p.id === id);
const SOLID = new Set(['\u03ba', '^', '~', 'T', 'R', 'Q', 'H', 'J', 'V', 'A', 'Y', 'G', 'K', 'b']), walk = (x, y) => { const c = tile(x, y); return c !== undefined && !SOLID.has(c) && !W.treeChars[c]; };
assert.equal(W.rows.length, 910); assert.equal(W.rows[0].length, 920);
// ---- the land: shares of the four regions are close to the plan, and it is a large continent
const sh = K.shares.actual, pl = K.shares.planned; for (const k of Object.keys(pl)) assert.ok(Math.abs(sh[k] - pl[k]) <= 0.02, `${k} share ${sh[k]} vs ${pl[k]}`);
let land = 0; for (let y = 649; y <= 906; y++) for (let x = 292; x <= 912; x++) if (tile(x, y) !== '~' && tile(x, y) !== 'H') land++; assert.ok(land > 70000 && land < 100000, 'a continent of ' + land + ' tiles');
// ---- the six neutral towns, the three villages and the two capitals, each with a place, a marker, an inn or hall and people
const NEUTRAL = ['greenford', 'ashbridge', 'goldwick', 'silverbrook', 'oakmere', 'westhaven']; assert.deepEqual(K.neutralTowns.map(t => t.id), NEUTRAL); assert.ok(K.neutralTowns.every(t => t.align === 'neutral'));
const TOWNS = ['markmel_city', 'melos_harbor', 'tidewatch', 'orchard_end', ...NEUTRAL, 'zelt_city', 'fau_city'];
for (const id of TOWNS) { const p = place(id); assert.ok(p && !p.wild, id + ' is a peaceful place'); assert.ok(D.worldmap.markers.some(m => m.id === id), id + ' is on the world map'); }
for (const id of NEUTRAL) { const bs = W.buildings.filter(b => b.id.startsWith({ greenford: 'gf_', ashbridge: 'ab_', goldwick: 'gw_', silverbrook: 'sb_', oakmere: 'om_', westhaven: 'wh_' }[id])); assert.ok(bs.length >= 3, id + ' has buildings'); assert.ok(bs.some(b => D.biz.shops[b.id]?.rooms), id + ' has an inn'); }
// ---- reachability: every door is reachable on foot from the Melos Harbor pier, and the other pier too
const mp = W.docks.find(d => d.id === 'melos_harbor_pier'), gl = W.docks.find(d => d.id === 'greenford_landing');
for (const d of [mp, gl]) { assert.ok(d && tile(...d.launch) === '~' && d.rent, d.id + ' pier and launch water'); for (let y = d.rect[1]; y <= d.rect[3]; y++) assert.equal(tile(d.rect[0], y), '=', d.id + ' plank ' + y); }
const seen = new Set(), q = [[mp.rect[0], mp.rect[3]]]; seen.add(q[0].join(',')); while (q.length) { const [x, y] = q.pop(); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const a = x + dx, b = y + dy, k = a + ',' + b; if (!seen.has(k) && (walk(a, b) || tile(a, b) === '=') && a >= 292 && a <= 912 && b >= 649 && b <= 906) { seen.add(k); q.push([a, b]); } } }
const k10b = W.buildings.filter(b => /^(mk_|mh_|tw_|oe_|gf_|ab_|gw_|sb_|om_|wh_|zc_|fc_|ce_|cl_markmel)/.test(b.id)); assert.ok(k10b.length >= 50, 'about fifty buildings: ' + k10b.length);
for (const b of k10b) { assert.ok(walk(...b.door), b.id + ' door is walkable'); assert.ok(seen.has(b.door.join(',')), b.id + ' is reachable on foot from Melos Harbor'); }
assert.ok(seen.has(gl.rect[0] + ',' + gl.rect[3]), 'Greenford Landing is on the same landmass');
// the three battlefields are open ground, and so large that fights stay out of the towns
for (const b of K.battlefields) { const [x0, y0, x1, y1] = b.rect; let open = 0, all = 0; for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { all++; if (walk(x, y) && '.,'.includes(tile(x, y))) open++; } assert.ok(open / all > .8, b.id + ' is open ground: ' + (open / all).toFixed(2)); assert.ok(all >= 3000, b.id + ' is big'); assert.ok(place(b.id).wild, b.id + ' is wild'); for (const t of TOWNS) { const r = place(t).rect; assert.ok(r[2] < x0 || r[0] > x1 || r[3] < y0 || r[1] > y1, b.id + ' does not overlap ' + t); } }
// the five biomes of the Crownlands Frontier
for (const id of ['verdant_plains', 'amber_marshes', 'silverwood', 'golden_highlands', 'moonlit_lakes']) assert.ok(place(id) && K.crownlandsFrontier.some(b => b.id === id), id);
assert.ok(D.world.spawns.filter(s => s.rect[1] >= 649).length >= 8, 'creatures live in the Crownlands');
// ---- the islands' access routes are kept, and the ferry joins them to Kingdom 10
for (const id of ['ch_pier', 'mb_pier']) { const d = W.docks.find(x => x.id === id); assert.ok(d.ferry.to.includes('melos_harbor_pier') && d.ferry.to.includes('greenford_landing'), id + ' ferry'); assert.ok(tile(...d.launch) === '~'); }
assert.ok(mp.ferry.to.includes('ch_pier') && mp.ferry.to.includes('mb_pier') && mp.ferry.fare === 30); assert.ok(W.gates.find(g => g.id === 'isles_lane_gate') && W.gates.find(g => g.id === 'k10_lane_gate'), 'both island gates are kept');
// the ferry really runs: from an island pier to Melos Harbor for the fare, and back
{ const S = G.S; S.gold = 100; const r = G.ferryRide('ch_pier', 'melos_harbor_pier'); assert.ok(r.ok, 'ferry: ' + r.msg); assert.equal(S.gold, 70, 'the fare is 30'); S.gold = 100; assert.ok(G.ferryRide('melos_harbor_pier', 'mb_pier').ok); S.gold = 100; assert.ok(G.ferryRide('greenford_landing', 'ch_pier').ok); S.gold = 5; assert.ok(!G.ferryRide('ch_pier', 'melos_harbor_pier').ok, 'no ferry without the fare'); S.gold = 20; }
// the islands are named Kairo Island and Mori Island, and no old name is left in player text
assert.equal(place('coralhearth').name, 'Kairo Island'); assert.equal(place('moonbell').name, 'Mori Island'); assert.equal(place('coralhearth_harbor').name, 'Kairo Harbor'); assert.equal(place('moonbell_harbor').name, 'Mori Harbor');
for (const f of ['world', 'npcs', 'quests', 'businesses', 'items', 'wardrobe', 'followers', 'platinum']) assert.ok(!/Coralhearth|Moonbell/.test(fs.readFileSync(new URL('../data/' + f + '.json', import.meta.url), 'utf8')), 'old island name left in ' + f);
// ---- the six Crown Estates are reserved, three in Zelt and three in Fau, each in its own kingdom
assert.equal(K.crownEstates.length, 6); assert.equal(K.crownEstates.filter(e => e.kingdom === 'Zelt').length, 3); for (const e of K.crownEstates) { const b = W.buildings.find(x => x.id === e.id); assert.ok(b && walk(...b.door) && seen.has(b.door.join(',')), e.id + ' reachable'); }
// ---- the royal rivals and the twelve generals
assert.equal(K.generals.fau.length, 8); assert.equal(K.generals.zelt.length, 4); assert.deepEqual(K.princes, { fau: 'prince_luke_urode', zelt: 'prince_henri_mercant' }); assert.ok(!N('prince_lucan_aldermere'));
const ALL = ['queen_mari_melos', 'princess_malt_melos', 'reno_cutman', 'ivan_arowknee', 'talia_coontree', 'rachel_greenstone', 'prince_luke_urode', 'prince_henri_mercant', ...K.generals.fau.map(g => g.id), ...K.generals.zelt.map(g => g.id), 'vera_ironspur'];
assert.deepEqual(K.generals.fau.map(g => g.id), ['bailian_ibel', 'tiberias_jeru', 'sibila_grey', 'firuz_afra', 'odo_germa', 'almaric_velbi', 'godric_ibel', 'hospin_thewel']); assert.deepEqual(K.generals.zelt.map(g => g.id), ['reis_chat', 'guy_luis', 'temar_thom', 'heron_finch']);
for (const id of ALL) { const n = N(id), r = D.sprites.people[id]; assert.ok(n && n.proposed && r && r.version === 6 && r.age >= 19 && n.lines.length >= 3, id); assert.ok(walk(n.x, n.y) && seen.has(n.x + ',' + n.y), id + ' stands on reachable open ground'); }
assert.equal(N('queen_mari_melos').name, 'Queen Mari Melos'); assert.equal(N('princess_malt_melos').name, 'Princess Malt Melos'); for (const f of ['js/state.js', 'js/world.js', 'js/ui.js']) assert.ok(!/Mirellia|Malty|Melromarc/.test(fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8')));
for (const f of ['data/npcs.json', 'data/k10.json', 'data/quests.json']) assert.ok(!/Mirellia|Malty|Melromarc|Lucan Aldermere/.test(fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8')), 'the established names only: ' + f);
// Markmel's people live in Markmel, the princes in their own cities, the generals in Fau or Zelt
assert.ok(N('queen_mari_melos').x >= place('markmel_city').rect[0] && N('queen_mari_melos').x <= place('markmel_city').rect[2]); for (const id of K.generals.fau.map(g => g.id)) assert.ok(/Fau/.test(N(id).where), id); for (const id of K.generals.zelt.map(g => g.id)) assert.ok(/Zelt/.test(N(id).where), id);
// ---- shops: the Markmel clothing store and swim shop and every inn have what they promise
for (const id of ['cl_markmel_cloth', 'cl_markmel_swim']) { const s = D.biz.shops[id]; assert.ok(s && (s.clothing || s.swimshop) && s.sells.length >= 8 && s.hours, id); assert.ok(D.wardrobe.shops[s.clothing ? 'clothing' : 'swimshop'].includes(id)); assert.ok(D.wardrobe.styles.some(st => st.only === 'markmel' && st.set === (s.clothing ? 'casual' : 'swim')), id + ' special'); }
for (const b of k10b) { const s = D.biz.shops[b.id]; if (s?.rooms) { assert.ok(s.rooms.every(r => r.fee <= 10) && s.sells.some(o => o.heal === 999), b.id + ' inn'); } }
// ---- player text: unique lines and no dashes
const lines = ALL.flatMap(id => N(id).lines); const keepers = D.npcs.npcs.filter(n => n.where?.endsWith('Kingdom 10')).flatMap(n => n.lines); assert.equal(new Set([...lines, ...keepers]).size, lines.length + keepers.length, 'no line is said twice'); for (const l of [...lines, ...keepers]) assert.doesNotMatch(l, /[\u2013\u2014]/, 'no dashes: ' + l);
// V9 art uses valid options
import('../sprite-studio/versions/v9/engine.js').then(({ normalizeRecipe }) => {
  for (const n of D.npcs.npcs.filter(n => ALL.includes(n.id) || n.where?.endsWith('Kingdom 10'))) { const r = D.sprites.people[n.id], m = normalizeRecipe(r); for (const k of ['hairstyle', 'outfit', 'prop', 'face', 'expression', 'body', 'pose', 'flow', 'asymmetry', 'headwear']) assert.equal(m[k], r[k], n.id + ' ' + k + ' is a V9 option'); if (r.gender === 'male') assert.ok(!['long', 'ponytail', 'braid'].includes(r.hairstyle) && r.face !== 'soft', n.id + ' masculine'); }
  console.log('Kingdom 10 land tests passed: regions, six neutral towns, roads, reachability, battlefields, biomes, ferry, estates, princes and generals.');
});
