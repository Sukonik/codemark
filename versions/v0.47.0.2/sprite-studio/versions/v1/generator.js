// CODEMARK Sprite Studio v1: original deterministic Canvas art, no external assets.
// Keep this module stable for existing recipes. All frames use the same foot anchor.
export const VERSION=1;
export const FRAME=96;
export const FAMILIES=['fighter','mage','dragon','fox','slime','golem'];
export const PALETTES={ember:['#e66b36','#ffd178','#793c36'],tide:['#328fbc','#8de9df','#294568'],forest:['#5c9851','#d6d779','#365747'],storm:['#7566c4','#b8dcff','#403b72'],royal:['#ac4569','#f9c775','#563358'],stone:['#8b919e','#e9d8b3','#484c60']};
export const ACTIONS=['idle','walk','attack'];
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const hex=(v,f)=>/^#[0-9a-f]{6}$/i.test(v||'')?v:f;
export function normalizeRecipe(r={}){
 const family=FAMILIES.includes(r.family)?r.family:'fighter',palette=Object.hasOwn(PALETTES,r.palette)?r.palette:'ember',p=PALETTES[palette];
 return {version:1,name:String(r.name||'Untitled').trim().slice(0,64)||'Untitled',family,palette,seed:Number.isFinite(+r.seed)?Math.trunc(+r.seed)>>>0:1,primary:hex(r.primary,p[0]),accent:hex(r.accent,p[1]),shade:hex(r.shade,p[2]),skin:hex(r.skin,'#edb989'),hair:hex(r.hair,'#302e40'),power:clamp(Number.isFinite(+r.power)?+r.power:50,0,100),detail:clamp(Number.isFinite(+r.detail)?+r.detail:70,0,100)};
}
function random(seed){let n=seed>>>0;return ()=>((n=(Math.imul(1664525,n)+1013904223)>>>0)/4294967296);}
const NAME={fighter:['Aster','Riven','Kairo','Solren','Ember Vale'],mage:['Veyra','Luneth','Aurelin','Nyra','Orin Star'],dragon:['Flarefin','Drakori','Cinderwing','Skyrift','Voltrake'],fox:['Fennix','Mosswhisk','Aqualune','Vesperpaw','Sparktail'],slime:['Foamy','Glimblob','Mirepop','Droplet','Jellyspark'],golem:['Gravik','Runeclad','Stoneheart','Ironroot','Obsidian']};
export function suggestedNames(r){r=normalizeRecipe(r);const list=NAME[r.family],i=r.seed%list.length;return [list[i],list[(i+1)%list.length],list[(i+3)%list.length]+' '+['Dawn','Vale','Tide','Flint'][r.seed%4]];}
export const EXAMPLES=[
 {name:'Kairo Sunstrike',family:'fighter',palette:'ember',seed:71,power:88,hair:'#292c3d'},
 {name:'Nyra Stormveil',family:'mage',palette:'storm',seed:44,power:75,hair:'#ded9f4'},
 {name:'Cinderwing',family:'dragon',palette:'ember',seed:12,power:65},
 {name:'Vesperpaw',family:'fox',palette:'tide',seed:18,power:55},
 {name:'Glimblob',family:'slime',palette:'forest',seed:51,power:46},
 {name:'Runeclad',family:'golem',palette:'stone',seed:32,power:80}
].map(normalizeRecipe);
const INK='#242b35';
function shape(c,fill,stroke,fn,width=1.45){c.beginPath();fn(c);if(fill){c.fillStyle=fill;c.fill();}if(stroke){c.lineWidth=width;c.strokeStyle=stroke;c.lineJoin='round';c.lineCap='round';c.stroke();}}
function poly(c,p,fill,stroke=INK,w=1.45){shape(c,fill,stroke,x=>{x.moveTo(...p[0]);for(const pt of p.slice(1))x.lineTo(...pt);x.closePath();},w);}
function oval(c,x,y,rx,ry,fill,stroke=INK,w=1.45){shape(c,fill,stroke,g=>g.ellipse(x,y,rx,ry,0,0,Math.PI*2),w);}
function line(c,p,col=INK,w=1.6){shape(c,null,col,x=>{x.moveTo(...p[0]);for(const pt of p.slice(1))x.lineTo(...pt);},w);}
function eye(c,x,y,accent,ang=0){c.save();c.translate(x,y);c.rotate(ang);oval(c,0,0,3,2.8,'#f7f5e8',INK,.75);oval(c,.5,.2,1.5,2,accent,INK,.55);oval(c,1,-.7,.65,.65,'#fff',null);c.restore();}
function gem(c,x,y,col){poly(c,[[x,y-4],[x+3,y],[x,y+4],[x-3,y]],col,INK,.8);}
function aura(c,r,a,f){if(r.power<60||a!=='attack')return;const q=1+f*.16;c.save();c.globalAlpha=.42;for(let i=0;i<7;i++){const x=10+i*7;poly(c,[[x,56],[x-3,41],[x+1,30-i%3*5],[x+3,46],[x+7,56]],r.accent,null);}c.restore();}
function human(c,r,a,f,rand){
 const mage=r.family==='mage',p=r.primary,t=r.accent,s=r.shade,skin=r.skin,h=r.hair;
 const step=a==='walk'?[0,3,0,-3][f]:0, swing=a==='attack'?[0,3,10,4][f]:0;
 // back hair/cape, legs and boots; fixed ground plane at y=57
 if(mage)poly(c,[[23,25],[40,25],[48,52],[39,56],[29,51],[18,56],[16,48]],s);
 poly(c,[[23,39],[31,40],[30+step,50],[29+step,55],[21+step,55],[21+step,51]],s);
 poly(c,[[32,40],[40,39],[42-step,51],[43-step,55],[35-step,55],[34-step,50]],s);
 poly(c,[[21+step,51],[29+step,51],[30+step,56],[19+step,56]],INK);
 poly(c,[[35-step,51],[42-step,51],[45-step,56],[35-step,56]],INK);
 // gloves and exaggerated but readable anime shoulders
 poly(c,[[23,27],[16,29],[13,39],[16,45],[22,43],[20,37],[25,33]],p);
 oval(c,17,43,3.5,3.5,skin);
 poly(c,[[39,27],[46,30],[47+swing*.5,38-swing*.55],[43+swing*.5,43-swing*.55],[39,37],[36,32]],p);
 oval(c,45+swing*.5,40-swing*.55,3.5,3.4,skin);
 poly(c,[[24,25],[39,25],[42,39],[39,44],[24,44],[21,39]],p);
 poly(c,[[23,27],[31,33],[39,27],[37,34],[31,38],[25,34]],t,INK,.9);
 poly(c,[[24,39],[39,39],[38,42],[25,42]],INK,null);
 gem(c,31.5,40.5,t);if(r.detail>45){line(c,[[25,36],[27,37]],s,1.5);line(c,[[35,36],[38,34]],s,1.5);}
 // spiky original hair silhouette, different seed variants
 const peak=rand()*3, side=rand()*4;
 poly(c,[[18,19],[17,12],[11,6],[22,9],[24,2+peak],[29,8],[35,1+side],[36,8],[45,4],[41,13],[47,16],[43,23],[37,25],[22,24]],h);
 oval(c,31,20,11,10,skin);
 poly(c,[[20,18],[21,11],[28,8],[33,13],[39,9],[42,17],[36,15],[32,20],[28,15],[24,19]],h,INK,1);
 line(c,[[22,18],[27,17]],INK,1.4);line(c,[[35,17],[40,18]],INK,1.4);
 eye(c,25.5,20.5,t,-.14);eye(c,36.5,20.5,t,.14);line(c,[[29,25],[33,25]],'#754d46',.9);
 if(mage){line(c,[[48+swing*.5,45-swing*.55],[54,14]],s,3.5);gem(c,54,13,t);oval(c,54,13,1.6,1.6,'#fff4cf',null);}
 else{poly(c,[[47+swing*.5,39-swing*.55],[52+swing*.35,25-swing*.5],[55+swing*.25,22-swing*.3],[56+swing*.25,27-swing*.3],[50+swing*.5,41-swing*.55]],'#e2e9eb',INK,1.2);line(c,[[45+swing*.5,38-swing*.55],[52+swing*.5,40-swing*.55]],t,2);}
}
function dragon(c,r,a,f,rand){
 const p=r.primary,t=r.accent,s=r.shade,wing= a==='walk'?[0,-4,0,4][f]:a==='attack'? -f*2:Math.sin(f*Math.PI/2)*2;
 poly(c,[[28,38],[12,27+wing],[5,13+wing],[20,17+wing],[29,26]],s);poly(c,[[36,36],[54,25+wing],[59,11+wing],[47,17+wing],[38,26]],s);
 poly(c,[[25,32],[15,25+wing],[12,18+wing],[23,23+wing]],t,INK,.8);poly(c,[[39,32],[51,24+wing],[54,18+wing],[43,22+wing]],t,INK,.8);
 poly(c,[[35,47],[49,50],[56,44],[58,38],[61,48],[55,55],[40,54]],p);
 oval(c,32,41,15,14,p);oval(c,30,45,8,9,t,INK,1);oval(c,22,52,6,4,s);oval(c,42,52,6,4,s);
 poly(c,[[19,21],[14,10],[22,13],[26,20]],t);poly(c,[[37,19],[44,9],[47,15],[42,24]],t);
 oval(c,32,27,17,13,p);oval(c,30,32,11,7,t);eye(c,23,24,s,-.18);eye(c,41,24,s,.18);
 oval(c,27,31,1,1,INK,null);oval(c,35,31,1,1,INK,null);line(c,[[27,36],[32,37],[37,35]],INK,1);
 if(r.detail>45){poly(c,[[28,15],[32,6+rand()*4],[35,15]],s);gem(c,32,19,t);line(c,[[26,41],[34,41]],s,.8);}
 if(a==='attack'&&f===2){oval(c,48,29,5,4,t,INK);oval(c,54,27,5,3,p,INK);}
}
function fox(c,r,a,f,rand){
 const p=r.primary,t=r.accent,s=r.shade,step=a==='walk'?[0,3,0,-3][f]:0;
 poly(c,[[37,43],[51,41],[55,27],[60,20],[61,39],[53,52],[39,53]],p);poly(c,[[55,28],[60,20],[61,39],[57,42],[53,37]],t);
 oval(c,33,43,14,11,s);oval(c,22+step,52,5,4,p);oval(c,41-step,52,5,4,p);
 poly(c,[[15,27],[10,7+rand()*3],[23,17],[28,27]],p);poly(c,[[37,26],[48,7+rand()*3],[49,28]],p);
 poly(c,[[14,13],[22,19],[19,24]],t,INK,.8);poly(c,[[46,13],[40,22],[46,24]],t,INK,.8);
 oval(c,31,30,19,14,p);
 poly(c,[[13,29],[22,30],[31,39],[41,30],[49,29],[43,40],[31,45],[19,39]],t,INK,1);
 eye(c,22,29,s,-.17);eye(c,40,29,s,.17);oval(c,31,35,2.6,1.5,INK,null);line(c,[[27,38],[31,39],[35,38]],INK,1);
 if(r.detail>45)gem(c,31,21,t);
}
function slime(c,r,a,f){
 const squash=a==='walk'?[0,3,-2,1][f]:[0,1,-1,0][f],p=r.primary,t=r.accent,s=r.shade;
 shape(c,p,INK,g=>{g.moveTo(10,49);g.bezierCurveTo(7,40,15,30-squash,21,26-squash);g.bezierCurveTo(29,17-squash,37,17-squash,43,27-squash);g.bezierCurveTo(50,34,56,42,54,49);g.quadraticCurveTo(52,56,32,56);g.quadraticCurveTo(13,56,10,49);});
 oval(c,25,29-squash,9,4,t,null);oval(c,18,36,3,2,'#ffffff',null);eye(c,24,42-squash,s);eye(c,40,42-squash,s);line(c,[[29,48],[32,50],[35,48]],INK,1.1);
 if(r.detail>45){oval(c,46,48,3,2,s,null);oval(c,16,49,2,1.5,s,null);}
}
function golem(c,r,a,f,rand){
 const p=r.primary,t=r.accent,s=r.shade,step=a==='walk'?[0,2,0,-2][f]:0,hit=a==='attack'?f*2:0;
 poly(c,[[19,40],[30,42],[27+step,56],[17+step,56]],s);poly(c,[[34,42],[45,40],[47-step,56],[37-step,56]],s);
 poly(c,[[14,24],[22,26],[20,43],[13,47],[7,41],[8,30]],p);poly(c,[[43,25],[53,26-hit],[58,39-hit],[51,46-hit],[43,41]],p);
 poly(c,[[21,23],[43,23],[48,36],[41,47],[22,47],[17,36]],p);poly(c,[[23,26],[40,26],[39,31],[26,31]],t,INK,1);gem(c,32,37,t);
 poly(c,[[23,11],[30,7+rand()*3],[40,10],[44,19],[38,27],[25,27],[20,19]],s);
 poly(c,[[23,17],[41,17],[38,22],[26,22]],INK);oval(c,28,19.5,2,1.5,t,null);oval(c,36,19.5,2,1.5,t,null);
 if(r.detail>45){line(c,[[22,33],[28,34],[26,40]],s,1.3);line(c,[[42,34],[38,36],[41,41]],s,1.3);gem(c,14,33,t);gem(c,50,33-hit,t);}
}
export function drawFrame(c,raw,action='idle',frame=0,size=FRAME){
 const r=normalizeRecipe(raw),a=ACTIONS.includes(action)?action:'idle',f=((Math.trunc(frame)%4)+4)%4,rand=random(r.seed);
 c.save();c.clearRect(0,0,size,size);c.scale(size/64,size/64);
 oval(c,32,57,20,3,'rgba(25,30,37,.18)',null);
 const bob=a==='idle'?[0,-1,0,1][f]:a==='attack'?[0,0,-1,0][f]:[0,-1,0,-1][f];
 c.translate(0,bob);aura(c,r,a,f);
 ({fighter:human,mage:human,dragon,fox,slime,golem}[r.family])(c,r,a,f,rand);
 c.restore();
}
export function makeSheet(raw,canvasFactory=()=>document.createElement('canvas')){
 const sheet=canvasFactory();sheet.width=FRAME*4;sheet.height=FRAME*3;
 const frame=canvasFactory();frame.width=frame.height=FRAME;const ctx=frame.getContext('2d'),out=sheet.getContext('2d');
 ACTIONS.forEach((a,row)=>{for(let i=0;i<4;i++){drawFrame(ctx,raw,a,i);out.drawImage(frame,i*FRAME,row*FRAME);}});return sheet;
}
export function registerSprite(scene,key,raw){
 const r=normalizeRecipe(raw);if(scene.textures.exists(key))return scene.textures.get(key);
 const texture=scene.textures.addCanvas(key,makeSheet(r));
 for(let row=0;row<ACTIONS.length;row++)for(let i=0;i<4;i++)texture.add(ACTIONS[row]+'_'+i,0,i*FRAME,row*FRAME,FRAME,FRAME);
 for(const action of ACTIONS){const id=key+':'+action;if(!scene.anims.exists(id))scene.anims.create({key:id,frames:Array.from({length:4},(_,i)=>({key,frame:action+'_'+i})),frameRate:action==='attack'?10:action==='walk'?8:4,repeat:action==='attack'?0:-1});}
 return texture;
}
export function integrationCode(raw){
 const r=normalizeRecipe(raw),key='studio_'+r.family+'_'+r.seed+'_'+r.name.toLowerCase().replace(/[^a-z0-9]+/g,'_').replace(/^_|_$/g,'');
 return "// In js/world.js (or a separate Phaser test scene)\nimport { registerSprite } from '../sprite-studio/generator.js';\n\n// In create():\nconst recipe = "+JSON.stringify(r,null,2)+";\nregisterSprite(this, "+JSON.stringify(key)+", recipe);\nconst sprite = this.add.sprite(100, 100, "+JSON.stringify(key)+", 'idle_0').setOrigin(0.5, 0.9).setDisplaySize(42, 42);\nsprite.play("+JSON.stringify(key+":idle")+");\n// Also available: "+key+":walk and "+key+":attack\n// Keep existing collision, world scale, NPC identity and combat rules.";
}
