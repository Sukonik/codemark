// v0.20.1 Business Books: opening stock is not a loss, every business earns a margin, one daily profit summary.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as G from '../js/state.js';
const rd = f => JSON.parse(fs.readFileSync(new URL('../data/' + f + '.json', import.meta.url), 'utf8'));
const files = fs.readdirSync(new URL('../data/', import.meta.url)).filter(f => f.endsWith('.json')).map(f => f.replace('.json', ''));
G.setData(Object.fromEntries(files.map(f => [f === 'businesses' ? 'biz' : f, rd(f)])));
globalThis.localStorage = { setItem() {}, getItem() { return null; } };
const crest = { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] };
const fresh = () => { G.setState(G.newState('T', 'H', crest)); return G.S; };
let S = fresh(); const D = G.D, day = 1440;
// every business has a real margin, and they vary a little (never a loss)
const pcts = D.ventures.ventures.filter(v => !v.fieldHands).map(v => { const c = Object.entries(v.needs).reduce((a, [k, n]) => a + n * G.item(k).value, 0), r = Object.entries(v.makes).reduce((a, [k, n]) => a + n * G.item(k).value, 0); assert.ok(r > c, v.id + ' earns a margin'); return (r - c) / c; });
assert.ok(Math.min(...pcts) >= 0.2 && Math.max(...pcts) <= 3, 'margins stay between 20% and 300%'); assert.ok(new Set(pcts.map(p => p.toFixed(2))).size > 4, 'they differ between businesses');
// the winery, cider mill and cheese shop run the same books as the bakery
for (const id of ['bakery', 'winery', 'cider_mill', 'cheese_shop']) {
  S = fresh(); S.gold = 9000; const v = G.ventureDef(id); S.ventures[id] = { stock: {}, out: 0, progress: 0, upgrades: [], manager: false, staff: 0, ledger: null, used: 0 }; G.ventureHire(id, 'manager');
  const g0 = S.gold; G.advance(day); const l1 = S.ventures[id].ledger;
  assert.equal(l1.made, 0, id + ' nothing sold on opening day'); assert.ok(l1.restock > 0 && l1.keep === 0 && l1.cost === 0, id + ' opening stock is not a loss'); assert.equal(S.gold, g0 - l1.restock);
  const g1 = S.gold; G.advance(day); const l2 = S.ventures[id].ledger; assert.ok(l2.made > 0 && l2.keep > 0, id + ' profits from day two'); assert.equal(S.gold - g1, l2.revenue - l2.restock - l2.cut, 'cash adds up');
  assert.equal(l2.keep, l2.revenue - l2.cost - l2.cut, 'profit = sold - goods used - cut'); assert.ok(l2.cost > 0);
  for (let i = 0; i < 6; i++) G.advance(day); assert.ok(S.ventures[id].ledger.keep > 0, id + ' keeps earning');
}
// the brewery too
S = fresh(); S.gold = 5000; S.owns.brewery = true; S.biz.brewery.manager = true; G.advance(day); let bl = S.biz.brewery.ledger; assert.ok(!bl || bl.keep >= 0, 'brewery opening day is not a loss'); for (let i = 0; i < 4; i++) G.advance(day); assert.ok(S.biz.brewery.ledger.keep > 0);
// one daily summary: businesses, stalls and investments together; wages shown apart
S = fresh(); S.gold = 9000; S.invest.fern_garden = true; S.ventures.bakery = { stock: {}, out: 0, progress: 0, upgrades: [], manager: false, staff: 0, ledger: null, used: 0 }; G.ventureHire('bakery', 'manager');
S.crew.push({ id: 'c1', cid: 'x', name: 'Pell', kind: 'servant', assigned: null, task: 'rest', day: 1 });
let heard = []; const off = G.on((t, i) => { if (t === 'books') heard.push(i); });
G.advance(day); G.advance(day); off(); assert.equal(heard.length, 2, 'one notification a day'); const e = heard[1];
assert.ok(e.lines.some(l => l.id === 'bakery') && e.lines.some(l => l.id === 'invest:fern_garden' && l.profit === 8 && l.kind === 'investment'), 'investments show up');
assert.ok(e.lines.some(l => l.kind === 'wages' && l.profit < 0) && e.wages > 0 && e.total === e.lines.filter(l => l.kind !== 'wages').reduce((a, l) => a + l.profit, 0) && e.net === e.total - e.wages);
assert.equal(G.lastBook().day, e.day); const rep = G.bizReports(); assert.ok(rep.some(r => r.id === 'bakery' && r.pct > 0 && r.avg !== null) && rep.some(r => r.id === 'invest:fern_garden' && r.daily === 8));
// history keeps 14 days; wages alone are not news
for (let i = 0; i < 20; i++) G.advance(day); assert.equal(S.books.days.length, 14);
S = fresh(); S.gold = 100; S.crew.push({ id: 'c1', cid: 'x', name: 'Pell', kind: 'servant', assigned: null, task: 'rest', day: 1 }); G.advance(day); assert.equal(S.books.days.length, 0, 'no business, no summary');
// old saves
const old = JSON.parse(JSON.stringify(G.S)); delete old.books; old.rev = 11; assert.deepEqual(G.migrate(old).books, { days: [] });
console.log('books ok');
