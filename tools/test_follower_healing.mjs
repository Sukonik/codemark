// Exercise the production healing method, including the malformed-data failure.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const followers = JSON.parse(fs.readFileSync(new URL('../data/followers.json',import.meta.url),'utf8')).followers;
const source = fs.readFileSync(new URL('../js/world.js',import.meta.url),'utf8');
const method = source.slice(source.indexOf('  followerHeal(n, def, time) {'),source.indexOf('  followerFight(n, def, time',source.indexOf('  followerHeal(n, def, time) {')));
const G={S:{hp:20,maxHp:100,status:{poison:0}},curePoison(){this.S.status.poison=0;}};
const scene=vm.runInNewContext('({' + method + '})',{G,refreshHud(){}});scene.float=()=>{};
const n=()=>({s:{x:0,y:0}});
for(const f of followers.filter(f=>f.heal!==undefined)) {
 assert.equal(typeof f.heal,'object',f.id+' has a healing object');
 assert.ok(Number.isFinite(f.heal.amount)&&f.heal.amount>0,f.id+' valid amount');
 assert.ok(Number.isFinite(f.heal.everyMs)&&f.heal.everyMs>0,f.id+' valid interval');
 const actor=n();G.S.hp=20;G.S.status.poison=1;
 scene.followerHeal(actor,f,1000);
 assert.equal(G.S.hp,20+f.heal.amount,f.id+' heals');assert.equal(G.S.status.poison,0,f.id+' cures poison');
 scene.followerHeal(actor,f,1001);assert.equal(G.S.hp,20+f.heal.amount,f.id+' respects cooldown');
 scene.followerHeal(actor,f,1000+f.heal.everyMs);assert.equal(G.S.hp,20+2*f.heal.amount,f.id+' heals again');
 G.S.hp=99;scene.followerHeal(n(),f,50000);assert.equal(G.S.hp,100,f.id+' caps HP');
}
const get=id=>followers.find(f=>f.id===id);
assert.deepEqual(get('tsu_yakushi').heal,{everyMs:8000,amount:6});assert.equal(get('tsu_yakushi').role,'combat');
for(const id of ['eliza_lionheart','mina_pearl'])assert.deepEqual(get(id).heal,{everyMs:12000,amount:3});
assert.deepEqual(get('cam_pike').heal,{everyMs:6000,amount:4},'Cam unchanged');
for(const heal of [3,null,{}, {amount:NaN,everyMs:1000},{amount:3,everyMs:0},{amount:-3,everyMs:1000}]) {
 G.S.hp=20;scene.followerHeal(n(),{heal},1000);assert.equal(G.S.hp,20,'malformed data cannot corrupt HP');
}
const tsu=get('tsu_yakushi');G.S.hp=20;scene.riftTrial=true;scene.followerHeal(n(),tsu,1000);assert.equal(G.S.hp,20);
scene.riftTrial=false;scene.followerHeal({...n(),downUntil:2000},tsu,1000);assert.equal(G.S.hp,20);
console.log('All follower healers: HP, poison, timing, caps, trial/down restrictions and malformed-data safety passed.');
