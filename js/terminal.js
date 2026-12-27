// Terminal: a small, deterministic command line. Nothing here evaluates text as code.
// Every input is matched against a fixed allowlist of commands, then checked by the
// same game rules everything else uses. No network and no AI.
import * as G from './state.js';

const MAX_LEN = 60;
const SAFE = /^[a-z0-9._ -]+$/;
const out = (...lines) => ({ lines });

const COMMANDS = {
  help: () => out('Commands:', '  help          this list', '  status        who and what you are', '  spells        your terminal entries',
    '  learn <id>    learn an entry you have been given', '  use <id>      choose the spell your magic key casts', '  cast <id>     cast a learned spell', '  mail          your incoming correspondence', '  read <n>      read a message', '  bank          the Banking Network', '  wire <amount> send a payment', '  clear         clear the screen'),
  status: () => {
    const S = G.S, p = S.profile;
    return out(`House ${S.house}, ${S.hero}`, `Origin: ${p.originCity || 'unrecorded'}`, `Path: ${p.path ? G.pathInfo(p.path).name : 'undecided'}`,
      `Mana: ${Math.floor(S.mana)} / ${G.D.magic.mana.max}`, `Active spell: ${G.spell(S.magic.active)?.name || 'first learned'}`, 'JumpDrive: ONLINE', 'Internet connection: UNAVAILABLE');
  },
  spells: () => {
    const S = G.S; if (!S.magic.entries.length) return out('No entries yet.');
    return out(...S.magic.entries.map(id => `${id}  ${S.magic.known.includes(id) ? '[learned]' : '[not learned]'}  ${G.spell(id)?.name || ''}`));
  },
  learn: args => {
    const id = args[0]; if (!id) return out('Usage: learn <id>');
    if (!G.spell(id)) return out(`Unknown entry: ${id}`);
    const r = G.learnSpell(id);
    if (r === 'no-entry') return out(`You do not hold an entry for ${id}.`);
    if (r === 'known') return out(`Already learned: ${G.spell(id).name}.`);
    return out(`Spell learned: ${G.spell(id).name}.`);
  },
  use: args => {
    const id = args[0]; if (!id) return out('Usage: use <id>');
    const sp = G.spell(id); if (!sp) return out(`Unknown entry: ${id}`);
    if (!G.S.magic.known.includes(id)) return out(`You have not learned ${sp.name}.`);
    G.S.magic.active = id; G.autosave(); return out(`Your magic key now casts ${sp.name}.`);
  },
  mail: () => {
    const L = G.mailList(); if (!L.length) return out('CODEMARK Terminal', 'Incoming correspondence', '', 'No messages.');
    return out('CODEMARK Terminal', 'Incoming correspondence', '', ...L.map((m, i) => `${i + 1}. ${m.read ? '     ' : '[NEW]'} From: ${m.from}  Subject: ${m.subject}`), '', 'Type: read <number>');
  },
  read: args => {
    const n = Number(args[0]); if (!n) return out('Usage: read <number>   (type mail for the list)');
    const m = G.readMail(n); if (!m) return out(`No message ${n}.`);
    return out('CODEMARK Terminal', `${m.from} · ${m.place}`, '', `Subject: ${m.subject}`, '', ...m.body.flatMap(p => [p, '']));
  },
  bank: () => {
    const R = G.S.runeGuild, st = G.runeStatus(), c = G.RGB().cost;
    const base = ['Banking Network', '', `Available balance   ${G.S.gold.toLocaleString('en-US')} G`];
    if (st === 'none') return out(...base, '', 'No payments are waiting for you.');
    if (st === 'offered') return out(...base, `Required investment  ${c.toLocaleString('en-US')} G`, 'Recipient            Benji Timberwell, Mori Construction', 'Project              Rune Guild Expansion', '', `Type: wire ${c}     to send it from here`, 'Type: later         to decide later', 'Or pay Benji in person at the Rune Guild.');
    if (st === 'building') return out(...base, '', `Rune Guild Expansion: paid (${R.via === 'wire' ? 'by wire' : 'in person'}). Construction finishes in about ${G.runeHoursLeft()} hours.`);
    return out(...base, '', 'Rune Guild Expansion: paid and complete.');
  },
  wire: args => {
    const n = Number(args[0]); const st = G.runeStatus(); if (st === 'none') return out('There is nothing to wire money to yet.');
    if (st !== 'offered') return out('That project is already paid for. You will not be charged twice.');
    if (n !== G.RGB().cost) return out(`The Rune Guild Expansion needs exactly ${G.RGB().cost} G. Type: wire ${G.RGB().cost}`);
    const r = G.runeInvest('wire'); if (!r.ok) return out(r.msg);
    return out('Banking Network', '', `Wired ${G.RGB().cost} G to Benji Timberwell, Mori Construction.`, 'Project: Rune Guild Expansion', 'Construction begins now and takes one day. I will message you when it is done.');
  },
  later: () => G.runeStatus() === 'offered' ? out('Postponed. The Rune Guild stays open as it is. Type bank when you are ready.') : out('Nothing is waiting for a decision.'),
  cast: (args, ctx) => {
    const id = args[0]; if (!id) return out('Usage: cast <id>');
    const sp = G.spell(id); if (!sp) return out(`Unknown entry: ${id}`);
    if (!G.S.magic.known.includes(id)) return out(`You have not learned ${sp.name}.`);
    if (!ctx?.cast) return out('Casting needs the world open.');
    return out(...ctx.cast(id));
  },
};

// Returns { lines: [...], clear?: true }. Always safe to call with any string.
export function runCommand(raw, ctx = {}) {
  const text = String(raw ?? '').trim().toLowerCase();
  if (!text) return out();
  if (text.length > MAX_LEN) return out('That is too long for the terminal.');
  if (!SAFE.test(text)) return out('Unrecognized characters.');
  const [name, ...args] = text.split(/\s+/);
  if (name === 'clear') return { lines: [], clear: true };
  if (!Object.prototype.hasOwnProperty.call(COMMANDS, name)) return out(`Unknown command: ${name}. Type help.`);
  return COMMANDS[name](args, ctx);
}

// The shared cast rules: learned, enough mana, off cooldown. Returns { ok, lines, spell }.
export function tryCast(id, now = Date.now()) {
  const S = G.S, sp = G.spell(id);
  if (!sp) return { ok: false, lines: [`Unknown entry: ${id}`] };
  if (!S.flags.jumpDrive) return { ok: false, lines: ['Your phone has no power yet. You can collect spells, but you need Georgy\'s JumpDrive to cast them.'] };
  if (!S.magic.known.includes(id)) return { ok: false, lines: [`You have not learned ${sp.name}.`] };
  const wait = (S.magic.cooldownUntil[id] || 0) - now;
  if (wait > 0) return { ok: false, lines: [`${sp.name} is cooling down (${Math.ceil(wait / 1000)}s).`] };
  const cost = G.manaCost(sp); if (S.mana < cost) return { ok: false, lines: [`Not enough mana (${Math.floor(S.mana)} of ${cost}).`] };
  S.mana -= cost; S.magic.cooldownUntil[id] = now + sp.cooldown * 1000;
  return { ok: true, spell: sp, lines: [`EXECUTION SUCCESS: ${sp.name}`] };
}
