// v0.26.4.1 combat button and left-handed layout prefs.
import assert from 'node:assert/strict';
import fs from 'node:fs';
const rd = f => JSON.parse(fs.readFileSync(new URL('../data/' + f + '.json', import.meta.url), 'utf8'));
const src = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const G = await import('../js/state.js');
G.setData(Object.fromEntries(fs.readdirSync(new URL('../data/', import.meta.url)).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5)).map(f => [f === 'businesses' ? 'biz' : f, rd(f)])));
globalThis.localStorage = { setItem() {}, getItem() { return null; } };
const crest = { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] };
const st = G.newState('T', 'H', crest);
assert.equal(st.prefs.combatButton, false); assert.equal(st.prefs.leftHanded, false); assert.ok(!('actionStyle' in st.prefs));
G.setState(st); assert.ok(G.setPref('combatButton', true) && G.S.prefs.combatButton === true); assert.ok(G.setPref('leftHanded', true) && G.S.prefs.leftHanded);
const old = JSON.parse(JSON.stringify(st)); delete old.prefs.combatButton; delete old.prefs.leftHanded; old.prefs.actionStyle = 'sword'; old.rev = 0;
const m = G.migrate(old); assert.equal(m.prefs.combatButton, false); assert.equal(m.prefs.leftHanded, false); assert.equal(m.prefs.combatButton, false, 'an old Sword choice is ignored (nothing reads actionStyle any more)');
for (const f of ['index.html', 'm/index.html']) assert.ok(src(f).includes('id="btnCombat"'), f + ' has the combat button');
assert.ok(src('js/ui.js').includes('data-pref="combatButton"') && src('js/ui.js').includes('data-pref="leftHanded"') && src('js/ui.js').includes('data-qtx'));
console.log('combat button ok');
