import assert from 'node:assert/strict';import fs from 'node:fs';import {ATTACK_SHAPES,attackProfile,attackGeometry,attackContains,elementalTick,cancelElemental,clearElementalImpact,updateElementalEffects} from '../js/elemental-mob-combat.js';
const schema=JSON.parse(fs.readFileSync(new URL('../data/items.json',import.meta.url))).adaptations.visual_layers;
for(const e of Object.keys(ATTACK_SHAPES)){const p=attackProfile(e,schema);assert.ok(p.duration>=300&&p.duration<=600);const g=attackGeometry(p,0,0,20,0);assert.ok(attackContains(g,20,0));assert.ok(!attackContains(g,1000,1000));}
let hits=0,dead=0;const fx={scene:true,destroy(){dead++}};for(const k of ['setDepth','clear','fillStyle','lineStyle','fillPoints','strokePoints','lineBetween','fillCircle','strokeCircle'])fx[k]=()=>fx;
const sc={slimes:[],add:{graphics:()=>fx},hitPlayer(){hits++}};const m={x:0,y:0,cfg:{damage:8},ad:{element:'fire'},elementAt:0};
assert.equal(elementalTick(sc,m,100,{x:20,y:0},schema,true),true);assert.equal(elementalTick(sc,{...m},200,{x:20,y:0},schema,true),false);
elementalTick(sc,m,600,{x:90,y:90},schema,true);assert.equal(hits,0);assert.equal(dead,1);assert.ok(sc.elementalImpact); sc.slimes=[m];m.hp=1;updateElementalEffects(sc,821,true);assert.equal(sc.elementalImpact,null);
m.elementAt=0;assert.equal(elementalTick(sc,m,1100,{x:20,y:0},schema,true),true);elementalTick(sc,m,1600,{x:20,y:0},schema,true);assert.equal(hits,1);
m.elementAt=0;elementalTick(sc,m,2100,{x:20,y:0},schema,true);elementalTick(sc,m,2200,{x:20,y:0},schema,false);assert.equal(sc.elementalCast,null);assert.equal(hits,1);cancelElemental(sc);clearElementalImpact(sc);assert.ok(attackContains(attackGeometry(ATTACK_SHAPES.light,0,0,0,0),20,0));
console.log('PASS: eight element profiles, hit shapes, dodge, exclusive windup, cancellation and cooldown');
