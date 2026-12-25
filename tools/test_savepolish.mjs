// v0.44.8 Save polish: size and health, number format, paged log.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as G from '../js/state.js';
const rd = f => JSON.parse(fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8'));
G.setData(Object.fromEntries(fs.readdirSync(new URL('../data/', import.meta.url)).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5)).map(f => [f === 'businesses' ? 'biz' : f, rd('data/' + f + '.json')])));
globalThis.localStorage = { setItem() {}, getItem() { return null; } };
const fresh = () => { G.setState(G.newState('T', 'H', { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] })); G.S.followers.cap = 6; return G.S; };
const D = G.D;
const S = fresh(); S.house = 'Sukonik'; S.gold = 45211; for (let i = 0; i < 450; i++) S.log.push({ at: new Date().toISOString(), day: 1, text: 'x' + i });
const h = G.saveHealth(); assert.equal(h.entries, S.log.length); assert.ok(h.kb >= 1 && !h.big && !h.failed); assert.match(h.text, /Long history/); assert.equal(G.nfmt(45211), '45,211'); assert.equal(G.nfmt(0), '0');
S.log.length = 5; assert.equal(G.saveHealth().text, '', 'no note for a short log');
const ui = fs.readFileSync(new URL('../js/ui.js', import.meta.url), 'utf8'); for (const k of ['sv-chip', 'data-logmore', 'logShown', '✓ Saved', 'latest 10 log lines']) assert.ok(ui.includes(k), k);
// the log and the file are never trimmed: toPacket keeps every entry
for (let i = 0; i < 700; i++) S.log.push({ at: new Date().toISOString(), day: 1, text: 'y' + i }); assert.equal(G.toPacket().state.log.length, S.log.length, 'the file keeps the full log');
console.log('Save polish tests passed.');
