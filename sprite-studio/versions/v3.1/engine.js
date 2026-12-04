import * as old from '../v3/engine.js';
import {PRESETS,normalizePreset,surface,finish,drawPixels,seeded,rgb} from './pixel-core.js';
import {human} from './characters.js';
import {creature} from '../v4/creatures.js';
export {PRESETS,normalizePreset};
export const PALETTES=old.PALETTES;
export const HUMAN_OPTIONS={body:['slender','athletic','broad'],hairstyle:['swept','spiky','bob','long','braid','ponytail','buzz','waves'],outfit:['plate armor','dragon armor','royal robe','battle mage','shinobi','martial gi','ranger leather','captain coat','smith apron','traveler tunic'],equipment:['sword','axe','staff','bow','dagger','hammer','dual blades','polearm','none'],accessory:['none','cape','scarf','circlet','earrings','headband'],expression:['confident','calm','fierce','smile'],face:['angular','soft','mature']};
export const MOB_OPTIONS={rank:['mini','normal','elite','boss'],build:['lean','balanced','massive'],eyes:['cute','fierce','glowing'],horns:['none','small','large'],wings:['none','bat','feathered'],tail:['normal','spiked'],armor:['none','plated'],element:['none','fire','water','earth','wind','lightning','frost','poison','light','void']};
const NPCS=[
['tova','Tova Grimsdottir','female','ember','#b95d35','braid','athletic','plate armor','axe','none','fierce'],
['kaia','Kaia Marlowe','female','tide','#253744','long','athletic','captain coat','dual blades','earrings','confident'],
['ines','Ines Calloway','female','forest','#865c37','ponytail','slender','ranger leather','none','scarf','smile'],
['orrin','Orrin Slate','male','stone','#77716a','swept','broad','smith apron','none','none','calm'],
['maribel','Maribel Riddim','female','royal','#49363e','waves','athletic','captain coat','none','scarf','smile'],
['georgy','Georgy','male','forest','#48382f','buzz','broad','traveler tunic','none','none','smile'],
['pell','Pell Marrow','male','tide','#d9d8cc','long','slender','battle mage','staff','circlet','calm'],
['gorran','Gorran Flint','male','stone','#776b5b','swept','broad','royal robe','staff','cape','calm'],
['jarek','Jarek Tidewell','male','tide','#4d3935','buzz','athletic','smith apron','hammer','headband','confident'],
['wren','Wren Halloway','female','forest','#a16642','braid','slender','ranger leather','bow','scarf','calm'],
['mara','Mara','female','tide','#534034','bob','slender','traveler tunic','none','earrings','smile'],
['oren','Oren the traveler','male','storm','#504a49','swept','athletic','ranger leather','none','cape','calm'],
['bram','Bram','male','wood','#74472f','buzz','broad','smith apron','none','none','smile'],
['dot','Dot','female','royal','#653944','ponytail','slender','captain coat','none','scarf','smile'],
['ronan','Ronan Blacktide','male','void','#252d41','long','athletic','captain coat','sword','cape','fierce'],
['mags','Mags Copperpot','female','wood','#b46b3b','waves','broad','traveler tunic','none','earrings','smile']];
const hero=[
['sunblade','Sunblade Knight','ember','plate armor','sword','cape','spiky'],
['ranger','Wayfinder Ranger','forest','ranger leather','bow','scarf','ponytail'],
['mage','Starfall Mage','storm','battle mage','staff','circlet','long'],
['duelist','Coral Duelist','tide','captain coat','dual blades','earrings','bob'],
['smith','Ironheart Smith','stone','smith apron','hammer','headband','buzz'],
['bard','Island Bard','royal','captain coat','none','scarf','waves'],
['monk','Sun Fist','ember','martial gi','none','headband','spiky'],
['shinobi','Mist Shinobi','void','shinobi','dagger','headband','swept'],
['lancer','Crown Lancer','royal','dragon armor','polearm','cape','braid'],
['noble','Moon Court Noble','foam','royal robe','none','circlet','long'],
['traveler','Coastal Traveler','wood','traveler tunic','none','scarf','swept'],
['warden','Frost Warden','stone','plate armor','axe','cape','waves']];
const families=[
['slimes','Slime Kingdom','green:Green Slime:forest:none,foam:Foamy:foam:water,electric:Jellyspark:storm:lightning,toxic:Gloom Slime:toxic:poison,fire:Ember Slime:ember:fire,frost:Frost Slime:tide:frost,royal:Crowned Slime:royal:light,shadow:Void Slime:void:void'],
['trolls','Trolls & giants','cave:Cave Troll:stone:earth,forest:Forest Troll:forest:earth,magma:Magma Troll:ember:fire,ice:Frost Giant:foam:frost'],
['monkeys','Monkeys & apes','capuchin:Capuchin Scout:wood:none,mandrill:Mandrill Guardian:royal:none,silverback:Silverback:stone:earth,spider:Spider Monkey:void:none'],
['wolves','Wolves','gray:Gray Wolf:stone:none,frost:Frost Wolf:foam:frost,shadow:Shadow Wolf:void:void,ember:Ember Wolf:ember:fire,storm:Thunder Wolf:storm:lightning'],
['dragons','Dragons & wyverns','fire:Cinder Drake:ember:fire,water:Tide Dragon:tide:water,forest:Emerald Drake:forest:earth,storm:Storm Dragon:storm:lightning,void:Void Wyvern:void:void'],
['golems','Golems','stone:Stone Golem:stone:earth,crystal:Crystal Golem:storm:light,moss:Moss Golem:forest:earth,iron:Iron Guardian:stone:none'],
['marine','Marine monsters','sea:Sea Serpent:tide:water,kraken:Giant Kraken:royal:water,venom:Venom Serpent:toxic:poison,leviathan:Leviathan:void:void'],
['beasts','Wild beasts','fox:Amber Fox:ember:none,boar:Wild Boar:wood:none,sabre:Sabre Cat:wood:none,lynx:Snow Lynx:foam:frost'],
['spiders','Spiders','gloom:Gloom Spider:void:poison,forest:Forest Spider:forest:none,crystal:Crystal Spider:storm:light'],
['insects','Insects','beetle:Horn Beetle:forest:none,moth:Moon Moth:foam:light,scarab:Royal Scarab:royal:earth'],
['bats','Bats','cave:Cave Bat:storm:none,night:Night Bat:void:void'],
['spirits','Spirits','wisp:Spirit Wisp:foam:light,ember:Ember Wisp:ember:fire,void:Void Spirit:void:void'],
['minis','Mini bestiary','midge:Glow Midge:storm:light,sprout:Sprout Sprite:forest:earth,imp:Little Imp:ember:fire,pebble:Pebbleling:stone:none,micro:Micro Monster:royal:none']
].map(([id,title,s])=>[id,title,s.split(',').map(x=>x.split(':'))]);
export const GROUPS=[['npc','Named CODEMARK NPCs',NPCS.map(x=>[x[0],x[1],x[3]])],['male','Male characters',hero.map(x=>x.slice(0,3))],['female','Female characters',hero.map(x=>x.slice(0,3))],...families];
const has=(v,a)=>a.includes(v),pick=(v,a,d)=>has(v,a)?v:d,hex=(v,d)=>typeof v==='string'&&/^#[0-9a-f]{6}$/i.test(v)?v.toLowerCase():d;
const limit=(v,d)=>Number.isFinite(+v)?Math.max(0,Math.min(100,+v)):d;
export const isHuman=r=>['npc','male','female'].includes(r.category);
function humanPreset(r){const p=r.outfit==='martial gi'?PRESETS[2]:r.outfit==='shinobi'?PRESETS[3]:PRESETS[4];return {...p,primary_silhouette_hook:r.hairstyle+' hair, '+r.outfit+', '+(['cape','scarf'].includes(r.accessory)?'flowing '+r.accessory:['long','braid','ponytail','waves'].includes(r.hairstyle)?'swaying hair tail':'flowing sash')+' and '+r.equipment};}
function mobPreset(r){const p=r.rank==='mini'?{...PRESETS[0],canvas_size:'16x16',palette_max_colors:8,animation_frames:{idle:3,walk:4,action:4}}:r.rank==='boss'||r.rank==='elite'?PRESETS[1]:PRESETS[0];return {...p,primary_silhouette_hook:r.build+' '+r.category+' with '+r.element+' motif and '+r.horns+' horns'};}
export function normalizeRecipe(raw={}){raw=raw||{};if([1,2,3].includes(raw.version))return old.normalizeRecipe(raw);const g=GROUPS.find(x=>x[0]===raw.category)||GROUPS[1],v=g[2].find(x=>x[0]===raw.variant)||g[2][0],n=NPCS.find(x=>g[0]==='npc'&&x[0]===v[0]),h=hero.find(x=>x[0]===v[0])||hero[0],palette=Object.hasOwn(PALETTES,raw.palette)?raw.palette:v[2],p=PALETTES[palette],seed=Number.isFinite(+raw.seed)?Math.trunc(+raw.seed)>>>0:1;
const r={version:raw.version===4?4:'3.1',category:g[0],variant:v[0],name:String(raw.name||v[1]).trim().slice(0,64)||v[1],palette,seed,primary:hex(raw.primary,p[0]),accent:hex(raw.accent,p[1]),shade:hex(raw.shade,p[2]),skin:hex(raw.skin,'#e9b48d'),hair:hex(raw.hair,n?n[4]:'#343746'),power:limit(raw.power,75),detail:limit(raw.detail,90)};
if(isHuman(r)){r.gender=n?n[2]:g[0];const defs={body:n?n[6]:r.gender==='female'?'slender':'athletic',hairstyle:n?n[5]:h[6],outfit:n?n[7]:h[3],equipment:n?n[8]:h[4],accessory:n?n[9]:h[5],expression:n?n[10]:'confident',face:n&&['orrin','georgy','bram','gorran'].includes(n[0])?'mature':r.gender==='female'?'soft':'angular'};for(const k of Object.keys(HUMAN_OPTIONS))r[k]=pick(raw[k],HUMAN_OPTIONS[k],defs[k]);r.preset=normalizePreset(raw.preset||humanPreset(r));}
else{const defs={rank:g[0]==='minis'?'mini':['kraken','leviathan'].includes(v[0])?'boss':'normal',build:['trolls','golems'].includes(g[0])?'massive':'balanced',eyes:['slimes','minis','monkeys'].includes(g[0])?'cute':'fierce',horns:g[0]==='dragons'?'large':'none',wings:g[0]==='dragons'||g[0]==='bats'?'bat':'none',tail:'normal',armor:g[0]==='golems'?'plated':'none',element:v[3]||'none'};for(const k of Object.keys(MOB_OPTIONS))r[k]=pick(raw[k],MOB_OPTIONS[k],defs[k]);r.preset=normalizePreset(raw.preset||mobPreset(r));}
return r;}
export const EXAMPLES=GROUPS.flatMap(([category,title,vs])=>vs.map(([variant,name,palette],i)=>normalizeRecipe({version:['npc','male','female'].includes(category)?'3.1':4,category,variant,name,palette,seed:87+i*17,...(['male','female'].includes(category)?{name:(category==='female'?['Aurelia','Nyra','Seren','Vera','Astrid','Lysette','Sigrun','Maeve','Valeria','Luneth','Ines','Zainab']:['Aren','Kairo','Soren','Valen','Darian','Lucan','Tariq','Riven','Nikos','Oren','Brennan','Roderic'])[i]+' · '+name,skin:['#edbf9e','#ad7653','#dca47d','#885a45'][i%4],hair:['#293b4e','#ac5135','#d6c6aa','#432e3b','#6c4e38'][i%5]}:{})})));
export const validRecipe=r=>!!r&&([1,2,3].includes(r.version)?old.validRecipe(r):['3.1',4].includes(r.version)&&GROUPS.some(g=>g[0]===r.category&&g[2].some(v=>v[0]===r.variant)));
export function layout(raw){const r=normalizeRecipe(raw);if([1,2,3].includes(r.version)){const l=old.layout(r);return {...l,counts:Object.fromEntries(l.actions.map(a=>[a,l.frames]))};}const counts=r.preset.animation_frames;return {size:parseInt(r.preset.canvas_size),actions:['idle','walk','action'],counts,frames:Math.max(...Object.values(counts))};}
export function raster(raw,a='idle',f=0){const r=normalizeRecipe(raw),l=layout(r);if([1,2,3].includes(r.version))throw Error('Legacy Canvas renderer');a=l.actions.includes(a)?a:'idle';const count=l.counts[a];f=((Math.trunc(f)%count)+count)%count;const s=surface(l.size);(isHuman(r)?human:creature)(s,r,a,f,count);return finish(s.px,r);}
// One palette for all frames, including moving effects. Cache only the active recipe and two recent ones.
const cache=new Map();
export function frameSet(raw){const r=normalizeRecipe(raw),key=JSON.stringify(r);if(cache.has(key))return cache.get(key);const l=layout(r),frames={};const freq=new Map();for(const a of l.actions){frames[a]=Array.from({length:l.counts[a]},(_,i)=>raster(r,a,i));for(const px of frames[a])for(const c of px.a)if(c)freq.set(c,(freq.get(c)||0)+1);}
const sorted=[...freq].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0])).map(x=>x[0]),pal=[...new Set([r.primary,r.accent,'#000000'].filter(c=>freq.has(c)))];for(const c of sorted)if(pal.length<r.preset.palette_max_colors&&!pal.includes(c))pal.push(c);
const remap=new Map();for(const c of sorted){const x=rgb(c);remap.set(c,pal.includes(c)?c:pal.reduce((best,b)=>{const d=rgb(b).reduce((s,v,i)=>s+(v-x[i])**2,0);return d<best.d?{c:b,d}:best;},{c:pal[0],d:Infinity}).c);}
for(const fs of Object.values(frames))for(const px of fs)px.a=px.a.map(c=>c?remap.get(c):null);
const out={frames,palette:pal};cache.set(key,out);if(cache.size>3)cache.delete(cache.keys().next().value);return out;}
export function drawFrame(ctx,raw,a='idle',f=0){const r=normalizeRecipe(raw);if([1,2,3].includes(r.version))return old.drawFrame(ctx,r,a,f);const fs=frameSet(r).frames;const list=fs[a]||fs.idle;drawPixels(ctx,list[((Math.trunc(f)%list.length)+list.length)%list.length]);}
export function makeSheet(raw,factory=()=>document.createElement('canvas')){const r=normalizeRecipe(raw);if([1,2,3].includes(r.version))return old.makeSheet(r,factory);const l=layout(r),sheet=factory(),frame=factory();sheet.width=l.frames*l.size;sheet.height=l.actions.length*l.size;frame.width=frame.height=l.size;const c=frame.getContext('2d'),out=sheet.getContext('2d');const fs=frameSet(r).frames;l.actions.forEach((a,row)=>{for(let i=0;i<l.counts[a];i++){drawPixels(c,fs[a][i]);out.drawImage(frame,i*l.size,row*l.size);}});return sheet;}
export function registerSprite(scene,key,raw){const r=normalizeRecipe(raw);if([1,2,3].includes(r.version))return old.registerSprite(scene,key,r);if(scene.textures.exists(key))return scene.textures.get(key);const l=layout(r),t=scene.textures.addCanvas(key,makeSheet(r));l.actions.forEach((a,row)=>{for(let i=0;i<l.counts[a];i++)t.add(a+'_'+i,0,i*l.size,row*l.size,l.size,l.size);const id=key+':'+a;if(!scene.anims.exists(id))scene.anims.create({key:id,frames:Array.from({length:l.counts[a]},(_,i)=>({key,frame:a+'_'+i})),frameRate:a==='action'?12:a==='walk'?8:4,repeat:a==='action'?0:-1});});return t;}
export function manifest(raw){const r=normalizeRecipe(raw),l=layout(r);return {recipe:r,frameWidth:l.size,frameHeight:l.size,columns:l.frames,rows:l.actions.map((action,row)=>({action,row,frames:l.counts[action],fps:action==='action'||action==='attack'?12:action==='walk'?8:4})),origin:[.5,.92]};}
export function integrationCode(raw){const r=normalizeRecipe(raw);if([1,2,3].includes(r.version))return old.integrationCode(r);const key=JSON.stringify('studio_'+String(r.version).replace('.','_')+'_'+r.category+'_'+r.variant+'_'+r.seed+'_'+r.name.toLowerCase().replace(/[^a-z0-9]+/g,'_'));return "import { registerSprite } from '../sprite-studio/versions/"+(r.version===4?'v4':'v3.1')+"/engine.js';\n\n// In scene.create():\nconst recipe = "+JSON.stringify(r,null,2)+";\nregisterSprite(this, "+key+", recipe);\nconst sprite = this.add.sprite(100,100,"+key+", 'idle_0').setOrigin(0.5,0.92);\nsprite.play("+key.slice(0,-1)+":idle\""+");\n// Scale art independently of gameplay. action = attack visual; keep hitboxes and existing NPC IDs.";}
export function suggestedNames(raw){const r=normalizeRecipe(raw);if([1,2,3].includes(r.version))return old.suggestedNames(r);if(r.category==='npc')return [r.name];const names=['Dawn','Star','Ember','Moon','Tide','Iron','Vale'];const v=GROUPS.find(g=>g[0]===r.category)[2].find(x=>x[0]===r.variant)[1];return [v,names[r.seed%7]+' '+v,v+' of the Crown'];}
export function changeLayer(raw,key,value){const r=normalizeRecipe({...raw,[key]:value});if(![1,2,3].includes(r.version)){const def=isHuman(r)?humanPreset(r):mobPreset(r);r.preset=key==='rank'?normalizePreset(def):{...r.preset,primary_silhouette_hook:def.primary_silhouette_hook};}return r;}
export function shuffle(raw){const r=normalizeRecipe(raw),seed=(r.seed+Math.floor(Math.random()*4294967295))>>>0,random=seeded(seed),opts=isHuman(r)?HUMAN_OPTIONS:MOB_OPTIONS,patch=Object.fromEntries(Object.entries(opts).map(([k,v])=>[k,v[Math.floor(random()*v.length)]]));if(r.category==='npc')return normalizeRecipe({...r,seed});const n=normalizeRecipe({...r,...patch,seed,preset:undefined});return {...n,name:suggestedNames(n)[1]};}
