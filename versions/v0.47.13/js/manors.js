// v0.39.4 The Retirement Update. Before the sale: the owner's pitch, The Last Harvest (an optional errand worth ten percent off), and the purchase. After it: the retired owner stays in the world,
// sits on their bench, strolls to the storehouse on visit days, and builds kinship over tea (gifts at 3, 7 and 12 teas; family at 40 affection).
import * as G from './state.js';
import { dialog, choose, toast, refreshHud } from './ui.js';
const crops = v => Object.keys(v.makes).map(k => G.item(k).name.toLowerCase());
function handTalk(sc, n) {   // v0.39.7.4.1: what they are doing is told when you ask, never floated over their heads
  const hello = n.lines[(n.i = ((n.i ?? -1) + 1) % n.lines.length)], L = a => a.map(t => [n.name, t]);
  choose(n.name, hello, [{ id: 'doing', label: 'What are you working on?' }, { id: 'chat', label: 'Chat' }, { id: 'bye', label: 'Goodbye' }], id => {
    if (id === 'doing') return dialog(L(n.doing || ['Just getting on with the day.']));
    if (id === 'chat') return dialog(L([n.lines[(n.i = ((n.i ?? -1) + 1) % n.lines.length)]]));
  });
  return true;
}
export function manorTalk(sc, n) {
  if (n.hand) return handTalk(sc, n);
  if (!n.manor) return false;
  const v = G.ventureDefs().find(x => x.id === n.manor); if (!v) return false;
  const L = a => a.map(t => [n.name, t]);
  if (G.ventureOwned(v.id)) return retiredTalk(sc, n, v, L);
  if (G.npcStage(n)) return false;                                       // handing over the last harvest is a stage; let the normal talk deal with it
  const lh = G.quest('last_harvest_' + v.id), st = G.S.quests[lh?.id], price = G.ventureCost(v);
  G.S.flags['lhOpen_' + v.id] = true;
  const again = () => {
    const opts = [{ id: 'buy', label: `Buy (${price})` }, { id: 'biz', label: 'The business' }, { id: 'hands', label: 'The workers' }];
    if (lh && !st?.done) opts.push({ id: 'harvest', label: st ? 'The last harvest' : 'One last harvest?' });
    opts.push({ id: 'later', label: 'Later' });
    choose(n.name, `${v.name}. ${price} gold${G.S.flags['lastHarvest_' + v.id] ? ' (ten percent off)' : ''}, ${v.fieldHands} field hands, a house and the storehouse included.`, opts, id => {
      if (id === 'later') return dialog(L([n.later]));
      if (id === 'harvest') return sc.chainTalk(n, lh);
      if (id === 'biz') return dialog(L([`Fields of ${crops(v).join(', ')}. With a manager and the hands, it sells at dawn and pays about ${v.estDaily} gold a day after wages.`, 'Beds are free for the owner, and the rest in the house is a good one.']), again);
      if (id === 'hands') return dialog(L(n.workers), again);
      const r = G.buyVenture(v.id);
      if (!r.ok) return dialog(L([r.msg.replace(/\.$/, '') + '. Come back when you have it, and we will shake on it.']), again);
      G.S.flags['retired_' + v.id] = true; G.logEvent(`${n.name} retired from ${v.name}`);
      dialog(L(n.sold), () => { toast(`${v.name} is yours. ${n.name} has retired.`, 'gold big'); refreshHud(); });
    });
  };
  dialog(L([n.pitch[0], ...(n.doing?.slice(0, 1) || []), ...n.pitch.slice(1)]), again); return true;
}
function retiredTalk(sc, n, v, L) {
  const G2 = G, rec = G2.S.manors?.[v.id], teas = rec?.teas || 0;
  const hello = teas >= 12 ? 'My favorite owner of my favorite farm.' : teas >= 3 ? 'Ah, you again. Good. Sit.' : n.retired[(n.i = ((n.i ?? -1) + 1) % n.retired.length)];
  const opts = [{ id: 'tea', label: 'Have tea' }, { id: 'farm', label: 'How is the farm?' }, { id: 'tip', label: 'Ask for advice' }, ...(G.manorKinEligible(n.id) ? [{ id: 'family', label: 'Be family' }] : []), { id: 'bye', label: 'Goodbye' }];
  choose(n.name, hello, opts, id => {
    if (id === 'bye') return;
    if (id === 'tea') { const r = G.manorTea(n.id); if (!r.ok) return dialog(L(['We had our tea today. Come back tomorrow, and bring an appetite.'])); return dialog(L(n.tea), () => { toast(`Tea with ${n.name.split(' ')[0]}. Kinship grows.`, 'good'); if (r.gift) dialog(L([r.gift.line]), () => { toast(r.gift.at === 3 ? 'A basket of crops' : r.gift.at === 7 ? '+150 gold' : `${v.name}: the owner's blessing, +5% sales`, 'gold big'); refreshHud(); }); else refreshHud(); }); }
    if (id === 'tip') return dialog(L([n.tips[(n.tipI = ((n.tipI ?? -1) + 1) % n.tips.length)]]));
    if (id === 'family') { if (G.manorKin(n.id)) return dialog(L(n.family), () => { toast(`${n.name} is family now.`, 'gold big'); refreshHud(); }); return; }
    const rp = G.manorReport(v.id); if (!rp || rp.none) return dialog(L([rp?.manager ? 'Nothing sold yet, but your manager has the books. Give it a dawn or two.' : 'No sales yet. Hire a manager from the farmhouse shop and the books will fill themselves.']));
    dialog(L([`Day ${rp.day}: ${rp.made} baskets, ${rp.revenue} gold in sales, ${rp.keep} gold kept after wages and the manager's cut. I read the ledger every morning. Old habit.`, rp.keep > 0 ? 'A good farm earns its keep. You are running a good one.' : 'A lean day. The next one will be better.']));
  });
  return true;
}
