// v0.40.9.2 Travel Destinations II: retreats, new venues, eleven new original people (80/20 women to men), four of them follower eligible.
import assert from 'node:assert/strict';
import fs from 'node:fs';
const rd = f => JSON.parse(fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8'));
const W = rd('data/world.json'), BZ = rd('data/businesses.json'), N = rd('data/npcs.json').npcs, S = rd('data/sprites.json').people, F = rd('data/followers.json').followers, CH = rd('docs/lore/characters.json'), WP = rd('data/weapons.json').weapons.map(w => w.id);
const dest = W.buildings.filter(b => b.destination); assert.ok(dest.length >= 40, 'destinations ' + dest.length);
assert.ok(dest.filter(b => b.destination === 'retreat').length >= 14, 'retreats');
for (const b of dest.filter(b => b.destination === 'retreat')) { const sc = BZ.shops[b.id]; assert.ok(sc.rooms?.[0]?.kind === 'rest' && sc.sells.length >= 1, b.id); }
const NEW = ['lira_vael', 'ilo_sennen', 'mika_tarn', 'nyla_pell', 'tabi_marsh', 'fen_sorrelle', 'kiri_ashgrove', 'vix_hollow', 'cora_bellweather', 'dessa_quill', 'marek_lowell'];
const reg = new Set(Object.values(CH.people).flat().map(p => p.name));
let women = 0; const species = new Set();
for (const id of NEW) {
  const n = N.find(x => x.id === id); assert.ok(n && n.proposed, id + ' is a proposed person'); assert.ok(reg.has(n.name), id + ' is in the registry');
  const r = S[id]; assert.ok(r && r.version === 6, id + ' has art'); species.add(r.species); if (r.gender === 'female') women++;
  assert.equal(n.lines.length, 3); for (const l of [...n.lines, ...n.doing]) assert.ok(!/—/.test(l) && !/draft/i.test(l), id + ' text');
}
assert.ok(women / NEW.length >= 0.78, 'about 80 percent women: ' + women + ' of ' + NEW.length);
for (const sp of ['elf', 'beastfolk', 'human']) assert.ok(species.has(sp), 'has ' + sp);
const FOL = ['lira_vael', 'mika_tarn', 'fen_sorrelle', 'dessa_quill'];
for (const id of FOL) {
  const f = F.find(x => x.id === id); assert.ok(f && N.find(n => n.id === id), id + ' follower'); if (f.weapon) assert.ok(WP.includes(f.weapon), id + ' weapon');
  assert.equal(f.talk.join.length, 8); assert.equal(f.talk.kinship.length, 4); assert.equal(f.talk.romance.length, 6); assert.ok(f.talk.later.any.length >= 2);
  for (const l of [f.join, ...Object.values(f.talk).flat(2).filter(x => typeof x === 'string'), ...f.talk.later.any]) assert.ok(!/—/.test(l), id + ' em dash');
}
assert.ok(F.some(f => f.id === 'fen_sorrelle' && f.role === 'medic' && f.heal));
console.log('Destinations II tests passed:', dest.length, 'destinations,', NEW.length, 'new people (' + women + ' women),', FOL.length, 'followers.');
