// v0.26.1: killing a rescue captor must count (a trailing // comment once swallowed the rescueKill call on the same line).
import assert from 'node:assert/strict';
import fs from 'node:fs';
const w = fs.readFileSync(new URL('../js/world.js', import.meta.url), 'utf8').split('\n');
const i = w.findIndex(l => /^\s*if \(sl\.sp\?\.rescue\) \{ G\.rescueKill\(sl\.sp\.rescue\)/.test(l)); assert.ok(i > 0, 'rescueKill runs on its own line when a captor dies');
assert.ok(!w.some(l => /\/\/[^'"`]*if \(sl\.sp\?\.rescue\)/.test(l)), 'no comment hides the captor kill count');
console.log('rescuekill: 2 checks passed');
