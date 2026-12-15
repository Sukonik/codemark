"""Shared helpers for the Kingdom 8 countryside builders (v0.39.1 Sunmere Isle, v0.39.2 Jade mainland). Plain functions over a mutable `rows` grid (list of lists) with row offset N0."""
import math, random
class Grid:
    def __init__(self, W):
        self.W = W; self.N0 = len(W["north"]["rows"]); self.rows = [list(r) for r in W["north"]["rows"] + W["rows"]]
    def get(self, x, y): return self.rows[y + self.N0][x]
    def put(self, x, y, ch): self.rows[y + self.N0][x] = ch
    def save(self):
        self.W["rows"] = ["".join(r) for r in self.rows[self.N0:]]; self.W["north"]["rows"] = ["".join(r) for r in self.rows[:self.N0]]
def blob(g, cx, cy, rx, ry, rng, wobble=0.07, sand=0.80, keep="", fill=".", power=2.0):
    """Carve a land blob with a wobbly coast: sand ring outside `sand`, grass inside. Returns the set of land tiles."""
    ph = [rng.random() * 6.28 for _ in range(3)]; land = set()
    for y in range(cy - ry - 4, cy + ry + 5):
        for x in range(cx - rx - 4, cx + rx + 5):
            a = math.atan2((y - cy) / ry, (x - cx) / rx)
            k = 1 + wobble * math.sin(3 * a + ph[0]) + wobble * 0.7 * math.sin(5 * a + ph[1]) + wobble * 0.5 * math.sin(9 * a + ph[2])
            d = (abs((x - cx) / rx) ** power + abs((y - cy) / ry) ** power) ** (1 / power) / k
            if d <= 1.0:
                g.put(x, y, "n" if d > sand else fill); land.add((x, y))
    return land
def ellipse(g, cx, cy, rx, ry, ch, only=".,j"):
    for y in range(cy - ry, cy + ry + 1):
        for x in range(cx - rx, cx + rx + 1):
            if ((x - cx) / (rx + .5)) ** 2 + ((y - cy) / (ry + .5)) ** 2 <= 1 and g.get(x, y) in only: g.put(x, y, ch)
def road(g, pts, ch=":", wide=1, bridge="="):
    """Walk an L-polyline of (x,y) points, painting road; water becomes bridge planks."""
    for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
        n = max(abs(x1 - x0), abs(y1 - y0))
        for i in range(n + 1):
            x = x0 + (x1 - x0) * i // max(n, 1); y = y0 + (y1 - y0) * i // max(n, 1)
            for dx in range(wide):
                for dy in range(wide):
                    c = g.get(x + dx, y + dy)
                    if c in "~": g.put(x + dx, y + dy, bridge)
                    elif c not in "%=P" and c != ":": g.put(x + dx, y + dy, ch)
def river(g, pts, width=2, rng=None):
    for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
        n = max(abs(x1 - x0), abs(y1 - y0))
        for i in range(n + 1):
            x = x0 + (x1 - x0) * i // max(n, 1); y = y0 + (y1 - y0) * i // max(n, 1)
            for dx in range(width):
                for dy in range(width):
                    if g.get(x + dx, y + dy) in ".,jn": g.put(x + dx, y + dy, "~")
def flood(g, start, ok):
    seen = {start}; q = [start]
    while q:
        x, y = q.pop()
        for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            n = (x + dx, y + dy)
            if n not in seen and ok(g.get(*n)): seen.add(n); q.append(n)
    return seen
