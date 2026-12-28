// Quest Compass: pure objective resolution and bounded SVG rendering. No save changes.
const arr = a => Array.isArray(a) ? a : [];
const esc = s => String(s ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const TYPES = {quest:{label:'Quest',color:'#bf8a12',glyph:'!'},rescue:{label:'Rescue',color:'#780e24',glyph:'+'},bounty:{label:'Bounty mission',color:'#142d52',glyph:'×'},companion:{label:'Companion mission',color:'#142d52',glyph:'✦'},available:{label:'Available quest',color:'#bf8a12',glyph:'?'}};
export const PLAYER_COLOR='#008cff', WAYPOINT_COLOR='#16766d';
const point = (x,y,label) => Number.isFinite(x)&&Number.isFinite(y) ? {x,y,label} : null;
const inside = (r,x,y) => x>=r[0] && x<r[2]+1 && y>=r[1] && y<r[3]+1;
export function validPoint(D,p){return !!p && p.x>=0 && p.x<D.world.width && p.y>=-arr(D.world.north?.rows).length && p.y<D.world.height;}
export function placeAt(D,p){return arr(D.world.places).filter(v=>inside(v.rect,p.x,p.y)).sort((a,b)=>area(a.rect)-area(b.rect))[0] || null;}
const area=r=>(r[2]-r[0]+1)*(r[3]-r[1]+1);
export function regions(D){
 const W=D.world, top=-arr(W.north?.rows).length, right=W.width-1, bottom=W.height-1;
 return [{id:'world',name:'World map',rect:[0,top,right,bottom]},...[
 ['north','Teahaven and the Frontier',top,79],['gloom','Gloomwild and Gateway',80,177],['alder','Aldermark',178,280],['orchard','Applewick and the Marches',281,345],['lyceria','Lyceria',346,449],['reach','Voltgard and the Barren Reach',450,511],['south','Yuhold and Hammerdeep',512,bottom]
 ].filter(a=>a[2]<=bottom).map(([id,name,y0,y1])=>({id:'region:'+id,name,rect:[0,y0,right,Math.min(y1,bottom)]})),...arr(W.places).map(p=>({...p,id:'place:'+p.id,town:arr(D.maps?.towns).includes(p.id)}))];
}
export function mapFor(D,p){const a=regions(D);const pl=placeAt(D,p);return (pl&&a.find(v=>v.id==='place:'+pl.id)) || a.find(v=>v.id.startsWith('region:')&&inside(v.rect,p.x,p.y)) || a[0];}
export function resolve(D,S,t){
 const W=D.world;
 if(t.npc){const n=arr(D.npcs?.npcs).find(n=>n.id===t.npc);if(!n)return [];if(arr(S?.followers?.party).includes(n.id)&&S.pos)return [point(Math.floor(S.pos.x/32),Math.floor(S.pos.y/32),n.name+' (with you)')];const w=S?.followers?.waiting?.[n.id];if(w){const h=D.followers?.home,pl=arr(D.land?.plots).find(p=>p.id===w);const d=w===h?.id?h:w==='court'?D.applewick?.court:pl&&S.land?.plots?.[w]?.done?{x:pl.rect[0]+Math.floor(pl.rect[2]/2),y:pl.rect[1]+pl.rect[3],name:pl.name}:null;return d?[point(d.x,d.y,n.name+' (waiting at '+d.name+')')].filter(Boolean):[];}return [point(n.x,n.y,n.name)].filter(Boolean);}
 if(t.chart)return arr(D.sea?.charting?.islands).filter(id=>!arr(S?.discovered).includes(id)).flatMap(id=>{const p=arr(W.places).find(p=>p.id===id);return p?[point(Math.min(W.width-1,Math.floor((p.rect[0]+p.rect[2])/2)),Math.floor((p.rect[1]+p.rect[3])/2),p.name)]:[];});
 if(t.xy)return [point(t.xy[0],t.xy[1],t.name||'Destination')].filter(Boolean);   // v0.39.8: a plain world tile with a name (the Eighth Signal Gate)
 if(t.dive){const d=arr(W.dives).find(d=>d.id===t.dive);return d?[point(Math.floor((d.rect[0]+d.rect[2])/2),Math.floor((d.rect[1]+d.rect[3])/2),d.name.replace(/^the /,'').replace(/^./,c=>c.toUpperCase()))].filter(Boolean):[];}   // v0.39.2.1: a dive pier
 if(t.place){const pl=arr(W.places).find(p=>p.id===t.place);return pl?[point(Math.floor((pl.rect[0]+pl.rect[2])/2),Math.floor((pl.rect[1]+pl.rect[3])/2),pl.name)].filter(Boolean):[];}   // v0.39.2.1: a named place
 if(t.race){const r=arr(D.races?.races).find(r=>r.id===t.race);return r?.start?[point(...r.start,r.name)]:[];}
 const p=t.base?arr(W.buildings).find(b=>b.base===t.base):t.cache?arr(W.caches).find(b=>b.id===t.cache):t.target?[...arr(W.pois),...arr(W.markShrines),...arr(W.buildings)].find(b=>b.id===t.target):null;
 return p?[point(...(p.door||[p.x,p.y]),p.name)].filter(Boolean):[];
}
export function stepTargets(q,i){const s=q.steps?.[i];if(!s)return [];if(s.mapTargets)return s.mapTargets;if(s.trigger?.npc)return [{npc:s.trigger.npc}];if(s.trigger?.target)return [{target:s.trigger.target}];if(s.wait)return [];return q.giver?[{npc:q.giver}]:[];}
export function objectives(D,S,available=()=>false){
 const rows=[],add=(type,id,title,detail,points)=>rows.push({id:type+':'+id,type,title,detail,points:points.filter(p=>validPoint(D,p))});
 for(const q of arr(D.quests?.quests)){const st=S.quests?.[q.id];if(st?.done)continue;if(!st&&!available(q))continue;const i=st?st.step:0;add(st?'quest':'available',q.id,q.title,st?q.steps?.[i]?.text||'Objective needs review':q.hint||q.steps?.[0]?.text||'Speak to the quest giver',stepTargets(q,i).flatMap(t=>resolve(D,S,t)));}
 if(S.flags?.litLampFed && !S.flags?.urulokSlain){const d=arr(D.world.dungeons).find(x=>x.id==='urulok_hoard');if(d){const insideHoard=inside([d.origin[0],d.origin[1],d.origin[0]+(d.size?.[0]||44)-1,d.origin[1]+(d.size?.[1]||34)-1],S.pos.x/32,S.pos.y/32);add('quest','great_fire_drake','The Great Fire Drake','Defeat Urulok. Use non-fire ranged weapons or magic when his heart opens.',[point(...(insideHoard?d.bossAt:d.entrance),insideHoard?'Urulok':'Urulok\'s Hoard')]);}}
 for(const r of arr(D.rescues?.rescues)){const st=S.rescues?.[r.id];if(st?.state!=='active')continue;const left=st.negotiated?0:Math.max(0,arr(r.captors).reduce((a,c)=>a+c.n,0)-(st.kills||0));add('rescue',r.id,r.title,r.brief+' · '+(left?left+' captor(s) remaining':'Free the hostage'),r.site?[point(...r.site,arr(D.world.buildings).find(b=>b.base===r.base)?.name||'Rescue site')]:[]);}
 for(const [id,k] of Object.entries(S.followers?.missing||{})){const n=arr(D.npcs?.npcs).find(n=>n.id===id),nm=n?.name||id;add('rescue','kidnap_'+id,'Rescue '+nm,(k.n-k.kills>0?'Held by '+k.who+' ('+(k.n-k.kills)+' captor(s) left)':'The captors are down. Free '+nm),[point(k.x,k.y,nm+' (held captive)')]);}   // v0.44.3: a kidnapped follower
 for(const b of arr(D.bases?.bases)){const st=S.bases?.[b.id];if(!st?.taken||st.cleared)continue;add('bounty',b.id,b.name,'Clear the garrison',resolve(D,S,{base:b.id}));}
 for(const f of arr(D.followers?.followers)){const q=f.quest,st=q&&S.followers?.quests?.[q.id];if(!st||st.done||st.step===0)continue;add('companion',q.id,q.title,st.step===1?q.clue:'Return '+q.itemName,resolve(D,S,st.step===1?{cache:q.cache}:{npc:f.id}));}
 return rows;
}
// Coordinates are world tiles. A tile pin is centered inside its tile.
export function locationText(D,p){const place=placeAt(D,p),map=mapFor(D,p);return p.label+' · '+(place?.name||map.name)+' · tile '+Math.floor(p.x)+', '+Math.floor(p.y);}
export function guidanceTarget(D,S,rows,guide){
 if(!guide)return null;
 if(guide.kind==='waypoint'){return validPoint(D,guide.point)?{...guide.point,title:'Personal waypoint',color:WAYPOINT_COLOR,type:'waypoint'}:null;}
 const key=String(guide.id||'').split(':').slice(1).join(':'),row=rows.find(r=>r.id===guide.id)||(String(guide.id).startsWith('available:')?rows.find(r=>r.id==='quest:'+key):null);
 if(!row?.points.length)return null;
 // Keep a chosen alternative while it exists; otherwise follow the current objective.
 const dest=row.points.find(p=>p.label===guide.label&&p.x===guide.x&&p.y===guide.y)||row.points.find(p=>p.label===guide.label)||row.points[0];
 return {...dest,id:row.id,title:row.title,color:TYPES[row.type].color,type:row.type};
}
export function bearing(pos,target){
 const dx=target.x+.5-pos.x/32,dy=target.y+.5-pos.y/32,tiles=Math.hypot(dx,dy);
 const degrees=(Math.atan2(dx,-dy)*180/Math.PI+360)%360;
 const direction=['N','NE','E','SE','S','SW','W','NW'][Math.round(degrees/45)%8];
 return {degrees,direction,tiles,near:tiles<=1.5};
}
export function waypointAt(D,view,sx,sy,tile=8){
 const x=view.rect[0]+Math.floor(sx/tile),y=view.rect[1]+Math.floor(sy/tile);
 const p={x,y,label:'Personal waypoint'};return inside(view.rect,x,y)&&validPoint(D,p)?p:null;
}
export function markerSvg(rect,rows,{tile=8,selected='',radius=7,labels=false,interactive=false}={}){
 const [x0,y0,x1,y1]=rect,W=(x1-x0+1)*tile,H=(y1-y0+1)*tile;let html='',boxes=[];
 const pins=rows.flatMap(r=>r.points.map((p,i)=>({r,p,i}))).filter(({p})=>inside(rect,p.x,p.y));
 // Draw all location pins first, and then readable callouts; selected pins get first choice of label position.
 for(const {r,p,i} of pins){
  const x=(p.x-x0+.5)*tile,y=(p.y-y0+.5)*tile,c=TYPES[r.type],a=r.id===selected?radius*1.25:radius;
  const attrs=interactive?` data-qc-pin="${esc(r.id)}" data-qc-index="${i}" role="button" tabindex="0" aria-label="${esc(r.title+': '+p.label)}"`:'';
  html+=`<g transform="translate(${x} ${y})"${attrs}><title>${esc(r.title)}: ${esc(p.label)} (tile ${Math.floor(p.x)}, ${Math.floor(p.y)})</title><path d="M0 0 L${a} ${-a} L0 ${-a*2.15} L${-a} ${-a}Z" fill="${c.color}" stroke="#fff" stroke-width="${a*.19}"/><text y="${-a}" text-anchor="middle" dominant-baseline="middle" font-size="${a}" font-weight="bold" fill="white">${c.glyph}</text><circle r="${a*.17}" fill="#fff"/></g>`;
 }
 if(!labels)return html;
 const font=Math.max(radius*1.25,9),line=font*1.22,cap= Math.max(10,Math.floor(W/(font*.62))-3);
 const ordered=[...pins].sort((a,b)=>Number(b.r.id===selected)-Number(a.r.id===selected));
 for(const {r,p,i} of ordered){
  const x=(p.x-x0+.5)*tile,y=(p.y-y0+.5)*tile,a=r.id===selected?radius*1.25:radius;
  const shorten=s=>s.length>cap?s.slice(0,cap-1)+'…':s;
  const lines=[shorten(String(p.label)),shorten(String(r.title))],bw=Math.min(W,Math.max(...lines.map(s=>s.length))*font*.58+font*1.2),bh=line*2+font*.5;
  const candidates=[[x+a*1.3,y-bh-a],[x-bw-a*1.3,y-bh-a],[x+a*1.3,y+a*.5],[x-bw-a*1.3,y+a*.5],[x-bw/2,y-bh-a*2.7],[x-bw/2,y+a]];
  const fit=([l,t])=>[Math.max(0,Math.min(W-bw,l)),Math.max(0,Math.min(H-bh,t))];
  const overlap=([l,t])=>boxes.reduce((n,b)=>n+Math.max(0,Math.min(l+bw,b[0]+b[2])-Math.max(l,b[0]))*Math.max(0,Math.min(t+bh,b[1]+b[3])-Math.max(t,b[1])),0);
  const [l,t]=candidates.map(fit).sort((a,b)=>overlap(a)-overlap(b))[0];
  boxes.push([l,t,bw,bh]);
  const attrs=interactive?` data-qc-pin="${esc(r.id)}" data-qc-index="${i}"`:'';
  html+=`<g${attrs}><title>${esc(r.title)}: ${esc(p.label)}</title><path d="M${x} ${y} L${l+bw/2} ${t+bh/2}" stroke="${TYPES[r.type].color}" stroke-width="${Math.max(1,radius*.13)}"/><rect x="${l}" y="${t}" width="${bw}" height="${bh}" rx="${font*.3}" fill="#fff9e8" stroke="${TYPES[r.type].color}" stroke-width="${Math.max(1,radius*.13)}"/><text x="${l+bw/2}" y="${t+font*1.06}" text-anchor="middle" fill="#192a36" font-size="${font}" font-weight="bold">${esc(lines[0])}</text><text x="${l+bw/2}" y="${t+font*1.06+line}" text-anchor="middle" fill="#192a36" font-size="${font*.85}">${esc(lines[1])}</text></g>`;
 }
 return html;
}
export function mapSvg(D,S,view,rows,selected,{target=null,waypoint=null,labels=true,route=null}={}){
 const [x0,y0,x1,y1]=view.rect,w=x1-x0+1,h=y1-y0+1,step=Math.max(1,Math.ceil(Math.max(w,h)/220)),tile=8;const W=D.world,paths={};
 const palette=c=>c==='~'?'#a9cfe0':c==='P'||c==='='||c===':'?'#c9b185':c==='s'||c==='n'?'#f1dfae':c==='H'||c==='R'||c==='Q'||c==='%'?'#b7ad98':'TJVBAYGKbk'.includes(c||' ')?'#a9c187':c==='^'?'#d9692a':'#e6edcb';
 for(let y=y0;y<=y1;y+=step){const line=y<0?W.north?.rows?.[y+arr(W.north?.rows).length]:W.rows?.[y];for(let x=x0;x<=x1;){const col=palette(line?.[x]);let end=x+step;while(end<=x1&&palette(line?.[end])===col)end+=step;if(col!=='#e6edcb')(paths[col]??=[]).push('M'+(x-x0)*tile+' '+(y-y0)*tile+'h'+(Math.min(end,x1+1)-x)*tile+'v'+Math.min(step,y1-y+1)*tile+'H'+(x-x0)*tile+'Z');x=end;}}
 let out=`<svg class="townmap qc-map" role="group" aria-label="${esc(view.name)} quest map" viewBox="0 0 ${w*tile} ${h*tile}" xmlns="http://www.w3.org/2000/svg"><rect width="100%" height="100%" fill="#e6edcb"/>`;
 for(const [color,d] of Object.entries(paths))out+=`<path fill="${color}" d="${d.join('')}"/>`;
 if(step===1)for(const b of arr(W.buildings))if(b.kind!=='base'&&inside(view.rect,b.x,b.y))out+=`<rect x="${(b.x-x0)*tile}" y="${(b.y-y0)*tile}" width="${b.w*tile}" height="${b.h*tile}" fill="#8c795c" stroke="#f7efdb" stroke-width="1"/>`;
 const radius=Math.max(7,Math.max(w,h)*tile/90);
 const px=S.pos.x/32,py=S.pos.y/32,here=inside(view.rect,px,py);
 const X=p=>(p.x-x0+.5)*tile,Y=p=>(p.y-y0+.5)*tile;
 if(route?.ok&&route.steps.length>1){const pts=route.steps.filter((s,i)=>i%2===0||i===route.steps.length-1).filter(s=>inside(view.rect,s.x,s.y));if(pts.length>1)out+=`<polyline points="${pts.map(s=>X(s)+','+Y(s)).join(' ')}" fill="none" stroke="${target?.color||'#142d52'}" stroke-width="${radius*.3}" stroke-linejoin="round" opacity=".85"><title>Walkable route</title></polyline>`;}
 else if(target&&here&&inside(view.rect,target.x,target.y))out+=`<path d="M${(px-x0)*tile} ${(py-y0)*tile} L${X(target)} ${Y(target)}" fill="none" stroke="${target.color}" stroke-width="${radius*.2}" stroke-dasharray="${radius*.65} ${radius*.6}"/>`;
 if(waypoint&&inside(view.rect,waypoint.x,waypoint.y))out+=`<g><title>Personal waypoint: tile ${waypoint.x}, ${waypoint.y}</title><circle cx="${X(waypoint)}" cy="${Y(waypoint)}" r="${radius}" stroke="${WAYPOINT_COLOR}" stroke-width="${radius*.23}" fill="none"/><path d="M${X(waypoint)-radius} ${Y(waypoint)}h${radius*2}M${X(waypoint)} ${Y(waypoint)-radius}v${radius*2}" stroke="${WAYPOINT_COLOR}" stroke-width="${radius*.18}"/></g>`;
 out+=markerSvg(view.rect,rows,{tile,selected,radius,labels,interactive:true});
 if(here)out+=`<circle cx="${(px-x0)*tile}" cy="${(py-y0)*tile}" r="${radius*.7}" fill="${PLAYER_COLOR}" stroke="#fff" stroke-width="${radius*.22}"><title>You are here</title></circle>`;
 return out+'</svg>';
}
export function audit(D){
 const issues=[],add=(severity,id,message)=>issues.push({severity,id,message}),seen=new Set(),check=(id,targets)=>{if(!targets.length)add('error',id,'Missing objective target');for(const t of targets){const p=resolve(D,{},t);if(!p.length||p.some(v=>!validPoint(D,v)))add('error',id,'Unresolved or out-of-bounds target: '+JSON.stringify(t));}};
 for(const q of arr(D.quests?.quests)){if(seen.has(q.id))add('error',q.id,'Duplicate quest ID');seen.add(q.id);const giver=arr(D.npcs?.npcs).find(n=>n.id===q.giver);if(!q.auto&&(!giver||(giver.quest!==q.id&&!arr(giver.questChain).includes(q.id))))add('error',q.id,'Missing quest giver or NPC quest link');if(!q.steps?.length)add('error',q.id,'No steps');for(const [i,s] of arr(q.steps).entries()){if(!s.text)add('error',q.id+':'+i,'Missing objective text');check(q.id+':'+i,stepTargets(q,i));if(q.kind==='chain'&&i>0&&!s.wait&&!s.dialog?.length)add('error',q.id+':'+i,'No wait flag or dialog');}}
 for(const r of arr(D.rescues?.rescues)){if(!r.site||!validPoint(D,point(...(r.site||[]))))add('error',r.id,'Missing rescue site');if(!arr(D.npcs?.npcs).some(n=>n.id===r.hostage))add('error',r.id,'Missing hostage NPC');if(r.base&&!resolve(D,{}, {base:r.base}).length)add('error',r.id,'Missing base geometry');if(!r.brief||!r.captors?.length)add('warning',r.id,'Incomplete rescue content');}
 for(const b of arr(D.bases?.bases))if(b.bounty)check(b.id,[{base:b.id}]);
 for(const f of arr(D.followers?.followers))if(f.quest)check(f.quest.id,[{cache:f.quest.cache},{npc:f.id}]);
 return issues;
}

// ---------- v0.25.3.2: a bounded walkable route ----------
// isOpen(x,y) says whether a tile can be walked. The search is a plain breadth-first flood (4 directions) that stops at the first tile
// next to the goal, or after `limit` tiles. It never moves the player, opens a gate or crosses water the caller marks closed.
export function findRoute(isOpen,from,to,{limit=90000,minY=-200,maxY=1000,maxX=300}={}){
 const sx=Math.floor(from.x),sy=Math.floor(from.y),gx=Math.floor(to.x),gy=Math.floor(to.y);
 if(Math.abs(sx-gx)<=1&&Math.abs(sy-gy)<=1)return {ok:true,steps:[{x:sx,y:sy}],tiles:0};
 const key=(x,y)=>(y-minY)*(maxX+1)+x,prev=new Map([[key(sx,sy),-1]]),queue=[[sx,sy]];let head=0,goal=null;
 while(head<queue.length&&queue.length<limit){
  const [x,y]=queue[head++];
  if(Math.abs(x-gx)<=1&&Math.abs(y-gy)<=1){goal=[x,y];break;}
  for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+dx,ny=y+dy;if(nx<0||nx>maxX||ny<minY||ny>maxY)continue;const k=key(nx,ny);if(prev.has(k)||!isOpen(nx,ny))continue;prev.set(k,key(x,y));queue.push([nx,ny]);}
 }
 if(!goal)return {ok:false,reason:queue.length>=limit?'The way is too far to map from here.':'No walkable way found from here.'};
 const steps=[];let k=key(goal[0],goal[1]);
 while(k!==-1){const y=Math.floor(k/(maxX+1))+minY,x=k%(maxX+1);steps.push({x,y});k=prev.get(k);}
 steps.reverse();return {ok:true,steps,tiles:steps.length-1};
}
// The point to steer toward: the first route tile at least `ahead` tiles along, so the arrow follows bends instead of cutting corners.
export function routeAim(route,pos,ahead=4){
 if(!route?.ok||!route.steps.length)return null;
 const px=pos.x/32,py=pos.y/32;let best=0,bd=1e9;
 route.steps.forEach((s,i)=>{const d=Math.hypot(s.x+.5-px,s.y+.5-py);if(d<bd){bd=d;best=i;}});
 return {point:route.steps[Math.min(route.steps.length-1,best+ahead)],left:route.steps.length-1-best,off:bd};
}
export const ARRIVE={quest:'You are here. Speak to them or use the spot.',available:'You are here. Speak to the quest giver.',rescue:'You are here. Free the hostage.',bounty:'You are here. Clear the garrison.',companion:'You are here. Look around or speak to them.',waypoint:'Waypoint reached.'};
