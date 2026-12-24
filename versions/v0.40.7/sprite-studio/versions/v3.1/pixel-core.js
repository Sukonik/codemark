// CODEMARK native pixel renderer. All colors are opaque, fixed palette; no Canvas antialiasing.
export const SIZES=['16x16','24x24','32x32','48x48','64x64'];
export const VIEWS=['Top-Down 3/4','Side-Scroller','Isometric','Front-Facing'];
export const RATIOS=['1:2','1:3','1:5'];
export const OUTLINES=['None','Pure Black','Selective Colored (Sel-Out)','Double-Outline'];
export const SHADES=['Flat','Cel-Shaded','2-Tone Dithered','Soft Hue-Shifted'];
export const PRESETS=[
{preset_name:'Elemental Companion',canvas_size:'32x32',perspective:'Top-Down 3/4',head_to_body_ratio:'1:2',outline_style:'Selective Colored (Sel-Out)',palette_max_colors:12,shading_technique:'Cel-Shaded',primary_silhouette_hook:'Compact creature with a readable elemental crest',animation_frames:{idle:4,walk:4,action:6}},
{preset_name:'Armored Evolution',canvas_size:'64x64',perspective:'Top-Down 3/4',head_to_body_ratio:'1:3',outline_style:'Selective Colored (Sel-Out)',palette_max_colors:24,shading_technique:'Soft Hue-Shifted',primary_silhouette_hook:'Angular armor, horns and contrasting organic plates',animation_frames:{idle:4,walk:6,action:8}},
{preset_name:'Aura Martial Artist',canvas_size:'48x48',perspective:'Front-Facing',head_to_body_ratio:'1:5',outline_style:'Pure Black',palette_max_colors:16,shading_technique:'Cel-Shaded',primary_silhouette_hook:'Spiked hair, wide stance and concentrated aura',animation_frames:{idle:4,walk:6,action:10}},
{preset_name:'Agile Shinobi',canvas_size:'48x48',perspective:'Side-Scroller',head_to_body_ratio:'1:5',outline_style:'Selective Colored (Sel-Out)',palette_max_colors:16,shading_technique:'Cel-Shaded',primary_silhouette_hook:'Trailing scarf, band and low agile stance',animation_frames:{idle:4,walk:8,action:8}},
{preset_name:'Royal War Fantasy',canvas_size:'64x64',perspective:'Top-Down 3/4',head_to_body_ratio:'1:5',outline_style:'Selective Colored (Sel-Out)',palette_max_colors:24,shading_technique:'Soft Hue-Shifted',primary_silhouette_hook:'Layered armor, long cape and distinctive bow or polearm',animation_frames:{idle:4,walk:6,action:8}}
];
const choice=(v,a,d)=>a.includes(v)?v:d,integer=(v,a,b,d)=>Number.isFinite(+v)?Math.max(a,Math.min(b,Math.round(+v))):d;
export function normalizePreset(p={}){p=p||{};const d=PRESETS.find(x=>x.preset_name===p.preset_name)||PRESETS[4];return {preset_name:String(p.preset_name||d.preset_name).slice(0,80),canvas_size:choice(p.canvas_size,SIZES,d.canvas_size),perspective:choice(p.perspective,VIEWS,d.perspective),head_to_body_ratio:choice(p.head_to_body_ratio,RATIOS,d.head_to_body_ratio),outline_style:choice(p.outline_style,OUTLINES,d.outline_style),palette_max_colors:integer(p.palette_max_colors,4,32,d.palette_max_colors),shading_technique:choice(p.shading_technique,SHADES,d.shading_technique),primary_silhouette_hook:String(p.primary_silhouette_hook||d.primary_silhouette_hook).slice(0,180),animation_frames:{idle:integer(p.animation_frames?.idle,1,12,d.animation_frames.idle),walk:integer(p.animation_frames?.walk,1,12,d.animation_frames.walk),action:integer(p.animation_frames?.action,1,12,d.animation_frames.action)}};}
export const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
export const hex=a=>'#'+a.map(v=>Math.max(0,Math.min(255,Math.round(v))).toString(16).padStart(2,'0')).join('');
export const mix=(a,b,t)=>hex(rgb(a).map((v,i)=>v+(rgb(b)[i]-v)*t));
export const seeded=seed=>{let s=seed>>>0;return ()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296);};
export function colors(r){const p=r.preset,base=r.primary,accent=r.accent,hair=r.hair,skin=r.skin;const black=p.outline_style==='Pure Black'||p.outline_style==='Double-Outline'?'#000000':'#202b3b';const dark=mix(base,'#20243d',.48),light=mix(base,'#fff3cd',.38);return {ink:black,base,accent,skin,hair,shadow:dark,light,skinShadow:mix(skin,'#975069',.30),skinLight:mix(skin,'#fff3dc',.37),hairLight:mix(hair,'#91a1b1',.25),hairDark:mix(hair,'#1b1835',.4),metal:'#b8ced8',metalShadow:'#566e8a',metalLight:'#f0f2df',gold:'#e6bc65',wood:'#8b5840',white:'#fff4de',eye:'#22304a',purple:'#9167c9',red:'#de6559'};}
export class Pixel {
 constructor(n){this.n=n;this.a=Array(n*n).fill(null);}
 set(x,y,col){x=Math.round(x);y=Math.round(y);if(x>=0&&y>=0&&x<this.n&&y<this.n)this.a[y*this.n+x]=col;}
 rect(x,y,w,h,col){for(let j=Math.ceil(y);j<y+h;j++)for(let i=Math.ceil(x);i<x+w;i++)this.set(i,j,col);}
 poly(pts,col){const minX=Math.max(0,Math.floor(Math.min(...pts.map(p=>p[0])))),maxX=Math.min(this.n-1,Math.ceil(Math.max(...pts.map(p=>p[0])))),minY=Math.max(0,Math.floor(Math.min(...pts.map(p=>p[1])))),maxY=Math.min(this.n-1,Math.ceil(Math.max(...pts.map(p=>p[1]))));for(let y=minY;y<=maxY;y++)for(let x=minX;x<=maxX;x++){let inside=false;for(let i=0,j=pts.length-1;i<pts.length;j=i++){const [xi,yi]=pts[i],[xj,yj]=pts[j];if((yi>y+.5)!==(yj>y+.5)&&x+.5<(xj-xi)*(y+.5-yi)/(yj-yi)+xi)inside=!inside;}if(inside)this.set(x,y,col);}}
 ellipse(x,y,rx,ry,col){if(rx<=0||ry<=0)return;for(let j=Math.floor(y-ry);j<=Math.ceil(y+ry);j++)for(let i=Math.floor(x-rx);i<=Math.ceil(x+rx);i++)if(((i+.5-x)/rx)**2+((j+.5-y)/ry)**2<=1)this.set(i,j,col);}
 line(x1,y1,x2,y2,col,w=1){const len=Math.max(1,Math.ceil(Math.hypot(x2-x1,y2-y1)*1.4));for(let i=0;i<=len;i++){let x=x1+(x2-x1)*i/len,y=y1+(y2-y1)*i/len;if(w<=1)this.set(x,y,col);else this.ellipse(x,y,w/2,w/2,col);}}
}
export function surface(n){const px=new Pixel(n),s=n/64;return {px,P:(a,c)=>px.poly(a.map(([x,y])=>[x*s,y*s]),c),E:(x,y,w,h,c)=>px.ellipse(x*s,y*s,w*s,h*s,c),R:(x,y,w,h,c)=>px.rect(x*s,y*s,w*s,h*s,c),L:(x,y,xx,yy,c,w=1)=>px.line(x*s,y*s,xx*s,yy*s,c,Math.max(1,w*s))};}
// Edge outline in native pixel grid, preserve minimum one-pixel transparent margin.
// Palette cap is real: frequency-aware deterministic quantization with protected edge color.
export function finish(px,r){const p=r.preset,n=px.n,C=colors(r),orig=px.a.slice();
if(p.outline_style!=='None'){for(let y=1;y<n-1;y++)for(let x=1;x<n-1;x++){const i=y*n+x;if(orig[i])continue;const near=[orig[i-1],orig[i+1],orig[i-n],orig[i+n]].find(Boolean);if(near)px.a[i]=p.outline_style==='Selective Colored (Sel-Out)'?mix(near,C.ink,.72):C.ink;}
if(p.outline_style==='Double-Outline'){const prev=px.a.slice();for(let y=1;y<n-1;y++)for(let x=1;x<n-1;x++){const i=y*n+x;if(!prev[i]&&[prev[i-1],prev[i+1],prev[i-n],prev[i+n]].some(Boolean))px.a[i]=C.shadow;}}}
if(p.shading_technique==='Flat'){const m=new Map([[C.light,C.base],[C.shadow,C.base],[C.skinShadow,C.skin],[C.skinLight,C.skin],[C.hairLight,C.hair],[C.hairDark,C.hair],[C.metalShadow,C.metal],[C.metalLight,C.metal]]);px.a=px.a.map(c=>m.get(c)||c);}
else if(p.shading_technique==='2-Tone Dithered'){for(let y=1;y<n-1;y++)for(let x=1;x<n-1;x++){const i=y*n+x;if(px.a[i]===C.shadow&&(x+y)%2===0)px.a[i]=C.base;}}
else if(p.shading_technique==='Soft Hue-Shifted'){px.a=px.a.map(c=>c===C.shadow?mix(C.shadow,'#6e589d',.24):c===C.light?mix(C.light,'#ffdc9b',.2):c);}
for(let i=0;i<n;i++){px.a[i]=null;px.a[(n-1)*n+i]=null;px.a[i*n]=null;px.a[i*n+n-1]=null;}
const freq=new Map();for(const c of px.a)if(c)freq.set(c,(freq.get(c)||0)+1);
let pal=[...freq].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0])).map(a=>a[0]);const cap=p.palette_max_colors;if(pal.length>cap){const keep=[...new Set([C.ink,r.primary,r.accent].filter(c=>freq.has(c)))];for(const c of pal)if(keep.length<cap&&!keep.includes(c))keep.push(c);pal=keep;const cache=new Map();for(const c of freq.keys()){if(pal.includes(c)){cache.set(c,c);continue;}const a=rgb(c);cache.set(c,pal.reduce((best,b)=>{const d=rgb(b).reduce((s,x,i)=>s+(x-a[i])**2,0);return d<best.d?{c:b,d}:best;},{c:pal[0],d:Infinity}).c);}px.a=px.a.map(c=>c?cache.get(c):null);}
return px;}
export function drawPixels(ctx,px){ctx.clearRect(0,0,px.n,px.n);for(let y=0;y<px.n;y++){for(let x=0;x<px.n;){const c=px.a[y*px.n+x];let end=x+1;while(end<px.n&&px.a[y*px.n+end]===c)end++;if(c){ctx.fillStyle=c;ctx.fillRect(x,y,end-x,1);}x=end;}}}
