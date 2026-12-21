import fs from 'node:fs';import assert from 'node:assert/strict';
import {navalProfile,navalWithin,navalState,navalSteering,waterLine,navalGeometry,navalTick,cancelNaval,updateNavalEffects} from '../js/naval-intelligence.js';
import {attackContains} from '../js/elemental-mob-combat.js';import {damageMultiplier} from '../js/difficulty.js';
const defs=JSON.parse(fs.readFileSync(new URL('../data/items.json',import.meta.url))).enemies;
for(const [kind,cfg] of Object.entries(defs).filter(([k,v])=>v.sea)){
 const p=navalProfile(kind);assert.ok(p);if(cfg.neutral)assert.equal(p.shape,null);
 const m={kind,x:320,y:320,sp:{rect:[0,0,30,30]},cfg,hp:cfg.hp||10,hitAt:0};
 const player={x:340,y:320},state=navalState(m,player,true,true,200);
 assert.ok(state.engage);assert.ok(navalSteering(m,{x:400,y:320},26,state).every(Number.isFinite));
 if(p.shape){const q=navalGeometry(p,m,player,26);assert.ok(attackContains(q,340,320));assert.ok(!attackContains(q,2000,2000));}
 assert.ok(!navalState(m,player,false,true,200).engage);assert.ok(!navalState(m,player,true,false,200).engage);
}
assert.ok(!navalWithin([0,0,5,5],200,20));assert.ok(waterLine(()=>true,0,0,100,0));assert.ok(!waterLine(x=>x<40||x>60,0,0,100,0));
const m={kind:'sea_serpent',x:320,y:320,sp:{rect:[0,0,50,50]},cfg:{hitMs:1500},hp:50,hitAt:0},p={x:345,y:320};
navalState(m,p,true,true,170);m.x=620;
assert.ok(navalState(m,p,true,true,170).returning);assert.ok(navalSteering(m,p,38,navalState(m,p,true,true,170))[0]<0);
m.x=320;assert.ok(navalState(m,p,true,true,170).engage);
let destroys=0,hits=0;const gfx={scene:true,destroy(){destroys++}};for(const k of ['setDepth','clear','fillStyle','lineStyle','fillPoints','strokePoints','lineBetween','fillCircle','strokeCircle'])gfx[k]=()=>gfx;
const sc={slimes:[m],add:{graphics:()=>gfx}},strike=()=>hits++,free=()=>true;
assert.equal(navalTick(sc,m,2000,p,38,false,'boat',free,strike),false);
assert.ok(navalTick(sc,m,2000,p,38,true,'boat',free,strike));assert.equal(navalTick(sc,{...m},2001,p,38,true,'boat',free,strike),false);
navalTick(sc,m,2440,{x:345,y:370},38,true,'boat',free,strike);assert.equal(hits,0);assert.equal(sc.navalCast,null);
m.hitAt=0;navalTick(sc,m,4000,p,38,true,'boat',free,strike);navalTick(sc,m,4440,p,38,true,'boat',free,strike);assert.equal(hits,1);
m.hitAt=0;navalTick(sc,m,6000,p,38,true,'boat',free,strike);updateNavalEffects(sc,true,null,6100);assert.equal(sc.navalCast,null);
m.hitAt=0;navalTick(sc,m,8000,p,38,true,'boat',free,strike);updateNavalEffects(sc,false,'boat',8100);assert.equal(sc.navalCast,null);
m.hitAt=0;navalTick(sc,m,10000,p,38,true,'boat',free,strike);m.hp=0;updateNavalEffects(sc,true,'boat',10100);assert.equal(sc.navalCast,null);
assert.equal(destroys,5);cancelNaval(sc);
for(const [mode,mult] of [['normal',1],['hard',2],['extreme',4]]){assert.equal(damageMultiplier(mode,'mermaid'),mult);assert.equal(damageMultiplier(mode,'trap'),1);assert.equal(damageMultiplier(mode,'lava'),1);}
console.log('PASS: sea roster patterns, neutral profile, bounded retreat, water path, lock/dodge, single warning, mode/toggle/death cleanup and difficulty routing');
