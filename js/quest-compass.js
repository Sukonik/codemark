// Quest Compass: pure objective resolution and bounded SVG rendering. No save changes.
const arr = a => Array.isArray(a) ? a : [];
const esc = s => String(s ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const TYPES = {quest:{label:'Quest',color:'#9b690b',glyph:'!'},rescue:{label:'Rescue',color:'#b43b45',glyph:'+'},bounty:{label:'Bounty',color:'#ad541e',glyph:'×'},companion:{label:'Companion',color:'#7650a6',glyph:'✦'},available:{label:'Available',color:'#3f697e',glyph:'?'}};
const point = (x,y,label) => Number.isFinite(x)&&Number.isFinite(y) ? {x,y,label} : null;
const inside = (r,x,y) => x>=r[0] && x<=r[2] && y>=r[1] && y<=r[3];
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
 if(t.npc){const n=arr(D.npcs?.npcs).find(n=>n.id===t.npc);if(!n)return [];if(arr(S?.followers?.party).includes(n.id)&&S.pos)return [point(S.pos.x/32,S.pos.y/32,n.name+' (with you)')];const w=S?.followers?.waiting?.[n.id];if(w){const h=D.followers?.home,pl=arr(D.land?.plots).find(p=>p.id===w);const d=w===h?.id?h:w==='court'?D.applewick?.court:pl&&S.land?.plots?.[w]?.done?{x:pl.rect[0]+Math.floor(pl.rect[2]/2),y:pl.rect[1]+pl.rect[3],name:pl.name}:null;return d?[point(d.x,d.y,n.name+' (waiting at '+d.name+')')].filter(Boolean):[];}return [point(n.x,n.y,n.name)].filter(Boolean);}
 if(t.chart)return arr(D.sea?.charting?.islands).filter(id=>!arr(S?.discovered).includes(id)).flatMap(id=>{const p=arr(W.places).find(p=>p.id===id);return p?[point(Math.min(W.width-1,Math.floor((p.rect[0]+p.rect[2])/2)),Math.floor((p.rect[1]+p.rect[3])/2),p.name)]:[];});
 if(t.race){const r=arr(D.races?.races).find(r=>r.id===t.race);return r?.start?[point(...r.start,r.name)]:[];}
 const p=t.base?arr(W.buildings).find(b=>b.base===t.base):t.cache?arr(W.caches).find(b=>b.id===t.cache):t.target?[...arr(W.pois),...arr(W.markShrines),...arr(W.buildings)].find(b=>b.id===t.target):null;
 return p?[point(...(p.door||[p.x,p.y]),p.name)].filter(Boolean):[];
}
export function stepTargets(q,i){const s=q.steps?.[i];if(!s)return [];if(s.mapTargets)return s.mapTargets;if(s.trigger?.npc)return [{npc:s.trigger.npc}];if(s.trigger?.target)return [{target:s.trigger.target}];if(s.wait)return [];return q.giver?[{npc:q.giver}]:[];}
export function objectives(D,S,available=()=>false){
 const rows=[],add=(type,id,title,detail,points)=>rows.push({id:type+':'+id,type,title,detail,points:points.filter(p=>validPoint(D,p))});
 for(const q of arr(D.quests?.quests)){const st=S.quests?.[q.id];if(st?.done)continue;if(!st&&!available(q))continue;const i=st?st.step:0;add(st?'quest':'available',q.id,q.title,st?q.steps?.[i]?.text||'Objective needs review':q.hint||q.steps?.[0]?.text||'Speak to the quest giver',stepTargets(q,i).flatMap(t=>resolve(D,S,t)));}
 for(const r of arr(D.rescues?.rescues)){const st=S.rescues?.[r.id];if(st?.state!=='active')continue;const left=st.negotiated?0:Math.max(0,arr(r.captors).reduce((a,c)=>a+c.n,0)-(st.kills||0));add('rescue',r.id,r.title,r.brief+' · '+(left?left+' captor(s) remaining':'Free the hostage'),r.site?[point(...r.site,'Rescue site')]:[]);}
 for(const b of arr(D.bases?.bases)){const st=S.bases?.[b.id];if(!st?.taken||st.cleared)continue;add('bounty',b.id,b.name,'Clear the garrison',resolve(D,S,{base:b.id}));}
 for(const f of arr(D.followers?.followers)){const q=f.quest,st=q&&S.followers?.quests?.[q.id];if(!st||st.done||st.step===0)continue;add('companion',q.id,q.title,st.step===1?q.clue:'Return '+q.itemName,resolve(D,S,st.step===1?{cache:q.cache}:{npc:f.id}));}
 return rows;
}
export function markerSvg(rect,rows,{tile=8,selected='',radius=7}={}){
 const [x0,y0]=rect;let html='';for(const r of rows)for(const p of r.points){if(!inside(rect,p.x,p.y))continue;const x=(p.x-x0+.5)*tile,y=(p.y-y0+.5)*tile,c=TYPES[r.type],a=r.id===selected?radius*1.25:radius;html+=`<g transform="translate(${x} ${y})"><title>${esc(r.title)}: ${esc(p.label)}</title><path d="M0 ${-a*1.6} L${a} ${-a*.4} L0 ${a*.7} L${-a} ${-a*.4}Z" fill="${c.color}" stroke="#fff" stroke-width="${a*.2}"/><text y="${-a*.35}" text-anchor="middle" dominant-baseline="middle" font-size="${a}" font-weight="bold" fill="white">${c.glyph}</text></g>`;}return html;
}
export function mapSvg(D,S,view,rows,selected){
 const [x0,y0,x1,y1]=view.rect,w=x1-x0+1,h=y1-y0+1,step=Math.max(1,Math.ceil(Math.max(w,h)/220)),tile=8;const W=D.world,paths={};
 const palette=c=>c==='~'?'#a9cfe0':c==='P'||c==='='||c===':'?'#c9b185':c==='s'||c==='n'?'#f1dfae':c==='H'||c==='R'||c==='%'?'#b7ad98':'TJVBAYGKbk'.includes(c||' ')?'#a9c187':c==='^'?'#d9692a':'#e6edcb';
 for(let y=y0;y<=y1;y+=step){const line=y<0?W.north?.rows?.[y+arr(W.north?.rows).length]:W.rows?.[y];for(let x=x0;x<=x1;){const col=palette(line?.[x]);let end=x+step;while(end<=x1&&palette(line?.[end])===col)end+=step;if(col!=='#e6edcb')(paths[col]??=[]).push('M'+(x-x0)*tile+' '+(y-y0)*tile+'h'+(Math.min(end,x1+1)-x)*tile+'v'+Math.min(step,y1-y+1)*tile+'H'+(x-x0)*tile+'Z');x=end;}}
 let out=`<svg class="townmap" role="img" aria-label="${esc(view.name)} quest map" viewBox="0 0 ${w*tile} ${h*tile}" xmlns="http://www.w3.org/2000/svg"><rect width="100%" height="100%" fill="#e6edcb"/>`;
 for(const [color,d] of Object.entries(paths))out+=`<path fill="${color}" d="${d.join('')}"/>`;
 if(step===1)for(const b of arr(W.buildings))if(b.kind!=='base'&&inside(view.rect,b.x,b.y))out+=`<rect x="${(b.x-x0)*tile}" y="${(b.y-y0)*tile}" width="${b.w*tile}" height="${b.h*tile}" fill="#8c795c" stroke="#f7efdb" stroke-width="1"/>`;
 const radius=Math.max(7,Math.max(w,h)*tile/90);
 const px=S.pos.x/32,py=S.pos.y/32;if(inside(view.rect,px,py))out+=`<circle cx="${(px-x0)*tile}" cy="${(py-y0)*tile}" r="${radius*.7}" fill="#2878cb" stroke="#fff" stroke-width="${radius*.22}"/>`;
 return out+markerSvg(view.rect,rows,{tile,selected,radius})+'</svg>';
}
export function audit(D){
 const issues=[],add=(severity,id,message)=>issues.push({severity,id,message}),seen=new Set(),check=(id,targets)=>{if(!targets.length)add('error',id,'Missing objective target');for(const t of targets){const p=resolve(D,{},t);if(!p.length||p.some(v=>!validPoint(D,v)))add('error',id,'Unresolved or out-of-bounds target: '+JSON.stringify(t));}};
 for(const q of arr(D.quests?.quests)){if(seen.has(q.id))add('error',q.id,'Duplicate quest ID');seen.add(q.id);const giver=arr(D.npcs?.npcs).find(n=>n.id===q.giver);if(!giver||giver.quest!==q.id)add('error',q.id,'Missing quest giver or NPC quest link');if(!q.steps?.length)add('error',q.id,'No steps');for(const [i,s] of arr(q.steps).entries()){if(!s.text)add('error',q.id+':'+i,'Missing objective text');check(q.id+':'+i,stepTargets(q,i));if(q.kind==='chain'&&i>0&&!s.wait&&!s.dialog?.length)add('error',q.id+':'+i,'No wait flag or dialog');}}
 for(const r of arr(D.rescues?.rescues)){if(!r.site||!validPoint(D,point(...(r.site||[]))))add('error',r.id,'Missing rescue site');if(!arr(D.npcs?.npcs).some(n=>n.id===r.hostage))add('error',r.id,'Missing hostage NPC');if(r.base&&!resolve(D,{}, {base:r.base}).length)add('error',r.id,'Missing base geometry');if(!r.brief||!r.captors?.length)add('warning',r.id,'Incomplete rescue content');}
 for(const b of arr(D.bases?.bases))if(b.bounty)check(b.id,[{base:b.id}]);
 for(const f of arr(D.followers?.followers))if(f.quest)check(f.quest.id,[{cache:f.quest.cache},{npc:f.id}]);
 return issues;
}
