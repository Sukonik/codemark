import { createSaveStorage } from './save-storage.js';
import { WARDROBE_PRESETS, wardrobeChoice, wardrobeRecipe, cleanWardrobe } from './follower-wardrobe.js';
import { normalizeDifficulty, damageMultiplier, TACTICAL_PROFILES } from './difficulty.js';
import { questItemIds, questItemCount } from './inventory.js';
// Game state + rules that don't depend on rendering.
// The whole save is one plain object, which is also the Packet format.

import { VERSION } from './version.js';
import { report as reportError } from './errors.js';
import { ENTOURAGE_ID, entourageProgress, relationshipCredit, relationshipDelta, backfillRelationshipXp } from './entourage.js';
import { objectives as qcObjectives, guidanceTarget as qcGuidance } from './quest-compass.js';
import { live as bossLive } from './boss.js';
import { normalizeAddons, normalizeAudio, addonStatus, setAddonPreference } from './addons.js';

export const SAVE_KEY = 'codemark.save.v1@v0.47.16';
export const PACKET_KIND = 'codemark-packet';

export let D = null;       // loaded data
export let S = null;       // current state
const listeners = new Set();

export function setData(d) {
  D = d;
  for (const c of D.crops?.crops || []) if (!D.items.items.some(i => i.id === c.id)) D.items.items.push({ id: c.id, name: c.name, value: c.value, color: c.color, icon: c.icon, cat: c.group, ...(c.heal ? { use: { heal: c.heal, label: 'Eat' } } : {}) });   // v0.12.7: every crop is also an item
  for (const it of D.trees?.items || []) if (!D.items.items.some(i => i.id === it.id)) D.items.items.push(it);   // v0.24.1: tree fruits and crafting items
  for (const [ch, [tid]] of Object.entries(D.world?.treeChars || {})) {                                     // one resource per map character (a tree can stand on grass, sand or jungle floor)
    const t = D.trees?.trees?.find(x => x.id === tid); if (!t) continue;
    D.items.resources[ch] = { id: tid, tex: 'tree_' + tid, label: t.label, skill: 'woodcutting', item: t.item, xp: t.xp, respawn: t.respawn, chance: t.chance, drops: t.drops, tree: true };
  }
  dirty();
}
export function on(fn) { listeners.add(fn); return () => listeners.delete(fn); }
// v0.47.0: one listener that throws must not abort the change that fired the event (a companion joining, a quest step). The error is recorded and the other listeners still run.
export function emit(type, info) { for (const fn of [...listeners]) { try { fn(type, info); } catch (e) { reportError('event:' + type, e); } } }
export function setState(s) {
  S = migrate(s); dirty(); recalcMaxHp(); campGift();   // v0.44: every player gets Jon's Thumb Drive 18 on their next login
  syncCrestBox(S);
  S.magic.cooldownUntil = {};   // cooldowns are per session, never carried between devices
  const last = S.log[S.log.length - 1];
  if (!last || Date.now() - Date.parse(last.at) > 30 * 60000) logEvent('Back in the vale');
  emit('load');
}

// ---------- play log ----------
// One line per notable event: real timestamp (for grouping by date) plus the in-game day.
export const LOG_MAX = 400;
export function logEvent(text) {
  if (!S) return;
  S.log.push({ at: new Date().toISOString(), day: S.time.day, text });
  if (S.log.length > LOG_MAX) S.log.splice(1, S.log.length - LOG_MAX); // keep the founding entry
}
on((type, i) => {
  if (!S) return;
  if (type === 'levelup') logEvent(`${D.skills.skills.find(k => k.id === i.id)?.name || i.id} reached level ${i.level}`);
  if (type === 'deed') logEvent(`Deed earned: ${i.name}`);
  if (type === 'crest-award' && !i.deed) logEvent(`Crest earned: ${i.name}`);
  if (type === 'manager') logEvent(i.keep >= 0 ? `Brewery dawn report: kept ${i.keep} gold (${i.made} ale sold)` : `Brewery restocked grain for ${-i.keep} gold`);
  if (type === 'invest') logEvent(`Dawn: your investments paid ${i.gold} gold`);
  if (type === 'contract') logEvent(`Hilde paid ${i.gold} gold for ${i.ale} ale`);
});

// Every state field and its default lives here, and only here. Older saves get any
// missing field filled in on load (see migrate), so adding a field is one line below.
function defaults() {
  const [sx, sy] = D.world.spawn;
  return {
    hp: 20, maxHp: 20, gold: 20,
    inv: {},
    skills: Object.fromEntries(D.skills.skills.map(s => [s.id, 0])),
    time: { day: 1, min: 8 * 60 },
    pos: { x: sx * 32 + 16, y: sy * 32 + 16 },
    owns: {},
    biz: { brewery: { grain: 0, ale: 0, progress: 0, upgrades: [], manager: false, staff: 0, ledger: null, used: 0 } },
    k7story: { stage: 'start', heard: {} },   // v0.38.6: the meeting in Alex's Lair ('start', 'refused', 'join', 'help', 'sovereign')
    rings: { daily: 0, weekly: 0, weeklyA: 0, envoy: null, standing: {}, elemental: { on: false, kind: 'fire' } },   // v0.38.21: signature rings (data/ringperks.json)
    household: { where: {}, activity: {}, decor: {}, weapons: {}, memories: {}, ver: {}, bond: {}, job: {}, culture: {}, overheard: {}, event: { last: 0, pending: null, seen: null } },   // v0.38.16 residents; v0.38.22 activity, furniture, weapon mounts, memory plaques   // v0.38.16 Living Estates: which followers live inside ('in') or outside ('out') the homes they wait at
    estates: { owned: {}, inherit: {}, warmed: {} },   // v0.37.4: Golden Society estates, {since, lifetime, customers, ledger[], today, banner, visits}
    books: { days: [] },   // v0.20.1: daily profit books, last 14 days
    quests: {},
    stats: { sold: {}, kills: {}, weaponKills: {}, earned: 0, played: 0 },
    slept: {},
    springs: { found: {}, dips: {}, drank: {}, buff: null, soaks: 0, soakDay: 0, soaked: {}, inHot: false, tooWarm: false },   // v0.43.1: the Spring Log
    pavilion: { bondDay: 0, uses: 0 },
    kunai: { claimed: false, giftDay: {} },   // v0.46.8: the Kunai Guild
    festival: { day: 0, played: 0, bondDay: 0 },   // v0.46.4: Hamayoko Matsuri
    beach: { day: 0, done: [], bondDone: [], beachDay: 0 },   // v0.46.2: resort beach activities, per game day   // v0.46: pool pavilion service
    jade: { standing: 0, giftDay: 0, tiers: {} },   // v0.45.7: standing at the Jade Court
    bank: { mode: null, pending: null, branches: {}, lifetime: 0, visit: {} },   // v0.45.2: the Jade banks after the Bank Owner quest
    tally: {},   // v0.46.29: kill counts for quests ({ key: n })
    mail: [],   // v0.46.27: Terminal correspondence { id, from, place, subject, body, day, read }
    runeGuild: { offered: false, invested: false, via: null, paidAt: null, dueAt: null, built: false, builtDay: null },   // v0.46.27: the Rune Guild reconstruction (paid once, never twice)
    ruin: { cd: {}, identified: 0, finds: 0, exchanged: 0 },   // v0.46.27: the Ruin Recovery Office
    wildlife: { seen: {} },   // v0.45.4: the MarkBook Wildlife Collection (animals you photographed)
    hunt: { tracked: {}, slain: {} },   // v0.44.4: rare game tracks found and when each was last slain
    campStore: { furn: [], chest: {} },   // v0.44.2: camp furniture and the camp chest (they stay with you when you pack up)
    camp: null,   // v0.44: the campsite { x, y, cabin: null | 'wood' | 'stone', day }
    pelts: [],   // v0.43: gifts of fur waiting for a follower who finds something on the road
    jeweler: { n: 0, given: [], text: '' },   // v0.42.6: Ilsa Brightvein's gifts
    stageAt: {},   // v0.42.6: the day a repeating stage (stage.every) last ran
    manors: {},   // v0.39.4: per estate, the retired owner's tea days (S.manors[estate] = { tea: lastDay, teas: n, gifts: [3, 7] })
    favorite: null,   // v0.39.3.3: the one favorite spot of the 8 Digit Calculator Resin Watch: { x, y, label }   // v0.39.3.1: shop id -> the day you last slept there (the Transporter can take you back to any bed you have used)
    profile: { originCity: '', path: null, pathAt: null, askAfter: D.alignment?.askAfterSeconds ?? 300 },
    flags: {},
    magic: { entries: [], known: [], active: null, cooldownUntil: {}, slots: [null, null, null, null] },   // v0.12.8: four quick-cast slots
    markbook: { met: {}, lore: [] },   // v0.29.3: lore = ids of knowledge entries you have unlocked
    followers: { cap: 4, wardrobe: {}, packs: {}, pairSaid: {}, party: [], waiting: {}, paid: {}, endorsed: {}, wield: {}, said: {}, settings: { distance: 'snug', talk: 'often' }, bonus: { day: 0, percent: 0, sources: [] }, resting: false, quests: {}, lives: { done: {}, story: {}, warned: {}, reactDay: {}, said: {} } , missing: {} },   // v0.40.9.3: personal milestones, stories told, mob warnings given, chatter days
    land: { plots: {} },
    yuhold: { parties: 0, lastParty: -99 },
    guilds: {},
    weapons: [],
    equipped: null,
    favorites: [], wheelNote: null, destinations: { seen: {} }, dragon: { riding: false }, swim: { on: false, tiles: 0, acc: 0 }, wardrobe: { worn: {}, sets: {}, presets: {} },   // v0.45.5: six outfit presets for you and your party. v0.40.9.4: destinations you have walked into
   
    weaponsFound: [],
    seenWeapons: [],
    dropPity: 0,
    chests: {},
    enchants: {},
    gear: { armor: null, jewelry: null, mask: null, head: null, crown: null, eyes: null, neck: null, shoulders: null, arms: null, cape: null, hands: null, ring1: null, ring2: null, ring3: null, ring4: null, ring5: null, feet: null, wrist: null, ward: null, tech: null },   // v0.12.7: a full equipment screen
    status: { poison: 0 },
    invest: {},
    trade: { earned: 0, sales: 0 },   // v0.24.2: the Sahrani caravan ledger
    bestiary: {},
    adaptLog: {},   // v0.36.5: adaptations you have met (Bestiary > Adaptations)
    gate: { tollUntil: 0, motherDown: 0, motherDrop: false },
    animals: { tended: {} },
    farm: { beds: {} },                  // v0.12.7: garden beds on your land, by plot
    pets: { gifted: [], giftSerial: 0, giftRewards: {}, names: {}, spots: {}, last: null, dungeon: 'wait', cats: [], eagles: [], fishes: [], out: { cat: null, eagle: null, fish: null }, lastBy: { cat: null, eagle: null, fish: null }, buttons: { dog: true, cat: false, eagle: false, fish: false }, inside: {}, petted: {}, adopted: {}, cd: {} },   // v0.18.0: pet names, where waiting pets are, dungeon preference
    castle: { stable: false, horses: [], dogs: [], dog: null, dogPending: false, homes: {} },   // v0.16.5: the castle's stable and dogs
    wedding: { spouse: null, day: 0 },
    races: { best: {}, tier: {}, runs: 0 },   // v0.24.8: Dune Riders race times (best seconds, best tier index) and runs
    reach: { water: 60 },   // v0.24: the Barren Reach. Water you carry in the desert (60, or 160 with a Waterskin); heat drains it by day
    meal: null,    // v0.17.0: the timed buff from a meal or a whetstone { kind, amount, until }
    fashion: {},   // v0.16.6: the design you chose for each fashion piece
    beastfolk: {},   // v0.22: S.beastfolk[townId] = { standing, greeted, sold, contracts: { id: day } } (data/beastfolk.json)
    maps: { seen: {}, last: '', told: {}, explained: false },
    worldmap: { fog: '', init: false, charts: [] },   // v0.35: the World Map fog, one '0' or '1' per 8-tile cell (revealed as you walk or discover a place)   // v0.21.9: S.maps.seen[buildingId] = day you first walked up to it; last = the last town map shown
    vehicles: { owned: [], active: null, riding: false, uid: 0, drive: false, sales: 0, profit: 0 },   // v0.21.7: bikes, motorcycles and cars from the Three Brothers (spot: a parked tile, or 'drive' when stored in Alex's Thumb Drive 99)
    mounts: { horse: null, riding: false },   // v0.12.7: your horse (name, bond, fed) and whether you are riding
    look: { gender: 'male', hairstyle: '', hair: '', skin: '', body: '', headwear: '' },   // v0.12.4: how your hero looks (blank means the default for that gender)
    kingdom: { standing: 0 },            // v0.12.1: your standing in Aldermark (one number for now)
    gearOwned: [],
    buffs: {},
    kiriya: { offerMade: false, offer: { perDay: 3100, negotiated: false, closed: '' }, deal: { signed: false, perDay: 0, day: 0, paidThrough: 0, paidTotal: 0, conditions: [], commitments: [], cover: false }, said: { mari: '', tem: '', ray: '' }, mari: { counter: '' }, stance: '', notes: [], ledger: { pages: 0, removed: [], recovered: [] }, pledge: null },   // v0.46.36.11: A Seat at the Table (data/kiriya.json). One offer, one deal; the numbers live here so a save, a reload or a renegotiation can never pay twice.
    crowns: { claimed: false, title: '', favor: { yuhold: 0, houses: {} } },   // v0.25.4.1: The Three Crowns. Only the reward is stored here; rescued/eligible/recruited/housed are read from rescues, followers and waiting
    compass: { guide: null, waypoint: null, show: true, mode: 'classic' },   // v0.25.3.2: what the Quest Compass tracks, your own waypoint, and whether the arrow shows; mode is minimal, classic or detailed (v0.25.3.6)
    prefs: { difficulty: 'normal', compat: true, ramSaver: false, batterySaver: false, spellButtons: false, matchScreen: true, vehicleButton: false, transportButton: true, campButton: true, huntButton: true, chopButton: true, fishPets: false, intelligentMaps: false, locateButton: false, locateDialog: false, locatePrompt: true, questList: false, combatButton: false, leftHanded: false, cabinet: 'open', royalStyle: 'papercraft' },
    subs: { follower: 'yellow', companion: 'lightyellow', followerFont: 'default', companionFont: 'default', uiFont: 'default', size: 'normal', time: 'normal', place: 'bottom' },   // v0.21.2 (uiFont v0.21.3: the menu text font, Inter by default): chat subtitle colour and font for followers and for companions (data/subtitles.json)
    crafts: { made: {} },
    ventures: {},
    crew: [],
    tidelove: { promised: false, gifts: [], cass: 0 },
    mansion: { stage: 0, path: null, funds: 0, guests: 0 },   // v0.16.3: Nissa's dream (0 untold, 1 told, 2 saving together, 3 bought) and people sheltered there   // v0.16.1: Nissa Tidelove's promise and the gifts you have had from her
    emancipation: { freed: 0, safe: 0, k1: 0, k2: 0, folk: 0 },   // v0.15.2: freed people, those sent to safety, and your name with Aldermark's nobles (k1), Lyceria (k2) and townsfolk
    supply: { agreements: {}, collected: {} },   // v0.46.34.2: Harvest of Kings supply agreements with the eight Kingdom 8 estates
    central: { rep: {}, cool: {}, ally: {}, honored: {} },   // v0.46.34.1: the six neutral towns of the Central Territories
    mori: { state: 'free', first: 0, due: 0, warned: false, tier: '', hostile: [], down: {}, joined: {}, day: 0 },   // v0.46.33: Mori free, occupied or liberated
    rift: { trials: {}, duo: { wins: 0, losses: 0 }, trained: {} },   // v0.46.32: the Rift Trial Ledger
    jon: { courier: false, state: 'idle', nextDay: 0, dueAt: 0, fights: 0, wins: 0, losses: 0, friend: null, friendAsked: false, destLogged: false, duels: {} },   // v0.23.3 (duels: v0.23.5, wand duels at the Spark Wands Hall): the first encounter with Jon Saphir (data/jon.json)
    anna: { bonus: false, state: '', paid: false, mansion: false, gift4k: false, title: '', royal: false, outfit: 'annastasia' },   // v0.18.6: Annastasia Valcrest and King Aldric's gifts
    lyceria: { standing: 0, cleared: {}, duke: false },
    teahaven: { standing: 0, greeted: false, sold: 0, lanes: 0, contracts: {} },   // v0.20.3.4: standing with the Blue Goblins of Teahaven (data/teahaven.json)
    bases: {},   // v0.20.3: S.bases[id] = { kills, clears, cleared, last, taken, paid } (enemy bases, data/bases.json)
    order: { pending: false, letter: 0, joined: false, joinedDay: 0, walked: 0, status: 0, hired: 0, bound: 0, broken: false, brokenDay: 0, nadia: 0, key: 0, freed: 0, hiredFree: [] },   // v0.21: Break the Order (nadia = day you met her, key = day she gave the Moon Key)   // v0.20.0: the BlackBeast Order (DRAFT)   // v0.19.0: your name with the Sahrani court (Kingdom 2)
    smith: { last: 0, say: '', weapon: '' },   // v0.18.6: Brynjolf's gifts
    rescues: {},   // v0.15.1: S.rescues[id] = { state: 'active' | 'freed' | 'done', kills, negotiated, outcome, day }
    companions: { lumen: { show: true, distance: 'snug', talk: 'often' }, salt_knight: { show: true, distance: 'snug', talk: 'often' } },   // v0.14.5 Companions menu
    dungeons: { cleared: {}, day: {}, entered: {} },   // v0.14.1: boss dungeons (cleared[bossId] = true, day[bossId] = day it fell)
    mana: D.magic?.mana?.max ?? 100,
    discovered: [],
    seaLog: [],   // v0.28.4: sea zones you have sailed into
    controls: structuredClone(D.controls?.defaults ?? { keys: {}, slots: {} }),
    deeds: [],
    crestBox: { awards: [], legacyMarks: [] },
    addons: normalizeAddons({}, D.addons || { addons: [] }),
    audio: normalizeAudio({}),
    respawn: null,
    secrets: { found: {} },
    isleNotes: [],   // v0.29.2: ids of the Diver's Logbook pages you have read
    bards: { instrument: null, songs: [], buff: null, cool: {}, played: 0, best: {} },
    deepDive: {},   // v0.34.2: spot id -> the day it was last searched
    boat: { owned: ['rowboat'], using: null, pick: null, at: null, fits: [], rent: null },   // v0.46.5: rent is { id, until } for a day-hire boat
      // v0.34.1: fits are ship fittings bought at Joko's Yard
    sea: { krakenSeen: 0, mermaidTalks: 0 },
    music: { on: true, track: 'hearth', auto: true, volume: 1 },
    schools: { sessions: {}, last: {}, spar: {}, tournament: { entered: 0, wins: 0, champion: false, lastDay: -99 } },   // v0.47.1 The Golden Martial Schools
    audius: { source: 'game', last: null, favorites: [], lists: [] },   // v0.47.0.2 the optional Audius Music Player AddOn: which source the Music tab shows and what you last chose
    tips: {},
    familiar: { name: D.familiar.name, form: 'orb', human: false, lamp: { on: true, mode: 'glow', known: ['glow'], style: 'classic' } },
    created: new Date().toISOString(),
    log: [],
  };
}
const isObj = v => v && typeof v === 'object' && !Array.isArray(v);
function fill(target, def) {
  for (const k of Object.keys(def)) {
    if (target[k] === undefined) target[k] = structuredClone(def[k]);
    else if (isObj(def[k]) && isObj(target[k])) fill(target[k], def[k]);
  }
}
// Steps for changes defaults can't express (renames, reshaping, converting values).
// Append only, never edit or reorder: entry i upgrades a save from rev i to rev i+1.
const MIGRATIONS = [
  s => { syncCrestBox(s); }, // rev 0 -> 1: recover earned crests
  s => { // rev 1 -> 2: MarkBook. People you already knew are in the book; Georgy's upgrade follows his quest.
    const q = s.quests || {}, day = s.time?.day || 1;
    for (const [id, quest] of [['oren', 'mark_remembers'], ['georgy', 'georgy_arrives']])
      if (q[quest] && !s.markbook.met[id]) s.markbook.met[id] = { first: day, last: day, affection: 0, today: 0, todayDay: 0 };
    if (q.georgy_arrives?.done) s.flags.markbookUpgrade = true;
  },
  s => { // rev 2 -> 3: keys. The Bag moves from L to I, and no key may do two jobs.
    const c = s.controls, acts = D.controls?.actions || [], reserved = D.controls?.reserved || [];
    if (c.slots.slotL === 'bag' && c.keys.slotL === 'KeyL') c.keys.slotL = 'KeyI';
    const seen = new Set();   // actions earlier in the list keep their key; later duplicates (the new ones) go unbound
    for (const a of acts) {
      const k = c.keys[a.id]; if (!k) continue;
      if (reserved.includes(k) || seen.has(k)) c.keys[a.id] = ''; else seen.add(k);
    }
  },
  s => { // rev 3 -> 4: RAM saver is now off by default (it was on in v0.8), and Followers are on by default.
    s.prefs.ramSaver = false;
    s.addons.preferences['followers-and-household'] = true;
    if (s.controls?.keys?.followers === 'KeyJ' && !Object.values(s.controls.keys).includes('KeyF')) s.controls.keys.followers = 'KeyF';
  },
  s => { // rev 4 -> 5 (v0.10): new Lamp and Music keys. Older bindings keep their key; a new action that clashes goes unbound.
    const c = s.controls, seen = new Set();
    for (const a of (D.controls?.actions || [])) {
      const k = c.keys[a.id]; if (!k) continue;
      if (seen.has(k)) c.keys[a.id] = ''; else seen.add(k);
    }
    s.addons.preferences['bards-and-music'] = true;       // Bards (Ska first) are on by default in v0.10
  },
  s => { // rev N -> N+1 (v0.12.7): rings and other new slots. A ring worn in the old 'jewelry' slot moves to ring 1; everything else stays put.
    const id = s.gear?.jewelry, def = id && D.gear?.gear?.find(g => g.id === id);
    if (def && def.slot && def.slot !== 'jewelry') { s.gear.jewelry = null; const at = def.slot === 'ring' ? 'ring1' : def.slot; if (!s.gear[at]) s.gear[at] = id; }
  },
  s => { // rev N -> N+1 (v0.12.8): spells you already know fill the four quick slots in the order you learned them
    const sl = Array.isArray(s.magic.slots) ? s.magic.slots : (s.magic.slots = [null, null, null, null]);
    for (const id of s.magic.known || []) if (!sl.includes(id)) { const i = sl.indexOf(null); if (i >= 0) sl[i] = id; }
  },
  s => { // rev N -> N+1 (v0.12.9): new key actions (magic wheel U, spell slots 1 to 4). A new action never steals a key an older action already uses.
    const c = s.controls, taken = new Set(Object.entries(c.keys).filter(([id]) => !/^spell(wheel|[1-4])$/.test(id)).map(([, k]) => k).filter(Boolean));
    for (const id of ['spellwheel', 'spell1', 'spell2', 'spell3', 'spell4']) { const k = c.keys[id]; if (k && taken.has(k)) c.keys[id] = ''; else if (k) taken.add(k); }
  },
  s => { // rev 8 -> 9: the night light goes back to the classic v0.1/v0.2 style (the old default 'soft' left a lit patch in the top-left corner)
    if (s.familiar?.lamp && (!s.familiar.lamp.style || s.familiar.lamp.style === 'soft')) s.familiar.lamp.style = 'classic';
  },
  s => { // rev 9 -> 10 (v0.18.5): the Orchard Road was built where the dungeon blocks used to start, so the dungeons slid 64 rows down; a save standing inside one moves with it
    if (s.pos && s.pos.y >= 282 * 32) s.pos.y += 64 * 32;
  },
  s => { // rev 10 -> 11 (v0.19.0): Lyceria was built where the dungeon blocks used to start (row 344), so the dungeons slid 96 rows down
    if (s.pos && s.pos.y >= 344 * 32) s.pos.y += 96 * 32;
  },
  s => { // rev 11 -> 12 (v0.21.3): the caption font list became ten clean UI fonts with Inter first; the old picks (Clear, Modern, Handwritten...) fall back to Inter
    const keep = ['default', 'roboto', 'dmsans', 'poppins', 'worksans', 'sora', 'bebas', 'spacemono', 'geist', 'manrope'];
    if (s.subs) for (const k of ['followerFont', 'companionFont']) if (!keep.includes(s.subs[k])) s.subs[k] = 'default';
  },
  s => { // v0.23: Voltgard grows the map south by 68 rows, so the dungeon blocks moved down; anyone saved inside one moves with them
    if (s.pos && s.pos.y >= 442 * 32) s.pos.y += 68 * 32;
  },
  s => { // v0.25.3.5: everyone carries a Wayfinder's Compass (a quest item, so it can never be sold or lost)
    s.inv = s.inv || {}; if (!s.inv.compass) s.inv.compass = 1;
  },
  s => { // v0.38.12: reef fish pets are opt-in; keep them on only for players who already own a fish
    if (s.prefs && s.prefs.fishPets !== false && !(s.pets?.fishes?.length)) s.prefs.fishPets = false;
  },
  s => { // Followers II: one-time, evidence-based relationship skill credit for existing saves.
    backfillRelationshipXp(s);
  },
  s => { retroForge(s); },   // v0.40.7: Hammerdeep's Deep Gate. Players who finished Anvil and Ember, or already stood in Hammerdeep, keep their way down
  s => { retroForge(s); },   // v0.40.8: any one finished quest opens the Deep Gate, so run it again for saves already at the last revision
  s => { if (s.discovered && !Array.isArray(s.discovered)) s.discovered = [...new Set(Object.entries(s.discovered).map(([k, v]) => v === true ? k : typeof v === 'string' ? v : null).filter(Boolean))]; },   // v0.46.29: the oldest saves kept found places as an object ({ 0: 'emberwell', saltby: true })
  s => { if (s.flags?.islesOpen) s.flags.k10Open = true; },   // rev -> next (v0.46.36.10): the Southern Charter now also opens Melos Strait for private boats; saves that already hold the charter get it
  s => { if (['nanhai', 'sunmere', 'kjade'].some(id => s.discovered?.includes(id))) for (const f of ['k9Open', 'islesOpen', 'k10Open']) (s.flags ||= {})[f] = true; },   // rev -> next (v0.47.0): saves that have already found Kingdom 8 get the open sea routes
];
// The Deep Gate opens for friends of the Forgewrights. Older saves finished Anvil and Ember (or walked down) before forgeFriend and hammerdeepOpen were saved, so recognise what they already did.
export function retroForge(s) {
  const f = s.flags || (s.flags = {});
  const has = (list, id) => Array.isArray(list) && list.includes(id);   // very old saves keep these in other shapes
  if (s.quests?.anvil_and_ember?.done || has(s.deeds, 'yuhold:forge')) f.forgeFriend = true;
  const anyQuest = Object.values(s.quests || {}).some(q => q?.done);   // v0.40.8: any ONE finished quest is enough (the gate is already deep in Yuhold)
  if (f.forgeFriend || anyQuest || has(s.discovered, 'hammerdeep') || s.quests?.ketta_sunlight) f.hammerdeepOpen = true;
}
export function migrate(s) {
  fill(s, defaults());
  s.followers.wardrobe = cleanWardrobe(s.followers.wardrobe);
  s.addons = normalizeAddons(s.addons, D.addons || { addons: [] });
  // Earlier Entourage builds allowed switching it off with an oversized party.
  // Restore the expansion in those saves instead of dismissing companions.
  if (D.addons?.addons?.some(a => a.id === ENTOURAGE_ID) &&
      s.followers.party.length > 4 && s.addons.preferences[ENTOURAGE_ID] === false) {
    s.addons.preferences[ENTOURAGE_ID] = true;
  }
  s.prefs.difficulty = normalizeDifficulty(s.prefs.difficulty);
  s.audio = normalizeAudio(s.audio);
  if (!Array.isArray(s.crest.marks)) s.crest.marks = [];
  for (let r = s.rev || 0; r < MIGRATIONS.length; r++) MIGRATIONS[r](s);
  s.rev = MIGRATIONS.length;
  return s;
}

export function newState(house, hero, crest, city = '', look = null) {
  const st = { v: 1, rev: MIGRATIONS.length, house, hero, crest: { ...crest, marks: [] }, ...defaults() };
  if (look) st.look = { ...st.look, ...look };   // v0.28: Found Your House picks the starting character
  st.profile.originCity = cleanCity(city);
  st.inv.compass = 1;   // v0.25.3.5: the Wayfinder's Compass is in every new bag
  st.inv.jons_thumb_drive_18 = 1; st.flags.campGift = true;   // v0.44: Jon Saphir's gift to every player
  st.log.push({ at: st.created, day: 1, text: `House ${house} founded by ${hero}` });
  return st;
}

// ---------- profile, path, quests and magic (Emberwell Update) ----------
export function cleanCity(t) { return String(t ?? '').replace(/[\u0000-\u001f<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, 40); }
export function setOriginCity(t) {
  if (!S) return false;
  S.profile.originCity = cleanCity(t);
  logEvent(S.profile.originCity ? `Earth origin set: ${S.profile.originCity}` : 'Earth origin cleared');
  emit('profile'); return autosave();
}
export const pathInfo = id => D.alignment?.paths.find(p => p.id === id);
export function choosePath(id) {
  if (!S || S.profile.path || !pathInfo(id)) return false;   // once only
  S.profile.path = id; S.profile.pathAt = new Date().toISOString();
  logEvent(`Chose the ${pathInfo(id).name} path`);
  emit('path', { id }); autosave(); return true;
}
// The Light/Dark question comes once, after some active play, at a quiet moment.
export function pathDue() { return !!S && !S.profile.path && S.stats.played >= S.profile.askAfter; }
export function deferPath() { S.profile.askAfter = S.stats.played + (D.alignment?.askAgainSeconds ?? 300); }
// The JumpDrive from Georgy wakes the phone, the Terminal and spellcasting. Georgy is always in the world, so every route can reach him.
export const hasJumpDrive = () => !!S?.flags.jumpDrive;

// v0.21.4: chain quests (kind "chain") have several steps. A step with a `wait.flag` moves on by itself when that flag is set (for example when a base is cleared).
const OPEN_KINGDOMS = ['k9Open', 'islesOpen', 'k10Open'];
// v0.47.8 a follower's unlockable gift: handed over once, when your bond with them reaches the level in data/followers.json (gift.at)
export function followerGiftCheck() {
  for (const id of partyIds()) for (const t of talentStatus(id)) if (!t.unlocked && t.have >= t.days) { S.flags['fgtal_' + id + '_' + t.id] = true; logEvent(`${npcInfo(id)?.name || id}: a talent awakened, ${t.name}`); emit('talent', { id, name: npcInfo(id)?.name || id, talent: t.name, text: t.text }); }
  for (const id of partyIds()) { const f = followerDef(id), g = f?.gift; if (!g || S.flags['fgift_' + id] || (S.markbook?.met?.[id]?.affection || 0) < g.at) continue; S.flags['fgift_' + id] = true; const r = giveGear(g.gear); logEvent(`${npcInfo(id)?.name || id} gave you a gift`); emit('gift', { id, gear: g.gear, text: g.text, dup: !!r?.dup }); }
}
export function questWaitCheck() {
  let moved = false;
  followerGiftCheck();
  syncQuestChains();
  retroForge(S);   // v0.40.7
  followerLifeCheck();   // v0.40.9.3
  if (partyHasTag('lionheart')) S.flags.lionheartJoined = true;   // v0.40.9.6
  for (const id of ['nanhai', 'sunmere', 'kjade']) if (S.discovered?.includes(id)) S.flags['disc_' + id] = true;
  if (S.flags.disc_nanhai || S.flags.disc_sunmere || S.flags.disc_kjade) for (const f of OPEN_KINGDOMS) S.flags[f] = true;   // v0.47.0: finding Kingdom 8 was the last real barrier; Kingdoms 9 and 10 then open to private boats (the charter quests stay as optional story)
  if (S.flags.k8Open) S.flags.k8GateFound = true; if (S.flags.disc_nanhai || S.discovered?.some(p => p.startsWith('jh_'))) S.flags.k8LandingSeen = true;   // v0.39.8: places you have already found count for The Eighth Signal, even from old saves
  for (const q of D.quests?.quests || []) {
    const st = S.quests?.[q.id]; if (!st || st.done || q.kind !== 'chain') continue;
    while (q.steps[st.step]?.wait && S.flags[q.steps[st.step].wait.flag]) { st.step++; moved = true; }
    if (st.step >= q.steps.length) { completeQuest(q); moved = true; continue; }   // v0.25.4.1: a last step that waits on a flag finishes the quest itself
    const rs = q.steps[st.step]?.rescue; if (rs && !S.rescues?.[rs] && rescueDef(rs)) { acceptRescue(rs); moved = true; }   // v0.25.4.1: a step can open a rescue job (The Three Crowns)
  }
  if (moved) emit('quest-step');
  return moved;
}
// Applies a finished quest's reward exactly once (safe to call twice).
// v0.25.3.3: the two chain moves the world scene makes, shared so tests play the same code the game runs.
// ---- v0.37.0 Oriomark: the sealed road. Four seals cross the Unlit Road (world.gates k7_seal1..4, flags k7Lit1..4); each opens when you relight the lamp post just south of it (world.lampPosts). ----
export const lampPostDef = id => (D.world.lampPosts || []).find(l => l.id === id);
export const roadLit = n => !!S.flags['k7Lit' + n];
export function relightLamp(id) {                                       // 'ok' | 'lit' | 'nofolio' | 'none'
  const l = lampPostDef(id); if (!l) return 'none';
  if (S.flags[l.flag]) return 'lit';
  if (!(S.inv.lamplit_folio > 0)) return 'nofolio';
  S.flags[l.flag] = true; logEvent(`House ${S.house} relit ${l.name} on the Unlit Road`); emit('road'); autosave(); return 'ok';
}
// The lair gate opens for a traveler who knows one spell of Shademere and one of Oriomark (data/magic.json "land"). It opens once, then stays open, and lifts the road's seals for good.
export const landSpellKnown = land => (D.magic?.spells || []).some(sp => sp.land === land && S.magic.known.includes(sp.id));
export const lairReady = () => landSpellKnown('shademere') && landSpellKnown('oriomark');
export function openLair() { if (S.flags.k7LairOpen) return false; S.flags.k7LairOpen = true; logEvent(`The lair gate opened for House ${S.house}`); openRoadBypass(); return true; }
// Alex can re-seal the road at story milestones. Never behind you (a seal you have already crossed stays open), never after the bypass or the final resolution.
export function resealRoad(fromN = 1) {
  if (S.flags.k7Bypass || S.flags.k7Resolved) return 0;
  const ty = Math.floor(S.pos.y / 32); let n = 0;
  (D.world.gates || []).filter(g => /^k7_seal\d$/.test(g.id)).forEach((g, i) => { if (i + 1 >= fromN && S.flags[g.flag] && ty > g.rect[1]) { S.flags[g.flag] = false; n++; } });
  if (n) { logEvent('The Unlit Road went dark again behind you.'); emit('road'); autosave(); }
  return n;
}
// Once the lair is open the road stays open for good: every seal lifts and re-sealing stops.
export function openRoadBypass() { for (const g of (D.world.gates || [])) if (/^k7_seal\d$/.test(g.id)) S.flags[g.flag] = true; S.flags.k7Bypass = true; emit('road'); autosave(); }

// v0.39.7: a single, checked hand-in; the legacy stage stays for data compatibility.
export function litLampStatus() {
  const st=S.quests?.lit_lamp, coconut=questMaterialCount('coconut'), glass=Number(S.inv.sea_glass)||0;
  return {coconut,glass,done:!!st?.done,fed:!!S.flags.litLampFed,ready:coconut>=4&&glass>=1};
}
export function finishLitLamp() {
  const q=quest('lit_lamp'), st=S.quests?.lit_lamp, status=litLampStatus();
  if (!q || !st) return 'not-started';
  if (st.done) return 'done';
  if (!status.fed) {
    if (!status.ready || st.step!==1) return 'missing';
    takeQuestMaterial('coconut',4); take('sea_glass',1);
    S.flags.litLampFed=true;
    logEvent('House '+S.house+' fed the Lit Lamp in Kawayan');
  }
  completeQuest(q); return 'completed';
}

export function acceptQuest(q) { S.quests[q.id] = { step: 1, done: false }; logEvent('Quest started: ' + q.title); questWaitCheck(); emit('quest-step'); return S.quests[q.id]; }
export function chainAdvance(q) {   // 'step' when the chain moved on, 'done' when the last conversation finished it, 'none' otherwise
  const st = S.quests?.[q.id]; if (!st || st.done || !q.steps[st.step] || q.steps[st.step].wait) return 'none';
  if (st.step < q.steps.length - 1) { st.step++; questWaitCheck(); emit('quest-step'); autosave(); return 'step'; }
  return completeQuest(q) ? 'done' : 'none';
}
export function completeQuest(q) {
  const st = S.quests[q.id] ||= { step: 0, done: false };
  if (st.done) return false;
  st.done = true; st.step = q.steps.length;
  const r = q.reward || {};
  if (r.gold) { S.gold += r.gold; emit('gold'); }
  for (const [k, n] of Object.entries(r.give || {})) give(k, n);
  for (const w of r.weapons || []) giveWeapon(w, 'quest');   // v0.46.29: Talia's shield and spear (once, because the quest finishes once)
  if (r.gear) giveGear(r.gear);   // v0.43.3: a quest can hand over a piece of gear (Cleo's ring, the springkeeper's pendant)
  for (const [k, v] of Object.entries(r.flags || {})) S.flags[k] = v;
  for (const id of r.magicEntries || []) if (!S.magic.entries.includes(id)) S.magic.entries.push(id);
  logEvent('Quest complete: ' + q.title);
  const gateWas = !!S.flags.hammerdeepOpen; retroForge(S); if (!gateWas && S.flags.hammerdeepOpen) { logEvent('The Deep Gate to Hammerdeep is open'); emit('deep-gate'); }   // v0.40.8
  emit('quest-done', q); checkDeeds(); autosave();
  return true;
}

// ---------- MarkBook: the people you meet ----------
// Stages are labels only. Affection never unlocks romance or kinship by itself.
export const STAGES = [[100, 'Max affection'], [80, 'Trusted companion'], [60, 'Close friend'], [40, 'Friend'], [20, 'Familiar'], [0, 'Acquaintance']];
export const stageOf = a => STAGES.find(([min]) => a >= min)[1];
export const DAILY_CAP = 12;            // most affection one person can give per in-game day, talk and gifts together
export const npcInfo = id => D.npcs.npcs.find(n => n.id === id);
function fresh(m, id) {
  if (m.todayDay !== S.time.day) { m.todayDay = S.time.day; m.today = 0; }
  return m;
}
function bump(m, n) { const g = Math.max(0, Math.min(n, DAILY_CAP - m.today, 100 - m.affection)); m.today += g; m.affection += g; return g; }
// Talking: the first conversation adds the person to the book; later ones give a small bounded gain.
// v0.45.6 the Sixteen: meeting the houses of the Platinum Society sets flags the quest waits on
export const platinumMetNow = () => { if (S) platinumCheck(); };
export const platinumMet = () => (D.platinum?.sites || []).filter(s => S.markbook.met[s.member]).length;
function platinumCheck() { const n = platinumMet(); let ch = false; if (n >= 8 && !S.flags.ptMet8) { S.flags.ptMet8 = true; ch = true; } if (n >= 16 && !S.flags.ptMet16) { S.flags.ptMet16 = true; ch = true; } if (ch) { emit('quest'); checkDeeds(); } }
export function meet(id) {
  if (!S || !npcInfo(id)) return { first: false, gain: 0 };
  let first = false, m = S.markbook.met[id];
  if (!m) { first = true; m = S.markbook.met[id] = { first: S.time.day, last: S.time.day, affection: 0, today: 0, todayDay: S.time.day }; logEvent(`Met ${npcInfo(id).name}`); platinumCheck(); }
  fresh(m, id);
  const talkedToday = m.talkDay === S.time.day;
  m.talkDay = S.time.day; m.last = S.time.day;
  const gain = talkedToday ? 0 : bump(m, 2 + thAffection(id));
  emit('markbook', { id }); return { first, gain };
}
export function giftable(id) { return Object.keys(S.inv).filter(k => S.inv[k] > 0 && item(k) && !item(k).quest && item(k).value > 0); }
export function giveGift(npcId, itemId) {
  const m = S.markbook.met[npcId], n = npcInfo(npcId), it = item(itemId);
  if (!m || !n || !it || it.quest || !(S.inv[itemId] > 0)) return { ok: false, msg: 'Nothing to give.' };
  fresh(m, npcId);
  if (m.today >= DAILY_CAP) return { ok: false, msg: `${n.name} has had enough kindness for one day.` };
  const liked = (n.likes || []).includes(itemId);
  take(itemId, 1);
  if (n.pelts?.[itemId]) (S.pelts ||= []).push({ npc: npcId, item: itemId, day: S.time.day });   // v0.43: Lisa Friedman finds a weapon for a pelt, on the road
  const gain = bump(m, (liked ? 8 : 2) + thAffection(npcId)); m.last = S.time.day;
  logEvent(`Gave ${it.name} to ${n.name}`); emit('markbook', { id: npcId }); autosave();
  return { ok: true, liked, gain, msg: liked ? `${n.name} loves the ${it.name}. +${gain}` : `${n.name} thanks you for the ${it.name}. +${gain}` };
}


// ---------- followers, kinship and romance (Followers, Companions and Menus) ----------
// Data is followers.json. Relationship progress lives with the person in the MarkBook (S.markbook.met[id].travel / .bond);
// S.followers holds who is with you, who waits where, today's morning bonus and the four romance quests.
export const FD = () => D.followers || { followers: [], offers: [], cap: 4 };
let fdSrc = null, fdLen = -1, fdMap = null;   // v0.46.36.12: followers by id in a map, rebuilt only if the list changes
export const followerDef = id => { const fl = FD().followers; if (fdSrc !== fl || fdLen !== fl.length) { fdSrc = fl; fdLen = fl.length; fdMap = new Map(); for (const f of fl) if (!fdMap.has(f.id)) fdMap.set(f.id, f); } return fdMap.get(id) || derivedFollower(id); };
// v0.15.3: a freed or rescued person who rises to Follower or Thane gets a follower card built from data (rescues.json followerTemplate)
export function derivedFollower(id) {
  const c = S?.crew?.find(x => x.npc === id && (x.kind === 'follower' || x.kind === 'thane')), T = EM().followerTemplate; if (!c || !T) return null;
  return { id, derived: true, role: T.role, roleLabel: c.kind === 'thane' ? 'Thane' : T.roleLabel, weapon: T.weapon, hit: T.hit, everyMs: T.everyMs, join: T.join, advice: [], buffName: T.buffName, buffText: T.buffText, talk: T.talk };
}
export const followerList = () => [...FD().followers, ...(S?.crew || []).filter(c => c.npc && (c.kind === 'follower' || c.kind === 'thane')).map(c => derivedFollower(c.npc)).filter(Boolean)];
export { WARDROBE_PRESETS };
export function followerWardrobeAvailable(id) {
  const recipe = D.sprites?.people?.[id], npc = D.npcs?.npcs?.find(n => n.id === id);
  return id !== 'annastasia' && !!npc && !npc.goblin && !!followerDef(id) && !!recipe && ['npc','male','female'].includes(recipe.category);
}
export function followerWardrobe(id) { return followerWardrobeAvailable(id) ? wardrobeChoice(S?.followers?.wardrobe?.[id]) : null; }
export function followerWardrobeRecipe(id) { let r = wardrobeRecipe(D.sprites?.people?.[id], followerWardrobe(id)); const o = outfitPatch(id); if (r && o) { r = { ...r, ...o }; if (!o.costume) delete r.costume; } return r; }   // v0.42.1: sets on top of the color choice
export function setFollowerWardrobe(id, choice, color) {
  if (!S || !followerWardrobeAvailable(id) || !S.markbook.met[id]) return false;
  const next = choice === 'original' ? null : wardrobeChoice({id:choice,color});
  if (choice !== 'original' && !next) return false;
  const current = followerWardrobe(id);
  if (current?.id === next?.id && current?.color === next?.color) return true;
  if (next) S.followers.wardrobe[id] = next; else delete S.followers.wardrobe[id];
  dirty(); emit('follower-wardrobe', {id}); autosave(); return true;
}

export { findRoute } from './quest-compass.js';
export function compassTarget() {   // the tracked destination as a tile, or null (used by the world scene to plan a route)
  const nav = S?.compass; if (!nav?.guide) return null;
  return qcGuidance(D, S, nav.guide.kind === 'objective' ? qcObjectives(D, S, questAvailable) : [], nav.guide);
}
export const compassOn = () => !!S && getAddonStatus('quest-compass').eligible;   // v0.25.3.1: the Quest Compass is an AddOn, on by default
export const followersOn = () => !!S && getAddonStatus(FD().addon).eligible;
export const entourageOn = () => followersOn() && getAddonStatus(ENTOURAGE_ID).eligible;
export const followerProgress = () => entourageProgress(D.skills.skills.map(s => s.id), skillLevel);
export const followerCap = () => {
  const legacy = Math.max(1, Math.min(4, S.followers.cap || FD().cap || 4));
  if (legacy < 4 || !entourageOn()) return legacy;
  return followerProgress().cap;
};
function awardRelationshipXp(m, before) {
  const delta = relationshipDelta(m, before);
  for (const k of ['kinship', 'romance']) if (delta[k]) addXp(k, delta[k]);
}
export const partyIds = () => followersOn() ? S.followers.party.filter(id => followerDef(id)) : [];
export const isActive = id => partyIds().includes(id);
export const waitingAt = id => S.followers.waiting[id] || null;
export function rel(id) {                    // the relationship record, made when first needed
  const m = S.markbook.met[id]; if (!m) return null;
  m.travel = { actualDays: 0, partialMinutes: 0, kinshipGiftDays: 0, romanceGiftDays: 0, lastGiftDay: 0, ...m.travel };
  m.bond = { kinship: false, romance: false, kinshipDay: null, romanceDay: null, ...m.bond };
  return m;
}
export const bondKind = id => { const b = S.markbook.met[id]?.bond; return b?.romance ? 'romance' : b?.kinship ? 'kinship' : null; };
export function relDays(id) {                // effective days: real days plus gift days; real days are never changed by gifts
  const m = rel(id); if (!m) return { actual: 0, kin: 0, rom: 0 };
  const a = m.travel.actualDays;
  return { actual: a, kin: Math.min(FD().kinship.to, a + m.travel.kinshipGiftDays), rom: a + m.travel.romanceGiftDays };
}
export const followerFee = id => { const f = followerDef(id); return f?.fee && !S.followers.paid?.[id] ? f.fee : 0; };   // v0.46.29: a one-time recruitment fee, never charged twice
export function recruitWhy(id) {             // why this person cannot join right now, or ''
  const f = followerDef(id), n = npcInfo(id);
  if (S.followers.missing?.[id]) return CP().kidnap?.text?.why || 'Held captive. Free them first.';   // v0.44.3
  if (!followersOn()) return 'Followers is switched off in AddOns';
  if (!f || !n) return 'Not a follower';
  if (f.duel && !S.flags['duel_' + f.duel]) return `Win ${npcInfo(id).name.split(' ')[0]}'s duel on Merienda Green first`;   // v0.36.6: the Tea Party Guild joins after a fair duel, not a quest
  if (f.rescue && S.rescues?.[f.rescue]?.state !== 'done') return 'Free them first';   // v0.18.6
  if (f.needsFlag && !S.flags[f.needsFlag]) return f.needsWhy || 'Free them first';   // v0.46.27: Yu cannot join until he is rescued
  if (!S.markbook.met[id]) return 'You have not met them yet';
  if (f.guild && !S.guilds[f.guild]) return `Join the ${guildDef(f.guild)?.name || 'guild'} first`;   // v0.14.6: guild people follow once you are a member; no trial or quest gate
  if (f.promise && !S.tidelove?.promised) return 'Promise to help free captives first (talk to her at the Gateway)';   // v0.16.1
  if (isActive(id)) return 'Already with you';
  { const fee = followerFee(id); if (fee && S.gold < fee) return `Recruitment costs ${fee} gold (you have ${S.gold})`; }   // v0.46.29: Reno and Ivan
  if (f.exclusive) { const other = partyIds().find(o => o !== id && followerDef(o)?.exclusive === f.exclusive); if (other) return `${n.name} does not travel with ${npcInfo(other).name}. Ask ${npcInfo(other).name} to wait at home first`; }
  if (partyIds().length >= followerCap()) return `Your party is full (${partyIds().length}/${followerCap()})`;
  return '';
}

// ---------- v0.40.9.3 follower lives: personal milestones, gifts, stories, chatter and mob warnings (all from data/followers.json `life`) ----------
const LIFE = () => FD().lifeConfig || {};
const lives = () => (S.followers.lives ||= { done: {}, story: {}, warned: {}, reactDay: {}, said: {} });
export const noteGather = skill => { const k = skill === 'woodcutting' ? 'chopped' : skill === 'mining' ? 'mined' : ''; if (k) { S.stats[k] = (S.stats[k] || 0) + 1; followerLifeCheck(); } };
export function followerClass(id) {   // what a follower brings to a team: archer, swordsman, mage, healer or fighter
  const f = followerDef(id); if (!f) return ''; if (f.role === 'medic') return 'healer';
  return (LIFE().weaponClass || {})[f.weapon] || (f.weapon ? 'fighter' : 'scout');
}
export function lifeProgress() {
  const isl = new RegExp(LIFE().islandWords || 'isle|island|isla|cay|cayo|reef', 'i'), pl = D.world.places || [];
  const seen = (S.discovered || []).map(id => pl.find(p => p.id === id)).filter(Boolean);
  return { places: seen.length, towns: seen.filter(p => !isl.test(p.name)).length, islands: seen.filter(p => isl.test(p.name)).length,
    chopped: S.stats.chopped || 0, mined: S.stats.mined || 0, days: S.time.day, items: Object.values(S.inv || {}).filter(n => n > 0).length,
    classes: partyIds().map(followerClass) };
}
const whenMet = (w, pr) => Object.entries(w || {}).every(([k, v]) => k === 'party' ? v.every(c => pr.classes.includes(c)) : k === 'flag' ? !!S.flags[v] : (pr[k] || 0) >= v);   // v0.40.9.5: 'flag' ties a milestone to a story step
export function lifeTasks(id) {   // a follower's plan: each step with its progress
  const f = followerDef(id), pr = lifeProgress(), d = lives().done;
  return (f?.life?.milestones || []).map(m => ({ id: m.id, task: m.task || m.id, done: !!d[id + ':' + m.id], ready: whenMet(m.when, pr), progress: Object.entries(m.when || {}).map(([k, v]) => k === 'party' ? `party: ${v.join(', ')}` : k === 'flag' ? (S.flags[v] ? 'story step reached' : 'a story step on the island') : `${Math.min(pr[k] || 0, v)}/${v} ${k}`).join(', ') }));
}
function pickGift(g, f) {
  if (g.gold) { S.gold += g.gold; emit('gold'); return { gold: g.gold }; }
  if (g.item) { give(g.item.id, g.item.n || 1); return { item: g.item }; }
  const odds = g.odds || LIFE().giftOdds || { ok: 50, epic: 40, super: 10 }, total = Object.values(odds).reduce((a, b) => a + b, 0); let r = Math.random() * total, tier = 'ok';
  for (const [t, w] of Object.entries(odds)) { if ((r -= w) < 0) { tier = t; break; } }
  const classes = g.classes || [f.weapon].filter(Boolean), fam = w => w.family || w.id;
  const pool = (D.weapons?.weapons || []).filter(w => w.tier === tier && classes.includes(fam(w)) && !S.weapons.includes(w.id));
  const w = pool[Math.floor(Math.random() * pool.length)] || (D.weapons?.weapons || []).filter(w => w.tier === 'ok' && classes.includes(fam(w)) && !S.weapons.includes(w.id))[0];
  if (!w) { const gp = 60; S.gold += gp; emit('gold'); return { gold: gp }; }
  const r2 = giveWeapon(w.id, 'gift'); return { weapon: w, tier: w.tier, dup: r2.dup };
}
export function followerLifeCheck() {
  if (!S?.followers || !followersOn()) return null; const pr = lifeProgress(), d = lives().done;
  for (const c of [...(S.pelts || [])]) if (c.day < S.time.day && partyIds().includes(c.npc)) {   // v0.43: she found it while you travelled
    S.pelts.splice(S.pelts.indexOf(c), 1); const cfg = npcInfo(c.npc)?.pelts?.[c.item]; if (!cfg) continue; const gift = pickGift({ classes: cfg.classes, odds: cfg.odds }, followerDef(c.npc));
    logEvent(`${npcInfo(c.npc).name} found a weapon for the ${item(c.item)?.name || 'pelt'}`); emit('follower-life', { id: c.npc, say: cfg.say || [], gift }); autosave(); return { id: c.npc, gift };
  }
  for (const id of partyIds()) for (const m of followerDef(id)?.life?.milestones || []) {
    const key = id + ':' + m.id; if (d[key] || !whenMet(m.when, pr)) continue;
    d[key] = S.time.day; const gift = m.gift ? pickGift(m.gift, followerDef(id)) : null;
    if (m.song && !S.bards.songs.includes(m.song)) { S.bards.songs.push(m.song); logEvent(`${npcInfo(id).name} taught you ${D.bards?.songs?.find(x => x.id === m.song)?.name || m.song}`); }   // v0.43: June Tide teaches songs
    logEvent(`${npcInfo(id).name}: ${m.task || m.id}`); emit('follower-life', { id, say: m.say || [], gift }); autosave(); return { id, m, gift };
  }
  return null;
}
export function followerStory() {   // told when you sleep: the next chapter from a travelling companion who tells stories
  const L = lives();
  for (const id of partyIds()) {
    const st = followerDef(id)?.life?.stories; if (!st?.length) continue; const i = L.story[id] || 0; if (i >= st.length) continue;
    L.story[id] = i + 1; return { id, name: npcInfo(id).name, chapter: st[i], n: i + 1, of: st.length };
  }
  return null;
}
export function followerSleepy(earned) {   // a companion who is glad you slept, and glad of the profit
  const ids = partyIds().filter(id => followerDef(id)?.life?.sleepy); if (!ids.length) return null; const id = ids[Math.floor(Math.random() * ids.length)];
  const lines = followerDef(id).life.sleepy; return { name: npcInfo(id).name, line: lines[Math.floor(Math.random() * lines.length)].replace('{gold}', earned) };
}
export function followerReact(npcId) {   // a companion adds a thought after you talk to someone
  const L = lives(), day = S.time.day;
  const ids = partyIds().filter(id => id !== npcId && followerDef(id)?.life?.reacts && L.reactDay[id] !== day + ':' + npcId);
  const id = ids[Math.floor(Math.random() * ids.length)]; if (!id) return null; const r = followerDef(id).life.reacts;
  const pool = r.npcs?.[npcId] || ((Math.random() < 0.5) ? r.any : null); if (!pool?.length) return null;
  L.reactDay[id] = day + ':' + npcId; return { name: npcInfo(id).name, line: pool[Math.floor(Math.random() * pool.length)] };
}
// v0.40.9.7 pairs: two followers who know each other talk when both travel with you (data/followers.json `pairs`); the first exchange is their thanks to you
export function nextPairTalk() {
  const done = (S.followers.pairSaid ||= {});
  for (const p of FD().pairs || []) {
    if (!partyIds().includes(p.a) || !partyIds().includes(p.b)) continue;
    const key = p.a + '+' + p.b, n = done[key] || 0; if (n >= p.talks.length) continue;
    done[key] = n + 1; return { key, lines: p.talks[n] };
  }
  return null;
}
export function followerMobAdvice(kind) {   // a medic who knows the creature warns you the first time you meet it
  const L = lives(); if (L.warned[kind]) return null;
  for (const id of partyIds()) { const a = followerDef(id)?.life?.mobAdvice; const line = a?.[kind]; if (line) { L.warned[kind] = 1; return { name: npcInfo(id).name, line }; } }
  return null;
}
export function joinParty(id) {
  if (recruitWhy(id)) return false;
  { const fee = followerFee(id); if (fee) { S.gold -= fee; (S.followers.paid ||= {})[id] = true; emit('gold'); logEvent(`Paid ${fee} gold to recruit ${npcInfo(id).name}`); } }
  S.followers.party.push(id); delete S.followers.waiting[id]; if (S.household) delete S.household.where[id]; rel(id);
  if (id === 'annastasia') { S.anna.bonus = true; S.anna.state = 'follower'; }   // v0.18.6: her name works for you from now on
  const gi = followerDef(id)?.giveItem; if (gi && !S.inv[gi]) give(gi, 1);   // v0.27.5: Rayna brings her Field Workshop
  if (D.rift?.trials?.[id] && !D.rift.trials[id].hidden) ((S.mori ||= {}).joined ||= {})[id] = true;   // v0.46.33: who you recruited decides who helps and who fights on Mori
  logEvent(`${npcInfo(id).name} joined you`); grantEstate(id); emit('followers'); checkDeeds(); followerLifeCheck(); autosave(); return true;
}
// Destinations for Send to Property: your Hall in Emberwell, and any finished building on your land.
// ---------- v0.39.3 the Transporter (data/transporter.json): a button that takes you to an inn in a town you have visited, in a kingdom you have reached ----------
const TRN = () => D.transporter || { regions: [], minutes: 30, item: 'inn_transporter' };
export const transporterOwned = () => !!S?.inv?.[TRN().item];
export function transporterCheck() {   // the disc arrives the first time you have reached Kingdom 4 (and for old saves that already have)
  const t = D.transporter; if (!t || !S || S.flags.transporterGiven || !S.discovered.includes(t.grantWhenDiscovered)) return false;
  S.flags.transporterGiven = true; give(t.item, 1); logEvent('Received the USB-C Traveler Thumb Drive (the Transporter)'); emit('transporter'); autosave(); return true;
}
const regionReached = r => !r.seat || S.discovered.includes(r.seat) || (r.seats || []).some(p => S.discovered.includes(p)) || (r.id === 'k7' && !!S.flags.k7RoadOpen);   // v0.47.2: seats lists the other places that count as arriving in a kingdom
export function transporterList() {
  const px = S.pos.x / 32, py = S.pos.y / 32, way = (x, y) => { const dx = x - px, dy = y - py, d = Math.round(Math.hypot(dx, dy)); return { dist: d, dir: (dy < -Math.abs(dx) * .5 ? 'north' : dy > Math.abs(dx) * .5 ? 'south' : '') + (dx > Math.abs(dy) * .5 ? 'east' : dx < -Math.abs(dy) * .5 ? 'west' : '') || 'right here' }; };
  return TRN().regions.filter(r => !r.hideUntilReached || regionReached(r)).map(r => ({ id: r.id, name: r.name, clue: r.clue || '', reached: regionReached(r), inns: r.inns.map(i => { const dk = i.dock && D.world.docks.find(x => x.id === i.dock), b = dk ? { name: dk.name, door: [dk.rect[0] + 1, dk.rect[1] - 1] } : D.world.buildings.find(x => x.id === i.shop), visited = S.discovered.includes(i.place) || i.place === 'emberwell'; return { ...i, name: b?.name || i.town, door: b?.door, visited, ...(!visited && b ? way(b.door[0], b.door[1]) : {}) }; }) }));   // v0.39.3: places you have not been show how far and which way
}
// ---------- v0.39.4 the Retirement Update: kinship with the owners who retired ----------
const retiredOwner = id => (D.npcs.npcs.find(n => n.id === id) || {}).manor;
export function manorTea(id) {   // tea with a retired owner: once a day, small affection, a kinship skill bump, and gifts at 3, 7 and 12 teas
  const n = npcInfo(id), est = n?.manor; if (!est || !S.ventures[est]) return { ok: false, msg: 'They are not retired yet.' };
  const rec = (S.manors[est] ||= { tea: 0, teas: 0, gifts: [] }); if (rec.tea === S.time.day) return { ok: false, msg: 'tea-done' };
  const m = S.markbook.met[id]; if (m) { fresh(m, id); bump(m, 6); } rec.tea = S.time.day; rec.teas++; addXp('kinship', 8);
  const out = { ok: true, teas: rec.teas, gift: null }, v = ventureDef(est);
  for (const [at, kind] of [[3, 'crop'], [7, 'gold'], [12, 'blessing']]) if (rec.teas >= at && !rec.gifts.includes(at)) {
    rec.gifts.push(at); out.gift = { at, line: n.gifts?.[String(at)] };
    if (kind === 'crop') give(Object.keys(v.makes)[0], 5); else if (kind === 'gold') { S.gold += 150; emit('gold'); } else S.flags['elder_' + est] = true;
    logEvent(`${n.name} gave you a retirement gift`); break;
  }
  emit('markbook'); autosave(); return out;
}
export const manorKinEligible = id => { const m = S.markbook.met[id], n = npcInfo(id); return !!(n?.manor && S.ventures[n.manor] && m && m.affection >= 40 && !m.bond?.kinship); };
export function manorKin(id) { const m = rel(id); if (!m || !manorKinEligible(id)) return false; const before = relationshipCredit(m); m.bond.kinship = true; m.bond.kinshipDay = S.time.day; awardRelationshipXp(m, before); logEvent(`${npcInfo(id).name} became family`); emit('markbook'); autosave(); return true; }
export function manorReport(est) {
  const b = S.ventures[est]; if (!b) return null; const l = b.ledger; return l ? { day: l.day, made: l.made, revenue: l.revenue, keep: l.keep, manager: !!b.manager } : { none: true, manager: !!b.manager };
}
export const manorVisitDay = () => S.time.day % 4 === 0 && S.time.min >= 9 * 60 && S.time.min < 17 * 60;
// ---------- v0.39.3.3 two rare wild drops widen the Transporter: the Digital Bio-Based Watch (market buildings) and the 8 Digit Calculator Resin Watch (one favorite spot) ----------
const WCH = () => D.transporter?.watches || {};
export const hasMarketWatch = () => !!S?.inv?.[WCH().market?.item];
export const hasFavWatch = () => !!S?.inv?.[WCH().favorite?.item];
export function watchDrop(cfg) {   // called on every kill; once you own the Transporter, a very small chance (with a safety net) to find the watches
  const w = WCH(); if (!w.dropOdds || !transporterOwned()) return null;
  S.stats.watchKills = (S.stats.watchKills || 0) + 1;
  const left = [w.market.item, w.favorite.item].filter(id => !S.inv[id]); if (!left.length) return null;
  const odds = w.dropOdds / (w.tierMult?.[cfg?.tier] || 1), hit = Math.random() * odds < 1 || S.stats.watchKills >= w.pity;
  if (!hit) return null; const id = left[Math.floor(Math.random() * left.length)]; S.stats.watchKills = 0; give(id, 1); logEvent(`Found the ${item(id).name}`); emit('transporter'); autosave(); return item(id);
}
export function transporterMarkets() {
  if (!transporterOwned() || !hasMarketWatch()) return [];
  const R = transporterList();
  return (D.transporter.markets || []).map(m => { const r = R.find(x => x.id === m.region), b = D.world.buildings.find(x => x.id === m.shop), visited = S.discovered.includes(m.place) || m.place === 'emberwell'; return { ...m, name: b?.name || m.town, door: b?.door, reached: !!r?.reached, visited }; }).filter(m => m.reached && m.visited && m.door);
}
export function favoriteSpot() { return hasFavWatch() ? S.favorite || null : null; }
export function setFavorite(tx, ty, label) { if (!hasFavWatch()) return false; S.favorite = { x: tx, y: ty, label }; logEvent(`Favorited a spot: ${label}`); emit('transporter'); autosave(); return true; }
export function transporterGoFavorite() {
  const f = favoriteSpot(); if (!f) return { ok: false, msg: 'No favorite spot yet.' };
  advance(TRN().minutes); logEvent(`Used the Transporter to return to ${f.label}`); S.stats.transports = (S.stats.transports || 0) + 1; autosave(); return { ok: true, at: f, msg: `You step out at ${f.label}.` };
}
// v0.39.3.1: any building with a bed is a stop once you have slept there (inns are the main list, so they are left out here)
export function transporterSleeps() {
  if (!transporterOwned()) return []; const inns = new Set(TRN().regions.flatMap(r => r.inns.map(i => i.shop)));
  return Object.keys(S.slept || {}).filter(id => !inns.has(id) && roomsOf(id).some(r => r.kind === 'night')).map(id => { const b = D.world.buildings.find(x => x.id === id); return b ? { shop: id, name: b.name, door: b.door, town: placeOfTile(b.door[0], b.door[1]) ? (D.world.places.find(p => p.id === placeOfTile(b.door[0], b.door[1]))?.name || '') : '' } : null; }).filter(Boolean);
}
// v0.39.3.1: every property you own is a stop too (your hall, built plots, Golden Society estates, manors); you step out in front of the door
export const transporterProps = () => !transporterOwned() ? [] : destinations().filter(d => d.id !== AW().court?.id && d.id !== CR().safe?.id).map(d => ({ id: 'prop:' + d.id, name: shortName(d.name), door: [d.x, d.y] }));
export function transporterWhy(shop) {
  if (!transporterOwned()) return 'You do not have the USB-C Traveler Thumb Drive.';
  if (String(shop).startsWith('prop:')) return transporterProps().some(p => p.id === shop) ? '' : 'You no longer own that property.';
  if (transporterSleeps().some(p => p.shop === shop) || transporterMarkets().some(p => p.shop === shop)) return '';
  const r = transporterList().find(x => x.inns.some(i => i.shop === shop)), i = r?.inns.find(x => x.shop === shop);
  if (!i) return 'No such inn.'; if (!r.reached) return `You have not reached ${r.name.split(':')[0]} yet.`; if (!i.visited) return `You have not visited ${i.town} yet.`; return '';
}
export function transporterGo(shop) {   // the scene moves you; this checks the rules, passes the time and writes the log
  const why = transporterWhy(shop); if (why) return { ok: false, msg: why };
  const i = String(shop).startsWith('prop:') ? (p => ({ ...p, town: 'your property' }))(transporterProps().find(x => x.id === shop)) : transporterSleeps().find(x => x.shop === shop) || transporterMarkets().find(x => x.shop === shop) || transporterList().flatMap(r => r.inns).find(x => x.shop === shop); advance(TRN().minutes); logEvent(`Used the Transporter to reach ${i.name}`); S.stats.transports = (S.stats.transports || 0) + 1; autosave();
  return { ok: true, inn: i, msg: shop.startsWith?.('prop:') ? `You step out at ${i.name}.` : `You step out at ${i.name} in ${i.town}.` };
}
export function destinations() {
  const h = FD().home, out = [{ id: h.id, name: h.name, x: h.x, y: h.y }];
  for (const [pid, p] of Object.entries(S.land.plots)) {
    const def = plotDef(pid); if (def && p.done) out.push({ id: pid, name: `${def.name} (${blueprint(p.bp)?.name || 'building'})`, x: def.rect[0] + Math.floor(def.rect[2] / 2), y: def.rect[1] + def.rect[3] });
  }
  if (S.anna?.state && AW().court) out.push(AW().court);   // v0.18.6: Annastasia can wait at her father's court
  for (const [id, def] of Object.entries(ED().members)) if (S.estates?.owned[id]) { const n = npcInfo(id), eb = D.world?.buildings?.find(b => b.estate === id), t = eb ? [eb.door[0], eb.door[1] + 1] : n && [Math.floor(n.x), Math.floor(n.y)]; if (t) out.push({ id: 'estate:' + id, name: def.estate, x: t[0], y: t[1] }); }   // v0.37.4: an estate is a place a follower can wait
  for (const v of D.ventures?.ventures || []) if (v.fieldHands && S.ventures?.[v.id]) { const mb = D.world?.buildings?.find(b => b.id === v.deed?.shop); if (mb) out.push({ id: 'manor:' + v.id, name: v.name, x: mb.door[0], y: mb.door[1] + 1 }); }   // v0.39.1.2: an owned manor is a place a companion can wait
  if (crownsOpen() && CR().safe) out.push(CR().safe);   // v0.25.4.1: the designated safe residence in Yuhold, when no property is free
  return out;
}
export function sendToProperty(id, destId) {
  if (!isActive(id)) return false;
  const d = destinations().find(x => x.id === destId) || destinations()[0];
  S.followers.party = S.followers.party.filter(x => x !== id);
  S.followers.waiting[id] = d.id; if (S.household) delete S.household.where[id];
  logEvent(`${npcInfo(id).name} went to wait at ${d.name}`); emit('followers'); autosave(); return true;
}
export function waitingSpot(id) {            // tile where a waiting follower stands, or null if their property is gone
  const dest = destinations().find(d => d.id === S.followers.waiting[id]);
  if (!dest) delete S.followers.waiting[id];
  return dest ? [dest.x + (partyIdOrder(id) % 3) - 1, dest.y] : null;
}
const partyIdOrder = id => followerList().findIndex(f => f.id === id);
// Time together: one point per full day (1,440 minutes) traveling with you. Waiting at a property does not count.
function followerTime(step) {
  if (!followersOn()) return;
  const gains = { kinship: 0, romance: 0 };
  for (const id of S.followers.party) {
    const m = rel(id); if (!m) continue;
    m.travel.partialMinutes += step;
    const before = relationshipCredit(m);
    while (m.travel.partialMinutes >= FD().minutesPerDay) { m.travel.partialMinutes -= FD().minutesPerDay; m.travel.actualDays++; }
    const d = relationshipDelta(m, before); gains.kinship += d.kinship; gains.romance += d.romance;
  }
  for (const k of ['kinship', 'romance']) if (gains[k]) addXp(k, gains[k]);
}
export function offerWhy(id, kind) {         // why the necklace or ring cannot be offered now
  const f = FD(), m = rel(id), d = relDays(id);
  if (!isActive(id)) return 'They must be with you';
  if (kind === 'kinship') {
    if (m.bond.romance || m.bond.kinship) return 'Already sealed';
    const kf = followerDef(id)?.kinFrom ?? f.kinship.from;   // v0.40.9.7: some people warm to you faster (data: kinFrom)
    if (d.kin < kf) return `Kinship opens at ${kf} days together (${d.kin} so far)`;
    if (!(S.inv[f.kinship.item] > 0)) return 'You need a Silver Kin Necklace (any inn)';
    return '';
  }
  if (m.bond.romance) return 'Already sealed';
  const rf = followerDef(id)?.romFrom ?? f.romance.from;   // v0.43: some people are quicker to romance (data: romFrom)
  if (d.rom < rf) return `Romance opens at ${rf} days together (${d.rom} so far)`;
  if (!(S.inv[f.romance.item] > 0)) return 'You need a Gold Union Ring (Cairn onward)';
  return '';
}
export function offerBond(id, kind) {
  if (offerWhy(id, kind)) return { ok: false, msg: offerWhy(id, kind) };
  const f = FD(), m = rel(id), n = npcInfo(id), def = followerDef(id);
  const before = relationshipCredit(m);
  take(kind === 'kinship' ? f.kinship.item : f.romance.item, 1);
  if (kind === 'kinship') { m.bond.kinship = true; m.bond.kinshipDay = S.time.day; logEvent(`Kinship sealed with ${n.name}`); }
  else {
    m.bond.romance = true; m.bond.romanceDay = S.time.day; m.affection = 100;   // the ring is the one ceremony that lifts affection to the top
    if (def.quest) S.followers.quests[def.quest.id] = S.followers.quests[def.quest.id] || { step: 0, done: false, claimed: false };
    logEvent(`Romance sealed with ${n.name}`);
  }
  awardRelationshipXp(m, before);
  emit('followers'); checkDeeds(); autosave();
  return { ok: true, msg: kind === 'kinship' ? `${n.name} wears the necklace. You are kin.` : `${n.name} takes the ring. ${def.buffName}: ${def.buffText}.` };
}
export function acceleratorWhy(id, itemId) {
  const o = FD().offers.find(x => x.item === itemId && x.days), m = rel(id);
  if (!o || !(S.inv[itemId] > 0)) return 'You do not have one';
  if (!isActive(id)) return 'They must be with you';
  if (m.travel.lastGiftDay === S.time.day) return 'One gift like this per person per day';
  if (o.kind === 'kinship' && (m.bond.kinship || m.bond.romance)) return 'Kinship is already sealed';
  if (o.kind === 'kinship' && relDays(id).kin >= FD().kinship.to) return `Already at ${FD().kinship.to} kinship days`;
  if (o.kind === 'romance' && m.bond.romance) return 'Romance is already sealed';
  return '';
}
export function giveAccelerator(id, itemId) {
  const why = acceleratorWhy(id, itemId); if (why) return { ok: false, msg: why };
  const o = FD().offers.find(x => x.item === itemId), m = rel(id);
  const before = relationshipCredit(m);
  take(itemId, 1);
  if (o.kind === 'kinship') m.travel.kinshipGiftDays = Math.min(m.travel.kinshipGiftDays + o.days, FD().kinship.to);
  else m.travel.romanceGiftDays += o.days;
  awardRelationshipXp(m, before);
  m.travel.lastGiftDay = S.time.day; logEvent(`Gave ${item(itemId).name} to ${npcInfo(id).name}`);
  emit('followers'); autosave(); return { ok: true, msg: `${npcInfo(id).name} smiles. +${o.days} ${o.kind} days.` };
}
// What each inn sells for relationships. Rings only from Cairn on.
export function innOffers(shopId) {
  const sh = D.biz.shops[shopId]; if (!followersOn() || !sh?.rooms?.some(r => r.kind === 'night')) return [];
  return FD().offers.filter(o => (o.where === 'inns' && !(o.except || []).includes(shopId)) || (Array.isArray(o.where) && o.where.includes(shopId)));   // 'except' (v0.23.5.5): every inn but these
}
export function buyOffer(shopId, itemId) {
  const o = innOffers(shopId).find(x => x.item === itemId); if (!o || !spend(o.price)) return false;
  give(itemId, 1); logEvent(`Bought ${o.name}`); return true;
}
// The morning bonus: slept together at an inn or home, then 10% per Kinship and 20% per Romance, never more than 20%.
export function morningBonusFor(ids) {
  const f = FD(); let p = 0;
  for (const id of ids) p += bondKind(id) === 'romance' ? f.romance.bonus : bondKind(id) === 'kinship' ? f.kinship.bonus : 0;
  return Math.min(f.maxBonus, p);
}
function followerDawn() {
  const fb = S.followers, ids = fb.resting ? partyIds().filter(id => bondKind(id)) : [];
  const p = morningBonusFor(ids);
  fb.bonus = { day: S.time.day, percent: p, sources: p ? ids : [] }; fb.resting = false;
  for (const id of partyIds()) {                                       // v0.27.5: a follower who gathers (Rayna) leaves building supplies in your bag each morning
    const g = followerDef(id)?.gather; if (!g) continue;
    const got = {}; for (let i = 0; i < (g.n || 2); i++) { const k = g.items[Math.floor(Math.random() * g.items.length)]; got[k] = (got[k] || 0) + 1; give(k, 1); }
    logEvent(`${npcInfo(id).name} gathered ${Object.entries(got).map(([k, n]) => `${n} ${item(k).name.toLowerCase()}`).join(', ')} for you`);
  }
  if (p) { logEvent(`Morning bonus: +${p}% XP today`); emit('followers'); }
}
export function bonusPercent() { const b = S.followers?.bonus; return b && b.day === S.time.day && followersOn() ? b.percent : 0; }
export function markResting(on) { if (S?.followers) S.followers.resting = !!on; }
// Permanent romance buffs, one per character. They only apply while that person is romanced.
export const bondBuff = id => bondKind(id) === 'romance' && followersOn();
export function nearestChestHint(tx, ty) {
  const c = (D.world.chests || []).filter(c => !S.chests[c.id]).sort((a, b) => Math.hypot(a.x - tx, a.y - ty) - Math.hypot(b.x - tx, b.y - ty))[0];
  if (!c) return 'Every chest I know of is open.';
  const pl = placeOfTile(c.x, c.y), dx = c.x - tx, dy = c.y - ty, dir = (Math.abs(dy) > Math.abs(dx) ? (dy < 0 ? 'north' : 'south') : (dx < 0 ? 'west' : 'east'));
  return `An unopened chest lies ${dir} of here${pl ? ', in ' + D.world.places.find(p => p.id === pl).name : ''}, about ${Math.round(Math.hypot(dx, dy))} tiles away.`;
}
// Romance quests: unlocked by the ring, accepted, found at a cache on the map, handed over, rewarded once.
export const romanceQuest = id => followerDef(id)?.quest;
export const questState = id => S.followers.quests[romanceQuest(id)?.id];
export function acceptRomanceQuest(id) {
  const q = romanceQuest(id), st = questState(id); if (!q || !st || st.step !== 0) return false;
  st.step = 1; logEvent('Quest started: ' + q.title); emit('followers'); autosave(); return true;
}
export function findCache(cacheId) {          // called when the player searches a cache in the world
  for (const f of FD().followers) {
    const q = f.quest, st = q && S.followers.quests[q.id];
    if (q && q.cache === cacheId && st?.step === 1) { give(q.item, 1); st.step = 2; logEvent(`Found ${q.itemName}`); emit('followers'); autosave(); return q; }
  }
  return null;
}
export function completeRomanceQuest(id) {
  const q = romanceQuest(id), st = questState(id);
  if (!q || !st || st.step !== 2 || st.claimed || !(S.inv[q.item] > 0)) return null;
  take(q.item, 1); st.step = 3; st.done = true; st.claimed = true;       // the reward is claimed exactly once
  S.gold += q.reward.gold; emit('gold');
  if (q.reward.weapon) giveWeapon(q.reward.weapon, 'quest');
  if (q.reward.gear) giveGear(q.reward.gear);
  logEvent('Quest complete: ' + q.title); emit('followers'); checkDeeds(); autosave();
  return q;
}

// ---------- fishing and cooking ----------
export function rollCatch(level, rnd = Math.random, bonus = 0) {
  const f = D.items.fishing;
  if (rnd() > Math.min(0.95, f.chance + 0.02 * (level - 1) + bonus)) return null;
  const table = (f.places && f.places[placeNow()]) || f.catch;   // v0.25.5: the deep lake has its own catch
  const pool = table.filter(c => !c.minLevel || level >= c.minLevel);
  let r = rnd() * pool.reduce((a, c) => a + c.w, 0);
  for (const c of pool) { r -= c.w; if (r <= 0) return c.item; }
  return pool[pool.length - 1].item;
}
export function fishOnce(rnd = Math.random) {
  const f = D.items.fishing;
  if (!(S.inv[f.rod] > 0)) return { ok: false, msg: 'You need a rod. Hamish on the Saltby shore has one.' };
  const got = rollCatch(skillLevel('fishing'), rnd, weaponGather('fishing'));
  addXp('fishing', got ? f.xp : 3);
  if (!got) return { ok: true, item: null, msg: 'Nothing bites.' };
  give(got, 1); return { ok: true, item: got, msg: `Caught: ${item(got).name}` };
}
// ---------- v0.29.3 Royal Style, the unified character record and MarkBook knowledge ----------
// Royal Anime (portraits, Profile, MarkBook) and Royal Papercraft (in-game art) read the same record. Switching only changes the look.
export const royalStyle = () => S.prefs?.royalStyle === 'anime' ? 'anime' : 'papercraft';
export function setRoyalStyle(m) { if (m !== 'anime' && m !== 'papercraft') return false; S.prefs.royalStyle = m; emit('prefs', { k: 'royalStyle', v: m }); autosave(); return true; }
// One record for the player or any person: identity, look, standing and bonds, whatever style is showing.
export function characterRecord(id) {
  if (id === 'player' || !id) return { id: 'player', kind: 'player', name: S.hero, role: 'Head of House ' + S.house, house: S.house, look: S.look || {}, crest: S.crest, day: S.time.day, style: royalStyle() };
  const n = npcInfo(id); if (!n) return null; const m = S.markbook.met[id] || null;
  return { id, kind: 'person', name: n.name, role: n.role, where: n.where, bio: n.bio, tags: n.tags || '', proposed: !!n.proposed, met: !!m, affection: m?.affection || 0, stage: m ? stageOf(m.affection) : '', first: m?.first, last: m?.last, bond: bondKind(id), following: isActive(id), style: royalStyle() };
}
export const loreEntries = () => D.markbook?.entries || [];
export const loreKnown = id => S.markbook.lore.includes(id);
function loreMet(c) {
  if (c.always) return true;
  if (c.flag) return !!S.flags[c.flag];
  if (c.metRole) { const re = new RegExp(c.metRole, 'i'); return Object.keys(S.markbook.met).some(id => re.test(npcInfo(id)?.role || '')); }
  if (c.chests) return Object.keys(S.chests || {}).length >= c.chests;
  if (c.guild) return Object.keys(S.guilds || {}).length > 0;
  if (c.party) return partyIds().length >= c.party;
  if (c.notes) return (S.isleNotes || []).length >= c.notes;
  return false;
}
// Unlocks any entry whose trigger is now true. Returns the new ones (the caller shows the toasts).
export function checkLore() {
  if (!S?.markbook) return [];
  const fresh = [];
  for (const e of loreEntries()) if (!loreKnown(e.id) && loreMet(e.trigger)) { S.markbook.lore.push(e.id); fresh.push(e); if (!e.silent) logEvent(`MarkBook entry: ${e.title}`); }
  if (fresh.length) { emit('lore', fresh); autosave(); }
  return fresh;
}
// v0.29.2 Diver's Logbook: ten pages on the isles (world.notes). Reading all of them pays out once.
export const notesList = () => D.world.notes || [];
export function readNote(id) {
  const n = notesList().find(x => x.id === id); if (!n) return null;
  const first = !S.isleNotes.includes(id); if (first) { S.isleNotes.push(id); logEvent(`Read a page of the Diver's Logbook (${S.isleNotes.length} of ${notesList().length})`); }
  const done = S.isleNotes.length >= notesList().length; let reward = null;
  if (first && done) { give('black_pearl', 1); S.gold += 150; S.stats.earned += 150; reward = 'A black pearl and 150 gold'; logEvent('Finished the Diver\'s Logbook'); emit('gold'); }
  emit('inv'); autosave();
  return { note: n, first, count: S.isleNotes.length, total: notesList().length, reward };
}
// v0.33 Coral Square: real diving. A dive point on the shore (world.dives) takes you under with a diver's set (any of six colors, data/items.json "diveGear"); a surface point brings you back. Followers dive with you, pets and horses wait on the shore.
export const underwater = () => !!placeById(placeNow())?.underwater;
export const diveGearOwned = () => Object.keys(D.items.diveGear?.sets || {}).find(id => S.inv[id] > 0) || null;
export function diveIn(dv) {
  if (!diveGearOwned()) return { ok: false, msg: D.items.diveGear?.need || 'You need a diver\'s set.' };
  if (dv.flag && !S.flags[dv.flag]) return { ok: false, msg: dv.locked || 'Something stops you.' };
  S.pos.x = dv.to[0] * 32 + 16; S.pos.y = dv.to[1] * 32 + 16; S.flags.divedOnce = true;
  logEvent(`Dived at ${dv.name}`); return { ok: true, msg: dv.msg || 'You slip under the surface.' };
}
export function surfaceFrom(sf) { S.pos.x = sf.to[0] * 32 + 16; S.pos.y = sf.to[1] * 32 + 16; return { ok: true, msg: sf.msg || 'You break the surface and take a breath.' }; }
// v0.29.1 Pearl diving: stand by the water at a dive spot of the Twelve Isles (data/items.json "diving"). A mask helps; nothing is required.
export const diveSpot = () => !!(D.items.diving && D.items.diving.places.includes(placeNow()));
export function diveOnce(rnd = Math.random) {
  const d = D.items.diving; if (!d) return { ok: false, msg: 'Nothing to dive for here.' };
  const lvl = skillLevel('fishing'), gear = S.inv[d.gear] > 0 ? d.gearBonus : 0;
  addXp('fishing', d.xp);
  if (rnd() > Math.min(0.95, d.chance + 0.02 * (lvl - 1) + gear + 0.04 * diveUpgrades())) return { ok: true, item: null, msg: 'You come up with nothing but a good breath.' };
  const pool = d.catch.filter(c => !c.minLevel || lvl >= c.minLevel);
  let r = rnd() * pool.reduce((a, c) => a + c.w, 0), got = pool[pool.length - 1].item;
  for (const c of pool) { r -= c.w; if (r <= 0) { got = c.item; break; } }
  give(got, 1); if (got === 'pearl' || got === 'black_pearl') logEvent(`Dived up a ${item(got).name}`);
  return { ok: true, item: got, msg: `Found: ${item(got).name}` };
}
export function cook(recipe) {
  if (skillLevel('cooking') < recipe.level) return { ok: false, msg: `Needs cooking level ${recipe.level}.` };
  for (const [k, n] of Object.entries(recipe.needs)) if ((S.inv[k] || 0) < n) return { ok: false, msg: `You need ${n} ${item(k).name}.` };
  for (const [k, n] of Object.entries(recipe.needs)) take(k, n);
  for (const [k, n] of Object.entries(recipe.makes)) give(k, n);
  addXp('cooking', recipe.xp); logEvent(`Cooked ${recipe.name}`);
  return { ok: true, msg: `Cooked: ${recipe.name}` };
}

// ---------- v0.13 Hearth and Anvil: stations and recipes (data/recipes.json) ----------
export const stationsAt = shopId => Object.entries(D.recipes?.stations || {}).filter(([, st]) => st.shops.includes(shopId)).map(([id, st]) => ({ id, ...st }));
export const recipesFor = station => (D.recipes?.recipes || []).filter(r => r.station === station);
export function craft(recipeId, shopId) {   // v0.44.2: a cook pot at camp sometimes makes one more portion
  const r0 = craft0(recipeId, shopId); if (r0.ok && shopId === 'camp_fire' && campHas('cook_pot') && Math.random() < (CP().furniture.cook_pot.chance || 0.25)) { const r = (D.recipes.recipes).find(x => x.id === recipeId); const k = Object.keys(r.makes || {})[0]; if (k) { give(k, 1); r0.msg += ' (the pot made an extra one)'; } } return r0;
}
function craft0(recipeId, shopId) {
  const r = (D.recipes?.recipes || []).find(x => x.id === recipeId); if (!r) return { ok: false, msg: 'Unknown recipe.' };
  const st = D.recipes.stations[r.station];
  if (!st.shops.includes(shopId)) return { ok: false, msg: `You need ${st.name === 'Anvil' ? 'an' : 'a'} ${st.name.toLowerCase()} for that.` };
  if (skillLevel(st.skill) < r.level) return { ok: false, msg: `Needs ${st.skill} level ${r.level}.` };
  for (const [k, n] of Object.entries(r.needs)) if ((S.inv[k] || 0) < n) return { ok: false, msg: `You need ${n} ${item(k).name}.` };
  if (r.gear && S.gearOwned.includes(r.gear)) return { ok: false, msg: `You already forged the ${gearDef(r.gear).name}.` };
  if (r.weapon && S.weapons.includes(r.weapon)) return { ok: false, msg: `You already forged the ${weaponDef(r.weapon).name}.` };
  for (const [k, n] of Object.entries(r.needs)) take(k, n);
  for (const [k, n] of Object.entries(r.makes || {})) give(k, n);
  if (r.gear) giveGear(r.gear);
  if (r.weapon) giveWeapon(r.weapon, 'crafted');
  S.crafts.made[r.id] = (S.crafts.made[r.id] || 0) + 1;
  const verb = st.verb || (st.skill === 'smithing' ? 'Forged' : 'Cooked');
  addXp(st.skill, r.xp); logEvent(`${verb} ${r.name}`); emit('inv'); autosave();
  return { ok: true, msg: `${verb}: ${r.name}` };
}

export const spell = id => D.magic?.spells.find(s => s.id === id);
export function learnSpell(id) {
  if (!S.magic.entries.includes(id)) return 'no-entry';
  if (S.magic.known.includes(id)) return 'known';
  S.magic.known.push(id); { const i = S.magic.slots.indexOf(null); if (i >= 0) S.magic.slots[i] = id; }   // a new spell takes the first free quick slot
  logEvent(`Learned: ${spell(id).name}`); emit('spell', { id }); checkSkillCrests(); autosave(); return 'ok';
}
export const SLOT_COUNT = 4;
export function setSpellSlot(i, id) {   // equip a learned spell in quick slot i (a spell sits in one slot only); id null clears it
  if (i < 0 || i >= SLOT_COUNT) return false;
  if (id && !S.magic.known.includes(id)) return false;
  const sl = S.magic.slots; if (id) for (let k = 0; k < sl.length; k++) if (sl[k] === id) sl[k] = null;
  sl[i] = id || null; emit('spell', { id }); autosave(); return true;
}
export function wheelSpells() {   // starred (quick-slot) spells first, then the rest, up to eight, always keeping your Z spell
  const known = S.magic.known, fav = S.magic.slots.filter(id => id && known.includes(id));
  const out = [...fav, ...known.filter(id => !fav.includes(id))].slice(0, 8);
  const z = known.includes(S.magic.active) ? S.magic.active : known[0]; if (z && !out.includes(z)) out[out.length - 1] = z;
  return out;
}
export function seaZoneAt(tx, ty) {   // v0.28.4: data/seazones.json, first match wins
  const z = (D.seazones?.zones || []).find(q => tx >= q.rect[0] && tx <= q.rect[2] && ty >= q.rect[1] && ty <= q.rect[3]);
  return z ? { ...z, levelName: D.seazones.levels[z.level] || '' } : null;
}
// v0.45.1 sailing hazards (data/seazones.json `hazards`): a current pushes you, fog slows you at night, squalls and scrapes hit now and then. Never lethal.
export const seaHazardsAt = (tx, ty) => seaZoneAt(tx, ty)?.hazards || [];
export const hazardLive = (h, hour) => !h.hours || inHours(hour, h.hours);
export const seaHazardNames = z => [...new Set((z?.hazards || []).map(h => ({ current: 'Current', fog: 'Fog', squall: 'Squalls', scrape: 'Shoals' })[h.kind]).filter(Boolean))].join(' · ');
export function seaHazardDamage(base, reduce = 0, resist = 0) { return Math.max(1, Math.round(base * (1 - Math.min(0.9, reduce)) * (1 - Math.min(0.8, resist / 100)))); }
export const seaHazardGap = h => ((h.every?.[0] || 60) + Math.random() * ((h.every?.[1] || 90) - (h.every?.[0] || 60))) * 1000;
export function seaVisit(id) { if (S.seaLog.includes(id)) return false; S.seaLog.push(id); const z = D.seazones.zones.find(q => q.id === id); logEvent(`Sailed into ${z?.name || id}`); return true; }
export const spellSlots = () => S.magic.slots.map(id => (id && S.magic.known.includes(id) ? spell(id) : null));
export function discover(id) {
  const pl = D.world.places?.find(p => p.id === id);
  if (!pl || S.discovered.includes(id)) return false;
  S.discovered.push(id); logEvent(`Discovered ${pl.name}`); emit('discover', pl);
  if (['nanhai', 'sunmere', 'kjade'].includes(id)) questWaitCheck();
  const ch = D.sea?.charting;   // v0.22.4: discover every far island and the charting flag is set (data/sea.json)
  if (ch && ch.islands.includes(id) && ch.islands.every(i => S.discovered.includes(i))) { S.flags[ch.flag] = true; logEvent('The far sea is charted'); questWaitCheck(); }
  return true;
}

// ---------- optional content preferences ----------
export const audiusOn = () => !!getAddonStatus('audius-music').eligible;
export const audiusAvailable = () => !!(D.addons?.addons || []).some(a => a.id === 'audius-music');   // the selector shows whenever the AddOn exists, so it can offer Enable
// v0.47.2.3 the Audius library: favorite tracks and your own playlists (small, saved with the game)
const trackLite = t => ({ kind: 'track', id: t.id, title: t.title, sub: t.sub || t.artist || '', art: t.art || '', thumb: t.thumb || '', artist: t.artist || '', dur: t.dur || 0 });
const lib = () => { const a = (S.audius ||= { source: 'game', last: null }); a.favorites ||= []; a.lists ||= []; return a; };
export const audiusFavs = () => lib().favorites; export const audiusLists = () => lib().lists;
export const audiusIsFav = id => lib().favorites.some(x => x.id === id);
export function audiusToggleFav(t) { const a = lib(), i = a.favorites.findIndex(x => x.id === t.id); if (i >= 0) a.favorites.splice(i, 1); else { if (a.favorites.length >= 200) return { ok: false, msg: 'Favorites are full (200). Remove one first.' }; a.favorites.unshift(trackLite(t)); } emit('music'); autosave(); return { ok: true, fav: i < 0 }; }
export function audiusNewList(name) { const a = lib(), n = String(name || '').trim().slice(0, 40); if (!n) return { ok: false, msg: 'Give the playlist a name.' }; if (a.lists.length >= 20) return { ok: false, msg: 'You can keep 20 playlists.' }; if (a.lists.some(l => l.name.toLowerCase() === n.toLowerCase())) return { ok: false, msg: 'You already have a playlist with that name.' }; const l = { id: 'pl' + Date.now().toString(36) + a.lists.length, name: n, tracks: [] }; a.lists.push(l); emit('music'); autosave(); return { ok: true, list: l }; }
export function audiusListAdd(listId, t) { const l = lib().lists.find(x => x.id === listId); if (!l) return { ok: false, msg: 'No such playlist.' }; if (l.tracks.some(x => x.id === t.id)) return { ok: false, msg: `Already in ${l.name}.` }; if (l.tracks.length >= 100) return { ok: false, msg: 'That playlist is full (100).' }; l.tracks.push(trackLite(t)); emit('music'); autosave(); return { ok: true, name: l.name }; }
export function audiusListRemove(listId, trackId) { const l = lib().lists.find(x => x.id === listId); if (!l) return false; l.tracks = l.tracks.filter(x => x.id !== trackId); emit('music'); autosave(); return true; }
export function audiusListDelete(listId) { const a = lib(); a.lists = a.lists.filter(x => x.id !== listId); emit('music'); autosave(); return true; }
export function setAudiusSource(v) { if (!S.audius) S.audius = { source: 'game', last: null }; S.audius.source = v === 'audius' ? 'audius' : 'game'; emit('music'); autosave(); }
export function setAudiusLast(it) { if (!S.audius) S.audius = { source: 'audius', last: null }; S.audius.last = it ? { kind: it.kind, id: it.id, title: it.title, sub: it.sub, art: it.art, thumb: it.thumb, artist: it.artist, dur: it.dur } : null; autosave(); }
export function getAddonStatus(id) { return addonStatus(D.addons || { addons: [] }, S?.addons, id); }
export function addonChangeWhy(id, value) {
  if (id === ENTOURAGE_ID && value === false && S?.followers?.party?.length > 4) {
    const excess = S.followers.party.length - 4;
    return `Send ${excess} ${excess === 1 ? 'follower' : 'followers'} to a property before turning off The Entourage. Classic parties allow four.`;
  }
  return '';
}
export function preferAddon(id, value) {
  if (addonChangeWhy(id, value)) return false;
  if (!S || !setAddonPreference(D.addons || { addons: [] }, S.addons, id, value)) return false;
  emit('addon-settings', { id, value });
  return autosave();
}
export function preferAudio(key, value) {
  if (!S || !['soundtrack','performances'].includes(key) || typeof value !== 'boolean') return false;
  S.audio[key] = value;
  emit('addon-settings', { key, value });
  return autosave();
}

// ---------- skills ----------
export function xpFor(level) { return Math.floor(40 * Math.pow(level - 1, 1.7)); }
export function levelOf(xp, max = D.skills.maxLevel) {   // v0.42: a skill may set its own maxLevel (Swimming goes to 32)
  let l = 1;
  while (l < max && xp >= xpFor(l + 1)) l++;
  return l;
}
export const skillMax = id => D.skills.skills.find(s => s.id === id)?.maxLevel || D.skills.maxLevel;
export function skillLevel(id) { return levelOf(S.skills[id] || 0, skillMax(id)); }
export function addXp(id, amt) {
  const bp = bonusPercent(); if (bp > 0 && amt > 0) amt = Math.max(amt + 1, Math.round(amt * (1 + bp / 100)));   // the morning bonus
  if (id === 'music') amt = Math.round(amt * (1 + guildPerk('musicXp')));
  if (id === 'brewing') amt = Math.round(amt * (1 + guildPerk('brewXp')));
  if (id === 'cooking') amt = Math.round(amt * (1 + guildPerk('cookXp')));   // v0.21.6: the Saffron Table
  const px = partyPerk('xp_' + id); if (px && amt > 0) amt = Math.max(amt + 1, Math.round(amt * (1 + px / 100)));   // v0.41: a character who is good at it
  const sx = songBuff('xp'); if (sx && amt > 0) amt = Math.max(amt + 1, Math.round(amt * (1 + sx / 100)));
  const before = skillLevel(id);
  S.skills[id] = (S.skills[id] || 0) + amt;
  const after = skillLevel(id);
  emit('xp', { id, amt });
  if (after > before) emit('levelup', { id, level: after });
  checkDeeds();
}

// ---------- inventory & money ----------
export const item = id => D.items.items.find(i => i.id === id);
export function give(id, n = 1) { S.inv[id] = (S.inv[id] || 0) + n; emit('inv'); }
export function take(id, n = 1) {
  if ((S.inv[id] || 0) < n) return false;
  S.inv[id] -= n; if (!S.inv[id]) delete S.inv[id]; emit('inv'); return true;
}
export function questMaterialCount(id) { return questItemCount(S.inv,id); }
export function takeQuestMaterial(id,n) {
  if (questMaterialCount(id)<n) return false;
  for (const k of questItemIds(id)) {
    const count=Math.min(n,Math.max(0,Number(S.inv[k])||0));
    if(count>0) { take(k,count); n-=count; }
    if(n===0) break;
  }
  return n===0;
}
export function spend(g) { if (S.gold < g) return false; S.gold -= g; emit('gold'); return true; }
export function priceFor(id, shop) {
  const bonus = 1 + 0.03 * (skillLevel('commerce') - 1) + fashionBonus() + guildPerk('sellBonus') + thSellPerk(shop) + bfSellPerk(shop) + caravanPerk(shop) + (marketOn() && marketShop(shop) ? (MK().sell || 0) : 0);
  return Math.max(1, Math.round(item(id).value * bonus));
}
// v0.24.2 the Sahrani caravan: a premium on the goods the Caravan Stop buys, growing with the ledger
export const caravan = () => D.biz?.caravan;
export const tradeTier = () => { const c = caravan(); let t = 0; if (c) c.tiers.forEach(([min], i) => { if ((S.trade?.earned || 0) >= min) t = i; }); return t; };
export const tradeNext = () => { const c = caravan(), t = tradeTier(); return c && c.tiers[t + 1] ? [c.tiers[t + 1][0] - (S.trade?.earned || 0), c.tiers[t + 1][1]] : null; };
export const caravanPerk = shop => { const c = caravan(); return c && shop === c.shop ? c.base + c.perTier * tradeTier() : 0; };
// Shop purchases validate the whole offer before publishing inventory/gold changes.
export function shopPurchase(shop, offerId) {
  const cfg = D.biz?.shops?.[shop], o = cfg?.sells?.find(x => x.id === offerId);
  if (!o) return { ok: false, msg: 'That offer is no longer available.' };
  if (!shopOpen(shop)) return { ok: false, msg: cfg.closed || 'The shop is closed.' };
  const lock = thStandWhy(o); if (lock) return { ok: false, msg: lock };
  const price = stallDeal(o.price, shop), goods = Object.entries(o.give || {});
  if (!Number.isFinite(price) || price < 0 || goods.some(([id, n]) => !id || !Number.isInteger(n) || n <= 0)   /* v0.46.36.3: some shop goods (Applewick's apples, pears and grapes) are not in items.json, so only the amount is validated */) return { ok: false, msg: 'This offer needs correcting. No gold was taken.' };
  const styles = goods.map(([id]) => WD().styles.find(st => st.item === id));
  if (goods.length && styles.every(Boolean) && styles.every(styleOwned)) return { ok: false, msg: 'You already own every outfit in this offer.' };
  if (S.gold < price) return { ok: false, msg: `You need ${price - S.gold} more gold.` };
  S.gold -= price;
  for (const [id, n] of goods) S.inv[id] = (S.inv[id] || 0) + n;
  if (o.heal) S.hp = S.maxHp;
  logEvent(`Bought ${o.name} for ${price} gold`);
  emit('inv'); emit('gold'); autosave();
  return { ok: true, msg: o.heal ? `Bought ${o.name}. Fully healed.` : `Bought ${o.name} for ${price} gold.`, price };
}
export function clothingResale(shop) {
  const cfg = D.biz?.shops?.[shop];
  if (!cfg || !(cfg.sells || []).some(o => Object.keys(o.give || {}).some(id => WD().styles.some(st => st.item === id)))) return [];
  // Only ordinary, purchasable clothes. Preserve one copy and all exclusive gifts.
  return WD().styles.filter(st => st.item && !st.free && !st.exclusiveTo && st.price > 0 && (S.inv[st.item] || 0) > 1).map(st => ({
    id: st.item, name: st.name, count: S.inv[st.item] - 1,
    price: Math.max(1, Math.floor(st.price * 0.25))
  }));
}
export function sellClothing(shop, id, count = 1) {
  if (!shopOpen(shop)) return { ok: false, msg: 'The shop is closed.' };
  const row = clothingResale(shop).find(x => x.id === id);
  if (!row || !Number.isInteger(count) || count <= 0 || count > row.count) return { ok: false, msg: 'Only spare copies can be sold. One stays in your wardrobe.' };
  const gold = row.price * count;
  S.inv[id] -= count; S.gold += gold;
  S.stats.sold[id] = (S.stats.sold[id] || 0) + count; S.stats.earned += gold;
  logEvent(`Sold ${count} spare ${row.name} for ${gold} gold`);
  emit('inv'); emit('gold'); addXp('commerce', gold * 2); autosave();
  return { ok: true, msg: `Sold ${count} spare ${row.name} for ${gold} gold.`, gold };
}
export function sell(id, n, shop) {
  n = Math.min(n, S.inv[id] || 0); if (!n) return 0;
  const g = priceFor(id, shop) * n;
  take(id, n); S.gold += g;
  if (shop && shop === caravan()?.shop) { const t0 = tradeTier(); S.trade.earned += g; S.trade.sales += n; if (tradeTier() > t0) logEvent(`Sahrani caravan ledger: ${caravan().tiers[tradeTier()][1]}`); }
  S.stats.sold[id] = (S.stats.sold[id] || 0) + n; S.stats.earned += g;
  emit('gold'); addXp('commerce', g * 2);
  if (shop && /^(teahaven|th_)/.test(shop)) thSold(g);
  if (shop) bfSold(shop, g);
  return g;
}

// ---------- time ----------
export function isNight(min = S.time.min) { return min >= 20 * 60 || min < 5 * 60; }
export function darkness(min = S.time.min) {
  const h = min / 60;
  if (h >= 21 || h < 4.5) return 1;
  if (h >= 18.5) return (h - 18.5) / 2.5;     // dusk
  if (h < 7) return 1 - (h - 4.5) / 2.5;       // dawn
  return 0;
}
export function clockOf(min) {
  const h = Math.floor(min / 60) % 24, m = Math.floor(min % 60);
  return `${((h + 11) % 12) + 1}:${String(m).padStart(2, '0')} ${h < 12 ? 'am' : 'pm'}`;
}
export const clock = () => clockOf(S.time.min);
// Advance game minutes; runs business production in the same step so
// sleeping or long absences pay out exactly what was produced.
export function advance(minutes) {
  while (minutes > 0) {
    const step = Math.min(minutes, 5);
    minutes -= step;
    const before = S.time.min;
    S.time.min += step; if (S.boat?.rent) rentCheck();
    if (S.time.min >= 1440) { S.time.min -= 1440; S.time.day++; emit('day'); }
    if (before < 360 && S.time.min >= 360) dawn();
    produce(step);
    produceVentures(step);
    followerTime(step);
    if (S.runeGuild?.invested && !S.runeGuild.built) runeBuildCheck();
  }
}

// ---------- land, construction and guilds (Cairn Update) ----------
// Plots, blueprints and guilds are data (land.json, guilds.json). State only records
// what you own: S.land.plots[id] = { since, bp, stage, done, damaged } and S.guilds[id] = { joined }.
// v0.27: id lookups use a cached Map (rebuilt if the list changes length) instead of scanning 47 plots and 30 blueprints on every call
const IDX = new WeakMap(), NONE = [];
const byId = (arr, id) => { let c = IDX.get(arr); if (!c || c.n !== arr.length) { c = { n: arr.length, m: new Map(arr.map(x => [x.id, x])) }; IDX.set(arr, c); } return c.m.get(id); };
export const plotDef = id => byId(D.land?.plots || NONE, id);
export const blueprint = id => byId(D.land?.blueprints || NONE, id);
export const guildDef = id => (D.guilds?.guilds || []).find(g => g.id === id);
export const ownedPlot = id => S.land.plots[id];
// v0.46.36.12: places are looked up through a 16-tile grid (built once, in the same order as the list, so the first match is still the same place) instead of scanning every place on every call
let pgSrc = null, pgLen = -1, pgCells = null, pgById = null;
function placeGrid() {
  const ps = D.world.places || [];
  if (pgSrc !== ps || pgLen !== ps.length) {
    pgSrc = ps; pgLen = ps.length; pgCells = new Map(); pgById = new Map();
    for (const pl of ps) { if (!pgById.has(pl.id)) pgById.set(pl.id, pl); const [x0, y0, x1, y1] = pl.rect; for (let cy = y0 >> 4; cy <= y1 >> 4; cy++) for (let cx = x0 >> 4; cx <= x1 >> 4; cx++) { const k = cx + ',' + cy; let a = pgCells.get(k); if (!a) pgCells.set(k, a = []); a.push(pl); } }
  }
  return pgCells;
}
const placeAt = (tx, ty) => (placeGrid().get((tx >> 4) + ',' + (ty >> 4)) || []).find(pl => { const [x0, y0, x1, y1] = pl.rect; return tx >= x0 && tx <= x1 && ty >= y0 && ty <= y1; });
const placeById = id => { placeGrid(); return pgById.get(id); };
export function placeOfTile(tx, ty) {
  return placeAt(tx, ty)?.id || null;
}
// A town or camp (where monsters never go). Wild places, like the Gloomwild, are named regions where they do.
export function tileAt(x, y) { const w = D.world, n = w.north?.rows; return y < 0 ? n?.[y + n.length]?.[x] : w.rows[y]?.[x]; }   // v0.21.6.1: y may be negative (the Teahaven territory north of row 0)
export function townOfTile(tx, ty) { const p = placeAt(tx, ty); return p && !p.wild && !(p.wildRects || []).some(([a, b, c, d]) => tx >= a && tx <= c && ty >= b && ty <= d) ? p.id : null; }   // v0.24.5: the Reach's open dunes are wild, its town strip is not
export const placeNow = () => placeOfTile(Math.floor(S.pos.x / 32), Math.floor(S.pos.y / 32));
// v0.26.11: a plot's rect can straddle two town boundaries (the Ashcombe Farmstead's door row is in Fort Dunmore), so being at the plot counts as being in its town.
export const atPlot = def => { if (!S || !def) return false; if (placeNow() === def.place) return true; const [x, y, w, h] = def.rect, tx = Math.floor(S.pos.x / 32), ty = Math.floor(S.pos.y / 32); return tx >= x - 3 && tx <= x + w + 2 && ty >= y - 3 && ty <= y + h + 2; };
// v0.27.2: where you stand never blocks a home change. Away from the plot, builders do it for a flat fee (data/land.json offsiteFee, 100 gold).
export const offsiteFee = def => !S || !def || atPlot(def) ? 0 : (D.land?.offsiteFee ?? 100);
export const plotsHere = () => (D.land?.plots || []).filter(atPlot);
// Combat guild perks only work while you wield that guild's own weapon. Trade guild perks always work.
export function guildPerk(name) {
  const w = equippedWeapon();
  return Object.keys(S.guilds).reduce((t, id) => {
    const g = guildDef(id);
    if (g?.kind === 'combat' && w.guild !== id) return t;
    return t + (g?.perk?.[name] || 0);
  }, 0);
}

// ---------- weapons, gear, buffs and enchanting (Mobs 1 & Weapons 3) ----------
// Weapons are data (weapons.json). Twelve families, up to four versions each: ok, epic, super and guild.
// State keeps S.weapons (owned ids), S.equipped (one id or null = fists) and S.favorites (the wheel).
// A version's stats come from its family's ok record times the tier multiplier, so they cannot drift.
const TIERS = () => D.weapons?.tiers || {};
let wcache = null;   // derived weapon records, rebuilt when data or enchants change
const dirty = () => { wcache = null; };
function wlist() {
  if (wcache) return wcache;
  const recs = D.weapons?.weapons || [], fam = id => recs.find(w => w.id === id && (w.tier || 'ok') === 'ok');
  wcache = new Map();
  for (const r of recs) {
    const tier = r.tier || 'ok', base = fam(r.family || r.id) || r, mult = TIERS()[tier]?.mult || 1;
    const def = { ...base, ...r, tier, family: base.id, damage: tier === 'ok' ? base.damage : Math.ceil(base.damage * mult) };
    if (r.mult) def.damage = Math.ceil(base.damage * r.mult);   // v0.36: pack variants set their own multiplier
    if (tier === 'super') { const epicD = Math.ceil(base.damage * (TIERS().epic?.mult || 1)); def.damage = Math.max(def.damage, epicD + (TIERS().minGap || 0)); }
    if (r.pack) { def.pack = r.pack; def.ranged = true; def.shot = r.shot || base.shot; def.cooldown = r.cooldown || base.cooldown; def.reach = r.reach || base.reach; def.type = r.type || base.type; delete def.price; def.source = r.source || { kind: 'drop' }; }
    if (tier !== 'ok') { delete def.price; def.source = r.source || (tier === 'guild' ? { kind: 'join', ref: base.guild } : tier === 'super' ? { kind: 'chest' } : { kind: 'drop' }); }
    else def.source = r.source || { kind: 'forge' };
    wcache.set(def.id, def);
  }
  return wcache;
}
export const weaponDef = id => wlist().get(id);
// Unique weapons (quest rewards) are left out of chest and drop pools unless asked for.
export const weaponsOfTier = (tier, withUnique = false, withPack = false) => [...wlist().values()].filter(w => w.tier === tier && (withUnique || !w.unique) && (withPack || !w.pack));   // the ranged pack (v0.36) has its own rarity pools
// v0.36 Ranged Weapons Pack: after Yuhold (Kingdom 4) is found, any pack weapon can turn up. Rarity and chest quality decide how often; the kingdom never decides power.
export const RARITIES = () => D.weapons?.rarities?.order || ['common', 'uncommon', 'rare', 'epic', 'legendary'];
export const rarityOf = w => w?.rarity || null;
export const rangedPackOpen = () => !!(S?.discovered?.includes('yuhold') || S?.flags?.yuholdOpen);
export const packWeapons = rarity => [...wlist().values()].filter(w => w.pack && w.rarity === rarity && !w.unique);
export function rollPackWeapon(rnd = Math.random, weights = D.chests?.pack?.quality) {
  if (!weights) return null; const order = RARITIES(); let q = pick(Object.entries(weights).map(([k, w]) => ({ k, w })), rnd).k, i = order.indexOf(q), l = packWeapons(q);
  while (!l.length && i > 0) l = packWeapons(order[--i]);   // an empty rarity falls back to the next one down
  return l.length ? { kind: 'weapon', tier: 'pack', rarity: q, id: l[Math.floor(rnd() * l.length)].id } : null;
}
export const FISTS = () => D.weapons?.fists || { id: 'fists', name: 'Fists', damage: 1, cooldown: 380, reach: 46 };
export const enchantLevel = id => S.enchants?.[id] || 0;
const equipCache = { id: undefined, lvl: -1, def: null };
// The wielded weapon with its enchant bonus applied. Cached so combat code can call it every frame.
export function equippedWeapon() {
  const id = S.equipped && S.weapons.includes(S.equipped) ? S.equipped : null, lvl = id ? enchantLevel(id) : 0;
  if (equipCache.id === id && equipCache.lvl === lvl && equipCache.def && equipCache.data === D) return equipCache.def;
  const base = (id && weaponDef(id)) || FISTS();
  equipCache.id = id; equipCache.lvl = lvl; equipCache.data = D;
  equipCache.def = lvl ? { ...base, damage: base.damage + lvl * (D.enchant?.per?.weapon?.damage || 1) } : base;
  return equipCache.def;
}
// v0.10.4: ranger effects. A weapon's fx is a map like { burn: { ticks: 3, dmg: 1 } }; the text comes from weapons.json fxInfo.
export const weaponFx = w => w?.fx || null;
export function fxLines(w) {
  const info = D.weapons?.fxInfo || {};
  const cap = e => e[0].toUpperCase() + e.slice(1);
  const el = w?.element ? [`Element: ${cap(w.element)}`] : w?.blend ? [`Blend: ${w.blend.map(cap).join(' + ')}`] : [];   // v0.36.1: a unique magic weapon can blend two elements   // v0.36: a magic weapon carries one element
  return [...el, ...Object.entries(w?.fx || {}).map(([k, p]) => { const i = info[k]; if (!i) return ''; const q = { ...p, pct: Math.round((p.pct ?? 1) * 100) };
    return `${i.name}: ${i.text.replace(/\{(\w+)\}/g, (_, n) => q[n] ?? '')}`; }).filter(Boolean)];
}
// v0.10.5: kills are counted per weapon family (for the weapon badges in the Crest Box). Pass the family of the weapon that landed the blow.
export function countWeaponKill(family) { if (!S || !family) return; const wk = (S.stats.weaponKills ||= {}); wk[family] = (wk[family] || 0) + 1; }
export const weaponGather = skill => equippedWeapon().gather?.[skill] || 0;
export const doubleChance = () => (equippedWeapon().double || 0) + guildPerk('doubleStrike') + (bondBuff('kaia') && equippedWeapon().family === 'dual_blades' ? 0.05 : 0);

// Add a weapon to the kit. A copy you already own turns into a little gold.
export function giveWeapon(id, how = 'found') {
  const w = weaponDef(id); if (!w) return { ok: false };
  if (S.weapons.includes(id)) { const g = Math.max(3, Math.round((w.price || 40) / 4)); S.gold += g; emit('gold'); return { ok: true, dup: true, gold: g, w }; }
  S.weapons.push(id); if (how !== 'bought' && !S.weaponsFound.includes(id)) S.weaponsFound.push(id);
  if (!S.equipped) S.equipped = id;
  logEvent(`Got the ${w.name}`); emit('inv'); autosave();
  return { ok: true, dup: false, w };
}
// v0.36.15: the Marksman's Rack. Every forge stocks a few pack weapons that change each day (same stock for the whole day, never legendary).
export const rackOpen = () => !!D.weapons?.rack && rangedPackOpen();
export function rackStock(shopId, day = S.time.day) {
  const R = D.weapons?.rack; if (!R) return [];
  let h = 2166136261; for (const ch of `${shopId}:${day}`) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619) >>> 0; }
  const rnd = () => { h = (h + 0x6D2B79F5) >>> 0; let t = h; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const out = [], seen = new Set();
  for (let n = 0; n < R.size * 6 && out.length < R.size; n++) {
    const q = pick(Object.entries(R.weights).map(([k, w]) => ({ k, w })), rnd).k, list = packWeapons(q); if (!list.length) continue;
    const w = list[Math.floor(rnd() * list.length)]; if (seen.has(w.id)) continue; seen.add(w.id); out.push({ id: w.id, rarity: q, price: R.prices[q] });
  }
  return out;
}
export function buyRack(shopId, id) {
  if (!rackOpen()) return { ok: false, msg: 'Nobody here stocks that yet.' };
  const it = rackStock(shopId).find(x => x.id === id); if (!it) return { ok: false, msg: 'That is not on the rack today.' };
  if (S.weapons.includes(id)) return { ok: false, msg: 'You already own it.' };
  const price = deal(it.price, 'weapons'); if (S.gold < price) return { ok: false, msg: `Needs ${price} gold.` };
  const w = weaponDef(id); S.gold -= price; giveWeapon(id, 'bought'); logEvent(`Bought a ${w.name.toLowerCase()} from the Marksman's Rack for ${price} gold`);
  return { ok: true, msg: `You bought the ${w.name.toLowerCase()}.` };
}
export function buyWeapon(id) {
  const w = weaponDef(id);
  const price = deal(w?.price ?? w?.shop?.price ?? 0, 'weapons');   // v0.18.6: Annastasia's name
  if (!w || !price) return { ok: false, msg: 'No such weapon.' };
  if (S.weapons.includes(id)) return { ok: false, msg: 'You already own it.' };
  if (S.gold < price) return { ok: false, msg: `Needs ${price} gold.` };
  S.gold -= price; giveWeapon(id, 'bought');
  logEvent(`Bought a ${w.name.toLowerCase()} for ${price} gold`);
  return { ok: true, msg: `You bought the ${w.name.toLowerCase()}.` };
}
export function equipWeapon(id) {
  if (id && !S.weapons.includes(id)) return false;
  S.equipped = id || null; if (id) S.seenWeapons = [...new Set([...(S.seenWeapons || []), id])]; dirty(); emit('inv'); autosave(); return true;
}

// ---------- v0.40.9.4 the Travel Guide: every hotel, restaurant, venue, retreat, bath and residence in towns you have found ----------
export const DEST_LABEL = { hotel: 'Hotel', restaurant: 'Restaurant', venue: 'Entertainment', retreat: 'Retreat', bath: 'Hot spring', residence: 'Merchant house' };
export function noteDestination(id) { const d = (S.destinations ||= { seen: {} }).seen; if (!d[id]) { d[id] = S.time.day; logEvent(`Visited ${D.world.buildings.find(b => b.id === id)?.name || id}`); autosave(); } }
export function destinationGuide() {
  const pl = (D.world.places || []).filter(p => p.rect && (p.rect[2] - p.rect[0]) * (p.rect[3] - p.rect[1]) < 30000), px = S.pos.x / 32, py = S.pos.y / 32, seen = (S.destinations?.seen) || {};
  const placeOf = b => { let best = null; for (const p of pl) { const [x0, y0, x1, y1] = p.rect; if (b.x >= x0 && b.x <= x1 && b.y >= y0 && b.y <= y1 && (!best || (x1 - x0) * (y1 - y0) < (best.rect[2] - best.rect[0]) * (best.rect[3] - best.rect[1]))) best = p; } return best; };
  const out = [];
  for (const b of D.world.buildings) {
    if (!b.destination) continue; const cfg = D.biz.shops[b.id]; if (!cfg) continue; const p = placeOf(b);
    const known = !!seen[b.id] || (p ? (S.discovered || []).includes(p.id) : false), rooms = cfg.rooms || [], night = rooms.find(r => r.kind === 'night'), sleeps = !!night;
    out.push({ id: b.id, name: b.name, type: b.destination, label: DEST_LABEL[b.destination] || 'Destination', town: p?.name || 'The open road', known, seen: !!seen[b.id], x: b.door[0], y: b.door[1], dist: Math.round(Math.hypot(b.door[0] - px, b.door[1] - py)),
      services: [sleeps ? `A bed for ${night.fee} gold` : '', rooms.some(r => r.kind === 'rest') ? 'A seat and a rest' : '', rooms.some(r => r.kind === 'bath') ? 'A hot spring soak' : '', cfg.sells?.length ? `${cfg.sells.length} thing${cfg.sells.length > 1 ? 's' : ''} to eat or drink` : ''].filter(Boolean) });
  }
  return out;
}

// ---------- v0.40.9.5 Borook the little dragon: freed from the Ape Lair, then a follower with red fire bolts that you can also ride through the air ----------
export const brynInParty = () => partyIds().includes('bryn');
export const partyHasTag = tag => partyIds().some(id => followerDef(id)?.tag === tag);   // v0.40.9.6: e.g. a member of the Lionheart Guild travelling with you
export const FLIGHT_ZONE = [330, 0, 690, 330];   // tiles: the Jade Sea and its islands (not Kingdom 7's land, not the far kingdoms)
export function freeBryn() {
  S.flags.brynFreed = true; take('ape_lair_key', 1); meet('bryn');
  logEvent('Freed Borook from the Ape Lair'); const joined = followersOn() && joinParty('bryn'); emit('quest'); autosave(); return { joined };
}
export function freeCell(c) {   // v0.41: free the prisoner or prisoners in a dungeon cell (data: dungeon.cell). With `joins` they join at once if there is room, otherwise they go home.
  const ids = c.npcs || [c.npc]; S.flags[c.flag] = true; take(c.key, 1); for (const id of ids) meet(id); logEvent(c.log || `Freed ${ids.map(i => npcInfo(i)?.name || i).join(' and ')}`);
  const joinedIds = []; if (c.joins && followersOn()) for (const id of ids) if (partyIds().length < followerCap() && joinParty(id)) joinedIds.push(id);
  emit('quest'); autosave(); return { joined: joinedIds.length === ids.length, joinedIds };
}
export function rideWhy() {
  if (!S.flags.brynFreed) return 'Free Borook first';
  if (!brynInParty()) return 'Borook is not with you. Ask him to join your party';
  if (inDungeon()) return 'There is no room to fly in here';
  const x = S.pos.x / 32, y = S.pos.y / 32; if (x < FLIGHT_ZONE[0] || x > FLIGHT_ZONE[2] || y < FLIGHT_ZONE[1] || y > FLIGHT_ZONE[3]) return 'Borook only flies over the Jade Sea and its islands';
  if (S.boat?.using) return 'Land your boat first';
  return '';
}
export function setDragonRiding(on) { (S.dragon ||= { riding: false }).riding = !!on; logEvent(on ? 'Took to the air on Borook' : 'Landed'); emit('dragon'); }
export const WHEEL_MAX = 8;
export const wheelChosen = () => S.favorites.filter(i => S.weapons.includes(i)).slice(0, WHEEL_MAX);   // v0.40.9.4: the weapons you picked for your wheel, in slot order
export const wheelSlot = id => wheelChosen().indexOf(id);
function setWheel(list) { const chosen = [...new Set(list)].filter(i => S.weapons.includes(i)), rest = S.favorites.filter(i => S.weapons.includes(i) && !chosen.includes(i)); S.favorites = [...chosen, ...rest]; }
// Add a weapon to your wheel. When the wheel is full, say which weapon it replaces (replaceId); the answer tells you what changed.
export function wheelAdd(id, replaceId) {
  if (!S.weapons.includes(id)) return { ok: false };
  const c = wheelChosen(); if (c.includes(id)) return { ok: true, slot: c.indexOf(id) + 1, same: true };
  if (c.length < WHEEL_MAX) { setWheel([...c, id]); S.wheelNote = { in: id, out: null, slot: c.length + 1, at: Date.now() }; emit('inv'); autosave(); return { ok: true, slot: c.length + 1 }; }
  if (!replaceId || !c.includes(replaceId)) return { ok: false, full: true };
  const i = c.indexOf(replaceId); c[i] = id; S.favorites = S.favorites.filter(f => f !== replaceId); setWheel(c); S.wheelNote = { in: id, out: replaceId, slot: i + 1, at: Date.now() }; emit('inv'); autosave(); return { ok: true, slot: i + 1, out: replaceId };
}
export function wheelRemove(id) { const c = wheelChosen(), i = c.indexOf(id); if (i < 0) return false; c.splice(i, 1); S.favorites = S.favorites.filter(f => f !== id); setWheel(c); S.wheelNote = { in: null, out: id, slot: i + 1, at: Date.now() }; emit('inv'); autosave(); return true; }
export function wheelMove(id, dir) { const c = wheelChosen(), i = c.indexOf(id), j = i + dir; if (i < 0 || j < 0 || j >= c.length) return false; [c[i], c[j]] = [c[j], c[i]]; setWheel(c); emit('inv'); autosave(); return true; }
const TIER_RANK = { super: 4, epic: 3, guild: 3, ok: 1 };
export function wheelBest() {   // fill the wheel with your eight strongest weapons
  const score = id => { const w = weaponDef(id); return (TIER_RANK[w.tier] || 0) * 100 + (w.damage || 0) + enchantLevel(id); };
  const top = [...S.weapons].sort((a, b) => score(b) - score(a)).slice(0, WHEEL_MAX); setWheel(top); S.wheelNote = { best: true, at: Date.now() }; emit('inv'); autosave(); return top;
}
export function toggleFavorite(id) { return wheelSlot(id) >= 0 ? wheelRemove(id) : wheelAdd(id).ok; }
// The weapon wheel: the weapons you chose first (slot order), then what you own to fill up to eight, and the wielded one is always on it.
export function wheelSlots() {
  const chosen = wheelChosen(), out = chosen.map(id => ({ id, kind: 'chosen' }));
  for (const id of S.weapons) { if (out.length >= WHEEL_MAX) break; if (!chosen.includes(id)) out.push({ id, kind: 'auto' }); }
  if (S.equipped && S.weapons.includes(S.equipped) && !out.some(x => x.id === S.equipped)) out[out.length - 1] = { id: S.equipped, kind: 'temp' };
  return out;
}
export const wheelWeapons = () => wheelSlots().map(x => x.id);
export const isNewWeapon = id => !(S.seenWeapons || []).includes(id) && S.weapons.includes(id);

// Melee damage for one hit: weapon base (enchants included), a little from melee level, a 50% bonus point, perks and gear.
export function weaponDamage(rnd = Math.random, opts = {}) {
  const w = equippedWeapon();
  let d = w.damage + Math.floor(skillLevel('melee') / 3) + (rnd() < 0.5 ? 1 : 0) + guildPerk('damage') + gearStat('damage') + mealStat('might') + songBuff('damage') + (bondBuff('tova') && w.family === 'axe' ? 1 : 0) + perkDamage(w);
  let crit = false;
  if (w.fists) d = Math.round(d * (1 + w.fists));                                          // v0.27.5: the Gantry Gauntlets, +30% for fighting without a weapon
  if (w.crit && rnd() < w.crit) { d *= 2; crit = true; }
  if (w.mounted && S.mounts?.horse && S.mounts.riding) d = Math.round(d * w.mounted);     // v0.16.1: the Yumi hits twice as hard from horseback
  if (w.hunt && opts.hunt) d = Math.round(d * w.hunt);                                      // and better against game
  if (S.boat?.using) { const r = activeBoat().perk?.ram; if (r) d = Math.round(d * (1 + r)); }   // v0.46.5: speedboats and jet skis hit harder
  return { dmg: d, crit };
}

// ----- buffs -----
const BK = k => D.buffs?.kinds?.[k];
export function buffValue(b, level = 0) { const k = BK(b.kind); if (!k) return 0; const base = b.base ?? k.base, step = b.step ?? k.step ?? 0, max = b.max ?? k.max ?? Infinity; return Math.min(max, base + step * level); }
export function buffText(b, level = 0) { const k = BK(b.kind); return k ? k.text.replace('{v}', buffValue(b, level)).replace('{c}', b.chance ?? k.chance ?? 100) : ''; }
export const buffName = b => BK(b.kind)?.name || b.kind;
export const asBuff = x => typeof x === 'string' ? { kind: x } : x;
// Every buff active right now: from the weapon, the armor and the jewelry you wear.
export function activeBuffs() {
  const out = [], w = equippedWeapon();
  if (w.buff) for (const bb of [].concat(w.buff)) { const b = asBuff(bb), lv = enchantLevel(w.id); out.push({ from: w.name, ...b, level: lv, v: buffValue(b, lv), name: buffName(b), text: buffText(b, lv) }); }   // v0.40.9.6: a weapon may carry two buffs (the Green Light Chakram heals and brings luck)
  for (const slot of Object.keys(S.gear)) {
    const id = S.gear[slot], g = id && gearDef(id), b = id && S.buffs[id]; if (!g || !b) continue;
    const lv = enchantLevel(id); out.push({ from: g.name, ...b, level: lv, v: buffValue(b, lv), name: buffName(b), text: buffText(b, lv) });
  }
  return out;
}
export function buffTotal(kind) { let t = 0; for (const b of activeBuffs()) if (b.kind === kind) t += b.v; return t; }
export const stunChance = () => { const b = activeBuffs().find(x => x.kind === 'stun'); return b ? (b.chance ?? BK('stun').chance ?? 20) / 100 : 0; };
export const luckBonus = () => buffTotal('luck') / 100 + perkVal('fortune', 'luck', 0) + partyPerk('luckPct') / 100;
export const damageTakenFactor = () => (1 - armorDefense() / 100) * (1 - (buffTotal('resist') + buffTotal('oathWard')) / 100);

// ----- gear (armor and jewelry) -----
export const gearDef = id => (D.gear?.gear || []).find(g => g.id === id);
export const gearSlots = () => D.gear?.slots || [];
export const ringSlots = () => gearSlots().filter(x => x.ring).map(x => x.id);
// Where a piece goes: its own slot, or for a ring the first free ring slot (ring 1 when all five are full).
export function slotFor(g, into) {
  if (g.slot !== 'ring') return g.slot;
  const rs = ringSlots(); if (into && rs.includes(into)) return into;
  return rs.find(r => !S.gear[r]) || rs[0];
}
export const wornIds = () => Object.values(S.gear || {}).filter(Boolean);
export function giveGear(id) {
  const g = gearDef(id); if (!g) return { ok: false };
  if (S.gearOwned.includes(id)) { const gold = 10; S.gold += gold; emit('gold'); return { ok: true, dup: true, gold, g }; }
  S.gearOwned.push(id);
  if (!S.buffs[id] && g.buff) S.buffs[id] = { ...asBuff(g.buff) };   // v0.42.6: a unique piece keeps the enchantment it was made with
  if (!S.buffs[id]) S.buffs[id] = { kind: (D.buffs?.random || ['resist'])[Math.floor(Math.random() * (D.buffs?.random?.length || 1))] };
  const at = slotFor(g); if (!S.gear[at]) { S.gear[at] = id; recalcMaxHp(); }
  for (const sp of g.spells || []) { if (!S.magic.entries.includes(sp)) S.magic.entries.push(sp); if (learnSpell(sp) === 'ok') { S.magic.active ||= sp; logEvent(`The ${g.name} taught you ${spell(sp)?.name}`); } }
  logEvent(`Got the ${g.name}`); emit('inv'); autosave(); return { ok: true, dup: false, g };
}
export function buyGear(id) {
  const g = gearDef(id); if (!g?.price) return { ok: false, msg: 'Not for sale.' };
  if (S.gearOwned.includes(id)) return { ok: false, msg: 'You already own it.' };
  const gp = deal(g.price, 'weapons');
  if (S.gold < gp) return { ok: false, msg: `Needs ${gp} gold.` };
  S.gold -= gp; giveGear(id); return { ok: true, msg: `You bought the ${g.name}.` };
}
export function equipGear(id, into) {
  const g = id && gearDef(id); if (!g || !S.gearOwned.includes(id)) return false;
  for (const k of Object.keys(S.gear)) if (S.gear[k] === id) S.gear[k] = null;   // a piece is worn once
  S.gear[slotFor(g, into)] = id; recalcMaxHp(); emit('inv'); if (g.fashion) emit('look'); autosave(); return true;
}
export function unequipGear(slot) { const was = gearDef(S.gear[slot]); S.gear[slot] = null; recalcMaxHp(); emit('inv'); if (was?.fashion) emit('look'); autosave(); }
// Armor adds up across everything worn that has a defense number; jewelry stats add up the same way.
export function armorDefense() {
  let t = 0; for (const id of wornIds()) { const g = gearDef(id); if (g?.defense) t += g.defense + enchantLevel(id) * (D.enchant?.per?.armor?.defense || 3); }
  return Math.min(80, t + mealStat('guard') + partyPerk('defense'));   // v0.41: Becky and friends
}
export function gearStat(stat) {
  let t = 0; for (const id of wornIds()) { const g = gearDef(id); if (g?.stat?.[stat]) t += g.stat[stat] + enchantLevel(id) * (D.enchant?.per?.jewelry?.stat || 1); }
  return t;
}
// Max health is derived, so it can never drift: 20, +10 for every guild joined, plus jewelry.
export function recalcMaxHp() {
  const before = S.maxHp, v = 20 + 10 * Object.keys(S.guilds).length + gearStat('maxHp');
  S.maxHp = v; if (S.hp > v) S.hp = v;
  return v - before;
}

// ----- enchanting (Enhancements, E) -----
// Anything you own can be enchanted: a weapon, a piece of armor or a piece of jewelry.
export function enchantable() {
  return [
    ...S.weapons.map(id => ({ id, kind: 'weapon', def: weaponDef(id) })),
    ...S.gearOwned.map(id => ({ id, kind: gearDef(id)?.defense ? 'armor' : 'jewelry', def: gearDef(id) })),
  ].filter(x => x.def);
}
export const enchantCap = def => D.enchant?.cap?.[def.tier || 'ok'] ?? 3;
export const enchantCost = id => { const c = D.enchant?.cost || [1]; return c[Math.min(enchantLevel(id), c.length - 1)]; };
export function enchantWhy(id) {
  const def = weaponDef(id) || gearDef(id); if (!def) return 'Not an item you own';
  if (enchantLevel(id) >= enchantCap(def)) return 'At the highest level for its tier';
  const stone = D.enchant?.item || 'buzzstone', n = enchantCost(id);
  if ((S.inv[stone] || 0) < n) return `Needs ${n} buzzstone${n > 1 ? 's' : ''}`;
  return '';
}
export function enchant(id) {
  const why = enchantWhy(id); if (why) return { ok: false, msg: why };
  take(D.enchant?.item || 'buzzstone', enchantCost(id));
  S.enchants[id] = enchantLevel(id) + 1; dirty(); recalcMaxHp();
  const def = weaponDef(id) || gearDef(id); logEvent(`Enchanted the ${def.name} to +${S.enchants[id]}`);
  emit('inv'); autosave(); return { ok: true, msg: `${def.name} is now +${S.enchants[id]}.`, level: S.enchants[id] };
}

// v0.21.2: follower and companion subtitle style (data/subtitles.json). Companions are Lumen and the Salt-Knight.
export const SUBS = () => D.subtitles || { defaults: { follower: 'yellow', companion: 'lightyellow', followerFont: 'default', companionFont: 'default', uiFont: 'default', size: 'normal', time: 'normal', place: 'bottom' }, colors: [], fonts: [], sizes: [], times: [], places: [] };
export const subKind = id => (id === 'lumen' || COMPANION_IDS.includes(id)) ? 'companion' : 'follower';
export const subColor = kind => { const c = SUBS().colors, id = S?.subs?.[kind] || SUBS().defaults[kind]; return (c.find(x => x.id === id) || c.find(x => x.id === SUBS().defaults[kind]) || { hex: '#ffe94d' }).hex; };
export const uiFont = () => subFont('ui');
export const subFont = (kind = 'follower') => { const f = SUBS().fonts, id = S?.subs?.[kind + 'Font'] || 'default'; return f.find(x => x.id === id) || f[0] || { id: 'default', family: 'Inter', scale: 1 }; };
export function setSub(k, v) {
  const B = SUBS(), list = k === 'followerFont' || k === 'companionFont' || k === 'uiFont' ? B.fonts : k === 'follower' || k === 'companion' ? B.colors : k === 'size' ? B.sizes : k === 'time' ? B.times : k === 'place' ? B.places : null;
  if (!list || !list.some(x => x.id === v)) return false;
  (S.subs ||= { ...SUBS().defaults })[k] = v; emit('subs', { k, v }); autosave(); return true;
}
// v0.21.5: how big, how long and where subtitles appear, and a reset for the whole text style
const subOpt = (list, key, dflt) => { const id = S?.subs?.[key] || SUBS().defaults[key] || dflt; return (SUBS()[list] || []).find(x => x.id === id) || { id: dflt, scale: 1 }; };
export const subSize = () => subOpt('sizes', 'size', 'normal').scale || 1;
export const subTime = () => subOpt('times', 'time', 'normal').scale || 1;
export const subPlace = () => subOpt('places', 'place', 'bottom').id;
export function resetSubs() { S.subs = { ...SUBS().defaults }; emit('subs', { reset: true }); autosave(); return S.subs; }
// v0.21.10 intelligent maps: a friend tells you what they know (once), and Ines explains regular versus intelligent maps.
export const mapIntel = () => D.maps?.intelligent || { layers: [], informants: {} };
export function mapTell(id) {
  const inf = mapIntel().informants[id]; if (!inf || !S.prefs.intelligentMaps || S.maps.told[id]) return null;
  S.maps.told[id] = S.time?.day ?? 1; logEvent(`${npcInfo(id)?.name || id} updated your town maps`); autosave(); return inf.line;
}
export function setPref(k, v) { if (k === 'difficulty' || !(k in S.prefs)) return false; S.prefs[k] = !!v; emit('prefs', { k, v: !!v }); autosave(); return true; }

// v0.29.1 Shortcut Cabinet: 'open' (full list), 'min' (small tab) or 'closed' (hidden, reopen in System > Settings)
export const cabinetMode = () => ['open', 'min', 'closed'].includes(S.prefs?.cabinet) ? S.prefs.cabinet : 'open';
export function setCabinet(m) { if (!['open', 'min', 'closed'].includes(m)) return false; S.prefs.cabinet = m; emit('prefs', { k: 'cabinet', v: m }); autosave(); return true; }

// ----- chests (2 per town) and enemy drops -----
export const chestsHere = () => (D.world.chests || []);
const pick = (list, rnd) => { let r = rnd() * list.reduce((a, c) => a + (c.w ?? 1), 0); for (const c of list) { r -= (c.w ?? 1); if (r <= 0) return c; } return list[list.length - 1]; };
const between = (n, rnd) => n[0] + Math.floor(rnd() * (n[1] - n[0] + 1));
// One loot roll, as a plain description: { kind: 'weapon'|'gear'|'item'|'gold', id|n }. Pure, so tests can seed it.
export function rollLoot(table, rnd = Math.random, extra = 0) {
  const e = pick(table, rnd);
  if (e.kind === 'ok' || e.kind === 'epic' || e.kind === 'super') { const l = weaponsOfTier(e.kind); return { kind: 'weapon', tier: e.kind, id: l[Math.floor(rnd() * l.length)].id }; }
  if (e.kind === 'buzzstone') return { kind: 'item', id: 'buzzstone', n: e.n ? between(e.n, rnd) : 1 };
  if (e.kind === 'gold') return { kind: 'gold', n: between(e.n || [5, 15], rnd) };
  if (e.kind === 'gear') { const l = D.gear.gear.filter(g => !g.unique); return { kind: 'gear', id: l[Math.floor(rnd() * l.length)].id }; }
  return { kind: 'gold', n: 5 };
}
// ---------- v0.11 the Gloomwild: poison, the Filter Mask, shrines and food thieves ----------
// ---------- v0.24 The Barren Reach (DRAFT): heat and water ----------
export const inReach = (tx, ty) => { const r = D.world?.places?.find(p => p.id === 'barren_reach')?.rect; return !!r && tx >= r[0] && tx <= r[2] && ty >= r[1] && ty <= r[3]; };
export const heatWard = () => Object.keys(S.inv || {}).some(k => S.inv[k] > 0 && item(k)?.heatWard);   // v0.43.3: bottled spring water or a spring canteen in the bag keeps the desert heat from hurting you
export const waterCap = () => (S.inv.waterskin > 0 ? 160 : 60) + (S.inv.glass_flask > 0 ? 30 : 0) + (S.flags.oasisSteward ? 20 : 0) + (S.inv.spring_canteen > 0 ? 40 : 0);   // v0.24.3: a glass flask holds thirty more
export const isDay = () => S.time.min >= 6 * 60 && S.time.min < 20 * 60;
// v0.24.8 the Dune Riders: timed races from their post. data/races.json holds the routes; the clock itself runs in the world scene.
export const racesList = () => D.races?.races || [];
export const raceDef = id => racesList().find(r => r.id === id);
export const raceOpen = r => !r.needs || !!S.flags[r.needs];
export const raceTier = (r, secs) => r.tiers.findIndex(t => secs <= t.max);   // fastest tier first; -1 means over the limit
export function raceFinish(id, secs) {
  const r = raceDef(id); if (!r || !(secs > 0)) return null;
  const R = (S.races ||= { best: {}, tier: {}, runs: 0 }); R.runs++;
  const t = raceTier(r, secs), prev = R.best[id], record = t >= 0 && (prev == null || secs < prev);
  let gold = 0;
  if (t >= 0) {
    if (record) R.best[id] = Math.round(secs * 10) / 10;
    const best = R.tier[id]; gold = best == null || t < best ? r.tiers[t].gold : (D.races.repeatGold || 0);   // full pay only when you beat your own best tier
    if (best == null || t < best) R.tier[id] = t;
    S.flags['race_' + id] = true; S.flags['raceWin_' + id] = true; S.gold += gold; emit('gold');
    logEvent(`${r.name}: ${secs.toFixed(1)}s, ${r.tiers[t].name}${record ? ', a new best' : ''}`);
  }
  questWaitCheck(); checkDeeds(); emit('race', { id }); autosave();
  return { secs, tier: t >= 0 ? r.tiers[t].name : '', gold, record, over: t < 0 };
}
export function reachDrink() {              // fill up at the oasis; false when already full
  const cap = waterCap(); if (S.reach.water >= cap) return false;
  S.reach.water = cap; logEvent('Filled up at the oasis'); emit('inv'); return true;
}
export function reachTick(secs) {           // one step of desert heat (day only). Water drains, and a dry canteen burns you a little, never to death.
  const R = (S.reach ||= { water: 60 }), cap = waterCap(); if (R.water > cap) R.water = cap;
  if (!isDay()) return null;
  const was = R.water; R.water = Math.max(0, R.water - 0.4 * secs * (desertRide() ? 1 - (horseCfg().desertWaterCut || 0.4) : 1));
  const warded = heatWard(); let hurt = 0; if (R.water <= 0 && S.hp > 1 && !warded) { hurt = 1; S.hp -= 1; }
  return { water: Math.round(R.water), cap, hurt, warded, crossed: [50, 20, 0].find(t => was > t * cap / 100 && R.water <= t * cap / 100) ?? null };
}
export const hasFilter = () => wornIds().some(id => gearDef(id)?.stat?.filter);
const POISON_CAP = 9;
// Poison is a count of ticks left. Each tick costs 1 health but never the last point, and the Antidote buff skips some ticks.
export function addPoison(n) { S.status.poison = Math.min(POISON_CAP, (S.status.poison || 0) + Math.max(1, Math.round(n * (1 - Math.min(0.8, (buffTotal('poisonResist') + buffTotal('sporeWard')) / 100))))); }
export function poisonTick(rnd = Math.random) {
  if (!(S.status.poison > 0)) return 0;
  S.status.poison--;
  if (rnd() < Math.min(0.8, buffTotal('poisonResist') / 100)) return 0;
  const dmg = Math.min(1, S.hp - 1); if (dmg > 0) S.hp -= dmg; return dmg;
}
export const curePoison = () => { const had = S.status.poison > 0; S.status.poison = 0; return had; };
// A black bear that wins takes every bite of food you carry (anything you can eat to heal).
export function loseFood() { let n = 0; for (const id of Object.keys(S.inv)) if (item(id)?.use?.heal) { n += S.inv[id]; delete S.inv[id]; } if (n) { logEvent(`A black bear ate ${n} of your food`); emit('inv'); } return n; }
export const markShrines = () => D.world.markShrines || [];
export function learnShrine(id) {
  const sh = markShrines().find(x => x.id === id); if (!sh) return 'none';
  if (!S.magic.entries.includes(sh.spell)) S.magic.entries.push(sh.spell);
  const r = learnSpell(sh.spell); if (r === 'ok') S.magic.active ||= sh.spell; return r;
}
export function claimLoot(l) {
  if (l.kind === 'weapon') { const r = giveWeapon(l.id); return { ...l, ...r, label: r.dup ? `${weaponDef(l.id).name} again: +${r.gold} gold` : `Found: ${weaponDef(l.id).name}` }; }
  if (l.kind === 'gear') { const r = giveGear(l.id); return { ...l, ...r, label: r.dup ? `${gearDef(l.id).name} again: +${r.gold} gold` : `Found: ${gearDef(l.id).name}` }; }
  if (l.kind === 'item') { give(l.id, l.n); return { ...l, label: `+${l.n} ${item(l.id).name}` }; }
  const gn = l.n * coinMult(); S.gold += gn; emit('gold'); return { ...l, n: gn, label: `+${gn} gold${gn > l.n ? ' (ring)' : ''}` };
}
export function chestLoot(rnd = Math.random) {
  const c = D.chests || { superOneIn: 20, table: [] };
  if (rangedPackOpen() && c.pack && rnd() < c.pack.packChance) { const l = rollPackWeapon(rnd); if (l) return l; }
  if (rnd() < 1 / c.superOneIn) { const l = weaponsOfTier('super'); return { kind: 'weapon', tier: 'super', id: l[Math.floor(rnd() * l.length)].id }; }
  return rollLoot(c.table, rnd);
}
export function openChest(id, rnd = Math.random) {
  if (!D.world.chests?.some(c => c.id === id)) return null;
  if (S.chests[id]) return { already: true };
  const loot = chestLoot(rnd); S.chests[id] = { day: S.time.day, loot: loot.kind === 'weapon' ? loot.id : loot.kind };   // stored so a reload never rerolls
  const res = claimLoot(loot); if (ruinFind(1, 0.3, rnd)) res.label += ' and an unsorted ruin find'; logEvent(`Opened a chest: ${res.label}`); emit('inv'); autosave(); return res;
}
// Buzzstones can be mined where a resource names them as a bonus (the Gloomwilds, once that region exists). Rare.
export function miningBonus(cfg, rnd = Math.random) {
  const here = placeNow();   // v0.25.5: bonus may be one entry or a list; an entry's item may be a list (one is picked)
  for (const b of [].concat(cfg.bonus || [])) {
    if (b.place !== here || !(rnd() < b.chance * (1 + luckBonus()))) continue;
    return Array.isArray(b.item) ? b.item[Math.floor(rnd() * b.item.length)] : b.item;
  }
  return null;
}
export const enemyDef = id => { const e = D.items.enemies[id]; return e?.like ? { ...D.items.enemies[e.like], ...e } : e; };
// One kill. Most kills drop nothing; every ~10th does (a pity counter ends a dry streak). Returns a loot description or null.
export function rollKillDrop(enemyId, rnd = Math.random) {
  const one = rollKillDropOnce(enemyId, rnd), extra = lootRoll();   // v0.25.4.1: Fortunebough gives a 20% chance of one more roll
  return one || (extra && rnd() < extra ? rollKillDropOnce(enemyId, rnd) : null);
}
export const lootRoll = () => (equippedWeapon().lootRoll || 0) + perkVal('regen_drops', 'drops', 0) + perkVal('fortune', 'drops', 0);
function rollKillDropOnce(enemyId, rnd) {
  const d = enemyDef(enemyId)?.drops; if (!d) return null;
  S.dropPity = (S.dropPity || 0) + 1;
  const tech = D.gear?.techDrop || 0;   // v0.12.7: a rare piece of old tech (1%), on top of the usual drop
  if (tech && rnd() < tech * (1 + luckBonus())) { const l = (D.gear.gear || []).filter(g => g.tech); if (l.length) return { kind: 'gear', id: l[Math.floor(rnd() * l.length)].id, tech: true }; }
  if (rangedPackOpen() && D.chests?.pack && rnd() < D.chests.pack.packDropChance * (1 + luckBonus())) { const el = enemyDef(enemyId)?.tier === 'super'; const l = rollPackWeapon(rnd, el ? D.chests.pack.eliteQuality : D.chests.pack.quality); if (l) return l; }   // v0.36
  const p = Math.min(1, (1 / d.every) * (1 + luckBonus()));
  if (!(S.dropPity >= d.every * 2.5 || rnd() < p)) return null;
  S.dropPity = 0;
  return rollLoot(d.table, rnd);
}
export function plotWhy(def) {   // why this plot can't be bought right now, or '' when it can
  if (S.land.plots[def.id]) return 'Already yours';
  if (def.grant) return 'Not for sale. It is a gift or a prize';   // v0.18.6
  if (def.requires?.flag && !S.flags[def.requires.flag]) return def.requires.hint || 'Needs a permit';
  if (def.requires?.standing && standing() < def.requires.standing) return def.requires.hint || `Needs ${def.requires.standing} standing in Aldermark`;
  const need = deal(def.price, 'property') + offsiteFee(def); if (S.gold < need) return `Needs ${need} gold`;
  return '';
}
export function buyPlot(id) {
  const def = plotDef(id); if (!S || !def || plotWhy(def)) return false;
  const cost = deal(def.price, 'property') + offsiteFee(def); S.gold -= cost;
  S.land.plots[id] = { since: S.time.day, bp: null, stage: 0, done: false, damaged: !!def.damaged };
  if (def.prebuilt) { const bp = blueprint(def.prebuilt); S.land.plots[id] = { ...S.land.plots[id], bp: def.prebuilt, stage: bp.stages.length, done: true }; }   // v0.16.3: the Silver Mansion comes built
  for (const f of def.onBuy || []) S.flags[f] = true;   // v0.42.6: a deed can set flags (the Deepstone Manor tells the jeweler and the king)
  logEvent(`Bought ${def.name} for ${cost} gold`);
  if (OR().plots?.includes(id) && !S.order.letter) S.order.pending = true;   // v0.20.0: the Order writes the next morning
  if (blueprint(def.prebuilt)?.castle) castleGift();
  emit('gold'); emit('land'); checkDeeds(); autosave(); return true;
}
export const blueprintsFor = def => (D.land?.blueprints || []).filter(b => !!b.restore === !!def.damaged && b.sizes.includes(def.size) && (!b.frontier || S?.flags.tollandDeeds) && (def.unique ? b.site === def.id : !b.site) && (!b.places || b.places.includes(def.place)));   // v0.22.4: island plots offer only their own unique build   // v0.13.3: speaking with Gideon Tolland unlocks extra blueprints
export function stageNeeds(bp, stage) {
  const disc = Math.min(0.5, guildPerk('buildDiscount') + (bondBuff('orrin') ? 0.05 : 0) + (S.flags.tollandDeeds ? 0.1 : 0));
  return Object.fromEntries(Object.entries(bp.stages[stage].needs).map(([k, n]) => [k, Math.max(1, Math.ceil(n * (1 - disc)))]));
}
export function buildWhy(id) {
  const p = S.land.plots[id], def = plotDef(id); if (!p || !def) return 'Not your plot';
  if (p.done) return 'Finished';
  const bp = blueprint(p.bp); if (!bp) return 'Choose a blueprint first';
  for (const [k, n] of Object.entries(stageNeeds(bp, p.stage))) if ((S.inv[k] || 0) < n) return `Needs ${n} ${item(k)?.name || k}`;
  if (S.gold < offsiteFee(def)) return `Needs ${offsiteFee(def)} gold for the offsite builders`;
  return '';
}
export function chooseBlueprint(id, bpId) {
  const p = S.land.plots[id], def = plotDef(id), bp = blueprint(bpId);
  if (!p || !def || !bp || p.bp || p.done || !blueprintsFor(def).some(b => b.id === bpId)) return false;
  p.bp = bpId; emit('land'); autosave(); return true;
}
export function buildStage(id) {
  if (!S || buildWhy(id)) return false;
  const p = S.land.plots[id], def = plotDef(id), bp = blueprint(p.bp), st = bp.stages[p.stage];
  for (const [k, n] of Object.entries(stageNeeds(bp, p.stage))) take(k, n);
  if (offsiteFee(def)) { S.gold -= offsiteFee(def); emit('gold'); }
  addXp('construction', st.xp);
  advance(st.minutes || 60);
  p.stage++;
  if (p.stage >= bp.stages.length) { p.done = true; p.damaged = false; logEvent(`${bp.restore ? 'Restored' : 'Built'}: ${bp.name} on ${def.name}`); if (bp.castle) castleGift(); }
  emit('land'); checkDeeds(); autosave(); return true;
}

// ---- v0.26.3: Yuhold housing II. Furnishing sets, neighbors who move in, and the block party (data/housing2.json) ----
export const H2 = () => D.housing2 || { neighbors: [], sets: [], party: {} };
export const furnishSet = id => H2().sets.find(s => s.id === id);
export const furnishedSets = plotId => S.land.plots[plotId]?.furnish || [];
export const plotComfort = plotId => furnishedSets(plotId).reduce((n, id) => n + (furnishSet(id)?.comfort || 0), 0);
export const yhHomes = () => (D.land?.plots || []).filter(p => p.place === H2().place && S.land.plots[p.id]?.done);
export const furnishHomes = () => (D.land?.plots || []).filter(p => p.furnish && S.land.plots[p.id]?.done);   // v0.46.28: a plot with `furnish` (the Rune House) takes furniture and its morning gifts, but is not a Yuhold home
export const furnishSetsFor = plotId => { const d = plotDef(plotId); return H2().sets.filter(s => s.plots ? s.plots.includes(plotId) : d?.place === H2().place); };
export const yhComfort = () => yhHomes().reduce((n, p) => n + plotComfort(p.id), 0);
export const yhNeighbors = () => H2().neighbors.filter(n => S.flags[n.flag]);
export function furnishWhy(plotId, setId) {
  const p = S.land.plots[plotId], def = plotDef(plotId), set = furnishSet(setId);
  if (!p?.done || !def || !set) return 'Finish the home first';
  if (!(set.plots ? set.plots.includes(plotId) : def.place === H2().place)) return 'This set is made for other homes';
  if (furnishedSets(plotId).includes(setId)) return 'Already in the home';
  if (S.gold < deal(set.price, 'property') + offsiteFee(def)) return `Needs ${deal(set.price, 'property') + offsiteFee(def)} gold`;
  for (const [k, n] of Object.entries(set.needs || {})) if ((S.inv[k] || 0) < n) return `Needs ${n} ${item(k)?.name || k}`;
  return '';
}
export function furnishBuy(plotId, setId) {
  if (!S || furnishWhy(plotId, setId)) return false;
  const set = furnishSet(setId); S.gold -= deal(set.price, 'property') + offsiteFee(plotDef(plotId));
  for (const [k, n] of Object.entries(set.needs || {})) take(k, n);
  (S.land.plots[plotId].furnish ||= []).push(setId);
  logEvent(`Furnished ${plotDef(plotId).name}: ${set.name}`); emit('gold'); emit('land'); checkDeeds(); autosave(); return true;
}
export function partyWhy() {
  const P = H2().party, Y = S.yuhold || {};
  if (placeNow() !== H2().place) return 'Be in Yuhold to host it';
  if (yhNeighbors().length < P.minNeighbors) return `Needs ${P.minNeighbors} neighbors. They move in as you finish homes in Yuhold`;
  if (yhComfort() < P.minComfort) return `Needs ${P.minComfort} comfort. Furnish your homes (now ${yhComfort()})`;
  if (S.time.day - (Y.lastParty ?? -99) < P.cooldownDays) return `The street is still tired. Try again in ${P.cooldownDays - (S.time.day - Y.lastParty)} day(s)`;
  if (S.gold < P.cost.gold) return `Needs ${P.cost.gold} gold`;
  for (const [k, n] of Object.entries(P.cost)) if (k !== 'gold' && (S.inv[k] || 0) < n) return `Needs ${n} ${item(k)?.name || k}`;
  return '';
}
export function hostParty() {
  if (!S || partyWhy()) return null;
  const P = H2().party, n = yhNeighbors().length, c = yhComfort();
  S.gold -= P.cost.gold; for (const [k, v] of Object.entries(P.cost)) if (k !== 'gold') take(k, v);
  const back = n * P.goldPerNeighbor + c * P.goldPerComfort; S.gold += back; S.stats.earned += back;
  addStanding(P.standing); const Y = (S.yuhold ||= { parties: 0, lastParty: -99 }); Y.parties++; Y.lastParty = S.time.day;
  advance(120); logEvent(`Block party in Yuhold: ${n} neighbors came, the street gave ${back} gold toward the cost`);
  emit('gold'); checkDeeds(); autosave(); return { neighbors: n, comfort: c, back, lines: P.lines };
}
function yuholdDawn() {   // neighbors move in as homes finish, leave a gift every 3rd day; furnished homes stock their shelves
  const H = H2(), homes = yhHomes().length;
  H.neighbors.forEach((n, i) => {
    if (!S.flags[n.flag] && homes >= n.homes) { S.flags[n.flag] = true; logEvent(`${D.npcs.npcs.find(x => x.id === n.id)?.name || n.id} moved in near your home in Yuhold`); }
    if (S.flags[n.flag] && (S.time.day + i) % 3 === 0) for (const [k, v] of Object.entries(n.gift || {})) give(k, v);
  });
  const got = {};
  for (const p of [...yhHomes(), ...furnishHomes()]) for (const id of furnishedSets(p.id)) for (const [k, v] of Object.entries(furnishSet(id)?.gives || {})) got[k] = (got[k] || 0) + v;
  for (const [k, v] of Object.entries(got)) give(k, v);
  if (Object.keys(got).length) logEvent('Your furnished homes stocked: ' + Object.entries(got).map(([k, v]) => `${v} ${item(k)?.name || k}`).join(', '));
}

// ---- v0.26.5: buy and build in one go, finish a build with gold, and upgrades (Construction levels unlock add-ons, never block a build) ----
const gold1 = needs => Math.max(10, Math.ceil(Object.entries(needs).reduce((n, [k, v]) => n + (item(k)?.value || 4) * v, 0) * 1.25));
export function autoCost(id, bpId) {   // gold to finish every remaining stage of a plot (bpId: a blueprint not yet chosen)
  const p = S.land.plots[id], bp = blueprint(bpId || p?.bp); if (!bp) return 0;
  let g = 0; for (let i = bpId ? 0 : p.stage; i < bp.stages.length; i++) g += gold1(stageNeeds(bp, i)); return g;
}
export function autoWhy(id, noFee) {
  const p = S.land.plots[id], def = plotDef(id); if (!p || !def) return 'Not your plot';
  if (p.done) return 'Finished'; if (!blueprint(p.bp)) return 'Choose a blueprint first';
  const g = autoCost(id) + (noFee ? 0 : offsiteFee(def)); return S.gold < g ? `Needs ${g} gold` : '';
}
export function autoBuild(id, noFee) {
  if (!S || autoWhy(id, noFee)) return false;
  const p = S.land.plots[id], def = plotDef(id), bp = blueprint(p.bp); S.gold -= autoCost(id) + (noFee ? 0 : offsiteFee(def));
  for (let i = p.stage; i < bp.stages.length; i++) { addXp('construction', bp.stages[i].xp); advance(Math.max(30, Math.round((bp.stages[i].minutes || 60) / 2))); }
  p.stage = bp.stages.length; p.done = true; p.damaged = false; if (bp.castle) castleGift();
  logEvent(`${bp.restore ? 'Restored' : 'Built'} with hired builders: ${bp.name} on ${def.name}`); emit('gold'); emit('land'); checkDeeds(); autosave(); return true;
}
export function buyAndBuildWhy(plotId, bpId) {
  const def = plotDef(plotId), bp = blueprint(bpId); if (!def || !bp || !blueprintsFor(def).some(b => b.id === bpId)) return 'That blueprint does not fit';
  const w = plotWhy(def); if (w && !w.startsWith('Needs') ) return w;
  const total = deal(def.price, 'property') + autoCost(plotId, bpId) + offsiteFee(def); return S.gold < total ? `Needs ${total} gold` : '';
}
export function buyAndBuild(plotId, bpId) {
  if (!S || buyAndBuildWhy(plotId, bpId)) return false;
  if (!buyPlot(plotId)) return false; if (!chooseBlueprint(plotId, bpId)) return false; return autoBuild(plotId, true);
}
export const upgradeDef = id => byId(D.land?.upgrades || NONE, id);
export const upgradeFits = (plotId, u) => { const bp = blueprint(S.land.plots[plotId]?.bp); return (!u.castle || !!bp?.castle) && (!u.bps || u.bps.includes(bp?.id)); };   // v0.27: some upgrades are for castles or farms only
export const plotUpgrades = id => S.land.plots[id]?.up || [];
export function upgradeWhy(plotId, upId) {
  const p = S.land.plots[plotId], u = upgradeDef(upId); if (!p?.done || !u) return 'Finish the building first';
  if (plotUpgrades(plotId).includes(upId)) return 'Already added';
  if (!upgradeFits(plotId, u)) return u.castle ? 'Only a castle has room for this' : 'Only a farm has room for this';
  if (skillLevel('construction') < u.level) return `Needs Construction level ${u.level}`;
  const cost = u.price + offsiteFee(plotDef(plotId)); if (S.gold < cost) return `Needs ${cost} gold`;
  for (const [k, n] of Object.entries(u.needs || {})) if ((S.inv[k] || 0) < n) return `Needs ${n} ${item(k)?.name || k}`;
  return '';
}
export function upgradeBuy(plotId, upId) {
  if (!S || upgradeWhy(plotId, upId)) return false;
  const u = upgradeDef(upId); S.gold -= u.price + offsiteFee(plotDef(plotId)); for (const [k, n] of Object.entries(u.needs || {})) take(k, n);
  (S.land.plots[plotId].up ||= []).push(upId); addXp('construction', 25 * u.level); advance(60);
  logEvent(`Added ${u.name} to ${plotDef(plotId).name}`); emit('gold'); emit('land'); autosave(); return true;
}
function upgradeDawn() {
  const got = {}; let g = 0;
  for (const [id, p] of Object.entries(S.land.plots)) if (p.done) for (const uid of p.up || []) { const u = upgradeDef(uid); if (!u) continue;
    for (const [k, n] of Object.entries(u.gives || {})) got[k] = (got[k] || 0) + n; g += u.income || 0; if (u.guard && p.damaged) p.damaged = false; }
  for (const [k, n] of Object.entries(got)) give(k, n);
  if (g) { S.gold += g; S.stats.earned += g; emit('gold'); }
  if (g || Object.keys(got).length) logEvent('Your upgrades paid out: ' + [g ? `${g} gold` : '', ...Object.entries(got).map(([k, n]) => `${n} ${item(k)?.name || k}`)].filter(Boolean).join(', '));
}
// ---- v0.16.4: Cass's hunting lodge, and what a lodge puts on the table ----
export const CA = () => D.tidelove?.cass || {};
export const lodgeOwned = () => !!S.land.plots[CA().plot]?.done;
export const cassState = () => S.tidelove?.cass || 0;   // 0 not asked, 1 asked, 2 lodge gift given
export function cassAsk(pick) {                         // yes: he is hopeful, where: he explains, later: he waits
  const t = (S.tidelove ||= { promised: false, gifts: [], cass: 0 }); if (pick === 'yes' && !t.cass) { t.cass = 1; logEvent('Promised Cass Tidelove a hunting lodge'); autosave(); } return t.cass;
}
export function cassClaim() {                           // the lodge is yours by any route: his thanks
  if (cassState() >= 2 || !lodgeOwned()) return null; const c = CA();
  S.tidelove.cass = 2; S.gold += c.gold || 0; S.stats.earned += c.gold || 0;
  const w = c.weapon ? giveWeapon(c.weapon, 'quest') : null;
  logEvent(`Cass's thanks for the lodge: ${c.gold || 0} gold${w?.w ? ' and the ' + w.w.name : ''}`); emit('gold'); autosave(); return { ...c, weaponName: w?.w?.name || '' };
}
function lodgeGives() {
  const got = {};
  for (const p of Object.values(S.land.plots)) if (p.done) for (const [k, n] of Object.entries(blueprint(p.bp)?.gives || {})) got[k] = (got[k] || 0) + n;
  const ids = Object.keys(got); if (!ids.length) return;
  for (const k of ids) give(k, got[k]);
  logEvent('Your lodge table is stocked: ' + ids.map(k => `${got[k]} ${D.items?.items?.find(i => i.id === k)?.name || k}`).join(', '));
}
function stallIncome() {
  let g = 0;
  for (const [id, p] of Object.entries(S.land.plots)) if (p.done) { const inc = blueprint(p.bp)?.income || 0; g += inc; if (inc) book({ id: 'stall:' + id, kind: 'stall', name: `${blueprint(p.bp).name} (${plotDef(id)?.name || id})`, revenue: inc, cost: 0, restock: 0, cut: 0, profit: inc }); }
  if (g > 0) { S.gold += g; S.stats.earned += g; emit('gold'); logEvent(`Your stalls earned ${g} gold overnight`); }
}

// ---------- v0.21.6: guild ranks and the guild board (data/guilds.json: ranks, boards, per-guild board) ----------
// A member hands in goods from the board once per job per day. Each job counts toward a rank, which pays a little more gold.
// Lyceria guilds also win a point of standing with the royals every few jobs.
export const guildJobs = id => S?.guilds?.[id]?.jobs || 0;
export const guildRanks = () => D.guilds?.ranks || [];
export const guildRank = id => { const j = guildJobs(id), r = guildRanks(); return [...r].reverse().find(x => j >= x.jobs) || r[0] || { id: 'member', name: 'Member', jobs: 0 }; };
export const guildNextRank = id => guildRanks().find(x => x.jobs > guildJobs(id)) || null;
export const guildBoard = id => { const g = guildDef(id); return g?.board || D.guilds?.boards?.[g?.kind] || D.guilds?.boards?.any || []; };
export const guildPay = (id, job) => Math.round(job.gold * (1 + (D.guilds?.rankPay ?? 0.1) * Math.max(0, guildRanks().findIndex(r => r.id === guildRank(id).id))));
export function guildJobWhy(id, jobId) {
  const job = guildBoard(id).find(j => j.id === jobId); if (!job) return 'No such job';
  if (!S.guilds[id]) return 'Members only';
  if ((S.guilds[id].last || {})[jobId] === S.time.day) return 'Done today. Come back tomorrow';
  for (const [k, n] of Object.entries(job.ask)) if ((S.inv[k] || 0) < n) return `Needs ${n} ${item(k)?.name || k} (you have ${S.inv[k] || 0})`;
  return '';
}
export function doGuildJob(id, jobId) {
  const why = guildJobWhy(id, jobId); if (why) return { ok: false, msg: why };
  const job = guildBoard(id).find(j => j.id === jobId), st = S.guilds[id], g = guildDef(id), before = guildRank(id).id;
  for (const [k, n] of Object.entries(job.ask)) take(k, n);
  const gold = guildPay(id, job); S.gold += gold; S.stats.earned += gold; emit('gold');
  st.jobs = (st.jobs || 0) + 1; (st.last ||= {})[jobId] = S.time.day;
  let court = 0; if (g?.base === 'Lyceria' && st.jobs % (D.guilds?.courtEvery || 3) === 0) { S.lyceria ||= { standing: 0 }; S.lyceria.standing = Math.min(100, (S.lyceria.standing || 0) + 1); court = 1; }
  const rank = guildRank(id), up = rank.id !== before;
  logEvent(`${g?.name || 'Guild'} job: ${job.title} (${gold} gold)${up ? '; promoted to ' + rank.name : ''}`);
  emit('guild-job', { id, job, gold, rank, up, court }); emit('inv'); autosave();
  return { ok: true, gold, rank, up, court, msg: `${job.title}: ${gold} gold${up ? `. You are now a ${rank.name}.` : ''}${court ? ' The royals noticed.' : ''}` };
}
export function guildWhy(id) {
  const g = guildDef(id); if (!g) return 'Unknown guild';
  if (S.guilds[id]) return 'Member';
  if (g.locked) return g.locked;   // v0.24.7: the Kingdom 4 guilds wait for Yuhold
  const j = g.join || {};
  if (j.flag && !S.flags[j.flag]) return j.hint || 'Needs an introduction';
  for (const [sk, lv] of Object.entries(j.skills || {})) if (skillLevel(sk) < lv) return `Needs ${D.skills.skills.find(x => x.id === sk)?.name || sk} level ${lv}`;
  for (const pl of j.discovered || []) if (!S.discovered.includes(pl)) return j.hint || 'Explore more of the map first';
  if (S.gold < (j.gold || 0)) return `Needs ${j.gold} gold`;
  return '';
}
export function joinGuild(id) {
  const g = guildDef(id); if (!S || !g || guildWhy(id)) return false;
  S.gold -= g.join?.gold || 0;
  S.guilds[id] = { joined: S.time.day, jobs: 0, last: {} };
  logEvent(`Joined ${g.name}`);
  for (const f of FD().followers) if (f.guild === id) meet(f.id);   // v0.14.6: joining a guild introduces its follower
  const gained = recalcMaxHp(); S.hp = Math.min(S.maxHp, S.hp + Math.max(0, gained));   // +10 health for every guild
  if (g.weaponId) giveWeapon(g.weaponId, 'join');
  if (g.crest) grantCrest(g.crest);
  emit('gold'); emit('guild', g); checkDeeds(); autosave(); return true;
}
// The Armory: a member who never received the guild weapon (joined before v0.8, or lost the gold) can take it here, once.
export function armoryWhy(id) {
  const g = guildDef(id); if (!g?.weaponId) return 'This guild keeps no weapon';
  if (!S.guilds[id]) return 'Members only';
  if (S.weapons.includes(g.weaponId)) return 'You already carry it';
  return '';
}
export function takeGuildWeapon(id) {
  if (armoryWhy(id)) return { ok: false };
  const g = guildDef(id); return giveWeapon(g.weaponId, 'join');
}

// ---------- inns, baths, dorms and cots (Rest & Land Update) ----------
// Rooms are data: a shop config can carry rooms[] with kind rest, night or bath.
export const roomsOf = shopId => D.biz.shops[shopId]?.rooms || [];
export function roomFee(room) { return room.free || (room.freeFor && S.guilds[room.freeFor]) || (room.freeWith && S.ventures?.[room.freeWith]) ? 0 : room.fee; }   // v0.39.1: a manor's own owner sleeps free
export const isTrollTime = () => { const h = S.time.min / 60; return h >= 18 || h < 6; };
export const isEvening = () => { const h = S.time.min / 60; return h >= 18 || h < 5; };
export function roomWhy(room) {
  if (room.kind === 'night' && room.after && !isEvening()) return `Open after ${room.after - 12} pm`;
  if (S.gold < roomFee(room)) return `Needs ${roomFee(room)} gold`;
  return '';
}
// Pays for a room. The scene does the sleeping (fade, time passing, healing) using the returned kind.
export function lodge(shopId, roomId) {
  const room = roomsOf(shopId).find(r => r.id === roomId);
  if (!S || !room || roomWhy(room)) return { ok: false };
  const fee = roomFee(room); S.gold -= fee; if (room.kind === 'night') { S.slept ||= {}; S.slept[shopId] = S.time.day; }
  if (room.kind === 'bath' || room.manaFull) S.mana = D.magic?.mana?.max ?? 100;   // v0.39.1: manor beds restore mana too
  logEvent(`${room.name}${fee ? ` (${fee} gold)` : ' (free)'}`);
  emit('gold');
  return { ok: true, full: room.kind === 'night', fee, room };
}

// ---------- plot signposts ----------
export function plotSign(def) {
  const own = S.land.plots[def.id], bp = own?.bp && blueprint(own.bp);
  const where = D.world.places.find(p => p.id === def.place)?.name || '';
  const lines = [`${def.name} · ${where}`];
  if (own?.done) lines.push(`${bp.name} stands here. It is yours.`);
  else if (own) lines.push(bp ? `Yours. Building ${bp.name}: stage ${own.stage + 1} of ${bp.stages.length}.` : `Yours. ${own.damaged ? 'Damaged: choose a restoration' : 'Empty: choose a blueprint'} in Construction (C).`);
  else {
    lines.push(`For sale: ${def.size} plot, ${def.price} gold. Seller: ${def.seller}.${def.damaged ? ' Damaged, restore only.' : ''}`);
    lines.push(def.blurb);
    if (def.requires?.flag && !S.flags[def.requires.flag]) lines.push(def.requires.hint || 'Needs a permit.');
    else if (def.requires?.standing && standing() < def.requires.standing) lines.push(def.requires.hint || `Needs ${def.requires.standing} standing in Aldermark.`);
    else lines.push('Open Construction (C) to buy it.');
  }
  return lines;
}

// ---------- brewery ----------
export function produce(minutes) {
  if (!S.owns.brewery) return;
  const b = S.biz.brewery, cfg = D.biz.brewery;
  const vats = b.upgrades.includes('vats') ? 2 : 1;
  const need = cfg.input.grain;
  if (b.grain < need || b.ale >= cfg.capacity) { b.progress = 0; return; }
  b.progress += minutes * vats;
  while (b.progress >= cfg.minutesPerBatch && b.grain >= need && b.ale < cfg.capacity) {
    b.progress -= cfg.minutesPerBatch;
    b.grain -= need; b.ale += cfg.output.ale; b.used = (b.used || 0) + need * item('grain').value;
    addXp('brewing', cfg.ownerXp);
    emit('brewed');
  }
}
// A manager runs the brewery each dawn: sells the cellar at market price, restocks
// grain for the day, and keeps a cut of the profit. Staff raise the sale price.
function runManager(b) {
  const cfg = D.biz.brewery, m = cfg.manager, st = cfg.staff;
  const staff = Math.min(b.staff || 0, st.max);
  const made = b.ale, unit = item('ale').value * (1 + st.bonusPct / 100 * staff);
  const revenue = Math.round(made * unit);
  b.ale = 0;
  if (made) S.stats.sold.ale = (S.stats.sold.ale || 0) + made;
  const vats = b.upgrades.includes('vats') ? 2 : 1, price = item('grain').value;
  const want = cfg.input.grain * m.batchesPerDay * vats;
  const buy = Math.min(Math.max(0, want - b.grain), Math.floor((S.gold + revenue) / price));
  const cost = buy * price; b.grain += buy;
  const used = b.used || 0; b.used = 0;   // v0.20.1: profit counts the grain used up, not the grain bought for tomorrow
  const profit = revenue - used, cut = profit > 0 ? Math.round(profit * m.cutPct / 100) : 0, keep = profit - cut;
  S.gold += revenue - cost - cut; S.stats.earned += Math.max(0, revenue - cut);
  if (!made && !buy && !used) return;
  b.ledger = { day: S.time.day, made, revenue, cost: used, restock: cost, cut, keep };
  book({ id: 'brewery', kind: 'business', name: 'The Brewery', made, item: 'Ale', revenue, cost: used, restock: cost, cut, profit: keep });
  emit('manager', b.ledger); emit('gold'); checkDeeds();
}
// ---- v0.11: back a friend's business and get paid every dawn (data/businesses.json investments) ----
// ---- v0.11.4: the river toll on the sea road to the gateway, and the Rot Mother's one guaranteed drop ----
export const tollAt = (tx, ty) => (D.world.tolls || []).find(t => tx >= t.rect[0] && tx <= t.rect[2] && ty >= t.rect[1] && ty <= t.rect[3]);
export function payToll(t) {
  if (nowMin() < S.gate.tollUntil) return { ok: true, paid: false, msg: '' };
  if (S.gold < t.gold) return { ok: false, paid: false, msg: `${t.name}: ${t.gold} gold, good for ${Math.round(t.minutes / 60)} hours. You have ${S.gold}.` };
  S.gold -= t.gold; S.gate.tollUntil = nowMin() + t.minutes; logEvent(`Paid ${t.gold} gold at ${t.name}`); emit('gold');
  return { ok: true, paid: true, msg: `${t.name}: ${t.gold} gold paid, good for ${Math.round(t.minutes / 60)} hours.` };
}
export function motherFalls() { S.gate.motherDown++; const first = !S.gate.motherDrop; S.gate.motherDrop = true; logEvent('The Rot Mother has fallen'); return first; }
export function campHint(tx, ty) {      // Ines points to the nearest camp, hut or town when you are in the jungle
  const spots = D.world.places.filter(p => /camp|yard|gateway/.test(p.id)).map(p => ({ p, x: (p.rect[0] + p.rect[2]) / 2, y: (p.rect[1] + p.rect[3]) / 2 })).sort((a, b) => Math.hypot(a.x - tx, a.y - ty) - Math.hypot(b.x - tx, b.y - ty));
  const c = spots[0]; if (!c) return ''; const dx = c.x - tx, dy = c.y - ty;
  return `The nearest safe place is ${c.p.name}, ${Math.round(Math.hypot(dx, dy))} tiles ${Math.abs(dy) > Math.abs(dx) ? (dy < 0 ? 'north' : 'south') : (dx < 0 ? 'west' : 'east')}. Camps and huts clear poison.`;
}
// ---- v0.11.2: the Bestiary remembers what you have seen and beaten ----
export function noteMob(id, field) { const b = (S.bestiary ||= {}); const r = (b[id] ||= { seen: false, kills: 0 }); if (field === 'kills') { r.kills++; r.seen = true; } else r.seen = true; }
export const enemyTierLabel = t => D.items.enemyTiers?.[t] || 'Common';
export function mobTraits(e) {
  const t = []; if (e.poison) t.push('poisons'); if (e.lunge) t.push('lunges'); if (e.erratic) t.push('darts about'); if (e.pilfer) t.push('steals gold'); if (e.drain) t.push('drains mana'); if (e.thunder) t.push('crackles with thunder');
  if (e.howl) t.push('howls'); if (e.web) t.push('webs you'); if (e.cause === 'bear') t.push('takes your food'); if (e.stomp) t.push('stomps'); if (e.ambush) t.push('ambushes and roots'); if (e.pack) t.push('hunts in packs');
  if (e.spit) t.push('spits globs'); if (e.regen) t.push('regenerates'); if (e.neutral) t.push('peaceful until hit'); if (e.hours) t.push('out at set hours'); if (Object.hasOwn(TACTICAL_PROFILES,e.tactics)) t.push('With Enemy Intelligence: ' + TACTICAL_PROFILES[e.tactics]); return t;
}
// ---------- v0.13.1: ventures (data/ventures.json): bakery, pastry shop, cider mill, winery, cheese, produce, meats, seafood, general store ----------
// v0.16.3: a business can have choices (the Silver Shop sells what you pick); the chosen recipe is merged in so the rest of the code sees plain needs and makes
const choiceCache = new WeakMap();
const withChoice = v => { if (!v.choices) return v; const c = v.choices.find(x => x.id === S?.ventures?.[v.id]?.choice) || v.choices[0]; let m = choiceCache.get(v); if (!m) choiceCache.set(v, m = {}); return m[c.id] ||= { ...v, needs: c.needs, makes: c.makes, choice: c.id }; };
export const ventureDefs = () => (D.ventures?.ventures || []).map(withChoice);
export const ventureDef = id => ventureDefs().find(v => v.id === id);
export function setVentureChoice(id, choice) {
  const v = (D.ventures?.ventures || []).find(x => x.id === id), b = S.ventures[id]; if (!v?.choices || !b || !v.choices.some(c => c.id === choice)) return { ok: false, msg: 'No such choice.' };
  if (b.choice === choice) return { ok: true, msg: '' };
  b.choice = choice; b.stock = {}; emit('ventures'); autosave(); return { ok: true, msg: `Now making: ${v.choices.find(c => c.id === choice).label}.` };
}
export const ventureOwned = id => !!S.ventures[id];
export const ownedVentures = () => ventureDefs().filter(v => S.ventures[v.id]);
export const venturesAt = shopId => ventureDefs().filter(v => v.deed.shop === shopId);
const ventureSpeed = v => S.ventures[v.id].upgrades.includes('oven') ? 2 : 1;
export const commerceBonus = () => 1 + 0.03 * (skillLevel('commerce') - 1);
// v0.39.4: The Last Harvest takes ten percent off an estate; the retired owner's blessing (twelve teas) adds five percent to its sales
export const ventureCost = v => Math.round(v.deed.cost * (S?.flags?.['lastHarvest_' + v.id] ? 0.9 : 1));
export function ventureWhy(v) {
  if (S.ventures[v.id]) return 'Owned';
  if (v.deed.requires && !S.ventures[v.deed.requires]) return `Needs the ${ventureDef(v.deed.requires).name} first`;
  if (v.deed.plot && !S.land.plots[v.deed.plot]) return `Needs ${plotDef(v.deed.plot)?.name || 'the property'} first`;
  if (S.gold < ventureCost(v)) return `Needs ${ventureCost(v)} gold`;
  return '';
}
export function buyVenture(id) {
  const v = ventureDef(id); if (!v) return { ok: false, msg: 'Unknown business.' };
  const why = ventureWhy(v); if (why) return { ok: false, msg: why + '.' };
  S.gold -= ventureCost(v); emit('gold');
  S.ventures[id] = { stock: {}, out: 0, progress: 0, upgrades: [], manager: false, staff: 0, ledger: null, used: 0 };
  logEvent(`Bought ${v.name} for ${ventureCost(v)} gold`); emit('ventures'); autosave();
  return { ok: true, msg: `${v.name} is yours.` };
}
export function ventureStock(id) {       // put every input you carry into the business
  const v = ventureDef(id), b = S.ventures[id]; if (!b) return 0; let n = 0;
  for (const k of Object.keys(v.needs)) { const have = S.inv[k] || 0; if (have > 0) { take(k, have); b.stock[k] = (b.stock[k] || 0) + have; n += have; } }
  emit('ventures'); return n;
}
export function ventureTake(id) {
  const v = ventureDef(id), b = S.ventures[id]; if (!b || !b.out) return 0;
  const [k] = Object.keys(v.makes), n = b.out; give(k, n); b.out = 0; emit('ventures'); return n;
}
export function ventureHand(id) {        // make one batch yourself from what you carry
  const v = ventureDef(id), b = S.ventures[id]; if (!b) return { ok: false, msg: 'You do not own this.' };
  if (!Object.keys(v.needs).length) return { ok: false, msg: 'The fields grow on their own. Hire a manager or take the harvest from the storeroom.' };   // v0.39.5: a farm cannot be hand-made from nothing
  for (const [k, n] of Object.entries(v.needs)) if ((S.inv[k] || 0) < n) return { ok: false, msg: `You need ${n} ${item(k).name}.` };
  for (const [k, n] of Object.entries(v.needs)) take(k, n);
  for (const [k, n] of Object.entries(v.makes)) give(k, n);
  addXp(v.skill, v.handXp); return { ok: true, msg: 'Made by hand: ' + Object.entries(v.makes).map(([k, n]) => `${n} ${item(k).name}`).join(', ') };
}
export function ventureUpgrade(id, up) {
  const v = ventureDef(id), b = S.ventures[id], u = v?.upgrades.find(x => x.id === up); if (!b || !u || b.upgrades.includes(up) || !spend(u.cost)) return false;
  b.upgrades.push(up); logEvent(`Bought: ${u.name}`); emit('ventures'); autosave(); return true;
}
export function ventureHire(id, what) {
  const v = ventureDef(id), b = S.ventures[id]; if (!b) return false;
  if (what === 'manager') { if (b.manager || !spend(v.manager.cost)) return false; b.manager = true; }
  else if (what === 'staff') { if (!b.manager || b.staff >= v.staff.max || !spend(v.staff.cost)) return false; b.staff++; }
  else return false;
  logEvent(`Hired ${what === 'manager' ? 'a manager' : 'staff'} at ${v.name}`); emit('ventures'); autosave(); return true;
}
// ---- v0.13.2: servants and stewards (data/staff.json) ----
export const crewOf = ventureId => S.crew.filter(c => c.assigned === ventureId);
export const stewardOf = ventureId => S.crew.find(c => c.assigned === ventureId && c.kind === 'steward');
export const handsAt = ventureId => crewOf(ventureId).filter(c => c.kind === 'servant').length;
export const crewWage = c => Math.ceil(D.staff.kinds[c.kind].wage * (c.bound ? (D.order?.boundWage ?? 1) : 1));   // v0.20.0: bound hands are cheaper to keep
export const crewWages = () => S.crew.reduce((a, c) => a + crewWage(c), 0);
export function crewCandidates(shopId) {   // three people looking for work at an inn, a fresh set every day
  const cfg = D.staff; if (!cfg || !cfg.shops.includes(shopId)) return [];
  let h = 0; for (const ch of shopId) h = (h * 31 + ch.charCodeAt(0)) % 997;
  const out = [];
  for (let i = 0; i < cfg.poolSize; i++) {
    const cid = `${shopId}:${S.time.day}:${i}`; if (S.crew.some(c => c.cid === cid)) continue;
    out.push({ cid, name: cfg.names[(h + S.time.day * 7 + i * 5) % cfg.names.length], kind: i === cfg.poolSize - 1 ? 'steward' : 'servant' });
  }
  return out;
}
export function hireCrew(shopId, cid) {
  const c = crewCandidates(shopId).find(x => x.cid === cid); if (!c) return { ok: false, msg: 'They have found other work.' };
  if (S.crew.length >= D.staff.max) return { ok: false, msg: `You can keep ${D.staff.max} people on the payroll.` };
  const k = D.staff.kinds[c.kind]; if (!spend(k.hire)) return { ok: false, msg: `Needs ${k.hire} gold.` };
  S.crew.push({ id: 'c' + (S.stats.crewHired = (S.stats.crewHired || 0) + 1), cid: c.cid, name: c.name, kind: c.kind, assigned: null, day: S.time.day });
  logEvent(`Hired ${c.name} (${k.label})`); emit('crew'); autosave(); return { ok: true, msg: `${c.name} joins you as a ${k.label.toLowerCase()}.` };
}
export function assignCrew(id, ventureId) {
  const c = S.crew.find(x => x.id === id); if (!c) return { ok: false, msg: 'Unknown.' };
  if (!ventureId) { c.assigned = null; emit('crew'); return { ok: true, msg: `${c.name} is free.` }; }
  const v = ventureDef(ventureId); if (!v || !S.ventures[ventureId]) return { ok: false, msg: 'You do not own that business.' };
  if (c.kind === 'steward' && stewardOf(ventureId) && stewardOf(ventureId).id !== id) return { ok: false, msg: `${v.name} already has a steward.` };
  if (c.kind === 'servant' && c.assigned !== ventureId && S.ventures[ventureId].staff + handsAt(ventureId) >= v.staff.max) return { ok: false, msg: `${v.name} has all the hands it can use.` };
  c.assigned = ventureId; emit('crew'); autosave(); return { ok: true, msg: `${c.name} works at ${v.name}.` };
}
export function dismissCrew(id) { const i = S.crew.findIndex(x => x.id === id); if (i < 0) return false; leaveParty(S.crew[i].npc); logEvent(`${S.crew[i].name} left your service`); S.crew.splice(i, 1); emit('crew'); autosave(); return true; }
function payCrew() {   // wages at dawn; anyone you cannot pay quits
  if (!S.crew.length) return;
  const quit = [];
  let paid = 0;
  for (const c of [...S.crew]) { const w = crewWage(c); if (S.gold >= w) { S.gold -= w; paid += w; } else { quit.push(c.name); dismissCrew(c.id); } }
  emit('gold'); if (quit.length) emit('crewquit', { names: quit });
  if (paid) book({ id: 'wages', kind: 'wages', name: 'Staff wages', revenue: 0, cost: paid, restock: 0, cut: 0, profit: -paid });
}

// ---- v0.15.1: Staff tasks and Rescues (data/staff.json tasks, data/rescues.json) ----
export const staffTasks = () => D.staff?.tasks || [];
export const staffTask = id => staffTasks().find(t => t.id === id);
export const staffRoles = () => D.rescues?.roles || [];
export const EM = () => D.rescues?.emancipation || { trust: {}, standing: {}, kingdoms: {} };
export const crewOfNpc = npcId => S.crew.find(c => c.npc === npcId);
export function addStanding(d) { const e = (S.emancipation ||= { freed: 0, safe: 0, k1: 0, k2: 0, folk: 0 }); for (const [k, v] of Object.entries(d || {})) e[k] = Math.max(-100, Math.min(100, (e[k] || 0) + v)); }
export const trustOf = c => c.trust ?? EM().trust?.start ?? 10;
const addTrust = (c, n) => { c.trust = Math.max(0, Math.min(EM().trust?.max ?? 100, trustOf(c) + n)); };
export function setCrewTask(id, task) {
  const c = S.crew.find(x => x.id === id); if (!c) return { ok: false, msg: 'Unknown.' };
  if (c.kind !== 'servant') return { ok: false, msg: 'Only servants take household tasks.' };
  if (!staffTask(task)) return { ok: false, msg: 'Unknown task.' };
  c.task = task; if (task !== 'rest') c.assigned = null; emit('crew'); autosave(); return { ok: true, msg: `${c.name}: ${staffTask(task).name}.` };
}
export function promoteWhy(c, role) {   // why this person cannot take that role yet, or ''
  const T = EM().trust || {}, r = staffRoles().find(x => x.id === role); if (!r) return 'Unknown role';
  if (role === 'servant') return '';
  if (!r.open) return `${r.name} is not open yet`;
  if (role === 'steward') return trustOf(c) >= T.steward ? '' : `Needs Trust ${T.steward} (now ${trustOf(c)})`;
  if (role === 'follower') return trustOf(c) < T.follower ? `Needs Trust ${T.follower} (now ${trustOf(c)})` : (c.days || 0) < T.followerDays ? `Needs ${T.followerDays} days of service (now ${c.days || 0})` : '';
  if (role === 'thane') return trustOf(c) < T.thane ? `Needs Trust ${T.thane} (now ${trustOf(c)})` : (c.days || 0) < T.thaneDays ? `Needs ${T.thaneDays} days of service (now ${c.days || 0})` : (!c.title && S.gold < (EM().titleCost || 400)) ? `A title costs ${EM().titleCost || 400} gold` : '';
  return '';
}
export function setCrewRole(id, role) {
  const c = S.crew.find(x => x.id === id); if (!c) return { ok: false, msg: 'Unknown.' };
  const r = staffRoles().find(x => x.id === role); if (!r) return { ok: false, msg: 'Unknown role.' };
  if (c.kind === role) return { ok: true, msg: '' };
  const why = promoteWhy(c, role); if (why) return { ok: false, msg: why };
  const up = staffRoles().findIndex(x => x.id === role) > staffRoles().findIndex(x => x.id === c.kind);
  if (role === 'thane' && !c.title) { S.gold -= EM().titleCost || 400; c.title = true; logEvent(`${c.name} was granted a title`); emit('gold'); }
  c.kind = role; c.assigned = null; c.home = (role === 'steward' || role === 'thane') ? c.home || null : null; if (role !== 'servant') c.task = 'rest';
  if (role !== 'follower' && role !== 'thane') leaveParty(c.npc);
  if (up && c.npc) { const pr = EM().standing?.promote?.[role]; if (pr) addStanding(pr); }
  emit('crew'); autosave(); return { ok: true, msg: `${c.name} is now a ${r.name.toLowerCase()}.` };
}
function leaveParty(npc) { if (!npc || !S.followers) return; S.followers.party = S.followers.party.filter(x => x !== npc); delete S.followers.waiting[npc]; }
export function setDisguise(id, on) {   // freed people can travel as plain servants or stewards in Aldermark
  const c = S.crew.find(x => x.id === id); if (!c) return { ok: false, msg: 'Unknown.' }; c.disguise = !!on; emit('crew'); autosave();
  return { ok: true, msg: on ? `${c.name} travels in plain servant's dress.` : `${c.name} will travel openly.` };
}
// Aldermark's nobles notice a freed person travelling openly with you (once a day each)
export function k1Watch() {
  const K = EM().kingdoms?.k1; if (!K || !K.places.includes(placeNow())) return '';
  const seen = [];
  for (const c of S.crew) {
    if (!c.freed || c.disguise !== false || !c.npc || !partyIds().includes(c.npc) || c.k1Day === S.time.day) continue;
    c.k1Day = S.time.day; addStanding(EM().standing?.open || { k1: -1 }); seen.push(c.name.split(' ')[0]);
  }
  if (!seen.length) return '';
  logEvent(`Aldermark's nobles noticed ${seen.join(' and ')}`); emit('crew'); return `${seen.join(' and ')} was noticed by the nobles. Put them in servant's dress (Menu > People > Staff) or leave them at home.`;
}
export function giftWhy(c, itemId) {
  if (!c.npc && !c.cid) return 'Unknown'; if (!(S.inv[itemId] > 0)) return 'You do not have one'; if (c.giftDay === S.time.day) return 'One gift a day is plenty'; if (!(item(itemId)?.value > 0)) return 'They would rather not'; return '';
}
export function giftCrew(id, itemId) {
  const c = S.crew.find(x => x.id === id); if (!c) return { ok: false, msg: 'Unknown.' }; const why = giftWhy(c, itemId); if (why) return { ok: false, msg: why };
  take(itemId, 1); c.giftDay = S.time.day; const n = Math.max(2, Math.min(EM().trust?.giftMax || 8, Math.round(item(itemId).value / 3))); addTrust(c, n);
  emit('crew'); autosave(); return { ok: true, msg: `${c.name} is touched. Trust +${n}.` };
}
export function errandOf(c) { return c.npc ? rescueDef(Object.keys(S.rescues).find(k => rescueDef(k)?.hostage === c.npc))?.errand || null : null; }
export function errandWhy(c) { const e = errandOf(c); if (!e) return 'No errand'; if (c.errandDone) return 'Done'; if ((S.inv[e.item] || 0) < e.n) return `Needs ${e.n} ${item(e.item)?.name || e.item}`; return ''; }
export function doErrand(id) {
  const c = S.crew.find(x => x.id === id); if (!c || errandWhy(c)) return { ok: false, msg: c ? errandWhy(c) : 'Unknown.' };
  const e = errandOf(c); take(e.item, e.n); c.errandDone = true; addTrust(c, EM().trust?.errandTrust || 15); logEvent(`Helped ${c.name} with an errand`);
  emit('crew'); autosave(); return { ok: true, msg: `${c.name} will not forget it. Trust +${EM().trust?.errandTrust || 15}.` };
}
export function assignHome(id, plotId) {   // a steward tends a plot of yours while you are away; a thane governs one
  const c = S.crew.find(x => x.id === id); if (!c || (c.kind !== 'steward' && c.kind !== 'thane')) return { ok: false, msg: 'Only stewards and thanes keep a home.' };
  if (!plotId) { c.home = null; emit('crew'); autosave(); return { ok: true, msg: `${c.name} is free.` }; }
  if (!S.land.plots[plotId]) return { ok: false, msg: 'You do not own that plot.' };
  if (S.crew.some(x => x.id !== id && x.home === plotId)) return { ok: false, msg: 'Another steward already tends it.' };
  c.home = plotId; c.assigned = null; emit('crew'); autosave(); return { ok: true, msg: `${c.name} tends ${plotDef(plotId)?.name || 'the plot'}.` };
}
function stewardTend() {   // at dawn a steward builds the next stage of their plot, from your stores
  for (const c of S.crew) {
    if (c.kind !== 'steward' || !c.home) continue;
    const p = S.land.plots[c.home]; if (!p || p.done || !p.bp) continue;
    const bp = blueprint(p.bp), needs = stageNeeds(bp, p.stage); if (!bp || !Object.entries(needs).every(([k, n]) => (S.inv[k] || 0) >= n)) continue;
    for (const [k, n] of Object.entries(needs)) take(k, n);
    const st = bp.stages[p.stage]; p.stage++; logEvent(`${c.name} finished ${st.name} on ${plotDef(c.home)?.name}`);
    if (p.stage >= bp.stages.length) { p.done = true; p.damaged = false; logEvent(`${c.name} finished ${bp.name} on ${plotDef(c.home)?.name}`); if (bp.castle) castleGift(); }
    emit('land');
  }
}
function staffDawn() {
  if (S.mansion?.stage === 2 && mansionDef()) { S.mansion.funds = Math.min(mansionDef().price, S.mansion.funds + (MN().daily || 15)); if (S.mansion.funds >= mansionDef().price) finishMansion(); }   // v0.16.3: Nissa saves what her forge lets her
   // servants with a household task bring something back at dawn
  const out = [];
  for (const c of S.crew) { c.days = (c.days || 0) + 1; addTrust(c, 1); }   // fair pay and time build Trust
  stewardTend(); yuholdDawn();
  const TH = EM().thane || {}, SUP = EM().support || {};
  for (const c of S.crew) {   // v0.15.3: thanes at home guard the hearth; stewards and thanes from rescues trade through their kin
    if (c.npc && SUP[c.kind]) { S.gold += SUP[c.kind]; S.stats.earned += SUP[c.kind]; out.push(`${SUP[c.kind]} gold of trade from ${c.name.split(' ')[0]}`); }
    if (c.kind !== 'thane' || partyIds().includes(c.npc)) continue;
    const p = c.home && S.land.plots[c.home]; if (p?.damaged) { p.damaged = false; logEvent(`${c.name} saw off trouble at ${plotDef(c.home)?.name}`); emit('land'); }
    if (TH.gold) { S.gold += TH.gold; S.stats.earned += TH.gold; out.push(`${TH.gold} gold from ${c.name.split(' ')[0]}'s rounds`); }
    for (const [k, n] of Object.entries(TH.give || {})) { give(k, n); out.push(`${n} ${item(k)?.name || k}`); }
    addStanding({ folk: TH.folk || 1 });
  }
  for (const c of S.crew) {
    if (c.kind !== 'servant' || c.assigned || !c.task || c.task === 'rest') continue;
    const t = staffTask(c.task); if (!t) continue;
    const mult = c.bound ? D.order?.boundBoost || 1 : 1;   // v0.20.2: bound servants work harder
    if (t.gold) { const g = Math.ceil(t.gold * mult); S.gold += g; S.stats.earned += g; out.push(`${g} gold`); }
    for (const [k, n0] of Object.entries(t.give || {})) { const n = Math.ceil(n0 * mult); give(k, n); out.push(`${n} ${item(k)?.name || k}`); }
  }
  if (out.length) { logEvent(`Your servants brought in ${out.join(', ')}`); emit('gold'); emit('inv'); emit('crew'); }
}
// ---- v0.16.1: Nissa Tidelove, rescue mentor and katana-maker ----
export const TL = () => D.tidelove || {};
export const houseWeapons = shopId => [...wlist().values()].filter(w => w.shop?.id === shopId).sort((a, b) => (a.shop.price - b.shop.price));
export const rescuesDone = () => Object.values(S.rescues || {}).filter(st => st.state === 'done').length;
export const promised = () => !!S.tidelove?.promised;
export function promiseNissa() {   // the Yes: help free captives and slaves, and she gives you a katana and coin
  if (promised()) return null; const g = TL().gift || {}; meet(TL().npc);
  (S.tidelove ||= { promised: false, gifts: [], cass: 0 }).promised = true; S.gold += g.gold || 0; S.stats.earned += g.gold || 0;
  const w = g.weapon ? giveWeapon(g.weapon, 'quest') : null;
  logEvent('Promised Nissa Tidelove to help free captives'); emit('gold'); emit('followers'); autosave(); return { gold: g.gold || 0, weapon: w?.w?.name || '' };
}
export const nextMilestone = () => (TL().milestones || []).find(m => rescuesDone() >= m.n && !(S.tidelove?.gifts || []).includes(m.n)) || null;
export function claimMilestone() {
  const m = nextMilestone(); if (!m || !promised()) return null; S.tidelove.gifts.push(m.n); S.gold += m.gold || 0; S.stats.earned += m.gold || 0;
  const w = m.weapon ? giveWeapon(m.weapon, 'quest') : null; logEvent(`Nissa's thanks: ${m.gold || 0} gold${w?.w ? ' and the ' + w.w.name : ''}`); emit('gold'); autosave(); return { ...m, weaponName: w?.w?.name || '' };
}
export function nissaTip() {   // the next job nobody has taken yet, and where she heard of it
  const r = (D.rescues?.rescues || []).find(x => !S.rescues[x.id]); return r ? { id: r.id, text: r.rumor || r.brief, where: TL().tipPlaces?.[r.source] || 'around' } : null;
}
// ---- v0.16.3: Nissa's dream, the Silver Mansion ----
export const MN = () => TL().mansion || {};
export const mansionDef = () => plotDef(MN().plot);
export const mansionOwned = () => !!S.land?.plots?.[MN().plot]?.done;
export const dreamReady = () => bondKind(TL().npc) === 'romance' && (S.mansion?.stage || 0) < 3 && !mansionOwned();
export function dreamTold() { (S.mansion ||= { stage: 0, path: null, funds: 0, guests: 0 }); if (!S.mansion.stage) S.mansion.stage = 1; autosave(); }
const finishMansion = () => { const p = mansionDef(); S.land.plots[p.id] = { since: S.time.day, bp: p.prebuilt, stage: blueprint(p.prebuilt).stages.length, done: true, damaged: false }; S.mansion.stage = 3;
  logEvent('The Silver Mansion is yours and Nissa Tidelove\'s'); emit('land'); emit('gold'); checkDeeds(); autosave(); };
export function mansionChoose(path) {   // Nissa's dream: buy it outright, save together, or think about it
  const m = (S.mansion ||= { stage: 0, path: null, funds: 0, guests: 0 }), p = mansionDef(); if (!p || mansionOwned()) return { ok: false, msg: 'Already done.' };
  if (path === 'buy') { if (S.gold < p.price) return { ok: false, msg: `Needs ${p.price} gold`, short: true }; S.gold -= p.price; m.path = 'buy'; finishMansion(); return { ok: true }; }
  if (path === 'save') { if (m.stage < 2) { m.stage = 2; m.path = 'save'; m.funds = MN().funds0 || 200; } autosave(); return { ok: true }; }
  return { ok: true };
}
export const mansionFunds = () => S.mansion?.stage === 2 ? S.mansion.funds : 0;
export function mansionGive(n) {   // you add gold toward the property; when it reaches the price, it is bought
  const m = S.mansion, p = mansionDef(); if (!m || m.stage !== 2 || !p) return { ok: false, msg: 'Not saving yet.' };
  const room = Math.max(0, p.price - m.funds); n = Math.min(n, room, S.gold); if (n <= 0) return { ok: false, msg: S.gold <= 0 ? 'You have no gold.' : 'Nothing to add.' };
  S.gold -= n; m.funds += n; emit('gold'); if (m.funds >= p.price) finishMansion(); else autosave(); return { ok: true, added: n, done: mansionOwned() };
}
export function mansionShelter() { const m = S.mansion; if (!m || !mansionOwned() || m.guests >= (MN().guestMax || 12)) return false; m.guests++; addStanding({ folk: 1 }); return true; }
// ---------- v0.25.4.1 The Three Crowns of Yuhold (data/crowns.json) ----------
// Rescuing, recruiting and housing are three separate things. Rescued = the rescue is done. Eligible = rescued (for good). Recruited = in your active party.
// assignedHome = where they wait. The campaign never needs a recruit: Haldor's reward only needs the four rescues.
export const CR = () => D.crowns || { people: [], reward: {} };
export const crownsOpen = () => !!S?.rescues && RS().rescues.some(r => r.crowns && S.rescues[r.id]);
export const crownsStatus = id => { const r = RS().rescues.find(x => x.hostage === id && x.crowns), st = r && S.rescues?.[r.id]; return { rescued: st?.state === 'done', eligible: st?.state === 'done', recruited: isActive(id), assignedHome: S.followers.waiting[id] || null, rewardClaimed: !!S.crowns?.claimed }; };
export function crownsHomes() { return destinations().filter(d => d.id !== CR().safe?.id); }   // houses, mansions, forts and castles you own, plus your Hall
function crownsChoice(r, st, n, role, dest) {
  st.state = 'done'; st.day = S.time.day;
  const first = n.name.split(' ')[0], safe = CR().safe;
  const valid = id => id && destinations().some(d => d.id === id);
  const wait = full => { const d = valid(dest) ? dest : (crownsHomes()[0]?.id || safe?.id); S.followers.waiting[r.hostage] = d; const dd = destinations().find(x => x.id === d); st.outcome = 'waiting'; st.home = d; return `${full ? 'Your party is full, so ' + first : first} waits${dd ? ' at ' + dd.name : ''}. Ask ${first} to join any time.`; };
  if (role === 'recruit' && !recruitWhy(r.hostage)) { joinParty(r.hostage); st.outcome = 'follower'; return `${first} joins you.`; }
  if (role === 'recruit') return wait(true);
  return wait(false);
}
export function claimCrowns() {   // Haldor's reward: once, whoever came with you
  const C = S.crowns ||= { claimed: false, title: '', favor: { yuhold: 0, houses: {} } }; if (C.claimed) return false;
  const R = CR().reward; C.claimed = true; C.title = R.title || '';
  S.gold += R.gold || 0; S.stats.earned += R.gold || 0; for (const [k, v] of Object.entries(R.xp || {})) addXp(k, v);
  C.favor.yuhold = (C.favor.yuhold || 0) + (R.favor?.yuhold || 0); for (const [h, v] of Object.entries(R.favor?.houses || {})) C.favor.houses[h] = (C.favor.houses[h] || 0) + v;
  S.flags.crownsRestored = true; logEvent(`The Three Crowns are restored. Title: ${C.title}`);
  emit('gold'); emit('rescue'); checkDeeds(); autosave(); return true;
}
export const RS = () => D.rescues || { rescues: [], boards: [] };
export const rescueDef = id => RS().rescues.find(r => r.id === id);
export const rescueState = id => S.rescues?.[id] || null;
export const captorTotal = id => (rescueDef(id)?.captors || []).reduce((a, c) => a + c.n, 0);
export const captorsLeft = id => { const st = rescueState(id); return !st || st.negotiated ? 0 : Math.max(0, captorTotal(id) - (st.kills || 0)); };
export const rescueOffers = (source, where, at) => RS().rescues.filter(r => r.source === source && !S.rescues[r.id] && (!r.giver || r.giver === where) && (!r.at || r.at === at));   // v0.18.6: some jobs are posted at one inn only
export function acceptRescue(id) {
  const r = rescueDef(id); if (!r || S.rescues[id]) return false;
  S.rescues[id] = { state: 'active', kills: 0, negotiated: false, day: S.time.day };
  logEvent(`Rescue job: ${r.title}`); emit('rescue'); autosave(); return true;
}
export const rescueMeans = id => { const r = rescueDef(id); return r ? [...(r.diplomacy ? [{ id: 'ransom', ...r.diplomacy }] : []), ...(r.means || [])] : []; };
export function meansWhy(id, mid) {   // another way past the captors: pay the ransom, buy the bond, or slip them out at night
  const m = rescueMeans(id).find(x => x.id === mid), st = rescueState(id); if (!m || st?.state !== 'active' || st.negotiated) return 'No other way';
  if (m.night && !(hourNow() >= 22 || hourNow() < 5)) return 'Only at night (10 pm to 5 am)';
  if (m.skill && skillLevel(m.skill) < m.level) return `Needs ${D.skills.skills.find(x => x.id === m.skill)?.name || m.skill} level ${m.level}`;
  if (m.gold && S.gold < m.gold) return `Needs ${m.gold} gold`; return '';
}
export function useMeans(id, mid) {
  if (meansWhy(id, mid)) return false; const m = rescueMeans(id).find(x => x.id === mid); S.gold -= m.gold || 0; const st = rescueState(id); st.negotiated = true; st.means = mid;
  logEvent(`${m.name}: ${rescueDef(id).title}`); emit('gold'); emit('rescue'); autosave(); return true;
}
export const negotiateWhy = id => meansWhy(id, 'ransom');
export const negotiate = id => useMeans(id, 'ransom');
export function rescueKill(id) { const st = rescueState(id); if (st && st.state === 'active') { st.kills = (st.kills || 0) + 1; emit('rescue'); } }
export const rescueHostageVisible = id => { const st = rescueState(id); return !!st && st.state === 'active'; };
export function maxBond(id, kind) {   // max out kinship or romance on completion
  meet(id); const m = rel(id), f = FD(); if (!m) return false;
  const before = relationshipCredit(m);
  if (kind === 'kinship') { m.travel.kinshipGiftDays = Math.max(m.travel.kinshipGiftDays, f.kinship.to); m.bond.kinship = true; m.bond.kinshipDay = S.time.day; }
  else if (kind === 'romance') { m.travel.romanceGiftDays = Math.max(m.travel.romanceGiftDays, 100); m.travel.kinshipGiftDays = Math.max(m.travel.kinshipGiftDays, f.kinship.to); m.bond.kinship = true; m.bond.romance = true; m.bond.romanceDay = S.time.day; m.affection = 100; }
  else return false;
  awardRelationshipXp(m, before);
  logEvent(`${kind === 'romance' ? 'Romance' : 'Kinship'} with ${npcInfo(id).name} is at its fullest`); return true;
}
// Free the hostage (captors dealt with) and choose: { role: 'servant'|'steward'|'return', bond: 'kinship'|'romance'|null }
export function rescueWhy(id) { const st = rescueState(id); if (!rescueDef(id)) return 'Unknown rescue'; if (st?.state !== 'active') return 'Not an open job'; if (captorsLeft(id)) return `${captorsLeft(id)} captor${captorsLeft(id) > 1 ? 's' : ''} still stand in the way`; return ''; }
export function resolveRescue(id, { role = 'role', bond = null, dest = null } = {}) {
  if (rescueWhy(id)) return { ok: false, msg: rescueWhy(id) };
  if (role === 'mansion' && !(mansionOwned() && (S.mansion?.guests || 0) < (MN().guestMax || 12))) role = 'safety';
  const r = rescueDef(id), st = rescueState(id), n = npcInfo(r.hostage), E = EM().standing || {}; meet(r.hostage);
  let msg = '';
  S.gold += r.reward?.gold || 0; S.stats.earned += r.reward?.gold || 0;
  if (r.enslaved) { (S.emancipation ||= { freed: 0, safe: 0, k1: 0, k2: 0, folk: 0 }).freed++; addStanding(E.free); }   // the bond is gone for good
  if (r.standing) addStanding(r.standing);   // v0.18.6: Lyceria remembers who brought its people home
  if (r.flag) { S.flags[r.flag] = true; for (const d of D.land?.plots || []) if (d.grant === r.flag && !S.land.plots[d.id]) grantPlot(d.id); }
  if (r.gift) { const got = []; if (r.gift.gear && giveGear(r.gift.gear).ok) got.push(gearDef(r.gift.gear)?.name); if (r.gift.weapon && giveWeapon(r.gift.weapon, 'quest')) got.push(weaponDef(r.gift.weapon)?.name); if (got.length) logEvent(`${n.name} gave House ${S.house || ''} ${got.join(' and ')}`); msg = got.length ? `You received ${got.join(' and ')}. ` : ''; }   // v0.25.4.1: a rescue gift, kept whatever you choose next
  if (r.choices) { msg += resolveChoice(r, st, n, role, dest); }
  else if (role === 'return' && r.return) {
    S.gold += r.return.gold; S.stats.earned += r.return.gold; const got = [];
    if (r.return.weapon && giveWeapon(r.return.weapon, 'quest')) got.push(weaponDef(r.return.weapon)?.name);
    if (r.return.gear) { giveGear(r.return.gear); got.push(gearDef(r.return.gear)?.name); }
    st.outcome = 'returned'; msg = `${n.name} goes home. ${r.return.gold} gold${got.length ? ' and ' + got.join(', ') : ''}.`;
  } else if (role === 'mansion' && mansionShelter()) {   // v0.16.3: a bed at the Silver Mansion
    st.outcome = 'mansion'; if (r.enslaved) addStanding(E.safety); msg = `${n.name} finds a bed at the Silver Mansion. Nissa will be glad.`;
  } else if (role === 'safety') {
    S.emancipation.safe++; if (r.enslaved) addStanding(E.safety); st.outcome = 'safety';
    msg = r.enslaved ? `${n.name} is sent to safety in ${EM().kingdoms?.k2?.name || 'Lyceria'}. Your name rises there.` : `${n.name} is sent safely home.`;
  } else {   // Offer a Role: everyone starts as a free, paid servant and earns Trust from there
    S.crew.push({ id: 'c' + (S.stats.crewHired = (S.stats.crewHired || 0) + 1), cid: 'rescue:' + id, name: n.name, kind: 'servant', assigned: null, task: 'rest', npc: r.hostage, day: S.time.day, trust: EM().trust?.start ?? 10, days: 0, freed: !!r.enslaved, disguise: true });
    if (r.enslaved) addStanding(E.role); st.outcome = 'servant'; msg = `${n.name} joins you as a free servant.`;
  }
  if (bond && !r.enslaved) maxBond(r.hostage, bond);
  if (dest && ['safety', 'return'].includes(role) && !r.enslaved && rescueTowns().some(t => t.id === dest)) { st.dest = dest; msg = `${n.name} settles in ${D.world.places.find(p => p.id === dest)?.name || 'town'}. You can visit.`; }   // v0.26.6.1
  st.state = 'done'; st.day = S.time.day; logEvent(`${r.enslaved ? 'Freed' : 'Rescued'} ${n.name}`);
  if (r.lair && RS().rescues.filter(x => x.lair === r.lair).every(x => S.rescues?.[x.id]?.state === 'done')) {   // v0.19.1: the last hostage of a lair frees its buildings
    const c = lyceriaClear(r.lair); if (c.ok) msg += ` ${c.toast}: ${c.name} is yours to claim.`;
  }
  questWaitCheck();   // v0.25.4.1: a chain quest waiting on this rescue's flag moves on
  emit('rescue'); emit('crew'); emit('gold'); checkDeeds(); autosave(); return { ok: true, msg };
}

// ---- v0.26.6: rescued people stay visible. Servants, stewards and thanes stand outside your property; people sent home stand in their town ----
function townDoorNear(x, y) {   // the door of the building closest to a tile, in the nearest town
  const places = (D.world?.places || []).filter(p => p.rect && (D.world.buildings || []).filter(b => b.x >= p.rect[0] && b.x <= p.rect[2] && b.y >= p.rect[1] && b.y <= p.rect[3]).length >= 3);
  const near = places.map(p => ({ p, d: Math.hypot((p.rect[0] + p.rect[2]) / 2 - x, (p.rect[1] + p.rect[3]) / 2 - y) })).sort((a, b) => a.d - b.d)[0]?.p; if (!near) return null;
  const bs = D.world.buildings.filter(b => b.x >= near.rect[0] && b.x <= near.rect[2] && b.y >= near.rect[1] && b.y <= near.rect[3]);
  const cx = (near.rect[0] + near.rect[2]) / 2, cy = (near.rect[1] + near.rect[3]) / 2, b = bs.sort((a, c) => Math.hypot(a.door[0] - cx, a.door[1] - cy) - Math.hypot(c.door[0] - cx, c.door[1] - cy))[0];
  return b ? { tile: [b.door[0], b.door[1] + 2], town: near.id } : null;
}
export function rescueTowns() {   // v0.26.6.1: towns you can send a rescued person to (ones you have found, and always your first)
  return (D.world?.places || []).filter(p => p.rect && (p.id === 'emberwell' || (S.discovered || []).includes(p.id)) && (D.world.buildings || []).filter(b => b.x >= p.rect[0] && b.x <= p.rect[2] && b.y >= p.rect[1] && b.y <= p.rect[3]).length >= 3);
}
export function rescuedWhere(npcId) {   // a short line for the Staff list
  const at = rescuedAt(npcId); if (!at) return '';
  if (at.plot) return `${at.why || 'At '}${plotDef(at.plot)?.name || 'your property'}`;
  const pl = (D.world?.places || []).find(p => p.id === at.town); return at.town ? `${at.why || 'In '}${pl?.name || at.town}` : (at.why || 'Near ') + 'your hall';
}
export function rescuedAt(npcId) {   // where a rescued person stands now: { plot } outside a property, { tile } in a town, or null (with you, or no place to stand)
  const rid = Object.keys(S.rescues || {}).find(id => rescueDef(id)?.hostage === npcId && S.rescues[id].state === 'done'); if (!rid) return null;
  const r = rescueDef(rid), st = S.rescues[rid], c = S.crew.find(x => x.npc === npcId);
  if (partyIds().includes(npcId) || ['follower', 'court'].includes(st.outcome)) return null;
  if (r.crowns || r.royal) return null;   // the Three Crowns and the princess keep their own places
  if (c && ['servant', 'steward', 'thane'].includes(c.kind)) {
    if (c.home && S.land.plots[c.home]) return { plot: c.home, why: c.kind === 'thane' ? 'Thane of ' : 'Tends ' };
    const venture = c.assigned && (D.world.buildings || []).find(b => b.id === c.assigned); if (venture) return { tile: [venture.door[0], venture.door[1] + 2], why: 'Works at ' };
    const first = Object.entries(S.land.plots).find(([, p]) => p.done); if (first) return { plot: first[0], why: 'Stays at ' };
    const home = (D.world.buildings || []).find(b => b.id === 'home'); if (home) return { tile: [home.door[0] + 2, home.door[1] + 2], why: 'Stays in ' };
    return null;
  }
  if (st.outcome === 'mansion' && mansionDef() && S.land.plots[MN().plot]) return { plot: MN().plot, why: 'Sheltered at ' };
  if (['safety', 'returned'].includes(st.outcome)) {
    const pick = st.dest && (D.world?.places || []).find(p => p.id === st.dest);   // v0.26.6.1: the town you chose
    if (pick) { const t = townDoorNear((pick.rect[0] + pick.rect[2]) / 2, (pick.rect[1] + pick.rect[3]) / 2); if (t) return { ...t, why: 'Settled in ' }; }
    if (r.enslaved) { const ly = (D.world.places || []).find(p => p.id === (EM().kingdoms?.k2?.place || 'lyceria')); if (ly) { const t = townDoorNear((ly.rect[0] + ly.rect[2]) / 2, (ly.rect[1] + ly.rect[3]) / 2); if (t) return { ...t, why: 'Safe in ' }; } }
    const hp = r.homePlace && (D.world.places || []).find(p => p.id === r.homePlace), t = r.home ? { tile: r.home } : hp ? townDoorNear((hp.rect[0] + hp.rect[2]) / 2, (hp.rect[1] + hp.rect[3]) / 2) : townDoorNear(r.site?.[0] ?? 0, r.site?.[1] ?? 0); if (t) return { ...t, why: 'Home in ' };
  }
  return null;
}

// ---- v0.26.6.2: rescued people greet you again, and leave a thank-you gift every few days (data/rescues.json "after") ----
export function rescuedGreet(npcId) {
  const rid = Object.keys(S.rescues || {}).find(id => rescueDef(id)?.hostage === npcId && S.rescues[id].state === 'done'), A = RS().after; if (!rid || !A) return null;
  const r = rescueDef(rid), st = S.rescues[rid], n = npcInfo(npcId), first = (n?.name || '').split(' ')[0], where = rescuedWhere(npcId) || 'Safe and well';
  const lines = [A.greetings[(st.greets = (st.greets || 0) + 1) % A.greetings.length].replace('{name}', first).replace('{house}', S.house).replace('{where}', where)];
  if (S.time.day - (st.lastGift ?? -99) >= A.everyDays) {
    const k = r.errand?.item || A.gifts[(S.time.day + rid.length) % A.gifts.length]; st.lastGift = S.time.day; give(k, 1);
    lines.push(A.giftLine.replace('{gift}', `1 ${item(k)?.name || k}`)); logEvent(`${n?.name || npcId} left you a thank-you gift: ${item(k)?.name || k}`);
  }
  autosave(); return { lines, gift: lines.length > 1 };
}
export function produceVentures() {}   // v0.13.3: businesses now work once a day, at dawn (see ventureProduce), not every hour
const isFruit = id => !!item(id)?.fruit;
export const pollinatedBy = id => ownedVentures().find(a => a.pollinates?.includes(id)) || null;   // v0.39.6
function ventureProduce() {   // each owned business turns what is on its shelves into goods, up to its batches a day
  for (const v of ownedVentures()) {
    const b = S.ventures[v.id], [out] = Object.keys(v.makes), per = v.makes[out];
    const can = () => Object.entries(v.needs).every(([k, n]) => (b.stock[k] || 0) >= n) && b.out + per <= v.capacity;
    let made = 0;
    for (let i = 0, max = Math.floor(v.manager.batchesPerDay * ventureSpeed(v)); i < max && can(); i++) {
      for (const [k, n] of Object.entries(v.needs)) { b.stock[k] -= n; b.used = (b.used || 0) + n * item(k).value; }   // v0.20.1: what was actually used up
      b.out += per; made++; addXp(v.skill, v.xp);
    }
    if (made && isFruit(out)) {   // v0.39.6: an apiary of yours that pollinates this estate adds a fifth to the fruit it grows
      const bees = ownedVentures().find(a => a.pollinates?.includes(v.id));
      if (bees) { const add = made * per * 0.2 + (b.pf || 0), n = Math.min(Math.floor(add), Math.max(0, v.capacity - b.out)); b.out += n; b.pf = add - Math.floor(add); }
    }
    b.progress = 0; if (made) emit('ventures');
  }
}
// ---------- v0.39.5 Wine Country: a winery turns the harvests of your farms into regional wines. Send a farm's harvest across by hand, or let a managed farm supply a winery at dawn ----------
const isFarm = v => !!v.fieldHands && !Object.keys(v.needs).length;
export const wineriesNeeding = item => ownedVentures().filter(w => !isFarm(w) && w.needs[item]);
export function ventureSend(farmId) {
  const v = ventureDef(farmId), b = S.ventures[farmId]; if (!b || !isFarm(v)) return { ok: false, msg: 'Nothing to send.' };
  const k = Object.keys(v.makes)[0], w = wineriesNeeding(k)[0]; if (!b.out) return { ok: false, msg: 'The storeroom is empty.' }; if (!w) return { ok: false, msg: `None of your wineries uses ${item(k).name.toLowerCase()}.` };
  const t = b.out; S.ventures[w.id].stock[k] = (S.ventures[w.id].stock[k] || 0) + t; b.out = 0; logEvent(`Sent ${t} ${item(k).name} from ${v.name} to ${w.name}`); emit('ventures'); autosave();
  return { ok: true, msg: `Sent ${t} ${item(k).name.toLowerCase()} to ${w.name}.` };
}
function ventureSupply() {   // at dawn, a managed farm first tops up the wineries that use its crop; only the rest is sold
  for (const f of ownedVentures()) {
    const b = S.ventures[f.id]; if (!isFarm(f) || !b.out || (!b.manager && !stewardOf(f.id))) continue;
    const k = Object.keys(f.makes)[0];
    for (const w of wineriesNeeding(k)) {
      const wb = S.ventures[w.id], want = Math.max(0, w.manager.batchesPerDay * ventureSpeed(w) * w.needs[k] - (wb.stock[k] || 0)), t = Math.min(b.out, want); if (!t) continue;
      b.out -= t; wb.stock[k] = (wb.stock[k] || 0) + t; logEvent(`${f.name} supplied ${t} ${item(k).name.toLowerCase()} to ${w.name}`);
    }
  }
}
function ventureDawn() {   // a manager sells the stock at the market price (Commerce and staff raise it), restocks, and keeps a cut
  let moved = false; ventureSupply();
  for (const v of ownedVentures()) {
    const b = S.ventures[v.id], stew = stewardOf(v.id); if (!b.manager && !stew) continue;
    const [out] = Object.keys(v.makes), made = b.out, staff = Math.min(b.staff + handsAt(v.id) + (v.fieldHands || 0), v.staff.max), hw = (v.fieldHands || 0) * (v.handWage ?? 6), cutPct = b.manager ? v.manager.cutPct : D.staff.stewardCutPct;
    const revenue = Math.round(made * item(out).value * (1 + v.staff.bonusPct / 100 * staff) * commerceBonus() * (S.flags['elder_' + v.id] ? 1.05 : 1));
    b.out = 0; if (made) S.stats.sold[out] = (S.stats.sold[out] || 0) + made;
    const used = b.used || 0; b.used = 0;
    const batches = v.manager.batchesPerDay * ventureSpeed(v); let restock = 0, budget = S.gold + revenue;
    for (let i = 1; i <= batches; i++) {      // stock up one batch at a time, counting what is already on the shelf
      const missing = Object.entries(v.needs).map(([k, n]) => [k, Math.max(0, n * i - (b.stock[k] || 0))]);
      const price = missing.reduce((s, [k, m]) => s + m * item(k).value, 0);
      if (price > budget) break; budget -= price; restock += price;
      for (const [k, m] of missing) b.stock[k] = (b.stock[k] || 0) + m;
    }
    // v0.20.1: profit is what you sold minus the goods used to make it. Restocking is stock bought for tomorrow (cash out now, not a loss).
    const profit = revenue - used - hw, cut = profit > 0 ? Math.round(profit * cutPct / 100) : 0, keep = profit - cut;   // v0.39.1: the field hands of an established farm are paid out of the sales
    S.gold += revenue - restock - cut - hw; S.stats.earned += Math.max(0, revenue - cut - hw); moved = true;
    if (made || used || restock) { b.ledger = { day: S.time.day, made, revenue, cost: used + hw, restock, cut, keep }; book({ id: v.id, kind: 'business', name: v.name, made, item: item(out).name, revenue, cost: used + hw, restock, cut, profit: keep }); }
  }
  if (moved) { emit('gold'); emit('ventures'); }
}
export const investments = () => D.biz?.investments || [];
export const investmentFor = npcId => investments().find(i => i.npc === npcId);
export const invested = id => !!S.invest?.[id];
export function investWhy(id) {
  const i = investments().find(x => x.id === id); if (!i) return 'Not an investment';
  if (invested(id)) return 'Already backing them';
  if (S.gold < i.cost) return `You need ${i.cost} gold (you have ${S.gold})`;
  return '';
}
export function invest(id) {
  const why = investWhy(id); if (why) return { ok: false, msg: why };
  const i = investments().find(x => x.id === id);
  S.gold -= i.cost; S.invest[id] = { since: S.time.day };
  logEvent(`Backed ${i.name} for ${i.cost} gold (${i.daily} gold a day)`); emit('gold'); autosave();
  return { ok: true, msg: `You back ${i.name}. ${i.daily} gold arrives every dawn.` };
}
function investIncome() {
  let g = 0; for (const i of investments()) if (S.invest?.[i.id]) { g += i.daily; book({ id: 'invest:' + i.id, kind: 'investment', name: i.name, revenue: i.daily, cost: 0, restock: 0, cut: 0, profit: i.daily }); }
  if (!g) return;
  S.gold += g; S.stats.earned += g; emit('invest', { gold: g }); emit('gold');
}
// ---------- v0.45.2 the Jade banks (data/bank.json): simulated deposits, loans, reserves, salaries and now and then a bad loan; no free gold ----------
export const BNK = () => D.bank || { branches: [], params: {}, modes: {}, text: {} };
export const bankOwned = () => !!S?.flags?.bankOwned;
export const bankBranch = id => BNK().branches.find(b => b.id === id);
function bankState(id) {
  const B = (S.bank ||= { mode: null, pending: null, branches: {}, lifetime: 0, visit: {} }), d = bankBranch(id); if (!B.branches[id]) { const P = BNK().params; B.branches[id] = { deposits: d.deposits0, loans: Math.round(d.deposits0 * P.loanRatio * 0.8), reserves: Math.round(d.deposits0 * P.reserveRatio * 1.2), drawer: 0, profit: 0, last: 0 }; } return B.branches[id];
}
export function bankClaim(mode) {   // the choice at the end of the quest line; nothing can be granted twice
  if (!S.flags.bankVerified || S.flags.bankOwned || !BNK().modes[mode]) return false;
  S.flags.bankOwned = true; const B = (S.bank ||= { mode: null, pending: null, branches: {}, lifetime: 0, visit: {} }); B.mode = mode; for (const b of BNK().branches) { bankState(b.id); B.visit[b.id] = S.time.day; }
  { const q = quest('bank_owner'); if (q && !S.quests.bank_owner?.done) completeQuest(q); }   // the quest line ends here, whether or not you took every step in order
  logEvent(`Took over the Jade banks (${BNK().modes[mode].name.toLowerCase()})`); emit('quest'); checkDeeds(); autosave(); return true;
}
export function bankSwitch(mode) {   // the management mode can change, with a short handover
  const B = S.bank; if (!bankOwned() || !BNK().modes[mode] || B.mode === mode || B.pending) return false; B.pending = { mode, day: S.time.day + BNK().params.switchDays }; logEvent(`Handover to ${BNK().modes[mode].name.toLowerCase()} begins`); autosave(); return true;
}
export function bankVisit(id) { if (bankOwned()) { S.bank.visit[id] = S.time.day; autosave(); } }
export function bankView() {
  const P = BNK().params, B = S.bank; return BNK().branches.map(b => { const s = bankState(b.id), need = Math.ceil(s.deposits * P.reserveRatio); return { id: b.id, name: b.name, deposits: s.deposits, loans: s.loans, reserves: s.reserves, free: Math.max(0, s.reserves - need), need, drawer: s.drawer, last: s.last, profit: s.profit, visited: B.visit[b.id] || 0 }; });
}
export function bankCollect() {
  if (S.bank.mode !== 'self') return 0; let n = 0; for (const b of BNK().branches) { const s = bankState(b.id); n += s.drawer; s.drawer = 0; } if (n > 0) { S.gold += n; logEvent(`Collected ${n} gold from the Jade banks`); emit('gold'); autosave(); } return n;
}
export function bankMove(from, to, amt) {   // moving reserves between your two branches costs nothing
  const a = bankView().find(v => v.id === from), P = BNK().params; amt = Math.min(amt || P.moveStep, a?.free || 0); if (!a || !(amt > 0) || from === to) return 0;
  bankState(from).reserves -= amt; bankState(to).reserves += amt; logEvent(`Moved ${amt} gold of reserves between the Jade banks`); autosave(); return amt;
}
export function bankDawn() {
  if (!bankOwned()) return; const P = BNK().params, B = S.bank, out = [];
  if (B.pending && S.time.day >= B.pending.day) { B.mode = B.pending.mode; logEvent(`The Jade banks now run: ${BNK().modes[B.mode].name.toLowerCase()}`); B.pending = null; }
  let paid = 0;
  for (const b of BNK().branches) {
    const s = bankState(b.id), visited = S.time.day - (B.visit[b.id] || 0) <= P.visitDays, before = s.deposits;
    s.deposits = Math.round(s.deposits * (1 + b.growth) + b.base); s.reserves += s.deposits - before;   // new deposits arrive as reserves
    const target = Math.round(s.deposits * P.loanRatio), room = Math.max(0, s.reserves - Math.ceil(s.deposits * P.reserveRatio));
    const delta = Math.max(-Math.round(s.loans * P.loanMove), Math.min(target - s.loans, Math.round(s.deposits * P.loanMove), room)); s.loans += delta; s.reserves -= delta;   // lending uses reserves, repayments restore them
    const interest = Math.round(s.loans * P.dailyRate), fees = Math.round(s.deposits * P.feeRate + P.feeBase), pay = P.salary + (B.mode === 'manager' ? P.managerSalary : 0); let loss = 0;
    if (s.loans > 0 && Math.random() < P.defaultChance) { loss = Math.round(s.loans * (P.defaultMin + Math.random() * (P.defaultMax - P.defaultMin))); s.loans -= loss; out.push(BNK().text.badloan.replace('{branch}', b.name).replace('{n}', loss)); }
    let net = interest + fees - pay; if (B.mode === 'self' && visited && net > 0) net = Math.round(net * (1 + P.selfBonus));
    s.last = net - loss; if (net > 0) { s.profit += net; B.lifetime += net; }
    if (net <= 0) s.reserves = Math.max(0, s.reserves + net);
    else if (B.mode === 'manager') { const share = Math.round(net * P.managerShare); paid += share; s.reserves += net - share; }
    else { const cap = Math.round(Math.max(1, interest + fees - pay) * (1 + P.selfBonus) * P.drawerDays); s.drawer = Math.min(cap, s.drawer + net); }
  }
  if (paid > 0) { S.gold += paid; logEvent(`The Jade bank managers sent ${paid} gold`); emit('gold'); }
  for (const t of out) logEvent(t);
  if (!S.flags.bankMagnate && B.lifetime >= P.magnateAt) { S.flags.bankMagnate = true; logEvent(BNK().text.magnate.replace('{n}', Math.round(B.lifetime))); emit('quest'); checkDeeds(); }
}
// ---------- v0.45.7 the Jade Court (data/jade.json): standing from gifts and deeds, and the titles it brings ----------
export const JD = () => D.jade || { tiers: [], gifts: {}, bonuses: {}, text: {}, signs: [] };
export const jadeStanding = () => (S.jade?.standing || 0) + Object.entries(JD().bonuses).reduce((a, [f, n]) => a + (S.flags[f] ? n : 0), 0);
export const jadeTier = () => [...JD().tiers].reverse().find(t => jadeStanding() >= t.min) || JD().tiers[0];
export const jadeNext = () => JD().tiers.find(t => t.min > jadeStanding()) || null;
export function jadeCheck() {   // new titles bring a purse once
  const J = (S.jade ||= { standing: 0, giftDay: 0, tiers: {} }), out = [];
  for (const t of JD().tiers) if (t.min > 0 && jadeStanding() >= t.min && !J.tiers[t.id]) { J.tiers[t.id] = true; if (t.gold) { S.gold += t.gold; emit('gold'); } if (t.flag) S.flags[t.flag] = true; logEvent(`The Jade Court now calls you ${t.title}`); out.push(t); }
  if (out.length) { emit('quest'); checkDeeds(); autosave(); } return out;
}
export const jadeGifts = () => Object.keys(JD().gifts).filter(k => (S.inv[k] || 0) > 0);
export function jadeGift(id) {
  const J = (S.jade ||= { standing: 0, giftDay: 0, tiers: {} }), n = JD().gifts[id]; if (!n || !(S.inv[id] > 0)) return { ok: false, why: 'none' }; if (J.giftDay === S.time.day) return { ok: false, why: 'done' };
  take(id, 1); J.standing += n; J.giftDay = S.time.day; logEvent(`Gave the Jade Court a gift of ${item(id)?.name || id}`); return { ok: true, n, tiers: jadeCheck() };
}
function dawn() {
  jadeCheck();   // v0.45.7
  bankDawn();   // v0.45.2
  if (springFestival()) logEvent('Lantern Soak today: hot springs soak deeper, and the lanterns are lit.');   // v0.43.3
  if (marketOn()) logEvent(`Market Day on ${MK().place || 'the plaza'}: ${Math.round((MK().buy || 0) * 100)}% off at the stalls and ${Math.round((MK().sell || 0) * 100)}% more when you sell`);
  followerDawn(); followerLifeCheck();   // v0.43: a pelt she found on the road, a song learned overnight
  estateDawn(); occDawn(); eventDawn(); ringDawn();
  stallIncome();
  lodgeGives(); upgradeDawn();
  smithDawn();
  orderDawn();
  householdGives();
  dogHomeGives();
  investIncome();
  kiriyaDawn();
  payCrew();
  staffDawn();
  ventureProduce();
  ventureDawn();
  const b = S.biz.brewery;
  if (S.owns.brewery && b.manager) runManager(b);
  else if (S.owns.brewery && b.upgrades.includes('contract') && b.ale > 0) {
    const g = b.ale * 6;
    S.stats.sold.ale = (S.stats.sold.ale || 0) + b.ale;
    S.stats.earned += g; S.gold += g;
    emit('contract', { ale: b.ale, gold: g });
    book({ id: 'brewery', kind: 'business', name: 'The Brewery (contract)', made: b.ale, item: 'Ale', revenue: g, cost: 0, restock: 0, cut: 0, profit: g });
    b.ale = 0;
    emit('gold'); checkDeeds();
  }
  closeBooks();
}

// ---------- Crest Box: permanent carried collection, separate from inventory ----------
export const crestAward = id => D.crest.box.awards.find(a => a.id === id);
function syncCrestBox(s) {
  if (!isObj(s.crestBox)) s.crestBox = { awards: [], legacyMarks: [] };
  const box = s.crestBox;
  box.awards = Array.isArray(box.awards) ? box.awards.filter(x => typeof x === 'string') : [];
  box.legacyMarks = Array.isArray(box.legacyMarks) ? box.legacyMarks.filter(x => typeof x === 'string') : [];
  // Deed IDs are authoritative. Keep the deprecated marks array for older readers.
  for (const a of D.crest.box.awards) {
    if (a.deed && s.deeds.includes(a.deed)) box.awards.push(a.id);
  }
  const represented = new Set(D.crest.box.awards.filter(a => a.deed && s.deeds.includes(a.deed)).map(a => a.icon));
  for (const mark of s.crest.marks) if (typeof mark === 'string' && !represented.has(mark)) box.legacyMarks.push(mark);
  // Recover already-qualified skills on import without logging new events.
  for (const a of D.crest.box.awards) {
    if (a.when?.type === 'skill' && levelOf(s.skills[a.when.skill] || 0) >= a.when.level) box.awards.push(a.id);
  }
  box.awards = [...new Set(box.awards)];
  box.legacyMarks = [...new Set(box.legacyMarks)];
}
// Called by trusted game reward handlers only. Future rewards require a deliberate
// catalog change and a real quest/permission gate; the UI cannot award them.
export function grantCrest(id) {
  const a = crestAward(id);
  if (!S || !a || a.future || S.crestBox.awards.includes(id)) return false;
  if (a.deed && !S.deeds.includes(a.deed)) return false;
  if (a.when && !met(a.when)) return false;
  S.crestBox.awards.push(id);
  emit('crest-award', a);
  return true;
}
export function checkSkillCrests() {
  if (!S) return;
  for (const a of D.crest.box.awards) if (a.when && met(a.when)) grantCrest(a.id);
}

// ---------- conditions, deeds, quests ----------
export function met(c) {
  switch (c.type) {
    case 'anySkill': return Object.keys(S.skills).some(k => skillLevel(k) >= c.level);
    case 'skill': return skillLevel(c.skill) >= c.level;
    case 'day': return S.time.day >= c.day;
    case 'owns': return !!S.owns[c.id];
    case 'sold': return (S.stats.sold[c.item] || 0) >= c.count;
    case 'kills': return (S.stats.kills[c.enemy] || 0) >= c.count;
    case 'weaponKills': { const wk = S.stats.weaponKills || {}; return (c.families || [c.family]).every(f => (wk[f] || 0) >= c.count); }
    case 'quest': return !!S.quests[c.id]?.done;
    case 'spell': return S.magic.known.includes(c.id);
    case 'allSpells': return (c.ids || []).every(id => S.magic.known.includes(id));
    case 'guild': return !!S.guilds[c.id];
    case 'estates': return Object.keys(S.estates?.owned || {}).length >= c.count;   // v0.37.4
    case 'party': return (c.ids || []).every(isActive);   // v0.25.4.1: everyone in the list is in your active party at once
    case 'plots': return Object.keys(S.land.plots).length >= c.count;
    case 'furnished': return Object.values(S.land.plots).reduce((n, p) => n + (p.furnish?.length || 0), 0) >= c.count;   // v0.26.3
    case 'parties': return (S.yuhold?.parties || 0) >= c.count;
    case 'built': return Object.values(S.land.plots).some(p => p.done && (!c.id || p.bp === c.id));
    case 'met': return !!S.markbook.met[c.npc];
    case 'standing': return (S.kingdom?.standing || 0) >= c.min;
    case 'flag': return !!S.flags[c.id];
    case 'notFlag': return !S.flags[c.id];   // v0.39.8: a quest that is only offered while a flag is still unset
    case 'duels': return (c.ids || []).filter(i => S.flags['duel_' + i]).length >= (c.count || (c.ids || []).length);   // v0.36.7: Tea Party duels won
    case 'discovered': return (S.discovered || []).includes(c.id);   // v0.21.4: a place you have found
  }
  return false;
}
export function checkDeeds() {
  if (!S) return;
  for (const d of D.crest.deeds) {
    if (S.deeds.includes(d.id) || !met(d.when)) continue;
    S.deeds.push(d.id);
    S.crest.marks.push(d.mark); // legacy compatibility; never rendered on the shield
    grantCrest('deed:' + d.id);
    emit('deed', d);
  }
  checkSkillCrests();
}
// v0.12: a person (or a hall keeper) can say different things as flags change. The first stage whose 'if' flags are all set, 'unless' flags are all clear and 'has' items are in the bag wins.
// v0.25.3.3: does this person have a quest step or story stage to give you right now? Follower chatter and guild nudges must not swallow it.
// v0.46.20: a person can give a run of quests (npc.questChain, in order). npc.quest always points at the first one not finished, so the old single-quest code keeps working.
// ---------- v0.46.27 Terminal mail, the Banking Network wire and the Rune Guild reconstruction (data/runeguild.json build) ----------
export const RGB = () => ({ cost: 1000, minutes: 1440, ...(D.runeguild?.build || {}) });
export const mailList = () => S.mail || [];
export const unreadMail = () => mailList().filter(m => !m.read).length;
export function addMail(id, from, place, subject, body) {   // one letter per id, ever
  S.mail ||= []; if (S.mail.some(m => m.id === id)) return false;
  S.mail.push({ id, from, place, subject, body, day: S.time.day, read: false }); logEvent(`Terminal: new message from ${from}`); emit('mail'); return true;
}
export function readMail(n) { const m = mailList()[n - 1]; if (!m) return null; if (!m.read) { m.read = true; emit('mail'); autosave(); } return m; }
export function runeSync() {   // Benji writes once he has Yu's letter and has drawn the plans
  if (!S?.runeGuild) return;
  if (S.flags.benjiPlansDrawn && !S.runeGuild.offered) {
    S.runeGuild.offered = true; S.flags.runeOffered = true; const t = D.runeguild?.mail?.offer;
    if (t) addMail('rune_offer', t.from, t.place, t.subject, t.body); autosave();
  }
}
export const runeCan = () => !!S.runeGuild?.offered && !S.runeGuild.invested;
export function runeWhy() {
  const R = S.runeGuild; if (!R?.offered) return 'Nobody has asked for an investment yet.'; if (R.invested) return 'The Rune Guild expansion is already paid for.';
  if (S.gold < RGB().cost) return `The expansion costs ${RGB().cost} gold. You have ${S.gold}.`; return '';
}
export function runeInvest(via) {   // via 'wire' (Terminal) or 'person' (Benji at the guild); both set the same state, and the second one is refused
  const why = runeWhy(); if (why) return { ok: false, msg: why };
  const R = S.runeGuild; S.gold -= RGB().cost; S.stats.spent = (S.stats.spent || 0) + RGB().cost; R.invested = true; R.via = via; R.paidAt = nowMin(); R.dueAt = nowMin() + RGB().minutes; S.flags.runeInvested = S.flags.runeBuilding = true;
  logEvent(`Invested ${RGB().cost} gold in the Rune Guild expansion (${via === 'wire' ? 'wire from the Terminal' : 'paid to Benji in person'})`); emit('gold'); emit('rune'); autosave(); return { ok: true, via, dueAt: R.dueAt };
}
export function runeBuildCheck() {
  const R = S.runeGuild; if (!R?.invested || R.built || nowMin() < R.dueAt) return false;
  R.built = true; R.builtDay = S.time.day; S.flags.runeGuildBuilt = true; S.flags.runeBuilding = false; for (const d of D.land?.plots || []) if (d.grant === 'runeGuildBuilt' && !S.land.plots[d.id]) grantPlot(d.id);
  const t = D.runeguild?.mail?.done; if (t) addMail('rune_done', t.from, t.place, t.subject, t.body); logEvent('The Rune Guild expansion is complete'); emit('rune'); checkDeeds(); return true;
}
export const runeStatus = () => { const R = S.runeGuild; return !R?.offered ? 'none' : R.built ? 'built' : R.invested ? 'building' : 'offered'; };
export const runeHoursLeft = () => { const R = S.runeGuild; return R?.invested && !R.built ? Math.max(0, Math.ceil((R.dueAt - nowMin()) / 60)) : 0; };
// ---- the Ruin Recovery Office (data/ruins.json): unsorted finds from chests and bosses, identified by Raina, exchanged at fixed values, and Siara's repeatable contracts
export const RUIN = () => D.ruins || { items: [], table: [], contracts: [], cooldownDays: 3 };
export const ruinRarity = id => RUIN().items.find(i => i.id === id)?.rarity || null;
export function ruinFind(n = 1, chance = 1, rnd = Math.random) {   // a find from a chest or a boss; only once you have met the guild
  if (!S.flags.runeGuildJoined) return 0; let got = 0; for (let i = 0; i < n; i++) if (rnd() < chance) { give('ruin_find', 1); got++; S.ruin.finds++; } if (got) emit('inv'); return got;
}
export function ruinIdentify(n = 1, rnd = Math.random) {
  const out = {}; const t = RUIN().table, tot = t.reduce((a, r) => a + r.w, 0);
  for (let i = 0; i < n && (S.inv.ruin_find || 0) > 0; i++) { take('ruin_find', 1); let x = rnd() * tot, pick = t[t.length - 1]; for (const r of t) { x -= r.w; if (x < 0) { pick = r; break; } } give(pick.id, 1); out[pick.id] = (out[pick.id] || 0) + 1; S.ruin.identified++; }
  if (Object.keys(out).length) { emit('inv'); autosave(); } return out;
}
export function ruinContractWhy(c) {
  const day = S.time.day, last = S.ruin.cd[c.id]; if (last != null && day - last < RUIN().cooldownDays) return `Done. Again in ${RUIN().cooldownDays - (day - last)} day${RUIN().cooldownDays - (day - last) === 1 ? '' : 's'}`;
  if (c.items) { const h = c.items.reduce((a, i) => a + (S.inv[i] || 0), 0); return h >= c.n ? '' : `Needs ${c.n} ${c.what || 'trophy'}${c.n === 1 ? '' : 's'} (you have ${h})`; }   // v0.46.34: hunting contracts
  const have = RUIN().items.filter(i => i.rarity === c.rarity).reduce((a, i) => a + (S.inv[i.id] || 0), 0); return have >= c.n ? '' : `Needs ${c.n} ${c.rarity} find${c.n === 1 ? '' : 's'} (you have ${have})`;
}
export function ruinDeliver(id) {
  const c = RUIN().contracts.find(x => x.id === id); if (!c || ruinContractWhy(c)) return 0;
  let need = c.n, gold = c.gold; const pool = c.items ? c.items.map(id => ({ id, value: item(id)?.value || 0 })) : RUIN().items.filter(i => i.rarity === c.rarity); for (const i of pool.sort((a, b) => a.value - b.value)) { const k = Math.min(need, S.inv[i.id] || 0); if (k) { take(i.id, k); gold += i.value * k; need -= k; } }
  S.gold += gold; S.stats.earned += gold; S.ruin.cd[c.id] = S.time.day; S.ruin.exchanged++; if (c.find) ruinFind(c.find, 1); logEvent(`Filled the ${c.name} contract for ${gold} gold`); emit('gold'); autosave(); return gold;
}
export function syncQuestChains() {
  harvestSync(); runeSync();   // the latest case that is open to you and not finished, else the first unfinished one, else the last
  for (const n of D.npcs?.npcs || []) if (n.questChain) { const open = id => { const q = D.quests?.quests?.find(x => x.id === id); return q && !S.quests?.[id]?.done && (S.quests?.[id] || questAvailable(q)); }; n.quest = [...n.questChain].reverse().find(open) || n.questChain.find(id => !S.quests?.[id]?.done) || n.questChain[n.questChain.length - 1]; }
}
export function npcQuestAction(n) {
  if (!n) return false;
  syncQuestChains();
  if (npcStage(n)) return true;
  const q = n.quest && D.quests?.quests?.find(x => x.id === n.quest); if (!q) return false;
  const st = S.quests?.[q.id];
  if (st?.done) return false;
  if (!st) return questAvailable(q);
  const step = q.steps?.[st.step];
  return !!step && !step.wait;
}
export const npcStage = n => (n?.stages || []).find(st => (st.if || []).every(f => S.flags[f]) && !(st.unless || []).some(f => S.flags[f]) && Object.entries(st.has || {}).every(([k, v]) => questMaterialCount(k) >= v) && (!st.needGold || S.gold >= st.needGold) && (!st.needRune || (st.needRune === 'offered' ? runeCan() : st.needRune === 'building' ? runeStatus() === 'building' : runeStatus() === st.needRune)) && (!st.every || S.time.day - (S.stageAt?.[st.every.key] ?? -9999) >= st.every.days) && (st.minStanding || 0) <= (S.kingdom?.standing || 0) && (st.minKills || 0) <= totalKills() && (st.minRescues || 0) <= rescuesDone() && (!st.guild || !!S.guilds[st.guild]) && (st.party || []).every(isActive) && (!st.atQuest || (S.quests[st.atQuest[0]] && !S.quests[st.atQuest[0]].done && S.quests[st.atQuest[0]].step === st.atQuest[1])) && Object.entries(st.minBeast || {}).every(([k, v]) => bfStanding(k) >= v) && Object.entries(st.minBest || {}).every(([k, v]) => (S.bards?.best?.[k] || 0) >= v) && (!st.minAffection || (S.markbook.met[n.id]?.affection || 0) >= st.minAffection) && Object.entries(st.minSkill || {}).every(([k, v]) => skillLevel(k) >= v));
// v0.46.29 political endorsements (Reno and Ivan): a separate one-time payment after recruitment, tracked per person
export function endorseWhy(id) {
  const f = followerDef(id), e = f?.endorse; if (!e) return 'Not available'; if (S.followers.endorsed?.[id]) return 'Already endorsed';
  if (!S.followers.paid?.[id]) return 'Recruit them first'; if (S.gold < e.cost) return `Needs ${e.cost} gold (you have ${S.gold})`; return '';
}
export function endorse(id) { if (endorseWhy(id)) return false; const e = followerDef(id).endorse; S.gold -= e.cost; (S.followers.endorsed ||= {})[id] = true; S.flags[e.flag] = true; logEvent(`${npcInfo(id).name} endorsed your claim (${e.cost} gold)`); emit('gold'); autosave(); return true; }
export function tally(key, n, flag) { const t = (S.tally ||= {}); t[key] = (t[key] || 0) + 1; if (t[key] >= n && flag) { S.flags[flag] = true; questWaitCheck(); } return t[key]; }   // v0.46.29: "defeat N of them" for quests
// v0.46.30 stages with choices (the Disputed Estate): data `choices: [{ id, label, sub, if, needGold, gold, set, lines, grantPlot, toast }]`. A choice whose `if` flags are not met is hidden; one you cannot afford is refused without charging.
export const stageChoices = st => (st?.choices || []).filter(c => (c.if || []).every(f => S.flags[f]) && !(c.unless || []).some(f => S.flags[f])).map(c => ({ ...c, label: fillName(c.label), sub: c.sub ? fillName(c.sub) : c.sub }));
export function applyChoice(st, id, n) {
  const c = (st.choices || []).find(x => x.id === id), name = n?.name || '';
  if (!c || (c.if || []).some(f => !S.flags[f])) return { ok: false, lines: [[name, 'That is not open to you.']] };
  if (c.needGold && S.gold < c.needGold) return { ok: false, lines: [[name, `That costs ${c.needGold} gold, and you have ${S.gold}. Come back when you can.`]] };
  if (c.needGold) { S.gold -= c.needGold; emit('gold'); } if (c.reward) { S.gold += c.reward; emit('gold'); }
  for (const f of c.set || []) S.flags[f] = true; for (const [k, v] of Object.entries(c.give || {})) give(k, v); if (c.grantPlot) grantPlot(c.grantPlot);
  if (c.startQuest && !S.quests[c.startQuest] && quest(c.startQuest)) acceptQuest(quest(c.startQuest));
  if (c.kiriya) kiriyaNote(c.kiriya);
  if (c.log) logEvent(fillName(c.log)); questWaitCheck(); emit('quest'); autosave(); return { ok: true, lines: (c.lines || []).map(l => Array.isArray(l) ? [l[0], fillName(l[1])] : fillName(l)), toast: c.toast };
}
export const totalKills = () => Object.values(S.stats.kills || {}).reduce((a, b) => a + b, 0);
export const fillName = t => String(t).replace(/\{house\}/g, S.house || '').replace(/\{charge\}/g, 'crest').replace(/\{perDay\}/g, () => kiriyaStanding().toLocaleString('en-US'));
// v0.12.1: the Alder Archive reads your crest's history out of data/archive.json
export function crestStory() {
  const A = D.archive; if (!A) return [];
  const f = t => String(t).replace(/\{house\}/g, S.house || '');
  return [f(A.intro), A.charges[S.crest.charge], A.divisions[S.crest.division || S.crest.shape] || A.divisions.plain, f(A.closing)].filter(Boolean).map(String);
}
export const stageLines = st => [...st.lines, ...(st.history ? crestStory() : [])].map(l => Array.isArray(l) ? [l[0], fillName(l[1])] : fillName(l));   // v0.25.4.1: a line can be [speaker, text]
export const standing = () => S.kingdom?.standing || 0;
export const landTitles = () => (D.land?.plots || []).filter(p => p.title && S?.land?.plots?.[p.id]).map(p => p.title);   // v0.42.7: a deed can grant a title (Lord of Deepstone)
export const standingTitle = () => [S?.crowns?.claimed && S.crowns.title ? `${standingTitleBase()}, ${S.crowns.title}` : standingTitleBase(), ...landTitles()].join(', ');
const standingTitleBase = () => dukeTitle() ? dukeTitle() : S.flags?.knighted ? 'Knight of the Oath' : (D.archive?.titles || []).find(([min]) => standing() >= min)?.[1] || 'Stranger to Aldermark';
// v0.42.6: Ilsa Brightvein gifts a piece of jewelry with its own enchantment every few days (data: jeweler.json). When all are given she cuts you a gem purse instead.
export function jewelerGift() {
  const J = D.jeweler, rec = (S.jeweler ||= { n: 0, given: [], text: '' }); if (!J) return null;
  const next = J.pieces.find(p => !rec.given.includes(p.gear));
  if (!next) { const gold = J.afterAll?.gold || 150; S.gold += gold; emit('gold'); rec.n++; rec.text = `Ilsa gave you a purse of ${gold} gold`; logEvent(rec.text); return { gold }; }
  rec.given.push(next.gear); rec.n++; const r = giveGear(next.gear), g = gearDef(next.gear);
  rec.text = `${g?.name || next.gear}: ${next.text}`; logEvent(`Ilsa Brightvein gave you the ${g?.name}`); return { gear: next.gear, text: next.text };
}
export const jewelerToast = () => S.jeweler?.text || '';
export function applyStage(st, n) {
  if (st.payRune) { const r = runeInvest('person'); if (!r.ok) return false; }   // v0.46.27: Benji takes the 1,000 gold in person (the same state the Terminal wire sets)
  if (Object.entries(st.take || {}).some(([k,v])=>questMaterialCount(k)<v)) return false;
  if (n && st.bond) { const m = rel(n.id); if (m) { m.bond[st.bond] = true; m.bond[st.bond + 'Day'] = S.time.day; } }
  if (n && st.affection) { const m = S.markbook.met[n.id]; if (m) m.affection = Math.min(100, m.affection + st.affection); }
  for (const [k, v] of Object.entries(st.xp || {})) addXp(k, v);
  for (const f of st.set || []) S.flags[f] = true;
  for (const [k, n] of Object.entries(st.take || {})) takeQuestMaterial(k, n);
  for (const [k, n] of Object.entries(st.give || {})) give(k, n);   // v0.33: a stage can hand items over (the dive set and the shore key)
  if (st.gold) { S.gold += st.gold; emit('gold'); }
  if (st.weapon) giveWeapon(st.weapon, 'quest');
  if (st.spell) { if (!S.magic.entries.includes(st.spell)) S.magic.entries.push(st.spell); if (learnSpell(st.spell) === 'ok') { S.magic.active ||= st.spell; logEvent(`Learned ${spell(st.spell)?.name}`); } }   // v0.23: a teacher can teach a spell
  if (st.standing) { S.kingdom ||= { standing: 0 }; S.kingdom.standing = Math.min(100, S.kingdom.standing + st.standing); }
  if (st.log) logEvent(fillName(st.log));
  if (st.startQuest && !S.quests[st.startQuest] && quest(st.startQuest)) acceptQuest(quest(st.startQuest));
  if (st.kiriya) kiriyaNote(st.kiriya);
  if (st.every) (S.stageAt ||= {})[st.every.key] = S.time.day;
  if (st.jeweler) jewelerGift();
  if (st.crowns) claimCrowns();
  questWaitCheck(); checkDeeds(); autosave(); return true;
}
// v0.12.4: your hero's look. data/sprites.json holds the two Sunblade bases; S.look holds your small changes. The crest colours become the armour colours.
export const lookData = () => D.sprites?.look || {};
// v0.28 Character DNA: one pure function turns the look and the crest into the hero recipe, for the creator preview and for the game alike.
export function heroRecipeFor(look, crest, name) {
  const base = D.sprites?.hero?.[look?.gender === 'female' ? 'female' : 'male']; if (!base) return null;
  const r = JSON.parse(JSON.stringify(base)), L = look || {};
  for (const k of ['hairstyle', 'hair', 'skin', 'body', 'headwear']) if (L[k]) r[k] = L[k];
  r.primary = crest?.c1 || r.primary; r.accent = crest?.c2 && crest.c2 !== crest.c1 ? crest.c2 : r.accent; r.name = name || 'Hero'; r.prop = 'none';
  return r;
}
export function heroRecipe() { const r = heroRecipeRaw(); if (!r) return r; const o = outfitPatch('you'); if (o) { Object.assign(r, o); delete r.costume; } return r; }   // v0.42.1: the worn outfit set
export function heroRecipeRaw() {
  const base = D.sprites?.hero?.[S.look?.gender === 'female' ? 'female' : 'male']; if (!base) return null;
  const r = JSON.parse(JSON.stringify(base)), L = S.look || {};
  for (const k of ['hairstyle', 'hair', 'skin', 'body', 'headwear']) if (L[k]) r[k] = L[k];
  const fc = slot => { const id = S.gear?.[slot], g = id && gearDef(id); return g?.fashion ? fashionColor(id) : null; };   // v0.16.6: worn fashion shows on the hero
  const fa = fc('armor'), fcape = fc('cape');
  r.primary = S.crest.c1 || r.primary; r.accent = S.crest.c2 && S.crest.c2 !== S.crest.c1 ? S.crest.c2 : r.accent; r.name = S.hero || 'Hero'; r.prop = 'none'; if (fa) r.primary = fa; else if (fcape) r.accent = fcape;   // the main character carries no weapon sprite
  return r;
}
export function setLook(k, v) {
  S.look ||= { gender: 'male', hairstyle: '', hair: '', skin: '', body: '', headwear: '' };
  if (k === 'gender') { if (!['male', 'female'].includes(v)) return false; S.look.gender = v; S.look.hairstyle = ''; S.look.body = ''; S.look.headwear = ''; }
  else if (['hairstyle', 'hair', 'skin', 'body', 'headwear'].includes(k)) S.look[k] = v; else return false;
  emit('look'); autosave(); return true;
}
// v0.12.5: houses and curses. Pure reads of flags; nothing new is saved.
export function houseStatus() {
  return (D.houses?.houses || []).map(h => {
    const q = h.quest;
    const c = h.curse && { name: h.curse.name, text: h.curse.text, state: S.flags[h.curse.brokenFlag] ? 'broken' : S.flags[h.curse.rite] ? 'rite' : 'active' };
    return { id: h.id, name: h.name, crest: h.crest, honest: !!h.honest, who: h.who, quest: { title: q.title, hint: q.hint, state: S.flags[q.doneFlag] ? 'done' : S.flags[q.startFlag] && q.startFlag !== 'kingMet' ? 'active' : 'unseen' }, curse: c };
  });
}
// v0.12.6 animals: farm animals are tended once a day on your own land; wild ones can be hunted. Data in data/animals.json.
export const animalDef = id => D.animals?.animals?.[id];
export const ownsLand = () => Object.keys(S.land?.plots || {}).length > 0;
export function tendWhy(uid, species) {
  const a = animalDef(species); if (!a || a.kind !== 'farm') return 'Not a farm animal';
  if (D.animals.landNeeded && !ownsLand()) return 'Own a plot of land first';
  if ((S.animals.tended[uid] || 0) >= S.time.day) return 'Already tended today';
  return '';
}
export function tendAnimal(uid, species) {
  if (tendWhy(uid, species)) return null;
  const a = animalDef(species), t = a.tend; S.animals.tended[uid] = S.time.day;
  addXp('farming', 3);
  let got = null;
  if (t.item && (t.chance === undefined || Math.random() < t.chance)) { give(t.item, t.n); got = { item: t.item, n: t.n }; logEvent(`Tended a ${a.name.toLowerCase()}: +${t.n} ${item(t.item)?.name || t.item}`); }
  emit('inv'); checkDeeds(); autosave(); return got || { item: null, n: 0 };
}
// ---------- v0.44 Hunting (data/hunting.json): the Hunt button, the Hunting skill and its perks ----------
export const HN = () => D.hunting || { perks: [], text: {}, xp: {} };
export const huntingOn = () => campingOn();   // the Camping and Hunting add-on; off = the old Act-button hunt
export const huntPerks = () => { const lv = skillLevel('hunting'); return HN().perks.filter(p => lv >= p.level); };
export const huntPerkNext = () => { const lv = skillLevel('hunting'); return HN().perks.find(p => p.level > lv) || null; };
export const huntPerk = (field, how = 'sum', base = 0) => { const v = huntPerks().map(p => p[field]).filter(x => x !== undefined); return !v.length ? base : how === 'min' ? Math.min(...v) : how === 'max' ? Math.max(...v) : v.reduce((a, b) => a + b, 0); };
export const huntFleeMult = () => huntingOn() ? huntPerk('fleeMult', 'min', 1) : 1;
export const huntRange = w => w.ranged ? w.reach + (huntingOn() ? huntPerk('rangeBonus') : 0) : (HN().rangeMelee || 58);
export function huntDamage(clean) {   // one hunting hit: your weapon's damage, plus perks when the add-on is on
  const hit = weaponDamage(Math.random, { hunt: true }); let d = hit.dmg;
  if (huntingOn()) { d *= 1 + huntPerk('dmgMult'); if (clean) d *= huntPerk('cleanMult', 'max', 1); }
  return { dmg: Math.max(1, Math.round(d)), crit: !!hit.crit };
}
export const rareIds = () => Object.entries(D.animals?.animals || {}).filter(([, a]) => a.rare).map(([id]) => id);
export const trackRange = () => (huntingOn() ? huntPerk('trackRange', 'max', D.animals?.tracks?.range || 40) : 0);
export function huntJournal() {   // every wild animal: what you have hunted, and where the rare ones are once you have found their tracks
  return Object.entries(D.animals?.animals || {}).filter(([, a]) => a.kind === 'wild').map(([id, a]) => {
    const kills = S.stats.kills[id] || 0, found = kills > 0 || !!S.hunt?.tracked?.[id];
    return { id, name: a.name, kills, rare: !!a.rare, hint: a.rare ? (found ? a.hint : 'Not found yet. Keep hunting; rare game leaves tracks.') : '', found };
  }).sort((x, y) => (y.rare - x.rare) || x.name.localeCompare(y.name));
}
export function noteTracks(kind) { const h = (S.hunt ||= { tracked: {}, slain: {} }); if (h.tracked[kind] === S.time.day) return false; h.tracked[kind] = S.time.day; return true; }
// v0.45.4 Wildlife Collection: watch-only animals are photographed, never hunted
export function photograph(id) {
  const a = animalDef(id); if (!a || a.kind !== 'watch') return null; const W = (S.wildlife ||= { seen: {} }), first = !W.seen[id]; W.seen[id] = (W.seen[id] || 0) + 1;
  if (first) { S.gold += D.animals.photo?.gold || 0; logEvent(`Photographed ${a.name}`); emit('gold'); } emit('wildlife'); autosave(); return { first, name: a.name, count: W.seen[id] };
}
export const wildlifeList = () => Object.entries(D.animals?.animals || {}).filter(([, a]) => a.kind === 'watch').map(([id, a]) => ({ id, name: a.name, blurb: a.blurb, seen: S.wildlife?.seen?.[id] || 0 }));
export function huntPerkLine() {
  const n = huntPerkNext(), got = huntPerks();
  return (got.length ? 'Perks: ' + got.map(p => p.name).join(', ') + '. ' : 'No perks yet. ') + (n ? `Next at level ${n.level}: ${n.name}, ${n.text.toLowerCase()}` : 'Every perk earned.');
}
export function huntDrops(species, clean = false) {
  const a = animalDef(species), out = [], on = huntingOn();
  for (const dr of a?.drops || []) {
    let ch = dr.chance; if (on && ch !== undefined && ch <= 0.5) ch = Math.min(1, ch * huntPerk('rareMult', 'max', 1));
    if (ch === undefined || Math.random() < ch) {
      let n = dr.n; if (on && /^(hide|[a-z_]*pelt)$/.test(dr.item)) n += huntPerk('hideBonus');
      if (on && /^(venison|rabbit_meat|raw_meat)$/.test(dr.item) && Math.random() < huntPerk('meatChance')) n += 1;
      give(dr.item, n); out.push({ item: dr.item, n });
    }
  }
  const firstKill = !(S.stats.kills[species] > 0); S.stats.kills[species] = (S.stats.kills[species] || 0) + 1; if (a?.rare) { (S.hunt ||= { tracked: {}, slain: {} }).slain[species] = S.time.day; out.rare = true; out.first = firstKill; }
  if (on) { const x = HN().xp || {}, before = skillLevel('hunting'); addXp('hunting', Math.round(((x.base || 5) + (a?.hp || 1) * (x.perHp || 1.5) + (clean ? x.cleanBonus || 0 : 0)) * (a?.xpMult || 1))); if (skillLevel('hunting') > before) { const pk = HN().perks.find(p => p.level === skillLevel('hunting')); logEvent(`Hunting level ${skillLevel('hunting')}${pk ? ': ' + pk.name : ''}`); emit('huntlevel', pk); } }
  else addXp('melee', 2);
  if (a?.rare && !S.flags.huntMaster && rareIds().every(id => S.stats.kills[id] > 0)) { const M = D.animals.master; S.flags.huntMaster = true; S.gold += M.gold; give(M.item, 1); addXp('hunting', M.xp); logEvent('Became a Master Hunter'); out.master = M.text; emit('gold'); }
  if (out.length) logEvent(`Hunted a ${a.name.toLowerCase()}`);
  emit('inv'); checkDeeds(); autosave(); return out;
}
export function setLumenHuman(on) { S.familiar.human = !!on; emit('lumenform'); autosave(); return S.familiar.human; }
export const quest = id => D.quests.quests.find(q => q.id === id);
export function questAvailable(q) {
  const st = S.quests[q.id];
  if (st) return !st.done;
  return q.requiresAll ? q.appearsWhen.every(met) : q.appearsWhen.some(met);
}


// ---------- v0.14.1: boss dungeons (data/bosses.json, geometry in world.json dungeons[]) ----------
export const bossDefs = () => (D.bosses?.bosses || []).filter(b => bossLive(b, VERSION));
export const bossDef = id => bossDefs().find(b => b.id === id);
export const dungeonDefs = () => (D.world.dungeons || []).filter(d => d.walkIn || bossDefs().some(b => b.dungeon === d.id));   // v0.38.4: a walk-in dungeon (Alex's Lair) has no boss fight yet
export const dungeonDef = id => dungeonDefs().find(d => d.id === id);
export const bossOf = dungeonId => bossDefs().find(b => b.dungeon === dungeonId);
export function dungeonAtTile(tx, ty) {          // which dungeon block a tile belongs to (the blocks are 30 wide and 22 tall)
  for (const d of D.world.dungeons || []) { const [ox, oy] = d.origin; if (tx >= ox && tx < ox + (d.size?.[0] || 30) && ty >= oy && ty < oy + (d.size?.[1] || 22)) return d.id; }
  return null;
}
export function propertyList() {                            // v0.38.15: everything you own that is a home, plot or estate, and what it earns each morning
  const out = [], pn = id => D.world.places.find(p => p.id === id)?.name || id;
  for (const [id, p] of Object.entries(S.land?.plots || {})) {
    const def = plotDef(id); if (!def) continue; const bp = p.bp && blueprint(p.bp), up = (p.up || []).map(upgradeDef).filter(Boolean);
    const gold = (bp?.income || 0) + up.reduce((a, u) => a + (u.income || 0), 0), items = {};
    for (const src of [bp?.gives, ...up.map(u => u.gives)]) for (const [k, n] of Object.entries(src || {})) items[k] = (items[k] || 0) + n;
    out.push({ kind: !bp ? 'land' : bp.castle ? 'castle' : 'home', id, name: def.name, where: pn(def.place), status: p.done ? 'Built' : bp ? 'Being built' : 'Bare land', gold: [gold, gold], items, beds: def.beds || 0, ups: up.length, dest: id, home: homeFor(null, id)?.id || null });
  }
  for (const id of estateIds()) { const d = estateDef(id), e = S.estates.owned[id]; out.push({ kind: 'estate', dest: 'estate:' + id, id, name: d.estate, where: `Kingdom ${d.kingdom}`, status: 'Golden Society estate', gold: d.gold, items: {}, lifetime: e.lifetime || 0, home: homeFor(id)?.id || null }); }
  return out;
}
// ---------- Living Estates (v0.38.16): followers who live at a home with an interior, inside or outside ----------
export const HOME_CAP = { estate: { in: 10, out: 5 }, family: { in: 5, out: 3 } };
export const homeDest = h => h.estate ? 'estate:' + h.estate : h.plot;
export const homeCap = h => h.estate ? HOME_CAP.estate : HOME_CAP.family;
export const homeOfDest = d => d ? (String(d).startsWith('estate:') ? homeFor(String(d).slice(7)) : homeFor(null, d)) : null;
export const residentWhere = id => S.household?.where?.[id] === 'in' ? 'in' : 'out';
export const residentsOf = h => Object.entries(S.followers.waiting).filter(([, d]) => d === homeDest(h)).map(([id]) => ({ id, name: npcInfo(id)?.name || id, where: residentWhere(id) })).sort((a, b) => a.id < b.id ? -1 : 1);
export const homeOwned = h => h.estate ? estateOwned(h.estate) : !!S.land?.plots?.[h.plot]?.done;
export function residentCandidates(h) {                      // followers you have recruited, in the party or waiting somewhere, who do not already live here
  const ids = new Set([...S.followers.party, ...Object.keys(S.followers.waiting)]);
  return [...ids].filter(id => followerDef(id) && npcInfo(id) && S.followers.waiting[id] !== homeDest(h)).map(id => ({ id, name: npcInfo(id).name, at: S.followers.waiting[id] || null }));
}
export function householdAssign(id, h, where) {
  if (!homeOwned(h)) return { ok: false, msg: 'You do not own that home yet.' };
  if (!followerDef(id) || !npcInfo(id)) return { ok: false, msg: 'They cannot live there.' };
  if (!S.followers.party.includes(id) && !S.followers.waiting[id]) return { ok: false, msg: 'They have to join you first.' };
  where = where === 'in' ? 'in' : 'out'; const cap = homeCap(h)[where];
  if (residentsOf(h).filter(r => r.where === where && r.id !== id).length >= cap) return { ok: false, msg: `${h.name} has no more room ${where === 'in' ? 'inside' : 'outside'} (${cap} at most).` };
  S.followers.party = S.followers.party.filter(x => x !== id); S.followers.waiting[id] = homeDest(h); S.household.where[id] = where;
  logEvent(`${npcInfo(id).name} moved ${where === 'in' ? 'into' : 'to live at'} ${h.name}`); emit('followers'); autosave();
  return { ok: true, msg: `${npcInfo(id).name} now lives ${where === 'in' ? 'inside' : 'outside'} at ${h.name}.` };
}
export function residentRejoin(id) {
  const why = recruitWhy(id); if (why && !(S.followers.waiting[id] && why === 'Already with you')) return { ok: false, msg: why };
  if (!joinParty(id)) return { ok: false, msg: recruitWhy(id) || 'They cannot join right now.' }; delete S.household.where[id]; return { ok: true, msg: `${npcInfo(id).name} rejoined the party.` };
}
// v0.38.22: a resident can be given an activity of their own; 'auto' follows the hour
export const ACTS = { sit: { room: 'Parlor', verb: 'sitting on the sofa', sym: '♥', label: 'Sit and relax' }, read: { room: 'Front hall', verb: 'reading', sym: '✎', label: 'Read' }, cook: { room: 'Parlor', verb: 'cooking by the hearth', sym: '♨', label: 'Cook' }, train: { room: 'theme', verb: 'training', sym: '⚔', label: 'Train' }, nap: { room: 'Bedroom', verb: 'napping', sym: 'z', label: 'Nap' } };
export const residentAct = id => ACTS[S.household?.activity?.[id]] || null;
export function residentActSet(id, a) { if (!S.household) return false; if (a && ACTS[a]) S.household.activity[id] = a; else delete S.household.activity[id]; autosave(); return true; }
const HOURS = [[22, 'Bedroom'], [19, 'Parlor'], [17, 'Front hall'], [14, 'theme'], [12, 'Parlor'], [9, 'theme'], [6, 'Parlor'], [0, 'Bedroom']];
// Allocate indoor residents together so activity changes never reuse another person's tile.
const residentSlotCache = new Map();
export function residentSlot(id) {
  const d = S.followers.waiting[id], h = residentWhere(id) === 'in' ? homeOfDest(d) : null; if (!h) return null;
  const hr = Math.floor((S.time.min % 1440) / 60), mates = residentsOf(h).filter(r => r.where === 'in');
  const key = JSON.stringify([h.id, hr, S.household.ver?.[h.id], S.household.decor?.[h.id], mates.map(r => [r.id, S.household.activity?.[r.id]])]);
  const cached = residentSlotCache.get(h.id);
  if (cached?.state === S && cached.key === key) return cached.slots.get(id) || null;
  const [ox, oy] = h.origin, used = [], slots = new Map();
  const available = room => {
    const [x0, y0, x1, y1] = room.rect, out = [];
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      if (D.world.rows[oy + y]?.[ox + x] !== 'P') continue;
      if ((h.furniture || []).some(f => f.solid && x >= f.x && x < f.x + f.w && y >= f.y && y < f.y + f.h)) continue;
      if ((h.slots || []).some(sl => S.household.decor?.[h.id]?.[sl.id] && sl.x === x && sl.y === y)) continue;
      if (h.features?.some(f => Math.hypot(f.x - x, f.y - y) < 1)) continue;
      if (Math.hypot(h.enter[0] - ox - x, h.enter[1] - oy - y) < 1.5) continue;
      out.push({ x, y, room: room.name });
    }
    return out;
  };
  const roomTiles = new Map(h.rooms.map(r => [r.name, available(r)]));
  for (const r of mates) {
    const chosen = residentAct(r.id), name = chosen ? chosen.room : HOURS.find(([from]) => hr >= from)[1];
    const preferred = name === 'theme' ? h.rooms[2] : h.rooms.find(room => room.name === name);
    const candidates = [...(roomTiles.get(preferred?.name) || []), ...h.rooms.filter(room => room !== preferred).flatMap(room => roomTiles.get(room.name) || [])];
    const t = candidates.find(t => used.every(q => Math.hypot(q.x - t.x, q.y - t.y) >= 1.5)) || candidates.find(t => used.every(q => q.x !== t.x || q.y !== t.y));
    if (!t) continue;
    used.push(t); slots.set(r.id, { home: h, room: t.room, x: (ox + t.x) * 32 + 16, y: (oy + t.y) * 32 + 20 });
  }
  residentSlotCache.set(h.id, { state: S, key, slots }); return slots.get(id) || null;
}
export function residentLocation(id) {
  const h = homeOfDest(waitingAt(id)); if (!h) return 'Waiting at property';
  return residentWhere(id) === 'in' ? `Inside: ${residentSlot(id)?.room || 'front hall'}` : 'Outside: estate grounds';
}
// ---------- Household bonds (v0.38.23): time together with someone who lives at your home. Extends the existing kinship and romance meter; no new meter ----------
export const BONDS = () => D.bonds || { activities: [], dailyEach: 1, dailyMax: 3 };
const bondDay = id => { const b = (HH().bond[id] ||= { day: 0, done: [] }); if (b.day !== S.time.day) { b.day = S.time.day; b.done = []; } return b; };
export function bondOptions(id) {
  const kind = bondKind(id) || 'friend', hr = Math.floor((S.time.min % 1440) / 60), B = BONDS(), done = bondDay(id).done, where = residentWhere(id);
  return B.activities.map(a => {
    let why = '';
    if (a.bond === 'romance' && kind !== 'romance') why = 'Romance only';
    else if (a.role && followerDef(id)?.role !== a.role) why = 'For fighters';
    else if (hr < a.hours[0] || hr >= a.hours[1]) why = `Best between ${a.hours[0]}:00 and ${a.hours[1] % 24}:00`;
    else if (a.outdoors && where !== 'out') why = 'Needs the garden (outside residents)';
    else if (done.includes(a.id)) why = 'Done today';
    else if (done.length >= B.dailyMax) why = 'Enough for one day';
    else if (a.cost && S.gold < a.cost) why = `Needs ${a.cost} gold`;
    return { ...a, ok: !why, why };
  });
}
export function bondDo(id, actId) {
  const o = bondOptions(id).find(a => a.id === actId); if (!o) return { ok: false, msg: 'No such activity.' }; if (!o.ok) return { ok: false, msg: o.why };
  const m = rel(id); if (!m) return { ok: false, msg: 'You have not met them.' }; const kind = bondKind(id) || 'friend', n = npcInfo(id), first = n.name.split(' ')[0];
  if (o.cost) { S.gold -= o.cost; emit('gold'); } bondDay(id).done.push(actId);
  const before = m.affection; m.affection = Math.min(100, m.affection + o.aff); const gain = m.affection - before; m.travel.actualDays += 0;
  if (o.skill) addXp(o.skill, o.xp || 10); if (kind !== 'friend') addXp(kind, 12);
  if (o.heal) S.hp = Math.min(S.maxHp, S.hp + Math.round(S.maxHp * o.heal));
  const pool = o.say[kind] || o.say.romance || Object.values(o.say)[0], lines = pool.map(l => l.replace(/\{n\}/g, first));
  logEvent(`${o.label.replace(/ \(.*$/, '')} with ${n.name}`); emit('followers'); autosave();
  return { ok: true, msg: `${first}: +${gain} affection`, lines, gain, kind };
}
// ---------- Household occupations (v0.38.24): people at your homes can hold a job. Output only reuses existing rules ----------
export const OCC = () => D.occupations || { jobs: [], bardIds: [] };
export const jobDef = id => OCC().jobs.find(j => j.id === id) || null;
export const jobOf = id => jobDef(HH().job[id]);
export function jobFit(id, jobId, h) {                                   // can this person do this job at this home? returns '' or the reason
  const j = jobDef(jobId), f = followerDef(id); if (!j || !f) return 'No such job.';
  if (j.estatesOnly && !h.estate) return 'Only at a Golden Society estate.';
  if (j.fit.includes('bard') && !(OCC().bardIds.includes(id) || bardDef(id))) return 'Not a performer.';
  if (!j.fit.includes('any') && !j.fit.includes('bard') && !j.fit.includes(f.role)) return `Not suited (${f.roleLabel || f.role}).`;
  return '';
}
export function jobSet(id, jobId) {
  const dest = S.followers.waiting[id], h = homeOfDest(dest); if (!h || !homeOwned(h)) return { ok: false, msg: 'They have to live at one of your homes.' };
  if (!jobId) { delete HH().job[id]; autosave(); return { ok: true, msg: 'No job now.' }; }
  const why = jobFit(id, jobId, h); if (why) return { ok: false, msg: why };
  const taken = residentsOf(h).find(r => r.id !== id && HH().job[r.id] === jobId); if (taken) return { ok: false, msg: `${taken.name} already is the ${jobDef(jobId).name.toLowerCase()} here.` };
  HH().job[id] = jobId; logEvent(`${npcInfo(id).name} became ${h.name}'s ${jobDef(jobId).name.toLowerCase()}`); autosave(); return { ok: true, msg: `${npcInfo(id).name} is now the ${jobDef(jobId).name.toLowerCase()}.` };
}
export const jobHolder = (h, jobId) => residentsOf(h).find(r => HH().job[r.id] === jobId) || null;
export const stewardMult = estateId => { const h = homeFor(estateId); return h && jobHolder(h, 'steward') ? jobDef('steward').mult : 1; };
function occDawn() {
  if (!S.household) return; const rep = [];
  for (const h of interiors()) { if (!homeOwned(h)) continue;
    for (const r of residentsOf(h)) { const j = jobOf(r.id); if (!j) continue; const first = r.name.split(' ')[0];
      if (j.id === 'cook') { const n = Math.min(j.grain, S.inv.grain || 0); if (n > 0) { take('grain', n); give('bread', n); rep.push(`${first} baked ${n} bread`); } }
      else if (j.id === 'gardener') { const n = waterAll(); if (n) rep.push(`${first} watered ${n} bed${n > 1 ? 's' : ''}`); }
      else if (j.id === 'guard') { let n = 0; for (const p of Object.values(S.land.plots)) if (p.damaged) { p.damaged = false; n++; } rep.push(n ? `${first} repaired ${n} building${n > 1 ? 's' : ''}` : `${first} kept watch: all quiet`); }
      else if (j.id === 'librarian') { addXp('stewardship', j.xp); rep.push(`${first} sorted the records`); }
      else if (j.id === 'bard') { for (const o of residentsOf(h)) { const m = S.markbook.met[o.id]; if (m) m.affection = Math.min(100, m.affection + j.aff); } rep.push(`${first} played for the house`); }
      else if (j.id === 'stable' && S.mounts.horse) { const hs = S.mounts.horse; hs.fed = { day: S.time.day, n: horseCfg().feedPerDay || 3 }; hs.bond = Math.min(100, hs.bond + j.bond); rep.push(`${first} fed ${hs.name}`); } } }
  if (rep.length) logEvent('Household report: ' + rep.join(', ')); emit('followers');
}
// ---------- Household events (v0.38.26): small things that happen at your homes; one waits for you every few days ----------
export const HEV = () => D.hevents || { events: [], everyDays: 3, expireDays: 6, chance: 0.6 };
export function eventWho(h, ev) {                              // the resident who fits an event, or null when it cannot happen here
  const n = ev.need || {}, rs = residentsOf(h); if (n.group) { const grp = n.group === 'sisters' ? ['The Kingswell sisters', 'The Highgarden sisters'] : [n.group], mem = grp.flatMap(g => D.golden?.groups?.[g] || []); return rs.filter(r => mem.includes(r.id)).length >= n.n ? rs.find(r => mem.includes(r.id)).id : null; } if (n.residents && rs.length < n.residents) return null; if (n.estates && estateIds().length < n.estates) return null;
  const by = f => rs.find(r => f(r.id)); let who = rs[0] || null;
  if (n.bonded) who = by(id => bondKind(id)); if (n.romance) who = by(id => bondKind(id) === 'romance'); if (n.fighter) who = by(id => followerDef(id)?.role === 'combat');
  if (n.bard) who = by(id => HH().job[id] === 'bard' || OCC().bardIds.includes(id) || bardDef(id)); if (n.estates) who = who || rs[0] || null; return who ? who.id : (n.estates ? '' : null);
}
function eventDawn() {
  const E = HH().event, day = S.time.day; if (E.pending && day - E.pending.day > HEV().expireDays) E.pending = null;
  const cleared = Object.keys(S.dungeons?.cleared || {}).filter(k => S.dungeons.cleared[k]); if (!E.seen) E.seen = cleared.slice();   // old saves start from what they already beat
  const won = cleared.find(k => !E.seen.includes(k)); if (won) {                  // a boss fell since last time: the household celebrates (it jumps the queue)
    E.seen.push(won); const h = interiors().find(x => homeOwned(x) && residentsOf(x).length), ev = HEV().events.find(e => e.id === 'victory');
    if (h && ev && E.pending?.ev !== 'victory') { const r = residentsOf(h)[0]; E.pending = { home: h.id, ev: 'victory', who: r.id, day, boss: won }; logEvent(`Something is happening at ${h.name}: ${ev.name}`); emit('followers'); return; } }
  if (E.pending || day - E.last < HEV().everyDays || Math.random() > HEV().chance) return;
  const opts = []; for (const h of interiors()) if (homeOwned(h) && residentsOf(h).length) for (const ev of HEV().events) { const who = eventWho(h, ev); if (who !== null) for (let i = 0; i < ev.w; i++) opts.push({ home: h.id, ev: ev.id, who }); }
  if (!opts.length) return; const o = opts[Math.floor(Math.random() * opts.length)]; E.pending = { ...o, day };
  logEvent(`Something is happening at ${interiors().find(h => h.id === o.home).name}: ${HEV().events.find(e => e.id === o.ev).name}`); emit('followers');
}
export const pendingEvent = () => { const p = HH().event.pending; if (!p) return null; const h = interiors().find(x => x.id === p.home), ev = HEV().events.find(e => e.id === p.ev); return h && ev ? { ...p, h, e: ev } : null; };
export function eventFinish(accepted = true) {             // applies the reward and clears the event; returns a short summary
  const p = pendingEvent(); if (!p) return null; const E = HH().event, R = p.e.reward || {}, parts = [];
  E.pending = null; E.last = S.time.day; if (!accepted) return { msg: '', parts };
  if (R.heal) { S.hp = Math.min(S.maxHp, S.hp + Math.round(S.maxHp * R.heal)); parts.push('refreshed'); }
  if (R.aff && p.who && S.markbook.met[p.who]) { const m = S.markbook.met[p.who]; m.affection = Math.min(100, m.affection + R.aff); parts.push(`+${R.aff} affection`); }
  if (R.xp) { addXp(R.xp[0], R.xp[1]); parts.push(`+${R.xp[1]} ${R.xp[0]}`); }
  if (R.item) { const [id, n] = R.item[Math.floor(Math.random() * R.item.length)]; give(id, n); parts.push(`+${n} ${item(id).name}`); }
  if (R.gold) { S.gold += R.gold; emit('gold'); parts.push(`+${R.gold} gold`); }
  logEvent(`${p.e.name} at ${p.h.name}`); emit('inv'); autosave(); return { msg: parts.join(', '), parts };
}
export function overhear(h, id) {                           // v0.38.28: two group-mates who live in the same home chat while you are there
  const gs = D.golden?.groups || {}, g = Object.keys(gs).find(k => gs[k].includes(id)); if (!g) return null;
  const mates = residentsOf(h).filter(r => r.id !== id && gs[g].includes(r.id)); if (!mates.length) return null;
  const day = S.time.day, seen = (HH().overheard ||= {}); if (seen[h.id] === day) return null; const pool = D.goldenbonds?.overhear?.[g]; if (!pool?.length) return null;
  seen[h.id] = day; return pool[(day + id.length) % pool.length];
}
// ---------- Cultural estate activities (v0.38.25): each home's own thing to do in its themed room, once a day ----------
export const CULT = () => D.culture?.activities || {};
export const cultureDef = h => CULT()[h.estate || h.plot] || null;
export function cultureWhy(h) { const a = cultureDef(h); if (!a) return 'Nothing to do here.'; if (!homeOwned(h)) return 'Not yet yours.'; if (HH().culture[h.id] === S.time.day) return 'You have done that today.'; return ''; }
export function cultureDo(h) {
  const why = cultureWhy(h); if (why) return { ok: false, msg: why }; const a = cultureDef(h); HH().culture[h.id] = S.time.day;
  addXp(a.skill, a.xp); if (a.heal) S.hp = Math.min(S.maxHp, S.hp + Math.round(S.maxHp * a.heal));
  const K = a.keepsake, first = !(S.inv[K.id] > 0); if (first) give(K.id, 1);
  logEvent(`${a.label} at ${h.name}`); emit('inv'); autosave(); return { ok: true, a, first, msg: `${a.label}: +${a.xp} ${a.skill} experience${first ? `, and a keepsake: ${K.name}` : ''}` };
}
export const keepsakesOwned = () => Object.values(CULT()).map(a => a.keepsake).filter(k => S.inv[k.id] > 0);

// ---------- Golden Society profile (v0.38.29): one card per member for the MarkBook ----------
export function goldenProfile(id) {
  const ed = estateDef(id), gm = (D.golden?.members || []).find(m => m.id === id); if (!ed || !gm) return null;
  const ring = (D.gear?.gear || []).find(g => g.member === id), q = followerDef(id)?.quest, qs = q && S.followers.quests[q.id];
  const grp = Object.entries(D.golden?.groups || {}).find(([, ids]) => ids.includes(id)), h = homeFor(id), dest = S.followers.waiting[id];
  const lives = isActive(id) ? 'Traveling with you' : dest && homeOfDest(dest) ? `Lives at ${homeOfDest(dest).name} (${residentWhere(id) === 'in' ? 'inside' : 'outside'})` : dest ? 'Waiting at one of your properties' : 'At home in her town';
  const kin = bondKind(id), d = relDays(id), cult = h && cultureDef(h);
  return { id, name: gm.name, prof: gm.prof, estate: ed.estate, kingdom: ed.kingdom, owned: estateOwned(id), income: ed.gold, country: ed.country || '', group: grp ? grp[0] : '', mates: grp ? grp[1].filter(x => x !== id) : [], politics: gm.politics || '',
    ring: ring ? { name: ring.name, perk: D.ringperks?.[ring.perk]?.text || '', owned: S.gearOwned.includes(ring.id), worn: wornIds().includes(ring.id) } : null,
    quest: !q ? 'none' : qs?.done ? 'done' : qs ? (qs.step >= 2 ? 'Bring it back to her' : qs.step === 1 ? 'Find the keepsake' : 'Ask her about it') : 'Starts when you seal romance',
    keepsake: cult ? { name: cult.keepsake.name, owned: S.inv[cult.keepsake.id] > 0 } : null, lives, bond: kin ? `${kin === 'romance' ? 'Romance' : 'Kinship'} (${kin === 'romance' ? d.rom : d.kin} days)` : 'No bond yet', met: !!S.markbook.met[id] };
}
export const goldenRoll = () => (D.golden?.members || []).map(m => goldenProfile(m.id)).filter(Boolean);
// ---------- Furniture, weapon displays and the Hall of Memories (v0.38.22) ----------
export const FURN = () => D.furniture || { items: [], comfort: {}, refund: 0.5 };
export const furnItem = id => FURN().items.find(i => i.id === id) || null;
const HH = () => (S.household ||= { where: {}, activity: {}, decor: {}, weapons: {}, memories: {}, ver: {} });
const furnBump = h => { const v = HH().ver; v[h.id] = (v[h.id] || 0) + 1; emit('furnish'); autosave(); };
export const decorAt = (h, slot) => HH().decor[h.id]?.[slot] || null;
export function furnPlace(h, slot, itemId) {
  if (!homeOwned(h)) return { ok: false, msg: 'You do not own that home yet.' };
  if (!h.slots.some(x => x.id === slot)) return { ok: false, msg: 'No such spot.' };
  const it = furnItem(itemId); if (!it) return { ok: false, msg: 'No such item.' };
  const dec = (HH().decor[h.id] ||= {}), old = dec[slot], refund = old ? Math.round(furnItem(old).price * FURN().refund) : 0;
  if (S.gold + refund < it.price) return { ok: false, msg: `${it.name} costs ${it.price} gold.` };
  S.gold += refund - it.price; dec[slot] = itemId; logEvent(`Placed ${it.name} in ${h.name}`); emit('gold'); furnBump(h);
  return { ok: true, msg: `${it.name} placed.` };
}
export function furnRemove(h, slot) {
  const dec = HH().decor[h.id], old = dec?.[slot]; if (!old) return { ok: false, msg: 'Nothing there.' };
  const back = Math.round(furnItem(old).price * FURN().refund); delete dec[slot]; S.gold += back; emit('gold'); furnBump(h); return { ok: true, msg: `${furnItem(old).name} sold back for ${back} gold.` };
}
export function mountSet(h, i, weaponId) {                     // a weapon on a wall mount stays your weapon: it is only shown, never moved or copied
  if (!homeOwned(h) || i < 0 || i >= h.mounts.length) return { ok: false, msg: 'No such mount.' };
  const W = HH().weapons; for (const [hid, arr] of Object.entries(W)) arr.forEach((id, k) => { if (weaponId && id === weaponId) arr[k] = null; });   // one place at a time
  const arr = (W[h.id] ||= Array(h.mounts.length).fill(null)); if (weaponId && !S.weapons.includes(weaponId)) return { ok: false, msg: 'You do not own that weapon.' };
  arr[i] = weaponId || null; for (const hm of interiors()) if (W[hm.id]) furnBump(hm); return { ok: true, msg: weaponId ? `${weaponDef(weaponId).name} is on the wall.` : 'The mount is empty.' };
}
export function memoryOptions() {                              // what can hang on the memory wall: followers you know, crests you earned, and your own crest
  const out = [], seen = new Set(); for (const id of [...S.followers.party, ...Object.keys(S.followers.waiting), ...Object.keys(S.markbook.met)]) { if (seen.has(id) || !followerDef(id) || !npcInfo(id)) continue; seen.add(id); out.push({ key: 'f:' + id, name: npcInfo(id).name, kind: 'portrait' }); }
  for (const id of S.crestBox.awards || []) out.push({ key: 'c:' + id, name: crestAward(id)?.name || id, kind: 'crest' });
  for (const id of Object.keys(S.dungeons?.cleared || {})) if (S.dungeons.cleared[id]) { const b = bossDef(id); if (b) out.push({ key: 'b:' + id, name: `Trophy: ${b.name}`, kind: 'trophy' }); }
  for (const k of keepsakesOwned()) out.push({ key: 'k:' + k.id, name: k.name, kind: 'keepsake' });
  out.push({ key: 'h:house', name: `House ${S.house}`, kind: 'house' }); return out;
}
export function memorySet(h, i, key) {
  if (!homeOwned(h) || i < 0 || i >= h.plaques.length) return { ok: false, msg: 'No such spot.' };
  if (key && !memoryOptions().some(o => o.key === key)) return { ok: false, msg: 'Not something you have.' };
  const M = (HH().memories[h.id] ||= Array(h.plaques.length).fill(null)); M[i] = key || null; furnBump(h); return { ok: true, msg: key ? 'Hung on the wall.' : 'Taken down.' };
}
export function homeStats(h) {                                 // Comfort comes from furniture, Prestige from what is on show
  const C = FURN().comfort, dec = HH().decor[h.id] || {}; let comfort = 0; for (const id of Object.values(dec)) comfort += C[furnItem(id)?.cat] || 0;
  comfort += residentsOf(h).reduce((a, r) => a + (jobOf(r.id)?.comfort || 0), 0);
  const prestige = 5 * (HH().weapons[h.id] || []).filter(Boolean).length + 5 * (HH().memories[h.id] || []).filter(Boolean).length + Math.floor(comfort / 4);
  return { comfort, prestige, items: Object.keys(dec).length };
}
export const interiors = () => D.interiors?.homes || [];   // v0.38.15: estate interiors, blocks at the bottom of the map
export const homeAt = (tx, ty) => { for (const h of interiors()) { const [ox, oy] = h.origin; if (tx >= ox && tx < ox + h.size[0] && ty >= oy && ty < oy + h.size[1]) return h; } return null; };
export const inHome = () => !!S && !!homeAt(Math.floor(S.pos.x / 32), Math.floor(S.pos.y / 32));
// ---------- Signature rings (v0.38.21): each Golden Society romance quest ends in a ring with +21 health and a perk of its own (data/ringperks.json) ----------
export const RP = () => D.ringperks || {};
export const ringPerkIds = () => wornIds().map(id => gearDef(id)?.perk).filter(Boolean);
export const hasPerk = p => !!S && ringPerkIds().includes(p);
export const perkVal = (p, k, d = 0) => hasPerk(p) ? (RP()[p]?.[k] ?? d) : d;
export const manaCost = sp => Math.max(1, Math.ceil(sp.mana * (hasPerk('mp_half') ? RP().mp_half.mult : 1)));
export const coinMult = () => hasPerk('coin3') ? RP().coin3.mult : 1;
export const ringsOwned = () => (D.gear?.gear || []).filter(g => g.perk && S.gearOwned.includes(g.id));
export const KINGDOMS = [[1, 'Aldermark'], [2, 'Lyceria'], [3, 'Voltgard'], [4, 'Yuhold'], [5, 'Tirtana'], [6, 'Merienda Green and Kawayan'], [7, 'Oriomark']];
export function elementalSet(on, kind) { const E = S.rings.elemental; if (on !== undefined) E.on = !!on; if (kind && ['fire', 'electric', 'ice'].includes(kind)) E.kind = kind; autosave(); return E; }
export function envoyWhy(k) {
  const g = (D.gear?.gear || []).find(x => x.perk === 'envoy' && S.gearOwned.includes(x.id)); if (!g) return 'You do not have that ring.';
  if (S.rings.envoy) return `${npcInfo(S.rings.envoy.who)?.name || 'She'} is already away. She returns on day ${S.rings.envoy.back}.`;
  if (!isActive(g.member)) return `${npcInfo(g.member)?.name || 'She'} has to be traveling with you.`;
  if (!KINGDOMS.some(([n]) => n === k)) return 'Pick a kingdom.'; return '';
}
export function envoySend(k) {
  const why = envoyWhy(k); if (why) return { ok: false, msg: why };
  const g = (D.gear?.gear || []).find(x => x.perk === 'envoy'), n = npcInfo(g.member);
  S.followers.party = S.followers.party.filter(x => x !== g.member); delete S.followers.waiting[g.member]; S.flags['away_' + g.member] = true;
  S.rings.envoy = { who: g.member, kingdom: k, back: S.time.day + RP().envoy.days };
  logEvent(`${n.name} left for ${KINGDOMS.find(x => x[0] === k)[1]} to speak for you`); emit('followers'); autosave();
  return { ok: true, msg: `${n.name} sets out for ${KINGDOMS.find(x => x[0] === k)[1]}. She is back in ${RP().envoy.days} days.` };
}
const pickOne = list => list[Math.floor(Math.random() * list.length)];
function ringDawn() {                                           // daily and weekly gifts, and the envoy coming home
  if (!S.rings) return;
  const R = S.rings, day = S.time.day, P = RP();
  if (R.envoy && day >= R.envoy.back) { const e = R.envoy; R.standing[e.kingdom] = (R.standing[e.kingdom] || 0) + P.envoy.standing; delete S.flags['away_' + e.who]; R.envoy = null; logEvent(`${npcInfo(e.who).name} came home. Your standing in ${KINGDOMS.find(x => x[0] === e.kingdom)[1]} rose by ${P.envoy.standing}`); emit('followers'); }
  if (hasPerk('daily_clothes') && R.daily !== day) { R.daily = day; const pool = (D.gear?.gear || []).filter(g => g.fashion && !S.gearOwned.includes(g.id)), g = pool.length ? pickOne(pool) : pickOne((D.gear?.gear || []).filter(x => x.fashion)); if (g) { const r = giveGear(g.id); logEvent(r.dup ? `Stella's ring found nothing new to wear: +${r.gold} gold` : `Stella's ring left you a new outfit: ${g.name}`); } }
  if (hasPerk('weekly_weapon') && day - R.weekly >= P.weekly_weapon.days) { R.weekly = day; const w = pickOne([...weaponsOfTier('epic'), ...weaponsOfTier('super')]); if (w) { const r = giveWeapon(w.id, 'ring'); logEvent(r.dup ? `Cora's ring found a weapon you already own: +${r.gold} gold` : `Cora's ring brought you the ${w.name}`); } }
  if (hasPerk('weekly_armor') && day - R.weeklyA >= P.weekly_armor.days) { R.weeklyA = day; const a = pickOne((D.gear?.gear || []).filter(g => g.slot === 'armor' && g.defense && !g.unique)); if (a) { const r = giveGear(a.id); logEvent(r.dup ? `Gala's ring found armor you already own: +${r.gold} gold` : `Gala's ring brought you ${a.name}`); } }
}
export const homeFor = (estate, plot) => interiors().find(h => (estate && h.estate === estate) || (plot && h.plot === plot)) || null;
export const inDungeon = () => !!S && !!dungeonAtTile(Math.floor(S.pos.x / 32), Math.floor(S.pos.y / 32));
export function bossReady(id) {                  // can the fight start (never beaten, or it has returned)?
  const b = bossDef(id); if (!b) return false;
  if (!S.dungeons.cleared[id]) return true;
  return b.respawnDays > 0 && S.time.day - (S.dungeons.day[id] || 0) >= b.respawnDays;
}
// The boss fell. Gives gold and the loot this release knows about. Returns what happened so the scene can tell the player.
export function bossWon(id) {
  const b = bossDef(id), first = !S.dungeons.cleared[id], res = { gold: b.gold, loot: [], pledged: false, first };
  S.dungeons.cleared[id] = true; S.dungeons.day[id] = S.time.day; if (b.flag) S.flags[b.flag] = true;   // v0.25.5: a boss can set a flag (for deeds)
  S.gold += b.gold; S.stats.earned += b.gold; emit('gold'); if (ruinFind(2)) res.loot.push({ kind: 'item', id: 'ruin_find', name: item('ruin_find')?.name, n: 2 });
  for (const d of b.drops || []) {
    if (!bossLive(d, VERSION)) continue;
    if (d.gear) { if (d.once && S.gearOwned.includes(d.gear)) continue; const r = giveGear(d.gear); res.loot.push({ kind: 'gear', id: d.gear, name: gearDef(d.gear)?.name, dup: !!r.dup }); }
    if (d.item) { give(d.item, d.n || 1); res.loot.push({ kind: 'item', id: d.item, name: item(d.item)?.name, n: d.n || 1 }); }   // v0.25.5: raw drops such as rough gems
    if (d.weapon) { if (d.once && S.weapons.includes(d.weapon)) continue; const r = giveWeapon(d.weapon, 'found'); res.loot.push({ kind: 'weapon', id: d.weapon, name: weaponDef(d.weapon)?.name, dup: !!r.dup }); }
  }
  if (b.pledge && bossLive(b.pledge, VERSION) && first) {
    S.flags[b.pledge.flag || 'saltKnightPledged'] = true; meet(b.pledge.npc); res.pledged = true; res.joined = joinParty(b.pledge.npc);
  }
  logEvent(`Defeated ${b.name}`); checkDeeds(); autosave();
  return res;
}

// ---------- v0.23.3: Jon Saphir, the friendly bout (data/jon.json; the scene is js/jon.js) ----------
export const jonCfg = () => D.jon;
export function jonSchedule(opt) {            // opt is one of D.jon.schedule.options; returns false when he is simply left to find you later
  const J = S.jon, now = nowMin();
  if (opt.minutes === 0) { J.state = 'idle'; J.nextDay = S.time.day + 1; return false; }
  let at = opt.clock != null ? (S.time.day - 1 + (opt.nextDay ? 1 : 0)) * 1440 + opt.clock : now + opt.minutes;
  if (at <= now + 10) at += 1440;
  J.state = 'scheduled'; J.dueAt = Math.max(at, now + 10); logEvent('Agreed a bout with Jon Saphir'); autosave(); return true;
}
export function jonOutcome(win) {             // no serious repercussions: a win pays gold, a loss just opens a rematch a day later
  const J = S.jon, C = D.jon; J.fights++; S.flags.jonFight = true; let gold = 0;
  if (win) { J.wins++; gold = J.wins === 1 ? C.gold.first : C.gold.rematch; S.gold += gold; S.stats.earned += gold; emit('gold'); J.state = 'done'; S.flags.jonBeaten = true; }
  else { J.losses++; J.state = 'idle'; J.nextDay = S.time.day + 1; S.flags.jonLost = true; }
  if (win && C.teach && !S.magic.known.includes(C.teach.spell)) { if (!S.magic.entries.includes(C.teach.spell)) S.magic.entries.push(C.teach.spell); S.magic.active ||= C.teach.spell; learnSpell(C.teach.spell); }
  logEvent(win ? 'Beat Jon Saphir in a friendly bout' : 'Lost a friendly bout to Jon Saphir. A rematch is open'); checkDeeds(); autosave(); return gold;
}
export function duelReady(id) { const D1 = D.jon?.duels?.[id], d = S.jon.duels[id]; return !!D1 && (!D1.guild || !!S.guilds[D1.guild]) && S.time.day >= (d?.nextDay || 0); }
export function duelOutcome(id, win) {       // a win pays (more the first time), a loss costs nothing; either way the next duel is a day away
  const C = D.jon.duels[id], d = S.jon.duels[id] ||= { wins: 0, losses: 0, nextDay: 0 }; let gold = 0;
  if (win) { d.wins++; gold = d.wins === 1 ? C.gold.first : C.gold.again; S.gold += gold; S.stats.earned += gold; emit('gold'); S.flags['duel_' + id] = true; } else d.losses++;
  d.nextDay = S.time.day + C.cooldownDays; logEvent(win ? (C.logWin || `Won a wand duel against ${C.name}`) : (C.logLoss || `Lost a wand duel to ${C.name}`)); checkDeeds(); autosave(); return gold;
}
export function jonFriend(yes) { const J = S.jon; J.friend = !!yes; J.friendAsked = true; S.flags[yes ? 'jonFriend' : 'jonRival'] = true; logEvent(yes ? 'Jon Saphir is a friend' : 'Jon Saphir is a friendly rival'); autosave(); }

// ---------- Packets: a save file the player holds ----------
export function toPacket() {
  const at = new Date().toISOString();
  return {
    kind: PACKET_KIND, game: 'CODEMARK', version: 1,
    // human-readable header first, so the file explains itself when opened
    summary: { house: S.house, hero: S.hero, day: S.time.day, gameTime: saveStamp(), gold: S.gold, saved: at, events: S.log.length },
    note: 'CODEMARK save. Open the game, Menu, Save, then load this file, or paste its text.',
    savedAt: at, state: S,
  };
}
// "Day 3 2:35 pm": the in-game moment of a save, shown on buttons, share text and file headers.
export const saveStamp = (st = S) => `Day ${st.time.day} ${clockOf(st.time.min)}`;
// Every file name carries the in-game day and time plus the real date and time, so two saves never collide.
export function packetName() {
  const slug = S.house.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'house';
  const h = Math.floor(S.time.min / 60) % 24, m = Math.floor(S.time.min % 60), d = new Date(), p = n => String(n).padStart(2, '0');
  const game = `${((h + 11) % 12) + 1}${p(m)}${h < 12 ? 'am' : 'pm'}`;
  const real = `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}`;
  return `codemark-${slug}-day${S.time.day}-${game}-${real}.json`;
}
export function fromPacket(text) {
  const p = typeof text === 'string' ? JSON.parse(text) : text;
  if (!p || p.kind !== PACKET_KIND || !p.state || !p.state.crest) throw new Error('That is not a CODEMARK save.');
  return p.state;
}

// ---------- transfer codes: a save as one line of text, for SMS, email or chat ----------
const b64 = bytes => { let s = ''; bytes.forEach(b => s += String.fromCharCode(b)); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
const unb64 = t => Uint8Array.from(atob(t.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
async function pipe(bytes, stream) {
  const out = new Response(new Blob([bytes]).stream().pipeThrough(stream));
  return new Uint8Array(await out.arrayBuffer());
}
// The code carries the whole state but only the latest log lines (the file keeps all of it).
export async function encodeTransfer(keepLog = 10) {
  const st = { ...S, log: S.log.slice(-keepLog) };
  const bytes = new TextEncoder().encode(JSON.stringify({ k: PACKET_KIND, s: st }));
  if (typeof CompressionStream === 'undefined') return 'CMK0.' + b64(bytes);
  return 'CMK1.' + b64(await pipe(bytes, new CompressionStream('gzip')));
}
export async function decodeTransfer(code) {
  const m = /CMK([01])\.([A-Za-z0-9_-]+)/.exec(code);
  if (!m) throw new Error('That does not look like a CODEMARK code.');
  let bytes = unb64(m[2]);
  if (m[1] === '1') bytes = await pipe(bytes, new DecompressionStream('gzip'));
  const o = JSON.parse(new TextDecoder().decode(bytes));
  return fromPacket({ kind: o.k, state: o.s });
}
export function transferLink(code) {
  const base = location.origin + location.pathname.replace(/(m\/)?(index\.html)?$/, '');
  return `${base}#cmk=${code}`;
}
// Accepts a link, a code, a save file's text, or a file's contents.
export async function parseImport(text) {
  const t = String(text).trim();
  if (/CMK[01]\./.test(t)) return decodeTransfer(t);
  return fromPacket(t);
}
const saveStorage = createSaveStorage();
export function autosave() {
  let text;
  try { text = JSON.stringify(toPacket()); }
  catch { saveStorage.failSerialization(); return false; }
  return saveStorage.write(SAVE_KEY, text);
}
export const finishSave = () => saveStorage.flush();
let sizeCache = { at: 0, bytes: 0 };
export function saveHealth() {
  let bytes = sizeCache.bytes; if (Date.now() - sizeCache.at > 5000) { try { bytes = new Blob([JSON.stringify(toPacket())]).size; sizeCache = { at: Date.now(), bytes }; } catch { /* reported by autosave */ } }   // v0.46.36.8: the size of a big save is worked out at most every 5 seconds, not on every redraw of the Save menu
  const kb = Math.max(1, Math.round(bytes / 1024)), big = kb >= 1500, entries = S.log.length;
  const h = saveStorage.status();
  const text = h.pending ? 'Saving progress to browser storage. Please keep this page open.'
    : h.failed ? h.reason === 'serialization' ? 'Your progress could not be prepared for saving. Keep this page open and report the problem.'
      : h.reason === 'quota' ? 'Browser storage is full and the backup could not be written. Download your save before closing this page.'
      : 'Browser storage is unavailable. Download your save before closing this page.'
    : h.backend === 'indexeddb' ? 'Progress saved in backup browser storage. Download a file for an extra backup.'
    : big ? 'Your save is getting large. Download a file now and then as a backup.'
    : entries > 400 ? 'Long history, no problem. Download file keeps the full log.' : '';
  return { kb, big, entries, ...h, text };
}
export const nfmt = n => Number(n || 0).toLocaleString('en-US');
export function savedAgo() {
  const h = saveStorage.status();
  if (h.pending) return 'Saving progress';
  if (h.failed) return 'Progress is not saved in this browser';
  if (!h.savedAt) return 'No save confirmed this session';
  const m = Math.floor((Date.now() - h.savedAt) / 60000);
  return m < 1 ? 'Saved just now' : m === 1 ? 'Saved 1 min ago' : `Saved ${m} min ago`;
}
export function loadLocal() {
  try { const t = saveStorage.readLocal(SAVE_KEY); return t ? fromPacket(t) : null; } catch { return null; }
}
export async function loadSaved() {
  for (const text of await saveStorage.readCandidates(SAVE_KEY)) {
    try { return fromPacket(text); } catch { /* Try the other intact copy. */ }
  }
  return null;
}

// ---- Lumen's lamp (v0.10): an on/off LED with modes he learns in towns 1, 2 and 3 (or later, on a return trip) ----
export const lampModes = () => D.familiar.lamp?.modes || [];
export function lampLearn() {                                           // call after arriving anywhere; returns newly learned modes
  const f = S.familiar; f.lamp = f.lamp || { on: true, mode: 'glow', known: ['glow'] };
  const fresh = lampModes().filter(m => !f.lamp.known.includes(m.id) && (!m.unlock || (S.discovered || []).includes(m.unlock)));
  for (const m of fresh) f.lamp.known.push(m.id);
  if (fresh.length) { dirty(); emit('inv'); }
  return fresh;
}
export function lampLight() {
  const f = S.familiar, lamp = f.lamp; if (lamp && lamp.on === false) return 0;
  const m = lampModes().find(x => x.id === lamp?.mode);
  return (m ? m.light : (D.familiar.forms[f.form]?.light || 120)) * (f.form === 'radiant' ? 1.25 : 1) * (1 + gearStat('light') / 100);
}
export function lampToggle() { const l = S.familiar.lamp; l.on = !l.on; dirty(); emit('inv'); autosave(); return l.on; }
export function lampCycle() {
  const l = S.familiar.lamp, k = l.known, i = k.indexOf(l.mode); l.mode = k[(i + 1) % k.length]; l.on = true; dirty(); emit('inv'); autosave();
  return lampModes().find(m => m.id === l.mode);
}

// ---- v0.10 follower fixes: varied damage and their own talk ----
// v0.16.2: a follower with two weapons (Cass: Yumi and katana) wields the one you choose in the Followers menu
export function followerWeapon(id) {
  const def = followerDef(id); if (!def) return null; const list = def.weapons || [def.weapon], cur = S.followers.wield?.[id];
  return weaponDef(list.includes(cur) ? cur : list[0]) || null;
}
export const followerWeapons = id => (followerDef(id)?.weapons || []).map(weaponDef).filter(Boolean);
export function chooseFollowerWeapon(id,weapon) { const list=followerDef(id)?.weapons||[];if(!list.includes(weapon)||!weaponDef(weapon))return null;(S.followers.wield ||= {})[id]=weapon;emit('followers');autosave();return weaponDef(weapon); }
export function switchFollowerWeapon(id) {
  const l = followerDef(id)?.weapons; if (!l || l.length < 2) return null;
  const cur = followerWeapon(id)?.id, next = l[(l.indexOf(cur) + 1) % l.length]; (S.followers.wield ||= {})[id] = next; emit('followers'); autosave(); return weaponDef(next);
}
export function followerDamage(id, rnd = Math.random) {
  const def = followerDef(id), cfg = FD().damage || {}, w = followerWeapon(id);
  let base = (def?.hit || 2) + Math.round((w?.damage || 0) * (cfg.weaponScale ?? 0.5));
  const bond = bondKind(id); if (bond) base += cfg.kinshipBonus ?? 1; if (bond === 'romance') base += cfg.romanceBonus ?? 1;
  const sp = cfg.spread ?? 0.4, f = 1 - sp + rnd() * sp * 2;
  let dmg = Math.max(1, Math.round(base * f)), crit = false;
  if (rnd() < (cfg.crit ?? 0.12)) { dmg = Math.round(dmg * (cfg.critMult ?? 2)); crit = true; }
  return { dmg, crit };
}
export function followerPool(id) {          // the lines they may say right now: 8 from the start, +4 kinship, +6 romance
  const t = followerDef(id)?.talk; if (!t) return [];
  const bond = bondKind(id);
  const L = t.later && relDays(id).actual >= (D.followers.laterAfterDays ?? 3) ? t.later : null;   // a few extra lines once you have travelled together a while
  const path = S.profile?.path === 'light' ? t.pathLight : S.profile?.path === 'dark' ? t.pathDark : null;   // v0.14.2: Light and Dark path quips
  const gb = D.goldenbonds, gm = gb?.members?.[id], dd = relDays(id), deepK = gm && bond && dd.kin >= gb.kinshipAt, deepR = gm && bond === 'romance' && dd.rom >= gb.romanceAt;   // v0.38.28
  return [...t.join, ...(path || []), ...(bond ? t.kinship : []), ...(bond === 'romance' ? t.romance : []), ...(deepK ? gm.kinship2 : []), ...(deepR ? gm.romance2 : []),
    ...(L ? [...L.any, ...(bond ? L.kinship : []), ...(bond === 'romance' ? L.romance : [])] : [])];
}
// v0.10.3: follower settings (distance and how much they talk) live in S.followers.settings
// v0.14.5: Lumen and the Salt-Knight each have their own show/hide, follow distance and chatter in S.companions
export const compCfg = id => (S.companions ||= {})[id] || (S.companions[id] = { show: true, distance: 'snug', talk: 'often' });
export const compShown = id => compCfg(id).show !== false;
export const followerGap = id => (FD().distances || []).find(d => d.id === ((id && COMPANION_IDS.includes(id)) ? compCfg(id).distance : S.followers.settings?.distance))?.px ?? 30;
export const followerTalk = id => (id && COMPANION_IDS.includes(id)) ? compCfg(id).talk || 'often' : S.followers.settings?.talk || 'often';
export const COMPANION_IDS = ['lumen', 'salt_knight'];
export function setCompanion(id, k, v) {
  if (!COMPANION_IDS.includes(id)) return false;
  const list = k === 'distance' ? FD().distances : k === 'talk' ? FD().talkModes : null;
  if (k === 'show') compCfg(id).show = !!v;
  else if (list && list.some(x => x.id === v)) compCfg(id)[k] = v;
  else return false;
  dirty(); emit('followers'); autosave(); return true;
}
export function setFollowerSetting(k, v) {
  if(k==='autoAttack'||k==='pattern'){if(k==='autoAttack'&&typeof v!=='boolean'||k==='pattern'&&!['hold','guard','charge'].includes(v))return false;(S.followers.settings ||= {distance:'snug',talk:'often'})[k]=v;dirty();emit('followers');autosave();return true;}
  const list = k === 'distance' ? FD().distances : k === 'talk' ? FD().talkModes : null;
  if (!list || !list.some(x => x.id === v)) return false;
  (S.followers.settings ||= { distance: 'snug', talk: 'often' })[k] = v; dirty(); emit('followers'); autosave(); return true;
}
export function followerChat(id) {            // the Talk button: a line when spoken to (not in 'never' mode)
  if (followerTalk(id) === 'never' || !partyIds().includes(id)) return '';
  return followerLine(id);
}
export const lampStyle = () => S.familiar.lamp?.style || 'classic';   // v0.13.3: classic is the original v0.1/v0.2 light
export function setLampStyle(v) { if (!['classic', 'soft', 'simple'].includes(v)) return false; (S.familiar.lamp ||= { on: true, mode: 'glow', known: ['glow'] }).style = v; dirty(); emit('inv'); autosave(); return true; }
// Next line for a follower: every line once (newest unlocks first), then it reshuffles.
export function followerLine(id, rnd = Math.random) {
  const pool = followerPool(id); if (!pool.length) return '';
  const st = (S.followers.said ||= {}), seen = (st[id] ||= []);
  let fresh = pool.filter(l => !seen.includes(l));
  if (!fresh.length) { st[id] = []; fresh = pool; }
  const line = fresh[Math.floor(rnd() * fresh.length)]; st[id].push(line); return line;
}

// ---- v0.10: boats, calm, sea time ----
export const nowMin = () => (S.time.day - 1) * 1440 + S.time.min;
export const boatDefs = () => D.boats?.boats || [];
export const boatDef = id => boatDefs().find(b => b.id === id);
export const hourNow = () => S.time.min / 60;
export const shopOpen = id => { const h = D.biz?.shops?.[id]?.hours; return !h || inHours(hourNow(), h); };   // v0.46.6: Hamayoko and the resort keep hours
export const inHours = (h, [from, to]) => from <= to ? h >= from && h < to : h >= from || h < to;
// v0.27.3: the harbor ferry between two docks that name each other in `ferry.to`. A flat fare, no boat needed.
export const ferryFare = () => D.boats?.ferry?.fare ?? 40;
export const ferryFareFor = (d, toId) => d?.ferry?.fares?.[toId] ?? d?.ferry?.fare ?? ferryFare();   // v0.46.36.12: a pier can run two ferries at different fares
export const ferryLabelFor = (d, toId) => d?.ferry?.labels?.[toId] || d?.ferry?.label || 'Harbor ferry';
export function ferryRide(dockId, toId) {
  const d = (D.world.docks || []).find(x => x.id === dockId), dests = [].concat(d?.ferry?.to || []), tid = toId || dests[0], to = dests.includes(tid) && (D.world.docks || []).find(x => x.id === tid);
  if (!to) return { ok: false, msg: 'No ferry runs from here.' };
  if (S.boat?.using) return { ok: false, msg: 'Land your boat first. The ferry takes passengers, not boats.' };
  const fare = ferryFareFor(d, tid); if (S.gold < fare) return { ok: false, msg: `The fare is ${fare} gold.` };
  S.gold -= fare; logEvent(`Took the harbor ferry to ${to.name}`); emit('inv'); autosave(); return { ok: true, to, fare };
}
export const withThe = name => (/^The /.test(name) ? name : 'the ' + name);   // v0.22.5: pirate ships already start with The
export function boatWhy(id) {                // why this boat cannot be built or bought right now, or ''
  const b = boatDef(id); if (!b || (!b.needs && !b.price)) return 'Not for sale';
  if (S.boat.owned.includes(id)) return 'You own this one';
  if (b.requires?.boat && !S.boat.owned.includes(b.requires.boat)) return `Get ${withThe(boatDef(b.requires.boat).name)} first`;
  for (const [k, n] of Object.entries(b.needs || {})) if ((S.inv[k] || 0) < n) return `Needs ${n} ${item(k)?.name || k} (you have ${S.inv[k] || 0})`;
  if (b.price && S.gold < b.price) return `Costs ${b.price} gold (you have ${S.gold})`;
  return '';
}
export function buildBoat(id) {              // builds from materials, or buys with gold, or both (cog)
  if (boatWhy(id)) return false; const b = boatDef(id);
  for (const [k, n] of Object.entries(b.needs || {})) take(k, n);
  if (b.price) spend(b.price);
  S.boat.owned.push(id); logEvent(b.price && !b.needs ? `Bought ${withThe(b.name)}` : `Got ${withThe(b.name)}`); emit('inv'); autosave(); return true;
}
// v0.22.2: every boathouse sells the 5 standard boats (cutter, dory, skiff, sloop, cog) plus its own town's 2 unique boats
export function boatsFor(shopId) {
  if (D.biz?.shops?.[shopId]?.fleet) return boatDefs().filter(b => b.town === shopId);   // v0.22.3: the shipwright island sells only its 12 unique pirate ships
  return boatDefs().filter(b => b.std || (b.town && b.town === shopId));
}
// v0.46.5 day-hire boats: rent at a pier marked `rent`, keep it 24 hours, then it goes back (never while you are sailing it)
export const rentalDefs = () => boatDefs().filter(b => b.rental);
export const rentLeft = () => S.boat?.rent ? Math.max(0, S.boat.rent.until - nowMin()) : 0;
export function rentCheck() {
  const r = S.boat?.rent; if (!r || nowMin() < r.until || S.boat.using === r.id) return false;
  S.boat.owned = S.boat.owned.filter(i => i !== r.id); if (S.boat.pick === r.id) S.boat.pick = null; S.boat.rent = null; logEvent('Returned the rental boat'); emit('inv'); return true;
}
export function rentBoat(id) {
  const b = boatDef(id), L = D.boats?.rental?.lines || {}; if (!b?.rental) return { ok: false, msg: 'That boat is not for hire.' };
  rentCheck(); if (S.boat.rent) return { ok: false, msg: L.have };
  if (S.gold < b.fee) return { ok: false, msg: L.poor };
  S.gold -= b.fee; S.boat.owned.push(id); S.boat.pick = id; S.boat.rent = { id, until: nowMin() + (D.boats.rental.minutes || 1440) };
  logEvent(`Rented ${b.name}`); emit('inv'); autosave(); return { ok: true, msg: L.ok, boat: b };
}
export const bestBoat = () => S.boat.owned.map(boatDef).filter(Boolean).sort((a, b) => b.speed - a.speed)[0];
export function chooseBoat(id) { if (S.boat.owned.includes(id)) { S.boat.pick = id; emit('inv'); autosave(); } }
// v0.34.1 Ship fittings (data/boats.json "fittings"): bought once at Joko's Yard, they add speed and hit-soak to whichever boat you sail. The merged boat is cached per boat and fit set.
export const fittingDefs = () => D.boats?.fittings || [];
export const fitOwned = id => !!S.boat.fits?.includes(id);
export const fitBonus = () => fittingDefs().filter(f => fitOwned(f.id)).reduce((a, f) => ({ speed: a.speed + (f.speed || 0), reduce: a.reduce + (f.reduce || 0) }), { speed: 0, reduce: 0 });
export function fitWhy(id) {
  const f = fittingDefs().find(x => x.id === id); if (!f) return 'Not for sale';
  if (fitOwned(id)) return 'Fitted';
  for (const [k, n] of Object.entries(f.needs || {})) if ((S.inv[k] || 0) < n) return `Needs ${n} ${item(k)?.name || k} (you have ${S.inv[k] || 0})`;
  if (f.price && S.gold < f.price) return `Costs ${f.price} gold (you have ${S.gold})`;
  return '';
}
export function buyFitting(id) {
  if (fitWhy(id)) return false; const f = fittingDefs().find(x => x.id === id);
  for (const [k, n] of Object.entries(f.needs || {})) take(k, n);
  if (f.price) spend(f.price);
  (S.boat.fits ||= []).push(id); logEvent(`Fitted ${f.name} to your boats`); emit('inv'); autosave(); return true;
}
let fitCache = null;
export const activeBoat = () => {
  const b = boatDef(S.boat.using || S.boat.pick || D.boats?.default) || boatDefs()[0], fb = fitBonus();
  if (!fb.speed && !fb.reduce) return b;
  const key = b.id + '|' + (S.boat.fits || []).join(',');
  if (!fitCache || fitCache.key !== key) fitCache = { key, boat: { ...b, speed: +(b.speed * (1 + fb.speed)).toFixed(3), reduce: Math.min(0.6, (b.reduce || 0) + fb.reduce) } };
  return fitCache.boat;
};
export const nearDock = (px, py, pad = 1.2) => (D.world.docks || []).find(d => { const [x0, y0, x1, y1] = d.rect, tx = px / 32, ty = py / 32; return tx >= x0 - pad && tx <= x1 + 1 + pad && ty >= y0 - pad && ty <= y1 + 1 + pad; });
export function learnMermaidSong() {
  if (S.magic.known.includes('white.hush')) return false;
  if (!S.magic.entries.includes('white.hush')) S.magic.entries.push('white.hush');
  const r = learnSpell('white.hush'); if (r === 'ok') { S.flags.mermaidSong = true; return true; } return false;
}

// ---- v0.10 Bards: Music skill, duets, instruments and songs ----
export const bardsOn = () => getAddonStatus('bards-and-music').eligible;
export const BD = () => D.bards;
export const bardDef = id => D.bards?.bards.find(b => b.id === id);
export const instrumentDef = id => D.bards?.instruments.find(i => i.id === id);
export function songBuff(kind) {              // the active song's (and spring's) strength for this kind, or 0
  let t = 0; const sb = S.springs?.buff; if (sb && sb.kind === kind && nowMin() < sb.until) t += sb.pct ?? sb.flat ?? 0;   // v0.43.1
  const b = S.bards?.buff; if (!b || nowMin() >= b.until) return t;
  const song = D.bards.songs.find(x => x.id === b.id); if (!song || song.buff.kind !== kind) return t;
  return t + (song.buff.pct ?? song.buff.flat ?? 0);
}
export const songBuffLeft = () => { const b = S.bards.buff; return b && nowMin() < b.until ? { song: D.bards.songs.find(x => x.id === b.id), minutes: b.until - nowMin() } : null; };
export function playSong(id) {
  const song = D.bards.songs.find(x => x.id === id); if (!song || !S.bards.songs.includes(id)) return false;
  S.bards.buff = { id, until: nowMin() + song.minutes }; logEvent(`Played ${song.name}`); emit('inv'); autosave(); return true;
}
export function buyInstrument(id) {
  const ins = instrumentDef(id); if (!ins) return 'Unknown instrument';
  if (!S.guilds.ska_bards) return 'Join the Ska Bard Guild first';
  if (skillLevel('music') < ins.level) return `Needs Music level ${ins.level}`;
  if (S.inv[id] > 0) return 'You own this one';
  if (S.gold < ins.price) return `Needs ${ins.price} gold`;
  S.gold -= ins.price; give(id, 1); if (!S.bards.instrument) S.bards.instrument = id; logEvent(`Bought a ${ins.name}`); emit('gold'); autosave(); return '';
}
export function equipInstrument(id) { if (S.inv[id] > 0 && instrumentDef(id)) { S.bards.instrument = id; emit('inv'); autosave(); return true; } return false; }
// What a duet looks like for this bard and your instrument: the beat speed and how forgiving the groove window is.
export function duetSetup(bardId) {
  const b = bardDef(bardId), ins = instrumentDef(S.bards.instrument), P = D.bards.perform;
  return { bpm: b.bpm, beats: P.beats, windowMs: Math.round(P.baseWindowMs * b.window + (ins?.window || 0) + skillLevel('music') * 3), tip: b.tip * (ins?.tip || 0.8), instrument: ins };
}
export const bardReady = id => (S.bards.cool[id] || 0) <= nowMin();
export function finishDuet(bardId, perfect, good, total) {
  const P = D.bards.perform, cfg = duetSetup(bardId), pts = perfect * 2 + good, max = total * 2, score = max ? pts / max : 0;
  const tips = Math.round(pts * P.tipPerPoint * cfg.tip * (1 + skillLevel('music') * 0.08));
  S.gold += tips; S.stats.earned += tips;
  addXp('music', perfect * P.xpPerPerfect + good * P.xpPerGood);
  S.bards.played++; S.bards.best[bardId] = Math.max(S.bards.best[bardId] || 0, Math.round(score * 100));
  S.bards.cool[bardId] = nowMin() + P.cooldownMinutes;
  const m = meet(bardId); let learned = null;
  if (score >= P.songThreshold) {
    learned = D.bards.songs.find(x => !S.bards.songs.includes(x.id) && x.level <= skillLevel('music')) || null;
    if (learned) S.bards.songs.push(learned.id);
  }
  logEvent(`Played a duet with ${npcInfo(bardId)?.name || bardId} (${Math.round(score * 100)}%, ${tips} gold)`);
  emit('gold'); checkDeeds(); autosave();
  return { score, tips, learned, gain: m.gain };
}

// ---- v0.10 secret treasure: purple boxes ----
export const secretBoxes = () => D.treasure?.boxes || [];
export const secretFound = id => !!S.secrets.found[id];
export function openSecret(id) {
  const b = secretBoxes().find(x => x.id === id); if (!b || secretFound(id)) return null;
  S.secrets.found[id] = { day: S.time.day };
  const r = b.reward, parts = [];
  if (r.gold) { S.gold += r.gold; S.stats.earned += r.gold; parts.push(`${r.gold} gold`); }
  for (const [k, n] of Object.entries(r.items || {})) { give(k, n); parts.push(`${n} ${item(k)?.name || k}`); }
  let weapon = null;
  if (r.weapon) { const g = giveWeapon(r.weapon); weapon = weaponDef(r.weapon); parts.unshift(g.dup ? `${weapon.name} (again)` : weapon.name); }
  logEvent(`Found a secret purple box: ${parts.join(', ')}`); emit('inv'); emit('gold'); checkDeeds(); autosave();
  return { box: b, weapon, label: parts.join(', ') };
}
export const secretCount = () => ({ found: Object.keys(S.secrets.found).length, total: secretBoxes().length });
export function secretRumors() {            // rumors the inns tell: boxes you have not found yet, one at a time, and a count
  return secretBoxes().filter(b => !secretFound(b.id)).map(b => ({ id: b.id, place: b.place, text: b.rumor }));
}
export function nearestSecret(px, py, maxPx = 160) {
  let best = null, bd = maxPx;
  for (const b of secretBoxes()) { if (secretFound(b.id)) continue; const d = Math.hypot(b.x * 32 + 16 - px, b.y * 32 + 16 - py); if (d < bd) { bd = d; best = b; } }
  return best ? { box: best, d: bd } : null;
}

// ---------- v0.12.7: follower packs, garden beds and your horse ----------
// A follower keeps its weapon sheathed in a pack (nothing floats beside them). The pack holds a little cash and basic items.
const hash = t => { let h = 7; for (const ch of String(t)) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return h; };
export function packOf(id) {
  const def = followerDef(id); if (!def) return null;
  let p = S.followers.packs[id];
  if (!p) { const K = FD().pack || {}, [lo, hi] = K.gold || [5, 40]; p = S.followers.packs[id] = { gold: lo + hash(id) % (hi - lo + 1), items: { ...((K.items || {})[def.role] || {}) } }; }
  return p;
}
export const packWeapon = id => followerWeapon(id);
export function packGive(id, what, n = 1) {   // you give gold ('gold') or an item to a follower
  const p = packOf(id); if (!p || n < 1) return { ok: false, msg: 'Nobody to give it to.' };
  if (what === 'gold') { if (S.gold < n) return { ok: false, msg: 'Not enough gold.' }; S.gold -= n; p.gold += n; emit('gold'); autosave(); return { ok: true, msg: `Gave ${n} gold.` }; }
  if (!take(what, n)) return { ok: false, msg: 'You do not have that.' };
  p.items[what] = (p.items[what] || 0) + n; autosave(); return { ok: true, msg: `Gave ${n} ${item(what).name}.` };
}
export function packTake(id, what, n = 1) {   // you take it back
  const p = packOf(id); if (!p || n < 1) return { ok: false, msg: 'Nothing there.' };
  if (what === 'gold') { if (p.gold < n) return { ok: false, msg: 'They do not have that much.' }; p.gold -= n; S.gold += n; emit('gold'); autosave(); return { ok: true, msg: `Took ${n} gold.` }; }
  if ((p.items[what] || 0) < n) return { ok: false, msg: 'They do not have that.' };
  p.items[what] -= n; if (!p.items[what]) delete p.items[what]; give(what, n); autosave(); return { ok: true, msg: `Took ${n} ${item(what).name}.` };
}
export const packBuyPrice = it => Math.max(1, Math.ceil(item(it).value * ((FD().pack || {}).buyMarkup || 1.2)));
export const packSellPrice = it => Math.max(1, Math.floor(item(it).value * ((FD().pack || {}).sellRate || 0.8)));
export function packBuy(id, it) {            // you buy one from them
  const p = packOf(id), price = packBuyPrice(it);
  if (!p || (p.items[it] || 0) < 1) return { ok: false, msg: 'They do not have that.' };
  if (S.gold < price) return { ok: false, msg: `Needs ${price} gold.` };
  S.gold -= price; p.gold += price; p.items[it]--; if (!p.items[it]) delete p.items[it]; give(it, 1); emit('gold'); autosave(); return { ok: true, msg: `Bought 1 ${item(it).name} for ${price}.` };
}
export function packSell(id, it) {           // you sell one to them, from their cash
  const p = packOf(id), price = packSellPrice(it);
  if (!p || !(S.inv[it] > 0)) return { ok: false, msg: 'You do not have that.' };
  if (item(it).quest) return { ok: false, msg: 'Quest items are not for sale.' };
  if (p.gold < price) return { ok: false, msg: 'They cannot afford it.' };
  take(it, 1); p.gold -= price; S.gold += price; p.items[it] = (p.items[it] || 0) + 1; emit('gold'); autosave(); return { ok: true, msg: `Sold 1 ${item(it).name} for ${price}.` };
}

// ----- garden beds (Farm tab): plant on land you own, harvest when ready -----
export const cropDef = id => (D.crops?.crops || []).find(c => c.id === id);
export function beds() {
  const base = D.crops?.bedsPerPlot || 6, out = [];
  for (const plot of Object.keys(S.land.plots)) { const n = plotDef(plot)?.beds || base;   // v0.38.3: a farmland tract has more beds (land.json plot.beds)
    const row = (S.farm.beds[plot] ||= []); while (row.length < n) row.push(null); row.length = Math.max(row.length, n); row.forEach((b, i) => out.push({ plot, i, bed: b })); }
  return out;
}
export const bedReady = b => !!b && S.time.day - b.day + (b.bonus || 0) >= cropDef(b.crop).days;   // v0.18.6: watering and Bloom add days
export const bedDaysLeft = b => b ? Math.max(0, cropDef(b.crop).days - (S.time.day - b.day) - (b.bonus || 0)) : 0;
export function plant(plot, i, id) {
  beds();   // make sure every owned plot has its beds
  const c = cropDef(id), row = S.farm.beds[plot];
  if (!c || !S.land.plots[plot] || !row || i < 0 || i >= row.length) return { ok: false, msg: 'No bed there.' };
  if (row[i]) return { ok: false, msg: 'Something is growing there already.' };
  if (!spend(c.seed)) return { ok: false, msg: `Seeds for ${c.name.toLowerCase()} cost ${c.seed} gold.` };
  row[i] = { crop: id, day: S.time.day }; addXp('farming', 1); autosave(); emit('farm'); return { ok: true, msg: `Planted ${c.name.toLowerCase()}.` };
}
export function harvest(plot, i) {
  const row = S.farm.beds[plot], b = row?.[i]; if (!b) return { ok: false, msg: 'Nothing planted.' };
  const c = cropDef(b.crop); if (!bedReady(b)) return { ok: false, msg: `${c.name} needs ${bedDaysLeft(b)} more day${bedDaysLeft(b) === 1 ? '' : 's'}.` };
  const n = c.yield[0] + Math.floor(Math.random() * (c.yield[1] - c.yield[0] + 1));
  give(c.id, n); addXp('farming', 2 + Math.round(c.days / 3));
  if (c.regrow) { b.day = S.time.day - c.days + c.regrow; b.bonus = 0; } else row[i] = null;     // fruit comes back; the rest is cleared
  S.stats.harvested = (S.stats.harvested || 0) + n; logEvent(`Harvested ${n} ${c.name.toLowerCase()}`); autosave(); emit('farm'); return { ok: true, n, id: c.id, msg: `+${n} ${c.name}` };
}
export function harvestAll() { let got = {}; for (const { plot, i, bed } of beds()) if (bedReady(bed)) { const r = harvest(plot, i); if (r.ok) got[r.id] = (got[r.id] || 0) + r.n; } return got; }

// ----- your horse -----
export const horse = () => S.mounts.horse;
export const horseCfg = () => D.animals?.horse || {};
const cleanName = t => String(t ?? '').replace(/[\u0000-\u001f<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, 16);
export function adoptHorse(name) {
  if (S.mounts.horse) return { ok: false, msg: 'You already have a horse.' };
  if (stableHorses().length >= HORSE_CAP()) return { ok: false, msg: 'Your stable is full.' };
  if (!ownsLand()) return { ok: false, msg: 'Own a plot of land first, so the horse has a home.' };
  const cost = horseCfg().adoptCost || 150; if (!spend(cost)) return { ok: false, msg: `A horse costs ${cost} gold.` };
  const names = horseCfg().names || ['Biscuit'];
  S.mounts.horse = { name: cleanName(name) || names[hash(S.house) % names.length], bond: 0, fed: { day: 0, n: 0 } };
  logEvent(`Adopted a horse named ${S.mounts.horse.name}`); emit('horse'); autosave(); return { ok: true, msg: `${S.mounts.horse.name} is yours.` };
}
export function renameHorse(name) { const h = S.mounts.horse, n = cleanName(name); if (!h || !n) return false; h.name = n; emit('horse'); autosave(); return true; }
export const horseKin = () => !!S.mounts.horse && S.mounts.horse.bond >= (horseCfg().kinBond || 50);
export function feedHorse(id) {
  const h = S.mounts.horse; if (!h) return { ok: false, msg: 'You have no horse.' };
  if (!(horseCfg().likes || []).includes(id)) return { ok: false, msg: `${h.name} does not care for that. Try carrots or oats.` };
  if (h.fed.day !== S.time.day) h.fed = { day: S.time.day, n: 0 };
  if (h.fed.n >= (horseCfg().feedPerDay || 3)) return { ok: false, msg: `${h.name} is full for today.` };
  if (!take(id, 1)) return { ok: false, msg: 'You have none.' };
  h.fed.n++; h.bond = Math.min(100, h.bond + (horseCfg().feedBond || 10)); logEvent(`Fed ${h.name} ${item(id).name.toLowerCase()}`); emit('horse'); autosave();
  return { ok: true, msg: horseKin() && h.bond - (horseCfg().feedBond || 10) < (horseCfg().kinBond || 50) ? `${h.name} is kin now. They will follow you.` : `${h.name} munches happily.` };
}
export function setRiding(on) { if (!S.mounts.horse) return false; if (on && S.vehicles?.riding) vehDismount(); S.mounts.riding = !!on; emit('horse'); return S.mounts.riding; }
export const rideFactor = () => (vehRiding() ? vehType(vehActive().type).speed : S.mounts?.horse && S.mounts.riding ? (horseCfg().rideSpeed || 2) : 1);
// ---------- v0.21.7 The Three Brothers: vehicles ----------
export const VEH = () => D.vehicles || { shop: {}, types: [], models: [], palette: [], lines: {} };
export const vehType = id => VEH().types.find(t => t.id === id) || { id, name: id, speed: 1, reduce: 0 };
export const vehModel = id => VEH().models.find(m => m.id === id);
export const vehOwned = () => S.vehicles?.owned || [];
export const vehById = uid => vehOwned().find(v => v.uid === uid);
export const vehActive = () => vehById(S.vehicles?.active);
export const vehRiding = () => !!(S.vehicles?.riding && vehActive());
export const vehReduce = () => (vehRiding() ? vehType(vehActive().type).reduce || 0 : 0);
export const hasThumbDrive = () => !!S.vehicles?.drive;
export const vehStoredCount = () => vehOwned().filter(v => v.spot === 'drive').length;
const tileOf = () => [Math.floor(S.pos.x / 32), Math.floor(S.pos.y / 32)];
export function nearHome(tx, ty) {   // within the shop's home radius of any plot you own
  const r = VEH().shop.homeRadius || 10;
  return Object.keys(S.land?.plots || {}).some(id => { const d = plotDef(id); if (!d?.rect) return false; const [x, y, w, h] = d.rect; return tx >= x - r && tx <= x + w + r && ty >= y - r && ty <= y + h + r; });
}
export function vehBuy(modelId) {
  const m = vehModel(modelId); if (!m) return { ok: false, msg: 'No such model.' };
  if (!spend(m.price)) return { ok: false, msg: `The ${m.name} costs ${m.price} gold.` };
  const V = S.vehicles, margin = VEH().shop.margin || 0.25, [tx, ty] = tileOf();
  V.owned.push({ uid: ++V.uid, model: m.id, type: m.type, name: m.name, color: m.color, spot: { x: tx - 2 + (V.owned.length % 5) * 2, y: ty + 1 + (V.owned.length > 4 ? 1 : 0) } });
  V.sales++; V.profit += Math.round(m.price * margin / (1 + margin)); logEvent(`Bought a ${m.name} from the Three Brothers`);
  let first = false; if (!V.drive) { V.drive = true; first = true; give(VEH().shop.driveItem || 'thumb_drive_99', 1); logEvent("Got Alex's Thumb Drive 99 from the brothers"); }
  emit('vehicle'); autosave();
  return { ok: true, first, msg: first ? `${m.name} is yours. ${VEH().lines?.first || ''}` : `${m.name} is yours. It is parked out front.` };
}
export function vehRename(uid, name) { const v = vehById(uid), n = cleanName(name); if (!v || !n) return false; v.name = n; emit('vehicle'); autosave(); return true; }
export function vehRecolor(uid, color) { const v = vehById(uid); if (!v || !/^#[0-9a-f]{6}$/i.test(color)) return false; v.color = color; emit('vehicle'); autosave(); return true; }
export function vehRide(uid) {
  const v = vehById(uid), V = S.vehicles; if (!v) return { ok: false, msg: 'No such vehicle.' };
  if (V.riding && V.active === uid) return { ok: true, msg: `You are already on ${v.name}.` };
  const [tx, ty] = tileOf(), reach = VEH().shop.parkRadius || 4;
  if (v.spot !== 'drive' && !(v.spot && Math.hypot(v.spot.x - tx, v.spot.y - ty) <= reach)) return { ok: false, msg: `${v.name} is parked at ${v.spot ? v.spot.x + ', ' + v.spot.y : 'a spot'}. Walk up to it first, or keep it in the Thumb Drive.` };
  if (V.riding) vehDismount();
  if (S.mounts?.riding) S.mounts.riding = false;
  v.spot = null; V.active = uid; V.riding = true; emit('vehicle'); emit('horse'); autosave();
  return { ok: true, msg: `You get on ${v.name}. ${vehType(v.type).speed}x speed.` };
}
export function vehDismount() {   // parks it near a home, stores it in the Thumb Drive when you are away from home, or leaves it where you stand
  const V = S.vehicles, v = vehActive(); if (!V?.riding || !v) { if (V) V.riding = false; return { ok: false, msg: 'You are not on a vehicle.' }; }
  const [tx, ty] = tileOf(); V.riding = false;
  if (nearHome(tx, ty) || !V.drive) { v.spot = { x: tx, y: ty }; emit('vehicle'); autosave(); return { ok: true, msg: `${v.name} is parked here${nearHome(tx, ty) ? ', near home' : ''}.` }; }
  v.spot = 'drive'; V.active = null; emit('vehicle'); autosave(); return { ok: true, msg: `${v.name} folds away into the Thumb Drive.` };
}
export function vehPark(uid) {
  const v = vehById(uid), [tx, ty] = tileOf(); if (!v) return { ok: false, msg: 'No such vehicle.' };
  if (!nearHome(tx, ty)) return { ok: false, msg: `Park within ${VEH().shop.homeRadius || 10} tiles of one of your plots, or store it in the Thumb Drive.` };
  if (S.vehicles.riding && S.vehicles.active === uid) S.vehicles.riding = false;
  v.spot = { x: tx, y: ty }; emit('vehicle'); autosave(); return { ok: true, msg: `${v.name} is parked here.` };
}
export function vehStore(uid) {
  const v = vehById(uid); if (!v) return { ok: false, msg: 'No such vehicle.' };
  if (!S.vehicles.drive) return { ok: false, msg: "You need Alex's Thumb Drive 99. The brothers give one with your first vehicle." };
  if (S.vehicles.riding && S.vehicles.active === uid) { S.vehicles.riding = false; S.vehicles.active = null; }
  v.spot = 'drive'; emit('vehicle'); autosave(); return { ok: true, msg: `${v.name} folds away into the Thumb Drive.` };
}
export function vehBringOut(uid) {   // beside you, ready to ride
  const v = vehById(uid), [tx, ty] = tileOf(); if (!v || v.spot !== 'drive') return { ok: false, msg: 'It is not in the Thumb Drive.' };
  v.spot = { x: tx + 1, y: ty }; emit('vehicle'); autosave(); return { ok: true, msg: `${v.name} unfolds beside you.` };
}
export function vehPlace(v) { return v.spot === 'drive' ? 'In the Thumb Drive' : v.spot ? `Parked at ${v.spot.x}, ${v.spot.y}${(() => { const pl = (D.world.places || []).find(q => q.id === placeOfTile(v.spot.x, v.spot.y)); return pl ? ' (' + pl.name + ')' : ''; })()}` : 'Riding now'; }


// ---------- v0.16.5: castles, stable, dogs and weddings ----------
export const CS = () => D.castle || {};
export const castleOwned = () => Object.values(S.land.plots).some(p => p.done && blueprint(p.bp)?.castle);
export function castleGift() {   // the first castle brings a Horse Stable and a dog
  const c = (S.castle ||= { stable: false, horses: [], dogs: [], dog: null, dogPending: false, homes: {} });
  if (c.stable) return false; c.stable = true; if (!c.dogs.length) c.dogPending = true;
  logEvent('A castle is yours: a Horse Stable and a companion dog come with it'); emit('land'); autosave(); return true;
}
export const stableHorses = () => [S.mounts.horse, ...(S.castle.horses || [])].filter(Boolean);
export function stableAdopt() {
  if (!S.castle.stable) return { ok: false, msg: 'You need a castle first.' };
  const max = HORSE_CAP(); if (stableHorses().length >= max) return { ok: false, msg: `The stable holds ${max} horses.` };
  const cost = horseCfg().adoptCost || 150; if (!spend(cost)) return { ok: false, msg: `A horse costs ${cost} gold.` };
  const names = horseCfg().names || ['Biscuit'], used = stableHorses().map(h => h.name), name = names.find(n => !used.includes(n)) || `${names[0]} ${used.length + 1}`;
  const h = { name, bond: 0, fed: { day: 0, n: 0 } };
  if (!S.mounts.horse) S.mounts.horse = h; else S.castle.horses.push(h);
  logEvent(`Adopted ${name} at the castle stable`); emit('horse'); autosave(); return { ok: true, msg: `${name} joins the stable.` };
}
export function stableSwap(i) {   // bring a stabled horse out as the one you ride
  const h = S.castle.horses[i]; if (!h) return false;
  S.castle.horses[i] = S.mounts.horse; if (!S.castle.horses[i]) S.castle.horses.splice(i, 1);
  S.mounts.horse = h; S.mounts.riding = false; emit('horse'); autosave(); return true;
}
// v0.18.5: Applewick Stables sells horses in more coats (up to 6 in all); extra horses are boarded in the stable list
export const horseCoats = () => horseCfg().coats || [];
export const horseCoatsFor = shopId => { const r = D.biz.shops[shopId]?.region || ''; return horseCoats().filter(c => (c.region || '') === r); };   // v0.24.4: each stable sells its own region's breeds
export const desertRide = () => { const c = horseCoats().find(x => x.id === horseCoat(S.mounts?.horse)); return !!(S.mounts?.horse && S.mounts.riding && c?.desert); };   // desert breeds sip less water
export const horseCoat = h => h?.coat || 'bay';
export const horseSpriteId = h => horseCoat(h) === 'bay' ? 'horse' : 'horse_' + horseCoat(h);
export function horseBuy(coat) {
  const c = horseCoats().find(x => x.id === coat); if (!c) return { ok: false, msg: 'No such coat.' };
  const max = HORSE_CAP(); if (stableHorses().length >= max) return { ok: false, msg: `You can keep ${max} horses. Sell or free a stall first.` };
  if (!spend(c.price)) return { ok: false, msg: `A ${c.name.toLowerCase()} horse costs ${c.price} gold.` };
  const names = horseCfg().names || ['Biscuit'], used = stableHorses().map(h => h.name), name = names.find(n => !used.includes(n)) || `${names[0]} ${used.length + 1}`;
  const h = { name, coat: c.id, bond: 0, fed: { day: 0, n: 0 } };
  if (!S.mounts.horse) S.mounts.horse = h; else S.castle.horses.push(h);
  logEvent(`Bought ${name}, a ${c.name.toLowerCase()} horse`); emit('horse'); autosave(); return { ok: true, msg: `${name} is yours.` };
}
export const breedDef = id => (CS().dogs?.breeds || []).find(b => b.id === id) || (PETS().adoptOnly || []).find(b => b.id === id);
export const dogOut = () => S.castle?.dog ? breedDef(S.castle.dog) : null;
// A breed may have exactly one modest specialty. No stacking, no new save schema.
export function dogBehavior(id) {
  const cfg=CS().dogs, b=breedDef(id)?.breedBonus;
  const multiplier=(kind,min,max)=>b?.kind===kind&&Number.isFinite(b.value)?Math.max(min,Math.min(max,b.value)):1;
  return {hit:cfg.hit,everyMs:Math.round(cfg.everyMs*multiplier('interval',.92,1)),
    fetchRange:cfg.fetchRange*multiplier('fetchRange',1,1.3),huntRange:cfg.huntRange*multiplier('huntRange',1,1.2),
    followSpeed:1.25*multiplier('followSpeed',1,1.15),chaseSpeed:1.7*multiplier('chaseSpeed',1,1.15),
    fetchSpeed:1.7*multiplier('fetchSpeed',1,1.15),followGap:multiplier('followGap',.8,1),
    homeGold:b?.kind==='homeGold'&&Number.isFinite(b.value)?Math.max(0,Math.min(3,Math.floor(b.value))):0};
}
// v0.18.0: companion pets: names, wait, camp, call, shared cap
export const PET_CAP = 8, HORSE_CAP = () => CS().stable?.max || 10;
export const PETS = () => D.pets || {};
const KINDS = ['dog', 'cat', 'eagle', 'fish'];
export const petKind = id => String(id).startsWith('cat_') ? 'cat' : String(id).startsWith('eagle_') ? 'eagle' : String(id).startsWith('fish_') ? 'fish' : 'dog';
export const petList = k => (k === 'dog' ? S.castle?.dogs : k === 'cat' ? S.pets?.cats : k === 'fish' ? S.pets?.fishes : S.pets?.eagles) || [];
export const petDefs = k => (k === 'dog' ? CS().dogs?.breeds : k === 'cat' ? PETS().cats : k === 'fish' ? PETS().fishes : PETS().eagles) || [];
// v0.33.1 Reef fish pets: optional (Menu > Settings), they swim with you underwater and rest at camp on land. Bold fish fight, calm fish find reef goods.
export const fishOn = () => S?.prefs?.fishPets === true;   // v0.38.12: off until you turn it on in Settings
export function fishFind(id) { const d = petDef(id), f = d?.finds; if (!f) return null; give(f, 1); return f; }
export const petDef = id => petDefs(petKind(id)).find(x => x.id === id) || (PETS().adoptOnly || []).find(x => x.id === id);   // v0.46.7: the Society's pets are given, never sold
export const petOutId = k => (k === 'dog' ? S.castle?.dog : S.pets?.out?.[k]) || null;
const setOut = (k, id) => { if (k === 'dog') S.castle.dog = id; else S.pets.out[k] = id; };
export const petOutIds = () => KINDS.map(petOutId).filter(Boolean);
export const petsOwned = k => k ? petList(k).length : KINDS.reduce((n, x) => n + petList(x).length, 0);   // v0.38.11: the cap of 4 is per kind (4 dogs, 4 cats, 4 eagles, 4 fish; horses have their own 6)
export const petHas = id => petList(petKind(id)).includes(id);
export const petName = id => S.pets?.names?.[id] || petDef(id)?.name || id;
export const dogName = petName;
export function renamePet(id, name) { const n = cleanName(name); if (!n || !petHas(id)) return false; S.pets.names[id] = n; emit('dogs'); autosave(); return true; }
export const renameDog = renamePet;
export const petSpot = id => S.pets?.spots?.[id] || null;
export const dogSpot = petSpot;
export const petState = id => petOutIds().includes(id) ? 'with you' : petSpot(id) ? 'waiting' : dogHome(id) ? 'at a house' : 'at camp';
export const dogState = petState;
export const petActive = k => [petOutId(k), k === 'dog' ? S.pets.last : S.pets.lastBy[k], ...petList(k)].find(id => id && petHas(id)) || null;
export const dogActive = () => petActive('dog');
const markLast = (k, id) => { if (k === 'dog') S.pets.last = id; else S.pets.lastBy[k] = id; };
export function petCall(id) {          // always works: the pet comes straight back to you
  if (!petHas(id)) return false; const k = petKind(id), cur = petOutId(k);
  if (cur && cur !== id) delete S.pets.spots[cur];
  delete S.pets.spots[id]; delete S.castle.homes[id]; setOut(k, id); markLast(k, id); emit('dogs'); autosave(); return true;
}
export const dogCall = petCall;
export function petWait(k, x, y, auto = false) {   // stays where it is; still comes when called
  const id = petOutId(k); if (!id) return false;
  S.pets.spots[id] = { x: Math.round(x), y: Math.round(y), auto: !!auto }; setOut(k, null); markLast(k, id); emit('dogs'); autosave(); return true;
}
export const dogWait = (x, y, auto) => petWait('dog', x, y, auto);
export function petCamp(id) {          // back to the camp site
  if (!id || !petHas(id)) return false; const k = petKind(id);
  if (petOutId(k) === id) setOut(k, null); delete S.pets.spots[id]; delete S.castle.homes[id]; markLast(k, id); emit('dogs'); autosave(); return true;
}
export const dogCamp = id => petCamp(id || S.castle.dog);
export const petsWaiting = () => Object.entries(S.pets?.spots || {}).filter(([id, v]) => v && petHas(id) && !petOutIds().includes(id)).map(([id, v]) => ({ id, ...v }));
export const dogsWaiting = petsWaiting;
export function petBuy(k, id) {        // cats and eagles come from their shops
  const d = petDefs(k).find(x => x.id === id); if (!d) return { ok: false, msg: 'No such pet.' };
  if (petHas(id)) return { ok: false, msg: 'Already yours.' };
  if (petsOwned(k) >= PET_CAP) return { ok: false, msg: `You can keep ${PET_CAP} of each kind of pet (${k === 'fish' ? 'fish' : k + 's'} are full). Send one to a new home first.` };
  if (!spend(d.price)) return { ok: false, msg: `${d.name} costs ${d.price} gold.` };
  petList(k).push(id); if (!petOutId(k)) { setOut(k, id); markLast(k, id); } logEvent(`${d.name} joins you`); emit('dogs'); autosave(); return { ok: true, msg: `${d.name} is yours.` };
}
function detachPet(id) {
  if (!petHas(id)) return false;
  const k=petKind(id), l=petList(k);
  if(petOutId(k)===id)setOut(k,null);
  l.splice(l.indexOf(id),1);
  delete S.pets.names[id]; delete S.pets.spots[id]; delete S.castle.homes[id]; delete S.pets.inside?.[id];
  if(S.pets.last===id) S.pets.last=null;
  if(S.pets.lastBy[k]===id) S.pets.lastBy[k]=null;
  return true;
}
export function petRelease(id) { if(!detachPet(id))return false; emit('dogs');autosave();return true; }
function detachHorse(index) {
  const h=stableHorses()[index]; if(!h)return null;
  if(h===S.mounts.horse){S.mounts.riding=false;S.mounts.horse=S.castle.horses.shift()||null;}
  else S.castle.horses.splice(S.castle.horses.indexOf(h),1);
  return h;
}
export function horseRelease(index){if(!detachHorse(index))return false;emit('horse');autosave();return true;}
export const giftedCompanions=()=>S.pets.gifted ||= [];
export const companionRecipients=()=>[...new Set([...S.followers.party,...Object.keys(S.followers.waiting)])].filter(id=>followerDef(id)&&npcInfo(id)).map(id=>({id,name:npcInfo(id).name}));

// Aquatic residence and bounded species specialties (existing pet save fields).
export const fishSeaHomes = () => PETS().seaHomes || [];
export const fishWaterAt = (x,y) => {const tx=Math.floor(x/32),ty=Math.floor(y/32),rows=ty<0?D.world.north?.rows:D.world.rows;return rows?.[ty<0?rows.length+ty:ty]?.[tx]==='~';};
export const fishAquariumPlaces = () => petPlaces().filter(p=>p.id.startsWith('estate:') && p.inside);
export const fishAquariumEligible = id => petKind(id)==='fish' && !!petDef(id) && !/shark|sawfish|eagle_ray|dolphin|flyingfish/.test(id);
export const fishAquariumOccupant = place => petList('fish').find(id=>dogHome(id)===place && fishAquariumEligible(id)) || null;
export function fishAquarium(id,place) {
  if(!petHas(id)||!fishAquariumEligible(id)||!fishAquariumPlaces().some(p=>p.id===place))return {ok:false,msg:'Choose a suitable reef companion and an owned estate with an interior.'};
  const other=fishAquariumOccupant(place);if(other&&other!==id)return {ok:false,msg:'This aquarium already has a companion.'};
  if(petOutId('fish')===id)setOut('fish',null);delete S.pets.spots[id];S.castle.homes[id]=place; S.pets.inside ||= {};S.pets.inside[id]=true;emit('dogs');autosave();return {ok:true,msg:petName(id)+' is now in the estate aquarium.'};
}
export function fishBehavior(id) {
 const d=petDef(id),b=d?.specialty,m=(k,min,max)=>b?.kind===k&&Number.isFinite(b.value)?Math.max(min,Math.min(max,b.value)):1;
 return {reach:130*m('reach',1,1.2),follow:.08*m('follow',1,1.15),attackMs:Math.round((d?.traits?.everyMs||2600)*m('attack',.92,1)),findMs:Math.round(90000*m('find',.85,1)),hit:d?Math.max(1,Math.min(4,Math.round(d.damage||d.traits?.hit||1))):0};
}

// Calm aquatic companions defend only during an ongoing nearby fight; treasure finding remains independent.
export const fishCanAttack = (id,engaged=false) => petKind(id)==='fish' && !!petDef(id) && (petDef(id).temper==='bold'||engaged);

export function companionHome(g) {
  if(g.pet_type==='fish')return fishSeaHomes().find(h=>h.id===g.home_location_id)||fishSeaHomes().find(h=>h.id==='sea:sz_reef')||null;
  if(g.home_location_id.startsWith('npc:')) {
    const n=npcInfo(g.owner_follower_id); if(n)return {name:n.name+"'s home",x:n.x,y:n.y};
  }
  return destinations().find(d=>d.id===g.home_location_id)||null;
}
export function giftCompanion(kind,key,recipient,place='') {
  if(!companionRecipients().some(r=>r.id===recipient))return {ok:false,msg:'Choose a recruited follower.'};
  if(kind==='fish'&&!fishSeaHomes().some(p=>p.id===place))return {ok:false,msg:'Choose a sea for this companion.'};
  if(kind!=='fish'&&place&&!petPlaces().some(p=>p.id===place))return {ok:false,msg:'Choose an owned property.'};
  const horse=kind==='horse'?stableHorses()[Number(key)]:null;
  if(kind==='horse'?!horse:!KINDS.includes(kind)||!petHas(key)||petKind(key)!==kind)return {ok:false,msg:'Companion not found.'};
  const name=horse?horse.name:petName(key), rewardKey=horse?(horse.giftRewardKey ||= 'horse:'+ (S.pets.giftSerial||0)+':'+name):key;
  const home=place||'npc:'+recipient;
  const record={id:'companion:'+ (S.pets.giftSerial=(S.pets.giftSerial||0)+1),owner_follower_id:recipient,home_location_id:home,pet_type:kind,custom_name:name,...(horse?{horse:{...horse}}:{breed_id:key})};
  if(horse)detachHorse(Number(key));else detachPet(key);
  giftedCompanions().push(record);
  const rewards=S.pets.giftRewards ||= {}, m=S.markbook.met[recipient]; let gain=0;
  if(!rewards[rewardKey]&&m){gain=bump(fresh(m,recipient),5);rewards[rewardKey]=true;emit('markbook',{id:recipient});}
  emit('dogs');emit('horse');autosave();return {ok:true,msg:name+' has a new home.'+(gain?' Affection +'+gain+'.':'')};
}
export function reclaimCompanion(id) {
  const list=giftedCompanions(),g=list.find(x=>x.id===id);if(!g)return {ok:false,msg:'Companion not found.'};
  const home=companionHome(g);if(!home||Math.hypot(S.pos.x-(home.x*32+16),S.pos.y-(home.y*32+16))>160)return {ok:false,msg:'Visit their home to bring them back.'};
  if(g.pet_type==='fish'&&!fishWaterAt(S.pos.x,S.pos.y))return {ok:false,msg:'Sail to their sea to bring them back.'};
  if(g.pet_type==='horse'){
    if(stableHorses().length>=HORSE_CAP())return {ok:false,msg:'Your stable is full.'};
    if(!S.mounts.horse)S.mounts.horse=g.horse;else S.castle.horses.push(g.horse);
  }else{
    if(petsOwned(g.pet_type)>=PET_CAP||petHas(g.breed_id))return {ok:false,msg:'No available slot for this companion.'};
    petList(g.pet_type).push(g.breed_id);S.pets.names[g.breed_id]=g.custom_name;
  }
  list.splice(list.indexOf(g),1);emit('dogs');emit('horse');autosave();return {ok:true,msg:g.custom_name+' is back with you.'};
}
export function setPetButton(k, on) { S.pets.buttons[k] = !!on; emit('dogs'); autosave(); }
// strays and house cats you can pet, and adopt
export const catAvailable = c => (!c.hours || inHours(hourNow(), c.hours)) && (!c.rare || S.time.day % c.rare === 0);   // v0.24.6: wild cats keep their own hours; the rarest only some days
export const strays = () => [...(PETS().strays || []), ...(PETS().wildCats || [])].filter(c => !S.pets.adopted[c.id]);
export const houseCats = () => (PETS().houseCats || []).filter(c => !S.pets.adopted[c.id]);
export const regionalPets=()=> (PETS().regionalPets||[]).filter(c=>!S.pets.adopted[c.id]);
export const regionalPetsOf=owner=>regionalPets().filter(c=>c.owner===owner);
export const regionalPetTrust=c=>({count:Math.min(S.pets.petted[c.id]||0,c.petNeed||PETS().petNeed||3),need:c.petNeed||PETS().petNeed||3});
export function regionalAdoptionWhy(id,ownerId=null) {
 const c=regionalPets().find(x=>x.id===id);if(!c)return 'This companion is no longer available.';
 if(ownerId!==null&&ownerId!==c.owner)return 'Ask the companion\'s own caretaker.';
 const trust=regionalPetTrust(c);if(trust.count<trust.need)return c.name+' is not used to you yet. Get acquainted nearby ('+trust.count+'/'+trust.need+').';
 const owner=ownerId&&npcInfo(ownerId);
 const nearPet=Math.hypot(S.pos.x-(c.x*32+16),S.pos.y-(c.y*32+24))<=96;
 const nearOwner=owner&&Math.hypot(S.pos.x-(owner.x*32+16),S.pos.y-(owner.y*32+24))<=96;
 if(!nearPet&&!nearOwner)return 'Visit the companion and owner first.';
 const kind=petKind(c.breed);
 if(petHas(c.breed))return 'You already own this breed.';
 if(petsOwned(kind)>=PET_CAP)return 'Your '+kind+' collection is full ('+PET_CAP+'/'+PET_CAP+').';
 return null;
}
export function regionalAdopt(id,ownerId=null) {
 const why=regionalAdoptionWhy(id,ownerId);if(why)return {ok:false,msg:why};
 const c=regionalPets().find(x=>x.id===id),kind=petKind(c.breed);
 petList(kind).push(c.breed);S.pets.names[c.breed]=c.name;S.pets.adopted[id]=true;if(!petOutId(kind)){setOut(kind,c.breed);markLast(kind,c.breed);}
 logEvent(c.name+' was adopted from '+npcInfo(c.owner).name);emit('dogs');autosave();return {ok:true,msg:c.name+' has chosen you. Take good care of them.'};
}
export function catPet(c) { const n = S.pets.petted[c.id] = (S.pets.petted[c.id] || 0) + 1; const L = c.regional ? ['You greet '+c.name+' gently.',''+c.name+' is warming up to you.',''+c.name+' seems happy to see you.'] : PETS().lines.pet; emit('dogs'); autosave(); return L[(n - 1) % L.length]; }
export function catAdopt(c, house) {
  const L = PETS().lines, f = t => t.replace(/\{name\}/g, c.name).replace('{cap}', PET_CAP).replace('{breed}', petDef(c.breed)?.name || 'cat');
  if (S.pets.adopted[c.id]) return { ok: false, msg: '' };
  if (c.wild && (S.pets.petted[c.id] || 0) < (c.petNeed || PETS().petNeed || 3)) return { ok: false, msg: f(L.wildNo) };
  if (house && (S.pets.petted[c.id] || 0) < (PETS().petNeed || 3)) return { ok: false, msg: f(L.askNo) };
  if (petHas(c.breed)) return { ok: false, msg: f(L.have) };
  if (petsOwned('cat') >= PET_CAP) return { ok: false, msg: f(L.full) };
  S.pets.cats.push(c.breed); S.pets.names[c.breed] = c.name; S.pets.adopted[c.id] = true; if (!petOutId('cat')) { S.pets.out.cat = c.breed; S.pets.lastBy.cat = c.breed; }
  logEvent(`${c.name} the ${petDef(c.breed)?.name || 'cat'} joins you`); emit('dogs'); autosave(); return { ok: true, msg: f(c.wild ? L.wildYes : house ? L.askYes : L.strayAdopt) };
}
export const absMin = () => S.time.day * 1440 + S.time.min;
export function eagleFish(nearWater) {   // the eagle catches a fish when you are by water
  const id = petOutId('eagle'), E = PETS().eagle; if (!id) return { ok: false, msg: 'No eagle is with you.' };
  if (!nearWater) return { ok: false, msg: `${petName(id)} needs water close by to fish.` };
  if (absMin() < (S.pets.cd.fish || 0)) return { ok: false, msg: `${petName(id)} is still digesting. Try again later.` };
  S.pets.cd.fish = absMin() + E.fishCooldownMin; const it = PETS().fish; give(it, 1); emit('inv'); autosave(); return { ok: true, msg: `${petName(id)} brings you a fish.`, item: it };
}
export function eagleSurveyReady() { const id = petOutId('eagle'); if (!id) return 'No eagle is with you.'; if (absMin() < (S.pets.cd.survey || 0)) return `${petName(id)} is still resting.`; return ''; }
export function eagleSurveyDone() { S.pets.cd.survey = absMin() + PETS().eagle.surveyCooldownMin; autosave(); }
export function setDungeonPref(v) { S.pets.dungeon = v === 'along' ? 'along' : 'wait'; emit('dogs'); autosave(); }
export function renameHorseAt(i, name) { const h = stableHorses()[i], n = cleanName(name); if (!h || !n) return false; h.name = n; emit('horse'); autosave(); return true; }
// the closest building of a kind (for "nearest ranch" and "nearest dog shop")
export function nearestOf(ids) { const l = ids.map(nearestPlace).filter(Boolean); return l.sort((a, b) => a.tiles - b.tiles)[0] || null; }
export function nearestPlace(id) {
  const b = (D.world?.buildings || []).find(x => x.id === id); if (!b) return null;
  const dx = (b.x + b.w / 2) - S.pos.x / 32, dy = (b.y + b.h / 2) - S.pos.y / 32, d = Math.round(Math.hypot(dx, dy));
  const dir = (dy < -Math.abs(dx) * 0.5 ? 'north' : dy > Math.abs(dx) * 0.5 ? 'south' : '') + (dx > Math.abs(dy) * 0.5 ? 'east' : dx < -Math.abs(dy) * 0.5 ? 'west' : '');
  return { name: b.name, tiles: d, dir: d < 6 ? 'right here' : dir };
}
export function dogChoose(id) {   // the free gift dog
  if (!S.castle.dogPending || !breedDef(id) || petHas(id) || petsOwned('dog') >= PET_CAP) return false;
  S.castle.dogPending = false; S.castle.dogs.push(id); S.castle.dog = id; logEvent(`${breedDef(id).name} is your companion dog`); emit('dogs'); autosave(); return true;
}
export function dogBuy(id, atShop = false) {   // castle breeds can be adopted at the castle kennel; every breed is sold at the Dog Shop
  const b = breedDef(id); if (!b) return { ok: false, msg: 'No such dog.' };
  if (!atShop && !(b.castle && S.castle.stable)) return { ok: false, msg: b.castle ? 'You need a castle first.' : 'Find that breed at the Dog Shop in Aldermark.' };
  if (S.castle.dogs.includes(id)) return { ok: false, msg: 'Already yours.' };
  if (petsOwned('dog') >= PET_CAP) return { ok: false, msg: `You can keep ${PET_CAP} dogs. Send one to a new home first.` };
  const cost = b.price || CS().dogs?.kennelCost || 250; if (!spend(cost)) return { ok: false, msg: `${b.name} costs ${cost} gold.` };
  S.castle.dogs.push(id); if (!S.castle.dog) S.castle.dog = id; logEvent(`${b.name} joins your dogs`); emit('dogs'); autosave(); return { ok: true, msg: `${b.name} is yours.` };
}
export function dogSet(id) {      // bring one dog along (null leaves them all behind); it leaves any house it guarded
  if (id && !S.castle.dogs.includes(id)) return false; S.castle.dog = id || null; if (id) { delete S.castle.homes[id]; delete S.pets.spots[id]; S.pets.last = id; } emit('dogs'); autosave(); return true;
}
// v0.17.1: send a dog to guard any house you own in Aldermark
export const dogHome = id => S.castle?.homes?.[id] || null;
// v0.39.1.2: a companion (dog, cat or eagle) can be sent to ANY property you own: halls, built plots, Golden Society estates and manors. They wait out front (or inside, when the home has an interior).
const shortName = n => String(n).replace(/\s*\(.*\)\s*$/, '');
export const petPlaces = () => destinations().filter(d => d.id !== FD().home.id && d.id !== AW().court?.id && d.id !== CR().safe?.id).map(d => ({ id: d.id, name: shortName(d.name), inside: !!homeOfDest(d.id) }));
export const homesOwned = petPlaces;
export const petInside = id => !!S.pets?.inside?.[id];
export function dogSend(id, destId, inside = false) {
  if (!petHas(id)) return false;
  if(petKind(id)==='fish'&&destId)return fishAquarium(id,destId).ok;
  if (destId && !petPlaces().some(p => p.id === destId)) return false;
  if (petOutId(petKind(id)) === id) setOut(petKind(id), null); delete S.pets.spots[id]; S.pets.inside ||= {};
  if (destId) { S.castle.homes[id] = destId; if (inside && homeOfDest(destId)) S.pets.inside[id] = true; else delete S.pets.inside[id]; } else { delete S.castle.homes[id]; delete S.pets.inside[id]; }
  emit('dogs'); autosave(); return true;
}
export const dogsAtHome = () => { if (!Object.keys(S.castle?.homes || {}).length) return []; const ok = new Set(petPlaces().map(p => p.id)); return Object.entries(S.castle?.homes || {}).filter(([id, pid]) => petHas(id) && ok.has(pid)).map(([id, pid]) => ({ id, plot: pid })); };
export function dogHomeGives() {
  const g = CS().dogs?.homeGold || 0, list = dogsAtHome().filter(d => petKind(d.id)!=='fish' && S.land.plots[d.plot]?.done); if (!g || !list.length) return;
  const t = list.reduce((sum,d)=>sum+g+(petKind(d.id)==='dog'?dogBehavior(d.id).homeGold:0),0); S.gold += t; S.stats.earned += t; emit('gold'); logEvent(`Your guard dogs earned ${t} gold for your houses`);
}
export const spouse = () => S.wedding?.spouse || null;
export const dukeTitle = () => S.anna?.title ? titleName(S.anna.title) : S.lyceria?.duke ? LY().duke.titles[S.look?.gender === 'female' ? 'female' : 'male'] : S.wedding?.spouse && S.flags?.duke ? (CS().wedding?.title?.[S.look?.gender === 'female' ? 'female' : 'male'] || 'Duke') : '';
export function marry(id) {
  if (spouse() || bondKind(id) !== 'romance') return false;
  S.wedding = { spouse: id, day: S.time.day };
  if (id === CS().wedding?.spouse) S.flags.duke = true;
  emit('look');
  logEvent(`Married ${D.npcs.npcs.find(n => n.id === id)?.name || id}`); emit('followers'); autosave(); return true;
}

// ---------- v0.16.6: the Silver Shop wardrobe and Nissa's wedding ----------
export const fashionGear = () => (D.gear?.gear || []).filter(g => g.fashion);
export const fashionColor = id => { const g = gearDef(id), d = g?.designs?.find(x => x.id === (S.fashion || {})[id]) || g?.designs?.[0]; return d?.color || g?.color; };
export const fashionWorn = () => wornIds().filter(id => gearDef(id)?.fashion).length;
export const fashionBonus = () => S ? Math.min(6, fashionWorn()) / 100 : 0;
export const wardrobeOpen = () => !!S.ventures?.silver_shop;
export function buyFashion(id, design) {
  const g = gearDef(id); if (!g?.fashion) return { ok: false, msg: 'Not on the rack.' };
  if (!wardrobeOpen()) return { ok: false, msg: 'Lease the Silver Shop first.' };
  if (!g.designs.some(d => d.id === design)) design = g.designs[0].id;
  if (S.gearOwned.includes(id)) return { ok: false, msg: 'You already own it. Change its design instead.' };
  if (S.gold < g.price) return { ok: false, msg: `Needs ${g.price} gold.` };
  S.gold -= g.price; (S.fashion ||= {})[id] = design; giveGear(id); emit('gold'); emit('look'); return { ok: true, msg: `You bought the ${g.name} in ${g.designs.find(d => d.id === design).name}.` };
}
export function setDesign(id, design) {
  const g = gearDef(id); if (!g?.fashion || !S.gearOwned.includes(id) || !g.designs.some(d => d.id === design)) return false;
  (S.fashion ||= {})[id] = design; emit('look'); autosave(); return true;
}
export function householdGives() {   // married to Nissa and living in the Silver Mansion
  const w = D.tidelove?.wedding?.perk; if (!w || spouse() !== D.tidelove.npc || !mansionOwned()) return;
  S.gold += w.gold; S.stats.earned += w.gold; emit('gold'); logEvent(w.line.replace('{gold}', w.gold));
}

// ---------- v0.17.0: meals and whetstones give a timed buff ----------
export const mealNow = () => (S?.meal && S.meal.until > nowMin()) ? S.meal : null;
export const mealStat = kind => { const m = mealNow(); return m && m.kind === kind ? m.amount : 0; };
export const mealLeft = () => { const m = mealNow(); return m ? Math.max(1, Math.ceil(m.until - nowMin())) : 0; };
export function startMeal(def) { S.meal = { kind: def.kind, amount: def.amount, until: nowMin() + def.minutes }; emit('meal'); return S.meal; }
export const MEAL_LABEL = { might: 'more damage', guard: 'more damage blocked', swift: 'faster movement' };


// ---------- v0.18.6: The Applewick Story (data/applewick.json, DRAFT): Jon's drive, Annastasia, King Aldric's gifts, Brynjolf ----------
export const AW = () => D.applewick || {};
export const titleName = id => { const t = AW().king?.titles?.[id]; return t ? t[S.look?.gender === 'female' ? 'female' : 'male'] : ''; };
export function grantPlot(id) {   // a plot that is a gift or a prize: the bandit lodge, the Gold Mansion
  const def = plotDef(id); if (!S || !def || S.land.plots[id]) return false;
  const bp = def.prebuilt && blueprint(def.prebuilt);
  S.land.plots[id] = { since: S.time.day, bp: def.prebuilt || null, stage: bp ? bp.stages.length : 0, done: !!bp, damaged: false };
  logEvent(`${def.name} is yours`); emit('land'); checkDeeds(); autosave(); return true;
}
export const k7stage = () => S.k7story?.stage || 'start';
export function k7Decide(id) {   // v0.38.6: the choices in Alex's Lair
  const k = S.k7story ||= { stage: 'start' }; k.stage = id; S.flags['k7Stage_' + id] = true;
  logEvent({ join: 'Stood with Alex in his lair', refused: 'Turned down Alex in his lair', help: 'Stood with Jon against Alex', sovereign: 'Turned down both Alex and Jon' }[id] || 'Met Alex'); autosave(); return true;
}
export function k7Won(who) {   // v0.38.7: the duel is won; what happens to the loser is the next slice
  const k = S.k7story ||= { stage: 'start' }; k.result = who; S.flags['k7Won_' + who] = true;
  logEvent(who === 'alex' ? 'Beat Alex in a duel' : 'Beat Jon in a duel'); autosave(); return true;
}
const K7ID = { alex: 'alex_oriomark', jon: 'jon_saphir' };
export function k7Ally(who) {   // v0.38.8: the one you stood with travels with you (Jon's lair self steps aside)
  meet(K7ID[who]); if (who === 'jon') S.flags.jonGone = true; return isActive(K7ID[who]) || joinParty(K7ID[who]);
}
export function k7Verdict(who, kind) {   // the beaten one's fate: 'follow' (returns 'full' when the party has no room) or 'banish'
  const k = S.k7story ||= { stage: 'start' }, id = K7ID[who];
  if (kind === 'follow') {
    meet(id); if (who === 'jon') S.flags.jonGone = true; if (!isActive(id) && !joinParty(id)) return 'full';
    k.done = 'follow'; S.flags['k7Follower_' + who] = true; logEvent(`${npcInfo(id).name} came with you after the lair`); autosave(); return 'ok';
  }
  S.flags[who + 'Banished'] = true; S.flags[who + 'Gone'] = true; k.done = 'banish'; logEvent(`${who === 'alex' ? 'Alex' : 'Jon'} was sent to a house of their own`); autosave(); return 'ok';
}
export const k7DeedFlag = who => who === 'alex' ? 'deedTigerLily' : 'deedOrangeColonial';
// v0.38.17 The Unclaimed Fortune: turning down what the rival offers (gold or a deed) leaves a hidden cache in the lair; opening it opens the Eighth Signal Gate
export function k7Refuse() { if (!S || S.flags.k7Refused) return false; S.flags.k7Refused = true; logEvent('You turned down the reward'); emit('flags'); return true; }
export function k7CacheOpen() {
  if (!S?.flags.k7Refused || S.flags.k7CacheOpened) return false;
  S.flags.k7CacheOpened = true; S.flags.k8Open = true;
  const a = giveWeapon('tranter_revolver'), b = giveWeapon('blacksmith_knife'); give('banknote_stack', 1); give('bank_deed', 1);
  logEvent('Found The Unclaimed Fortune: a revolver, a knife, a banknote stack and a bank deed'); logEvent('The Eighth Signal Gate opened'); emit('inv'); checkDeeds(); autosave(); return { a, b };
}
export function k7Prize() { const g = D.k7story.after.prize; S.gold += g; S.stats.earned += g; emit('gold'); return g; }
// v0.38.9 The Sovereign path: peace (treaty or reconciliation) or the Duel they settle themselves
export function k7Gold(n) { S.gold += n; S.stats.earned += n; emit('gold'); return n; }
export function k7Peace(kind) {   // 'peace1' (treaty) or 'peace2' (reconciliation, needs Jon as a friend); a failed reconciliation returns 'fail'
  const k = S.k7story ||= { stage: 'start' }; if (kind === 'peace2' && !S.jon?.friend) return 'fail';
  k.done = kind; S.flags[kind === 'peace1' ? 'k7Peace1' : 'k7Peace2'] = true; if (kind === 'peace1') S.flags.jonGone = true;
  logEvent(kind === 'peace1' ? 'Signed the Treaty of Oriomark between Alex and Jon' : 'Alex and Jon reconciled'); autosave(); return 'ok';
}
export function k7DuelWin(winner) { const k = S.k7story ||= { stage: 'start' }; k.winner = winner; S.flags.jonGone = true; logEvent(`${winner === 'alex' ? 'Alex' : 'Jon'} won the duel with ${winner === 'alex' ? 'Jon' : 'Alex'}`); autosave(); return winner === 'alex' ? 'jon' : 'alex'; }
export function k7Fate(kind) {   // the winner asks what happens to the loser: 'banish' (their Kingdom 1 or 2 house) or 'sentence' (the Kingdom 5 Haven House)
  const k = S.k7story, loser = k.winner === 'alex' ? 'jon' : 'alex'; S.flags[loser + (kind === 'banish' ? 'Banished' : 'Sentenced')] = true; S.flags[loser + 'Gone'] = true; k.done = 'duel';
  logEvent(`${loser === 'alex' ? 'Alex' : 'Jon'} was ${kind === 'banish' ? 'sent to a house of their own' : 'given a gentler sentence at the Tidegate'}`); autosave(); return loser;
}
// v0.38.5 Kingdom 7 properties (data/properties.json, DRAFT): deeds are prizes, and a house is occupied only while its story rule holds.
export const PR = () => D.properties || { houses: [] };
export const whenOk = w => !w || ((w.flags || []).every(f => !!S.flags[f]) && !(w.notFlags || []).some(f => !!S.flags[f]));
export const houseDef = plotId => PR().houses.find(h => h.plot === plotId);
export const houseOccupants = plotId => (houseDef(plotId)?.occupants || []).filter(o => whenOk(o.when)).map(o => o.npc);
export function awardDeed(deedFlag) {   // the story hands out a deed; the player may refuse it (refuseDeed), and then nothing is granted
  const h = PR().houses.find(x => x.deed === deedFlag); if (!S || !h || S.flags[deedFlag + 'Refused']) return false;
  S.flags[deedFlag] = true; return grantPlot(h.plot);
}
export function refuseDeed(deedFlag) { if (!S || S.flags[deedFlag]) return false; S.flags[deedFlag + 'Refused'] = true; logEvent('You refused a deed'); return true; }
export function houseNote(plotId) {   // a line for the Construction page: who lives here right now
  const h = houseDef(plotId); if (!h) return '';
  const who = houseOccupants(plotId); return who.length ? `Occupied: ${who.map(id => D.npcs?.npcs?.find(n => n.id === id)?.name || id).join(', ')}` : 'Empty for now';
}
// price helpers: Annastasia's name and a royal title both take a little off
export const annaDisc = kind => { const A = AW(), a = S?.anna || {}; return Math.min(0.5, (a.bonus ? A.discount?.[kind] || 0 : 0) + (a.royal ? A.king?.royalBonus?.[kind] || 0 : 0) + (S?.lyceria?.duke ? LY().duke?.bonus?.[kind] || 0 : 0) + orderDisc(kind)); };
// v0.25.4: Market Day on Anvil Plaza (data/market.json): every few days the stalls sell a little cheaper and buy a little dearer
export const MK = () => D.market || { every: 0, shops: [] };
export const marketOn = (day = S?.time?.day) => !!MK().every && day % MK().every === (MK().offset || 0) % MK().every;
export const marketDaysLeft = (day = S?.time?.day) => { const e = MK().every; return e ? (((MK().offset || 0) - day) % e + e) % e : 0; };
export const marketShop = shop => (MK().shops || []).includes(shop);
export const stallDeal = (price, shop) => { const d = deal(price); return marketOn() && marketShop(shop) ? Math.max(1, Math.round(d * (1 - (MK().buy || 0)))) : d; };
export const deal = (price, kind = 'goods') => Math.max(1, Math.round(price * (1 - annaDisc(kind))));
// farming: water a bed to grow it a day closer; Bloom (from Jon's thumb drive) waters every bed at once
export function waterBed(plot, i) {
  beds(); const b = S.farm.beds[plot]?.[i]; if (!b) return { ok: false, msg: 'Nothing planted.' };
  if (bedReady(b)) return { ok: false, msg: 'Ready to pick.' };
  if (b.wetDay === S.time.day) return { ok: false, msg: 'Already watered today.' };
  b.wetDay = S.time.day; b.bonus = (b.bonus || 0) + (AW().drive?.water?.extraDays || 1); addXp('farming', AW().drive?.water?.xp || 1);
  autosave(); emit('farm'); return { ok: true, msg: 'Watered. One day closer.' };
}
export function waterAll() { let n = 0; for (const { plot, i, bed } of beds()) if (bed && waterBed(plot, i).ok) n++; return n; }
export const hasBloom = () => S.magic.known.includes(AW().drive?.spell);
export function giveDrive() {   // Hale Pruitt hands over a copy of Jon's thumb drive and Bloom comes with it
  const A = AW().drive; if (!A || S.inv[A.item] > 0 || hasBloom()) return false;
  give(A.item, 1); if (!S.magic.entries.includes(A.spell)) S.magic.entries.push(A.spell); learnSpell(A.spell); logEvent(A.learn); emit('inv'); autosave(); return true;
}
// the choice after freeing Annastasia or Brynjolf
function resolveChoice(r, st, n, role, dest = null) {
  if (r.crowns) return crownsChoice(r, st, n, role, dest);
  const ok = r.choices.some(c => c.id === role); if (!ok) role = r.choices[r.choices.length - 1].id;
  st.state = 'done'; st.day = S.time.day;
  if (r.royal) {
    const a = S.anna; a.state = 'court';
    if (role === 'follow' && !recruitWhy(r.hostage)) { joinParty(r.hostage); st.outcome = 'follower'; return `${n.name} joins you. Her name will open doors.`; }
    S.followers.waiting[r.hostage] = 'court'; st.outcome = 'court';
    return role === 'follow' ? `${n.name} cannot travel with you right now, so she waits at her father's court. Ask her again later.` : `${n.name} goes home to Kingsreach. Speak to King Aldric.`;
  }
  if (r.hostage === AW().smith?.npc) {
    if (role === 'thane' && S.gold >= (EM().titleCost || 400)) {
      S.gold -= EM().titleCost || 400; S.crew.push({ id: 'c' + (S.stats.crewHired = (S.stats.crewHired || 0) + 1), cid: 'rescue:' + r.id, name: n.name, kind: 'thane', title: true, assigned: null, task: 'rest', npc: r.hostage, day: S.time.day, trust: EM().trust?.max ?? 100, days: EM().trust?.thaneDays ?? 30, home: null, disguise: false });
      st.outcome = 'thane'; return `${n.name} swears as your thane. Give him a plot (Menu > People > Staff).`;
    }
    if (!recruitWhy(r.hostage)) { joinParty(r.hostage); st.outcome = 'follower'; return `${n.name} joins you with his hammer.`; }
    st.outcome = 'follower'; S.followers.waiting[r.hostage] = 'home'; return `${n.name} will wait in your hall until there is room in the party.`;
  }
  return '';
}
// Brynjolf forges something good every few days while he is yours
export function smithDawn() {
  const A = AW().smith, sm = S.smith; if (!A || !sm) return;
  const mine = S.rescues?.viking_smith?.state === 'done' && ['follower', 'thane'].includes(S.rescues.viking_smith.outcome);
  if (!mine || S.time.day - (sm.last || 0) < A.everyDays) return;
  sm.last = S.time.day;
  const tier = Math.random() < A.superChance ? 'super' : 'epic', pool = [...wlist().values()].filter(w => w.tier === tier && !w.guild);
  const fresh = pool.filter(w => !S.weapons.includes(w.id)), pick = (fresh.length ? fresh : pool)[Math.floor(Math.random() * (fresh.length || pool.length))]; if (!pick) return;
  const r = giveWeapon(pick.id, 'quest'); sm.weapon = pick.name; sm.say = A.lines[Math.floor(Math.random() * A.lines.length)] + (r.dup ? ' ' + A.dupe.replace('{gold}', r.gold) : '');
  logEvent(`Brynjolf forged the ${pick.name} for you`); emit('inv');
}
// King Aldric: what he has to say now ('' when nothing)
export function kingStage() {
  const a = S.anna, st = S.rescues?.rebel_princess; if (!a || st?.state !== 'done') return '';
  if (!a.paid) return 'secret';
  if (!a.mansion) return 'mansion';
  if (a.bonus && !a.gift4k) return 'follower';
  if (!a.royal && bondKind('annastasia') === 'romance') return 'royal';
  return '';
}
export function kingPay() {   // the secret kept: 15,000 gold (and a duke's or duchess's title if you have none)
  const K = AW().king, a = S.anna; if (a.paid) return false;
  a.paid = true; S.gold += K.gold; S.stats.earned += K.gold;
  if (!dukeTitle()) a.title = 'duke';
  logEvent(`King Aldric paid ${K.gold} gold for Annastasia's rescue and your silence`); emit('gold'); emit('look'); autosave(); return true;
}
export function kingMansion(yes) {
  const K = AW().king, a = S.anna; if (!yes || a.mansion) return false;
  a.mansion = true; S.flags.goldMansion = true; S.gold += K.mansionGold; S.stats.earned += K.mansionGold; give('gold_mansion_key', 1); grantPlot('or_gold_mansion');
  emit('gold'); emit('inv'); autosave(); return true;
}
export function kingFollowerGift() { const K = AW().king, a = S.anna; if (a.gift4k) return false; a.gift4k = true; S.gold += K.followerGold; S.stats.earned += K.followerGold; logEvent(`King Aldric gave ${K.followerGold} gold for Annastasia's keep`); emit('gold'); autosave(); return true; }
export const royalChoices = () => AW().king?.royalChoices?.[S.look?.gender === 'female' ? 'female' : 'male'] || [];
export function kingRoyal(id) { if (S.anna.royal || !royalChoices().includes(id)) return false; S.anna.title = id; S.anna.royal = true; logEvent(`King Aldric named House ${S.house} ${titleName(id)} of Aldermark`); emit('look'); emit('gold'); autosave(); return true; }
export const annaOutfits = () => AW().outfits || [];
export function setAnnaOutfit(id) { if (!annaOutfits().some(o => o.id === id)) return false; S.anna.outfit = id; emit('look'); emit('followers'); autosave(); return true; }

// ---------- v0.18.8: the cossacks never leave, but their peaceful leader will make a deal ----------
export const peaceOf = r => !!(r?.peace && S.flags[r.peace]);   // a rescue camp that has made peace with you
export const cossackReady = () => (AW().cossacks?.need || []).every(id => S.rescues?.[id]?.state === 'done');
export function cossackDeal() {
  const C = AW().cossacks; if (!C || S.flags[C.flag] || !cossackReady()) return { ok: false, msg: C?.wait?.[0] || '' };
  if (S.gold < C.bribe) return { ok: false, msg: C.broke };
  S.gold -= C.bribe; S.flags[C.flag] = true; logEvent('Made peace with the cossacks for ' + C.bribe + ' gold; the Red Mansion trades with you'); emit('gold'); emit('rescue'); autosave(); return { ok: true };
}

// ---------- v0.19.0: Lyceria, the Arcanum (data/lyceria.json, DRAFT): standing with the Sahrani royals and the Duke or Duchess of Kingdom 2 ----------
export const LY = () => D.lyceria || { lairs: {}, tiers: [], duke: { titles: {}, bonus: {} } };
export const lyStanding = () => S?.lyceria?.standing || 0;
export const lyTier = () => [...(LY().tiers || [])].reverse().find(([min]) => lyStanding() >= min)?.[1] || 'Stranger to Lyceria';
export const lyCleared = key => !!S.lyceria?.cleared?.[key];
export const lyAllCleared = () => Object.keys(LY().lairs).every(lyCleared);
export function lyceriaClear(key) {   // a lair is cleared: its buildings become yours to own, and the royals think better of you
  const L = LY().lairs[key]; if (!L || lyCleared(key)) return { ok: false };
  S.lyceria.cleared[key] = S.time.day; S.lyceria.standing += L.standing;
  for (const f of L.flags) { S.flags[f] = true; for (const d of D.land?.plots || []) if (d.grant === f && !S.land.plots[d.id]) grantPlot(d.id); }
  logEvent(`${L.name}: cleared. Standing with the Sahrani court is now ${S.lyceria.standing}`); emit('rescue'); emit('look'); autosave(); return { ok: true, toast: L.toast, name: L.name };
}
export const lyDukeReady = () => !S.lyceria.duke && lyAllCleared() && lyStanding() >= LY().duke.standing;
export function lyceriaDuke() {   // all three lairs cleared: Duke or Duchess of Lyceria and a large reward
  if (!lyDukeReady()) return false; S.lyceria.duke = true; S.gold += LY().duke.gold; S.stats.earned += LY().duke.gold;
  logEvent(`Rasheed Sahrani named House ${S.house} ${LY().duke.titles[S.look?.gender === 'female' ? 'female' : 'male']} and paid ${LY().duke.gold} gold`); emit('gold'); emit('look'); autosave(); return true;
}

// ---------- v0.20.0: the BlackBeast Order (data/order.json, DRAFT): a letter, a hall behind the spice market, bound stewards and servants, Black Magic status ----------
export const OR = () => D.order || { plots: [], status: { titles: [] }, hires: {} };
export const orderStatus = () => S?.order?.status || 0;
export const orderBroken = () => !!S?.order?.broken;
export const orderTitle = () => orderBroken() ? (OR().break?.brokenTitle || 'Ledger burner') : [...(OR().status.titles || [])].reverse().find(([min]) => orderStatus() >= min)?.[1] || 'Clean ledger';
export const orderBound = () => (S?.crew || []).filter(c => c.bound);
export function orderDawn() {   // the morning after you buy a house in Lyceria, a letter with the black beast seal is in your pack
  const O = OR(); if (!S.order) return;
  if (S.order.pending && !S.flags.orderInvited) {
    S.order.pending = false; S.order.letter = S.time.day; S.flags.orderInvited = true; give(O.letterItem, 1);
    logEvent(O.letter.log); emit('order', { toast: O.letter.toast, tip: O.letter.tip }); emit('rescue'); emit('inv');
  }
  if (S.order.joined) for (const c of orderBound()) addXp('stewardship', O.dawnXp || 0);
}
export function orderJoin() {
  if (S.order.joined || !S.flags.orderInvited || S.order.broken) return false;
  S.order.joined = true; S.order.joinedDay = S.time.day; S.flags.orderJoined = true; logEvent('Joined the BlackBeast Order. No penalty: Black Magic status starts at ' + orderStatus());
  emit('order', {}); emit('rescue'); autosave(); return true;
}
export function orderWalk() { S.order.walked++; logEvent('Walked away from the BlackBeast Order for now'); autosave(); }
export function orderHireWhy(kind) {
  const h = OR().hires[kind]; if (!h) return 'Unknown';
  if (S.order.broken) return 'The Order is broken';
  if (!S.order.joined) return 'Join the Order first';
  if (S.crew.length >= D.staff.max) return 'full';
  if (S.gold < h.cost) return 'poor';
  return '';
}
export function orderHire(kind) {
  const why = orderHireWhy(kind); if (why) return { ok: false, why };
  const O = OR(), h = O.hires[kind]; S.gold -= h.cost;
  const name = h.names[S.order.hired % h.names.length]; S.order.hired++;
  S.crew.push({ id: 'c' + (S.stats.crewHired = (S.stats.crewHired || 0) + 1), cid: 'order:' + S.order.hired, name, kind, bound: true, assigned: null, task: 'rest', day: S.time.day, trust: EM().trust?.start ?? 10, days: 0 });
  S.order.status += O.status[kind] || 0; addXp('stewardship', h.xp || 0);
  logEvent(`${name} (${h.label}) bound to your service. Black Magic status ${orderStatus()}`); emit('gold'); emit('crew'); autosave();
  return { ok: true, name, label: h.label };
}

// ---------- v0.20.1: daily profit books (each dawn, one summary) and business reports ----------
let DAYBOOK = null;
function book(line) { (DAYBOOK ||= []).push(line); }
export const bookTotal = lines => lines.filter(l => l.kind !== 'wages').reduce((a, l) => a + l.profit, 0);
function closeBooks() {
  const lines = DAYBOOK; DAYBOOK = null; if (!lines || !lines.length) return;
  const earners = lines.filter(l => l.kind !== 'wages'), wages = lines.find(l => l.kind === 'wages')?.cost || 0;
  if (!earners.length) return;   // wages alone are not news
  const total = bookTotal(lines), entry = { day: S.time.day, lines, total, wages, net: total - wages };
  (S.books ||= { days: [] }).days.push(entry); if (S.books.days.length > 14) S.books.days.splice(0, S.books.days.length - 14);
  logEvent(`Daily profits: ${earners.map(l => `${l.name} ${l.profit >= 0 ? '+' : ''}${l.profit}`).join(', ')}${wages ? `, staff wages -${wages}` : ''} (net ${entry.net >= 0 ? '+' : ''}${entry.net} gold)`);
  emit('books', entry);
}
export const lastBook = () => S?.books?.days?.[S.books.days.length - 1] || null;
// one entry per business you own, with what it makes, its margin and its recent profit
export function bizReports() {
  const out = [], days = S.books?.days || [], avg = id => { const r = days.slice(-7).map(d => d.lines.find(l => l.id === id)?.profit).filter(x => x !== undefined); return r.length ? Math.round(r.reduce((a, x) => a + x, 0) / r.length) : null; };
  const last = id => lastBook()?.lines.find(l => l.id === id) || null;
  const margin = (needs, makes) => { const c = Object.entries(needs).reduce((a, [k, n]) => a + n * item(k).value, 0), r = Object.entries(makes).reduce((a, [k, n]) => a + n * item(k).value, 0); return { cost: c, value: r, margin: r - c, pct: c ? Math.round((r - c) / c * 100) : 0 }; };
  const names = o => Object.entries(o).map(([k, n]) => `${n} ${item(k).name}`).join(', ');
  if (S.owns.brewery) { const b = S.biz.brewery, c = D.biz.brewery, vats = b.upgrades.includes('vats') ? 2 : 1, mg = margin({ grain: c.input.grain }, { ale: c.output.ale }); out.push({ id: 'brewery', kind: 'business', name: 'The Brewery', needs: names({ grain: c.input.grain }), makes: names({ ale: c.output.ale }), ...mg, batches: b.manager ? c.manager.batchesPerDay * vats : null, manager: !!b.manager, staff: b.staff || 0, staffMax: c.staff.max, stock: `Grain ${b.grain}`, ready: `Ale ${b.ale}`, last: last('brewery'), avg: avg('brewery') }); }
  for (const v of ownedVentures()) { const b = S.ventures[v.id], mg = margin(v.needs, v.makes), [o] = Object.keys(v.makes); out.push({ id: v.id, kind: 'business', name: v.name, needs: names(v.needs), makes: names(v.makes), ...mg, batches: Math.floor(v.manager.batchesPerDay * ventureSpeed(v)), capacity: v.capacity, manager: !!b.manager || !!stewardOf(v.id), staff: b.staff, staffMax: v.staff.max, stock: Object.entries(v.needs).map(([k]) => `${item(k).name} ${b.stock[k] || 0}`).join(', '), ready: `${item(o).name} ${b.out}`, last: last(v.id), avg: avg(v.id) }); }
  for (const [id, p] of Object.entries(S.land.plots)) { const inc = p.done ? blueprint(p.bp)?.income || 0 : 0; if (inc) out.push({ id: 'stall:' + id, kind: 'stall', name: `${blueprint(p.bp).name} (${plotDef(id)?.name || id})`, daily: inc, last: last('stall:' + id), avg: avg('stall:' + id) }); }
  for (const i of investments()) if (S.invest?.[i.id]) out.push({ id: 'invest:' + i.id, kind: 'investment', name: i.name, daily: i.daily, last: last('invest:' + i.id), avg: avg('invest:' + i.id) });
  return out;
}

// ---------- v0.20.2: Black Magic, status reactions (data/order.json, DRAFT) ----------
export const orderDisc = kind => kind !== 'goods' || !S?.order?.joined ? 0 : [...(OR().disc?.goods || [])].reverse().find(([min]) => orderStatus() >= min)?.[1] || 0;   // merchants are not fussy about where your coin has been
export const orderDaysWith = () => S?.order?.joined ? Math.max(0, S.time.day - (S.order.joinedDay || S.order.letter || S.time.day)) : 0;
export const orderNextArt = () => (OR().arts || []).find(a => !S.magic.known.includes(a.spell)) || null;
export function orderArtWhy(a) {
  if (!a) return 'none'; if (S.order.broken) return 'The Order is broken and teaches no more'; if (!S.order.joined) return 'Join the Order first';
  const need = [];
  if (orderDaysWith() < a.days) need.push(`${a.days - orderDaysWith()} more day${a.days - orderDaysWith() === 1 ? '' : 's'} with the Order`);
  if (orderStatus() < a.status) need.push(`Black Magic status ${a.status} (yours is ${orderStatus()})`);
  if (need.length) return need.join(' and ');
  return S.gold < a.gold ? 'poor' : '';
}
export function orderTeach() {
  const a = orderNextArt(), why = orderArtWhy(a); if (why) return { ok: false, why };
  S.gold -= a.gold; if (!S.magic.entries.includes(a.spell)) S.magic.entries.push(a.spell); const r = learnSpell(a.spell);
  S.order.status += 1; logEvent(`The Order taught ${spell(a.spell).name}. Black Magic status ${orderStatus()}`); emit('gold'); autosave();
  return { ok: r === 'ok' || r === 'known', art: a, name: spell(a.spell).name };
}
export function covenantWhy(cfg) {   // can this foe be bound by the Black Covenant?
  if ((OR().covenant?.skip || []).some(k => cfg?.[k])) return 'The Covenant will not take that one.';
  if (S.crew.length >= D.staff.max) return 'Your staff is full.';
  return '';
}
export function covenantBind(kind, cfg) {
  const why = covenantWhy(cfg); if (why) return { ok: false, why };
  const base = enemyDef(kind)?.name || kind, n = (S.order.bound = (S.order.bound || 0) + 1), name = `Bound ${base} ${n}`;
  S.crew.push({ id: 'c' + (S.stats.crewHired = (S.stats.crewHired || 0) + 1), cid: 'covenant:' + n, name, kind: 'servant', bound: true, creature: kind, assigned: null, task: 'rest', day: S.time.day, trust: EM().trust?.start ?? 10, days: 0 });
  S.order.status += OR().covenant.status || 0; addXp('stewardship', 25); logEvent(`${name} bound to your service by the Black Covenant. Black Magic status ${orderStatus()}`); emit('crew'); autosave();
  return { ok: true, name };
}
// ---------- v0.21: Break the Order (data/order.json break, DRAFT). Optional: free your bound hands, take Nadia's Moon Key, burn the ledgers at night ----------
export const BRK = () => OR().break || {};
export const orderBreakOpen = () => !!S?.flags?.orderInvited && !S.order.broken;   // opens once the black seal letter has come
export const orderBreakStage = () => S.order.broken ? 'done' : S.order.key ? 'key' : S.order.nadia ? 'met' : 'new';
export function orderMeetNadia() { if (S.order.nadia || !orderBreakOpen()) return false; S.order.nadia = S.time.day; logEvent('Nadia Sahrani told you the BlackBeast Order can be broken'); emit('order', {}); autosave(); return true; }
export function orderFree(id) {   // release one bound hand: the binding ends, Black Magic status drops, the person walks free
  const i = S.crew.findIndex(c => c.id === id && c.bound); if (i < 0) return { ok: false };
  const c = S.crew[i], B = BRK().statusDrop || {}, drop = c.creature ? (B.covenant ?? 3) : (B[c.kind] ?? 1);
  leaveParty(c.npc); S.crew.splice(i, 1); S.order.status = Math.max(0, S.order.status - drop); S.order.freed = (S.order.freed || 0) + 1;
  logEvent(`Freed ${c.name} from the Order. Black Magic status ${orderStatus()}`); emit('crew'); emit('order', {}); autosave();
  return { ok: true, name: c.name, drop };
}
export const orderKeyWhy = () => !orderBreakOpen() ? 'closed' : !S.order.nadia ? 'Talk to Nadia first' : orderBound().length ? 'free' : '';
export function orderGiveKey() { const why = orderKeyWhy(); if (why || S.order.key) return false; S.order.key = S.time.day; give(BRK().key, 1); logEvent('Nadia gave you a Moon Key'); emit('inv'); emit('order', {}); autosave(); return true; }
export const orderBurnWhy = () => S.order.broken ? 'done' : !(S.inv[BRK().key] > 0) ? 'key' : !inHours(hourNow(), BRK().hours || [21, 5]) ? 'night' : '';
export function orderBurn() {
  const why = orderBurnWhy(); if (why) return { ok: false, why };
  const B = BRK(), R = B.reward || {};
  take(B.key, 1);
  for (const c of [...orderBound()]) orderFree(c.id);   // the ledgers held every binding: they all end
  S.order.broken = true; S.order.brokenDay = S.time.day; S.flags.orderBroken = true; S.order.status = Math.max(0, S.order.status - (B.statusDrop?.burn ?? 2));
  if (R.gold) { S.gold += R.gold; S.stats.earned += R.gold; emit('gold'); }
  if (R.lyceria) S.lyceria.standing += R.lyceria;
  for (const [k, n] of Object.entries(R.items || {})) give(k, n);
  logEvent(B.log); emit('order', { broken: true }); emit('rescue'); emit('inv'); checkDeeds(); autosave();
  return { ok: true, reward: R };
}
// freed hands come back as ordinary staff: the Order's named people, at the normal hire price and wage, bound to nobody
export function orderFreedPool() { const O = OR(), out = []; for (const [kind, h] of Object.entries(O.hires || {})) for (const name of h.names) if (!(S.order.hiredFree || []).includes(name) && !S.crew.some(c => c.name === name)) out.push({ name, kind }); return out; }
export function orderFreedHire(name) {
  if (!S.order.broken) return { ok: false, why: 'closed' };
  const p = orderFreedPool().find(x => x.name === name); if (!p) return { ok: false, why: 'gone' };
  if (S.crew.length >= D.staff.max) return { ok: false, why: 'full' };
  const k = D.staff.kinds[p.kind]; if (!spend(k.hire)) return { ok: false, why: 'poor' };
  (S.order.hiredFree ||= []).push(name);
  S.crew.push({ id: 'c' + (S.stats.crewHired = (S.stats.crewHired || 0) + 1), cid: 'freed:' + name, name, kind: p.kind, assigned: null, day: S.time.day });
  logEvent(`Hired ${name} (${k.label}), freed from the Order`); emit('crew'); autosave(); return { ok: true, name, label: k.label.toLowerCase() };
}
export function orderReaction(n) {   // a short line from people who notice your Black Magic status (flavor only; penalties stay low on purpose)
  const O = OR();
  if (S?.order?.broken && n?.role) { for (const g of Object.values(O.break?.reactionsBroken || {})) if (new RegExp(g.role, 'i').test(n.role)) return g.lines[(S.time.day + n.id.length) % g.lines.length]; return ''; }   // v0.21: after the ledgers burn, people who care about oaths warm up
  if (!S?.order?.joined || orderStatus() < (O.reactionAt || 4) || !n?.role) return '';
  for (const g of Object.values(O.reactions || {})) if (new RegExp(g.role, 'i').test(n.role)) return g.lines[(S.time.day + n.id.length) % g.lines.length];
  return '';
}

// ---- v0.20.3: Enemy bases (data/bases.json, buildings from tools/build_world.py) ----
// A base is a building with its own garrison posted outside. Clear the garrison for the prize; it comes back after respawn days.
// Bases that hold rescue hostages share their guards with those jobs: the same kills count for both.
export const BS = () => D.bases || { kinds: {}, flanks: [], bases: [] };
export const baseDef = id => BS().bases.find(b => b.id === id);
export const baseKind = id => BS().kinds[baseDef(id)?.kind] || {};
export const baseBuilding = id => D.world.buildings.find(b => b.base === id);
export const baseTotal = id => (baseDef(id)?.garrison || []).reduce((a, g) => a + g.n, 0);
export const baseRespawn = id => baseDef(id)?.respawn || baseKind(id).respawn || 4;
export const baseLinked = id => (baseDef(id)?.rescues || []).map(rescueDef).filter(Boolean);
export const baseState = id => S.bases?.[id] || null;
export function baseUp(id) {            // is the garrison standing? A cleared base empties for its respawn days, then refills
  const st = S.bases?.[id]; if (!st?.cleared) return true;
  if (S.time.day - (st.last || 0) >= baseRespawn(id)) { st.cleared = false; st.kills = 0; return true; }
  return false;
}
export const baseRescueRuns = id => baseLinked(id).some(r => rescueState(r.id)?.state === 'active' || (r.camp && rescueState(r.id)?.state === 'done' && !peaceOf(r)));   // a hostage job (or a camp that never empties) runs the guards
export const basePeace = id => baseLinked(id).some(peaceOf);   // cossack camps that made peace with you stand down
export const baseLeft = id => baseUp(id) ? Math.max(0, baseTotal(id) - (S.bases?.[id]?.kills || 0)) : 0;
export const baseStatus = id => { const st = S.bases?.[id]; return !baseUp(id) ? 'cleared' : st?.taken ? 'taken' : (st?.kills ? 'fighting' : 'open'); };
export const basesCleared = () => Object.values(S.bases || {}).reduce((a, st) => a + (st.clears || 0), 0);
export function baseKill(id) {
  const b = baseDef(id); if (!b || !baseUp(id)) return null;
  const st = (S.bases[id] ||= { kills: 0, clears: 0, cleared: false, last: 0, taken: 0 });
  st.kills++;
  if (st.kills < baseTotal(id)) return null;
  if (baseLinked(id).some(r => rescueState(r.id)?.state === 'active' && captorsLeft(r.id))) return null;   // a captor of a hostage job still stands
  return baseClear(id);
}
export function baseClear(id) {
  const b = baseDef(id), st = S.bases[id], first = !st.clears, P = b.prize || {}, R = D.bases?.repeat ?? 0.3, out = { id, name: b.name, gold: 0, items: {}, bounty: 0 };
  const cg = Object.keys(S.guilds).filter(k => guildDef(k)?.kind === 'combat').length;   // v0.20.3.1: combat guild members share in bounties
  out.gold = Math.round((P.gold || 0) * (first ? 1 : R) * (1 + (D.bases?.guildBonus ?? 0.1) * cg));
  if (first) out.items = { ...(P.items || {}) };
  if (st.taken && b.bounty) out.bounty = b.bounty;
  const gold = out.gold + out.bounty; if (gold) { S.gold += gold; S.stats.earned += gold; emit('gold'); }
  for (const [k, n] of Object.entries(out.items)) give(k, n);
  if (first) { const sd = P.standing || {};
    if (sd.k1) { S.kingdom ||= { standing: 0 }; S.kingdom.standing = Math.min(100, (S.kingdom.standing || 0) + sd.k1); }
    if (sd.k2) { S.lyceria ||= { standing: 0 }; S.lyceria.standing = Math.min(100, (S.lyceria.standing || 0) + sd.k2); }
    if (sd.folk) addStanding({ folk: sd.folk });
    if (P.lane) thLane(P.lane);   // v0.20.3.7: clearing Snagwood opens the trade lanes (Teahaven standing)
    for (const f of P.flags || []) S.flags[f] = true;
    questWaitCheck();   // v0.21.4: a chain quest waiting on this camp moves to its next step
  }
  st.clears++; st.cleared = true; st.last = S.time.day; st.kills = 0; st.taken = 0;
  logEvent(`Cleared ${b.name}: ${gold} gold${Object.keys(out.items).length ? ' and ' + Object.entries(out.items).map(([k, n]) => `${n} ${item(k)?.name || k}`).join(', ') : ''}`);
  emit('bases', out); emit('rescue'); checkDeeds(); autosave(); return out;
}
export function baseTake(id) {          // pick up the bounty on a base, from a board or an inn
  const b = baseDef(id); if (!b || !baseUp(id)) return false;
  const st = (S.bases[id] ||= { kills: 0, clears: 0, cleared: false, last: 0, taken: 0 }); if (st.taken) return false;
  st.taken = S.time.day; logEvent(`Took the bounty: ${b.name}`); emit('bases', { taken: id }); emit('rescue'); autosave(); return true;
}
export const baseOffers = (where, key = 'tell') => BS().bases.filter(b => (b[key] || []).includes(where) && baseUp(b.id) && !S.bases?.[b.id]?.taken);
export const baseNews = where => BS().bases.filter(b => (b.tell || []).includes(where) && S.bases?.[b.id]?.cleared && baseUp(b.id) === false && S.time.day - (S.bases[b.id].last || 0) <= 5).map(b => `${b.name} has gone quiet since someone cleared it out.`);
export const basesTaken = () => BS().bases.filter(b => S.bases?.[b.id]?.taken && baseUp(b.id));


// ---------- v0.20.3.2: the story so far (data/story.json) ----------
export const STORY = () => D.story || { chapters: [], voices: {} };
export function storyDone(c) {
  const w = c.when || {};
  if (w.quest && !S.quests?.[w.quest]?.done) return false;
  for (const q of w.also || []) if (!S.quests?.[q]?.done) return false;
  if (w.bases && basesCleared() < w.bases) return false;
  if (w.guilds && Object.keys(S.guilds || {}).length < w.guilds) return false;
  if (w.flag && !S.flags?.[w.flag]) return false;
  if (w.teahaven && !S.teahaven?.greeted) return false;
  return true;
}
export const storyChapters = () => STORY().chapters.map(c => ({ ...c, done: storyDone(c) }));
export const storyVoices = () => partyIds().map(id => ({ id, name: npcInfo(id)?.name || id, text: STORY().voices?.[id] })).filter(v => v.text);


// ---------- v0.22: the Lyceria beastfolk towns (data/beastfolk.json) ----------
export const BF = () => D.beastfolk || { towns: [], gate: {} };
export const bfTown = id => BF().towns.find(t => t.id === id);
export const bfOfShop = shop => BF().towns.find(t => t.perk?.shops?.includes(shop));
const bfRec = id => (S.beastfolk ||= {})[id] ||= { standing: 0, greeted: false, sold: 0, contracts: {} };
export const bfStanding = id => S.beastfolk?.[id]?.standing || 0;
export const bfTierIndex = (id, v = bfStanding(id)) => { let t = 0; (bfTown(id)?.tiers || [[0]]).forEach(([min], i) => { if (v >= min) t = i; }); return t; };
export const bfTier = id => bfTown(id)?.tiers[bfTierIndex(id)]?.[1] || '';
export const bfNext = id => bfTown(id)?.tiers[bfTierIndex(id) + 1] || null;
export function bfGain(id, n, why) {
  const t = bfTown(id); if (!t) return 0; const r = bfRec(id), before = bfTierIndex(id);
  r.standing = Math.min(100, r.standing + n); if (why) logEvent(`${t.name}: ${why} (+${n} standing)`);
  if (bfTierIndex(id) > before) { logEvent(`${t.name} now calls you ${bfTier(id)}`); emit('beastfolk', { id, tier: bfTier(id) }); }
  emit('beastfolk', { id, gain: n }); return n;
}
export function bfGreet(id) { const t = bfTown(id); if (!t) return false; const r = bfRec(id); if (r.greeted) return false; r.greeted = true; bfGain(id, t.gain?.greet || 3, `${t.elder} learned your name`); return true; }
export const bfSellPerk = shop => { const t = shop && bfOfShop(shop); return t ? bfTierIndex(t.id) * (t.perk.sellPerTier || 0) + (isNight() ? (t.perk.nightBonus || 0) : 0) : 0; };
export function bfSold(shop, gold) {
  const t = bfOfShop(shop); if (!t) return; const r = bfRec(t.id), per = t.gain?.soldPerStanding || 60; r.sold = (r.sold || 0) + gold;
  while (r.sold >= per) { r.sold -= per; bfGain(t.id, 1); }
}
export function bfContractWhy(id, c) {
  const t = bfTown(id), last = S.beastfolk?.[id]?.contracts?.[c.id]; if (last && S.time.day - last < t.contractDays) return `Back in ${t.contractDays - (S.time.day - last)} days`;
  if ((S.inv[c.item] || 0) < c.n) return `Needs ${c.n} ${item(c.item)?.name || c.item} (you have ${S.inv[c.item] || 0})`;
  return '';
}
export function bfDeliver(id, cid) {
  const t = bfTown(id), c = t?.contracts.find(x => x.id === cid); if (!c || bfContractWhy(id, c)) return false;
  take(c.item, c.n); S.gold += c.gold; S.stats.earned += c.gold; bfRec(id).contracts[c.id] = S.time.day; bfGain(id, c.stand, `request filled: ${c.n} ${item(c.item)?.name || c.item}`);
  emit('gold'); emit('inv'); autosave(); return true;
}

// ---------- v0.20.3.4: Teahaven, the Blue Goblin village (data/teahaven.json) ----------
export const TH = () => D.teahaven || { tiers: [[0, 'Stranger']], perk: {}, contracts: [], rumors: [], gain: {} };
export const thStanding = () => S.teahaven?.standing || 0;
export const thTierIndex = (v = thStanding()) => { let t = 0; TH().tiers.forEach(([min], i) => { if (v >= min) t = i; }); return t; };
export const thTier = (v = thStanding()) => TH().tiers[thTierIndex(v)][1];
export const thNext = () => TH().tiers[thTierIndex() + 1] || null;
export function thGain(n, why) {
  if (!S.teahaven) S.teahaven = { standing: 0, greeted: false, sold: 0, lanes: 0, contracts: {} };
  const before = thTierIndex(); S.teahaven.standing = Math.min(100, S.teahaven.standing + n);
  if (why) logEvent(`Teahaven: ${why} (+${n} standing)`);
  if (thTierIndex() > before) { logEvent(`Teahaven now calls you ${thTier()}`); emit('teahaven', { tier: thTier() }); }
  emit('teahaven', { gain: n }); return n;
}
export const thSellPerk = shop => shop && TH().perk?.shops?.includes(shop) ? thTierIndex() * (TH().perk.sellPerTier || 0) : 0;
export const thAffection = id => npcInfo(id)?.where === 'Emberwell' ? thTierIndex() * (TH().perk?.emberAffectionPerTier || 0) : 0;
export function thGreet() { if (S.teahaven.greeted) return false; S.teahaven.greeted = true; thGain(TH().gain.greet || 3, 'the Elder learned your name'); return true; }
export function thSold(gold) {
  const t = S.teahaven, per = TH().gain.soldPerStanding || 60; t.sold = (t.sold || 0) + gold;
  while (t.sold >= per) { t.sold -= per; thGain(1); }
}
export function thLane(n = 1) { S.teahaven.lanes = (S.teahaven.lanes || 0) + n; return thGain((TH().gain.lane || 1) * n, 'a trade lane is clear'); }   // Snagwood hooks in here in v0.20.3.5
export function thContractWhy(c) {
  const last = S.teahaven.contracts?.[c.id]; if (last && S.time.day - last < TH().contractDays) return `Back in ${TH().contractDays - (S.time.day - last)} days`;
  if ((S.inv[c.item] || 0) < c.n) return `Needs ${c.n} ${item(c.item)?.name || c.item} (you have ${S.inv[c.item] || 0})`;
  return '';
}
export function thDeliver(id) {
  const c = TH().contracts.find(x => x.id === id); if (!c || thContractWhy(c)) return false;
  take(c.item, c.n); S.gold += c.gold; S.stats.earned += c.gold; S.teahaven.contracts[c.id] = S.time.day;
  thGain(c.stand, `delivered ${c.n} ${item(c.item).name}`); emit('gold'); checkDeeds(); autosave(); return true;
}
export const thRumors = () => { const R = TH().rumors, d = S.time.day; return R.length ? [R[d % R.length], R[(d + 2) % R.length], R[(d + 5) % R.length]].filter((r, i, a) => a.indexOf(r) === i) : []; };
export const thStandWhy = o => o.stand && thStanding() < o.stand ? `Needs ${o.stand} Teahaven standing (${thTier(o.stand)})` : '';

// v0.33.4: Ketak Guild rank (0 to 3) from the three missions; each rank sharpens the Thatch siblings' signature powers
// v0.34 Joko's Yard: each Marine Research run (flags marineRank1..3) is a diving upgrade: faster swimming and luckier pearl dives
export const diveUpgrades = () => [1, 2, 3].filter(i => S?.flags?.['marineRank' + i]).length;
// v0.34.2 Deep dives: glowing spots in the Coral Wilds (data/items.json "deepDive"). One search per spot per day; mid and deep tiers need diving upgrades.
export const deepSpots = () => D.items.deepDive?.spots || [];
export const deepNeed = spot => D.items.deepDive.tiers[spot.tier]?.need || 0;
export const deepReady = spot => S.deepDive?.[spot.id] !== S.time.day;
export function deepSearch(spot, rnd = Math.random) {
  const dd = D.items.deepDive; if (!dd) return { ok: false, msg: 'Nothing here.' };
  if (diveUpgrades() < deepNeed(spot)) return { ok: false, msg: dd.needMsg };
  if (!deepReady(spot)) return { ok: false, msg: 'You already searched here today. The current brings more tomorrow.' };
  (S.deepDive ||= {})[spot.id] = S.time.day; addXp('fishing', dd.xp);
  const pool = dd.tiers[spot.tier].catch; let r = rnd() * pool.reduce((a, c) => a + c.w, 0), got = pool[pool.length - 1].item;
  for (const c of pool) { r -= c.w; if (r <= 0) { got = c.item; break; } }
  give(got, 1); if (['black_pearl', 'abyss_pearl', 'vent_opal'].includes(got)) logEvent(`Found ${item(got).name} at ${spot.name}`);
  emit('inv'); autosave(); return { ok: true, item: got, msg: `Found: ${item(got).name}` };
}
export const ketakRank = () => [1, 2, 3].filter(i => S?.flags?.['ketakRank' + i]).length;

// ---------- v0.36.3 Adaptations ----------
// 30% of eligible hostile spawns roll one when they spawn (never again). One or two mutations and/or one element. The element chart is the same for every creature.
// Elemental enemies resist physical weapons; a few have Absolute Physical Resistance. Data: items.json "adaptations".
const AD = () => D.items?.adaptations;
export const adaptConfig = () => AD() || null;
export function adaptEligible(cfg) { return !!cfg && !cfg.dboss && !cfg.boss && !cfg.neutral && !cfg.guaranteed && !cfg.yield; }
// v0.38.1: regions change how often and how hard creatures adapt (data: adaptations.regions). Kingdom 7 doubles the chance, the Bush Wilds mutate most, and the towns are calmer.
export function adaptRegion(place) { const R = AD()?.regions; return (R && place && R[place]) || null; }
export function rollAdaptation(cfg, rnd = Math.random, place = null) {
  const A = AD(); if (!A || !adaptEligible(cfg)) return null;
  const rg = adaptRegion(place), chance = rg ? (rg.chance ?? Math.min(0.95, A.chance * (rg.mult || 1))) : A.chance;
  const U = A.unique, sup = cfg.tier === 'super', uniq = U && rnd() < (sup ? U.superUniqueChance : U.uniqueChance) ? pickUnique(U, rnd) : null;
  if (rnd() >= (sup && U ? Math.max(U.superChance, chance) : chance)) return uniq ? { cls: 'unique', mutations: [], element: null, absolute: false, unique: uniq } : null;
  const classes = Object.entries(A.classes).map(([k, c]) => [k, rg?.weights?.[k] != null ? { ...c, weight: rg.weights[k] } : c]), total = classes.reduce((n, [, c]) => n + c.weight, 0);
  let r = rnd() * total, cls = classes[0];
  for (const c of classes) { r -= c[1].weight; if (r < 0) { cls = c; break; } }
  const pool = Object.keys(A.mutations).filter(m => !(m === 'summoning' && cfg.sea)), muts = [];
  while (muts.length < cls[1].mutations && pool.length) muts.push(pool.splice(Math.floor(rnd() * pool.length), 1)[0]);
  const els = Object.keys(A.elements), element = cls[1].element ? els[Math.floor(rnd() * els.length)] : null;
  return { cls: cls[0], mutations: muts, element, absolute: !!(element && cls[1].absoluteChance && rnd() < cls[1].absoluteChance), ...(uniq ? { unique: uniq } : {}) };
}
// Runtime defense budget: retain attack variety without stacking mitigation or healing.
export function balancedAdaptation(ad) {
  if (!ad) return null;
  const defensive = new Set(['armored','shielded','evasive','regenerative','fortified','reflective','stalwart','vampiric']);
  let used = !!ad.element;
  const keep = k => { if (!defensive.has(k)) return true; if (used) return false; used = true; return true; };
  const mutations = (ad.mutations || []).filter(keep);
  const unique = ad.unique && keep(ad.unique) ? ad.unique : undefined;
  return { ...ad, mutations, unique, absolute: false, balanced: true };
}
const pickUnique = (U, rnd) => { const ks = Object.keys(U).filter(k => U[k] && typeof U[k] === 'object'); return ks[Math.floor(rnd() * ks.length)]; };
// How much of a hit lands. src is 'melee', 'ranged' or 'magic' (anything else, such as burn ticks, is untouched); el is the hit's element or elements (a weapon or a spell), or null for plain physical damage.
export function adaptHit(ad, src, el) {
  const A = AD(); if (!ad || !A) return { mult: 1, note: null };
  const els = el ? [].concat(el) : [], weapon = src === 'melee' || src === 'ranged';
  let mult = 1, note = null;
  if (ad.element && els.length) {
    const e = A.elements[ad.element], ms = els.map(x => e.immune.includes(x) ? 0 : e.weak.includes(x) ? 2 : e.resist.includes(x) ? 0.5 : 1); mult = Math.max(...ms);   // a blend takes the better matchup
    note = mult === 0 ? 'immune' : mult > 1 ? 'weak!' : mult < 1 ? 'resisted' : null;
  } else if (!els.length && weapon) {
    if (ad.element) { mult = ad.absolute ? 0 : A.physical.elemental; note = ad.absolute ? 'immune' : 'resisted'; }
    if (ad.mutations.includes('armored')) { mult *= A.mutations.armored.physical; note = note || 'armored'; }
  }
  if (ad.balanced && mult < 0.5) { mult = 0.5; note = 'resisted'; }
  return { mult, note };
}
export const adaptLabel = ad => { const A = AD(); if (!ad || !A) return ''; const e = ad.element && A.elements[ad.element]; return [ad.absolute ? 'Absolute' : '', e?.name, ...ad.mutations.map(m => A.mutations[m].name), ad.unique && A.unique[ad.unique].name].filter(Boolean).join(' '); };
export const adaptWeakness = ad => { const A = AD(); return ad?.element ? A.elements[ad.element].weak.map(w => A.elements[w].name).join(' or ') : ''; };
export const adaptColor = ad => { const A = AD(); return ad?.element ? A.elements[ad.element].color : A.mutations[ad.mutations[0]]?.color || (ad?.unique && A.unique[ad.unique].color) || '#ffffff'; };
// v0.36.5: the Bestiary's field notes. Keys: e:<element>, m:<mutation>, u:<unique>, abs. Written the first time one is seen.
export function noteAdapt(ad) { if (!ad) return; const L = (S.adaptLog ||= {}); for (const k of [ad.element && 'e:' + ad.element, ...ad.mutations.map(m => 'm:' + m), ad.unique && 'u:' + ad.unique, ad.absolute && 'abs']) if (k) L[k] = (L[k] || 0) + 1; }
export const hitElements = w => w ? (w.element ? [w.element] : w.blend || null) : null;

// ---------- v0.36.7 The Tea Party Guild: the Roll of Seven and the rank board (data: jon.json teaParty; state: flags only) ----------
export const teaParty = () => D.jon?.teaParty || null;
export const teaMembers = () => Object.entries(D.jon?.duels || {}).filter(([, d]) => d.teaParty).map(([id, d]) => ({ id, npc: d.npc, name: d.name, gimmick: d.gimmick, weapon: weaponDef(followerDef(d.npc)?.weapon), follower: followerDef(d.npc) }));
export function teaStatus(id) {              // unmet, met, tried (lost at least once), won, party or waiting
  const d = D.jon.duels[id]; if (!d) return 'unmet';
  if (isActive(d.npc)) return 'party';
  if (S.flags['duel_' + id]) return S.followers.waiting?.[d.npc] ? 'waiting' : 'won';
  if (S.jon.duels[id]?.losses) return 'tried';
  return S.markbook.met[d.npc] ? 'met' : 'unmet';
}
export const teaWins = () => teaMembers().filter(m => S.flags['duel_' + m.id]).length;
export function teaRank() { const T = teaParty(), w = teaWins(); let r = 0; (T?.ranks || []).forEach((x, i) => { if (w >= x.wins) r = i; }); return r; }
export const teaClaimable = i => { const x = teaParty()?.ranks?.[i]; return !!x && x.reward && teaWins() >= x.wins && !S.flags['tpRank_' + i]; };
export function teaClaim(i) {
  if (!teaClaimable(i)) return null; const x = teaParty().ranks[i], r = x.reward;
  S.flags['tpRank_' + i] = true; if (r.gold) { S.gold += r.gold; S.stats.earned += r.gold; emit('gold'); }
  for (const [id, n] of Object.entries(r.items || {})) give(id, n);
  logEvent(`Tea Party rank: ${x.name}`); checkDeeds(); autosave(); return x;
}

// ---------- v0.36.8 Jon Saphir after the Bakunawa: a random unique super weapon, then yes (follower), no (alone) or maybe (Kingdom 7) ----------
export function jonK6Gift(rnd = Math.random) {
  const K = D.jon.k6, pool = D.weapons.weapons.filter(w => w.unique && w.tier === 'super' && w.source?.kind !== 'follower' && !S.weapons.includes(w.id));
  if (!pool.length) { S.gold += K.giftGold; S.stats.earned += K.giftGold; emit('gold'); return { gold: K.giftGold }; }
  const w = pool[Math.floor(rnd() * pool.length)]; giveWeapon(w.id, 'found'); return { weapon: w };
}
export function jonK6Team(choice) {          // returns 'yes', 'yesFull', 'no' or 'maybe'
  const K = D.jon.k6; S.flags.jonK6 = choice;
  if (choice === 'yes') { S.flags.jonK6Yes = true; S.jon.friend = true; S.jon.friendAsked = true; meet('jon_saphir'); const joined = joinParty('jon_saphir'); logEvent(K.logYes); autosave(); return joined ? 'yes' : 'yesFull'; }
  if (choice === 'maybe') { S.flags.jonK7Meet = true; logEvent(K.logMaybe); } else logEvent(K.logNo);
  autosave(); return choice;
}

// ---------- Golden Society estates (v0.37.4) ----------
// Recruiting a member (no romance needed) hands you the deed to their estate. The estate earns gold every morning
// whether or not that member travels with you. Numbers and wares live in data/estates.json; the roster in data/golden_society.json.
const ED = () => D.estates || { members: {}, banners: [], ledgerDays: 14 };
export const estateDef = id => ED().members[id] || null;
export const estateBanners = () => ED().banners;
export const estateIds = () => Object.keys(S?.estates?.owned || {});
export const estateOwned = id => !!S?.estates?.owned[id];
export function grantEstate(id) {
  const d = estateDef(id); if (!d || !S.estates || S.estates.owned[id]) return false;
  const soc = d.society || 'golden', total = Object.keys(S.estates.owned).filter(i => (estateDef(i)?.society || 'golden') === soc).length + 1, of = Object.values(ED().members).filter(m => (m.society || 'golden') === soc).length;
  S.estates.owned[id] = { since: S.time.day, lifetime: 0, customers: 0, visits: 0, ledger: [], today: { day: 0, gold: 0, customers: 0 }, banner: d.banner };
  logEvent(`${npcInfo(id).name} gave you the deed to ${d.estate} (${total} of ${of}). It pays ${d.gold[0]} to ${d.gold[1]} gold a day`);
  emit('estate', { id, estate: d.estate, total, of }); checkDeeds(); checkSkillCrests(); return true;
}
const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
function estateDawn() {
  if (!S.estates) return;
  let sum = 0, n = 0;
  for (const [id, e] of Object.entries(S.estates.owned)) {
    const d = estateDef(id); if (!d) continue;
    let gold = rnd(d.gold[0], d.gold[1]), customers = rnd(Math.max(3, Math.round(gold / 6)), Math.max(6, Math.round(gold / 3)));
    const gold0 = gold, mult = perkVal('estate2', 'mult', 1) * stewardMult(id); gold = Math.round(gold0 * mult);   // v0.38.21: Kira's ring doubles every estate
    S.gold += gold; S.stats.earned += gold; e.lifetime += gold; e.customers += customers;
    e.today = { day: S.time.day, gold, customers };
    e.ledger.push({ day: S.time.day, gold, customers }); if (e.ledger.length > (ED().ledgerDays || 14)) e.ledger.splice(0, e.ledger.length - (ED().ledgerDays || 14));
    book({ id: 'estate:' + id, kind: 'business', name: d.estate, made: customers, item: 'customers', revenue: gold, cost: 0, restock: 0, cut: 0, profit: gold });
    sum += gold; n++;
  }
  if (n) { logEvent(`Morning commerce report: ${n} estate${n > 1 ? 's' : ''} earned ${sum} gold`); emit('gold'); emit('estate-report', { n, sum }); }
}
export const estateList = () => Object.entries(ED().members).map(([id, d]) => ({ id, estate: d.estate, kingdom: d.kingdom, owned: estateOwned(id), owner: npcInfo(id)?.name || id, text: d.text, country: d.country || '', range: d.gold }));   // v0.38.18: all sixteen, owned or not
export function estateCards() {
  return estateIds().map(id => {
    const e = S.estates.owned[id], d = estateDef(id), n = npcInfo(id);
    return { id, estate: d.estate, manager: n?.name || id, prof: n?.role || '', kingdom: d.kingdom, text: d.text, range: d.gold, today: e.today, lifetime: e.lifetime, customers: e.customers, ledger: e.ledger, banner: e.banner, ware: d.ware, wareName: d.wareName, price: d.price, visits: e.visits };
  });
}
export function estateBanner(id, b) {
  const e = S.estates?.owned[id]; if (!e || !estateBanners().some(x => x.id === b)) return false;
  e.banner = b; autosave(); emit('estate'); return true;
}
export function estateBuy(id) {                       // exclusive merchandise: bought at the estate shop, sold on at half price elsewhere
  const e = S.estates?.owned[id], d = estateDef(id); if (!e || !d) return { ok: false, msg: 'You do not hold that estate yet' };
  if (!spend(d.price)) return { ok: false, msg: `You need ${d.price} gold` };
  give(d.ware, 1); e.visits++; logEvent(`Bought ${d.wareName} at ${d.estate}`); autosave(); return { ok: true, msg: `${d.wareName} bought for ${d.price} gold.` };
}
export function estateNear(id) {                      // the private bedroom is usable when you stand within 14 tiles of the estate's door (v0.38.14: the building on the street)
  const n = npcInfo(id); if (!n || !S.estates?.owned[id]) return false;
  const b = D.world?.buildings?.find(x => x.estate === id), tx = b ? b.door[0] : n.x, ty = b ? b.door[1] : n.y;
  return Math.hypot(S.pos.x / 32 - tx, S.pos.y / 32 - ty) <= 14;
}

export const difficultyMode=()=>normalizeDifficulty(S?.prefs?.difficulty);
export const enemyDamageMultiplier=cause=>damageMultiplier(difficultyMode(),cause);
export const intelligenceOn=()=>!!S&&getAddonStatus('enemy-intelligence').eligible;
export function setDifficulty(mode,locked=false){if(!S||locked||!['normal','hard','extreme'].includes(mode))return false;S.prefs.difficulty=mode;emit('prefs',{k:'difficulty',v:mode});autosave();return true;}

// ---------- v0.42 Swimming: one skill, one speed table, the same for sea, rivers, lagoons and springs (data/swimming.json) ----------
export const swimSteps = () => D.swimming?.speeds || [{ level: 1, mult: 1 }];
export function swimSpeed() { const lv = skillLevel('swimming'); let m = 1; for (const s of swimSteps()) if (lv >= s.level) m = s.mult; return m * (1 + songBuff('swimSpeed') / 100) * (S.springs?.tooWarm ? 0.7 : 1); }   // v0.43: Morning Swimsong
export const swimNext = () => { const lv = skillLevel('swimming'); return swimSteps().find(s => s.level > lv) || null; };
export const isSwimming = () => !!S?.swim?.on;
export function setSwimming(on) { (S.swim ||= { on: false, tiles: 0, acc: 0 }).on = !!on; if (on) logEvent('Went for a swim'); emit('swim'); }
// tiles swum since the last call: about one XP per `tilesPerXp`, more in open sea. Returns the new speed if a step was reached.
export function noteSwim(tiles, open = false) {
  const w = (S.swim ||= { on: false, tiles: 0, acc: 0 }), per = D.swimming?.tilesPerXp || 12, before = swimSpeed();
  w.tiles += tiles; w.acc += tiles * (open ? (D.swimming?.openSeaBonus || 1) : 1) * (1 + swimBonusPct() / 100) * (S.springs?.inHot ? 0.5 : 1);   // v0.43.2: hot water is too warm to train hard   // v0.42.1: swimwear
  while (w.acc >= per) { w.acc -= per; addXp('swimming', 1); }
  const after = swimSpeed(); return after > before ? after : 0;
}

// ---------- v0.43.1 Natural Springs (data/springs.json): quiet pools in the wild. Find them, drink, dip, and the Spring Log remembers ----------
export const springList = () => D.springs?.springs || [];
export const springDef = id => springList().find(s => s.id === id);
export const springAtTile = (tx, ty) => springList().find(s => tx >= s.box[0] && tx <= s.box[2] && ty >= s.box[1] && ty <= s.box[3]) || null;
export function springNear(px, py, range) {   // the closest spring within `range` tiles of the water's edge
  let best = null, bd = range; const x = px / 32, y = py / 32;
  for (const s of springList()) { const dx = Math.max(s.box[0] - x, 0, x - (s.box[2] + 1)), dy = Math.max(s.box[1] - y, 0, y - (s.box[3] + 1)), d = Math.hypot(dx, dy); if (d <= bd && d <= (s.hidden ? Math.max(0, range - 3) : range)) { bd = d; best = s; } } return best;   // a hidden spring shows itself only when you are close (or Kou is with you)
}
export const springsFound = () => Object.keys(S.springs?.found || {}).length;
export const springsDipped = () => Object.keys(S.springs?.dips || {}).length;
export const springsDrank = () => Object.keys(S.springs?.drank || {}).length;
export const springSense = () => partyPerk('springSense');   // Kou Heio knows where the good water is
function springFlags() {
  const f = S.flags, a = springsFound(), b = springsDipped(), c = springsDrank(); if (a >= 3) f.springs3Found = true; if (b >= 3) f.springs3Dipped = true; if (c >= 5) f.springs5Drank = true; if (a >= springList().length && a) f.allSpringsFound = true;
  const minerals = springList().filter(s => s.mineral && S.springs.drank[s.id]).length; if (minerals >= 3) f.minerals3Drunk = true;   // v0.43.3
  for (const k of new Set(springList().map(s => s.kingdom))) { const here = springList().filter(s => s.kingdom === k && !s.hidden); if (here.length && here.every(s => S.springs.found[s.id])) { f.springsKingdomDone = true; (S.springs.kingdomsDone ||= {})[k] = true; } }
}
export const springFestival = (day = S?.time?.day) => !!D.springs?.festival?.every && day % D.springs.festival.every === 0;   // v0.43.3: the Lantern Soak
export function noteSpringFound(id) {
  const s = springDef(id); if (!s || !S.springs) return null; if (S.springs.found[id]) return null;
  S.springs.found[id] = S.time.day; logEvent(`Found a spring: ${s.name}`); if (s.hidden && s.foundGold) { S.gold += s.foundGold; give('spring_water', 2); emit('gold'); } springFlags(); emit('quest'); autosave(); return s;
}
export function noteSpringDip(id) {
  const s = springDef(id); if (!s || !S.springs) return null; noteSpringFound(id); if (S.springs.dips[id]) return null;
  S.springs.dips[id] = S.time.day; addXp('swimming', D.springs?.dipXp || 8); logEvent(`Swam in ${s.name}`); springFlags(); emit('quest'); autosave(); return s;
}
export function drinkSpring(id) {
  const s = springDef(id), L = (S.springs ||= { found: {}, dips: {}, drank: {}, buff: null }); if (!s) return { ok: false, msg: 'Nothing to drink here.' };
  noteSpringFound(id); if (L.drank[id] === S.time.day) return { ok: false, msg: 'You already drank here today. The spring needs a day to settle.' };
  L.drank[id] = S.time.day; const e = s.effect || {}; if (s.cure?.includes('poison') && curePoison()) logEvent(`The water of ${s.name} cleared the poison`); if (e.hp) S.hp = Math.min(S.maxHp || S.hp, S.hp + e.hp); if (e.mana) S.mana = Math.min(D.magic?.mana?.max ?? 100, (S.mana || 0) + e.mana);
  if (e.buff) L.buff = { kind: e.buff.kind, pct: e.buff.pct, flat: e.buff.flat, until: nowMin() + (e.buff.minutes || 30), spring: id };
  give('spring_water', 1); logEvent(`Drank from ${s.name}`); springFlags(); emit('gold'); emit('quest'); autosave();
  return { ok: true, msg: `${s.drink || 'Cool and clean.'}${e.buff ? ' ' + (e.buff.text || '') : ''}`, spring: s };
}
export const springBuffLeft = () => { const b = S.springs?.buff; return b && nowMin() < b.until ? { ...b, minutes: b.until - nowMin(), name: b.label || springDef(b.spring)?.name } : null; };
// ---------- v0.44 Portable camping (data/camping.json): Jon's Thumb Drive 18, a campfire to cook at, a cabin or lodge to sleep in ----------
export const CP = () => D.camping || {};
export const campingOn = () => !!S && getAddonStatus(CP().addon || 'camping-and-hunting').eligible;
export const hasCampKit = () => !!S?.inv?.[CP().drive || 'jons_thumb_drive_18'];
export function campGift() {   // the gift arrives once, on the next login of any save (and in every new game)
  if (!S || S.flags.campGift) return false; S.flags.campGift = true; give(CP().drive || 'jons_thumb_drive_18', 1); logEvent("Jon Saphir sent Jon's Thumb Drive 18 (portable camping)"); emit('inv'); return true;
}
let campObstacles = () => [];
export const setCampObstacles = fn => { campObstacles = fn || (() => []); };   // the world tells us where people are standing right now
// v0.46.36.12: a camp can go anywhere outdoors. Kingdom borders decide who rules the ground, not whether you may light a fire on it.
// What stops a camp is physical: a dungeon, a building or estate interior, water or impassable ground, a pier or bridge, a plant in the way, a door or a wall, a built plot, a cave mouth, or a person standing there. The reason given says which.
export function campWhy(tx, ty) {   // why you cannot set up a camp on this tile, or '' when you can
  const W = CP().why || {}; if (!campingOn()) return W.off; if (!hasCampKit()) return W.drive;
  if (inDungeon()) return W.dungeon || W.inside;
  if (bathAtTile(tx, ty) || homeAt(tx, ty)) return W.interior || W.inside;
  const c = tileAt(tx, ty); if (c === '~') return W.wet;
  if (c === undefined) return W.edge || W.ground;
  if (c === 'P' || c === '=') return W.pier || W.ground;
  if (CP().blockedTiles?.includes(c)) return W.rock || W.ground;
  if (D.world.treeChars?.[c] || D.items.resources?.[c]) return W.plant || W.ground;
  for (const b of D.world.buildings || []) {
    if (tx >= b.x && tx < b.x + b.w && ty >= b.y && ty < b.y + b.h) return W.building || W.near;
    if (b.door && Math.abs(tx - b.door[0]) <= 2 && Math.abs(ty - b.door[1]) <= 2) return W.door || W.near;
    if (tx >= b.x - 1 && tx <= b.x + b.w && ty >= b.y - 1 && ty <= b.y + b.h) return W.wall || W.near;
  }
  for (const p of D.land?.plots || []) if (S.land?.plots?.[p.id] && tx >= p.rect[0] - 1 && tx <= p.rect[0] + p.rect[2] && ty >= p.rect[1] - 1 && ty <= p.rect[1] + p.rect[3]) return W.plot || W.near;   // a plot you have started or built; open stakes are just outdoor land
  if ((D.world.dungeons || []).some(d => Math.hypot(tx - d.entrance[0], ty - d.entrance[1]) < 3)) return W.cave || W.near;
  if (campObstacles().some(o => Math.hypot(tx + 0.5 - o.x, ty + 0.5 - o.y) < 1.6)) return W.person || W.near;
  return '';
}
export const campDist = (px, py) => S.camp ? Math.hypot(px / 32 - (S.camp.x + 0.5), py / 32 - (S.camp.y + 0.5)) : Infinity;
export const campNear = () => !!S?.camp && campDist(S.pos.x, S.pos.y) <= (CP().fireRadius || 8);
export function campSet(tx, ty) {
  if (S.camp) return { ok: false, msg: CP().why.have }; const why = campWhy(tx, ty); if (why) return { ok: false, msg: why };
  S.camp = { x: tx, y: ty, cabin: null, day: S.time.day }; logEvent('Set up a camp'); emit('camp'); autosave(); return { ok: true, msg: 'The fire catches. Your camp is set.' };
}
export function campPack() {   // the cabin folds back into your bag
  if (!S.camp) return { ok: false, msg: 'There is no camp to pack up.' }; if (!campNear()) return { ok: false, msg: 'Go back to your camp to pack it up.' };
  const c = S.camp; if (c.cabin) give(CP().cabins[c.cabin].item, 1); S.camp = null; logEvent('Packed up camp'); emit('camp'); emit('inv'); autosave(); return { ok: true, msg: c.cabin ? 'Camp packed. The cabin folds back into your bag.' : 'Camp packed. The fire is out.' };
}
export function campCraft(kind) {   // build a cabin from materials (it is kept as an item you can place and pack)
  const d = CP().cabins?.[kind]; if (!d) return { ok: false, msg: 'No such cabin.' }; if (S.inv[d.item] > 0 || S.camp?.cabin === kind) return { ok: false, msg: `You already have the ${d.name.toLowerCase()}.` };
  for (const [k, n] of Object.entries(d.needs)) if ((S.inv[k] || 0) < n) return { ok: false, msg: `You need ${n} ${item(k)?.name || k} (you have ${S.inv[k] || 0}).` };
  for (const [k, n] of Object.entries(d.needs)) take(k, n); give(d.item, 1); addXp('construction', kind === 'stone' ? 40 : 25); logEvent(`Built the ${d.name}`); emit('inv'); autosave(); return { ok: true, msg: `You build the ${d.name.toLowerCase()}. It folds into your bag.` };
}
export function campPlaceCabin(kind) {
  const d = CP().cabins?.[kind]; if (!S.camp) return { ok: false, msg: 'Set up a camp first.' }; if (!campNear()) return { ok: false, msg: 'Go back to your camp.' }; if (S.camp.cabin) return { ok: false, msg: 'Your camp already has a cabin. Pack it up to swap.' };
  if (!d || !(S.inv[d.item] > 0)) return { ok: false, msg: 'You do not have that cabin yet.' }; take(d.item, 1); S.camp.cabin = kind; logEvent(`Placed the ${d.name}`); emit('camp'); emit('inv'); autosave(); return { ok: true, msg: `The ${d.name.toLowerCase()} unfolds beside the fire.` };
}
// ---------- v0.44.2 camp upgrades: furniture, the chest, springside, camp life, the night watch ----------
export const campFurn = () => (S.campStore ||= { furn: [], chest: {} }).furn;
export const campHas = id => campFurn().includes(id);
export function campSpring() {   // a spring within five tiles of the camp
  const c = S.camp; if (!c) return null; const r = CP().springside?.range || 5;
  return springList().find(sp => { const [x0, y0, x1, y1] = sp.box; return c.x >= x0 - r && c.x <= x1 + r && c.y >= y0 - r && c.y <= y1 + r; }) || null;
}
export function campFurnWhy(id) {
  const f = CP().furniture?.[id]; if (!f) return 'No such thing.'; if (!S.camp || !campNear()) return 'Go back to your camp.'; if (campHas(id)) return 'You already have it.';
  if (f.springside && !campSpring()) return 'Needs a camp within five tiles of a spring.';
  for (const [k, n] of Object.entries(f.needs)) if ((S.inv[k] || 0) < n) return `You need ${n} ${item(k)?.name || k} (you have ${S.inv[k] || 0}).`; return '';
}
export function campFurnBuild(id) {
  const why = campFurnWhy(id); if (why) return { ok: false, msg: why }; const f = CP().furniture[id];
  for (const [k, n] of Object.entries(f.needs)) take(k, n); campFurn().push(id); addXp('construction', 15); logEvent(`Built a ${f.name.toLowerCase()} at camp`); emit('camp'); emit('inv'); autosave(); return { ok: true, msg: `You set up the ${f.name.toLowerCase()}.` };
}
export const chestItems = () => Object.entries(S.campStore.chest).filter(([, n]) => n > 0);
export function chestPut(id, n) {
  if (!campHas('camp_chest') || !campNear()) return { ok: false, msg: 'Go to your camp chest.' }; const have = S.inv[id] || 0, def = item(id); if (!def || def.quest) return { ok: false, msg: 'That cannot go in the chest.' };
  n = n === 'all' ? have : Math.min(n, have); if (n <= 0) return { ok: false, msg: 'You have none.' }; const ch = S.campStore.chest; if (!(ch[id] > 0) && chestItems().length >= (CP().furniture.camp_chest.slots || 40)) return { ok: false, msg: 'The chest is full.' };
  take(id, n); ch[id] = (ch[id] || 0) + n; emit('inv'); autosave(); return { ok: true, msg: `Stored ${n} ${def.name}.` };
}
export function chestTake(id, n) {
  if (!campHas('camp_chest') || !campNear()) return { ok: false, msg: 'Go to your camp chest.' }; const ch = S.campStore.chest, have = ch[id] || 0; n = n === 'all' ? have : Math.min(n, have); if (n <= 0) return { ok: false, msg: 'None left.' };
  ch[id] = have - n; if (!ch[id]) delete ch[id]; give(id, n); emit('inv'); autosave(); return { ok: true, msg: `Took ${n} ${item(id).name}.` };
}
export function campSoak() {   // the bath barrel, once a day, springside only
  const sp = campSpring(), cfg = CP().springside; if (!campHas('bath_barrel') || !sp || !campNear()) return { ok: false, msg: 'The bath barrel needs a camp beside a spring.' };
  const L = (S.springs ||= { found: {}, dips: {}, drank: {}, buff: null }); if (L.barrelDay === S.time.day) return { ok: false, msg: 'You already soaked today.' };
  L.barrelDay = S.time.day; setSpringBuff(cfg.buff.kind, cfg.buff.pct, cfg.buff.minutes, cfg.soakLabel, sp.id); S.mana = Math.min(D.magic?.mana?.max ?? 100, (S.mana || 0) + 20); L.soaks = (L.soaks || 0) + 1; S.flags.firstSoak = true; logEvent('Soaked in the camp bath barrel'); emit('quest'); emit('gold'); autosave(); return { ok: true, msg: 'Ahh. Soaked at camp.' };
}
export const campWatchers = () => partyIds().filter(id => followerDef(id)?.role === 'combat').slice(0, CP().life?.watchDefaultCap || 3);
// after resting or sleeping at camp: the rack, springside, camp life, the night watch. Returns the lines to show.
export function campWake(full) {
  const out = [], c = S.camp, L = CP().life || {}; if (!c || !campNear()) return out;
  if (full && campHas('drying_rack')) { const n = Math.min(CP().furniture.drying_rack.perPack || 4, S.inv.raw_meat || 0); if (n > 0) { take('raw_meat', n); give('smoked_meat', n); out.push(`The drying rack smoked ${n} meat overnight.`); } }
  const sp = campSpring(); if (sp) { const b = CP().springside.buff; setSpringBuff(b.kind, b.pct, b.minutes, CP().springside.label, sp.id); out.push(`Springside: the water by ${sp.name} makes this a better rest.`); }
  const med = partyIds().map(followerDef).find(f => f?.role === 'medic'); if (med && L.medic) { setSpringBuff(L.medic.buff.kind, L.medic.buff.pct, L.medic.buff.minutes, L.medic.buff.label, null); if (L.medic.cure) curePoison(); out.push(L.medic.text.replace('{n}', med.name)); }
  const bard = partyIds().map(followerDef).find(f => f?.sing); if (bard && L.sing) { S.mana = Math.min(D.magic?.mana?.max ?? 100, (S.mana || 0) + L.sing.mana); out.push(L.sing.text.replace('{n}', bard.name)); }
  if (full) { const K = KD(), p = partyIds(); if (p.length && missingIds().length < K.maxMissing && Math.random() < K.chance) {   // v0.44.3: about one night in five, raiders carry off a follower
      const id = p[Math.floor(Math.random() * p.length)], r = kidnapFollower(id); if (r) { out.push(K.text.taken.replace('{who}', r.who).replace('{name}', npcInfo(id).name).replace('{d}', r.d).replace('{dir}', r.dir)); campRested(); emit('inv'); emit('gold'); autosave(); return out; } } }
  if (full) { const A = CP().ambush, w = campWatchers(), lan = campHas('lantern_pole') ? CP().furniture.lantern_pole.ambush : 0;
    const p = Math.max(A.min, A.base - A.perWatcher * w.length - (A.cabin[c.cabin] || 0) - lan);
    if (Math.random() < p) {
      if (w.length) { const g = A.loot.gold, gold = g[0] + Math.floor(Math.random() * (g[1] - g[0] + 1)), [it, n] = A.loot.items[Math.floor(Math.random() * A.loot.items.length)]; S.gold += gold; give(it, n); out.push(A.textWatched.replace('{n}', followerDef(w[0]).name).replace('{loot}', `${gold} gold and ${n} ${item(it).name}`)); if (lan) out.push(A.textLantern); logEvent('Ambushers driven off at camp'); }
      else { S.hp = Math.max(1, Math.ceil(S.maxHp * A.shakenHp)); out.push(A.textUnwatched); logEvent('Something rummaged around camp'); }
    } }
  campRested(); emit('inv'); emit('gold'); autosave(); return out;
}
// ---------- v0.44.3 raiders: a radiant rescue. Raiders take a follower from the camp; their hideout is 80 to 240 tiles away; beat them and the follower rejoins ----------
export const KD = () => CP().kidnap || { groups: [], text: {} };
export const missingIds = () => Object.keys(S.followers?.missing || {});
export const missingInfo = id => S.followers?.missing?.[id] || null;
const dirOf = (dx, dy) => (dy < -Math.abs(dx) * .5 ? 'north' : dy > Math.abs(dx) * .5 ? 'south' : '') + (dx > Math.abs(dy) * .5 ? 'east' : dx < -Math.abs(dy) * .5 ? 'west' : '');
export function missingWhere(id) {   // how far and which way the captive is
  const k = missingInfo(id); if (!k) return null; const dx = k.x + .5 - S.pos.x / 32, dy = k.y + .5 - S.pos.y / 32;
  return { d: Math.round(Math.hypot(dx, dy)), dir: dirOf(dx, dy) || 'close by', where: k.name, who: k.who };
}
export const missingStatus = id => { const w = missingWhere(id); return w && KD().text.status.replace('{who}', w.who).replace('{d}', w.d).replace('{dir}', w.dir); };
function hideoutSpot(cx, cy) {
  const K = KD(), W = D.world, top = -(W.north?.rows?.length || 0);
  for (let pass = 0; pass < 2; pass++) for (let i = 0; i < 700; i++) {
    const a = Math.random() * Math.PI * 2, r = (pass ? K.minDist / 2 : K.minDist) + Math.random() * (K.maxDist - (pass ? K.minDist / 2 : K.minDist));
    const x = Math.round(cx + Math.cos(a) * r), y = Math.round(cy + Math.sin(a) * r); if (x < 8 || x >= W.width - 8 || y < top + 8 || y >= W.height - 8) continue;
    if (!campWhy(x, y) && !campWhy(x + 1, y) && !campWhy(x - 1, y + 2)) return [x, y];
  }
  return null;
}
export function kidnapFollower(id) {
  const K = KD(); if (!partyIds().includes(id)) return null; const g = K.groups[Math.floor(Math.random() * K.groups.length)], spot = hideoutSpot(S.camp ? S.camp.x : Math.floor(S.pos.x / 32), S.camp ? S.camp.y : Math.floor(S.pos.y / 32)); if (!spot) return null;
  const n = g.n[0] + Math.floor(Math.random() * (g.n[1] - g.n[0] + 1)); leaveParty(id);
  S.followers.missing[id] = { x: spot[0], y: spot[1], day: S.time.day, name: g.name, who: g.who, enemy: g.enemy, n, kills: 0, dist: Math.round(Math.hypot(spot[0] - (S.camp ? S.camp.x : S.pos.x / 32), spot[1] - (S.camp ? S.camp.y : S.pos.y / 32))), told: S.time.day };
  S.compass.guide = { kind: 'objective', id: 'rescue:kidnap_' + id }; S.compass.show = true;   // the Quest Compass leads you there
  logEvent(`${npcInfo(id).name} was taken by ${g.who}`); emit('followers'); emit('quest'); autosave(); return { id, ...missingWhere(id) };
}
export const kidnapLeft = id => { const k = missingInfo(id); return k ? Math.max(0, k.n - k.kills) : 0; };
export function kidnapKill(id) {
  const k = missingInfo(id); if (!k) return { freed: false }; k.kills++;
  if (kidnapLeft(id) > 0) { emit('quest'); autosave(); return { freed: false, left: kidnapLeft(id) }; }
  k.cleared = true; emit('quest'); autosave(); return { freed: false, cleared: true };   // v0.44.5: the captors are down; now walk up and untie them
}
export function kidnapFree(id) {
  const k = missingInfo(id); if (!k) return { freed: false }; delete S.followers.missing[id]; let wait = '';
  if (partyIds().length < followerCap()) { S.followers.party.push(id); delete S.followers.waiting[id]; rel(id); }
  else { const d = destinations()[0]; S.followers.waiting[id] = d.id; wait = d.name; }
  const m = S.markbook?.met?.[id]; if (m) m.affection = Math.min(100, (m.affection || 0) + 5);
  if (S.compass?.guide?.id === 'rescue:kidnap_' + id) S.compass.guide = null; S.gold += Math.round((KD().rewardGold || 40) + (k.dist || 0) * (KD().rewardPerTile || 0)); give('trade_goods', 1);
  const lines = KD().text.reunion; logEvent(`Freed ${npcInfo(id).name} from ${k.who}`); const line = lines[Math.floor(Math.random() * lines.length)]; emit('followers'); emit('quest'); emit('gold'); emit('inv'); autosave(); return { freed: true, wait, name: npcInfo(id).name, line, gold: Math.round((KD().rewardGold || 40) + (k.dist || 0) * (KD().rewardPerTile || 0)) };
}
export function kidnapReminder() {   // every few days a missing follower is still missing, say so once
  for (const id of missingIds()) { const k = missingInfo(id), K = KD(); if (S.time.day - (k.told ?? k.day) < (K.remindEveryDays || 3)) continue; k.told = S.time.day; const w = missingWhere(id); return K.text.remind.replace('{name}', npcInfo(id).name).replace('{who}', w.who).replace('{d}', w.d).replace('{dir}', w.dir); }
  return null;
}
export function campRested() {   // waking in the stone lodge
  const b = CP().restedBuff; if (S.camp?.cabin !== 'stone' || !b) return null; setSpringBuff(b.kind, b.pct, b.minutes, b.label, null); return b;
}

// ---------- v0.43.2 Hot springs and bathhouses: soaking, steam, and indoor pools (data/springs.json baths) ----------
export const bathList = () => D.springs?.baths || [];
export const bathFor = buildingId => bathList().find(b => b.building === buildingId) || null;
export const bathAtTile = (tx, ty) => bathList().find(b => tx >= b.origin[0] && ty >= b.origin[1] && tx < b.origin[0] + b.size[0] && ty < b.origin[1] + b.size[1]) || null;
export const poolAtTile = (tx, ty) => { const b = bathAtTile(tx, ty); return b && tx >= b.pool[0] && tx <= b.pool[2] && ty >= b.pool[1] && ty <= b.pool[3] ? b : null; };
// ---------- v0.46 pool pavilions: outdoor pools and hot tubs on the Platinum estates behave like springs, and the lounge serves you and your followers ----------
// ---------- v0.46.2 Platinum Resort Beach: activities for you and your followers, once a day each; three different ones make a Beach Day ----------
// ---------- v0.46.4 Hamayoko Matsuri: every 10th day the Main Street has lanterns and carnival games ----------
export const festival = () => D.platinum?.festival || null;
export const festivalOn = () => { const F = festival(); return !!F && S.time.day % F.every === 0 && inHours(hourNow(), F.hours); };
export const daysToFestival = () => { const F = festival(); return F ? (F.every - (S.time.day % F.every)) % F.every : 0; };
export function festivalPlay(id) {
  const F = festival(), g = F?.games.find(x => x.id === id); if (!g) return { ok: false, msg: 'No such game.' };
  if (!festivalOn()) return { ok: false, msg: F.lines.closed };
  if (S.gold < g.cost) return { ok: false, msg: F.lines.poor };
  S.gold -= g.cost; const A = (S.festival ||= { day: 0, played: 0, bondDay: 0 }); A.played++;
  const win = Math.random() < g.win; let prize = null, r = F.lines.lose;
  if (win) { let t = Math.random(), acc = 0; for (const [item, p] of g.prizes) { acc += p; if (t < acc) { prize = item; break; } } prize ||= g.prizes[0][0]; give(prize, 1); r = F.lines.win + ' ' + (D.items.items.find(i => i.id === prize)?.name || prize) + '.'; }
  let bonded = 0; if (g.bond && A.bondDay !== S.time.day) { A.bondDay = S.time.day; for (const pid of partyIds()) { const m = S.markbook?.met?.[pid]; if (m) { m.affection = Math.min(100, (m.affection || 0) + F.lines.bond); bonded++; } } }
  logEvent(`Hamayoko Matsuri: ${g.name}`); emit('gold'); autosave();
  return { ok: true, win, prize, bonded, msg: g.text.replace('{r}', r) };
}
// ---------- v0.46.8 The Kunai Guild: eleven members (six in Kagemori, five abroad), the Storm Kunai from Tsu, and gift kunai from guild followers ----------
export const kunaiData = () => D.kunai || null;
export const kunaiIds = () => (D.kunai?.members || []).map(m => m.id);
export const isKunai = id => kunaiIds().includes(id);
export function kunaiWhere(m) { const n = npcInfo(m.id); return partyIds().includes(m.id) ? 'Traveling with you' : (S.followers.waiting?.[m.id] ? 'Waiting at one of your properties' : (n?.where || m.where)); }
export function kunaiRosterLines() {
  const K = D.kunai, name = id => npcInfo(id)?.name || id, grp = ids => ids.map(id => { const m = K.members.find(x => x.id === id); return `${name(id)}: ${kunaiWhere(m)}. Stays: ${m.stays}.`; });
  return [`The Kunai Guild. Tsu Yakushi leads it from Kagemori. ${K.members.length} members, ${K.village.length} at home and ${K.abroad.length} on the road.`, 'In the village with Tsu: ' + grp(K.village.filter(i => i !== K.master)).join(' '), 'On the road: ' + grp(K.abroad).join(' ')];
}
export const kunaiHasStorm = () => !!S.kunai?.claimed || S.weapons.includes(D.kunai?.weapon);
export const kunaiBrought = () => partyIds().filter(id => isKunai(id) && id !== D.kunai?.master);
export function kunaiClaim() {
  const K = D.kunai; if (kunaiHasStorm()) return { ok: false, msg: K.lines.have };
  const who = kunaiBrought(); if (!who.length) return { ok: false, msg: K.lines.need };
  giveWeapon(K.weapon, 'quest'); (S.kunai ||= { claimed: false, giftDay: {} }).claimed = true; logEvent('Tsu Yakushi gave you the Kagemori Storm Kunai'); autosave();
  return { ok: true, msg: K.lines.ready.replace('{who}', npcInfo(who[0])?.name || 'a friend'), done: K.lines.claimed };
}
export function kunaiGift(id) {
  const K = D.kunai, f = followerDef(id), K2 = (S.kunai ||= { claimed: false, giftDay: {} });
  if (!partyIds().includes(id) || !isKunai(id)) return { ok: false, msg: K.lines.giftNo };
  if (K2.giftDay[id] === S.time.day) return { ok: false, msg: K.lines.giftDone };
  const aff = S.markbook?.met?.[id]?.affection || 0, reach = Math.min(K.ladder.length - 1, Math.floor(((f?.hit || 4) - 3) / 1.2 + aff / 28)), pick = K.ladder.slice(0, reach + 1).find(w => !S.weapons.includes(w));
  if (!pick) return { ok: false, msg: K.lines.giftAll };
  K2.giftDay[id] = S.time.day; giveWeapon(pick, 'gift'); const w = weaponDef(pick); logEvent(`${npcInfo(id)?.name} gave you ${w.name}`); autosave();
  return { ok: true, msg: K.lines.gift.replace('{name}', npcInfo(id)?.name || 'They').replace('{w}', w.name), weapon: pick };
}
export const resort = () => D.platinum?.resort || null;
export const beachActivity = id => resort()?.activities.find(a => a.id === id) || null;
export function beachDo(id) {
  const RS = resort(), a = beachActivity(id); if (!RS || !a) return { ok: false, msg: 'Nothing to do here.' };
  const B = (S.beach ||= { day: 0, done: [], bondDone: [], beachDay: 0 }); if (B.day !== S.time.day) { B.day = S.time.day; B.done = []; B.bondDone = []; }
  const party = partyIds(), nm = i => (npcInfo(i)?.name || followerDef(i)?.name || 'A friend'), names = party.map(nm);
  const who = !names.length ? 'you' : names.length === 1 ? `you and ${names[0]}` : `you, ${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`;
  if (a.hours && !inHours(hourNow(), a.hours)) return { ok: false, msg: `${a.name} is only at ${a.hours[0] < 12 ? a.hours[0] + ' am' : (a.hours[0] - 12) + ' pm'} to ${a.hours[1] === 24 ? 'midnight' : a.hours[1] < 12 ? a.hours[1] + ' am' : (a.hours[1] - 12) + ' pm'}.` };
  const first = !B.done.includes(a.id); let text = a.text.replace('{who}', who), bonded = 0, got = [];
  if (!first) return { ok: true, msg: RS.lines.done, first: false, bonded: 0, got };
  B.done.push(a.id); S.hp = Math.min(S.maxHp, S.hp + Math.round(S.maxHp * (a.hp || 0))); S.mana = Math.min(D.magic?.mana?.max ?? 100, (S.mana || 0) + (a.mana || 0)); if (a.gold) { S.gold += a.gold; text += ` You take ${a.gold} gold.`; }
  if (a.buff) setSpringBuff(a.buff.kind, a.buff.pct, a.buff.minutes, a.buff.label, null);
  for (const [item, p] of a.loot || []) if (Math.random() < p) { give(item, 1); got.push(item); break; }
  if (got.length) text += ` You find ${(D.items.items.find(i => i.id === got[0])?.name || got[0]).toLowerCase()}.`;
  if (a.bond) for (const pid of party) { const m = S.markbook?.met?.[pid]; if (m && !B.bondDone.includes(pid)) { B.bondDone.push(pid); m.affection = Math.min(100, (m.affection || 0) + RS.bond); bonded++; } }
  let day = false; if (B.done.length >= RS.beachDay.need && B.beachDay !== S.time.day) { B.beachDay = S.time.day; day = true; const bd = RS.beachDay.buff; setSpringBuff(bd.kind, bd.pct, bd.minutes, bd.label, null); text += ' ' + RS.beachDay.text; logEvent('Had a Beach Day at the Platinum Resort Beach'); }
  logEvent(`Platinum Resort Beach: ${a.name}`); emit('gold'); emit('quest'); autosave();
  return { ok: true, msg: text, first: true, bonded, got, day };
}
// v0.46.3: a Society member who is not in your party and whose beach slot is now is at the beach, and a notice stands by their estate
export function awayAtBeach(id) {
  const n = npcInfo(id); if (!n?.sched || partyIds().includes(id) || S.followers.waiting?.[id]) return false;
  const e = n.sched.find(q => inHours(hourNow(), [q.from, q.to])); return !!e?.beach;
}
export const beachMood = () => (D.platinum?.beachlife?.moods || []).find(m => inHours(hourNow(), m.hours)) || null;
export function beachMingle(vacId) {
  const n = npcInfo(vacId); if (!n) return null; const RS = resort(); const line = n.lines[Math.floor(Math.random() * n.lines.length)];
  return { name: n.name, role: n.role, msg: RS.lines.mingle.replace('{name}', n.name) + `"${line}"` };
}
export const pavilions = () => D.platinum?.pools || [];
export const pavilionById = id => pavilions().find(p => p.id === id) || null;
const inR = (x, y, r) => r && x >= r[0] && x <= r[2] && y >= r[1] && y <= r[3];
export function pavilionBodyAt(tx, ty) {
  for (const p of pavilions()) { if (inR(tx, ty, p.tub)) return { id: p.id + '_tub', name: p.name.replace(' Pool Pavilion', ' hot tub'), hot: true, kind: 'hot', box: p.tub, pavilion: p.id }; if (inR(tx, ty, p.pool)) return { id: p.id, name: p.name.replace(' Pavilion', ''), hot: false, kind: 'cool', box: p.pool, pavilion: p.id }; }
  return null;
}
export const waterBodyAt = (tx, ty) => springAtTile(tx, ty) || poolAtTile(tx, ty) || pavilionBodyAt(tx, ty);
export const pavilionOwner = p => (D.platinum?.sites || []).find(s => s.id === p.estate);
export const pavilionOpen = p => { const o = pavilionOwner(p); return !D.platinum.pavilion.needMet || !!S.markbook.met[o?.member]; };
export function pavilionService(poolId, svcId) {
  const p = pavilionById(poolId), PV = D.platinum?.pavilion, svc = PV?.services.find(x => x.id === svcId); if (!p || !svc) return { ok: false, msg: 'No such service.' };
  const o = pavilionOwner(p); if (!pavilionOpen(p)) return { ok: false, msg: PV.lines.closed.replace('{owner}', o.name) };
  if (S.gold < svc.cost) return { ok: false, msg: PV.lines.poor };
  S.gold -= svc.cost; S.hp = Math.min(S.maxHp, S.hp + Math.round(S.maxHp * svc.hp)); S.mana = Math.min(D.magic?.mana?.max ?? 100, (S.mana || 0) + (svc.mana || 0)); if (svc.cure) curePoison();
  if (svc.buff) setSpringBuff(svc.buff.kind, svc.buff.pct, svc.buff.minutes, svc.buff.label, null);
  const party = partyIds(), A = (S.pavilion ||= { bondDay: 0, uses: 0 }); A.uses++; let bonded = 0;
  if (svc.bond && A.bondDay !== S.time.day) { A.bondDay = S.time.day; for (const id of party) { const m = S.markbook?.met?.[id]; if (m) { m.affection = Math.min(100, (m.affection || 0) + PV.bond); bonded++; } } }
  const att = npcInfo(p.attendant)?.name || 'The staff', who = party.length ? `you and ${party.length === 1 ? 'your follower' : 'your ' + party.length + ' followers'}` : 'you';
  logEvent(`Relaxed at the ${p.name}: ${svc.name}`); emit('gold'); emit('quest'); autosave();
  return { ok: true, msg: svc.text.replace('{att}', att).replace('{who}', who) + ' ' + PV.lines.done, bonded };
}
export const isHotWater = body => !!body && (body.hot === true || body.kind === 'hot');
const setSpringBuff = (kind, pct, minutes, label, spring) => { const L = S.springs, cur = L.buff; if (cur && nowMin() < cur.until && (cur.pct ?? 0) > pct && cur.until - nowMin() > minutes) return; L.buff = { kind, pct, until: nowMin() + minutes, spring, label }; };
export function noteSoak(body) {   // thirty quiet seconds in hot water: Soaked
  const L = (S.springs ||= { found: {}, dips: {}, drank: {}, buff: null }); const cfg = D.springs?.soak || {};
  L.soaks = (L.soaks || 0) + 1; (L.soaked ||= {})[body.id] = S.time.day; const fest = springFestival() ? (D.springs?.festival?.mult || 1.5) : 1;
  setSpringBuff('regen', Math.round((cfg.pct || 60) * fest), Math.round((cfg.minutes || 60) * fest), springFestival() ? 'Soaked (Lantern Soak)' : 'Soaked', body.id); if (body.cure?.includes('poison')) curePoison();
  S.mana = Math.min(D.magic?.mana?.max ?? 100, (S.mana || 0) + (cfg.mana || 20)); let bonded = 0;
  if (L.soakDay !== S.time.day) { L.soakDay = S.time.day; for (const id of partyIds()) { const m = S.markbook?.met?.[id]; if (m) { m.affection = Math.min(100, (m.affection || 0) + (cfg.bond || 2)); bonded++; } } }   // once a day, everyone who soaks with you warms to you
  S.flags.firstSoak = true; logEvent(`Soaked in ${body.name}`); emit('quest'); emit('gold'); autosave(); return { bonded, cfg };
}
export function noteWaterExit(kind) {   // leaving a spring after a proper dip: Steamed (hot) or Crisp (cool)
  const cfg = D.springs?.exit?.[kind]; if (!cfg || !S.springs) return null; setSpringBuff(cfg.kind, cfg.pct, cfg.minutes, cfg.label, null); emit('gold'); return cfg;
}
export const fireProof = () => gearStat('fireResist') > 0;
export function bathDress(mode) {   // everyone in the party changes for the baths: spa robes, their own swimwear, or back to everyday clothes
  let n = 0; for (const id of ['you', ...partyIds()]) { if (id !== 'you' && !followerWardrobeAvailable(id)) continue;
    if (mode === 'robes') { if (setOutfit(id, 'swim', 'spa_robe')) n++; } else if (mode === 'swim') { if (setWornSet(id, 'swim')) n++; } else if (setWornSet(id, 'everyday')) n++; } return n;
}


// ---------- v0.42.1 Wardrobe: outfit sets for you and your followers (data/wardrobe.json). Swimwear can be worn anywhere; its XP bonus counts only while the wearer swims ----------
export const WD = () => D.wardrobe || { sets: [], styles: [], colors: [], bonus: {} };
export const wardrobeStyles = set => WD().styles.filter(s => s.set === set);
export const styleOwned = st => !!st && (!!st.free || (!!st.item && (S.inv[st.item] || 0) > 0));
export function wardrobeBody(id) { const g = id === 'you' ? S.look?.gender : D.sprites?.people?.[id]?.gender; return g === 'female' ? 'female' : g === 'male' ? 'male' : 'any'; }
export const styleFits = (st, id) => (!st.exclusiveTo || [].concat(st.exclusiveTo).includes(id)) && (st.gender === 'any' || wardrobeBody(id) === 'any' || st.gender === wardrobeBody(id));   // v0.43.1: some swimwear belongs to one follower
export const wardrobePeople = () => ['you', ...D.followers.followers.map(f => f.id).filter(id => followerWardrobeAvailable(id) && (partyIds().includes(id) || S.markbook?.met?.[id]))];
export const wornSet = id => S.wardrobe?.worn?.[id] || 'everyday';
export function outfitChoice(id) {
  const set = wornSet(id); if (set === 'everyday') return null;
  const styles = wardrobeStyles(set).filter(st => styleFits(st, id) && styleOwned(st)), c = S.wardrobe.sets?.[id]?.[set];
  const st = styles.find(x => x.id === c?.style) || styles[0]; return st ? { style: st, color: /^#[0-9a-f]{6}$/i.test(c?.color || '') ? c.color : null } : null;
}
const lum = h => { const n = parseInt(h.slice(1), 16); return (0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255; };
export function outfitFor(id, style, color) {   // the recipe fields an outfit sets; the same function drives the previews
  const col = color || style.color || (id === 'you' ? (S.crest?.c1 || WD().colors[0]) : WD().colors[0]);
  const accent = style.set === 'formal' ? '#e8c040' : style.set === 'night' ? '#f0e8a0' : lum(col) > 0.6 ? '#243a68' : '#f4f0e8';
  return { outfit: style.outfit, primary: col, accent: style.accent || accent, asymmetry: 'none', ...(style.costume ? { costume: style.costume } : {}) };   // v0.43.1: a style can carry its own custom costume (Wilma's blue outfit)
}
export function outfitPatch(id) { const c = outfitChoice(id); return c ? outfitFor(id, c.style, c.color) : null; }
const refreshWardrobe = id => { emit(id === 'you' ? 'look' : 'follower-wardrobe', { id }); emit('wardrobe', { id }); autosave(); };
// ---------- v0.45.5 outfit presets: save what everyone is wearing (up to six), apply it later, or go back to default outfits ----------
export const PRESET_SLOTS = [1, 2, 3, 4, 5, 6];
export const outfitPreset = slot => S.wardrobe?.presets?.[slot] || null;
export function presetSummary(p) { return Object.entries(p.people).map(([id, v]) => ({ id, name: id === 'you' ? 'You' : (npcInfo(id)?.name || id).split(' ')[0], set: v.worn })); }
export function savePreset(slot) {
  if (!PRESET_SLOTS.includes(+slot)) return false; const w = (S.wardrobe ||= { worn: {}, sets: {}, presets: {} }); const people = {};
  for (const id of wardrobePeople()) people[id] = { worn: wornSet(id), sets: JSON.parse(JSON.stringify(w.sets?.[id] || {})), ecolor: id === 'you' ? null : (S.followers.wardrobe?.[id] ? { ...S.followers.wardrobe[id] } : null) };
  (w.presets ||= {})[slot] = { at: S.time.day, people }; logEvent(`Saved outfit preset ${slot}`); autosave(); return true;
}
export function clearPreset(slot) { if (!S.wardrobe?.presets?.[slot]) return false; delete S.wardrobe.presets[slot]; autosave(); return true; }
export function applyPreset(slot) {   // who is available now gets their saved look; a style you no longer own is skipped; people not saved are left alone
  const p = outfitPreset(slot); if (!p) return null; const here = new Set(wardrobePeople()); let applied = 0, skipped = 0;
  for (const [id, v] of Object.entries(p.people)) {
    if (!here.has(id)) { skipped++; continue; }
    for (const [set, c] of Object.entries(v.sets || {})) if (c?.style) setOutfit(id, set, c.style, c.color);
    if (id !== 'you') { if (v.ecolor) setFollowerWardrobe(id, v.ecolor.id === 'custom' ? 'custom' : v.ecolor.id, v.ecolor.color); else setFollowerWardrobe(id, 'original'); }
    setWornSet(id, v.worn); applied++;
  }
  logEvent(`Applied outfit preset ${slot}`); autosave(); return { applied, skipped };
}
export function partyToDefault() {   // everyone but you goes back to their own default outfit and colors
  let n = 0; for (const id of wardrobePeople()) { if (id === 'you') continue; setWornSet(id, 'everyday'); if (S.followers.wardrobe?.[id]) setFollowerWardrobe(id, 'original'); n++; }
  logEvent('Returned the party to default outfits'); autosave(); return n;
}
export function setWornSet(id, set) { if (!WD().sets.some(s => s.id === set)) return false; (S.wardrobe ||= { worn: {}, sets: {} }).worn[id] = set; refreshWardrobe(id); return true; }
export function setOutfit(id, set, styleId, color) {
  const st = WD().styles.find(s => s.id === styleId && s.set === set); if (!st || !styleFits(st, id) || !styleOwned(st)) return false;
  const w = (S.wardrobe ||= { worn: {}, sets: {} }); (w.sets[id] ||= {})[set] = { style: styleId, color: /^#[0-9a-f]{6}$/i.test(color || '') ? color.toLowerCase() : (w.sets[id]?.[set]?.color || null) };
  w.worn[id] = set; refreshWardrobe(id); return true;
}
export function dressEveryone(set, styleId, color) { let n = 0; for (const id of ['you', ...partyIds()]) if (id === 'you' || followerWardrobeAvailable(id)) if (setOutfit(id, set, styleId, color)) n++; return n; }
export function swimBonusPct() {   // +10 percent for you in swimwear, +10 for each follower in swimwear beside you, up to the cap; counted only while swimming
  const b = WD().bonus || {}; let p = wornSet('you') === 'swim' ? (b.swimHeroPct || 10) : 0;
  for (const id of partyIds()) if (followerWardrobeAvailable(id) && wornSet(id) === 'swim') p += b.swimFollowerPct || 10;
  return Math.min(b.swimCapPct || 40, p) + partyPerk('swimXpPct');   // v0.41: swimmers who love the water add their own bonus
}
export function outfitPreview(id, style, color) { const base = id === 'you' ? heroRecipeRaw() : D.sprites?.people?.[id]; if (!base) return null; const r = { ...base, ...outfitFor(id, style, color) }; delete r.costume; return r; }
export const wardrobeName = id => id === 'you' ? (S.hero || 'You') : (npcInfo(id)?.name || id);

// ---------- v0.41 follower perks: every character brings one unique bonus while traveling with you (data/followers.json `perk`, shown on their card) ----------
// kinds: swordDmg, meleeDmg, unarmedDmg (fists and glove weapons), rangedDmg, nightDmg (after dark), defense (percent points), luckPct, sailPct, swimXpPct, xp_<skill> (percent)
// v0.46.26 Yu Ashmark's rune enchantments: four timed buffs while he fights beside you. Casting one again only refreshes it, so no buff ever stacks with itself. Transient (not saved).
const RUNE = {};
export const runeActive = id => (RUNE[id] || 0) > Date.now();
export const castRune = (id, ms) => { RUNE[id] = Date.now() + ms; };
export const clearRunes = () => { for (const k of Object.keys(RUNE)) delete RUNE[k]; };
export const runeDef = () => { const y = followerDef('yu_ashmark'); return y && partyIds().includes('yu_ashmark') ? y.runes || null : null; };
const runeBonus = kind => { const rd = runeDef(); if (!rd) return 0; let t = 0; for (const [id, b] of Object.entries(rd)) if (runeActive(id)) t += b.perk?.[kind] || 0; return t; };
export const runeSpeed = () => { const rd = runeDef(); return rd && runeActive('swiftstep') ? rd.swiftstep.speedPct || 0 : 0; };
export const perkGrowth = (id, kind) => { const g = followerDef(id)?.growth?.[kind]; return g ? Math.min(g.max, Math.floor((S.markbook?.met?.[id]?.affection || 0) / g.every) * g.per) : 0; };   // v0.47.8: a bond makes some perks grow
// v0.47.13 latent talents: some followers awaken abilities as you travel together (data/followers.json talents: id, name, days, text, perk). Days come from the bond's own day count.
export const talentUnlocked = (id, tid) => !!S.flags['fgtal_' + id + '_' + tid];
export const talentPerk = (id, kind) => (followerDef(id)?.talents || []).reduce((t, x) => t + (talentUnlocked(id, x.id) ? (x.perk?.[kind] || 0) : 0), 0);
export function talentStatus(id) { const days = rel(id)?.travel?.actualDays || 0; return (followerDef(id)?.talents || []).map(x => ({ ...x, have: days, unlocked: talentUnlocked(id, x.id) })); }
export const partyPerk = kind => { let t = 0; for (const id of partyIds()) t += (followerDef(id)?.perk?.[kind] || 0) + perkGrowth(id, kind) + talentPerk(id, kind); for (const sy of D.followers?.synergy || []) if (sy.ids.every(i => partyIds().includes(i))) t += sy.perk?.[kind] || 0; return t + runeBonus(kind); };   // v0.46.32: Dina and Cam are stronger together
export const riftWonCount = () => Object.keys(D.rift?.trials || {}).filter(k => !D.rift.trials[k].hidden && S.rift?.trials?.[k]?.wins).length;
export function riftOutcome(id, win) {   // a win is recorded for good (first win pays more and unlocks recruitment); a loss costs nothing
  const C = D.rift, t = C.trials[id], R = (S.rift ||= { trials: {}, duo: { wins: 0, losses: 0 }, trained: {} }), rec = (R.trials[id] ||= { wins: 0, losses: 0 });
  if (!win) { rec.losses++; if (id === 'duo_dina') R.duo.losses++; return { gold: 0 }; }
  const first = !rec.wins; rec.wins++; const gold = first ? C.gold.first : C.gold.again; S.gold += gold; S.stats.earned += gold; emit('gold');
  if (id === 'duo_dina') { R.duo.wins++; S.flags.riftDuoWon = true; logEvent('Beat Dina and Cam together in the optional Rift Trial'); return { gold, first, all: false }; }
  S.flags['riftWon_' + id] = true; if (first) logEvent(`Won the Rift Trial against ${t.name}`);
  const all = riftWonCount() >= Object.keys(C.trials).filter(k => !C.trials[k].hidden).length, firstAll = all && !S.flags.riftFacilities;
  if (all) { S.flags.riftFacilities = true; S.flags.riftAllSix = true; if (firstAll) logEvent('Won all six Rift Trials: the Rift Guild facilities are open'); }
  questWaitCheck(); emit('quest'); autosave(); return { gold, first, all, firstAll };
}
// ---- v0.46.33 Liberation of Mori. Zelt occupies Mori for every player; recruitment decides who is on which side, never whether it happens.
export const GUARDIANS = ['sakura_kikka', 'miyuki_neko', 'shio_pinku', 'fani_juhoshu', 'dina_mitsuri', 'cam_pike'];
export const moriJoined = () => { const m = (S.mori ||= { state: 'free', first: 0, due: 0, warned: false, tier: '', hostile: [], down: {}, joined: {}, day: 0 }); return GUARDIANS.filter(id => m.joined?.[id] || partyIds().includes(id) || S.followers.waiting?.[id]); };
export const moriTierOf = n => n >= 6 ? 'ally' : n >= 4 ? 'limited' : n >= 2 ? 'significant' : 'full';
export function moriOccupy() {
  const m = (S.mori ||= { state: 'free', first: 0, due: 0, warned: false, tier: '', hostile: [], down: {}, joined: {}, day: 0 }); if (m.state !== 'free') return false;
  const joined = moriJoined(), tier = moriTierOf(joined.length); m.state = 'occupied'; m.tier = tier; m.hostile = GUARDIANS.filter(id => !joined.includes(id)); m.down = {}; m.day = S.time.day;
  S.flags.moriOccupied = true; S.flags['moriTier_' + tier] = true; if (tier === 'significant' || tier === 'full') S.flags.moriBig = true; if (tier === 'full') S.flags.moriFull = true;
  for (const id of m.hostile) S.flags['moriHostile_' + id] = true; if (S.flags.runeGuildBuilt) S.flags.moriHQKeep = true;
  logEvent(`Zelt occupied Mori (${tier === 'ally' ? 'no Rift Guardian stands against you' : m.hostile.length + ' Rift Guardians side with Zelt'})`);
  addMail('mori_fallen', 'Mara Irontown', 'Mori Island', 'Zelt has taken Mori', "Zelt ships came in at dawn. Soldiers are at the harbor, the embassy flag is up over the whole south shore and Jin's trials are closed by order. We are meeting at the " + (S.flags.runeGuildBuilt ? 'Rune Keep' : 'old Rune Guild Hall') + ". Come when you can. Mara.");
  questWaitCheck(); emit('quest'); autosave(); return true;
}
export function moriDown(ids) {   // a hostile Guardian falls in the stronghold: they live, and may be asked to join afterwards
  const m = S.mori; for (const id of ids) m.down[id] = true; if (m.hostile.every(id => m.down[id])) S.flags.moriGuardsDown = true; questWaitCheck(); emit('quest'); autosave();
}
export function moriLiberate() {
  const m = S.mori; if (m.state !== 'occupied') return false; m.state = 'liberated'; S.flags.moriLiberated = true; S.flags.moriCommanderDown = true;
  for (const id of m.hostile) { delete S.flags['moriHostile_' + id]; S.flags['riftWon_' + id] = true; }   // each fallen Guardian may be asked to join now
  logEvent('Liberated Mori from Zelt\'s occupation'); addMail('mori_free', 'Jin Matchwell', 'Southern Mori', 'The courtyard is open again', 'The banners are down and the garrison has sailed. The Ledger is open again and every Guardian is willing to talk. Jin.');
  questWaitCheck(); checkDeeds(); emit('quest'); autosave(); return true;
}
export function moriDue() {   // the day the occupation lands: about five days after you first see the Rift Guild, or a day after the sixth trial
  const m = S.mori; if (!m || m.state !== 'free') return false; if (!m.first) { if (!S.discovered?.includes('rift_hall_grounds')) return false; m.first = S.time.day; m.due = m.first + 5; autosave(); }
  if (S.flags.riftAllSix && m.due > S.time.day + 1) m.due = S.time.day + 1;
  if (!m.warned && S.time.day >= m.due - 2) { m.warned = true; addMail('mori_warning', 'Jin Matchwell', 'Southern Mori', 'A word of warning', "The Representative has been counting ships in the strait and asking me for the ledger's keys. I do not like it. If you have friends you want beside you, speak to them soon. Jin."); }
  return S.time.day >= m.due;
}
// ---- v0.46.34.1 The Six Neutral Towns: regional reputation, standing orders, allegiances (data/central.json)
export const centralRep = t => (S.central?.rep?.[t] || 0);
export const centralRank = t => { const r = centralRep(t), k = D.central.ranks; let out = k[0]; for (const x of k) if (r >= x.at) out = x; return out; };
export function centralFavorWhy(t, f) {
  const c = (S.central ||= { rep: {}, cool: {}, ally: {}, honored: {} }), last = c.cool[t + ':' + f.id]; if (last != null && S.time.day - last < D.central.cooldownDays) return `Done. Again in ${D.central.cooldownDays - (S.time.day - last)} day${D.central.cooldownDays - (S.time.day - last) === 1 ? '' : 's'}`;
  const have = f.items.reduce((a, i) => a + (S.inv[i] || 0), 0); return have >= f.n ? '' : `Needs ${f.n} ${f.what} (you have ${have})`;
}
export function centralDeliver(t, fid) {
  const T_ = D.central.towns.find(x => x.id === t), f = T_?.favors.find(x => x.id === fid); if (!f || centralFavorWhy(t, f)) return null;
  let need = f.n; for (const i of [...f.items].sort((a, b) => (item(a)?.value || 0) - (item(b)?.value || 0))) { const k = Math.min(need, S.inv[i] || 0); if (k) { take(i, k); need -= k; } }
  S.gold += f.gold; S.stats.earned += f.gold; S.central.cool[t + ':' + f.id] = S.time.day; const before = centralRank(t).id; S.central.rep[t] = centralRep(t) + f.rep;
  const rank = centralRank(t); if (rank.id !== before) { logEvent(`${T_.name} now holds you as ${rank.name}`); if (rank.flag) S.flags[rank.flag.replace('{t}', t)] = true; if (rank.gift && !S.central.honored[t]) { S.central.honored[t] = true; S.gold += rank.gift; addMail('central_' + t, T_.repName, T_.name, `${T_.name} honors you`, `The council has voted. ${T_.name} will remember what you did. A purse of ${rank.gift} gold is on its way with this letter. ${T_.repName}.`); } }
  if (Object.keys(S.central.honored).length >= 3) S.flags.centralFriend = true;
  logEvent(`Filled a standing order for ${T_.name} (${f.gold} gold)`); emit('gold'); checkDeeds(); autosave(); return { gold: f.gold, rep: f.rep, rank, up: rank.id !== before };
}
export function centralLean(t) {   // where the town leans before you speak to it: the estate dispute you settled in v0.46.30
  const L = D.central.towns.find(x => x.id === t)?.lean; if (!L) return 'neutral'; if (S.flags.housesReconciled) return 'both'; if (S.flags.claim_goldleaf) return L === 'goldleaf' ? 'goldleaf' : 'neutral'; if (S.flags.claim_ivycourt) return L === 'ivycourt' ? 'ivycourt' : 'neutral'; return 'neutral';
}
export function centralChoose(t, side) {
  const c = (S.central ||= { rep: {}, cool: {}, ally: {}, honored: {} }), T_ = D.central.towns.find(x => x.id === t); if (!T_ || centralRep(t) < D.central.allyAt) return false;
  const prev = c.ally[t]; if (prev) delete S.flags[`townAlly_${t}_${prev}`]; c.ally[t] = side; S.flags[`townAlly_${t}_${side}`] = true; logEvent(`${T_.name} now stands ${side === 'neutral' ? 'neutral' : 'with ' + (D.central.sides[side] || side)}`); autosave(); return true;
}
// ---- v0.46.34.2 The Harvest of Kings (data/harvest.json): supply agreements with the eight Kingdom 8 estates
export const supplyEstate = id => D.harvest.estates.find(e => e.id === id || e.owner === id);
export const supplyOwnsEstate = () => Object.keys(S.land?.plots || {}).length > 0;
export const supplyBonus = e => (S.quests?.['last_harvest_' + e.id]?.done ? D.harvest.bonus.saved : 0) + (supplyOwnsEstate() ? D.harvest.bonus.estate : 0);
export const supplyRetainer = e => S.quests?.['last_harvest_' + e.id]?.done ? 0 : e.retainer;   // an estate whose harvest you saved asks nothing up front
export const supplyCount = () => Object.keys(S.supply?.agreements || {}).length;
export function supplyWhy(e) { if (S.supply?.agreements?.[e.id]) return 'Already agreed'; const r = supplyRetainer(e); return S.gold >= r ? '' : `Needs a ${r} gold retainer (you have ${S.gold})`; }
export function supplyAgree(id, buyer) {
  const e = supplyEstate(id), s = (S.supply ||= { agreements: {}, collected: {} }); if (!e || supplyWhy(e) || !D.harvest.buyers[buyer]) return null;
  const r = supplyRetainer(e); S.gold -= r; s.agreements[e.id] = { buyer, day: S.time.day }; s.collected[e.id] = S.time.day; S.flags['supply_' + e.id] = true; if (e.flag) S.flags[e.flag] = true;
  const n = supplyCount(); if (n === 1 && !S.flags.harvestCrateGiven) { S.flags.harvestCrateGiven = true; give('harvest_crate', 1); }
  if (n >= 1) S.flags.harvestFirst = true; if (n >= 4) S.flags.harvestHalf = true; if (n >= 8) S.flags.harvestAll = true;
  logEvent(`Signed a supply agreement with ${e.name} (${D.harvest.buyers[buyer]})`); harvestSync(); questWaitCheck(); emit('gold'); emit('quest'); autosave(); return { retainer: r, n };
}
export function harvestSync() {   // the six neutral towns lean less on Zelt: standing when the first crate arrives and when the road is complete
  S.central ||= { rep: {}, cool: {}, ally: {}, honored: {} };
  for (const [flag, mark, amt] of [['harvestShipped', 'harvestRepShip', 5], ['harvestAll', 'harvestRepAll', 8]]) if (S.flags[flag] && !S.flags[mark]) { S.flags[mark] = true; for (const t of D.central.towns) S.central.rep[t.id] = (S.central.rep[t.id] || 0) + amt; logEvent(`The harvest road raised your standing in the six towns (+${amt})`); }
}
export function supplyProfit(e) { const s = S.supply, a = s?.agreements?.[e.id]; if (!a) return 0; const days = Math.min(D.harvest.maxDays, S.time.day - (s.collected[e.id] ?? a.day)); return Math.round(days * e.daily * (1 + supplyBonus(e))); }
export function supplyCollect(id) { const e = supplyEstate(id), g = e ? supplyProfit(e) : 0; if (!g) return 0; S.gold += g; S.stats.earned += g; S.supply.collected[e.id] = S.time.day; emit('gold'); autosave(); return g; }
export const supplyReadiness = () => Math.round(supplyCount() * D.harvest.readinessEach * (1 + (supplyOwnsEstate() ? D.harvest.bonus.estate : 0)));   // read by the later war systems: army readiness and recovery
// ---------- v0.47.1 The Golden Martial Schools (data/schools.json) ----------
export const SCHOOLS = () => D.schools || { ranks: [], schools: [], tournament: {} };
export const schoolDef = id => SCHOOLS().schools.find(x => x.id === id);
const sch = () => (S.schools ||= { sessions: {}, last: {}, spar: {}, tournament: { entered: 0, wins: 0, champion: false, lastDay: -99 } });
export function schoolStanding(id) {
  const sd = schoolDef(id), n = sch().sessions[id] || 0; let ri = 0; sd.ranks.forEach((r, i) => { if (n >= r.sessions) ri = i; });
  const next = sd.ranks[ri + 1]; return { sessions: n, rank: ri, rankName: sd.ranks[ri].name, next: next ? next.name : '', toNext: next ? next.sessions - n : 0, master: ri === sd.ranks.length - 1 };
}
export function schoolSession(id) {   // once a day per school: pay the fee, gain skill XP, climb the ranks
  const sd = schoolDef(id), st = sch(); if (!sd) return { ok: false, msg: 'Nothing to train here.' };
  if (st.last[id] === S.time.day) return { ok: false, msg: 'You have trained here today. Come back tomorrow.' };
  if (S.gold < sd.fee) return { ok: false, msg: `Training costs ${sd.fee} gold.` };
  const before = schoolStanding(id).rank; S.gold -= sd.fee; emit('gold'); st.last[id] = S.time.day; st.sessions[id] = (st.sessions[id] || 0) + 1; addXp(sd.skill, sd.xp);
  const now = schoolStanding(id); let msg = `${sd.name}: a good session. ${sd.skill[0].toUpperCase() + sd.skill.slice(1)} XP gained.`;
  if (now.rank > before) { const r = sd.ranks[now.rank]; msg = `${sd.name}: you are now a ${r.name}.`; if (r.gear) { const g = giveGear(r.gear.id); if (g.ok && !g.dup) msg += ` Received the ${r.gear.name}.`; } logEvent(`Became a ${r.name} at the ${sd.name}`); if (now.master) { S.flags['goldenMaster_' + id] = true; msg += ` ${sd.instructorName} says a follower of this school will now walk with you.`; } }
  autosave(); return { ok: true, msg, rankUp: now.rank > before };
}
// a bout is a fair fight settled by training, gear and a daily roll (a roll that cannot be rigged: seeded by the day and the names)
const seeded = (a, b) => { let h = 2166136261; for (const c of a + '|' + b) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return ((h >>> 0) % 10000) / 10000; };
export const fighterPower = () => skillLevel('melee') * 2 + Math.round((equippedWeapon()?.damage || 4) / 2) + Object.values(sch().sessions).reduce((a, n) => a + Math.floor(n / 3), 0) + Math.floor(totalDefenseValue() / 6);
const totalDefenseValue = () => armorDefense();
function bout(you, foe, tag) { const p = 1 / (1 + Math.exp((foe - you) / 6)), roll = seeded(String(S.time.day) + tag, S.house?.name || 'house'); return { win: roll < p, p: Math.round(p * 100) }; }
export function schoolSpar(id) {
  const sd = schoolDef(id), st = sch(), who = sd.instructorName; if (st.spar[id] === S.time.day) return { ok: false, lines: [`${who}: Once a day. Rest, and come back tomorrow.`] };
  st.spar[id] = S.time.day; const stand = schoolStanding(id), foe = 12 + stand.rank * 6 + 4, r = bout(fighterPower(), foe, 'spar_' + id);
  if (r.win) { addXp(sd.skill, Math.round(sd.xp / 2)); S.flags['goldenSparWon_' + id] = true; autosave(); return { ok: true, win: true, lines: [`${who}: Ready? Begin.`, 'The bout is close for three exchanges, then your timing lands first.', `${who}: Well fought. (Win chance was ${r.p} percent. Bonus ${sd.skill} XP gained.)`] }; }
  autosave(); return { ok: true, win: false, lines: [`${who}: Ready? Begin.`, 'You hold on for a while, but the instructor reads you first.', `${who}: Not today. Train, and try me again tomorrow. (Win chance was ${r.p} percent.)`] };
}
export function tournamentEnter() {
  const T = SCHOOLS().tournament, t = sch().tournament; if (S.time.day - t.lastDay < T.everyDays) return { ok: false, lines: [`Marshal Tobin Reeve: The next bracket opens in ${T.everyDays - (S.time.day - t.lastDay)} days.`] };
  if (S.gold < T.fee) return { ok: false, lines: [`Marshal Tobin Reeve: Entry is ${T.fee} gold.`] };
  S.gold -= T.fee; emit('gold'); t.lastDay = S.time.day; t.entered++; const lines = ['Marshal Tobin Reeve: Eight names, three rounds. Good luck.']; let won = 0, power = fighterPower();
  for (let rd = 1; rd <= T.rounds; rd++) { const foe = 10 + rd * 8 + t.wins * 3, r = bout(power, foe, 'tourn' + t.entered + 'r' + rd); if (!r.win) { lines.push(`Round ${rd}: you are knocked out in a hard bout (${r.p} percent chance). Train more and enter again.`); break; } won++; lines.push(`Round ${rd}: a win (${r.p} percent chance).`); }
  if (won === T.rounds) { const first = !t.champion, purse = first ? T.purse : T.purseAgain; t.wins++; t.champion = true; S.flags.goldenChampion = true; S.gold += purse; emit('gold'); if (first) giveGear(SCHOOLS().tournamentGear.id); lines.push(`You win the Golden Tournament. Purse: ${purse} gold.${first ? ' The marshal pins the Golden Tournament Medal on you.' : ''}`); logEvent('Won the Golden Tournament'); }
  autosave(); return { ok: true, won: won === T.rounds, lines };
}
export function riftTrain(sg) {   // v0.46.32: the guild's facilities, once a day each (xp, or a full rest)
  const R = (S.rift ||= { trials: {}, duo: { wins: 0, losses: 0 }, trained: {} }); if (R.trained[sg.id] === S.time.day) return { ok: false };
  if (sg.fee && S.gold < sg.fee) return { ok: false, why: 'gold' };   // v0.46.36.6: the hotels and onsen charge a fee
  if (sg.fee) { S.gold -= sg.fee; emit('gold'); }
  R.trained[sg.id] = S.time.day; if (sg.train) addXp(sg.train.skill, sg.train.xp); if (sg.restore) { S.hp = S.maxHp; emit('hp'); } if (sg.cure && S.status?.poison > 0) curePoison(); autosave(); return { ok: true };
}
// v0.46.26 the lines of a prison cell scene: the cell's own lines, then one exchange for each reunited friend who is in your party (data: cell.reunion[npcId]); sets reunion_<id> so the same talk is not repeated later at home
export function cellLines(c) {
  const out = [...(c.freeLines || [])]; for (const [id, lines] of Object.entries(c.reunion || {})) if (partyIds().includes(id)) { out.push(...lines); if (c.reunionFlag) S.flags[c.reunionFlag + id] = true; }
  if (c.reunionEnd && Object.keys(c.reunion || {}).some(id => partyIds().includes(id))) out.push(...c.reunionEnd);
  return out;
}
export const isSwordWeapon = w => /sword/i.test(`${w?.family || ''} ${w?.id || ''} ${w?.type || ''}`);
export const isUnarmedWeapon = w => !!w && (w.id === 'fists' || !!w.fists || /gauntlet|glove/i.test(`${w.family || ''} ${w.id || ''}`));
export function perkDamage(w = equippedWeapon()) {   // the flat damage a party perk adds to your swing
  if (!S?.followers?.party?.length) return 0; let d = 0;
  if (!w?.ranged) d += partyPerk('meleeDmg'); else d += partyPerk('rangedDmg');
  if (isSwordWeapon(w)) d += partyPerk('swordDmg');
  if (isUnarmedWeapon(w)) d += partyPerk('unarmedDmg');
  if (darkness() > 0.6) d += partyPerk('nightDmg');
  return d;
}
export const perkLines = id => { const f = followerDef(id); return f?.perkText ? [f.perkText] : []; };

// ---------- v0.46.36.11 A Seat at the Table (data/kiriya.json) ----------
export const KR = () => D.kiriya || { offer: { perDay: 3100, negotiatedPerDay: 3500, commitments: [], conditions: [], leverage: [], leverageNeeded: 2 }, panel: {}, ambition: {}, ledger: {} };
const kir = () => (S.kiriya ||= JSON.parse(JSON.stringify(defaults().kiriya)));
// what he is offering right now: 3,100 a day, or 3,500 once a negotiation has worked (the second replaces the first)
export const kiriyaStanding = () => { const K = kir(); return K.deal.signed ? K.deal.perDay : (K.offer.negotiated ? KR().offer.negotiatedPerDay : KR().offer.perDay); };
export const kiriyaLeverage = () => KR().offer.leverage.filter(f => S.flags[f]).length;
export const kiriyaAmbition = () => S.flags.pathRuleMarkmel ? 'markmel' : S.flags.pathSilverTiger ? 'silver_tiger' : S.flags.pathGoldenLion ? 'golden_lion' : 'knight';   // only the Knight path exists yet; the others are hooks for the sovereignty releases
export function kiriyaNote(x) {   // what you told whom is remembered: { who, how, text } or { counter: true }
  const K = kir(), day = S.time.day;
  if (x.counter) K.mari.counter = K.mari.counter || 'open';
  if (x.who) { K.said[x.who] = x.how || 'told'; if (x.amount) K.said[x.who + 'Amount'] = x.amount === 'standing' ? kiriyaStanding() : x.amount; }
  if (x.text) K.notes.push({ day, text: fillName(x.text) }); if (K.notes.length > 60) K.notes.shift();
}
export function kiriyaOffered() { const K = kir(); if (!K.offerMade) { K.offerMade = true; S.flags.kirOffered = true; K.notes.push({ day: S.time.day, text: 'Kiriya Kuromatsu put the Black Pine Agreement in front of you.' }); } }
// The five answers. Every one returns { ok, msg }. Nothing here is ever called by a conversation with Mari, Tem or Ray.
export function kiriyaRespond(action, arg) { const r = kiriyaRespondInner(action, arg); questWaitCheck(); emit('quest'); return r; }
function kiriyaRespondInner(action, arg) {
  const K = kir(), O = KR().offer, day = S.time.day; kiriyaOffered();
  if (K.offer.closed === 'refused') return { ok: false, msg: 'You refused this offer. Kiriya does not repeat himself.' };
  if (action === 'accept') {
    if (K.deal.signed) return { ok: false, msg: 'The agreement is already signed.' };
    const perDay = kiriyaStanding(); K.deal = { signed: true, perDay, day, paidThrough: day, paidTotal: 0, conditions: [...(K.deal.conditions || K.offer.conditions || [])], commitments: O.commitments.map(c => c.id), cover: K.stance === 'undercover' };
    K.offer.closed = 'accepted'; K.pledge = { day, perDay, commitments: K.deal.commitments.slice(), by: S.hero, cover: K.deal.cover };
    K.ledger = { pages: KR().ledger.pages || 0, removed: [...(KR().ledger.removed || [])], recovered: [] };   // prepared for the coronation; nothing reads it yet
    K.notes.push({ day, text: `You signed the Black Pine Agreement at ${perDay.toLocaleString('en-US')} G a day and pledged to support Mari's removal, his council seat and his businesses.` });
    S.flags.kirAccepted = S.flags.kirClosed = S.flags.kirResponded = true; logEvent(`Signed the Black Pine Agreement: ${perDay} gold a day`); emit('gold'); autosave();
    return { ok: true, msg: `Signed. ${perDay.toLocaleString('en-US')} G a day begins tomorrow at dawn.` };
  }
  if (action === 'negotiate') {
    if (K.offer.negotiated) return { ok: false, msg: 'He has already gone as high as he will. 3,500 G a day is the figure.' };
    const picks = (Array.isArray(arg) ? arg : []).filter(id => O.conditions.some(c => c.id === id)).slice(0, O.conditionsPick);
    if (kiriyaLeverage() < O.leverageNeeded) { K.notes.push({ day, text: 'You pressed Kiriya for better terms and had nothing to press with. 3,100 G a day still stands.' }); S.flags.kirResponded = true; autosave(); return { ok: false, msg: KR().panel.needLeverage }; }
    if (K.deal.signed) { settlePay(); K.deal.perDay = O.negotiatedPerDay; K.deal.conditions = picks; }   // signed already: the new figure replaces the old from tomorrow
    K.offer.negotiated = true; K.offer.conditions = picks; K.stance = K.stance || 'negotiating'; S.flags.kirNegotiated = S.flags.kirResponded = true;
    K.notes.push({ day, text: `You negotiated: 3,500 G a day${picks.length ? ' with the conditions: ' + picks.map(id => O.conditions.find(c => c.id === id).text).join(' ') : ''} The three political commitments stand.` }); logEvent('Negotiated the Black Pine Agreement to 3,500 gold a day'); autosave();
    return { ok: true, msg: `He sighs, and agrees. 3,500 G a day replaces 3,100.${picks.length ? ' Your conditions are written in.' : ''}` };
  }
  if (K.deal.signed && action !== 'negotiate') return { ok: false, msg: 'You have already signed. The only thing left to change is the figure.' };
  if (action === 'decline') { K.stance = 'declined'; S.flags.kirResponded = true; K.notes.push({ day, text: 'You said not yet. The offer of 3,100 G a day stands.' }); autosave(); return { ok: true, msg: 'Take your time. The offer will be here.' }; }
  if (action === 'investigate') { K.stance = 'investigating'; S.flags.kirResponded = S.flags.kirInvestigating = true; K.notes.push({ day, text: 'You said you would look into it first. The offer stands.' }); autosave(); return { ok: true, msg: 'Ask your questions. You will find my offer more reliable than most people\'s answers.' }; }
  if (action === 'undercover') { K.stance = 'undercover'; K.cover = arg === 'mantis' ? 'mantis' : 'ray'; S.flags.kirResponded = S.flags.kirUndercover = true; K.notes.push({ day, text: `You told ${K.cover === 'mantis' ? 'the Shadow Mantis' : 'Ray Mercer'} you would listen to him. Signing or taking his money still creates evidence he can use.` }); autosave(); return { ok: true, msg: 'He pours you tea and talks about the future.' }; }
  if (action === 'refuse') { K.offer.closed = 'refused'; K.stance = 'refused'; S.flags.kirRefused = S.flags.kirClosed = S.flags.kirResponded = true; K.notes.push({ day, text: 'You refused Kiriya Kuromatsu. The crown paths stay open.' }); logEvent('Refused the Black Pine Agreement'); autosave(); return { ok: true, msg: 'A pity. I will remember that you were civil.' }; }
  return { ok: false, msg: 'Nothing happens.' };
}
function settlePay() { const K = kir(); const days = S.time.day - K.deal.paidThrough; if (days > 0) { const g = days * K.deal.perDay; S.gold += g; K.deal.paidTotal += g; K.deal.paidThrough = S.time.day; emit('gold'); } }
// Every dawn: pay for each day since the last payment, once, at the figure in force that day.
export function kiriyaDawn() {
  const K = S.kiriya; if (!K?.deal?.signed) return;
  const days = S.time.day - K.deal.paidThrough; if (days <= 0) return;
  const g = days * K.deal.perDay; S.gold += g; K.deal.paidTotal += g; K.deal.paidThrough = S.time.day; S.stats.earned += g; logEvent(`Black Pine dividend: ${g.toLocaleString('en-US')} gold`); emit('gold');
}
