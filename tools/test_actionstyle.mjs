// v0.26.4 action button style: default, hand or sword (melee).
import assert from 'node:assert/strict';
import fs from 'node:fs';
const rd = f => JSON.parse(fs.readFileSync(new URL('../data/' + f + '.json', import.meta.url), 'utf8'));
const src = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const G = await import('../js/state.js');
G.setData(Object.fromEntries(fs.readdirSync(new URL('../data/', import.meta.url)).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5)).map(f => [f === 'businesses' ? 'biz' : f, rd(f)])));
globalThis.localStorage = { setItem() {}, getItem() { return null; } };
const crest = { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] };
const st = G.newState('T', 'H', crest); assert.equal(st.prefs.actionStyle, 'default');
G.setState(st); assert.ok(G.setActionStyle('sword') && G.S.prefs.actionStyle === 'sword'); assert.ok(G.setActionStyle('hand')); assert.ok(!G.setActionStyle('nope') && G.S.prefs.actionStyle === 'hand');
const old = JSON.parse(JSON.stringify(st)); delete old.prefs.actionStyle; assert.equal(G.migrate(old).prefs.actionStyle, 'default', 'old saves keep the default look');
assert.ok(src('js/world.js').includes("actionStyle === 'sword'") && src('js/ui.js').includes('data-actstyle'));
for (const f of ['index.html', 'm/index.html']) assert.ok(/id="btnAction"[^>]*>[\s\S]{0,200}class="lbl"/.test(src(f)), f + ' has a label span');
console.log('actionstyle: all checks passed');
