// Performance smoke test (run by hand): JS heap, frame time and object counts at spawn and after a minute of play.
// Usage: node tools/perf_smoke.mjs [baseUrl] [label]   e.g. node tools/perf_smoke.mjs http://localhost:8000/versions/v0.7/ v0.7
// Needs the game served (python3 -m http.server 8000) and Playwright.
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const base = process.argv[2] || 'http://localhost:8000/', label = process.argv[3] || 'current';
const browser = await chromium.launch({ args: ['--enable-precise-memory-info', '--js-flags=--expose-gc'] });
const out = [];
for (const [name, vp, dsf, path] of [['phone 390x780 @3x', { width: 390, height: 780 }, 3, 'm/'], ['desktop 1280x800 @2x', { width: 1280, height: 800 }, 2, '?desktop']]) {
  const ctx = await browser.newContext({ viewport: vp, deviceScaleFactor: dsf, hasTouch: name.startsWith('phone'), isMobile: name.startsWith('phone') });
  const p = await ctx.newPage(); await p.goto(base + path); await p.waitForTimeout(800);
  await p.evaluate(() => { try { localStorage.clear(); } catch {} }); await p.reload(); await p.waitForTimeout(900);
  await p.click('#titleButtons button'); await p.waitForTimeout(300); await p.click('#creatorForm button[type=submit]'); await p.waitForTimeout(2500);
  const snap = async tag => p.evaluate(async tag => {
    if (window.gc) window.gc();
    const sc = window.CODEMARK_GAME().scene.getScene('world'), m = performance.memory;
    const frames = await new Promise(res => { const t = []; let last = performance.now(); const f = now => { t.push(now - last); last = now; if (t.length < 120) requestAnimationFrame(f); else res(t); }; requestAnimationFrame(f); });
    frames.sort((a, b) => a - b);
    const canvas = document.querySelector('#game canvas');
    return { tag, heapMB: +(m.usedJSHeapSize / 1048576).toFixed(1), medianFrameMs: +frames[60].toFixed(1), p95FrameMs: +frames[113].toFixed(1), objects: sc.children.list.length, textures: sc.textures.list ? Object.keys(sc.textures.list).length : 0, canvasPx: canvas ? canvas.width + 'x' + canvas.height : '' };
  }, tag);
  out.push({ view: name, ...(await snap('spawn')) });
  // walk a route: Emberwell, then Saltby, then the hills road, then Cairn, a little time in each
  for (const [x, y] of [[20, 20], [94, 22], [94, 44], [94, 62]]) { await p.evaluate(([x, y]) => { window.CODEMARK.S.pos = { x: x * 32 + 16, y: y * 32 + 16 }; }, [x, y]); await p.waitForTimeout(6000); }
  out.push({ view: name, ...(await snap('after walking')) });
  await ctx.close();
}
console.log(label); console.table(out); await browser.close();
