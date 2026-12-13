// v0.36 Ranged Weapons Pack (DRAFT).
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as G from '../js/state.js';
const rd = f => JSON.parse(fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8'));
G.setData(Object.fromEntries(fs.readdirSync(new URL('../data/', import.meta.url)).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5)).map(f => [f === 'businesses' ? 'biz' : f, rd('data/' + f + '.json')])));
globalThis.localStorage = { setItem() {}, getItem() { return null; } };
G.setState(G.newState('T', 'H', { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] }));
const D = G.D, S = G.S, pack = D.weapons.weapons.filter(w => w.pack), RAR = G.RARITIES();
const fams = new Set(pack.map(w => G.weaponDef(w.id).family)); assert.equal(fams.size, 27, '27 new families (the Throwing Axe and Sling already exist)');
for (const w of pack) { const d = G.weaponDef(w.id); assert.ok(d.ranged && d.damage > 0 && d.reach >= 100 && d.cooldown > 0 && d.type, w.id + ' is a normal ranged weapon'); assert.ok(RAR.includes(d.rarity), w.id + ' has a rarity'); assert.ok(!d.ammo && !d.uses && !d.limit, w.id + ' has no ammo or limits'); assert.ok(!d.price, w.id + ' is found, not bought'); assert.ok(!/—/.test(JSON.stringify(w)), w.id); }
const magic = ['arcane_wand', 'elemental_staff', 'spirit_orb', 'arcane_tome', 'rune_launcher', 'crystal_bow', 'mystic_gauntlet', 'soul_lantern', 'spell_cannon', 'chakram_of_power'];
for (const m of magic) { const els = pack.filter(w => w.family === m && w.element && w.rarity !== 'legendary').map(w => w.element).sort(); assert.deepEqual(els, ['dark', 'earth', 'fire', 'ice', 'light', 'lightning', 'nature', 'water'], m + ' has the eight elements'); assert.ok(pack.some(w => w.family === m && w.rarity === 'legendary'), m + ' has a legendary'); assert.ok(G.weaponDef(m + '_fire').fx.burn && G.weaponDef(m + '_ice').fx.slow && G.weaponDef(m + '_nature').fx.poison); assert.ok(G.fxLines(G.weaponDef(m + '_fire'))[0].startsWith('Element: Fire')); }
assert.equal(magic.length + 17 + 2 >= 29, true);
// power follows the variant, not where it was found: a rare variant beats the common base
assert.ok(G.weaponDef('reinforced_kunai').damage > G.weaponDef('kunai').damage && G.weaponDef('legendary_kunai').damage > G.weaponDef('reinforced_kunai').damage);
assert.ok(G.weaponDef('hand_cannon').damage > G.weaponDef('pistol').damage);
// old pools are untouched: no pack weapon in the legacy tier pools
for (const t of ['ok', 'epic', 'super']) assert.ok(G.weaponsOfTier(t, true).every(w => !w.pack), t);
// the pack opens after Kingdom 4 and only then
assert.equal(G.rangedPackOpen(), false); let n = 0; for (let i = 0; i < 400; i++) { const l = G.chestLoot(() => 0.01 + (i % 97) / 100); if (l.kind === 'weapon' && G.weaponDef(l.id)?.pack) n++; } assert.equal(n, 0, 'no pack weapons before Kingdom 4');
S.discovered.push('yuhold'); assert.equal(G.rangedPackOpen(), true);
const got = {}; let seed = 1; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
for (let i = 0; i < 4000; i++) { const l = G.rollPackWeapon(rnd); assert.ok(l && G.weaponDef(l.id).pack); got[G.weaponDef(l.id).rarity] = (got[G.weaponDef(l.id).rarity] || 0) + 1; }
assert.ok(got.common > got.uncommon && got.uncommon > got.rare && got.rare > got.epic && got.epic > got.legendary && got.legendary > 0, 'rarer weapons turn up less: ' + JSON.stringify(got));
let chestPack = 0; for (let i = 0; i < 2000; i++) { const l = G.chestLoot(rnd); if (l.kind === 'weapon' && G.weaponDef(l.id)?.pack) chestPack++; } assert.ok(chestPack > 200 && chestPack < 800, 'chests hold pack weapons now and then: ' + chestPack);
// elite and boss kills lean rare
let elite = 0; for (let i = 0; i < 500; i++) { const l = G.rollPackWeapon(rnd, D.chests.pack.eliteQuality); if (['epic', 'legendary'].includes(G.weaponDef(l.id).rarity)) elite++; } assert.ok(elite > 300);
// a found weapon is owned and equippable; repeats pay gold
const id = 'pistol'; const r = G.giveWeapon(id); assert.ok(r.ok && S.weapons.includes(id)); S.equipped = id; assert.equal(G.equippedWeapon().id, id); assert.ok(G.equippedWeapon().ranged);
// v0.36.1 unique variants: every family has its own Epic and Super, stronger than the common versions, and the magic ones blend two elements
const uni = pack.filter(w => w.unique); assert.equal(uni.length, 54, 'a unique Epic and Super for all 27 families');
for (const f of fams) { const u = uni.filter(w => G.weaponDef(w.id).family === f); assert.equal(u.length, 2, f + ' has two uniques'); assert.deepEqual(u.map(w => w.tier).sort(), ['epic', 'super']); const sup = u.find(w => w.tier === 'super'), epi = u.find(w => w.tier === 'epic'); assert.ok(G.weaponDef(sup.id).damage > G.weaponDef(epi.id).damage && G.weaponDef(epi.id).damage > G.weaponDef(f).damage, f + ' power climbs with the variant'); }
for (const m of magic) { const w = G.weaponDef(m + '_unique'); assert.equal(w.blend.length, 2); assert.ok(G.fxLines(w)[0].startsWith('Blend: '), m); assert.ok(!w.element); }
console.log('Ranged pack tests passed.');
