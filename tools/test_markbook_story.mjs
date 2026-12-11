// v0.29.3 Royal Style switch, unified character record and MarkBook story beats.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as G from '../js/state.js';
const rd = f => JSON.parse(fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8'));
G.setData(Object.fromEntries(fs.readdirSync(new URL('../data/', import.meta.url)).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5)).map(f => [f === 'businesses' ? 'biz' : f, rd('data/' + f + '.json')])));
globalThis.localStorage = { setItem() {}, getItem() { return null; } };
G.setState(G.newState('T', 'H', { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] }));
const D = G.D, W = D.world, S = G.S;
assert.equal(G.royalStyle(), 'papercraft', 'default style');
const before = JSON.stringify({ m: S.markbook.met, inv: S.inv, flags: S.flags, d: S.discovered });
assert.ok(G.setRoyalStyle('anime') && G.royalStyle() === 'anime' && !G.setRoyalStyle('x'));
G.setRoyalStyle('papercraft'); assert.equal(JSON.stringify({ m: S.markbook.met, inv: S.inv, flags: S.flags, d: S.discovered }), before, 'switching changes nothing else');
assert.equal(G.characterRecord('player').name, S.hero); assert.equal(G.characterRecord('player').style, 'papercraft');
assert.equal(G.characterRecord('nobody'), null);
const L = G.loreEntries(); assert.equal(L.length, 9);
for (const e of L) { assert.ok(e.title && e.text.length > 40 && !/—/.test(e.text + e.title) && e.illustration.title && e.illustration.icon, e.id); }
let f = G.checkLore(); assert.deepEqual(f.map(e => e.id), ['mb_welcome'], 'welcome is recorded at the start');
assert.deepEqual(G.checkLore(), [], 'only once');
S.flags.markbookUpgrade = true; assert.equal(G.checkLore()[0].id, 'mb_history');
G.meet('imogen'); assert.ok(G.checkLore().some(e => e.id === 'mb_archivist'), 'archivist');
G.meet('corin_vale'); assert.ok(G.checkLore().some(e => e.id === 'mb_scholar'), 'scribe counts as scholar');
G.meet('lin_sato'); assert.ok(G.checkLore().some(e => e.id === 'mb_artist'), 'artist');
S.chests.ch_test = { day: 1 }; assert.ok(G.checkLore().some(e => e.id === 'mb_chest'), 'chest page');
S.guilds.test = { joined: 1 }; assert.ok(G.checkLore().some(e => e.id === 'mb_guild'), 'guild');
for (const n of W.notes) G.readNote(n.id); assert.ok(G.checkLore().some(e => e.id === 'mb_logbook'), 'logbook margin note');
assert.ok(G.loreKnown('mb_welcome') && S.markbook.lore.length >= 7);
console.log('markbook story ok');
