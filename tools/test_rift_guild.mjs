// v0.46.31 The Rift Guild: southern Mori is a settlement, the six Guardians are peaceful people with routines, nobody joins.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as G from '../js/state.js';
import * as Maps from '../js/maps.js';
const rd = f => JSON.parse(fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8'));
G.setData(Object.fromEntries(fs.readdirSync(new URL('../data/', import.meta.url)).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5)).map(f => [f === 'businesses' ? 'biz' : f, rd('data/' + f + '.json')])));
globalThis.localStorage = { setItem() {}, getItem() { return null; } };
const D = G.D, W = D.world, N = id => D.npcs.npcs.find(n => n.id === id), tile = (x, y) => W.rows[y][x];
for (const b of ['rift_guild_hall', 'zelt_embassy', 'rift_barracks', 'eastwind_shipping', 'coinwell_exchange', 'rift_registry']) { const x = W.buildings.find(q => q.id === b); assert.ok(x, b); assert.ok(x.x >= 264 && x.x + x.w <= 292 && x.y >= 419, b + ' stands on the reserved land'); }
const six = ['sakura_kikka', 'miyuki_neko', 'shio_pinku', 'fani_juhoshu', 'dina_mitsuri', 'cam_pike'];
const loyal = { sakura_kikka: 'Rift Guild', miyuki_neko: 'Rift Guild', shio_pinku: 'Prince Henri', fani_juhoshu: 'Independent', dina_mitsuri: 'Rift Guild', cam_pike: 'Dina' };
for (const id of [...six, 'jin_matchwell', 'gareth_goldshore', 'brin_aldermark', 'selma_coinwell', 'daro_eastwind', 'pell_marrow', 'tavi_rook']) {
  const n = N(id); assert.ok(n && n.proposed && n.lines.length >= 2 && D.sprites.people[id], id); assert.ok(n.x >= 214 && n.x <= 292 && n.y >= 419 && n.y <= 439, id + ' is on southern Mori'); assert.ok(!/[\u2013\u2014]/.test(n.lines.join(' ')), id + ' no dashes'); }
for (const id of six) { const n = N(id); assert.ok(n.sched.length >= 4, id + ' has a daily routine'); const hrs = new Set(); for (const s of n.sched) { assert.ok('.,:n'.includes(tile(s.x, s.y)), id + ' stops on open ground'); for (let h = s.from; h !== s.to; h = (h + 1) % 24) hrs.add(h); } assert.equal(hrs.size, 24, id + ' is somewhere at every hour'); assert.ok(!D.followers.followers.some(f => f.id === id && !f.needsFlag), id + ' is not yet recruitable (v0.46.32)'); }
assert.equal(D.sprites.people.miyuki_neko.species, 'beastfolk'); assert.equal(D.sprites.people.sakura_kikka.hairstyle, 'bob'); assert.equal(D.sprites.people.shio_pinku.hair, '#f0a0c0');
assert.ok(new Set(six.map(i => N(i).lines[0])).size === 6); assert.ok(N('jin_matchwell').lines.join(' ').includes('Ledger') || N('jin_matchwell').lines.join(' ').includes('ledger'));
for (const id of six) assert.ok(!N(id).quest && !N(id).stages, id + ' offers no quest yet');
// the player can not formally join the guild, and the plan keeps the battle ground clear
assert.match(W.buildings.find(b => b.id === 'rift_guild_hall').lines.join(' '), /does not take members/); assert.equal(D.riftguild.stage, 1);
const bf = D.riftguild.plan.open_battle_ground; for (const b of W.buildings) assert.ok(!(b.x <= bf[2] && b.x + b.w >= bf[0] && b.y <= bf[3] && b.y + b.h >= bf[1]), b.id + ' keeps off the open battle ground'); for (const n of D.npcs.npcs) if (six.includes(n.id)) assert.ok(!(n.x >= bf[0] && n.x <= bf[2] && n.y >= bf[1] && n.y <= bf[3]), n.id + ' off the battle ground');
// Atlas, Town Map
assert.ok(D.worldmap.markers.some(m => m.id === 'rift_hall_grounds')); assert.ok(D.maps.towns.includes('rift_hall_grounds')); { G.setState(G.newState('T', 'H', { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] })); G.S.pos = { x: 276 * 32, y: 425 * 32 }; const c = Maps.contents('rift_hall_grounds'); assert.ok(c && c.blds.length >= 5); }
// Zelt's presence: banners, sentries and the embassy
assert.ok(D.platinum.signs.some(s => s.id === 'sign_rift_banner') && N('gareth_goldshore') && N('pell_marrow'));
console.log('Rift Guild tests passed: six peaceful Guardians with routines, the registrar, Zelt\'s embassy, barracks and merchants, no membership, Atlas and Town Map.');
