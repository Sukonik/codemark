import assert from 'node:assert/strict';import fs from 'node:fs';
import {newBoss,bossStep,bossHurt,bossSteering,breathSector} from '../js/boss.js';
const defs=JSON.parse(fs.readFileSync(new URL('../data/bosses.json',import.meta.url))).bosses;
defs.push(JSON.parse(fs.readFileSync(new URL('../data/jon.json',import.meta.url))).def);
const get=id=>defs.find(d=>d.id===id),ctx={dist:160,ux:1,uy:0,intelligent:true};
for(const def of defs){const st=newBoss(def);for(const dist of [20,70,130,180,300]){const [x,y]=bossSteering(def,st,{...ctx,dist},0,40);assert.ok(Number.isFinite(x)&&Number.isFinite(y));assert.ok(Math.hypot(x,y)<=1.000001);assert.deepEqual(bossSteering(def,st,{...ctx,dist,intelligent:false},0,40),[1,0]);}}
const salt=get('salt_knight'),s=newBoss(salt);assert.ok(bossStep(salt,s,ctx,8000).acts.some(a=>a.t==='wave'));assert.ok(bossStep(salt,s,ctx,8100).acts.some(a=>a.t==='windup'));bossStep(salt,s,ctx,9000);bossStep(salt,s,ctx,9500);assert.equal(s.phase,'open');assert.equal(bossHurt(salt,s,20,'melee',9550).dmg,20);
const tik=get('tikbalang');assert.ok(bossStep(tik,newBoss(tik),ctx,8000).acts.some(a=>a.t==='windup'));
for(const id of ['rock_giant','geode_colossus','kapre']){const d=get(id),st=newBoss(d);assert.ok(bossStep(d,st,ctx,6000).acts.some(a=>a.t==='warn'));assert.ok(bossHurt(d,st,10,'ranged',6100).events.some(a=>a.t==='kneel'));assert.equal(st.kneelUntil,6100+d.eye.kneelMs);}
for(const id of ['ash_golem','bakunawa']){const d=get(id),st=newBoss(d);bossStep(d,st,ctx,7000);assert.deepEqual(st.breathAim,[1,0]);const a=bossStep(d,st,{...ctx,ux:0,uy:1},10000).acts.find(a=>a.t==='breath');assert.equal(a.ux,1);assert.equal(a.uy,0);assert.ok(a.locked);const n=newBoss(d);bossStep(d,n,{...ctx,intelligent:false},7000);assert.equal(bossStep(d,n,{...ctx,intelligent:false,ux:0,uy:1},10000).acts.find(a=>a.t==='breath').uy,1);const z=newBoss(d);bossStep(d,z,ctx,7000);assert.ok(bossHurt(d,z,10,'magic',7100).events.some(a=>a.t==='stunned'));}
const p=breathSector(0,0,1,0,100);assert.equal(p.length,26);assert.ok(Math.abs(p[1].x-55)<.001);
console.log('PASS: named boss steering, signature priorities, exposure windows, locked breath and disabled compatibility');
