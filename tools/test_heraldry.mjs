// v0.28 Found Your House 2.0, slice 1: the unified heraldry library, old crests unchanged, the starting character.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as G from '../js/state.js';
const rd = f => JSON.parse(fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8'));
G.setData(Object.fromEntries(fs.readdirSync(new URL('../data/', import.meta.url)).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5)).map(f => [f === 'businesses' ? 'biz' : f, rd('data/' + f + '.json')])));
globalThis.localStorage = { setItem() {}, getItem() { return null; } };
G.setState(G.newState('T', 'H', { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] }));
const D = G.D, W = D.world, S = G.S;
// map: the lane is water from the inlet down to the Gate Pier, and both launches are water tiles
import { crestSVG, ICONS, SHAPES, FIELDS } from '../js/crest.js';
const C = D.crest;
assert.ok(C.shapes.length >= 12 && C.divisions.length >= 17 && C.tinctures.length >= 28 && C.charges.length === 80, 'library sizes (80 symbols since v0.30.1)');
// every original option and id survives, in its old place
assert.deepEqual(C.shapes.slice(0, 4), ['heater', 'round', 'kite', 'banner']);
assert.deepEqual(C.divisions.slice(0, 5), ['plain', 'per-pale', 'per-fess', 'per-bend', 'quarterly']);
assert.deepEqual(C.tinctures.slice(0, 7).map(t => t.hex), ['#b3262d', '#2453a6', '#2e7d4a', '#6b3b8f', '#1d1d22', '#d9a933', '#e9e7e1']);
assert.deepEqual(C.charges.slice(0, 8).map(c => c.id), ['hammer', 'star', 'wave', 'tree', 'flame', 'key', 'crown', 'eye']);
for (const id of C.shapes) assert.ok(SHAPES[id], 'shape ' + id);
for (const id of C.divisions) assert.ok(FIELDS[id], 'field ' + id);
for (const c of C.charges) { assert.ok(ICONS[c.id], 'icon ' + c.id); assert.ok(C.categories.includes(c.cat), c.id + ' category'); assert.ok(c.introducedIn && c.tags.length, c.id + ' metadata'); assert.ok(D.archive.charges[c.id], c.id + ' history'); }
assert.equal(new Set(C.tinctures.map(t => t.hex)).size, C.tinctures.length, 'no duplicate colours');
// every combination renders (a sample of all shapes x fields x a few charges), and the old crest looks the same as before
for (const sh of C.shapes) for (const dv of C.divisions) { const svg = crestSVG({ shape: sh, division: dv, c1: '#2453a6', c2: '#d9a933', charge: 'hammer' }); assert.ok(svg.includes('<svg') && svg.includes(SHAPES[sh])); }
const old = crestSVG({ shape: 'heater', division: 'per-pale', c1: '#2453a6', c2: '#d9a933', charge: 'hammer' });
assert.ok(old.includes('<rect x="50" width="50" height="120" fill="#d9a933"/>') && old.includes('color="#f1e3bd"'));
assert.ok(crestSVG({ shape: 'heater', division: 'plain', c1: '#d9a933', c2: '#2453a6', charge: 'star' }).includes('color="#1d1d22"'), 'light fields keep dark ink');
// the starting character
const f = G.newState('H', 'N', { shape: 'oval', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'lion', marks: [] }, '', { gender: 'female', hair: '#6a4a2a' });
assert.equal(f.look.gender, 'female'); assert.equal(f.look.hair, '#6a4a2a'); assert.equal(f.look.skin, '');
assert.equal(G.newState('H', 'N', { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] }).look.gender, 'male');
const r = G.heroRecipeFor(f.look, f.crest, 'N'); assert.equal(r.primary, '#2453a6'); assert.equal(r.name, 'N'); assert.equal(r.prop, 'none');
// one library, no release labels in the player-facing text
assert.ok(!/classic|modern/i.test(fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8').split('id="creator"')[1].split('</section>')[0]));
console.log('heraldry tests passed');

// v0.28.2: emoji hints and exports
{
  const { houseText, houseJSON } = await import('../js/exportkit.js');
  const C = JSON.parse(fs.readFileSync(new URL('../data/crest.json', import.meta.url)));
  for (const c of C.charges) assert.ok(c.emoji, 'emoji hint for ' + c.id);
  const o = { house: 'Saphir', hero: 'Nate', crest: { shape: 'heater', division: 'per-pale', c1: '#2453a6', c2: '#d9a933', charge: 'lion', marks: [] }, look: { gender: 'female', hairstyle: 'bob', headwear: 'none' } };
  assert.match(houseText(C, o), /House Saphir[\s\S]*Symbol: Lion[\s\S]*Tags:/);
  assert.equal(JSON.parse(houseJSON(C, o)).kind, 'codemark-house');
  console.log('exports ok');
}

// v0.28.3: redrawn symbols
{
  const { NEW_ICONS } = await import('../js/crest_icons.js');
  const ids = Object.keys(NEW_ICONS);
  assert.equal(ids.length, 59, 'fifty-nine redrawn symbols (45 in v0.28.3, 14 in v0.30.1)');
  for (const id of ids) { assert.ok(ICONS[id] === NEW_ICONS[id], id + ' uses the redrawn art'); assert.ok(!/NaN|undefined/.test(NEW_ICONS[id]), id + ' has clean numbers'); }
  console.log('redrawn symbols ok');
}

// v0.28.4: sea zones and the Home Menu
{
  const seaz = JSON.parse(fs.readFileSync(new URL('../data/seazones.json', import.meta.url)));
  assert.ok(seaz.zones.length >= 4);
  for (const z of seaz.zones) { assert.ok(z.name && z.blurb && seaz.levels[z.level], 'zone ' + z.id); assert.ok(!/—/.test(z.blurb + z.name), 'no em dashes'); assert.ok(z.rect[0] < z.rect[2] && z.rect[1] < z.rect[3]); }
  const html = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8') + fs.readFileSync(new URL('../m/index.html', import.meta.url), 'utf8');
  assert.ok((html.match(/id="hudSea"/g) || []).length === 2, 'sea chip in both pages');
  assert.ok(!/class="em"/.test(fs.readFileSync(new URL('../js/ui.js', import.meta.url), 'utf8')), 'no emoji badge on symbol buttons');
  console.log('sea zones ok');
}
{
  const z = G.seaZoneAt(300, 560); assert.equal(z.id, 'sz_rift'); assert.equal(z.levelName, 'Deep');
  assert.equal(G.seaZoneAt(10, 10), null);
  assert.equal(G.seaVisit('sz_rift'), true); assert.equal(G.seaVisit('sz_rift'), false); assert.ok(G.S.seaLog.includes('sz_rift'));
  console.log('sea state ok');
}
