import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as G from '../js/state.js';
import {TACTICAL_PROFILES,tacticalPursuit,pursuit,damageMultiplier} from '../js/difficulty.js';
const dir=new URL('../data/',import.meta.url),data=Object.fromEntries(fs.readdirSync(dir).filter(f=>f.endsWith('.json')).map(f=>[f==='businesses.json'?'biz':f.slice(0,-5),JSON.parse(fs.readFileSync(new URL(f,dir),'utf8'))]));
globalThis.localStorage={setItem(){},getItem(){return null;}};
G.setData(data);G.setState(G.newState('T','H',{shape:'heater',division:'plain',c1:'#2453a6',c2:'#d9a933',charge:'hammer',marks:[]}));
const cfg=id=>G.enemyDef(id), move=(id,d,hp=1,side=1)=>tacticalPursuit(1,0,d,side,hp,cfg(id));
assert.deepEqual(move('troll',100),[1,0]);
assert.ok(move('bandit',50,.2)[0]<0);
assert.ok(Math.abs(move('bandit',85,.2)[0])===0);
assert.deepEqual(move('bandit',120,.2),[1,0]);
assert.ok(move('slime',80)[0]<move('hireling',80)[0]);
assert.ok(move('dire_wolf',100)[1]>0);
assert.ok(move('rot_hound',100,1,-1)[1]<0);
assert.equal(move('wild_boar',100)[1],0);
assert.ok(move('mire_archer',130)[0]<0);
assert.deepEqual(move('mire_archer',180),[-0,.75]);
assert.deepEqual(move('mire_archer',250),[1,0]);
assert.deepEqual(tacticalPursuit(1,0,100,1,1,{}),pursuit(1,0,100,1,1));
assert.deepEqual(tacticalPursuit(1,0,100,1,1,{tactics:'constructor'}),pursuit(1,0,100,1,1));
assert.equal(cfg('orange_slime').tactics,'defensive');
for(const [id,e] of Object.entries(data.items.enemies)){
 if(!e.tactics)continue;
 assert.ok(Object.hasOwn(TACTICAL_PROFILES,e.tactics),id);
 assert.ok(G.mobTraits(cfg(id)).some(t=>t.includes('With Enemy Intelligence:')),id);
 for(const d of [0,18,30,65,100,150,260,500])for(const side of [-1,1])for(const hp of [.1,1]){
   const vector=move(id,d,hp,side);
   assert.ok(vector.every(Number.isFinite),id);
   assert.ok(Math.hypot(...vector)<=1.01,id);
 }
}
assert.equal(G.intelligenceOn(),false);
for(const [mode,m] of [['normal',1],['hard',2],['extreme',4]])for(const enabled of [false,true]){
 assert.ok(G.setDifficulty(mode));
 G.preferAddon('enemy-intelligence',enabled);
 assert.equal(G.intelligenceOn(),enabled);
 assert.equal(G.enemyDamageMultiplier('boss'),m);
 assert.equal(damageMultiplier(mode,'lava'),1);
}
console.log('Real Battles III: six profiles, ranged spacing, wounded retreat, fallback, Bestiary guidance and six independent difficulty/AI combinations passed.');
