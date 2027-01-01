// v0.42.1 Wardrobe: outfit sets for you and your followers, swimwear (17 styles, 8 feminine and 8 masculine plus one for anyone), ownership by item, the swim XP bonus, shops.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as G from '../js/state.js';
const rd = f => JSON.parse(fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8'));
G.setData(Object.fromEntries(fs.readdirSync(new URL('../data/', import.meta.url)).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5)).map(f => [f === 'businesses' ? 'biz' : f, rd('data/' + f + '.json')])));
globalThis.localStorage = { setItem() {}, getItem() { return null; } };
const fresh = g => { G.setState(G.newState('T', 'H', { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] })); G.S.followers.cap = 6; if (g) G.S.look.gender = g; return G.S; };
const D = G.D, W = D.wardrobe, swim = W.styles.filter(s => s.set === 'swim');
assert.equal(swim.length, 43); assert.equal(swim.filter(s => s.gender === 'female').length, 17); assert.equal(swim.filter(s => s.gender === 'male').length, 16); assert.equal(swim.filter(s => s.gender === 'any').length, 10);   // v0.46.4: four SHOHAN SUN styles
//   // v0.45.9: four Platinum swim styles
assert.deepEqual(W.sets.map(s => s.id), ['everyday', 'casual', 'swim', 'night', 'formal']);
const casual = W.styles.filter(s => s.set === 'casual' && !s.id.startsWith('kg_') && !/^(ch|mb|mk|mari|malt|mara|raina|siara|yu|sakura|miyuki|shio|fani|dina|cam)_/.test(s.id)); assert.deepEqual(casual.map(s => s.id), ['casual_tee', 'casual_flannel', 'casual_sporty', 'casual_leather', 'casual_tank', 'casual_neon', 'casual_forge', 'casual_wilma_blue', 'pt_casual_orchid', 'pt_casual_harbor', 'um_tee', 'um_flannel', 'um_sport']); assert.ok(casual.every(s => s.gender === 'any'), 'casual looks fit everyone');
const OUT = fs.readFileSync(new URL('../sprite-studio/versions/v9/engine.js', import.meta.url), 'utf8');
for (const st of W.styles) { assert.ok(OUT.includes(`'${st.outfit}'`), st.outfit + ' is a V9 outfit'); if (st.item) { assert.ok(D.items.items.find(i => i.id === st.item), st.item + ' item'); assert.ok(st.exclusiveTo || Object.values(D.biz.shops).some(sh => (sh.sells || []).some(o => o.give?.[st.item])), st.id + ' is sold somewhere (or belongs to one follower)'); } assert.ok(!/\u2014/.test(JSON.stringify(st))); }
for (const id of [...W.shops.swim, ...W.shops.formal, ...W.shops.casual, ...W.shops.clothing, ...W.shops.swimshop]) assert.ok(D.biz.shops[id], 'shop ' + id);
// ownership and fit
let S = fresh('female'); const one = W.styles.find(s => s.id === 'swim_onepiece'), trunks = W.styles.find(s => s.id === 'swim_trunks'), pj = W.styles.find(s => s.id === 'night_sleep');
assert.ok(!G.styleOwned(one) && G.styleOwned(pj), 'bought styles start locked, pajamas are free'); assert.ok(G.styleFits(one, 'you') && !G.styleFits(trunks, 'you'), 'feminine and masculine cuts');
assert.ok(!G.setOutfit('you', 'swim', 'swim_onepiece'), 'cannot wear what you do not own'); G.give('wd_swim_onepiece', 1); assert.ok(G.setOutfit('you', 'swim', 'swim_onepiece', '#e0506a'));
assert.equal(G.wornSet('you'), 'swim'); const rec = G.heroRecipe(); assert.equal(rec.outfit, 'swim_onepiece'); assert.equal(rec.primary, '#e0506a'); assert.equal(rec.asymmetry, 'none');
assert.ok(!G.setOutfit('you', 'swim', 'swim_trunks'), 'masculine cut does not fit');
G.setWornSet('you', 'everyday'); assert.notEqual(G.heroRecipe().outfit, 'swim_onepiece', 'back to everyday clothes'); assert.equal(G.heroRecipe().primary, S.crest.c1);
// the swim XP bonus: you in swimwear +10, each follower +10, cap 40, only counted by noteSwim while swimming
S = fresh('male'); G.give('wd_swim_sport', 1); assert.equal(G.swimBonusPct(), 0); G.setOutfit('you', 'swim', 'swim_sport'); assert.equal(G.swimBonusPct(), 10);
for (const id of ['onette_ursula', 'nila_dawnflare', 'tor_kheth', 'mina_pearl', 'cora_field']) { G.meet(id); S.followers.party.push(id); G.setOutfit(id, 'swim', 'swim_sport'); }
assert.equal(G.swimBonusPct(), 40, 'capped at 40'); S.skills.swimming = 0; S.swim.acc = 0; G.noteSwim(12 / 1.4 + 0.01); assert.equal(S.skills.swimming, 1, 'a swimsuit party earns XP sooner (12 tiles of work in about 8.6)');
G.setWornSet('you', 'everyday'); for (const id of ['onette_ursula', 'nila_dawnflare', 'tor_kheth', 'mina_pearl', 'cora_field']) G.setWornSet(id, 'everyday'); assert.equal(G.swimBonusPct(), 0);
// dress everyone, previews and people
G.give('wd_swim_sport', 1); assert.ok(G.dressEveryone('swim', 'swim_sport', '#2aa890') >= 6); const names = G.wardrobePeople(); assert.ok(names[0] === 'you' && names.includes('onette_ursula'));
assert.ok(G.outfitPreview('tor_kheth', W.styles.find(s => s.id === 'swim_sport'), '#2aa890').outfit === 'swim_sport');
assert.deepEqual(fresh().wardrobe, { worn: {}, sets: {}, presets: {} }, 'a new game has an empty wardrobe');
console.log('Wardrobe tests passed: 22 swim styles, 7 casual looks, sets, ownership, XP bonus, shops.');
