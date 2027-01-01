import { drakeAttack } from './difficulty.js';
// v0.14.1 Boss rules (pure, no Phaser, so they can be tested in Node). The world scene (js/dungeon.js) draws what these say.
// A boss is data in data/bosses.json. Ordinary melee barely hurts it; each boss has a weak point you have to open first.
//   duel   (Salt-Knight): guards against blows, then drops his guard after a dash or a wave. Strike while he is open.
//   eye    (Rock-Giant):  melee bounces off the legs; a ranged or magic hit on the crystal eye drops it to a knee for a short window.
//   drake  (Urulok, v0.36.9): scales deflect everything and he regenerates; only a precise ranged or magic hit in the short rear-back window stuns him, and a stun is the only thing that stops the regen.
//   breath (Ash-Golem):   body hits do almost nothing; shoot or throw into its open jaws while it inhales to stun it and show the core.
const num = v => v.replace(/^v/, '').split('.').map(Number);
export function verGE(a, b) {                      // is version a at least version b? ('v0.14.2' vs 'v0.14.1')
  const x = num(a), y = num(b);
  for (let i = 0; i < Math.max(x.length, y.length); i++) { const p = x[i] || 0, q = y[i] || 0; if (p !== q) return p > q; }
  return true;
}
export const live = (def, version) => !def.since || verGE(version, def.since);

export function newBoss(def, now = 0) {
  return { hp: def.hp, phase: 'chase', phaseAt: now, openUntil: 0, kneelUntil: 0, eyeReadyAt: 0, stunUntil: 0, nextWave: now + 2500, nextDash: now + 4000, nextSlam: now + 5000, hitAt: 0, dashDir: [0, 0], did: {}, enraged: false };
}
// Opt-in steering profiles. Advance at medium range rather than orbiting forever.
const BOSS_STEERING=Object.freeze({salt_knight:.24,tikbalang:.78,rock_giant:.08,geode_colossus:.28,kapre:.17,ash_golem:.34,bakunawa:.55,jon_saphir:.48});
export function bossSteering(def,st,ctx,now,stop){
 const {dist,ux,uy}=ctx;
 if(!ctx.intelligent||def.drake||dist<=stop||dist>=180)return [ux,uy];
 const flank=BOSS_STEERING[def.id]??.32,side=(Math.floor(now/2400)%2===0?1:-1);
 const forward=Math.sqrt(1-flank*flank);
 return [ux*forward-uy*side*flank,uy*forward+ux*side*flank];
}
export function breathSector(x,y,ux,uy,range){
 const angle=Math.atan2(uy,ux),half=Math.acos(.55);
 return [{x,y},...Array.from({length:25},(_,i)=>{const a=angle-half+i*2*half/24;return {x:x+Math.cos(a)*range,y:y+Math.sin(a)*range};})];
}
const setPhase = (st, p, now) => { st.phase = p; st.phaseAt = now; st.did = {}; };

// Damage the boss takes. src is 'melee', 'ranged', 'magic' or 'other'. Returns { dmg, events: [...] }.
export function bossHurt(def, st, dmg, src, now, elements = []) {
  const events = []; let m;
  const ranged = src === 'ranged' || src === 'magic';
  if (def.mechanic === 'duel') {
    const dd = def.duel || {}, flat = (dd.defense || 0) + (now < (st.buffUntil || 0) ? dd.buffDef || 0 : 0) + (st.support || 0);   // v0.46.32 Rift Trials: flat defense from a buff or a partner
    if (flat) dmg = Math.max(Math.ceil(dmg * 0.4), dmg - flat);   // a defense buff never soaks more than 60 percent of a blow
    m = now < st.openUntil ? 1 : src === 'melee' ? def.meleeMult : 0.8;
    if (now < (st.barrierUntil || 0)) m *= dd.barrierMult ?? 0.2;        // Shio's protective barrier
    if (now < (st.evadeUntil || 0)) m *= dd.evadeMult ?? 0.15;           // Sakura's evasive movement
  } else if (def.mechanic === 'eye') {
    const e = def.eye;
    if (now < st.kneelUntil) m = e.exposedMult;
    else {
      m = src === 'melee' ? def.meleeMult : 1;
      if (ranged && now >= st.eyeReadyAt) {                        // the eye was hit: it drops to one knee
        st.kneelUntil = now + e.kneelMs; st.eyeReadyAt = st.kneelUntil + e.eyeCdMs; setPhase(st, 'knee', now); events.push({ t: 'kneel', ms: e.kneelMs });
      }
    }
  } else if (def.mechanic === 'breath') {
    const b = def.breath;
    if (now < st.stunUntil) m = b.exposedMult;
    else if (st.phase === 'inhale' && ranged) { st.stunUntil = now + b.stunMs; setPhase(st, 'stunned', now); events.push({ t: 'stunned', ms: b.stunMs }); m = 1; }
    else m = b.bodyMult;
  } else if (def.mechanic === 'drake') {
    const k = def.drake;
    if (k.fireAbsorb && elements?.includes('fire')) {
      const share=1/new Set(elements).size;
      const heal=Math.max(1,Math.round(dmg*share*k.fireAbsorb));
      if(share===1) return {dmg:0,heal,events:[{t:'fireAbsorb'}]};
      dmg*=1-share; events.push({t:'fireAbsorb',heal});
    }
    if (now < st.stunUntil) m = k.exposedMult;
    else if (st.phase === 'rear' && ranged) { st.stunUntil = now + k.stunMs; setPhase(st, 'stunned', now); events.push({ t: 'stunned', ms: k.stunMs }); m = 1; }
    else { m = st.phase === 'rear' ? (k.rearBodyMult ?? k.bodyMult ?? 0) : (k.bodyMult ?? 0); if (ranged && st.phase !== 'rear' && k.ricochetDmg > 0 && now >= (st.ricoAt || 0)) { st.ricoAt = now + k.ricochetCdMs; events.push({ t: 'ricochet', dmg: k.ricochetDmg }); } }
  } else m = 1;
  return { dmg: m === 0 ? 0 : Math.max(1, Math.round(dmg * m)), heal:events.find(e=>e.t==='fireAbsorb')?.heal||0, events };
}

// One step of the boss's brain. ctx = { dist, ux, uy } (distance to you and the unit vector toward you). Returns { vx, vy, mult, acts: [...] }.
export function bossStep(def, st, ctx, now) {
  const out = { vx: 0, vy: 0, mult: 1, acts: [] };
  const { dist, ux, uy } = ctx, hpFrac = st.hp / def.hp;
  if (!st.enraged && hpFrac < 0.4) { st.enraged = true; if (def.duel && def.duel.healPct) st.hp = Math.min(def.hp, st.hp + def.hp * def.duel.healPct); out.acts.push({ t: 'enrage' }); }
  const rage = st.enraged ? 1.25 : 1;
  const chase = (stop = 40) => { if (dist > stop) { [out.vx,out.vy]=bossSteering(def,st,ctx,now,stop); out.mult = rage; } };
  const bite = (range, dmg) => { if (dist < range && now - st.hitAt >= def.hitMs / rage) { st.hitAt = now; out.acts.push({ t: 'melee', dmg }); } };
  const el = now - st.phaseAt;

  if (def.mechanic === 'duel') {
    const d = def.duel;
    if (st.phase === 'chase') {
      chase(42); bite(48, def.damage);
      if (d.heavyEvery && dist < (d.heavyRange || 100) && now >= (st.nextHeavy || (st.nextHeavy = now + d.heavyEvery))) { st.nextHeavy = now + d.heavyEvery / rage; out.acts.push({ t: 'heavy', min: d.heavyMin, max: d.heavyMax, radius: d.heavyRadius || 85, ms: d.heavyWindup || 700, knock: d.heavyKnock || 100 }); }   // v0.46.32 Dina's Heavy Punch
      if (d.barrierEvery && now >= (st.nextBarrier || (st.nextBarrier = now + d.barrierEvery))) { st.nextBarrier = now + d.barrierEvery; st.barrierUntil = now + d.barrierMs; out.acts.push({ t: 'barrier', ms: d.barrierMs }); }
      if (d.evadeEvery && dist < 220 && now >= (st.nextEvade || (st.nextEvade = now + d.evadeEvery))) { st.nextEvade = now + d.evadeEvery / rage; st.evadeUntil = now + d.evadeMs; out.acts.push({ t: 'evade', ms: d.evadeMs, ux, uy }); }
      if (d.buffEvery && now >= (st.nextBuff || (st.nextBuff = now + d.buffEvery))) { st.nextBuff = now + d.buffEvery; st.buffUntil = now + d.buffMs; out.acts.push({ t: 'buff', ms: d.buffMs, def: d.buffDef }); }
      if (d.chargeEvery && dist < (d.chargeRange || 380) && now >= (st.nextCharge || (st.nextCharge = now + d.chargeEvery))) { st.nextCharge = now + d.chargeEvery / rage; out.acts.push({ t: 'charge', dmg: d.chargeDmg, radius: d.chargeRadius || 90, ms: d.chargeMs || 900 }); }
      if (d.pulseEvery && now >= (st.nextPulse || (st.nextPulse = now + d.pulseEvery))) { st.nextPulse = now + d.pulseEvery; out.acts.push({ t: 'pulse', amount: d.pulseAmount || 16 }); }
      if (d.keepAway && dist < d.keepAway) { out.vx = -ux; out.vy = -uy; out.mult = 0.9; }   // v0.42.4: a caster backs away from you
      if (d.arrowEvery && dist > 70 && dist < (d.arrowRange || 330) && now >= (st.nextArrow || (st.nextArrow = now + d.arrowEvery))) { st.nextArrow = now + d.arrowEvery / rage; out.acts.push({ t: 'arrow', min: d.arrowMin, max: d.arrowMax, steal: d.arrowSteal || 0, color: d.arrowColor, ux, uy }); }
      if (d.shockEvery && dist < d.shockRadius + 20 && now >= (st.nextShock || (st.nextShock = now + d.shockEvery))) { st.nextShock = now + d.shockEvery / rage; out.acts.push({ t: 'shock', dmg: d.shockDmg, radius: d.shockRadius, ms: d.shockWindup }); }
      const preferWave=ctx.intelligent&&def.id==='salt_knight'&&dist>145&&dist<d.waveRange&&now>=st.nextWave&&!st.tacticalWave;
      if (dist < d.dashRange && dist > 70 && now >= st.nextDash && !preferWave) { st.tacticalWave=false; st.dashDir = [ux, uy]; st.nextDash = now + d.dashEvery / rage; st.comboLeft = d.comboN || 1; setPhase(st, 'windup', now); out.acts.push({ t: 'windup', ms: d.dashWindup }); }
      else if (d.masonEvery && dist < d.waveRange && now >= (st.nextMason || (st.nextMason = now + d.masonEvery))) {   // Mason's Big Idea: usually nothing, every fourth is accidentally brilliant
        st.nextMason = now + d.masonEvery; st.masonN = (st.masonN || 0) + 1; const useful = st.masonN % 4 === 0;
        out.acts.push({ t: useful ? 'masonHit' : 'mason' }); if (useful) { st.openUntil = now + d.masonOpenMs; setPhase(st, 'open', now); }
      }
      else if (d.solarEvery && dist > 100 && dist < d.solarRange && now >= (st.nextSolar || (st.nextSolar = now + d.solarEvery))) { st.nextSolar = now + d.solarEvery / rage; out.acts.push({ t: 'solar', dmg: d.solarDmg, ux, uy, range: d.solarRange }); }
      else if ((st.enraged || d.stormAlways) && d.stormEvery && dist > 90 && dist < d.waveRange && now >= (st.nextStorm || 0)) { st.nextStorm = now + d.stormEvery; out.acts.push({ t: 'storm', dmg: d.stormDmg, ux, uy }); }
      else if (dist > 110 && dist < d.waveRange && now >= st.nextWave) { if(preferWave)st.tacticalWave=true; st.nextWave = now + d.waveEvery / rage; out.acts.push({ t: 'wave', dmg: d.waveMin ? d.waveMin + Math.floor(Math.random() * (d.waveMax - d.waveMin + 1)) : d.waveDmg, range: d.waveRange, stun: d.waveStun, color: d.waveColor, ux, uy }); }
    } else if (st.phase === 'windup') {
      if (el >= d.dashWindup) setPhase(st, 'dash', now);
    } else if (st.phase === 'dash') {
      out.vx = st.dashDir[0]; out.vy = st.dashDir[1]; out.mult = d.dashMult * rage;
      if (dist < 40 && !st.did.hit) { st.did.hit = 1; out.acts.push({ t: 'melee', dmg: d.dashDmg }); }
      if (el >= 450) { if (--st.comboLeft > 0 && dist < (d.dashRange || 260)) { st.dashDir = [ux, uy]; setPhase(st, 'windup', now); out.acts.push({ t: 'windup', ms: d.dashWindup }); } else { st.openUntil = now + d.openMs; setPhase(st, 'open', now); out.acts.push({ t: 'open', ms: d.openMs }); } }
    } else if (st.phase === 'open') {
      if (now >= st.openUntil) setPhase(st, 'chase', now);
    }
  } else if (def.mechanic === 'eye') {
    const e = def.eye;
    if (st.phase === 'chase') {
      chase(58); bite(62, def.damage);
      if (now >= st.nextSlam && dist < e.slamRadius * 1.5) { setPhase(st, 'slamWarn', now); out.acts.push({ t: 'warn', kind: 'slam', ms: e.slamWarn, radius: e.slamRadius }); }
    } else if (st.phase === 'slamWarn') {
      if (el >= e.slamWarn) { out.acts.push({ t: 'slam', radius: e.slamRadius, dmg: e.slamDmg, knock: e.slamKnock }); st.nextSlam = now + e.slamEvery / rage; setPhase(st, 'chase', now); }
    } else if (st.phase === 'knee') {
      if (now >= st.kneelUntil) { st.nextSlam = now + 1500; setPhase(st, 'chase', now); out.acts.push({ t: 'rise' }); }
    }
  } else if (def.mechanic === 'drake') {
    const k = def.drake;
    if (k.rearIntervalMs) {
      st.nextRear ??= st.phaseAt + k.rearIntervalMs;
      if (st.phase === 'chase' && now >= st.nextRear) {
        setPhase(st, 'rear', now); out.acts.push({t:'rear',ms:k.rearMs}); return out;
      }
    }
    if (st.phase === 'chase') {
      chase(70); bite(64, def.damage);
      st.nextClose ??= now + 2500;   // v0.36.17: stand at his feet and he swipes (claw) or sweeps (tail); both are telegraphed
      if (k.close && !st.closeUsed && dist < k.close.range && now >= st.nextClose && (!k.rearIntervalMs || now + Math.max(k.castMs.claw,k.castMs.tail) < st.nextRear)) {   // at most one close attack between main attacks, so the rear window always comes round
        st.closeUsed = true;
        const a = (st.closeN = (st.closeN || 0) + 1) % 2 ? 'claw' : 'tail'; st.castMs = k.castMs[a]; st.cur = a; st.nextClose = now + k.close.every / rage; setPhase(st, 'cast', now);
        out.acts.push({ t: a, ux, uy, ms: st.castMs, ...(k[a] || {}) });
      } else if (el >= k.prowlMs / rage) {
        st.closeUsed = false; st.n = (st.n || 0) + 1;
        if (!k.rearIntervalMs && st.n % (k.rearEvery + 1) === 0) { setPhase(st, 'rear', now); out.acts.push({ t: 'rear', ms: k.rearMs }); }
        else {
          const a = drakeAttack(k,st,ctx,now);
          if (k.rearIntervalMs && now + k.castMs[a] >= st.nextRear) { setPhase(st, 'chase', now); return out; }
          st.k = (st.k || 0) + 1; st.lastTactical=a; st.castMs = k.castMs[a]; st.cur = a; setPhase(st, 'cast', now);
          out.acts.push({ t: a, ux, uy, ms: st.castMs, ...(k[a] || {}) });
        }
      }
    } else if (st.phase === 'cast') {
      if (el >= st.castMs) setPhase(st, 'chase', now);
    } else if (st.phase === 'rear') {
      if (el >= k.rearMs) { if(k.rearIntervalMs) st.nextRear=now+k.rearIntervalMs+1300+(k.recoverMs??1400); setPhase(st, 'exhale', now); out.acts.push({ t: 'breath', range: k.breath.range, dmg: k.breath.dmg, ux, uy }); }   // nobody hit the patch: he breathes instead
    } else if (st.phase === 'exhale') {
      if (el >= 1300) setPhase(st, 'recover', now);
    } else if (st.phase === 'stunned') {
      if (now >= st.stunUntil) { if(k.rearIntervalMs) st.nextRear=st.stunUntil+k.rearIntervalMs; setPhase(st, 'recover', now); out.acts.push({ t: 'recover' }); }
    } else if (st.phase === 'recover') {
      if (el >= (k.recoverMs ?? 1400)) setPhase(st, 'chase', now);
    }
  } else if (def.mechanic === 'breath') {
    const b = def.breath;
    if (st.phase === 'chase') {
      chase(46); bite(52, def.damage);
      if (el >= b.prowlMs / rage) { st.breathAim=ctx.intelligent?(dist>0?[ux,uy]:[1,0]):null;if(st.breathAim){out.vx=0;out.vy=0;} setPhase(st, 'inhale', now); out.acts.push({ t: 'inhale', ms: b.inhaleMs }); }
    } else if (st.phase === 'inhale') {
      if (el >= b.inhaleMs) { setPhase(st, 'exhale', now); out.acts.push({ t: 'breath', range: b.coneRange, dmg: b.coneDmg, ux: ctx.intelligent&&st.breathAim?st.breathAim[0]:ux, uy: ctx.intelligent&&st.breathAim?st.breathAim[1]:uy, locked:!!(ctx.intelligent&&st.breathAim) }); }
    } else if (st.phase === 'stunned') {
      if (now >= st.stunUntil) { setPhase(st, 'recover', now); out.acts.push({ t: 'recover' }); }
    } else if (st.phase === 'exhale') {
      if (el >= b.exhaleMs) setPhase(st, 'recover', now);
    } else if (st.phase === 'recover') {
      if (el >= b.recoverMs) setPhase(st, 'chase', now);
    }
  }
  return out;
}
export const exposed = (def, st, now) => def.mechanic === 'duel' ? now < st.openUntil : def.mechanic === 'eye' ? now < st.kneelUntil : now < st.stunUntil;

export const drakePhaseLabel = (def,st,now) => now < st.stunUntil ? 'STUNNED · '+Math.ceil((st.stunUntil-now)/1000)+'s · attack!' : st.phase==='rear' ? 'HEART EXPOSED · '+Math.max(0,Math.ceil((st.phaseAt+def.drake.rearMs-now)/1000))+'s · ranged / magic' : 'SCALES · '+Math.round((def.drake.bodyMult||0)*100)+'% damage';
export const drakePriority = m => m?.cfg?.dboss?.mechanic==='drake' && m.hp>0 && m.bst?.phase==='rear' ? -1 : 0;
export const weaponElements = w => w?.element ? [w.element] : w?.blend?.length ? w.blend : w?.family==='fire_pot'||w?.id==='fire_pot' ? ['fire'] : [];
