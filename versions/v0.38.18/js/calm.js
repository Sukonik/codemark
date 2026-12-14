// Calm Motion (v0.36.21): respects the browser's "reduce motion" setting. Also on with ?calm in the address or localStorage 'cmk-calm' = '1'.
// Turns off camera shakes and flashes, thins decorative particles (embers, scale glints) and shrinks the coin shower. Telegraphs and hits still show.
export function calm() {
  try { if (globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return true; } catch {}
  try { if (/[?&]calm\b/.test(globalThis.location?.search || '')) return true; } catch {}
  try { return globalThis.localStorage?.getItem('cmk-calm') === '1'; } catch { return false; }
}
// shake() and flash() do nothing on this camera when calm is on
export function calmCamera(cam) { if (cam && calm()) { cam.shake = () => cam; cam.flash = () => cam; } return cam; }
