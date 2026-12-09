// v0.25.3.2 Quest Compass navigation: saved tracking and waypoint, walkable routes, arrival text.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as G from '../js/state.js';
import { SOLID } from '../js/textures.js';
import { findRoute, routeAim, bearing, ARRIVE, objectives } from '../js/quest-compass.js';
const rd = f => JSON.parse(fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8'));
G.setData(Object.fromEntries(fs.readdirSync(new URL('../data/', import.meta.url)).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5)).map(f => [f === 'businesses' ? 'biz' : f, rd('data/' + f + '.json')])));
let store = {}; globalThis.localStorage = { setItem(k, v) { store[k] = v; }, getItem(k) { return store[k] ?? null; }, removeItem(k) { delete store[k]; } };
G.setState(G.newState('T', 'H', { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] }));
const D = G.D, S = G.S;
// state: a new save has the compass block; an old save without it gets it filled in
assert.deepEqual(S.compass, { guide: null, waypoint: null, show: true, mode: 'classic' });
// tracking an objective survives a save packet round trip, and a different save does not inherit it
S.quests.mark_remembers = { step: 1, done: false }; S.compass.guide = { kind: 'objective', id: 'quest:mark_remembers', label: 'Shrine of the First Mark', x: 58, y: 19 }; S.compass.waypoint = { x: 20, y: 30, label: 'Personal waypoint' };
const copy = JSON.parse(JSON.stringify(S)); assert.deepEqual(copy.compass, S.compass);
G.setState(G.newState('U', 'H', { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] })); assert.equal(G.S.compass.guide, null); assert.equal(G.S.compass.waypoint, null);
G.setState(copy); assert.equal(G.compassTarget().label, 'Shrine of the First Mark');
// the target follows the quest: finished means no target and nothing to steer by
G.S.quests.mark_remembers.done = true; assert.equal(G.compassTarget(), null);
// a waypoint is its own target
G.S.compass.guide = { kind: 'waypoint', point: { x: 20, y: 30, label: 'Personal waypoint' } }; assert.equal(G.compassTarget().type, 'waypoint');
// routes: real terrain from world.json, a wall must be walked around, a sealed pocket has no route
const W = D.world, rows = W.rows, blocked = new Set(); for (const b of W.buildings) for (let j = b.y; j < b.y + b.h; j++) for (let i = b.x; i < b.x + b.w; i++) blocked.add(i + ',' + j);
const open = (x, y) => !!rows[y] && !!rows[y][x] && !SOLID.has(rows[y][x]) && !blocked.has(x + ',' + y) && rows[y][x] !== '~';
const em = D.world.places.find(p => p.id === 'emberwell'); assert.ok(em);
const flat = (a, b) => { const r = (x, y) => (x >= a[0] && x <= b[0] && y >= a[1] && y <= b[1]) ? true : false; return r; };
const g = (a, b, wall) => (x, y) => x >= a[0] && x <= b[0] && y >= a[1] && y <= b[1] && !wall(x, y);
const wall = (x, y) => x === 5 && y < 9;                        // a wall from the top with a gap at the bottom
const toy = g([0, 0], [10, 10], wall); const rt = findRoute(toy, { x: 2, y: 2 }, { x: 8, y: 2 }); assert.ok(rt.ok && rt.tiles > 6, 'walks around the wall (' + rt.tiles + ' tiles)'); assert.ok(rt.steps.every(s => toy(s.x, s.y)), 'every step is walkable');
assert.ok(!findRoute(g([0, 0], [10, 10], x => x === 5), { x: 2, y: 2 }, { x: 8, y: 2 }, {}).ok, 'a sealed wall has no route'); assert.ok(findRoute(toy, { x: 2, y: 2 }, { x: 3, y: 3 }).tiles === 0, 'next to the goal is already there');
const real = findRoute(open, { x: 12, y: 19 }, { x: 58, y: 19 }, { minY: 0, maxY: rows.length, maxX: W.width }); assert.ok(real.ok, 'Emberwell to the First Mark shrine by land'); assert.ok(real.steps.every(s => open(s.x, s.y)));
const aim = routeAim(real, { x: 12 * 32 + 16, y: 19 * 32 + 16 }); assert.ok(aim.left > 20 && aim.point);
assert.equal(bearing({ x: 16, y: 16 }, { x: 10, y: 0 }).direction, 'E');
for (const k of ['quest', 'rescue', 'bounty', 'companion', 'waypoint', 'available']) assert.ok(ARRIVE[k] && !/[–—]/.test(ARRIVE[k]), k);
console.log('compassnav ok');
