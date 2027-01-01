// v0.46.36.11 A Seat at the Table: the Black Pine Agreement screen. Kiriya shows exactly what is on offer: 3,100 G a day (3,500 if you press
// successfully), the three commitments, and what signing means. All the rules live in state.js (kiriyaRespond); this only shows them.
import * as G from './state.js';
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const fmt = n => Number(n).toLocaleString('en-US');
let el = null, msg = '', picks = [];
export function kiriyaTalk(sc, n) {
  if (n.id !== 'kiriya_kuromatsu') return false;
  const K = G.S.kiriya, q = G.S.quests?.a_seat_at_the_table;
  if (!(K?.offerMade || (q && q.step >= 3))) return false;   // before that, his invitation, favor and story are told by the quest
  G.kiriyaOffered(); msg = ''; picks = []; open(); return true;
}
function open() {
  if (!el) { el = document.createElement('div'); el.id = 'kirPanel'; el.className = 'kirPanel'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-labelledby', 'kirTitle'); document.body.appendChild(el); el.addEventListener('click', onClick); el._esc = e => { if (e.key === 'Escape' && !el.hidden) { e.stopPropagation(); close(); } }; document.addEventListener('keydown', el._esc, true); }
  el.hidden = false; draw(); el.querySelector('.kirCard')?.focus();
}
export function close() { if (el) el.hidden = true; }
function draw() {
  const K = G.S.kiriya, R = G.KR(), P = R.panel || {}, O = R.offer, S = G.S, signed = K.deal.signed, refused = K.offer.closed === 'refused', standing = G.kiriyaStanding(), neg = K.offer.negotiated;
  const after = !!S.flags.curKiriya, holl = !!(S.flags.hollowglassDone || S.flags.holAuth);
  const btn = (a, label, cls = 'ghost', extra = '') => `<button class="${cls}" data-kir="${a}" ${extra}>${label}</button>`;
  const status = signed ? `<p class="kirStatus ok">Signed on day ${K.deal.day} at <b>${fmt(K.deal.perDay)} G a day</b>. Paid so far: ${fmt(K.deal.paidTotal)} G.${neg ? ' (Negotiated up from 3,100.)' : ''}</p>` : refused ? `<p class="kirStatus no">You refused this offer.</p>` : `<p class="kirStatus">Offer standing: <b>${fmt(standing)} G a day</b>${neg ? ' (negotiated)' : '. A successful negotiation raises it to ' + fmt(O.negotiatedPerDay) + ' G.'}</p>`;
  const conds = !signed && !refused && !neg ? `<fieldset class="kirConds"><legend>If you negotiate, you may ask for up to ${O.conditionsPick} of these (they do not remove the commitments):</legend>${O.conditions.map(c => `<label><input type="checkbox" data-kircond="${c.id}" ${picks.includes(c.id) ? 'checked' : ''}> ${esc(c.text)}</label>`).join('')}</fieldset>` : '';
  const buttons = refused ? btn('close', 'Close', 'primary') : signed ? (neg ? '' : btn('negotiate', `Press for ${fmt(O.negotiatedPerDay)} G a day`, 'primary')) + btn('close', 'Close') :
    btn('accept', `Accept at ${fmt(standing)} G a day`, 'primary') + (neg ? '' : btn('negotiate', 'Negotiate')) + btn('investigate', 'Let me investigate first') + btn('decline', 'Decline for now') + btn('undercover-ray', 'Cooperate undercover with Ray') + btn('undercover-mantis', 'Cooperate undercover with the Shadow Mantis') + btn('refuse', 'Refuse', 'ghost danger') + btn('close', 'Close');
  el.innerHTML = `<div class="kirCard" tabindex="-1"><h2 id="kirTitle">${esc(P.title || 'Agreement')}</h2><p>${esc(after ? P.introAfterCase : P.intro)}${holl ? ' ' + esc(P.hollowglassExtra) : ''}</p>
    <p class="kirAmb">${esc(R.ambition[G.kiriyaAmbition()] || '')}</p>${status}<p>${esc(P.income)}</p>
    <h3>Three signed commitments</h3><ol>${O.commitments.map(c => `<li>${esc(c.text)}</li>`).join('')}</ol>${conds}
    <p class="kirNote">${esc(P.signNote)}</p><p class="kirNote">${esc(P.standingNote)}</p><p class="kirMsg" role="status" aria-live="polite">${esc(msg)}</p>
    <div class="kirBtns">${buttons}</div>${K.notes.length ? `<details class="kirLog"><summary>What you have told and promised (${K.notes.length})</summary><ul>${K.notes.slice(-12).map(n => `<li>Day ${n.day}: ${esc(n.text)}</li>`).join('')}</ul></details>` : ''}</div>`;
}
function onClick(e) {
  const cb = e.target.closest('[data-kircond]'); if (cb) { const id = cb.dataset.kircond; picks = picks.filter(x => x !== id); if (cb.checked) picks.push(id); if (picks.length > G.KR().offer.conditionsPick) { picks = picks.slice(-G.KR().offer.conditionsPick); draw(); } return; }
  const b = e.target.closest('[data-kir]'); if (!b) return; const a = b.dataset.kir;
  if (a === 'close') return close();
  const r = a.startsWith('undercover') ? G.kiriyaRespond('undercover', a.split('-')[1]) : G.kiriyaRespond(a, a === 'negotiate' ? picks : undefined);
  msg = r.msg; draw(); if (r.ok && ['decline', 'investigate', 'undercover-ray', 'undercover-mantis', 'refuse'].includes(a)) setTimeout(close, 1600);
}
