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
export function pickTrack(tracks, ctx) {                                // ctx: {place, night, sea, deep}
  const by = id => tracks.find(t => t.id === id) || tracks[0];
  if (ctx.deep) return by('abyss');
  if (ctx.sea) return by('tide');
  if (ctx.night) return by('lullaby');
  return tracks.find(t => t.place === ctx.place) || by('road');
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
function schedule() {
  if (!ac || !cur || !canPlay()) return;
  const modes = G.D.music.modes, stepDur = 60 / cur.bpm / 4;
  while (nextT < ac.currentTime + 0.25) {
    const bar = Math.floor(step / 16) % cur.prog.length, s = step % 16, root = cur.prog[bar];
    const swing = (s % 2 ? cur.swing * stepDur : 0), t = nextT + swing;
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
