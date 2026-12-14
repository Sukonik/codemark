// v0.38.6 Alex and Jon in Alex's Lair (data/k7story.json, DRAFT lines). The meeting and its choices; the fights, follower and
// banish choices, prizes and the Sovereign path are added by later slices. State: S.k7story.stage ('start', 'refused', 'join', 'help', 'sovereign').
import * as G from './state.js';
import { UI, dialog, choose, toast } from './ui.js';
const T = 32;
let busy = false;
const lines = (arr, who) => arr.map(t => [who, t]);
const jonNpc = sc => sc.npcs.find(n => n.id === 'jon_lair');

function jonSteps(sc, say, done) {            // Jon leaves the shadows and walks up to you
  const n = jonNpc(sc), S = G.S; if (!n) return done();
  sc.ensureNpcArt('jon_lair'); const home = { x: n.s.x, y: n.s.y }; G.S.flags.k7Met = true; sc.updateQuestNpcs(); n.s.setVisible(true).setAlpha(0);
  const to = { x: S.pos.x + 2 * T, y: S.pos.y };
  sc.tweens.add({ targets: n.s, alpha: 1, duration: 400 });
  sc.tweens.add({ targets: n.s, x: to.x, y: to.y, duration: 1500, onUpdate: () => n.s.setDepth(n.s.y), onComplete: () => say(() => { n.home = home; done(); }) });
}
function jonHome(sc) { const n = jonNpc(sc); if (n?.home) sc.tweens.add({ targets: n.s, x: n.home.x, y: n.home.y, duration: 1500, onUpdate: () => n.s.setDepth(n.s.y) }); }

export function k7Meeting(sc) {
  const C = G.D.k7story, A = C.alex, J = C.jon, S = G.S;
  if (busy || UI.busy() || G.k7stage() !== 'start') return false; busy = true;
  const end = () => { busy = false; };
  dialog(lines(A.meet, A.name), () => choose(A.name, A.ask, [{ id: 'join', label: A.join, sub: A.joinSub }, { id: 'no', label: A.no, sub: A.noSub }], id => {
    S.flags.k7Met = true;
    if (id === 'join') {
      G.k7Decide('join'); toast('You stand with Alex', 'gold big');
      dialog(lines(A.joinSay, A.name), () => jonSteps(sc, d => dialog(lines(J.joinWarn, J.name), d), () => { jonHome(sc); end(); }));
    } else {
      G.k7Decide('refused');
      dialog(lines(A.noSay, A.name), () => jonSteps(sc, d => dialog(lines(J.step, J.name), () => choose(J.name, J.ask, [{ id: 'help', label: J.yes, sub: J.yesSub }, { id: 'sovereign', label: J.decline, sub: J.declineSub }], pick => {
        G.k7Decide(pick); toast(pick === 'help' ? 'You stand with Jon' : 'You stand with no one', 'gold big');
        dialog(lines(pick === 'help' ? J.yesSay : J.declineSay, J.name), d);
      })), () => { jonHome(sc); end(); }));
    }
  }));
  return true;
}
export function k7Enter(sc) { if (G.k7stage() === 'start' && !sc.jonFight && !sc.sailing && G.S.hp > 0) k7Meeting(sc); }
export function k7Talk(sc, n) {               // returns true when it took over the conversation
  if (n.id !== 'alex_oriomark' && n.id !== 'jon_lair') return false;
  const C = G.D.k7story, st = G.k7stage(), who = n.id === 'alex_oriomark' ? C.alex : C.jon;
  if (st === 'start') return k7Meeting(sc) || true;
  const key = st === 'refused' ? 'help' : st; dialog([[who.name, who.ready[key] || who.ready.help]]); return true;
}
