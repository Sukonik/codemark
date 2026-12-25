// v0.44.6 Wardrobe fitting room and shop fitting mirror.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as G from '../js/state.js';
const rd = f => JSON.parse(fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8'));
G.setData(Object.fromEntries(fs.readdirSync(new URL('../data/', import.meta.url)).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5)).map(f => [f === 'businesses' ? 'biz' : f, rd('data/' + f + '.json')])));
globalThis.localStorage = { setItem() {}, getItem() { return null; } };
const fresh = () => { G.setState(G.newState('T', 'H', { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] })); G.S.followers.cap = 6; return G.S; };
const D = G.D;
const ui = fs.readFileSync(new URL('../js/ui.js', import.meta.url), 'utf8'), css = fs.readFileSync(new URL('../css/style.css', import.meta.url), 'utf8');
for (const s of D.wardrobe.sets) assert.ok(s.icon, 'icon for set ' + s.id);
for (const k of ['wd-mirror', 'wd-people', 'wd-sets', 'wd-grid', 'wd-card', 'wd-state', 'fit-room', 'fit-grid', 'fit-card', 'wd-filters']) assert.ok(css.includes('.' + k), 'css ' + k);
for (const k of ['data-big', 'data-w="pick"', 'data-w="filter"', 'wdDrawTo', 'fitRoomHtml', 'fitRoomData', 'drawFitRoom', 'data-try', 'data-fitperson', 'data-fitwear', 'Fitting mirror']) assert.ok(ui.includes(k), 'ui ' + k);
// every clothing and swim shop sells at least one style the mirror can show
const styleByItem = Object.fromEntries(D.wardrobe.styles.map(s => [s.item, s])); const shopIds = [...D.wardrobe.shops.clothing, ...D.wardrobe.shops.swimshop];
for (const id of shopIds) { const sh = D.biz.shops[id]; assert.ok(sh, id); assert.ok(sh.sells.some(o => Object.keys(o.give || {}).some(k => styleByItem[k])), id + ' has looks to preview'); }
// and every style a shop sells is a real style
for (const sh of Object.values(D.biz.shops)) for (const o of sh.sells || []) for (const k of Object.keys(o.give || {})) if (/^wd_/.test(k)) assert.ok(styleByItem[k], 'a style for ' + k);
console.log('Wardrobe UX tests passed: fitting room, mirror, filters, shop previews.');
