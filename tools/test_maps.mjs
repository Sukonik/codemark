// v0.21.9 town maps: data, SVG, key, visited buildings and the G key binding.
import fs from 'node:fs'; import assert from 'node:assert/strict';
const rd = f => JSON.parse(fs.readFileSync(new URL('../data/' + f, import.meta.url)));
const maps = rd('maps.json'), world = rd('world.json'), ctl = rd('controls.json');
const places = new Map(world.places.map(p => [p.id, p]));
for (const id of maps.towns) assert.ok(places.has(id), 'map town is a place: ' + id);
assert.equal(ctl.defaults.keys.map, 'KeyG'); assert.ok(ctl.actions.some(a => a.id === 'map'));
assert.ok(!ctl.reserved.includes('KeyG'));
const kinds = new Set(world.buildings.map(b => b.kind));
for (const k of kinds) assert.ok(maps.kinds.some(m => [].concat(m.match.kind).includes(k)), 'a map colour for kind ' + k);
const cols = maps.kinds.map(k => k.color); assert.equal(new Set(cols).size, cols.length, 'each kind has its own colour');
for (const id of maps.towns) { const [x0, y0, x1, y1] = places.get(id).rect; const n = world.buildings.filter(b => b.x >= x0 && b.x <= x1 && b.y >= y0 && b.y <= y1).length; console.log(id, n, 'buildings'); }
const saltby = places.get('saltby').rect; assert.ok(world.buildings.some(b => b.id === 'saltby_boathouse' && b.x >= saltby[0] && b.x <= saltby[2]));
// every key in the controls list is unique (G must not collide)
const keys = Object.values(ctl.defaults.keys); assert.equal(new Set(keys).size, keys.length, 'default keys are unique');
console.log('maps data ok');
