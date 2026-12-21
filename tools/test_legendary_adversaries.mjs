import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {LEGENDS,chooseLegend,stageGeometry,legendTick,updateLegends,legendKey} from '../js/legendary-adversaries.js';
import {attackContains} from '../js/elemental-mob-combat.js';
const {enemies}=JSON.parse(readFileSync(new URL('../data/items.json',import.meta.url)));
const p={x:60,y:0};
for(const [kind,profile] of Object.entries(LEGENDS)){
 const m={kind,cfg:enemies[kind],sp:{},x:0,y:0,hp:enemies[kind].hp};
 assert.equal(chooseLegend(m,false,[]),null);assert.equal(chooseLegend(m,true,[]),profile);
 for(const sp of [{base:'x'},{rescue:'x'},{summon:true},{cave:'x'}])assert.equal(chooseLegend({...m,sp},true,[]),null);
 assert.equal(chooseLegend(m,true,[{...m,legend:profile}]),null);
 assert.equal(legendKey(profile),'legendary:'+profile.id);
 for(let i=0;i<2;i++){const q=stageGeometry(profile,i,m,p);assert.equal(attackContains(q,0,300),false);}
 m.legend=profile;m.legendAt=0;
 let hits=0;const gfx={scene:true,clear(){return this},setDepth(){return this},lineStyle(){return this},fillStyle(){return this},fillPoints(){return this},strokePoints(){return this},lineBetween(){return this},fillCircle(){return this},strokeCircle(){return this},destroy(){this.scene=false}};
 const sc={slimes:[m],add:{graphics:()=>Object.create(gfx)},hitPlayer:(owner,opts)=>{hits+=opts.damage;}};
 assert.equal(legendTick(sc,m,100,p,true),true);assert.equal(sc.legendCast.phase,'warn');assert.equal(legendTick(sc,m,950,{x:60,y:90},true),true);assert.equal(hits,0);assert.equal(sc.legendCast.phase,'gap');
 assert.equal(legendTick(sc,m,1300,p,true),true);assert.equal(sc.legendCast.index,1);
 assert.equal(legendTick(sc,m,2150,{x:60,y:90},true),true);assert.equal(hits,0);assert.equal(sc.legendCast.phase,'recover');
 assert.equal(legendTick(sc,m,3000,p,true),false);assert.equal(sc.legendCast,null);
 m.legendAt=0;sc.legendNext=0;legendTick(sc,m,4000,p,true);updateLegends(sc,4001,false,p);assert.equal(sc.legendCast,null);
}
console.log('Legendary Adversaries: opt-in spawn rules, two telegraphs, dodge, recovery and cancellation passed.');
