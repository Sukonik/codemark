// v0.42.5: adapted mobs are shown by a colour filter on the mob itself. No labels, no floating adaptation text, no per-frame identity loop.
import assert from 'node:assert/strict'; import fs from 'node:fs';
const w = fs.readFileSync(new URL('../js/world.js', import.meta.url), 'utf8');
assert.ok(/sl\.tint = col; sl\.s\.setTint\(col\)/.test(w), 'applyAdapt tints the mob');
assert.ok(!/updateMobIdentity/.test(w), 'no per-frame identity loop');
for (const word of ['weak!', 'dodged', 'calls kin', 'enraged!', 'drains', 'shield back', 'shield broken', 'reflected']) assert.ok(!new RegExp("this\\.float\\([^)]*'" + word + "'").test(w), 'no floating "' + word + '"');
assert.ok(!/adLabels|sl\.label\b/.test(w), 'no labels');
assert.ok(/d > 900\) return;/.test(w), 'far adapted mobs are skipped');
const A = JSON.parse(fs.readFileSync(new URL('../data/items.json', import.meta.url), 'utf8')).adaptations;
const cols = [...Object.values(A.elements).map(e => e.color), ...Object.values(A.mutations).map(m => m.color), ...Object.values(A.unique).filter(u => typeof u === 'object').map(u => u.color)]; assert.ok(cols.every(c => /^#[0-9a-f]{6}$/i.test(c)), 'every element, mutation and unique has a tint colour'); assert.ok(new Set(cols).size >= 8, 'the tints are distinct enough to read');
console.log('Adaptation look tests passed: colour filter only, no floating text, no identity loop.');
