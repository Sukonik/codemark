// v0.42.6 Deepstone Manor and the jeweler: a buyable dwarven manor that pays rent, the king thanks you, and Ilsa Brightvein gifts unique enchanted jewelry every few days.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as G from '../js/state.js';
const rd = f => JSON.parse(fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8'));
G.setData(Object.fromEntries(fs.readdirSync(new URL('../data/', import.meta.url)).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5)).map(f => [f === 'businesses' ? 'biz' : f, rd('data/' + f + '.json')])));
globalThis.localStorage = { setItem() {}, getItem() { return null; } };
const fresh = () => { G.setState(G.newState('T', 'H', { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] })); G.S.followers.cap = 6; return G.S; };
const D = G.D, W = D.world, N0 = W.north.rows.length, rows = [...W.north.rows, ...W.rows], t = (x, y) => rows[y + N0][x];
const plot = D.land.plots.find(p => p.id === 'hd_deepstone_manor'), bp = G.blueprint('deepstone_manor'), jb = W.buildings.find(b => b.id === 'hd_jeweler'), ilsa = D.npcs.npcs.find(n => n.id === 'ilsa_brightvein');
assert.ok(plot && bp && jb && ilsa && D.sprites.people.ilsa_brightvein, 'manor, blueprint, jeweler, Ilsa and her art exist');
const hd = W.places.find(p => p.id === 'hammerdeep').rect; const [mx, my, mw, mh] = plot.rect; assert.ok(mx >= hd[0] && mx + mw <= hd[2] && my >= hd[1] && my + mh <= hd[3], 'the fort is in Deepstone'); assert.ok(plot.size === 'estate' && plot.price === 6400, 'a large, expensive castle');
for (let y = my - 1; y <= my + mh; y++) for (let x = mx - 1; x <= mx + mw; x++) assert.ok('%:'.includes(t(x, y)), `manor ground ${x},${y} is open floor`);
for (const b of W.buildings) if (b.id !== jb.id) assert.ok(b.x + b.w + 1 < mx || b.x > mx + mw || b.y + b.h + 1 < my || b.y > my + mh, b.id + ' does not overlap the fort');
for (const c of W.chests) assert.ok(c.x < mx - 1 || c.x > mx + mw || c.y < my - 1 || c.y > my + mh, 'no chest inside the fort');
assert.ok(jb.y + jb.h < 608 && my > 608 && Math.abs((jb.x + jb.w / 2) - (mx + mw / 2)) <= 4, 'the jeweler is across the street (road y 608) from the fort door'); assert.ok('%:'.includes(t(jb.door[0], jb.door[1] + 1)) && t(jb.door[0], 608) === ':', 'the jeweler door opens toward the street');
assert.equal(bp.look, 'c_albania', 'the Albanian stone-tower castle look'); assert.ok(bp.income >= 50, 'the fort pays rent'); assert.ok(D.biz.shops.hd_jeweler.buys.includes('cut_ruby'));
// the quest and the thanks
let S = fresh(); S.flags.hammerdeepOpen = true; S.gold = 10000; const q = D.quests.quests.find(x => x.id === 'ilsa_manor'); assert.equal(q.giver, 'ilsa_brightvein'); assert.ok(G.questAvailable(q));
S.pos = { x: (mx + 6) * 32 + 16, y: (my + mh + 1) * 32 + 16 }; assert.equal(G.plotWhy(plot), ''); const day = S.time.day; G.buyPlot('hd_deepstone_manor'); assert.equal(plot.title, 'Lord of Deepstone'); assert.ok(S.land.plots.hd_deepstone_manor.done && S.flags.hdManorBought && S.flags.lordOfDeepstone && G.standingTitle().includes('Lord of Deepstone') && G.landTitles().includes('Lord of Deepstone') && S.gold === 10000 - G.deal(plot.price, 'property'), 'buying the fort sets the flag');
const g0 = S.gold; G.advance(24 * 60); assert.ok(S.gold >= g0 + bp.income, 'the fort pays rent in the morning');
const borin = D.npcs.npcs.find(n => n.id === 'borin_deepstone'), bst = G.npcStage(borin); assert.ok(bst && bst.set.includes('ilsaContractExtended'), 'the king thanks you after the purchase'); const g1 = S.gold; G.applyStage(bst, borin); assert.ok(S.flags.ilsaContractExtended && S.gold === g1 + bst.gold); assert.ok(!G.npcStage(borin) || !G.npcStage(borin).set?.includes('ilsaContractExtended'), 'the thanks happen once');
assert.ok(/royal contract/i.test(JSON.stringify(bst.lines)) && /Lord of Deepstone/.test(JSON.stringify(bst.lines)), 'the king extends her contract and names you lord');
assert.ok(/Brannoch/.test(JSON.stringify(q)) && /vampire/.test(JSON.stringify(q)) && /invaders/.test(JSON.stringify(q)), 'Ilsa tells how the old lord fell');
// no gifts until the quest is done, then one piece every six days, in order, each with its own enchantment
assert.ok(!G.npcStage(ilsa), 'no gift before the quest is finished'); S.flags.hdJewelerSet = true; let st = G.npcStage(ilsa); assert.ok(st && st.jeweler, 'first gift is ready'); G.applyStage(st, ilsa);
const J = D.jeweler, first = J.pieces[0].gear; assert.ok(S.gearOwned.includes(first), 'the first piece is yours'); assert.equal(S.buffs[first].kind, G.gearDef(first).buff.kind, 'with the enchantment it was made with'); assert.ok(G.jewelerToast().includes(G.gearDef(first).name));
assert.ok(!G.npcStage(ilsa), 'no second gift the same day'); G.advance(5 * 24 * 60); assert.ok(!G.npcStage(ilsa), 'not at five days'); G.advance(24 * 60); st = G.npcStage(ilsa); assert.ok(st, 'a new gift after six days'); G.applyStage(st, ilsa); assert.ok(S.gearOwned.includes(J.pieces[1].gear));
for (let i = 2; i < J.pieces.length; i++) { G.advance(6 * 24 * 60); G.applyStage(G.npcStage(ilsa), ilsa); } assert.ok(J.pieces.every(p => S.gearOwned.includes(p.gear)), 'all eight pieces given'); const kinds = new Set(J.pieces.map(p => G.gearDef(p.gear).buff.kind)); assert.ok(kinds.size >= 7, 'the enchantments are varied: ' + [...kinds]);
const g2 = S.gold; G.advance(6 * 24 * 60); G.applyStage(G.npcStage(ilsa), ilsa); assert.equal(S.gold - g2 >= J.afterAll.gold, true, 'after the last piece she gives gold');
for (const p of J.pieces) { const g = G.gearDef(p.gear); assert.ok(g && g.unique && g.buff && g.stat && g.tier === 'super', p.gear); assert.ok(['ring', 'jewelry', 'neck', 'wrist', 'crown'].includes(g.slot)); assert.ok(G.buffValue(G.asBuff(g.buff)) > 0); }
// old saves load (new fields filled by defaults) and the text is clean
const old = JSON.parse(JSON.stringify(fresh())); delete old.jeweler; delete old.stageAt; const mig = G.migrate ? G.migrate(old) : old; assert.ok((mig.jeweler && mig.stageAt) || !G.migrate, 'migration fills the new fields');
assert.ok(!/\u2014/.test(JSON.stringify([ilsa, q, D.jeweler, plot, bp, D.npcs.npcs.find(n => n.id === 'borin_deepstone')])), 'no em dashes');
console.log('Deepstone Castle tests passed: a buyable Albanian castle with rent, the king thanks you, and eight unique gifts.');
