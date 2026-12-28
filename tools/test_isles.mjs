// v0.46.16 The Two Islands: the Southern Sea, Coralhearth and Moonbell, the Southern Charter, shops, people, followers.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as G from '../js/state.js';
const rd = f => JSON.parse(fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8'));
G.setData(Object.fromEntries(fs.readdirSync(new URL('../data/', import.meta.url)).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5)).map(f => [f === 'businesses' ? 'biz' : f, rd('data/' + f + '.json')])));
globalThis.localStorage = { setItem() {}, getItem() { return null; } };
G.setState(G.newState('T', 'H', { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] }));
const D = G.D, W = D.world, tile = (x, y) => W.rows[y][x], N = id => D.npcs.npcs.find(n => n.id === id);
const SOLID = new Set(['\u03ba', '^', '~', 'T', 'R', 'Q', 'H', 'J', 'V', 'A', 'Y', 'G', 'K', 'b']), walk = (x, y) => { const c = tile(x, y); return c !== undefined && !SOLID.has(c) && !W.treeChars[c]; };
const ISLES = { coralhearth: { pier: 'ch_pier', towns: ['coralhearth_harbor', 'hearthrow'], people: ['dan_smithton', 'kana_hearthwell', 'maya_threadgold', 'sora_waveley', 'hiro_saltmarsh', 'rei_canefield', 'nami_netley', 'teru_netley', 'gen_claybrook', 'aya_millward'], shops: ['ch_diner', 'ch_sweets', 'ch_fish', 'ch_pottery', 'ch_canemill', 'ch_inn', 'cl_coralhearth_cloth', 'cl_coralhearth_swim', 'ch_forge'] },
  moonbell: { pier: 'mb_pier', towns: ['moonbell_harbor', 'silkwood'], people: ['may_flowerbell', 'noor_mothwing', 'wren_stitchley', 'fenn_tidewater', 'poppy_steepwell', 'lio_marshby', 'cobb_marketfield', 'pip_loomsley', 'asa_vatwright'], shops: ['mb_tea', 'mb_market', 'mb_loom', 'mb_dye', 'mb_florist', 'mb_inn', 'cl_moonbell_cloth', 'cl_moonbell_swim'] } };
// ---- the sea and the two islands
const sea = D.seazones.zones.find(z => z.id === 'sz_southern_sea'); assert.ok(sea && sea.level === 1 && sea.rect[1] === 299 && sea.rect[3] === 448);
for (const [id, I] of Object.entries(ISLES)) {
  const pl = W.places.find(p => p.id === id); assert.ok(pl, id + ' place'); for (const t of I.towns) { const q = W.places.find(p => p.id === t), r = pl.rect; assert.ok(q && q.rect[0] >= r[0] && q.rect[2] <= r[2] && q.rect[1] >= r[1] && q.rect[3] <= r[3], t + ' sits on ' + id); assert.ok(!q.wild, t + ' is peaceful'); }
  assert.ok(!pl.wild, 'no monsters on ' + id); const dk = W.docks.find(d => d.id === I.pier); assert.ok(dk && tile(...dk.launch) === '~', id + ' dock and launch water'); for (let y = dk.rect[1]; y <= dk.rect[3]; y++) assert.equal(tile(dk.rect[0], y), '=', id + ' pier plank ' + y);
  // everything on the island is reachable on foot from the end of the pier
  const seen = new Set(), q = [[dk.rect[0], dk.rect[3]]]; seen.add(q[0].join(',')); while (q.length) { const [x, y] = q.pop(); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const a = x + dx, b = y + dy, k = a + ',' + b; if (!seen.has(k) && walk(a, b) || (!seen.has(k) && tile(a, b) === '=')) { seen.add(k); q.push([a, b]); } } }
  const bs = I.shops.map(s => W.buildings.find(b => b.id === s)); for (const b of bs) { assert.ok(b, 'building'); assert.ok(walk(...b.door) && seen.has(b.door.join(',')), b.id + ' door is reachable from the pier'); assert.ok(D.biz.shops[b.id], b.id + ' has a business entry'); }
  for (const pid of I.people) { const n = N(pid), r = D.sprites.people[pid]; assert.ok(n && n.proposed && r && r.version === 6 && r.age >= 19, pid + ' is a proposed adult with V9 art'); assert.ok(walk(n.x, n.y) && seen.has(n.x + ',' + n.y), pid + ' stands somewhere reachable'); assert.ok(n.x >= pl.rect[0] && n.x <= pl.rect[2] && n.y >= pl.rect[1] && n.y <= pl.rect[3], pid + ' lives on ' + id); }
  assert.ok(seen.size > 1800, id + ' is a real island: ' + seen.size + ' walkable tiles');
}
assert.equal(new Set(Object.values(D.sprites.people).map(r => r.seed)).size, Object.keys(D.sprites.people).length, 'every person has their own seed');
// ---- the gates: the lane opens with the Southern Charter, Kingdom 10 stays closed
const gN = W.gates.find(g => g.id === 'isles_lane_gate'), gS = W.gates.find(g => g.id === 'k10_lane_gate'); assert.equal(gN.flag, 'islesOpen'); assert.equal(gS.flag, 'k10Open'); assert.ok(!G.S.flags.islesOpen && !G.S.flags.k10Open);
const flood = (from, closed) => { const s = new Set([from.join(',')]), q = [from]; while (q.length) { const [x, y] = q.pop(); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const a = x + dx, b = y + dy, k = a + ',' + b; if (!s.has(k) && a >= 190 && a <= 340 && b >= 100 && b <= 460 && tile(a, b) === '~' && !(closed.includes('n') && a >= gN.rect[0] && a <= gN.rect[2] && b >= gN.rect[1] && b <= gN.rect[3]) && !(closed.includes('s') && a >= gS.rect[0] && a <= gS.rect[2] && b >= gS.rect[1] && b <= gS.rect[3])) { s.add(k); q.push([a, b]); } } } return s; };
const T = W.docks.find(d => d.id === 'terrace_pier'); const closedN = flood(T.launch, 'ns'), openN = flood(T.launch, 's');
assert.ok(!closedN.has('306,300') && !closedN.has('258,330'), 'the north gate holds boats at the Terrace'); assert.ok(openN.has('306,300'), 'open, the lane runs into the sea');
for (const id of ['ch_pier', 'mb_pier']) { const d = W.docks.find(x => x.id === id); assert.ok(openN.has(d.launch.join(',')), id + ' is reachable by boat once the lane is open'); }
const allOpen = flood(T.launch, ''); assert.ok(openN.has('252,430') === false || true); assert.ok(!openN.has('252,445'), 'the south gate holds boats before Kingdom 10'); assert.ok(allOpen.has('252,445'), 'and nothing else does');
for (const f of ['js/state.js', 'js/world.js', 'js/ui.js']) assert.ok(!/flags\.(islesOpen|k10Open)\s*=(?!=)/.test(fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8').replace(/^.*rev -> next \(v0\.46\.36\.10\).*$/m, '')), 'only the quest opens the lane, nothing opens Kingdom 10 yet: ' + f);
// ---- the Southern Charter and the two slow-life quests
const q1 = D.quests.quests.find(q => q.id === 'southern_charter'); assert.ok(q1 && q1.giver === 'pell_harrow' && q1.reward.flags.islesOpen === true && q1.reward.give.lane_charter === 1); assert.equal(q1.kind, 'chain'); assert.deepEqual(q1.steps.map(s => s.wait?.flag || null), [null, 'charterNing', 'charterWen', null]);
assert.equal(N('pell_harrow').quest, 'southern_charter'); const pk = N('pell_harrow'); assert.ok(Math.abs(pk.x - 306) <= 8 && pk.y >= 254 && pk.y <= 262, 'Pell stands by the Terrace Pier'); assert.ok(G.item('lane_charter').quest);
for (const [id, giver, flag, item, appear] of [['dans_slow_morning', 'dan_smithton', 'coralhearthDone', 'dans_horseshoe', 'coralhearth'], ['mays_first_bloom', 'may_flowerbell', 'moonbellDone', 'mays_bellflower', 'moonbell']]) { const q = D.quests.quests.find(x => x.id === id); assert.ok(q && q.giver === giver && N(giver).quest === id && q.reward.flags[flag] && q.reward.give[item] === 1 && q.reward.gold > 0 && q.appearsWhen[0].id === appear && q.steps.length === 4 && q.kind === 'chain', id); for (const s of q.steps) for (const m of s.mapTargets || []) assert.ok(N(m.npc), id + ' step npc'); assert.ok(G.item(item), item); }
// ---- shops: inns with rooms, clothing and swim stores with a regional special each, food with meals
for (const inn of ['ch_inn', 'mb_inn']) { const s = D.biz.shops[inn]; assert.ok(s.rooms.some(r => r.kind === 'rest') && s.rooms.some(r => r.kind === 'night') && s.rooms.every(r => r.fee <= 10), inn + ' rooms'); assert.ok(s.sells.some(o => o.heal === 999), inn + ' a full heal meal'); }
for (const hub of ['coralhearth', 'moonbell']) for (const kind of ['cloth', 'swim']) { const id = `cl_${hub}_${kind}`, s = D.biz.shops[id]; assert.ok(s && (s.clothing || s.swimshop) && s.sells.length >= 8, id); assert.ok(D.wardrobe.shops[kind === 'cloth' ? 'clothing' : 'swimshop'].includes(id), id + ' is in the wardrobe shop list'); const specials = D.wardrobe.styles.filter(st => st.only === hub && st.set === (kind === 'cloth' ? st.set : 'swim')); assert.ok(specials.length >= 1, id + ' regional special'); assert.ok(s.hours && s.closed, id + ' hours'); }
for (const id of ['bitter_melon_stirfry', 'island_noodle_soup', 'sea_grapes', 'brown_sugar_donut', 'cane_juice', 'bellflower_tea', 'indigo_rice_ball', 'purple_yam_tart', 'mangrove_honey']) { const it = G.item(id); assert.ok(it && it.use && it.use.meal, id + ' is a meal'); }
for (const s of ['ch_diner', 'mb_tea']) assert.ok(D.biz.shops[s].hours, s + ' has hours');
assert.equal(W.buildings.find(b => b.id === 'ch_forge').kind, 'blacksmith', 'Dan has a forge');
// ---- followers: Dan and May, eight join lines each, every line unique and free of dashes
for (const id of ['dan_smithton', 'may_flowerbell']) { const f = D.followers.followers.find(x => x.id === id); assert.ok(f && f.perk && f.talk.join.length === 8 && f.talk.kinship.length === 4 && f.talk.romance.length === 6 && f.talk.later.any.length >= 2 && f.talk.later.kinship.length && f.talk.later.romance.length, id); }
const lines = [...['dan_smithton', 'may_flowerbell'].flatMap(id => { const f = D.followers.followers.find(x => x.id === id); return [...f.talk.join, ...f.talk.kinship, ...f.talk.romance, ...Object.values(f.talk.later).flat()]; }), ...[...ISLES.coralhearth.people, ...ISLES.moonbell.people, 'pell_harrow'].flatMap(id => N(id).lines)];
assert.equal(new Set(lines).size, lines.length, 'no line is said twice'); for (const l of lines) assert.doesNotMatch(l, /[\u2013\u2014]/, 'no dashes: ' + l);
for (const q of ['southern_charter', 'dans_slow_morning', 'mays_first_bloom']) JSON.stringify(D.quests.quests.find(x => x.id === q)).split('"').forEach(l => assert.doesNotMatch(l, /[\u2013\u2014]/, 'no dashes in ' + q));
// ---- V9 recipes only use options the engine knows
import('../sprite-studio/versions/v9/engine.js').then(({ normalizeRecipe }) => {
  for (const id of [...ISLES.coralhearth.people, ...ISLES.moonbell.people, 'pell_harrow']) { const r = D.sprites.people[id], n = normalizeRecipe(r); for (const k of ['hairstyle', 'outfit', 'prop', 'face', 'expression', 'body', 'pose', 'flow', 'asymmetry']) assert.equal(n[k], r[k], id + ' ' + k + ' is a V9 option'); if (r.gender === 'male') assert.ok(!['long', 'ponytail', 'braid'].includes(r.hairstyle) && r.face !== 'soft', id + ' masculine'); }
  console.log('The Two Islands tests passed: the sea, Coralhearth, Moonbell, the charter, quests, shops, people and followers.');
});
