// v0.24.7: every desert creature that points at hand-drawn art has a drawer for it.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { ART, hasArt } from '../js/desertart.js';
const S = JSON.parse(fs.readFileSync(new URL('../data/sprites.json', import.meta.url), 'utf8'));
let n = 0;
for (const table of [S.animals, S.mobs]) for (const [id, e] of Object.entries(table)) if (e.art) { n++; assert.equal(e.art, id, id + ' draws itself'); assert.ok(hasArt(e.art), 'a drawer for ' + id); assert.ok(e.size > 0 && e.px === 96); }
assert.equal(n, 58, 'twelve horses, thirteen cats, eight hunted animals, twenty-four mobs (the Lantern Frog, v0.46.20; the three Crownlands frogs, v0.46.34)');
assert.ok(Object.keys(ART).length >= 45);
console.log('desert art ok');
