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
// v0.38.18 Household life: what a resident inside is doing right now (a pose, a little symbol floating up, and a line when you talk to them)
const ROOM_ACT = { 'The Curio Room': ['tending the curios', '✦'], 'The Song Room': ['playing music', '♪'], 'The Theatre Wings': ['rehearsing lines', '♪'], 'The Comedy Room': ['polishing the bar', '♨'], 'The Sewing Loft': ['stitching a hem', '✂'],
  'The Accessory Atelier': ['sorting jewelry', '✦'], 'The Showroom': ['arranging the showroom', '✦'], 'The Fashion Atelier': ['drawing sketches', '✎'], 'The Training Room': ['lifting weights', '✚'], 'The Herb Kitchen': ['stirring a pot', '♨'],
  'The Sparring Hall': ['training on the dummy', '⚔'], 'The Tack Room': ['oiling saddles', '⚔'], 'The Silk Loom Room': ['weaving silk', '✂'], 'The Recording Chamber': ['practicing scales', '♪'], 'The Dance Floor': ['dancing', '♪'], 'The Pavilion': ['playing the lyre', '♪'] };
export function residentActivity(id) {
  const sl = G.residentSlot(id); if (!sl) return null; const chosen = G.residentAct(id); if (chosen) return { verb: chosen.verb, sym: chosen.sym }; const hr = Math.floor((G.S.time.min % 1440) / 60);
  if (sl.room === 'Bedroom') return { verb: 'sleeping', sym: 'z' };
  if (sl.room === 'Parlor') return hr < 9 ? { verb: 'having breakfast', sym: '♨' } : hr < 15 ? { verb: 'having lunch', sym: '♨' } : { verb: 'sitting by the fire', sym: '♥' };
  if (sl.room === 'Front hall') return { verb: 'reading in the front hall', sym: '✎' };
  const [verb, sym] = ROOM_ACT[sl.room] || ['looking through old things', '✦']; return { verb, sym };
}
const part = hr => hr >= 22 || hr < 5 ? 'night' : hr < 11 ? 'morning' : hr < 17 ? 'day' : 'evening';
function timeTogether(n) {                                // v0.38.23: a few small things to do with someone who lives here
  const opts = G.bondOptions(n.id), first = n.name.split(' ')[0], ok = opts.filter(o => o.ok), left = opts.filter(o => !o.ok && o.why !== 'Romance only' && o.why !== 'For fighters');
  if (!ok.length) return dialog([[n.name, `Not right now. ${left.length ? left[0].label + ': ' + left[0].why.toLowerCase() + '.' : 'Maybe tomorrow.'}`]]);
  choose(n.name, `What would you like to do with ${first}?`, [...ok.slice(0, 5).map(o => ({ id: o.id, label: o.label })), { id: 'x', label: 'Another time' }], id => {
    if (id === 'x') return; const r = G.bondDo(n.id, id); if (!r.ok) return toast(r.msg, '');
    dialog(r.lines.map(l => [n.name, l]), () => { toast(r.msg, 'good'); refreshHud(); });
  });
}
export function residentTalk(sc, n) {
  const d = G.waitingAt(n.id), h = G.homeOfDest(d); if (!h || !G.followerDef(n.id)) return false;
  const ov = G.overhear(h, n.id), pool = GREET[part(Math.floor((G.S.time.min % 1440) / 60))], line = pool[(n.id.length + G.S.time.day) % pool.length], first = n.name.split(' ')[0], where = G.residentWhere(n.id);
  const act = G.residentWhere(n.id) === 'in' ? residentActivity(n.id) : null;
  const body = act ? (act.verb === 'sleeping' ? [['', `${first} is asleep.`], [n.name, 'Mm? Oh. Welcome back. Five more minutes, then breakfast.']] : [['', `${first} is ${act.verb}.`], [n.name, line]]) : [[n.name, line]];
  dialog(ov ? [['', 'You overhear them talking.'], ...ov, ...body] : body, () => choose(n.name, `${first} lives ${where === 'in' ? 'inside' : 'outside'} at ${h.name}.`, [{ id: 'time', label: 'Spend time together', sub: 'Meals, a dance, the hearth, a walk. A few a day.' }, { id: 'join', label: 'Rejoin the party' }, { id: 'x', label: 'Stay here' }], id => {
    if (id === 'time') return timeTogether(n);
    if (id !== 'join') return; const r = G.residentRejoin(n.id); toast(r.msg, r.ok ? 'good' : ''); refreshHud();
  }));
  return true;
}
