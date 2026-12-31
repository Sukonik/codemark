// v0.46.36.8: turn the text or bytes of a save (a packet file, a CMK code or a link) into a validated state object.
// Pure functions with no game imports, so the same code runs in a Web Worker (js/save-worker.js) or, as a fallback, on the main thread.
const PACKET_KIND = 'codemark-packet';
const unb64 = t => Uint8Array.from(atob(t.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
async function gunzip(bytes) { return new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()); }
export class SaveError extends Error { constructor(message, hint) { super(message); this.hint = hint || ''; } }
// Light type checks. Missing fields are fine (migrate() fills them from defaults()), but fields of the wrong kind would break the game later.
export function shapeProblem(s) {
  const obj = v => v && typeof v === 'object' && !Array.isArray(v), num = v => typeof v === 'number' && Number.isFinite(v);
  if (!obj(s)) return 'the save is not an object';
  if (s.pos !== undefined && !(obj(s.pos) && num(s.pos.x) && num(s.pos.y))) return 'your position is not readable';
  if (s.time !== undefined && !(obj(s.time) && num(s.time.day) && num(s.time.min))) return 'the clock is not readable';
  if (s.gold !== undefined && !num(s.gold)) return 'your gold is not a number';
  for (const k of ['flags', 'inv', 'followers', 'quests', 'skills']) if (s[k] !== undefined && !obj(s[k])) return `the ${k} section is damaged`;
  if (s.log !== undefined && !Array.isArray(s.log)) return 'the history section is damaged';
  return '';
}
// input: { bytes?: Uint8Array, text?: string }. Returns { state, stats }.
export async function decodeSave(input) {
  const t0 = performance.now();
  let text = input.text ?? new TextDecoder().decode(input.bytes);
  const decodeMs = performance.now() - t0, t1 = performance.now(); text = text.trim();
  if (!text) throw new SaveError('That file is empty.', 'Pick the CODEMARK save file you downloaded from Menu, Save.');
  let packet, via = 'file';
  const m = /CMK([01])\.([A-Za-z0-9_-]+)/.exec(text);
  try {
    if (m) {   // a transfer code or link: base64, usually gzip, holding { k, s }
      via = 'code'; let bytes = unb64(m[2]); if (m[1] === '1') bytes = await gunzip(bytes);
      const o = JSON.parse(new TextDecoder().decode(bytes)); packet = { kind: o.k, state: o.s };
    } else packet = JSON.parse(text);
  } catch (e) {
    throw new SaveError(via === 'code' ? 'That code could not be read. It may be cut off.' : 'That file could not be read. It looks cut off or damaged.', via === 'code' ? 'Copy the whole code or link again, with nothing added at either end.' : 'Try downloading the save again, or use a more recent backup.');
  }
  const parseMs = performance.now() - t1;
  if (!packet || packet.kind !== PACKET_KIND || !packet.state || !packet.state.crest) throw new SaveError('That is not a CODEMARK save.', 'Use the file made by Menu, Save, Download file, or a link or code from the same menu.');
  const bad = shapeProblem(packet.state); if (bad) throw new SaveError('This save looks damaged: ' + bad + '.', 'Try an older backup of the file. Nothing in your current game was changed.');
  return { state: packet.state, stats: { via, bytes: input.bytes ? input.bytes.length : text.length, decodeMs: Math.round(decodeMs), parseMs: Math.round(parseMs) } };
}
