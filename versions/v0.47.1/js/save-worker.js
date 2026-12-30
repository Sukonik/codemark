// v0.46.36.8: reads, decompresses, parses and checks a save off the main thread. See js/save-decode.js.
import { decodeSave } from './save-decode.js';
onmessage = async e => {
  const { id, bytes, text } = e.data;
  try { const r = await decodeSave({ bytes: bytes ? new Uint8Array(bytes) : undefined, text }); postMessage({ id, ok: true, state: r.state, stats: r.stats }); }
  catch (err) { postMessage({ id, ok: false, message: err.message || String(err), hint: err.hint || '' }); }
};
