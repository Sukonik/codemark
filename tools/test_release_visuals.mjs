// Validate the current game release's visual journal without rewriting history.
import assert from 'node:assert/strict';
import {readFileSync, statSync} from 'node:fs';
import {VERSION} from '../js/version.js';

const root = new URL('../', import.meta.url);
const catalog = JSON.parse(readFileSync(new URL('versions/versions.json', root), 'utf8'));
const current = catalog.versions[0];
assert.equal(current.version, VERSION, 'Current release must be first in versions/versions.json');
const shots = current.screenshots;
assert.ok(Array.isArray(shots) && shots.length >= 2, 'Current release requires desktop and phone screenshots');
assert.equal(new Set(shots).size, shots.length, 'Duplicate screenshot names');
assert.ok(shots.some(s => /phone|mobile/i.test(s)), 'Include a phone or mobile screenshot');
assert.ok(shots.some(s => !/phone|mobile/i.test(s)), 'Include a desktop screenshot');
for (const name of shots) {
  assert.match(name, /^[a-zA-Z0-9][a-zA-Z0-9_.-]*\.(jpg|jpeg|png|webp)$/i, 'Screenshot must be a local image filename');
  const file = new URL(`docs/screenshots/${VERSION}/${name}`, root);
  assert.ok(statSync(file).isFile(), `Missing screenshot: ${name}`);
  const bytes = readFileSync(file);
  const isJPEG = bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255;
  const isPNG = bytes.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10]));
  const isWebP = bytes.toString('ascii',0,4) === 'RIFF' && bytes.toString('ascii',8,12) === 'WEBP';
  assert.ok(bytes.length > 1024 && (/\.jpe?g$/i.test(name) ? isJPEG : /\.png$/i.test(name) ? isPNG : isWebP), `Invalid or placeholder screenshot: ${name}`);
}
console.log(`Release visuals: ${VERSION}, ${shots.length} images, desktop and phone coverage verified.`);
