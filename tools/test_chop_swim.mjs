// v0.44.7 Chop button (T), Swim button, tighter Act swim, key hints on the side buttons.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as G from '../js/state.js';
const rd = f => JSON.parse(fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8'));
G.setData(Object.fromEntries(fs.readdirSync(new URL('../data/', import.meta.url)).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5)).map(f => [f === 'businesses' ? 'biz' : f, rd('data/' + f + '.json')])));
globalThis.localStorage = { setItem() {}, getItem() { return null; } };
const fresh = () => { G.setState(G.newState('T', 'H', { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] })); G.S.followers.cap = 6; return G.S; };
const D = G.D;
const rt = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8'); const w = rt('js/world.js'), ui = rt('js/ui.js'), css = rt('css/style.css');
assert.equal(D.controls.defaults.keys.chop, 'KeyT'); assert.ok(D.controls.actions.some(a => a.id === 'chop')); const S = fresh(); assert.equal(S.controls.keys.chop, 'KeyT'); assert.equal(S.prefs.chopButton, true);
const C = await import('../js/controls.js'); assert.equal(C.resolve('KeyT').id, 'chop'); assert.ok(C.setKey('chop', 'KeyY').ok && C.resolve('KeyY').id === 'chop' && !C.resolve('KeyT'), 'rebindable'); C.setKey('chop', 'KeyT'); assert.ok(C.hintText().includes('Chop: T'));
const keys = Object.values(S.controls.keys).filter(Boolean); assert.equal(new Set(keys).size, keys.length, 'no key does two jobs');
const old = JSON.parse(JSON.stringify(S)); delete old.controls.keys.chop; delete old.prefs.chopButton; G.setState(old); assert.equal(G.S.controls.keys.chop, 'KeyT'); assert.equal(G.S.prefs.chopButton, true);
for (const f of ['index.html', 'm/index.html']) { const h = rt(f); assert.ok(/<button id="btnChop" class="chopbtn huntbtn castbtn"[^>]*hidden/.test(h), f + ' chop button'); assert.ok(/<button id="btnSwim" class="icon-btn"[^>]*hidden/.test(h), f + ' swim button'); assert.ok(h.indexOf('id="btnBoat"') < h.indexOf('id="btnSwim"') && h.indexOf('id="btnHunt"') < h.indexOf('id="btnChop"'), 'order'); }
// Act: swim comes after trees, doors and people, and only with water next to you; the button reaches further
const tgt = w.slice(w.indexOf('best = { kind: \'swim\''), w.indexOf('best = { kind: \'swim\'') + 20); assert.ok(/shoreLaunch\(1\.45\)/.test(w), 'swim by Act needs the water beside you'); assert.ok(w.indexOf("kind: 'res', ref: r") < w.indexOf("kind: 'swim', label: 'Swim'"), 'trees win over swim');
assert.ok(/shoreLaunch\(maxD = 2\.3\)/.test(w), 'the button keeps the wider reach'); assert.ok(/swimButton\(\)/.test(w) && /chopTarget\(/.test(w) && /onChop/.test(w) && /onSwim/.test(w));
assert.ok(/data-pref="chopButton"/.test(ui) && /showSwimButton/.test(ui) && /dataset\.key/.test(ui), 'setting, swim button and key hints'); for (const k of ['.chopbtn', '#btnSwim', '.huntbtn::before']) assert.ok(css.includes(k), k);
assert.ok(!/\u2014/.test(JSON.stringify(D.controls)));
console.log('Chop and Swim tests passed: T key, buttons, trees beat swim, swim only beside water.');
