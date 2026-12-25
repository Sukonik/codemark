// v0.44.2 Camp upgrades: furniture, the camp chest, springside, camp life and the night watch.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as G from '../js/state.js';
const rd = f => JSON.parse(fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8'));
G.setData(Object.fromEntries(fs.readdirSync(new URL('../data/', import.meta.url)).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5)).map(f => [f === 'businesses' ? 'biz' : f, rd('data/' + f + '.json')])));
globalThis.localStorage = { setItem() {}, getItem() { return null; } };
const fresh = () => { G.setState(G.newState('T', 'H', { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] })); G.S.followers.cap = 6; return G.S; };
const D = G.D;
const W = D.world, N0 = W.north.rows.length, rows = [...W.north.rows, ...W.rows], t = (x, y) => rows[y + N0][x];
const S = fresh(); G.CP().kidnap.chance = 0; const F = G.CP().furniture; assert.equal(Object.keys(F).length, 5);
// a spot beside a spring and one far from any
let near = null, far = null; for (const sp of G.springList()) { if (near) break; const [x0, y0, x1, y1] = sp.box; for (let y = y0 - 5; y <= y1 + 5 && !near; y++) for (let x = x0 - 5; x <= x1 + 5; x++) if (!G.campWhy(x, y)) { S.camp = { x, y, cabin: null, day: 1 }; const hit = G.campSpring(); S.camp = null; if (hit) { near = [x, y]; break; } } }
for (let y = 30; y < 700 && !far; y += 7) for (let x = 20; x < 900; x += 7) if (t(x, y) === '.' && !G.campWhy(x, y)) { S.camp = { x, y, cabin: null, day: 1 }; if (!G.campSpring()) far = [x, y]; S.camp = null; if (far) break; }
assert.ok(near && far, 'found test spots: ' + near + ' ' + far);
S.pos = { x: far[0] * 32 + 16, y: far[1] * 32 + 16 }; assert.ok(G.campSet(...far).ok);
// furniture needs materials and you at camp
assert.match(G.campFurnWhy('camp_chest'), /You need/); G.give('plank', 60); G.give('logs', 20); G.give('ore', 20);
assert.match(G.campFurnWhy('bath_barrel'), /spring/, 'the bath barrel needs a spring nearby');
for (const id of ['camp_chest', 'drying_rack', 'cook_pot', 'lantern_pole']) assert.ok(G.campFurnBuild(id).ok, id); assert.equal(G.campFurnBuild('camp_chest').ok, false, 'one of each'); assert.equal(G.campFurn().length, 4);
// chest
G.give('grain', 9); assert.ok(G.chestPut('grain', 4).ok && S.inv.grain === 5 && S.campStore.chest.grain === 4); assert.ok(G.chestPut('grain', 'all').ok && !S.inv.grain); assert.ok(G.chestTake('grain', 3).ok && S.inv.grain === 3 && S.campStore.chest.grain === 6); assert.equal(G.chestPut('jons_thumb_drive_18', 1).ok, false, 'quest items stay in your bag');
// furniture and the chest survive packing, and come back at a new camp
S.pos = { x: far[0] * 32 + 16, y: far[1] * 32 + 16 }; assert.ok(G.campPack().ok && !S.camp && G.campFurn().length === 4 && S.campStore.chest.grain === 6); G.campSet(...far); assert.equal(G.campFurn().length, 4);
// cook pot: sometimes one more
G.give('raw_meat', 200); let extra = 0; for (let i = 0; i < 40; i++) { const before = S.inv.camp_skewer || 0; G.craft('r_camp_skewers', 'camp_fire'); if ((S.inv.camp_skewer || 0) - before === 3) extra++; } assert.ok(extra > 0 && extra < 40, 'the pot adds a portion some of the time: ' + extra);
// drying rack at night
S.inv.raw_meat = 6; S.inv.smoked_meat = 0; let lines = G.campWake(true); assert.equal(S.inv.smoked_meat, 4); assert.equal(S.inv.raw_meat, 2); assert.ok(lines.some(l => /drying rack/.test(l))); lines = G.campWake(false); assert.equal(S.inv.smoked_meat, 4, 'a short rest does not run the rack');
// the night watch: with watchers, ambushers are driven off with loot; alone, you wake Shaken, never robbed
const origRandom = Math.random; Math.random = () => 0; S.followers.party = G.D.followers.followers.filter(f => f.role === 'combat').slice(0, 2).map(f => f.id); S.hp = 30; S.maxHp = 40; const g0 = S.gold, inv0 = JSON.stringify(S.inv); lines = G.campWake(true); assert.ok(lines.some(l => /on watch and drove it off/.test(l)) && S.gold > g0 && S.hp === 30, 'watchers drive ambushers off'); assert.ok(lines.some(l => /lantern pole/.test(l)));
S.followers.party = []; S.gold = 100; const items0 = Object.values(S.inv).reduce((a, b) => a + b, 0); lines = G.campWake(true); assert.ok(lines.some(l => /Shaken/.test(l)) && S.hp === 24 && S.gold === 100, 'alone: Shaken, nothing lost'); Math.random = () => 0.999; S.hp = 40; lines = G.campWake(true); assert.ok(!lines.some(l => /Shaken|watch/.test(l)) && S.hp === 40, 'no ambush on a quiet night'); Math.random = origRandom;
// camp life: a medic and a singer
const med = G.D.followers.followers.find(f => f.role === 'medic'), bard = G.D.followers.followers.find(f => f.sing); S.followers.party = [med.id, bard.id]; S.mana = 0; S.status.poison = 5; Math.random = () => 0.999; lines = G.campWake(false); Math.random = origRandom; assert.ok(lines.some(l => l.includes(med.name)) && lines.some(l => l.includes(bard.name)) && S.mana >= 40 && !S.status.poison, 'medic and singer help at camp');
// springside
S.followers.party = []; S.pos = { x: far[0] * 32 + 16, y: far[1] * 32 + 16 }; G.campPack(); S.pos = { x: near[0] * 32 + 16, y: near[1] * 32 + 16 }; assert.ok(G.campSet(...near).ok && G.campSpring()); assert.equal(G.campFurnWhy('bath_barrel'), ''); assert.ok(G.campFurnBuild('bath_barrel').ok); Math.random = () => 0.999; lines = G.campWake(false); Math.random = origRandom; assert.ok(lines.some(l => /Springside/.test(l)) && S.springs.buf?.label !== undefined || lines.some(l => /Springside/.test(l)), 'a springside rest');
assert.ok(G.campSoak().ok && !G.campSoak().ok, 'one barrel soak a day'); S.time.day++; assert.ok(G.campSoak().ok);
// old saves
const old = JSON.parse(JSON.stringify(S)); delete old.campStore; G.setState(old); assert.deepEqual(G.S.campStore, { furn: [], chest: {} }, 'old saves get an empty store');
// art and the sheet
const tx = fs.readFileSync(new URL('../js/textures.js', import.meta.url), 'utf8'); for (const id of Object.keys(F)) assert.ok(tx.includes('camp_f_' + id), 'art for ' + id); assert.ok(/openCampChest/.test(fs.readFileSync(new URL('../js/ui.js', import.meta.url), 'utf8')));
assert.ok(!/\u2014/.test(JSON.stringify([D.camping])), 'no em dashes');
console.log('Camping II tests passed: furniture, chest, springside, camp life, the night watch.');
