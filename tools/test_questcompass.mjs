// v0.25.3.1 Quest Compass: the AddOn switch, marker colours, objective resolution, and the town map pins.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as G from '../js/state.js';
import { objectives, TYPES, PLAYER_COLOR, WAYPOINT_COLOR, audit } from '../js/quest-compass.js';
const rd = f => JSON.parse(fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8'));
G.setData(Object.fromEntries(fs.readdirSync(new URL('../data/', import.meta.url)).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5)).map(f => [f === 'businesses' ? 'biz' : f, rd('data/' + f + '.json')])));
globalThis.localStorage = { setItem() {}, getItem() { return null; } };
G.setState(G.newState('T', 'H', { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] }));
const D = G.D, S = G.S;
// the AddOn: on by default, switchable, old saves get it on
assert.equal(G.compassOn(), true); assert.ok(D.addons.addons.find(a => a.id === 'quest-compass' && a.defaultEnabled && a.implemented));
G.preferAddon('quest-compass', false); assert.equal(G.compassOn(), false); G.preferAddon('quest-compass', true); assert.equal(G.compassOn(), true);
delete S.addons.preferences['quest-compass']; assert.equal(G.getAddonStatus('quest-compass').eligible, false, 'a missing preference is off until normalised, load fills it');
S.addons.preferences['quest-compass'] = true;
// marker colours are fixed
assert.equal(TYPES.quest.color, '#bf8a12'); assert.equal(TYPES.rescue.color, '#780e24'); assert.equal(TYPES.bounty.color, '#142d52'); assert.equal(TYPES.companion.color, '#142d52'); assert.equal(PLAYER_COLOR, '#008cff'); assert.equal(WAYPOINT_COLOR, '#16766d');
assert.notEqual(TYPES.quest.glyph, TYPES.rescue.glyph); assert.notEqual(TYPES.rescue.glyph, TYPES.bounty.glyph);
// objectives: an accepted quest and a rescue each get a named, exact pin; done ones drop off
S.quests.mark_remembers = { step: 1, done: false }; S.rescues.millers_apprentice = { state: 'active', kills: 0 };
let rows = objectives(D, S, G.questAvailable); const q = rows.find(r => r.id === 'quest:mark_remembers'), r = rows.find(r => r.id === 'rescue:millers_apprentice');
assert.ok(q.points[0].label && r.points[0].label, 'pins are named'); assert.equal(r.points[0].label, 'Roadside Bandit Camp');
S.quests.mark_remembers.done = true; S.rescues.millers_apprentice.state = 'done'; rows = objectives(D, S, G.questAvailable); assert.ok(!rows.some(x => x.id === 'quest:mark_remembers' || x.id === 'rescue:millers_apprentice'));
// locked or unaccepted content never appears as an active pin, and the static audit has no errors
assert.ok(!rows.some(x => x.type === 'quest')); assert.equal(audit(D).filter(i => i.severity === 'error').length, 0);
console.log('questcompass ok');
