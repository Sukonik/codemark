// v0.21.9 Town maps. Pure logic plus an SVG string, no DOM. The map is drawn from world.json
// (terrain, buildings, docks, gates, shrines, plots) with one flat colour per kind.
import * as G from './state.js';
import { objectives, markerSvg } from './quest-compass.js';

const cfg = () => G.D.maps || { towns: [], kinds: [], points: [], terrain: {} };
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const TILE = 8;
const GREEN = new Set('TJVBAYGKbk'.split('')), ROCK = new Set(['H', 'R', 'Q']);

export const towns = () => cfg().towns.map(id => (G.D.world.places || []).find(p => p.id === id)).filter(Boolean);
export const knownTowns = () => towns().filter(t => (G.S.discovered || []).includes(t.id));
export function kindOf(b) { const k = cfg().kinds.find(k => [].concat(k.match.kind).includes(b.kind)); return k || { id: 'other', label: 'Building', color: '#8d8a80' }; }

// The town to show: the one you pick, else the one you stand in, else the last one you were in.
export function currentTown() {
  const here = G.townOfTile(Math.floor(G.S.pos.x / 32), Math.floor(G.S.pos.y / 32));
  if (here && cfg().towns.includes(here)) { G.S.maps.last = here; return here; }
  const last = G.S.maps.last; if (last && cfg().towns.includes(last)) return last;
  return knownTowns()[0]?.id || null;
}
// v0.21.10 intelligent maps: which extra layers are on, and who they come from (party by follower role, or a friend who told you).
export function layers() {
  if (!G.S.prefs?.intelligentMaps) return [];
  const party = G.partyIds().map(id => ({ id, def: G.followerDef(id), name: G.npcInfo(id)?.name || id })), out = [];
  for (const L of G.mapIntel().layers) {
    const p = L.party && party.find(q => (L.party.role && q.def?.role === L.party.role) || (L.party.ids || []).includes(q.id));
    const told = L.told && G.S.maps.told?.[L.told] ? (G.npcInfo(L.told)?.name || L.told) : '';
    if (p || told) out.push({ ...L, from: p ? p.name : told, how: p ? 'travelling with you' : 'told you' });
  }
  return out;
}
export function visit() {   // record buildings you have walked up to (called while you explore)
  const m = G.S.maps; if (!m) return;
  const tx = G.S.pos.x / 32, ty = G.S.pos.y / 32;
  for (const b of G.D.world.buildings || []) {
    if (tx >= b.x - 3 && tx <= b.x + b.w + 3 && ty >= b.y - 3 && ty <= b.y + b.h + 3 && !m.seen[b.id]) m.seen[b.id] = G.S.time?.day ?? 1;
  }
}
export function contents(townId) {
  const pl = (G.D.world.places || []).find(p => p.id === townId); if (!pl) return null;
  const [x0, y0, x1, y1] = pl.rect, inR = (x, y) => x >= x0 && x <= x1 && y >= y0 && y <= y1, W = G.D.world;
  const lay = layers(), on = id => lay.find(l => l.id === id);
  const blds = (W.buildings || []).filter(b => inR(b.x, b.y) && (b.kind !== 'base' || on('dangers'))).map((b, i) => ({ ...b, cat: kindOf(b), seen: !!G.S.maps.seen[b.id] }));
  blds.forEach((b, i) => b.n = i + 1);
  const pts = [];
  for (const d of W.docks || []) if (inR(d.rect[0], d.rect[1])) pts.push({ type: 'dock', name: d.name, x: d.rect[0], y: d.rect[1], w: d.rect[2] - d.rect[0] + 1, h: 1 });
  for (const g of W.gates || []) if (inR(g.rect[0], g.rect[1])) pts.push({ type: 'gate', name: g.name, x: g.rect[0], y: g.rect[1], w: g.rect[2] - g.rect[0] + 1, h: 1 });
  for (const s of W.markShrines || []) if (inR(s.x, s.y)) pts.push({ type: 'shrine', name: s.name, x: s.x, y: s.y, w: 1, h: 1 });
  for (const p of W.pois || []) if (inR(p.x, p.y) && !p.water) pts.push({ type: 'poi', name: p.name, x: p.x, y: p.y, w: p.w || 1, h: p.h || 1 });
  const srcs = { fires: () => (W.fires || []).map(f => ({ name: 'Rest fire', x: f[0], y: f[1] })), chests: () => (W.chests || []).map(c => ({ name: 'Chest', x: c.x, y: c.y })), caches: () => (W.caches || []).map(c => ({ name: c.name, x: c.x, y: c.y })), caves: () => [...(W.caves || []), ...(W.dungeons || []).map(d => ({ name: d.name, x: d.entrance?.[0], y: d.entrance?.[1] }))] };
  for (const L of lay) for (const s of (srcs[L.src] ? srcs[L.src]() : [])) if (s.x != null && inR(s.x, s.y)) pts.push({ type: L.id, name: s.name, x: s.x, y: s.y, w: s.w || 1, h: s.h || 1, layer: L });
  for (const p of G.D.land?.plots || []) if (p.place === townId) pts.push({ type: 'plot', name: p.name, x: p.rect[0], y: p.rect[1], w: p.rect[2], h: p.rect[3], owned: !!G.S.land?.plots?.[p.id] });
  return { place: pl, rect: pl.rect, blds, pts };
}

// The flat map as an SVG string.
export function svg(townId) {
  const c = contents(townId); if (!c) return '';
  const T = cfg().terrain, [x0, y0, x1, y1] = c.rect, w = x1 - x0 + 1, h = y1 - y0 + 1;
  const col = ch => ch === '~' ? T.water : ch === '^' ? '#d9692a' : ch === '%' ? T.rock : ch === 'n' ? T.sand : (ch === 'P' || ch === '=') ? T.path : ch === 's' ? T.sand : GREEN.has(ch) ? T.green : ROCK.has(ch) ? T.rock : T.land;
  let out = `<svg class="townmap" viewBox="0 0 ${w * TILE} ${h * TILE}" role="img" aria-label="Map of ${esc(c.place.name)}" xmlns="http://www.w3.org/2000/svg"><rect width="100%" height="100%" fill="${T.land}"/>`;
  for (let y = y0; y <= y1; y++) {
    const row = i => G.tileAt(i, y) || '.';
    let run = 0, cur = col(row(x0));
    for (let x = x0; x <= x1 + 1; x++) {
      const k = x <= x1 ? col(row(x)) : null;
      if (k !== cur) { if (cur !== T.land) out += `<rect x="${(x - run - x0) * TILE}" y="${(y - y0) * TILE}" width="${run * TILE}" height="${TILE}" fill="${cur}"/>`; cur = k; run = 0; }
      run++;
    }
  }
  for (const p of c.pts) {
    const def = p.layer || cfg().points.find(q => q.id === p.type) || { color: T.ink, glyph: '◆' };
    const X = (p.x - x0) * TILE, Y = (p.y - y0) * TILE, PW = p.w * TILE, PH = p.h * TILE;
    if (p.type === 'plot') out += `<rect x="${X}" y="${Y}" width="${PW}" height="${PH}" fill="none" stroke="${def.color}" stroke-width="1.6" stroke-dasharray="4 3"${p.owned ? ` fill-opacity=".3" style="fill:${def.color}"` : ''}/>`;
    else out += `<rect x="${X}" y="${Y}" width="${PW}" height="${PH}" fill="${def.color}" opacity=".85"/><text x="${X + PW / 2}" y="${Y + PH / 2 + 4}" text-anchor="middle" font-size="12" fill="#fff">${def.glyph}</text>`;
  }
  for (const b of c.blds) {
    const X = (b.x - x0) * TILE, Y = (b.y - y0) * TILE, BW = b.w * TILE, BH = b.h * TILE;
    out += `<rect x="${X}" y="${Y}" width="${BW}" height="${BH}" rx="2" fill="${b.cat.color}" stroke="${b.seen ? T.ink : '#fff'}" stroke-width="${b.seen ? 2 : 1}"/>`;
    if (b.door) out += `<rect x="${(b.door[0] - x0) * TILE + 1}" y="${(b.door[1] - y0) * TILE}" width="${TILE - 2}" height="3" fill="${T.ink}"/>`;
    out += `<text x="${X + BW / 2}" y="${Y + BH / 2 + 4}" text-anchor="middle" font-size="${BW < 28 ? 10 : 13}" font-weight="700" fill="#fff" stroke="${T.ink}" stroke-width=".4">${b.n}</text>`;
  }
  const px = G.S.pos.x / 32, py = G.S.pos.y / 32;
  if (px >= x0 && px <= x1 + 1 && py >= y0 && py <= y1 + 1) out += `<g class="you"><circle cx="${(px - x0) * TILE}" cy="${(py - y0) * TILE}" r="6" fill="#008cff" stroke="#fff" stroke-width="2"/></g>`;
  return out + (G.compassOn() ? markerSvg(c.rect, objectives(G.D, G.S, G.questAvailable)) : '') + '</svg>';
}
