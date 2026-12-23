import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import { mkdirSync } from 'node:fs';
mkdirSync('qa-dogs',{recursive:true});
const breeds=["bloodhound","great_pyrenees","saint_bernard","irish_wolfhound","komondor","briard","borzoi","airedale_terrier","australian_shepherd","chow_chow","belgian_tervuren","giant_schnauzer","rhodesian_ridgeback","bernese_mountain_dog"];
const browser=await chromium.launch({headless:true});
try {
 for(const phone of [false,true]){
  const context=await browser.newContext({viewport:phone?{width:390,height:844}:{width:1100,height:760},isMobile:phone,hasTouch:phone});
  const p=await context.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.goto('http://127.0.0.1:8765/'+(phone?'m/':''),{waitUntil:'domcontentloaded'});
  await p.locator('#tNew').click({timeout:30000});await p.locator('#fHouse').fill('Saphir');await p.locator('#fHero').fill('Ari');
  await p.locator('#creatorForm button[type=submit]').click();await p.locator('#hud').waitFor({state:'visible',timeout:30000});await p.locator('#game canvas').waitFor({state:'visible',timeout:30000});await p.waitForTimeout(1000);
  const suffix=phone?'phone':'desktop';
  const results=await p.evaluate(async()=>{
    const G=CODEMARK,sc=CODEMARK_GAME().scene.getScene('world'),U=await import(new URL('js/ui.js',document.baseURI));G.S.gold=999999;
    U.openDogShop('dog_shop');
    const out=[];
    for(const d of G.petDefs('dog')){
      const sp=sc.dogSprite(d.id);if(!sp)throw Error('Missing world sprite '+d.id);
      const t=sc.textures.get(sp.texture.key),frames=[];
      for(const action of ['idle','walk'])for(let i=0;i<4;i++){
        const fr=t.get(action+'_'+i),c=document.createElement('canvas');c.width=fr.cutWidth;c.height=fr.cutHeight;
        c.getContext('2d').drawImage(fr.source.image,fr.cutX,fr.cutY,fr.cutWidth,fr.cutHeight,0,0,c.width,c.height);
        let opaque=0;const data=c.getContext('2d').getImageData(0,0,c.width,c.height).data;
        for(let j=3;j<data.length;j+=4)if(data[j]>100)opaque++;
        frames.push(opaque);
      }
      out.push({id:d.id,frames});
    }
    return out;
  });
  assert.equal(results.length,23);
  for(const r of results)assert.ok(r.frames.every(n=>n>150),r.id+' transparent frame: '+r.frames);
  const previews=await p.locator('#sheet li:has([data-a="buy"]) img').evaluateAll(async imgs=>{await Promise.all(imgs.map(i=>i.decode()));return imgs.map(i=>({w:i.naturalWidth,h:i.naturalHeight,src:i.src}));});
  assert.equal(previews.length,23,'every breed has actual shop artwork');
  assert.ok(previews.every(i=>i.w>0&&i.h>0));assert.equal(new Set(previews.map(i=>i.src)).size,23,'distinct art');
  for(const dog of breeds){
    const row=p.locator('#sheet li').filter({has:p.locator('[data-a="buy"][data-id="'+dog+'"]')});
    assert.match(await row.innerText(),/\%|gold per morning/);await row.scrollIntoViewIfNeeded();await p.screenshot({path:'qa-dogs/'+dog+'-'+suffix+'.jpg',type:'jpeg',quality:92});
  }
  await p.locator('#sheet [data-a="buy"][data-id="saint_bernard"]').click();
  assert.equal(await p.evaluate(()=>CODEMARK.petOutId('dog')),'saint_bernard');
  assert.equal(await p.locator('#sheet li:has-text("Saint Bernard") img').count(),1,'owned art');
  await p.evaluate(async()=>{const U=await import(new URL('js/ui.js',document.baseURI));U.closeSheet();});
  await p.waitForTimeout(300);
  assert.equal(await p.evaluate(()=>CODEMARK_GAME().scene.getScene('world').dogSprite('saint_bernard').visible),true);
  await p.screenshot({path:'qa-dogs/saint-bernard-world-'+suffix+'.jpg',type:'jpeg',quality:92});
  assert.deepEqual(errors,[]);await context.close();
 }
}finally{await browser.close();}
