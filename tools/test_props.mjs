// v0.47.12 set dressing and the Rune Guild names: props and floors are valid, never on signs or buildings; the three renames are in; ids did not change.
import assert from 'node:assert/strict';
import fs from 'node:fs';
const rd = f => JSON.parse(fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8'));
const PR = rd('data/props.json'), W = rd('data/world.json'), P = rd('data/platinum.json'), N = rd('data/npcs.json').npcs, F = rd('data/followers.json').followers;
const src = fs.readFileSync(new URL('../js/props.js', import.meta.url), 'utf8');
const kinds = [...src.matchAll(/^  (\w+): \[\d+, \d+,/gm)].map(m => m[1]); assert.ok(kinds.length >= 24, 'prop kinds drawn in code');
const floors = ['planks', 'carpet', 'cobble', 'sand', 'straw', 'slate'];
const signs = new Set(P.signs.map(s => s.x + ',' + s.y)), foot = new Set(); for (const b of W.buildings) for (let y = b.y; y <= b.y + b.h; y++) for (let x = b.x; x < b.x + b.w; x++) foot.add(x + ',' + y);
for (const p of PR.props) { assert.ok(kinds.includes(p.k), 'known kind ' + p.k); assert.ok(!signs.has(p.x + ',' + p.y) && !foot.has(p.x + ',' + p.y), `${p.k} ${p.x},${p.y} is clear of signs and buildings`); assert.ok(p.x >= 0 && p.y >= 0 && p.y < W.rows.length && p.x < W.rows[0].length); }
for (const f of PR.floors) { assert.ok(floors.includes(f.kind), 'known floor ' + f.kind); assert.ok(f.rect[0] <= f.rect[2] && f.rect[1] <= f.rect[3]); }
assert.ok(PR.props.filter(p => p.area === 'goldstone_keep').length >= 60, 'the keep is dressed');
// the keep's dungeon is still fully reachable (props are not solid unless they say so)
assert.ok(PR.props.every(p => !p.solid), 'no prop blocks the keep');
// renames: display names changed, ids did not
const nm = id => N.find(n => n.id === id).name;
assert.equal(nm('mara_ironpetal'), 'Mara Irontown'); assert.equal(nm('rai_bluewell'), 'Raina Bluesea'); assert.equal(nm('sia_ambergale'), 'Siara Amberglow');
for (const id of ['mara_ironpetal', 'rai_bluewell', 'sia_ambergale', 'yu_ashmark']) assert.ok(F.find(f => f.id === id), id + ' is still a follower');
const all = fs.readdirSync(new URL('../data/', import.meta.url)).filter(f => f.endsWith('.json')).map(f => fs.readFileSync(new URL('../data/' + f, import.meta.url), 'utf8')).join('\n');
assert.ok(!/\bIronpetal\b|\bBluewell\b|\bAmbergale\b/.test(all), 'no old surnames left in data (flag names keep their old spelling)'); assert.ok(!/\bRai\b|\bSia\b/.test(all), 'no short old first names left in data');
const chars = fs.readFileSync(new URL('../docs/lore/characters.json', import.meta.url), 'utf8'); assert.ok(/Raina Bluesea/.test(chars) && !new RegExp('Blue' + 'well').test(chars));
console.log(`Props tests passed: ${PR.props.length} props, ${PR.floors.length} floors, ${kinds.length} kinds, three renames.`);
