// v0.38.16 Living Estates (DRAFT lines). Followers who live at an owned home greet you by the time of day and can rejoin the party.
// Assignment lives on Menu > Property (key 9). State: S.household.where {followerId: 'in' | 'out'}; the waiting spot is the existing S.followers.waiting.
import * as G from './state.js';
import { dialog, choose, toast, refreshHud } from './ui.js';
const GREET = {
  morning: ['Good morning. Breakfast is on, and the kettle is hot.', 'Up early, are we? Come in. I saved you a seat.', 'The house smells of fresh bread. Help yourself.'],
  day: ['Welcome back. The house has been quiet and I have been busy.', 'I kept things in order while you were away.', 'Good to see you. Stay a while.'],
  evening: ['There you are. The fire is lit.', 'Come and sit. Tell me where the road took you.', 'Dinner is nearly ready. Stay.'],
  night: ['Shh. Most of the house is asleep. Welcome home.', 'It is late. The bed is made if you need it.', 'You are back safe. That is all I wanted tonight.'],
};
const part = hr => hr >= 22 || hr < 5 ? 'night' : hr < 11 ? 'morning' : hr < 17 ? 'day' : 'evening';
export function residentTalk(sc, n) {
  const d = G.waitingAt(n.id), h = G.homeOfDest(d); if (!h || !G.followerDef(n.id)) return false;
  const pool = GREET[part(Math.floor((G.S.time.min % 1440) / 60))], line = pool[(n.id.length + G.S.time.day) % pool.length], first = n.name.split(' ')[0], where = G.residentWhere(n.id);
  dialog([[n.name, line]], () => choose(n.name, `${first} lives ${where === 'in' ? 'inside' : 'outside'} at ${h.name}.`, [{ id: 'join', label: 'Rejoin the party' }, { id: 'x', label: 'Stay here' }], id => {
    if (id !== 'join') return; const r = G.residentRejoin(n.id); toast(r.msg, r.ok ? 'good' : ''); refreshHud();
  }));
  return true;
}
