// v0.19.0 Lyceria Opens: the gate, the city, standing with the Sahrani court, lair plots and the Duke or Duchess.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as G from '../js/state.js';
const rd = f => JSON.parse(fs.readFileSync(new URL('../data/' + f + '.json', import.meta.url), 'utf8'));
const files = fs.readdirSync(new URL('../data/', import.meta.url)).filter(f => f.endsWith('.json')).map(f => f.replace('.json', ''));
G.setData(Object.fromEntries(files.map(f => [f === 'businesses' ? 'biz' : f, rd(f)])));
globalThis.localStorage = { setItem() {}, getItem() { return null; } };
const crest = { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] };
const fresh = () => { G.setState(G.newState('T', 'H', crest)); return G.S; };
let S = fresh(); const D = G.D;
// the city exists in data
for (const id of ['lamplit_cup', 'frost_clinic', 'lantern_market']) assert.ok(D.biz.shops[id], id);
for (const id of ['ly_ninja_keep', 'ly_ninja_temple', 'ly_lion_stronghold', 'ly_tiger_mansion']) { const p = G.plotDef(id); assert.ok(p.grant && G.blueprint(p.prebuilt), id); assert.match(G.plotWhy(p), /Not for sale/); }
for (const id of ['ly_lamplight_townhouse', 'ly_saffron_court', 'ly_fort']) assert.ok(G.plotDef(id).price > 0, id);
// the gate opens through Kofi once you have freed someone
const kofi = G.npcInfo('kofi_mensah'); assert.ok(kofi);
assert.ok(!S.flags.lyceriaOpen);
// standing, lairs, Duke
assert.equal(G.lyStanding(), 0); assert.equal(G.lyTier(), 'Stranger to Lyceria'); assert.ok(!G.lyDukeReady());
for (const key of ['ninja', 'lion']) assert.ok(G.lyceriaClear(key).ok);
assert.ok(!G.lyceriaClear('ninja').ok, 'a lair clears once'); assert.ok(!G.lyDukeReady()); assert.equal(G.lyStanding(), 20);
assert.ok(S.flags.ninjaKeepFree && S.flags.ninjaTempleFree && S.flags.lionBeaten);
assert.ok(S.land.plots.ly_ninja_keep?.done && S.land.plots.ly_lion_stronghold?.done && !S.land.plots.ly_tiger_mansion);
assert.ok(G.lyceriaClear('tiger').ok && S.land.plots.ly_tiger_mansion?.done);
assert.ok(G.lyDukeReady()); const gold = S.gold, disc = G.annaDisc('property'); assert.ok(G.lyceriaDuke()); assert.equal(S.gold, gold + D.lyceria.duke.gold);
assert.ok(G.annaDisc('property') > disc && !G.lyceriaDuke()); assert.match(G.dukeTitle(), /Duke|Duchess/);
// v0.19.1: six ninja rescues at the Lamplit Cup; the last one clears the lair
S = fresh(); const nj = G.rescueOffers('inn', undefined, 'lamplit_cup').filter(r => r.lair === 'ninja'); assert.equal(nj.length, 6);
assert.equal(G.rescueOffers('inn', undefined, 'windfall_inn').filter(r => r.lair).length, 0, 'Lyceria jobs stay in Lyceria');
for (const r of nj) { assert.ok(G.npcInfo(r.hostage)?.proposed && D.sprites.people[r.hostage] && D.sprites.mobs[r.captors[0].enemy] && G.enemyDef(r.captors[0].enemy)); }
nj.forEach((r, i) => { G.acceptRescue(r.id); G.rescueState(r.id).kills = G.captorTotal(r.id); assert.ok(!S.lyceria.cleared.ninja, 'not yet'); const res = G.resolveRescue(r.id, { role: 'return' }); assert.ok(res.ok); if (i === 5) assert.match(res.msg, /ninjas are gone/i); });
assert.ok(S.lyceria.cleared.ninja && S.lyceria.standing === 10 && S.flags.ninjaKeepFree && S.land.plots.ly_ninja_keep?.done && S.land.plots.ly_ninja_temple?.done);
for (const r of nj) { const [x, y] = r.site; for (let yy = y - 2; yy <= y + 2; yy++) for (let xx = x - 2; xx <= x + 2; xx++) assert.equal(D.world.rows[yy][xx], '.', r.id + ' site is open grass'); }
// v0.19.2: 12 rescues in all (6 ninja, 3 bandit, 3 cossack); every lair clears when its last hostage is home; all three make the Duke
S = fresh(); const all = G.rescueOffers('inn', undefined, 'lamplit_cup').filter(r => r.lair); assert.equal(all.length, 12);
for (const k of ['ninja', 'lion', 'tiger']) assert.equal(all.filter(r => r.lair === k).length, k === 'ninja' ? 6 : 3, k);
assert.ok(all.filter(r => r.lair === 'lion').every(r => r.captors[0].enemy === 'bandit') && all.filter(r => r.lair === 'tiger').every(r => r.captors[0].enemy === 'cossack'));
assert.ok(all.every(r => !r.camp && !r.recurring), 'these three groups can be driven out for good');
for (const r of all) { const [x, y] = r.site; for (let yy = y - 2; yy <= y + 2; yy++) for (let xx = x - 2; xx <= x + 2; xx++) assert.equal(D.world.rows[yy][xx], '.', r.id + ' open grass'); }
const clear = lair => all.filter(r => r.lair === lair).forEach(r => { G.acceptRescue(r.id); G.rescueState(r.id).kills = G.captorTotal(r.id); G.resolveRescue(r.id, { role: 'return' }); });
// Tiger cossacks flee to the Red Mansion and are thankful but sore
const fled = D.npcs.npcs.filter(n => n.needsFlag === 'tigerBeaten'); assert.equal(fled.length, 2); for (const n of fled) { assert.ok(n.proposed && D.sprites.people[n.id] && n.lines.length === 5); assert.ok(n.lines.some(l => /thank/i.test(l)), n.id + ' thanks you'); assert.ok(n.lines.some(l => /(mansion|property|roof|stable|hall)/i.test(l)), n.id + ' is upset about the property'); assert.ok(Math.abs(n.x - 98) < 20 && n.y >= 326 && n.y <= 342, 'at the Red Mansion'); }
clear('ninja'); clear('lion'); assert.ok(S.flags.lionBeaten && !S.flags.tigerBeaten && !G.lyDukeReady()); clear('tiger');
assert.ok(S.flags.tigerBeaten && S.land.plots.ly_tiger_mansion?.done && S.land.plots.ly_lion_stronghold?.done && G.lyStanding() === 30 && G.lyDukeReady());
const g2 = S.gold; assert.ok(G.lyceriaDuke()); assert.equal(S.gold, g2 + 20000); assert.match(G.dukeTitle(), /Duke|Duchess/);
// town followers: never locked behind a quest, only met, and no guild needed
S = fresh(); for (const id of ['amira_sahrani', 'samira_haddad', 'zainab_qadir', 'pim_sorrel']) { const f = G.followerDef(id); assert.ok(f && !f.quest && !f.rescue && !f.guild, id); assert.match(G.recruitWhy(id), /not met/); G.meet(id); assert.equal(G.recruitWhy(id), '', id + ' can join once met'); assert.ok(G.joinParty(id)); G.sendToProperty(id, 'home'); assert.equal(G.waitingAt(id), 'home'); }
// old saves: dungeon positions move down 96 rows, everything else stays
const old = JSON.parse(JSON.stringify(G.S)); old.rev = 10; old.pos = { x: 15 * 32, y: 367 * 32 }; delete old.lyceria;
const m = G.migrate(old); assert.equal(m.pos.y, 463 * 32); assert.equal(m.lyceria.standing, 0); assert.equal(m.lyceria.duke, false);
const land = JSON.parse(JSON.stringify(G.S)); land.rev = 10; land.pos = { x: 100 * 32, y: 300 * 32 }; assert.equal(G.migrate(land).pos.y, 300 * 32);
// the world grew and the gate is where Kofi says
assert.equal(D.world.rows.length, 514); const gate = D.world.gates.find(g => g.id === 'lyceria_gate'); assert.equal(gate.flag, 'lyceriaOpen');
console.log('lyceria ok');
