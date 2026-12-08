// v0.23.3: the first encounter with Jon Saphir (rules only; the scene is js/jon.js).
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as G from '../js/state.js';
import { bossStep, bossHurt, newBoss } from '../js/boss.js';
const rd = f => JSON.parse(fs.readFileSync(new URL('../data/' + f + '.json', import.meta.url), 'utf8'));
G.setData(Object.fromEntries(fs.readdirSync(new URL('../data/', import.meta.url)).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5)).map(f => [f === 'businesses' ? 'biz' : f, rd(f)])));
globalThis.localStorage = { setItem() {}, getItem() { return null; } };
G.setState(G.newState('T', 'H', { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] }));
const C = G.jonCfg(), S = G.S;
assert.deepEqual(Object.keys(S.jon).sort(), ['courier', 'destLogged', 'dueAt', 'duels', 'fights', 'friend', 'friendAsked', 'losses', 'nextDay', 'state', 'wins']);
assert.ok(fs.readFileSync(new URL('../js/bossart.js', import.meta.url), 'utf8').includes("'boss_' + ") || fs.readFileSync(new URL('../js/bossart.js', import.meta.url), 'utf8').includes('boss_jon_saphir'));
// the centre is inside the city, on open ground, and the courier is a real person
const W = G.D.world, [cx, cy] = C.center; assert.ok('.,:P'.includes(W.rows[cy][cx]), 'centre is open'); const [x0, y0, x1, y1] = C.cityRect; assert.ok(cx >= x0 && cx <= x1 && cy >= y0 && cy <= y1);
assert.ok(G.D.npcs.npcs.find(n => n.id === C.courier.npc), 'courier exists');
// no em dashes in what Jon says
assert.ok(!JSON.stringify(C).includes('—'), 'no em dashes');
// he fights like the Salt-Knight: a duel with guard, a dash, then an opening
const def = C.def, st = newBoss(def, 0); assert.equal(def.mechanic, 'duel'); assert.ok(def.hp > 0 && def.damage > 0);
const hurtClosed = bossHurt(def, st, 10, 'melee', 0).dmg, open = (st.openUntil = 5000, bossHurt(def, st, 10, 'melee', 100).dmg); assert.ok(open > hurtClosed, 'he only drops his guard after a dash');
// scheduling
const noon = C.schedule.options.find(o => o.id === 'noon'), hour = C.schedule.options.find(o => o.id === 'hour'), never = C.schedule.options.find(o => o.id === 'never');
S.time.day = 3; S.time.min = 9 * 60; assert.equal(G.jonSchedule(hour), true); assert.equal(S.jon.dueAt, G.nowMin() + 60); assert.equal(S.jon.state, 'scheduled');
assert.equal(G.jonSchedule(noon), true); assert.equal(S.jon.dueAt, 3 * 1440 + 720, 'tomorrow noon'); assert.equal(G.jonSchedule(never), false); assert.equal(S.jon.state, 'idle'); assert.equal(S.jon.nextDay, 4);
// a loss costs nothing and opens a rematch a day later; a win pays
const gold = S.gold; assert.equal(G.jonOutcome(false), 0); assert.equal(S.gold, gold); assert.equal(S.jon.state, 'idle'); assert.equal(S.jon.nextDay, S.time.day + 1);
const paid = G.jonOutcome(true); assert.equal(paid, C.gold.first); assert.equal(S.gold, gold + paid); assert.equal(S.jon.state, 'done'); assert.ok(S.flags.jonBeaten);
// friendship either way, once
G.jonFriend(true); assert.ok(S.flags.jonFriend && S.jon.friendAsked); G.jonFriend(false); assert.ok(S.flags.jonRival);
// the next stop is Shademere, kingdom six
assert.ok(C.farewell.join(' ').includes('Shademere') && C.farewell.join(' ').toLowerCase().includes('kingdom six'));
console.log('jon ok');
