import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { TerrainStream, terrainPlan } from '../js/terrain-stream.js';
const world=JSON.parse(fs.readFileSync(new URL('../data/world.json',import.meta.url),'utf8'));
const items=JSON.parse(fs.readFileSync(new URL('../data/items.json',import.meta.url),'utf8'));
const ALLROWS=[...world.north.rows,...world.rows],oy=world.north.rows.length;
const source=fs.readFileSync(new URL('../js/world.js',import.meta.url),'utf8');
const setup=source.slice(source.indexOf('    this.BAND = 24;'),source.indexOf('    // collision grid'));
let built=0,cells=0,spawned=0,retired=0;
const G={S:{pos:{x:100*32,y:380*32}}};
const ctx={G,T:32,TerrainStream,ALLROWS,TILE_INDEX:new Proxy({}, {get:()=>0})};
function scene(width){
 const sc={cols:world.width,rows:ALLROWS.length,oy,cameras:{main:{width,height:800,zoom:1.5}},resChunks:new Map(),
 make:{tilemap({data}){built++;cells+=data.reduce((n,r)=>n+r.length,0);assert.ok(data.length<=24&&data.every(r=>r.length<=24));const m={destroy(){},addTilesetImage(){},createLayer(_i,_t,x,y){assert.equal(x%768,0);assert.equal((y+oy*32)%768,0);return{tilemap:m,setDepth(){return this;}};}};return m;}},
 showRes(r){spawned++;r.s={destroy(){retired++;}};}};
 for(let yy=0;yy<ALLROWS.length;yy++)for(let x=0;x<world.width;x++)if(items.resources[ALLROWS[yy][x]]){
  const key=Math.floor(x/24)+','+Math.floor(yy/24),list=sc.resChunks.get(key)||[];list.push({x,y:yy-oy,s:null});sc.resChunks.set(key,list);
 }
 vm.runInNewContext('(function(){'+setup+'}).call(sc)',{...ctx,sc});return sc;
}
for(const width of [390,1280]){
 G.S.pos={x:100*32,y:380*32};const sc=scene(width);sc.syncTerrain(true);
 const initialCells=cells;
 assert.ok(initialCells < world.width*24*3,'initial terrain work smaller than three world-width bands');
 // Prefetch settles before walking. One chunk and 24 resource pictures maximum per ordinary frame.
 for(let i=0;i<25;i++)sc.syncTerrain();
 let maxStepCells=0,maxSpawn=0;
 for(let i=0;i<450;i++){
  G.S.pos.x+=4;G.S.pos.y+=4;
  const c=cells,s=spawned;sc.syncTerrain();maxStepCells=Math.max(maxStepCells,cells-c);maxSpawn=Math.max(maxSpawn,spawned-s);
  assert.ok(spawned-s<=24,'resource creation capped');
  const p=terrainPlan({x:G.S.pos.x/32,y:G.S.pos.y/32+oy,halfWidth:width/1.5/32/2+2,halfHeight:800/1.5/32/2+2,width:world.width,height:ALLROWS.length});
  for(const key of p.visible)assert.ok(sc.terrain.has(key),'no visible holes walking over boundaries');
 }
 assert.ok(maxStepCells<=24*24,'ordinary crossing builds at most one small chunk');
 // Border oscillation should reuse the extra retained ring.
 for(let i=0;i<30;i++)sc.syncTerrain();const count=built;
 for(let i=0;i<50;i++){G.S.pos.x+=i%2?32:-32;sc.syncTerrain();}
 assert.equal(built,count,'no tilemap rebuild churn moving back and forth');
 for(const [x,y]of[[510,-20],[250,290],[220,430],[730,710],[60,845],[100,380]]){
  G.S.pos={x:x*32,y:y*32};const s=spawned;sc.syncTerrain();assert.ok(spawned-s<=24,'teleport resource work capped');
  const plan=terrainPlan({x,y:y+oy,halfWidth:width/1.5/32/2+2,halfHeight:800/1.5/32/2+2,width:world.width,height:ALLROWS.length});
  for(const key of plan.visible)assert.ok(sc.terrain.has(key),'teleports, north and estate pockets covered');
  for(let i=0;i<35;i++)sc.syncTerrain();assert.ok(sc.terrain.size<=plan.keep.size,'distant layers retired');
 }
 // Harvest cooldown state belongs to the resource record, not its streamed picture.
 const r=[...sc.resChunks.values()].find(list=>list.length>0)[0];
 G.S.pos={x:r.x*32,y:r.y*32};for(let i=0;i<40;i++)sc.syncTerrain();
 r.down=123456;
 G.S.pos={x:800*32,y:700*32};for(let i=0;i<40;i++)sc.syncTerrain();
 assert.equal(r.down,123456,'unloading preserves harvested state');
 G.S.pos={x:r.x*32,y:r.y*32};for(let i=0;i<40;i++)sc.syncTerrain();
 assert.equal(r.down,123456,'returning preserves harvest cooldown');
 console.log(`${width}px: ordinary crossing max ${maxStepCells} terrain tiles, ${maxSpawn} resource sprites per update; old row-band build ${world.width*24} tiles.`);
 cells=0;
}
// Edge dimensions never generate chunks beyond the map.
const p=terrainPlan({x:919,y:949,halfWidth:10,halfHeight:10,width:920,height:950});
assert.ok(p.wanted.every(q=>q.col>=0&&q.row>=0&&q.col*24<920&&q.row*24<950));
console.log('Terrain streaming: bounds, budgets, prefetch, boundary oscillation and teleports passed.');
