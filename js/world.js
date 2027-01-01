import { TerrainStream } from './terrain-stream.js';
import {allowedMob,copyAddConfig,clearAllSummons} from './sovereign-summons.js';
import {FOLLOWER_PATTERNS, followerPattern, followerAuto, hostileTarget, selectFollowerTarget, meleeGoal} from './follower-tactics.js';
import {navalProfile, navalState, navalSteering, navalTick, waterLine, cancelNaval, updateNavalEffects} from './naval-intelligence.js';
import { chooseLegend, legendKey, legendTick, updateLegends, clearLegend, clearLegendMark } from './legendary-adversaries.js';
import { combatLocked, tacticalPursuit } from './difficulty.js';
import { packSnapshot, cooperate } from './pack-tactics.js';
import { elementalTick, cancelElemental, clearElementalImpact, updateElementalEffects } from './elemental-mob-combat.js';
import { drakePhaseLabel, drakePriority, weaponElements } from './boss.js';
// The world scene: terrain, props, people, slimes, light, and the action button.
import { calmCamera } from './calm.js';
import { lite } from './viewport.js';
import * as G from './state.js';
import * as Maps from './maps.js';
import { registerSprite } from '../sprite-studio/generator.js';
import { registerPeople, registerPerson, registerPersonSteps, registerActorSteps, ensureWalk, registerActor, registerMob, registerAnimal } from './v6people.js';
import { openCampChest, openBank, showChopButton, showSwimButton, showHuntButton, openShopTab, showRodButton, UI, openTransporter, setAction, toast, subtitle, lumen, dialog, ask, choose, advanceDialog, openMenu, openShop, openForge, openGuild, openPlotHome, openBrewery, openHome, openPathChoice, openInvest, openDock, openBard, showBoatButton, setSeaChip, refreshHud, refreshClock, refreshMana, refreshQuest, refreshCompassGuide, offerLocate, setCompassRoute, compassTracked, setCompassHeading, tickCompassRibbon, closeSheet, hotkey, wheelOpen, wheelStep, wheelConfirm, wheelRelease } from './ui.js';
import * as WM from './worldmap.js';
import { makeCampKit, makeTileset, makeFishPets, makeProps, makeEstateProps, makeWeapon, makeChest, makeCave, makeTroll, makeBuzz, makeSea, makeSeaMobs, makeUpgradeArt, makePerson, makeGoblinPerson, makeBuilding, makeBase, makeCamp, makeVehicles, makeJungle, makeBeasts, makePaperBoss, makeMarkShrine, PLANT_FRAMES, TILE_INDEX, SOLID, registerTreeChars, makeTrees } from './textures.js';
import { crestDataURI } from './crest.js';
import { tryCast } from './terminal.js';
import * as C from './controls.js';
import * as Music from './music.js';
import { jonWatch, jonLost, duelTalk } from './jon.js';
import { riftTalk, moriWatch, sparTalk } from './rift.js';
import { centralTalk, supplyTalk } from './central.js';
import { k7Talk, k7React } from './k7story.js';
import { goldenInherit } from './inherit.js';
import { manorTalk } from './manors.js';
import { residentTalk, residentActivity } from './household.js';
import { openCache, cacheArt } from './cache.js';
import { makeJadeMobs } from './jademobs.js';
import { updateElemental } from './elemental.js';
import { makeVehicleArt, SEAT, VEHICLE_SIZE, VEHICLE_SCALE } from './vehart.js';
import { updateHomeArt, homeTargets, homeDoor, useHomeFeature } from './interior.js';
import { makeDragonArt } from './dragonart.js';
import { kiriyaTalk } from './kiriya.js';
import { guard, onNotice } from './errors.js';
import { setupDungeons, bossArtSteps, dungeonTargets, useDungeonTarget, bossTick, bossHit, updateDungeons } from './dungeon.js';

import { makeCityWalls } from './citywalls.js';
import { makeDressing, ensureKind } from './props.js';
const T = 32;
const SPAWN_RANGE = 1900, DESPAWN_RANGE = 2700;   // pixels (about 59 and 84 tiles): ordinary enemies appear within the first and are removed beyond the second
export const TALK_FIRST = 26, TALK_MET = 42;   // pixels: about 0.8 tile for strangers, 1.3 tiles once met
const DROP_MS = 3 * 60 * 1000;   // a drop fades after three minutes (to test)
const MIN_PER_SEC = 2;      // 1 real second = 2 game minutes; a day is 12 real minutes
const SPEED = 128;
const S0 = () => G.S;

export class WorldScene extends Phaser.Scene {
  constructor() { super('world'); }

  // v0.46.36.8: the world is built in slices of about 12 ms, one slice per frame, so the page keeps painting (and the loading screen keeps moving)
  // while about 2.5 seconds of work gets done. createSteps() is the old create() as a generator: it yields whenever its slice is used up.
  create() {   // (nothing is drawn until the build is done: the scene is hidden)
    this.ready = false; this.sliceMs = matchMedia('(pointer:coarse)').matches ? 10 : 14; this.sys.setVisible(false); this.phaseName = 'Setup'; this.phaseMs = {}; this.phaseOrder = []; this.buildStart = performance.now(); this.buildGen = this.createSteps(); this.buildId = (this.buildId || 0) + 1;
    window.CODEMARK_LOADSTATS = Object.assign(window.CODEMARK_LOADSTATS || {}, { worldStart: this.buildStart, worldMs: null, phases: this.phaseMs, frames: 0 });
    this.pumpBuild(this.buildId);
  }
  slice() { return performance.now() > this.sliceEnd; }
  finishLate() { if (!this.late) return; const g = this.late; this.late = null; for (const _ of g); }
  pumpLate() {
    if (!this.late && !this.lateQ?.length) return; window.CODEMARK_PERF?.mark('art: boss and prisoner pictures'); const end = performance.now() + 6;
    for (;;) {
      if (this.late) { if (this.late.next().done) this.late = null; }
      else if (this.lateQ.length) { let r; try { r = this.lateQ[0].next(); } catch (e) { console.warn(e); r = { done: true }; } if (r.done) this.lateQ.shift(); } else return;
      if (performance.now() > end) return;
    }
  }
  phase(name) { window.CODEMARK_PERF?.mark('world: ' + name); this.phaseName = name; if (!(name in this.phaseMs)) { this.phaseMs[name] = 0; this.phaseOrder.push(name); } window.dispatchEvent(new CustomEvent('codemark-load', { detail: { stage: 'world', phase: name, index: this.phaseOrder.length, total: 14 } })); }
  pumpBuild(id) {
    if (id !== this.buildId || !this.sys || this.sys.settings.status > 5) return;   // a newer build (scene restart) or a shutdown ended this one
    const t0 = performance.now(); if (this.lastPumpEnd && t0 - this.lastPumpEnd > 100) (window.CODEMARK_LOADSTATS.gaps ||= []).push([this.phaseName, Math.round(t0 - this.lastPumpEnd)]);   // a long wait between slices means something outside the build (the engine's own frame) took the time
    this.sliceEnd = t0 + this.sliceMs; let r;
    try { r = this.buildGen.next(); } catch (e) { console.error(e); window.CODEMARK_LOADSTATS.error = String(e.message || e); window.dispatchEvent(new CustomEvent('codemark-load-error', { detail: { error: e } })); return; }
    const t1 = this.lastPumpEnd = performance.now(); this.phaseMs[this.phaseName] = (this.phaseMs[this.phaseName] || 0) + (t1 - t0); window.CODEMARK_LOADSTATS.frames++; if (t1 - t0 > 60) (window.CODEMARK_LOADSTATS.slow ||= []).push([this.phaseName, Math.round(t1 - t0)]);
    if (r.done) {
      this.ready = true; this.sys.setVisible(true); const st = window.CODEMARK_LOADSTATS; st.worldMs = Math.round(performance.now() - this.buildStart); st.workMs = Math.round(Object.values(this.phaseMs).reduce((a, b) => a + b, 0));
      for (const k of Object.keys(this.phaseMs)) this.phaseMs[k] = Math.round(this.phaseMs[k]);
      const t2 = performance.now(); requestAnimationFrame(() => requestAnimationFrame(() => { st.firstFrameMs = Math.round(performance.now() - t2); window.dispatchEvent(new CustomEvent('codemark-world-ready')); })); return;   // the loading screen stays up through the first full draw (textures upload to the graphics card then)
    }
    requestAnimationFrame(() => this.pumpBuild(id));
  }
  *createSteps() {
    this.phase('Textures');
    if (G.S?.dragon) G.S.dragon.riding = false;   // v0.40.9.5: you always start a session on the ground
    calmCamera(this.cameras.main);   // v0.36.21: reduced motion turns off shakes and flashes
    const D = G.D, S = G.S, W = D.world;
    const NORTH = W.north?.rows || [];   // v0.21.6.1: land above row 0 (rows y = -N .. -1). Every old coordinate stays the same; oy is the offset into the grids.
    this.oy = NORTH.length; this.cols = W.width; this.rows = W.height + this.oy; const ALLROWS = [...NORTH, ...W.rows]; this.allRows = ALLROWS;
    this.cooldown = 0; this.minuteAcc = 0; this.saveAcc = 0; this.regenAcc = 0; this.spawnAcc = 0; this.lowHpAt = -1e9;

    registerTreeChars(G.D.world.treeChars, new Set((G.D.trees?.trees || []).filter(t => t.pass).map(t => t.id))); makeTrees(this, G.D.trees?.trees); if (this.slice()) yield; makeTileset(this); if (this.slice()) yield; makeFishPets(this, G.D.pets?.fishes); makeVehicles(this); if (this.slice()) yield; makeVehicleArt(this, G.D.vehicles?.models || []); if (this.slice()) yield; makeUpgradeArt(this); makeProps(this); if (this.slice()) yield; makeEstateProps(this); makeJungle(this); if (this.slice()) yield; makeBeasts(this); makePaperBoss(this); makeMarkShrine(this); if (this.slice()) yield;
    makePerson(this, 'hero', { cloak: S.crest.c1, trim: S.crest.c2 === S.crest.c1 ? '#e8c15a' : S.crest.c2 });
    this.v6 = {};                                       // v0.26: people are drawn the first time you walk near them (see upgradeNpc), not all 260 at launch
    this.v6recipe = id => D.sprites.people?.[id] || D.sprites.outfits?.[id];
    // v0.12.3: paper-cut people from Sprite Studio v6, with the old sprite as the fallback
    this.phase('People pictures');
    // v0.46.36.10: only the people within about 50 tiles get their small fallback picture now; everyone else shares a plain one until you come close (pumpFallbacks)
    makePerson(this, 'npc_generic', { cloak: '#5a6a7a', skin: '#e0b898', hair: '#3b2a1e' });
    this.makeFallback = n => { if (this.textures.exists('npc_' + n.id)) return; if (n.goblin) makeGoblinPerson(this, 'npc_' + n.id, { cloak: n.cloak, skin: n.skin, hat: n.hat, trim: n.trim }); else makePerson(this, 'npc_' + n.id, { cloak: n.cloak, skin: n.skin, hair: '#3b2a1e', stache: !!n.mustache }); };
    this.ensureFallbackTex = id => { const n = D.npcs.npcs.find(x => x.id === id); if (n) this.makeFallback(n); return 'npc_' + id; };
    for (const n of D.npcs.npcs) { if (Math.abs(n.x * T - S.pos.x) < 1600 && Math.abs(n.y * T - S.pos.y) < 1600) { this.makeFallback(n); if (this.slice()) yield; } }
    makeDragonArt(this);   // v0.40.9.5: Borook's picture replaces the person picture the loop above made for him
    this.phase('Weapons and camps');
    for (const w of G.weaponsOfTier('ok', false, true)) { makeWeapon(this, w); if (this.slice()) yield; }
    makeCamp(this, W.tents || []); makeCampKit(this);
    this.phase('Building pictures');
    // v0.46.36.10: only buildings within about 60 tiles are drawn now; the rest are drawn as you come within about 70 (pumpBuildings). Collision does not wait for the picture.
    this.bldPending = []; this.makeBldArt = b => { if (this.textures.exists('bld_' + b.id)) return; if (b.kind === 'base') makeBase(this, b, G.baseKind(b.base)); else makeBuilding(this, b); };
    if (!this.textures.exists('bld_blank')) this.textures.createCanvas('bld_blank', 1, 1);
    for (const b of W.buildings) { if (Math.abs((b.x + b.w / 2) * T - S.pos.x) < 1900 && Math.abs((b.y + b.h / 2) * T - S.pos.y) < 1900) { this.makeBldArt(b); if (this.slice()) yield; } else this.bldPending.push(b); }

    // Terrain and resources stream in 24x24 chunks, never full-width row bands.
    this.BAND = 24;
    this.resourceLoadQueue = []; this.resourceRetireQueue = [];
    this.terrainStream = new TerrainStream({ chunk: this.BAND,
      build: p => {
        const x0 = p.col * this.BAND, y0 = p.row * this.BAND;
        const data = ALLROWS.slice(y0, y0 + this.BAND).map(r => [...r.slice(x0, x0 + this.BAND)].map(ch => TILE_INDEX[ch] ?? 0));
        const map = this.make.tilemap({ data, tileWidth: T, tileHeight: T });
        const layer = map.createLayer(0, map.addTilesetImage('tiles'), x0 * T, (y0 - this.oy) * T).setDepth(-1e6);
        this.resourceLoadQueue.push({ key: p.key, next: 0 }); return layer;
      },
      remove: (layer, key) => {
        layer.tilemap.destroy();
        for (const r of this.resChunks.get(key) || []) this.resourceRetireQueue.push({ key, r });
      }
    });
    this.terrain = this.terrainStream.loaded;
    this.syncTerrain = force => {
      const cam = this.cameras.main, zoom = cam.zoom || 1, sig = Math.floor(G.S.pos.x / T / 6) + ',' + Math.floor((G.S.pos.y / T + this.oy) / 6) + ',' + cam.width + ',' + zoom;
      // Nothing to do while you stay inside the same 6-tile cell and all chunks and art are already in place.
      if (!force && sig === this.terrainSig && !this.terrainPending && !this.resourceLoadQueue.length && !this.resourceRetireQueue.length) return;
      this.terrainSig = sig;
      const st = this.terrainStream.sync({ x: G.S.pos.x / T, y: G.S.pos.y / T + this.oy,
        halfWidth: (cam.width || 960) / zoom / T / 2 + 2,
        halfHeight: (cam.height || 640) / zoom / T / 2 + 2,
        width: this.cols, height: this.rows }, force); this.terrainPending = st.pending;
      // After travel, draw the new surroundings before finishing distant queued art.
      const focus = Math.floor(G.S.pos.x / T / this.BAND) + ',' + Math.floor((G.S.pos.y / T + this.oy) / this.BAND);
      if (focus !== this.resourceFocus) {
        this.resourceFocus = focus; const [cx, cy] = focus.split(',').map(Number);
        const distance = q => { const [x, y] = q.key.split(',').map(Number); return Math.abs(x - cx) + Math.abs(y - cy); };
        this.resourceLoadQueue.sort((a, b) => distance(a) - distance(b));
      }
      // Bound sprite churn independently of the number of trees in a new region.
      let budget = force ? 600 : 24;   // the first draw (and a forced one) shows the trees around you at once; later work is spread out
      while (budget > 0 && this.resourceLoadQueue.length) {
        const q = this.resourceLoadQueue[0], list = this.resChunks.get(q.key) || [];
        if (!this.terrain.has(q.key) || q.next >= list.length) { this.resourceLoadQueue.shift(); continue; }
        const r = list[q.next++]; if (!r.s) this.showRes(r); budget--;
      }
      budget = 24;
      while (budget-- > 0 && this.resourceRetireQueue.length) {
        const { key, r } = this.resourceRetireQueue.shift();
        if (!this.terrain.has(key) && r.s) { r.s.destroy(); r.s = null; }
      }
    };

    // collision grid
    this.phase('Collision map');
    this.solid = new Uint8Array(this.cols * this.rows);
    for (let yy = 0; yy < ALLROWS.length; yy++) { const r = ALLROWS[yy]; for (let x = 0; x < r.length; x++) if (SOLID.has(r[x])) this.solid[yy * this.cols + x] = 1; if ((yy & 31) === 31 && this.slice()) yield; }
    const block = (x, y, w, h) => { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) this.solid[(j + this.oy) * this.cols + i] = 1; };
    this.bldOn = b => (!b.needFlag || !!G.S.flags[b.needFlag]) && !(b.hideFlag && G.S.flags[b.hideFlag]);   // v0.46.27: Rune Guild construction sites and finished buildings appear when their flags say so
    this.blockTiles = block; W.buildings.forEach(b => { if (this.bldOn(b)) block(b.x, b.y, b.w, b.h); });
    W.pois.forEach(p => block(p.x, p.y, p.w, p.h));

    // Towns can be re-laid out between versions. If a saved position is now inside a wall, step out to the nearest open tile.
    this.nudgePlayerOut = () => {
      if (G.S.boat?.using) return;
      const S = G.S, cx = Math.floor(S.pos.x / T), cy = Math.floor(S.pos.y / T), open = (x, y) => x >= 0 && y >= -this.oy && x < this.cols && y < this.rows - this.oy && !this.solid[(y + this.oy) * this.cols + x];
      if (open(cx, cy)) return;
      for (let r = 1; r < 14; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
        if (Math.max(Math.abs(dx), Math.abs(dy)) === r && open(cx + dx, cy + dy)) { S.pos.x = (cx + dx) * T + 16; S.pos.y = (cy + dy) * T + 16; return; }
      }
    };

    // resources
    // Resource state stays loaded. Pictures are created only in nearby terrain chunks.
    this.res = new Map(); this.cut = new Set(); this.resChunks = new Map(); this.resShown = new Set();
    this.phase('Trees and plants');
    for (let yy = 0; yy < ALLROWS.length; yy++) {
      const r = ALLROWS[yy], y = yy - this.oy;
      for (let x = 0; x < r.length; x++) {
        const ch = r[x], cfg = D.items.resources[ch]; if (!cfg) continue;
        const edge = Math.min(x, yy, this.cols - 1 - x, this.rows - 1 - yy) < 2;
        const e = { x, y, ch, cfg, s: null, down: 0 };
        if (!edge) this.res.set((y + this.oy) * this.cols + x, e);
        const b = Math.floor(x / this.BAND) + ',' + Math.floor(yy / this.BAND); let L = this.resChunks.get(b); if (!L) this.resChunks.set(b, L = []); L.push(e);
      }
      if ((yy & 15) === 15 && this.slice()) yield;
    }
    this.stumpTex = r => r.cfg.tex ? 'stump' : { tree: 'stump', jtree: 'stump', vine: 'stubble', bush: 'stubble', rock: 'rubble', wheat: 'stubble', apple_tree: 'stump', pear_tree: 'stump', grapevine: 'stubble', kiwi_vine: 'stubble' }[r.cfg.id];
    this.showRes = (r) => {
      const cfg = r.cfg, x = r.x, y = r.y, key = cfg.tex || (cfg.id === 'tree' ? 'tree' : cfg.id);
      if (r.down) r.s = this.add.image(x * T + T / 2, y * T + T, this.stumpTex(r)).setOrigin(0.5, 1).setDepth(y * T + T);
      else r.s = (PLANT_FRAMES[key] ? this.add.image(x * T + T / 2, y * T + T, 'jplants', key) : this.add.image(x * T + T / 2, y * T + T, key)).setOrigin(0.5, cfg.id === 'tree' || cfg.tex ? 0.95 : 1).setDepth(y * T + T);
    };

    if (this.slice()) yield;
    this.phase('Ground around you');
    this.syncTerrain(true);                                   // camera terrain now; nearby resource art is budgeted
    if (this.slice()) yield;

    // land plots: stakes, work in progress, finished buildings
    this.plotObjs = []; this.plotDoors = []; this.braceUntil = 0; this.braceReduce = 0.5;
    this.phase('Land and estates');
    this.drawPlots(); if (this.slice()) yield;
    this.buildEstateProps(); if (this.slice()) yield;
    this.nudgePlayerOut();

    // buildings, lamps, shrine
    this.phase('Buildings and lamps');
    this.gated = []; this.bldImgs = new Map();
    this.pumpBuildings = (budgetMs = 5, range = 2250) => {   // draw the pictures of buildings you are coming close to, nearest first
      if (!this.bldPending.length) return; const S = G.S, end = performance.now() + budgetMs;
      while (this.bldPending.length) {
        let bi = -1, bd = 1e9; this.bldPending.forEach((b, i) => { const d = Math.max(Math.abs((b.x + b.w / 2) * T - S.pos.x), Math.abs((b.y + b.h / 2) * T - S.pos.y)); if (d < bd) { bd = d; bi = i; } });
        if (bd > range) return; const [b] = this.bldPending.splice(bi, 1); this.makeBldArt(b); const im = this.bldImgs.get(b.id);
        if (im?.lazy) { im.setTexture('bld_' + b.id); im.lazy = false; const g = this.gated.find(q => q.b === b); im.setVisible(g ? g.on : true); }
        if (performance.now() > end) return;
      }
    };
    W.buildings.forEach(b => { const lazy = !this.textures.exists('bld_' + b.id), gim = this.add.image(b.x * T - 4, b.y * T - 16, lazy ? 'bld_blank' : 'bld_' + b.id).setOrigin(0).setDepth((b.y + b.h) * T); gim.lazy = lazy; gim.bid = b.id; if (lazy) gim.setVisible(false); this.bldImgs.set(b.id, gim); if (b.needFlag || b.hideFlag) { this.gated.push({ b, im: gim, on: this.bldOn(b) }); gim.setVisible(!lazy && this.bldOn(b)); } if (b.crest === 'lion') this.add.image((b.door[0] + 0.5) * T + 38, (b.y + b.h) * T - 42, 'crest_lion').setDepth((b.y + b.h) * T + 1).setScale(0.78); });   // v0.40.9.6: the Lion's Mane Inn and the Lionheart Guild wear the lion crest
    this.lamps = W.lamps.map(([x, y]) => {
      this.add.image(x * T + 16, y * T + 30, 'lamp').setOrigin(0.5, 1).setDepth(y * T + 30);
      return this.add.image(x * T + 16, y * T + 6, 'glow').setBlendMode('ADD').setScale(0.6).setDepth(5000).setAlpha(0);
    });
    (W.tents || []).forEach((t, i) => {
      for (let j = t.y; j < t.y + t.h; j++) for (let k = t.x; k < t.x + t.w; k++) this.solid[(j + this.oy) * this.cols + k] = 1;
      this.add.image(t.x * T, t.y * T - 6, 'tent_' + i).setOrigin(0).setDepth((t.y + t.h) * T);
    });
    this.fires = (W.fires || []).map(([x, y]) => {
      this.solid[(y + this.oy) * this.cols + x] = 1;
      this.add.image(x * T + 16, y * T + 30, 'campfire').setOrigin(0.5, 1).setDepth(y * T + 30);
      return { x: x * T + 16, y: y * T + 6, glow: this.add.image(x * T + 16, y * T + 6, 'glow').setBlendMode('ADD').setScale(1.1).setDepth(5000) };
    });
    const sh = W.pois[0];
    this.shrine = { x: sh.x * T + T, y: sh.y * T + T };
    this.add.image(this.shrine.x, (sh.y + sh.h) * T + 6, 'shrine').setOrigin(0.5, 1).setDepth((sh.y + sh.h) * T);
    this.rune = this.add.image(this.shrine.x, (sh.y + sh.h) * T - 32, 'glow').setTint(0x9fd4ff).setBlendMode('ADD').setScale(0.5).setDepth(5001).setAlpha(0);

    if (this.slice()) yield;
    this.phase('Caves, chests and sea');
    if (W.caves?.length) makeCave(this);
    (W.caves || []).forEach(c => { this.add.image(c.x * T, c.y * T, 'cave').setOrigin(0).setDepth((c.y + c.h) * T - 2); });
    makeChest(this); makeTroll(this); if (this.slice()) yield; makeSea(this, G.boatDefs()); makeSeaMobs(this); if (this.slice()) yield; makeJadeMobs(this); if (this.slice()) yield;
    this.chests = (W.chests || []).map(c => {
      this.solid[(c.y + this.oy) * this.cols + c.x] = 1;
      return { ...c, s: this.add.image(c.x * T + 16, c.y * T + 30, S.chests[c.id] ? 'chest_open' : 'chest').setOrigin(0.5, 1).setDepth(c.y * T + 30) };
    });
    // the sea (v0.10): a water mask for boats and sea monsters, the sunken ship, your boat, and the secret purple boxes
    this.water = new Uint8Array(this.cols * this.rows);
    for (let yy = 0; yy < ALLROWS.length; yy++) { const r = ALLROWS[yy]; for (let x = 0; x < r.length; x++) if (r[x] === '~') this.water[yy * this.cols + x] = 1; if ((yy & 31) === 31 && this.slice()) yield; }
    this.under = new Uint8Array(this.cols * this.rows);   // v0.46.5: bridges and boardwalks that boats and swimmers pass beneath
    for (const [x0, y0, x1, y1] of W.underpass || []) for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) this.under[(j + this.oy) * this.cols + i] = 1;
    for (const po of W.pois) if (po.water) {
      for (let j = po.y; j < po.y + po.h; j++) for (let i = po.x; i < po.x + po.w; i++) this.water[(j + this.oy) * this.cols + i] = 0;
      this.add.image(po.x * T, po.y * T - 8, 'wreck').setOrigin(0).setDepth((po.y + po.h) * T);
    }
    this.makeSprings(); if (this.slice()) yield;   // v0.43.1/2: after the water map exists
    this.makeStones(); this.makeCityWalls(); this.propsCtl = makeDressing(this, G.D.props, this.oy, this.cols, this.solid); if (this.slice()) yield; this.makeSigns(); if (this.slice()) yield; this.makePavilions(); this.makeBeach(); if (this.slice()) yield; this.makeFestival();   // v0.45.4, v0.46
    this.refreshCamp(); this.time.delayedCall(2600, () => this.campGiftNote());   // v0.44
    this.boatImg = this.add.image(0, 0, 'boat_rowboat').setOrigin(0.5, 0.7).setVisible(false);
    this.deepSpots = G.deepSpots().map(sp => ({ ...sp, s: this.add.image(sp.x * T + 16, sp.y * T + 20, 'glow').setBlendMode('ADD').setScale(0.9 + 0.15 * sp.tier).setTint([0x9fe8ff, 0x9fb8ff, 0xc89fff][sp.tier] || 0x9fe8ff).setDepth(5000).setVisible(false) }));   // v0.34.2
    this.secrets = G.secretBoxes().map(b => {
      this.solid[(b.y + this.oy) * this.cols + b.x] = 1;
      return { ...b, s: this.add.image(b.x * T + 16, b.y * T + 30, G.secretFound(b.id) ? 'secret_box_open' : 'secret_box').setOrigin(0.5, 1).setDepth(b.y * T + 30) };
    });
    for (const n of G.notesList()) this.add.image(n.x * T + 16, n.y * T + 30, 'sign_island').setOrigin(0.5, 1).setDepth(n.y * T + 30);   // v0.29.2 logbook pages
    this.pulse = this.add.image(0, 0, 'glow').setTint(0xb37ae8).setBlendMode('ADD').setScale(0.5).setDepth(6002).setAlpha(0);
    // the Gloomwild (v0.11): mark shrines, the visible spore haze, and runtime states (poison is saved; howl, web and the spell timers are not)
    this.markShrines = (W.markShrines || []).map(m => {
      for (let j = m.y; j < m.y + 2; j++) for (let i = m.x; i < m.x + 2; i++) this.solid[(j + this.oy) * this.cols + i] = 1;
      const col = Phaser.Display.Color.HexStringToColor(m.tint).color;
      const img = this.add.image(m.x * T + T, (m.y + 2) * T + 6, 'shrine').setOrigin(0.5, 1).setDepth((m.y + 2) * T).setTint(col);
      const glow = this.add.image(m.x * T + T, (m.y + 2) * T - 34, 'mark_glow').setTint(col).setBlendMode('ADD').setDepth(5001).setAlpha(0.6);
      return { ...m, img, glow };
    });
    // v0.37.0 Oriomark: lamp posts on the sealed road, dark until you relight them
    this.lampPosts = (W.lampPosts || []).map(m => {
      this.solid[(m.y + this.oy) * this.cols + m.x] = 1;
      const img = this.add.image(m.x * T + T / 2, (m.y + 1) * T + 4, 'shrine').setOrigin(0.5, 1).setScale(0.55).setDepth((m.y + 1) * T);
      const glow = this.add.image(m.x * T + T / 2, m.y * T - 8, 'mark_glow').setTint(Phaser.Display.Color.HexStringToColor(m.tint).color).setBlendMode('ADD').setDepth(5001);
      return { ...m, img, glow };
    });
    this.paintLampPosts = () => { for (const m of this.lampPosts) { const on = !!G.S.flags[m.flag]; m.img.setTint(on ? 0xffe9a8 : 0x3a3a48); m.glow.setAlpha(on ? 0.9 : 0); } };
    this.paintLampPosts();
    this.spore = new Uint8Array(this.cols * this.rows);
    for (const [x0, y0, x1, y1] of W.spore || []) for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (G.tileAt(x, y) !== ':' && !G.townOfTile(x, y)) this.spore[(y + this.oy) * this.cols + x] = 1;   // toxic tiles: the road and camps stay clear
    // the haze you can see: the dark spore floor (tile k) and a few drifting wisps that only exist while you stand in the spore air (cheap, no screen-size overlay)
    this.wisps = Array.from({ length: 10 }, () => this.add.image(0, 0, 'glow').setTint(0x8fe04a).setBlendMode('ADD').setScale(2.4).setDepth(8000).setAlpha(0.2).setVisible(false));
    this.howlUntil = 0; this.webUntil = 0; this.stunUntil = 0; this.chillUntil = 0; this.steelUntil = 0; this.barrier = null; this.sporeAcc = 0; this.poisonAcc = 0;
    this.webImg = this.add.image(0, 0, 'web').setVisible(false).setDepth(7000).setAlpha(0.9);
    this.poisonPip = this.add.text(0, 0, '☠', { fontSize: '16px', color: '#9fe86a' }).setOrigin(0.5).setDepth(7001).setVisible(false);
    this.textures.exists('buzz') || makeBuzz(this);
    // romance quest search spots: a faint gold glow, only while that quest is looking for it
    this.caches = (W.caches || []).map(c => ({ ...c, s: this.add.image(c.x * T + 16, c.y * T + 18, 'glow').setTint(0xffd36a).setBlendMode('ADD').setScale(0.35).setDepth(c.y * T + 20).setVisible(false) }));
    this.trail = []; this.bubbles = [];

    if (this.slice()) yield;
    this.phase('Banners and people');
    // banners
    this.banners = {};
    this.makeBanner('home'); if (S.owns.brewery) this.makeBanner('brewery');
    this.loadCrest();

    // people (they stand still, so their depth is set once)
    this.npcs = D.npcs.npcs.map(n => {   // v0.26: every person starts as the small fallback picture; upgradeNpc swaps in the paper-cut person when you come near
      const s = this.add.image(n.x * T + 16, n.y * T + 28, this.textures.exists('npc_' + n.id) ? 'npc_' + n.id : 'npc_generic').setOrigin(0.5, 0.92).setScale(n.scale || 1);   // v0.20.3.9: blue goblins are about half a human's height (data: npc.scale)
      return { ...n, s, lazyArt: !n.goblin && !!this.v6recipe(n.id) };   // v0.20.3.8: goblins use their own goblin-frame art (the paper-cut person recipe is human)
    });
    this.finishUpgrade = (n, k) => {
      this.v6[n.id] = k; const old = n.s, size = D.sprites.size || 52;
      const sp = this.add.sprite(old.x, old.y + 2, k, 'idle_0').setOrigin(0.5, 0.88).setDisplaySize(size, size).setVisible(old.visible).setAlpha(old.alpha).setDepth(old.depth);
      { const an = this.anims.get(k + ':idle'), nf = an ? an.frames.length : 1; sp.play({ key: k + ':idle', startFrame: Math.floor(Math.random() * Math.min(3, nf)) }); }
      old.destroy(); n.s = sp; this.applyFollowerWardrobe(n); return true;
    };
    this.upgradeNpc = (n) => {   // all at once (a conversation, a quest)
      n.lazyArt = false; if (this.upJob?.n === n) this.upJob = null; const k = registerPerson(this, n.id, this.v6recipe(n.id), D.sprites.px || 96); if (!k) return false; return this.finishUpgrade(n, k);
    };
    // v0.46.36.10: the detailed pictures of people who come near are drawn a frame at a time (a few ms per frame) instead of one 100 ms hitch each; the small picture stays until the detailed one is ready
    this.upgradeNearNpcs = (budgetMs = 6, range = 1200) => {
      const S = G.S, end = performance.now() + budgetMs;
      for (;;) {
        if (!this.upJob) {
          let best = null, bd = 1e9; for (const n of this.npcs) { if (!n.lazyArt) continue; const d = Math.max(Math.abs(n.s.x - S.pos.x), Math.abs(n.s.y - S.pos.y)); if (d <= range && d < bd) { best = n; bd = d; } }
          if (!best) return; best.lazyArt = false; this.upJob = { n: best, gen: registerPersonSteps(this, best.id, this.v6recipe(best.id), D.sprites.px || 96) };
        }
        let r; try { r = this.upJob.gen.next(); } catch { r = { done: true, value: null }; }
        if (r.done) { const j = this.upJob; this.upJob = null; if (r.value && j.n.s?.scene) this.finishUpgrade(j.n, r.value); }
        if (performance.now() > end) return;
      }
    };
    this.pumpFallbacks = (budgetMs = 3) => {   // the small picture of a person 50 tiles away or closer, drawn when you get there
      const S = G.S, end = performance.now() + budgetMs;
      for (const n of this.npcs) {
        if (n.fbDone || this.v6[n.id]) continue; if (this.textures.exists('npc_' + n.id)) { n.fbDone = true; if (n.s?.setTexture && n.s.texture?.key === 'npc_generic') n.s.setTexture('npc_' + n.id); continue; }   // v0.47.3.1: goblins and other people without a paper-cut recipe used to be skipped here, so arriving by boat or Transporter left them as the plain human placeholder
        if (Math.abs(n.s.x - S.pos.x) > 1700 || Math.abs(n.s.y - S.pos.y) > 1700) continue;
        this.makeFallback(n); n.fbDone = true; if (n.s?.setTexture && this.textures.exists('npc_' + n.id)) n.s.setTexture('npc_' + n.id); if (performance.now() > end) return;
      }
    };
    this.ensureNpcArt = id => { const n = this.npcs.find(x => x.id === id); if (n?.lazyArt) this.upgradeNpc(n); return this.v6[id]; };
    { const an = this.npcs.find(x => x.id === 'annastasia'); if (an?.lazyArt) { an.lazyArt = false; const g = registerPersonSteps(this, an.id, this.v6recipe(an.id), D.sprites.px || 96); let r; while (!(r = g.next()).done) { if (this.slice()) yield; } if (r.value) this.finishUpgrade(an, r.value); } }
    this.applyAnnaOutfit();
    for (const n of this.npcs) { n.s.setDepth(n.s.y); }
    this.placeOrderNpcs();
    // v0.12.7: weapons stay sheathed. Nothing floats beside people any more; a follower's weapon lives in their pack (Followers > Pack and trade).
    this.phase('You and your followers');
    this.heroGen = 0; this.heroKey = null; { const hr = G.heroRecipe(); if (hr) { const g = registerActorSteps(this, 'v6_hero_' + (++this.heroGen), hr, G.D.sprites.px || 96); let r; while (!(r = g.next()).done) { if (this.slice()) yield; } this.heroKey = r.value; } }                                   // v0.12.4: the hero is a v6 paper-cut person too (the old sprite is the fallback)
    this.player = this.heroKey ? this.add.sprite(S.pos.x, S.pos.y, this.heroKey, 'idle_0').setOrigin(0.5, 0.88).setDisplaySize(D.sprites.size || 42, D.sprites.size || 42) : this.add.image(S.pos.x, S.pos.y, 'hero').setOrigin(0.5, 0.92);
    if (this.heroKey) this.player.play(this.heroKey + ':idle');
    this.lumenH = null; this.syncLumen();
    this.lumenOrb = this.add.image(S.pos.x - 18, S.pos.y - 34, 'glow').setBlendMode('ADD').setScale(0.42).setDepth(6000);
    this.lumenCore = this.add.image(0, 0, 'spark').setDepth(6001);
    this.slimes = [];
    if (this.slice()) yield;
    this.fauna = []; this.buildFauna(); if (this.slice()) yield;                                    // v0.12.6: paper-cut farm and wild animals in the ranch, fields and woods

    this.phase('Light and controls');
    // camera + darkness
    this.cameras.main.setBounds(0, -this.oy * T, this.cols * T, this.rows * T).startFollow(this.player, true, 0.15, 0.15);
    if (this.slice()) yield;
    this.phase('Darkness');
    this.lightPool = Array.from({ length: 28 }, () => this.make.image({ key: 'light', add: false })); this.lightList = []; this.lightImg = this.make.image({ key: 'light', add: false });
    this.buildDark(); this.tide = this.add.rectangle(0, 0, 5000, 5000, 0x1f7fb0, 1).setOrigin(0).setScrollFactor(0).setDepth(7900).setAlpha(0);   // v0.33: the underwater tint
    if (this.slice()) yield;
    this.phase('Dungeons');
    this.lateQ = []; this.late = bossArtSteps(this);   // the boss pictures draw a little at a time once you are playing (anything about to show one finishes them first)
    setupDungeons(this, true);
    if (this.slice()) yield;
    this.phase('Input and events');
    this.scale.on('resize', this.onResize, this);
    this.onResize();

    // input
    this.keys = this.input.keyboard.addKeys('W,A,S,D,UP,DOWN,LEFT,RIGHT,SPACE,ENTER,ESC', false);
    this.input.keyboard.on('keydown', e => {
      if (wheelOpen()) {   // the weapon wheel: arrows pick, Space or Enter confirms, Esc or the wheel key closes
        if (e.code === 'ArrowLeft' || e.code === 'ArrowUp') wheelStep(-1);
        else if (e.code === 'ArrowRight' || e.code === 'ArrowDown') wheelStep(1);
        else if (e.code === 'Space' || e.code === 'Enter' || e.code === 'NumpadEnter') wheelConfirm();
        else if (e.code === 'Escape' || (!e.repeat && ['wheel', 'spellwheel'].includes(C.resolve(e.code)?.id))) closeSheet();
        return;
      }
      if (e.code === 'Space' || e.code === 'Enter' || e.code === 'NumpadEnter') { if (!document.getElementById('dialog').hidden) advanceDialog(); else if (!UI.busy()) this.act(); }
      if (!UI.busy()) {
        const r = C.resolve(e.code);
        if (r?.id === 'weapon') this.swing();                       // hold X to keep swinging
        else if (r?.id === 'hunt') this.hunt();
        else if (r?.id === 'chop') this.chop();                      // v0.44.7: hold T to keep chopping                     // v0.44: hold H to keep hunting
        else if (r && !e.repeat) { if (r.id === 'magic') this.castFirst(); else hotkey(r); }
      }
      if (e.code === 'Escape') { if (UI.busy()) closeSheet(); else openMenu('skills'); }   // Esc is the only key for the main menu
    });
    this.input.keyboard.on('keyup', e => { if (['wheel', 'spellwheel'].includes(C.resolve(e.code)?.id)) wheelRelease(); });
    G.setCampObstacles(() => this.npcs.filter(n => n.s?.visible && !G.partyIds().includes(n.id)).map(n => ({ x: n.s.x / T, y: n.s.y / T })));
    UI.onAction = () => this.act();
    UI.handlers.onRod = () => this.rodButton();
    UI.handlers.onCamp = () => this.campMenu();
    UI.handlers.onHunt = () => this.hunt();
    UI.handlers.onChop = () => this.chop();
    UI.handlers.onSwim = () => this.swimButton();
    UI.onCombat = () => { if (!UI.busy()) this.swing(); };   // v0.26.4.1: the combat (sword) button
    UI.onCast = () => { if (!UI.busy()) this.castFirst(); };
    UI.onCastSlot = i => { if (!UI.busy()) this.castSlot(i); };
    UI.cast = id => this.castSpell(id).lines;
    UI.onRide = () => this.toggleRide();
    UI.onHorse = () => this.horseMenu();
    UI.onTransport = shop => this.transportTo(shop); UI.onTransportFav = () => this.transportTo('favorite'); UI.onSetFavorite = () => this.setFavoriteHere(); UI.onDog = () => this.petMenu('dog'); UI.onCat = () => this.petMenu('cat'); UI.onEagle = () => this.petMenu('eagle'); UI.onFish = () => this.petMenu('fish'); UI.eagleFish = () => this.eagleFish(); UI.eagleScout = () => this.eagleScout();
    UI.dogPos = k => { const id = G.petOutId(k || 'dog'), sp = id && this.dogSprite(id); return sp ? { x: sp.gx ?? sp.x, y: sp.gy ?? sp.y } : { x: G.S.pos.x, y: G.S.pos.y }; };
    UI.handlers.onSleep = full => this.sleep(full);
    UI.handlers.combatLocked = () => combatLocked({boss:!!this.dun?.boss,duel:!!this.jonFight,now:this.time.now,lastCombat:this.lastCombatAt??-Infinity});
    UI.handlers.onDock = dock => openDock(dock, { swim: () => this.startSwim(), canSwim: () => !!this.shoreLaunch(2.6) && !this.swimming && !this.sailing, fish: () => { this.fishUntil = this.time.now + 90000; this.fish(); }, sail: d => this.startSail(d), ferry: (d, to) => this.ferryRide(d, to) });
    UI.handlers.onDance = id => this.dance(id);
    UI.handlers.onBoat = () => this.boatButton();
    UI.handlers.onResetLight = () => { this.buildDark(); this.darkKey = ''; if (this.lampGlow) this.lampGlow.setVisible(false); this.lumenOrb.setPosition(G.S.pos.x - 18, G.S.pos.y - 34); };
    UI.handlers.onCutscene = cs => this.cutscene(cs);
    UI.handlers.onOwned = id => { this.makeBanner(id); this.loadCrest(); this.tip('owned'); };

    this.off = G.on((type, info) => { if (type === 'prefs') this.applyPrefs(); if (type === 'road') this.paintLampPosts?.(); this.onEvent(type, info); });
    this.events.once('shutdown', () => { cancelElemental(this); clearElementalImpact(this); cancelNaval(this); clearLegend(this); clearLegendMark(this); clearAllSummons(this); this.off(); this.scale.off('resize', this.onResize, this); });

    this.events.on('update', () => { this._ut = performance.now(); }); this.events.on('postupdate', () => window.CODEMARK_PERF?.updateMs(performance.now() - this._ut));
    this.applyPrefs();
    if (this.sailing) this.showBoat();
    refreshHud();
    this.updateQuestNpcs(); this.updateCaches(); this.danceUntil = 0; this.setupRaces();
    this.time.delayedCall(600, () => this.tip('start'));
  }

  // RAM saver and battery saver (Settings). The battery saver caps the game at 30 frames per second.
  applyPrefs() {
    const pf = G.S.prefs; this.game.loop.targetFps = pf.batterySaver ? 30 : 60;
    if (this.darkScale !== (lite(pf) ? 0.5 : 1)) this.buildDark();
    this.darkKey = '';
  }

  // ---------- helpers ----------
  isSolid(px, py) {
    const x = Math.floor(px / T), y = Math.floor(py / T);
    if (x < 0 || y < -this.oy || x >= this.cols || y >= this.rows - this.oy) return true;
    return this.solid[(y + this.oy) * this.cols + x] === 1;
  }
  free(x, y, hw = 7, hh = 5) {
    return !this.isSolid(x - hw, y - hh) && !this.isSolid(x + hw, y - hh) && !this.isSolid(x - hw, y + hh) && !this.isSolid(x + hw, y + hh);
  }
  freeWater(x, y, hw = 7, hh = 5) {
    const w = (px, py) => { const tx = Math.floor(px / T), ty = Math.floor(py / T); return tx >= 0 && ty >= -this.oy && tx < this.cols && ty < this.rows - this.oy && (this.water[(ty + this.oy) * this.cols + tx] === 1 || this.under?.[(ty + this.oy) * this.cols + tx] === 1); };
    return w(x - hw, y - hh) && w(x + hw, y - hh) && w(x - hw, y + hh) && w(x + hw, y + hh);
  }
  get sailing() { return !!G.S?.boat?.using; }
  get flying() { return !!G.S?.dragon?.riding; }
  get swimming() { return !!G.S?.swim?.on; }   // v0.42
  moveBody(o, dx, dy) {
    if (o === G.S.pos && this.flying) {   // v0.40.9.5: on Borook's back you fly over water and land alike, inside the Jade Sea zone
      const Z = G.FLIGHT_ZONE, inZ = (x, y) => x >= Z[0] * T && x <= (Z[2] + 1) * T && y >= Z[1] * T && y <= (Z[3] + 1) * T;
      if (dx && inZ(o.x + dx, o.y)) o.x += dx; if (dy && inZ(o.x, o.y + dy)) o.y += dy; return;
    }
    const sea = o.sea || (o === G.S.pos && (this.sailing || this.swimming)), ok = (x, y) => sea ? this.freeWater(x, y, o.sea ? 10 : 7, o.sea ? 8 : 5) : this.free(x, y);
    if (dx && ok(o.x + dx, o.y)) o.x += dx;
    if (dy && ok(o.x, o.y + dy)) o.y += dy;
  }
  // ---------- boats ----------
  showBoat() { const b = G.activeBoat(); this.boatImg.setTexture('boat_' + b.id).setVisible(true); }
  startSail(dock) {
    const S = G.S, b = G.activeBoat(); S.boat.using = b.id; S.boat.at = dock.id;
    S.pos.x = dock.launch[0] * T + 16; S.pos.y = dock.launch[1] * T + 16;
    this.showBoat(); this.trail.length = 0; G.logEvent(`Set sail from ${dock.name}`);
    toast(`You set sail in ${G.withThe(b.name)}. Press the action button next to a beach or dock to land.`, 'good big'); this.cameras.main.flash(200, 120, 180, 220);
  }
  // v0.27.3: the harbor ferry. A flat fare (data/boats.json) between two docks, no boat needed.
  ferryRide(dock, toId) {
    const r = G.ferryRide(dock.id, toId); if (!r.ok) return toast(r.msg);
    const to = r.to; this.cameras.main.fadeOut(250, 10, 30, 50);
    this.time.delayedCall(300, () => { G.S.pos.x = (to.rect[0] + 1) * T + 16; G.S.pos.y = (to.rect[1] + (to.rect[3] - to.rect[1]) / 2) * T + 16; this.trail.length = 0; this.cameras.main.fadeIn(350, 10, 30, 50); toast(`The ferry puts you off at ${to.name}. -${r.fare} gold`, 'good'); refreshHud(); });
  }
  // v0.41 daily schedules: a person with `sched` in data/npcs.json stands in one place by day and another at night (until they join you)
  updateSchedules(time) {
    if (time < (this.nextSched || 0)) return; this.nextSched = time + 1500;
    const hr = G.hourNow(), party = G.partyIds(), wait = G.S.followers.waiting || {};
    for (const n of this.npcs) {
      if (n.relocate && G.S.flags[n.relocate.flag] && n.relocKey !== n.relocate.flag && !party.includes(n.id) && !wait[n.id]) {   // v0.46.22: a person who moves house when a flag is set (the Rune Guild women move to their guild hall)
        n.relocKey = n.relocate.flag; n.x = n.relocate.x; n.y = n.relocate.y; n.where = n.relocate.where || n.where; n.rx = undefined; n.ry = undefined; const d0 = G.D.npcs.npcs.find(q => q.id === n.id); if (d0 && d0 !== n) { d0.x = n.x; d0.y = n.y; d0.where = n.where; } if (n.s) n.s.setPosition(n.x * T + 16, n.y * T + 28).setDepth(n.y * T + 28); continue;
      }
      if (!n.sched || party.includes(n.id) || wait[n.id]) continue;
      const e = n.sched.find(q => (!q.needFlag || G.S.flags[q.needFlag]) && (q.from < q.to ? hr >= q.from && hr < q.to : hr >= q.from || hr < q.to)); if (!e || n.schedKey === e.where) continue;
      n.schedKey = e.where; n.x = e.x; n.y = e.y; n.where = e.where; n.rx = undefined; n.ry = undefined;
      const d = G.D.npcs.npcs.find(q => q.id === n.id); if (d) { d.x = e.x; d.y = e.y; d.where = e.where; }
      if (e.lines) { n.homeLines ||= n.lines; n.lines = e.lines; n.i = -1; if (d) d.lines = e.lines; } else if (n.homeLines) { n.lines = n.homeLines; n.i = -1; if (d) d.lines = n.homeLines; n.homeLines = null; }   // v0.46.3: beach talk
      if (n.s) n.s.setPosition(e.x * T + 16, e.y * T + 28).setDepth(e.y * T + 28);
    }
    for (const g of this.gated || []) { const on = this.bldOn(g.b); if (on !== g.on) { g.on = on; g.im.setVisible(on && !g.im.lazy); for (let j = g.b.y; j < g.b.y + g.b.h; j++) for (let i = g.b.x; i < g.b.x + g.b.w; i++) this.solid[(j + this.oy) * this.cols + i] = on ? 1 : 0; } }   // v0.46.27
    this.festivalTick();
    for (const [im, d] of this.beachDecor || []) im.setVisible(G.inHours(hr, d.hours));      // v0.46.3: the bonfire and string lights come out in the evening
    for (const sg of this.allSigns()) if (sg.away) this.signSprites?.[sg.id]?.setVisible(G.awayAtBeach(sg.away));
    for (const [sg, im, gl] of this.lanterns || []) { const lit = G.isNight() && (!sg.needFlag || G.S.flags[sg.needFlag]); im.setTexture(lit ? 'lantern_lit' : 'lantern_cold'); gl.setVisible(lit).setAlpha(0.8 + Math.sin(this.time.now / 700 + sg.x) * 0.12); }   // v0.46.20.1: the blue lanterns glow only at night, and only along the trail you have earned
  }
  // ---------- v0.42 swimming: sea, rivers, lagoons and springs all work the same way; enter and leave like a boat ----------
  startSwim() {
    const S = G.S; if (this.swimming || this.sailing) return;
    if ((S.mounts.riding && S.mounts.horse) || G.vehRiding()) return toast('Get off your mount before you swim.');
    const l = this.shoreLaunch(); if (!l) return toast('Stand next to open water to swim.');
    S.pos.x = l[0] * T + 16; S.pos.y = l[1] * T + 16; G.setSwimming(true); this.trail.length = 0; this.swimAcc = { x: S.pos.x, y: S.pos.y }; this.cooldown = 300;
    this.splash(S.pos.x, S.pos.y); this.swimEnterAt = this.time.now; this.nextSwimChat = this.time.now + 5000; { const C = G.D.swimming?.chat; if (C?.start?.length) this.time.delayedCall(900, () => lumen(C.start[Math.floor(Math.random() * C.start.length)].replace(/^Lumen: /, ''), 6000)); } toast(`You wade in. You swim ${G.swimSpeed()}x as fast as you walk. Press the action button next to land to get out.`, 'good');
  }
  endSwim(silent = false) {
    const S = G.S; if (!this.swimming) return;
    if (!silent) { const sp = this.landSpot(); if (!sp) return toast('No shore close enough. Swim up to the land.'); S.pos.x = sp[0] * T + 16; S.pos.y = sp[1] * T + 16; this.trail.length = 0; this.cooldown = 400; this.splash(S.pos.x, S.pos.y); toast('You climb out of the water.', 'good'); }
    G.setSwimming(false); this.swimRing?.setVisible(false); this.clearSwimCrop();
  }
  // v0.42 creative swimming: a stroke cycle, arm splashes, a V wake when fast, a dolphin leap at 2.0x, treading water and bubbles when still, and followers who each swim in their own style
  swimStyle(time) {
    const S = G.S, sp = G.swimSpeed(), mv = this.moving, ph = time / (mv ? 260 / Math.min(1.8, sp) : 900);
    // the hero lies out in a front crawl while moving (head leads, a rolling stroke) and treads water upright when still; the pivot moves to the middle of the body so the roll is natural
    const pl = this.player, dispH = pl.displayHeight || 42, flip = pl.flipX, lie = mv ? Math.min(1, ((time - (this.lieAt ||= time)) / 220)) : 0; if (!mv) this.lieAt = 0;
    if (!this.swimPivot) { this.swimPivot = true; this.baseOrigY = pl.originY; this.baseSc = [pl.scaleX, pl.scaleY]; pl.setOrigin(0.5, 0.45); }
    const bs = this.baseSc || [1, 1];
    pl.y -= (this.baseOrigY - 0.45) * dispH;
    pl.setAngle(mv ? (flip ? -1 : 1) * (62 * lie + Math.sin(ph) * 7) : Math.sin(ph) * 3);
    pl.y += Math.sin(time / (mv ? 130 : 520)) * (mv ? 1.8 : 2.2);
    const t0 = time - (this.swimEnterAt || 0); if (t0 < 1400) { const k = Math.exp(-t0 / 420); pl.y += Math.sin(t0 / 105) * 9 * k; pl.setScale(bs[0] * (1 + Math.sin(t0 / 105 + 1.2) * 0.07 * k), bs[1] * (1 - Math.sin(t0 / 105 + 1.2) * 0.07 * k)); if (!this.enterRipples && t0 > 120) { this.enterRipples = true; for (let i = 0; i < 3; i++) this.time.delayedCall(i * 220, () => { const r = this.add.image(S.pos.x, S.pos.y + 7, 'swim_ring').setDepth(S.pos.y + 5).setAlpha(.8).setScale(.6); this.tweens.add({ targets: r, scale: 2.2, alpha: 0, duration: 900, onComplete: () => r.destroy() }); }); } } else { this.enterRipples = false; pl.setScale(bs[0], bs[1]); }   // a dip and a few bobs on entering, with rings spreading
    if (mv && time > (this.nextStroke || 0)) { this.nextStroke = time + 480 / Math.min(1.8, sp); const side = (this.strokeSide = -(this.strokeSide || 1)); this.arc(S.pos.x + side * 12, S.pos.y - 2, side); }
    if (mv && sp >= 1.6 && time > (this.nextV || 0)) { this.nextV = time + 240; for (const sd of [-1, 1]) { const l = this.add.rectangle(S.pos.x + sd * 8, S.pos.y + 9, 14, 2, 0xffffff, .65).setDepth(S.pos.y + 4).setAngle(sd * (22 + sp * 4)); this.tweens.add({ targets: l, x: l.x + sd * 22, y: l.y + 8, alpha: 0, scaleX: 1.8, duration: 520, onComplete: () => l.destroy() }); } }   // a V wake once you are quick
    if (mv && sp >= 2.0 && time > (this.nextLeap || 0)) { this.nextLeap = time + 6500; this.leapUntil = time + 600; this.splash(S.pos.x, S.pos.y); this.tweens.add({ targets: this.player, angle: { from: -16, to: 14 }, duration: 600 }); }
    if (time < (this.leapUntil || 0)) this.player.y -= Math.sin((1 - (this.leapUntil - time) / 600) * Math.PI) * 16;                                       // a dolphin leap
    if (!mv && time > (this.nextBubble || 0)) { this.nextBubble = time + 900; const b = this.add.circle(S.pos.x + (Math.random() - .5) * 10, S.pos.y + 2, 2 + Math.random() * 1.5, 0xe8f8ff, .7).setDepth(S.pos.y + 7); this.tweens.add({ targets: b, y: b.y - 26, alpha: 0, duration: 1100, onComplete: () => b.destroy() }); }
    const party = G.partyIds(); let i = 0;
    for (const n of this.npcs) { if (!party.includes(n.id) || !n.s?.visible) continue; const k = i++ % 4, w = time / 520 + i;
      const crawl = mv && (k === 0 || k === 3), sd = this.player.flipX ? -1 : 1;
      if (n.baseOY === undefined) { n.baseOY = n.s.originY; }
      if (n.baseY !== undefined) n.s.y = n.baseY;
      if (crawl) { n.s.setOrigin(n.s.originX, 0.45); n.s.y -= (n.baseOY - 0.45) * (n.s.displayHeight || 36); n.s.setAngle(sd * (58 + Math.sin(w * 3) * 7)); n.s.y += Math.sin(w * 2) * 1.4; }
      else { n.s.setOrigin(n.s.originX, n.baseOY); n.s.setAngle(k === 0 ? Math.sin(w) * 6 : k === 1 ? (mv ? sd * 74 : Math.sin(w * .6) * 14) : k === 2 ? -Math.abs(Math.sin(w * .8)) * 9 : Math.sin(w * 1.6) * 4);   // paddler, floater on the back, kicker, quick strokes
        n.s.y += k === 1 ? Math.sin(w * .7) * 2.4 : k === 2 ? -Math.abs(Math.sin(w * 1.1)) * 2.4 : Math.sin(w) * 1.2; } }
  }
  arc(x, y, side) { const c = this.add.circle(x, y, 3, 0xffffff, .85).setDepth(G.S.pos.y + 8); this.tweens.add({ targets: c, x: x + side * 10, y: y - 10, alpha: 0, scale: 0.4, duration: 360, onComplete: () => c.destroy() }); }
  swimChat(time) {
    const C = G.D.swimming?.chat; if (!C || G.S.flags.noBanter || G.followerTalk() !== 'often') return;
    if (!this.nextSwimChat) this.nextSwimChat = time + 9000;
    if (time < this.nextSwimChat) return;
    const [lo, hi] = C.everyMs || [24000, 42000]; this.nextSwimChat = time + lo + Math.random() * (hi - lo);
    const pick = a => a[Math.floor(Math.random() * a.length)], party = G.partyIds().filter(id => G.npcInfo(id)), who = party.length ? pick(party) : null;
    if (!who || Math.random() < 0.4) return lumen(pick(C.lumen), 6500);
    const pool = [...(C.byId?.[who] || []), ...(C.byId?.[who] ? [] : C.any)];
    subtitle(G.npcInfo(who).name.split(' ')[0], pick(pool), { kind: G.subKind(who) });
  }
  splash(x, y) { for (let i = 0; i < 6; i++) { const c = this.add.circle(x + (Math.random() - .5) * 20, y - 4, 2.6, 0xdff4ff, .9).setDepth(y + 20); this.tweens.add({ targets: c, y: y - 18 - Math.random() * 12, x: c.x + (Math.random() - .5) * 18, alpha: 0, duration: 420, onComplete: () => c.destroy() }); } }
  clearSwimCrop() { if (this.swimCropped) { this.player.setCrop(); this.player.setAngle(0); if (this.swimPivot) { if (this.baseSc) this.player.setScale(this.baseSc[0], this.baseSc[1]); this.player.setOrigin(0.5, this.baseOrigY); this.swimPivot = false; } for (const n of this.npcs) if (n.swimCropped) { n.s.setCrop(); n.s.setAngle(0); if (n.baseOY !== undefined) n.s.setOrigin(n.s.originX, n.baseOY); n.swimCropped = false; } this.swimCropped = false; } }
  updateSwim(time, dt) {   // v0.42
    const S = G.S;
    if (!this.swimming) { if (this.swimRing?.visible) this.swimRing.setVisible(false); this.clearSwimCrop(); return; }
    if (this.sailing || this.flying || G.inDungeon() || !this.water[(Math.floor(S.pos.y / T) + this.oy) * this.cols + Math.floor(S.pos.x / T)]) { this.endSwim(true); return; }   // saved in the water, teleported, or a boat or dragon took over
    this.swimRing ||= this.add.image(0, 0, 'swim_ring');
    this.swimChat(time); this.swimStyle(time);
    this.swimRing.setVisible(true).setPosition(S.pos.x, S.pos.y + 6).setDepth(S.pos.y + 6).setAlpha(0.6 + Math.sin(time / 260) * 0.2).setScale(1 + Math.sin(time / 300) * 0.06);
    const fw = this.player.frame?.realWidth || this.player.width, fh = this.player.frame?.realHeight || this.player.height; this.player.setCrop(0, 0, fw, Math.round(fh * 0.66)); this.swimCropped = true; this.player.y += 8;   // only the head and shoulders show above the water
    for (const n of this.npcs) if (G.partyIds().includes(n.id) && n.s?.visible && n.s.setCrop) { const w = n.s.frame?.realWidth || n.s.width, h = n.s.frame?.realHeight || n.s.height; n.s.setCrop(0, 0, w, Math.round(h * 0.66)); n.swimCropped = true; }
    const a = this.swimAcc || (this.swimAcc = { x: S.pos.x, y: S.pos.y }), d = Math.hypot(S.pos.x - a.x, S.pos.y - a.y);
    if (d > 0.5) {
      a.x = S.pos.x; a.y = S.pos.y; if (d < 40) { const up = G.noteSwim(d / T, S.pos.x > 120 * T || S.pos.y > 300 * T); if (up) { toast(`Your swimming improved. You now swim ${up}x as fast.`, 'gold big'); this.splash(S.pos.x, S.pos.y); } }
      if (time > (this.nextWake || 0)) { this.nextWake = time + 330; const r = this.add.image(S.pos.x, S.pos.y + 7, 'swim_ring').setDepth(S.pos.y + 5).setAlpha(.55).setScale(.7); this.tweens.add({ targets: r, scale: 1.7, alpha: 0, duration: 760, onComplete: () => r.destroy() }); }
    }
  }
  landBoat(silent = false) { cancelNaval(this); G.S.boat.using = null; if (G.rentCheck()) toast(G.D.boats.rental.lines.back, 'good'); this.boatImg.setVisible(false); if (!silent) toast('You step ashore. The boat is back in your bag.', 'good'); }
  landSpot() {                                                  // a free land tile next to you, docks first
    const S = G.S, cx = Math.floor(S.pos.x / T), cy = Math.floor(S.pos.y / T); let best = null, bd = 99;
    for (const d of G.D.world.docks || []) {   // v0.47.1: a pier within six tiles is the place to step ashore, deck first (vertical piers and long decks included)
      if (Math.hypot(d.launch[0] - cx, d.launch[1] - cy) > 6) continue; let pd = 99, pb = null;
      for (let y = d.rect[1]; y <= d.rect[3]; y++) for (let x = d.rect[0]; x <= d.rect[2]; x++) { if (this.solid[(y + this.oy) * this.cols + x] || this.water[(y + this.oy) * this.cols + x]) continue; const dd = Math.hypot(x - cx, y - cy); if (dd < pd) { pd = dd; pb = [x, y]; } }
      if (pb) return pb;
    }
    for (let y = cy - 2; y <= cy + 2; y++) for (let x = cx - 2; x <= cx + 2; x++) {
      if (x < 0 || y < -this.oy || x >= this.cols || y >= this.rows - this.oy || this.solid[(y + this.oy) * this.cols + x] || this.water[(y + this.oy) * this.cols + x]) continue;
      const d = Math.hypot(x - cx, y - cy) - (G.tileAt(x, y) === '=' ? 0.6 : 0); if (d < bd) { bd = d; best = [x, y]; }
    }
    return best;
  }
  // v0.10.3: a Boat button shows when you stand by open water (or are sailing). Returns the water tile to launch from, or null.
  shoreLaunch(maxD = 2.3) {
    if (this.sailing) return null;
    const cx = Math.floor(G.S.pos.x / T), cy = Math.floor(G.S.pos.y / T); let best = null, bd = 99;
    if (G.inReach(cx, cy)) return null;   // v0.24: the oasis is a pond, not a harbour
    for (let y = cy - 3; y <= cy + 3; y++) for (let x = cx - 3; x <= cx + 3; x++) {
      if (x < 0 || y < -this.oy || x >= this.cols || y >= this.rows - this.oy || !this.water[(y + this.oy) * this.cols + x]) continue;
      if (!this.freeWater(x * T + 16, y * T + 16)) continue;
      const d = Math.hypot(x - cx, y - cy); if (d < bd) { bd = d; best = [x, y]; }
    }
    return bd <= maxD ? best : null;
  }
  updateBoatButton() { const ok = !this.flying && !G.inDungeon() && !G.underwater(); showBoatButton(this.sailing || !!this.shoreLaunch(), this.sailing); showSwimButton(ok && !this.sailing && (this.swimming || !!this.shoreLaunch()), this.swimming); this.updateRodButton(); this.updateHuntButton(); this.updateChopButton(); }
  swimButton() {   // v0.44.7: a Swim button by the water, like Sail. While you swim it gets you out at the shore.
    if (UI.busy()) return; if (this.swimming) { if (!this.landSpot()) return toast('No shore close enough. Swim up to the land.'); return this.endSwim(); }
    this.startSwim();
  }
  // v0.44.7 chopping: the Chop button and T chop the nearest tree. Act still chops; swim no longer takes Act's place when a tree is in reach.
  chopTarget(range = 60) {
    const S = G.S, cx = Math.floor(S.pos.x / T), cy = Math.floor(S.pos.y / T); let best = null, bd = range;
    for (let y = cy - 2; y <= cy + 2; y++) for (let x = cx - 2; x <= cx + 2; x++) { const r = this.res.get((y + this.oy) * this.cols + x); if (!r || r.down || r.cfg.skill !== 'woodcutting') continue; const d = Math.hypot(x * T + 16 - S.pos.x, y * T + 18 - S.pos.y); if (d < bd) { bd = d; best = r; } }
    return best;
  }
  updateChopButton() { const on = G.S.prefs?.chopButton !== false && !this.flying && !G.inDungeon() && !G.underwater() && !this.sailing; showChopButton(on, !(on && this.chopTarget())); }
  chop() {
    if (UI.busy() || this.cooldown > 0 || this.flying || G.inDungeon() || G.underwater()) return;
    const S = G.S, cb = document.getElementById('btnChop'); if (cb) { cb.classList.remove('go'); void cb.offsetWidth; cb.classList.add('go'); }
    if (this.swimming || this.sailing) return toast('Get onto land to chop trees.', '');
    const r = this.chopTarget(); this.cooldown = 280;
    if (!r) return this.float(S.pos.x, S.pos.y - 44, 'No tree in reach', '#ddd');
    this.player.setFlipX(r.s.x < S.pos.x); this.gather(r);
  }
  // ---------- v0.44 hunting: the Hunt button (and H) shoots a brown arrow with a ranged weapon, or slashes ----------
  huntTracks() {   // fresh tracks: rare game within tracking range (once a day each)
    const S = G.S; if (!G.huntingOn() || !this.fauna?.length) return; const r = G.trackRange();
    for (const a of this.fauna) { if (!a.def.rare || a.hidden || a.hp <= 0) continue; const dx = a.x - S.pos.x, dy = a.y - S.pos.y, d = Math.hypot(dx, dy) / T; if (d > r) continue;
      if (G.noteTracks(a.kind)) { const dir = (dy < -Math.abs(dx) * .5 ? 'north' : dy > Math.abs(dx) * .5 ? 'south' : '') + (dx > Math.abs(dy) * .5 ? 'east' : dx < -Math.abs(dy) * .5 ? 'west' : ''); toast(G.D.animals.tracks.text.replace('{name}', a.def.name).replace('{dir}', dir || 'close by'), 'gold big'); } }
  }
  huntTarget(maxD = 1e9) {
    const S = G.S; let best = null, bd = maxD;
    for (const a of this.fauna || []) { if (a.def.kind !== 'wild' || a.hidden || a.hp <= 0) continue; const d = Math.hypot(a.x - S.pos.x, a.y - S.pos.y); if (d < bd) { bd = d; best = a; } }
    return best ? { a: best, d: bd } : null;
  }
  updateHuntButton() {
    const on = G.huntingOn() && G.S.prefs?.huntButton !== false && !G.inDungeon() && !this.flying && !G.underwater();
    const t = on && this.huntTarget(G.huntRange(G.equippedWeapon()) + 14);
    showHuntButton(on, !t);
  }
  hunt() {
    const S = G.S, H = G.HN(), X = H.text || {};
    if (!G.huntingOn()) return toast('Camping and Hunting is switched off in Menu > System > AddOns.', '');
    if (this.cooldown > 0 || UI.busy() || this.swimming || this.sailing || this.flying || G.inDungeon() || G.underwater()) return;
    const w = G.equippedWeapon(), range = G.huntRange(w), hb = document.getElementById('btnHunt'); if (hb) { hb.classList.remove('go'); void hb.offsetWidth; hb.classList.add('go'); }
    const near = this.huntTarget(320);
    if (!near) { this.cooldown = 250; return this.float(S.pos.x, S.pos.y - 44, X.none || 'Nothing to hunt nearby.', '#ddd'); }
    if (near.d > range) { this.cooldown = 250; return this.float(S.pos.x, S.pos.y - 44, X.far || 'Too far.', '#ddd'); }
    const a = near.a, clean = this.time.now > (a.alertUntil || 0), ranged = !!w.ranged;
    this.cooldown = Math.max(w.cooldown, H.cooldownMin || 380); this.player.setFlipX(a.x < S.pos.x);
    const sx = S.pos.x, sy = S.pos.y - 14, ex = a.x, ey = a.y - 12;
    if (ranged) {
      this.float(sx, sy - 22, X.shoot || 'Shoot', '#e8c898');
      const ar = this.add.image(sx, sy, 'hunt_arrow').setDepth(S.pos.y + 40).setRotation(Math.atan2(ey - sy, ex - sx)), dur = Math.max(90, Math.hypot(ex - sx, ey - sy) / 0.95);
      this.tweens.add({ targets: ar, x: ex, y: ey, duration: dur, ease: 'Linear', onComplete: () => { ar.destroy(); this.huntHit(a, clean, 'shoot'); } });
    } else {
      this.float(sx, sy - 22, X.slash || 'Slash', '#ffffff');
      const g = this.add.graphics().setDepth(a.y + 60), ang = Math.atan2(ey - sy, ex - sx); g.lineStyle(4, 0xffffff, 0.95); g.beginPath(); g.arc(ex, ey, 22, ang - 1.1, ang + 1.1, false); g.strokePath(); g.lineStyle(2, 0xffe08a, 0.9); g.beginPath(); g.arc(ex, ey, 15, ang - 0.8, ang + 0.8, false); g.strokePath();
      this.tweens.add({ targets: g, alpha: 0, scale: 1.25, duration: 220, onComplete: () => g.destroy() });
      this.time.delayedCall(90, () => this.huntHit(a, clean, 'slash'));
    }
  }
  huntHit(a, clean, how) {
    if (!a.s?.active || a.hp <= 0 || !this.fauna.includes(a)) return; const S = G.S, X = G.HN().text || {};
    if (a.def.dodge && Math.random() < a.def.dodge) { a.alertUntil = this.time.now + 4000; return this.float(a.x, a.y - 30, X.miss || 'Missed', '#ddd'); }   // v0.44.4: some rare game dodges
    const hit = G.huntDamage(clean); a.hp -= hit.dmg; a.alertUntil = this.time.now + 4000;
    this.float(a.x, a.y - 30, clean && G.huntPerk('cleanMult', 'max', 1) > 1 ? `${X.clean || 'Clean shot!'} -${hit.dmg}` : '-' + hit.dmg, clean && G.huntPerk('cleanMult', 'max', 1) > 1 ? '#ffe08a' : '#fff');
    a.s.setTintFill(0xffffff); this.time.delayedCall(90, () => a.s.active && a.s.clearTint());
    if (a.hp > 0) return;
    const i = this.fauna.indexOf(a); if (i >= 0) this.fauna.splice(i, 1);
    this.tweens.add({ targets: a.s, alpha: 0, scaleY: 0.2, duration: 240, onComplete: () => a.s.destroy() });
    const lv = G.skillLevel('hunting'), drops = G.huntDrops(a.kind, clean); this.float(a.x, a.y - 44, drops.map(d => `+${d.n} ${G.item(d.item).name}`).join(', ') || 'nothing', '#ffe08a');
    if (a.def.stink) this.float(S.pos.x, S.pos.y - 52, 'phew', '#9fe86a');
    if (drops.rare) { this.float(a.x, a.y - 62, X.rare || 'Rare game!', '#ffe08a'); toast(`${a.def.name}${drops.first ? ': your first. It is in your Hunting Journal.' : ' taken.'}`, 'gold big'); }
    if (drops.master) this.time.delayedCall(900, () => toast(drops.master, 'gold big'));
    if (G.skillLevel('hunting') > lv) { const pk = G.HN().perks.find(p => p.level === G.skillLevel('hunting')); toast(`Hunting level ${G.skillLevel('hunting')}${pk ? '. New perk: ' + pk.name : ''}`, 'gold big'); }
    refreshHud();
  }
  updateRodButton() {   // v0.43.3: a Fish button next to the Magic button: with a rod, at the water's edge or swimming (fishing is not an Act option while you swim)
    const S = G.S, cx = Math.floor(S.pos.x / T), cy = Math.floor(S.pos.y / T); let near = this.swimming || this.sailing;
    if (!near) for (let y = cy - 1; y <= cy + 1 && !near; y++) for (let x = cx - 1; x <= cx + 1; x++) if (G.tileAt(x, y) === '~') { near = true; break; }
    showRodButton(!!(S.inv[G.D.items.fishing.rod] > 0) && near && !G.inDungeon() && !this.flying && !G.underwater());
  }
  rodButton() { if (UI.busy() || this.cooldown > 0) return; if (!(G.S.inv[G.D.items.fishing.rod] > 0)) return toast('You need a rod. Hamish on the Saltby shore has one.', ''); this.fish(); }
  boatButton() {
    if (this.swimming) return toast('Get out of the water first. Press the action button next to land.');
    if (this.sailing) return this.land();
    const l = this.shoreLaunch(); if (!l) return toast('Stand next to the water to launch a boat.');
    openDock({ id: 'shore', name: 'The Shore', launch: l, shore: true }, { fish: () => { this.fishUntil = this.time.now + 90000; this.fish(); }, sail: d => this.startSail(d) });
  }
  land() { const sp = this.landSpot(); if (!sp) { toast('No beach or dock close enough. Sail up to the shore.'); return; } G.S.pos.x = sp[0] * T + 16; G.S.pos.y = sp[1] * T + 16; this.landBoat(); this.trail.length = 0; this.cooldown = 600; }
  tip(id, text) {
    if (G.S.tips[id]) return;
    G.S.tips[id] = 1;
    lumen(text || G.D.familiar.tips[id]);
  }
  // Floating numbers come from a small pool, so a long fight makes no garbage. At most 14 are alive at once.
  float(x, y, text, color = '#fff') {
    // v0.47.6: texts that appear together (several drops from one chop) come one after another and stack upward, never on top of each other
    const now = this.time.now, q = this._fq; let n = 0;
    if (q && Math.hypot(q.x - x, q.y - y) < 90 && now - q.t < 250) n = Math.min(q.n + 1, 5);
    this._fq = { x, y, t: now, n };
    const show = () => {
      const pool = this.floatPool || (this.floatPool = []);
      let t = pool.find(o => !o.active);
      if (!t) {
        if (pool.length >= 18) return;
        t = this.add.text(0, 0, '', { fontFamily: 'Inter, sans-serif', fontSize: '14px', fontStyle: '700', stroke: '#000', strokeThickness: 3 }).setOrigin(0.5).setDepth(7000);
        pool.push(t);
      }
      this.tweens.killTweensOf(t);
      const sy = y - n * 32;
      t.setActive(true).setVisible(true).setText(text).setColor(color).setPosition(x, sy).setAlpha(1);
      this.tweens.add({ targets: t, y: sy - 22, alpha: 0, duration: 1100, onComplete: () => t.setActive(false).setVisible(false) });
    };
    if (n) this.time.delayedCall(n * 420, show); else show();
  }

  makeBanner(id) {
    if (this.banners[id]) return;
    const b = G.D.world.buildings.find(x => x.id === id);
    const x = (b.door[0] + 1) * T + 6, y = (b.y + b.h) * T;
    const pole = this.add.rectangle(x, y, 3, 46, 0x2a2520).setOrigin(0.5, 1).setDepth(y + 1);
    const flag = this.add.image(x + 1, y - 44, '__WHITE').setOrigin(0.5, 0).setDepth(y + 2).setVisible(false);
    this.banners[id] = { pole, flag };
  }
  loadCrest() {
    const img = new Image();
    img.onload = () => {
      if (!this.sys.isActive()) return;
      if (this.textures.exists('crest')) this.textures.remove('crest');
      this.textures.addImage('crest', img);
      Object.values(this.banners).forEach(b => b.flag.setTexture('crest').setDisplaySize(26, 31).setVisible(true));
    };
    img.src = crestDataURI(G.S.crest, 64);
  }

  buildDark() {
    if (this.dark) this.dark.destroy();
    const k = this.darkScale = lite(G.S.prefs) ? 0.5 : 1;
    const z = this.cameras.main.zoom || 1;   // the overlay covers the part of the world you can see, so size it in world units
    this.dark = this.add.renderTexture(0, 0, Math.ceil((this.scale.width / z + 64) * k), Math.ceil((this.scale.height / z + 64) * k)).setOrigin(0).setScale(1 / k).setDepth(8000);
  }
  onResize() {
    // The canvas is drawn at CSS size x device pixel ratio (js/viewport.js). Everything below thinks in CSS pixels
    // and multiplies by the ratio only for the camera zoom, so the view looks the same on every screen, just sharper.
    const dpr = 1 / (this.scale.zoom || 1), w = this.scale.width / dpr, h = this.scale.height / dpr;
    // phones: size the view by the short side so landscape doesn't zoom in too far
    const mobile = document.body.classList.contains('mobile'), side = mobile ? Math.min(w, h) : w;
    // phones 1.05, tablets scale up smoothly so the art stays readable on a big screen
    this.baseZoom = mobile ? (side < 520 ? 1.05 : Math.min(1.9, 1.05 + (side - 520) / 380 * 0.85)) : side < 520 ? 1.05 : side < 1000 ? 1.45 : 1.7;
    this.cameras.main.setZoom(this.baseZoom * dpr);
    this.buildDark(); this.refollow();
  }
  // Put the camera back on the player. Called after any screen change, and quietly by the watchdog if the view drifted off.
  refollow(onlyIfLost) {
    const cam = this.cameras.main; if (!this.player || !cam) return;
    if (onlyIfLost) { const v = cam.worldView; if (this.player.x > v.x + 8 && this.player.x < v.right - 8 && this.player.y > v.y + 8 && this.player.y < v.bottom - 8) return; }
    cam.setBounds(0, -this.oy * T, this.cols * T, this.rows * T).startFollow(this.player, true, 0.15, 0.15);
    cam.centerOn(this.player.x, this.player.y);
  }

  // ---------- main loop ----------
  update(time, delta) {
    if (!this.ready) return;   // v0.46.36.8: the world is still being built in slices
    const g = (name, fn) => guard(this, name, fn);   // v0.46.36.12: a part of the frame that throws is recorded and the rest of the frame still runs
    g('streaming', () => {
    if (time > (this._evictAt || 0)) { this._evictAt = time + 8000; window.CODEMARK_PERF?.mark('art: release'); this.evictFar(); window.CODEMARK_PERF?.mark('playing'); }
    this.pumpLate();
    if (time > (this._retAt || 0)) {   // v0.39.4: retired owners sit on their bench, and stroll to the storehouse on visit days
      this._retAt = time + 600;
      for (const n of this.npcs) if (n.manor && G.ventureOwned(n.manor) && n.retireSpot) {
        const sp = G.manorVisitDay() ? n.visitSpot : n.retireSpot, tx = sp[0] * T + 16, ty = sp[1] * T + 28, dx = tx - n.s.x, dy = ty - n.s.y, d = Math.hypot(dx, dy);
        n.rx = tx; n.ry = ty; if (d > 220) { n.s.x = tx; n.s.y = ty; }
      }
    }
    for (const n of this.npcs) if (n.rx !== undefined && !G.waitingAt(n.id) && !G.partyIds().includes(n.id)) { const dx = n.rx - n.s.x, dy = n.ry - n.s.y, d = Math.hypot(dx, dy); if (d > 1) { const st = Math.min(d, 36 * (delta / 1000)); n.s.x += dx / d * st; n.s.y += dy / d * st; n.s.setDepth(n.s.y); } }
    if (this.syncTerrain) this.syncTerrain();
    if (this.upgradeNearNpcs) { const P = window.CODEMARK_PERF; P?.mark('art: detailed people'); this.upgradeNearNpcs(); P?.mark('art: small people'); this.pumpFallbacks(); P?.mark('art: buildings'); this.pumpBuildings(); P?.mark('playing'); }
    if (this.upgradeNearNpcs && time > (this.npcTick || 0)) { this.npcTick = time + 350; this.spawnFaunaNear(); }
    });
    const S = G.S, dt = Math.min(delta, 50) / 1000;
    this.cooldown = Math.max(0, this.cooldown - delta);
    if (UI.busy()) { setAction(null); this.syncSprites(time); return; }
    if (UI.combatHeld) this.swing();   // v0.26.4.1: hold the combat button to keep swinging
    g('race', () => this.raceTick(delta, time));

    g('movement', () => {
    // movement
    const k = this.keys;
    let vx = (k.D.isDown || k.RIGHT.isDown ? 1 : 0) - (k.A.isDown || k.LEFT.isDown ? 1 : 0) + UI.joy.x;
    let vy = (k.S.isDown || k.DOWN.isDown ? 1 : 0) - (k.W.isDown || k.UP.isDown ? 1 : 0) + UI.joy.y;
    const m = Math.hypot(vx, vy);
    if (m > 1) { vx /= m; vy /= m; }
    this.moving = m > 0.15;
    if (this.moving) setCompassHeading(Math.atan2(vx, -vy) * 180 / Math.PI);   // v0.25.3.5: the compass ribbon follows the way you walk
    tickCompassRibbon(time);
    if (this.moving) {
      const spd = SPEED * (1 + G.runeSpeed() / 100) * (this.flying ? 1.6 : 1) * (this.swimming ? G.swimSpeed() : 1) * (this.sailing ? G.activeBoat().speed * (1 + G.songBuff('sailSpeed') / 100) * (1 + G.partyPerk('sailPct') / 100) * (this.hazSlow || 1) : 1) * (this.time.now < this.howlUntil ? 0.85 : 1) * (this.time.now < this.chillUntil ? 0.6 : 1) * (this.sailing ? 1 : 1 + (G.gearStat('speed') + G.mealStat('swift')) / 100) * (this.sailing ? 1 : G.rideFactor()) * (G.underwater() && G.partyIds().includes('audina_thatch') ? 1.12 : 1) * (G.underwater() ? 1 + 0.06 * G.diveUpgrades() : 1);
      if (this.time.now >= this.webUntil && this.time.now >= this.stunUntil) this.moveBody(S.pos, vx * spd * dt, vy * spd * dt);        // stuck in a web: you cannot walk
      if (Math.abs(vx) > 0.1) this.player.setFlipX(vx < 0);
      this.aimX = vx; this.aimY = vy;   // the way you last flew or walked: where Borook's fire goes
    }
    if (this.heroKey && this.player.anims) { const want = this.moving ? 'walk' : 'idle', cur = this.player.anims.currentAnim?.key; if (cur !== this.heroKey + ':' + want) this.player.play(this.heroKey + ':' + want, true); }
    });

    g('clock', () => {
    // time
    this.minuteAcc += delta;
    if (this.minuteAcc >= 1000) {
      const secs = Math.floor(this.minuteAcc / 1000); this.minuteAcc -= secs * 1000;
      G.advance(secs * MIN_PER_SEC); refreshClock();
      S.stats.played += secs;
      const mx = G.D.magic?.mana; if (mx && S.mana < mx.max) { S.mana = Math.min(mx.max, S.mana + mx.regenPerSecond * secs); refreshMana(); }
      this.checkPlaces(); this.hazards(); jonWatch(this); moriWatch(this);
      if (G.pathDue() && !this.slimes.some(sl => Math.hypot(sl.x - S.pos.x, sl.y - S.pos.y) < 260)) openPathChoice();
      this.regenAcc += secs;
      if (this.regenAcc >= 4 / ((1 + G.songBuff('regen') / 100) * G.perkVal('regen_drops', 'regen', 1) || 1) && S.hp < S.maxHp) { S.hp = Math.min(S.maxHp, S.hp + 1); this.regenAcc = 0; refreshHud(); }
    }
    });
    this.saveAcc += delta;
    g('autosave', () => { if (this.saveAcc > 20000) { this.saveAcc = 0; G.autosave(); } });

    g('resources', () => { this.updateResources(time); });
    g('enemies', () => { this.updateSlimes(dt, time, delta); this.updateFauna(time, delta); this.updateBolts(dt); this.workBob(time); this.warnMobs(time); updateDungeons(this, time, delta); });
    g('effects', () => { this.updateBarrier(time); this.updateGlobs(dt, time); this.bossBar(time); });
    g('companions', () => { this.updateFollowers(time); this.updateSchedules(time); this.updateHorse(time); this.updateVehicles(time); this.updateDog(time); this.updatePets(time); this.updateFish(time); this.updateStrays(time); this.updateHomeDogs(time); this.updateGiftedCompanions(); });
    g('art', () => { updateHomeArt(this); cacheArt(this); updateElemental(this, time); this.targetAcc = (this.targetAcc || 0) + delta; if (this.targetAcc > (G.S.prefs.batterySaver ? 160 : 80)) { this.targetAcc = 0; this.updateTarget(); } /* the Act label does not need 60 updates a second */ });
    g('walkers', () => { this.updateWalkers(time, delta); });
    g('sprites', () => this.syncSprites(time));
    g('light', () => { this.updateDark(); });
    g('tips', () => { this.tipAcc = (this.tipAcc || 0) + delta; if (this.tipAcc > 500) { this.tipAcc = 0; WM.tick(); { const rm = G.kidnapReminder(); if (rm) lumen(rm); } this.huntTracks(); this.deepGlow(); this.checkTips(); this.followerAdvice(); this.updateBoatButton(); this.updateCompassRoute(); refreshCompassGuide(); } });
  }

  buildHero() {                                                           // (re)draw the hero from G.heroRecipe(); returns a texture key, or null to keep the old sprite
    const r = G.heroRecipe(); if (!r) return null;
    return registerActor(this, 'v6_hero_' + (++this.heroGen), r, G.D.sprites.px || 96);
  }
  buildFauna() {   // v0.26: wild and farm animals appear the first time you come near their zone (they used to all spawn, and be drawn, at launch)
    const A = G.D.sprites?.animals, Z = G.D.world.fauna; if (!A || !Z) return;
    this.faunaKeys ||= {}; this.faunaCount = {}; this.faunaZones = [...Z, ...(G.D.estateprops?.herds || [])].filter(z => A[z.animal] && G.animalDef(z.animal)).map(z => ({ z, done: false }));
    this.spawnFaunaNear(true);
  }
  followerLifeEvent(e) {   // v0.40.9.3: a companion marks a milestone, and sometimes hands you something they made
    const name = G.npcInfo(e.id).name, g = e.gift;
    const note = !g ? '' : g.weapon ? `${name} made you the ${g.weapon.name} (${(G.D.weapons.tiers[g.tier] || {}).label || g.tier})${g.dup ? ' (you had one, so it became gold)' : ''}` : g.gold ? `${name} gave you ${g.gold} gold` : g.item ? `${name} gave you ${g.item.n || 1} ${G.item(g.item.id)?.name || g.item.id}` : '';
    const lines = (e.say || []).map(l => [name, l]); const done = () => { if (note) toast(note, g?.tier === 'super' ? 'gold big' : 'good'); refreshHud(); };
    lines.length ? dialog(lines, done) : done();
  }
  estateOwned(site, up) { return !!G.S.ventures?.[site]?.upgrades?.includes(up); }
  buildEstateProps() {   // v0.39.8.2 Living Estates II: farm furniture (non-blocking) and the extras that appear when an estate upgrade is bought
    this.estateProps = (G.D.estateprops?.props || []).map(p => {
      const key = p.kind === 'hive' ? 'tree_bee_hive' : 'ep_' + p.kind; if (!this.textures.exists(key)) return null;
      const s = this.add.image(p.x * T + 16, p.y * T + T - 2, key).setOrigin(0.5, p.kind === 'fence' ? 0.85 : 1).setDepth(p.y * T + T - 2);
      return { p, s };
    }).filter(Boolean); this.refreshEstateProps();
  }
  refreshEstateProps() { for (const e of this.estateProps || []) e.s.setVisible(!e.p.needs || this.estateOwned(e.p.site, e.p.needs)); }
  warnMobs(time) {   // v0.40.9.3: a medic who knows a creature warns you the first time you meet it
    if (time < (this.warnAt || 0)) return; this.warnAt = time + 1500; const S = G.S;
    for (const sl of this.slimes || []) { if (sl.hp <= 0 || !sl.kind || Math.hypot(sl.x - S.pos.x, sl.y - S.pos.y) > 320) continue; const a = G.followerMobAdvice(sl.kind); if (a) { subtitle(a.name, a.line, { kind: 'companion' }); return; } }
  }
  workBob(time) {   // v0.39.8.2: estate hands work in silence: a slow lift and settle, no floating text
    const S = G.S, r = 420;
    for (const n of this.npcs) {
      if (!n.hand || !n.s || Math.abs(n.s.x - S.pos.x) > r || Math.abs(n.s.y - S.pos.y) > r) continue;
      if (n.bobFor !== n.s) { n.bobFor = n.s; n.bobY = n.s.y; n.bobPh = (n.x * 7 + n.y * 3) % 6; }
      n.s.y = n.bobY + Math.sin(time / 420 + n.bobPh) * 1.6;
    }
  }
  spawnFaunaNear(all) {
    if (!this.faunaZones) return; const A = G.D.sprites.animals, S = G.S, tx = S.pos.x / T, ty = S.pos.y / T, pad = 26; let budget = all ? 99 : 1;
    for (const f of this.faunaZones) {
      const zr = f.z; if (zr.rare !== undefined && f.done && f.day !== G.S.time.day) {   // v0.44.4: rare game is rolled again each day
        for (const a of this.fauna.filter(q => q.zone === zr)) { a.s.destroy(); this.fauna.splice(this.fauna.indexOf(a), 1); } f.done = false; }
      if (f.done || budget <= 0) continue; const z = f.z; if (z.needs && !this.estateOwned(z.site, z.needs)) continue;
      if (tx < z.rect[0] - pad || tx > z.rect[2] + pad || ty < z.rect[1] - pad || ty > z.rect[3] + pad) continue;
      f.done = true; budget--; f.day = G.S.time.day;
      if (z.rare !== undefined) { let h = 2166136261; for (const ch of `${z.zone}:${G.S.time.day}`) h = Math.imul(h ^ ch.charCodeAt(0), 16777619); if (((h >>> 0) % 1000) / 1000 >= z.rare || G.S.hunt?.slain?.[z.animal] === G.S.time.day) continue; }   // some days it is not there
      const spec = A[z.animal], def = G.animalDef(z.animal), k = this.faunaKeys[z.animal] ??= registerAnimal(this, z.animal, spec); if (!k) continue;
      const rng = (() => { let a = 7919 * (z.rect[0] + z.rect[1]) + z.animal.length * 131; return () => (a = (a * 1664525 + 1013904223) >>> 0) / 4294967296; })();
      for (let i = 0; i < z.max; i++) {
        let x, y, ok = false;
        for (let tries = 0; tries < 30 && !ok; tries++) { x = (z.rect[0] + rng() * (z.rect[2] - z.rect[0] + 1)) * T; y = (z.rect[1] + rng() * (z.rect[3] - z.rect[1] + 1)) * T; ok = this.free(x, y, 8, 6); }
        if (!ok) continue;
        const n = this.faunaCount[z.zone + z.animal] = (this.faunaCount[z.zone + z.animal] || 0) + 1, s = this.add.sprite(x, y, k, 'idle_0').setOrigin(0.5, 0.9).setScale(spec.size / spec.px); s.play(k + ':idle');
        this.fauna.push({ uid: z.zone + ':' + z.animal + ':' + n, kind: z.animal, def, zone: z, spec, key: k, x, y, s, hp: def.hp || 1, dir: rng() * 6.28, turn: 0, pause: 0, flee: 0 });
      }
    }
  }
  updateFauna(time, delta) {
    if (!this.fauna?.length) return;
    const S = G.S, dt = Math.min(delta, 50) / 1000, vis = this.cameras.main.worldView;
    for (const a of this.fauna) {
      a.hidden = !!(a.zone.hours && !G.inHours(G.hourNow(), a.zone.hours));   // v0.24.5: desert animals keep to their own hours
      const near = !a.hidden && a.x > vis.x - 80 && a.x < vis.right + 80 && a.y > vis.y - 80 && a.y < vis.bottom + 80; a.s.setVisible(near); if (!near) continue;
      const d = Math.hypot(a.x - S.pos.x, a.y - S.pos.y); let vx = 0, vy = 0, sp = a.def.speed;
      if (a.def.kind === 'wild' && d < (a.def.flee || 80) * G.huntFleeMult()) { a.alertUntil = time + 1800; const an = Math.atan2(a.y - S.pos.y, a.x - S.pos.x); vx = Math.cos(an); vy = Math.sin(an); sp *= 2.4; }
      else if (time < a.pause) { /* standing */ }
      else { if (time > a.turn) { a.turn = time + 1200 + Math.random() * 2600; if (Math.random() < 0.4) { a.pause = time + 800 + Math.random() * 2400; } a.dir = Math.random() * 6.28; }
        if (time >= a.pause) { vx = Math.cos(a.dir); vy = Math.sin(a.dir); } }
      const r = a.zone.rect, px = a.x + vx * sp * dt, py = a.y + vy * sp * dt, inside = (x, y) => x > (r[0] - 3) * T && x < (r[2] + 4) * T && y > (r[1] - 3) * T && y < (r[3] + 4) * T;
      if (vx || vy) { if (inside(px, py) && this.free(px, a.y, 8, 6) && !this.nearFlank(px, a.y)) a.x = px; else a.dir += 2.2; if (inside(a.x, py) && this.free(a.x, py, 8, 6) && !this.nearFlank(a.x, py)) a.y = py; else a.dir += 1.1; }
      const mv = !!(vx || vy), want = a.key + ':' + (mv ? 'walk' : 'idle'); if (a.s.anims.currentAnim?.key !== want) a.s.play(want, true);
      if (Math.abs(vx) > 0.05 && a.spec.face) a.s.setFlipX(vx * a.spec.face < 0);
      a.s.setPosition(a.x, a.y).setDepth(a.y);
    }
  }
  nearFlank(x, y) { return Math.hypot(x - G.S.pos.x, y - G.S.pos.y) < 14; }   // animals do not walk through you
  useFauna(a) {
    const S = G.S;
    if (a.def.kind === 'watch') return this.photograph(a);   // v0.45.4: watch-only animals are photographed
    if (a.def.kind === 'farm' && a.kind === 'horse' && !G.horse() && G.ownsLand()) {            // v0.12.7: adopt a horse (press twice to confirm)
      const cost = G.horseCfg().adoptCost || 150;
      if (this.adoptArm === a.uid && this.time.now < this.adoptUntil) { const r = G.adoptHorse(''); this.adoptArm = null; toast(r.msg, r.ok ? 'gold big' : ''); refreshHud(); return; }
      this.adoptArm = a.uid; this.adoptUntil = this.time.now + 5000; this.float(a.x, a.y - 44, `Adopt for ${cost} gold? Press again`, '#ffe08a'); return;
    }
    if (a.def.kind === 'farm') {
      const why = G.tendWhy(a.uid, a.kind);
      if (why) { this.float(a.x, a.y - 40, why, '#ddd'); return; }
      const r = G.tendAnimal(a.uid, a.kind);
      this.float(a.x, a.y - 40, r?.item ? `+${r.n} ${G.item(r.item).name}` : a.def.tend.verb === 'Pet' ? '♥' : 'nothing today', r?.item ? '#a9e08f' : '#ff9db4'); refreshHud(); return;
    }
    if (G.huntingOn()) { this.float(a.x, a.y - 40, 'Hunt button (H)', '#e8c898'); return; }   // v0.44: hunting has its own button now
    const w = G.equippedWeapon(), hit = G.weaponDamage(Math.random, { hunt: true }); this.cooldown = w.cooldown; this.player.setFlipX(a.x < S.pos.x);
    a.hp -= hit.dmg; this.float(a.x, a.y - 30, '-' + hit.dmg, '#fff'); a.s.setTintFill(0xffffff); this.time.delayedCall(90, () => a.s.active && a.s.clearTint());
    if (a.hp <= 0) {
      const i = this.fauna.indexOf(a); if (i >= 0) this.fauna.splice(i, 1);
      this.tweens.add({ targets: a.s, alpha: 0, scaleY: 0.2, duration: 240, onComplete: () => a.s.destroy() });
      const drops = G.huntDrops(a.kind); this.float(a.x, a.y - 44, drops.map(d => `+${d.n} ${G.item(d.item).name}`).join(', ') || 'nothing', '#ffe08a');
      if (a.def.stink) { this.float(S.pos.x, S.pos.y - 52, 'phew', '#9fe86a'); }
      refreshHud();
    }
  }
  mobSprite(kind, x, y, fallbackKey, originY) {                            // v0.12.5: a v6 creature if the enemy has one, else the old sprite
    const spec = G.D.sprites?.mobs?.[kind]; this.mobKeys ||= {};
    const k = spec && (kind in this.mobKeys ? this.mobKeys[kind] : (this.mobKeys[kind] = registerMob(this, kind, spec)));
    if (k) { const s = this.add.sprite(x, y, k, 'idle_0').setOrigin(0.5, originY); s.play(k + ':idle'); return { s, v6: k, base: spec.size / (spec.px || 96), face: spec.face || 0 }; }
    return { s: this.add.image(x, y, fallbackKey).setOrigin(0.5, originY), v6: null, base: 1 };
  }
  applyLook() {
    const k = this.buildHero(); if (!k || !this.player.anims) return;
    const old = this.heroKey; this.heroKey = k; this.player.setTexture(k, 'idle_0'); this.player.play(k + ':idle');
    if (old && this.textures.exists(old)) { for (const a of ['idle', 'walk']) this.anims.remove(old + ':' + a); this.textures.remove(old); }
  }
  syncLumen() {                                                           // Lumen's human form (companion menu switch): a paper-cut person beside you; the orb still gives the light
    const on = !!G.S.familiar.human && !!G.D.sprites?.lumen;
    if (on && !this.lumenH) {
      const k = registerActor(this, 'v6_lumen', G.D.sprites.lumen, G.D.sprites.px || 96);
      if (k) { this.lumenH = this.add.sprite(G.S.pos.x - 28, G.S.pos.y, k, 'idle_0').setOrigin(0.5, 0.88).setDisplaySize(36, 36); this.lumenH.play(k + ':idle'); }
    } else if (!on && this.lumenH) { this.lumenH.destroy(); this.lumenH = null; }
  }
  // v0.23.5.6: townsfolk stroll. Each person wanders a short way from where they stand, pauses, and walks back with the paper-cut walk cycle.
  // They freeze when you are close (so talking and doors are never a chase), stay off blocked tiles, and only people near you are updated.
  updateWalkers(time, delta) {
    const W = G.D.sprites.wander || { radius: 56, speed: 22, pauseMin: 3000, pauseMax: 9000, near: 70, active: 700 }, S = G.S, dt = Math.min(delta, 50) / 1000;
    const party = G.partyIds();
    for (const n of this.npcs) {
      const sp = n.s, k = this.v6[n.id]; if (!k || !sp.anims || n.goblin || n.still || !sp.visible || party.includes(n.id) || G.waitingAt(n.id)) continue;
      const dx0 = sp.x - S.pos.x, dy0 = sp.y - S.pos.y; if (Math.abs(dx0) > W.active || Math.abs(dy0) > W.active) continue;
      const w = n.w ||= { hx: sp.x, hy: sp.y, lx: sp.x, ly: sp.y, until: time + W.pauseMin + Math.random() * (W.pauseMax - W.pauseMin), tx: null, ty: null };
      if (Math.hypot(sp.x - w.lx, sp.y - w.ly) > 2) { w.hx = sp.x; w.hy = sp.y; w.tx = null; }   // something else moved them: that is home now
      const close = Math.hypot(dx0, dy0) < W.near || (this.target && this.target.ref === n);
      if (w.tx !== null && close) { w.tx = null; w.until = time + 1500; }
      if (w.tx === null) {
        if (sp.anims.currentAnim?.key !== k + ':idle') sp.play(k + ':idle', true);
        if (!close && time >= w.until) {   // pick a spot near home that is open ground
          const ang = Math.random() * 6.283, r = 16 + Math.random() * (W.radius - 16), x = w.hx + Math.cos(ang) * r, y = w.hy + Math.sin(ang) * r;
          const rc = n.wardrobeKey === k ? G.followerWardrobeRecipe(n.id) : G.D.sprites.people?.[k.slice(3)] || G.D.sprites.outfits?.[k.slice(3)];
          if (this.walkBuilt === time) w.until = time + 50;   // one person's walk frames per frame, so nothing hitches
          else if (rc && this.free(x, y - 2, 6, 4) && (this.anims.exists(k + ':walk') || (this.walkBuilt = time, ensureWalk(this, k, rc, G.D.sprites.px || 96)))) { w.tx = x; w.ty = y; }
          else if (!rc) w.until = time + 30000;
          else w.until = time + 1500;
        }
      } else {
        const dx = w.tx - sp.x, dy = w.ty - sp.y, d = Math.hypot(dx, dy), step = W.speed * dt;
        if (d <= step + 0.5 || !this.free(sp.x + dx / d * step * 2, sp.y - 2 + dy / d * step * 2, 6, 4)) { w.tx = null; w.until = time + W.pauseMin + Math.random() * (W.pauseMax - W.pauseMin); }
        else { sp.x += dx / d * step; sp.y += dy / d * step; sp.setFlipX(dx < 0); sp.setDepth(sp.y); if (sp.anims.currentAnim?.key !== k + ':walk') sp.play(k + ':walk', true); }
      }
      w.lx = sp.x; w.ly = sp.y;
    }
  }
  seatRider(riding, bob) {                                                   // v0.38.20 Proper rides: hide the rider's legs, lower them into the seat and tuck them behind the handlebars or the glass
    const pl = this.player, S = G.S;
    if (!riding) { if (this.riderCrop) { pl.setCrop(); this.riderCrop = false; } return; }
    const vr = G.vehRiding(), v = vr && S.vehicles.owned.find(o => o.uid === S.vehicles.active), cfg = vr ? SEAT[v?.type] : SEAT.horse; if (!cfg) return;
    const fh = pl.frame.height, fw = pl.frame.width, ch = Math.round(fh * cfg.frac), sc = pl.scaleY, flip = pl.flipX;
    let seatY, dx = 0;
    if (vr) { const H = VEHICLE_SIZE[v.type]?.[1] || 40; seatY = (S.pos.y + 4) - 0.85 * H + cfg.y; dx = flip ? -cfg.dx : cfg.dx; }
    else { seatY = S.pos.y - 25; dx = flip ? 3 : -3; }
    pl.setCrop(0, 0, fw, ch); this.riderCrop = true;
    pl.setPosition(S.pos.x + dx, seatY + (pl.originY * fh - ch) * sc - bob * 0.5).setDepth(S.pos.y + (vr ? 0.2 : 1));
  }
  syncSprites(time) {
    const S = G.S, bob = this.moving ? Math.abs(Math.sin(time / 90)) * 2.5 : 0;
    const riding = !!((S.mounts.riding && S.mounts.horse) || G.vehRiding()) && !this.sailing;
    this.player.setPosition(S.pos.x, S.pos.y - bob - (riding ? (G.vehRiding() ? 9 : 13) : 0)).setDepth(S.pos.y + (riding ? 1 : 0));
    this.seatRider(riding, bob);
    if (this.flying) this.player.setPosition(S.pos.x + (this.player.flipX ? 4 : -4), S.pos.y - 36 - bob * 0.3).setDepth(S.pos.y + 3);   // v0.40.9.5: sitting on Borook's back   // v0.38.20: riders sit in the saddle instead of standing on the ride
    const lg = G.followerGap('lumen') - 17, lsh = G.compShown('lumen');   // v0.14.5: Lumen's follow distance (13 to 47 px) and show/hide
    let tx = S.pos.x + (this.player.flipX ? 13 + lg : -13 - lg), ty = S.pos.y - 36 + Math.sin(time / 380) * 3;   // hovers close at the shoulder
    if (this.lumenH) {                                                   // human form: walks beside you, with the glow above their head
      const hx = S.pos.x + (this.player.flipX ? 30 : -30), L = this.lumenH; L.x += (hx - L.x) * 0.12; L.y += (S.pos.y + 3 - L.y) * 0.12;
      if (Math.hypot(L.x - hx, L.y - S.pos.y) > 120) { L.x = hx; L.y = S.pos.y + 3; }
      const mv = Math.hypot(hx - L.x, S.pos.y + 3 - L.y) > 6, kk = L.texture.key + ':' + (mv ? 'walk' : 'idle'); if (L.anims.currentAnim?.key !== kk) L.play(kk, true);
      L.setFlipX(hx - L.x < -1 ? true : hx - L.x > 1 ? false : L.flipX).setDepth(L.y).setVisible(lsh); tx = L.x; ty = L.y - 42 + Math.sin(time / 380) * 2;
    }
    const k = 0.3; this.lumenOrb.x += (tx - this.lumenOrb.x) * k; this.lumenOrb.y += (ty - this.lumenOrb.y) * k;
    if (!Number.isFinite(tx + ty) || !Number.isFinite(this.lumenOrb.x + this.lumenOrb.y)) { tx = S.pos.x - 13; ty = S.pos.y - 36; this.lumenOrb.x = tx; this.lumenOrb.y = ty; }   // never let the light fall to the map corner
    if (Math.hypot(this.lumenOrb.x - tx, this.lumenOrb.y - ty) > 40) { this.lumenOrb.x = tx; this.lumenOrb.y = ty; }
    if (this.bubbles) for (const bb of this.bubbles) bb.t.setPosition(bb.n.s.x, bb.n.s.y - 58);
    if (this.sailing || this.swimming) this.checkToll(); this.checkGate(); if (this.propsCtl) this.propsCtl.update(time); if (this.cityWalls && time > (this._cwAt || 0)) { this._cwAt = time + 120; this.cityWalls.update(G.S.pos.x, G.S.pos.y, m => toast(m, ''), G.isNight(), this.time.now); }   // v0.31: the Tidegate chain stops boats too; v0.42: and swimmers
    this.updateSwim(time, 0);
    if (this.sailing) { const rock = Math.sin(time / 420) * 1.5; this.boatImg.setPosition(S.pos.x, S.pos.y + 8 + rock).setDepth(S.pos.y - 1); this.player.y -= 4 - rock * 0.3; }
    const ns = G.nearestSecret(S.pos.x, S.pos.y, 170);                  // Lumen pulses purple when a secret box is close (stronger the nearer it is)
    if (ns) this.pulse.setPosition(this.lumenOrb.x, this.lumenOrb.y).setAlpha((1 - ns.d / 170) * (0.45 + 0.35 * Math.sin(time / (140 + ns.d)))).setScale(0.35 + 0.25 * (1 - ns.d / 170));
    else this.pulse.setAlpha(0);
    const pois = (S.status?.poison || 0) > 0; this.poisonPip.setVisible(pois); if (pois) this.poisonPip.setPosition(S.pos.x + 14, S.pos.y - 52 + Math.sin(time / 260) * 2);
    const inSpore = !this.sailing && this.spore[(Math.floor(S.pos.y / T) + this.oy) * this.cols + Math.floor(S.pos.x / T)] === 1;
    this.wisps.forEach((w, i) => { w.setVisible(inSpore); if (inSpore) w.setPosition(S.pos.x + Math.cos(time / 3200 * (0.5 + i * 0.07) + i * 1.3) * (240 + i * 16), S.pos.y + Math.sin(time / 2700 * (0.6 + i * 0.05) + i) * (150 + i * 10)); });
    const webbed = time < this.webUntil; this.webImg.setVisible(webbed); if (webbed) this.webImg.setPosition(S.pos.x, S.pos.y - 14);
    if (this.barrier?.ring) this.barrier.ring.setPosition(S.pos.x, S.pos.y - 8).setScale(1 + Math.sin(time / 200) * 0.05);
    this.lumenCore.setPosition(this.lumenOrb.x, this.lumenOrb.y);
    this.lumenOrb.setScale(G.S.familiar.form === 'radiant' ? 0.6 : 0.42);
  }

  updateResources(time) {
    if (!this.cut.size) return;                           // only the resources you have cut are checked, not every tree on the map
    for (const r of this.cut) {
      if (time > r.down) {
        r.down = 0; this.cut.delete(r); if (r.s) (PLANT_FRAMES[r.cfg.id] ? r.s.setTexture('jplants', r.cfg.id) : r.s.setTexture(r.cfg.tex || r.cfg.id)).setOrigin(0.5, r.cfg.id === 'tree' || r.cfg.tex ? 0.95 : 1);
        if (SOLID.has(r.ch)) this.solid[(r.y + this.oy) * this.cols + r.x] = 1;
      }
    }
  }

  // ---------- mobs: slimes, orange slimes and the troll ----------
  // this.slimes holds every enemy ({ kind, cfg, ... }). Spawn rules are data in world.json (spawns[]).
  spawnRescueCaptors() {                                                  // v0.15.1: the captors of an open rescue job wait at their site, a few at a time
    const S = G.S;
    for (const r of G.RS().rescues) {
      if (G.peaceOf(r)) { for (const m of this.slimes) if (m.sp?.rescue === r.id) m.leaving = true; continue; }   // v0.18.8: the cossacks stand down
      const st = G.rescueState(r.id), camp = !!r.camp && st?.state === 'done';   // v0.18.7: a viking camp never empties
      if (!st || (!camp && (st.state !== 'active' || !G.captorsLeft(r.id)))) continue;
      const [sx, sy] = r.site; if (Math.hypot(S.pos.x / T - sx, S.pos.y / T - sy) > 26) continue;
      const alive = this.slimes.filter(m => (m.sp?.rescue === r.id || (r.base && m.sp?.base === r.base)) && !m.leaving).length, left = camp ? G.captorTotal(r.id) : G.captorsLeft(r.id);
      if (alive >= left) continue;
      const order = r.captors.flatMap(c => Array(c.n).fill(c.enemy)), enemy = order[Math.min(order.length - 1, camp ? alive : (st.kills || 0) + alive)];
      this.trySpawn({ enemy, rect: [sx - 3, sy - 3, sx + 3, sy + 3], max: 99, rescue: r.id });
    }
  }
  // v0.44.3 raiders: the hideout of a kidnapped follower. Garrison and camp show up when you are near; beat them and the captive is free.
  spawnKidnapGuards() {
    const S = G.S; for (const id of G.missingIds()) {
      const k = G.missingInfo(id), dist = Math.hypot(S.pos.x / T - k.x, S.pos.y / T - k.y); if (dist > 30) continue;
      const alive = this.slimes.filter(m => m.sp?.kidnap === id && !m.leaving).length, left = G.kidnapLeft(id);
      for (let i = 0; i < left - alive; i++) this.trySpawn({ enemy: k.enemy, rect: [k.x - 4, k.y + 1, k.x + 4, k.y + 4], max: 99, kidnap: id, power: 1 });
    }
  }
  freeCaptive(id) {
    const T2 = G.KD().text, nm = G.npcInfo(id)?.name || id, r = G.kidnapFree(id); if (!r.freed) return;
    this.refreshHideouts(); refreshHud();
    dialog([[nm, r.line]], () => toast((r.wait ? T2.freedWait.replace('{where}', r.wait) : T2.freed).replace(/\{name\}/g, nm) + ` +${r.gold} gold.`, 'gold big'));
  }
  refreshHideouts() {
    const S = G.S, H = this.hideouts ||= {}, want = {};
    for (const id of G.missingIds()) { const k = G.missingInfo(id); if (Math.hypot(S.pos.x / T - k.x, S.pos.y / T - k.y) < 45) want[id] = k; }
    for (const id of Object.keys(H)) if (!want[id]) { H[id].forEach(o => o.destroy()); delete H[id]; }
    for (const [id, k] of Object.entries(want)) {
      if (H[id]) continue; const x = k.x * T + 16, y = k.y * T + 26, list = [];
      list.push(this.add.image(x - 44, y - 6, 'tent_0').setOrigin(0.5, 0.9).setDepth(y - 6), this.add.image(x + 46, y + 2, this.textures.exists('tent_1') ? 'tent_1' : 'tent_0').setOrigin(0.5, 0.9).setDepth(y + 2));
      const fire = this.add.image(x, y, 'campfire').setOrigin(0.5, 0.9).setDepth(y); this.tweens.add({ targets: fire, scaleY: { from: 0.97, to: 1.06 }, duration: 220, yoyo: true, repeat: -1 }); list.push(fire);
      { const rec = G.D.sprites?.people?.[id]; if (rec) { const key = registerActor(this, 'v6_' + id, rec, G.D.sprites.px || 96); if (key) { const cs = this.add.sprite(x + 34, y - 2, key, 'idle_0').setOrigin(0.5, 0.88).setDisplaySize(40, 40).setDepth(y + 3); cs.play(key + ':idle'); list.push(cs); } } }
      const nm = G.npcInfo(id)?.name || id, tag = this.add.text(x, y - 56, `${nm} (captive)`, { fontFamily: 'Inter, sans-serif', fontSize: '12px', color: '#ffe08a', stroke: '#000', strokeThickness: 3 }).setOrigin(0.5).setDepth(y + 80); list.push(tag);
      const ring = this.add.circle(x + 18, y - 10, 10, 0xffe08a, 0.0).setStrokeStyle(2, 0xffe08a, 0.9).setDepth(y + 1); this.tweens.add({ targets: ring, scale: { from: 0.8, to: 1.35 }, alpha: { from: 1, to: 0.3 }, duration: 800, repeat: -1 }); list.push(ring);
      H[id] = list;
    }
  }
  spawnBaseGuards() {                                                     // v0.20.3: every enemy base keeps its garrison posted outside, whether or not a job is open
    const S = G.S;
    for (const b of G.BS().bases) {
      const bl = G.baseBuilding(b.id); if (!bl) continue;
      if (G.basePeace(b.id)) { for (const m of this.slimes) if (m.sp?.base === b.id) m.leaving = true; continue; }
      if (b.when?.rescue && !G.rescueState(b.when.rescue)) continue;   // v0.25.4.1: a Three Crowns camp stays empty until its quest step opens the rescue
      if (!G.baseUp(b.id) || G.baseRescueRuns(b.id)) continue;
      const [dx, dy] = bl.door; if (Math.hypot(S.pos.x / T - dx, S.pos.y / T - dy) > 28) continue;
      const alive = this.slimes.filter(m => m.sp?.base === b.id && !m.leaving).length, left = G.baseLeft(b.id);
      if (alive >= left) continue;
      const order = b.garrison.flatMap(c => Array(c.n).fill(c.enemy));
      for (let k = 0; k < left - alive; k++) this.trySpawn({ enemy: order[Math.min(order.length - 1, (S.bases?.[b.id]?.kills || 0) + alive + k)], rect: [dx - 4, dy + 1, dx + 4, dy + 4], max: 99, base: b.id, power: b.power || 1 });   // the whole garrison turns out together
    }
  }
  scoutBase(id) {                                                         // the Scout action: what holds this place, and what it is worth
    const b = G.baseDef(id), K = G.baseKind(id), st = G.baseStatus(id), left = G.baseLeft(id), P = b.prize || {};
    const lines = [[b.name, `${K.name}. ${K.blurb}`]];
    lines.push([b.name, st === 'cleared' ? `Nobody is posted here right now. They come back in about ${Math.max(1, G.baseRespawn(id) - (G.S.time.day - (G.S.bases[id].last || 0)))} days.` : G.basePeace(id) ? 'The riders have stood down. You made peace.' : `${left} ${left === 1 ? 'guard stands' : 'guards stand'} outside. Clear them for ${P.gold || 0} gold${Object.keys(P.items || {}).length ? ' and ' + Object.entries(P.items).map(([k, n]) => `${n} ${G.item(k)?.name || k}`).join(', ') : ''}${G.S.bases?.[id]?.clears ? ' (less after the first time)' : ''}.${b.bounty ? (G.S.bases?.[id]?.taken ? ` Your bounty adds ${b.bounty} gold.` : ` A bounty of ${b.bounty} gold is posted on boards and at inns.`) : ''}`]);
    dialog(lines);
  }
  // Shared ordinary land sprite factory, also used by bounded Sovereign adds.
  makeLandMob(sp,cfg,x,y) {
    const key = cfg.sprite || (sp.enemy === 'troll' ? 'troll' : 'slime');
    let s, base = 1, v6 = null, face = 0;
    const mv = this.mobSprite(sp.enemy, x, y, key, 0.9); if (mv.v6) { s = mv.s.setAlpha(0); base = mv.base; v6 = mv.v6; face = mv.face; s.setScale(base); }
    else if (cfg.studio) { mv.s.destroy(); registerSprite(this, cfg.studio.key, cfg.studio.recipe); base = (cfg.studio.size || 42) / 96; s = this.add.sprite(x, y, cfg.studio.key, 'idle_0').setOrigin(0.5, 0.9).setScale(base).setAlpha(0); s.play(cfg.studio.key + ':idle'); }   // Sprite Studio art: animated, same collision and combat rules
    else { mv.s.destroy(); base = cfg.scale || 1; s = this.add.image(x, y, key).setOrigin(0.5, 0.9).setScale(base).setAlpha(0); }
    this.tweens.add({ targets: s, alpha: 1, duration: 500 });
    const spawned={ kind: sp.enemy, cfg, sp, x, y, s, v6, face, hp: Math.round(cfg.hp * (sp.power || 1)), hitAt: 0, dir: Math.random() * 6.28, turn: 0, stunUntil: 0, tint: 0, base, hidden: !!cfg.ambush, packSide: Math.random() < 0.5 ? 1 : -1 };
    this.slimes.push(spawned);return spawned;

  }
  spawnSovereignAdd(owner,spot,arena,expires) {
    const raw=G.D.items.enemies[spot.kind];if(!allowedMob(raw)||!this.free(spot.x,spot.y,10,8))return null;
    const cfg=copyAddConfig(G.enemyDef(spot.kind)),rect=[Math.floor(arena[0]/T),Math.floor(arena[1]/T),Math.ceil(arena[2]/T)-1,Math.ceil(arena[3]/T)-1];
    const m=this.makeLandMob({enemy:spot.kind,rect,roam:0,max:6},cfg,spot.x,spot.y);
    m.sovereignOwner=owner;m.sovereignExpires=expires;m.minion=true;m.noted=true;m.maxHp=m.hp;m.hitAt=this.time.now;return m;
  }
  // v0.46.36.10: a creature's picture is drawn the first time it appears (85 to 170 ms each). A wave of new kinds used to draw a dozen at once (a 1.3 second freeze); now one new kind per spawn pass, and the pass repeats a second later until they are all in.
  mobArtWait(kind) { const spec = G.D.sprites?.mobs?.[kind]; if (!spec || (this.mobKeys && kind in this.mobKeys) || this.textures.exists('v6m_' + kind)) return false; if (this.artBudget > 0) { this.artBudget--; return false; } this.artDeferred = true; return true; }
  // v0.47.0: pictures of things far behind you are released (building art, the small and detailed pictures of people who are not with you, creature art nobody is using), so memory stops growing as you travel.
  // They are drawn again, by the same lazy code, if you come back. Followers, people in cells, anything a live object still draws with, and everything near you are never touched.
  evictFar(maxOps = 80) {
    const S = G.S, T2 = this.time.now, far = (x, y, r) => Math.abs(x - S.pos.x) > r || Math.abs(y - S.pos.y) > r; let ops = 0;
    const protectedIds = new Set([...G.partyIds(), ...Object.keys(G.S.followers?.waiting || {})]);
    const usedKeys = new Set(); for (const c of Object.values(this.dun?.cells || {})) for (const s of c.prs || []) if (s?.texture?.key) usedKeys.add(s.texture.key);
    for (const [id, im] of this.bldImgs) {   // building pictures
      if (ops >= maxOps) break; if (im.lazy || !im.scene) continue; const b = G.D.world.buildings.find(q => q.id === id); if (!b || !far((b.x + b.w / 2) * T, (b.y + b.h / 2) * T, 3200)) continue;
      im.setTexture('bld_blank'); im.lazy = true; im.setVisible(false); if (this.textures.exists('bld_' + id)) this.textures.remove('bld_' + id); if (!this.bldPending.includes(b)) this.bldPending.push(b); ops++;
    }
    for (const n of this.npcs) {   // people: the small picture, then the detailed one
      if (ops >= maxOps) break; if (protectedIds.has(n.id) || n.downUntil || !n.s?.scene || !far(n.s.x, n.s.y, 3400)) continue;
      const fb = 'npc_' + n.id, v6 = this.v6[n.id]; if (v6 && usedKeys.has(v6)) continue;
      if (v6 && !n.lazyArt && n.s.anims) {   // swap the detailed sprite for the shared plain picture, and release its art
        const old = n.s, im = this.add.image(old.x, old.y - 2, 'npc_generic').setOrigin(0.5, 0.92).setScale(n.scale || 1).setVisible(old.visible).setAlpha(old.alpha).setDepth(old.depth);
        old.destroy(); n.s = im; n.lazyArt = true; n.fbDone = false; delete this.v6[n.id]; if (this.anims.exists(v6 + ':idle')) this.anims.remove(v6 + ':idle'); if (this.anims.exists(v6 + ':walk')) this.anims.remove(v6 + ':walk'); if (this.textures.exists(v6)) this.textures.remove(v6); if (this.textures.exists(v6 + 'w')) this.textures.remove(v6 + 'w'); ops++;
      } else if (n.lazyArt && n.s.texture?.key === fb && this.textures.exists(fb)) { n.s.setTexture('npc_generic'); this.textures.remove(fb); n.fbDone = false; ops++; }
    }
    this.mobUsed ||= {}; for (const m of this.slimes) this.mobUsed[m.kind] = T2;   // creature art nobody has used for three minutes
    for (const [kind, key] of Object.entries(this.mobKeys || {})) {
      if (ops >= maxOps) break; if (!key || T2 - (this.mobUsed[kind] ?? (this.mobUsed[kind] = T2)) < 180000) continue; if (this.slimes.some(m => m.kind === kind)) continue;
      for (const a of ['idle', 'walk', 'attack']) if (this.anims.exists(key + ':' + a)) this.anims.remove(key + ':' + a); if (this.textures.exists(key)) this.textures.remove(key); delete this.mobKeys[kind]; ops++;
    }
    return ops;
  }
  // v0.46.36.12: ordinary wild enemies only exist near you. The spawn pass used to fill all 234 spawn areas across the whole map (about 70 enemies alive at once, and a picture drawn for every kind of creature in the world).
  // Anything tied to a quest, a base, a rescue, a cave, a boss, an alpha or a respawn timer is persistent and is never held back or removed.
  regularSpawn(cfg, sp) { return !!sp && !(cfg?.alpha || cfg?.boss || cfg?.dboss || cfg?.rescue || cfg?.summon || cfg?.keyHunt || cfg?.respawnDays || sp.needFlag || sp.unlessFlag || sp.whileBase || sp.cave || sp.base || sp.rescue || sp.kidnap || sp.summon || sp.respawnMin || sp.night || sp.dusk || sp.ship || sp.kraken); }
  spawnTooFar(sp, cfg) {
    if (!this.regularSpawn(cfg, sp)) return false; const S = G.S, [x0, y0, x1, y1] = sp.rect;
    const dx = Math.max(x0 * T - S.pos.x, 0, S.pos.x - (x1 + 1) * T), dy = Math.max(y0 * T - S.pos.y, 0, S.pos.y - (y1 + 1) * T); return Math.hypot(dx, dy) > SPAWN_RANGE;
  }
  trySpawn(sp) {
    if (this.spawnTooFar(sp, G.enemyDef(sp.enemy))) return;
    if (this.mobArtWait(sp.enemy)) return;
    if (sp.sea) return this.trySeaSpawn(sp);
    const S = G.S, cfg = G.enemyDef(sp.enemy), cave = sp.cave && G.D.world.caves?.find(c => c.id === sp.cave);
    if (sp.night && !G.isTrollTime()) return;                                // the troll only comes out at sunset and at night
    if (sp.hours && !G.inHours(G.hourNow(), sp.hours)) return;               // super mobs of the Gloomwild keep to their own hours
    if (sp.needFlag && !S.flags[sp.needFlag]) return; if (sp.unlessFlag && S.flags[sp.unlessFlag]) return;   // v0.46.20: a spawn that waits for a quest flag (the courier)
    if (sp.whileBase && !G.baseUp(sp.whileBase)) return;                     // v0.20.3.7: lane loiterers come only while their camp stands
    if (G.nowMin() < (sp.coolUntil || 0)) return;                            // and stay away for a while after a fight
    if (cfg.jungle || cfg.desert) { const px = S.pos.x / T, py = S.pos.y / T, r = sp.rect; if (px < r[0] - 6 || px > r[2] + 6 || py < r[1] - 6 || py > r[3] + 6) return; }   // only while you are in or beside the Gloomwild
    let n = 0; for (const m of this.slimes) if (m.kind === sp.enemy && !m.leaving) n++;
    if (n >= sp.max) return;
    const [x0, y0, x1, y1] = sp.rect;
    for (let tries = 0; tries < 20; tries++) {
      let x = cave ? cave.mouth[0] * T + 16 : (x0 + Math.random() * (x1 - x0)) * T, y = cave ? cave.mouth[1] * T + 16 : (y0 + Math.random() * (y1 - y0)) * T;
      if (sp.near && !cave) { const a = Math.random() * 6.28, r = 220 + Math.random() * (sp.near - 220); x = S.pos.x + Math.cos(a) * r; y = S.pos.y + Math.sin(a) * r; if (x < x0 * T || x > (x1 + 1) * T || y < y0 * T || y > (y1 + 1) * T) continue; }   // jungle mobs appear near you, not across the map
      const far = Phaser.Math.Distance.Between(x, y, S.pos.x, S.pos.y);
      if ((cfg.jungle || cfg.desert) && far > 1100) continue;
      if (this.free(x, y, 10, 8) && far > (cave ? 60 : sp.summon ? 30 : sp.enemy === 'slime' ? 220 : 120) && (sp.base || sp.rescue || sp.kidnap || sp.summon || !G.townOfTile(Math.floor(x / T), Math.floor(y / T)))) {   // v0.20.3: camps and bases sit inside named lands (the Orchard Road, Lyceria, the flanks), so their guards are exempt from the no-mobs-in-towns rule; this is why the old hostage camps never filled
        const spawned=this.makeLandMob(sp,cfg,x,y),s=spawned.s,key=cfg.sprite||(sp.enemy==='troll'?'troll':'slime');
        this.applyAdapt(spawned, sp);
        spawned.legend=chooseLegend(spawned,G.intelligenceOn(),this.slimes);
        if (cfg.ambush) s.setAlpha(0.5);
        if (cfg.pack) for (let k = 0; k < 2 && n + 1 + k < sp.max; k++) {                              // hounds arrive in packs of three
          const px = x + (k ? 26 : -26), py = y + 10; if (!this.free(px, py, 10, 8)) continue;
          const m2 = this.mobSprite(sp.enemy, px, py, key, 0.9); let s2 = m2.s;
          if (!m2.v6 && !cfg.studio) { s2.destroy(); s2 = this.add.image(px, py, key).setOrigin(0.5, 0.9).setScale(cfg.scale || 1); }   // v0.33.3: pack mates are drawn like the leader (they used to come out at full size)
          this.slimes.push({ kind: sp.enemy, cfg, sp, x: px, y: py, s: s2, v6: m2.v6, face: m2.face, base: m2.v6 ? m2.base : undefined, hp: cfg.hp, hitAt: 0, dir: Math.random() * 6.28, turn: 0, stunUntil: 0, tint: 0, packSide: k ? -1 : 1 });
        }
        break;
      }
    }
  }
  updateSlimes(dt, time, delta) {
    const S = G.S, intel=G.intelligenceOn();
    updateElementalEffects(this,time,intel);
    const legendsOn=intel&&!this.sailing&&!G.underwater();
    updateLegends(this,time,legendsOn,S.pos);
    const navalMode=intel?(this.sailing||this.swimming?'boat':G.underwater()?'dive':null):null;
    updateNavalEffects(this,intel,navalMode,time);
    const packPeers = intel ? packSnapshot(this.slimes,S.pos.x,S.pos.y,time,G.nowMin()) : null;
    this.spawnAcc += delta;
    if (this.spawnAcc > 6000) { this.spawnAcc = 0; this.artBudget = 1; this.artDeferred = false; for (const sp of G.D.world.spawns) this.trySpawn(sp); if (this.artDeferred) this.spawnAcc = 5000; this.spawnRescueCaptors(); this.spawnKidnapGuards(); this.refreshHideouts(); this.spawnBaseGuards(); }
    for (let i = this.slimes.length - 1; i >= 0; i--) {
      const sl = this.slimes[i];if(!sl)continue;const cfg = sl.cfg, sp = sl.sp;
      if(sl.sovereignOwner&&(sl.sovereignOwner.hp<=0||this.dun?.boss!==sl.sovereignOwner||time>=sl.sovereignExpires)){sl.hp=0;this.removeMob(sl);continue;}
      const d = Phaser.Math.Distance.Between(sl.x, sl.y, S.pos.x, S.pos.y);
      if (d > DESPAWN_RANGE && sl.hp > 0 && !sl.minion && !sl.sovereignOwner && this.regularSpawn(cfg, sp)) { this.removeMob(sl, i); continue; }   // far behind you: gone until you come back
      if (cfg.dboss) {
        if(cfg.dboss.drake) {
          if(sl.burn && time>=sl.burn.next){const burn=sl.burn;burn.next=time+600;burn.n--;this.hurtSlime(sl,burn.dmg,0,0,'other',[burn.element||'fire']);if(burn.n<=0)sl.burn=null;}
          if(sl.hp>0 && sl.shock && time>=sl.shock.next){const shock=sl.shock;shock.next=time+shock.every;shock.n--;this.hurtSlime(sl,shock.dmg,0,0,'magic',['lightning']);if(shock.n<=0)sl.shock=null;}
        }
        if(sl.hp>0)bossTick(this,sl,time,dt,d);continue;
      }                       // v0.14.1: dungeon bosses think for themselves (js/dungeon.js)
      if ((cfg.jungle || sp.near) && d > 1100) { this.removeMob(sl, i); continue; }                 // far behind you: gone, so the Rot stays cheap
      if (sp.night ? !G.isTrollTime() : (sp.hours && !G.inHours(G.hourNow(), sp.hours))) sl.leaving = true;   // out of hours: back to the cave
      let vx = 0, vy = 0;
      if (sl.burn && time >= sl.burn.next) {                                      // ranger fx: burn ticks
        sl.burn.next = time + 600; sl.burn.n--; this.float(sl.x, sl.y - 36, '🔥', '#ff9a4a'); this.hurtSlime(sl, sl.burn.dmg,0,0,'other',[sl.burn.element||'fire']); if (sl.burn.n <= 0) sl.burn = null;
        if (sl.hp <= 0) continue;
      }
      if (sl.turnedUntil) { if (time < sl.turnedUntil) { this.turnedTick(sl, time, dt, d); continue; } sl.turnedUntil = 0; sl.s.clearTint(); if (sl.tint) sl.s.setTint(sl.tint); }   // v0.20.2: Hollow Command wears off
      const stunned = time < sl.stunUntil, calm = G.nowMin() < (sl.calmUntil || 0) || (cfg.neutral && !sl.provoked) || (cfg.keyHunt && !(G.S.inv.coral_key > 0 || G.S.inv.scarlet_key > 0) && !sl.provoked) || (cfg.jungle && cfg.tier === 'common' && G.songBuff('calmJungle') > 0) || (!sl.provoked && !cfg.dboss && G.hasPerk('calm') && (G.RP().calm.tiers || []).includes(cfg.tier)), slow = time < (sl.slowUntil || 0) ? 0.4 : 1;
      if (sl.ad) this.adaptTick(sl, time, dt, d);   // v0.36.3
      if (cfg.sea) { if (this.seaMob(sl, i, dt, time, delta, d, stunned, calm,intel,navalMode)) continue; else continue; }
      if (sl.shock && time >= sl.shock.next) { sl.shock.next = time + sl.shock.every; sl.shock.n--; this.float(sl.x, sl.y - 36, '⚡', '#ffe46a'); this.hurtSlime(sl, sl.shock.dmg,0,0,'magic',['lightning']); if (sl.shock.n <= 0) sl.shock = null; if (sl.hp <= 0) continue; }
      if (cfg.regen && sl.hp < cfg.hp && time - (sl.hurtAt || 0) > cfg.regen.idleMs && time > (sl.regenAt || 0)) { sl.regenAt = time + cfg.regen.every; sl.hp = Math.min(cfg.hp, sl.hp + cfg.regen.amount); this.float(sl.x, sl.y - 70, `+${cfg.regen.amount}`, '#8fe05a'); }
      if (d < 280 && !sl.noted) { sl.noted = true; G.noteMob(sl.kind, 'seen'); }
      if (sl.windUntil && time >= sl.windUntil) { sl.windUntil = 0; sl.lungeUntil = time + cfg.lunge.ms; }
      if(legendsOn&&sl.legend){
        if(d<280)G.noteMob(legendKey(sl.legend),'seen');
        const [lx0,ly0,lx1,ly1]=sp.rect,lr=sp.roam||0;
        const inBounds=sl.x>=(lx0-lr)*T&&sl.x<=(lx1+lr+1)*T&&sl.y>=(ly0-lr)*T&&sl.y<=(ly1+lr+1)*T;
        const eligible=inBounds&&!stunned&&!calm&&!sl.hidden&&!sl.leaving&&!sl.minion&&!sl.windUntil&&time>=(sl.lungeUntil||0)&&time>=(sl.spookUntil||0)&&d<260&&time>(sl.burstAt||0)-(cfg.burst?.every||0)+(cfg.burst?.warn||0)&&time>(sl.stompAt||0)-(cfg.stomp?.every||0)+(cfg.stomp?.warn||0);
        if(legendTick(this,sl,time,S.pos,eligible,!!(S.prefs.batterySaver||S.prefs.reducedMotion))){sl.s.setPosition(sl.x,sl.y).setDepth(sl.y);continue;}
      }
      if (intel && !this.legendCast && (sl.ad?.element || this.elementalCast?.owner===sl)) {
        const [ex0,ey0,ex1,ey1]=sp.rect,er=sp.roam||0;
        const inBounds=sl.x>=(ex0-er)*T&&sl.x<=(ex1+er+1)*T&&sl.y>=(ey0-er)*T&&sl.y<=(ey1+er+1)*T;
        const eligible=inBounds && !stunned && !calm && !sl.hidden && !sl.leaving && !sl.minion && !cfg.boss && !cfg.neutral && !sl.windUntil && !(time<(sl.lungeUntil||0)) && !(time<(sl.spookUntil||0)) && (sl.kind!=='slime'||S.pos.x>37*T) && d<(cfg.aggro||140);
        if (elementalTick(this,sl,time,S.pos,G.adaptConfig()?.visual_layers,eligible,!!(S.prefs.batterySaver||S.prefs.reducedMotion))) { sl.s.setPosition(sl.x,sl.y).setDepth(sl.y); continue; }
      }
      if (!stunned && !sl.leaving && !calm && (cfg.jungle || cfg.desert || (intel&&sl.kind==='zevi_duelist'&&d<(cfg.aggro||320)))) this.mobSkills(sl, cfg, d, time);
      let spd = cfg.speed * (sl.ad?.mutations.includes('evasive') ? G.adaptConfig().mutations.evasive.speed : 1) * (sl.enraged ? G.adaptConfig().unique.enraged.speed : 1);
      if (stunned) { /* frozen */ }
      else if (sl.leaving) {
        const cave = sp.cave && G.D.world.caves.find(c => c.id === sp.cave);
        if (!cave) { if (d > 360) { this.removeMob(sl, i); continue; } vx = (sl.x - S.pos.x) / (d || 1); vy = (sl.y - S.pos.y) / (d || 1); }   // v0.24.5: desert mobs with no cave simply slink off over the dunes
        else { const cx = cave.mouth[0] * T + 16, cy = cave.mouth[1] * T + 16, dc = Math.hypot(cx - sl.x, cy - sl.y);
        if (dc < 20 || d > 420) { this.removeMob(sl, i); continue; }
        vx = (cx - sl.x) / dc; vy = (cy - sl.y) / dc; }
      } else {
        const aggro = cfg.aggro || 140, can = sl.kind === 'slime' ? S.pos.x > 37 * T : true;
        const [x0, y0, x1, y1] = sp.rect, roam = sp.roam || 0;
        const out = sl.x < (x0 - roam) * T || sl.x > (x1 + roam + 1) * T || sl.y < (y0 - roam) * T || sl.y > (y1 + roam + 1) * T;
        if (time < (sl.spookUntil || 0)) { vx = -(S.pos.x - sl.x) / d; vy = -(S.pos.y - sl.y) / d; spd *= 1.25; }          // thunder: spooked foes run
        else if (sl.hidden) { /* a lurker sits still until you come close */ }
        else if (time < (sl.windUntil || 0)) { /* winding up: stand and flash */ }
        else if (time < (sl.lungeUntil || 0)) { vx = sl.lx; vy = sl.ly; spd *= cfg.lunge.mult; }                     // the dash runs straight along its locked line
        else if (!calm && d < aggro && can && !out && cfg.spit) {                                         // archers keep their distance and strafe while they spit
          const tx = (S.pos.x - sl.x) / d, ty = (S.pos.y - sl.y) / d;
          if(intel){[vx,vy]=tacticalPursuit(tx,ty,d,sl.packSide||1,sl.hp/(sl.maxHp||cfg.hp),cfg);}
          else if (d < cfg.spit.keep) { vx = -tx; vy = -ty; } else if (d > cfg.spit.range * 0.9) { vx = tx; vy = ty; } else { vx = -ty * sl.packSide * 0.5; vy = tx * sl.packSide * 0.5; }
        }
        else if (!calm && d < aggro && can && !out && cfg.pack) {                                          // hounds circle, spread apart, then dash in
          const tx = (S.pos.x - sl.x) / d, ty = (S.pos.y - sl.y) / d, near = d < cfg.pack.keep + 50;
          vx = tx * (near ? 0.1 : 0.7) - ty * sl.packSide * 0.8; vy = ty * (near ? 0.1 : 0.7) + tx * sl.packSide * 0.8;
          if(intel && cfg.tactics){[vx,vy]=tacticalPursuit(tx,ty,d,sl.packSide||1,sl.hp/(sl.maxHp||cfg.hp),cfg);}
          for (const o of this.slimes) if (o !== sl && o.kind === sl.kind) { const od = Math.hypot(o.x - sl.x, o.y - sl.y); if (od > 0 && od < cfg.pack.spread) { vx += (sl.x - o.x) / od * 1.4; vy += (sl.y - o.y) / od * 1.4; } }
        }
        else if (cfg.flee && d < cfg.flee.range && !stunned) {                                                // v0.46.20: the courier runs from you, and turns aside when a tree or the shore blocks the way
          let ax = (sl.x - S.pos.x) / (d || 1), ay = (sl.y - S.pos.y) / (d || 1);
          if (time < (sl.fleeTurnUntil || 0)) { const c = Math.cos(sl.fleeTurn), s = Math.sin(sl.fleeTurn); [ax, ay] = [ax * c - ay * s, ax * s + ay * c]; }
          else if (sl.fx !== undefined && Math.hypot(sl.x - sl.fx, sl.y - sl.fy) < 0.5) { sl.fleeTurn = (Math.random() < .5 ? -1 : 1) * (1 + Math.random() * .6); sl.fleeTurnUntil = time + 600; }
          sl.fx = sl.x; sl.fy = sl.y; vx = ax; vy = ay; spd *= cfg.flee.speedMul || 1;
        }
        else if (!calm && d < aggro && can && !out) { vx = (S.pos.x - sl.x) / (d||1); vy = (S.pos.y - sl.y) / (d||1); if(intel){[vx,vy]=tacticalPursuit(vx,vy,d,sl.packSide||1,sl.hp/(sl.maxHp||cfg.hp),cfg);} if (cfg.erratic) { const a = time / 230 + sl.x * 0.37; vx += Math.cos(a) * cfg.erratic; vy += Math.sin(a * 1.3) * cfg.erratic; } }
        else if (out) { const mx = (x0 + x1 + 1) * T / 2, my = (y0 + y1 + 1) * T / 2, dm = Math.hypot(mx - sl.x, my - sl.y) || 1; vx = (mx - sl.x) / dm * 0.6; vy = (my - sl.y) / dm * 0.6; }
        else {
          sl.turn -= delta;
          if (sl.turn <= 0) { sl.dir = Math.random() * 6.28; sl.turn = 1500 + Math.random() * 2000; if (roam && Math.random() < 0.18) sl.turn *= 3; }   // now and then a long walk
          vx = Math.cos(sl.dir) * 0.4; vy = Math.sin(sl.dir) * 0.4;
        }
      }
      if (packPeers && !stunned && !calm && !sl.leaving && !sl.hidden && !sl.windUntil && !(time < (sl.lungeUntil||0)) && !(time < (sl.spookUntil||0)) && d < (cfg.aggro||140) && d > 24 && (vx||vy)) {
        const [x0,y0,x1,y1]=sp.rect, roam=sp.roam||0;
        if (sl.x >= (x0-roam)*T && sl.x <= (x1+roam+1)*T && sl.y >= (y0-roam)*T && sl.y <= (y1+roam+1)*T && (sl.kind!=='slime'||S.pos.x>37*T)) [vx,vy]=cooperate(vx,vy,sl,packPeers,S.pos.x,S.pos.y);
      }
      if (d > 18 && (vx || vy)) {
        const nx = sl.x + vx * spd * slow * dt, ny = sl.y + vy * spd * slow * dt;
        if (!sp.night && !sp.roam || !G.townOfTile(Math.floor(nx / T), Math.floor(ny / T))) this.moveBody(sl, vx * spd * slow * dt, vy * spd * slow * dt);   // beasts of the road never enter a village
      }
      if(sl.sovereignOwner){sl.x=Math.max(sp.rect[0]*T+12,Math.min((sp.rect[2]+1)*T-12,sl.x));sl.y=Math.max(sp.rect[1]*T+12,Math.min((sp.rect[3]+1)*T-12,sl.y));}
      const squish = sl.kind === 'troll' || cfg.jungle ? 1 : 1 + Math.sin(time / 140 + sl.x) * 0.08;
      const gait = cfg.jungle && (vx || vy) && !sl.windUntil ? Math.abs(Math.sin(time / (cfg.big ? 190 : 120) + sl.x)) : 0;   // a hop when moving, a lean when charging
      const b = sl.base || 1;
      const ak = sl.v6 || (cfg.studio && cfg.studio.key);
      if (ak) { const want = (vx || vy) && d > 18 && !stunned ? 'walk' : 'idle'; if (sl.anim !== want && time > (sl.atkUntil || 0)) { sl.anim = want; sl.s.play(ak + ':' + want, true); } if (sl.v6 && sl.face && Math.abs(vx) > 1) sl.s.setFlipX(vx * sl.face < 0); }
      sl.s.setPosition(sl.x, sl.y - gait * (cfg.big ? 2 : 3)).setScale(b / squish, b * squish).setDepth(sl.y).setAngle(cfg.jungle ? (time < (sl.windUntil || 0) ? -6 : gait * 2 * Math.sign(vx || 1)) : 0);
      if (sl.dir !== undefined && vx) sl.s.setFlipX(vx < 0 && !!cfg.jungle);
      if (stunned) sl.s.setTint(0x8fb4ff); else if (time < (sl.windUntil || 0)) sl.s.setTint(0xffe9a0); else if (time < (sl.spookUntil || 0)) sl.s.setTint(0xfff0a0); else if (sl.s.isTinted) { sl.s.clearTint(); if (sl.tint) sl.s.setTint(sl.tint); }
      if (!stunned && !sl.leaving && !calm && time >= (sl.spookUntil || 0) && d < (cfg.big ? 40 : sl.kind === 'troll' ? 30 : 22) && time - sl.hitAt > (cfg.hitMs || 1300)) { sl.hitAt = time; this.hitPlayer(sl, cfg); }
    }
    this.updateDrop(time); this.updateSprings(time); this.updateSteam(time);
  }
  turnedTick(sl, time, dt, d) {   // v0.20.2: a hollowed foe hunts its own kind for you, or keeps close
    const cfg = sl.cfg; let tgt = null, bd = 260;
    for (const o of this.slimes) { if (o === sl || o.hp <= 0 || (o.turnedUntil || 0) > time || o.cfg.neutral || o.cfg.dboss) continue; const od = Math.hypot(o.x - sl.x, o.y - sl.y); if (od < bd) { bd = od; tgt = o; } }
    let vx = 0, vy = 0;
    if (tgt) { vx = (tgt.x - sl.x) / bd; vy = (tgt.y - sl.y) / bd; if (bd < 26 && time - sl.hitAt > (cfg.hitMs || 1300)) { sl.hitAt = time; tgt.by = null; this.hurtSlime(tgt, Math.max(1, cfg.damage), 0, 0, 'other'); this.float(sl.x, sl.y - 40, 'bites', '#b28cff'); } }
    else if (d > 70) { vx = (G.S.pos.x - sl.x) / d; vy = (G.S.pos.y - sl.y) / d; }
    if (bd > 20 && (vx || vy)) this.moveBody(sl, vx * cfg.speed * dt, vy * cfg.speed * dt);
    sl.s.setPosition(sl.x, sl.y).setDepth(sl.y); sl.s.setTint(0xb28cff);
  }
  // One monster hit on you: bracing, blocking, your boat's hull and thorns all apply. A knockout wakes you where you last slept.
  hitPlayer(sl, cfg) {
    const S = G.S;
    const pk = this.sailing ? G.activeBoat().perk : null;   // v0.22.3: pirate ship perks
    if (pk?.evade && Math.random() < pk.evade) { this.float(this.player.x, this.player.y - 40, 'Dodged', '#9fe0ff'); return; }
    if(cfg.cause!=='trap'&&cfg.cause!=='lava')this.lastCombatAt=this.time.now;
    let dmgIn = cfg.damage * G.enemyDamageMultiplier(cfg.cause) * G.damageTakenFactor() * (sl.dmgMul || 1) * (sl.enraged ? G.adaptConfig().unique.enraged.damage : 1);
    if (this.time.now < (this.braceUntil || 0)) dmgIn *= 1 - this.braceReduce;
    const blk = G.equippedWeapon().block || 0; if (blk) dmgIn *= 1 - blk;
    if (this.sailing) dmgIn *= 1 - G.activeBoat().reduce; else if (G.vehRiding()) dmgIn *= 1 - G.vehReduce();   // v0.21.7: the motorcycle and the car soak a share of mob damage
    if (cfg.sea) dmgIn *= 1 - Math.min(0.8, G.gearStat('waterResist') / 100);   // v0.14.2: the Brine-Soaked Cloak eases water damage
    dmgIn = Math.max(1, Math.round(dmgIn));
    S.hp = Math.max(0, S.hp - dmgIn);
    if (sl.ad?.unique === 'vampiric' && sl.hp > 0) { sl.hp = Math.min(sl.maxHp, sl.hp + dmgIn * Math.min(.1,G.adaptConfig().unique.vampiric.heal)); sl.visualDrainUntil = this.time.now + 350;  }   // v0.36.5
    this.cameras.main.shake(120, 0.004);
    this.player.setTint(0xff7766); this.time.delayedCall(140, () => this.player.clearTint());
    this.float(S.pos.x, S.pos.y - 40, '-' + dmgIn, '#ff9d8f');
    const th = G.buffTotal('thorns'); if (th) this.hurtSlime(sl, Math.max(1, Math.round(dmgIn * th / 100)));
    if (cfg.poison) { G.addPoison(cfg.poison); this.float(S.pos.x + 12, S.pos.y - 52, 'poisoned', '#9fe86a'); if (!S.tips.poisonWarn) { S.tips.poisonWarn = 1; lumen('Poison eats a little health every couple of seconds, but never the last point. A camp fire or any town clears it, and the Antidote buff softens it.', 8000); } }
    if (cfg.stun) { this.stunUntil = this.time.now + cfg.stun; this.float(S.pos.x - 14, S.pos.y - 62, 'stunned', '#bfe6ff'); }   // v0.27.3: the Phantom Jelly's sting
    if (cfg.chill) { this.chillUntil = this.time.now + cfg.chill; this.float(S.pos.x - 14, S.pos.y - 62, 'chilled', '#bfe9ff'); }   // v0.27.5: the Cold Manta
    if (cfg.rebound) this.followerKnock(0.5);   // v0.27.3: the triggerfish's shock rebounds onto your companions
    if (cfg.thunder) { this.float(S.pos.x + 14, S.pos.y - 60, '⚡ shock', '#ffe46a'); this.cameras.main.flash(90, 255, 232, 120); }
    if ((sl.v6 || cfg.studio) && sl.s.anims) { sl.anim = 'attack'; sl.atkUntil = this.time.now + 420; sl.s.play((sl.v6 || cfg.studio.key) + ':attack', true); }
    if (cfg.drain) { const m = Math.min(S.mana, cfg.drain); if (m > 0) { S.mana -= m; refreshMana(); this.float(S.pos.x - 12, S.pos.y - 52, `-${m} mana`, '#c9a0ff'); } }
    if (cfg.steal && Math.random() < cfg.steal.chance) {   // v0.21.6.1: the snow monkey grabs a piece of fruit (you get it back if you drop the monkey)
      const have = cfg.steal.items.filter(id => (S.inv[id] || 0) > 0);
      if (have.length) { const id = have[Math.floor(Math.random() * have.length)]; G.take(id, 1); (sl.stolen ||= []).push(id); this.float(S.pos.x, S.pos.y - 58, `-1 ${G.item(id)?.name || id} (stolen!)`, '#ffb36a'); }
    }
    if (cfg.pilfer) { const n = Math.min(S.gold, cfg.pilfer[0] + Math.floor(Math.random() * (cfg.pilfer[1] - cfg.pilfer[0] + 1))); if (n > 0) { S.gold -= n; sl.pilfered = (sl.pilfered || 0) + n; this.float(S.pos.x, S.pos.y - 58, `-${n} gold`, '#ffd36a'); G.S.stats && refreshHud(); } }
    refreshHud();
    if (cfg.jungle) this.followerKnock();
    if (S.hp <= 0) { if (this.jonFight) jonLost(this); else this.faint(cfg.cause); }
  }
  // ---------- v0.36.3 Adaptations: rolled once at spawn (data: items.json adaptations; rules: state.js adaptHit) ----------
  applyAdapt(sl, sp) {
    if (!sl) return;
    sl.maxHp = sl.hp;
    if (sp?.summon) { sl.minion = true; sl.hp = sl.maxHp = Math.max(1, Math.round(sl.cfg.hp * (G.adaptConfig()?.mutations.summoning.hp || 0.35))); return; }
    const ad = G.balancedAdaptation(G.rollAdaptation(sl.cfg, Math.random, G.placeOfTile(Math.floor(sl.x / T), Math.floor(sl.y / T)))); if (!ad) return;
    const A = G.adaptConfig(); sl.ad = ad;
    if (ad.mutations.includes('fortified')) { sl.hp = sl.maxHp = Math.round(sl.hp * Math.min(1.25, A.mutations.fortified.hp)); sl.dmgMul = A.mutations.fortified.damage; }
    if (ad.mutations.includes('shielded')) sl.shield = sl.maxShield = Math.round(sl.maxHp * Math.min(.2, A.mutations.shielded.shield));
    const col = parseInt(G.adaptColor(ad).slice(1), 16); sl.tint = col; sl.s.setTint(col);   // v0.42.5: the first look is back, a colour filter on the mob itself. No labels, no floating text, no extra objects per mob.
  }
  adaptTick(sl, time, dt, d) {
    const ad = sl.ad, A = G.adaptConfig(), S = G.S; if (!ad || !A || d > 900) return;   // v0.42.5: far-off adapted mobs cost nothing
    if (!sl.adNoted && d < 260) {
      sl.adNoted = true; G.noteAdapt(ad);                                         // v0.36.5: the Bestiary notes it. Lumen knows nothing about adaptations and guesses, for fun (data: adaptations.lumen)
      const L = A.lumen, seen = typeof S.tips.adaptSeen === 'object' && S.tips.adaptSeen ? S.tips.adaptSeen : (S.tips.adaptSeen = {})   /* v0.36.3 saves stored 1 here */, say = [];
      if (L && !seen.first) { seen.first = 1; say.push(L.first[Math.floor(Math.random() * L.first.length)]); }
      for (const k of [ad.element && 'e:' + ad.element, ...ad.mutations.map(m => 'm:' + m), ad.unique && 'u:' + ad.unique, ad.absolute && 'abs']) {
        if (!k || seen[k] || say.length >= 2) continue; seen[k] = 1;
        say.push(k === 'abs' ? L?.absolute : k[0] === 'e' ? L?.elements[k.slice(2)] : k[0] === 'u' ? L?.unique[k.slice(2)] : L?.mutations[k.slice(2)]);
      }
      const line = say.filter(Boolean).join(' '); if (line) lumen(line, 9000);
    }
    if (!sl.shieldRecharged && sl.shield < (sl.maxShield || 0) && time - (sl.hurtAt || 0) > Math.max(12000, A.mutations.shielded.regenAfterMs)) { sl.shieldRecharged = true; sl.shield = sl.maxShield;  }
    const U = A.unique;
    if (ad.unique === 'enraged' && !sl.enraged && sl.hp > 0 && sl.hp <= sl.maxHp * U.enraged.below) { sl.enraged = true;  this.cameras.main.shake(100, 0.003); }
    if (ad.unique === 'splitting' && !sl.split && sl.hp > 0 && sl.hp <= sl.maxHp * U.splitting.below) {
      sl.split = true; this.float(sl.x, sl.y - 66, 'splits!', '#d8a8e8');
      for (let k = 0; k < U.splitting.count; k++) {
        const before = this.slimes.length; this.trySpawn({ enemy: sl.kind, rect: [Math.floor(sl.x / T) - 2 + k, Math.floor(sl.y / T) - 2, Math.floor(sl.x / T) + 2 + k, Math.floor(sl.y / T) + 2], max: 99, summon: true, hours: null, coolUntil: 0 });
        if (this.slimes.length > before) this.slimes[this.slimes.length - 1].owner = sl;
      }
    }
    if (ad.mutations.includes('regenerative') && sl.hp < sl.maxHp && time - (sl.hurtAt || 0) > Math.max(6000, A.mutations.regenerative.idleMs)) sl.hp = Math.min(sl.maxHp, sl.hp + sl.maxHp * Math.min(.01, A.mutations.regenerative.pctPerSec) * dt);
    if (ad.mutations.includes('summoning') && !sl.leaving && d < 320 && time > (sl.nextSummon || 0)) {
      sl.nextSummon = time + A.mutations.summoning.everyMs;
      if (this.slimes.filter(m => m.minion && m.owner === sl && m.hp > 0).length < A.mutations.summoning.max) {
        const before = this.slimes.length; this.trySpawn({ enemy: sl.kind, rect: [Math.floor(sl.x / T) - 2, Math.floor(sl.y / T) - 2, Math.floor(sl.x / T) + 2, Math.floor(sl.y / T) + 2], max: 99, summon: true, hours: null, coolUntil: 0 });
        if (this.slimes.length > before) { this.slimes[this.slimes.length - 1].owner = sl;  }
      }
    }
  }
  // Returns the damage that lands (0 means it was soaked, dodged, reflected or immune).
  adaptDamage(sl, dmg, src) {
    const A = G.adaptConfig(), ad = sl.ad, S = G.S, hit = src === 'melee' || src === 'ranged' || src === 'magic'; if (!A || !hit) return dmg;
    const r = G.adaptHit(ad, src, src === 'melee' || src === 'ranged' || src === 'magic' ? this.hitEl : null);
    
    if (r.mult <= 0) return 0;
    dmg = Math.max(1, Math.round(dmg * r.mult));
    if (ad.mutations.includes('evasive') && Math.random() < Math.min(.15, A.mutations.evasive.dodge)) {  return 0; }
    if (ad.mutations.includes('reflective') && src === 'ranged' && Math.random() < Math.min(.15, A.mutations.reflective.chance)) {
      sl.visualReflectUntil = this.time.now + 350;
      const back = Math.max(1, Math.round(dmg * A.mutations.reflective.back * G.enemyDamageMultiplier())); S.hp = Math.max(1, S.hp - back); this.float(S.pos.x, S.pos.y - 40, '-' + back, '#ff9d8f'); refreshHud(); return 0;
    }
    if (ad.unique === 'stalwart') { const cap = Math.max(1, Math.ceil(sl.maxHp * Math.max(.35, A.unique.stalwart.cap))); if (dmg > cap) { dmg = cap; this.float(sl.x, sl.y - 54, 'holds firm', '#c8a858'); } }
    if (ad.unique === 'thorned' && src === 'melee') { const back = Math.max(1, Math.round(dmg * A.unique.thorned.back * G.enemyDamageMultiplier())); S.hp = Math.max(1, S.hp - back); this.float(S.pos.x, S.pos.y - 40, '-' + back, '#ff9d8f'); this.float(sl.x, sl.y - 54, 'thorns', '#7ab84a'); refreshHud(); }
    if (sl.shield > 0) {
      const k = src === 'magic' ? A.mutations.shielded.spellBreak : 1, amt = dmg * k;
      if (amt <= sl.shield) { sl.shield -= amt; if(!sl.shield) sl.visualShieldBreakUntil = this.time.now + 350; sl.hurtAt = this.time.now;  return 0; }
      dmg = Math.max(1, Math.round((amt - sl.shield) / k)); sl.shield = 0; sl.visualShieldBreakUntil = this.time.now + 350; 
    }
    return dmg;
  }
  removeMob(sl, i = this.slimes.indexOf(sl)) { if(this.navalCast?.owner===sl)cancelNaval(this); if(this.legendCast?.owner===sl)clearLegend(this); if (i >= 0) this.slimes.splice(i, 1); this.tweens.killTweensOf(sl.s); sl.s.destroy(); }

  // ---------- the sea: foamies, the sea serpent, mermaids and the Giant Kraken ----------
  trySeaSpawn(sp) {
    const S = G.S, cfg = G.enemyDef(sp.enemy), h = G.hourNow(), W = G.D.world;
    if (cfg.hours && !G.inHours(h, cfg.hours)) return;                        // the serpent hunts after 6 pm; the Kraken is gone until 3 pm
    let n = 0; for (const m of this.slimes) if (m.kind === sp.enemy) n++;
    if (n >= sp.max) return;
    const [x0, y0, x1, y1] = sp.rect, ship = sp.ship && W.sea[sp.ship], cave = sp.cave && W.sea?.[sp.cave];
    for (let tries = 0; tries < 24; tries++) {
      let x, y;
      if (cave) { x = cave.mouth[0] * T + 16; y = cave.mouth[1] * T + 16; }
      else if (ship) { x = (ship.center[0] + (Math.random() - 0.5) * 12) * T; y = (ship.center[1] + (Math.random() - 0.5) * 10) * T; }
      else if (sp.enemy === 'foamy') { const a = Math.random() * 6.28, r = 240 + Math.random() * 280; x = S.pos.x + Math.cos(a) * r; y = S.pos.y + Math.sin(a) * r; }
      else { x = (x0 + Math.random() * (x1 - x0)) * T; y = (y0 + Math.random() * (y1 - y0)) * T; }
      if (x < x0 * T || x > (x1 + 1) * T || y < y0 * T || y > (y1 + 1) * T) continue;
      const far = Math.hypot(x - S.pos.x, y - S.pos.y);
      if (far > (sp.enemy === 'foamy' ? 700 : 900) || far < (cave ? 90 : 150)) continue;
      if (!this.freeWater(x, y, 14, 12)) continue;
      const sm = this.mobSprite(sp.enemy, x, y, cfg.sprite, cfg.big ? 0.8 : 0.85), s = sm.s.setAlpha(0); if (sm.v6) s.setScale(sm.base); else if (cfg.cutout) s.setScale((cfg.scale ?? 0.5) * (0.85 + Math.random() * 0.35));   // v0.22.5.1: each kind has its own size and no two are quite alike   // v0.22.5.1: cutouts are drawn at 2x
      this.tweens.add({ targets: s, alpha: 1, duration: 900 });
      this.slimes.push({ kind: sp.enemy, cfg, sp, x, y, s, v6: sm.v6, face: sm.face, base: sm.v6 ? sm.base : undefined, hp: cfg.hp, hitAt: 0, dir: Math.random() * 6.28, turn: 0, stunUntil: 0, tint: 0, sea: true, calmUntil: 0, provoked: false });
      this.applyAdapt(this.slimes[this.slimes.length - 1], sp);
      break;
    }
  }
  // Returns true when handled. Sea monsters stay on water, and each keeps to its own hours and temper.
  seaMob(sl, i, dt, time, delta, d, stunned, calm,intel=false,mode=null) {
    const S = G.S, cfg = sl.cfg, sp = sl.sp, h = G.hourNow();
    if (cfg.hours && !G.inHours(h, cfg.hours) && !sl.provoked) { this.removeMob(sl, i); return true; }
    if (d > (cfg.big ? 1400 : 1000)) { this.removeMob(sl, i); return true; }
    if (cfg.big && d < 520 && !S.sea.krakenSeen) { S.sea.krakenSeen = 1; lumen('That is the Giant Kraken. It hunts from 3 pm to 6 pm and goes quiet after, but never hit it unless you mean it. Bards fear it.', 8000); G.logEvent('Saw the Giant Kraken'); }
    if (cfg.tip && d < 260 && !G.S.tips['tip_' + sl.kind]) { G.S.tips['tip_' + sl.kind] = 1; lumen(cfg.tip, 8000); }   // v0.27.5: deep-sea first sightings
    if (cfg.hum && d < 260 && !G.S.tips.dugongHum) { G.S.tips.dugongHum = 1; lumen('A Harmony Dugong. It hums a low chord that settles nervous sailors. It will not hurt you unless you hurt it, and it leaves good things behind.', 8000); }
    const kraken = cfg.calmFrom && G.inHours(h, [cfg.calmFrom, 6]) && !sl.provoked;     // the Kraken settles down after 6 pm unless provoked
    const hostile = !stunned && !calm && !kraken && (cfg.neutral ? sl.provoked : true);
    let vx = 0, vy = 0, k = 1;
    const aggro = Math.max(cfg.aggro || 0, sl.provoked ? 260 : 0);
    const reach=cfg.reach||(cfg.sprite==='serpent'?38:26);
    const active=!!mode&&(mode==='dive'||this.freeWater(S.pos.x,S.pos.y));
    const tactic=intel?navalState(sl,S.pos,active,hostile,aggro):null;
    const eligible=intel&&tactic.engage&&d<aggro;
    const clearPath=(x,y,px,py)=>mode==='dive'||waterLine((a,b)=>this.freeWater(a,b,2,2),x,y,px,py);
    const winding=intel&&navalTick(this,sl,time,S.pos,reach,eligible,mode,clearPath,()=>this.seaStrike(sl,cfg));
    if (winding || stunned) { /* committed warning or frozen */ }
    else if (intel&&tactic.returning) { [vx,vy]=navalSteering(sl,S.pos,reach,tactic); if(kraken||calm)k=.35; }
    else if (eligible&&d>14) { [vx,vy]=navalSteering(sl,S.pos,reach,tactic); }
    else if (!intel && hostile && d < aggro && d > 14 && (mode === 'dive' || this.freeWater(S.pos.x, S.pos.y))) { vx = (S.pos.x - sl.x) / d; vy = (S.pos.y - sl.y) / d; }   // v0.40.9: they only chase you when you are on the water, so seen from land they no longer push against the shore
    else {
      const [x0, y0, x1, y1] = sp.rect, out = sl.x < x0 * T || sl.x > (x1 + 1) * T || sl.y < y0 * T || sl.y > (y1 + 1) * T;
      sl.turn -= delta;
      if (out) { const mx = (x0 + x1 + 1) * T / 2, my = (y0 + y1 + 1) * T / 2, dm = Math.hypot(mx - sl.x, my - sl.y) || 1; vx = (mx - sl.x) / dm; vy = (my - sl.y) / dm; }
      else { if (sl.turn <= 0) { sl.dir = Math.random() * 6.28; sl.turn = 1500 + Math.random() * 2500; } vx = Math.cos(sl.dir) * 0.5; vy = Math.sin(sl.dir) * 0.5; }
      if (kraken || calm) k = 0.35;                                                     // calm: it drifts and barely moves
    }
    const ease = Math.min(1, dt * 7); sl.mvx = (sl.mvx || 0) + (vx - (sl.mvx || 0)) * ease; sl.mvy = (sl.mvy || 0) + (vy - (sl.mvy || 0)) * ease;   // v0.40.9: steer smoothly, so a heading that flips frame to frame no longer makes a creature buzz on its tile
    if (Math.abs(sl.mvx) > 0.02 || Math.abs(sl.mvy) > 0.02) { const before = sl.x + sl.y; this.moveBody(sl, sl.mvx * cfg.speed * k * dt, sl.mvy * cfg.speed * k * dt); if (sl.x + sl.y === before && (vx || vy)) sl.dir += 1.7; }
    const bob = Math.sin(time / 300 + sl.x) * 2;
    sl.s.setPosition(sl.x, sl.y + bob).setDepth(sl.y);
    if (Math.abs(sl.mvx) > 0.12) sl.s.setFlipX(sl.mvx < 0);
    if (stunned) sl.s.setTint(0x8fb4ff); else if (calm) sl.s.setTint(0xbfe6ff); else if (sl.s.isTinted && !sl.provoked) sl.s.clearTint();
    if (!winding && hostile && (!intel||(eligible&&!navalProfile(sl.kind).shape&&clearPath(sl.x,sl.y,S.pos.x,S.pos.y))) && d < reach && time - sl.hitAt > (cfg.hitMs || 1300)) {
      sl.hitAt = time; this.seaStrike(sl,cfg);
    }
    return true;
  }
  seaStrike(sl,cfg) {
    const S=G.S;
      if (cfg.big) {                                                                    // tentacles: a long, visible reach
        for (let t = 1; t <= 3; t++) { const tx = sl.x + (S.pos.x - sl.x) * t / 3, ty = sl.y + (S.pos.y - sl.y) * t / 3, c = this.add.image(tx, ty, 'tentacle').setDepth(S.pos.y + 5).setAlpha(0.9); this.tweens.add({ targets: c, alpha: 0, scale: 1.6, duration: 380, onComplete: () => c.destroy() }); }
      }
      this.hitPlayer(sl, cfg);
  }

  // ---------- drops on the ground (one at a time, fading after a few minutes) ----------
  spawnDrop(loot, x, y) {
    if (this.drop) this.clearDrop();                                           // cap of one: a new drop replaces the old
    const w = loot.kind === 'weapon' ? G.weaponDef(loot.id) : null, tier = w ? G.D.weapons.tiers[w.tier] : null;
    const colorHex = tier ? Phaser.Display.Color.HexStringToColor(tier.color).color : 0xe8c01a;
    const glow = this.add.image(x, y - 8, 'glow').setTint(colorHex).setBlendMode('ADD').setScale(0.7).setDepth(y + 1);
    const s = w ? this.add.image(x, y - 6, 'wpn_' + w.family).setDepth(y + 2).setAngle(-20) : this.add.image(x, y - 6, 'buzz').setDepth(y + 2);
    this.drop = { loot, x, y, s, glow, born: this.time.now };
    this.tweens.add({ targets: s, y: y - 14, duration: 600, yoyo: true, repeat: -1, ease: 'sine.inOut' });
  }
  clearDrop() { if (!this.drop) return; this.tweens.killTweensOf(this.drop.s); this.drop.s.destroy(); this.drop.glow.destroy(); this.drop = null; }
  updateDrop(time) {
    const dr = this.drop; if (!dr) return;
    const age = this.time.now - dr.born, S = G.S, life = DROP_MS;
    if (age > life) return this.clearDrop();
    const fade = age > life - 15000 ? 0.4 + 0.6 * Math.abs(Math.sin(age / 220)) : 1;     // blinks for the last 15 seconds
    dr.s.setAlpha(fade); dr.glow.setAlpha(fade * 0.8);
    const d = Math.hypot(dr.x - S.pos.x, dr.y - S.pos.y);
    if (d < 70 && d > 18) { dr.x += (S.pos.x - dr.x) * 0.12; dr.y += (S.pos.y - dr.y) * 0.12; dr.glow.setPosition(dr.x, dr.y - 8); }
    if (d <= 18) {
      const r = G.claimLoot(dr.loot); this.clearDrop();
      toast(r.label, 'good'); this.float(S.pos.x, S.pos.y - 48, r.label, '#ffe08a');
      if (r.kind === 'weapon' && !r.dup) this.tip('newWeapon', 'New weapon! Press Q to open your weapon wheel and equip it.');
      refreshHud();
    }
  }
  // Where you wake after being knocked out: the last place you slept (inn, bath house or your Hall), else your Hall.
  faint(cause) {
    clearAllSummons(this);
    cancelElemental(this); clearElementalImpact(this); cancelNaval(this);
    const S = G.S, home = G.D.world.buildings.find(x => x.id === 'home'), rs = S.respawn;
    const pct = cause === 'mermaid' ? 0.3 : 0.1, lost = Math.floor(S.gold * pct);
    S.gold -= lost; S.hp = S.maxHp;
    if (this.sailing) this.landBoat(true);
    if (this.swimming) this.endSwim(true);
    const x = rs ? rs.x : home.door[0], y = rs ? rs.y : home.door[1] + 1;
    S.pos.x = x * T + 16; S.pos.y = y * T + 10;
    const food = cause === 'bear' ? G.loseFood() : 0;
    S.status.poison = 0;
    if (cause === 'mermaid') G.logEvent(`A mermaid took ${lost} gold`);
    G.advance(120);
    this.cameras.main.flash(400, 20, 0, 0);
    const where = rs ? rs.name : 'your hall';
    toast(cause === 'mermaid' ? `A mermaid took ${lost} gold. You wake at ${where}.` : cause === 'bear' ? `A black bear dragged off your food${food ? '' : ' (you had none)'}. You wake at ${where}. Lost ${lost} gold.` : `You wake at ${where}. Lost ${lost} gold.`, 'bad big');
    refreshHud();
  }
  // Remember the nearest building door when you sleep, so a knockout sends you back there.
  markSleepSpot() {
    const S = G.S; let best = null, bd = 1e9;
    for (const b of G.D.world.buildings) { if (b.id !== 'home' && !G.D.biz.shops[b.id]?.rooms) continue; const d = Math.hypot(b.door[0] * T - S.pos.x, (b.door[1]) * T - S.pos.y); if (d < bd) { bd = d; best = b; } }
    if (best && bd < 12 * T) S.respawn = { id: best.id, name: best.name || best.id, x: best.door[0], y: best.door[1] + 1 };
  }

  // ---------- targeting ----------
  updateTarget() {
    const S = G.S, px = S.pos.x, py = S.pos.y, dist = (x, y) => Math.hypot(x - px, y - py);
    let best = null;
    const consider = (t, d, max) => { if (this.flying && t.kind !== 'dragon') return; if (d <= max && (!best || d < best.d)) best = { ...t, d }; };
    if (this.flying) consider({ kind: 'dragon', label: 'Land' }, 0, 99);
    else if (G.brynInParty()) { const bn = this.npcs.find(x => x.id === 'bryn'); if (bn?.s?.visible) consider({ kind: 'dragon', label: 'Ride Borook' }, dist(bn.s.x, bn.s.y), 80); }
    for (const ht of homeTargets(this)) consider({ kind: 'homeFeat', ref: ht, label: ht.f.label }, dist(ht.x, ht.y), 44);   // v0.38.15
    { const ca = G.D.k7story?.cache; if (ca && S.flags.k7Refused) consider({ kind: 'k7cache', label: S.flags.k7CacheOpened ? 'Look' : 'Open' }, dist(ca.x * T + 16, ca.y * T + 16), 46); }   // v0.38.17
    for (const c of this.chests) if (!S.chests[c.id]) consider({ kind: 'chest', ref: c, label: 'Open' }, dist(c.x * T + 16, c.y * T + 16), 46);
    for (const sl of this.slimes) {
      if (sl.cfg.talk && !sl.provoked) consider({ kind: 'mermaid', ref: sl, label: 'Talk' }, dist(sl.x, sl.y), 70);
      else consider({ kind: 'slime', ref: sl, label: 'Attack' }, dist(sl.x, sl.y), Math.max(36, G.equippedWeapon().reach - 8));
    }
    if (!this.swimming) { const bt = G.bathAtTile(Math.floor(S.pos.x / T), Math.floor(S.pos.y / T)); if (bt) consider({ kind: 'bathexit', ref: bt, label: 'Leave' }, dist(bt.exit[0] * T + 16, bt.exit[1] * T + 16), 56); }   // v0.43.2
    if (!this.swimming) for (const sp of G.springList()) if (sp.drinkTile) consider({ kind: 'spring', ref: sp, label: 'Spring' }, dist(sp.drinkTile[0] * T + 16, sp.drinkTile[1] * T + 16), 40);   // v0.43.1
    for (const id of G.missingIds()) { const k = G.missingInfo(id); if (k.cleared || G.kidnapLeft(id) === 0) consider({ kind: 'captive', ref: id, label: 'Free' }, dist(k.x * T + 34, k.y * T + 16), 54); }   // v0.44.5
    if (G.festivalOn()) for (const g of G.festival().games) consider({ kind: 'festival', ref: g, label: g.label + ` (${g.cost}g)` }, dist(g.x * T + 16, g.y * T + 16), 56);   // v0.46.4
    for (const a of G.resort()?.activities || []) if (!a.hours || G.inHours(G.hourNow(), a.hours)) consider({ kind: 'beach', ref: a, label: a.label }, dist(a.x * T + 16, a.y * T + 16), 56);   // v0.46.2
    for (const p of G.pavilions()) consider({ kind: 'pavilion', ref: p, label: 'Relax' }, dist(p.service[0] * T + 16, p.service[1] * T + 16), 60);   // v0.46
    for (const st of this.stones || []) if (!S.flags[st.flag]) { consider({ kind: 'stone', ref: st, label: 'Push' }, dist(st.x * T + 16, st.y * T + 16), 54); if (dist(st.x * T + 16, st.y * T + 16) < 120) this.tip('k9stone', st.hint); }   // v0.45.4
    for (const sg of this.liveSigns()) consider({ kind: 'psign', ref: sg, label: 'Read' }, dist(sg.x * T + 16, sg.y * T + 16), 44);
    for (const a of this.fauna) if (!a.hidden && !(a.def.kind === 'wild' && G.huntingOn())) consider({ kind: 'fauna', ref: a, label: a.def.kind === 'wild' ? 'Hunt' : a.def.kind === 'watch' ? 'Photograph' : (a.def.tend?.verb || 'Pet') }, dist(a.x, a.y), a.def.kind === 'watch' ? (G.D.animals.photo?.range || 70) : a.def.kind === 'wild' ? Math.max(34, G.equippedWeapon().reach - 8) : 40);
    if (G.underwater() && !this.sailing) for (const sp of this.deepSpots || []) consider({ kind: 'deepspot', ref: sp, label: 'Search' }, dist(sp.x * T + 16, sp.y * T + 20), 44);   // v0.34.2
    for (const b of this.secrets) if (!G.secretFound(b.id)) consider({ kind: 'secret', ref: b, label: 'Open' }, dist(b.x * T + 16, b.y * T + 16), 46);
    if (this.sailing) { if (!best && this.landSpot()) best = { kind: 'land', label: 'Land', d: 0 }; }
    else if (this.swimming) { if (this.landSpot()) best = { kind: 'getout', label: 'Get out', d: 0 }; }   // v0.43.3: at the edge the button always gets you out, even with a cow, a stone or a person next to you   // v0.42: like landing a boat
    // Strangers must be met up close (TALK_FIRST). Once they are in your MarkBook the normal range applies (TALK_MET).
    const party = G.partyIds();   // followers trail you, so they never block a door, a sign or a tree
    if (!best) for (const n of this.npcs) if (n.s.visible && !party.includes(n.id)) consider({ kind: 'npc', ref: n, label: 'Talk' }, dist(n.s.x, n.s.y), S.markbook.met[n.id] ? TALK_MET : TALK_FIRST);
    for (const c of this.stray || []) consider({ kind: 'cat', ref: c, label: 'Pet' }, dist(c.def.x * T + 16, c.def.y * T + 24), 44);
    if (!this.sailing) for (const r of G.racesList()) if (G.raceOpen(r) && (!this.race || this.race.def.id === r.id)) consider({ kind: 'race', ref: r, label: this.race ? 'Quit race' : 'Start race' }, dist(r.start[0] * T + 16, r.start[1] * T + 16), 56);   // v0.24.8
    for (const c of this.caches) if (c.s.visible) consider({ kind: 'cache', ref: c, label: 'Search' }, dist(c.x * T + 16, c.y * T + 16), 46);
    if (this.sailing && S.pos.x > 200 * T && S.pos.y < 200 * T) this.tip('farSea', 'The far sea. Six islands out here have no people and no roads, only signposts. Mobs are thicker past the old edge, so keep your hull in good shape.');   // v0.22.5
    for (const n of this.npcs) if (n.s.visible && !S.markbook.met[n.id] && dist(n.s.x, n.s.y) < 110) this.tip('stranger', 'Someone new. Walk right up to them to say hello.');
    if (!best) dungeonTargets(this, consider, dist);
    if (!best) for (const b of G.D.world.buildings) if (b.kind === 'base') consider({ kind: 'base', ref: b, label: 'Scout' }, dist(b.door[0] * T + 16, b.door[1] * T + 12), 56);
    if (!best) for (const b of [...G.D.world.buildings.filter(x => x.kind !== 'base' && this.bldOn(x)), ...this.plotDoors]) consider({ kind: 'door', ref: b, label: 'Enter' }, dist(b.door[0] * T + 16, b.door[1] * T + 12), 38);
    if (!best) for (const n of G.notesList()) consider({ kind: 'note', ref: n, label: 'Read' }, dist(n.x * T + 16, n.y * T + 16), 44);
    if (!best) for (const d of G.D.land?.plots || []) consider({ kind: 'sign', ref: d, label: 'Read' }, dist((d.rect[0]) * T + 16, (d.rect[1] + d.rect[3]) * T + 8), 40);
    if (!best) consider({ kind: 'shrine', label: 'Touch' }, dist(this.shrine.x, this.shrine.y + T + 8), 56);
    if (!best) for (const m of this.lampPosts || []) consider({ kind: 'lamppost', ref: m, label: S.flags[m.flag] ? 'Lit' : 'Relight' }, dist(m.x * T + T / 2, (m.y + 1) * T), 56);
    if (!best) for (const m of this.markShrines) consider({ kind: 'markshrine', ref: m, label: S.magic.known.includes(m.spell) ? 'Touch' : 'Learn' }, dist(m.x * T + T, (m.y + 2) * T + 8), 64);
    if (!best) {
      const cx = Math.floor(px / T), cy = Math.floor(py / T);
      for (let y = cy - 1; y <= cy + 1; y++) for (let x = cx - 1; x <= cx + 1; x++) {
        const r = this.res.get((y + this.oy) * this.cols + x);
        if (r && !r.down) consider({ kind: 'res', ref: r, label: r.cfg.label }, dist(x * T + 16, y * T + 18), 46);
      }
    }
    // v0.47.1: standing at a pier, the pier menu comes first (Swim used to win and the pier could never be opened). Swim is one of the pier's own choices and the Swim button still works anywhere by the water.
    const dock = !this.sailing && G.nearDock(px, py);
    if (!best && dock && !(this.fishUntil > this.time.now)) best = { kind: 'dock', ref: dock, label: 'Pier', d: 0 };
    if (!best && !this.sailing && !this.swimming && !this.flying && !G.inDungeon() && this.shoreLaunch(1.45)) best = { kind: 'swim', label: 'Swim', d: 0 };   // v0.44.7: Swim only when the water is next to you, and never ahead of a tree, a door or a person; the Swim button reaches further
    if (!best) for (const n of this.npcs) if (party.includes(n.id)) consider({ kind: 'npc', ref: n, label: 'Talk' }, dist(n.s.x, n.s.y), TALK_MET);
    if (!best && !this.sailing && G.inReach(Math.floor(px / T), Math.floor(py / T))) {   // v0.24 the great oasis: stand next to its water to drink and refill
      const cx = Math.floor(px / T), cy = Math.floor(py / T);
      for (let y = cy - 1; y <= cy + 1 && !best; y++) for (let x = cx - 1; x <= cx + 1; x++) if (G.tileAt(x, y) === '~') { best = { kind: 'oasis', label: G.S.reach.water >= G.waterCap() ? 'Water' : 'Drink', d: 0 }; break; }
    }
    if (!best && !this.sailing) {   // v0.33 Coral Square: dive points on the shore and surface points underwater
      const tx = Math.floor(px / T), ty = Math.floor(py / T), W = G.D.world, within = r => tx >= r[0] - 1 && tx <= r[2] + 1 && ty >= r[1] - 1 && ty <= r[3] + 1;
      if (G.underwater()) { const sf = (W.surfaces || []).find(q => within(q.rect)); if (sf) best = { kind: 'surface', ref: sf, label: 'Surface', d: 0 }; }
      else { const dv = (W.dives || []).find(q => within(q.rect)); if (dv) { best = { kind: 'diveIn', ref: dv, label: 'Dive', d: 0 }; this.tip('diveIn', G.diveGearOwned() ? 'A dive point. Your companions come along; pets and horses wait on the shore.' : 'A dive point. You need a diver\'s set first. Pak Dimas the snorkeler by the Tirtana shore hands one out.'); } }
    }
    if (!best && !this.sailing && G.diveSpot()) {   // v0.29.1 pearl diving: stand next to the water at a dive spot
      const cx = Math.floor(px / T), cy = Math.floor(py / T);
      for (let y = cy - 1; y <= cy + 1 && !best; y++) for (let x = cx - 1; x <= cx + 1; x++) if (G.tileAt(x, y) === '~') { best = { kind: 'dive', label: 'Dive', d: 0 }; break; }
      if (best) this.tip('dive', 'Dive for pearls here. A diver\'s mask from the Pearl Diver\'s Hut on Bodu Cay helps. Aishath buys what you find.');
    }
    if (!best && G.S.inv[G.D.items.fishing.rod] > 0) {   // fishing: stand next to open water with a rod
      const cx = Math.floor(px / T), cy = Math.floor(py / T);
      for (let y = cy - 1; y <= cy + 1 && !best; y++) for (let x = cx - 1; x <= cx + 1; x++) if (G.tileAt(x, y) === '~') { best = { kind: 'water', label: 'Fish', d: 0 }; break; }
    }
    this.target = best;
    setAction(best ? best.label : null);
    if (best?.kind === 'res') this.tip(best.ref.cfg.id);
    if (best?.kind === 'slime') this.tip('slime');
  }

  schoolSign(sg) {
    const s = G.schoolDef(sg.school), st = G.schoolStanding(sg.school), who = s.instructorName;
    const opts = [{ id: 'train', label: `Train (${s.fee} G)` }, { id: 'spar', label: 'Spar' }, { id: 'x', label: 'Not now' }];
    return choose(sg.title, `${sg.lines[0]} Rank: ${st.rankName}, ${st.sessions} sessions${st.next ? `, ${st.toNext} to ${st.next}` : ', mastered'}.`, opts, id => {
      if (id === 'train') { const r = G.schoolSession(sg.school); toast(r.msg, r.ok ? 'gold big' : 'good'); refreshHud(); }
      else if (id === 'spar') { const r = G.schoolSpar(sg.school); dialog(r.lines.map(l => ['', l])); refreshHud(); }
    });
  }
  tournamentSign(sg) {
    const T = G.SCHOOLS().tournament, t = G.S.schools.tournament, left = Math.max(0, T.everyDays - (G.S.time.day - t.lastDay));
    return choose(sg.title, `${sg.lines[0]} ${t.champion ? 'Champion of the Golden Tournament.' : ''} ${left ? `Next bracket in ${left} days.` : 'The bracket is open.'}`, [{ id: 'enter', label: `Enter (${T.fee} G)` }, { id: 'x', label: 'Not now' }], id => {
      if (id === 'enter') { const r = G.tournamentEnter(); dialog(r.lines.map(l => ['', l])); refreshHud(); }
    });
  }
  // ---------- actions ----------
  act() {
    if (UI.busy()) return;
    if (this.time.now < this.webUntil) { this.webUntil -= 450; this.cooldown = 120; this.float(G.S.pos.x, G.S.pos.y - 50, 'tug', '#e8e8f4'); return; }   // tug at the web, or burn it
    if (!this.target) return;
    if (this.cooldown > 0) return;
    const t = this.target;
    this.cooldown = 380;
    if (t.kind === 'slime') { this.cooldown = G.equippedWeapon().cooldown; return this.swing2(t.ref); }
    if (t.kind === 'swim') return this.startSwim();
    if (t.kind === 'getout') return this.endSwim();
    if (t.kind === 'dragon') return this.toggleDragon();
    if (t.kind === 'bathexit') return this.leaveBath(t.ref);
    if (t.kind === 'spring') {   // v0.43.1: the stone offers a drink or a swim (v0.43.3: both, so the stone never gets in the way of swimming)
      const sp = t.ref, can = !this.swimming && !!this.shoreLaunch(), opts = [{ id: 'drink', label: 'Drink' }, ...(can ? [{ id: 'swim', label: 'Swim' }] : []), { id: 'x', label: 'Not now' }];
      return choose(sp.name, sp.blurb, opts, id => { if (id === 'swim') this.startSwim(); else if (id === 'drink') { const r = G.drinkSpring(sp.id); this.splash(sp.drinkTile[0] * T + 16, sp.drinkTile[1] * T + 16); toast(r.msg, r.ok ? 'good big' : ''); refreshHud(); } });
    }
    if (t.kind === 'captive') return this.freeCaptive(t.ref);
    if (t.kind === 'stone') return this.pushStone(t.ref);
    if (t.kind === 'pavilion') return this.pavilionMenu(t.ref);
    if (t.kind === 'beach') return this.beachSpot(t.ref);
    if (t.kind === 'festival') return this.festivalSpot(t.ref);
    if (t.kind === 'psign' && t.ref.dynamic === 'kunai') { const L = G.kunaiRosterLines(); return dialog(L.map((l, i) => [i ? '' : t.ref.title, l])); }
    if (t.kind === 'psign' && t.ref.school) return this.schoolSign(t.ref);   // v0.47.1 the Golden Martial Schools
    if (t.kind === 'psign' && t.ref.tournament) return this.tournamentSign(t.ref);
    if (t.kind === 'psign') { const sg = t.ref; if (sg.hold) { const m = this.cityWalls?.hold(sg.hold, this.time.now); if (m) toast(m, 'good'); return; } if (sg.needFlag && !G.S.flags[sg.needFlag]) return dialog([[sg.title, sg.needText || 'It does nothing for you.']]); if (sg.night && !G.isNight()) return dialog([[sg.title, sg.dayText || 'There is nothing to see here in the daylight.']]); { const LN = [...sg.lines, ...(sg.altFlag && G.S.flags[sg.altFlag] ? sg.altLines || [] : [])]; return dialog([[sg.title, LN[0]], ['', LN.slice(1).join(' ')]], () => { if (sg.train || sg.restore) { const r = G.riftTrain(sg); toast(r.ok ? (sg.toast || 'Trained.') : r.why === 'gold' ? `That costs ${sg.fee} gold.` : 'You have done that here today. Come back tomorrow.', r.ok ? 'gold' : 'good'); refreshHud(); } if (sg.setFlag && !G.S.flags[sg.setFlag]) { G.S.flags[sg.setFlag] = true; for (const [k, n] of Object.entries(sg.give || {})) G.give(k, n); G.logEvent(sg.give ? `Found: ${sg.title}` : `Read ${sg.title}`); G.questWaitCheck(); G.autosave(); refreshQuest(); toast(sg.toast || 'The log is saved on your device.', 'gold'); } }); } }
    if (t.kind === 'fauna') return this.useFauna(t.ref);
    if (t.kind === 'chest') return this.openChest(t.ref);
    if (t.kind === 'cat') return this.catTalk(t.ref.def, t.ref.house);
    if (t.kind === 'cache') return this.searchCache(t.ref);
    if (t.kind === 'race') return this.raceAction(t.ref);
    if (t.kind === 'res') return this.gather(t.ref);
    if (t.kind === 'homeFeat') return useHomeFeature(this, t.ref);
    if (t.kind === 'k7cache') return openCache(this);
    if (t.kind === 'npc') return this.talk(t.ref);
    if (t.kind === 'shrine') return this.touchShrine();
    if (t.kind === 'markshrine') return this.touchMark(t.ref);
    if (t.kind === 'lamppost') return this.touchLamp(t.ref);
    if (t.kind === 'base') return this.scoutBase(t.ref.base);
    if (t.kind === 'note') { const r = G.readNote(t.ref.id); if (!r) return; const L = r.note.lines; dialog([[r.note.title + ` (${r.count} of ${r.total})`, L[0]], ['', L.slice(1).join(' ')]]); if (r.reward) { toast(`Logbook finished! ${r.reward}`, 'gold big'); refreshHud(); } return; }
    if (t.kind === 'sign') { const L = G.plotSign(t.ref), own = !!G.S.land.plots[t.ref.id]; return dialog([[t.ref.name, (L[0].split(' \u00b7 ')[1] || '') + (own ? ' (yours)' : ` (for sale, seller ${t.ref.seller})`)], ['', L.slice(1).join(' ')]]); }   // v0.47.4: the sign speaks as its plot, not as a nameless Signpost
    if (t.kind === 'oasis') { if (G.reachDrink()) { toast(G.S.inv.waterskin > 0 ? 'You fill your waterskin from the oasis.' : 'You drink your fill. A Waterskin would let you carry more.', 'good'); refreshHud(); } else toast('You are already full of water.'); return; }
    if (t.kind === 'water') return this.fish();
    if (t.kind === 'diveIn' || t.kind === 'surface') {
      const r = t.kind === 'diveIn' ? G.diveIn(t.ref) : G.surfaceFrom(t.ref); toast(r.msg, r.ok ? 'good' : 'bad');
      if (r.ok) { this.trail.length = 0; this.cooldown = 600; if (t.kind === 'diveIn' && (G.S.pets?.out || G.S.mounts?.horse)) toast('Your pets and horse wait on the shore.'); }
      return;
    }
    if (t.kind === 'dive') return this.dive();
    if (t.kind === 'dock') return UI.handlers.onDock && UI.handlers.onDock(t.ref);
    if (t.kind === 'land') return this.land();
    if (t.kind === 'deepspot') return this.deepSearch(t.ref);
    if (t.kind === 'secret') return this.openSecretBox(t.ref);
    if (t.kind === 'mermaid') return this.mermaidTalk(t.ref);
    if (t.kind === 'dungeon' || t.kind === 'dungeonExit' || t.kind === 'valve' || t.kind === 'cell') return useDungeonTarget(this, t);
    if (t.kind === 'door' && t.ref.shipyard) { const dk = G.D.world.docks.find(x => x.id === t.ref.shipyard); if (dk) return UI.handlers.onDock(dk); }   // v0.47.1: the shipyard's door opens the pier menu
    if (t.kind === 'door') {
      const k = t.ref.kind;
      if (t.ref.lockedUnless && !G.S.flags[t.ref.lockedUnless]) return dialog([['', t.ref.closedText || 'The door is closed for now.']]);   // v0.46.28: palace rooms that open with royal progress
      if (t.ref.id === 'silver_shop' && !G.mansionOwned()) dialog([['Notice', 'The Silver Shop is vacant. Boards on the windows. A notice: "To let, through the owner of the Silver Mansion next door."']]);
      else if (k === 'shop' && G.bathFor(t.ref.id)) this.bathDoor(t.ref);   // v0.43.2: the bathhouses are walk-in now
      else if (k === 'store' || k === 'tavern' || k === 'shop') { const sc = G.D.biz?.shops?.[t.ref.id]; if (sc?.needsFlag && !G.S.flags[sc.needsFlag]) return toast(sc.locked || 'Closed to you for now.', ''); openShop(t.ref.id); }
      else if (k === 'blacksmith') openForge(t.ref.id);
      else if (k === 'guild') openGuild(t.ref.guild, t.ref);
      else if (k === 'plot') { const hm = G.homeFor(null, t.ref.plot); if (hm) homeDoor(this, hm, { label: 'Home menu', run: () => openPlotHome(t.ref.plot) }); else openPlotHome(t.ref.plot); }
      else if (k === 'hall' && t.ref.bank && G.bankOwned()) { G.bankVisit(t.ref.bank); openBank(t.ref.bank); }   // v0.45.2: the owner walks in and opens the ledger
      else if (k === 'hall' && t.ref.estate) this.estateDoor(t.ref);
      else if (k === 'vacant') dialog([['Notice', t.ref.line]]);
      else if (k === 'hall') dialog((t.ref.openFlag && G.S.flags[t.ref.openFlag] && t.ref.openLines || t.ref.lines).map(l => [t.ref.keeper || t.ref.name, l]));
      else if (k === 'brewery') openBrewery();
      else if (k === 'home') openHome();
    }
  }

  openSecretBox(b) {
    const r = G.openSecret(b.id); if (!r) return;
    b.s.setTexture('secret_box_open'); this.cameras.main.flash(250, 180, 120, 255);
    this.float(b.x * T + 16, b.y * T - 8, r.label, '#d8c0ff');
    toast(`A secret purple box! ${r.label}`, 'gold big');
    if (r.weapon) { lumen(`That was the ${r.weapon.name}. A unique one. Press Q to open your weapon wheel.`, 7000); }
    refreshHud();
  }
  mermaidTalk(sl) {
    const S = G.S, L = G.D.sea?.mermaid;
    S.sea.mermaidTalks++; sl.s.setTint(0xbfe6ff); this.time.delayedCall(400, () => sl.s.active && sl.s.clearTint());
    const lines = [];
    if (G.learnMermaidSong()) { lines.push(...L.teach.map(l => ['Mermaid', l])); G.logEvent("A mermaid taught you Mermaid's Hush"); }
    else lines.push(['Mermaid', L.chat[(S.sea.mermaidTalks - 1) % L.chat.length]]);
    dialog(lines, () => { if (G.S.flags.mermaidSong && !G.S.tips.hush) { G.S.tips.hush = 1; lumen("That's White Magic! Cast it with Z or pick it in the Terminal. Most aggressive things settle down for two hours. The Kraken will not listen.", 8000); } });
  }
  openChest(c) {
    const r = G.openChest(c.id); if (!r || r.already) return;
    c.s.setTexture('chest_open'); this.float(c.x * T + 16, c.y * T - 4, r.label, r.tier === 'super' ? '#ffcf4a' : '#ffe08a');
    toast(r.tier === 'super' ? `A super weapon! ${r.label}` : r.label, r.tier === 'super' ? 'good big' : 'good');
    if (r.kind === 'weapon' && !r.dup) this.tip('newWeapon', 'New weapon! Press Q to open your weapon wheel and equip it.');
    refreshHud();
  }

  dive() {
    this.cooldown = G.D.items.diving.gapMs;
    const S = G.S;
    this.tweens.add({ targets: this.player, y: this.player.y + 5, duration: 220, yoyo: true });
    const r = G.diveOnce();
    this.float(S.pos.x, S.pos.y - 44, r.item ? `+1 ${G.item(r.item).name}` : r.msg, r.item ? (r.item === 'pearl' || r.item === 'black_pearl' ? '#f4f0e8' : '#9fd8ee') : '#ccc');
    refreshHud();
  }
  deepGlow() {   // v0.34.2: spots glow only underwater, and dim once searched today
    const uw = G.underwater(); for (const sp of this.deepSpots || []) { const on = uw && G.deepReady(sp); if (sp.s.visible !== on) sp.s.setVisible(on); if (on && !sp.tw) sp.tw = this.tweens.add({ targets: sp.s, alpha: { from: 0.6, to: 1 }, duration: 900, yoyo: true, repeat: -1 }); }
  }
  deepSearch(sp) {   // v0.34.2
    this.cooldown = G.D.items.deepDive.gapMs; const r = G.deepSearch(sp);
    if (r.ok) this.tweens.add({ targets: this.player, y: this.player.y + 5, duration: 220, yoyo: true });
    this.float(G.S.pos.x, G.S.pos.y - 44, r.ok ? `+1 ${G.item(r.item).name}` : r.msg, r.ok ? '#f4f0e8' : '#ccc'); if (!r.ok) toast(r.msg, 'bad'); refreshHud();
  }
  fish() {
    this.cooldown = G.D.items.fishing.gapMs;
    const S = G.S;
    this.tweens.add({ targets: this.player, y: this.player.y - 4, duration: 90, yoyo: true });
    const r = G.fishOnce();
    this.float(S.pos.x, S.pos.y - 44, r.item ? `+1 ${G.item(r.item).name}` : r.msg, r.item ? '#9fd8ee' : '#ccc');
    refreshHud();
  }

  gather(r) {
    const lvl = G.skillLevel(r.cfg.skill);
    this.tweens.add({ targets: r.s, x: r.s.x + 2, duration: 40, yoyo: true, repeat: 1 });
    if (Math.random() > Math.min(0.95, r.cfg.chance + 0.03 * (lvl - 1) + G.weaponGather(r.cfg.skill))) { this.float(r.s.x, r.s.y - 30, 'miss', '#ccc'); return; }
    const gx = 1 + G.perkVal('gatherer', 'extra', 0); G.give(r.cfg.item, gx);
    G.addXp(r.cfg.skill, r.cfg.xp); G.noteGather(r.cfg.skill);   // v0.40.9.3: companions notice how much you chop and mine
    this.float(r.s.x, r.s.y - 34, `+${gx} ${G.item(r.cfg.item).name}`, '#f3e3a8');
    const bonus = G.miningBonus(r.cfg); if (bonus) { G.give(bonus, 1); this.float(r.s.x, r.s.y - 52, `+1 ${G.item(bonus).name}`, '#e8c01a'); }
    r.down = this.time.now + r.cfg.respawn * 1000; this.cut.add(r);
    for (const d of r.cfg.drops || []) if (Math.random() < d.chance) { G.give(d.item, 1); this.float(r.s.x + 10, r.s.y - 52, `+1 ${G.item(d.item).name}`, '#9fe08a'); }   // v0.24.1: fruit and crafting items
    r.s.setTexture(r.cfg.tex ? 'stump' : { tree: 'stump', jtree: 'stump', vine: 'stubble', bush: 'stubble', rock: 'rubble', wheat: 'stubble', apple_tree: 'stump', pear_tree: 'stump', grapevine: 'stubble', kiwi_vine: 'stubble' }[r.cfg.id]).setOrigin(0.5, 1);
    if (r.ch !== 'W') this.solid[(r.y + this.oy) * this.cols + r.x] = 0;
  }

  attack(sl) {
    const w = G.equippedWeapon(), S = G.S, d = Math.hypot(sl.x - S.pos.x, sl.y - S.pos.y) || 1;
    const hit = G.weaponDamage(); let dmg = hit.dmg;
    if (this.time.now < this.howlUntil) dmg = Math.max(1, Math.round(dmg * 0.75));            // the wolf's howl: you hit softer for a while
    if (this.time.now < this.steelUntil) { const st = G.spell('red.steelclaw').steel; dmg = Math.max(1, Math.round(dmg * (1 + ((sl.cfg.tier === 'super' || sl.cfg.dboss?.mechanic === 'drake') ? st.bossBonus : st.bonus)))); this.float(sl.x - 10, sl.y - 50, 'pierce', '#d6dde6'); }
    if (w.fx?.burn && this.time.now < this.webUntil) { this.webUntil = 0; this.float(S.pos.x, S.pos.y - 50, 'burned free', '#ffb060'); }
    sl.by = w.family;                                              // the kill goes to this weapon's badge
    this.player.setFlipX(sl.x < S.pos.x);
    if(!sl.sovereignOwner)G.addXp('melee', 4);
    if (w.ranged) this.shot(sl, w);
    if (hit.crit) this.float(sl.x, sl.y - 44, 'crit!', '#ffd36a');
    const k = w.knock || 14;
    this.hitSrc = w.ranged ? 'ranged' : 'melee'; this.hitEl = weaponElements(w);   // v0.36.3
    this.hurtSlime(sl, dmg, (sl.x - S.pos.x) / d * k, (sl.y - S.pos.y) / d * k);
    if (!sl.cfg.dboss?.drake || !weaponElements(w).includes('fire')) this.onHitBuffs(sl, dmg);
    this.weaponExtras(sl, w, dmg);
    if (w.fx) this.rangerFx(sl, w, dmg);
    if (Math.random() < G.doubleChance() && sl.hp > 0) { this.float(sl.x + 10, sl.y - 40, 'twin', '#ffd36a'); this.hurtSlime(sl, Math.max(1, dmg - 1)); }    this.hitSrc = 'other'; this.hitEl = null;
  }
  // v0.14.2 and v0.14.3: the Tide-Cleaver's water wave and the Earth-Shaker Gauntlets' shockwave
  weaponExtras(sl, w, dmg) {
    const S = G.S, now = this.time.now;
    if (w.wave) {
      this.waveN = (this.waveN || 0) + 1;
      if (this.waveN % w.wave.every === 0) {
        const dx = sl.x - S.pos.x, dy = sl.y - S.pos.y, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L;
        const c = this.add.ellipse(S.pos.x, S.pos.y - 12, 30, 14, 0x7fd6ff, 0.8).setStrokeStyle(2, 0xffffff).setDepth(7000); this.tweens.add({ targets: c, x: S.pos.x + ux * w.wave.range, y: S.pos.y - 12 + uy * w.wave.range, alpha: 0.1, duration: 260, onComplete: () => c.destroy() });
        for (const m of [...this.slimes]) { if (m === sl || m.hp <= 0) continue; const rx = m.x - S.pos.x, ry = m.y - S.pos.y, along = rx * ux + ry * uy, side = Math.abs(rx * uy - ry * ux); if (along > 0 && along < w.wave.range && side < 26) { m.by = w.family; this.float(m.x, m.y - 44, 'wave', '#7fd6ff'); this.hitSrc = 'ranged'; this.hurtSlime(m, Math.max(1, Math.round(dmg * w.wave.pct))); } }
      }
    }
    if (G.gearStat('shockwave')) {
      this.comboN = now - (this.comboAt || 0) < 1600 ? (this.comboN || 0) + 1 : 1; this.comboAt = now;
      if (this.comboN % 3 === 0) {
        const ring = this.add.circle(S.pos.x, S.pos.y - 6, 10, 0xd9c8a0, 0.35).setStrokeStyle(2, 0xffffff).setDepth(7000); this.tweens.add({ targets: ring, radius: 72, alpha: 0.05, duration: 280, onComplete: () => ring.destroy() });
        for (const m of [...this.slimes]) { if (m.hp <= 0) continue; const rx = m.x - S.pos.x, ry = m.y - S.pos.y, L = Math.hypot(rx, ry) || 1; if (L < 72) { m.by = w.family; this.float(m.x, m.y - 44, 'shock', '#d9c8a0'); this.hitSrc = 'melee'; this.hurtSlime(m, Math.max(1, Math.round(dmg * 0.6)), rx / L * 30, ry / L * 30); } }
      }
    }
  }
  // Buffs that fire when you land a hit: healing, lifesteal and stunning.
  onHitBuffs(sl, dmg) {
    const S = G.S, heal = G.buffTotal('heal') + Math.floor(dmg * G.buffTotal('lifesteal') / 100);
    if (heal > 0 && S.hp < S.maxHp) { S.hp = Math.min(S.maxHp, S.hp + heal); this.float(S.pos.x, S.pos.y - 44, '+' + heal, '#8fe8a0'); refreshHud(); }
    if (sl.hp > 0 && !sl.cfg.dboss && Math.random() < G.stunChance()) {
      const secs = G.activeBuffs().find(b => b.kind === 'stun').v;
      sl.stunUntil = this.time.now + secs * 1000; this.float(sl.x, sl.y - 50, 'stunned', '#8fb4ff');
    }
  }
  // A short bolt from you to the target, drawn for ranged weapons.
  shot(sl, w) {
    const S = G.S, col = Phaser.Display.Color.HexStringToColor(w.color || '#ffffff').color, x0 = S.pos.x, y0 = S.pos.y - 14, st = w.shot || (w.thrown ? 'axe' : 'dot');
    if (w.thrown && st === 'dot') {                                  // a thrown axe spins out
      const a = this.add.rectangle(x0, y0, 10, 6, Phaser.Display.Color.HexStringToColor(w.color || '#c0503c').color).setDepth(7000);
      this.tweens.add({ targets: a, x: sl.x, y: sl.y - 10, angle: 540, duration: 150, onComplete: () => a.destroy() }); return;
    }
    // v0.36 ranged pack: every style flies once and is gone. No ammo, nothing to pick up.
    if (st === 'grenade') {
      const g = this.add.circle(x0, y0, 5, col).setDepth(7000), mid = { x: (x0 + sl.x) / 2, y: Math.min(y0, sl.y) - 34 };
      this.tweens.add({ targets: g, x: mid.x, y: mid.y, duration: 120, ease: 'Sine.easeOut', onComplete: () => this.tweens.add({ targets: g, x: sl.x, y: sl.y - 10, duration: 130, ease: 'Sine.easeIn', onComplete: () => {
        g.destroy(); const puff = this.add.circle(sl.x, sl.y - 10, 8, w.id.includes('smoke') ? 0xb8b8c0 : 0xffa040, 0.7).setDepth(7000); this.tweens.add({ targets: puff, radius: 34, alpha: 0, duration: 260, onComplete: () => puff.destroy() }); } }) });
      return;
    }
    if (st === 'boomerang') {
      const b = this.add.rectangle(x0, y0, 10, 4, col).setDepth(7000);
      this.tweens.add({ targets: b, x: sl.x, y: sl.y - 10, angle: 720, duration: 140, onComplete: () => this.tweens.add({ targets: b, x: x0, y: y0, angle: 1440, duration: 140, onComplete: () => b.destroy() }) });
      return;
    }
    const spec = { dart: [8, 2, 90, 0], star: [6, 6, 110, 720], bolt: [12, 3, 100, 0], bullet: [4, 4, 70, 0], orb: [0, 0, 130, 0], dot: [0, 0, 110, 0] }[st] || [0, 0, 110, 0];
    const o = spec[0] ? this.add.rectangle(x0, y0, spec[0], spec[1], col).setDepth(7000) : this.add.circle(x0, y0, st === 'orb' ? 6 : 4, col).setDepth(7000);
    if (spec[0] && st !== 'star') o.setRotation(Math.atan2(sl.y - 10 - y0, sl.x - x0));
    if (st === 'orb') o.setAlpha(0.9);
    this.tweens.add({ targets: o, x: sl.x, y: sl.y - 10, angle: spec[3] || o.angle, duration: spec[2], onComplete: () => o.destroy() });
  }

  // Ranger effects (v0.10.4): burn, pierce, multishot, chain, splash, slow and return. Each is a small extra hit or status on the target.
  rangerFx(sl, w, dmg) {
    const fx = w.fx, S = G.S, near = (o, r) => this.slimes.filter(m => m !== o && m.hp > 0 && Math.hypot(m.x - o.x, m.y - o.y) <= r).sort((a, b) => Math.hypot(a.x - o.x, a.y - o.y) - Math.hypot(b.x - o.x, b.y - o.y));
    const part = (m, pct, tag) => { if (m.hp <= 0) return; m.by = w.family; this.float(m.x + 8, m.y - 44, tag, '#ffd36a'); this.hurtSlime(m, Math.max(1, Math.round(dmg * pct))); };
    if (fx.burn && sl.hp > 0) sl.burn = { n: fx.burn.ticks, dmg: fx.burn.dmg, element:'fire', next: this.time.now + 600 };
    if (fx.poison && sl.hp > 0) { sl.burn = { n: fx.poison.ticks, dmg: fx.poison.dmg, element:'poison', next: this.time.now + 700 }; this.float(sl.x, sl.y - 52, 'poisoned', '#9ad86a'); }   // v0.36
    if (fx.slow && sl.hp > 0) { sl.slowUntil = this.time.now + fx.slow.secs * 1000; this.float(sl.x, sl.y - 52, 'slowed', '#b9c8ff'); }
    if (fx.multishot) {
      const others = this.slimes.filter(m => m !== sl && m.hp > 0 && Math.hypot(m.x - S.pos.x, m.y - S.pos.y) <= w.reach).sort((a, b) => Math.hypot(a.x - S.pos.x, a.y - S.pos.y) - Math.hypot(b.x - S.pos.x, b.y - S.pos.y));
      for (const m of others.slice(0, fx.multishot.n - 1)) { this.shot(m, w); part(m, fx.multishot.pct, 'multi'); }
    }
    if (fx.pierce) {                                              // the nearest enemy that is behind the target, as seen from you
      const dx = sl.x - S.pos.x, dy = sl.y - S.pos.y, L = Math.hypot(dx, dy) || 1;
      const b = near(sl, 70).find(m => ((m.x - sl.x) * dx + (m.y - sl.y) * dy) / L > 4);
      if (b) { this.shot(b, w); part(b, fx.pierce.pct, 'pierce'); }
    }
    if (fx.chain) {
      for (const m of near(sl, fx.chain.r).slice(0, fx.chain.n)) {
        const ln = this.add.line(0, 0, sl.x, sl.y - 10, m.x, m.y - 10, 0x9fe0ff).setOrigin(0).setLineWidth(2).setDepth(7000); this.tweens.add({ targets: ln, alpha: 0, duration: 200, onComplete: () => ln.destroy() });
        part(m, fx.chain.pct, 'chain');
      }
    }
    if (fx.splash) {
      const ring = this.add.circle(sl.x, sl.y - 6, 8, 0xffd36a, 0.35).setStrokeStyle(2, 0xffffff).setDepth(7000); this.tweens.add({ targets: ring, radius: fx.splash.r, alpha: 0, duration: 260, onComplete: () => ring.destroy() });
      for (const m of near(sl, fx.splash.r)) part(m, fx.splash.pct, 'splash');
    }
    if (fx.return) this.time.delayedCall(300, () => { if (sl.hp > 0) { this.float(sl.x, sl.y - 44, 'return', '#ffd36a'); this.hurtSlime(sl, Math.max(1, Math.round(dmg * fx.return.pct)),0,0,w.ranged?'ranged':'melee',weaponElements(w)); } });
  }

  // Shared by melee and spells so kills, drops and xp are counted one way.
  hurtSlime(sl, dmg, kx = 0, ky = 0, src = this.hitSrc, elements = (src==='melee'||src==='ranged'||src==='magic') ? this.hitEl : null) {
    if (sl.hp <= 0) return;
    this.lastCombatAt=this.time.now;
    if (sl.cfg.dboss) return bossHit(this, sl, dmg, src, elements);
    const cfg = sl.cfg, S = G.S;
    if (sl.ad) { dmg = this.adaptDamage(sl, dmg, src); if (dmg <= 0) return; }   // v0.36.3
    // v0.33 reef gimmicks that ignore raw stats: maxHit caps any single blow (heavy hitters gain nothing), thorns hooks a share of the blow back into you
    const exposed = this.time.now < (sl.exposedUntil || 0);   // Seismic Ping cracks the armor
    { const wp = G.equippedWeapon(); if (wp.armorBonus && (sl.cfg.maxHit || sl.cfg.thorns || sl.cfg.armored)) dmg = Math.ceil(dmg * (1 + wp.armorBonus)); }   // v0.38.17: Ironclad Grit
    if (cfg.maxHit && !exposed && dmg > cfg.maxHit) { dmg = cfg.maxHit; this.float(sl.x, sl.y - 44, 'glances off', '#9fd8ee'); }
    if (cfg.thorns && !exposed && dmg > 1) { const back = Math.max(1, Math.round(dmg * cfg.thorns * G.enemyDamageMultiplier())); S.hp = Math.max(1, S.hp - back); this.float(S.pos.x, S.pos.y - 40, '-' + back, '#ff9d8f'); refreshHud(); }
    sl.hurtAt = this.time.now; sl.hp -= dmg; if (sl.cfg.phase) { sl.s.setAlpha(0.25); this.time.delayedCall(450, () => sl.s.active && sl.s.setAlpha(1)); }   // v0.27.3: a Phantom Jelly flickers out of reality when struck
     if (sl.cfg.neutral || sl.cfg.provokes) { sl.provoked = true; if (sl.cfg.neutral && !sl.cfg.hum && !sl.cfg.tip && !G.S.tips.mermaidWarn) { G.S.tips.mermaidWarn = 1; lumen('Mermaids are peaceful until you hit them. If one knocks you out, it keeps part of your gold.', 7000); } }
    this.float(sl.x, sl.y - (sl.kind === 'troll' ? 44 : sl.cfg.big ? 70 : 26), '-' + dmg, '#fff');
    if (kx || ky) this.moveBody(sl, kx, ky);
    sl.s.setTintFill(0xffffff); this.time.delayedCall(90, () => { if (sl.s.active) { sl.s.clearTint(); if (sl.tint) sl.s.setTint(sl.tint); } });
    if (sl.hp <= 0) {
      if(this.navalCast?.owner===sl)cancelNaval(this); if(this.legendCast?.owner===sl)clearLegend(this);
      const i = this.slimes.indexOf(sl); if (i >= 0) this.slimes.splice(i, 1);
      if (sl.identityVisual) { sl.identityVisual.ground.setVisible(false); sl.identityVisual.front.setVisible(false); }
      this.tweens.killTweensOf(sl.s);
      this.tweens.add({ targets: sl.s, alpha: 0, scaleY: 0.2, duration: 220, onComplete: () => sl.s.destroy() });
      if(sl.sovereignOwner)return; // transient adds grant no kills, XP, loot or binding
      if (sl.covenant && this.time.now < sl.covenant) { const cv = G.covenantBind(sl.kind, sl.cfg); if (cv.ok) { toast(G.OR().covenant.bound.replace('{name}', cv.name), 'gold big'); } }   // v0.20.2: the Black Covenant
      if (sl.cfg?.respawnDays && sl.sp) sl.sp.coolUntil = G.nowMin() + sl.cfg.respawnDays * 1440;   // v0.46.34: an Alpha Beast stays away for days after it falls
      G.noteMob(sl.kind, 'kills'); if(sl.legend&&G.intelligenceOn())G.noteMob(legendKey(sl.legend),'kills'); if (sl.cfg?.onKill) { const ok = sl.cfg.onKill; for (const f of ok.flags || []) G.S.flags[f] = true; for (const [k, n] of Object.entries(ok.give || {})) G.give(k, n); if (ok.tally) { const c = G.tally(ok.tally.key, ok.tally.n, ok.tally.flag); toast(`${ok.tally.label || 'Defeated'}: ${Math.min(c, ok.tally.n)} of ${ok.tally.n}`, 'gold'); } if (ok.toast) toast(ok.toast, 'gold big'); G.questWaitCheck(); refreshQuest(); } G.countWeaponKill(sl.by); if (sl.cfg?.yield) toast(sl.cfg.yield, 'gold big');   // v0.25.4.1: Zevi yields, nobody dies
      if (sl.sp?.kidnap) { const r = G.kidnapKill(sl.sp.kidnap), T2 = G.KD().text; if (r.cleared) toast(T2.none.replace('{name}', G.npcInfo(sl.sp.kidnap)?.name || 'them'), 'gold big'); else if (r.left) toast(T2.left.replace('{n}', r.left).replace('{camp}', G.missingInfo(sl.sp.kidnap)?.name.toLowerCase() || 'hideout'), ''); }   // v0.44.3
      if (sl.sp?.rescue) { G.rescueKill(sl.sp.rescue); if (G.rescueState(sl.sp.rescue)?.state === 'active' && !G.captorsLeft(sl.sp.rescue)) toast('The captors are down. Go and free the hostage.', 'gold big'); }
      { const bid = sl.sp?.base || G.rescueDef(sl.sp?.rescue || '')?.base;   // v0.20.3: base guards and hostage captors are the same men
        if (bid) { if (sl.sp?.base) for (const r of G.baseLinked(bid)) if (G.rescueState(r.id)?.state === 'active') { G.rescueKill(r.id); if (!G.captorsLeft(r.id)) toast('The captors are down. Go and free the hostage.', 'gold big'); } G.baseKill(bid); } }
      if (sl.stolen?.length) { for (const id of sl.stolen) G.give(id, 1); this.float(sl.x, sl.y - 70, `+${sl.stolen.length} fruit back`, '#ffb36a'); sl.stolen = []; }
      if (sl.pilfered) { S.gold += sl.pilfered; this.float(sl.x, sl.y - 58, `+${sl.pilfered} gold back`, '#ffd36a'); }
      if (sl.sp?.respawnMin) sl.sp.coolUntil = G.nowMin() + sl.sp.respawnMin;
      { const wp = G.equippedWeapon(); if (wp.humGold && (sl.sp?.base || sl.sp?.rescue || cfg.hum)) { S.gold += wp.humGold; this.float(sl.x, sl.y - 50, `+${wp.humGold} gold`, '#ffd36a'); } }   // v0.38.17: Outlaw's Poise
      if (this.sailing && cfg.sea && G.activeBoat().perk?.loot) { const g = Math.round(8 * G.activeBoat().perk.loot); S.gold += g; this.float(sl.x, sl.y - 50, `+${g} gold`, '#ffd36a'); }   // v0.22.3: loot grapples
      const k = S.stats.kills; k[sl.kind] = (k[sl.kind] || 0) + 1; if (cfg.like) k[cfg.like] = (k[cfg.like] || 0) + 1;   // orange slimes count as slimes too
      G.addXp('melee', sl.minion ? 0 : Math.round(cfg.xp * (sl.ad ? 1.5 : 1)));   // v0.36.3: adapted foes are worth half again, their summoned kin nothing
      if (cfg.drop && Math.random() < cfg.dropChance) { G.give(cfg.drop, 1); this.float(sl.x, sl.y - 40, '+1 Slime gel', '#a9e08f'); }
      { const wd = G.watchDrop(cfg); if (wd) { toast(`Found: ${wd.name}`, 'gold big'); this.float(sl.x, sl.y - 62, wd.name, '#7fe0c0'); setTimeout(() => lumen(wd.id === 'bio_watch' ? 'A watch, just lying in the drop. It hums like the Transporter does. Check the new Markets tab.' : 'A chunky little watch with eight-digit keys, in the drop. Stand somewhere you love, open the Transporter and favorite the spot.', 7000, true), 1600); } }   // v0.39.3.3: the two rare watches
      if (cfg.guaranteed) {
        if (G.motherFalls()) { this.spawnDrop({ kind: 'weapon', tier: 'super', id: cfg.guaranteed.weapon }, sl.x, sl.y); toast('The Rot Mother falls. A super weapon!', 'good big'); lumen('The Rot Mother is down. Take what she left. The Gate road is calmer now, and Captain Voss will want to hear about it.', 9000); }
        else { const l2 = G.rollKillDrop(sl.kind); if (l2) this.spawnDrop(l2, sl.x, sl.y); toast('The Rot Mother falls again. She will return in time.', 'good'); }
      } else if (!sl.minion) { const loot = G.rollKillDrop(sl.kind); if (loot) this.spawnDrop(loot, sl.x, sl.y); }
      G.checkDeeds();
    }
  }

  // ---------- magic ----------
  // Weapon hotkey: strike the nearest slime in reach.
  // Act button on a slime: swing at the target, or every slime in reach for a greatsword.
  swing2(sl) { const w = G.equippedWeapon(); if (w.hitAll) { this.cooldown = 0; return this.swing(); } this.attack(sl); }
  swing() {
    if (this.cooldown > 0) return;
    if (this.flying) return this.dragonFire();
    const S = G.S, w = G.equippedWeapon();
    const inReach = this.slimes.map(sl => ({ sl, d: Math.hypot(sl.x - S.pos.x, sl.y - S.pos.y) })).filter(o => o.sl.hp > 0 && o.d <= w.reach).sort((a, b) => (w.ranged ? drakePriority(a.sl)-drakePriority(b.sl) : 0) || a.d - b.d);
    this.cooldown = w.cooldown;
    if (!inReach.length) { this.float(S.pos.x, S.pos.y - 40, w.ranged ? 'no target' : 'swish', '#ddd'); return; }
    if (w.hitAll) inReach.forEach(o => this.attack(o.sl)); else this.attack(inReach[0].sl);
  }
  toggleDragon() {   // v0.40.9.5: climb onto Borook, or land
    const S = G.S;
    if (this.flying) {
      let spot = null; const T0 = Math.floor(S.pos.x / T), T1 = Math.floor(S.pos.y / T);
      for (let r = 0; r <= 8 && !spot; r++) for (let dy = -r; dy <= r && !spot; dy++) for (let dx = -r; dx <= r && !spot; dx++) { if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue; const x = (T0 + dx) * T + 16, y = (T1 + dy) * T + 16; if (this.free(x, y, 8, 6) && !this.isDeadSpot(x, y)) spot = [x, y]; }
      if (!spot) return toast('No place to land here. Fly to a beach, a dock or a clearing.', '');
      S.pos.x = spot[0]; S.pos.y = spot[1]; G.setDragonRiding(false); this.trail.length = 0; this.refollow?.(); this.cameras.main.flash(200, 200, 230, 255); toast('You land. Borook shakes out his wings.', 'good'); return;
    }
    const why = G.rideWhy(); if (why) return toast(why, '');
    G.setDragonRiding(true); this.cameras.main.flash(260, 255, 230, 160);
    toast('Hold on! Move to fly. Press attack to breathe fire. Act lands you.', 'gold big');
  }
  isDeadSpot(x, y) { const ch = G.D.world.rows[Math.floor(y / T)]?.[Math.floor(x / T)]; return ch === '~' || ch === 'H'; }
  dragonFire() {   // v0.40.9.5: you steer, Borook breathes. A red bolt flies the way you are heading (it leans toward a foe close to that line).
    const S = G.S; this.cooldown = 430;
    let dx = this.aimX || 0, dy = this.aimY || 0; const m = Math.hypot(dx, dy); if (m < 0.1) { dx = this.player.flipX ? -1 : 1; dy = 0; } else { dx /= m; dy /= m; }
    let best = null, bd = 9999;
    for (const sl of this.slimes) { if (sl.hp <= 0) continue; const rx = sl.x - S.pos.x, ry = sl.y - S.pos.y, d = Math.hypot(rx, ry); if (d > 380 || d < 20) continue; const cos = (rx * dx + ry * dy) / d; if (cos > 0.86 && d < bd) { bd = d; best = sl; } }
    if (best) { const rx = best.x - S.pos.x, ry = best.y - 14 - S.pos.y, d = Math.hypot(rx, ry); dx = rx / d; dy = ry / d; }
    const x0 = S.pos.x + dx * 46, y0 = S.pos.y - 14 + dy * 22, s = this.add.image(x0, y0, 'dragon_bolt').setDepth(S.pos.y + 20).setRotation(Math.atan2(dy, dx));
    (this.bolts ||= []).push({ s, x: x0, y: y0, vx: dx * 560, vy: dy * 560, life: 0.65, dmg: Math.max(3, G.followerDamage('bryn').dmg + 1) });
    this.tweens.add({ targets: G.partyIds().includes('bryn') ? this.npcs.find(n => n.id === 'bryn')?.s : null, scaleX: 0.48, scaleY: 0.42, duration: 70, yoyo: true });
  }
  updateBolts(dt) {
    if (!this.bolts?.length) return;
    for (const b of [...this.bolts]) {
      b.x += b.vx * dt; b.y += b.vy * dt; b.life -= dt; b.s.setPosition(b.x, b.y);
      let hit = null; for (const sl of this.slimes) { if (sl.hp > 0 && Math.hypot(sl.x - b.x, (sl.y - 12) - b.y) < (sl.cfg?.dboss ? 46 : 22)) { hit = sl; break; } }
      if (hit) { hit.by = 'dragon'; this.hitSrc = 'ranged'; this.hitEl = ['fire']; this.hurtSlime(hit, b.dmg, b.vx * 0.03, b.vy * 0.03, 'ranged', ['fire']); this.float(hit.x, hit.y - 40, 'fire!', '#ff9a4a'); this.cameras.main.shake(60, 0.002); }
      if (hit || b.life <= 0) { b.s.destroy(); this.bolts.splice(this.bolts.indexOf(b), 1); }
    }
  }
  castSlot(i) {   // v0.12.8: the quick spell buttons and keys 1 to 4
    const id = G.S.magic.slots[i]; if (!id || !G.S.magic.known.includes(id)) return;
    const r = this.castSpell(id); if (!r.ok) toast(r.lines[0]); refreshMana();
  }
  castFirst() {
    const id = G.S.magic.known.includes(G.S.magic.active) ? G.S.magic.active : G.S.magic.known[0];
    if (!id) { toast('You have not learned a spell yet. Open Terminal.'); return; }
    const r = this.castSpell(id);
    if (!r.ok) toast(r.lines[0]);
  }
  castSpell(id) { this.hitSrc = 'magic'; const el = G.spell(id)?.element; this.hitEl = el ? [el] : null; try { return this.castSpellInner(id); } finally { this.hitSrc = 'other'; this.hitEl = null; } }
  castSpellInner(id) {
    const r = tryCast(id);
    if (!r.ok) return r;
    const S = G.S, sp = r.spell;
    const refund = () => { S.mana = Math.min(G.D.magic.mana.max, S.mana + G.manaCost(sp)); S.magic.cooldownUntil[id] = 0; refreshMana(); };
    const nearest = range => { let best = null, bd = range; for (const m of this.slimes) { if (m.hp <= 0 || m.cfg.neutral && !m.provoked || time0(m)) continue; const d = Math.hypot(m.x - S.pos.x, m.y - S.pos.y); if (d <= range && (best === null || drakePriority(m)<drakePriority(best) || (drakePriority(m)===drakePriority(best) && d<bd))) { bd = d; best = m; } } return best; };
    const time0 = m => (m.turnedUntil || 0) > this.time.now;   // v0.20.2: a foe fighting for you is not a target
    if (sp.tether || sp.hollow || sp.covenant) {   // v0.20.2: Black Magic of the BlackBeast Order
      const cfg = sp.tether || sp.hollow || sp.covenant, t = nearest(cfg.range);
      if (!t) { refund(); return { ok: false, lines: ['No foe in range.'] }; }
      const ring = this.add.circle(t.x, t.y - 8, 8, 0x6a4a8a, 0.4).setStrokeStyle(3, 0xb28cff).setDepth(7000); this.tweens.add({ targets: ring, radius: 36, alpha: 0, duration: 520, onComplete: () => ring.destroy() });
      const dark = 0xb28cff, now = this.time.now;
      if (sp.tether) {
        if (t.cfg.dboss) { refund(); return { ok: false, lines: ['The great ones slip the tether.'] }; }
        t.stunUntil = now + cfg.secs * 1000; this.float(t.x, t.y - 52, 'tethered', '#b28cff'); G.logEvent(`Cast ${sp.name}`); refreshMana();
        return { ...r, lines: [...r.lines, `The foe is rooted for ${cfg.secs} seconds.`] };
      }
      if (sp.hollow) {
        if (t.cfg.dboss || t.cfg.big || t.cfg.guaranteed) { refund(); return { ok: false, lines: ['Great beasts ignore Hollow Command.'] }; }
        t.turnedUntil = now + cfg.secs * 1000; t.s.setTint(dark); this.float(t.x, t.y - 52, 'hollowed', '#b28cff'); G.logEvent(`Cast ${sp.name}`); refreshMana();
        return { ...r, lines: [...r.lines, `The foe fights for you for ${cfg.secs} seconds.`] };
      }
      if(t.sovereignOwner){refund();return {ok:false,lines:['Conjured creatures cannot be bound.']};}
      const why = G.covenantWhy(t.cfg); if (why) { refund(); return { ok: false, lines: [why] }; }
      t.covenant = now + cfg.secs * 1000; t.s.setTint(dark); this.float(t.x, t.y - 52, 'marked', '#b28cff'); G.logEvent(`Cast ${sp.name}`); refreshMana();
      return { ...r, lines: [...r.lines, `The mark holds for ${cfg.secs} seconds. If the foe falls, it is bound to you.`] };
    }
    if (sp.shot) {   // Ice Shot: a shard flies at the nearest foe; it hurts and may freeze
      const t = nearest(sp.shot.range); if (!t) { refund(); return { ok: false, lines: ['No foe in range.'] }; }
      const c = this.add.circle(S.pos.x, S.pos.y - 14, 5, 0xbfe9ff).setStrokeStyle(2, 0xffffff).setDepth(7000);
      this.tweens.add({ targets: c, x: t.x, y: t.y - 10, duration: 160, onComplete: () => c.destroy() });
      t.by = null; this.hurtSlime(t, sp.shot.damage);
      let froze = false; if (t.hp > 0 && !t.cfg.dboss && Math.random() < sp.shot.freeze.chance) { t.stunUntil = this.time.now + sp.shot.freeze.secs * 1000; this.float(t.x, t.y - 52, 'frozen', '#bfe9ff'); froze = true; }
      G.logEvent(`Cast ${sp.name}`); refreshMana();
      return { ...r, lines: [...r.lines, froze ? 'The shard hits and freezes the foe.' : 'The shard hits.'] };
    }
    if (sp.zap) {    // Thunder Clap: a bolt zaps one foe over time, and the crack spooks common foes nearby
      const t = nearest(sp.zap.range); if (!t) { refund(); return { ok: false, lines: ['No foe in range.'] }; }
      const bolt = this.add.rectangle(t.x, t.y - 60, 6, 120, 0xffe46a).setDepth(7000); this.tweens.add({ targets: bolt, alpha: 0, duration: 260, onComplete: () => bolt.destroy() });
      this.cameras.main.flash(140, 255, 240, 150);
      t.by = null; t.shock = { n: sp.zap.ticks, dmg: sp.zap.damage, every: sp.zap.every * 1000, next: this.time.now + 300 };
      let spooked = 0; for (const m of this.slimes) if (m !== t && m.cfg.tier === 'common' && Math.hypot(m.x - t.x, m.y - t.y) <= sp.zap.spook.radius) { m.spookUntil = this.time.now + sp.zap.spook.secs * 1000; this.float(m.x, m.y - 40, 'spooked', '#fff0a0'); spooked++; }
      G.logEvent(`Cast ${sp.name}`); refreshMana();
      return { ...r, lines: [...r.lines, `Zapping for ${sp.zap.ticks} hits.`, spooked ? `Common foes spooked: ${spooked}` : 'No common foes nearby to spook.'] };
    }
    if (sp.steel) {  // Steel Claw: timed buff on any weapon you wield
      this.steelUntil = this.time.now + sp.steel.seconds * 1000;
      const ring = this.add.circle(S.pos.x, S.pos.y - 8, 10, 0xd6dde6, 0.35).setStrokeStyle(3, 0xffffff).setDepth(7000); this.tweens.add({ targets: ring, radius: 44, alpha: 0, duration: 520, onComplete: () => ring.destroy() });
      this.float(S.pos.x, S.pos.y - 48, 'steel claws', '#d6dde6'); G.logEvent(`Cast ${sp.name}`); refreshMana();
      return { ...r, lines: [...r.lines, `Your blows pierce harder for ${sp.steel.seconds} seconds, much harder against super foes.`] };
    }
    if (sp.barrier) {  // Water Barrier: a ring that mends you and splashes foes, for a while
      if (this.barrier?.ring) this.barrier.ring.destroy();
      const ring = this.add.circle(S.pos.x, S.pos.y - 8, sp.barrier.radius, 0x5fc8e8, 0.16).setStrokeStyle(3, 0x9fe8ff).setDepth(7000);
      this.barrier = { until: this.time.now + sp.barrier.seconds * 1000, next: this.time.now + sp.barrier.every * 1000, cfg: sp.barrier, ring };
      G.logEvent(`Cast ${sp.name}`); refreshMana();
      return { ...r, lines: [...r.lines, `A ring of water guards you for ${sp.barrier.seconds} seconds.`] };
    }
    if (sp.grow) {   // White Magic (Jon's thumb drive): water every bed and grow it a day closer
      const n = G.waterAll(); const glow = this.add.circle(S.pos.x, S.pos.y - 8, 10, 0x9fe6a0, 0.35).setStrokeStyle(3, 0xe8ffe0).setDepth(7000);
      this.tweens.add({ targets: glow, radius: 60, alpha: 0, duration: 700, onComplete: () => glow.destroy() });
      G.logEvent(`Cast ${sp.name}` + (n ? ` (watered ${n})` : '')); refreshMana();
      return { ...r, lines: [...r.lines, n ? `Beds watered and grown a day closer: ${n}` : 'No bed needs water right now. Plant something first.'] };
    }
    if (sp.heal) {   // White Magic: a cool wave that closes wounds
      const before = S.hp; S.hp = Math.min(S.maxHp, S.hp + sp.heal);
      const wave = this.add.circle(S.pos.x, S.pos.y - 8, 10, 0xbfe6ff, 0.35).setStrokeStyle(3, 0xffffff).setDepth(7000);
      this.tweens.add({ targets: wave, radius: 46, alpha: 0, duration: 520, onComplete: () => wave.destroy() });
      this.float(S.pos.x, S.pos.y - 44, `+${S.hp - before}`, '#9fe0ff');
      G.logEvent(`Cast ${sp.name}`); refreshHud(); refreshMana();
      return { ...r, lines: [...r.lines, `Health restored: ${S.hp - before}`] };
    }
    if (sp.calm) {    // White Magic: a low note that settles most aggressive monsters for two game hours
      let n = 0; const until = G.nowMin() + sp.calm.minutes;
      for (const sl of this.slimes) if (!sl.cfg.resistsCalm && !sl.cfg.neutral && Math.hypot(sl.x - S.pos.x, sl.y - S.pos.y) <= sp.calm.radius) { sl.calmUntil = until; sl.s.setTint(0xbfe6ff); this.float(sl.x, sl.y - 36, 'calm', '#bfe6ff'); n++; }
      const wave = this.add.circle(S.pos.x, S.pos.y - 8, 10, 0xbfe6ff, 0.25).setStrokeStyle(3, 0xe8f6ff).setDepth(7000);
      this.tweens.add({ targets: wave, radius: sp.calm.radius, alpha: 0, duration: 800, onComplete: () => wave.destroy() });
      G.logEvent(`Cast ${sp.name}` + (n ? ` (calmed ${n})` : '')); refreshMana();
      const kr = this.slimes.some(sl => sl.cfg.resistsCalm && Math.hypot(sl.x - S.pos.x, sl.y - S.pos.y) <= sp.calm.radius);
      return { ...r, lines: [...r.lines, n ? `Monsters calmed for two hours: ${n}` : 'Nothing close enough to calm.', ...(kr ? ['The Kraken does not listen.'] : [])] };
    }
    if (sp.brace) {   // Earth Magic: the ground leans in and takes the blow
      this.braceUntil = this.time.now + sp.brace.seconds * 1000; this.braceReduce = sp.brace.reduce;
      const ring = this.add.circle(S.pos.x, S.pos.y + 6, 10, 0x9a8a6a, 0.4).setStrokeStyle(3, 0xc8b88a).setDepth(7000);
      this.tweens.add({ targets: ring, radius: 40, alpha: 0, duration: 520, onComplete: () => ring.destroy() });
      this.float(S.pos.x, S.pos.y - 44, 'braced', '#d6c79a');
      G.logEvent(`Cast ${sp.name}`); refreshMana();
      return { ...r, lines: [...r.lines, `Blows land ${Math.round(sp.brace.reduce * 100)}% softer for ${sp.brace.seconds} seconds.`] };
    }
    // Flamewheel: a ring of flame that burns every enemy near you (and burns you out of a web)
    if (this.time.now < this.webUntil) { this.webUntil = 0; this.float(S.pos.x, S.pos.y - 50, 'burned free', '#ffb060'); }
    const ring = this.add.circle(S.pos.x, S.pos.y - 8, 12, 0xff8a30, 0.35).setStrokeStyle(4, 0xffd36a).setDepth(7000);
    this.tweens.add({ targets: ring, radius: sp.radius, alpha: 0, duration: 420, onComplete: () => ring.destroy() });
    let hit = 0;
    for (const sl of [...this.slimes]) if (Math.hypot(sl.x - S.pos.x, sl.y - S.pos.y) <= sp.radius) { sl.by = null; this.hurtSlime(sl, sp.damage); hit++; if (sp.stunSecs && sl.hp > 0 && !sl.cfg.dboss) { sl.stunUntil = this.time.now + sp.stunSecs * 1000; this.float(sl.x, sl.y - 50, 'stunned', '#ffd36a'); } }
    G.logEvent(`Cast ${sp.name}` + (hit ? ` (hit ${hit})` : ''));
    refreshMana();
    return { ...r, lines: [...r.lines, hit ? `Enemies hit: ${hit}` : 'No enemies in range.'] };
  }

  // ---------- the Gloomwild (v0.11): skills of the jungle mobs, spore air, barrier and mark shrines ----------
  // Telegraphed skills: every one shows a warning first ('!', a ring, a flash) and none of them kill outright.
  mobSkills(sl, cfg, d, time) {
    const S = G.S;
    if (cfg.ambush) {                                                                                   // the Vine Lurker wakes when you step close, and sleeps again when you leave
      if (sl.hidden && d < cfg.ambush.trigger) { sl.hidden = false; sl.s.setAlpha(1); this.float(sl.x, sl.y - 50, 'AMBUSH!', '#ffd36a'); if (!S.tips.lurkerWarn) { S.tips.lurkerWarn = 1; lumen('Some of that green is alive. A Vine Lurker sits still until you walk close, then lunges and roots you. Tug free with the action button.', 7000); } }
      else if (!sl.hidden && d > cfg.ambush.hideBeyond) { sl.hidden = true; sl.s.setAlpha(0.5); }
      if (sl.hidden) return;
    }
    if (cfg.root && d < 36 && time > (sl.rootAt || 0) && time >= this.webUntil) { sl.rootAt = time + cfg.root.cd; this.webUntil = time + cfg.root.secs * 1000; this.float(S.pos.x, S.pos.y - 52, 'rooted! tug free', '#9fe86a'); }
    const cerberusCharge=G.intelligenceOn()&&sl.kind==='cerberus'&&(sl.windUntil||time<(sl.lungeUntil||0)||(cfg.lunge&&d>30&&d<cfg.lunge.range&&time>(sl.lungeAt||0)));
    if (cfg.spit && !cerberusCharge && d < cfg.spit.range && time > (sl.spitAt || 0) && (this.globs ||= []).length < 6) {  // a slow glob you can step out of; at most six fly at once
      sl.spitAt = time + cfg.spit.every; const a = Math.atan2(S.pos.y - 14 - sl.y, S.pos.x - sl.x);
      const g = this.add.circle(sl.x, sl.y - 22, 5, 0x9be04a).setStrokeStyle(2, 0x3a5a1a).setDepth(7000);
      this.globs.push({ g, vx: Math.cos(a) * cfg.spit.speed, vy: Math.sin(a) * cfg.spit.speed, until: time + cfg.spit.ttl, cfg, sl });
      this.float(sl.x, sl.y - 50, 'spit!', '#c9f08a');
    }
    if (cfg.lunge && d < cfg.lunge.range && d > 30 && time > (sl.lungeAt || 0) && time >= (sl.lungeUntil || 0) && !sl.windUntil) {
      sl.windUntil = time + cfg.lunge.windup; sl.lungeAt = time + cfg.lunge.windup + cfg.lunge.cd; sl.lx = (S.pos.x - sl.x) / d; sl.ly = (S.pos.y - sl.y) / d;
      this.float(sl.x, sl.y - (cfg.big ? 74 : 44), '!', '#ffd36a');
    }
    if (cfg.howl && d < cfg.howl.radius && time > (sl.howlAt || 0)) {
      sl.howlAt = time + cfg.howl.every; this.howlUntil = time + cfg.howl.secs * 1000;
      this.float(sl.x, sl.y - 80, 'AWOOOO', '#cfe0ff'); this.cameras.main.shake(180, 0.003);
      const ring = this.add.circle(sl.x, sl.y - 10, 12, 0xcfe0ff, 0.18).setStrokeStyle(3, 0xcfe0ff).setDepth(7000); this.tweens.add({ targets: ring, radius: cfg.howl.radius, alpha: 0, duration: 900, onComplete: () => ring.destroy() });
      this.float(S.pos.x, S.pos.y - 52, 'howled: weaker and slower', '#cfe0ff');
      if (!S.tips.howlWarn) { S.tips.howlWarn = 1; lumen('A dire wolf howls and shakes your nerve: you hit softer and move slower for a few seconds. Fight on, it wears off.', 7000); }
    }
    if (cfg.web && d < cfg.web.range && d > 50 && time > (sl.webAt || 0) && time >= this.webUntil) {
      sl.webAt = time + cfg.web.every; this.float(sl.x, sl.y - 80, 'web!', '#e8e8f4');
      const tx = S.pos.x, ty = S.pos.y, w = this.add.image(sl.x, sl.y - 20, 'web').setScale(0.5).setDepth(7000);
      this.tweens.add({ targets: w, x: tx, y: ty - 14, scale: 1, duration: 420, onComplete: () => {
        w.destroy();
        if (sl.hp > 0 && Math.hypot(G.S.pos.x - tx, G.S.pos.y - ty) < 46) {          // keep moving and it misses
          this.webUntil = this.time.now + cfg.web.secs * 1000; this.float(G.S.pos.x, G.S.pos.y - 52, 'stuck in a web! fire frees you', '#e8e8f4');
          if (!G.S.tips.webWarn) { G.S.tips.webWarn = 1; lumen('Webbed! Burn it free: cast Flamewheel or hit with a burning weapon. Or just tug at it with the action button.', 7000); }
        }
      } });
    }
    if (cfg.burst && d < cfg.burst.radius + 160 && time > (sl.burstAt || 0)) {                         // a spore burst: a green ring warns first, then poisons whoever stays inside
      sl.burstAt = time + cfg.burst.every; this.float(sl.x, sl.y - 100, 'SPORE BURST', '#c9f08a');
      const ring = this.add.circle(sl.x, sl.y - 4, cfg.burst.radius, 0x9be04a, 0.16).setStrokeStyle(3, 0x9be04a).setDepth(7000);
      this.time.delayedCall(cfg.burst.warn, () => {
        ring.destroy(); if (sl.hp <= 0) return; this.cameras.main.shake(160, 0.004);
        if (Math.hypot(G.S.pos.x - sl.x, G.S.pos.y - sl.y) <= cfg.burst.radius) this.hitPlayer(sl, { ...cfg, damage: 3, poison: cfg.burst.poison, lunge: null });
      });
    }
    if (cfg.summon && d < 420 && time > (sl.summonAt || 0)) {                                         // she calls spore slimes, never more than a few at once
      sl.summonAt = time + cfg.summon.every; const kids = this.slimes.filter(m => m.summoner === sl && m.hp > 0).length;
      for (let k = kids; k < cfg.summon.max && k < kids + 2; k++) {
        const kc = G.enemyDef(cfg.summon.kind), a = Math.random() * 6.28, kx = sl.x + Math.cos(a) * 60, ky = sl.y + Math.sin(a) * 40; if (!this.free(kx, ky, 10, 8)) continue;
        const km = this.mobSprite(cfg.summon.kind, kx, ky, kc.sprite, 0.9), ks = km.s;
        this.slimes.push({ kind: cfg.summon.kind, cfg: kc, sp: { ...sl.sp, near: 0, max: 99, roam: 8, hours: null }, x: kx, y: ky, s: ks, v6: km.v6, face: km.face, hp: kc.hp, hitAt: 0, dir: 0, turn: 0, stunUntil: 0, tint: 0, base: km.v6 ? km.base : 1, summoner: sl, packSide: 1 });
      }
      this.float(sl.x, sl.y - 100, 'the Rot answers', '#c9f08a');
    }
    if (cfg.stomp && d < cfg.stomp.radius + 70 && time > (sl.stompAt || 0)) {
      sl.stompAt = time + cfg.stomp.every; this.float(sl.x, sl.y - 84, 'STOMP!', '#ff9a7a');
      const ring = this.add.circle(sl.x, sl.y - 4, cfg.stomp.radius, 0xff6a4a, 0.14).setStrokeStyle(3, 0xff6a4a).setDepth(7000);
      this.time.delayedCall(cfg.stomp.warn, () => {
        ring.destroy(); if (sl.hp <= 0) return;
        this.cameras.main.shake(200, 0.006);
        if (Math.hypot(G.S.pos.x - sl.x, G.S.pos.y - sl.y) <= cfg.stomp.radius) this.hitPlayer(sl, { ...cfg, damage: cfg.stomp.damage });
      });
    }
  }
  // Poison, spore air and camps, once a second.
  // v0.45.1: sailing hazards from the sea zone you are in. Runs once a second while sailing. Never takes you below 1 health.
  seaHazards() {
    const S = G.S, tx = Math.floor(S.pos.x / T), ty = Math.floor(S.pos.y / T), z = G.seaZoneAt(tx, ty), hs = z?.hazards || [], now = this.time.now, hour = G.hourNow(); let slow = 1, fog = false;
    this.hzNext ||= {};
    for (const h of hs) {
      if (!G.hazardLive(h, hour)) continue;
      if (h.kind === 'current') { const nx = S.pos.x + h.dx * h.px, ny = S.pos.y + h.dy * h.px, ix = Math.floor(nx / T), iy = Math.floor(ny / T); if (this.water[(iy + this.oy) * this.cols + ix] && this.freeWater(nx, ny)) { S.pos.x = nx; S.pos.y = ny; } if (!S.tips['hz_' + z.id + 'c']) { S.tips['hz_' + z.id + 'c'] = 1; lumen(h.text, 7000); } }
      else if (h.kind === 'fog') { slow *= h.slow; fog = true; if (!S.tips['hz_' + z.id + 'f']) { S.tips['hz_' + z.id + 'f'] = 1; lumen(h.text, 7000); } }
      else if (h.kind === 'squall' || h.kind === 'scrape') {
        const key = z.id + h.kind; if (!this.hzNext[key]) { this.hzNext[key] = now + G.seaHazardGap(h); continue; }
        if (now < this.hzNext[key]) continue; this.hzNext[key] = now + G.seaHazardGap(h);
        const b = G.activeBoat(), dmg = G.seaHazardDamage(h.dmg, b.reduce || 0, G.gearStat('waterResist')); S.hp = Math.max(1, S.hp - dmg);
        this.float(S.pos.x, S.pos.y - 40, '-' + dmg, '#ff9d8f'); this.cameras.main.shake(h.kind === 'squall' ? 320 : 140, h.kind === 'squall' ? 0.006 : 0.003); toast(h.text, 'bad'); refreshHud();
        if (h.slow) this.hzSlowUntil = now + (h.slowMs || 6000), this.hzSlowMult = h.slow;
      }
    }
    if (now < (this.hzSlowUntil || 0)) slow *= this.hzSlowMult || 1;
    this.hazSlow = slow;
    if (!this.fogRect) this.fogRect = this.add.rectangle(0, 0, 4000, 4000, 0xdfe8ee, 0).setOrigin(0).setScrollFactor(0).setDepth(8800);
    this.tweens.add({ targets: this.fogRect, fillAlpha: fog ? 0.22 : 0, duration: 1200 });
  }
  hazards() {
    const S = G.S, tx = Math.floor(S.pos.x / T), ty = Math.floor(S.pos.y / T);
    if (this.sailing) this.seaHazards(); else if (this.hazSlow !== 1) { this.hazSlow = 1; if (this.fogRect) this.tweens.add({ targets: this.fogRect, fillAlpha: 0, duration: 600 }); }
    if (!this.sailing && G.inReach(tx, ty)) {   // v0.24 the Barren Reach: by day the heat drains your water, and a dry canteen burns
      if (!S.tips.reachWarn) { S.tips.reachWarn = 1; lumen('The Barren Reach. The sun drains your water by day, and a dry canteen burns. A Waterskin holds more, and the great oasis refills it. Bottled spring water or a spring canteen in your bag keeps the heat from hurting you. Nights are cool.', 9000); }
      const r = G.reachTick(1);
      if (r) {
        if (r.crossed !== null) { const msg = r.crossed === 0 ? (r.warded ? 'Out of water, but your spring water keeps the heat off.' : 'Out of water! The heat burns.') : r.crossed === 20 ? 'Water is low. Find the oasis.' : 'Half your water is gone.'; toast(msg, r.crossed === 0 ? '' : 'good'); }
        if (r.hurt) { this.float(S.pos.x, S.pos.y - 52, 'heat -1', '#ffb36a'); refreshHud(); }
      }
    }
    if (!this.sailing && this.spore[(ty + this.oy) * this.cols + tx]) {
      if (!S.tips.sporeWarn) { S.tips.sporeWarn = 1; lumen('That green haze is spore air. It poisons you slowly unless you wear a Filter Mask. Roads and camps are clear. Masks are sold at the Cairn forge.', 9000); }
      if (!G.hasFilter() && ++this.sporeAcc >= 3) { this.sporeAcc = 0; G.addPoison(2); this.float(S.pos.x, S.pos.y - 52, 'spore air', '#9fe86a'); }
    }
    if (S.status.poison > 0 && G.townOfTile(tx, ty)) { G.curePoison(); toast('The fire and clean air clear your poison.', 'good'); }
    if (S.status.poison > 0 && ++this.poisonAcc >= 2) { this.poisonAcc = 0; const d = G.poisonTick(); this.float(S.pos.x, S.pos.y - 44, d ? '-1' : 'resisted', '#8fe05a'); refreshHud(); }
  }
  // v0.25.3.2: a walkable route to the tracked target. Bounded flood, run only when the target changes or you have moved a good way; never in the frame loop.
  updateCompassRoute() {
    const S = G.S, nav = compassTracked(); if (!nav || !G.compassOn()) { setCompassRoute(null); this.routeFor = null; return; }
    const t = G.compassTarget(); if (!t) return;
    const tx = Math.floor(S.pos.x / T), ty = Math.floor(S.pos.y / T), key = t.x + ',' + t.y;
    if (this.routeFor && this.routeFor.key === key && Math.hypot(tx - this.routeFor.x, ty - this.routeFor.y) < 6 && this.routeFor.sail === !!this.sailing && this.routeFor.gates === this.gateSig()) return;
    this.routeFor = { key, x: tx, y: ty, sail: !!this.sailing, gates: this.gateSig() };
    const closed = (G.D.world.gates || []).filter(g => !S.flags[g.flag]), sailing = !!this.sailing, oy = this.oy;
    const open = (x, y) => { if (x < 0 || y < -oy || x >= this.cols || y >= this.rows - oy) return false; const i = (y + oy) * this.cols + x; if (!sailing && this.cgTiles && this.cgTiles.has(i)) return true; if (sailing ? !this.water[i] : (this.solid[i] || this.water[i])) return false; for (const g of closed) if (x >= g.rect[0] && x <= g.rect[2] && y >= g.rect[1] && y <= g.rect[3]) return false; return true; };
    const route = G.findRoute(open, { x: tx, y: ty }, t, { minY: -oy, maxY: this.rows - oy, maxX: this.cols });
    if (!route.ok && closed.some(g => Math.hypot(((g.rect[0] + g.rect[2]) / 2) - tx, ((g.rect[1] + g.rect[3]) / 2) - ty) < 120)) route.reason = 'A closed gate may block the way.';
    setCompassRoute({ key, route });
  }
  gateSig() { const S = G.S; return (G.D.world.gates || []).map(g => (S.flags[g.flag] ? 1 : 0)).join(''); }
  checkGate() {                                                           // v0.12: a closed gate turns you back until its flag is set
    const S = G.S, tx = Math.floor(S.pos.x / T), ty = Math.floor(S.pos.y / T);
    const gt = (G.D.world.gates || []).find(g => !S.flags[g.flag] && tx >= g.rect[0] && tx <= g.rect[2] && ty >= g.rect[1] && ty <= g.rect[3]);
    if (!gt) return;
    if (gt.needSpells && G.lairReady() && G.openLair()) { toast('The lair gate opens. The spells of two kingdoms answer it.', 'good big'); return; }   // v0.37.1
    S.pos.x = gt.back[0] * T + 16; S.pos.y = gt.back[1] * T + 16; this.trail.length = 0;       // v0.31.1: always turn you back, so a fast second run cannot slip through the gate
    if (this.time.now >= (this.gateAt || 0)) { this.gateAt = this.time.now + 1500; toast(gt.msg, 'bad big'); }   // the cooldown only limits the message
  }
  checkToll() {                                                           // the river toll: pay, or the boat is turned back north
    const S = G.S, t = G.tollAt(Math.floor(S.pos.x / T), Math.floor(S.pos.y / T)); if (!t || this.time.now < (this.tollAt || 0)) return;
    this.tollAt = this.time.now + 1500;
    const r = G.payToll(t);
    if (r.ok) { if (r.paid) { toast(r.msg, 'gold big'); refreshHud(); } return; }
    S.pos.y = (t.rect[1] - 3) * T + 16; this.trail.length = 0; toast(r.msg + ' The keeper turns you back.', 'bad big');
  }
  bossBar(time) {                                                         // a simple health bar for the Rot Mother while you are near her
    const S = G.S, b = this.slimes.find(m => (m.cfg.boss || m.cfg.dboss) && !m.cfg.dboss?.mirage && m.hp > 0 && (m.cfg.dboss?.drake || Math.hypot(m.x - S.pos.x, m.y - S.pos.y) < 520));
    if (!b) { if (this.bossG) { this.bossG.setVisible(false); this.bossT.setVisible(false); } return; }
    if (!this.bossG) { this.bossG = this.add.graphics().setDepth(9000); this.bossT = this.add.text(0, 0, '', { fontFamily: 'Inter, sans-serif', fontSize: '13px', fontStyle: '700', color: '#f4efe0' }).setDepth(9001).setOrigin(0.5, 0); }
    // drawn in world units at the top of the view, so it stays put and stays sharp at any zoom or pixel ratio
    const cam = this.cameras.main, v = cam.worldView, z = this.baseZoom || 1, w = Math.min(320, v.width * z - 40) / z, x = v.x + (v.width - w) / 2, y = v.y + 84 / z;
    this.bossG.setVisible(true).clear().fillStyle(0x0d1310, 0.8).fillRoundedRect(x - 3 / z, y - 3 / z, w + 6 / z, 16 / z, 6 / z).fillStyle(0x8fb04a, 1).fillRoundedRect(x, y, w * Math.max(0, b.hp / b.cfg.hp), 10 / z, 4 / z);
    this.bossT.setVisible(true).setText(b.cfg.dboss?.drake ? [b.cfg.name, Math.ceil(b.hp)+' / '+b.cfg.hp+' HP · '+drakePhaseLabel(b.cfg.dboss,b.bst,time)] : b.cfg.name).setScale(1 / z).setResolution(cam.zoom).setPosition(v.x + v.width / 2, y + 14 / z);
  }
  updateGlobs(dt, time) {
    const gl = this.globs; if (!gl || !gl.length) return; const S = G.S;
    for (let i = gl.length - 1; i >= 0; i--) {
      const o = gl[i]; o.g.x += o.vx * dt; o.g.y += o.vy * dt;
      if (Math.hypot(o.g.x - S.pos.x, o.g.y - (S.pos.y - 14)) < 14) {
        this.hitPlayer(o.sl, { ...o.cfg, damage: o.cfg.spit.damage, poison: o.cfg.spit.poison, lunge: null }); o.g.destroy(); gl.splice(i, 1); continue;
      }
      if (time > o.until || !this.free(o.g.x, o.g.y, 2, 2)) { o.g.destroy(); gl.splice(i, 1); }
    }
  }
  updateBarrier(time) {
    const b = this.barrier; if (!b) return;
    if (time >= b.until) { b.ring.destroy(); this.barrier = null; return; }
    if (time >= b.next) {
      b.next = time + b.cfg.every * 1000; const S = G.S;
      if (S.hp < S.maxHp) { S.hp = Math.min(S.maxHp, S.hp + b.cfg.heal); this.float(S.pos.x, S.pos.y - 44, '+' + b.cfg.heal, '#9fe0ff'); refreshHud(); }
      for (const m of [...this.slimes]) if (m.hp > 0 && Math.hypot(m.x - S.pos.x, m.y - S.pos.y) <= b.cfg.radius + 10) { m.by = null; this.float(m.x, m.y - 40, 'splash', '#9fe8ff'); this.hurtSlime(m, b.cfg.damage); }
    }
  }
  touchLamp(m) {                                                          // v0.37.0: relight a post on the sealed road
    const r = G.relightLamp(m.id);
    if (r === 'ok') { this.tweens.add({ targets: m.glow, scale: 2.2, duration: 700, yoyo: true }); dialog([[m.name, 'You open the Lamplit Folio beside the post. The margin lines up with the iron cap, the oil catches, and a small steady light comes on. Far up the road, something goes quiet.'], ['', 'The dark span across the road ahead has lifted. You can go on.']]); }
    else if (r === 'lit') dialog([[m.name, 'The lamp burns small and steady. The way ahead is open.']]);
    else dialog([[m.name, 'A cold iron post with a cap that does not quite fit. Whoever made it left a page for this. The Lamplit Folio would know how to light it.']]);
  }
  touchMark(m) {
    const sp = G.spell(m.spell), r = G.learnShrine(m.id);
    this.cameras.main.flash(300, 160, 200, 255); this.tweens.add({ targets: m.glow, alpha: 1, scale: 1.6, duration: 700, yoyo: true });
    if (r === 'ok') dialog([[m.name, `The mark on your hand warms and answers the stones. ${sp.name} is yours.`], ['', `${sp.blurb} Cast it with the flame button, or pick it with "use ${sp.id}" in your Terminal.`]]);
    else dialog([[m.name, `The stones hum, quiet and patient. You already carry ${sp.name}.`]]);
  }

  // ---------- land plots ----------
  drawPlots() {
    const S = G.S, defs = G.D.land?.plots || [];
    for (const o of this.plotObjs) o.destroy();
    this.plotObjs = []; this.plotDoors = [];
    const keep = (o) => { this.plotObjs.push(o); return o; };
    for (const def of defs) {
      if (def.needFlag && !S.flags[def.needFlag] && !S.land?.plots[def.id]) continue;   // v0.46.27: the Rune House does not appear until the guild is built
      const [x, y, w, h] = def.rect, own = S.land?.plots[def.id];
      keep(this.add.image(x * T + 16, (y + h) * T + 34, own ? 'sign_own' : def.marked === false ? 'sign_island' : 'sign').setOrigin(0.5, 1).setDepth((y + h) * T + 34));
      for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) this.solid[(j + this.oy) * this.cols + i] = own?.done || def.showBuilt ? 1 : 0;
      const g = keep(this.add.graphics().setDepth(y * T + 2));
      if (own?.done || def.showBuilt) {
        const bp = G.blueprint(own?.bp || def.prebuilt), b = { id: 'plot_' + def.id, x, y, w, h, roof: bp.roof, look: bp.look, door: [x + Math.floor(w / 2), y + h] };
        makeBuilding(this, b);
        keep(this.add.image(x * T - 4, y * T - 16, 'bld_' + b.id).setOrigin(0).setDepth((y + h) * T));
        this.plotDoors.push(own?.done ? { id: b.id, door: b.door, kind: 'plot', plot: def.id } : { id: b.id, door: b.door, kind: 'vacant', line: def.vacantLine });
        // v0.27.2: every upgrade you add stands next to the house (decor, never in the way)
        const slots = [[x + w, y + h - 1], [x - 1, y + h - 1], [x + w, y + h - 3], [x - 1, y + h - 3], [x + w, y + 1], [x - 1, y + 1], [x + w - 2, y + h], [x + 2, y + h], [x + w + 1, y + h - 2], [x - 2, y + h - 2], [x + w + 1, y + 1], [x - 2, y + 1]];
        (own?.up || []).forEach((uid, i) => { const sl = slots[i % slots.length]; if (this.textures.exists('upg_' + uid)) keep(this.add.image(sl[0] * T + 16, (sl[1] + 1) * T + 4, 'upg_' + uid).setOrigin(0.5, 1).setDepth((sl[1] + 1) * T + 4)); });
        continue;
      }
      const owned = !!own, col = owned ? 0xe8c15a : 0xcfd8e0;
      if (def.marked === false && !owned) continue;   // v0.22.4: island sites have a driftwood signpost and no white plot markings
      g.lineStyle(2, col, owned ? 0.9 : 0.45).strokeRect(x * T + 2, y * T + 2, w * T - 4, h * T - 4);
      for (const [px, py] of [[x, y], [x + w, y], [x, y + h], [x + w, y + h]]) g.fillStyle(col, owned ? 1 : 0.7).fillRect(px * T - 3, py * T - 6, 6, 12);
      if (own?.damaged || (def.damaged && !owned)) {   // collapsed hoist house: rubble and a broken beam
        g.fillStyle(0x6a665e, 1); [[0.3, 0.4, 24, 14], [1.4, 0.8, 30, 16], [2.1, 1.6, 22, 12]].forEach(([a, b, ww, hh]) => g.fillRect((x + a) * T, (y + b) * T, ww, hh));
        g.fillStyle(0x6a4a2c, 1).fillRect((x + 0.6) * T, (y + 1.9) * T, 70, 8);
      }
      if (own && own.stage >= 1) { g.fillStyle(0x8d8a80, 1).fillRect(x * T + 8, (y + h - 1) * T + 6, w * T - 16, T - 8); }
      if (own && own.stage >= 2) { g.fillStyle(0x8f6740, 1); for (let i = 0; i <= w; i++) g.fillRect((x + i) * T - 3 + (i === w ? -6 : i === 0 ? 8 : 0), (y + 0.4) * T, 6, (h - 0.6) * T); }
    }
  }

  // ---------- places ----------
  checkPlaces() {
    const S = G.S, tx = S.pos.x / T, ty = S.pos.y / T;
    for (const pl of G.D.world.places || []) {
      const [x0, y0, x1, y1] = pl.rect;
      if (tx >= x0 && tx <= x1 && ty >= y0 && ty <= y1 && G.discover(pl.id) && pl.id !== 'emberwell') toast(`Discovered: ${pl.name}`, 'gold big');
    }
    if (G.transporterCheck()) { toast('You received the USB-C Traveler Thumb Drive', 'gold big'); setTimeout(() => lumen('Look at that: a USB-C thumb drive, of all things, and it hums. It carries the Transporter: it takes you to any inn or bed you know, in any kingdom you have reached. Tap the plane button, or find it on your World Map.', 8000, true), 1800); refreshHud(); }   // v0.39.3
    for (const r of G.D.worldmap?.rumors || []) {   // v0.39.2.1: passing a rumored place sets a flag, Lumen speaks, and the compass can lead you to the quest that starts there
      if (S.flags[r.flag] || (r.needsFlag && !S.flags[r.needsFlag]) || (r.skipIfFlag && S.flags[r.skipIfFlag]) || (r.needsQuest && !S.quests[r.needsQuest]) || Math.hypot(tx - r.x, ty - r.y) > r.r) continue;
      S.flags[r.flag] = true; if (r.title) G.logEvent('Heard a rumor: ' + r.title);
      if (r.start && !S.quests[r.start] && G.quest(r.start)) { G.acceptQuest(G.quest(r.start)); toast('New quest: ' + G.quest(r.start).title, 'gold big'); refreshQuest(); }   // v0.39.8: some places start a quest by themselves (The Eighth Signal)
      G.questWaitCheck(); const ls = r.lines || [];
      ls.forEach((l, i) => setTimeout(() => lumen(l, 6000, true), i * 3200));
      if (r.quest && ls.length) setTimeout(() => offerLocate((S.quests[r.quest] ? 'quest:' : 'available:') + r.quest, r.title), ls.length * 3200 + 400);
    }
    if (this.sailing) {   // v0.28.4: the sea chip and the first-visit toast
      const z = G.seaZoneAt(Math.floor(tx), Math.floor(ty));
      setSeaChip(z, this.time.now < this.chillUntil ? 'chilled' : '');
      if (z && G.seaVisit(z.id)) { toast(`Sailing into ${z.name}`, 'gold big'); this.tip('sea_' + z.id, z.blurb); }
    } else setSeaChip(null);
    Maps.visit();
    const k1 = G.k1Watch(); if (k1) toast(k1);
    const hr = G.S.time.min / 60;
    Music.follow({ place: G.placeNow(), night: hr >= 20 || hr < 5, sea: !!this.sailing, deep: !!this.sailing && this.nearKraken, riding: !!(G.S.mounts?.riding && G.S.mounts.horse), themes: G.partyIds().map(id => G.D.music?.themes?.[id]).filter(Boolean) });
    const fresh = G.lampLearn(); for (const m of fresh) { toast(`Lumen learned: ${m.name}`, 'gold big'); lumen(m.learn, 7000); }
  }

  mapTalk(n) {   // v0.21.10: Ines explains regular and intelligent maps; Ines and Kaia add what they know
    const I = G.mapIntel(), S = G.S, L = a => a.map(l => { const i = l.indexOf(': '); return i > 0 ? [l.slice(0, i), l.slice(i + 2)] : [n.name, l]; });
    if (n.id === I.explainer && !S.maps.explained) {
      S.maps.explained = true;
      dialog(L(I.explain), () => choose(n.name, I.ask, [{ id: 'yes', label: I.yes }, { id: 'no', label: I.no }], id => {
        if (id === 'yes') { G.setPref('intelligentMaps', true); G.mapTell(n.id); toast('Intelligent maps are on', 'gold'); }
        dialog(L([id === 'yes' ? I.yesSay : I.noSay]));
      }));
      return true;
    }
    const line = G.mapTell(n.id); if (!line) return false;
    dialog(L([line]), () => toast(`${n.name.split(' ')[0]} updated your map`, 'gold')); return true;
  }

  // v0.46.36.9: a person who gives a run of cases (npc.questChain) moves on to the next case during play, not only after a reload. The scene keeps its own copy of each person, so the copy follows the data.
  syncChainOf(n) { G.syncQuestChains(); const d = G.D.npcs.npcs.find(x => x.id === n.id); if (d?.questChain && d.quest !== n.quest) n.quest = d.quest; }
  talk(n) {
    this.syncChainOf(n);
    const m = G.meet(n.id); this.time.delayedCall(2600, () => { const r = G.followerReact(n.id); if (r) subtitle(r.name, r.line, { kind: 'companion' }); });   // v0.40.9.3: a companion adds a thought
    if (m.first) toast(`MarkBook: you met ${n.name}`, 'gold');
    if (m.gain) this.float(n.s.x, n.s.y - 44, `+${m.gain} ♥`, '#ff9db4');
    const companions=G.regionalPetsOf(n.id);
    if(companions.length) return choose(n.name,'What would you like to talk about?',[
      {id:'normal',label:'Talk as usual'},
      ...companions.map(c=>{const trust=G.regionalPetTrust(c);return {id:c.id,label:'Ask about '+c.name,sub:(G.petDef(c.breed)?.name||G.petKind(c.breed))+' · trust '+trust.count+'/'+trust.need};}),
      {id:'leave',label:'Leave'}
    ],id=>{if(id==='normal')return this.talkNormal(n);const c=companions.find(p=>p.id===id);if(c)return this.regionalOwnerTalk(n,c);});
    return this.talkNormal(n);
  }

  // v0.45.2: the Jade bank managers. Verified papers lead to the choice of how the banks are run; owners open the ledger.
  bankTalk(n, id = n.bank) {
    const S = G.S, T2 = G.BNK().text;
    if (!G.bankOwned()) {
      if (id !== 'nanhai' || !S.flags.bankVerified) return false;
      return dialog(T2.claim.map(l => [n.name, l.replace(/^Lian Quill [^']*'/, "'")]), () => choose('The Jade banks', 'How should the two banks be run?', [...Object.entries(G.BNK().modes).map(([k, m]) => ({ id: k, label: m.name, sub: m.blurb })), { id: 'x', label: 'Not yet' }], k => { if (k !== 'x' && G.bankClaim(k)) { toast(T2.claimed, 'gold big'); refreshHud(); openBank(id); } })), true;
    }
    G.bankVisit(id); dialog([[n.name, id === 'nanhai' ? T2.visit : T2.visit2]], () => openBank(id)); return true;
  }
  // v0.45.7 the Jade Court: the Chamberlain keeps your standing and takes one gift a day
  courtTalk(n) {
    const T2 = G.JD().text, st = () => { const t = G.jadeTier(), nx = G.jadeNext(); return T2.standing.replace('{s}', G.jadeStanding()).replace('{t}', t.title).replace('{next}', nx ? T2.next.replace('{t}', nx.title).replace('{m}', nx.min) : T2.top); };
    choose(n.name, T2.menu, [{ id: 'gift', label: T2.gift }, { id: 'standing', label: T2.standing }, { id: 'x', label: T2.leave }], id => {
      if (id === 'standing') return dialog([[n.name, st()]]);
      if (id !== 'gift') return; const have = G.jadeGifts(); if (!have.length) return dialog([[n.name, T2.none]]);
      choose(n.name, T2.gift, [...have.map(k => ({ id: k, label: G.item(k).name, sub: `+${G.JD().gifts[k]} standing` })), { id: 'x', label: T2.leave }], k => {
        if (k === 'x') return; const r = G.jadeGift(k); if (!r.ok) return dialog([[n.name, r.why === 'done' ? T2.done : T2.none]]);
        dialog([[n.name, T2.gave.replace('{item}', G.item(k).name.toLowerCase()).replace('{n}', r.n)]], () => { for (const t of r.tiers) toast(T2.tier.replace('{t}', t.title) + (t.gold ? ' ' + T2.reward.replace('{n}', t.gold) : ''), 'gold big'); refreshHud(); });
      });
    });
    return true;
  }
  talkNormal(n, skipKunai = false) {
    if (n.jcourt && this.courtTalk(n)) return;
    if (n.bank && this.bankTalk(n)) return;
    if (this.mapTalk(n)) return;
    if (n.rescue && G.rescueState(n.rescue)?.state === 'active') return this.rescueTalk(n);
    if (n.rescue && G.rescueState(n.rescue)?.state === 'done' && n.s.visible) { const g = G.rescuedGreet(n.id); if (g) return dialog(g.lines.map(l => [n.name, l]), () => { if (g.gift) toast('A thank-you gift', 'good'); refreshHud && refreshHud(); }); }   // v0.26.6.2
    if (n.id === G.AW().king?.npc && G.kingStage()) return this.kingTalk(n);   // v0.18.6: the secret, the gifts and the titles
    if (n.id === G.AW().drive?.npc) return this.haleTalk(n);
    if (n.id === G.AW().cossacks?.npc) return this.ilyaTalk(n);
    if (n.id === G.BRK().npc && this.nadiaTalk(n)) return;   // v0.21: Break the Order
    if (n.id === G.OR().npcs?.matron) return this.orderTalk(n);
    if (n.id === G.OR().npcs?.master && (G.S.order?.joined || G.orderBroken())) return this.varekTalk(n);
    if (n.id === G.OR().npcs?.guard) return this.guardTalk(n);
    if (n.id === G.LY().royal && G.lyDukeReady()) return dialog(this.awLines(n, G.LY().duke.lines.map(l => l.replace('{title}', G.LY().duke.titles[G.S.look?.gender === 'female' ? 'female' : 'male']))), () => { G.lyceriaDuke(); toast(`You are now ${G.dukeTitle()}`, 'gold big'); refreshHud(); });   // v0.19.0
    if (n.id === G.AW().smith?.npc && G.S.smith?.say) { const t = G.S.smith.say.replace(/^[^:]*: /, ''), w = G.S.smith.weapon; G.S.smith.say = ''; return dialog([[n.name, t]], () => { toast(`${w} forged for you`, 'gold big'); refreshHud(); }); }
    const gv = G.RS().rescues.find(r => r.giver === n.id && r.source === 'noble');
    if (gv && !G.rescueState(gv.id)) return dialog(gv.intro.map(l => { const i = l.indexOf(': '); return i > 0 ? [l.slice(0, i), l.slice(i + 2)] : [n.name, l]; }), () => { if (G.acceptRescue(gv.id)) { toast(`Rescue job: ${gv.title}`, 'gold big'); refreshQuest && refreshQuest(); offerLocate('rescue:' + gv.id, gv.title, 'accept'); } });
    if (n.id === G.TL().npc && G.bondKind(n.id) === 'romance' && G.mansionOwned() && !G.spouse() && !n.wedAsked) return this.nissaWedding(n);   // v0.16.6
    if (n.id === G.TL().npc && (G.dreamReady() || G.S.mansion?.stage === 2)) return this.nissaDream(n);   // v0.16.3: once romanced, her dream
    { const hc = G.houseCats().find(c => c.owner === n.id); if (hc) return this.catOwnerTalk(n, hc); }   // v0.18.4: ask a cat's owner about adopting
    if (n.id === G.CA().npc && G.bondKind(n.id) && this.cassTalk(n)) return;   // v0.16.4: his hunting lodge
    if (n.id === G.TL().npc && !G.partyIds().includes(n.id)) return this.nissaTalk(n);
    const fd = G.followerDef(n.id);
    if (fd?.guildNudge && fd.guild && !G.S.guilds[fd.guild] && !n.nudged && !G.npcQuestAction(n)) { n.nudged = true; return dialog([[n.name, fd.guildNudge]]); }   // v0.14.7: they say it themselves
    if (G.teaParty()?.keepers.includes(n.id)) return ask(n.name, n.id === 'sol_arceo' ? 'Would you like to see the Roll of Seven?' : 'Care to see the Roll and the rank board?', () => openMenu('teaparty'), () => dialog([[n.name, n.lines[0]]]), 'Show me', 'Just visiting');   // v0.36.7
    if (sparTalk(this, n)) return;   // v0.46.36: the Silver Moon spars
    if (supplyTalk(this, n)) return;   // v0.46.34.2: the Harvest of Kings (the estate owners' sale of the manor stays one option away)
    if (manorTalk(this, n)) return;   // v0.39.1
    if (k7Talk(this, n)) return;
    if (goldenInherit(this, n)) return;   // v0.38.14
    if (residentTalk(this, n)) return;   // v0.38.16
    if (k7React(this, n)) return;   // v0.38.10   // v0.38.6: Alex and Jon in the lair
    if (centralTalk(this, n)) return;   // v0.46.34.1: the six neutral towns
    if (kiriyaTalk(this, n)) return;   // v0.46.36.11: the Black Pine Agreement
    if (riftTalk(this, n)) return;   // v0.46.32: the Rift Trial Ledger
    if (duelTalk(this, n)) return;   // v0.23.5: wand duels
    if (G.followerDef(n.id) && !G.recruitWhy(n.id)) this.tip('follow_' + n.id, `${n.name.split(' ')[0]} is ready to travel with you. Press F.`);
    if (G.bardDef(n.id) && (G.bardsOn() || G.bardDef(n.id).always) && !G.partyIds().includes(n.id)) return openBard(n.id);
    if (!skipKunai && G.isKunai(n.id) && (G.partyIds().includes(n.id) || n.id === G.kunaiData().master) && this.kunaiMenu(n)) return;   // v0.46.8
    if (G.partyIds().includes(n.id) && !G.npcQuestAction(n)) { const l = G.followerLine(n.id); if (l) return dialog([[n.name, l]]); }
    // The lamp hand-in shows actual inventory counts and finishes in one interaction.
    G.syncQuestChains();   // v0.46.20: a person who gives a run of cases offers the next one
    if (n.id === 'tala_mangubat' && n.quest === 'lit_lamp' && !G.S.quests.lit_lamp?.done && (G.S.quests.lit_lamp || G.questAvailable(G.quest('lit_lamp')))) return this.litLampTalk(n);
    const stage = G.npcStage(n);
    if (stage?.choices) return dialog(G.stageLines(stage).map(l => Array.isArray(l) ? l : [n.name, l]), () => choose(n.name, stage.prompt || 'What will you do?', G.stageChoices(stage).map(c => ({ id: c.id, label: c.label, sub: c.sub })), id => { const r = G.applyChoice(stage, id, n); dialog(r.lines, () => { if (r.toast) toast(r.toast, 'gold big'); refreshHud(); refreshQuest(); }); }));   // v0.46.30
    if (stage) return dialog(G.stageLines(stage).map(l => Array.isArray(l) ? l : [n.name, l]), () => { if (G.applyStage(stage, n) === false) return toast('Required materials are no longer in your Backpack.'); if (stage.jeweler) toast(G.jewelerToast(), 'gold big'); else if (stage.toast) toast(stage.toast, 'gold big'); refreshHud(); });
    if (n.quest === 'mark_remembers') return this.orenTalk(n);
    if (n.quest && (G.S.quests[n.quest] || G.questAvailable(G.quest(n.quest)))) return this.questTalk(n);
    const inv = G.investmentFor(n.id);
    if (inv && G.invested(inv.id)) return dialog([[n.name, inv.later]]);
    if (inv && !n.pitched) { n.pitched = true; return dialog(inv.pitch.map(l => [n.name, l]), () => openInvest(inv.id)); }
    n.i = ((n.i ?? -1) + 1) % n.lines.length;
    const rx = G.orderReaction(n);   // v0.20.2: people who notice your Black Magic status
    dialog([[n.name, n.lines[n.i]], ...(rx ? [[n.name, rx]] : [])], () => { if (n.id === 'bram' && !G.S.owns.brewery) openBrewery(); else if (inv) openInvest(inv.id); });
  }

  nissaWedding(n) {                                                       // v0.16.6: she proposes once the mansion is yours
    const W = G.TL().wedding, name = n.name, L = a => a.map(l => [name, l]); n.wedAsked = true;
    dialog(L(W.propose), () => choose(name, W.prompt, W.options, id => {
      if (id === 'no') return dialog(L([W.no]));
      G.marry(n.id); dialog(L(W.yes), () => { toast(W.toast, 'gold big'); refreshHud(); });
    }));
  }
  nissaDream(n) {                                                         // v0.16.3: Nissa's dream, the Silver Mansion (a romance cutscene with choices)
    const M = G.MN(), name = n.name, L = a => a.map(l => [name, l]), S = G.S, p = G.mansionDef();
    const decide = () => choose(name, M.ask, M.options.map(o => ({ id: o.id, label: `${o.label} (${o.id === 'buy' ? p.price + ' gold' : o.text})` })), id => {
      if (id === 'buy') { const r = G.mansionChoose('buy'); if (!r.ok) return dialog(L([M.buyShort])); return dialog(L(M.buyAfter), () => { toast('The Silver Mansion is yours', 'gold big'); refreshHud(); }); }
      if (id === 'save') { G.mansionChoose('save'); return dialog(L(M.saveAfter), () => UI.openMansion()); }
      dialog(L([M.laterAfter]));
    });
    if (S.mansion?.stage === 2) return dialog(L([M.fundsLine.replace('{funds}', G.mansionFunds()).replace('{price}', p.price)]), () => UI.openMansion());
    if (S.mansion?.stage === 1) return dialog(L(['Have you thought about the Silver Mansion?']), decide);
    dialog(L(M.dream), () => { G.dreamTold(); decide(); });
  }
  nissaTalk(n) {                                                          // v0.16.1: Nissa Tidelove, rescue mentor
    const T = G.TL(), path = G.S.profile?.path, name = n.name;
    const L = a => a.map(l => [name, l]);
    if (!G.promised()) {
      const intro = [...T.intro.any, ...(path === 'light' ? T.intro.light : path === 'dark' ? T.intro.dark : [])];
      return dialog(L(intro), () => ask(name, T.ask, () => {
        const r = G.promiseNissa(); dialog(L([T.yes]), () => { toast(`${r.weapon || 'A gift'} and ${r.gold} gold from Nissa`, 'gold big'); toast('Nissa can now join you (People > Followers)', 'gold'); refreshHud(); });
      }, () => dialog(L([T.no]))));
    }
    const m = G.claimMilestone();
    if (m) return dialog(L([m.text]), () => { toast(`${m.gold} gold${m.weaponName ? ' and the ' + m.weaponName : ''} from Nissa`, 'gold big'); refreshHud(); });
    const tip = G.nissaTip();
    if (!tip) return dialog(L([T.tipNone]));
    ask(name, `${T.tipAsk}`, () => dialog(L([`${tip.text}`, `You will hear it from ${tip.where}.`])), () => dialog(L(T.after)), 'Tell me', 'Not now');
  }
  cassTalk(n) {                                                          // v0.16.4 the hunting lodge, v0.16.5 the wedding; true when he has something to say
    const C = G.CA(), W = G.CS().wedding || {}, name = n.name, L = a => a.map(l => [name, l]);
    if (G.cassState() < 2 && (G.lodgeOwned() || !n.lodgeAsked)) {
      n.lodgeAsked = true; const done = G.cassClaim();
      if (done) dialog(L(C.done), () => { toast(C.toast, 'gold big'); refreshHud(); });
      else if (G.cassState() === 1) dialog(L([C.remind]));
      else dialog(L(C.ask), () => choose(name, C.prompt, C.options, id => { if (id === 'later') return dialog(L([C.later])); G.cassAsk(id); dialog(L(C[id])); }));
      return true;
    }
    if (G.bondKind(n.id) === 'romance' && !G.spouse() && !n.wedAsked) {
      n.wedAsked = true;
      if (!G.castleOwned()) { dialog(L(W.hint)); return true; }
      dialog(L(W.propose), () => choose(name, W.prompt, W.options, id => {
        if (id === 'no') return dialog(L([W.no]));
        G.marry(n.id); dialog(L(W.yes), () => { toast(`${W.toast}. You are now ${G.dukeTitle()}`, 'gold big'); refreshHud(); });
      }));
      return true;
    }
    return false;
  }
  orderTalk(n) {                                                          // v0.20.0: Isadora Kael and the choice
    const O = G.OR(), M = O.matron, L = a => this.awLines(n, a), S = G.S;
    if (G.orderBroken()) return dialog(L(O.break.after.matron));
    if (S.order.joined) return dialog(L(M.member));
    const first = !S.order.walked, pick = () => choose(n.name, M.ask, [{ id: 'yes', label: M.yes }, { id: 'no', label: M.no }], id => {
      if (id === 'no') { G.orderWalk(); return dialog(L(M.walked)); }
      if (!G.orderJoin()) return; dialog(L(M.joined), () => { toast('You joined the BlackBeast Order. Varek Sorn will hire hands for you.', 'gold big'); refreshHud(); });
    });
    dialog(L(first ? M.intro : M.again), pick);
  }
  varekTalk(n) {
    const O = G.OR(), V = O.master, L = a => this.awLines(n, a), H = O.hires;
    if (G.orderBroken()) return dialog(L(O.break.after.master));
    const menu = () => choose(n.name, `${V.ask} Status: ${G.orderStatus()} (${G.orderTitle()}).`, [{ id: 'steward', label: `${V.steward} (${H.steward.cost} gold)` }, { id: 'servant', label: `${V.servant} (${H.servant.cost} gold)` }, { id: 'arts', label: 'Ask about the old arts' }, { id: 'none', label: V.none }], id => {
      if (id === 'none') return; if (id === 'arts') return this.varekArts(n, menu);
      const r = G.orderHire(id); if (!r.ok) return dialog(L([r.why === 'full' ? V.full : V.poor]), menu);
      toast(`${r.name} joins you (${r.label})`, 'gold big'); refreshHud(); dialog(L([V.bought]), menu);
    });
    dialog(L(V.intro), menu);
  }
  varekArts(n, back) {   // v0.20.2: the three old arts, one at a time
    const O = G.OR(), A = O.artsLines, L = a => this.awLines(n, a), art = G.orderNextArt();
    if (!art) return dialog(L([A.none]), back);
    const why = G.orderArtWhy(art), nm = G.spell(art.spell).name;
    if (why && why !== 'poor') return dialog(L([A.wait.replace('{need}', 'For ' + nm + ' you need ' + why + '.')]), back);
    dialog(L(art.intro), () => ask(n.name, A.ask.replace('{name}', nm).replace('{gold}', art.gold), () => {
      const r = G.orderTeach(); if (!r.ok) return dialog(L([r.why === 'poor' ? A.poor : A.wait.replace('{need}', r.why || '')]), back);
      toast(`Learned ${r.name}. Find it in Menu > Magic.`, 'gold big'); refreshHud(); dialog(L([art.done]), back);
    }, () => back(), 'Learn it', 'Not now'));
  }
  guardTalk(n) {
    const O = G.OR(), B = O.break, L = a => this.awLines(n, a);
    if (G.orderBroken()) return dialog(L(B.after.guard));
    if (G.S.inv[B.key] > 0) {   // v0.21: Nadia's Moon Key: Elodie stands aside, at night
      if (G.orderBurnWhy() === 'night') return dialog(L(B.guardDay));
      return dialog(L(B.guardNight), () => choose(n.name, B.burnAsk, [{ id: 'yes', label: B.burnYes }, { id: 'no', label: B.burnNo }], id => {
        if (id === 'no') return dialog(L([B.burnNoLine]));
        const r = G.orderBurn(); if (!r.ok) return;
        dialog(L(B.scene), () => { toast(B.toast, 'gold big'); toast(`Reward: ${r.reward.gold} gold, Sahrani court standing +${r.reward.lyceria}, Nadia's Indigo Token`, 'gold'); this.placeOrderNpcs(); refreshHud(); });
      }));
    }
    dialog(L(G.S.flags.orderInvited ? O.guardInvited : O.guardLines));
  }
  nadiaTalk(n) {   // v0.21: the ally. Returns false when she has nothing quest-related to say, so her ordinary lines and follower talk still work
    const B = G.BRK(), L = a => this.awLines(n, a), st = G.orderBreakStage();
    if (st === 'done') {
      const pool = G.orderFreedPool(), H = B.freedHire;
      dialog(L(B.after.nadia), () => {
        if (!pool.length) return dialog(L([H.none]));
        const next = [...new Set(pool.map(p => p.kind))].map(k => pool.find(p => p.kind === k));   // the next steward and the next servant: two clear choices
        choose(n.name, H.ask, [...next.map(p => ({ id: p.name, label: `${p.name}, ${p.kind} (${G.D.staff.kinds[p.kind].hire} gold)` })), { id: '', label: 'Not now' }], id => {
          if (!id) return; const r = G.orderFreedHire(id);
          if (!r.ok) return dialog(L([r.why === 'full' ? H.full : H.poor]));
          toast(`${r.name} joins you`, 'gold big'); refreshHud(); dialog(L([H.bought.replace('{name}', r.name).replace('{label}', r.label)]));
        });
      }); return true;
    }
    if (st === 'new') { if (!G.orderBreakOpen()) return false; G.orderMeetNadia(); dialog(L(B.intro)); return true; }
    if (st === 'key') { dialog(L(B.keyHave)); return true; }
    // st === 'met': free your bound hands, then take the key
    const bound = G.orderBound();
    const give = () => { if (G.orderGiveKey()) { toast('Nadia gave you a Moon Key', 'gold big'); refreshHud(); dialog(L(B.keyLines)); } };
    if (!bound.length) return dialog(L([B.freeNone]), give), true;
    const menu = () => { const left = G.orderBound(); if (!left.length) return give(); choose(n.name, B.freeAsk, [...left.map(c => ({ id: c.id, label: B.freeOne.replace('{name}', c.name) })), { id: '', label: B.freeSkip }], id => {
      if (!id) return dialog(L([B.again[0]]));
      const r = G.orderFree(id); if (!r.ok) return; refreshHud(); dialog([[n.name, B.free.replace('{name}', r.name).replace('{n}', r.drop)]], menu);
    }); };
    menu(); return true;
  }
  placeOrderNpcs() {   // v0.21: once the ledgers burn, Isadora and Varek leave Lyceria for Kingsreach
    if (!G.orderBroken()) return;
    for (const [id, [x, y]] of Object.entries(G.BRK().relocate || {})) { const m = this.npcs?.find(q => q.id === id); if (!m) continue; m.x = x; m.y = y; m.s.setPosition(x * T + 16, y * T + 28); m.s.setDepth(m.s.y); }
  }
  awLines(n, arr) { return arr.map(l => { l = G.fillName(l).replace('{title}', G.dukeTitle() || ''); const i = l.indexOf(': '); return i > 0 ? [l.slice(0, i), l.slice(i + 2)] : [n.name, l]; }); }
  ilyaTalk(n) {                                                           // v0.18.8: peace with the cossacks, for a price
    const C = G.AW().cossacks, L = a => this.awLines(n, a);
    if (G.S.flags[C.flag]) return dialog(L(C.done));
    if (!G.cossackReady()) return dialog(L(C.wait));
    dialog(L(C.intro), () => ask(n.name, C.ask, () => { const r = G.cossackDeal(); if (!r.ok) return dialog(L([r.msg])); toast('Peace with the cossacks. The Red Mansion now trades with you.', 'gold big'); refreshHud(); dialog(L(C.yes)); }, () => dialog(L([C.no])), 'Yes', 'No'));
  }
  haleTalk(n) {                                                           // v0.18.6: Jon Saphir's thumb drive
    const A = G.AW().drive;
    if (G.hasBloom() || G.S.inv[A.item] > 0) return dialog(this.awLines(n, A.later));
    dialog(this.awLines(n, A.intro), () => ask(n.name, A.ask, () => { G.giveDrive(); toast(A.learn, 'gold big'); refreshHud(); dialog(this.awLines(n, A.yes)); }, () => dialog(this.awLines(n, [A.no])), 'Take it', 'Not now'));
  }
  kingTalk(n) {                                                           // v0.18.6: King Aldric and his secret daughter
    const K = G.AW().king, st = G.kingStage(), L = a => this.awLines(n, a), again = () => this.kingTalk(n);
    if (st === 'secret') {
      const court = G.S.rescues.rebel_princess.outcome === 'court';
      return dialog(L([...(court ? [K.return[0]] : []), ...K.secret]), () => { G.kingPay(); toast(K.paidToast, 'gold big'); refreshHud();
        dialog(L([K.paid, ...(G.S.anna.title === 'duke' ? K.duke : [])]), () => { if (G.S.anna.title === 'duke') toast(`New title: ${G.dukeTitle()}`, 'gold big'); refreshHud(); if (G.kingStage()) again(); }); });
    }
    if (st === 'mansion') return dialog(L(K.mansion), () => ask(n.name, K.mansionAsk, () => { G.kingMansion(true); toast(`Gold Mansion: yours, and ${K.mansionGold} gold`, 'gold big'); refreshHud(); dialog(L(K.mansionYes), () => { if (G.kingStage()) again(); }); }, () => dialog(L(K.mansionNo)), 'Accept', 'Not yet'));
    if (st === 'follower') return dialog(L(K.follower), () => { G.kingFollowerGift(); toast(`${K.followerGold} gold for Annastasia's keep`, 'gold big'); refreshHud(); if (G.kingStage()) again(); });
    if (st === 'royal') return dialog(L(K.royal), () => choose(n.name, K.royalAsk, G.royalChoices().map(id => ({ id, label: G.titleName(id) })), id => { G.kingRoyal(id); toast(`You are now ${G.titleName(id)}`, 'gold big'); refreshHud(); dialog(L(K.royalDone.map(l => l.replace('{title}', G.titleName(id))))); }));
  }
  // Keep one generated wardrobe texture per person; discard old idle/walk frames after switching.
  applyFollowerWardrobe(n) {
    if (!n || n.lazyArt || !n.s?.anims || n.id === 'annastasia') return;
    const pick = G.followerWardrobe(n.id), op = G.outfitPatch(n.id), signature = (pick?.color || '') + (op ? '|' + op.outfit + op.primary : ''), base = 'v6_' + n.id;
    if ((n.wardrobeSignature || '') === signature) return;
    let next = base;
    if (pick || op) {
      const slot = n.wardrobeSlot === 1 ? 0 : 1;
      next = registerPerson(this, 'wardrobe_' + n.id + '_' + slot, G.followerWardrobeRecipe(n.id), G.D.sprites.px || 96);
      if (!next) return;
      n.wardrobeSlot = slot;
    }
    if (!this.textures.exists(next)) return;
    const old = n.wardrobeKey;
    n.s.stop(); n.s.setTexture(next, 'idle_0'); n.s.play(next + ':idle');
    this.v6[n.id] = next; n.wardrobeSignature = signature; n.wardrobeKey = (pick || op) ? next : null;
    if (n.w) n.w.tx = null;
    if (old && old !== next) {
      for (const a of ['idle','walk']) if (this.anims.exists(old + ':' + a)) this.anims.remove(old + ':' + a);
      for (const k of [old,old+'w']) if (this.textures.exists(k)) this.textures.remove(k);
    }
  }
  applyAnnaOutfit() {                                                     // v0.18.6: Annastasia changes outfits
    const n = this.npcs?.find(x => x.id === 'annastasia'), oid = G.S.anna?.outfit || 'annastasia', k = n && (this.v6[oid] || (this.v6recipe(oid) && registerPerson(this, oid, this.v6recipe(oid), G.D.sprites.px || 96) && (this.v6[oid] = 'v6_' + oid))); if (!n || !k || n.s.texture?.key === k) return;
    if (!n.s.play) return;   // still the plain picture: the detailed one is drawn when she is near, and the outfit is applied then
    n.s.setTexture(k, 'idle_0'); n.s.play(k + ':idle');
  }
  rescueTalk(n) {                                                         // v0.15.1: free the hostage, then choose what they become
    const r = G.rescueDef(n.rescue), why = G.rescueWhy(r.id);
    if (why) return dialog([[n.name, `Behind you! ${why}.`]], () => offerLocate('rescue:' + r.id, r.title, 'talk'));
    dialog((r.thanks || ['Thank you.']).map(l => [n.name, l]), () => UI.openRescue ? UI.openRescue(r.id) : null);
  }

  // One-conversation quests (kind: "talk"): the dialog plays, then the reward applies once.
  // v0.21.4: chain quests. Talk to the giver to start, do the work, talk again to finish. A step with wait.flag moves by itself.
  litLampTalk(n) {
    const q=G.quest('lit_lamp'), L=()=>G.litLampStatus();
    const handIn=()=>{
      const s=L();
      if (s.fed || s.ready) return dialog([[n.name,'I have everything I need. The lamp will burn brighter now.']],()=>{
        const result=G.finishLitLamp();
        if (result==='completed') toast('The Lit Lamp is fed. Quest complete: Oil for the Lit Lamp. +220 gold','gold big');
        else if (result==='missing') toast('The required materials are no longer in your Backpack.');
        refreshQuest(); refreshHud();
      });
      return dialog([[n.name,`Your Backpack: coconuts ${s.coconut}/4, sea glass ${s.glass}/1. ${s.coconut<4?'Coconuts are sold at the Palengke. ':''}${s.glass<1?'Sea glass is sold at the Jewel Hall in Tirtana.':''}`]],()=>offerLocate('quest:'+q.id,q.title,'talk'));
    };
    if (!G.S.quests[q.id]) return dialog(q.steps[0].dialog,()=>{G.acceptQuest(q); refreshQuest(); handIn();});
    return handIn();
  }
  chainTalk(n, q) {
    const st = G.S.quests[q.id];
    if (st?.done) return dialog(q.done);
    if (!st) return dialog(q.steps[0].dialog, () => { G.acceptQuest(q); toast('New quest: ' + q.title, 'gold big'); refreshQuest(); offerLocate('quest:' + q.id, q.title, 'accept'); });
    const step = q.steps[st.step];
    if (!step) return;
    if (step.wait) return dialog(step.again || [[n.name, step.text]], () => offerLocate('quest:' + q.id, q.title, 'talk'));
    dialog(step.dialog, () => { const r = G.chainAdvance(q); if (r === 'done') { toast(`Quest complete: ${q.title}`, 'gold big'); refreshHud(); } if (r !== 'none') refreshQuest(); if (r !== 'done') offerLocate('quest:' + q.id, q.title, 'talk'); });
  }
  questTalk(n) {
    const q = G.quest(n.quest); if (q.kind === 'chain') return this.chainTalk(n, q);
    const st = G.S.quests[q.id];
    if (st?.done) return dialog(q.done || [[n.name, n.lines?.[0] || '...']]);
    dialog(q.steps[0].dialog, () => {
      if (!G.completeQuest(q)) return;
      toast(`Quest complete: ${q.title}`, 'gold big');
      if (G.S.flags.lumenOrigin) lumen('So I was made by someone named Jon, and left behind. I wonder why I cannot remember it.', 8000);
      toast('JumpDrive unlocked: Profile, Terminal, Phone, Companions', 'gold big');
      refreshQuest(); refreshHud();
    });
  }

  orenTalk() {
    const q = G.quest('mark_remembers'), S = G.S, st = S.quests[q.id];
    if (!st) return dialog(q.steps[0].dialog, () => { S.quests[q.id] = { step: 1, done: false }; G.logEvent('Quest started: ' + q.title); toast('New quest: ' + q.title, 'gold big'); refreshQuest(); offerLocate('quest:' + q.id, q.title, 'accept'); });
    if (st.done) return dialog([['Oren', 'Your mark is awake now. Use it well, House {house}.']]);
    if (st.step === 1) return dialog(q.steps[1].wait);
    if (st.step === 2) return dialog(q.steps[2].dialog, () => {
      Object.entries(q.steps[2].take || {}).forEach(([k, v]) => G.take(k, v));
      S.gold += q.reward.gold; S.familiar.form = q.reward.familiar; st.done = true; G.logEvent('Quest complete: ' + q.title);
      toast(`Quest complete: ${q.title}. +${q.reward.gold} gold`, 'gold big');
      lumen('I feel… brighter. Thank you for taking me there.');
      G.checkDeeds(); refreshQuest(); refreshHud();
    });
  }

  touchShrine() {
    const q = G.quest('mark_remembers'), st = G.S.quests[q.id];
    if (st && !st.done && st.step === 1) {
      if (!G.isNight()) return dialog([['', 'The runes are cold. Maybe they wake after dark.']]);
      this.tweens.add({ targets: this.rune, alpha: 1, scale: 1.4, duration: 900, yoyo: true });
      return dialog(q.steps[1].dialog, () => {
        Object.entries(q.steps[1].give || {}).forEach(([k, v]) => G.give(k, v));
        st.step = 2; refreshQuest(); toast('Got: Shard of the First Mark', 'gold');
      });
    }
    dialog([['', st?.done ? 'Among the hundreds of marks on the stones, yours glows faintly.' : 'Old stones carved with hundreds of marks. One of them looks a lot like yours.']]);
  }

  // ---------- followers: they trail you, two of them fight, and nobody can die ----------
  // The point on your trail that is `dist` pixels of walking behind you.
  // v0.12.7: your horse. Ride it for double speed; a kin horse trails you when you are on foot.
  horseSprite() {
    const cid = G.horseSpriteId(G.horse()), A = G.D.sprites?.animals?.[cid] || G.D.sprites?.animals?.horse; if (!A) return null;
    if (this.horseS && this.horseS.cid !== cid) { this.horseS.destroy(); this.horseS = null; }          // v0.18.5: another coat
    if (!this.horseS) {
      this.faunaKeys ||= {}; const k = this.faunaKeys[cid] ??= registerAnimal(this, cid, A); if (!k) return null;
      this.horseS = this.add.sprite(S0().pos.x, S0().pos.y, k, 'idle_0').setOrigin(0.5, 0.9).setScale(A.size / A.px); this.horseS.play(k + ':idle'); this.horseS.hk = k; this.horseS.cid = cid; this.horseS.setVisible(false);
    }
    return this.horseS;
  }
  horseMenu() {                                                         // v0.18.0: the horse button: mount, dismount, or where to find one
    const S = G.S, h = G.horse(); if (this.sailing) return toast('You cannot ride on a boat.');
    if (!h) { const n = G.nearestOf(['hartfield_barn', 'applewick_stables']); return dialog([['Horse', `You do not have a horse yet. ${n ? `${n.name} keeps them, ${n.tiles} steps ${n.dir === 'right here' ? 'from here' : 'to the ' + n.dir}. ` : ''}Stand by a horse there and press the action button to adopt one.`]]); }
    const riding = !!S.mounts.riding, n = G.stableHorses().length;
    const others = (S.castle.horses || []).map((x, i) => ({ id: 'swap:' + i, label: `Ride ${x.name} instead` }));
    choose(h.name, `${riding ? `You are riding ${h.name}.` : `${h.name} is ready.`} Horses owned: ${n}/${G.HORSE_CAP()}.`, [
      { id: riding ? 'off' : 'on', label: riding ? 'Dismount' : 'Mount' }, ...others, { id: 'card', label: 'Horse settings' }, { id: 'x', label: 'Never mind' }],
      id => { if (id === 'on' || id === 'off') this.toggleRide(); else if (id.startsWith('swap:')) { G.stableSwap(+id.slice(5)); toast(`${G.horse().name} is ready to ride.`, 'good'); refreshHud(); } else if (id === 'card') openMenu('companions'); });
  }
  setFavoriteHere() {                                                    // v0.39.3.3 the 8 Digit Calculator Resin Watch: favorite the ground you are standing on
    const S = G.S, tx = Math.floor(S.pos.x / T), ty = Math.floor(S.pos.y / T);
    if (this.sailing) return toast('Step ashore first. A favorite spot has to be on the ground.');
    if (['coral_wilds', 'coral_square'].includes(G.placeNow()) || G.inHome()) return toast('Not here. Pick a spot out in the open.');
    if (!this.free(tx * T + 16, ty * T + 20)) return toast('That tile is blocked. Step onto open ground.');
    const pid = G.placeNow(), pl = pid && G.D.world.places.find(p => p.id === pid), label = pl ? `${pl.name} (tile ${tx}, ${ty})` : `The open ground (tile ${tx}, ${ty})`;
    if (G.setFavorite(tx, ty, label)) { toast('Favorite spot saved.', 'gold big'); openTransporter('fav'); }
  }
  transportTo(shop) {                                                    // v0.39.3 the Transporter: the rules are in state.js, the move is here
    const S = G.S;
    if (['coral_wilds', 'coral_square'].includes(G.placeNow())) return toast('The Transporter does not work underwater. Surface first.');
    if (this.slimes.some(m => m.hp > 0 && !m.cfg.neutral && !m.sea && Math.hypot(m.x - S.pos.x, m.y - S.pos.y) < 300)) return toast('Not in the middle of a fight. Get clear of the danger first.');
    const fav = shop === 'favorite', r = fav ? G.transporterGoFavorite() : G.transporterGo(shop); if (!r.ok) return toast(r.msg);
    const d = fav ? [r.at.x, r.at.y - 1] : r.inn.door, wasSailing = this.sailing; this.cameras.main.fadeOut(260, 10, 30, 50);
    this.time.delayedCall(300, () => { if (wasSailing) { this.landBoat(true); setSeaChip(null, ''); } S.pos.x = d[0] * T + 16; S.pos.y = (d[1] + 1) * T + 16; this.trail.length = 0; this.refollow(); this.nudgePlayerOut(); this.cameras.main.fadeIn(350, 10, 30, 50); toast(r.msg, 'good big'); refreshHud(); });
  }
  petMenu(kind) {                                                       // v0.18.4: the dog, cat and eagle buttons: call, wait, camp, house (+ eagle fish and scout)
    const S = G.S, own = G.petList(kind), noun = kind, shopIds = { dog: ['dog_shop', 'applewick_kennel'], cat: ['cat_shop', 'applewick_cattery'], eagle: ['bird_shop', 'applewick_aviary'], fish: ['cs_fish_shop'] }[kind];
    if (!own.length) { const n = G.nearestOf(shopIds); return dialog([[noun[0].toUpperCase() + noun.slice(1), `You do not have a${kind === 'eagle' ? 'n' : ''} ${noun} yet. ${n ? `The ${n.name} is ${n.tiles} steps ${n.dir === 'right here' ? 'from here' : 'to the ' + n.dir}. ` : ''}${kind === 'dog' ? 'A castle also gives you a free dog. ' : kind === 'cat' ? 'Strays and house cats can be adopted too. ' : ''}`.trim()]]); }
    const cur = G.petOutId(kind), nm = cur && G.petName(cur), Noun = noun[0].toUpperCase() + noun.slice(1), call = d => { G.petCall(d); const sp = this.dogSprite(d); if (sp) { sp.setPosition(S.pos.x - 24, S.pos.y + 6); sp.gx = sp.gy = undefined; } toast(`${G.petName(d)} ${kind === 'eagle' ? 'swoops in' : kind === 'fish' ? 'swims over' : 'comes running'}.`, 'good'); refreshHud(); };
    // v0.39.1.2: a short menu (Call, Stay, Send, Camp, and the eagle's two jobs). Long lists page five at a time.
    const pageOf = (title, text, items, pick, pg = 0) => { const rows = items.slice(pg * 5, pg * 5 + 5), more = items.length > (pg + 1) * 5; choose(title, text, [...rows, ...(more ? [{ id: '__more', label: 'More', sub: `${items.length - (pg + 1) * 5} left` }] : []), { id: '__x', label: 'Cancel' }], id => id === '__more' ? pageOf(title, text, items, pick, pg + 1) : id === '__x' ? null : pick(id)); };
    const sendTo = () => {
      const places = G.petPlaces(); if (!places.length) return toast('You do not own a property to send a companion to yet.');
      pageOf('Send to property', `Where should ${nm} stay?`, places.map(p => ({ id: p.id, label: p.name, sub: p.inside ? 'Inside or out front' : 'Out front' })), pid => {
        const place = places.find(p => p.id === pid), done = inside => { if (G.dogSend(cur, pid, inside)) toast(`${nm} ${inside ? 'is inside' : 'waits out front'} at ${place.name}.`, 'good'); refreshHud(); };
        if (!place.inside) return done(false);
        choose(place.name, `Should ${nm} wait out front or inside?`, [{ id: 'out', label: 'Out front' }, { id: 'in', label: 'Inside' }, { id: '__x', label: 'Cancel' }], w => { if (w !== '__x') done(w === 'in'); });
      });
    };
    const callMenu = () => { if (own.length === 1 && own[0] !== cur) return call(own[0]); pageOf(`Call a ${noun}`, 'Who should come to you?', own.filter(id => id !== cur).map(id => ({ id, label: G.petName(id), sub: G.petState(id) })), call); };
    const opts = [{ id: 'call', label: cur ? 'Switch' : 'Call' }, ...(cur ? [{ id: 'wait', label: 'Stay here' }, { id: 'send', label: 'Send to property' }, { id: 'camp', label: 'Back to camp' }] : []),
      ...(kind === 'eagle' && cur ? [{ id: 'fish', label: 'Catch a fish' }, { id: 'scout', label: 'Scout' }] : []), { id: 'card', label: 'Settings' }, { id: '__x', label: 'Close' }];
    choose(Noun, `${cur ? `${nm} is with you.` : `No ${noun} is out.`} ${own.length} of ${G.PET_CAP} owned.`, opts, id => {
      if (id === 'call') return callMenu();
      if (id === 'send') return sendTo();
      if (id === 'wait') { const sp = this.dogSprite(cur), gy = sp?.gy ?? sp?.y ?? S.pos.y; G.petWait(kind, sp?.gx ?? sp?.x ?? S.pos.x, gy); toast(`${nm} will wait here.`, 'good'); }
      else if (id === 'camp') { G.petCamp(cur); toast(`${nm} heads back to camp.`, 'good'); }
      else if (id === 'fish') return this.eagleFish();
      else if (id === 'scout') return this.eagleScout();
      else if (id === 'card') openMenu('companions');
      refreshHud();
    });
  }
  dogMenu() { this.petMenu('dog'); }
  eagleWater() {                                                         // is there water close to the hero?
    const R = G.PETS().eagle.fishRange, cx = Math.floor(G.S.pos.x / T), cy = Math.floor(G.S.pos.y / T);
    for (let y = cy - R; y <= cy + R; y++) for (let x = cx - R; x <= cx + R; x++) if (x >= 0 && y >= -this.oy && x < this.cols && y < this.rows - this.oy && this.water[(y + this.oy) * this.cols + x] === 1) return true;
    return false;
  }
  eagleFish() {
    const r = G.eagleFish(this.eagleWater()); toast(r.msg, r.ok ? 'good' : ''); if (r.ok) { const sp = this.dogSprite(G.petOutId('eagle')); if (sp) { sp.scoutUntil = this.time.now + 2400; sp.scoutDir = 0; sp.fishing = true; } refreshHud(); }
  }
  eagleScout() {
    const bad = G.eagleSurveyReady(); if (bad) return toast(bad);
    const id = G.petOutId('eagle'), sp = this.dogSprite(id), R = G.PETS().eagle.surveyRadius, S = G.S, px = S.pos.x / T, py = S.pos.y / T;
    const seen = [...G.D.world.buildings.map(b => ({ name: b.name, x: b.x + b.w / 2, y: b.y + b.h / 2 })), ...(G.D.world.pois || []).map(q => ({ name: q.name || q.id, x: q.x, y: q.y })), ...this.stray.map(c => ({ name: 'a cat named ' + c.def.name, x: c.def.x, y: c.def.y }))]
      .map(o => ({ ...o, d: Math.hypot(o.x - px, o.y - py) })).filter(o => o.d <= R && o.d > 3 && o.name).sort((a, b2) => a.d - b2.d).slice(0, 5);
    G.eagleSurveyDone(); if (sp) { sp.scoutUntil = this.time.now + 3800; sp.scoutDir = Math.random() * 6.28; }
    const dir = o => { const dx = o.x - px, dy = o.y - py; return (dy < -Math.abs(dx) * .5 ? 'north' : dy > Math.abs(dx) * .5 ? 'south' : '') + (dx > Math.abs(dy) * .5 ? 'east' : dx < -Math.abs(dy) * .5 ? 'west' : ''); };
    this.time.delayedCall(3600, () => dialog([[G.petName(id), seen.length ? 'I flew a loop. I can see: ' + seen.map(o => `${o.name}, ${Math.round(o.d)} steps ${dir(o)}`).join('; ') + '.' : 'I flew a loop and saw nothing but open country.']]));
  }
  toggleRide() {
    if (this.flying || (!G.S.mounts.horse && !G.vehRiding() && G.brynInParty())) return this.toggleDragon();   // v0.40.9.5: the Ride key lands you on Borook, or climbs on when you have no horse
    const S = G.S;
    if (G.vehRiding()) { const r = G.vehDismount(); toast(r.msg, 'good'); refreshHud(); return; }   // the R key gets you off a vehicle too
    if (!G.horse()) return toast('You have no horse yet. Adopt one at Hartfield Ranch.');
    if (this.sailing) return toast('You cannot ride on a boat.');
    const on = G.setRiding(!S.mounts.riding); if (on) { const h = this.horseSprite(); if (h) h.setPosition(S.pos.x, S.pos.y); }
    toast(on ? `You mount ${G.horse().name}. Double speed.` : `You step down from ${G.horse().name}.`, 'good'); refreshHud();
  }
  updateVehicles(time) {                                                // v0.21.7: parked vehicles stand where you left them; the one you ride sits under you
    const S = G.S, V = S.vehicles; if (!V) return;
    if (V.riding && (this.sailing || G.inDungeon())) { const r = G.vehDismount(); toast(this.sailing ? 'You cannot drive on water. ' + r.msg : 'Vehicles stay outside dungeons. ' + r.msg); refreshHud(); }
    this.vehS ||= {}; const seen = new Set();
    for (const v of V.owned) {
      const t = G.vehType(v.type), riding = V.riding && V.active === v.uid, parked = v.spot && v.spot !== 'drive' && !G.inDungeon();
      if (!riding && !parked) continue;
      seen.add(v.uid);
      const own = v.model && this.textures.exists(`veh_${v.model}_b`), tex = own ? `veh_${v.model}_b` : t.sprite;   // v0.38.19: each model has its own drawing (a tinted body and an untinted detail layer)
      let sp = this.vehS[v.uid]; if (!sp) { sp = this.vehS[v.uid] = this.add.image(0, 0, tex).setOrigin(0.5, 0.85); }
      sp.setTexture(tex).setTint(Phaser.Display.Color.HexStringToColor(v.color).color).setScale(own ? 1 / VEHICLE_SCALE : 1).setVisible(true);
      this.vehD ||= {}; let dt = this.vehD[v.uid]; if (own) { if (!dt) dt = this.vehD[v.uid] = this.add.image(0, 0, `veh_${v.model}_d`).setOrigin(0.5, 0.85); dt.setTexture(`veh_${v.model}_d`).setScale(1 / VEHICLE_SCALE).setVisible(true); } else if (dt) dt.setVisible(false);
      if (riding) { sp.setPosition(S.pos.x, S.pos.y + 4).setDepth(S.pos.y).setFlipX(this.player.flipX ? true : false); sp.y += this.moving ? Math.sin(time / 60) * 0.8 : 0; }
      else sp.setPosition(v.spot.x * T + 16, v.spot.y * T + 28).setDepth(v.spot.y * T + 28).setFlipX(false);
      if (dt && own) dt.setPosition(sp.x, sp.y).setDepth(sp.depth + 0.5).setFlipX(sp.flipX);
    }
    for (const [uid, sp] of Object.entries(this.vehS)) if (!seen.has(+uid)) { sp.setVisible(false); this.vehD?.[uid]?.setVisible(false); }
  }
  updateHorse(time) {
    const S = G.S, h = G.horse(); if (!h) { if (this.horseS) this.horseS.setVisible(false); return; }
    const sp = this.horseSprite(); if (!sp) return;
    const riding = S.mounts.riding && !this.sailing, kin = G.horseKin();
    if (riding) { sp.setPosition(S.pos.x, S.pos.y).setDepth(S.pos.y).setVisible(true); this.horseFace(sp, this.moving, true); }
    else if (kin && !this.sailing) {
      const p = this.trailAt((G.partyIds().length + 1.4) * G.followerGap()), dx = p.x - sp.x, dy = p.y + 6 - sp.y, d = Math.hypot(dx, dy), dt = Math.min(0.05, (time - (this.lastHt || time)) / 1000); this.lastHt = time;
      const m = d > 5 ? Math.min(d, Math.min(128 * 2.1, d * 7) * dt) : 0; if (d > 400) sp.setPosition(S.pos.x, S.pos.y); else if (m) sp.setPosition(sp.x + dx / d * m, sp.y + dy / d * m);
      sp.setDepth(sp.y).setVisible(true); if (m) sp.setFlipX(dx * -1 < 0); this.horseFace(sp, !!m);
    } else sp.setVisible(false);
  }
  dogSprite(id) {                                                         // v0.16.5: a companion dog, one sprite per breed
    this.dogS ||= {}; const A = G.D.sprites?.animals?.[id]; if (!A) return null;
    if (!this.dogS[id]) {
      this.faunaKeys ||= {}; const k = this.faunaKeys[id] ??= registerAnimal(this, id, A); if (!k) return null;
      const sp = this.add.sprite(G.S.pos.x, G.S.pos.y, k, 'idle_0').setOrigin(0.5, 0.9).setScale(A.size / A.px); sp.play(k + ':idle'); sp.hk = k; sp.setVisible(false); this.dogS[id] = sp;
    }
    return this.dogS[id];
  }
  // v0.18.0: where a pet may stand near a plot: open ground one tile in front of the building, never on the sign or under the roof
  homeSpots(def) {
    const [x, y, w, h] = def.rect, out = [], cx = x + w / 2, seen = new Set();
    const add = (tx, ty) => { const k = tx + ',' + ty; if (seen.has(k)) return; seen.add(k);
      if (tx >= x && tx < x + w && ty >= y && ty < y + h) return;                        // under the building
      if (ty === y + h && tx >= x - 1 && tx <= x + 1) return;                            // the sign and its neighbours
      if (this.free(tx * T + 16, ty * T + 20)) out.push({ x: tx * T + 16, y: ty * T + 20 }); };
    const cols = []; for (let tx = x - 2; tx <= x + w + 1; tx++) cols.push(tx); cols.sort((a, b) => Math.abs(a + 0.5 - cx) - Math.abs(b + 0.5 - cx));
    for (const ty of [y + h + 1, y + h + 2]) for (const tx of cols) add(tx, ty);
    for (const tx of cols) add(tx, y + h);
    return out;
  }
  safeSpot(px, py) {                                                      // nudge a waiting pet off any sign or building
    const tx = Math.floor(px / T), ty = Math.floor(py / T);
    for (const d of G.D.land?.plots || []) { const [x, y, w, h] = d.rect;
      if ((tx >= x - 1 && tx <= x + w && ty >= y && ty <= y + h) && ((tx >= x && tx < x + w && ty < y + h) || (ty === y + h && tx <= x + 1))) { const sp = this.homeSpots(d); if (sp.length) return sp.reduce((a, b) => Math.hypot(a.x - px, a.y - py) < Math.hypot(b.x - px, b.y - py) ? a : b); } }
    return { x: px, y: py };
  }
  // v0.19.1: followers sent to a property stand on clear ground in front of it, like pets (never on the sign or under the roof), where you can see them
  // v0.39.1.2: one set of spots in front of any property you own, shared by followers and pets so nobody stands on anybody
  destSpots(destId) {
    const cache = this.homeSpotsCache ||= {}; if (cache[destId]) return cache[destId];
    const def = G.plotDef(destId), dest = G.destinations().find(d => d.id === destId);
    if (!dest) return [];
    const x0 = Math.floor(dest.x), y0 = Math.floor(dest.y), queue = [[x0, y0]], seen = new Set(), spots = [];
    const blocked = (x, y) => {
      if (!this.free(x * T + 16, y * T + 20)) return true;
      if ((G.D.world.buildings || []).some(b => (!b.needFlag || G.S.flags[b.needFlag]) && !(b.hideFlag && G.S.flags[b.hideFlag]) && x >= b.x - 1 && x < b.x + b.w + 1 && y >= b.y - 1 && y < b.y + b.h + 1)) return true;
      if (this.allSigns().some(p => Math.hypot(p.x - x, p.y - y) < 1.5)) return true;
      if ((G.D.world.chests || []).some(p => Math.hypot(p.x - x, p.y - y) < 1.5)) return true;
      if ((G.D.estateprops?.props || []).some(p => Math.hypot(p.x - x, p.y - y) < 1.5)) return true;
      if ((this.npcs || []).some(n => n.s?.visible && !G.partyIds().includes(n.id) && G.waitingAt(n.id) !== destId && Math.hypot(n.s.x - (x * T + 16), n.s.y - (y * T + 20)) < 42)) return true;
      return false;
    };
    // Walkable flood fill avoids placing people across a wall or in a neighboring building.
    for (let i = 0; i < queue.length; i++) {
      const [x, y] = queue[i], key = x + ',' + y; if (seen.has(key)) continue; seen.add(key);
      if (Math.abs(x - x0) > 12 || Math.abs(y - y0) > 10 || !this.free(x * T + 16, y * T + 20)) continue;
      for (const [dx, dy] of [[0, 1], [1, 0], [-1, 0], [0, -1]]) if (!seen.has((x + dx) + ',' + (y + dy))) queue.push([x + dx, y + dy]);
      // Leave a clear lane directly in front of the entrance.
      if ((Math.abs(x - x0) <= 1 && Math.abs(y - y0) <= 2) || blocked(x, y)) continue;
      if (spots.every(p => Math.hypot(p.x / T - .5 - x, (p.y - 20) / T - y) >= 1.5)) spots.push({ x: x * T + 16, y: y * T + 20 });
    }
    return cache[destId] = spots;
  }
  destMates(destId) {
    const f = Object.entries(G.S.followers.waiting).filter(([id, w]) => w === destId && G.residentWhere(id) !== 'in').map(([k]) => k).sort(), p = G.dogsAtHome().filter(d => d.plot === destId && !G.petInside(d.id)).map(d => d.id).sort();
    return [...f, ...p];
  }
  destPoint(destId, id) {
    const spots = this.destSpots(destId), i = Math.max(0, this.destMates(destId).indexOf(id)), dest = G.destinations().find(d => d.id === destId), def = G.plotDef(destId);
    return spots[i] || { x: (def ? def.rect[0] + def.rect[2] / 2 : dest?.x ?? 0) * T, y: (def ? def.rect[1] + def.rect[3] + 1 : (dest?.y ?? 0) + 1) * T + 20 };
  }
  indoorSpots(hm) {                                                       // open floor in the big room, never under furniture, spread two tiles apart
    const cache = this.indoorCache ||= {}; if (cache[hm.id]) return cache[hm.id];
    const room = hm.rooms[hm.rooms.length - 1].rect, [ox, oy] = hm.origin, cx = (room[0] + room[2]) / 2, cy = (room[1] + room[3]) / 2, blocked = (x, y) => hm.furniture.some(f => f.solid && x >= f.x && x < f.x + f.w && y >= f.y && y < f.y + f.h), cand = [];
    for (let y = room[1]; y <= room[3]; y++) for (let x = room[0]; x <= room[2]; x++) if (!blocked(x, y) && this.free((ox + x) * T + 16, (oy + y) * T + 20)) cand.push([x, y]);
    cand.sort((a, b) => Math.hypot(a[0] - cx, a[1] - cy) - Math.hypot(b[0] - cx, b[1] - cy));
    const out = []; for (const [x, y] of cand) if (out.every(q => Math.hypot(q.tx - x, q.ty - y) >= 2.5)) out.push({ tx: x, ty: y, x: (ox + x) * T + 16, y: (oy + y) * T + 20 });
    return cache[hm.id] = out;
  }
  waitSpot(id) {
    const wid = G.waitingAt(id); if (!wid || !G.destinations().find(d => d.id === wid)) return null;
    const pt = this.destPoint(wid, id); return { x: pt.x, y: pt.y };
  }
  updateGiftedCompanions() {
    const sprites=this.giftedAnimalSprites ||= {}, active=new Set(), S=G.S;
    const here=G.homeAt(Math.floor(S.pos.x/T),Math.floor(S.pos.y/T));
    for(const [i,g] of G.giftedCompanions().entries()){
      const h=G.companionHome(g);if(!h||here)continue;
      if(g.pet_type==='fish'){
        if(!this.sailing||!G.fishWaterAt(S.pos.x,S.pos.y))continue;
        const key='fishpet_'+g.breed_id,x=h.x*T+16+Math.sin(this.time.now/900+i)*12,y=h.y*T+16+Math.cos(this.time.now/1200+i)*7;
        if(Math.hypot(x-S.pos.x,y-S.pos.y)>800||!this.textures.exists(key))continue;
        let sp=sprites[g.id];if(!sp)sp=sprites[g.id]=this.add.image(x,y,key).setScale((G.petDef(g.breed_id)?.size||44)/120);
        sp.setPosition(x,y).setDepth(y).setVisible(true);active.add(g.id);continue;
      }
      const pt=this.safeSpot(h.x*T+16+(i%3-1)*14,h.y*T+16+Math.floor(i%9/3)*12),x=pt.x,y=pt.y;
      if(Math.hypot(x-S.pos.x,y-S.pos.y)>800)continue;
      const id=g.pet_type==='horse'?G.horseSpriteId(g.horse):g.breed_id,A=G.D.sprites?.animals?.[id];if(!A)continue;
      this.faunaKeys ||= {};const k=this.faunaKeys[id]??=registerAnimal(this,id,A);if(!k)continue;
      const sp=sprites[g.id] ||= this.add.sprite(x,y,k,'idle_0').setOrigin(.5,.9).setScale(A.size/A.px);
      sp.setPosition(x,y).setDepth(y).setVisible(true);sp.play(k+':idle',true);active.add(g.id);
    }
    for(const [id,sp] of Object.entries(sprites))if(!active.has(id)){sp.destroy();delete sprites[id];}
  }
  updateHomeDogs(time) {                                                  // v0.17.1: dogs you sent to a house wait by its door; v0.39.1.2: any companion, any property, outside or inside
    const list = G.dogsAtHome(), S = G.S, here = G.homeAt(Math.floor(S.pos.x / T), Math.floor(S.pos.y / T)), inRank = {};
    for (const { id, plot } of list) {
      const sp = this.dogSprite(id); if (!sp) continue;
      const hm = G.petInside(id) ? G.homeOfDest(plot) : null; let tx, ty, i = 0;
      if (hm) {
        if (here?.id !== hm.id) { sp.setVisible(false); sp.homed = false; continue; }          // inside pets are only drawn while you are in that home
        const r = inRank[hm.id] = (inRank[hm.id] ?? -1) + 1, spots = this.indoorSpots(hm), pt = spots.length ? spots[r % spots.length] : { x: (hm.origin[0] + hm.enter[0]) * T, y: (hm.origin[1] + hm.enter[1]) * T };
        i = r; tx = pt.x + Math.sin(time / 1900 + r * 2.1) * 12; ty = pt.y + Math.cos(time / 2300 + r * 1.7) * 6;
      } else {
        if (here) { sp.setVisible(false); continue; }
        const pt = this.destPoint(plot, id); i = this.destMates(plot).indexOf(id); tx = pt.x + Math.sin(time / 2100 + i * 1.9) * 9; ty = pt.y + Math.cos(time / 2700 + i * 1.3) * 3;
      }
      if (Math.hypot(tx - S.pos.x, ty - S.pos.y) > 900) { sp.setVisible(false); continue; }
      if (!sp.homed) { sp.setPosition(tx, ty); sp.homed = true; }
      sp.setFlipX(Math.cos(time / 2100 + i * 1.9) > 0); sp.setPosition(tx, ty).setDepth(ty).setVisible(true);
      if (sp.anims?.currentAnim?.key !== sp.hk + ':idle') sp.play(sp.hk + ':idle', true);
    }
    for (const [id, sp] of Object.entries(this.dogS || {})) if (!G.dogHome(id)) sp.homed = false;
    for (const w of G.dogsWaiting()) {                                        // v0.18.0: a dog told to wait stays put until you call
      const sp = this.dogSprite(w.id); if (!sp) continue;
      if (Math.hypot(w.x - S.pos.x, w.y - S.pos.y) > 900) { sp.setVisible(false); continue; }
      const kk = w.x + ',' + w.y; if (sp.safeKey !== kk) { sp.safeKey = kk; sp.safeAt = this.safeSpot(w.x, w.y); } const q = sp.safeAt; sp.setPosition(q.x, q.y).setDepth(q.y).setVisible(true); if (sp.anims?.currentAnim?.key !== sp.hk + ':idle') sp.play(sp.hk + ':idle', true);
    }
  }
  estateDoor(b) {                                                          // v0.38.14: a Golden Society estate on the street
    if (G.estateOwned(b.estate)) { const hm = G.homeFor(b.estate); if (hm) return homeDoor(this, hm, { label: 'Estates page', run: () => openMenu('estates') }); return dialog([[b.keeper, `Welcome to ${b.name}. The books, the bed and the shop are in your Estates page.`]], () => openMenu('estates')); }
    dialog(b.lines.map(l => [b.keeper, l]));
  }
  // v0.43.3 pets in the water: a dog or cat follows you in and swims in a style of its own (chosen from its name), low in the water with a ripple
  swimPet(sp, time, kind, id, slot) {
    const S = G.S, h = [...String(id)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7), style = h % 3, mv = this.moving, dt = Math.min(0.05, (time - (sp.lt || time)) / 1000); sp.lt = time;
    const side = slot ? 1 : -1, tx = S.pos.x + side * (kind === 'cat' ? 26 : 24) + Math.sin(time / 900 + h) * 5, ty = S.pos.y + 9 + (kind === 'cat' ? 3 : 0) + Math.cos(time / 1100 + h) * 3;
    if (sp.gx === undefined || !sp.swimPose) { sp.gx = sp.visible ? sp.x : S.pos.x + side * 20; sp.gy = sp.visible ? sp.y : S.pos.y + 10; sp.swimAt = time; }
    const k = Math.min(1, dt * 7); sp.gx += (tx - sp.gx) * k; sp.gy += (ty - sp.gy) * k; if (Math.hypot(S.pos.x - sp.gx, S.pos.y - sp.gy) > 360) { sp.gx = tx; sp.gy = ty; }
    if (!sp.swimPose) { sp.swimPose = true; sp.baseOY = sp.originY; sp.baseSX = sp.scaleX; sp.baseSY = sp.scaleY; this.splash(sp.gx, sp.gy); }
    const t = time - sp.swimAt, enter = t < 900 ? Math.exp(-t / 280) * Math.sin(t / 90) * 6 : 0, ph = time / (mv ? 150 : 520) + h, fw = sp.frame.realWidth, fh = sp.frame.realHeight;
    let ang = 0, bob = 0, cutK = kind === 'cat' ? 0.58 : 0.64;
    if (kind === 'dog') {
      if (style === 0) { ang = Math.sin(ph) * (mv ? 5 : 2); bob = Math.sin(time / (mv ? 120 : 480)) * (mv ? 1.6 : 2.2); }                         // a steady dog paddle, chin up
      else if (style === 1) { ang = Math.sin(ph * 0.7) * 3; bob = -Math.abs(Math.sin(time / (mv ? 260 : 700))) * 4; if (mv && time > (sp.nextHop || 0)) { sp.nextHop = time + 900; this.splash(sp.gx, sp.gy); } }   // a bouncer, hopping through the water
      else { ang = (sp.flipX ? -1 : 1) * (14 + Math.sin(ph * 0.5) * 6); bob = Math.sin(time / 640) * 2.4; cutK = 0.7; }                         // a lazy floater, leaning over
    } else {
      if (style === 0) { ang = Math.sin(ph * 1.4) * 2; bob = Math.sin(time / (mv ? 95 : 360)) * (mv ? 1.1 : 1.6); cutK = 0.5; }                // a low, fast glide
      else if (style === 1) { ang = Math.sin(ph) * 6; bob = Math.sin(time / 150) * 1.4; }                                                    // a flustered paddler
      else { ang = -4 + Math.sin(ph * 0.8) * 3; bob = Math.sin(time / 520) * 2; cutK = 0.56; if (time > (sp.nextShake || 0)) { sp.nextShake = time + 6500 + (h % 3000); sp.shakeUntil = time + 320; } if (time < (sp.shakeUntil || 0)) ang += Math.sin(time / 28) * 12; }   // chin-up, and a shake now and then
    }
    sp.setCrop(0, 0, fw, fh * cutK); sp.setAngle(ang);
    sp.setPosition(sp.gx, sp.gy - 3 + bob + enter).setDepth(sp.gy + 2).setVisible(true); this.horseFace?.(sp, mv);
    if (time > (sp.nextRip || 0)) { sp.nextRip = time + (mv ? 420 : 900); const r = this.add.ellipse(sp.gx, sp.gy + 5, 18, 7, 0xffffff, 0).setStrokeStyle(1.2, 0xffffff, 0.55).setDepth(sp.gy - 1); this.tweens.add({ targets: r, scaleX: 1.9, scaleY: 1.9, alpha: 0, duration: 800, onComplete: () => r.destroy() }); }
    const idle = sp.hk + ':idle'; if (sp.anims?.currentAnim?.key !== idle && this.anims.exists(idle)) sp.play(idle, true);
  }
  endPetSwim(sp) { if (!sp?.swimPose) return; sp.swimPose = false; sp.setCrop(); sp.setAngle(0); if (sp.baseSX !== undefined) sp.setScale(sp.baseSX, sp.baseSY); }
  boatPassenger(sp, time, slot) {                                         // v0.38.12: a dog or cat sits in the boat and does nothing
    const S = G.S, x = S.pos.x + (slot ? 14 : -14), y = S.pos.y + 6;
    sp.gx = x; sp.gy = y; sp.setPosition(x, y - 4 + Math.sin(time / 420 + slot) * 1.2).setDepth(S.pos.y + 2).setVisible(true);
    const idle = sp.hk + ':idle'; if (sp.anims?.currentAnim?.key !== idle && this.anims.exists(idle)) sp.play(idle);
  }
  updatePets(time) {                                                       // v0.18.4: the cat (lazy, 20% scrappy) and the eagle (flies, 60% fierce)
    if (G.underwater()) return; const S = G.S, P = G.PETS();
    for (const k of ['cat', 'eagle']) {
      const id = G.petOutId(k); if (!id) continue; const sp = this.dogSprite(id); if (!sp) continue;
      /* v0.38.12: cats sit quietly in the boat */ if (this.sailing && k === 'cat') { this.boatPassenger(sp, time, 1); continue; } if (k === 'cat') { if (this.swimming) { this.swimPet(sp, time, 'cat', id, 1); continue; } this.endPetSwim(sp); } /* v0.43.3: cats swim too */ const tr = G.petDef(id)?.traits, night = !G.inHours(G.hourNow(), [6, 19]), cfg = tr ? { ...P[k], hit: Math.round(tr.hit * (night && tr.nightHit ? tr.nightHit : 1)), everyMs: tr.everyMs, huntRange: tr.huntRange } : P[k];   // v0.24.6: wild cats bring their own traits
      if (sp.gx === undefined) { sp.gx = sp.visible ? sp.x : S.pos.x - 26; sp.gy = sp.visible ? sp.y : S.pos.y + 10; }
      const dt = Math.min(0.05, (time - (sp.lt || time)) / 1000); sp.lt = time;
      if (Math.hypot(S.pos.x - sp.gx, S.pos.y - sp.gy) > (this.sailing ? 260 : 520)) { sp.gx = S.pos.x; sp.gy = S.pos.y; }
      if (time > (sp.decideAt || 0)) { sp.decideAt = time + 3500; sp.engage = Math.random() < (tr?.aggro ?? P.aggro[k]); }    // how often it joins a fight
      let tgt = null, tx, ty, mode = 'follow', bd = this.sailing ? Math.min(cfg.huntRange, 200) : cfg.huntRange;   // at sea the eagle hunts closer and returns to you more often
      if (!this.sailing && sp.scoutUntil > this.time.now) { const a = sp.scoutDir || 0; tx = S.pos.x + Math.cos(a) * (sp.fishing ? 0 : 240); ty = S.pos.y + Math.sin(a) * (sp.fishing ? 0 : 240); mode = 'scout'; if (sp.fishing) { tx = S.pos.x + 30; ty = S.pos.y; } } else {
        sp.fishing = false;
        if (sp.engage) {
          for (const sl of this.slimes) { if (!this.allyHostile(sl)) continue; const d = Math.hypot(sl.x - S.pos.x, sl.y - S.pos.y); if (d < bd) { bd = d; tgt = sl; } }
          if (tgt) mode = 'slime'; else if (!this.sailing && (k === 'eagle' || tr?.game)) { for (const a of this.fauna) { if (a.def.tend || a.hp <= 0) continue; const d = Math.hypot(a.x - S.pos.x, a.y - S.pos.y); if (d < bd) { bd = d; tgt = a; } } if (tgt) mode = 'game'; }
        }
        if (tgt && this.sailing && Math.hypot(tgt.x - S.pos.x, tgt.y - S.pos.y) > 170) { tgt = null; mode = 'follow'; }   // v0.39.4.1: at sea the eagle only takes foes close to the boat, so it never chases off across the water
        if (tgt) { tx = tgt.x; ty = tgt.y; }
        else if (this.sailing && k === 'eagle') { const a = time / 1700; tx = S.pos.x + Math.cos(a) * 70; ty = S.pos.y - 18 + Math.sin(a) * 28; }   // and otherwise glides in a slow loop over the boat
        else { const p = this.trailAt((G.partyIds().length + (k === 'cat' ? 3.4 : 3)) * G.followerGap()); tx = p.x + (k === 'cat' ? -12 : 14); ty = p.y + (k === 'cat' ? 10 : -6); }
      }
      const dx = tx - sp.gx, dy = ty - sp.gy, d = Math.hypot(dx, dy), stop = mode === 'follow' ? (k === 'cat' ? 18 : (this.sailing && k === 'eagle' ? 3 : 10)) : 22; let moved = false;
      if (d > stop) { const sp2 = SPEED * (k === 'eagle' ? 1.7 : (tr?.speed ?? 1) * (mode === 'follow' ? 1.05 : 1.5)), m = Math.min(d, Math.min(sp2, d * 6) * dt); sp.gx += dx / d * m; sp.gy += dy / d * m; moved = true; if (Math.abs(dx) > 2) sp.setFlipX(dx > 0); }
      const hover = k === 'eagle' ? cfg.hover + Math.sin(time / 260) * 4 : 0;
      sp.setPosition(sp.gx, sp.gy - hover).setDepth(sp.gy + (k === 'eagle' ? 120 : 0)).setVisible(true); this.horseFace(sp, moved || k === 'eagle');
      if (k === 'cat' && !moved && !tgt) sp.setScale(sp.scaleX, (G.D.sprites.animals[id].size / G.D.sprites.animals[id].px) * (0.97 + Math.sin(time / 700) * .02));
      if (d <= stop && tgt && time >= (sp.hitAt || 0)) {
        sp.hitAt = time + cfg.everyMs; this.tweens.add({ targets: sp, y: sp.y - 5, duration: 80, yoyo: true });
        if (mode === 'slime') { tgt.by = null; this.hurtSlime(tgt, cfg.hit); } else {
          tgt.hp -= cfg.hit; this.float(tgt.x, tgt.y - 30, '-' + cfg.hit, '#fff'); tgt.s.setTintFill(0xffffff); this.time.delayedCall(90, () => tgt.s.active && tgt.s.clearTint());
          if (tgt.hp <= 0) { const i = this.fauna.indexOf(tgt); if (i >= 0) this.fauna.splice(i, 1); this.tweens.add({ targets: tgt.s, alpha: 0, scaleY: 0.2, duration: 240, onComplete: () => tgt.s.destroy() }); const drops = G.huntDrops(tgt.kind); this.float(tgt.x, tgt.y - 44, drops.map(q => `+${q.n} ${G.item(q.item).name}`).join(', ') || 'nothing', '#ffe08a'); refreshHud(); }
        }
      }
    }
  }
  strayCat(c) {                                                            // a stray or house cat in the world (one sprite per cat)
    this.catS ||= {}; if (this.catS[c.id]) return this.catS[c.id]; const A = G.D.sprites?.animals?.[c.breed]; if (!A) return null;
    this.faunaKeys ||= {}; const k = this.faunaKeys[c.breed] ??= registerAnimal(this, c.breed, A); if (!k) return null;
    const sp = this.add.sprite(c.x * T + 16, c.y * T + 24, k, 'idle_0').setOrigin(0.5, 0.9).setScale(A.size / A.px); sp.play(k + ':idle'); sp.hk = k; sp.setDepth(c.y * T + 24); sp.setFlipX(c.x % 2 === 0); return (this.catS[c.id] = sp);
  }
  updateStrays(time) {
    const S = G.S; this.stray = []; const visible=new Set();
    for (const [list, house] of [[G.strays(), false], [G.houseCats(), true], [G.regionalPets(), true]]) for (const c of list) {
      const near=Math.hypot(c.x*T+16-S.pos.x,c.y*T+24-S.pos.y)<900&&(house||G.catAvailable(c));
      if(!near)continue;
      const sp=this.strayCat(c);if(!sp)continue;
      sp.setVisible(true);visible.add(c.id);this.stray.push({def:c,house,sp});
    }
    for(const [id,sp] of Object.entries(this.catS||{}))if(!visible.has(id))sp.setVisible(false);
  }
  regionalOwnerTalk(n,c) {
    const owner=G.npcInfo(c.owner),kind=G.petDef(c.breed)?.name||G.petKind(c.breed);
    if(!owner||n.id!==owner.id)return;
    const why=G.regionalAdoptionWhy(c.id,n.id);
    if(why)return choose(n.name,c.name+' is my '+kind+'. '+why,[{id:'back',label:'Not now'}],()=>{});
    return choose(n.name,c.name+' trusts you. Would you like to give them a home?',[
      {id:'yes',label:'Adopt '+c.name},{id:'no',label:'Not now'}
    ],id=>{if(id!=='yes')return;const r=G.regionalAdopt(c.id,n.id);dialog([[n.name,r.msg]]);if(r.ok)refreshHud();});
  }
  catTalk(c, house) {
    if(c.regional){
      const owner=G.npcInfo(c.owner);const activeOwner=this.npcs.find(n=>n.id===c.owner&&n.s.visible&&Math.hypot(n.s.x-c.x*T-16,n.s.y-c.y*T-24)<160);
      const trust=G.regionalPetTrust(c);
      return choose(c.name,c.line+' Trust '+trust.count+'/'+trust.need+'.',[{id:'pet',label:'Get acquainted'},...(activeOwner?[{id:'ask',label:'Ask '+owner.name+' about adoption'}]:[]),{id:'x',label:'Leave'}],id=>{
        if(id==='pet')toast(G.catPet(c),'good');
        if(id==='ask')return this.regionalOwnerTalk(activeOwner,c);
      });
    }
                                                      // pet a stray or house cat, or take a stray home
    const L = G.PETS().lines, opts = [{ id: 'pet', label: 'Pet' }].concat(house ? [] : [{ id: 'adopt', label: 'Take home' }], [{ id: 'x', label: 'Leave' }]);
    choose(c.name, c.line, opts, id => {
      if (id === 'pet') { toast(G.catPet(c), 'good'); this.float(c.x * T + 16, c.y * T - 20, '♥', '#ff9db4'); if (house && (G.S.pets.petted[c.id] || 0) === (G.PETS().petNeed || 3)) this.tip('cat_' + c.id, `${c.name} trusts you now. Ask the owner about adopting.`); }
      else if (id === 'adopt') { const r = G.catAdopt(c, false); toast(r.msg, r.ok ? 'good' : ''); refreshHud(); }
    });
  }
  catOwnerTalk(n, c) {
    const L = G.PETS().lines; dialog([[n.name, n.lines?.[0] || 'Hello.']], () => choose(n.name, `Would you like to adopt ${c.name}?`, [{ id: 'ask', label: `Ask to adopt ${c.name}` }, { id: 'x', label: 'Not now' }], id => { if (id !== 'ask') return; const r = G.catAdopt(c, true); dialog([[n.name, r.msg]]); if (r.ok) refreshHud(); }));
  }
  updateDog(time) {                                                        // follows you, fights slimes, hunts wild animals and fetches drops
    const S = G.S, b = G.dogOut(); for (const [id, s] of Object.entries(this.dogS || {})) if ((!b || id !== b.id) && !G.petOutIds().includes(id) && !G.dogHome(id) && !G.dogSpot(id)) s.setVisible(false);
    if (!b || G.underwater()) return; const sp = this.dogSprite(b.id); if (!sp) return;
    if (this.sailing) { this.boatPassenger(sp, time, 0); return; }   // v0.38.12: dogs ride along quietly
    if (this.swimming) { this.swimPet(sp, time, 'dog', b.id, 0); return; }   // v0.43.3: dogs swim beside you, each in its own style
    this.endPetSwim(sp);
    const cfg = G.dogBehavior(b.id), dt = Math.min(0.05, (time - (this.lastDt || time)) / 1000); this.lastDt = time;
    if (!sp.visible) sp.setPosition(S.pos.x - 20, S.pos.y + 6);
    if (Math.hypot(S.pos.x - sp.x, S.pos.y - sp.y) > 420) sp.setPosition(S.pos.x, S.pos.y);
    let tx, ty, mode = 'follow', tgt = null;
    const dr = this.drop;
    if (dr && Math.hypot(dr.x - sp.x, dr.y - sp.y) < cfg.fetchRange) { tx = dr.x; ty = dr.y; mode = 'fetch'; }
    else {
      let bd = cfg.huntRange;
      for (const sl of this.slimes) { if (sl.hp <= 0) continue; const d = Math.hypot(sl.x - S.pos.x, sl.y - S.pos.y); if (d < bd) { bd = d; tgt = sl; } }
      if (tgt) mode = 'slime'; else {
        for (const a of this.fauna) { if (a.def.tend || a.hp <= 0) continue; const d = Math.hypot(a.x - S.pos.x, a.y - S.pos.y); if (d < bd) { bd = d; tgt = a; } }
        if (tgt) mode = 'game';
      }
      if (tgt) { tx = tgt.x; ty = tgt.y; }
    }
    if (mode === 'follow') { const p = this.trailAt((G.partyIds().length + 2.2 * cfg.followGap) * G.followerGap()); tx = p.x + 10; ty = p.y + 8; }
    const dx = tx - sp.x, dy = ty - sp.y, d = Math.hypot(dx, dy), stop = mode === 'fetch' ? 10 : mode === 'follow' ? 8 : 22;
    let moved = false;
    if (d > stop) { const m = Math.min(d, Math.min(SPEED * (mode === 'follow' ? cfg.followSpeed : mode === 'fetch' ? cfg.fetchSpeed : cfg.chaseSpeed), d * 7) * dt); sp.x += dx / d * m; sp.y += dy / d * m; moved = true; if (Math.abs(dx) > 2) sp.setFlipX(dx > 0); }
    sp.setDepth(sp.y).setVisible(true); this.horseFace(sp, moved);
    if (d > stop) return;
    if (mode === 'fetch') {
      const r = G.claimLoot(dr.loot); this.clearDrop(); toast(`${G.dogName(b.id)} fetched: ${r.label}`, 'good'); this.float(sp.x, sp.y - 44, r.label, '#ffe08a'); refreshHud();
    } else if (tgt && time >= (sp.hitAt || 0)) {
      sp.hitAt = time + cfg.everyMs; this.tweens.add({ targets: sp, y: sp.y - 5, duration: 80, yoyo: true });
      if (mode === 'slime') { tgt.by = null; this.hurtSlime(tgt, cfg.hit); } else {
        tgt.hp -= cfg.hit; this.float(tgt.x, tgt.y - 30, '-' + cfg.hit, '#fff'); tgt.s.setTintFill(0xffffff); this.time.delayedCall(90, () => tgt.s.active && tgt.s.clearTint());
        if (tgt.hp <= 0) {
          const i = this.fauna.indexOf(tgt); if (i >= 0) this.fauna.splice(i, 1);
          this.tweens.add({ targets: tgt.s, alpha: 0, scaleY: 0.2, duration: 240, onComplete: () => tgt.s.destroy() });
          const drops = G.huntDrops(tgt.kind); this.float(tgt.x, tgt.y - 44, drops.map(q => `+${q.n} ${G.item(q.item).name}`).join(', ') || 'nothing', '#ffe08a'); refreshHud();
        }
      }
    }
  }
  horseFace(sp, moving, byInput = false) {
    const k = sp.hk + ':' + (moving ? 'walk' : 'idle'); if (sp.anims?.currentAnim?.key !== k) sp.play(k, true);
    if (byInput && sp.visible && this.moving) { const vx = (this.keys.D.isDown || this.keys.RIGHT.isDown ? 1 : 0) - (this.keys.A.isDown || this.keys.LEFT.isDown ? 1 : 0) + UI.joy.x; if (Math.abs(vx) > 0.1) sp.setFlipX(vx > 0); }
  }
  trailAt(dist) {
    const tr = this.trail; let rem = dist;
    for (let i = tr.length - 1; i > 0; i--) {
      const a = tr[i], b = tr[i - 1], seg = Math.hypot(a.x - b.x, a.y - b.y);
      if (rem <= seg) { const f = seg ? rem / seg : 0; return { x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f }; }
      rem -= seg;
    }
    return tr[0] || { x: G.S.pos.x, y: G.S.pos.y };
  }
  allyContext() { return {now:G.nowMin(),hour:G.hourNow(),mode:this.sailing||this.swimming?'boat':G.underwater()?'dive':'land',extra:m=>!(m.cfg.keyHunt&&!m.provoked&&!(G.S.inv.coral_key>0||G.S.inv.scarlet_key>0))&&!(m.cfg.jungle&&m.cfg.tier==='common'&&G.songBuff('calmJungle')>0)&&!(!m.provoked&&!m.cfg.dboss&&G.hasPerk('calm')&&(G.RP().calm.tiers||[]).includes(m.cfg.tier))}; }
  allyHostile(m,ctx=this.allyContext()) { return hostileTarget(m,ctx); }
  updateFollowers(time) {
    const S = G.S, tr = this.trail, last = tr[tr.length - 1], dt = Math.min(0.05, (time - (this.lastFt || time)) / 1000); this.lastFt = time;
    if (!last || Math.hypot(S.pos.x - last.x, S.pos.y - last.y) >= 5) { tr.push({ x: S.pos.x, y: S.pos.y }); if (tr.length > 160) tr.shift(); }
    const party = G.partyIds(), ctx=this.allyContext(), settings=S.followers.settings;
    for (const n of this.npcs) {
      const def = G.followerDef(n.id); if (!def) continue;
      const idx = party.indexOf(n.id);
      if (idx >= 0) {
        if (n.fstate !== 'party') { n.s.setAngle(0); n.act = null; n.wTarget = null; n.rx = undefined; n.ry = undefined; }
        n.fstate = 'party';
        if (n.id === 'bryn' && this.flying) { n.fx = S.pos.x; n.fy = S.pos.y; n.walking = 0; n.s.setPosition(S.pos.x, S.pos.y + 6 + Math.sin(time / 170) * 3).setDepth(S.pos.y + 1).setVisible(true).setFlipX(this.player.flipX).setAlpha(1); continue; }   // v0.40.9.5
        if (this.sailing || this.swimming) {                                     // they ride along in the boat, or swim beside you
          const sw = this.swimming; n.fx = sw ? S.pos.x + (idx % 2 ? 1 : -1) * (20 + 14 * Math.floor(idx / 2)) : S.pos.x + (idx - 1) * 12; n.fy = S.pos.y + (sw ? 8 + (idx % 2) * 3 : 2 + (idx % 2) * 3); n.walking = 0;
          n.s.setPosition(n.fx, n.fy - (sw ? 4 : 10) + Math.sin(time / 420 + idx) * 1.5).setDepth(S.pos.y + 1 + idx).setVisible(true); n.baseY = n.s.y;   // v0.43.3: the swim animation starts from this each frame, so it never piles up when the world is paused (the magic wheel)
          if (n.wpn) n.wpn.setPosition(n.s.x + 15, n.s.y - 6).setDepth(n.s.y + 1).setVisible(true);
          if (def.role === 'combat') this.followerFight(n, def, time,ctx);
          continue;
        }
        if (n.fx === undefined || n.fstate0 !== 'party') { n.fx = n.s.x; n.fy = n.s.y; }
        n.fstate0 = 'party';
        const rank = this.trailAt((idx + 1) * G.followerGap(n.id));
        const goal=n.charge&&n.charge.target.hp>0?{x:n.charge.target.x,y:n.charge.target.y,target:n.charge.target}:def.role==='combat'&&!n.downUntil&&G.compShown(n.id)&&followerPattern(settings)!=='hold'?meleeGoal(this.slimes,{x:n.fx,y:n.fy},S.pos,settings,G.followerWeapon(n.id),ctx):null;
        const chase=goal&&this.allyHostile(goal.target,ctx)&&Math.hypot(n.fx-S.pos.x,n.fy-S.pos.y)<(n.charge?420:300);
        const p=chase?{x:goal.x,y:goal.y-4}:rank, dx=p.x-n.fx,dy=p.y+4-n.fy,d=Math.hypot(dx,dy);
        if (d > 300) { n.fx = p.x; n.fy = p.y + 4; }                            // far behind (a load or a long sleep): rejoin at once
        else if (d > 5) {                                                       // a deadband and a speed cap, so they glide instead of jittering
          const m = Math.min(d, Math.min(SPEED * (n.charge ? 2.1 : 1.15), d * 7) * dt);
          if(chase){const body={x:n.fx,y:n.fy};this.moveBody(body,dx/d*m,dy/d*m);n.fx=body.x;n.fy=body.y;}else{n.fx += dx / d * m; n.fy += dy / d * m;} n.walking = time;
          if (Math.abs(dx) > 2) n.s.setFlipX(dx < 0);
        }
        const bob = n.walking && time - n.walking < 120 ? Math.abs(Math.sin(time / 90)) * 2 : 0;
        if (n.downUntil && (time > n.downUntil || G.townOfTile(Math.floor(S.pos.x / T), Math.floor(S.pos.y / T)))) { n.downUntil = 0; this.float(n.s.x, n.s.y - 50, 'back on their feet', '#9be39b'); }
        const shown = G.compShown(n.id); n.s.setPosition(n.fx, n.fy - bob).setDepth(n.fy).setVisible(shown).setAlpha(n.downUntil ? 0.45 : 1);
        if (n.wpn) n.wpn.setPosition(n.s.x + (n.s.flipX ? -15 : 15), n.s.y - 6).setDepth(n.s.y + 1).setVisible(shown).setFlipX(n.s.flipX);
        if (def.role === 'combat') this.followerFight(n, def, time);
        if (def.heal) this.followerHeal(n, def, time);
        if (def.power) this.followerPower(n, def, time);
        this.followerBanter(n, def, time);
        if (def.charge) this.followerCharge(n, def, time, ctx);
        if (def.bomb) this.followerBomb(n, def, time, ctx);   // v0.43.1: Wilma Portia's odd explosives
        if (idx === 0) this.pairBanter(time);
      } else {
        n.fstate0 = '';
        const wait = G.waitingAt(n.id), slot = wait ? G.residentSlot(n.id) : null, want = wait ? 'wait:' + wait + (slot ? ':in:' + slot.room + ':' + slot.x + ':' + slot.y + ':' + (G.S.household.activity[n.id] || '') : ':out:' + this.destMates(wait).join(',')) : 'home';
        if (wait) { n.s.setVisible(true).setAlpha(1); n.rx = undefined; n.ry = undefined; n.w = null; }
        if (n.fstate !== want) {
          n.fstate = want; const spot = slot ? { x: slot.x, y: slot.y } : wait ? this.waitSpot(n.id) : null;   // v0.38.16: residents inside follow the day
          const x = spot ? spot.x : n.x * T + 16, y = spot ? spot.y : n.y * T + 28;   // a lost property sends them home
          n.s.setPosition(x, y).setDepth(y); if (n.wpn) n.wpn.setPosition(x + 15, y - 6).setDepth(y + 1);
          n.act = slot ? residentActivity(n.id) : null; n.s.setAngle(n.act?.verb === 'sleeping' || n.act?.verb === 'napping' ? 85 : 0); n.wTarget = null;   // v0.38.18
          if (!spot) this.updateQuestNpcs(); else n.s.setVisible(true);
        }
        if (slot) { n.s.setPosition(slot.x, slot.y).setDepth(slot.y); if (n.wpn) n.wpn.setPosition(slot.x + 15, slot.y - 6).setDepth(slot.y + 1); }
        if (n.wpn) n.wpn.setVisible(n.s.visible);
        if (n.act && time > (n.fxAt || 0) && Math.hypot(n.s.x - S.pos.x, n.s.y - S.pos.y) < 520) { n.fxAt = time + 3200 + (n.id.length % 5) * 400; this.float(n.s.x, n.s.y - 44, n.act.sym, '#ffe9a0'); }
      }
    }
  }
  followerKnock(chance) {                                                  // jungle hits can knock out a fighter or medic; they never die
    const K = G.D.followers.jungleKnock || { chance: 0.18, ms: 90000 };
    if (Math.random() > (chance ?? K.chance)) return;
    const pool = this.npcs.filter(n => G.partyIds().includes(n.id) && ['combat', 'medic'].includes(G.followerDef(n.id)?.role) && !n.downUntil);
    const n = pool[Math.floor(Math.random() * pool.length)]; if (!n) return;
    n.downUntil = this.time.now + K.ms; this.float(n.s.x, n.s.y - 50, 'knocked out', '#ffb3a6');
    if (!G.S.tips.knockWarn) { G.S.tips.knockWarn = 1; lumen(`${n.name.split(' ')[0]} is knocked out. They never die: they get up at a camp, hut or town, or after a while.`, 7000); }
  }
  // v0.33.1 reef fish pets: one fish swims beside you underwater. Bold fish hit the nearest hostile foe, calm fish now and then find a reef good.
  updateFish(time) {
    const S=G.S,id=G.petOutId('fish'),here=G.homeAt(Math.floor(S.pos.x/T),Math.floor(S.pos.y/T));
    const tankId=here?.estate&&G.fishAquariumOccupant(G.homeDest(here));
    if(tankId){
      const pt=this.indoorSpots(here)[0]||{x:(here.origin[0]+here.enter[0])*T,y:(here.origin[1]+here.enter[1])*T};
      if(!this.fishTank||this.fishTank.fid!==tankId||this.fishTank.home!==here.id){
        this.fishTank?.destroy();const tank=this.add.rectangle(0,0,52,36,0x347d8d,.8).setStrokeStyle(2,0xd9c691),fish=this.add.image(0,0,'fishpet_'+tankId).setScale(.29);
        this.fishTank=this.add.container(pt.x,pt.y,[tank,fish]);this.fishTank.fid=tankId;this.fishTank.home=here.id;
      }
      this.fishTank.setVisible(true).setDepth(pt.y+1);this.fishTank.list[1].x=Math.sin(time/650)*5;
    }else if(this.fishTank){this.fishTank.destroy();this.fishTank=null;}
    const sea=(this.sailing||this.swimming)&&G.fishWaterAt(S.pos.x,S.pos.y),dive=G.underwater()&&!this.sailing;   // v0.43.3: the fish companion swims beside you too
    const show=!!id&&G.fishOn()&&(sea||dive)&&this.textures.exists('fishpet_'+id);
    if(!show){if(this.fishSp)this.fishSp.setVisible(false);return;}
    const d=G.petDef(id),b=G.fishBehavior(id),key='fishpet_'+id;
    if(!this.fishSp||this.fishSp.fid!==id){this.fishSp?.destroy();this.fishSp=this.add.image(S.pos.x,S.pos.y,key).setScale((d.size||44)/120);this.fishSp.fid=id;this.fishPuffUntil=0;this.fishFindAt=time+Math.round(b.findMs*2/3);}
    const sp=this.fishSp;let tx=S.pos.x-35+Math.cos(time/1100)*10,ty=S.pos.y+(sea?16:-22)+Math.sin(time/380)*4;
    if(sea&&!G.fishWaterAt(tx,ty)){tx=S.pos.x;ty=S.pos.y;}
    let x=sp.x+(tx-sp.x)*b.follow,y=sp.y+(ty-sp.y)*b.follow;
    if(!sp.visible||Math.hypot(x-S.pos.x,y-S.pos.y)>180||(sea&&!G.fishWaterAt(x,y))){x=tx;y=ty;}
    const pose=Math.floor(time/210)%3,texture=id==='fish_pufferfish'&&time<(this.fishPuffUntil||0)?key+'_puff':key+(pose?'_'+pose:'');
    if(sp.texture.key!==texture)sp.setTexture(texture);
    sp.setVisible(true).setPosition(x,y).setDepth(S.pos.y+2).setFlipX(S.pos.x<sp.x);
    { const hh=[...String(id)].reduce((a,c)=>(a*31+c.charCodeAt(0))>>>0,5), tm=d.temper||'calm', moving=this.moving;   // v0.43.3: each fish swims in its own style beside you
      const wig=tm==='bold'?Math.sin(time/(110+hh%40))*(14+hh%6):tm==='shy'?Math.sin(time/(260+hh%80))*7:Math.sin(time/(190+hh%60))*(9+hh%5);
      sp.setAngle(this.swimming?wig:0); if(this.swimming){ const dart=tm==='bold'&&time%4200<260?Math.sin(time%4200/260*Math.PI)*14:0; sp.x+=(S.pos.x<sp.x?-1:1)*dart*0.2; sp.y+=Math.sin(time/(300+hh%120))*(moving?0.6:0.9)-(tm==='shy'?0.15:0); if(time>(sp.nextBub||0)){sp.nextBub=time+1100+hh%700;const bb=this.add.circle(sp.x,sp.y-4,1.8,0xe8f8ff,.75).setDepth(sp.y+3);this.tweens.add({targets:bb,y:bb.y-20,alpha:0,duration:900,onComplete:()=>bb.destroy()});} } }
    if(b.hit&&G.fishCanAttack(id,time-(this.lastCombatAt??-Infinity)<4000)&&time>(this.fishHitAt||0)){
      let best=null,bd=b.reach;for(const m of this.slimes){if(!this.allyHostile(m)||!(sea?m.cfg.sea:m.cfg.reef)||(d.temper==='calm'&&Math.hypot(m.x-S.pos.x,m.y-S.pos.y)>80))continue;const q=Math.hypot(m.x-sp.x,m.y-sp.y);if(q<bd){bd=q;best=m;}}
      if(best){this.fishHitAt=time+b.attackMs;this.hitSrc='pet';this.hurtSlime(best,b.hit);if(id==='fish_pufferfish')this.fishPuffUntil=time+650;this.float(sp.x,sp.y-20,G.petName(id)+'!','#8ad8ff');}
    }
    if(d?.finds&&time>(this.fishFindAt||0)){this.fishFindAt=time+b.findMs;const f=G.fishFind(id);if(f){this.float(sp.x,sp.y-24,G.petName(id)+' found '+(G.item(f)?.name||f),'#9fe8c8');refreshHud();}}
  }
  // v0.33 signature powers of the Thatch siblings (data: follower.power). Automatic, on a cooldown, no extra buttons.
  followerPower(n, def, time) {
    if (this.riftTrial) return;   // v0.46.32: followers can not interfere in a Rift Trial
    const rk = G.ketakRank(), p0 = def.power, p = rk ? { ...p0, everyMs: Math.round(p0.everyMs * (1 - 0.12 * rk)), amount: Math.round((p0.amount || 0) * (1 + 0.25 * rk)), stunMs: Math.round((p0.stunMs || 0) * (1 + 0.25 * rk)), breakMs: Math.round((p0.breakMs || 0) * (1 + 0.25 * rk)) } : p0;   // v0.33.4: Ketak ranks
    if (n.downUntil || time < (n.powerAt || 0)) return;
    const S = G.S, ctx=this.allyContext(), foes = r => followerAuto(S.followers.settings)?this.slimes.filter(m => this.allyHostile(m,ctx) && Math.hypot(m.x-S.pos.x,m.y-S.pos.y)<r):[];
    const ring = (x, y, col) => { const c = this.add.circle(x, y, 12).setStrokeStyle(3, col).setDepth(9000); this.tweens.add({ targets: c, scale: 7, alpha: 0, duration: 700, onComplete: () => c.destroy() }); };
    if (p.kind === 'pulse') {                                            // Crystal Pulse: heals, clears poison; between fights it lights up the nearest unfound purple box
      if (S.hp < S.maxHp * 0.75 || S.status?.poison > 0) {
        n.powerAt = time + p.everyMs; G.curePoison(); S.hp = Math.min(S.maxHp, S.hp + p.amount); ring(S.pos.x, S.pos.y, 0x6ac8ff); this.float(S.pos.x, S.pos.y - 52, 'Crystal Pulse', '#8ad8ff'); refreshHud();
      } else if (time > (n.glyphAt || 0)) {
        n.glyphAt = time + 10000; let best = null, bd = 14 * T;
        for (const b of this.secrets || []) { if (G.secretFound(b.id)) continue; const d = Math.hypot(b.x * T - S.pos.x, b.y * T - S.pos.y); if (d < bd) { bd = d; best = b; } }
        if (best) { ring(best.x * T + 16, best.y * T + 16, 0x6ac8ff); this.float(best.x * T + 16, best.y * T - 20, 'glyph glows here', '#8ad8ff'); }
      }
    } else if (p.kind === 'dash') {                                       // Ketak Dash: a stone-fish drone stuns the nearest foe
      const t = foes(180).sort((a, b) => Math.hypot(a.x - S.pos.x, a.y - S.pos.y) - Math.hypot(b.x - S.pos.x, b.y - S.pos.y))[0]; if (!t) return;
      n.powerAt = time + p.everyMs; t.stunUntil = time + p.stunMs; t.s.setTint(0x8fb4ff); ring(t.x, t.y, 0xffe08a); this.float(t.x, t.y - 44, 'Ketak Dash', '#ffe08a');
    } else if (p.kind === 'ping') {                                       // Seismic Ping: armored and spiny foes lose their armor for a few seconds; camouflaged lurkers show up
      const t = foes(230).filter(m => m.cfg.maxHit || m.cfg.thorns || (m.cfg.aggro || 0) <= 48); if (!t.length) return;
      n.powerAt = time + p.everyMs; ring(n.s.x, n.s.y, 0xc8a070);
      for (const m of t) { m.exposedUntil = time + p.breakMs; this.float(m.x, m.y - 44, m.cfg.maxHit || m.cfg.thorns ? 'cracked' : '!', '#e8c890'); }
    } else if (p.kind === 'bulwark') {                                   // v0.36.6 Nao, Hold the Door: a slam that roots every foe close to you
      const t = foes(p.radius || 130); if (!t.length) return;
      n.powerAt = time + p.everyMs; ring(n.s.x, n.s.y, 0xe0c070); this.cameras.main.shake(120, 0.004); this.float(n.s.x, n.s.y - 50, 'Hold the Door', '#ffe0a0');
      for (const m of t) { m.stunUntil = time + p.stunMs; m.s.setTint(0xe0c070); }
    } else if (p.kind === 'shock') {                                       // v0.36.8 Jon, Voltgard Shock: a ring of current that stings and stuns
      const t = foes(p.radius || 120); if (!t.length) return;
      n.powerAt = time + p.everyMs; ring(n.s.x, n.s.y, 0xffe45a); this.float(n.s.x, n.s.y - 50, 'Voltgard Shock', '#ffe45a');
      for (const m of t) { m.by = null; m.stunUntil = time + p.stunMs; this.hurtSlime(m, p.amount); }
    } else if (p.kind === 'tea') {                                         // v0.36.6 Will, Gentleman's Rule: a quick cup between fights
      if (S.hp >= S.maxHp * 0.6 && !(S.status?.poison > 0)) return;
      n.powerAt = time + p.everyMs; G.curePoison(); S.hp = Math.min(S.maxHp, S.hp + p.amount); ring(S.pos.x, S.pos.y, 0xd8c070); this.float(S.pos.x, S.pos.y - 52, 'A cup, if you please', '#f0e0a0'); refreshHud();
    } else if (p.kind === 'flourish') {                                    // v0.36.6 Kana, Daybreak: a crescent through up to three foes
      const t = foes(p.radius || 160).sort((a, b) => Math.hypot(a.x - S.pos.x, a.y - S.pos.y) - Math.hypot(b.x - S.pos.x, b.y - S.pos.y)).slice(0, p.count || 3); if (!t.length) return;
      n.powerAt = time + p.everyMs; this.float(n.s.x, n.s.y - 50, 'Daybreak', '#ffd890');
      for (const m of t) { m.by = null; ring(m.x, m.y, 0xffd890); this.hurtSlime(m, p.amount); }
    } else if (p.kind === 'rune') {                                        // v0.46.26 Yu Ashmark, Rune Enchantments: in a fight he casts one of four timed buffs in turn. A cast only refreshes its own timer, so nothing stacks with itself.
      if (!foes(p.radius || 240).length) return;
      const rd = def.runes, order = p.order || Object.keys(rd), id = order[(n.runeI = ((n.runeI ?? -1) + 1) % order.length)], b = rd[id];
      n.powerAt = time + p.everyMs; G.castRune(id, b.ms || p.durationMs || 14000);
      const col = b.color || 0xc8d8f0, glow = (x, y, r) => { const c = this.add.circle(x, y, 10).setStrokeStyle(2, col).setDepth(9000); this.tweens.add({ targets: c, scale: r, alpha: 0, duration: 650, onComplete: () => c.destroy() }); };
      glow(S.pos.x, S.pos.y, 5); for (const f of this.npcs) if (f !== n && G.partyIds().includes(f.id) && f.s) glow(f.s.x, f.s.y, 4);   // blue and silver rings around the party, nothing that lingers
      n.s.setTint(0xcfe0ff); this.time.delayedCall(380, () => n.s.clearTint?.()); this.float(n.s.x, n.s.y - 54, b.name, '#cfe0ff');
    } else if (p.kind === 'encore') {                                      // v0.36.6 Misa, Encore: the song holds every nearby foe for a moment and warms you a little
      const t = foes(p.radius || 190); if (!t.length) return;
      n.powerAt = time + p.everyMs; ring(n.s.x, n.s.y, 0xffc0e0); this.float(n.s.x, n.s.y - 50, 'Encore!', '#ffd0f0');
      for (const m of t) { m.stunUntil = time + p.stunMs; m.s.setTint(0xffc0e0); }
      S.hp = Math.min(S.maxHp, S.hp + (p.amount || 0)); refreshHud();
    }
  }
  followerHeal(n, def, time) {
    if (this.riftTrial) return;   // v0.46.32: followers can not interfere in a Rift Trial
    if (n.downUntil) return;                                       // a medic patches you up now and then and clears poison
    if (time < (n.healAt || 0)) return;
    // Ignore malformed follower data instead of turning player HP into NaN.
    const heal = def.heal;
    if (!heal || !Number.isFinite(heal.amount) || heal.amount <= 0 || !Number.isFinite(heal.everyMs) || heal.everyMs <= 0) return;
    const S = G.S; if (S.hp >= S.maxHp && !(S.status?.poison > 0)) return;
    n.healAt = time + heal.everyMs;
    if (S.status?.poison > 0) { G.curePoison(); this.float(n.s.x, n.s.y - 50, 'cured', '#9be39b'); }
    if (S.hp < S.maxHp) { S.hp = Math.min(S.maxHp, S.hp + heal.amount); this.float(n.s.x, n.s.y - 50, `+${heal.amount} hp`, '#9be39b'); refreshHud(); }
  }
  followerFight(n, def, time,ctx=this.allyContext()) {
    if (this.riftTrial) return;   // v0.46.32: followers can not interfere in a Rift Trial
    const S=G.S,settings=S.followers.settings;
    if (!followerAuto(settings)||n.downUntil||time<(n.hitAt||0))return;
    const fw=G.followerWeapon(n.id),pattern=followerPattern(settings),range=fw?.ranged?Math.min(190,fw.reach):pattern==='hold'||this.sailing?90:Math.max(36,Math.min(60,fw?.reach||44));
    const best=selectFollowerTarget(this.slimes,n.s,S.pos,range,ctx);if(!best||!this.allyHostile(best,ctx))return;
    if(!fw?.ranged&&pattern!=='hold'&&!this.sailing&&!this.free(best.x,best.y,2,2))return;
    n.s.setFlipX(best.x<n.s.x);
    n.hitAt = time + def.everyMs * (fw?.ranged ? 1.2 : 1);
    if (fw?.ranged) { const c = this.add.circle(n.s.x, n.s.y - 14, 3.5, Phaser.Display.Color.HexStringToColor(fw.color || '#ffffff').color).setDepth(7000); this.tweens.add({ targets: c, x: best.x, y: best.y - 10, duration: 120, onComplete: () => c.destroy() }); }
    best.by = null;                                                // a follower's kill is not yours
    const h = G.followerDamage(n.id); this.hurtSlime(best, h.dmg,0,0,fw?.ranged?'ranged':'melee',weaponElements(fw)); if(best.cfg.dboss?.drake && fw?.fx?.burn && best.hp>0) this.hurtSlime(best,fw.fx.burn.dmg,0,0,'other',['fire']);
    if (h.crit) this.float(n.s.x, n.s.y - 50, 'crit!', '#ffd36a');
    if (def.twin && best.hp > 0) this.time.delayedCall(120, () => { if (followerAuto(G.S.followers.settings)&&G.partyIds().includes(n.id)&&!n.downUntil&&this.allyHostile(best)) this.hurtSlime(best, G.followerDamage(n.id).dmg,0,0,fw?.ranged?'ranged':'melee',weaponElements(fw)); });
    this.tweens.add({ targets: n.s, y: n.s.y - 4, duration: 80, yoyo: true });
    this.tweens.add({ targets: n.s, angle: n.s.flipX ? -9 : 9, duration: 90, yoyo: true });   // a quick lunge instead of a floating blade
  }
  // Followers chatter now and then with lines of their own (8 from the start, 4 more with kinship, 6 more with romance).
  // v0.40.9.7: a follower with `charge` (Onette) asks to rush a group of foes (or a few goblins), dashes in and hits hard, then calls for your help.
  followerCharge(n, def, time, ctx) {
    if (this.riftTrial) return;   // v0.46.32: followers can not interfere in a Rift Trial
    const c = def.charge, S = G.S; if (!c || !followerAuto(S.followers.settings) || n.downUntil || !G.compShown(n.id)) return;
    if (n.charge) {
      const t = n.charge.target;
      if (time > n.charge.until || t.hp <= 0) { const t0 = n.charge; n.charge = null; this.float(n.s.x, n.s.y - 50, 'help!', '#ffd36a'); subtitle(n.name.split(' ')[0], (n.chargeRom && c.callBackRomance ? c.callBackRomance : c.callBack)[Math.floor(Math.random() * c.callBack.length)], { kind: G.subKind(n.id) }); return; }
      if (time > n.charge.hitAt && Math.hypot(t.x - n.fx, t.y - n.fy) < 46) { n.charge.hitAt = time + 450; this.hitSrc = 'melee'; const h = G.followerDamage(n.id); t.by = null; this.hurtSlime(t, Math.max(2, Math.round(h.dmg * (c.mult || 1.6))), (t.x - n.fx) * 0.2, (t.y - n.fy) * 0.2, 'melee', []); this.tweens.add({ targets: n.s, angle: n.s.flipX ? -14 : 14, duration: 90, yoyo: true }); }
      return;
    }
    const rom = !!S.markbook?.met?.[n.id]?.bond?.romance;   // v0.43: Alice Guardian listens more once romanced
    if (time < (n.chargeCd || 0) || time < (this.chargeLook || 0)) return; this.chargeLook = time + 1200;
    const foes = this.slimes.filter(sl => sl.hp > 0 && !sl.cfg?.dboss && Math.hypot(sl.x - S.pos.x, sl.y - S.pos.y) < 280 && this.allyHostile(sl, ctx));
    const gob = foes.filter(sl => /goblin|goober/i.test((sl.kind || '') + ' ' + (sl.cfg?.name || ''))).length;
    if (foes.length < (c.minFoes || 3) && gob < (c.goblins || 2)) return;
    foes.sort((a, b) => Math.hypot(a.x - n.fx, a.y - n.fy) - Math.hypot(b.x - n.fx, b.y - n.fy));
    n.charge = { target: foes[0], until: time + (c.ms || 3200), hitAt: time }; n.chargeCd = time + (c.cooldownMs || 45000) * (rom ? c.listenMult || 1 : 1); n.chargeRom = rom;
    subtitle(n.name.split(' ')[0], (rom && c.askRomance ? c.askRomance : gob >= (c.goblins || 2) && c.askGoblins ? c.askGoblins : c.ask)[Math.floor(Math.random() * 3) % (gob >= (c.goblins || 2) && c.askGoblins ? c.askGoblins : c.ask).length], { kind: G.subKind(n.id) });
  }
  // ---------- v0.43.1 Natural Springs: a flat drinking stone at each spring, found when you pass, dipped when you swim ----------
  makeSprings() {
    this.springStones = []; for (const sp of G.springList()) { if (!sp.drinkTile) continue; const x = sp.drinkTile[0] * T + 16, y = sp.drinkTile[1] * T + 18;
      this.springStones.push(this.add.ellipse(x, y + 3, 24, 11, 0x6d7480).setDepth(y - 3), this.add.ellipse(x, y, 20, 9, 0xaab4c0).setDepth(y - 2), this.add.ellipse(x - 3, y - 1, 9, 3, 0xdfeaf4, 0.8).setDepth(y - 1)); }
    // v0.43.2: hot water is milky and warm; the bathhouse rooms get benches and lanterns
    const g = this.add.graphics().setDepth(3); g.fillStyle(0xe4f8ee, 0.2);
    const milk = (x0, y0, x1, y1) => { for (let ty = y0; ty <= y1; ty++) for (let tx = x0; tx <= x1; tx++) if (this.water[(ty + this.oy) * this.cols + tx]) g.fillRect(tx * T, ty * T, T, T); };
    for (const sp of G.springList()) if (sp.hot) milk(...sp.box); for (const b of G.bathList()) milk(...b.pool);
    for (const b of G.bathList()) { for (const [x, y, len] of b.benches) { this.add.rectangle(x * T + len * T / 2, y * T + 16, len * T, 16, 0x8a6038).setDepth(y * T + 8).setStrokeStyle(2, 0x5a3a22); this.add.rectangle(x * T + 10, y * T + 8, 14, 8, 0xf4f0e8).setDepth(y * T + 9); }
      for (const dx of [3, 20]) this.add.circle((b.origin[0] + dx) * T + 16, (b.origin[1] + 1) * T + 14, 6, 0xffd36a, 0.9).setDepth(9000); this.add.rectangle(b.exit[0] * T + 16, (b.exit[1] + 1) * T + 6, 52, 14, 0x6a4a2c).setDepth(2).setStrokeStyle(2, 0x3a2a1a); }
  }
  updateSprings(time) {
    if (time < (this.springAt || 0)) return; this.springAt = time + 900; const S = G.S; if (!S?.springs || G.inDungeon() || this.flying) return;
    const sp = G.springNear(S.pos.x, S.pos.y, 6 + G.springSense());
    if (sp && !S.springs.found[sp.id]) { const s = G.noteSpringFound(sp.id); if (s) { toast(s.hidden ? `A hidden spring: ${s.name}! A little gold and two bottles of spring water were tucked beside it.` : `A spring: ${s.name}. ${G.springsFound()} of ${G.springList().length} found.`, 'gold big'); this.tip('spring', 'A spring! Walk up to the flat stone and press the action button to drink. Or step into the water and swim. The Spring Log is on the Kingdom Status tab.'); } }
    const tx = Math.floor(S.pos.x / T), ty = Math.floor(S.pos.y / T), body = this.swimming ? G.waterBodyAt(tx, ty) : null, hot = G.isHotWater(body);
    if (body && body.drinkTile && !S.springs.dips[body.id]) { const s = G.noteSpringDip(body.id); if (s) toast(`First dip in ${s.name}. Swimming XP.`, 'good big'); }
    if (body) {   // v0.43.2: dwell, soak and the too-warm slowdown
      const w = (this.waterStay ||= { ms: 0, still: 0, hotMs: 0, soaked: false, kind: 'cool', last: { x: S.pos.x, y: S.pos.y } }), moved = Math.hypot(S.pos.x - w.last.x, S.pos.y - w.last.y); w.last = { x: S.pos.x, y: S.pos.y };
      w.ms += 900; w.still = moved < 10 ? w.still + 900 : 0; w.kind = hot ? 'hot' : 'cool'; S.springs.inHot = hot;
      const cfg = G.D.springs?.soak || {};
      if (hot) { w.hotMs += 900; if (!w.soaked && w.still >= (cfg.stillMs || 30000)) { w.soaked = true; const r = G.noteSoak(body); toast(`You soak in ${body.name}. Soaked: health and mana come back.${r.bonded ? ' Your followers warm to you.' : ''}`, 'gold big'); refreshHud(); this.splash(S.pos.x, S.pos.y); }
        const warm = w.hotMs >= (cfg.tooWarmMs || 360000) && !G.fireProof(); if (warm && !S.springs.tooWarm) toast('It is getting too warm. You slow down. Step out for a bit.', ''); S.springs.tooWarm = warm; }
    } else if (this.waterStay) {
      const w = this.waterStay; this.waterStay = null; S.springs.inHot = false; S.springs.tooWarm = false;
      if (w.ms >= 10000) { const c = G.noteWaterExit(w.kind); if (c) toast(`${c.label}: ${w.kind === 'hot' ? 'warmed through, health comes back faster' : 'brisk and clear, you swim faster'} for a while.`, 'good'); }
    }
  }
  updateSteam(time) {   // a little steam over the nearest hot water, only while you are close, and not with battery saver or reduced motion
    const S = G.S; if (time < (this.steamAt || 0)) return; this.steamAt = time + 320; if (S.prefs?.batterySaver || S.prefs?.reducedMotion || G.inDungeon()) return;
    const px = S.pos.x / T, py = S.pos.y / T; let best = null, bd = 14;
    for (const sp of G.springList()) if (sp.hot) { const d = Math.hypot(px - (sp.box[0] + sp.box[2] + 1) / 2, py - (sp.box[1] + sp.box[3] + 1) / 2); if (d < bd) { bd = d; best = sp.box; } }
    for (const p of G.pavilions()) { const d = Math.hypot(px - (p.tub[0] + p.tub[2] + 1) / 2, py - (p.tub[1] + p.tub[3] + 1) / 2); if (d < bd) { bd = d; best = p.tub; } }   // v0.46: hot tubs steam too
    const bt = G.bathAtTile(Math.floor(px), Math.floor(py)); if (bt) best = bt.pool;
    if (!best) return; this.steamN = this.steamN || 0; if (this.steamN >= 12) return;
    for (let tries = 0; tries < 6; tries++) { const tx = best[0] + Math.floor(Math.random() * (best[2] - best[0] + 1)), ty = best[1] + Math.floor(Math.random() * (best[3] - best[1] + 1)); if (!this.water[(ty + this.oy) * this.cols + tx]) continue;
      const o = this.add.circle(tx * T + 8 + Math.random() * 16, ty * T + 20, 5 + Math.random() * 5, 0xffffff, 0.32).setDepth(ty * T + 40); this.steamN++;
      this.tweens.add({ targets: o, y: o.y - 46 - Math.random() * 20, x: o.x + (Math.random() - 0.5) * 18, alpha: 0, scale: 1.8, duration: 1500 + Math.random() * 600, onComplete: () => { o.destroy(); this.steamN--; } }); break; }
  }
  followerBomb(n, def, time, ctx) {
    if (this.riftTrial) return;   // v0.46.32: followers can not interfere in a Rift Trial   // Wilma Portia throws something odd when two or more foes crowd you
    const b = def.bomb, S = G.S; if (!b || !followerAuto(S.followers.settings)) return; if (n.downUntil || !G.compShown(n.id) || time < (n.bombAt || 0) || time < (this.bombLook || 0)) return; this.bombLook = time + 900;
    const foes = this.slimes.filter(sl => sl.hp > 0 && !sl.cfg?.dboss && Math.hypot(sl.x - S.pos.x, sl.y - S.pos.y) < 260 && this.allyHostile(sl, ctx)); if (foes.length < (b.minFoes || 2)) return;
    foes.sort((a, c) => Math.hypot(a.x - n.fx, a.y - n.fy) - Math.hypot(c.x - n.fx, c.y - n.fy)); const t = foes[0]; n.bombAt = time + (b.everyMs || 16000);
    subtitle(n.name.split(' ')[0], b.lines[Math.floor(Math.random() * b.lines.length)], { kind: G.subKind(n.id) });
    const o = this.add.circle(n.fx, n.fy - 14, 5, b.color || 0xffd36a).setDepth(7000); this.tweens.add({ targets: o, x: t.x, y: t.y - 6, duration: 380, ease: 'Sine.easeOut', onComplete: () => {
      o.destroy(); const r = b.radius || 70, ring = this.add.circle(t.x, t.y, 8, b.color || 0xffd36a, 0.55).setDepth(7000).setStrokeStyle(2, 0xffffff); this.tweens.add({ targets: ring, scale: r / 8, alpha: 0, duration: 420, onComplete: () => ring.destroy() }); this.cameras.main.shake(90, 0.003);
      this.hitSrc = 'ranged'; for (const sl of this.slimes) if (sl.hp > 0 && !sl.cfg?.dboss && Math.hypot(sl.x - t.x, sl.y - t.y) <= r && this.allyHostile(sl, ctx)) this.hurtSlime(sl, Math.max(2, Math.round(b.dmg + G.followerDamage(n.id).dmg * 0.5)), (sl.x - t.x) * 0.15, (sl.y - t.y) * 0.15, 'ranged', []); this.hitSrc = 'other'; } });
  }
  // ---------- v0.44 portable camping: the campsite, its fire and cabin, and the camp menu ----------
  refreshCamp() {
    const c = G.S?.camp, J = this.campObj ||= {};
    if (!c) { for (const k of ['fire', 'glow', 'cabin']) if (J[k]) { J[k].destroy(); J[k] = null; } (J.furn || []).forEach(o => o.destroy()); J.furn = []; this.campKey = ''; return; }
    const key = `${c.x},${c.y},${c.cabin || ''},${G.campFurn().join('+')}`; if (key === this.campKey && J.fire?.active) return; this.campKey = key;
    for (const k of ['fire', 'glow', 'cabin']) if (J[k]) { J[k].destroy(); J[k] = null; }
    (J.furn || []).forEach(o => o.destroy()); J.furn = [];
    const x = c.x * T + 16, y = c.y * T + 26;
    J.glow = this.add.circle(x, y - 6, 54, 0xffb04a, 0.16).setDepth(y - 2); this.tweens.add({ targets: J.glow, alpha: { from: 0.1, to: 0.22 }, scale: { from: 0.94, to: 1.06 }, duration: 520, yoyo: true, repeat: -1 });
    J.fire = this.add.image(x, y, 'campfire').setOrigin(0.5, 0.9).setDepth(y); this.tweens.add({ targets: J.fire, scaleY: { from: 0.97, to: 1.06 }, scaleX: { from: 1, to: 0.96 }, duration: 210, yoyo: true, repeat: -1 });
    for (const id of G.campFurn()) { const d = G.CP().furniture[id]; if (!d) continue; const o = this.add.image(x + d.at[0], y + d.at[1], 'camp_f_' + id).setOrigin(0.5, 0.9).setDepth(y + d.at[1]); J.furn.push(o); if (id === 'lantern_pole') { const gl = this.add.circle(x + d.at[0] + 6, y + d.at[1] - 38, 40, 0xffd36a, 0.14).setDepth(y + d.at[1] - 1); this.tweens.add({ targets: gl, alpha: { from: 0.09, to: 0.2 }, duration: 700, yoyo: true, repeat: -1 }); J.furn.push(gl); } }
    if (c.cabin) { const tex = c.cabin === 'stone' ? 'camp_cabin_stone' : 'camp_cabin_wood'; J.cabin = this.add.image(x - 54, y - 16, tex).setOrigin(0.5, 0.92).setDepth(y - 18); }
  }
  // v0.45.4 Kingdom 9: the Hidden Stone in the jungle (it slides aside when pushed; nothing else changes), and signs on the island
  makeCityWalls() {   // v0.47.10 colored city walls, gates that rise and lower
    this.cityWalls = makeCityWalls(this, G.D.citywalls, this.oy, this.cols, this.solid); this.cgTiles = this.cityWalls.tiles; this.cityWalls.settle(G.S.pos.x, G.S.pos.y);
  }
  makeStones() {
    this.stones = [];
    for (const d of G.D.platinum?.stones || []) { if (G.S.flags[d.flag]) continue; this.solid[(d.y + this.oy) * this.cols + d.x] = 1; this.stones.push({ ...d, s: this.add.image(d.x * T + 16, d.y * T + 30, 'k9_stone').setOrigin(0.5, 1).setDepth(d.y * T + 30) }); }
  }
  allSigns() { return [...(G.D.platinum?.signs || []), ...(G.D.jade?.signs || [])]; }
  liveSigns() { return this.allSigns().filter(sg => !sg.away || G.awayAtBeach(sg.away)); }   // v0.46.3: a notice shows only while its owner is at the beach
  // v0.46 pool pavilions: loungers and an umbrella on the deck, a relaxation menu at the lounge
  makePavilions() {
    for (const p of G.pavilions()) { for (const [x, y] of p.loungers) this.add.image(x * T + 16, y * T + 28, 'pt_lounger').setOrigin(0.5, 1).setDepth(y * T + 28); this.add.image(p.umbrella[0] * T + 16, p.umbrella[1] * T + 30, 'pt_umbrella').setOrigin(0.5, 1).setDepth(p.umbrella[1] * T + 30); }
  }
  // v0.46.2 resort beach: loungers and umbrellas on the sand, and activity spots you can use alone or with your followers
  makeBeach() {
    const RS = G.resort(); if (!RS) return;
    this.beachDecor = []; for (const d of G.D.platinum.beachlife?.decor || []) { const im = d.kind === 'bonfire' ? this.add.image(d.x * T + 16, d.y * T + 30, 'pt_bonfire').setOrigin(0.5, 1) : this.add.image(d.x * T + 16, d.y * T + 30, 'pt_lightpost').setOrigin(0.5, 1); im.setDepth(d.y * T + 30).setVisible(false); if (d.kind === 'bonfire') this.tweens.add({ targets: im, scaleY: { from: 0.94, to: 1.06 }, duration: 260, yoyo: true, repeat: -1 }); this.beachDecor.push([im, d]); }
    for (const d of RS.decor) { const k = d.kind === 'umbrella' ? 'pt_umbrella' : 'pt_lounger'; this.add.image(d.x * T + 16, d.y * T + (d.kind === 'umbrella' ? 30 : 28), k).setOrigin(0.5, 1).setDepth(d.y * T + 28); }
  }
  // v0.46.4 Hamayoko Matsuri: lanterns on the trees and street, carnival booths with games, on every 10th day
  kunaiMenu(n) {
    const K = G.kunaiData(), party = G.partyIds().includes(n.id), tsu = n.id === K.master;
    const opts = [...(tsu ? [{ id: 'storm', label: G.kunaiHasStorm() ? 'The Storm Kunai' : 'Ask about the Storm Kunai', sub: G.kunaiHasStorm() ? 'You carry it' : (G.kunaiBrought().length ? 'You brought a Guild member' : 'Bring a Guild member') }] : []), ...(party ? [{ id: 'gift', label: 'Ask for a kunai', sub: 'Once a day. Stronger when we are close.' }] : []), { id: 'board', label: 'Where is everyone?', sub: 'The Guild roster' }, { id: 'talk', label: 'Talk as usual' }];
    choose(n.name, tsu ? 'The Kunai Guild answers to me. What do you need?' : 'What would you like?', opts, id => {
      if (id === 'talk') return this.talkNormal(n, true);
      if (id === 'board') return dialog(G.kunaiRosterLines().map(l => [n.name, l]));
      if (id === 'gift') { const r = G.kunaiGift(n.id); if (r.ok) toast('A kunai from ' + n.name, 'good'); return dialog([[n.name, r.msg]], () => refreshHud()); }
      const r = G.kunaiClaim(); if (!r.ok) return dialog([[n.name, r.msg]]); this.cameras.main.flash(160, 160, 220, 255); dialog([[n.name, r.msg]], () => { toast(r.done, 'gold big'); refreshHud(); });
    });
    return true;
  }
  makeFestival() {
    const F = G.festival(); this.festSprites = []; if (!F) return;
    for (const [x, y] of F.lanterns) this.festSprites.push(this.add.image(x * T + 16, y * T + 6, 'pt_paperlantern').setOrigin(0.5, 0).setDepth(y * T + 40).setVisible(false));
    for (const [x, y] of F.trees) this.festSprites.push(this.add.image(x * T + 16, y * T - 20, 'pt_paperlantern').setOrigin(0.5, 0).setDepth(y * T + 60).setScale(1.2).setVisible(false));
    for (const g of F.games) this.festSprites.push(this.add.image(g.x * T + 16, g.y * T + 30, 'pt_booth').setOrigin(0.5, 1).setDepth(g.y * T + 30).setVisible(false));
    this.festWas = false;
  }
  festivalTick() {
    const on = G.festivalOn(); if (on === this.festWas) return; this.festWas = on; for (const s of this.festSprites || []) s.setVisible(on);
    const F = G.festival(); if (on && G.S.pos.x > 313 * T && G.S.pos.y > 296 * T && G.S.pos.y < 325 * T) toast(F.lines.open, 'good');
  }
  festivalSpot(g) {
    const r = G.festivalPlay(g.id); if (!r.ok) return toast(r.msg, ''); if (r.win) this.cameras.main.flash(120, 255, 230, 160);
    dialog([[g.name, r.msg]], () => { if (r.bonded) toast('Your followers warm to you.', 'good'); refreshHud(); });
  }
  beachSpot(a) {
    const RS = G.resort();
    if (a.id === 'mingle') {
      const vs = RS.vacationers.map(id => G.npcInfo(id)).filter(Boolean).slice(0, 5);
      return choose('Beach circle', 'Pull up a spot in the sand. Who do you want to talk to?', [...vs.map(n => ({ id: n.id, label: n.name, sub: n.role })), { id: 'all', label: 'Just join in', sub: 'Share a snack with everyone' }, { id: 'x', label: 'Not now' }], id => {
        if (id === 'x') return; if (id !== 'all') { const m = G.beachMingle(id); dialog([[m.name, m.msg]], () => this.beachRun(a)); } else this.beachRun(a);
      });
    }
    this.beachRun(a);
  }
  beachRun(a) {
    const r = G.beachDo(a.id); if (!r.ok) return toast(r.msg, ''); if (r.first) this.cameras.main.flash(120, 255, 240, 200);
    dialog([[a.name, r.msg]], () => { if (r.bonded) toast('Your followers warm to you.', 'good'); if (r.day) toast(G.resort().lines.day, 'good'); refreshHud(); });
  }
  pavilionMenu(p) {
    const PV = G.D.platinum.pavilion, att = G.npcInfo(p.attendant)?.name || 'The attendant', o = G.pavilionOwner(p);
    if (!G.pavilionOpen(p)) return dialog([[att, PV.lines.closed.replace('{owner}', o.name)]]);
    choose(p.name, PV.lines.menu.replace('{att}', att), [...PV.services.map(s => ({ id: s.id, label: `${s.name} · ${s.cost} gold`, sub: `${Math.round(s.hp * 100)}% health${s.mana ? ', mana' : ''}${s.cure ? ', cures poison' : ''} · ${s.buff.label}${s.bond ? ' · followers warm to you' : ''}` })), { id: 'x', label: 'Not now' }], id => {
      if (id === 'x') return; const r = G.pavilionService(p.id, id); if (!r.ok) return toast(r.msg, ''); this.cameras.main.flash(120, 200, 235, 255); dialog([[att, r.msg]], () => { if (r.bonded) toast('Your followers warm to you.', 'good'); refreshHud(); });
    });
  }
  makeSigns() { this.signSprites = {}; this.lanterns = []; for (const sg of this.allSigns()) { const lan = sg.look === 'lantern', gk = sg.kind && ensureKind(this, sg.kind, sg), im = this.add.image(sg.x * T + 16, sg.y * T + 30, lan ? 'lantern_cold' : gk || 'sign_island').setOrigin(0.5, 1).setDepth(sg.y * T + 30); this.signSprites[sg.id] = im; if (sg.away) im.setVisible(false); if (lan) { const gl = this.add.image(sg.x * T + 16, sg.y * T - 8, 'lantern_glow').setBlendMode(Phaser.BlendModes.ADD).setDepth(sg.y * T + 31).setVisible(false); this.lanterns.push([sg, im, gl]); } } }
  pushStone(st) {
    const S = G.S; if (S.flags[st.flag]) return; S.flags[st.flag] = true; this.cooldown = 600;
    this.tweens.add({ targets: st.s, x: st.s.x + 34, duration: 650, ease: 'Sine.easeInOut', onComplete: () => st.s.destroy() }); this.cameras.main.shake(300, 0.002);
    for (let i = 0; i < 6; i++) this.float(st.s.x - 14 + i * 6, st.s.y - 6 - (i % 2) * 8, '.', '#cfc6ae');
    this.solid[(st.y + this.oy) * this.cols + st.x] = 0; this.stones = this.stones.filter(q => q !== st); G.logEvent('Moved the Hidden Stone in the Southern Jungle'); G.autosave(); toast(st.toast, 'gold big');
  }
  photograph(a) {
    const S = G.S, P = G.D.animals.photo, r = G.photograph(a.kind); if (!r) return; this.cameras.main.flash(110, 255, 255, 255); this.player.setFlipX(a.x < S.pos.x);
    this.float(a.x, a.y - 40, 'click', '#ffffff'); toast((r.first ? P.text : P.again).replace('{name}', r.name) + (r.first && P.gold ? ` +${P.gold} gold` : ''), r.first ? 'gold big' : 'good'); refreshHud();
  }
  campGiftNote() {   // Jon's gift, shown once on the next login
    const S = G.S; if (S && (S.flags.campGiftSeen || !G.hasCampKit() || !G.campingOn())) return;
    if (!S || UI.busy() || this.swimming || this.sailing || G.inDungeon()) { this.campGiftTries = (this.campGiftTries || 0) + 1; if (this.campGiftTries < 40) this.time.delayedCall(2500, () => this.campGiftNote()); return; }   // wait for a quiet moment
    S.flags.campGiftSeen = true; G.autosave();
    dialog((G.CP().gift || []).map(l => [l[0], l[1]]), () => { toast("Jon's Thumb Drive 18 is in your bag. Fireplace button, top left.", 'gold big'); refreshHud(); });
  }
  campWakeLines(full, rested) {
    const lines = G.campWake(full); if (rested) lines.unshift('You wake Rested: health comes back faster for a while.'); refreshHud();
    lines.forEach((t, i) => this.time.delayedCall(i * 1900, () => toast(t, /Shaken|rummaged/.test(t) ? '' : 'good')));
  }
  campFurnMenu() {
    const S = G.S, F = G.CP().furniture, opts = [];
    for (const id of Object.keys(F).sort((a, b) => F[a].order - F[b].order)) {
      if (G.campHas(id)) { if (id === 'camp_chest') opts.push({ id: 'use_chest', label: 'Open the camp chest' }); if (id === 'bath_barrel') opts.push({ id: 'use_barrel', label: 'Soak in the bath barrel' }); }
      else opts.push({ id: 'build_' + id, label: `Build ${F[id].name.toLowerCase()}` });
    }
    opts.push({ id: 'x', label: 'Back' });
    choose('Camp furniture', 'Furniture stays with you when you pack up. Rack, pot and pole help while you sleep, cook and keep watch.', opts, id => {
      if (id === 'use_chest') return openCampChest();
      if (id === 'use_barrel') { const r = G.campSoak(); toast(r.msg, r.ok ? 'good big' : ''); return refreshHud(); }
      if (id.startsWith('build_')) { const k = id.slice(6), d = F[k], why = G.campFurnWhy(k); return choose(d.name, why ? why : `${Object.entries(d.needs).map(([i, n]) => `${n} ${G.item(i).name} (you have ${S.inv[i] || 0})`).join(', ')}. ${d.blurb}`, [...(why ? [] : [{ id: 'yes', label: 'Build it' }]), { id: 'x', label: 'Not now' }], a => { if (a === 'yes') { const r = G.campFurnBuild(k); toast(r.msg, r.ok ? 'good' : ''); refreshHud(); } }); }
    });
  }
  campMenu() {
    const S = G.S, tx = Math.floor(S.pos.x / T), ty = Math.floor(S.pos.y / T), c = S.camp, CP = G.CP();
    if (!G.campingOn()) return toast(CP.why.off, ''); if (!G.hasCampKit()) return toast(CP.why.drive, '');
    if (UI.busy()) return; if (this.sailing || this.swimming || this.flying) return toast('Not while you are on the water or in the air.', '');
    const dirName = (dx, dy) => (Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'east' : 'west') : (dy > 0 ? 'south' : 'north'));
    if (!c) { const why = G.campWhy(tx, ty);
      return choose('Camp', why || "Plug in Jon's thumb drive and a campfire appears on this spot. You can cook, rest, and add a cabin.", [...(why ? [] : [{ id: 'set', label: 'Set up a campfire here' }]), { id: 'x', label: 'Not now' }], id => { if (id === 'set') { const r = G.campSet(tx, ty); toast(r.msg, r.ok ? 'good big' : ''); refreshHud(); } }); }
    const dist = Math.round(G.campDist(S.pos.x, S.pos.y));
    if (!G.campNear()) {
      const dx = c.x - tx, dy = c.y - ty, why = G.campWhy(tx, ty), can = !why || why === CP.why.have;
      return choose('Camp', `Your camp is ${dist} tiles away, to the ${dirName(dx, dy)}.${why && why !== CP.why.have ? ' ' + why : ''}`, [...(why && why !== CP.why.have ? [] : [{ id: 'move', label: 'Move the camp here' }]), { id: 'x', label: 'Leave it' }], id => { if (id !== 'move') return; if (c.cabin) G.give(CP.cabins[c.cabin].item, 1); S.camp = null; const r = G.campSet(tx, ty); toast(r.ok ? 'You carry the camp here and set it up again.' : r.msg, r.ok ? 'good big' : ''); G.emit?.('camp'); refreshHud(); });
    }
    const opts = [{ id: 'cook', label: 'Cook at the campfire' }, { id: 'rest', label: 'Rest by the fire (an hour)' }];
    if (c.cabin) opts.push({ id: 'sleep', label: c.cabin === 'stone' ? 'Sleep in the lodge' : 'Sleep in the cabin' });
    else for (const k of Object.keys(CP.cabins)) { const d = CP.cabins[k]; opts.push(S.inv[d.item] > 0 ? { id: 'place_' + k, label: `Place the ${d.name.toLowerCase()}` } : { id: 'craft_' + k, label: `Build a ${d.name.toLowerCase()}` }); }
    opts.push({ id: 'furn', label: 'Furniture and chest' }, { id: 'pack', label: 'Pack up camp' }, { id: 'x', label: 'Not now' });
    choose('Camp', c.cabin ? `Your ${c.cabin === 'stone' ? 'stone lodge' : 'wooden cabin'} and campfire.` : 'Your campfire. Add a cabin to sleep through the night.', opts, id => {
      if (id === 'cook') return openShopTab('camp_fire', 'craft-hearth');
      if (id === 'rest') { this.sleep(false); this.time.delayedCall(1700, () => this.campWakeLines(false, false)); return; }
      if (id === 'sleep') { this.sleep(true); this.time.delayedCall(1700, () => this.campWakeLines(true, c.cabin === 'stone')); return; }
      if (id === 'furn') return this.campFurnMenu();
      if (id === 'pack') { const r = G.campPack(); toast(r.msg, r.ok ? 'good' : ''); return refreshHud(); }
      if (id.startsWith('craft_')) { const k = id.slice(6), d = CP.cabins[k]; return choose(d.name, `${Object.entries(d.needs).map(([i, n]) => `${n} ${G.item(i).name} (you have ${S.inv[i] || 0})`).join(', ')}. ${d.blurb}`, [{ id: 'yes', label: 'Build it' }, { id: 'x', label: 'Not now' }], a => { if (a === 'yes') { const r = G.campCraft(k); toast(r.msg, r.ok ? 'good' : ''); refreshHud(); } }); }
      if (id.startsWith('place_')) { const r = G.campPlaceCabin(id.slice(6)); toast(r.msg, r.ok ? 'good big' : ''); refreshHud(); }
    });
  }
  // ---------- v0.43.2 the bathhouses: go in, change, soak, swim, leave ----------
  bathDoor(b) {
    const bath = G.bathFor(b.id); choose(b.name, `${b.name}. A door to the baths, and a counter for towels and robes.`, [{ id: 'in', label: 'Go in to the pools' }, { id: 'counter', label: 'The counter' }, { id: 'x', label: 'Not now' }], id => { if (id === 'in') this.enterBath(bath); else if (id === 'counter') openShop(b.id); });
  }
  enterBath(bath) {
    const S = G.S; S.pos.x = bath.enter[0] * T + 16; S.pos.y = bath.enter[1] * T + 16; this.cameras.main.flash(250, 240, 250, 255); this.trail.length = 0; this.refollow?.(); this.nudgePlayerOut?.();
    toast(bath.name, 'gold big'); G.logEvent(`Went into ${bath.name}`);
    this.time.delayedCall(700, () => { dialog(bath.lines.map(l => [bath.name, l]), () => choose(bath.name, 'The keeper looks at your clothes, politely.', [{ id: 'robes', label: 'Spa robes for everyone' }, { id: 'swim', label: 'Swimwear for everyone' }, { id: 'asis', label: 'As we are' }], id => {
      if (id === 'robes') { if (!(S.inv.wd_spa_robe > 0)) { G.give('wd_spa_robe', 1); toast('The keeper lends you a clean robe. Keep it.', 'good'); } const n = G.bathDress('robes'); toast(n ? 'Everyone is in a spa robe.' : 'No one could change just now.', n ? 'good' : ''); }
      else if (id === 'swim') toast(G.bathDress('swim') ? 'Swimwear on. Press the action button at the water.' : '', 'good');
      this.tip('bath', 'Swim in the pool, or stand still in it for half a minute to soak. Soaking heals, restores mana and warms your followers to you. Do not stay in too long, hot water slows you down.'); })); });
  }
  leaveBath(bath) {
    const S = G.S; choose(bath.name, 'Leave the baths?', [{ id: 'out', label: 'Leave as we are' }, { id: 'back', label: 'Leave and change back' }, { id: 'x', label: 'Stay a while' }], id => {
      if (id === 'x') return; if (id === 'back') G.bathDress('everyday');
      S.pos.x = bath.out[0] * T + 16; S.pos.y = bath.out[1] * T + 16; this.cameras.main.flash(250, 240, 230, 200); this.trail.length = 0; this.refollow?.(); G.autosave(); });
  }
  pairBanter(time) {   // two followers who know each other talk once in a while (data: followers.json pairs)
    const [lo, hi] = G.D.followers.banterEveryMs || [60000, 110000];
    if (!this.nextPair) this.nextPair = time + 20000; if (time < this.nextPair || G.S.flags.noBanter || G.followerTalk() !== 'often') return;
    this.nextPair = time + lo + Math.random() * (hi - lo);
    const t = G.nextPairTalk(); if (!t) return;
    t.lines.forEach(([who, text], i) => this.time.delayedCall(i * 3800, () => subtitle(who, text, { kind: G.subKind(G.D.followers.followers.find(f => G.npcInfo(f.id)?.name.startsWith(who))?.id || '') })));
  }
  followerBanter(n, def, time) {
    const [lo, hi] = G.D.followers.banterEveryMs || [60000, 110000];
    if (!n.nextBanter) n.nextBanter = time + lo + Math.random() * (hi - lo);
    if (time < n.nextBanter || G.S.flags.noBanter || G.followerTalk(n.id) !== 'often') return;
    n.nextBanter = time + lo + Math.random() * (hi - lo);
    if (def.sing?.length && Math.random() < 0.6) return subtitle(n.name.split(' ')[0], '\u266a ' + def.sing[Math.floor(Math.random() * def.sing.length)] + ' \u266a', { kind: G.subKind(n.id) });   // v0.43: June Tide sings as you quest
    const line = G.followerLine(n.id); if (!line) return;
    subtitle(n.name.split(' ')[0], line, { kind: G.subKind(n.id) });   // v0.21.1: movie-style subtitle instead of a grey bubble
  }
  // Orrin and Ines speak up now and then. One line per trigger, ever.
  followerAdvice() {
    if (G.followerTalk() !== 'often') return;
    const S = G.S, place = G.placeNow();
    for (const id of G.partyIds()) {
      const def = G.followerDef(id);
      for (const a of def.advice || []) {
        const key = `adv_${id}_${a.on}_${a.place || ''}`;
        if (S.tips[key]) continue;
        const hit = a.on === 'night' ? G.darkness() > 0.6 : a.on === 'plots' ? G.plotsHere().length > 0 : a.on === 'place' ? place === a.place : false;
        if (hit) { S.tips[key] = 1; subtitle(G.npcInfo(id).name.split(' ')[0], a.text, { kind: G.subKind(id) }); return; }
      }
    }
  }
  updateCaches() {
    const S = G.S;
    for (const c of this.caches || []) {
      const f = G.D.followers?.followers.find(f => f.quest?.cache === c.id), st = f && S.followers.quests[f.quest.id];
      c.s.setVisible(!!st && st.step === 1);
    }
  }
  // ---------- v0.24.8 the Dune Riders' races: a banner at the post, glowing rings in order, a clock above your head ----------
  setupRaces() {
    this.race = null; this.raceRing = null; this.raceTxt = null;
    const seen = new Set();
    for (const r of G.racesList()) {
      const key = r.start.join(','); if (seen.has(key)) continue; seen.add(key);
      const x = r.start[0] * T + 16, y = r.start[1] * T + 16;
      this.add.image(x, y, 'glow').setTint(0xff7a5a).setBlendMode('ADD').setScale(0.8).setDepth(y + 10);
      this.add.text(x, y - 34, 'DUNE RIDERS START', { fontFamily: 'sans-serif', fontSize: '11px', color: '#ffe0a8', stroke: '#2a1208', strokeThickness: 3 }).setOrigin(0.5).setDepth(y + 12);
    }
  }
  raceAction(r) {
    if (this.race) return this.raceEnd('You pull up. Race cancelled.');
    this.race = { def: r, i: 0, t: 0 };
    this.raceRing = this.raceRing || this.add.image(0, 0, 'glow').setBlendMode('ADD').setDepth(1e5);
    this.raceTxt = this.raceTxt || this.add.text(0, 0, '', { fontFamily: 'sans-serif', fontSize: '16px', color: '#fff', stroke: '#000', strokeThickness: 4 }).setOrigin(0.5).setDepth(1e6);
    toast(`Go! ${r.name}: ${r.checkpoints.length} rings, back to the post within ${r.limit} seconds.`, 'good big');
  }
  raceEnd(msg, kind = '') {
    this.race = null; if (this.raceRing) this.raceRing.setVisible(false); if (this.raceTxt) this.raceTxt.setVisible(false);
    if (msg) toast(msg, kind); refreshHud();
  }
  raceTick(delta, time) {
    const R = this.race; if (!R) return;
    if (this.sailing) return this.raceEnd('Race cancelled.');
    const S = G.S, d = R.def; R.t += Math.min(delta, 100) / 1000;
    const c = d.checkpoints[R.i], cx = c[0] * T + 16, cy = c[1] * T + 16, last = R.i === d.checkpoints.length - 1;
    this.raceRing.setVisible(true).setPosition(cx, cy).setTint(last ? 0xffd36a : 0x6af0ff).setScale(1.1 + 0.15 * Math.sin(time / 160));
    this.raceTxt.setVisible(true).setPosition(S.pos.x, S.pos.y - 74).setText(`${R.t.toFixed(1)}s  ring ${R.i + 1}/${d.checkpoints.length}`);
    if (R.t > d.limit) { const res = G.raceFinish(d.id, R.t); return this.raceEnd(`Too slow. The ${d.limit} second limit passed. Press Start at the banner to try again.`); }
    if (Math.hypot(S.pos.x - cx, S.pos.y - cy) > (G.D.races.radius || 52)) return;
    R.i++;
    if (R.i < d.checkpoints.length) { this.float(cx, cy - 30, `ring ${R.i}`, '#6af0ff'); return; }
    const res = G.raceFinish(d.id, R.t);
    this.raceEnd(res.tier ? `${d.name}: ${res.secs.toFixed(1)}s, ${res.tier}! +${res.gold} gold${res.record ? ' (a new best)' : ''}.` : `${res.secs.toFixed(1)}s. Over the limit. Try again.`, 'good big');
    refreshQuest?.();
  }
  searchCache(c) {
    const q = G.findCache(c.id); if (!q) return;
    this.float(c.x * T + 16, c.y * T, q.itemName, '#ffd36a');
    toast(q.found, 'good big'); c.s.setVisible(false); refreshHud();
  }
  // Dance: a short shared hop. Safe and quiet only: nothing hostile near, and your partner is close. It earns nothing, so it cannot be farmed.
  dance(id) {
    const S = G.S, n = this.npcs.find(x => x.id === id), def = G.followerDef(id);
    if (!n || !G.isActive(id)) return 'They must be with you to dance.';
    if (this.slimes.some(sl => sl.hp > 0 && Math.hypot(sl.x - S.pos.x, sl.y - S.pos.y) < 220)) return 'Not with something hostile this close.';
    if (Math.hypot(n.s.x - S.pos.x, n.s.y - S.pos.y) > 150) return 'They are too far away. Wait for them to catch up.';
    if (this.danceUntil > this.time.now) return 'You are already dancing.';
    const ms = G.D.followers.dance.ms; this.danceUntil = this.time.now + ms;
    for (const o of [this.player, n.s]) this.tweens.add({ targets: o, y: o.y - 6, duration: 180, yoyo: true, repeat: Math.floor(ms / 360) - 1 });
    this.float(S.pos.x, S.pos.y - 52, '♪', '#ffe08a'); this.float(n.s.x, n.s.y - 52, '♪', '#ffb4d0');
    this.time.delayedCall(ms * 0.5, () => { this.float(S.pos.x + 8, S.pos.y - 60, '♪', '#ffe08a'); this.float(n.s.x - 8, n.s.y - 60, '♪', '#ffb4d0'); });
    toast(G.D.followers.dance.lines[Math.floor(Math.random() * G.D.followers.dance.lines.length)].replace('{name}', n.name.split(' ')[0]), 'good');
    return '';
  }
  // A cutscene: the screen dims, a title card, the lines, and back. It is only dialog, so it is safe to replay.
  cutscene(cs) {
    closeSheet(); const cam = this.cameras.main;
    cam.fadeOut(500, 0, 0, 0);
    cam.once('camerafadeoutcomplete', () => {
      cam.fadeIn(800, 0, 0, 0);
      dialog([['', cs.title], ...cs.lines.map(([s, tx]) => [s, tx])], () => { for (let i = 0; i < 3; i++) this.time.delayedCall(i * 160, () => this.float(G.S.pos.x + (i - 1) * 16, G.S.pos.y - 50, '♥', '#ff9db4')); });
    });
  }

  sleep(full) {
    const S = G.S; if (full) this.markSleepSpot();
    const mins = full ? ((6 * 60 - S.time.min + 1440) % 1440 || 1440) : 60;
    const before = S.biz.brewery.ale, gold = S.gold;
    this.cameras.main.fadeOut(350, 0, 0, 0);
    this.cameras.main.once('camerafadeoutcomplete', () => {
      G.markResting(full); G.advance(mins); G.markResting(false); S.hp = S.maxHp; G.logEvent(full ? `Slept until morning (day ${S.time.day})` : 'Rested for an hour'); G.autosave();
      refreshHud(); this.cameras.main.fadeIn(500, 0, 0, 0);
      const made = S.biz.brewery.ale - before, earned = S.gold - gold;
      toast(full ? `Day ${S.time.day}. You wake rested.` : 'You rest for an hour.', 'good');
      if (S.owns.brewery && (made > 0 || earned > 0)) toast(earned > 0 ? `Overnight: your brewery earned ${earned} gold.` : `Overnight: ${made} ale brewed.`, 'gold big');
      if (full) {   // v0.40.9.3: a story at bedtime, and gladness at the profit of a new day
        const st = G.followerStory(), sl = G.followerSleepy(earned);
        if (st) this.time.delayedCall(900, () => dialog(st.chapter.lines.map(l => [st.name, l]), () => toast(`${st.name} told you: ${st.chapter.title} (${st.n} of ${st.of})`, 'gold')));
        else if (sl) this.time.delayedCall(900, () => subtitle(sl.name, sl.line, { kind: 'companion' }));
      }
    });
  }

  // ---------- world reacting ----------
  // Quest givers appear once their quest is available (Oren, then Georgy).
  placeRescued(n) {   // v0.26.6: servants, stewards and thanes stand outside your property; people sent home stand in their town
    const at = G.rescuedAt(n.id); if (!at) { n.s.setVisible(false); return; }
    const key = JSON.stringify(at); if (n.rkey === key) { n.s.setVisible(true); return; }
    let pt = null;
    if (at.plot) { const def = G.plotDef(at.plot); if (def) { const [px, py, pw, ph] = def.rect, side = []; for (const ty of [py + ph - 1, py + ph - 2, py + 1]) for (const tx of [px + pw + 1, px - 2, px + pw + 2, px - 3]) if (this.free(tx * T + 16, ty * T + 20)) side.push({ x: tx * T + 16, y: ty * T + 20 });
          const all = [...side, ...((this.homeSpotsCache ||= {})[at.plot] ||= this.homeSpots(def))], clear = all.filter(s => this.free(s.x, s.y + 2 * T) && this.free(s.x, s.y + T)), spots = clear.length ? clear : all, i = Math.max(0, this.npcs.filter(m => m.rescue && m.rkey && JSON.parse(m.rkey).plot === at.plot).length); pt = spots[i % Math.max(1, spots.length)]; if (pt) pt = { x: pt.x, y: pt.y + 8 }; } }
    else if (at.tile) { for (const [dx, dy] of [[0, 0], [1, 0], [-1, 0], [0, 1], [2, 0], [-2, 0], [1, 1], [-1, 1], [0, 2], [3, 0], [-3, 0]]) { const tx = at.tile[0] + dx, ty = at.tile[1] + dy; if (this.free(tx * T + 16, ty * T + 20) && !this.npcs.some(m => m !== n && m.s.visible && Math.hypot(m.s.x - (tx * T + 16), m.s.y - (ty * T + 28)) < 70)) { pt = { x: tx * T + 16, y: ty * T + 28 }; break; } } }
    if (!pt) { n.s.setVisible(false); return; }
    n.rkey = key; n.s.setPosition(pt.x, pt.y).setDepth(pt.y).setVisible(true); n.restAt = at.why || '';
  }
  updateQuestNpcs() {
    G.syncQuestChains(); for (const n of this.npcs) if (n.questChain) this.syncChainOf(n);
    for (const n of this.npcs) {
      if (G.waitingAt(n.id)) { n.s.setVisible(true).setAlpha(1); continue; }
      if (n.needsFlag || n.hideFlag) { if (!G.partyIds().includes(n.id)) n.s.setVisible((!n.needsFlag || !!G.S.flags[n.needsFlag]) && !(n.hideFlag && G.S.flags[n.hideFlag])); continue; }   // v0.14.2: the Salt-Knight appears on the docks once he has pledged
      if (n.rescue) { if (G.rescueHostageVisible(n.rescue)) { n.s.setVisible(true); continue; } this.placeRescued(n); continue; }   // v0.26.6: rescued people stay where you sent them   // v0.15.1: hostages stand at their site while the job is open
      if (!n.quest) continue;
      const q = G.quest(n.quest), S = G.S;
      const open = !!S.quests[q.id] || G.questAvailable(q);
      const show = n.quest === 'mark_remembers' ? open : true;     // v0.13.3: everyone else is always in the world, so no route skips a character (their quest still waits its turn)
      if (show && !n.s.visible) { n.s.setAlpha(0); this.tweens.add({ targets: n.s, alpha: 1, duration: 800 }); }
      n.s.setVisible(show);
      if (open && !S.quests[q.id]) {
        if (q.kind === 'talk') { S.quests[q.id] = { step: 0, done: false }; G.logEvent('Quest started: ' + q.title); refreshQuest(); }
        this.tip(n.id, q.hint);
      }
    }
  }
  checkTips() {
    const S = G.S;
    if (G.darkness() > 0.6) this.tip('night');
    if (!S.owns.brewery && S.gold >= G.D.biz.brewery.cost) this.tip('brewery');
    if (S.hp < 6 && this.time.now - this.lowHpAt > 20000) { this.lowHpAt = this.time.now; lumen(G.D.familiar.tips.lowhp); }
  }
  onEvent(type, info) {
    const S = G.S;
    if (['land', 'load', 'followers', 'estate', 'day'].includes(type)) { this.homeSpotsCache = {}; this.indoorCache = {}; for (const n of this.npcs || []) if (G.waitingAt(n.id)) n.fstate = ''; }
    if (type === 'land' || type === 'load') this.drawPlots();
    if (type === 'ventures') { this.refreshEstateProps?.(); for (const f of this.faunaZones || []) if (f.z.needs && this.estateOwned(f.z.site, f.z.needs)) f.done = f.done && !!this.fauna.some(a => a.zone === f.z); }
    if (type === 'rescue' || type === 'crew') this.updateQuestNpcs();
    if (type === 'quest-step') refreshQuest();
    if (type === 'bases' && info?.name) toast(`${info.name} cleared: ${info.gold + info.bounty} gold${Object.keys(info.items).length ? ' and ' + Object.entries(info.items).map(([k, n]) => `${n} ${G.item(k)?.name || k}`).join(', ') : ''}`, 'gold big');
    if (type === 'books' && info?.lines) {   // v0.20.1: one daily profit notification at dawn
      const e = info.lines.filter(l => l.kind !== 'wages'), top = e.slice(0, 3).map(l => `${l.name.replace(/^The /, '')} ${l.profit >= 0 ? '+' : ''}${l.profit}`).join(', ');
      toast(`Daily profits: ${info.net >= 0 ? '+' : ''}${info.net} gold (${top}${e.length > 3 ? `, +${e.length - 3} more` : ''}). Menu > Business has the books.`, 'gold big');
    }
    if (type === 'order' && info?.toast) { toast(info.toast, 'gold big'); if (info.tip) lumen(info.tip, 7000); }
    if (type === 'look' || type === 'followers' || type === 'load') this.applyAnnaOutfit();
    if (type === 'follower-wardrobe') this.applyFollowerWardrobe(this.npcs?.find(n => n.id === info?.id));
    if (type === 'load') for (const n of this.npcs || []) this.applyFollowerWardrobe(n);
    if (type === 'followers' || type === 'load') { this.updateCaches(); this.updateQuestNpcs(); }
    if (type === 'levelup') { const s = G.D.skills.skills.find(x => x.id === info.id); toast(`${s.name} level ${info.level}`, 'gold big'); this.updateQuestNpcs(); }
    if (type === 'deed') {
      toast(`Crest Box: ${info.name} earned`, 'gold big');
      lumen(`${info.text} Look in your Crest Box.`);
      refreshHud();
    }
    if (type === 'crest-award' && !info.deed) toast(`Crest Box: ${info.name} earned`, 'gold big');
    if (type === 'manager') toast(info.keep >= 0 ? `Dawn report: you kept ${info.keep} gold from the brewery.` : `Dawn report: the brewery restocked grain for ${-info.keep} gold.`, 'gold big');
    if (type === 'invest') toast(`Dawn: your investments paid ${info.gold} gold.`, 'gold big');
    if (type === 'estate') toast(`Deed received: ${info.estate} (${info.total} of ${info.of || 16} estates)`, 'gold big');
    if (type === 'estate-report') toast(`Morning commerce report: ${info.n} estate${info.n > 1 ? 's' : ''} earned ${info.sum} gold.`, 'gold big');
    if (type === 'contract') toast(`Dawn: Hilde paid ${info.gold} gold for ${info.ale} ale.`, 'gold big');
    if (type === 'quest-done') this.updateQuestNpcs();
    if (type === 'follower-life') this.followerLifeEvent(info);
    if (type === 'camp') this.refreshCamp();
    if (type === 'deep-gate') toast('The Deep Gate to Hammerdeep is open', '');
    if (type === 'look') this.applyLook();
    if (type === 'lumenform') this.syncLumen();
    if (type === 'spell') toast(`Spell learned: ${G.spell(info.id).name}. Cast with ${C.keyLabel(G.S.controls.keys.magic) || 'the flame button'} or the flame button.`, 'gold big');
    if (type === 'day') { toast(`Day ${S.time.day}`, ''); this.updateQuestNpcs(); }
  }

  updateDark() {
    const inD = G.inDungeon(), dk = G.inHome() ? 0.06 : inD ? Math.max(G.darkness(), 0.9) : G.darkness(), cam = this.cameras.main, v = cam.worldView, pf = G.S.prefs;
    if (this.tide) {   // v0.33.3: the underwater tint is only touched when it changes
      const uw = G.underwater(), night = G.darkness() > 0.5, tk = uw ? (night ? 2 : 1) : 0;
      if (tk !== this.tideKey) { this.tideKey = tk; this.tide.setFillStyle(night ? 0x0a3a6a : 0x1f9fc0, 1).setAlpha(tk ? (night ? 0.42 : 0.3) : 0).setVisible(tk > 0); }
    }
    const lk = dk.toFixed(2); if (lk !== this.lampKey) { this.lampKey = lk; this.lamps.forEach(l => l.setAlpha(dk * 0.9)); }   // lamps only change with the darkness
    if (this.fires.length) this.fires.forEach(f => f.glow.setAlpha(0.55 + dk * 0.35 + Math.sin(this.time.now / 120) * 0.05));
    const q = G.S.quests.mark_remembers;
    this.rune.setAlpha(q && !q.done && q.step === 1 ? dk * 0.9 : this.rune.alpha * 0.98);
    const lampOn = G.lampLight() > 0;
    this.lumenOrb.setAlpha(!G.compShown('lumen') ? 0 : lampOn ? 0.55 + dk * 0.45 : 0.18); this.lumenCore.setAlpha(!G.compShown('lumen') ? 0 : lampOn ? 1 : 0.35);
    if (dk < 0.02) { this.dark.setVisible(false); this.darkKey = ''; if (this.lampGlow) this.lampGlow.setVisible(false); return; }
    const k = this.darkScale;                                          // the overlay is drawn at 1/2 size to save memory when the RAM saver is on
    this.dark.setVisible(true).setPosition(v.x - 32, v.y - 32);
    if (pf.batterySaver) {                                             // battery saver:
      if (this.lampGlow) this.lampGlow.setVisible(false);                   // one flat shade, no light cut-outs, redrawn only when the darkness changes
      const key = dk.toFixed(2); if (key !== this.darkKey) { this.darkKey = key; this.dark.clear().fill(0x080c1e, 0.55 * dk); }
      return;
    }
    const r = G.lampLight();
    if (G.lampStyle() === 'simple') {                                  // plain style: a flat shade and one soft glow on you, no cut-outs (the steadiest option)
      const key = dk.toFixed(2); if (key !== this.darkKey) { this.darkKey = key; this.dark.clear().fill(0x080c1e, 0.6 * dk); }
      const g = this.lampGlow ||= this.add.image(0, 0, 'light').setBlendMode('ADD').setTint(0xffd98a).setDepth(8001);
      g.setVisible(r > 0).setPosition(G.S.pos.x, G.S.pos.y - 14).setScale(r * 2 / 256).setAlpha(0.55 * dk);
      return;
    }
    if (this.lampGlow) this.lampGlow.setVisible(false);
    this.darkKey = '';
    this.dark.clear().fill(0x080c1e, 0.8 * dk);
    const k2 = this.darkScale;
    if (G.lampStyle() === 'classic') {                                  // v0.13.3: the original v0.1 / v0.2 night light, one soft cut-out per light (the default)
      const Lc = (x, y, rad) => { if (x + rad < v.x || x - rad > v.right || y + rad < v.y || y - rad > v.bottom) return; this.lightImg.setScale(rad * 2 / 256 * k2); this.dark.erase(this.lightImg, (x - v.x + 32) * k2, (y - v.y + 32) * k2); };
      if (r > 0) Lc(this.lumenOrb.x, this.lumenOrb.y + 20, r);
      Lc(G.S.pos.x, G.S.pos.y - 10, r > 0 ? r * 0.7 : 46);
      for (const [x, y] of G.D.world.lamps) Lc(x * T + 16, y * T + 10, 90);
      for (const f of this.fires) Lc(f.x, f.y + 4, 150);
      if (inD) for (const l of this.dun.lights) Lc(l.x, l.y, 120);
      for (const l of this.propsCtl?.lights || []) Lc(l.x, l.y, l.r);   // v0.47.12 braziers and the rune circle
      if (this.rune.alpha > 0.05) Lc(this.rune.x, this.rune.y, 110 * this.rune.alpha);
      return;
    }
    let n = 0;                                                          // all lights are erased in ONE draw call (a pool of light images), and lights off screen are skipped
    const L = (x, y, rad) => {
      if (x + rad < v.x || x - rad > v.right || y + rad < v.y || y - rad > v.bottom || n >= this.lightPool.length) return;
      this.lightPool[n++].setPosition((x - v.x + 32) * k, (y - v.y + 32) * k).setScale(rad * 2 / 256 * k);
    };
    if (r > 0) L(G.S.pos.x, G.S.pos.y - 14, r);                          // the lamp lights YOU, so it never drifts off to the side
    L(G.S.pos.x, G.S.pos.y - 10, 46);                                    // always a tiny glow of your own
    for (const [x, y] of G.D.world.lamps) L(x * T + 16, y * T + 10, 90);
    for (const f of this.fires) L(f.x, f.y + 4, 150);
    if (inD) for (const l of this.dun.lights) L(l.x, l.y, 120);
    if (this.rune.alpha > 0.05) L(this.rune.x, this.rune.y, 110 * this.rune.alpha);
    this.lightList.length = n; for (let i = 0; i < n; i++) this.lightList[i] = this.lightPool[i];
    if (n) this.dark.erase(this.lightList, 0, 0);
  }
}
