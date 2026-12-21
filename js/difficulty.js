// Real Battles II: pure, deterministic rules. No external AI or per-frame allocations for disabled intelligence.
export const DIFFICULTIES=Object.freeze({normal:1,hard:2,extreme:4});
export const normalizeDifficulty=v=>Object.hasOwn(DIFFICULTIES,v)?v:'normal';
export const damageMultiplier=(mode,cause)=>cause==='trap'||cause==='lava'?1:DIFFICULTIES[normalizeDifficulty(mode)];
export const combatLocked=({boss=false,duel=false,now=0,lastCombat=-Infinity}={})=>!!(boss||duel||now-lastCombat<6000);
export function pursuit(ux,uy,d,side,hpFrac,ranged=false){
  if(d<=18)return [ux,uy];
  if(ranged){if(d<65)return [-ux,-uy];if(d<140)return [-uy*side,ux*side];return [ux,uy];}
  if(hpFrac<.22&&d<70)return [-ux*.65-uy*side*.35,-uy*.65+ux*side*.35];
  if(d>35&&d<150)return [ux*.85-uy*side*.5,uy*.85+ux*side*.5];
  return [ux,uy];
}
export function drakeAttack(k,st,ctx,now){
 const normal=k.attacks[(st.k||0)%k.attacks.length];
 if(!ctx.intelligent)return normal;
 const favored=ctx.dist>150?['dive','napalm','gust']:ctx.dist<90?['gust','napalm','dive']:['napalm','gust','dive'];
 if((st.k||0)%3===2)return normal; // retain original attack rotation
 return favored.find(a=>a!==st.lastTactical&&k.attacks.includes(a)&&(!k.rearIntervalMs||now+k.castMs[a]<st.nextRear))||normal;
}

// Real Battles III: species-specific movement, only invoked when AddOn 04 is enabled.
// These affect steering only, never damage, HP, XP, loot, attack telegraphs or timers.
export const TACTICAL_PROFILES = Object.freeze({
  aggressive: 'Aggressive: closes quickly and presses the fight.',
  defensive: 'Defensive: circles patiently and approaches with caution.',
  cowardly: 'Cowardly: backs away when wounded and circles at a safer distance.',
  protective: 'Protective: advances steadily while guarding its ground.',
  territorial: 'Territorial: pursues directly inside its existing territory.',
  tactical: 'Tactical: flanks at medium range, then closes in.'
});
export function tacticalPursuit(ux,uy,d,side,hpFrac,cfg){
  if(d<=18)return [ux,uy];
  const p=cfg.tactics;
  // Ranged units honor their actual weapon range rather than a universal distance.
  if(cfg.spit && Object.hasOwn(TACTICAL_PROFILES,p)){
    const keep=Math.min(cfg.spit.keep,cfg.spit.range*.8), far=cfg.spit.range*.9;
    if(d<keep)return [-ux,-uy];
    if(d>far)return [ux,uy];
    return [-uy*side*.75,ux*side*.75];
  }
  switch(p){
    case 'aggressive': return [ux,uy];
    case 'territorial': return [ux*.9,uy*.9];
    case 'defensive': return d>45&&d<125?[ux*.45-uy*side*.65,uy*.45+ux*side*.65]:[ux,uy];
    case 'cowardly':
      if(hpFrac<.35){if(d<70)return [-ux*.8-uy*side*.35,-uy*.8+ux*side*.35];if(d<100)return [-uy*side*.7,ux*side*.7];}
      return [ux,uy];
    case 'protective': return d>45&&d<125?[ux*.65-uy*side*.35,uy*.65+ux*side*.35]:[ux,uy];
    case 'tactical': return d>45&&d<150?[ux*.62-uy*side*.7,uy*.62+ux*side*.7]:[ux,uy];
    default:return pursuit(ux,uy,d,side,hpFrac,!!cfg.spit);
  }
}
