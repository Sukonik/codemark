// Boot: load the data files, show the title, start the world.
import * as G from './state.js';
import { showTitle, startHud, closeSheet, offerShared, UI, toast } from './ui.js';
import { WorldScene } from './world.js';
import * as V from './viewport.js';
import * as Loading from './loading.js';
import * as Perf from './perf.js';
import { onNotice } from './errors.js';
import { importSave, validate } from './save-import.js';

const FILES = { props: 'props', citywalls: 'citywalls', camping: 'camping', bank: 'bank', jade: 'jade', platinum: 'platinum', kunai: 'kunai', k10: 'k10', runeguild: 'runeguild', rift: 'rift', central: 'central', harvest: 'harvest', curtain: 'curtain', silvermoon: 'silvermoon', kiriya: 'kiriya', schools: 'schools', hunting: 'hunting', springs: 'springs', jeweler: 'jeweler', wardrobe: 'wardrobe', swimming: 'swimming', transporter: 'transporter', housing2: 'housing2', world: 'world', rescues: 'rescues', tidelove: 'tidelove', castle: 'castle', pets: 'pets', applewick: 'applewick', lyceria: 'lyceria', bases: 'bases', status: 'status', story: 'story', subtitles: 'subtitles', vehicles: 'vehicles', maps: 'maps', worldmap: 'worldmap', beastfolk: 'beastfolk', teahaven: 'teahaven', order: 'order', skills: 'skills', items: 'items', biz: 'businesses', crest: 'crest', quests: 'quests', npcs: 'npcs', familiar: 'familiar', magic: 'magic', alignment: 'alignment', controls: 'controls', addons: 'addons', land: 'land', guilds: 'guilds', weapons: 'weapons', buffs: 'buffs', archive: 'archive', houses: 'houses', animals: 'animals', crops: 'crops', recipes: 'recipes', ventures: 'ventures', staff: 'staff', sprites: 'sprites', enchant: 'enchant', gear: 'gear', chests: 'chests', followers: 'followers', golden: 'golden_society', properties: 'properties', interiors: 'interiors', ringperks: 'ringperks', furniture: 'furniture', bonds: 'bonds', occupations: 'occupations', culture: 'culture', hevents: 'hevents', goldenbonds: 'golden_bonds', k7story: 'k7story', estates: 'estates', music: 'music', boats: 'boats', bards: 'bards', treasure: 'treasure', sea: 'sea', seazones: 'seazones', markbook: 'markbook', bosses: 'bosses', jon: 'jon', trees: 'trees', races: 'races', market: 'market', crowns: 'crowns', estateprops: 'estate_props', venues: 'venues' };
let game = null;
onNotice(e => toast(e.noticed > 1 ? `Something in the game keeps failing (${e.where}, ${e.count} times). It is still running. Tell Nate or Ari; details are in CODEMARK_ERRORS.` : `A small error in "${e.where}" was recorded and the game kept going.`, 'bad'));   // v0.46.36.12

async function loadData() {
  const out = {};
  await Promise.all(Object.entries(FILES).map(async ([k, f]) => {
    const r = await fetch(`data/${f}.json`);
    if (!r.ok) throw new Error(`Could not load data/${f}.json`);
    out[k] = await r.json();
  }));
  return out;
}

// v0.46.36.8: starting a game is now a loading sequence with a screen of its own (js/loading.js): Restoring progress, Building world, Ready.
const paintFirst = () => new Promise(r => requestAnimationFrame(() => setTimeout(r, 0)));   // lets the loading screen really appear before heavy work blocks the page
const WORLD_PHASES = 17;
function waitForWorld(onPhase) {
  return new Promise((res, rej) => {
    const off = () => { removeEventListener('codemark-load', ph); removeEventListener('codemark-world-ready', ok); removeEventListener('codemark-load-error', bad); clearTimeout(to); };
    const ph = e => onPhase?.(e.detail), ok = () => { off(); res(); }, bad = e => { off(); rej(e.detail?.error || new Error('The world could not be built.')); };
    const to = setTimeout(() => { off(); rej(new Error('Building the world took too long.')); }, 180000);
    addEventListener('codemark-load', ph); addEventListener('codemark-world-ready', ok); addEventListener('codemark-load-error', bad);
  });
}
const busyNudge = () => { window.CODEMARK_BUSY_REJECTS = (window.CODEMARK_BUSY_REJECTS || 0) + 1; Loading.nudge(); };
let busy = false;   // v0.46.36.10: one load at a time; a second tap or file while one is underway only nudges the loading screen
const failMsg = e => { const m = String(e?.message || e || 'Something went wrong.'); return m.length > 200 ? m.slice(0, 200) + '…' : m; };
async function start(state, opts = {}) {
  if (!opts.fromImport) { if (busy) return busyNudge(); busy = true; }
  try { return await startInner(state, opts); } finally { if (!opts.fromImport) busy = false; }
}
async function startInner(state, opts = {}) {
  const prev = opts.prev !== undefined ? opts.prev : (game && G.S ? G.S : null), stats = window.CODEMARK_LOADSTATS = { ...(opts.stats || {}), phases: {} }, t0 = performance.now();
  const retry = () => start(state, { ...opts, prev }), back = () => { if (prev) return start(prev, { prev: null, title: 'Returning to your game' }); Loading.close(); return title(); };
  if (!Loading.isOpen()) Loading.open({ title: opts.title || 'Loading your game', retry, back, backLabel: prev ? 'Return to game' : 'Back to title' });
  Loading.stage(2, 'Restoring your progress'); Loading.progress(null); await paintFirst();
  try {
    const t1 = performance.now(); G.setState(state); closeSheet(); startHud(); stats.restoreMs = Math.round(performance.now() - t1);
    Loading.stage(3, 'Building the world'); Loading.progress(null, 'Starting'); Perf.mark('world build'); await paintFirst();
    const built = waitForWorld(d => { if (d.stage === 'world') Loading.progress(null, `Step ${Math.min(d.index, WORLD_PHASES)} of ${WORLD_PHASES}: ${d.phase}`); });
    const tg = performance.now();
    if (!game) {
      game = new Phaser.Game({
        type: Phaser.AUTO,
        parent: 'game',
        backgroundColor: '#121a16',
        scale: { mode: Phaser.Scale.NONE, width: V.measure(G.S.prefs).W, height: V.measure(G.S.prefs).H, zoom: 1 / V.measure(G.S.prefs).dpr },   // v0.13.2: drawn at device resolution, shown at CSS size
        render: { antialias: !V.lite(G.S.prefs), roundPixels: true, powerPreference: 'default' },   // RAM saver (off by default) turns antialiasing off: this is pixel art
        scene: [WorldScene],
      });
      V.watch(game, () => G.S?.prefs); V.startDetect(game, () => G.S?.prefs);
    } else {
      const sc = game.scene.getScene('world');
      if (sc && sc.sys.isActive()) sc.scene.restart(); else game.scene.start('world');
    }
    stats.engineMs = Math.round(performance.now() - tg);   // starting (or restarting) the Phaser engine itself
    await built; Perf.mark('playing'); stats.totalMs = Math.round(performance.now() - (opts.t0 || t0));
    Loading.done(); if (opts.after) opts.after();
    setTimeout(() => G.autosave(), 50);   // the first save of the new game happens once it is up, so a failed build never overwrites the save you had
  } catch (e) {
    console.error(e); Loading.fail('The world could not be built. ' + failMsg(e), prev ? 'Your previous game is still in memory: choose Return to game. Retry tries this save again.' : 'Retry tries this save again, or go back to the title screen.', { retry, back });
  }
}
// A save file, link or code to load. The loading screen opens first; the running game is untouched until the save has passed validation.
async function importAndStart(source, ctx = {}) {
  if (busy) return busyNudge();
  busy = true;
  const ac = new AbortController(), prev = !ctx.title && game && G.S ? G.S : null, t0 = performance.now();
  Loading.open({ title: 'Loading your save', cancel: () => { ac.abort(); busy = false; Loading.close(); }, retry: () => importAndStart(source, ctx), back: () => Loading.close(), backLabel: prev ? 'Return to game' : 'Back to title' });
  await paintFirst();
  let r; try { r = await importSave(source, Loading, ac.signal); }
  catch (e) { busy = false; if (ac.signal.aborted) return; console.warn(e); Loading.fail(failMsg(e), e.hint || 'Nothing in your current game was changed.', { retry: () => importAndStart(source, ctx), back: () => Loading.close() }); return; }
  try { await start(r.state, { prev, stats: r.stats, t0, title: 'Loading your save', after: ctx.after, fromImport: true }); } finally { busy = false; }
}

async function title() {
  if (game) game.scene.stop('world');
  showTitle(await G.loadSaved(), handlers);
}

const handlers = {
  onContinue: s => start(s),
  onNew: (house, hero, crest, city, look) => start(G.newState(house, hero, crest, city, look), { title: 'Founding your house' }),
  onLoad: s => start(s),
  onImport: (source, ctx) => importAndStart(source, ctx),
  onTitle: title,
};
UI.handlers = handlers;

addEventListener('pagehide', () => { if (G.S) G.autosave(); });
document.addEventListener('visibilitychange', () => { if (document.hidden && G.S) G.autosave(); });

loadData()
  .then(async d => {
    G.setData(d); await title();
    // a save arrived by link: offer to load it
    const m = /[#&]cmk=([^&]+)/.exec(location.hash);
    if (m) { try { offerShared((await validate({ text: 'CMK' + (m[1].startsWith('CMK') ? m[1].slice(3) : m[1]) })).state, handlers, !!(await G.loadSaved())); } catch (e) { console.warn(e); } }
  })
  .catch(e => { document.getElementById('titleButtons').innerHTML = `<p class="loading">${String(e.message).replace(/</g, '&lt;')}</p>`; });
window.CODEMARK = G; window.CODEMARK_GAME = () => game; // debug handles for testing in the console
