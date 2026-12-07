// v0.18.6 The Applewick Story: Jon's thumb drive, six inn rescues, Annastasia, King Aldric's gifts, Brynjolf.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as G from '../js/state.js';
const rd = f => JSON.parse(fs.readFileSync(new URL('../data/' + f + '.json', import.meta.url), 'utf8'));
const files = fs.readdirSync(new URL('../data/', import.meta.url)).filter(f => f.endsWith('.json')).map(f => f.replace('.json', ''));
G.setData(Object.fromEntries(files.map(f => [f === 'businesses' ? 'biz' : f, rd(f)])));
globalThis.localStorage = { setItem() {}, getItem() { return null; } };
const crest = { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] };
const fresh = () => { G.setState(G.newState('T', 'H', crest)); return G.S; };
let S = fresh(); const D = G.D, W = D.world, AW = D.applewick;
// six jobs at the Windfall Inn only
const jobs = G.rescueOffers('inn', undefined, 'windfall_inn').filter(r => r.at === 'windfall_inn'); assert.equal(jobs.length, 6);
assert.ok(!G.rescueOffers('inn', undefined, 'cairn_inn').some(r => r.at), 'Windfall jobs stay at Windfall');
for (const r of jobs) { assert.ok(G.npcInfo(r.hostage), r.id); for (const c of r.captors) assert.ok(D.sprites.mobs[c.enemy] && G.enemyDef(c.enemy), c.enemy); const [x, y] = r.site; assert.ok(W.rows[y][x] !== 'H' && W.rows[y][x] !== '~', r.id + ' site is open ground'); }
for (const id of ['or_briar_lodge', 'or_apple_fort', 'or_gold_mansion']) { const p = G.plotDef(id); assert.ok(p.grant && G.blueprint(p.prebuilt), id); assert.match(G.plotWhy(p), /Not for sale/); }
const done = id => { G.acceptRescue(id); const st = G.rescueState(id); st.kills = G.captorTotal(id); };
// Jon's thumb drive and Bloom
assert.ok(!G.hasBloom()); assert.ok(G.giveDrive() && G.hasBloom() && S.inv.jons_thumb_drive === 1); assert.ok(!G.giveDrive());
S.land.plots.em_millrow = { since: 1, bp: null, stage: 0, done: false }; G.beds(); S.gold = 1000; assert.ok(G.plant('em_millrow', 0, 'radish').ok);
const before = G.bedDaysLeft(S.farm.beds.em_millrow[0]); assert.equal(G.waterAll(), 1); assert.equal(G.bedDaysLeft(S.farm.beds.em_millrow[0]), before - 1); assert.equal(G.waterAll(), 0, 'once a day');
// bandits: the lodge is yours
done('harrow_wick'); G.resolveRescue('harrow_wick', { role: 'role' }); assert.ok(S.flags.banditsBeaten && S.land.plots.or_briar_lodge?.done);
// rebels: freeing Annastasia drives them out and the Apple Fort (with its orchard) is yours; vikings have no property and no peace
S = fresh(); done('rebel_princess'); G.resolveRescue('rebel_princess', { role: 'return' }); assert.ok(S.flags.rebelsBeaten && S.land.plots.or_apple_fort?.done); assert.equal(G.blueprint('apple_fort').gives.apple, 4);
const vk = G.rescueDef('viking_smith'); assert.ok(vk.camp && vk.recurring && !vk.flag && !vk.diplomacy && !(vk.means || []).length); assert.ok(!D.land.plots.some(p => /viking/.test(p.id)));
for (let y = 301; y <= 305; y++) for (let x = 138; x <= 144; x++) assert.notEqual(W.rows[y][x], 'H');
// cossacks: a standing camp, peace only after both ladies are free, for 800 gold; then the Red Mansion trades
S = fresh(); for (const id of ['cossack_ilvara', 'cossack_kaelith']) assert.ok(G.rescueDef(id).camp && G.rescueDef(id).peace === 'cossackPeace');
assert.ok(!G.cossackReady()); assert.ok(!G.cossackDeal().ok); done('cossack_ilvara'); G.resolveRescue('cossack_ilvara', { role: 'return' }); assert.ok(!G.cossackReady());
done('cossack_kaelith'); G.resolveRescue('cossack_kaelith', { role: 'return' }); assert.ok(G.cossackReady()); S.gold = 799; assert.ok(!G.cossackDeal().ok); assert.ok(!S.flags.cossackPeace);
S.gold = 900; assert.ok(G.cossackDeal().ok && S.flags.cossackPeace && S.gold === 100); assert.ok(G.peaceOf(G.rescueDef('cossack_ilvara')));
assert.equal(D.biz.shops.red_mansion.needsFlag, 'cossackPeace'); assert.ok(!D.land.plots.some(p => /red_mansion|cossack/.test(p.id)), 'the Red Mansion is never yours');
for (const id of D.biz.shops.red_mansion.sells.flatMap(o => Object.keys(o.give))) assert.ok(G.item(id), id);
assert.ok(W.buildings.find(b => b.id === 'red_mansion') && G.npcInfo('ilya_voronin'));
// Annastasia: follow
S = fresh(); S.gold = 100; assert.match(G.recruitWhy('annastasia'), /Free them first/);
done('rebel_princess'); const res = G.resolveRescue('rebel_princess', { role: 'follow' }); assert.ok(res.ok && G.partyIds().includes('annastasia') && S.anna.bonus, res.msg);
assert.equal(G.kingStage(), 'secret'); const g0 = S.gold; assert.ok(G.kingPay()); assert.equal(S.gold, g0 + 15000); assert.ok(!G.kingPay());
assert.equal(G.dukeTitle(), 'Duke'); assert.equal(G.kingStage(), 'mansion'); assert.ok(G.kingMansion(true) && S.land.plots.or_gold_mansion?.done && S.inv.gold_mansion_key === 1); assert.equal(S.gold, g0 + 17000);
assert.equal(G.kingStage(), 'follower'); G.kingFollowerGift(); assert.equal(S.gold, g0 + 21000); assert.equal(G.kingStage(), '');
// her name takes a little off; a royal title a little more
assert.equal(G.deal(1000, 'property'), 800); assert.equal(G.deal(100), 90);
S.markbook.met.annastasia.bond.romance = true; assert.equal(G.kingStage(), 'royal'); assert.deepEqual(G.royalChoices(), ['prince', 'knight', 'lord']);
assert.ok(!G.kingRoyal('lady')); assert.ok(G.kingRoyal('prince')); assert.equal(G.dukeTitle(), 'Prince'); assert.equal(G.deal(1000, 'property'), 700);
assert.ok(G.setAnnaOutfit('annastasia_rose') && S.anna.outfit === 'annastasia_rose'); assert.ok(!G.setAnnaOutfit('nope'));
// Annastasia: home to her father, then she asks to join later; the court is a place she can wait
S = fresh(); done('rebel_princess'); G.resolveRescue('rebel_princess', { role: 'return' });
assert.equal(S.anna.state, 'court'); assert.equal(S.followers.waiting.annastasia, 'court'); assert.deepEqual(G.waitingSpot('annastasia'), [AW.court.x + ((G.followerList().findIndex(f => f.id === 'annastasia') % 3) - 1), AW.court.y]);
assert.ok(!G.recruitWhy('annastasia')); assert.ok(G.joinParty('annastasia') && S.anna.bonus);
// the smith: follower or thane, never a servant, gifts every few days
S = fresh(); S.gold = 1000; done('viking_smith'); assert.ok(G.resolveRescue('viking_smith', { role: 'follow' }).ok); assert.ok(G.partyIds().includes('brynjolf')); assert.ok(!S.crew.some(c => c.npc === 'brynjolf'));
S.time.day = 10; G.smithDawn(); assert.ok(S.smith.say && S.smith.weapon && S.smith.last === 10); const say = S.smith.say; S.time.day = 12; G.smithDawn(); assert.equal(S.smith.say, say, 'not again so soon'); S.time.day = 14; G.smithDawn(); assert.equal(S.smith.last, 14);
S = fresh(); S.gold = 1000; done('viking_smith'); G.resolveRescue('viking_smith', { role: 'thane' }); assert.equal(S.crew.find(c => c.npc === 'brynjolf').kind, 'thane'); assert.equal(S.gold, 1000 + 150 - 400);
// Lyceria women: standing in Lyceria and coin when they go home
S = fresh(); done('cossack_ilvara'); const k0 = S.emancipation.k2; const g1 = S.gold; G.resolveRescue('cossack_ilvara', { role: 'return' }); assert.equal(S.emancipation.k2, k0 + 3); assert.ok(S.gold >= g1 + 500 + 110);
// the whole thing survives a save
S = fresh(); done('harrow_nell'); G.resolveRescue('harrow_nell', { role: 'role' }); const copy = JSON.parse(JSON.stringify(S)); assert.ok(copy.anna && copy.smith);
console.log('applewick ok');
