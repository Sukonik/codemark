// Phase II: bounded local cooperation. No extra spawns, attack damage or timers.
export const packEligible=m=>!!(m?.cfg && m.hp>0 && !m.cfg.dboss && !m.cfg.boss && !m.cfg.sea && !m.cfg.neutral && !m.hidden && !m.leaving && !m.minion && !m.turnedUntil);
export const allied=(a,b)=>a!==b && (a.kind===b.kind || (a.sp?.base && a.sp.base===b.sp?.base) || (a.sp?.rescue && a.sp.rescue===b.sp?.rescue));
export function packSnapshot(mobs,x,y,now=0,minute=0){
 return mobs.filter(m=>packEligible(m)&&!(m.stunUntil>now)&&!(m.calmUntil>minute)&&Math.hypot(m.x-x,m.y-y)<240)
  .slice(0,32).map(m=>({m,x:m.x,y:m.y}));
}
export function cooperate(vx,vy,sl,peers,px,py){
 const own=peers.find(p=>p.m===sl);if(!own)return [vx,vy];
 const d=Math.hypot(px-own.x,py-own.y);if(d<24)return [vx,vy];
 const friends=peers.filter(p=>allied(sl,p.m)&&Math.hypot(p.x-own.x,p.y-own.y)<105);
 if(!friends.length)return [vx,vy];
 const cfg=sl.cfg,ux=(px-own.x)/d,uy=(py-own.y)/d;
 let sx=0,sy=0;
 for(const p of friends){const dx=own.x-p.x,dy=own.y-p.y,gap=Math.hypot(dx,dy);if(gap>0&&gap<35){sx+=dx/gap*(1-gap/35);sy+=dy/gap*(1-gap/35);}}
 const rank=peers.filter(p=>p.m===sl||friends.includes(p)).findIndex(p=>p.m===sl);
 // Preserve evasive retreat and actual ranged keep-distance.
 if(vx*ux+vy*uy>0 && !cfg.spit && d>45 && d<135 && cfg.tactics!=='territorial'){
  const side=rank%2?1:-1;
  vx=vx*.8-uy*side*.37;vy=vy*.8+ux*side*.37;
 }
 if(cfg.tactics==='protective' && !cfg.spit && vx*ux+vy*uy>0 && d>50){
  const ranged=friends.find(p=>p.m.cfg.spit);
  if(ranged){const dx=ranged.x+ux*35-own.x,dy=ranged.y+uy*35-own.y,len=Math.hypot(dx,dy)||1;vx=vx*.75+dx/len*.25;vy=vy*.75+dy/len*.25;}
 }
 vx+=sx*.45;vy+=sy*.45;const len=Math.hypot(vx,vy);if(len>1.25){vx*=1.25/len;vy*=1.25/len;}return [vx,vy];
}
