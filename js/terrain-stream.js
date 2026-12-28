// Camera-sized terrain chunks. Collision/state stay loaded; only rendering is streamed.
export function terrainPlan({ x, y, halfWidth, halfHeight, width, height, chunk = 24 }) {
  const maxX = Math.ceil(width / chunk) - 1, maxY = Math.ceil(height / chunk) - 1;
  const clamp = (n, max) => Math.max(0, Math.min(max, n));
  const cx = clamp(Math.floor(x / chunk), maxX), cy = clamp(Math.floor(y / chunk), maxY);
  const left = clamp(Math.floor((x - halfWidth) / chunk), maxX), right = clamp(Math.floor((x + halfWidth) / chunk), maxX);
  const top = clamp(Math.floor((y - halfHeight) / chunk), maxY), bottom = clamp(Math.floor((y + halfHeight) / chunk), maxY);
  const wanted = [], visible = new Set(), keep = new Set();
  for (let row = Math.max(0, top - 2); row <= Math.min(maxY, bottom + 2); row++) for (let col = Math.max(0, left - 2); col <= Math.min(maxX, right + 2); col++) {
    const key = col + ',' + row; keep.add(key);
    const on = col >= left && col <= right && row >= top && row <= bottom;
    if (on) visible.add(key);
    if (col >= left - 1 && col <= right + 1 && row >= top - 1 && row <= bottom + 1) wanted.push({ key, col, row, visible: on, distance: Math.abs(col - cx) + Math.abs(row - cy) });
  }
  wanted.sort((a, b) => Number(b.visible) - Number(a.visible) || a.distance - b.distance);
  return { wanted, visible, keep };
}
export class TerrainStream {
  constructor({ build, remove, chunk = 24 }) { this.build = build; this.remove = remove; this.chunk = chunk; this.loaded = new Map(); }
  sync(view, force = false) {
    const plan = terrainPlan({ ...view, chunk: this.chunk });
    let built = 0, retired = 0;
    // Visible gaps (initial load/teleports/resize) are filled immediately. Ordinary
    // prefetch adds at most one small chunk per frame before it enters the view.
    for (const p of plan.wanted) {
      if (this.loaded.has(p.key)) continue;
      if (!force && !p.visible && built >= 1) continue;
      this.loaded.set(p.key, this.build(p)); built++;
    }
    // Keep an extra ring to avoid destroy/rebuild churn at a boundary.
    for (const [key, value] of this.loaded) {
      if (plan.keep.has(key)) continue;
      this.remove(value, key); this.loaded.delete(key);
      if (++retired >= 2 && !force) break;
    }
    let pending = 0; for (const p of plan.wanted) if (!this.loaded.has(p.key)) pending++; for (const key of this.loaded.keys()) if (!plan.keep.has(key)) pending++;
    return { built, retired, loaded: this.loaded.size, visible: plan.visible, pending };   // pending is 0 once everything wanted is loaded and nothing is left to retire
  }
}
