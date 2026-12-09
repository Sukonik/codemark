// v0.25.3.5: the Wayfinder's Compass item (every bag has one) and the ribbon markup both pages need.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as G from '../js/state.js';
const rd = f => JSON.parse(fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8'));
G.setData(Object.fromEntries(fs.readdirSync(new URL('../data/', import.meta.url)).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5)).map(f => [f === 'businesses' ? 'biz' : f, rd('data/' + f + '.json')])));
globalThis.localStorage = { setItem() {}, getItem() { return null; }, removeItem() {} };
const crest = { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] };
G.setState(G.newState('T', 'H', crest));
assert.equal(G.S.inv.compass, 1, 'new bags carry the compass');
const it = G.item('compass'); assert.ok(it && it.quest && it.opens === 'questCompass' && it.cat === 'tool', 'compass is a quest item that opens the Quest Compass');
assert.equal(G.item('compass').quest, true, 'quest items are not for sale');
// an old save without it gets one on load and keeps everything else
const old = JSON.parse(JSON.stringify(G.S)); delete old.inv.compass; old.rev = 12; old.inv.logs = 7;
const m = G.migrate(old); assert.equal(m.inv.compass, 1, 'old saves are given the compass'); assert.equal(m.inv.logs, 7, 'other items untouched');
const again = G.migrate(JSON.parse(JSON.stringify(m))); assert.equal(again.inv.compass, 1, 'a second load does not add another');
// both pages carry the ribbon
for (const f of ['index.html', 'm/index.html']) { const h = fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8'); assert.ok(h.includes('id="compassRibbon"'), f + ' has the ribbon'); assert.ok(h.includes('id="btnQuestCompass"'), f + ' has the button'); }
// v0.25.3.6: display modes
assert.equal(G.S.compass.mode, 'classic', 'Classic RPG is the default style');
const noMode = JSON.parse(JSON.stringify(G.S)); delete noMode.compass.mode; noMode.compass.guide = { kind: 'waypoint', point: { x: 5, y: 5 } };
const nm = G.migrate(noMode); assert.equal(nm.compass.mode, 'classic', 'a save from before styles gets Classic'); assert.equal(nm.compass.guide.kind, 'waypoint', 'tracking survives');
for (const f of ['index.html', 'm/index.html']) { const h = fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8'); assert.ok(h.includes('cr-detail'), f + ' has the detail line'); }
console.log('compass item ok');
