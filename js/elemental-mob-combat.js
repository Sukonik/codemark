// Phase II: optional, single-windup elemental alternatives to ordinary contact attacks.
export const ATTACK_SHAPES=Object.freeze({
 fire:{shape:'target',range:95,radius:23,damage:.75,cooldown:7200},
 water:{shape:'lane',range:120,width:19,damage:.65,cooldown:6900},
 ice:{shape:'self',range:42,radius:34,damage:.70,cooldown:7400,chill:650},
 lightning:{shape:'lane',range:135,width:8,damage:.80,cooldown:7400},
 nature:{shape:'self',range:35,radius:28,damage:.65,cooldown:6700},
 earth:{shape:'self',range:48,radius:42,damage:.90,cooldown:8500},
 light:{shape:'lane',range:145,width:6,damage:.85,cooldown:8300},
 dark:{shape:'target',range:105,radius:17,damage:.75,cooldown:7600}
});
export function attackProfile(element,schema){
 const p=ATTACK_SHAPES[element],e=schema?.elements?.[element];
 return p&&e?{...p,color:parseInt(e.rim.slice(1),16),duration:e.combat_bias.telegraph_ms,tell:e.combat_bias.tell,element}:null;
}
export function attackGeometry(p,x,y,px,py){
 const d=Math.hypot(px-x,py-y)||1;
 if(p.shape==='self')return {shape:p.shape,x,y,r:p.radius};
 if(p.shape==='target')return {shape:p.shape,x:px,y:py,r:p.radius};
 return {shape:p.shape,x,y,ex:x+(px-x)/d*p.range,ey:y+(py-y)/d*p.range,w:p.width};
}
export function attackContains(g,x,y){
 if(g.shape!=='lane')return Math.hypot(x-g.x,y-g.y)<=g.r;
 const dx=g.ex-g.x,dy=g.ey-g.y,l=dx*dx+dy*dy;if(!l)return false;
 const t=((x-g.x)*dx+(y-g.y)*dy)/l;if(t<0||t>1)return false;
 return Math.hypot(x-g.x-t*dx,y-g.y-t*dy)<=g.w;
}
export function cancelElemental(scene){
 const a=scene.elementalCast;if(a){if(a.gfx.scene)a.gfx.destroy();scene.elementalCast=null;}
}
function draw(g,q,p,alpha){
 g.clear();g.fillStyle(p.color,.12+alpha*.12);g.lineStyle(2,p.color,.72+alpha*.25);
 if(q.shape==='lane'){
  const dx=q.ex-q.x,dy=q.ey-q.y,l=Math.hypot(dx,dy)||1,nx=-dy/l*q.w,ny=dx/l*q.w;
  const points=[{x:q.x+nx,y:q.y+ny},{x:q.ex+nx,y:q.ey+ny},{x:q.ex-nx,y:q.ey-ny},{x:q.x-nx,y:q.y-ny}];
  g.fillPoints(points,true);g.strokePoints(points,true);g.lineStyle(1,p.color,.85).lineBetween(q.x,q.y,q.ex,q.ey);
 }else{g.fillCircle(q.x,q.y,q.r);g.strokeCircle(q.x,q.y,q.r);g.lineStyle(1,p.color,.65).strokeCircle(q.x,q.y,Math.max(2,q.r*alpha));}
}
export function elementalTick(scene,sl,time,player,schema,eligible){
 const a=scene.elementalCast;
 if(a?.owner===sl){
  if(!eligible||Math.hypot(player.x-sl.x,player.y-sl.y)>230){cancelElemental(scene);return false;}
  const progress=Math.min(1,(time-a.start)/a.profile.duration);draw(a.gfx,a.geometry,a.profile,progress);
  if(time<a.end)return true;
  const hit=attackContains(a.geometry,player.x,player.y),p=a.profile;
  cancelElemental(scene);scene.elementalNext=time+400;sl.hitAt=time;sl.spitAt=Math.max(sl.spitAt||0,time+500);
  if(hit)scene.hitPlayer(sl,{damage:Math.max(1,Math.round(sl.cfg.damage*p.damage)),cause:sl.cfg.cause,chill:p.chill||0});
  return true;
 }
 if(!eligible || a || time<(scene.elementalNext||0))return false;
 const p=attackProfile(sl.ad?.element,schema);if(!p)return false;
 if(sl.elementAt===undefined){sl.elementAt=time+1800+(Math.abs(sl.x*17+sl.y*11)%1000);return false;}
 if(time<sl.elementAt||Math.hypot(player.x-sl.x,player.y-sl.y)>p.range)return false;
 const geometry=attackGeometry(p,sl.x,sl.y,player.x,player.y);
 const gfx=scene.add.graphics().setDepth(sl.y-1);scene.elementalCast={owner:sl,profile:p,geometry,gfx,start:time,end:time+p.duration};
 sl.elementAt=time+p.cooldown;draw(gfx,geometry,p,0);return true;
}
