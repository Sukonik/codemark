import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {followerAuto,followerPattern,hostileTarget,selectFollowerTarget,meleeGoal} from '../js/follower-tactics.js';
const {enemies}=JSON.parse(readFileSync(new URL('../data/items.json',import.meta.url)));
const mob=(kind,x=40,extra={})=>({cfg:enemies[kind],hp:100,x,y:0,...extra});
const land={mode:'land',hour:16,now:100},boat={...land,mode:'boat'};
assert.equal(followerAuto({}),true);assert.equal(followerPattern({}),'hold');
for(const kind of ['mermaid','harmony_dugong','aegis_sea_turtle','jade_koi']){
 const m=mob(kind);assert.equal(hostileTarget(m,boat),false,kind);assert.equal(hostileTarget({...m,provoked:true},boat),true,kind);
}
assert.equal(hostileTarget(mob('kraken'),{...boat,hour:20}),false);
assert.equal(hostileTarget(mob('kraken'),boat),true);
const foe=mob('bandit',90),far=mob('bandit',180),origin={x:0,y:0};
assert.equal(hostileTarget(foe,land),true);
for(const extra of [{hp:0},{hidden:true},{leaving:true},{turnedUntil:1000},{calmUntil:200}])assert.equal(hostileTarget({...foe,...extra},land),false);
assert.equal(hostileTarget(mob('kraken'),land),false);
assert.equal(selectFollowerTarget([mob('mermaid'),foe],origin,origin,200,land),foe);
assert.equal(meleeGoal([foe],origin,origin,{}, {},land),null);
assert.equal(meleeGoal([foe],origin,origin,{pattern:'charge',autoAttack:false},{},land),null);
assert.equal(meleeGoal([foe],origin,origin,{pattern:'charge'},{ranged:true},land),null);
assert.equal(meleeGoal([far],origin,origin,{pattern:'guard'},{},land),null);
assert.equal(meleeGoal([foe],origin,origin,{pattern:'guard'},{},land).target,foe);
assert.equal(meleeGoal([far],origin,origin,{pattern:'charge'},{},land).target,far);
assert.equal(meleeGoal([far],origin,origin,{pattern:'charge'},{},land).x,far.x-28.6);
console.log('Follower tactics: default, peaceful/provoked sea mobs, Kraken, safe selection, Guard and Charge passed.');
