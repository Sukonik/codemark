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
