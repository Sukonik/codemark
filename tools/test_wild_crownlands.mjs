// v0.46.34 The Wild Crownlands: wildlife, slimes, frogs, five Alpha Beasts, six ruins, hunting and Rune Guild contracts.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as G from '../js/state.js';
const rd = f => JSON.parse(fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8'));
G.setData(Object.fromEntries(fs.readdirSync(new URL('../data/', import.meta.url)).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5)).map(f => [f === 'businesses' ? 'biz' : f, rd('data/' + f + '.json')])));
globalThis.localStorage = { setItem() {}, getItem() { return null; } };
const fresh = () => { G.setState(G.newState('T', 'H', { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] })); return G.S; };
const D = G.D, W = D.world, E = D.items.enemies, tile = (x, y) => W.rows[y][x], item = id => D.items.items.find(i => i.id === id);
const alphas = ['alpha_wolf', 'alpha_boar', 'alpha_bear', 'alpha_frog', 'alpha_slime'], families = ['meadow_slime', 'marsh_slime', 'golden_slime', 'giant_frog', 'marsh_giant_frog'];
for (const id of [...alphas, ...families]) { assert.ok(E[id] && (D.sprites.mobs[id] || D.sprites.mobs[E[id].sprite]), id + ' has data and art'); assert.ok(W.spawns.some(s => s.enemy === id), id + ' spawns'); }
for (const id of alphas) { const e = E[id]; assert.equal(e.tier, 'super'); assert.ok(e.respawnDays >= 3, 'days between respawns'); assert.ok(e.hp >= 150 && e.damage >= 6); assert.ok(item(e.drop) && e.dropChance === 1, 'a trophy every time'); assert.ok(e.onKill.tally.key === 'alpha' && e.onKill.tally.n === 5); assert.equal(W.spawns.find(s => s.enemy === id).max, 1, 'one of each'); }
assert.ok(E.giant_frog.drop === 'giant_frog_leg' && E.marsh_giant_frog.drop === 'giant_frog_hide' && E.golden_slime.drop === 'golden_gel');
// spawns sit on the open wild lands of the Central Territories
const CT = W.places.find(p => p.id === 'central_territories').rect; for (const s of W.spawns.filter(s => (s.note || '').startsWith('cl '))) { assert.ok(s.rect[0] >= CT[0] && s.rect[2] <= CT[2] && s.rect[1] >= CT[1] && s.rect[3] <= CT[3], s.note); let open = 0; for (let y = s.rect[1]; y <= s.rect[3]; y++) for (let x = s.rect[0]; x <= s.rect[2]; x++) if ('.,'.includes(tile(x, y)) && !G.townOfTile(x, y)) open++; assert.ok(open >= 20, s.note + ' has ground: ' + open); }
// wildlife
const cl = W.fauna.filter(f => f.zone.startsWith('cl_')); assert.ok(cl.length >= 12 && cl.some(f => f.rare) && cl.some(f => f.animal === 'deer')); for (const f of cl) { assert.ok(D.animals.animals[f.animal], f.animal); assert.ok(D.animals.animals[f.animal].kind === 'wild', 'wild game'); }
// six ruins with two chests, a plaque and a marker each
const ids = ['cl_watchtower', 'cl_chapel', 'cl_milestones', 'cl_halls', 'cl_altar', 'cl_barrow']; for (const id of ids) { const p = W.places.find(q => q.id === id); assert.ok(p && p.wild); const cs = W.chests.filter(c => c.id.startsWith('ch_' + id)); assert.equal(cs.length, 2, id + ' chests'); for (const c of cs) { assert.equal(tile(c.x, c.y), '.'); assert.ok(c.x >= p.rect[0] && c.x <= p.rect[2] && c.y >= p.rect[1] && c.y <= p.rect[3]); } const sg = D.platinum.signs.find(s => s.id === 'sign_' + id); assert.ok(sg && sg.lines.length >= 2 && !/[\u2013\u2014]/.test(sg.lines.join(' '))); assert.ok(D.worldmap.markers.some(m => m.id === id)); }
// contracts: ruin finds and hunting trophies; repeatable but never free
{ const S = fresh(); S.gold = 0; const c = D.ruins.contracts.find(x => x.id === 'cl_alpha'); assert.ok(G.ruinContractWhy(c), 'needs a trophy'); G.give('alpha_trophy_wolf', 1); assert.ok(!G.ruinContractWhy(c)); const g = G.ruinDeliver('cl_alpha'); assert.equal(g, c.gold + item('alpha_trophy_wolf').value); assert.equal(S.inv.alpha_trophy_wolf || 0, 0, 'the trophy is taken'); assert.ok(G.ruinContractWhy(c), 'cooling down'); assert.equal(G.ruinDeliver('cl_alpha'), 0, 'no second payment while it cools');
  S.time.day += D.ruins.cooldownDays; assert.ok(G.ruinContractWhy(c), 'and needs another trophy'); const f = D.ruins.contracts.find(x => x.id === 'cl_frog_hides'); G.give('giant_frog_hide', 2); assert.ok(G.ruinContractWhy(f)); G.give('giant_frog_hide', 1); assert.ok(G.ruinDeliver('cl_frog_hides') > 0); assert.ok(!(S.inv.giant_frog_hide > 0));
  const s2 = D.ruins.contracts.find(x => x.id === 'cl_survey'); assert.ok(s2.rarity === 'common' && s2.n === 4); }
assert.ok(D.crest.deeds.some(d => d.id === 'hunt:alphas' && d.when.id === 'alphasAll'));
assert.ok(fs.readFileSync(new URL('../js/world.js', import.meta.url), 'utf8').includes('sl.sp.coolUntil = G.nowMin() + sl.cfg.respawnDays * 1440'), 'a fallen Alpha stays away for days');
console.log('Wild Crownlands tests passed: five Alpha Beasts, slime and frog families, wildlife, six ruins and chests, and the recovery and hunting contracts.');
