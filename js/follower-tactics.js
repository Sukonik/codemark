// v0.40.3.2: shared ally target guard, formation and optional melee pursuit.
// Default formation and attack range remain compatible with existing saves.
export const FOLLOWER_PATTERNS=Object.freeze({hold:{name:'Hold formation',radius:0},guard:{name:'Guard',radius:120},charge:{name:'Charge',radius:200}});
export const followerPattern=s=>Object.hasOwn(FOLLOWER_PATTERNS,s?.pattern)?s.pattern:'hold';
export const followerAuto=s=>s?.autoAttack!==false;
export function hostileTarget(m,{now=0,hour=0,mode='land',extra=null}={}){
 const c=m?.cfg;if(!c||m.hp<=0||m.hidden||m.leaving||m.turnedUntil||now<(m.calmUntil||0))return false;
 if((c.neutral||c.calmFrom&&((hour>=c.calmFrom)||hour<6))&&!m.provoked)return false;
 if(c.hours&&!m.provoked){const [a,b]=c.hours;if(!(a<=b?hour>=a&&hour<b:hour>=a||hour<b))return false;}
 if(mode==='boat'&&!c.sea)return false;if(mode==='land'&&c.sea)return false;
 return !extra||extra(m);
}
export function selectFollowerTarget(mobs,origin,player,range,ctx,leash=260){
 let best=null,bd=range;
 for(const m of mobs){if(!hostileTarget(m,ctx)||Math.hypot(m.x-player.x,m.y-player.y)>leash)continue;
 const d=Math.hypot(m.x-origin.x,m.y-origin.y);if(d<bd){bd=d;best=m;}}
 return best;
}
export function meleeGoal(mobs,origin,player,settings,weapon,ctx){
 const p=FOLLOWER_PATTERNS[followerPattern(settings)];
 if(!followerAuto(settings)||weapon?.ranged||ctx.mode==='boat'||!p.radius)return null;
 const target=selectFollowerTarget(mobs,origin,player,p.radius+100,ctx,p.radius);
 if(!target)return null;
 const dx=target.x-origin.x,dy=target.y-origin.y,d=Math.hypot(dx,dy);
 const stop=Math.max(20,Math.min(42,(weapon?.reach||44)*.65));
 return {x:d>stop?target.x-dx/d*stop:origin.x,y:d>stop?target.y-dy/d*stop:origin.y,target};
}
