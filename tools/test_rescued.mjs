// v0.26.6 rescued people stay visible: outside your property (servant, steward, thane) or in the town they were sent to.
import assert from 'node:assert/strict';
import fs from 'node:fs';
const rd = f => JSON.parse(fs.readFileSync(new URL('../data/' + f + '.json', import.meta.url), 'utf8'));
const src = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const G = await import('../js/state.js');
G.setData(Object.fromEntries(fs.readdirSync(new URL('../data/', import.meta.url)).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5)).map(f => [f === 'businesses' ? 'biz' : f, rd(f)])));
globalThis.localStorage = { setItem() {}, getItem() { return null; } };
const crest = { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] };
const fresh = () => { G.setState(G.newState('T', 'H', crest)); return G.S; };
const free = (S, id) => { G.acceptRescue(id); const r = G.rescueDef(id); for (let i = 0; i < 20; i++) G.rescueKill(id); assert.equal(G.rescueWhy(id), ''); return r; };
let S = fresh(); let r = free(S, 'saltby_navigator'); assert.equal(G.rescuedAt('isolde_marr'), null, 'still held: no spot');
assert.ok(G.resolveRescue('saltby_navigator', { role: 'role' }).ok);
let at = G.rescuedAt('isolde_marr'); assert.ok(at.tile, 'a servant with no property stands outside the hall'); assert.deepEqual(at.tile.length, 2);
S.land.plots.em_millrow = { since: 1, bp: 'cottage', stage: 3, done: true, damaged: false };
at = G.rescuedAt('isolde_marr'); assert.equal(at.plot, 'em_millrow', 'then outside your first finished property');
const c = S.crew.find(x => x.npc === 'isolde_marr'); c.kind = 'steward'; assert.ok(G.assignHome(c.id, 'em_millrow').ok); assert.equal(G.rescuedAt('isolde_marr').plot, 'em_millrow');
// sent to safety: stands in a town, not hidden
S = fresh(); free(S, 'saltby_navigator'); assert.ok(G.resolveRescue('saltby_navigator', { role: 'safety' }).ok);
at = G.rescuedAt('isolde_marr'); assert.ok(at.tile && at.town, 'sent home: she stands in a town'); assert.equal(at.town, 'saltby', 'the town nearest where she was held');
// with you, or kept elsewhere, nobody is placed twice
S = fresh(); free(S, 'saltby_navigator'); G.resolveRescue('saltby_navigator', { role: 'role' }); G.S.rescues.saltby_navigator.outcome = 'follower'; assert.equal(G.rescuedAt('isolde_marr'), null);
// the world uses it
assert.ok(src('js/world.js').includes('placeRescued(n)') && src('js/world.js').includes("type === 'crew'"));
console.log('rescued: all checks passed');
// v0.26.6.1: choose the town; the Staff list says where everyone is
{
  const fresh2 = () => { G.setState(G.newState('T', 'H', crest)); return G.S; };
  const S2 = fresh2(); G.acceptRescue('saltby_navigator'); for (let i = 0; i < 20; i++) G.rescueKill('saltby_navigator');
  assert.ok(G.rescueTowns().some(t => t.id === 'emberwell') && !G.rescueTowns().some(t => t.id === 'cairn'), 'only towns you know');
  S2.discovered.push('cairn'); assert.ok(G.rescueTowns().some(t => t.id === 'cairn'));
  assert.ok(G.resolveRescue('saltby_navigator', { role: 'safety', dest: 'cairn' }).ok);
  const at2 = G.rescuedAt('isolde_marr'); assert.equal(at2.town, 'cairn', 'sent where the player chose'); assert.match(G.rescuedWhere('isolde_marr'), /Cairn/);
  const S3 = fresh2(); G.acceptRescue('saltby_navigator'); for (let i = 0; i < 20; i++) G.rescueKill('saltby_navigator'); G.resolveRescue('saltby_navigator', { role: 'safety', dest: 'nowhere' });
  assert.equal(G.rescuedAt('isolde_marr').town, 'saltby', 'a bad choice falls back to home'); assert.ok(src('js/ui.js').includes('Rescued and settled'));
  console.log('rescued 6.1: all checks passed');
}
// v0.26.6.2: greetings and thank-you gifts
{
  G.setState(G.newState('T', 'H', crest)); const S4 = G.S; G.acceptRescue('saltby_navigator'); for (let i = 0; i < 20; i++) G.rescueKill('saltby_navigator'); G.resolveRescue('saltby_navigator', { role: 'safety' });
  assert.equal(G.rescuedGreet('wynne'), null, 'someone who was not rescued has nothing to add');
  const wool0 = S4.inv.wool || 0, a = G.rescuedGreet('isolde_marr'); assert.ok(a.gift && a.lines.length === 2 && !/\{/.test(a.lines.join(' ')), 'first visit: greeting and a gift'); assert.equal(S4.inv.wool, wool0 + 1, 'her errand item is the gift');
  const b = G.rescuedGreet('isolde_marr'); assert.ok(!b.gift && b.lines.length === 1, 'no second gift the same week');
  G.advance(24 * 60 * 7); assert.ok(G.rescuedGreet('isolde_marr').gift, 'a week later there is another');
  console.log('rescued 6.2: all checks passed');
}
