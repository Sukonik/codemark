// v0.36.21 Calm Motion: reduced motion switches off shakes and flashes.
import assert from 'node:assert/strict';
const { calm, calmCamera } = await import('../js/calm.js');
const cam = () => { const c = { n: 0 }; c.shake = () => { c.n++; return c; }; c.flash = () => { c.n++; return c; }; return c; };
globalThis.matchMedia = q => ({ matches: false });
assert.equal(calm(), false); let c = calmCamera(cam()); c.shake(); c.flash(); assert.equal(c.n, 2, 'normal motion keeps shakes and flashes');
globalThis.matchMedia = q => ({ matches: /reduce/.test(q) });
assert.equal(calm(), true); c = calmCamera(cam()); c.shake(); c.flash(); assert.equal(c.n, 0, 'reduced motion mutes them');
globalThis.matchMedia = () => ({ matches: false }); globalThis.location = { search: '?desktop&calm' }; assert.equal(calm(), true, '?calm turns it on');
globalThis.location = { search: '' }; globalThis.localStorage = { getItem: k => k === 'cmk-calm' ? '1' : null }; assert.equal(calm(), true, 'localStorage turns it on');
assert.equal(calmCamera(null), null);
console.log('Calm Motion tests passed.');
