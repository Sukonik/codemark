// v0.36.15: the Marksman's Rack at every forge
import assert from 'node:assert/strict'; import fs from 'node:fs';
import * as G from '../js/state.js';
const rd = f => JSON.parse(fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8'));
G.setData(Object.fromEntries(fs.readdirSync(new URL('../data/', import.meta.url)).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5)).map(f => [f === 'businesses' ? 'biz' : f, rd('data/' + f + '.json')])));
globalThis.localStorage = { setItem() {}, getItem() { return null; } };
G.setState(G.newState('T', 'H', { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] }));
// v0.36.16 The Two Halves: the Lit Lamp and Scriptorium lore trail (DRAFT)
const q = G.D.quests.quests.find(x => x.id === 'two_halves'), N = id => G.D.npcs.npcs.find(n => n.id === id);
assert.ok(q && q.giver === 'sising_lacsamana' && N('sising_lacsamana').quest === 'two_halves' && q.steps.length === 4);
assert.ok(!JSON.stringify([q, N('tala_mangubat').stages, N('sising_lacsamana').stages]).includes('—'), 'no em dashes');
const S = G.S;
const tala = () => G.npcStage(N('tala_mangubat')), sis = () => G.npcStage(N('sising_lacsamana'));
S.flags.litLampFed = true; assert.ok(!(tala() || {}).give, 'needs Urulok and the quest');
S.flags.urulokSlain = true; assert.ok(!(tala() || {}).give, 'needs the quest to be at the Tala step');
G.acceptQuest(q); assert.equal(S.quests.two_halves.step, 1);
const st1 = tala(); assert.ok(st1 && st1.give.dry_folio === 1); G.applyStage(st1, N('tala_mangubat'));
assert.ok(S.inv.dry_folio === 1 && S.flags.dryHalfGot && S.quests.two_halves.step === 2, 'dry folio given, quest moved on');
assert.ok(!tala() || !tala().give, 'Tala gives it once');
const st2 = sis(); assert.ok(st2 && st2.take.dry_folio === 1); G.applyStage(st2, N('sising_lacsamana'));
assert.ok(!S.inv.dry_folio && S.inv.lamplit_folio === 1 && S.flags.halvesJoined && S.quests.two_halves.step === 3, 'halves joined');
const g0 = S.gold; assert.equal(G.chainAdvance(q), 'done'); assert.equal(S.gold, g0 + 600); assert.ok(S.flags.lampTrailDone && S.quests.two_halves.done);
// the quest stays hidden until the lamp is fed and Urulok is down
for (const f of ['litLampFed', 'urulokSlain']) assert.ok(q.appearsWhen.some(a => a.id === f));
console.log('Lamp trail tests passed.');
