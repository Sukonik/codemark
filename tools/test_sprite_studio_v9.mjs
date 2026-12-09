import assert from 'node:assert/strict';
import { OPTIONS, normalizeRecipe } from '../sprite-studio/versions/v9/engine.js';
import * as V6 from '../sprite-studio/versions/v6/engine.js';
import { parseOutfit, cleanCostume, makeCostume, COSTUMES } from '../sprite-studio/versions/v9/costumes.js';
// v6 stays exactly as it was; v9 only adds outfits
assert.ok(!V6.OPTIONS.outfit.includes('custom'));
for (const o of V6.OPTIONS.outfit) assert.ok(OPTIONS.outfit.includes(o), 'v9 keeps ' + o);
for (const o of ['battle', 'vestal', 'warden', 'aether', 'custom']) assert.ok(OPTIONS.outfit.includes(o), o);
for (const o of ['estoc', 'wand']) assert.ok(OPTIONS.prop.includes(o), o);
// each named costume has the hooks the drawer calls, and a custom spec survives normalizing
for (const k of ['battle', 'vestal', 'warden', 'aether']) assert.ok(typeof COSTUMES[k].torso === 'function' && typeof COSTUMES[k].arm === 'function', k);
const d = parseOutfit('short strapless red and white corset, detached white sleeves with gold bands, black shorts under an open-front frilly white overskirt, tall brown boots, red hair ribbon');
assert.equal(d.top, 'corset'); assert.equal(d.shoulders, 'bare'); assert.equal(d.sleeves, 'detached'); assert.equal(d.skirt, 'overskirt'); assert.equal(d.boots, 'tall'); assert.ok(d.extras.includes('ribbon'));
assert.equal(d.col.top, '#b8282a'); assert.equal(d.col.trim, '#e0b43c');
assert.equal(parseOutfit('a large dark green cloak over a light white tunic, one shoulder bare').shoulders, 'one');
assert.equal(parseOutfit('thigh-high white stockings and a choker').legs, 'thighhigh');
const r = normalizeRecipe({ category: 'npc', gender: 'female', outfit: 'custom', costume: { top: 'bogus', col: { top: 'nope' }, extras: ['ribbon', 'evil'] } });
assert.equal(r.outfit, 'custom'); assert.equal(r.costume.top, 'tunic'); assert.deepEqual(r.costume.extras, ['ribbon']); assert.match(r.costume.col.top, /^#[0-9a-f]{6}$/i);
assert.equal(normalizeRecipe({ category: 'npc', outfit: 'tunic', costume: { top: 'corset' } }).costume, undefined);
for (const f of ['back', 'leg', 'skirt', 'torso', 'belt', 'arm', 'neck', 'head']) assert.equal(typeof makeCostume(cleanCostume(d))[f], 'function', f);
console.log('v9 custom outfits passed');
