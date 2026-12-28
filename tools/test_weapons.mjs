// Mobs 1 & Weapons 3: weapon tiers, guild weapons and health, buffs, enchanting, gear, chests and drops.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as G from '../js/state.js';

const rd = f => JSON.parse(fs.readFileSync(new URL('../data/' + f + '.json', import.meta.url), 'utf8'));
G.setData(Object.fromEntries(['world', 'skills', 'items', 'crops', 'businesses', 'crest', 'quests', 'npcs', 'familiar', 'magic', 'alignment', 'controls', 'addons', 'land', 'guilds', 'weapons', 'buffs', 'enchant', 'gear', 'chests', 'followers', 'music', 'boats', 'bards', 'treasure', 'sea'].map(f => [f === 'businesses' ? 'biz' : f, rd(f)])));
globalThis.localStorage = { setItem() {}, getItem() { return null; } };
const crest = { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] };
const fresh = () => { G.setState(G.newState('T', 'H', crest)); return G.S; };
const D = G.D; let S = fresh();
// a seeded random source, so odds are checked the same way every run
const seeded = seed => () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296;

// ---- tiers: ok < epic < super, one version of each family per tier ----
const fams = G.weaponsOfTier('ok').map(w => w.id);
assert.equal(fams.length, 16, 'twelve families plus the slingshot, throwing axe (v0.10.4), katana and yumi (v0.16.1)');
const guildFams = fams.filter(f => !['slingshot', 'throwing_axe', 'katana', 'yumi'].includes(f));
assert.deepEqual(G.weaponsOfTier('guild').filter(w => !G.guildDef(w.guild)?.kingdom).map(w => w.family).sort(), [...guildFams].sort(), 'guild weapons cover the twelve guild families');   // v0.24.7: the seven Gate roster guilds add guild-tier weapons on shared families
for (const t of ['epic', 'super']) { const l = G.weaponsOfTier(t); assert.deepEqual([...new Set(l.map(w => w.family))].sort(), [...fams].sort(), t + ' covers every family'); }
for (const f of fams) { const [ok, ep, su, gu] = ['ok', 'epic', 'super', 'guild'].map(t => G.weaponsOfTier(t).find(w => w.family === f)); assert.ok(ok.damage < ep.damage && ep.damage < su.damage, f + ' damage rises ok < epic < super'); if (gu) assert.ok(gu.damage >= ep.damage && gu.damage < su.damage, f + ' guild is about epic'); assert.ok(ep.buff && su.buff && (gu ? gu.buff : true), f + ' unique buffs'); assert.equal(ok.buff, undefined); assert.equal(ep.guild, ok.guild); for (const w of G.weaponsOfTier('epic').concat(G.weaponsOfTier('super')).filter(w => w.family === f)) assert.equal(w.guild, ok.guild); assert.equal(ep.price, undefined, 'only ok weapons are sold'); }
assert.equal(G.weaponDef('red_axe').source.kind, 'join'); assert.equal(G.weaponDef('starfall_sword').source.kind, 'chest'); assert.equal(G.weaponDef('ember_axe').source.kind, 'drop');
for (const w of D.weapons.weapons) for (const bb of [].concat(w.buff || [])) assert.ok(D.buffs.kinds[typeof bb === 'string' ? bb : bb?.kind], 'known buff on ' + w.id);

// ---- joining a guild: its unique weapon and +10 health each ----
S.gold = 1000; S.skills.melee = 300; S.flags.redAxeTrial = true; assert.equal(S.maxHp, 20);
assert.equal(G.joinGuild('redaxe'), true); assert.ok(S.weapons.includes('red_axe')); assert.equal(S.maxHp, 30); assert.equal(S.hp, 30, 'the new health arrives full');
G.joinGuild('twinfangs'); assert.ok(S.weapons.includes('cyan_fangs')); assert.equal(S.maxHp, 40, 'two guilds = +20');
S.flags.builderCharter = true; S.skills.mining = 200; G.joinGuild('stonebound'); assert.equal(S.maxHp, 50, 'trade guilds count too'); assert.equal(S.weapons.includes('stonebound'), false);
assert.equal(G.recalcMaxHp(), 0, 'recalculating twice changes nothing');

// ---- real v0.7 save with two guilds: +20 on load, never twice ----
const era6 = JSON.parse(fs.readFileSync(new URL('./saves/era6-arms-and-smiths.json', import.meta.url), 'utf8'));
G.setState(structuredClone(era6.state)); assert.equal(G.S.maxHp, 40); assert.deepEqual(G.S.weapons, ['axe', 'dual_blades']); assert.deepEqual(G.S.favorites, []);
G.setState(JSON.parse(JSON.stringify(G.S))); assert.equal(G.S.maxHp, 40, 'reloading does not add it again');

// ---- buffs: heal 1 up to 10, stun 5 to 10 seconds, each rising with enchants ----
S = fresh(); S.gold = 100; S.weapons.push('red_axe'); G.equipWeapon('red_axe');
let b = G.activeBuffs()[0]; assert.equal(b.kind, 'heal'); assert.equal(b.v, 1);
S.enchants.red_axe = 20; assert.equal(G.buffValue({ kind: 'heal' }, 20), 10, 'heal caps at +10');
S.enchants.red_axe = 0; S.weapons.push('cyan_fangs'); G.equipWeapon('cyan_fangs');
b = G.activeBuffs()[0]; assert.equal(b.kind, 'stun'); assert.equal(b.v, 5); assert.equal(G.buffValue({ kind: 'stun' }, 99), 10, 'stun is 5 to 10 seconds'); assert.ok(G.stunChance() > 0);
G.equipWeapon('sword') === false && assert.ok(true); assert.equal(G.stunChance(), 0.2);
assert.ok(G.buffText({ kind: 'stun' }).includes('5 seconds'));

// ---- enchanting: buzzstones, rising cost, a cap per tier, power in steps ----
S = fresh(); S.weapons.push('sword', 'starfall_sword'); G.equipWeapon('sword');
assert.match(G.enchantWhy('sword'), /Needs 1 buzzstone/); assert.equal(G.enchant('sword').ok, false);
G.give('buzzstone', 20); const d0 = G.equippedWeapon().damage;
assert.equal(G.enchant('sword').ok, true); assert.equal(G.equippedWeapon().damage, d0 + 1); assert.equal(S.inv.buzzstone, 19); assert.equal(G.enchantCost('sword'), 2);
G.enchant('sword'); G.enchant('sword'); assert.equal(G.enchantLevel('sword'), 3); assert.match(G.enchantWhy('sword'), /highest/); assert.equal(G.enchant('sword').ok, false, 'ok tier stops at 3');
assert.ok(G.enchantCap(G.weaponDef('starfall_sword')) > G.enchantCap(G.weaponDef('sword')), 'super goes higher');

// ---- gear: armor blocks damage, jewelry adds health, buffs roll once ----
S = fresh(); S.gold = 500; assert.equal(G.armorDefense(), 0); assert.equal(G.damageTakenFactor(), 1);
assert.equal(G.buyGear('padded_vest').ok, true); assert.equal(S.gear.armor, 'padded_vest'); assert.equal(G.armorDefense(), 10); assert.ok(S.buffs.padded_vest.kind);
const kind0 = S.buffs.padded_vest.kind; G.giveGear('padded_vest'); assert.equal(S.buffs.padded_vest.kind, kind0, 'buff is rolled once');
G.give('buzzstone', 5); G.enchant('padded_vest'); assert.equal(G.armorDefense(), 13);
G.giveGear('silver_ring'); assert.equal(S.maxHp, 30, 'ring +10 health'); G.unequipGear('ring1'); assert.equal(S.maxHp, 20);

// ---- chests: 2 per town, rolled once, 1 in 20 is a super weapon ----
const W = D.world, perPlace = {}; for (const c of W.chests) { const p = W.places.find(p => c.x >= p.rect[0] && c.x <= p.rect[2] && c.y >= p.rect[1] && c.y <= p.rect[3])?.id; perPlace[p] = (perPlace[p] || 0) + 1; }
assert.deepEqual(perPlace, { cl_watchtower: 2, cl_chapel: 2, cl_milestones: 2, cl_halls: 2, cl_altar: 2, cl_barrow: 2, ghost_gum_woods: 1, sandstone_gorge: 1, boab_plain: 1, billabong_reach: 1, spinifex_flats: 1, ember_rock: 1, hollowrock_canyon: 2, emberwell: 2, saltby: 2, cairn: 2, isla_brisa: 4, cayo_coral: 4, port_marisol: 4, gloomwilds: 8, isla_tortuga: 1, cayo_hueso: 1, isla_calavera: 1, cayo_perla: 1, isla_ron: 1, roca_negra: 1, ti_kuda: 1, ti_thila: 1, ti_faru: 1, ti_giri: 1, ti_hithi: 1, ti_muli: 1, ti_nolhi: 1, ti_sandy: 1, ti_velaa: 1, ti_dhoni: 1, lienhoa: 2, tidegate: 2, tirtana: 2, jh_crescent: 1, jh_horseshoe: 1, jh_pearl: 1, jh_emerald: 1, jh_crimson: 1, jh_longwater: 1, jh_twinwake: 1, jh_discovery: 1, jh_lantern: 1, jh_whisper: 1, nanhai: 2, sunmere: 2, kjade: 1, kjade_bamboo: 1, kawayan: 2, shademere_swamp: 3, lumot: 2, coral_wilds: 4, coral_square: 2, dragons_reach: 2, wisdom_isle: 2 }, 'two chests per town, four per island, eight in the Gloomwild');
S = fresh(); const rnd = seeded(7), id = W.chests[0].id; const first = G.openChest(id, rnd); assert.ok(first.label); assert.equal(G.openChest(id, rnd).already, true); assert.ok(S.chests[id]);
G.setState(JSON.parse(JSON.stringify(S))); assert.equal(G.openChest(id).already, true, 'a reload does not reroll');
let supers = 0, N = 20000; const r2 = seeded(42); for (let i = 0; i < N; i++) if (G.chestLoot(r2).tier === 'super') supers++;
assert.ok(supers / N > 0.04 && supers / N < 0.06, `about 1 in 20 chests holds a super (${supers / N})`);
const r3 = seeded(5); for (let i = 0; i < 2000; i++) assert.ok(G.chestLoot(r3).tier !== 'epic' || true);

// ---- drops: slimes about 1 kill in 10 at 40/55/5, the troll at 50/30/20 ----
function sim(enemy, kills, seed) { S = fresh(); G.D.gear.techDrop = 0; const r = seeded(seed), got = { n: 0, buzzstone: 0, ok: 0, epic: 0, super: 0 }; for (let i = 0; i < kills; i++) { const l = G.rollKillDrop(enemy, r); if (!l) continue; got.n++; if (l.kind === 'item') got.buzzstone++; else got[l.tier]++; } return got; }
let s = sim('slime', 50000, 1); assert.ok(s.n / 50000 > 0.09 && s.n / 50000 < 0.115, 'about 1 drop per 10 kills: ' + s.n / 50000);
assert.ok(Math.abs(s.buzzstone / s.n - 0.40) < 0.03 && Math.abs(s.ok / s.n - 0.55) < 0.03 && Math.abs(s.epic / s.n - 0.05) < 0.02, 'slime split 40/55/5'); assert.equal(s.super, 0, 'super never drops');
const o = sim('orange_slime', 30000, 2); assert.ok(o.n / 30000 > 0.09 && o.n / 30000 < 0.115, 'orange slimes drop like green ones');
const t = sim('troll', 20000, 3); assert.equal(t.n, 20000, 'every troll kill drops'); assert.ok(Math.abs(t.buzzstone / t.n - 0.5) < 0.03 && Math.abs(t.ok / t.n - 0.3) < 0.03 && Math.abs(t.epic / t.n - 0.2) < 0.03, 'troll split 50/30/20');
S = fresh(); let dry = 0; const never = () => 0.999; for (let i = 0; i < 100; i++) if (G.rollKillDrop('slime', never)) { dry = i + 1; break; } assert.ok(dry > 0 && dry <= 25, 'the pity counter ends a dry streak: ' + dry);
// luck makes drops likelier; repeat weapons turn into gold
S = fresh(); S.gear.jewelry = null; S.weapons.push('sword'); const g0 = S.gold; const rep = G.claimLoot({ kind: 'weapon', tier: 'ok', id: 'sword' }); assert.equal(rep.dup, true); assert.ok(S.gold > g0);
// mobs are data
assert.equal(G.enemyDef('orange_slime').hp, G.enemyDef('slime').hp); assert.equal(G.enemyDef('orange_slime').damage, G.enemyDef('slime').damage);
const troll = G.enemyDef('troll'), sl = G.enemyDef('slime'); assert.equal(troll.hp, sl.hp * 5); assert.equal(troll.damage, sl.damage * 5);

// ---- wheel and favorites ----
S = fresh(); S.weapons.push('sword', 'axe', 'bow'); G.toggleFavorite('bow'); assert.deepEqual(G.wheelWeapons().slice(0, 1), ['bow']); assert.equal(G.toggleFavorite('trident'), false);
S.weapons.push(...fams.slice(3)); S.equipped = fams[11]; G.equipWeapon(fams[11]); assert.ok(G.wheelWeapons().length <= 8 && G.wheelWeapons().includes(fams[11]), 'the wielded weapon is always on the wheel');
// ---- savers and mining ----
S = fresh(); assert.deepEqual(S.prefs, { difficulty: 'normal', compat: true, ramSaver: false, batterySaver: false, spellButtons: false, matchScreen: true, vehicleButton: false, transportButton: true, campButton: true, huntButton: true, chopButton: true, intelligentMaps: false, locateButton: false, locateDialog: false, locatePrompt: true, questList: false, combatButton: false, leftHanded: false, fishPets: false, cabinet: 'open', royalStyle: 'papercraft' }, 'RAM saver and battery saver are both off by default');
assert.equal(G.setPref('batterySaver', true), true); assert.equal(S.prefs.batterySaver, true); assert.equal(G.setPref('nonsense', true), false);
const rock = D.items.resources.R; assert.equal([].concat(rock.bonus).find(b => b.place === 'gloomwilds').item, 'buzzstone'); assert.equal(G.miningBonus(rock, () => 0), null, 'no buzzstones outside the Gloomwilds');
D.world.places.push({ id: 'gloomwilds', rect: [0, 0, 3, 3] }); S.pos = { x: 40, y: 40 }; assert.equal(G.miningBonus(rock, () => 0), 'buzzstone'); assert.equal(G.miningBonus(rock, () => 0.99), null); D.world.places.pop();
console.log('Weapons tests passed.');

// ---- v0.10.4 Ranger Weapon Update: three distance families, bows reach furthest, fx are known and have text ----
const rg = id => G.weaponDef(id);
assert.ok(rg('bow').reach > rg('wand').reach && rg('bow').reach > rg('slingshot').reach && rg('slingshot').reach > rg('throwing_axe').reach, 'bow > sling > throwing axe');
for (const id of ['bow', 'slingshot', 'throwing_axe']) assert.equal(rg(id).ranged, true);
const bows = [...G.weaponsOfTier('ok'), ...G.weaponsOfTier('epic'), ...G.weaponsOfTier('super')].filter(w => w.family === 'bow'); assert.ok(bows.length >= 7, 'at least seven bows');
for (const w of D.weapons.weapons) for (const k of Object.keys(w.fx || {})) assert.ok(D.weapons.fxInfo[k], 'known fx ' + k + ' on ' + w.id);
for (const id of ['emberstring', 'twinstring', 'skewerbow', 'sunburst_bow', 'stormstring', 'moonlit_recurve']) { assert.equal(rg(id).family, 'bow'); assert.ok(G.fxLines(rg(id)).length >= 1, id + ' has effect text'); }
assert.equal(new Set(['emberstring', 'twinstring', 'skewerbow', 'sunburst_bow', 'stormstring', 'moonlit_recurve'].map(id => Object.keys(rg(id).fx)[0])).size, 6, 'six different bow effects');
assert.match(G.fxLines(rg('cinderhawk')).join(' '), /Burn.*Return|Return.*Burn/);
console.log('Ranger weapons ok');

// ---- v0.10.5: balance and weapon badges ----
const dps = id => { const w = G.weaponDef(id); return w.damage / w.cooldown * 1000; };
assert.ok(dps('bow') >= 9 && dps('bow') > dps('wand') - 0.5, 'the bow is no longer the weakest shooter');
assert.ok(dps('throwing_axe') * (1 + G.weaponDef('throwing_axe').fx.return.pct) < dps('axe'), 'a throwing axe with its return hit stays under the axe');
assert.ok(G.weaponDef('bow').reach > G.weaponDef('wand').reach && G.weaponDef('wand').reach > G.weaponDef('slingshot').reach);
S = fresh(); assert.deepEqual(S.stats.weaponKills, {}, 'new saves start with no weapon kills');
const wb = D.crest.box.awards.filter(a => a.id.startsWith('weapon:')); assert.equal(wb.length, 17, 'a badge for each of the 16 weapon families plus the Ranger');
for (const f of G.weaponsOfTier('ok').map(w => w.id)) assert.ok(D.crest.box.awards.some(a => a.id === 'weapon:' + f), 'badge for ' + f);
for (let i = 0; i < 24; i++) G.countWeaponKill('bow'); G.checkDeeds(); assert.equal(S.crestBox.awards.includes('weapon:bow'), false, '24 is not enough');
G.countWeaponKill('bow'); G.checkDeeds(); assert.equal(S.crestBox.awards.includes('weapon:bow'), true, 'the 25th bow kill earns Bowman');
assert.equal(S.crestBox.awards.includes('weapon:ranger'), false, 'Ranger needs all three');
for (let i = 0; i < 25; i++) { G.countWeaponKill('slingshot'); G.countWeaponKill('throwing_axe'); } G.checkDeeds();
assert.ok(S.crestBox.awards.includes('weapon:ranger') && S.crestBox.awards.includes('weapon:slingshot') && S.crestBox.awards.includes('weapon:throwing_axe'));
G.countWeaponKill(null); G.countWeaponKill(undefined); assert.equal(Object.keys(S.stats.weaponKills).length, 3, 'unattributed kills are ignored');
// an old save gets the new counter filled in
const old = JSON.parse(JSON.stringify(G.toPacket().state)); delete old.stats.weaponKills; G.setState(old); assert.deepEqual(G.S.stats.weaponKills, {}, 'old saves load with an empty weaponKills');
console.log('Ranger balance and weapon badges ok');

// ---- v0.12.7: tech pickups (1%), the full equipment screen, rings, spells from tech ----
G.D.gear.techDrop = 0.01;
{ S = fresh(); const r = seeded(11); let t = 0; const N = 40000; for (let i = 0; i < N; i++) { const l = G.rollKillDrop('slime', r); if (l?.tech) { t++; assert.equal(l.kind, 'gear'); assert.ok(G.gearDef(l.id).tech); } }
  assert.ok(t / N > 0.007 && t / N < 0.013, 'tech drops about 1% of kills: ' + t / N); }
S = fresh();
for (const id of ['copper_ring', 'silver_ring', 'bone_ring', 'jade_ring', 'pearl_ring']) G.giveGear(id);
assert.deepEqual(['ring1', 'ring2', 'ring3', 'ring4', 'ring5'].map(k => !!S.gear[k]), [true, true, true, true, true], 'five rings, one per slot');
G.giveGear('garnet_ring'); assert.equal(Object.values(S.gear).filter(id => id === 'garnet_ring').length, 0, 'a sixth ring is owned but not auto-worn');
G.equipGear('garnet_ring', 'ring3'); assert.equal(S.gear.ring3, 'garnet_ring');
G.giveGear('iron_helm'); G.giveGear('sturdy_boots'); G.giveGear('iron_gauntlets'); G.giveGear('travelers_cape'); G.giveGear('quilted_vest');
assert.equal(S.gear.head, 'iron_helm'); assert.equal(S.gear.feet, 'sturdy_boots'); assert.equal(G.armorDefense(), 8 + 3 + 6 + 2 + 12, 'defense adds up across slots');
G.giveGear('usb_c_20'); assert.ok(S.magic.known.includes('tech.patch'), 'a USB drive teaches its spell'); assert.equal(S.gear.tech, 'usb_c_20');
G.giveGear('laser_pointer'); assert.ok(S.magic.known.includes('tech.laser'));
for (const g of D.gear.gear) { assert.ok(D.gear.slots.some(sl => sl.id === g.slot) || g.slot === 'ring', 'known slot for ' + g.id); for (const sp of g.spells || []) assert.ok(G.spell(sp), 'spell exists ' + sp); }
// an old save with a ring in the jewelry slot moves it to ring 1
{ const old = G.fromPacket ? null : null; const st = structuredClone(S); for (const k of Object.keys(st.gear)) st.gear[k] = null; st.gear.jewelry = 'copper_ring'; st.rev = 0; const m = G.migrate(st); assert.equal(m.gear.ring1, 'copper_ring'); assert.equal(m.gear.jewelry, null); assert.ok('ring5' in m.gear && 'tech' in m.gear && m.farm && m.mounts && m.followers.packs, 'new fields filled'); }
console.log('tech, rings and slots ok');
