// Encounter-owned, finite, opt-in dungeon summons. No saved state or reward hooks.
export const SUMMON_CAP=6;
const finite=Number.isFinite;
const inside=(x,y,r)=>x>=r[0]+12&&x<=r[2]-12&&y>=r[1]+12&&y<=r[3]-12;
export const summonEligible=(def)=>!!def&&!def.drake&&!def.mirage&&!def.jon&&!['urulok','veyron'].includes(def.id)&&def.sovereignSummons?.enabled===true;
export function compileSummons(def,registry){
 if(!summonEligible(def))return null;
 const p=def.sovereignSummons, integer=(n,a,b)=>Number.isInteger(n)&&n>=a&&n<=b;
 if(p.rewards!=='none'||!integer(p.cap,1,SUMMON_CAP)||!integer(p.cooldownMs,3000,60000)||!integer(p.warnMs,600,3000)||!integer(p.lifetimeMs,5000,60000)||!Array.isArray(p.zones)||!p.zones.length||p.zones.length>8||!Array.isArray(p.waves)||!p.waves.length||p.waves.length>4)return null;
 if(p.zones.some(z=>!Array.isArray(z)||z.length!==4||z.some(n=>!finite(n)||n<0||n>1)||z[0]>=z[2]||z[1]>=z[3]))return null;
 let prev=1.01;
 for(const w of p.waves){
  if(!finite(w.below)||w.below<=0||w.below>1||w.below>=prev||!integer(w.count,1,Math.min(3,p.cap))||!Array.isArray(w.mobs)||!w.mobs.length||w.mobs.length>6)return null;
  if(w.mobs.some(id=>!Object.hasOwn(registry,id)||!allowedMob(registry[id])))return null;prev=w.below;
 }
 return p;
}
export function allowedMob(c){return !!c&&!c.sea&&!c.neutral&&!c.boss&&!c.dboss&&!c.guaranteed&&!c.summon&&!c.talk&&!c.hum&&c.aggro!==0&&c.tier!=='boss'&&finite(c.hp)&&c.hp>0&&finite(c.damage)&&c.damage>0&&finite(c.speed)&&c.speed>0;}
// A safe copy of the existing creature's presentation and basic combat; recursion,
// stealing, loot, quest IDs, status procs and permanent binds are never inherited.
export function copyAddConfig(c){
 const out={};for(const k of ['name','sprite','studio','scale','tier','hp','damage','speed','aggro','hitMs','big','jungle','tactics','erratic','pack'])if(c[k]!==undefined)out[k]=c[k];
 return {...out,xp:0,aggro:c.aggro||160};
}
export function newSummonState(profile){return {profile,index:0,next:0,pending:null};}
export function ownedAdds(mobs,owner){return mobs.filter(m=>m.sovereignOwner===owner&&m.hp>0);}
export function chooseSpots(zones,arena,count,free,player,boss,mobs){
 const [x0,y0,x1,y1]=arena,w=x1-x0,h=y1-y0,chosen=[];
 for(const z of zones)for(let iy=0;iy<3;iy++)for(let ix=0;ix<3;ix++){
  if(chosen.length>=count)return chosen;
  const x=x0+w*(z[0]+(z[2]-z[0])*(ix+.5)/3),y=y0+h*(z[1]+(z[3]-z[1])*(iy+.5)/3);
  if(!inside(x,y,arena)||!free(x,y,10,8)||Math.hypot(x-player.x,y-player.y)<48||Math.hypot(x-boss.x,y-boss.y)<48||[...chosen,...mobs].some(o=>Math.hypot(x-o.x,y-o.y)<32))continue;
  chosen.push({x,y});
 }return chosen;
}
export function clearSummons(sc,owner){
 if(!owner)return;
 const state=owner.summonState;if(state?.pending?.gfx?.scene)state.pending.gfx.destroy();owner.summonState=null;
 for(const m of [...sc.slimes])if(m.sovereignOwner===owner){m.hp=0;sc.removeMob(m);}
}
export function clearAllSummons(sc){const owners=new Set(sc.slimes.filter(m=>m.sovereignOwner).map(m=>m.sovereignOwner));if(sc.dun?.boss?.summonState)owners.add(sc.dun.boss);for(const owner of owners)clearSummons(sc,owner);}
export function summonStep(state,now,hp,active,spots){
 const p=state.profile;
 if(state.pending){if(now<state.pending.end)return {type:'wait'};const cast=state.pending;state.pending=null;state.next=now+p.cooldownMs;return {type:'spawn',cast,limit:Math.max(0,p.cap-active)};}
 const wave=p.waves[state.index];
 if(!wave||hp>wave.below||now<state.next||active>=p.cap)return {type:'wait'};
 const list=spots(Math.min(wave.count,p.cap-active));
 if(!list.length){state.next=now+1000;return {type:'wait'};}
 const cast={end:now+p.warnMs,spots:list.map((s,i)=>({...s,kind:wave.mobs[i%wave.mobs.length]}))};state.index++;state.pending=cast;return {type:'warn',cast};
}
export function tickSummons(sc,boss,arena,player,now,registry){
 if(!boss||!summonEligible(boss.cfg?.dboss))return;
 if(boss.hp<=0||!inside(player.x,player.y,arena)){clearSummons(sc,boss);return;}
 if(boss.summonState===undefined||boss.summonState===null){
  const p=compileSummons(boss.cfg.dboss,registry);if(!p)return;boss.summonState=newSummonState(p);
 }
 const state=boss.summonState,p=state.profile;
 for(const m of ownedAdds(sc.slimes,boss))if(now>=m.sovereignExpires||!inside(m.x,m.y,arena)){m.hp=0;sc.removeMob(m);}
 const adds=ownedAdds(sc.slimes,boss);
 const result=summonStep(state,now,boss.hp/boss.cfg.dboss.hp,adds.length,n=>chooseSpots(p.zones,arena,n,sc.free.bind(sc),player,boss,adds));
 if(result.type==='warn'){
  const g=sc.add.graphics().setDepth(boss.y-2);g.lineStyle(2,0xffc675,.95);g.fillStyle(0xf9a34e,.18);
  for(const s of result.cast.spots){g.fillCircle(s.x,s.y,18);g.strokeCircle(s.x,s.y,18);g.lineBetween(s.x-7,s.y,s.x+7,s.y);g.lineBetween(s.x,s.y-7,s.x,s.y+7);}
  result.cast.gfx=g;
 }else if(result.type==='spawn'){
  const cast=result.cast;if(cast.gfx?.scene)cast.gfx.destroy();
  let left=result.limit;for(const s of cast.spots){if(left<=0)break;
   if(!inside(s.x,s.y,arena)||!sc.free(s.x,s.y,10,8)||Math.hypot(s.x-player.x,s.y-player.y)<32||Math.hypot(s.x-boss.x,s.y-boss.y)<32||ownedAdds(sc.slimes,boss).some(m=>Math.hypot(m.x-s.x,m.y-s.y)<28))continue;
   if(sc.spawnSovereignAdd(boss,s,arena,now+p.lifetimeMs))left--;
  }
 }
}
