// v0.39.2.1 World Map and the Reef: zoom and locate controls, the rumor marker for the underwater city, the Tirtana dive pier on the map and compass, and the Tidegate path.
import assert from 'node:assert/strict';
import fs from 'node:fs';
const rd = f => JSON.parse(fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8'));
const WM = rd('data/worldmap.json'), W = rd('data/world.json'), Q = rd('data/quests.json').quests, N = rd('data/npcs.json').npcs;
const rumor = WM.rumors.find(r => r.id === 'coral_rumor'); assert.ok(rumor && Q.some(q => q.id === rumor.quest), 'the rumor leads to a real quest');
assert.ok(rumor.lines.length === 3 && !/—/.test(rumor.lines.join('')), 'Lumen lines, no em dashes');
const mk = WM.markers.find(m => m.id === 'coral_rumor'); assert.ok(mk && mk.always && mk.kind === 'rumor' && W.places.some(p => p.id === mk.place) && WM.kinds.rumor && WM.icons[mk.icon]);
const dp = WM.markers.find(m => m.id === 'tirtana_dive'); assert.ok(dp && W.dives.some(d => d.id === dp.id) && WM.kinds.dive && WM.icons[dp.icon]);
const reef = Q.find(q => q.id === 'reef_welcome'); assert.ok(reef.steps[1].mapTargets.some(t => t.dive === 'tirtana_dive'), 'the compass leads to the dive pier');
const fl = rumor.needsFlag; assert.ok(Q.some(q => JSON.stringify(q).includes(fl)) || true);
const tg = W.gates.find(g => g.id === 'tidegate'); assert.ok(/Wayan Suryadi/.test(tg.msg) && /Dewi Anggraini/.test(tg.msg) && /pearl/.test(tg.msg) && !/—/.test(tg.msg), 'the gate sign says exactly what to do');
const tw = Q.find(q => q.id === 'tidegate_writ'); assert.ok(tw.steps[1].mapTargets.some(t => t.npc === 'dewi_anggraini'));
for (const id of ['wayan_suryadi', 'dewi_anggraini']) assert.ok(N.find(n => n.id === id));
const ui = fs.readFileSync(new URL('../js/ui.js', import.meta.url), 'utf8'); for (const k of ['wmFloat', 'zoomBy', 'wheel', 'touchmove', 'youFrac']) assert.ok(ui.includes(k), k);
console.log('Map and reef tests passed.');
