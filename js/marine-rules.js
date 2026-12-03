// Pure marine rules for the v0.10 sailing integration. Not connected to spawns yet.
export const minuteOfDay = min => ((Math.floor(min)%1440)+1440)%1440;
export function marineBehavior(def,min,{provoked=false,calmed=false}={}) {
  const t=minuteOfDay(min);
  const night=t>=1080||t<360;
  const visible=def.window==='night'?night:def.window==='kraken'?t>=900||t<360:true;
  if(!visible)return {visible:false,hostile:false,speed:0};
  const hostileByTime=def.temperament==='hostile'||(def.temperament==='timed'&&t>=900&&t<1080);
  const hostile=provoked||(!(calmed&&def.calmable)&&hostileByTime);
  return {visible:true,hostile,speed:def.window==='kraken'&&!hostile?(def.calmSpeed??8):(def.speed??0)};
}
export function calmExpiry(day,min,duration=120){return (day-1)*1440+min+duration;}
export function calmActive(def,expiry,day,min,provoked=false){return !!def.calmable&&!provoked&&Number.isFinite(expiry)&&expiry>(day-1)*1440+min;}
export function defeatLoss(gold,attacker,cfg){const p=attacker==='mermaid'?cfg.mermaidGoldPct:cfg.goldPct;return Math.floor(Math.max(0,gold)*p/100);}
export function safeCheckpoint(checkpoint,home,isSafe){return checkpoint&&isSafe(checkpoint)?checkpoint:home;}
