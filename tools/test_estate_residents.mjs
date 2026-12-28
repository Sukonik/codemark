import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import * as G from '../js/state.js';
const dir=new URL('../data/',import.meta.url),data=Object.fromEntries(fs.readdirSync(dir).filter(f=>f.endsWith('.json')).map(f=>[f==='businesses.json'?'biz':f.slice(0,-5),JSON.parse(fs.readFileSync(new URL(f,dir),'utf8'))]));
G.setData(data);globalThis.localStorage={setItem(){},getItem(){return null;}};
const fresh=()=>G.setState(G.newState('Estate','Tester',{shape:'heater',division:'plain',c1:'#2453a6',c2:'#d9a933',charge:'hammer',marks:[]}));
const ids=data.followers.followers.filter(f=>data.npcs.npcs.some(n=>n.id===f.id)).slice(0,10).map(f=>f.id);
fresh();
// Every estate room schedule supports a full indoor household with distinct open tiles.
for(const h of G.interiors().filter(h=>h.estate)) {
 G.S.followers.waiting=Object.fromEntries(ids.map(id=>[id,G.homeDest(h)]));G.S.household.where=Object.fromEntries(ids.map(id=>[id,'in']));
 for(const hour of [0,7,10,13,17,20,23]){
  G.S.time.min=hour*60;
  const slots=ids.map(id=>G.residentSlot(id));assert.ok(slots.every(Boolean),h.name+' all indoor residents placed');
  assert.equal(new Set(slots.map(p=>p.x+','+p.y)).size,ids.length,h.name+' no shared tiles');
  for(const p of slots){const x=Math.floor(p.x/32),y=Math.floor(p.y/32);assert.equal(data.world.rows[y]?.[x],'P',h.name+' open floor');}
 }
}
const source=fs.readFileSync(new URL('../js/world.js',import.meta.url),'utf8');
const methods=source.slice(source.indexOf('  destSpots(destId) {'),source.indexOf('  indoorSpots(hm)'));
const wait=source.slice(source.indexOf('  waitSpot(id) {'),source.indexOf('  updateGiftedCompanions()'));
const follow=source.slice(source.indexOf('  updateFollowers(time) {'),source.indexOf('  followerKnock(chance)'));
const quests=source.slice(source.indexOf('  updateQuestNpcs() {'),source.indexOf('  checkTips()'));
const ctx={G,T:32,residentActivity:()=>({verb:'reading',sym:'x'})};
const scene=vm.runInNewContext('new (class {'+methods+wait+follow+quests+'})()',ctx);
const world=data.world,north=world.north.rows;
scene.free=(px,py)=>{const x=Math.floor(px/32),y=Math.floor(py/32),c=y<0?north[y+north.length]?.[x]:world.rows[y]?.[x];if(!c||'H~^'.includes(c))return false;return !world.buildings.some(b=>x>=b.x&&x<b.x+b.w&&y>=b.y&&y<b.y+b.h);};
scene.allSigns=()=>[];scene.allyContext=()=>({});scene.float=()=>{};scene.trail=[];scene.npcs=[];
for(const estate of ['jenna_larkwood','gia_rosavelle','rena_hartwell']){
 fresh();G.grantEstate(estate);scene.homeSpotsCache={};
 const h=G.homeFor(estate),dest=G.homeDest(h);
 G.S.followers.waiting=Object.fromEntries(ids.slice(0,5).map(id=>[id,dest]));G.S.household.where=Object.fromEntries(ids.slice(0,5).map(id=>[id,'out']));
 const pts=ids.slice(0,5).map(id=>scene.waitSpot(id));
 assert.equal(new Set(pts.map(p=>p.x+','+p.y)).size,5,estate+' unique exterior slots');
 for(const pt of pts)assert.ok(scene.free(pt.x,pt.y),estate+' exterior slot clear');
 const residents=G.residentsOf(h);assert.ok(residents.every(r=>G.residentLocation(r.id).includes('Outside')));
}
// Enough distinct exterior capacity for five residents plus eight waiting pets.
for(const h of G.interiors().filter(h=>h.estate)){
 fresh();G.grantEstate(h.estate);scene.homeSpotsCache={};scene.npcs=[];
 const spots=scene.destSpots(G.homeDest(h));assert.ok(spots.length>=13,h.name+' has clear exterior capacity: '+spots.length);
}
// New nearby occupants and signs are excluded when placement is refreshed.
fresh();G.grantEstate('jenna_larkwood');scene.homeSpotsCache={};
const testDest='estate:jenna_larkwood',initial=scene.destSpots(testDest);
scene.npcs=[{id:'unrelated',s:{visible:true,x:initial[0].x,y:initial[0].y}}];
scene.allSigns=()=>[{x:Math.floor(initial[1].x/32),y:Math.floor(initial[1].y/32)}];scene.homeSpotsCache={};
const clear=scene.destSpots(testDest);assert.ok(clear.length>=5);
assert.ok(clear.every(p=>Math.hypot(p.x-initial[0].x,p.y-initial[0].y)>=42));
scene.npcs=[];scene.allSigns=()=>[];
// Larkwood: indoor residents do not consume garden positions; adding a resident updates the roster.
fresh();G.grantEstate('jenna_larkwood');const h=G.homeFor('jenna_larkwood'),dest=G.homeDest(h);scene.homeSpotsCache={};
G.S.followers.waiting=Object.fromEntries(ids.map(id=>[id,dest]));G.S.household.where=Object.fromEntries(ids.map((id,i)=>[id,i<5?'in':'out']));
assert.equal(scene.destMates(dest).filter(id=>ids.includes(id)).length,5);
const node=id=>{const sp={x:0,y:0,visible:false,alpha:0,setPosition(x,y){this.x=x;this.y=y;return this;},setDepth(){return this;},setVisible(v){this.visible=v;return this;},setAlpha(a){this.alpha=a;return this;},setAngle(){return this;}};return{id,name:id,s:sp,hideFlag:'away',x:1,y:1,rx:100,ry:100};};
scene.npcs=ids.map(node);G.S.flags.away=true;G.S.pos={x:0,y:0};scene.updateQuestNpcs();assert.ok(scene.npcs.every(n=>n.s.visible));
scene.updateFollowers(1000);
for(const n of scene.npcs){assert.ok(n.s.visible&&n.s.alpha===1);assert.equal(n.rx,undefined);}
G.S.household.activity[ids[0]]='nap';scene.updateFollowers(2000);assert.equal(G.residentSlot(ids[0]).room,'Bedroom');assert.match(G.residentLocation(ids[0]),/Bedroom/);
const packet=G.toPacket();G.setState(G.fromPacket(JSON.parse(JSON.stringify(packet))));assert.equal(G.residentWhere(ids[0]),'in');assert.ok(G.residentSlot(ids[0]));
console.log('Estate residents: every estate indoor capacity, Larkwood outdoor slots, visibility, activity changes and save reload passed.');
