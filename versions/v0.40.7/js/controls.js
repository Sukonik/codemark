// Keyboard controls: which key triggers which action. Pure logic, no DOM, so it is testable.
// Bindings live in the save (S.controls) and are filled in for old saves by defaults().
import * as G from './state.js';

const cfg = () => G.D.controls;
export const KEYABLE = /^(Key[A-Z]|Digit[0-9])$/;

export function keyLabel(code) { return !code ? 'None' : code.replace(/^Key/, '').replace(/^Digit/, ''); }
export const actions = () => cfg().actions;
export const isReserved = code => cfg().reserved.includes(code);
export const slotTargets = () => cfg().slotTargets;

// Returns { id, target? } for a pressed key, or null.
export function resolve(code) {
  if (!G.S) return null;
  const { keys, slots } = G.S.controls;
  for (const a of actions()) {
    if (keys[a.id] && keys[a.id] === code) return { id: a.id, target: a.slot ? (slots[a.id] || 'none') : undefined };
  }
  return null;
}

export function setKey(actionId, code) {
  const a = actions().find(x => x.id === actionId);
  if (!a) return { ok: false, msg: 'Unknown action.' };
  if (code === 'Backspace' || code === 'Delete') { G.S.controls.keys[actionId] = ''; return done(`${a.label} unbound.`); }
  if (cfg().reserved.includes(code)) return { ok: false, msg: `${keyLabel(code)} is reserved. Pick a letter or number.` };
  if (!KEYABLE.test(code)) return { ok: false, msg: 'Use a letter or number key.' };
  for (const o of actions()) if (o.id !== actionId && G.S.controls.keys[o.id] === code) G.S.controls.keys[o.id] = '';
  G.S.controls.keys[actionId] = code;
  return done(`${a.label} is now ${keyLabel(code)}.`);
}
export function setSlot(slotId, target) {
  const a = actions().find(x => x.id === slotId && x.slot);
  if (!a || !slotTargets().some(t => t.id === target)) return { ok: false, msg: 'Not a valid choice.' };
  G.S.controls.slots[slotId] = target;
  return done(`${a.label} opens ${slotTargets().find(t => t.id === target).label}.`);
}
export function resetControls() { G.S.controls = structuredClone(cfg().defaults); return done('Controls reset to defaults.'); }
function done(msg) { G.logEvent('Controls: ' + msg); G.autosave(); return { ok: true, msg }; }

// "Move: Arrows · Act: Space · Magic: Z · ..." for the on-screen hint.
export function hintText() {
  const { keys, slots } = G.S.controls;
  const bits = ['Move: WASD or arrows', 'Act: Space'];
  for (const a of actions()) if (keys[a.id] && !(a.slot && slots[a.id] === 'none')) bits.push(`${a.slot ? slotTargets().find(t => t.id === slots[a.id]).label : a.label}: ${keyLabel(keys[a.id])}`);
  bits.push('Menu: Esc');
  return bits.join(' · ');
}
