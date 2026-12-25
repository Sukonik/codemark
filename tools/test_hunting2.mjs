// v0.44.4 Hunting II: five rare animals, their trophies, tracks, the Hunting Journal and the Master Hunter reward.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as G from '../js/state.js';
const rd = f => JSON.parse(fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8'));
G.setData(Object.fromEntries(fs.readdirSync(new URL('../data/', import.meta.url)).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5)).map(f => [f === 'businesses' ? 'biz' : f, rd('data/' + f + '.json')])));
globalThis.localStorage = { setItem() {}, getItem() { return null; } };
const fresh = () => { G.setState(G.newState('T', 'H', { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] })); G.S.followers.cap = 6; return G.S; };
const D = G.D;
const S = fresh(); const rare = G.rareIds(); assert.deepEqual(rare.sort(), ['ermine', 'golden_hare', 'moon_stag', 'silver_fox', 'white_stag']);
for (const id of rare) { const a = G.animalDef(id); assert.ok(a.kind === 'wild' && a.hp > 0 && a.hint && a.drops.length && a.xpMult >= 3, id); assert.ok(D.sprites.animals[id]?.recipe && D.sprites.animals[id].recipe.name === a.name, 'art for ' + id); const z = D.world.fauna.find(f => f.animal === id); assert.ok(z && z.rare > 0 && z.rare < 1 && z.max === 1, 'zone for ' + id); assert.ok(a.drops.some(d => !d.chance && /antler|pelt/.test(d.item)), 'a sure trophy'); }
assert.deepEqual(D.world.fauna.find(f => f.animal === 'moon_stag').hours, [20, 5]); assert.ok(G.animalDef('golden_hare').dodge >= 0.3);
for (const k of ['white_antler', 'moon_antler', 'golden_pelt', 'silver_pelt', 'ermine_pelt']) { assert.ok(G.item(k).value >= 100, k); assert.ok(D.biz.shops.store.buys.includes(k) && D.biz.shops.saltby_market.buys.includes(k), 'sells at the stores: ' + k); }
// zones lie in real, open country
for (const f of D.world.fauna.filter(f => f.rare)) { const [x0, y0, x1, y1] = f.rect; assert.ok(x0 >= 0 && y1 < D.world.height && x1 < D.world.width, f.zone); }
// kills: xp bonus, first kill flag, trophy
G.S.skills.hunting = 0; const d1 = G.huntDrops('white_stag', false); assert.ok(d1.rare && d1.first && G.S.inv.white_antler === 1 && G.S.hunt.slain.white_stag === G.S.time.day); const xp1 = G.S.skills.hunting; G.S.skills.hunting = 0; G.huntDrops('deer', false); assert.ok(xp1 > G.S.skills.hunting * 3, 'rare game is worth much more xp'); assert.equal(G.huntDrops('white_stag').first, false);
// the journal: rare game is hidden until you find tracks or hunt it
const J = G.huntJournal(); assert.ok(J.length >= 15 && J.filter(r => r.rare).length === 5 && J.slice(0, 5).every(r => r.rare), 'rare first'); const gh = J.find(r => r.id === 'golden_hare'); assert.ok(!gh.found && /Not found yet/.test(gh.hint)); assert.ok(G.noteTracks('golden_hare') && !G.noteTracks('golden_hare'), 'tracks once a day'); assert.ok(G.huntJournal().find(r => r.id === 'golden_hare').found && /Eastern Downs/.test(G.huntJournal().find(r => r.id === 'golden_hare').hint)); G.S.time.day++; assert.ok(G.noteTracks('golden_hare'), 'and again the next day');
assert.equal(G.trackRange(), 40); G.S.skills.hunting = 99999; assert.equal(G.trackRange(), 70, 'the Tracker perk'); assert.ok(G.HN().perks.some(p => p.id === 'tracker' && p.level === 9));
// Master Hunter
G.S.skills.hunting = 0; assert.ok(!G.S.flags.huntMaster); const g0 = G.S.gold; let m; for (const id of rare) { const q = G.huntDrops(id); if (q.master) m = q; } assert.ok(m?.master && G.S.flags.huntMaster && G.S.inv.hunters_horn === 1 && G.S.gold >= g0 + 500, 'Master Hunter once all five are taken'); assert.ok(!G.huntDrops('white_stag').master, 'only once');
// add-on off: the journal and the extras are gone
G.S.addons.preferences['camping-and-hunting'] = false; assert.equal(G.trackRange(), 0);
// old saves
const old = JSON.parse(JSON.stringify(G.S)); delete old.hunt; G.setState(old); assert.deepEqual(G.S.hunt, { tracked: {}, slain: {} });
const w = fs.readFileSync(new URL('../js/world.js', import.meta.url), 'utf8'); assert.ok(/huntTracks\(\)/.test(w) && /z\.rare !== undefined/.test(w) && /a\.def\.dodge/.test(w)); const ui = fs.readFileSync(new URL('../js/ui.js', import.meta.url), 'utf8'); assert.ok(/huntJournalHtml/.test(ui));
assert.ok(!/\u2014/.test(JSON.stringify([...rare.map(i => D.animals.animals[i]), D.animals.master, D.animals.tracks])), 'no em dashes');
console.log('Hunting II tests passed: rare game, trophies, tracks, journal, Master Hunter.');
