// Boot: load the data files, show the title, start the world.
import * as G from './state.js';
import { showTitle, startHud, closeSheet, offerShared, UI } from './ui.js';
import { WorldScene } from './world.js';
import * as V from './viewport.js';

const FILES = { camping: 'camping', bank: 'bank', jade: 'jade', platinum: 'platinum', kunai: 'kunai', k10: 'k10', runeguild: 'runeguild', rift: 'rift', central: 'central', harvest: 'harvest', curtain: 'curtain', silvermoon: 'silvermoon', hunting: 'hunting', springs: 'springs', jeweler: 'jeweler', wardrobe: 'wardrobe', swimming: 'swimming', transporter: 'transporter', housing2: 'housing2', world: 'world', rescues: 'rescues', tidelove: 'tidelove', castle: 'castle', pets: 'pets', applewick: 'applewick', lyceria: 'lyceria', bases: 'bases', status: 'status', story: 'story', subtitles: 'subtitles', vehicles: 'vehicles', maps: 'maps', worldmap: 'worldmap', beastfolk: 'beastfolk', teahaven: 'teahaven', order: 'order', skills: 'skills', items: 'items', biz: 'businesses', crest: 'crest', quests: 'quests', npcs: 'npcs', familiar: 'familiar', magic: 'magic', alignment: 'alignment', controls: 'controls', addons: 'addons', land: 'land', guilds: 'guilds', weapons: 'weapons', buffs: 'buffs', archive: 'archive', houses: 'houses', animals: 'animals', crops: 'crops', recipes: 'recipes', ventures: 'ventures', staff: 'staff', sprites: 'sprites', enchant: 'enchant', gear: 'gear', chests: 'chests', followers: 'followers', golden: 'golden_society', properties: 'properties', interiors: 'interiors', ringperks: 'ringperks', furniture: 'furniture', bonds: 'bonds', occupations: 'occupations', culture: 'culture', hevents: 'hevents', goldenbonds: 'golden_bonds', k7story: 'k7story', estates: 'estates', music: 'music', boats: 'boats', bards: 'bards', treasure: 'treasure', sea: 'sea', seazones: 'seazones', markbook: 'markbook', bosses: 'bosses', jon: 'jon', trees: 'trees', races: 'races', market: 'market', crowns: 'crowns', estateprops: 'estate_props', venues: 'venues' };
let game = null;

async function loadData() {
  const out = {};
  await Promise.all(Object.entries(FILES).map(async ([k, f]) => {
    const r = await fetch(`data/${f}.json`);
    if (!r.ok) throw new Error(`Could not load data/${f}.json`);
    out[k] = await r.json();
  }));
  return out;
}

function start(state) {
  G.setState(state);
  closeSheet();
  startHud();
  if (!game) {
    game = new Phaser.Game({
      type: Phaser.AUTO,
      parent: 'game',
      backgroundColor: '#121a16',
      scale: { mode: Phaser.Scale.NONE, width: V.measure(G.S.prefs).W, height: V.measure(G.S.prefs).H, zoom: 1 / V.measure(G.S.prefs).dpr },   // v0.13.2: drawn at device resolution, shown at CSS size (js/viewport.js)
      render: { antialias: !V.lite(G.S.prefs), roundPixels: true, powerPreference: 'default' },   // RAM saver (off by default) turns antialiasing off: this is pixel art
      scene: [WorldScene],
    });
    V.watch(game, () => G.S?.prefs); V.startDetect(game, () => G.S?.prefs);
  } else {
    const sc = game.scene.getScene('world');
    if (sc && sc.sys.isActive()) sc.scene.restart(); else game.scene.start('world');
  }
  G.autosave();
}

async function title() {
  if (game) game.scene.stop('world');
  showTitle(await G.loadSaved(), handlers);
}

const handlers = {
  onContinue: s => start(s),
  onNew: (house, hero, crest, city, look) => start(G.newState(house, hero, crest, city, look)),
  onLoad: s => start(s),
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
    if (m) { try { offerShared(await G.decodeTransfer('CMK' + (m[1].startsWith('CMK') ? m[1].slice(3) : m[1])), handlers, !!(await G.loadSaved())); } catch (e) { console.warn(e); } }
  })
  .catch(e => { document.getElementById('titleButtons').innerHTML = `<p class="loading">${String(e.message).replace(/</g, '&lt;')}</p>`; });
window.CODEMARK = G; window.CODEMARK_GAME = () => game; // debug handles for testing in the console
