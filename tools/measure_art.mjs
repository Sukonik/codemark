// Dev tool: measures how big each desert creature really draws (in art units, of the 96 canvas) so sizes can be set by what the
// player sees, not by the empty canvas around it. Writes tools/art_bounds.json, which tools/build_desert_art.py reads.
// Needs Playwright (the same one the screenshots use) and a static server: python3 -m http.server 8000
import { createRequire } from 'module'; import fs from 'fs';
const { chromium } = createRequire(import.meta.url)('playwright');
const b = await chromium.launch(), p = await b.newPage();
await p.goto('http://localhost:8000/?desktop'); await p.waitForTimeout(1500);
const out = await p.evaluate(async () => {
  const m = await import('/js/desertart.js'), r = {};
  for (const id of Object.keys(m.ART)) {
    let x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1;
    for (const [a, i] of [['idle', 0], ['walk', 1], ['walk', 3]]) {
      const cv = m.artFrame(id, a, i, 4), W = cv.width, d = cv.getContext('2d').getImageData(0, 0, W, W).data;
      for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) if (d[(y * W + x) * 4 + 3] > 40) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    }
    r[id] = { w: +((x1 - x0) / 4).toFixed(1), h: +((y1 - y0) / 4).toFixed(1) };
  }
  return r;
});
fs.writeFileSync(new URL('./art_bounds.json', import.meta.url), JSON.stringify(out, null, 1) + '\n');
console.log('measured', Object.keys(out).length, 'creatures'); await b.close();
