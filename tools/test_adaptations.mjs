// v0.36.3 Adaptations (DRAFT): the 30% roll, the seven mutations, the eight-element chart and absolute physical resistance.
// Run: node tools/test_adaptations.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as G from '../js/state.js';
const rd = f => JSON.parse(fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8'));
G.setData(Object.fromEntries(fs.readdirSync(new URL('../data/', import.meta.url)).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5)).map(f => [f === 'businesses' ? 'biz' : f, rd('data/' + f + '.json')])));
globalThis.localStorage = { setItem() {}, getItem() { return null; } };
const A = G.adaptConfig(); assert.ok(A && A.chance === 0.3);
assert.equal(Object.keys(A.mutations).length, 7); assert.equal(Object.keys(A.elements).length, 8);
assert.ok(!/—/.test(JSON.stringify(A)), 'no em dashes');
// the chart matches the brief, and every element is immune to itself
const want = { fire: [['water'], ['nature', 'light']], water: [['lightning', 'nature'], ['fire', 'ice']], ice: [['fire', 'earth'], ['water', 'nature']], lightning: [['earth'], ['water', 'light']], nature: [['fire', 'ice'], ['water', 'earth']], earth: [['water', 'nature'], ['lightning', 'fire']], light: [['dark'], ['lightning', 'nature']], dark: [['light'], ['nature', 'ice']] };
for (const [id, [weak, resist]] of Object.entries(want)) { const e = A.elements[id]; assert.deepEqual(e.weak, weak, id + ' weak'); assert.deepEqual(e.resist, resist, id + ' resist'); assert.deepEqual(e.immune, [id], id + ' immune to itself'); assert.ok(/^#[0-9a-f]{6}$/i.test(e.color)); }
// eligibility: no bosses, no peaceful creatures
const E = G.D.items.enemies;
assert.ok(G.adaptEligible(E.slime) && G.adaptEligible(E.swamp_gator));
assert.ok(!G.adaptEligible({ dboss: true }) && !G.adaptEligible({ neutral: true }) && !G.adaptEligible({ boss: true }));
// the roll: about 30%, classes by weight, one roll per spawn
let seed = 12345; const rnd = () => (seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296;
const N = 20000, got = { adapted: 0, advanced: 0, dual: 0, exceptional: 0 }; let any = 0, abs = 0;
let uniqs = 0; for (let i = 0; i < N; i++) { const a = G.rollAdaptation(E.slime, rnd); if (!a) continue; if (a.unique) uniqs++; if (a.cls === 'unique') { assert.equal(a.mutations.length, 0); continue; } any++; got[a.cls]++; if (a.absolute) abs++;
  assert.equal(a.mutations.length, a.cls === 'dual' || a.cls === 'exceptional' ? 2 : 1); assert.equal(new Set(a.mutations).size, a.mutations.length); assert.equal(!!a.element, a.cls === 'advanced' || a.cls === 'exceptional'); assert.ok(!a.absolute || a.cls === 'exceptional'); }
assert.ok(any / N > 0.28 && any / N < 0.32, '30% adapted: ' + any / N);
assert.ok(got.adapted > got.advanced && got.advanced > got.dual && got.dual > got.exceptional && got.exceptional > 0, JSON.stringify(got));
assert.ok(uniqs / N > 0.015 && uniqs / N < 0.05, 'unique mutations are rare on ordinary foes: ' + uniqs / N);
assert.ok(abs > 0 && abs < got.exceptional * 0.5, 'a few exceptional foes have absolute physical resistance');
assert.equal(G.rollAdaptation({ dboss: true }, () => 0), null);
for (let i = 0; i < 500; i++) { const a = G.rollAdaptation({ sea: true }, rnd); if (a) assert.ok(!a.mutations.includes('summoning'), 'sea creatures do not summon'); }
// a Fire adapted golem: the brief's table
const fire = { cls: 'advanced', mutations: ['regenerative'], element: 'fire', absolute: false }, golem = { ...fire, absolute: true };
const m = (ad, src, el) => G.adaptHit(ad, src, el).mult;
assert.equal(m(golem, 'melee', null), 0, 'a sword does nothing to an absolute golem'); assert.equal(m(golem, 'ranged', null), 0, 'nor a crossbow');
assert.equal(m(golem, 'magic', ['fire']), 0); assert.equal(m(golem, 'magic', ['light']), 0.5); assert.equal(m(golem, 'magic', ['nature']), 0.5); assert.equal(m(golem, 'magic', ['ice']), 1, 'the chart, not the example table, rules'); assert.equal(m(golem, 'magic', ['water']), 2); assert.equal(m(golem, 'magic', ['lightning']), 1); assert.equal(m(golem, 'magic', ['dark']), 1);
assert.equal(m(fire, 'melee', null), 0.25, 'an ordinary elemental foe resists plain weapons'); assert.equal(m(fire, 'ranged', ['water']), 2, 'a water weapon is not physical');
assert.equal(m(fire, 'ranged', ['fire', 'water']), 2, 'a blend takes the better matchup');
assert.equal(m(fire, 'other', null), 1, 'burn ticks and other damage are untouched');
// non-elemental: plain weapons are fine, armor trims them, magic is untouched
const arm = { cls: 'adapted', mutations: ['armored'], element: null, absolute: false }, plain = { cls: 'adapted', mutations: ['evasive'], element: null, absolute: false };
assert.equal(m(arm, 'melee', null), 0.7); assert.equal(m(arm, 'magic', ['fire']), 1); assert.equal(m(plain, 'melee', null), 1); assert.equal(m(null, 'melee', null), 1);
assert.equal(G.adaptLabel(golem), 'Absolute Fire Regenerative'); assert.equal(G.adaptWeakness(fire), 'Water');
// every element can be reached: damage spells carry an element, and the magic weapons come in all eight
const spellEls = new Set(G.D.magic.spells.filter(s => s.element).map(s => s.element)); for (const e of ['fire', 'ice', 'lightning', 'light', 'dark']) assert.ok(spellEls.has(e), 'a spell of ' + e);
const wEls = new Set(G.D.weapons.weapons.filter(w => w.element).map(w => w.element)); for (const e of Object.keys(A.elements)) assert.ok(wEls.has(e), 'a weapon of ' + e);
assert.deepEqual(G.hitElements({ element: 'ice' }), ['ice']); assert.deepEqual(G.hitElements({ blend: ['ice', 'fire'] }), ['ice', 'fire']); assert.equal(G.hitElements({}), null);
// v0.36.5 unique mutations: five, common on super-tier foes, never on bosses; the Bestiary log
const U = A.unique; assert.deepEqual(Object.keys(U).filter(k => typeof U[k] === 'object').sort(), ['enraged', 'splitting', 'stalwart', 'thorned', 'vampiric']);
let sup = 0, supU = 0; for (let i = 0; i < 4000; i++) { const a = G.rollAdaptation({ tier: 'super' }, rnd); if (a) sup++; if (a?.unique) supU++; }
assert.ok(sup / 4000 > 0.55 && supU / 4000 > 0.45 && supU / 4000 < 0.62, `super foes adapt more and carry uniques: ${sup / 4000}, ${supU / 4000}`);
assert.equal(G.rollAdaptation({ tier: 'super', dboss: true }, () => 0), null); assert.equal(G.rollAdaptation({ tier: 'super', guaranteed: { weapon: 'x' } }, () => 0), null, 'the Rot Mother is unchanged');
assert.equal(G.adaptLabel({ cls: 'unique', mutations: [], element: null, unique: 'vampiric' }), 'Vampiric'); assert.equal(G.adaptLabel({ mutations: ['armored'], element: 'ice', unique: 'enraged' }), 'Ice Armored Enraged');
for (const k of ['vampiric', 'enraged', 'thorned', 'splitting', 'stalwart']) assert.ok(A.lumen.unique[k], 'a guess for ' + k);
G.setState(G.newState('T', 'H', { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] }));
assert.deepEqual(G.S.adaptLog, {}); G.noteAdapt({ mutations: ['armored'], element: 'fire', unique: 'thorned', absolute: true }); G.noteAdapt({ mutations: ['armored'], element: null });
assert.deepEqual(G.S.adaptLog, { 'e:fire': 1, 'm:armored': 2, 'u:thorned': 1, abs: 1 });
console.log('Adaptations tests passed.');

// v0.40.4.1: defense budget on live spawn; legacy rolls remain inspectable.
for (let i=0;i<10000;i++) {
 const a=G.balancedAdaptation(G.rollAdaptation({tier:'super'},rnd)); if(!a)continue;
 const defensive=['armored','shielded','evasive','regenerative','fortified','reflective','stalwart','vampiric'];
 assert.ok(Number(!!a.element)+a.mutations.filter(x=>defensive.includes(x)).length+Number(defensive.includes(a.unique))<=1);
 assert.equal(a.absolute,false); assert.ok(G.adaptHit(a,'melee',null).mult>=.5);
 if(a.element)assert.ok(G.adaptHit(a,'magic',a.element).mult>=.5);
}
assert.equal(G.balancedAdaptation(null),null);
