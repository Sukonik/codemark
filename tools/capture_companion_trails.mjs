// Controlled gameplay QA: real world sprites, actual owner conversation and adoption.
import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import { mkdirSync } from 'node:fs';
mkdirSync('qa-companion-trails',{recursive:true});
const browser=await chromium.launch({headless:true});
try{
 for(const phone of [false,true]){
  const context=await browser.newContext({viewport:phone?{width:390,height:844}:{width:1100,height:760},isMobile:phone,hasTouch:phone});
  const p=await context.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.goto('http://127.0.0.1:8765/'+(phone?'m/':''),{waitUntil:'domcontentloaded'});
  await p.locator('#tNew').click({timeout:30000});await p.locator('#fHouse').fill('Saphir');await p.locator('#fHero').fill('Ari');
  await p.locator('#creatorForm button[type=submit]').click();await p.locator('#hud').waitFor({state:'visible',timeout:30000});await p.locator('#game canvas').waitFor({state:'visible',timeout:30000});await p.waitForTimeout(1000);
  const suffix=phone?'phone':'desktop';
  for(const [id,kind] of [['owned_mara','dog'],['owned_tamsin','eagle']]){
   const info=await p.evaluate(id=>{
    const G=CODEMARK,sc=CODEMARK_GAME().scene.getScene('world'),c=G.regionalPets().find(p=>p.id===id),owner=G.npcInfo(c.owner);
    G.S.pos.x=owner.x*32+16;G.S.pos.y=owner.y*32+24;sc.player.setPosition(G.S.pos.x,G.S.pos.y);
    sc.cameras.main.centerOn(G.S.pos.x,G.S.pos.y);sc.updateStrays();return {name:c.name,breed:c.breed,owner:c.owner,visible:!!sc.catS[c.id]?.visible};
   },id);
   assert.ok(info.visible,'actual companion sprite');
   await p.waitForTimeout(650);
   await p.evaluate(owner=>{const sc=CODEMARK_GAME().scene.getScene('world');sc.talk(sc.npcs.find(n=>n.id===owner));},info.owner);
   const topic=p.locator('#dlgChoices [data-pick="'+id+'"]');
   assert.match(await topic.innerText(),/trust 0\/3/);
   await p.locator('#dlgChoices [data-pick="normal"]').click();
   assert.ok(await p.locator('#dlgText').innerText(),'ordinary dialogue retained');
   await p.evaluate(async()=>{const U=await import(new URL('js/ui.js',document.baseURI));U.advanceDialog();});
   await p.evaluate(owner=>{const sc=CODEMARK_GAME().scene.getScene('world');sc.talk(sc.npcs.find(n=>n.id===owner));},info.owner);
   await p.screenshot({path:'qa-companion-trails/'+kind+'-owner-'+suffix+'.jpg',type:'jpeg',quality:90});
   await topic.click();assert.match(await p.locator('#dlgText').innerText(),/0\/3/);await p.locator('#dlgChoices [data-pick="back"]').click();
   for(let i=0;i<3;i++){
    await p.evaluate(id=>{const sc=CODEMARK_GAME().scene.getScene('world');sc.catTalk(CODEMARK.regionalPets().find(c=>c.id===id),true);},id);
    await p.locator('#dlgChoices [data-pick="pet"]').click();
   }
   await p.evaluate(owner=>{const sc=CODEMARK_GAME().scene.getScene('world');sc.talk(sc.npcs.find(n=>n.id===owner));},info.owner);
   assert.match(await topic.innerText(),/trust 3\/3/);await topic.click();
   await p.screenshot({path:'qa-companion-trails/'+kind+'-adopt-'+suffix+'.jpg',type:'jpeg',quality:90});
   await p.locator('#dlgChoices [data-pick="yes"]').click();
   assert.equal(await p.evaluate(({id,breed,name})=>CODEMARK.petName(breed)===name&&!!CODEMARK.S.pets.adopted[id]&&!CODEMARK.regionalPets().some(p=>p.id===id),{id,breed:info.breed,name:info.name}),true);
   await p.evaluate(async()=>{const U=await import(new URL('js/ui.js',document.baseURI));U.advanceDialog();});
  }
  assert.deepEqual(errors,[]);await context.close();
 }
}finally{await browser.close();}
