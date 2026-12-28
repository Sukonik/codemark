// v0.46.36.9 The Hollowglass Affair: three truths with their own evidence, a practical task, a final decision, and no forced forgiveness.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as G from '../js/state.js';
const rd = f => JSON.parse(fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8'));
G.setData(Object.fromEntries(fs.readdirSync(new URL('../data/', import.meta.url)).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5)).map(f => [f === 'businesses' ? 'biz' : f, rd('data/' + f + '.json')])));
globalThis.localStorage = { setItem() {}, getItem() { return null; } };
G.setState(G.newState('T', 'H', { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] }));
const D = G.D, S = G.S, N = id => D.npcs.npcs.find(n => n.id === id), SG = id => D.platinum.signs.find(s => s.id === id), q = D.quests.quests.find(x => x.id === 'hollowglass_affair');
assert.ok(q && q.giver === 'tem_ogi' && q.kind === 'chain' && q.requiresAll); assert.deepEqual(q.appearsWhen.map(a => a.id).sort(), ['mantisCedarveil', 'mantisMoonwater']);
assert.ok(!G.questAvailable(q), 'both Shadow Mantis estates must be understood first'); S.flags.mantisMoonwater = true; assert.ok(!G.questAvailable(q)); S.flags.mantisCedarveil = true; assert.ok(G.questAvailable(q));
// it does not depend on Case VI, so it works before or after the Curtain
assert.ok(!/cur[A-Z]|curtain|casePalace/.test(JSON.stringify([q.appearsWhen, q.steps.map(s => s.wait)])), 'no Case VI dependency');
// every step is closed by something real: a stage, a choice or a sign
const stageSets = new Set(), choiceSets = new Set(); for (const n of D.npcs.npcs) for (const s of n.stages || []) if (s.atQuest?.[0] === q.id) { (s.set || []).forEach(f => stageSets.add(f)); (s.choices || []).forEach(c => (c.set || []).forEach(f => choiceSets.add(f))); }
const signSets = new Set(D.platinum.signs.filter(s => s.id.startsWith('sign_hol_')).map(s => s.setFlag));
q.steps.forEach((s, i) => { if (s.wait) assert.ok(stageSets.has(s.wait.flag) || choiceSets.has(s.wait.flag) || signSets.has(s.wait.flag), `step ${i} ${s.wait.flag}`); });
// the evidence chain: each sign needs the one before
const chain = ['sign_hol_panel', 'sign_hol_receipts', 'sign_hol_ledger', 'sign_hol_ward_1', 'sign_hol_ward_2', 'sign_hol_ward_3'].map(SG); assert.ok(chain.every(Boolean));
assert.deepEqual(chain.map(s => s.needFlag), ['holTem', 'holKengo', 'holReceipts', 'holHenri', 'holWard1', 'holWard2']); assert.equal(chain.at(-1).setFlag, 'holWards');
// truth 1: the buyer. The panel names a private account, the receipts and ledger name only an alias; where the stones went stays hidden
assert.match(chain[0].lines.join(' '), /Ward allocation: twelve\. Remaining stock: private account/); assert.match(chain[2].lines.join(' '), /Kuromatsu Trading/);
const hs = n => N(n).stages.filter(s => s.atQuest?.[0] === q.id);
const whole = JSON.stringify([q, hs('tem_ogi'), N('kengo_karasawa'), N('akito_morikage'), N('chihiro_akamatsu'), N('hiyori_tsukishiro'), N('sora_minato'), N('gaku_sunahara'), N('queen_mari_melos').stages.filter(s => s.atQuest?.[0] === q.id), hs('prince_henri_mercant'), chain.map(s => s.lines)]);
assert.ok(!/Black Ledger|Black Pine|Kiriya|Reika|Jinro|warehouse/i.test(whole), 'the buyer behind the alias and the hidden stones are not revealed here');
// truth 2: Mari, three ways; truth 3: Henri, three ways with different evidence
const mari = N('queen_mari_melos').stages.find(s => s.atQuest?.[0] === q.id && s.atQuest[1] === 6), henri = N('prince_henri_mercant').stages.find(s => s.atQuest?.[0] === q.id);
assert.deepEqual(mari.choices.map(c => c.id).sort(), ['held', 'private', 'public']); assert.deepEqual(henri.choices.map(c => c.id).sort(), ['alias', 'seals', 'tem']);
assert.deepEqual(henri.choices.find(c => c.id === 'seals').if, ['holSeals']); assert.deepEqual(henri.choices.find(c => c.id === 'alias').if, ['holLedger']);
assert.match(JSON.stringify(henri.lines), /You helped me\. Now tell me what you were protecting when you did/);
assert.match(JSON.stringify(mari.lines), /learned she was innocent/);
assert.ok(mari.choices.find(c => c.id === 'held').set.includes('ascensionEvidenceHollowglass'));
// the final decision has the four outcomes from the plan, and none of them forces Tem to forgive
const fin = N('queen_mari_melos').stages.find(s => s.atQuest?.[0] === q.id && s.atQuest[1] === 9); assert.deepEqual(fin.choices.map(c => c.id).sort(), ['crown', 'everything', 'quiet', 'testimony']);
assert.ok(fin.choices.every(c => c.set.includes('holDecision')) && new Set(fin.choices.map(c => c.set.find(f => /^hol[A-Z]/.test(f) && f !== 'holDecision'))).size === 4);
const tem = N('tem_ogi').stages.filter(s => s.atQuest?.[0] === q.id); assert.equal(tem.length, 4);
for (const s of tem) { const t = JSON.stringify(s.lines); assert.match(t, /forgiv/); assert.match(t, /not|n't|no hurry|am not/i); assert.ok(s.set.includes('holTemTold')); }
assert.ok(!/forgav|forgiven|temForgive/i.test(JSON.stringify(D.quests) + JSON.stringify(D.crest.deeds.filter(d => /hollowglass/.test(d.id)))), 'no flag or deed says Tem forgave');
// the practical task: the cores are isolated, and the lines say that is a stop and not a repair
assert.match(chain[3].lines.concat(chain[4].lines, chain[5].lines).join(' '), /does not repair the ward/);
// the new person, the card in the character guide, no dashes
const sora = N('sora_minato'); assert.ok(sora.proposed && D.sprites.people.sora_minato); assert.ok(JSON.stringify(D.lore ?? rd('docs/lore/characters.json')).includes('Sora Minato'));
assert.ok(!/[\u2013\u2014]/.test(whole), 'no dashes in player text');
assert.ok(!S.flags.coronation && !S.flags.southernUltimatum);
console.log('Hollowglass tests passed: three truths with their own evidence, the buyer and the stones still hidden, four decisions, Tem is never made to forgive.');
