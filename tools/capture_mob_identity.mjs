// Disposable QA encounters: deterministic visual rolls, actual game renderer.
import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {mkdirSync} from 'node:fs';
const dir='qa-mob-identity';mkdirSync(dir,{recursive:true});
const browser=await chromium.launch({headless:true});
try{
for(const phone of [false,true]){
 const context=await browser.newContext({viewport:phone?{width:390,height:844}:{width:1100,height:760},isMobile:phone,hasTouch:phone});
 const p=await context.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.goto('http://127.0.0.1:8765/'+(phone?'m/':''),{waitUntil:'domcontentloaded'});
 await p.locator('#tNew').click({timeout:30000});await p.locator('#fHouse').fill('Saphir');await p.locator('#fHero').fill('Ari');
 await p.locator('#creatorForm button[type=submit]').click();await p.locator('#hud').waitFor({state:'visible',timeout:30000});await p.locator('#game canvas').waitFor({state:'visible',timeout:30000});await p.waitForTimeout(1000);
 const count=await p.evaluate(()=>{
  const sc=CODEMARK_GAME().scene.getScene('world'),S=CODEMARK.S;
  S.pos.x=45*32+16;S.pos.y=19*32+16;sc.player.setPosition(S.pos.x,S.pos.y);
  const fixtures=[['bandit','fire',['armored','shielded'],'thorned'],['hireling','ice',['fortified','reflective'],'stalwart'],['slime','nature',['regenerative','evasive'],'splitting'],['orange_slime','dark',['summoning','armored'],'vampiric']];
  sc.qaIdentity=[];
  for(const [id,element,mutations,unique] of fixtures){
   const before=sc.slimes.length;sc.trySpawn({enemy:id,rect:[49,18,50,20],roam:4,max:99,rescue:true,summon:true});
   if(sc.slimes.length===before)continue;
   const sl=sc.slimes.at(-1),ix=sc.qaIdentity.length;sl.ad=CODEMARK.balancedAdaptation({cls:'exceptional',element,mutations,unique,absolute:true});sl.shield=sl.maxShield=mutations.includes('shielded')?40:0;sl.hidden=false;sl.x=S.pos.x+(ix%2?65:-55);sl.y=S.pos.y+(ix<2?-68:64);sl.s.setPosition(sl.x,sl.y);sl.cfg={...sl.cfg,speed:0};sl.calmUntil=CODEMARK.nowMin()+20;sl.stunUntil=0;sl.adNoted=true;sl.nextSummon=sc.time.now+12000;sc.qaIdentity.push(sl);
  }
  return sc.qaIdentity.length;
 });
 assert.ok(count>=3,'Expected three or more actual mobs');
 await p.waitForTimeout(1000);
 const result=await p.evaluate(()=>{const sc=CODEMARK_GAME().scene.getScene('world');return {drawn:sc.qaIdentity.filter(s=>s.identityVisual?.front.visible).length,labels:sc.qaIdentity.filter(s=>s.label).length};});
 assert.equal(result.drawn,0);assert.equal(result.labels,0);assert.deepEqual(errors,[]);
 await p.screenshot({path:dir+'/'+(phone?'phone':'desktop')+'.jpg',type:'jpeg',quality:90});
 await context.close();
}
console.log('Captured both game viewports, verified no persistent identity graphics or labels.');
}finally{await browser.close();}
