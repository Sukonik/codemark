// v0.45.6 Kingdom 9: the sixteen manors and their owners, and the Meet the Sixteen quest.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as G from '../js/state.js';
const rd = f => JSON.parse(fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8'));
G.setData(Object.fromEntries(fs.readdirSync(new URL('../data/', import.meta.url)).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5)).map(f => [f === 'businesses' ? 'biz' : f, rd('data/' + f + '.json')])));
globalThis.localStorage = { setItem() {}, getItem() { return null; } };
const fresh = () => { G.setState(G.newState('T', 'H', { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] })); G.S.followers.cap = 6; return G.S; };
const D = G.D;
fresh(); const W = D.world, P = D.platinum, N = id => D.npcs.npcs.find(n => n.id === id);
const SOLID = new Set(['κ', '^', '~', 'T', 'R', 'Q', 'H', 'J', 'V', 'A', 'Y', 'G', 'K', 'b']); const walk = (x, y) => { const c = W.rows[y][x]; return !SOLID.has(c) && !W.treeChars[c]; };
assert.equal(P.sites.length, 16); const men = [], women = [];
for (const s of P.sites) {
  assert.ok(s.built && s.npc === s.member, s.id); const b = W.buildings.find(q => q.id === 'pt_manor_' + s.id); assert.ok(b && b.name === s.manor && b.keeper === s.name, 'manor ' + s.id);
  const [x0, y0, x1, y1] = s.rect; assert.ok(b.x >= x0 && b.x + b.w <= x1 + 1 && b.y >= y0 && b.y + b.h <= y1 + 1, s.id + ' manor stands on its site'); assert.ok(walk(...b.door), 'door ' + s.id);
  const n = N(s.member); assert.ok(n && n.proposed && n.lines.length >= 3 && n.role && n.x >= x0 && n.x <= x1 && n.y >= y0 && n.y <= y1 + 1 && walk(n.x, n.y), 'owner ' + s.id); assert.ok(!/\u2014/.test(JSON.stringify(n)), 'no em dashes');
  const sp = D.sprites.people[s.member]; assert.ok(sp && sp.gender && sp.age >= 19, 'art and adult ' + s.id); (sp.gender === 'male' ? men : women).push(s.member);
  if (sp.gender === 'female') assert.ok(!['swept', 'spiky', 'buzz'].includes(sp.hairstyle), 'hair ' + s.id); else assert.ok(!['long', 'ponytail', 'braid'].includes(sp.hairstyle), 'hair ' + s.id);
}
assert.equal(men.length, 8, 'eight men'); assert.equal(women.length, 8, 'eight women'); assert.equal(P.signs.filter(s => s.id.startsWith('sign_site_')).length, 0, 'the survey boards are gone');
// the last two still border the jungle entrances
for (const [id, en] of [['15', P.jungle.entrances[0]], ['16', P.jungle.entrances[1]]]) { const r = P.sites.find(s => s.id === id).rect; assert.ok(Math.abs(en.x - (r[0] + r[2]) / 2) < 12 && en.y - r[3] <= 3); }
// the quest: eight, then sixteen
const q = D.quests.quests.find(x => x.id === 'meet_the_sixteen'); assert.ok(q && q.giver === 'orla_sterling' && N('orla_sterling').quest === 'meet_the_sixteen'); assert.equal(q.steps[1].wait.flag, 'ptMet8'); assert.equal(q.steps[2].wait.flag, 'ptMet16');
const S = G.S; assert.equal(G.platinumMet(), 0); const ids = P.sites.map(s => s.member); for (let i = 0; i < 7; i++) G.meet(ids[i]); assert.equal(G.platinumMet(), 7); assert.ok(!S.flags.ptMet8); G.meet(ids[7]); assert.ok(S.flags.ptMet8 && !S.flags.ptMet16); G.meet(ids[7]); for (let i = 8; i < 16; i++) G.meet(ids[i]); assert.ok(S.flags.ptMet16, 'all sixteen met');
assert.ok(D.crest.box.awards.find(a => a.id === 'story:platinum_society').when.id === 'platinumSociety');
const old = JSON.parse(JSON.stringify(S)); G.setState(old); G.platinumMetNow(); assert.ok(G.S.flags.ptMet16, 'an old save that already met them gets the flags');
console.log('Kingdom 9 estates tests passed: sixteen manors, eight and eight, Meet the Sixteen.');
