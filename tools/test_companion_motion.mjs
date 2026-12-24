// v0.40.9: companions face the way they walk (not the way you steer), and sea creatures steer smoothly and only chase you on the water.
// Source-level guards; the behaviour itself was checked by recording dog motion in a browser (baseline 30% of moving frames faced backwards, fixed 0%).
import assert from 'node:assert/strict';
import fs from 'node:fs';
const src = fs.readFileSync(new URL('../js/world.js', import.meta.url), 'utf8');
assert.match(src, /horseFace\(sp, moving, byInput = false\)/, 'horseFace takes input facing only when asked');
assert.match(src, /if \(byInput && sp\.visible && this\.moving\)/, 'player input only flips the ridden horse');
const calls = [...src.matchAll(/this\.horseFace\(([^)]*)\)/g)].map(m => m[1]);
assert.equal(calls.filter(c => /,\s*true$/.test(c)).length, 1, 'exactly one caller (the ridden horse) faces by input: ' + calls.join(' | '));
assert.match(src, /sl\.mvx = \(sl\.mvx \|\| 0\)/, 'sea creatures ease their heading');
assert.match(src, /Math\.abs\(sl\.mvx\) > 0\.12\) sl\.s\.setFlipX/, 'flip has a dead zone');
assert.match(src, /\(mode === 'dive' \|\| this\.freeWater\(S\.pos\.x, S\.pos\.y\)\)\) \{ vx = \(S\.pos\.x - sl\.x\)/, 'they chase only when you are on the water');
console.log('Companion motion guards passed.');
