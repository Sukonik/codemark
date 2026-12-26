// v0.46.3 Kingdom 9: beach life by time of day, the Society on the beach, estate notices, beach wildlife, Tsu Yakushi and Kagemori.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as G from '../js/state.js';
const rd = f => JSON.parse(fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8'));
G.setData(Object.fromEntries(fs.readdirSync(new URL('../data/', import.meta.url)).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5)).map(f => [f === 'businesses' ? 'biz' : f, rd('data/' + f + '.json')])));
globalThis.localStorage = { setItem() {}, getItem() { return null; } };
const fresh = () => { G.setState(G.newState('T', 'H', { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] })); G.S.followers.cap = 6; return G.S; };
const D = G.D;
fresh(); const W = D.world, P = D.platinum, S = G.S, N = id => D.npcs.npcs.find(n => n.id === id), BL = P.beachlife, tile = (x, y) => W.rows[y][x];
const at = (n, h) => n.sched.find(q => G.inHours(h, [q.from, q.to]));
// every Society member has a slot, an away entry on the sand and a home entry, with no gaps in the day
assert.equal(Object.keys(BL.members).length, 16); const slots = { dawn: 0, noon: 0, eve: 0 };
for (const s of P.sites) { const m = N(s.member), slot = BL.members[s.member]; slots[slot]++; assert.ok(m.sched && m.sched.length === 2, s.member); for (let h = 0; h < 24; h += 0.5) assert.ok(at(m, h), `${s.member} has a place at ${h}`);
  const [f, t] = BL.slots[slot]; assert.ok(at(m, f).beach && at(m, t - 0.5).beach && !at(m, f - 0.5)?.beach && !(t < 24 && at(m, t)?.beach), s.member + ' beach window'); const b = m.sched.find(q => q.beach); assert.ok(tile(b.x, b.y) === 'n' && b.lines.length === 3 && b.where.includes('Beach'), s.member + ' beach spot'); assert.ok(!/\u2014/.test(JSON.stringify(b.lines)));
  const home = m.sched.find(q => !q.beach); assert.deepEqual([home.x, home.y], [m.x, m.y], 'home is the manor spot'); }
assert.deepEqual(slots, { dawn: 5, noon: 5, eve: 6 }, 'dawn, noon and evening people');
// notices by the estates, only while the owner is at the beach and not in the party
assert.equal(P.notices.length, 16); S.time.min = 7 * 60; const dawnMember = P.sites.find(s => BL.members[s.member] === 'dawn').member, eveMember = P.sites.find(s => BL.members[s.member] === 'eve').member;
assert.ok(G.awayAtBeach(dawnMember) && !G.awayAtBeach(eveMember), 'at 7 am the dawn people are out'); S.time.min = 21 * 60; assert.ok(!G.awayAtBeach(dawnMember) && G.awayAtBeach(eveMember)); S.time.min = 13 * 60; assert.ok(!G.awayAtBeach(dawnMember) && !G.awayAtBeach(eveMember));
S.time.min = 7 * 60; S.followers.cap = 6; G.meet(dawnMember); assert.ok(G.joinParty(dawnMember)); assert.ok(!G.awayAtBeach(dawnMember), 'followers in your party do not go to the beach');
for (const id of P.notices) { const sg = P.signs.find(x => x.id === id), m = N(sg.away); assert.ok(sg && m && /gone to the beach/.test(sg.lines[0]) && walkable(sg.x, sg.y), id); assert.ok(!/\u2014/.test(JSON.stringify(sg))); }
function walkable(x, y) { return ['.', ','].includes(tile(x, y)); }
// time of day on the beach: crews, day crowd, evening decor, activities with hours, moods
const crew = D.npcs.npcs.filter(n => n.resort && n.sched && n.tags.endsWith('beach') && !P.resort.vacationers.includes(n.id)); assert.equal(crew.length, 10); for (const n of crew) { assert.ok(D.sprites.people[n.id].version === 6, n.id + ' V9'); assert.ok(at(n, 7) && (at(n, 7).beach || at(n, 19).beach)); }
assert.equal(crew.filter(n => at(n, 7).beach).length, 4, 'four dawn exercisers'); assert.equal(crew.filter(n => at(n, 20).beach).length, 6, 'six evening party people');
for (const v of P.resort.vacationers) { const n = N(v); assert.ok(at(n, 13).beach && !at(n, 3).beach && at(n, 19).beach && !at(n, 22).beach, v + ' day crowd'); }
assert.ok(BL.decor.some(d => d.kind === 'bonfire') && BL.decor.filter(d => d.kind === 'lights').length >= 4); for (const d of BL.decor) assert.equal(tile(d.x, d.y), 'n');
S.time.min = 7 * 60; assert.equal(G.beachMood().name, 'Dawn'); S.time.min = 13 * 60; assert.equal(G.beachMood().name, 'Day'); S.time.min = 21 * 60; assert.equal(G.beachMood().name, 'Evening');
S.time.min = 13 * 60; let r = G.beachDo('workout'); assert.ok(!r.ok && /only at/.test(r.msg), r.msg); r = G.beachDo('dance'); assert.ok(!r.ok); S.time.min = 7 * 60; assert.ok(G.beachDo('workout').ok); S.time.min = 21 * 60; assert.ok(G.beachDo('dance').ok);
// wildlife
for (const [id, hrs] of [['beach_gull', [5, 12]], ['beach_tern', [5, 11]], ['beach_crab', [4, 12]], ['beach_bald_eagle', [6, 10]]]) { const z = W.fauna.find(f => f.animal === id); assert.ok(z && D.sprites.animals[id] && D.animals.animals[id].photo, id); assert.deepEqual(z.hours, hrs); } assert.ok(D.sprites.animals.beach_bald_eagle.size > D.sprites.animals.beach_crab.size);
// Tsu and Kagemori
const tsu = N('tsu_yakushi'), rec = D.sprites.people.tsu_yakushi; assert.ok(tsu && tsu.proposed && rec.version === 6 && rec.gender === 'female' && rec.age === 40, 'Tsu is a V9 recipe'); assert.ok(/^#e[ef][0-9a-f]{2}[a-f][0-9a-f]$/i.test(rec.hair) && rec.hairstyle === 'sidetails', 'platinum blonde, double side ponytails'); assert.equal(rec.iris, '#d8a02a'); assert.equal(rec.costume.col.trim, '#2f9a78', 'jade trim');
const v = P.jungle.village; for (const id of ['tsu_yakushi', 'elder_mori', 'zumi_moriya', 'zen_moriya']) { const n = N(id); assert.ok(n && n.where.includes('Kagemori') && n.x >= v[0] && n.x <= v[2] && n.y >= v[1] && n.y <= v[3] && n.lines.length >= 2 && D.sprites.people[id].age >= 19, id); assert.ok(!/\u2014/.test(JSON.stringify(n.lines))); }
assert.ok(JSON.parse(fs.readFileSync(new URL('../docs/lore/characters.json', import.meta.url), 'utf8')).people['Kagemori (proposed)'].some(c => c.name === 'Tsu Yakushi'), 'registry');
const w = fs.readFileSync(new URL('../js/world.js', import.meta.url), 'utf8'); assert.ok(/liveSigns\(\)/.test(w) && /beachDecor/.test(w) && /awayAtBeach/.test(w));
console.log('Kingdom 9 beach life tests passed: Society slots, notices, time of day, wildlife, Tsu.');
