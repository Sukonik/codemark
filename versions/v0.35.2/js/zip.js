// A tiny ZIP writer and reader (v0.29.4). "Stored" entries only (no compression): images are already WebP/PNG/JPEG,
// and text files are small. Plain ES module, no dependency. Used for the .markbook backup file.
const T = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
export function crc32(bytes) { let c = 0xFFFFFFFF; for (let i = 0; i < bytes.length; i++) c = T[(c ^ bytes[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; }
const enc = new TextEncoder(), dec = new TextDecoder();
const u16 = (v, o, n) => { v[o] = n & 255; v[o + 1] = (n >> 8) & 255; };
const u32 = (v, o, n) => { v[o] = n & 255; v[o + 1] = (n >> 8) & 255; v[o + 2] = (n >> 16) & 255; v[o + 3] = (n >>> 24) & 255; };
const r16 = (v, o) => v[o] | (v[o + 1] << 8);
const r32 = (v, o) => (v[o] | (v[o + 1] << 8) | (v[o + 2] << 16) | (v[o + 3] << 24)) >>> 0;
// files: [{ name, data: Uint8Array | string }]  ->  Uint8Array (a ZIP)
export function zipWrite(files) {
  const parts = [], central = []; let offset = 0;
  for (const f of files) {
    const name = enc.encode(f.name), data = typeof f.data === 'string' ? enc.encode(f.data) : f.data, crc = crc32(data);
    const lh = new Uint8Array(30 + name.length); u32(lh, 0, 0x04034b50); u16(lh, 4, 20); u16(lh, 6, 0x0800); u16(lh, 8, 0); u16(lh, 10, 0); u16(lh, 12, 0x21);
    u32(lh, 14, crc); u32(lh, 18, data.length); u32(lh, 22, data.length); u16(lh, 26, name.length); u16(lh, 28, 0); lh.set(name, 30);
    const ch = new Uint8Array(46 + name.length); u32(ch, 0, 0x02014b50); u16(ch, 4, 20); u16(ch, 6, 20); u16(ch, 8, 0x0800); u16(ch, 10, 0); u16(ch, 12, 0); u16(ch, 14, 0x21);
    u32(ch, 16, crc); u32(ch, 20, data.length); u32(ch, 24, data.length); u16(ch, 28, name.length); u32(ch, 42, offset); ch.set(name, 46);
    parts.push(lh, data); central.push(ch); offset += lh.length + data.length;
  }
  const cdSize = central.reduce((a, c) => a + c.length, 0), end = new Uint8Array(22);
  u32(end, 0, 0x06054b50); u16(end, 8, files.length); u16(end, 10, files.length); u32(end, 12, cdSize); u32(end, 16, offset);
  const all = new Uint8Array(offset + cdSize + 22); let p = 0; for (const a of [...parts, ...central, end]) { all.set(a, p); p += a.length; }
  return all;
}
// Uint8Array -> [{ name, data: Uint8Array }]. Throws on anything that is not a stored ZIP, or on a bad checksum.
export function zipRead(bytes) {
  let e = -1; for (let i = bytes.length - 22; i >= Math.max(0, bytes.length - 65557); i--) if (r32(bytes, i) === 0x06054b50) { e = i; break; }
  if (e < 0) throw new Error('That is not a valid .markbook file.');
  const n = r16(bytes, e + 10); let p = r32(bytes, e + 16); const out = [];
  for (let i = 0; i < n; i++) {
    if (r32(bytes, p) !== 0x02014b50) throw new Error('The .markbook file is damaged.');
    const method = r16(bytes, p + 10), crc = r32(bytes, p + 16), size = r32(bytes, p + 24), nl = r16(bytes, p + 28), el = r16(bytes, p + 30), cl = r16(bytes, p + 32), lo = r32(bytes, p + 42);
    if (method !== 0) throw new Error('This .markbook file uses compression the game cannot read.');
    const name = dec.decode(bytes.subarray(p + 46, p + 46 + nl)), ln = r16(bytes, lo + 26), le = r16(bytes, lo + 28), start = lo + 30 + ln + le;
    const data = bytes.slice(start, start + size);
    if (data.length !== size || crc32(data) !== crc) throw new Error(`The .markbook file is damaged (${name}).`);
    out.push({ name, data }); p += 46 + nl + el + cl;
  }
  return out;
}
export const zipText = f => dec.decode(f.data);
