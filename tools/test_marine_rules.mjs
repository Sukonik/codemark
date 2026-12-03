import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {marineBehavior,calmExpiry,calmActive,defeatLoss,safeCheckpoint} from '../js/marine-rules.js';
const d=JSON.parse(readFileSync(new URL('../data/marine.json',import.meta.url)));const find=id=>d.mobs.find(m=>m.id===id),k=find('giant_kraken'),s=find('sea_serpent'),m=find('mermaid'),f=find('foamy');
for(const [min,visible,hostile] of [[359,true,false],[360,false,false],[899,false,false],[900,true,true],[1079,true,true],[1080,true,false],[1439,true,false]]){const b=marineBehavior(k,min);assert.equal(b.visible,visible);assert.equal(b.hostile,hostile);}
assert.equal(marineBehavior(k,1080,{provoked:true}).hostile,true);assert.equal(marineBehavior(k,360,{provoked:true}).hostile,false);assert.equal(marineBehavior(k,900,{calmed:true}).hostile,true);
assert.equal(marineBehavior(s,1079).visible,false);assert.equal(marineBehavior(s,1080).hostile,true);assert.equal(marineBehavior(s,360).visible,false);assert.equal(marineBehavior(s,0).hostile,true);
assert.equal(marineBehavior(m,900).hostile,false);assert.equal(marineBehavior(m,900,{provoked:true}).hostile,true);assert.equal(m.killable,false);
assert.equal(marineBehavior(f,800,{calmed:true}).hostile,false);assert.equal(marineBehavior(f,800,{calmed:true,provoked:true}).hostile,true);
const e=calmExpiry(2,1380);assert.equal(calmActive(f,e,3,59),true);assert.equal(calmActive(f,e,3,60),false);assert.equal(calmActive(k,e,2,1390),false);assert.equal(calmActive(f,e,2,1390,true),false);
assert.equal(defeatLoss(100,'mermaid',d.defeat),15);assert.equal(defeatLoss(100,'foamy',d.defeat),10);assert.equal(defeatLoss(0,'mermaid',d.defeat),0);
const h={id:'home'},c={id:'inn'};assert.equal(safeCheckpoint(c,h,()=>true),c);assert.equal(safeCheckpoint(c,h,()=>false),h);
console.log('Marine time windows, neutrality, calm duration and defeat rules passed.');
