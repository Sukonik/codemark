// v0.20.2 Black Magic: the three old arts, the Covenant, stronger bound servants, merchant deals and status reactions.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as G from '../js/state.js';
const rd = f => JSON.parse(fs.readFileSync(new URL('../data/' + f + '.json', import.meta.url), 'utf8'));
const files = fs.readdirSync(new URL('../data/', import.meta.url)).filter(f => f.endsWith('.json')).map(f => f.replace('.json', ''));
G.setData(Object.fromEntries(files.map(f => [f === 'businesses' ? 'biz' : f, rd(f)])));
globalThis.localStorage = { setItem() {}, getItem() { return null; } };
const crest = { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] };
const fresh = () => { G.setState(G.newState('T', 'H', crest)); return G.S; };
let S = fresh(); const D = G.D, O = D.order, day = 1440;
// data: three arts, three spells in the Black school, no dashes
assert.equal(O.arts.length, 3); for (const a of O.arts) { const sp = G.spell(a.spell); assert.ok(sp && sp.school === 'black' && sp.mana > 0 && sp.cooldown > 0, a.spell); for (const t of [...a.intro, a.done]) assert.doesNotMatch(t, /[–—]/); }
assert.deepEqual(O.arts.map(a => G.spell(a.spell).tier), [1, 2, 3]); assert.ok(O.arts[0].days < O.arts[1].days && O.arts[1].days < O.arts[2].days);
for (const g of Object.values(O.reactions)) for (const l of g.lines) assert.doesNotMatch(l, /[–—]/);
// not before you join
assert.equal(G.orderArtWhy(O.arts[0]), 'Join the Order first');
S.flags.orderInvited = true; assert.ok(G.orderJoin()); S.gold = 9999; assert.equal(S.order.joinedDay, S.time.day);
// days and status gate each art, in order
assert.match(G.orderArtWhy(O.arts[0]), /more days.*status 1/); assert.deepEqual(G.orderTeach().ok, false);
for (let i = 0; i < 3; i++) G.advance(day); assert.match(G.orderArtWhy(O.arts[0]), /status 1/); assert.ok(!/days/.test(G.orderArtWhy(O.arts[0])));
assert.ok(G.orderHire('servant').ok); assert.equal(G.orderStatus(), 2); assert.equal(G.orderArtWhy(O.arts[0]), '');
let g0 = S.gold; let t = G.orderTeach(); assert.ok(t.ok && S.magic.known.includes('black.tether') && S.gold === g0 - 150 && G.orderStatus() === 3 && t.name === 'Shadow Tether'); assert.equal(G.orderNextArt().spell, 'black.hollow');
assert.equal(G.orderTeach().ok, false, 'not yet: ten days and more status');
for (let i = 0; i < 8; i++) G.advance(day); S.gold = 9999; assert.equal(G.orderArtWhy(G.orderNextArt()), ''); assert.ok(G.orderTeach().ok && S.magic.known.includes('black.hollow') && G.orderStatus() === 4);
for (let i = 0; i < 12; i++) G.advance(day); G.orderHire('steward'); G.orderHire('steward'); S.gold = 9999; assert.ok(G.orderStatus() >= 6); assert.ok(G.orderTeach().ok && S.magic.known.includes('black.covenant')); assert.equal(G.orderNextArt(), null);
// the Covenant binds a foe as a servant, and respects limits
S = fresh(); S.flags.orderInvited = true; G.orderJoin(); const crew0 = S.crew.length, st0 = G.orderStatus();
const cv = G.covenantBind('slime', D.items.enemies.slime); assert.ok(cv.ok && S.crew.length === crew0 + 1 && S.crew.at(-1).bound && S.crew.at(-1).creature === 'slime' && G.orderStatus() === st0 + O.covenant.status && /^Bound /.test(cv.name));
assert.match(G.covenantWhy({ dboss: true }), /will not take/); assert.match(G.covenantWhy({ rescue: true }), /will not take/);
while (S.crew.length < D.staff.max) S.crew.push({ id: 'x' + S.crew.length, cid: 'x', name: 'X', kind: 'servant', assigned: null, task: 'rest', day: 1 }); assert.match(G.covenantWhy({}), /full/);
// bound servants work harder
S = fresh(); S.gold = 9999; S.crew.push({ id: 'a', cid: 'a', name: 'A', kind: 'servant', assigned: null, task: 'firewood', day: 1 }, { id: 'b', cid: 'b', name: 'B', kind: 'servant', bound: true, assigned: null, task: 'firewood', day: 1 });
const base = D.staff.tasks.find(x => x.id === 'firewood').give.logs; S.inv.logs = 0; G.advance(day); assert.equal(S.inv.logs, base + Math.ceil(base * O.boundBoost));
// merchants give slightly better goods deals as your status grows (goods only, joined only)
S = fresh(); assert.equal(G.annaDisc('goods'), 0); S.flags.orderInvited = true; G.orderJoin(); S.order.status = 4; assert.equal(G.annaDisc('goods'), 0.02); assert.equal(G.annaDisc('weapons'), 0); S.order.status = 9; assert.equal(G.annaDisc('goods'), 0.03); S.order.status = 3; assert.equal(G.annaDisc('goods'), 0);
// reactions: only once marked, by who they are
S.order.status = 3; assert.equal(G.orderReaction({ id: 'k', role: 'Knight of the Oath' }), ''); S.order.status = 4;
for (const [role, who] of [['King of Aldermark', 'royal'], ['Knight of the Oath', 'knight'], ['Academy lecturer', 'mage'], ['Baroness of House Ashcombe', 'noble'], ['Head of the Lantern Exchange', 'guild']]) assert.ok(O.reactions[who].lines.includes(G.orderReaction({ id: 'abc', role })), role);
assert.equal(G.orderReaction({ id: 'z', role: 'Farm worker' }), ''); S.order.joined = false; assert.equal(G.orderReaction({ id: 'k', role: 'Knight' }), '');
// old saves
const old = JSON.parse(JSON.stringify(G.S)); delete old.order.joinedDay; delete old.order.bound; old.rev = 11; const m = G.migrate(old); assert.equal(m.order.joinedDay, 0); assert.equal(m.order.bound, 0);
console.log('blackmagic ok');
