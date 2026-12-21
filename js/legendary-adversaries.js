// Phase V: a rare named elite overlay, independent of difficulty and without stat changes.
import {attackGeometry,attackContains} from './elemental-mob-combat.js';
export const LEGENDS=Object.freeze({
 dire_wolf:{id:'ashen_fang',name:'Ashen Fang',lore:'A lone Dire Wolf driven from its pack, marked by the pale ash of the deep woods.',color:0xffd98b,first:'lane',second:'target',range:125,mark:1},
 mossback_ogre:{id:'rootcrown',name:'Rootcrown',lore:'An ancient Mossback Ogre whose roots remember the first forest paths.',color:0xbde88b,first:'self',second:'target',range:72,mark:2},
 dune_wraith:{id:'glassveil',name:'Glassveil',lore:'A wandering Dune Wraith that has learned to gather glass from the desert winds.',color:0xd2c2ff,first:'target',second:'lane',range:135,mark:3}
});
export const legendKey=p=>'legendary:'+p.id;
export function chooseLegend(m,enabled,others){
 const p=LEGENDS[m.kind],sp=m.sp||{},c=m.cfg;
 if(!enabled||!p||c.tier!=='super'||c.neutral||c.boss||c.dboss||sp.rescue||sp.base||sp.summon||sp.cave||m.minion)return null;
 if(others.some(o=>o!==m&&o.legend&&o.hp>0&&Math.hypot(o.x-m.x,o.y-m.y)<700))return null;
 // stable roll from spawn coordinates; no extra random calls when the addon is off
 const hash=(Math.imul(Math.floor(m.x),73856093)^Math.imul(Math.floor(m.y),19349663))>>>0;
 return hash%4===0?p:null;
}
export const stageProfile=(p,index)=>({shape:index===0?p.first:p.second,range:145,radius:index===0?40:26,width:12});
export const stageGeometry=(p,index,m,player)=>attackGeometry(stageProfile(p,index),m.x,m.y,player.x,player.y);
export function clearLegend(scene){
 if(scene.legendCast?.gfx?.scene)scene.legendCast.gfx.destroy();scene.legendCast=null;
}
export function clearLegendMark(scene){if(scene.legendMark?.scene)scene.legendMark.destroy();scene.legendMark=null;}
export function updateLegends(scene,time,enabled,player){
 const a=scene.legendCast,valid=m=>scene.slimes.includes(m)&&m.hp>0&&!m.turnedUntil&&!m.leaving&&!m.hidden;
 if(a&&(!enabled||!valid(a.owner)))clearLegend(scene);
 if(!enabled){clearLegendMark(scene);return;}
 let best=null,d=360;for(const m of scene.slimes)if(m.legend&&valid(m)){const n=Math.hypot(m.x-player.x,m.y-player.y);if(n<d){best=m;d=n;}}
 if(!best){clearLegendMark(scene);return;}
 const g=scene.legendMark||=(scene.add.graphics());g.clear().setDepth(best.y-2);
 // Three notches of gold/sage/violet physical ground geometry, no name tag.
 const r=25;g.lineStyle(2,best.legend.color,.92);
 for(let i=0;i<best.legend.mark+2;i++){const t=i*2*Math.PI/(best.legend.mark+2),x=best.x+Math.cos(t)*r,y=best.y+Math.sin(t)*r*.58;g.lineBetween(x-5,y,x,y-4);g.lineBetween(x,y-4,x+5,y);}
}
function draw(g,q,color,progress,quiet,impact=false){
 g.clear();g.lineStyle(impact?3:2,color,.95);g.fillStyle(color,impact?.24:.10);
 if(q.shape==='lane'){const dx=q.ex-q.x,dy=q.ey-q.y,l=Math.hypot(dx,dy)||1,nx=-dy/l*q.w,ny=dx/l*q.w;const points=[{x:q.x+nx,y:q.y+ny},{x:q.ex+nx,y:q.ey+ny},{x:q.ex-nx,y:q.ey-ny},{x:q.x-nx,y:q.y-ny}];g.fillPoints(points,true);g.strokePoints(points,true);g.lineBetween(q.x,q.y,q.ex,q.ey);}
 else {g.fillCircle(q.x,q.y,q.r);g.strokeCircle(q.x,q.y,q.r);g.lineStyle(1,color,.8).strokeCircle(q.x,q.y,q.r*(quiet?.65:Math.max(.15,progress)));}
}
export function legendTick(scene,m,time,player,eligible,quiet=false){
 const a=scene.legendCast,p=m.legend;
 if(a?.owner===m){
  if(!eligible||Math.hypot(player.x-m.x,player.y-m.y)>260){clearLegend(scene);return false;}
  if(a.phase==='recover'){if(time<a.end)return true;clearLegend(scene);scene.legendNext=time+1000;return false;}
  if(a.phase==='gap'){
   if(time<a.end)return true;
   a.phase='warn';a.index=1;a.start=time;a.end=time+850;a.q=stageGeometry(p,1,m,player);
  }
  draw(a.gfx,a.q,p.color,Math.min(1,(time-a.start)/850),quiet);
  if(time<a.end)return true;
  const hit=attackContains(a.q,player.x,player.y);
  draw(a.gfx,a.q,p.color,1,quiet,true);m.hitAt=time;m.spitAt=Math.max(m.spitAt||0,time+850);
  if(hit)scene.hitPlayer(m,{damage:Math.max(1,Math.floor(m.cfg.damage/2)),cause:m.cfg.cause});
  a.phase=a.index===0?'gap':'recover';a.end=time+(a.index===0?350:850);
  return true;
 }
 if(!p||!eligible||a||scene.elementalCast||scene.navalCast||time<(scene.legendNext||0))return false;
 if(m.legendAt===undefined){m.legendAt=time+1600;return false;}
 if(time<m.legendAt||Math.hypot(player.x-m.x,player.y-m.y)>p.range)return false;
 const gfx=scene.add.graphics().setDepth(m.y-1),q=stageGeometry(p,0,m,player);
 scene.legendCast={owner:m,gfx,q,index:0,phase:'warn',start:time,end:time+850};m.legendAt=time+12000;draw(gfx,q,p.color,0,quiet);return true;
}
