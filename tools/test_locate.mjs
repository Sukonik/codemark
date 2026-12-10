// v0.26.2 Compass, Locate, Navigation Expanded: prefs, the 7 key, old saves, and the UI hooks.
import assert from 'node:assert/strict';
import fs from 'node:fs';
const rd = f => JSON.parse(fs.readFileSync(new URL('../data/' + f + '.json', import.meta.url), 'utf8'));
const src = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const G = await import('../js/state.js');
G.setData(Object.fromEntries(fs.readdirSync(new URL('../data/', import.meta.url)).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5)).map(f => [f === 'businesses' ? 'biz' : f, rd(f)])));
globalThis.localStorage = { setItem() {}, getItem() { return null; } };
const crest = { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] };
const st = G.newState('T', 'H', crest);
// defaults: pin button, talk offer and list are off; the accept prompt is on
assert.deepEqual([st.prefs.locateButton, st.prefs.locateDialog, st.prefs.locatePrompt, st.prefs.questList], [false, false, true, false]);
// old saves get all four
const old = JSON.parse(JSON.stringify(st)); for (const k of ['locateButton', 'locateDialog', 'locatePrompt', 'questList']) delete old.prefs[k];
G.setState(G.migrate(old)); assert.equal(G.S.prefs.locatePrompt, true, 'old saves get the prompt on'); assert.equal(G.S.prefs.questList, false);
assert.equal(G.setPref('questList', true), true); assert.equal(G.S.prefs.questList, true);
// hotkey 7
const C = rd('controls'); assert.equal(C.defaults.keys.locate, 'Digit7'); assert.ok(C.actions.some(a => a.id === 'locate'));
G.setState(G.newState('T', 'H', crest)); assert.equal(G.S.controls.keys.locate, 'Digit7');
const o2 = JSON.parse(JSON.stringify(G.S)); delete o2.controls.keys.locate; const m = G.migrate(o2); assert.equal(m.controls.keys.locate, 'Digit7', 'old saves get 7 when it is free');
// UI hooks
const ui = src('js/ui.js'), w = src('js/world.js');
for (const h of ["id === 'locate'", 'export function locate(', 'export function locateBest(', 'export function offerLocate(', 'data-pref="locateButton"', 'data-pref="locatePrompt"', 'data-pref="locateDialog"', 'data-pref="questList"', 'data-locate=']) assert.ok(ui.includes(h), h);
assert.ok((w.match(/offerLocate\(/g) || []).length >= 6, 'offers wired into the quest and rescue talks');
for (const f of ['index.html', 'm/index.html']) assert.ok(src(f).includes('id="btnLocate"'), f + ' has the pin button');
console.log('locate: all checks passed');
