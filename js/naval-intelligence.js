// v0.40.3: optional, local naval intelligence. No save fields, stat changes or spawning.
import {attackGeometry,attackContains} from './elemental-mob-combat.js';
const P=Object.freeze({
 rush:{shape:'lane',flank:.34,ms:440,color:0x66d9ee},
 skirmish:{shape:'target',flank:.72,ms:550,color:0xf6d381},
 guard:{shape:'self',flank:.12,ms:650,color:0x8cdbd3},
 siege:{shape:'target',flank:.18,ms:800,color:0xf09b69},
 contact:{shape:null,flank:0}
});
const kinds={
 sea_serpent:'rush',kraken:'siege',cinder_shark:'rush',barnacle_crab:'guard',razor_manta:'skirmish',viper_skiff:'skirmish',fog_siren:'skirmish',spark_piranha:'rush',blaze_leviathan:'siege',vault_guardian:'guard',blood_sawfish:'rush',prism_swordfish:'rush',scythe_thresher:'rush',swamp_gator:'guard',phantom_jelly:'guard',bolt_triggerfish:'skirmish',rift_hammerhead:'rush',vortex_barracuda:'rush',cold_manta:'skirmish',topaz_octopus:'guard',abyssal_eel:'rush',glass_prawn:'rush',lantern_ray:'skirmish',jade_crab:'guard',whisper_eel:'rush',tide_warden:'guard'
};
export const navalProfile=kind=>P[kinds[kind]||'contact'];
export function navalWithin(rect,x,y,tile=32){
 return x>=rect[0]*tile&&x<=(rect[2]+1)*tile&&y>=rect[1]*tile&&y<=(rect[3]+1)*tile;
}
export function navalState(sl,player,active,hostile,aggro){
 const home=sl.navalHome??=( {x:sl.x,y:sl.y,side:((Math.floor(sl.x/32)+Math.floor(sl.y/32))%2===0?1:-1)} );
 const leash=Math.max(210,aggro+60),rect=sl.sp.rect;
 const homeDist=Math.hypot(sl.x-home.x,sl.y-home.y);
 const playerOK=active&&navalWithin(rect,player.x,player.y)&&Math.hypot(player.x-home.x,player.y-home.y)<=leash;
 if(!playerOK||!navalWithin(rect,sl.x,sl.y)||homeDist>leash)sl.navalReturning=true;
 if(sl.navalReturning&&homeDist<=24&&navalWithin(rect,sl.x,sl.y))sl.navalReturning=false;
 return {engage:playerOK&&hostile&&!sl.navalReturning&&navalWithin(rect,sl.x,sl.y),returning:!!sl.navalReturning,home};
}
export function navalSteering(sl,player,reach,state){
 const p=navalProfile(sl.kind),target=state.returning?state.home:player,dx=target.x-sl.x,dy=target.y-sl.y,d=Math.hypot(dx,dy);
 if(d<1)return [0,0];
 const x=dx/d,y=dy/d;
 if(state.returning)return [x*.75,y*.75];
 if(!state.engage)return [0,0];
 if(d<reach*.65)return [0,0];
 if(d<reach+90&&d>reach+12){const f=p.flank*state.home.side,forward=Math.sqrt(1-f*f);return [x*forward-y*f,y*forward+x*f];}
 return [x,y];
}
export function waterLine(free,x,y,px,py){
 const n=Math.max(1,Math.ceil(Math.hypot(px-x,py-y)/16));
 for(let i=0;i<=n;i++){const t=i/n;if(!free(x+(px-x)*t,y+(py-y)*t))return false;}return true;
}
export function navalGeometry(p,sl,player,reach){
 const range=reach+12;
 return attackGeometry({shape:p.shape,range,width:Math.max(8,reach*.25),radius:p.shape==='self'?reach:Math.max(19,reach*.32)},sl.x,sl.y,player.x,player.y);
}
export function cancelNaval(sc){const a=sc.navalCast;if(a){if(a.gfx?.scene)a.gfx.destroy();sc.navalCast=null;}}
export function updateNavalEffects(sc,enabled,mode,time){
 const a=sc.navalCast;if(a&&(!enabled||!mode||mode!==a.mode||a.owner.hp<=0||a.owner.turnedUntil||time<a.owner.stunUntil||!sc.slimes.includes(a.owner)))cancelNaval(sc);
}
function draw(g,q,p){
 g.clear();g.lineStyle(2,p.color,.95);g.fillStyle(p.color,.21);
 if(q.shape==='lane'){
  const dx=q.ex-q.x,dy=q.ey-q.y,l=Math.hypot(dx,dy)||1,nx=-dy/l*q.w,ny=dx/l*q.w;
  const pts=[{x:q.x+nx,y:q.y+ny},{x:q.ex+nx,y:q.ey+ny},{x:q.ex-nx,y:q.ey-ny},{x:q.x-nx,y:q.y-ny}];
  g.fillPoints(pts,true);g.strokePoints(pts,true);
  g.lineBetween(q.x,q.y,q.ex,q.ey);
 }else{
  g.fillCircle(q.x,q.y,q.r);g.strokeCircle(q.x,q.y,q.r);
  if(q.shape==='self')g.strokeCircle(q.x,q.y,q.r*.65);
  else {g.lineBetween(q.x-q.r*.7,q.y,q.x+q.r*.7,q.y);g.lineBetween(q.x,q.y-q.r*.7,q.x,q.y+q.r*.7);}
 }
}
// Exactly one warning at a time. A completed cast replaces an ordinary contact attack.
export function navalTick(sc,sl,time,player,reach,eligible,mode,clearPath,strike){
 const a=sc.navalCast,p=navalProfile(sl.kind);
 if(a?.owner===sl){
  if(!eligible||mode!==a.mode||Math.hypot(player.x-sl.x,player.y-sl.y)>reach+90||Math.hypot(sl.x-a.x,sl.y-a.y)>8){cancelNaval(sc);sl.hitAt=time;return true;}
  if(time<a.end)return true;
  const hit=attackContains(a.geometry,player.x,player.y)&&clearPath(sl.x,sl.y,player.x,player.y);
  cancelNaval(sc);sc.navalNext=time+350;sl.hitAt=time;if(hit)strike();return true;
 }
 if(!eligible||!p.shape||a||time<(sc.navalNext||0)||time-sl.hitAt<=(sl.cfg.hitMs||1300))return false;
 const d=Math.hypot(player.x-sl.x,player.y-sl.y);
 if(d>reach||!clearPath(sl.x,sl.y,player.x,player.y))return false;
 const geometry=navalGeometry(p,sl,player,reach),gfx=sc.add.graphics().setDepth(Math.max(sl.y,player.y)+4);
 draw(gfx,geometry,p);sc.navalCast={owner:sl,geometry,gfx,end:time+p.ms,mode,x:sl.x,y:sl.y};return true;
}
