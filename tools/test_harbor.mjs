// v0.26.9 Yuhold Harbor and the Ironhewn greatsword guild.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as G from '../js/state.js';
const rd = f => JSON.parse(fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8'));
G.setData(Object.fromEntries(fs.readdirSync(new URL('../data/', import.meta.url)).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5)).map(f => [f === 'businesses' ? 'biz' : f, rd('data/' + f + '.json')])));
globalThis.localStorage = { setItem() {}, getItem() { return null; } };
const crest = { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] };
G.setState(G.newState('T', 'H', crest));
const D = G.D, W = D.world;
const g = G.guildDef('ironhewn'); assert.ok(g && g.kind === 'combat' && g.leader === 'Sigrun Bjorn' && g.base === 'Yuhold' && g.weaponId === 'ironhewn_blade');
const w = G.weaponDef('ironhewn_blade'); assert.ok(w.family === 'greatsword' && w.guild === 'ironhewn' && w.source.ref === 'ironhewn');
assert.ok(D.crest.deeds.some(d => d.id === 'combat:ironhewn'));
const f = D.followers.followers.find(x => x.id === 'sigrun_bjorn'); assert.ok(f && f.guild === 'ironhewn' && f.guildNudge && !f.quest, 'guild follower needs the membership, never a quest');
const hall = W.buildings.find(b => b.id === 'ironhewn_hall'); assert.ok(hall && hall.kind === 'guild' && hall.guild === 'ironhewn');
for (const id of ['yh_harbor_lodge', 'yh_fishmarket']) assert.ok(W.buildings.find(b => b.id === id), id);
assert.equal(W.rows[560][247], '~'); assert.equal(W.rows[564][250], '=', 'the pier crosses the water');
const shop = D.biz.shops.yh_fishmarket; assert.ok(shop.buys.includes('snapper') && shop.sells.some(s => s.id === 'buy_fishing_rod'));
for (const s of shop.sells) { const v = D.items.items.find(i => i.id === Object.keys(s.give)[0]).value; if (v) assert.ok(s.price >= v, 'sells at a profit: ' + s.id); }
console.log('harbor and ironhewn ok');
