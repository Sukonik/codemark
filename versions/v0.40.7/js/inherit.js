// v0.38.14 Family homes. When your bond with a Golden Society member is at its top (romance or kinship, or full affection), they tell you a
// relative left a vacant house and the family wants you to have the deed. Four homes in all (data/estates.json `inherit`, plots in data/land.json).
import * as G from './state.js';
import { dialog, ask, toast, refreshHud } from './ui.js';
const ARTICLE = { uncle: 'my uncle', grandmother: 'my grandmother', grandfather: 'my grandfather', aunt: 'my aunt' };
export const inheritMaxed = id => { const m = G.S.markbook?.met?.[id]; return !!m && (!!G.bondKind(id) || (m.affection || 0) >= 100); };
export const inheritNext = () => (G.D.estates?.inherit || []).find(h => !G.S.flags[h.deed] && !G.S.flags[h.deed + 'Refused']) || null;
export function goldenInherit(sc, n) {
  const E = G.D.estates; if (!E?.members?.[n.id] || !G.S.estates) return false;
  const inh = G.S.estates.inherit ||= {}; if (inh[n.id] || !inheritMaxed(n.id)) return false;
  const h = inheritNext(); if (!h) return false;
  const rel = ARTICLE[h.relative] || 'a relative', place = (G.D.world.places.find(p => p.id === h.place)?.name) || h.place;
  inh[n.id] = h.plot;
  const say = [[n.name, `There is something I have wanted to give you. ${rel[0].toUpperCase() + rel.slice(1)} left a house in ${place}. It has been empty for years, and the family has talked it over. We would like you to have it.`],
    [n.name, `It is called ${h.name}. Shutters closed, a little dust on the step, but the bones are good. The deed is yours if you want it.`]];
  dialog(say, () => ask(n.name, 'Will you take the deed?', () => { G.awardDeed(h.deed); toast(`Deed received: ${h.name}`, 'gold big'); G.logEvent(`${n.name} passed on the deed to ${h.name}`); refreshHud(); },
    () => { G.refuseDeed(h.deed); dialog([[n.name, 'Of course. The offer stands in my heart, even if the paper goes elsewhere.']]); }, 'Accept the deed', 'No, thank you'));
  return true;
}
