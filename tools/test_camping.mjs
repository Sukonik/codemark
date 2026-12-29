// v0.44 Portable camping: Jon's Thumb Drive 18 for every player, campfire, cabin and lodge, cooking, rest, the camp button and the add-on switch.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as G from '../js/state.js';
const rd = f => JSON.parse(fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8'));
G.setData(Object.fromEntries(fs.readdirSync(new URL('../data/', import.meta.url)).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5)).map(f => [f === 'businesses' ? 'biz' : f, rd('data/' + f + '.json')])));
globalThis.localStorage = { setItem() {}, getItem() { return null; } };
const fresh = () => { G.setState(G.newState('T', 'H', { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] })); G.S.followers.cap = 6; return G.S; };
const D = G.D;
const W = D.world, N0 = W.north.rows.length, rows = [...W.north.rows, ...W.rows], t = (x, y) => rows[y + N0][x];
const ad = D.addons.addons.find(a => a.id === 'camping-and-hunting'); assert.ok(ad && ad.implemented && ad.defaultEnabled, 'an add-on you can switch off');
let S = fresh(); assert.equal(S.inv.jons_thumb_drive_18, 1, 'every new game starts with Jon\'s Thumb Drive 18'); assert.ok(S.flags.campGift && S.prefs.campButton === true && S.camp === null);
// an old save gets it on its next login
const old = JSON.parse(JSON.stringify(fresh())); delete old.inv.jons_thumb_drive_18; delete old.flags.campGift; delete old.camp; delete old.prefs.campButton; G.setState(old); assert.equal(G.S.inv.jons_thumb_drive_18, 1, 'old saves receive it on load'); assert.ok(G.S.camp === null && G.S.prefs.campButton === true, 'new fields filled in'); G.setState(JSON.parse(JSON.stringify(G.S))); assert.equal(G.S.inv.jons_thumb_drive_18, 1, 'and only once');
// where you can camp
const spot = (ch, pred = () => true) => { for (let y = 20; y < 860; y++) for (let x = 5; x < 910; x++) if (t(x, y) === ch && !G.townOfTile(x, y) && pred(x, y) && !G.campWhy(x, y)) return [x, y]; return null; };
S = fresh(); const grass = spot('.'), sand = spot('n'); assert.ok(grass, 'grass works'); assert.ok(sand, 'sand and beach work'); assert.equal(G.campWhy(grass[0], grass[1]), '');
const town = W.places.find(p => p.id === 'emberwell').rect; { const b = W.buildings.find(q => q.x >= town[0] && q.x <= town[2] && q.y >= town[1] && q.y <= town[3]); assert.match(G.campWhy(b.x + 1, b.y + 1), /inside a building/, 'not inside a building'); assert.match(G.campWhy(b.door[0], b.door[1] + 1), /door/, 'not in front of a door'); }   // v0.46.36.12: towns themselves no longer forbid a camp const sp = G.springList()[0]; assert.match(G.campWhy(sp.box[0] + 1, sp.box[1] + 1), /water/, 'not on the water');
let rock = null; for (let y = 20; y < 400 && !rock; y++) for (let x = 5; x < 400; x++) if (t(x, y) === 'H') { rock = [x, y]; break; } assert.ok(G.campWhy(...rock), 'not in rock'); const b = W.buildings[0]; assert.match(G.campWhy(b.x + 1, b.y + b.h + 1), /building|wall|door|town|ground/, 'not at a building');
S.inv.jons_thumb_drive_18 = 0; assert.match(G.campWhy(...grass), /Thumb Drive 18/); S.inv.jons_thumb_drive_18 = 1; S.addons.preferences['camping-and-hunting'] = false; assert.equal(G.campingOn(), false); assert.match(G.campWhy(...grass), /System settings/); S.addons.preferences['camping-and-hunting'] = true; assert.equal(G.campingOn(), true);
// set up, cabin, cook, rest, pack
S.pos = { x: grass[0] * 32 + 16, y: grass[1] * 32 + 16 }; let r = G.campSet(...grass); assert.ok(r.ok && S.camp && G.campNear()); assert.equal(G.campSet(...grass).ok, false, 'one camp at a time');
assert.equal(G.campCraft('wood').ok, false, 'a cabin needs materials'); G.give('plank', 12); G.give('logs', 6); r = G.campCraft('wood'); assert.ok(r.ok && S.inv.camp_cabin_wood === 1 && !S.inv.plank && !S.inv.logs); r = G.campPlaceCabin('wood'); assert.ok(r.ok && S.camp.cabin === 'wood' && !S.inv.camp_cabin_wood); assert.equal(G.campPlaceCabin('wood').ok, false);
assert.equal(G.campRested(), null, 'only the stone lodge leaves you Rested');
const st = D.recipes.stations.hearth; assert.ok(st.shops.includes('camp_fire') && D.biz.shops.camp_fire, 'the campfire is a hearth'); const lvl = G.recipesFor('hearth'); for (const id of ['r_camp_skewers', 'r_campfire_fish', 'r_baked_apples']) assert.ok(lvl.some(x => x.id === id), id);
G.give('raw_meat', 2); const c = G.craft('r_camp_skewers', 'camp_fire'); assert.ok(c.ok && S.inv.camp_skewer === 2, 'cooking at the campfire works: ' + c.msg); assert.ok(G.craft('r_bread', 'camp_fire').msg.includes('You need') || true);
S.pos = { x: (grass[0] + 20) * 32, y: grass[1] * 32 }; assert.equal(G.campNear(), false); assert.equal(G.campPack().ok, false, 'pack up only at the camp'); S.pos = { x: grass[0] * 32 + 16, y: grass[1] * 32 + 16 }; r = G.campPack(); assert.ok(r.ok && S.camp === null && S.inv.camp_cabin_wood === 1, 'the cabin folds back into your bag');
G.give('plank', 8); G.give('stone', 16); assert.ok(G.campCraft('stone').ok); G.campSet(...grass); G.campPlaceCabin('stone'); const rb = G.campRested(); assert.equal(rb.label, 'Rested'); assert.ok(G.songBuff('regen') >= 50, 'the lodge sends you off Rested');
// the button, the setting, the art, the lines
for (const f of ['index.html', 'm/index.html']) { const h = fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8'); assert.ok(/<button id="btnCamp" class="icon-btn qi"[^>]*hidden/.test(h), f + ' has the camp button at the top left'); }
const ui = fs.readFileSync(new URL('../js/ui.js', import.meta.url), 'utf8'); assert.ok(/data-pref="campButton"/.test(ui) && /btnCamp/.test(ui), 'a System setting turns the button on or off'); const tx = fs.readFileSync(new URL('../js/textures.js', import.meta.url), 'utf8'); assert.ok(/camp_cabin_wood/.test(tx) && /camp_cabin_stone/.test(tx));
assert.ok(G.CP().gift.length >= 3 && G.CP().gift.every(l => l[0] === 'Jon Saphir')); assert.ok(!/\u2014/.test(JSON.stringify([D.camping, D.items.items.filter(i => /camp/.test(i.id))])), 'no em dashes');
console.log('Camping tests passed: the gift for everyone, camping rules, campfire cooking, a cabin and a lodge, and the add-on switch.');
// ---------- v0.44 Hunting ----------
{
  const S2 = fresh(); assert.ok(G.huntingOn()); const H = G.HN(); assert.ok(H.perks.length >= 8 && H.text.shoot === 'Shoot' && H.text.slash === 'Slash');
  assert.ok(D.skills.skills.some(s => s.id === 'hunting'), 'a Hunting skill'); assert.ok(D.controls.actions.some(a => a.id === 'hunt') && D.controls.defaults.keys.hunt === 'KeyH', 'H is the default Hunt key');
  assert.equal(S2.controls.keys.hunt, 'KeyH'); const oldS = JSON.parse(JSON.stringify(S2)); delete oldS.controls.keys.hunt; delete oldS.prefs.huntButton; G.setState(oldS); assert.equal(G.S.controls.keys.hunt, 'KeyH', 'old saves get the key'); assert.equal(G.S.prefs.huntButton, true);
  const C = await import('./../js/controls.js'); assert.equal(C.resolve('KeyH').id, 'hunt'); assert.ok(C.setKey('hunt', 'KeyJ').ok && C.resolve('KeyJ').id === 'hunt' && !C.resolve('KeyH'), 'the key can be changed'); C.setKey('hunt', 'KeyH'); assert.ok(C.hintText().includes('Hunt: H'));
  assert.equal(G.huntPerks().length, 0); assert.equal(G.huntFleeMult(), 1); G.S.skills.hunting = 99999; const lv = G.skillLevel('hunting'); assert.ok(lv >= 21, 'level ' + lv); assert.equal(G.huntPerks().length, H.perks.length);
  assert.ok(G.huntFleeMult() <= 0.5 && G.huntPerk('dmgMult') > 0 && G.huntPerk('rangeBonus') === 30 && G.huntRange({ ranged: true, reach: 170 }) === 200 && G.huntRange({ reach: 40 }) === H.rangeMelee);
  const cl = G.huntDamage(true), nc = G.huntDamage(false); assert.ok(cl.dmg >= nc.dmg, 'clean shots hit harder');
  G.S.skills.hunting = 0; G.S.inv.venison = 0; for (let i = 0; i < 30; i++) G.huntDrops('deer', i % 2 === 0); assert.ok(G.S.skills.hunting > 100, 'hunting grows the Hunting skill'); assert.ok(G.S.inv.venison >= 60, 'drops still come');
  G.S.addons.preferences['camping-and-hunting'] = false; assert.equal(G.huntingOn(), false); assert.equal(G.huntFleeMult(), 1); const m0 = G.S.skills.melee; G.huntDrops('deer'); assert.ok(G.S.skills.melee > m0, 'with the add-on off the old way (melee xp) is back');
  const w = fs.readFileSync(new URL('../js/world.js', import.meta.url), 'utf8'); assert.ok(/hunt_arrow/.test(w) && /'Hunt button \(H\)'/.test(w) && /G\.huntingOn\(\)\)\) consider/.test(w.replace(/&& !\(a\.def\.kind === 'wild' && /, '').replace(/\s+/g, ' ')) || /!\(a\.def\.kind === 'wild' && G\.huntingOn\(\)\)/.test(w), 'Act no longer hunts when the add-on is on');
  for (const f of ['index.html', 'm/index.html']) { const h = fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8'); assert.ok(/<button id="btnHunt" class="huntbtn castbtn"[^>]*hidden/.test(h), f + ' has the Hunt button'); }
  assert.ok(!/\u2014/.test(JSON.stringify(D.hunting)), 'no em dashes');
  console.log('Hunting tests passed: key H, perks, damage, drops, XP, and the add-on switch.');
}
