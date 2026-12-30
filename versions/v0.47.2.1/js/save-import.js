// v0.46.36.8: the import pipeline: read (with real progress) -> validate in a worker -> hand a checked state to the game.
// Nothing here touches the running game, so a failed or cancelled import leaves it exactly as it was.
import { decodeSave, SaveError } from './save-decode.js';
let worker = null, seq = 0; const waiting = new Map();
function getWorker() {
  if (worker !== null) return worker || null;
  try {
    worker = new Worker(new URL('./save-worker.js', import.meta.url), { type: 'module' });
    worker.onmessage = e => { const w = waiting.get(e.data.id); if (!w) return; waiting.delete(e.data.id); e.data.ok ? w.res(e.data) : w.rej(new SaveError(e.data.message, e.data.hint)); };
    worker.onerror = () => { for (const [, w] of waiting) w.rej(new Error('worker')); waiting.clear(); try { worker.terminate(); } catch { /* gone */ } worker = false; };
  } catch { worker = false; }
  return worker || null;
}
// Read a File in chunks so the progress bar shows real bytes. Returns a Uint8Array.
export async function readFile(file, onProgress, signal) {
  const total = file.size || 0, out = new Uint8Array(total); let got = 0;
  if (file.stream) {
    const rd = file.stream().getReader();
    for (;;) {
      if (signal?.aborted) { rd.cancel().catch(() => {}); throw new SaveError('Cancelled.'); }
      const { done, value } = await rd.read(); if (done) break;
      out.set(value, got); got += value.length; onProgress?.(got, total);
    }
    return got === total ? out : out.slice(0, got);
  }
  const buf = await new Promise((res, rej) => { const r = new FileReader(); r.onprogress = e => onProgress?.(e.loaded, e.total || total); r.onload = () => res(r.result); r.onerror = () => rej(new SaveError('That file could not be read.')); r.readAsArrayBuffer(file); });
  return new Uint8Array(buf);
}
// Decode and validate; the worker does it when it can, the main thread when it cannot.
export async function validate(input) {
  const w = getWorker();
  if (w) {
    try {
      const id = ++seq, bytes = input.bytes ? input.bytes.buffer.slice(input.bytes.byteOffset, input.bytes.byteOffset + input.bytes.byteLength) : null;
      return await new Promise((res, rej) => { waiting.set(id, { res, rej }); w.postMessage({ id, bytes, text: input.text }, bytes ? [bytes] : []); });
    } catch (e) { if (e instanceof SaveError) throw e; /* the worker failed to start: fall through to the main thread */ }
  }
  return decodeSave(input);
}
// source: a File, or the text of a save, link or code. Reports stage changes through ui.stage(index, detail) and ui.progress(fraction|null, detail).
export async function importSave(source, ui, signal) {
  const T = { start: performance.now() }; let input;
  ui.stage(0, 'Reading save'); ui.progress(0, '');
  if (typeof source === 'string') { input = { text: source }; T.readMs = 0; ui.progress(1, `${Math.max(1, Math.round(source.length / 1024))} KB`); }
  else {
    const t0 = performance.now(); const kb = n => Math.round(n / 1024);
    input = { bytes: await readFile(source, (got, total) => ui.progress(total ? got / total : null, `${kb(got)} KB of ${kb(total)} KB`), signal) }; T.readMs = Math.round(performance.now() - t0);
  }
  if (signal?.aborted) throw new SaveError('Cancelled.');
  ui.stage(1, 'Validating'); ui.progress(null, 'Checking the save is complete');
  const t1 = performance.now(), r = await validate(input); T.validateMs = Math.round(performance.now() - t1);
  if (signal?.aborted) throw new SaveError('Cancelled.');
  return { state: r.state, stats: { ...r.stats, readMs: T.readMs, validateMs: T.validateMs, fileBytes: input.bytes ? input.bytes.length : source.length } };
}
export { SaveError };
