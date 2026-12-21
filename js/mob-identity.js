// v0.40.1.2: non-destructive mob identity. No new attacks or damage rules.
export function identityTraits(ad, schema) {
  if (!ad || !schema) return [];
  const all = [...(ad.mutations || []).map(k => ({key:k,...schema.mutations[k]})), ...(ad.unique ? [{key:ad.unique,...schema.unique_mutations[ad.unique]}] : [])].filter(t=>t.type);
  return all.sort((a,b)=>a.priority-b.priority);
}
const hex=c=>parseInt(c.slice(1),16);
const line=(g,c,a,x,y,X,Y,width=1.5)=>g.lineStyle(width,c,a).lineBetween(x,y,X,Y);
const ring=(g,c,a,x,y,w,h,width=1.5)=>g.lineStyle(width,c,a).strokeEllipse(x,y,w,h);
const dot=(g,c,a,x,y,r)=>g.fillStyle(c,a).fillCircle(x,y,r);
const rect=(g,c,a,x,y,w,h)=>g.fillStyle(c,a).fillRect(x,y,w,h);
function make(scene,sl) {
  const ground=scene.add.graphics(), front=scene.add.graphics();
  const v=sl.identityVisual={ground,front,next:0,x:sl.x,y:sl.y,phase:((sl.x*0.017+sl.y*0.013)%6.28),moving:false};
  sl.s.once('destroy',()=>{for(const g of [ground,front]) if(g.scene)g.destroy();});
  return v;
}
export function identityVisible(sl,view) {
  return !!(sl.ad && sl.hp>0 && sl.s?.active && sl.s.visible && !sl.hidden &&
    sl.x>=view.x-70 && sl.x<=view.right+70 && sl.y>=view.y-100 && sl.y<=view.bottom+100);
}
export function updateMobIdentity(scene,sl,time,schema,lowMotion=false) {
  if(!sl.ad||!schema)return;
  if(!identityVisible(sl,scene.cameras.main.worldView)){
    if(sl.identityVisual){sl.identityVisual.ground.setVisible(false);sl.identityVisual.front.setVisible(false);}
    return;
  }
  const v=sl.identityVisual||make(scene,sl), s=sl.s, g=v.ground,f=v.front;
  g.setVisible(true).setPosition(sl.x,sl.y).setDepth(sl.y-0.5).setAlpha(s.alpha);
  f.setVisible(true).setPosition(s.x,s.y).setDepth(sl.y+0.5).setAlpha(s.alpha);
  if(time<v.next)return;
  v.next=time+(lowMotion?150:80);
  v.moving=Math.hypot(sl.x-v.x,sl.y-v.y)>1;v.x=sl.x;v.y=sl.y;
  g.clear();f.clear();
  const w=Math.max(8,Math.min(55,s.displayWidth*0.45)), h=Math.max(12,Math.min(105,s.displayHeight*0.82)), cy=-h*0.52;
  const ph=lowMotion?v.phase:time/700+v.phase, pulse=0.5+0.5*Math.sin(ph), ad=sl.ad;
  const e=schema.elements[ad.element];
  // Element has a light secondary channel so it never uses a primary shape slot.
  if(e){
    const c=hex(e.rim);
    ring(g,c,.34,0,-1,w*2+5,8,1.5);
    switch(ad.element){
      case 'fire': for(let i=0;i<3;i++)dot(f,c,.72,(i-1)*w*.66,cy-((ph*7+i*11)%Math.max(12,h*.65)),1.5);break;
      case 'water': for(let i=0;i<2;i++)dot(f,c,.70,(i?1:-1)*w*.9,cy+((ph*8+i*8)%Math.max(8,h*.4)),1.6);break;
      case 'ice': for(let i of [-1,1])f.fillStyle(c,.65).fillTriangle(i*w,-1,i*(w+4),-1,i*w,-9);break;
      case 'lightning': line(f,c,.85,w-2,cy-6,w+4,cy-10);line(f,c,.85,w+4,cy-10,w+1,cy-2);break;
      case 'nature': for(let i of [-1,1])f.fillStyle(c,.65).fillTriangle(i*w,cy+4,i*(w+5),cy-1,i*w,cy-4);break;
      case 'earth': for(let i of [-1,1])rect(f,c,.7,i*(w+2)-2,-5-pulse*3,3,3);break;
      case 'light': ring(f,c,.30+pulse*.22,0,cy,w*2+4,h*.96,1);break;
      case 'dark': for(let i of [-1,1])dot(f,c,.40,i*w,cy-pulse*6,2.1);break;
    }
    if(['water','ice','light','dark'].includes(ad.element)){
      const q=(ph*.42)%1; if(q<.22){const y=cy-h*.30+q*h*2;line(f,c,.27,-w*.45,y,w*.44,y-4,1);}
    }
  }
  const active=t=>t.key!=='shielded'||sl.shield>0;
  if(v.ad!==ad||v.schema!==schema){v.ad=ad;v.schema=schema;v.traits=identityTraits(ad,schema);}
  const traits=v.traits.filter(active);
  const prim=traits.slice(0,schema.rules.max_primary_shapes);
  const accent=traits.slice(schema.rules.max_primary_shapes);
  for(const t of prim){
    const c=hex(t.color);
    switch(t.type){
      case 'edge_caps':for(let i of [-1,1]){f.fillStyle(c,.85).fillTriangle(i*w,cy-4,i*w,cy+7,i*(w-7),cy+2);line(f,0xcad1d8,.8,i*w,cy-4,i*(w-7),cy+2);}break;
      case 'hex_bubble':ring(f,c,.67,0,cy,w*2+10,h+8,1.6);ring(f,c,.18,0,cy,w*2+6,h+4,3);break;
      case 'afterimage':if(v.moving){for(let i of [-1,1])line(f,c,.42,i*w,cy-2,i*(w+7),cy-5,2);}else dot(f,c,.65,w-2,-5,1.8);break;
      case 'pulse_ring':ring(g,c,sl.hp < sl.maxHp ? .48+pulse*.25 : .34,0,-1,w*2+10,10,2);break;
      case 'double_shadow':ring(g,c,.7,0,1,w*2+10,12,2);ring(g,c,.5,0,1,w*2+3,7,2);break;
      case 'orbit_sigil':{const x=Math.cos(ph)*w,y=cy-4+Math.sin(ph)*5;f.lineStyle(1.5,c,.78).strokeRect(x-3,y-3,6,6);dot(f,c,.8,x,y,1.2);break;}
      case 'specular_glint':line(f,c,time<(sl.visualReflectUntil||0)?1:.68,w*.45,cy+4,w*.87,cy-5,2);line(f,c,.45,w*.26,cy+1,w*.47,cy-4);break;
      case 'eye_dot_and_tether':dot(f,c,.94,-w*.22,cy-5,1.7);dot(f,c,.94,w*.22,cy-5,1.7);break;
      case 'fissure_glow':{const a=sl.enraged ? .9 : .35;line(f,c,a,-w*.35,cy-5,w*.1,cy,2);line(f,c,a,w*.1,cy,w*.42,cy+9,2);break;}
      case 'spike_ring':for(let i of [-1,1])for(let j=0;j<2;j++)f.fillStyle(c,.85).fillTriangle(i*(w-1),cy+j*8-3,i*(w+6),cy+j*8-1,i*(w-1),cy+j*8+3);break;
      case 'seam_fracture':line(f,c,.9,-w*.6,cy-1,0,cy+3,1.7);line(f,c,.9,0,cy+3,w*.6,cy-2,1.7);break;
      case 'corner_brackets':for(let i of [-1,1]){line(f,c,.9,i*(w+3),-2,i*(w+3),-12,2.5);line(f,c,.9,i*(w+3),-2,i*(w-4),-2,2.5);}break;
    }
  }
  // Overflow traits keep a tiny accent, never another full shell/ring.
  accent.forEach((t,i)=>{const x=w-2-i*5,c=hex(t.color);if(i%2)f.fillStyle(c,.82).fillTriangle(x-2,-2,x+2,-2,x,-6);else f.lineStyle(1,c,.85).strokeRect(x-2,-6,4,4);});
  if(ad.absolute){line(g,0xf2d990,.85,-w*.65,3,w*.65,3,2);}
  if(time<(sl.visualShieldBreakUntil||0)){for(const i of [-1,1]){line(f,0x9cecff,.85,i*(w+2),cy-4,i*(w-3),cy+3,2);line(f,0x9cecff,.7,i*(w+1),cy+6,i*(w+5),cy+10,1.5);}}
  if(time<(sl.visualDrainUntil||0))ring(f,0xc83a4a,.65,0,cy,w*2+3,h*.8,1.3);
}
