// Actual game renderer, no concept images.
import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import { mkdirSync } from 'node:fs';
mkdirSync('qa-companions',{recursive:true});
const browser=await chromium.launch({headless:true});
try {
 for(const phone of [false,true]){
  const context=await browser.newContext({viewport:phone?{width:390,height:844}:{width:1100,height:760},isMobile:phone,hasTouch:phone});
  const p=await context.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.goto('http://127.0.0.1:8765/'+(phone?'m/':''),{waitUntil:'domcontentloaded'});
  await p.locator('#tNew').click({timeout:30000});await p.locator('#fHouse').fill('Saphir');await p.locator('#fHero').fill('Ari');
  await p.locator('#creatorForm button[type=submit]').click();await p.locator('#hud').waitFor({state:'visible',timeout:30000});await p.locator('#game canvas').waitFor({state:'visible',timeout:30000});await p.waitForTimeout(1000);
  const suffix=phone?'phone':'desktop';
  await p.evaluate(async()=>{const U=await import(new URL('js/ui.js',document.baseURI));CODEMARK.S.gold=99999;CODEMARK.dogBuy('collie',true);CODEMARK.renamePet('collie','Rex');CODEMARK.petBuy('cat','cat_bengal');CODEMARK.petBuy('eagle','eagle_bald');U.openDogShop('dog_shop');});
  await p.waitForTimeout(300);
  const pic=p.locator('#sheet img[src^="data:image"]');assert.ok(await pic.count()>0,'actual dog artwork rendered');
  assert.ok(await pic.first().evaluate(x=>x.complete&&x.naturalWidth>0),'preview decoded');
  await p.screenshot({path:'qa-companions/dogs-'+suffix+'.jpg',type:'jpeg',quality:90});
  await p.evaluate(async()=>{const U=await import(new URL('js/ui.js',document.baseURI));U.openPetShop('bird_shop','eagle');});
  await p.waitForTimeout(300);assert.ok(await pic.count()>0,'actual eagle artwork rendered');
  await p.screenshot({path:'qa-companions/eagles-'+suffix+'.jpg',type:'jpeg',quality:90});
  await p.evaluate(async()=>{const U=await import(new URL('js/ui.js',document.baseURI));U.openPetShop('cat_shop','cat');});
  await p.waitForTimeout(300);assert.ok(await pic.count()>0,'actual cat artwork rendered');
  await p.screenshot({path:'qa-companions/cats-'+suffix+'.jpg',type:'jpeg',quality:90});
  await p.evaluate(async()=>{const U=await import(new URL('js/ui.js',document.baseURI));U.openHorseShop('applewick_stables');});
  await p.waitForTimeout(300);assert.ok(await pic.count()>0,'actual horse artwork rendered');
  await p.screenshot({path:'qa-companions/horses-'+suffix+'.jpg',type:'jpeg',quality:90});
  await p.evaluate(async()=>{const U=await import(new URL('js/ui.js',document.baseURI));U.openPetShop('cs_fish_shop','fish');});
  await p.waitForTimeout(300);assert.ok(await pic.count()>0,'actual fish artwork rendered');
  await p.screenshot({path:'qa-companions/fish-'+suffix+'.jpg',type:'jpeg',quality:90});
  assert.deepEqual(errors,[]);await context.close();
 }
}finally{await browser.close();}
