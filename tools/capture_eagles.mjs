import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import { mkdirSync } from 'node:fs';
mkdirSync('qa-eagles',{recursive:true});
const birds=['white_tailed','philippine','harpy','stellers_sea','martial','wedge_tailed'];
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
    U.openPetShop('bird_shop','eagle');
    const out=[];
    for(const d of G.petDefs('eagle')){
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
  assert.equal(results.length,13);
  for(const r of results)assert.ok(r.frames.every(n=>n>150),r.id+' transparent frame: '+r.frames);
  const previews=await p.locator('#sheet li:has([data-buy]) img').evaluateAll(async imgs=>{await Promise.all(imgs.map(i=>i.decode()));return imgs.map(i=>({w:i.naturalWidth,h:i.naturalHeight,src:i.src}));});
  assert.equal(previews.length,13,'every species has actual shop artwork');
  assert.ok(previews.every(i=>i.w>0&&i.h>0));assert.equal(new Set(previews.map(i=>i.src)).size,13,'distinct art');
  for(const bird of birds){
    const row=p.locator('#sheet li').filter({has:p.locator('[data-buy="eagle_'+bird+'"]')});
    await row.scrollIntoViewIfNeeded();await p.screenshot({path:'qa-eagles/'+bird+'-'+suffix+'.jpg',type:'jpeg',quality:92});
  }
  await p.locator('#sheet [data-buy="eagle_harpy"]').click();
  assert.equal(await p.evaluate(()=>CODEMARK.petOutId('eagle')),'eagle_harpy');
  assert.equal(await p.locator('#sheet li:has-text("Harpy Eagle") img').count(),1,'owned art');
  await p.evaluate(async()=>{const U=await import(new URL('js/ui.js',document.baseURI));U.closeSheet();});
  await p.waitForTimeout(300);
  assert.equal(await p.evaluate(()=>CODEMARK_GAME().scene.getScene('world').dogSprite('eagle_harpy').visible),true);
  await p.screenshot({path:'qa-eagles/harpy-world-'+suffix+'.jpg',type:'jpeg',quality:92});
  assert.deepEqual(errors,[]);await context.close();
 }
}finally{await browser.close();}
