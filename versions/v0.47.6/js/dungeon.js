import {tickSummons,clearSummons} from './sovereign-summons.js';
// v0.14.1 Dungeons and boss fights for the world scene. Geometry comes from world.json dungeons[] (built by tools/build_world.py),
// boss rules from js/boss.js and data/bosses.json. Everything here is drawing and wiring; the rules are tested in Node.
import * as G from './state.js';
import { UI, toast, dialog, lumen, refreshHud, banner } from './ui.js';
import { makeDungeonArt, makeBossArt, makeBossArtSteps, loadPoseArt, bossDisplaySize, bossTex } from './bossart.js';
import { makeDragonArt } from './dragonart.js';
import { jonDown, jonAfterBoss } from './jon.js';
import { mirageSpawn, popClone, mirageTick, realShadow, poseKey, poseData, clawFan, tailSweep, victoryBurst, bodyPoints, ambient, flame, flameJet, spit, wingGust, gazeBeam, diveShadow, dust, smokeBurst, magmaTick, clearFx } from './urulokfx.js';
import { registerPerson, registerPersonSteps } from './v6people.js';
import { newBoss, bossHurt, bossStep, exposed, breathSector } from './boss.js';
import { k7Enter } from './k7story.js';

const T = 32;
const hex = s => parseInt(s.replace('#', ''), 16);

// v0.46.36.8: the boss pictures as a generator the world build can slice
export function* bossArtSteps(sc) { yield* makeBossArtSteps(sc, G.D.jon && G.D.jon.recipe, { ...(G.D.jon && G.D.jon.duels), ...Object.fromEntries(Object.entries(G.D.rift?.trials || {}).map(([k, t]) => ['rift_' + k, { npc: t.npc, def: t.def }])), k7alex: G.D.k7story ? { npc: 'alex_oriomark', def: G.D.k7story.alex.def } : null, ...Object.fromEntries(G.bossDefs().filter(b => b.paper === true && b.npc).map(b => [b.id, { npc: b.npc, def: b }])) }, G.D.sprites && G.D.sprites.people); }
export function setupDungeons(sc, artDone) {
  makeDungeonArt(sc);
  if (!artDone) makeBossArt(sc, G.D.jon && G.D.jon.recipe, { ...(G.D.jon && G.D.jon.duels), ...Object.fromEntries(Object.entries(G.D.rift?.trials || {}).map(([k, t]) => ['rift_' + k, { npc: t.npc, def: t.def }])), k7alex: G.D.k7story ? { npc: 'alex_oriomark', def: G.D.k7story.alex.def } : null, ...Object.fromEntries(G.bossDefs().filter(b => b.paper === true && b.npc).map(b => [b.id, { npc: b.npc, def: b }])) }, G.D.sprites && G.D.sprites.people);
  makeDragonArt(sc);
  const ds = G.dungeonDefs();
  sc.dun = { defs: ds, torches: [], blades: [], lava: [], glyphs: [], lights: [], boss: null, intro: {}, coolUntil: 0, valves: [], doors: [], exits: [] };
  for (const d of ds) {
    const [ex, ey] = d.entrance;
    sc.add.image(ex * T + 16, (ey + 1) * T, 'dun_door').setOrigin(0.5, 1).setDepth((ey + 1) * T);
    sc.solid[(ey + sc.oy) * sc.cols + ex] = 1;
    sc.dun.doors.push({ d, x: ex * T + 16, y: (ey + 1) * T + 10 });
    const [xx, xy] = d.exit; sc.add.image(xx * T + 16, xy * T + 16, 'dun_exit').setDepth(xy * T);
    sc.dun.exits.push({ d, x: xx * T + 16, y: xy * T - 6 });
    for (const [tx, ty] of d.torches) {
      const g = sc.add.image(tx * T + 16, ty * T + 8, 'glow').setBlendMode('ADD').setTint(0xff9a3a).setScale(1.0).setDepth(5000);
      sc.add.rectangle(tx * T + 16, ty * T + 14, 4, 10, 0x3b2a1a).setDepth(ty * T + 14);
      sc.dun.torches.push({ g, x: tx * T + 16, y: ty * T + 8, seed: tx * 7 + ty * 3 });
      sc.dun.lights.push({ x: tx * T + 16, y: ty * T + 8, id: d.id });
    }
    for (const tr of d.traps || []) {
      const s = sc.add.image(tr.x * T + 16, tr.y * T + 16, 'dun_blade').setDepth(tr.y * T + 20);
      sc.dun.blades.push({ s, tr, cx: tr.x * T + 16, id: d.id });
    }
    for (const [a, b, c, e] of d.lava || []) {
      const w = (c - a + 1) * T, h = (e - b + 1) * T;
      const r = sc.add.rectangle(a * T, b * T, w, h, 0xff5a1a, 0.85).setOrigin(0).setDepth(b * T - 4);
      const gl = sc.add.rectangle(a * T, b * T, w, h, 0xffc060, 0.25).setOrigin(0).setDepth(b * T - 3).setBlendMode('ADD');
      sc.dun.lava.push({ r, gl, rect: [a * T, b * T, (c + 1) * T, (e + 1) * T], id: d.id });
    }
    if (d.valve) { const [vx, vy] = d.valve; sc.add.image(vx * T + 16, vy * T + 16, 'dun_valve').setDepth(vy * T + 16); sc.dun.valves.push({ d, x: vx * T + 16, y: vy * T + 16 }); }
    if (d.cell && !G.S.flags[d.cell.flag]) {   // v0.40.9.5: a large cell with bars, and a small blue and yellow dragon who wants out
      const c = d.cell, [bx, y0, y1] = c.bars, bars = [];
      for (let y = y0; y <= y1; y++) { sc.solid[(y + sc.oy) * sc.cols + bx] = 1; bars.push(sc.add.image(bx * T + 16, y * T + 16, 'dun_bars').setDepth(y * T + 30)); }
      const list = c.prisoners || [{ ...(c.prisoner || { key: 'dragon_bryn', scale: 0.44, flip: true }), at: c.prisoner ? c.at : c.dragon }], prs = [];   // v0.41: any prisoners, one or several
      list.forEach((pk, i) => { const pos = pk.at; if (pk.key.startsWith('npc_')) sc.ensureFallbackTex?.(pk.key.slice(4)); const nid = pk.key.startsWith('npc_') ? pk.key.slice(4) : null, v6k = nid && sc.v6recipe?.(nid) ? (sc.v6[nid] || (sc.textures.exists('v6_' + nid) ? registerPerson(sc, nid, sc.v6recipe(nid), G.D.sprites.px || 96) : null)) : null, later = nid && sc.v6recipe?.(nid) && !v6k;   // v0.46.36.10: a prisoner whose picture is not drawn yet shows the small one and gets the detailed one a frame at a time after the world is up   // an NPC prisoner wears their own V9 art
          if (v6k) sc.v6[nid] = v6k;
          const pr = (v6k ? sc.add.sprite(pos[0] * T + 16, pos[1] * T + 32, v6k, 'idle_0').setOrigin(0.5, 0.88).setDisplaySize(G.D.sprites.size || 52, G.D.sprites.size || 52).setFlipX(!!pk.flip) : sc.add.sprite(pos[0] * T + 16, pos[1] * T + 30, pk.key).setOrigin(0.5, 0.92).setScale(pk.scale).setFlipX(!!pk.flip)).setDepth(pos[1] * T + 12); prs.push(pr);
          if (v6k && sc.anims.get(v6k + ':idle')) pr.play(v6k + ':idle');
          if (later) sc.lateQ.push((function* () { const k = yield* registerPersonSteps(sc, nid, sc.v6recipe(nid), G.D.sprites.px || 96); if (k && pr.scene) { sc.v6[nid] = k; pr.setTexture(k, 'idle_0').setOrigin(0.5, 0.88).setScale(1).setDisplaySize(G.D.sprites.size || 52, G.D.sprites.size || 52); if (sc.anims.get(k + ':idle')) pr.play(k + ':idle'); } })());
        sc.tweens.add({ targets: pr, y: pr.y - 3, duration: 1100 + i * 170, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' }); });
      (sc.dun.cells ||= {})[d.id] = { d, c, bars, prs, pr: prs[0], x: c.stand[0] * T + 16, y: c.stand[1] * T + 16 };   // one cell per dungeon
    }
    for (const [gx, gy] of d.pillarGlyphs || []) { const s = sc.add.image(gx * T + 16, gy * T + 16, 'dun_glyph').setBlendMode('ADD').setAlpha(0.8).setDepth(gy * T + 20); sc.dun.glyphs.push(s); }
  }
}

// Door targets for the Act button (called from updateTarget).
export function dungeonTargets(sc, consider, dist) {
  if (!sc.dun) return;
  for (const o of sc.dun.doors) consider({ kind: 'dungeon', ref: o.d, label: 'Enter' }, dist(o.x, o.y), 40);
  for (const o of sc.dun.exits) consider({ kind: 'dungeonExit', ref: o.d, label: 'Leave' }, dist(o.x, o.y), 44);
  for (const k of Object.values(sc.dun.cells || {})) if (!G.S.flags[k.c.flag]) consider({ kind: 'cell', ref: k }, dist(k.x, k.y), 56);
  for (const o of sc.dun.valves) consider({ kind: 'valve', ref: o.d, label: sc.time.now < sc.dun.coolUntil ? 'Cooled' : 'Turn valve' }, dist(o.x, o.y), 44);
}
export function useDungeonTarget(sc, t) {
  const S = G.S;
  if (t.kind === 'dungeon') {
    const d = t.ref, b = G.bossOf(d.id); if (!G.dungeonDef(d.id)) return;
    if (d.needsPartyTag && !G.partyHasTag(d.needsPartyTag)) return dialog([['', d.needsPartyText || 'You should not go in alone. Someone from the guild must come with you.']]);   // v0.40.9.6
    if (S.pets.dungeon === 'wait') for (const k of ['dog', 'cat', 'eagle']) if (G.petOutId(k)) { const dp = UI.dogPos && UI.dogPos(k); G.petWait(k, dp ? dp.x : S.pos.x, dp ? dp.y : S.pos.y, true); }
    S.pos.x = d.enter[0] * T + 16; S.pos.y = d.enter[1] * T + 4; S.dungeons.entered[d.id] = true;
    sc.cameras.main.flash(250, 10, 8, 6); sc.trail.length = 0; sc.refollow(); G.logEvent(`Entered ${d.name}`);
    toast(d.name, 'gold big'); if (b && G.bossReady(b.id)) lumen('Something big lives at the far end. Ordinary hits will barely scratch it. Look for a weak point.', 8000);
    G.autosave();
  } else if (t.kind === 'dungeonExit') {
    const d = t.ref; removeBoss(sc);
    for (const w of G.petsWaiting()) if (w.auto) { G.petCall(w.id); const sp = sc.dogSprite(w.id); if (sp) sp.setPosition(d.entrance[0] * T + 16, (d.entrance[1] + 2) * T); }
    S.pos.x = d.entrance[0] * T + 16; S.pos.y = (d.entrance[1] + 2) * T; sc.cameras.main.flash(250, 240, 230, 200); sc.trail.length = 0; sc.refollow(); G.autosave();
  } else if (t.kind === 'cell') {
    const k = t.ref, c = k.c;
    if (c.npc || c.npcs) {   // v0.41: a generic cell (the Wulff sisters, Clara Wulff): the lines come from data
      if (!(S.inv[c.key] > 0)) return dialog(c.hintLines);
      const r = G.freeCell(c); for (const b of k.bars) b.destroy(); const [bx, y0, y1] = c.bars; for (let y = y0; y <= y1; y++) sc.solid[(y + sc.oy) * sc.cols + bx] = 0;
      for (const pr of k.prs || [k.pr]) sc.tweens.add({ targets: pr, alpha: 0, y: pr.y - 30, duration: 700, onComplete: () => pr.destroy() }); delete sc.dun.cells[k.d.id]; sc.cameras.main.flash(300, 255, 230, 160);
      return dialog(G.cellLines(c), () => { const ids = c.npcs || [c.npc], names = ids.map(i => G.npcInfo(i).name.split(' ')[0]); const joined = (r.joinedIds || (r.joined ? ids : [])).map(i => G.npcInfo(i).name.split(' ')[0]), home = names.filter(n => !joined.includes(n)); if (joined.length) toast(`${joined.join(' and ')} join${joined.length > 1 ? '' : 's'} you. Menu > People > Followers.`, 'good big'); if (home.length) toast(`${home.join(' and ')} will wait for you at ${c.homeName || 'home'}.`, 'good big'); });
    }
    if (!(S.inv[c.key] > 0)) return dialog([['Borook', 'Psst. Over here. The Ape Tyrant has the key on his belt. He is much too big for a small cell, so he put me in the large one.'], ['Borook', 'If you win, I will wait. I am very good at waiting. I am terrible at it, but I am good at pretending.']]);
    const r = G.freeBryn(); for (const b of k.bars) b.destroy(); const [bx, y0, y1] = c.bars; for (let y = y0; y <= y1; y++) sc.solid[(y + sc.oy) * sc.cols + bx] = 0;
    sc.tweens.add({ targets: k.pr, alpha: 0, y: k.pr.y - 30, duration: 700, onComplete: () => k.pr.destroy() }); delete sc.dun.cells[k.d.id]; sc.cameras.main.flash(300, 255, 230, 160);
    dialog([['', 'The key turns with a heavy clunk. The bars swing wide, and a small blue and yellow dragon explodes out of the cell in a whirl of wings.'], ['Borook', 'FREE! Oh, thank you, thank you. I counted the bricks forty times and the last count was wrong.'], ['Borook', r.joined ? 'I am coming with you. If you want to fly, find me and say so. I can carry you over the sea, and I can breathe fire at things.' : 'Your party is full, so I will wait at the Dragon\'s Refuge with Tia. When you have a space, ask me to join. I can carry you over the sea, and I can breathe fire.']], () => { toast(r.joined ? 'Borook joins you! Ride him from the Act button.' : 'Borook waits at the Dragon\'s Refuge.', 'gold big'); refreshHud(); sc.updateQuestNpcs?.(); });
  } else if (t.kind === 'valve') {
    if (sc.time.now < sc.dun.coolUntil) return toast('The lava is already cooled.');
    sc.dun.coolUntil = sc.time.now + 120000; toast('Water floods the channels. The lava cools to stone for two minutes.', 'good big'); sc.cameras.main.flash(300, 160, 200, 255);
  }
}

const inRect = (x, y, r) => x >= r[0] && x <= r[2] && y >= r[1] && y <= r[3];
function arenaOf(d) { const [a, b, c, e] = d.arena; return [a * T, b * T, (c + 1) * T, (e + 1) * T]; }

function spawnBoss(sc, d) {
  const def = G.bossOf(d.id); if (!def || !G.bossReady(def.id) || sc.dun.boss) return;
  const [bx, by] = d.bossAt, x = bx * T + 16, y = by * T + 16, [w, h] = bossDisplaySize(sc, def);
  const s = sc.add.image(x, y, bossTex(sc, def.art)).setOrigin(0.5, 0.92).setDisplaySize(w, h).setDepth(y).setAlpha(0);
  sc.tweens.add({ targets: s, alpha: 1, duration: 700 });
  const cfg = { name: def.name, tier: 'boss', hp: def.hp, damage: def.damage, speed: def.speed, xp: def.xp, hitMs: def.hitMs, big: true, dboss: def };
  const sl = { kind: def.id, cfg, sp: { dboss: true, rect: [0, 0, 0, 0] }, x, y, s, hp: def.hp, hitAt: 0, dir: 0, turn: 0, stunUntil: 0, tint: 0, base: 1, bst: newBoss(def, sc.time.now), noted: true, w, h };
  if (def.poses) loadPoseArt(sc, def);   // v0.36.17: the ten poses load when the fight starts, not at game start
  sc.slimes.push(sl); sc.dun.boss = sl; sc.dun.bossDungeon = d;
  if (!sc.dun.intro[def.id]) { sc.dun.intro[def.id] = true; dialog(def.intro); }
}
export function removeBoss(sc) {
  const b = sc.dun?.boss; if (!b) return;
  clearSummons(sc,b);
  clearFx(sc);
  b.hp=0; const i = sc.slimes.indexOf(b); if (i >= 0) sc.slimes.splice(i, 1);
  sc.tweens.killTweensOf(b.s); b.s.destroy(); for (const k of ['patch', 'eyeFx', 'mouthFx', 'shadow']) b[k]?.destroy(); sc.dun.boss = null;
}

// The Cinder-Heart Lantern's passive fire: in the dark, shadow mobs close to you burn.
function auraTick(sc, time) {
  const S = G.S; if (!G.gearStat('burnAura') || time < (sc.auraAt || 0)) return; sc.auraAt = time + 1200;
  if (G.darkness() < 0.5 && !G.inDungeon()) return;
  for (const m of [...sc.slimes]) if (m.hp > 0 && !m.cfg.dboss && (m.cfg.jungle || m.cfg.shadow) && Math.hypot(m.x - S.pos.x, m.y - S.pos.y) < 90) { sc.float(m.x, m.y - 40, 'burn', '#ff9a4a'); sc.hitSrc = 'other'; sc.hurtSlime(m, 2); }
}
export function updateDungeons(sc, time, delta) {
  auraTick(sc, time);
  const S = G.S, D = sc.dun; if (!D || !D.defs.length) return;
  const here = G.dungeonAtTile(Math.floor(S.pos.x / T), Math.floor(S.pos.y / T));
  for (const t of D.torches) t.g.setAlpha(0.5 + 0.18 * Math.sin(time / 130 + t.seed) + 0.08 * Math.sin(time / 47 + t.seed * 2)).setScale(0.95 + 0.07 * Math.sin(time / 170 + t.seed));
  const d0 = D.defs.find(x => x.id === here), cool = time < D.coolUntil;
  for (const l of D.lava) { l.r.setFillStyle(cool ? 0x5d5a55 : 0xff5a1a, cool ? 1 : 0.85); l.gl.setAlpha(cool ? 0 : 0.18 + 0.12 * Math.sin(time / 260 + l.rect[0])); }
  for (const g of D.glyphs) g.setAngle(time / 40 % 360);
  if (D.boss && D.bossDungeon?.id !== here) removeBoss(sc);
  if (!here) return;
  // blade traps swing across the corridor
  for (const b of D.blades) {
    if (b.id !== here) continue; const ph = Math.sin(time / b.tr.ms * Math.PI * 2 + b.cx);
    b.s.setPosition(b.cx + ph * b.tr.range * T, b.tr.y * T + 16); b.s.setAngle(ph * 18);
    if (time > (b.hitAt || 0) && Math.hypot(b.s.x - S.pos.x, b.s.y - (S.pos.y - 10)) < 22) { b.hitAt = time + 900; sc.hitPlayer({ hp: 0, x: b.s.x, y: b.s.y, s: b.s, cfg: {} }, { damage: b.tr.dmg, cause: 'trap' }); }
  }
  // lava burns unless it has been cooled
  if (!cool && time > (D.lavaAt || 0)) for (const l of D.lava) if (l.id === here && inRect(S.pos.x, S.pos.y, l.rect)) { D.lavaAt = time + 600; sc.hitPlayer({ hp: 0, x: S.pos.x, y: S.pos.y, s: sc.player, cfg: {} }, { damage: 2, cause: 'lava' }); break; }
  // v0.42.4: the mobs on the path before the boss (data: dungeon.mobs). They gather while you are in the dungeon and are not part of the world spawn table.
  if (d0 && d0.mobs && time > (D.mobAt || 0)) { D.mobAt = time + 2500; for (const m of d0.mobs) sc.trySpawn({ enemy: m.enemy, rect: m.rect, max: m.max, roam: 6 }); }
  // the boss wakes when you step into its arena
  const d = D.defs.find(x => x.id === here);
  if (d && !D.boss && G.bossReady(G.bossOf(d.id)?.id) && inRect(S.pos.x, S.pos.y, arenaOf(d))) spawnBoss(sc, d);
  if (d && d.id === 'alex_lair' && inRect(S.pos.x, S.pos.y, arenaOf(d))) k7Enter(sc);   // v0.38.6: Alex waits in the arena
  if(D.boss&&D.bossDungeon)tickSummons(sc,D.boss,arenaOf(D.bossDungeon),S.pos,time,G.D.items.enemies);
  if (D.boss && !D.boss.cfg.dboss.drake && !inRect(S.pos.x, S.pos.y, [arenaOf(D.bossDungeon)[0] - 160, arenaOf(D.bossDungeon)[1] - 160, arenaOf(D.bossDungeon)[2] + 160, arenaOf(D.bossDungeon)[3] + 160])) removeBoss(sc);   // you ran away: it goes back to sleep at full health
}

// ---- the fight ----
export function bossTick(sc, sl, time, dt, d) {
  const S = G.S, def = sl.cfg.dboss, st = sl.bst;
  if (def.mirage) return mirageTick(sc, sl, time, dt);   // v0.36.18: a phantom copy
  st.hp = sl.hp;
  const ux = d > 0 ? (S.pos.x - sl.x) / d : 0, uy = d > 0 ? (S.pos.y - sl.y) / d : 0;
  if (def.duel?.partner) { const pt = sc.slimes.find(m => m !== sl && m.hp > 0 && m.cfg.dboss?.riftDuo && m.cfg.dboss.id === def.duel.partner); st.support = pt ? def.duel.supportDef || 0 : 0; if (pt && def.duel.supportRegen && sl.hp > 0) { sl.hp = Math.min(def.hp, sl.hp + def.duel.supportRegen * dt); st.hp = sl.hp; } }   // v0.46.32: Cam beside Dina adds +6 defense and +4 HP a second
  if (def.duel?.regenPerSec && sl.hp > 0) { sl.hp = Math.min(def.hp, sl.hp + def.duel.regenPerSec * dt); st.hp = sl.hp; }   // v0.42.4: a light regeneration
  if (def.drake && time >= st.stunUntil && st.phase !== 'rear' && sl.hp > 0) sl.hp = Math.min(def.hp, sl.hp + def.drake.regenPerSec * (st.enraged ? 1.5 : 1) * dt);   // Urulok mends faster than you can hurt him; only a stun stops it
  const r = bossStep(def, st, { dist: d, ux, uy, intelligent:G.intelligenceOn() }, time);
  if (r.vx || r.vy) { const sp = def.speed * r.mult * dt; sc.moveBody(sl, r.vx * sp, r.vy * sp); if(def.drake){const a=arenaOf(sc.dun.bossDungeon);sl.x=Math.max(a[0]+16,Math.min(a[2]-16,sl.x));sl.y=Math.max(a[1]+16,Math.min(a[3]-16,sl.y));} sl.s.setFlipX(r.vx < 0); }
  for (const a of r.acts) bossAct(sc, sl, def, a, time, ux, uy);
  const open = exposed(def, st, time), ph = st.phase;
  if(!def.drake){const intelligent=G.intelligenceOn();if(intelligent&&ph==='inhale'&&st.breathAim)sl.s.setFlipX(st.breathAim[0]<0);bossTell(sc,sl,def,st,intelligent);}
  sl.s.setPosition(sl.x, sl.y + (ph === 'knee' ? 12 : 0) - (sl.lift || 0)).setDepth(sl.y).setDisplaySize(sl.w, sl.h * (ph === 'knee' ? 0.86 : 1));
  if (sc.time.now - (sl.hurtAt || 0) > 120) {
    if (ph === 'windup' || ph === 'slamWarn' || ph === 'inhale' || ph === 'rear') sl.s.setTint(Math.floor(time / 110) % 2 ? 0xffe9a0 : 0xffffff);
    else if (open && !def.drake) sl.s.setTint(Math.floor(time / 200) % 2 ? 0x9fe8ff : 0xffffff);
    else if (st.enraged && !(def.poses && sl.poseKey && sl.poseKey !== 'base')) sl.s.setTint(0xffb0a0); else sl.s.clearTint();
  }
  sl.s.setAlpha(1);
  if (def.drake && def.patch) {   // v0.36.12 Urulok's real art, enhanced for play: breathing, a roar when he rears, pulsing eye, throat and heart-patch glows (all overlays, flipped with him)
    const flip = sl.s.flipX ? -1 : 1, rear = ph === 'rear', stun = ph === 'stunned', pulse = 0.55 + 0.45 * Math.sin(time / 90), br = Math.sin(time / 650);
    const kx = (rear ? 1.04 : 1) * (1 - 0.006 * br), ky = (rear ? 1.08 : 1) * (1 + 0.012 * br) * (ph === 'knee' ? 0.86 : 1);   // breathing; he rises up on his legs to roar
    // v0.36.17: each phase has its own pose (a texture swap with a quick cross-fade), falling back to the original art until the pose has loaded
    let key = def.poses ? poseKey(def, st, time, ph) : 'base';
    if (sl.forcePose && time < sl.forcePoseUntil) key = sl.forcePose;
    if (key !== 'base' && !sc.textures.exists('boss_urulok_' + key)) key = 'base';
    if (key !== sl.poseKey) {
      if (sl.poseKey !== undefined && sc.textures.exists(sl.s.texture.key)) { const gh = sc.add.image(sl.s.x, sl.s.y, sl.s.texture.key).setOrigin(0.5, 0.92).setFlipX(sl.s.flipX).setDisplaySize(sl.s.displayWidth, sl.s.displayHeight).setDepth(sl.s.depth + 1); sc.tweens.add({ targets: gh, alpha: 0, duration: 140, onComplete: () => gh.destroy() }); }
      sl.s.setTexture(key === 'base' ? 'boss_urulok' : 'boss_urulok_' + key); sl.poseKey = key;
    }
    const pose = poseData(def, key), pw = pose.size[0], pHt = pose.size[1];
    sl.s.setDisplaySize(pw * kx, pHt * ky);
    if (key !== 'base') sl.s.clearTint();
    const pt = bodyPoints(sl, def, kx, ky, pose), at = (f) => [pt.at(f)[0], pt.at(f)[1]];
    const glow = (k, w, h, col) => sl[k] || (sl[k] = sc.add.ellipse(0, 0, w, h, col, 0.5).setBlendMode(Phaser.BlendModes.ADD).setDepth(7001));
    const P = glow('patch', 40, 46, 0xffd56a), E = glow('eyeFx', 34, 22, 0xffa030), M = glow('mouthFx', 96, 70, 0xff8a2a);
    P.setPosition(...at(pose.patch)); P.setFillStyle(stun ? 0x9fe8ff : 0xffd56a, rear ? 0.35 + 0.5 * pulse : stun ? 0.7 : 0.14 + 0.06 * Math.sin(time / 600)); P.setScale(rear ? 1.2 + 0.5 * pulse : stun ? 1.4 : 0.8);
    const rage = st.enraged ? 1 : 0, blink = Math.sin(time / 2300) > 0.97 ? 0 : 1;   // an occasional blink
    E.setPosition(...at(pose.eye)); E.setAlpha((key !== 'base' ? 0.6 : 1) * (0.28 + 0.22 * Math.sin(time / 420) + 0.3 * rage + (rear ? 0.25 : 0)) * blink); E.setScale(1 + 0.4 * rage + (rear ? 0.3 : 0));
    realShadow(sc, sl, pw); ambient(sc, sl, def, st, time, dt, ph); if (def.fx) magmaTick(sc, sl, def, st, time, arenaOf(sc.dun.bossDungeon));
    M.setPosition(...at(pose.mouth)); M.setAlpha((key !== 'base' ? 0.55 : 1) * (0.12 + 0.1 * Math.sin(time / 380) + 0.25 * rage + (ph === 'rear' || ph === 'exhale' ? 0.45 : 0) + (ph === 'cast' ? 0.2 : 0))); M.setScale(1 + (ph === 'exhale' ? 0.7 : 0));
  }
}
function ring(sc, x, y, r, col, ms) { const c = sc.add.circle(x, y, 8, col, 0.3).setStrokeStyle(2, 0xffffff).setDepth(7000); sc.tweens.add({ targets: c, radius: r, alpha: 0.05, duration: ms, onComplete: () => c.destroy() }); }
function bossTell(sc,sl,def,st,enabled){
 const type=enabled&&(st.phase==='inhale'&&st.breathAim?'cone':st.phase==='slamWarn'?'slam':st.phase==='windup'?'dash':null);
 if(!type){if(sl.bossTell?.scene)sl.bossTell.destroy();sl.bossTell=null;return;}
 if(!sl.bossTell){sl.bossTell=sc.add.graphics().setDepth(sl.y-1);if(!sl.bossTellCleanup){sl.bossTellCleanup=true;sl.s.once('destroy',()=>{if(sl.bossTell?.scene)sl.bossTell.destroy();});}}
 const g=sl.bossTell;g.clear();g.setDepth(sl.y-1);g.lineStyle(2,0xffd27a,.95);g.fillStyle(0xffa24c,.17);
 if(type==='cone'){const points=breathSector(sl.x,sl.y,...st.breathAim,def.breath.coneRange);g.fillPoints(points,true);g.strokePoints(points,true);}
 else if(type==='slam'){g.fillCircle(sl.x,sl.y,def.eye.slamRadius);g.strokeCircle(sl.x,sl.y,def.eye.slamRadius);}
 else {const [x,y]=st.dashDir,r=def.speed*def.duel.dashMult*(st.enraged?1.25:1)*.45;const ex=sl.x+x*r,ey=sl.y+y*r;g.lineBetween(sl.x,sl.y,ex,ey);g.lineBetween(ex,ey,ex-x*14-y*9,ey-y*14+x*9);g.lineBetween(ex,ey,ex-x*14+y*9,ey-y*14-x*9);}
}
function bossAct(sc, sl, def, a, time, ux, uy) {
  const S = G.S, water = 1 - Math.min(0.8, G.gearStat('waterResist') / 100), ai = def.duel && def.duel.ai && def.duel.ai[a.t];
  if (ai) sc.float(sl.x, sl.y - sl.h - (a.t === 'enrage' ? 10 : 0), ai.name, ai.color);   // Jon's powers are named AIs (data/jon.json)
  switch (a.t) {
    case 'shock': {   // Voltgard Shock: a ring flashes at his feet, then bursts. Step out of it.
      ring(sc, sl.x, sl.y, a.radius, 0xffe45a, a.ms);
      sc.time.delayedCall(a.ms, () => { if (!sc.jonFight) return; ring(sc, sl.x, sl.y, a.radius, 0xffffff, 200); sc.cameras.main.shake(160, 0.006); if (Math.hypot(S.pos.x - sl.x, S.pos.y - sl.y) < a.radius) sc.hitPlayer(sl, { damage: a.dmg, cause: 'boss' }); });
      break;
    }
    case 'solar': {   // Gia's Solar Ray: a bright line toward you, then it fires
      const ang = Math.atan2(a.uy, a.ux), beam = sc.add.rectangle(sl.x, sl.y - 14, a.range, 6, 0xffe070, 0.35).setOrigin(0, 0.5).setRotation(ang).setDepth(7000);
      const sx = sl.x, sy = sl.y - 14, px = S.pos.x, py = S.pos.y - 10;
      sc.tweens.add({ targets: beam, scaleY: 6, alpha: 0.9, duration: 800, onComplete: () => {
        sc.tweens.add({ targets: beam, alpha: 0, duration: 200, onComplete: () => beam.destroy() });
        const dx = S.pos.x - sx, dy = S.pos.y - 10 - sy, along = dx * Math.cos(ang) + dy * Math.sin(ang), side = Math.abs(-dx * Math.sin(ang) + dy * Math.cos(ang));
        if (along > 0 && along < a.range && side < 22) sc.hitPlayer(sl, { damage: Math.max(1, Math.round(a.dmg)), cause: 'boss' });
      } });
      break;
    }
    case 'storm': for (const off of [-0.5, 0, 0.5]) {   // Prompt Storm: three bolts in a fan
      const c = sc.add.ellipse(sl.x, sl.y - 14, 20, 10, 0xb060e0, 0.85).setStrokeStyle(2, 0xffffff).setDepth(7000), cs = Math.cos(off), sn = Math.sin(off), tx = S.pos.x + (a.uy * -off * 70), ty = S.pos.y - 10 + (a.ux * off * 70);
      sc.tweens.add({ targets: c, x: tx, y: ty, duration: 700, onComplete: () => { c.destroy(); if (Math.hypot(S.pos.x - tx, S.pos.y - 10 - ty) < 30) sc.hitPlayer(sl, { damage: a.dmg, cause: 'boss' }); } });
    } break;
    case 'melee': sc.hitPlayer(sl, { damage: a.dmg, cause: 'boss' }); break;
    case 'heavy': {   // v0.46.32 Heavy Punch: a ring warns, then 22 to 44 damage and knockback if you are still inside
      ring(sc, sl.x, sl.y, a.radius, 0xff8a5a, a.ms); sc.float(sl.x, sl.y - sl.h, 'HEAVY PUNCH!', '#ffb060');
      sc.time.delayedCall(a.ms, () => { if (!sc.jonFight || sl.hp <= 0) return; ring(sc, sl.x, sl.y, a.radius, 0xffffff, 220); sc.cameras.main.shake(260, 0.01); const dd = Math.hypot(S.pos.x - sl.x, S.pos.y - sl.y);
        if (dd < a.radius) { sc.hitPlayer(sl, { damage: a.min + Math.floor(Math.random() * (a.max - a.min + 1)), cause: 'boss' }); const k = a.knock / (dd || 1); sc.moveBody(S.pos, (S.pos.x - sl.x) * k * 0.5, (S.pos.y - sl.y) * k * 0.5); } });
      break;
    }
    case 'barrier': sc.float(sl.x, sl.y - sl.h, 'BARRIER', '#d0b8ff'); sl.s.setTint(0xc8b0ff); sc.time.delayedCall(a.ms, () => { if (sl.s.active) sl.s.clearTint(); }); break;
    case 'evade': { sc.float(sl.x, sl.y - sl.h, 'evades', '#bfe6ff'); const sx = -a.uy * 46, sy = a.ux * 46; sc.moveBody(sl, sx, sy); sl.s.setAlpha(0.55); sc.time.delayedCall(a.ms, () => { if (sl.s.active) sl.s.setAlpha(1); }); break; }
    case 'buff': sc.float(sl.x, sl.y - sl.h, '+' + a.def + ' DEFENSE', '#8fe8a0'); sl.s.setTint(0xb8f0c0); sc.time.delayedCall(a.ms, () => { if (sl.s.active) sl.s.clearTint(); }); break;
    case 'charge': {   // charged magic: a bright circle where you stand, then it bursts
      const tx = S.pos.x, ty = S.pos.y; ring(sc, tx, ty, a.radius, 0xff7acb, a.ms); sc.float(sl.x, sl.y - sl.h, 'charging...', '#ff9ad0');
      sc.time.delayedCall(a.ms, () => { if (!sc.jonFight || sl.hp <= 0) return; ring(sc, tx, ty, a.radius, 0xffffff, 200); sc.cameras.main.shake(180, 0.006); if (Math.hypot(S.pos.x - tx, S.pos.y - ty) < a.radius) sc.hitPlayer(sl, { damage: a.dmg, cause: 'boss' }); });
      break;
    }
    case 'pulse': {   // Cam's Healing Pulse mends herself and her partner
      for (const m of sc.slimes) if (m.hp > 0 && m.cfg.dboss?.riftDuo && Math.hypot(m.x - sl.x, m.y - sl.y) < 400) { m.hp = Math.min(m.cfg.dboss.hp, m.hp + a.amount); m.bst.hp = m.hp; sc.float(m.x, m.y - m.h, '+' + a.amount, '#8fe8a0'); }
      if (!sc.slimes.some(m => m !== sl && m.cfg.dboss?.riftDuo && m.hp > 0)) { sl.hp = Math.min(def.hp, sl.hp + a.amount); sl.bst.hp = sl.hp; sc.float(sl.x, sl.y - sl.h, '+' + a.amount, '#8fe8a0'); }
      ring(sc, sl.x, sl.y, 90, 0x8fffa0, 600); break;
    }
    case 'windup': if (!ai) sc.float(sl.x, sl.y - sl.h, 'charging!', '#ffe9a0'); break;
    case 'open': if (!ai) sc.float(sl.x, sl.y - sl.h, 'OPEN', '#9fe8ff'); break;
    case 'enrage': if (ai) ring(sc, sl.x, sl.y, 70, 0x8fffa0, 900); else sc.float(sl.x, sl.y - sl.h - 10, 'enraged', '#ff8f7a'); sc.cameras.main.shake(200, 0.006); break;
    case 'arrow': {   // v0.42.4 purple arrows that steal your health
      const dmg = a.min + Math.floor(Math.random() * (a.max - a.min + 1)), tx = S.pos.x, ty = S.pos.y - 10, ang = Math.atan2(ty - (sl.y - 14), tx - sl.x);
      const c = sc.add.rectangle(sl.x, sl.y - 14, 22, 4, a.color || 0xc070ff, 0.95).setStrokeStyle(1, 0xffffff).setRotation(ang).setDepth(7000);
      sc.tweens.add({ targets: c, x: tx, y: ty, duration: 480, onComplete: () => { c.destroy(); if (Math.hypot(S.pos.x - tx, S.pos.y - 10 - ty) < 30) { sc.hitPlayer(sl, { damage: dmg, cause: 'boss' }); if (a.steal && sl.hp > 0) { sl.hp = Math.min(def.hp, sl.hp + Math.round(dmg * a.steal)); sl.bst.hp = sl.hp; sc.tweens.add({ targets: sl.s, alpha: 0.6, duration: 90, yoyo: true }); } } } });
      break;
    }
    case 'wave': {
      const c = sc.add.ellipse(sl.x, sl.y - 14, 26, 12, a.color || 0x7fd6ff, 0.8).setStrokeStyle(2, 0xffffff).setDepth(7000), tx = S.pos.x, ty = S.pos.y - 10;
      sc.tweens.add({ targets: c, x: tx, y: ty, duration: 650, onComplete: () => { c.destroy(); if (Math.hypot(S.pos.x - tx, S.pos.y - 10 - ty) < 34) sc.hitPlayer(sl, { damage: Math.max(1, Math.round(a.dmg * water)), cause: 'boss', stun: a.stun }); } });
      break;
    }
    case 'warn': ring(sc, sl.x, sl.y, a.radius, 0xffb060, a.ms); sc.float(sl.x, sl.y - sl.h, 'SLAM!', '#ffb060'); break;
    case 'slam': {
      ring(sc, sl.x, sl.y, a.radius, 0xffffff, 260); sc.cameras.main.shake(260, 0.01);
      const d = Math.hypot(S.pos.x - sl.x, S.pos.y - sl.y);
      if (d < a.radius) { sc.hitPlayer(sl, { damage: a.dmg, cause: 'boss' }); const k = a.knock / (d || 1); sc.moveBody(S.pos, (S.pos.x - sl.x) * k * 0.5, (S.pos.y - sl.y) * k * 0.5); }
      break;
    }
    case 'rise': sc.float(sl.x, sl.y - sl.h, 'it rises', '#ffffff'); break;
    case 'inhale': sc.float(sl.x, sl.y - sl.h, 'inhaling... hit its jaws!', '#ffd36a'); break;
    case 'breath': {
      const o = def.drake && sl.pt ? sl.pt.mouth : [sl.x, sl.y - 20]; if (def.drake) { flameJet(sc, o, ux, uy, a.range, 1100); sc.cameras.main.shake(500, 0.004); }
      if(a.locked&&!def.drake){const g=sc.add.graphics().setDepth(sl.y-1),points=breathSector(sl.x,sl.y,a.ux,a.uy,a.range);g.fillStyle(0xff8a2a,.48);g.fillPoints(points,true);g.lineStyle(2,0xffd27a,.95);g.strokePoints(points,true);sc.tweens.add({targets:g,alpha:0,duration:650,onComplete:()=>g.destroy()});}
      else {const cone = sc.add.triangle(o[0], o[1], 0, 0, a.range * ux - a.range * uy * 0.5, a.range * uy + a.range * ux * 0.5, a.range * ux + a.range * uy * 0.5, a.range * uy - a.range * ux * 0.5, 0xff8a2a, 0.55).setOrigin(0, 0).setDepth(7000);
      sc.tweens.add({ targets: cone, alpha: 0, duration: 1100, onComplete: () => cone.destroy() }); }
      const dx = S.pos.x - sl.x, dy = S.pos.y - sl.y, dd = Math.hypot(dx, dy) || 1;
      if (dd < a.range && (dx * a.ux + dy * a.uy) / dd > 0.55) sc.hitPlayer(sl, { damage: Math.max(1, Math.round(a.dmg * water)), cause: 'boss' });
      break;
    }
    case 'rear': if(def.drake) for(const cl of [...(sc.clones||[])]) popClone(sc,cl); sc.float(sl.x, sl.y - sl.h, 'Heart exposed! Use non-fire ranged attacks or magic!', '#ffd36a'); sc.cameras.main.shake(300, 0.005); break;
    case 'smoke': {   // black smoke fills the arena and hides him for a while
      sc.float(sl.x, sl.y - sl.h, 'black smoke!', '#9aa4ab');
      const cam = sc.cameras.main, ov = sc.add.rectangle(0, 0, cam.width / cam.zoom, cam.height / cam.zoom, 0x0c0a09, 1).setOrigin(0).setScrollFactor(0).setDepth(6900).setAlpha(0);   // fill alpha 1, fade with the object alpha (a fill alpha of 0 would never show)
      sc.tweens.add({ targets: ov, alpha: 0.6, duration: 600, yoyo: true, hold: a.hold, onComplete: () => ov.destroy() });
      smokeBurst(sc, sl, 1400);
      break;
    }
    case 'napalm': {   // he spits balls of dragonfire from his mouth; each lands as a burning patch with real flames
      sc.float(sl.x, sl.y - sl.h, 'DRAGONFIRE!', '#ff8a2a');
      const mo = sl.pt?.mouth || [sl.x, sl.y - sl.h * 0.6];
      for (let i = 1; i <= a.pools; i++) {
        const px = sl.x + a.ux * i * a.gap + (i % 2 ? 10 : -10) * a.uy, py = sl.y + a.uy * i * a.gap - (i % 2 ? 10 : -10) * a.ux;
        sc.time.delayedCall((i - 1) * 110, () => spit(sc, mo, px, py, 380, () => {
          const f = sc.add.ellipse(px, py, 52, 30, 0xff7a1e, 0.5).setStrokeStyle(2, 0xffd36a).setDepth(6000); f.setScale(0.2);
          sc.tweens.add({ targets: f, scale: 1, duration: 300 });
          const kills = [flame(sc, px - 11, py + 5, 24), flame(sc, px + 13, py + 3, 20), flame(sc, px, py - 5, 30)];   // a small bonfire per patch
          const ev = sc.time.addEvent({ delay: 450, loop: true, callback: () => { if (Math.hypot(S.pos.x - px, S.pos.y - 10 - py) < 34) sc.hitPlayer(sl, { damage: a.dmg, cause: 'boss' }); } });
          sc.time.delayedCall(a.lastMs, () => { ev.remove(); kills.forEach(k => k()); sc.tweens.add({ targets: f, alpha: 0, duration: 400, onComplete: () => f.destroy() }); });
        }));
      }
      break;
    }
    case 'mirage': {   // v0.36.18 the heat mirage: two phantom copies for a few seconds; only the real one casts a shadow
      sc.float(sl.x, sl.y - sl.h, 'the air shimmers... which one is real?', '#ffd0a0');
      sc.time.delayedCall(a.ms * 0.5, () => { if (sl.hp > 0 && sc.dun.boss === sl) mirageSpawn(sc, sl, def, arenaOf(sc.dun.bossDungeon)); });
      break;
    }
    case 'claw': {   // v0.36.17 close attack: a fan in front of him fills in, then three slashes land
      sc.float(sl.x, sl.y - sl.h, 'CLAW!', '#ffb060');
      clawFan(sc, sl, a, (ang, half) => { const dx = S.pos.x - sl.x, dy = S.pos.y - 10 - sl.y, dd = Math.hypot(dx, dy) || 1, off = Math.abs(((Math.atan2(dy, dx) - ang + Math.PI * 3) % (Math.PI * 2)) - Math.PI); sc.cameras.main.shake(160, 0.006); if (dd < a.range + 30 && off < half + 0.15) sc.hitPlayer(sl, { damage: a.dmg, cause: 'boss' }); });
      break;
    }
    case 'tail': {   // v0.36.17 close attack: a ring marks his reach, then the tail lashes round
      sc.float(sl.x, sl.y - sl.h, 'TAIL SWEEP!', '#ffb060');
      tailSweep(sc, sl, a, () => { const dx = S.pos.x - sl.x, dy = S.pos.y - sl.y, dd = Math.hypot(dx, dy) || 1; sc.cameras.main.shake(220, 0.008); if (dd < a.radius) { sc.hitPlayer(sl, { damage: a.dmg, cause: 'boss' }); sc.moveBody(S.pos, dx / dd * a.push, dy / dd * a.push); } });
      break;
    }
    case 'dive': {   // he beats up off the ground (his body rises), a shadow grows where he will land, dust and a ring on impact
      const tx = S.pos.x, ty = S.pos.y; sc.float(sl.x, sl.y - sl.h, 'DIVE! Move!', '#ffb060'); ring(sc, tx, ty, a.radius, 0xffb060, a.warn); diveShadow(sc, tx, ty, a.radius, a.warn);
      sc.tweens.add({ targets: sl, lift: 150, duration: 500, ease: 'Sine.easeOut' });
      sc.time.delayedCall(a.warn - 160, () => sc.tweens.add({ targets: sl, lift: 0, duration: 160, ease: 'Quad.easeIn' }));
      sc.time.delayedCall(a.warn, () => { ring(sc, tx, ty, a.radius, 0xffffff, 260); dust(sc, tx, ty, a.radius); sc.cameras.main.shake(300, 0.012); sl.lift = 0; if (def.poses) { sl.forcePose = 'wing'; sl.forcePoseUntil = sc.time.now + 450; } if (Math.hypot(S.pos.x - tx, S.pos.y - ty) < a.radius) sc.hitPlayer(sl, { damage: a.dmg, cause: 'boss' }); });
      break;
    }
    case 'gust': {   // a hurricane of wing beats
      sc.float(sl.x, sl.y - sl.h, 'wing gust!', '#cfe8ff'); ring(sc, sl.x, sl.y, a.radius, 0xcfe8ff, 700); wingGust(sc, sl, a.radius);
      sc.time.delayedCall(500, () => { const dx = S.pos.x - sl.x, dy = S.pos.y - sl.y, dd = Math.hypot(dx, dy) || 1; if (dd < a.radius) { sc.hitPlayer(sl, { damage: a.dmg, cause: 'boss' }); sc.moveBody(S.pos, dx / dd * a.push, dy / dd * a.push); } });
      break;
    }
    case 'gaze': {   // Dragon-Spell: keep moving or the stare freezes you with fear
      sc.float(sl.x, sl.y - sl.h, 'Dragon-Spell: do not stand still!', '#ff6a6a'); ring(sc, sl.x, sl.y, a.range, 0xff4040, a.gazeMs);
      const sx = S.pos.x, sy = S.pos.y; gazeBeam(sc, sl, sx, sy, a.gazeMs);
      sc.time.delayedCall(a.gazeMs, () => { if (Math.hypot(S.pos.x - sl.x, S.pos.y - sl.y) > a.range) return; if (Math.hypot(S.pos.x - sx, S.pos.y - sy) < 40) { sc.chillUntil = sc.time.now + a.fearMs; sc.float(S.pos.x - 14, S.pos.y - 62, 'frozen with fear', '#ff9a9a'); sc.cameras.main.flash(200, 255, 60, 60); } });
      break;
    }
    case 'recover': sc.float(sl.x, sl.y - sl.h, 'it shakes off the stun', '#ffffff'); break;
  }
}

// Damage to a boss (called from hurtSlime). Returns true when the call was fully handled here.
export function bossHit(sc, sl, dmg, src, elements) {
  const def = sl.cfg.dboss, st = sl.bst, now = sc.time.now;
  if (def.mirage) { popClone(sc, sl); return true; }   // v0.36.18: you shot a mirage
  const r = bossHurt(def, st, dmg, src || 'other', now, elements);
  sl.hurtAt = now; const heal=Math.min(r.heal||0,Math.max(0,def.hp-sl.hp)); sl.hp = Math.max(0, Math.min(def.hp,sl.hp+heal-r.dmg)); st.hp = sl.hp;
  if(r.events.some(e=>e.t==='fireAbsorb')) { sc.float(sl.x,sl.y-sl.h-28,heal?'+'+Math.round(heal)+' HP · FIRE ABSORBED':'FIRE ABSORBED','#8fe8a0'); if(now>=(st.laughAt||0)){st.laughAt=now+4000; sc.float(sl.x,sl.y-sl.h-52,'HA HA HA! Your fire feeds me!','#ffb04a');} if(!r.dmg)return true; }
  sc.float(sl.x, sl.y - sl.h, '-' + r.dmg + (r.dmg === 0 ? ' (deflected)' : r.dmg < dmg * 0.5 ? ' (resisted)' : ''), r.dmg < dmg * 0.5 ? '#9aa4ab' : '#fff');
  sl.s.setTintFill(0xffffff); sc.time.delayedCall(90, () => { if (sl.s.active) sl.s.clearTint(); });
  for (const e of r.events) {
    if (e.t === 'kneel') { sc.float(sl.x, sl.y - sl.h - 14, 'the eye is struck!', '#9fe8ff'); sc.cameras.main.shake(220, 0.008); }
    if (e.t === 'ricochet') { sc.float(G.S.pos.x, G.S.pos.y - 50, 'ricochet!', '#ffb0a0'); sc.hitPlayer(sl, { damage: e.dmg, cause: 'boss' }); }
    if (e.t === 'stunned') { sc.float(sl.x, sl.y - sl.h - 14, def.mechanic === 'drake' ? 'STUNNED - his regen stops!' : 'STUNNED - the core is open!', '#ffd36a'); sc.cameras.main.flash(160, 255, 200, 120); }
  }
  if (sl.hp <= 0) { if (def.jon) jonDown(sc, sl); else bossDown(sc, sl); }
  return true;
}
function bossDown(sc, sl) {
  const def = sl.cfg.dboss, S = G.S;
  clearSummons(sc,sl);
  const i = sc.slimes.indexOf(sl); if (i >= 0) sc.slimes.splice(i, 1);
  sc.dun.boss = null; sc.tweens.killTweensOf(sl.s);
  sc.tweens.add({ targets: sl.s, alpha: 0, duration: def.mechanic === 'duel' ? 1200 : def.drake ? 1600 : 700, onComplete: () => { sl.s.destroy(); for (const k of ['patch', 'eyeFx', 'mouthFx', 'shadow']) sl[k]?.destroy(); } });
  if (def.drake) clearFx(sc);
  if (def.drake) for (const k of ['patch', 'eyeFx', 'mouthFx', 'shadow']) if (sl[k]) sc.tweens.add({ targets: sl[k], alpha: 0, duration: 900 });   // his inner fire fades
  if (def.drake && def.poses?.rest && sc.textures.exists('boss_urulok_rest')) { sc.tweens.killTweensOf(sl.s); sl.s.setTexture('boss_urulok_rest').clearTint().setAlpha(1).setDisplaySize(def.poses.rest.size[0], def.poses.rest.size[1]); sc.tweens.add({ targets: sl.s, alpha: 0, delay: 3500, duration: 3200, onComplete: () => { sl.s.destroy(); for (const k of ['patch', 'eyeFx', 'mouthFx', 'shadow']) sl[k]?.destroy(); } }); }   // v0.36.17: he lies down and stays a while
  else if (def.drake) sc.tweens.add({ targets: sl.s, y: sl.s.y + 26, scaleY: sl.s.scaleY * 0.92, duration: 1600 });   // the body lowers
  sc.cameras.main.flash(300, 255, 255, 255);
  if (def.victory) { banner(def.victory.banner, def.victory.sub); victoryBurst(sc, sl.x, sl.y - sl.h * 0.4, def.victory.coins || 40); sc.cameras.main.shake(700, 0.006); }   // v0.36.14
  G.addXp('melee', def.xp); G.noteMob?.(def.id, 'kills');
  const res = G.bossWon(def.id);
  const lines = [...(def.defeat || [])];
  if (res.pledged && def.pledge) lines.push(...def.pledge.lines);
  dialog(lines, () => {
    if (res.gold) toast(`+${res.gold} gold`, 'gold');
    for (const l of res.loot) toast(l.dup ? `${l.name} (again): gold instead` : `Got the ${l.name}`, 'gold big');
    if (res.pledged) toast(res.joined ? `${G.npcInfo(def.pledge.npc).name} joins you. Menu > People > Followers.` : `${G.npcInfo(def.pledge.npc).name} ${def.pledge.waitText || 'waits for you on the Saltby docks.'}`, 'good big');
    refreshHud(); sc.updateQuestNpcs();
    if (def.jonAfter) sc.time.delayedCall(700, () => jonAfterBoss(sc));   // v0.36.8: Jon Saphir steps out after the Bakunawa
  });
}
