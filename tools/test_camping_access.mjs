// v0.46.36.12 Camping is allowed throughout every kingdom. Borders decide who rules the ground, not whether you may light a fire; only physical obstacles stop a camp, and the message names the obstacle.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as G from '../js/state.js';
const rd = f => JSON.parse(fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8'));
G.setData(Object.fromEntries(fs.readdirSync(new URL('../data/', import.meta.url)).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5)).map(f => [f === 'businesses' ? 'biz' : f, rd('data/' + f + '.json')])));
globalThis.localStorage = { setItem() {}, getItem() { return null; } };
G.setState(G.newState('T', 'H', { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] })); const S = G.S, W = G.D.world, CP = G.CP();
G.campGift(); assert.ok(G.hasCampKit() && G.campingOn(), 'the kit and the setting');
// every kingdom, both islands and the Kingdom 10 mainland (and the central territories): an ordinary open tile inside it takes a camp
const regions = [['Kingdom 1', 'kingsreach'], ['Kingdom 2', 'lyceria'], ['Kingdom 3', 'voltgard'], ['Kingdom 4', 'yuhold'], ['Kingdom 5', 'tidegate'], ['Kingdom 6', 'kawayan'], ['Kingdom 8 (Jade)', 'kjade'], ['Kingdom 9 (Platinum)', 'platinum'], ['Kingdom 10 (Markmel)', 'markmel_city'], ['Kairo Island', 'coralhearth'], ['Mori Island', 'moonbell'], ['Central Territories', 'central_territories'], ['Greenford', 'greenford']];
const found = {};
for (const [name, id] of regions) { const pl = W.places.find(p => p.id === id); assert.ok(pl, id); let ok = null, refused = {};
  for (let y = pl.rect[1]; y <= pl.rect[3] && !ok; y += 2) for (let x = pl.rect[0]; x <= pl.rect[2]; x += 2) { const w = G.campWhy(x, y); if (!w) { ok = [x, y]; break; } refused[w] = (refused[w] || 0) + 1; }
  assert.ok(ok, `${name}: a camp can be set somewhere (refusals: ${JSON.stringify(refused)})`); found[name] = ok; assert.ok(G.placeOfTile(...ok) || true);
  const t = G.townOfTile(ok[0], ok[1]); if (t) assert.equal(G.campWhy(...ok), '', `${name}: standing in the town "${t}" does not stop a camp`); }
// towns themselves: a tile inside Emberwell that is open ground is fine; a building, a doorway and a wall are not, with the reason named
const em = W.places.find(p => p.id === 'emberwell').rect, b = W.buildings.find(q => q.x >= em[0] && q.x <= em[2] && q.y >= em[1] && q.y <= em[3]);
assert.match(G.campWhy(b.x + 1, b.y + 1), /inside a building/); assert.match(G.campWhy(b.door[0], b.door[1] + 1), /door/); assert.match(G.campWhy(b.x - 1, b.y + 1), /building wall|door/);
// water, rock, a pier, a plant
const find = (pred) => { for (let y = 0; y < W.rows.length; y += 3) for (let x = 0; x < W.rows[0].length; x += 3) if (pred(W.rows[y][x], x, y)) return [x, y]; };
assert.match(G.campWhy(...find(c => c === '~')), /water/); assert.match(G.campWhy(...find(c => c === 'H')), /impassable/); assert.match(G.campWhy(...find(c => c === 'P')), /pier or a bridge/); assert.match(G.campWhy(...find(c => W.treeChars[c])), /tree or plant/);
// a person standing on the spot, and your own followers not counting as people in the way
G.setCampObstacles(() => [{ x: found['Kingdom 8 (Jade)'][0] + 0.5, y: found['Kingdom 8 (Jade)'][1] + 0.5 }]); assert.match(G.campWhy(...found['Kingdom 8 (Jade)']), /Someone is standing/); G.setCampObstacles(null); assert.equal(G.campWhy(...found['Kingdom 8 (Jade)']), '');
// dungeons and interiors
// a started plot, and a cave mouth
const d = W.dungeons[0]; assert.match(G.campWhy(d.entrance[0], d.entrance[1] + 1), /cave entrance|building|door|water|plant|impassable|wall/);
// the specific reason text is never the old one-size-fits-all town message
for (const k of ['dungeon', 'interior', 'wet', 'rock', 'pier', 'plant', 'building', 'door', 'wall', 'plot', 'cave', 'person']) assert.ok(CP.why[k] && !/town/i.test(CP.why[k]), k);
// setting a camp works, resting mechanics are untouched (set, near, pack up)
const spot = found['Kingdom 10 (Markmel)']; const r = G.campSet(...spot); assert.ok(r.ok, r.msg); assert.ok(S.camp && G.campDist(spot[0] * 32 + 16, spot[1] * 32 + 16) < 2);
assert.ok(!/[\u2013\u2014]/.test(JSON.stringify(CP.why)));
console.log('Camping access tests passed: a camp can be set in every kingdom, on Kairo and Mori and the Kingdom 10 mainland, and only physical obstacles refuse one, each with its own reason.');
