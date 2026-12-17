import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as G from '../js/state.js';
import {normalizeDifficulty,damageMultiplier,combatLocked,pursuit,drakeAttack} from '../js/difficulty.js';
import {newBoss,bossStep,bossHurt} from '../js/boss.js';
const dir=new URL('../data/',import.meta.url),data=Object.fromEntries(fs.readdirSync(dir).filter(f=>f.endsWith('.json')).map(f=>[f==='businesses.json'?'biz':f.slice(0,-5),JSON.parse(fs.readFileSync(new URL(f,dir),'utf8'))]));
globalThis.localStorage={setItem(){},getItem(){return null;}};
G.setData(data);G.setState(G.newState('T','H',{shape:'heater',division:'plain',c1:'#2453a6',c2:'#d9a933',charge:'hammer',marks:[]}));
assert.equal(G.difficultyMode(),'normal');assert.equal(G.intelligenceOn(),false);
for(const [mode,m] of [['normal',1],['hard',2],['extreme',4]]){assert.ok(G.setDifficulty(mode));assert.equal(G.enemyDamageMultiplier('boss'),m);assert.equal(G.enemyDamageMultiplier('trap'),1);assert.equal(G.enemyDamageMultiplier('lava'),1);}
assert.equal(G.setDifficulty('normal',true),false);assert.equal(G.difficultyMode(),'extreme');assert.equal(G.setDifficulty('bad'),false);assert.equal(normalizeDifficulty('constructor'),'normal');
assert.equal(G.setPref('difficulty',true),false);G.preferAddon('enemy-intelligence',true);assert.equal(G.intelligenceOn(),true);assert.equal(G.enemyDamageMultiplier('boss'),4);G.preferAddon('enemy-intelligence',false);assert.equal(G.intelligenceOn(),false);
assert.ok(combatLocked({boss:true}));assert.ok(combatLocked({duel:true}));assert.ok(combatLocked({now:5999,lastCombat:0}));assert.ok(!combatLocked({now:6000,lastCombat:0}));
assert.deepEqual(pursuit(1,0,100,1,1),[.85,.5]);assert.ok(pursuit(1,0,50,1,.1)[0]<0);assert.ok(pursuit(1,0,50,1,1,true)[0]<0);
const U=data.bosses.bosses.find(b=>b.id==='urulok');for(const intelligent of [false,true]){const st=newBoss(U,0);let rearAt=0,seen=[];for(let t=0;t<=5000;t+=50){const r=bossStep(U,st,{dist:200,ux:1,uy:0,intelligent},t);for(const a of r.acts){seen.push(a.t);if(a.t==='rear')rearAt=t;}}assert.equal(rearAt,5000);assert.ok(seen.includes(intelligent?'dive':'napalm'));assert.equal(U.hp,3200);assert.equal(bossHurt(U,st,34,'magic',5000,['fire']).heal,34);}
console.log('Difficulty, independent AI settings, combat lock, tactical movement and Urulok timing passed.');
