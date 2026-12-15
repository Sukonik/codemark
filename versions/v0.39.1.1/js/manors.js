// v0.39.1 Established estates of Kingdom 8 (data/ventures.json + data/npcs.json, DRAFT lines). The owner stands outside doing a daily chore;
// talking to them opens the sale. When the estate is yours they retire (and stay in the world); the field hands stay on whoever owns it.
import * as G from './state.js';
import { dialog, choose, toast, refreshHud } from './ui.js';
const crops = v => Object.keys(v.makes).map(k => G.item(k).name.toLowerCase());
export function manorTalk(sc, n) {
  if (!n.manor) return false;
  const v = G.ventureDefs().find(x => x.id === n.manor); if (!v) return false;
  const L = a => a.map(t => [n.name, t]);
  if (G.ventureOwned(v.id)) { n.i = ((n.i ?? -1) + 1) % n.retired.length; dialog(L([n.retired[n.i]])); return true; }
  const price = v.deed.cost, again = () => choose(n.name, `${v.name}. ${price} gold, ${v.fieldHands} field hands, a house and the storehouse included.`, [
    { id: 'buy', label: `Purchase the estate (${price} gold)` }, { id: 'biz', label: 'Discuss the business' }, { id: 'hands', label: 'Ask about the workers' }, { id: 'later', label: 'Maybe another time' }], id => {
    if (id === 'later') return dialog(L([n.later]));
    if (id === 'biz') return dialog(L([`Fields of ${crops(v).join(', ')}. With a manager and the hands, it sells at dawn and pays about ${v.estDaily} gold a day after wages.`, 'Beds are free for the owner, and the rest in the house is a good one.']), again);
    if (id === 'hands') return dialog(L(n.workers), again);
    const r = G.buyVenture(v.id);
    if (!r.ok) return dialog(L([r.msg.replace(/\.$/, '') + '. Come back when you have it, and we will shake on it.']), again);
    G.S.flags['retired_' + v.id] = true; G.logEvent(`${n.name} retired from ${v.name}`);
    dialog(L(n.sold), () => { toast(`${v.name} is yours. ${n.name} has retired.`, 'gold big'); refreshHud(); });
  });
  dialog(L(n.pitch), again); return true;
}
