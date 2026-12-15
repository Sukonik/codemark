// v0.39.3 the Transporter: data, the grant at Kingdom 4, visited and reached rules, travel passes time.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as G from '../js/state.js';
const rd = f => JSON.parse(fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8'));
const T = rd('data/transporter.json'), W = rd('data/world.json'), B = rd('data/businesses.json').shops;
assert.ok(T.regions.length >= 8 && T.regions[0].id === 'frontier' && !T.regions[0].seat);
let n = 0; for (const r of T.regions) for (const i of r.inns) { n++; assert.ok(W.buildings.find(b => b.id === i.shop), i.shop); assert.ok(W.places.find(p => p.id === i.place), i.place); assert.ok(B[i.shop].rooms.some(x => x.kind === 'night'), i.shop + ' has a bed'); assert.ok(!['coral_square', 'coral_wilds'].includes(i.place), 'nothing underwater'); }
assert.ok(n >= 24);
G.setData({ ...Object.fromEntries(['world', 'skills', 'items', 'crops', 'businesses', 'crest', 'quests', 'npcs', 'familiar', 'magic', 'alignment', 'controls', 'addons', 'land', 'guilds', 'weapons', 'buffs', 'enchant', 'gear', 'chests', 'followers', 'music', 'boats', 'bards', 'treasure', 'sea', 'ventures', 'staff', 'recipes', 'market', 'transporter', 'estates', 'interiors', 'pets'].map(f => { try { return [f === 'businesses' ? 'biz' : f, rd('data/' + f + '.json')]; } catch { return [f, {}]; } })) });
globalThis.localStorage = { setItem() {}, getItem() { return null; } };
G.setState(G.newState('T', 'H', { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] })); const S = G.S;
assert.ok(!G.transporterOwned() && !G.transporterCheck(), 'not before Kingdom 4');
assert.ok(G.transporterWhy('dunmore_inn').includes('do not have')); assert.equal(G.item('inn_transporter').name, 'USB-C Traveler Thumb Drive'); assert.ok(G.item('inn_transporter').quest, 'a key item: not sold or dropped');
S.discovered.push('kingsreach', 'saltby', 'yuhold'); assert.ok(G.transporterCheck() && G.transporterOwned() && !G.transporterCheck(), 'granted once');
const L = G.transporterList(); assert.ok(L[0].reached && L.find(r => r.id === 'k1').reached && L.find(r => r.id === 'k4').reached && !L.find(r => r.id === 'k5').reached && !L.find(r => r.id === 'k7').reached);
for (const r of L.filter(r => r.id !== 'frontier')) assert.ok(r.clue.length > 30 && !/—/.test(r.clue), r.id + ' has a clue for how to reach it');
const dun = L.find(r => r.id === 'k1').inns.find(i => i.shop === 'dunmore_inn'); assert.ok(dun.dist > 0 && dun.dir, 'an unvisited town shows how far and which way');
assert.equal(G.transporterWhy('kingsreach_inn'), '', 'visited and reached'); assert.ok(G.transporterWhy('dunmore_inn').includes('not visited'), 'reached but not visited'); assert.ok(G.transporterWhy('tir_inn').includes('not reached'), 'kingdom not reached');
S.discovered.push('tirtana'); assert.ok(G.transporterWhy('tir_inn').includes('not reached'), 'visiting a town does not open an unreached kingdom');
const t0 = S.time.min + S.time.day * 1440, r = G.transporterGo('kingsreach_inn'); assert.ok(r.ok && r.inn.door && r.msg.includes('Crowned Stag'));
assert.ok(S.time.min + S.time.day * 1440 - t0 >= 30, 'time passes'); assert.ok(!G.transporterGo('tir_inn').ok);
// v0.39.3.1: your properties are stops too
assert.equal(G.transporterProps().length, 1, 'only your hall at first'); assert.ok(G.transporterGo(G.transporterProps()[0].id).ok, 'the hall is a stop');
S.gold = 99999;
const D0 = G.D.ventures?.ventures?.find(v => v.fieldHands); if (D0) { G.buyVenture(D0.id); assert.ok(G.transporterProps().some(p => p.id === 'prop:manor:' + D0.id), 'a manor is a stop'); const go = G.transporterGo('prop:manor:' + D0.id); assert.ok(go.ok && go.inn.door.length === 2, 'travel to the manor'); }
S.estates.owned.gia_rosavelle = { since: 1 }; assert.ok(G.transporterProps().some(p => p.id === 'prop:estate:gia_rosavelle' && p.name === 'Rosegold Manor'), 'a Golden Society estate is a stop');
assert.ok(!G.transporterGo('prop:estate:nowhere').ok, 'not a property you own');
// v0.39.3.1: any bed you have slept in is a stop (inns stay on the main list)
assert.deepEqual(G.transporterSleeps(), [], 'nothing slept yet');
const dorm = Object.entries(G.D.biz.shops).find(([id, c]) => id === 'cairn_dorm'); const room = dorm[1].rooms.find(r => r.kind === 'night'); S.gold = 999; S.time.min = 20 * 60; assert.ok(G.lodge('cairn_dorm', room.id).ok, 'sleep in the dormitory');
assert.ok(S.slept.cairn_dorm >= 0 && G.transporterSleeps().some(p => p.shop === 'cairn_dorm'), 'a bed you slept in is a stop'); assert.ok(G.transporterGo('cairn_dorm').ok, 'travel to it');
assert.ok(!G.transporterSleeps().some(p => p.shop === 'cairn_inn'), 'inns are not repeated'); assert.ok(!G.transporterGo('harborwatch').ok, 'a bed you have not slept in is not a stop');
// v0.39.3.3: the two rare watches
const T2 = rd('data/transporter.json'); assert.ok(T2.markets.length >= 15 && T2.markets.every(m => W.buildings.find(b => b.id === m.shop) && W.places.find(p => p.id === m.place)));
assert.deepEqual(G.transporterMarkets(), [], 'no Markets tab without the Digital Bio-Based Watch'); assert.ok(!G.hasMarketWatch() && !G.hasFavWatch() && !G.favoriteSpot());
assert.ok(G.item('bio_watch').quest && G.item('calc_watch').quest && G.item('bio_watch').name === 'Digital Bio-Based Watch' && G.item('calc_watch').name === '8 Digit Calculator Resin Watch');
S.discovered.push('lyceria', 'applewick'); G.give('bio_watch', 1); const ms = G.transporterMarkets(); assert.ok(ms.some(m => m.shop === 'saltby_market') && ms.some(m => m.shop === 'lantern_market'), 'visited markets'); assert.ok(!ms.some(m => m.shop === 'tir_spice_exchange') && !ms.some(m => m.shop === 'nh_forum'), 'not unreached or unvisited markets'); assert.ok(G.transporterGo('saltby_market').ok, 'travel to a market');
assert.equal(G.transporterGo('tp_market').ok, false);
assert.ok(!G.setFavorite(10, 10, 'x'), 'no favorite without the calculator watch'); G.give('calc_watch', 1); assert.ok(G.setFavorite(120, 30, 'Test spot') && G.favoriteSpot().x === 120); assert.ok(G.setFavorite(130, 40, 'Newer') && G.favoriteSpot().label === 'Newer', 'one favorite only'); const gf = G.transporterGoFavorite(); assert.ok(gf.ok && gf.at.x === 130);
// drops: rare, tier-weighted, with a safety net, never twice
delete S.inv.bio_watch; delete S.inv.calc_watch; let found = 0; const real = Math.random; Math.random = () => 0.5; S.stats.watchKills = 0; for (let i = 0; i < 100; i++) if (G.watchDrop({ tier: 'common' })) found++; assert.equal(found, 0, 'rare'); S.stats.watchKills = T2.watches.pity - 1; const d1 = G.watchDrop({ tier: 'weak' }); assert.ok(d1 && S.inv[d1.id] === 1, 'the safety net'); Math.random = () => 0; const d2 = G.watchDrop({ tier: 'epic' }); assert.ok(d2 && d2.id !== d1.id, 'the other watch next'); assert.equal(G.watchDrop({ tier: 'epic' }), null, 'both found, nothing more'); Math.random = real;
const ui = fs.readFileSync(new URL('../js/ui.js', import.meta.url), 'utf8'); assert.ok(ui.includes('transportButton') && ui.includes('openTransporter') && ui.includes("label: 'Your places'") && ui.includes("label: 'Markets'") && ui.includes("label: 'Favorite'"));
assert.ok(!/Inn Transporter/.test(ui + fs.readFileSync(new URL('../js/world.js', import.meta.url), 'utf8') + fs.readFileSync(new URL('../js/state.js', import.meta.url), 'utf8')), 'it is just the Transporter');
for (const f of ['index.html', 'm/index.html']) assert.ok(fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8').includes('id="btnTransport"'), f);
assert.ok(!/—/.test(JSON.stringify(rd('data/transporter.json'))));
console.log('Transporter tests passed.');
