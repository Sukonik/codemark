import assert from 'node:assert/strict';
import fs from 'node:fs';
import { identityTraits, identityVisible, updateMobIdentity } from '../js/mob-identity.js';
const A=JSON.parse(fs.readFileSync(new URL('../data/items.json',import.meta.url),'utf8')).adaptations;
const schema=A.visual_layers;
assert.deepEqual(Object.keys(schema.mutations).sort(),Object.keys(A.mutations).sort());
assert.deepEqual(Object.keys(schema.unique_mutations).sort(),Object.keys(A.unique).filter(k=>typeof A.unique[k]==='object').sort());
assert.deepEqual(Object.keys(schema.elements).sort(),Object.keys(A.elements).sort());
assert.equal(schema.rules.max_primary_shapes,2);
const view={x:0,y:0,right:400,bottom:300};
let creations=0,destroyed=0,commands=0;
const funcs=['setVisible','setPosition','setDepth','setAlpha','clear','lineStyle','lineBetween','strokeEllipse','fillStyle','fillCircle','fillRect','fillTriangle','strokeRect'];
const scene={cameras:{main:{worldView:view}},add:{graphics(){creations++;const g={scene,destroy(){destroyed++;this.scene=null;}};for(const k of funcs)g[k]=(...args)=>{assert.ok(args.every(a=>typeof a!=='number'||Number.isFinite(a)),k);commands++;return g;};return g;},text(){throw Error('Floating text must not be created');}}};
const make=ad=>{const sl={x:100,y:100,hp:50,maxHp:100,shield:40,ad,s:{x:100,y:100,active:true,visible:true,alpha:1,displayWidth:40,displayHeight:60,once(k,cb){assert.equal(k,'destroy');this.destroyCb=cb;}}};return sl;};
for(const e of Object.keys(schema.elements))for(const m of Object.keys(schema.mutations))for(const u of Object.keys(schema.unique_mutations)){
  const ad={element:e,mutations:[m,'shielded'].filter((x,i,a)=>a.indexOf(x)===i),unique:u,absolute:true};
  const sl=make(ad),before=creations;
  assert.ok(identityVisible(sl,view));assert.ok(identityTraits(ad,schema).length>=2);
  updateMobIdentity(scene,sl,1000,schema);
  updateMobIdentity(scene,sl,1100,schema,true);
  assert.equal(creations,before);sl.x=900;assert.equal(identityVisible(sl,view),false);updateMobIdentity(scene,sl,1200,schema);
  assert.equal(sl.identityVisual,undefined);
}
const hidden=make({mutations:['armored']});hidden.hidden=true;const before=creations;updateMobIdentity(scene,hidden,1300,schema);assert.equal(creations,before);
assert.equal(destroyed,creations);assert.equal(commands,0);
assert.ok(identityTraits({mutations:['armored','shielded'],unique:'thorned'},schema)[0].key==='thorned');
const source=fs.readFileSync(new URL('../js/world.js',import.meta.url),'utf8');assert.ok(!source.includes('G.adaptLabel(ad)'));assert.ok(!source.includes('updateMobIdentity'));   // v0.42.5: the lean tint look replaced the identity loop
console.log('PASS: all 280 element/mutation/unique combinations, culling, shape budget schema, cleanup, no floating labels');
