// v0.46.34.1 The Six Neutral Towns: each town's representative takes standing orders (items for gold and reputation), tells you where the town stands,
// and (once you are known) asks which house or side it should lean toward. Guard captains report on the roads. Data: data/central.json.
import * as G from './state.js';
import { dialog, choose, toast, refreshHud } from './ui.js';
const L = (arr, who) => arr.map(t => Array.isArray(t) ? t : [who, t]);
export function centralTalk(sc, n) {
  const C = G.D.central; if (!C) return false;
  const T = C.towns.find(t => t.rep === n.id || t.captain === n.id); if (!T) return false;
  if (sc.jonFight || sc.sailing || G.inDungeon()) return false;
  const S = G.S; S.central ||= { rep: {}, cool: {}, ally: {}, honored: {} };
  if (n.id === T.rep && (G.npcStage(n) || (n.quest && (S.quests[n.quest] || G.questAvailable(G.quest(n.quest)))))) return false;   // an open quest from the same person comes first
  const rank = () => G.centralRank(T.id), ally = () => S.central.ally[T.id] || G.centralLean(T.id);
  if (n.id === T.captain) {   // the guard captain: the roads, and how the town sees you
    const rk = rank(), ls = [...T.captainLines[rk.id] || T.captainLines.stranger]; const hunt = S.flags.alphasAll ? C.captainAlphas : S.tally?.alpha ? C.captainSomeAlphas.replace('{n}', S.tally.alpha) : C.captainNoAlphas;
    dialog(L([...ls, hunt], n.name)); return true;
  }
  const pick = () => choose(n.name, C.ask, [
    ...T.favors.map(f => { const why = G.centralFavorWhy(T.id, f); return { id: 'f:' + f.id, label: f.name, sub: `${f.n} ${f.what} · ${f.gold} G · +${f.rep} standing${why ? ' · ' + why : ''}` }; }),
    { id: 'stand', label: 'How does the town see me?', sub: `${rank().name} · standing ${G.centralRep(T.id)}` },
    { id: 'side', label: 'Where does the town stand?', sub: G.centralRep(T.id) >= C.allyAt ? (S.central.ally[T.id] ? 'Leaning: ' + (C.sides[S.central.ally[T.id]] || S.central.ally[T.id]) : 'Ask the council to lean your way') : `Opens at standing ${C.allyAt}` },
    { id: 'no', label: 'Not now' }], id => {
    if (id === 'no') return dialog(L([T.bye], n.name));
    if (id === 'stand') { const rk = rank(), next = C.ranks.find(r => r.at > G.centralRep(T.id)); return dialog(L([...T.standing[rk.id], next ? `${next.name} comes at standing ${next.at}. You are at ${G.centralRep(T.id)}.` : 'There is nothing higher the town can give you.'], n.name), pick); }
    if (id === 'side') {
      if (G.centralRep(T.id) < C.allyAt) return dialog(L([C.sideNotYet], n.name), pick);
      const lean = G.centralLean(T.id); return dialog(L([T.sideAsk, lean !== 'neutral' ? C.leanLine[lean] || '' : ''].filter(Boolean), n.name), () => choose(n.name, 'Where should the town stand?', Object.entries(C.sides).map(([k, v]) => ({ id: k, label: v, sub: k === 'neutral' ? 'No side; trade with all' : k === 'crown' ? 'Reserved for a future sovereign' : '' })).filter(o => o.id !== 'crown'), s => { G.centralChoose(T.id, s); dialog(L([C.sideDone[s] || C.sideDone.other], n.name), pick); }));
    }
    const f = T.favors.find(x => 'f:' + x.id === id), r = G.centralDeliver(T.id, f.id); if (!r) return dialog(L([G.centralFavorWhy(T.id, f)], n.name), pick);
    dialog(L([f.thanks], n.name), () => { toast(`+${r.gold} gold, +${r.rep} standing in ${T.name}`, 'gold big'); if (r.up) toast(`${T.name}: ${r.rank.name}`, 'good big'); refreshHud(); pick(); });
  });
  dialog(L(T.greet[rank().id], n.name), pick); return true;
}
