// CODEMARK music: tiny generated soundtrack (WebAudio, no files). Tracks come from data/music.json.
// Pure helpers (noteMidi, midiHz, parseBar, pickTrack) work without a browser so tests can run them.
import * as G from './state.js';

export const midiHz = m => 440 * Math.pow(2, (m - 69) / 12);
export function noteMidi(track, modes, degree) {                       // scale degree (may be negative or above 6) -> midi note
  const sc = modes[track.mode] || modes.major, oct = Math.floor(degree / 7), idx = ((degree % 7) + 7) % 7;
  return track.root + sc[idx] + 12 * oct;
}
export function parseBar(str) {                                         // "2 . . 4 ~" -> [{deg,len}|null ...] 16 slots
  const out = [], toks = String(str).trim().split(/\s+/);
  for (let i = 0; i < 16; i++) {
    const t = toks[i] ?? '.';
    if (t === '.') out.push(null); else if (t === '~') { const last = [...out].reverse().find(x => x); if (last) last.len++; out.push(null); }
    else out.push({ deg: parseInt(t, 10), len: 1 });
  }
  return out;
}
export function pickTrack(tracks, ctx) {                                // ctx: {place, night, sea, deep, riding, themes}
  const by = id => tracks.find(t => t.id === id) || tracks[0];
  if (ctx.deep) return by('abyss');
  if (ctx.sea) return by('tide');
  const night = !!ctx.night, fits = tracks.filter(t => t.places?.includes(ctx.place) && (!t.when || (t.when === 'night') === night));   // v0.37.3: places lists, day or night
  if (fits.length) return fits[0];
  const old = tracks.find(t => t.place === ctx.place), open = !old || old.id === 'road';                    // open country has no tune of its own
  if (ctx.riding && open) { const r = tracks.find(t => t.riding === (night ? 'night' : 'day')); if (r) return r; }
  if (night) return by('lullaby');
  if (old && !(old.id === 'road' && ctx.themes?.length)) return old;
  if (ctx.themes?.length) return by(ctx.themes[0]);                                                          // a travelling companion's own theme
  return by('road');
}
/** v0.37.3: which voices hit on a 16-step slot of a kit ("x" hit, "o" soft hit). Pure, for tests. */
export function kitHits(kit, s) {
  const hit = k => { const t = String(kit[k] || '').trim().split(/\s+/)[s]; return t === 'x' ? 1 : t === 'o' ? 0.5 : 0; };
  return { kick: hit('kick'), snare: hit('snare'), hat: hit('hat'), tom: hit('tom') };
}

let ac = null, master = null, timer = null, cur = null, step = 0, nextT = 0, started = false;
const tracks = () => G.D.music?.tracks || [];
export const state = () => G.S.music;
export const current = () => tracks().find(t => t.id === G.S.music.track) || tracks()[0];
const canPlay = () => G.S && G.S.audio.soundtrack !== false && G.S.music.on;

function ensure() {
  if (ac) return ac;
  const AC = globalThis.AudioContext || globalThis.webkitAudioContext; if (!AC) return null;
  try { ac = new AC(); master = ac.createGain(); master.gain.value = 0.16 * (G.S.music.volume ?? 1); master.connect(ac.destination); } catch { ac = null; }
  return ac;
}
function tone(type, hz, t, dur, vol, dest = master) {
  const o = ac.createOscillator(), g = ac.createGain();
  o.type = type; o.frequency.value = hz; g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(0.05, dur));
  o.connect(g); g.connect(dest); o.start(t); o.stop(t + dur + 0.05);
}
function hat(t, vol) {
  const len = Math.floor(ac.sampleRate * 0.04), b = ac.createBuffer(1, len, ac.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
  s.buffer = b; f.type = 'highpass'; f.frequency.value = 6500; g.gain.value = vol; s.connect(f); f.connect(g); g.connect(master); s.start(t);
}
function noise(t, dur, vol, type, freq, q = 1) {
  const len = Math.max(64, Math.floor(ac.sampleRate * dur)), b = ac.createBuffer(1, len, ac.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
  src.buffer = b; f.type = type; f.frequency.value = freq; f.Q.value = q; g.gain.value = vol; src.connect(f); f.connect(g); g.connect(master); src.start(t);
}
function kick(t, vol) {
  const o = ac.createOscillator(), g = ac.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.12);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.24); o.connect(g); g.connect(master); o.start(t); o.stop(t + 0.28);
}
function tomHit(t, hz, vol) {
  const o = ac.createOscillator(), g = ac.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(hz, t); o.frequency.exponentialRampToValueAtTime(hz * 0.6, t + 0.16);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.2); o.connect(g); g.connect(master); o.start(t); o.stop(t + 0.24);
}
function supersaw(hz, t, dur, vol) {                                    // three detuned saws through a low-pass: the euphoric lead
  const f = ac.createBiquadFilter(), g = ac.createGain(); f.type = 'lowpass'; f.frequency.value = 2600; g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(0.08, dur)); f.connect(g); g.connect(master);
  for (const dt of [-9, 0, 9]) { const o = ac.createOscillator(); o.type = 'sawtooth'; o.frequency.value = hz; o.detune.value = dt; o.connect(f); o.start(t); o.stop(t + dur + 0.05); }
}
function vox(hz, t, dur, vol) {                                         // an "ooh": a saw through a vowel-ish band with slow vibrato
  const o = ac.createOscillator(), f = ac.createBiquadFilter(), g = ac.createGain(), l = ac.createOscillator(), lg = ac.createGain();
  o.type = 'sawtooth'; o.frequency.value = hz; f.type = 'bandpass'; f.frequency.value = 760; f.Q.value = 3; l.frequency.value = 5.2; lg.gain.value = hz * 0.012;
  l.connect(lg); lg.connect(o.frequency); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.12); g.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(0.2, dur));
  o.connect(f); f.connect(g); g.connect(master); o.start(t); l.start(t); o.stop(t + dur + 0.05); l.stop(t + dur + 0.05);
}
function bassSaw(hz, t, dur, vol) {
  const o = ac.createOscillator(), f = ac.createBiquadFilter(), g = ac.createGain(); o.type = 'sawtooth'; o.frequency.value = hz; f.type = 'lowpass'; f.frequency.value = 420;
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(0.06, dur)); o.connect(f); f.connect(g); g.connect(master); o.start(t); o.stop(t + dur + 0.05);
}
function sfx(kinds, t) {                                               // nature and night sounds, sparse and random
  if (kinds.includes('rain') && Math.random() < 0.28) noise(t, 0.03, 0.012, 'highpass', 8500);
  if (kinds.includes('birds') && Math.random() < 0.025) { const o = ac.createOscillator(), g = ac.createGain(); o.type = 'sine'; const f0 = 2400 + Math.random() * 1600;
    o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f0 * 1.5, t + 0.09); g.gain.setValueAtTime(0.02, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.12); o.connect(g); g.connect(master); o.start(t); o.stop(t + 0.14); }
  if (kinds.includes('howler') && Math.random() < 0.004) { const o = ac.createOscillator(), g = ac.createGain(), l = ac.createOscillator(), lg = ac.createGain(); o.type = 'sawtooth'; o.frequency.setValueAtTime(190, t);
    o.frequency.exponentialRampToValueAtTime(120, t + 1.4); l.frequency.value = 7; lg.gain.value = 6; l.connect(lg); lg.connect(o.frequency); const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 500;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.03, t + 0.3); g.gain.exponentialRampToValueAtTime(0.0001, t + 1.5); o.connect(f); f.connect(g); g.connect(master); o.start(t); l.start(t); o.stop(t + 1.6); l.stop(t + 1.6); }
  if (kinds.includes('sweep') && Math.random() < 0.006) noise(t, 0.9, 0.02, 'bandpass', 1400 + Math.random() * 2000, 4);
}
function kitStep(c, bar, s, t, stepDur, m, root) {                      // v0.37.3: the electronic styles (trance, jungle, space, drive), all from the track's "kit"
  const k = c.kit, h = kitHits(k, s);
  if (h.kick) kick(t, 0.6 * (h.kick === 1 ? 1 : 0.6));
  if (h.snare) noise(t, 0.13, 0.12 * (h.snare === 1 ? 1 : 0.6), 'bandpass', 1900, 0.8);
  if (h.hat) hat(t, 0.06 * (h.hat === 1 ? 1 : 0.6));
  if (h.tom) tomHit(t, 180 + (bar % 2) * 40, 0.22 * (h.tom === 1 ? 1 : 0.6));
  if (k.bass === 'offbeat' && s % 4 === 2) bassSaw(midiHz(m(root) - 24), t, stepDur * 3, 0.34);
  else if (k.bass === 'pulse' && s % 2 === 0) bassSaw(midiHz(m(root) - 24 + (s % 8 === 6 ? 7 : 0)), t, stepDur * 1.6, 0.3);
  else if (k.bass === 'roll' && s % 2 === 1) bassSaw(midiHz(m(root) - 24 + (s % 4 === 3 ? 12 : 0)), t, stepDur * 1.2, 0.26);
  if (k.pad && s === 0) for (const d of [root, root + 2, root + 4]) tone('sine', midiHz(m(d)), t, stepDur * 15, 0.07);
  if (k.arp && s % (k.arpEvery || 1) === 0) { const i = Math.floor(s / (k.arpEvery || 1)); const d = root + k.arp[i % k.arp.length]; tone('triangle', midiHz(m(d) + 12), t, stepDur * 0.9, 0.05); }
  const note = parseBar(c.melody[bar % c.melody.length])[s];
  if (note) { const hz = midiHz(m(note.deg) + 12), dur = stepDur * (note.len + 0.4);
    if (k.lead === 'saw') supersaw(hz, t, dur, 0.07); else if (k.lead === 'vox') vox(hz, t, dur, 0.09); else tone('triangle', hz * 2, t, Math.min(dur, stepDur * 2.2), 0.11); }
  if (k.sfx) sfx(k.sfx, t);
}
function schedule() {
  if (!ac || !cur || !canPlay()) return;
  const modes = G.D.music.modes, stepDur = 60 / cur.bpm / 4;
  while (nextT < ac.currentTime + 0.25) {
    const bar = Math.floor(step / 16) % cur.prog.length, s = step % 16, root = cur.prog[bar];
    const swing = (s % 2 ? cur.swing * stepDur : 0), t = nextT + swing;
    if (cur.kit) { kitStep(cur, Math.floor(step / 16), s, t, stepDur, d => noteMidi(cur, modes, d), root); nextT += stepDur; step++; continue; }
    const m = (d) => noteMidi(cur, modes, d), ska = cur.style === 'ska';
    // bass: root on 1 and 3 (ska: walking on the beats)
    if (s % 8 === 0 || (ska && s % 4 === 0)) tone('triangle', midiHz(m(root) - 12 + (ska && s % 8 === 4 ? 7 : 0)), t, stepDur * (ska ? 3 : 7), 0.5);
    // chords: ska skanks the off-beats; folk strums; soft/drone sustains
    const tri = [root, root + 2, root + 4];
    if (ska) { if (s % 4 === 2) for (const d of tri) tone('square', midiHz(m(d)), t, stepDur * 1.2, 0.07); }
    else if (cur.style === 'folk') { if (s % 4 === 0) tri.forEach((d, i) => tone('triangle', midiHz(m(d)), t + i * 0.012, stepDur * 3, 0.1)); }
    else if (s === 0) for (const d of tri) tone('sine', midiHz(m(d)), t, stepDur * 15, 0.1);
    // hats on every 8th (ska: offbeats louder)
    if (s % 2 === 0 && cur.style !== 'soft') hat(t, s % 4 === 2 ? 0.09 : 0.04);
    // melody: 4 bars of tune over an 8-bar progression (tune plays twice)
    const mel = cur.melody[Math.floor(step / 16) % cur.melody.length], note = parseBar(mel)[s];
    if (note) tone(cur.style === 'soft' ? 'sine' : 'square', midiHz(m(note.deg) + 12), t, stepDur * (note.len + 0.6), cur.style === 'soft' ? 0.16 : 0.09);
    nextT += stepDur; step++;
  }
}
export function play(id) {
  const S = G.S; if (id) S.music.track = id; cur = current(); step = 0;
  if (!canPlay() || !ensure()) return;
  if (ac.state === 'suspended') ac.resume();
  nextT = ac.currentTime + 0.08; clearInterval(timer); timer = setInterval(schedule, 90); schedule();
}
export function stop() { clearInterval(timer); timer = null; }
function change(id, manual) { G.S.music.track = id; if (manual) G.S.music.auto = false; G.emit('music'); if (canPlay() && started) play(id); G.autosave(); }
export function next() { const t = tracks(), i = t.findIndex(x => x.id === current().id); change(t[(i + 1) % t.length].id, true); }
export function prev() { const t = tracks(), i = t.findIndex(x => x.id === current().id); change(t[(i - 1 + t.length) % t.length].id, true); }
export function toggle() {
  const m = G.S.music; m.on = !m.on; G.emit('music'); G.autosave();
  if (m.on) { started = true; play(); } else stop();
}
export function pick(id) { change(id, true); }
export function blip(hz = 440, vol = 0.05) { if (!ac || !canPlay()) { if (!ensure()) return; } try { tone('square', hz, ac.currentTime, 0.09, vol); } catch { /* sound is optional */ } }
export function setAuto(v) { G.S.music.auto = !!v; G.emit('music'); G.autosave(); }
export function setVolume(v) { G.S.music.volume = Math.max(0, Math.min(1, v)); if (master) master.gain.value = 0.16 * G.S.music.volume; G.autosave(); }
// Called as the hero moves: in auto mode the track follows where you are.
export function follow(ctx) {
  const m = G.S.music; if (!m.auto || !started) return;
  const t = pickTrack(tracks(), ctx); if (t.id !== m.track) change(t.id, false);
}
// Browsers only allow sound after a tap or key press, so the first gesture starts it.
export function arm() {
  const go = () => { started = true; if (canPlay()) play(); removeEventListener('pointerdown', go); removeEventListener('keydown', go); };
  addEventListener('pointerdown', go); addEventListener('keydown', go);
}
