import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import { mkdirSync } from 'node:fs';
mkdirSync('qa-fish',{recursive:true});
const browser=await chromium.launch({headless:true});
try{
 for(const phone of [false,true]){
  const context=await browser.newContext({viewport:phone?{width:390,height:844}:{width:1100,height:760},isMobile:phone,hasTouch:phone});
  const p=await context.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.goto('http://127.0.0.1:8765/'+(phone?'m/':''),{waitUntil:'domcontentloaded'});
  await p.locator('#tNew').click({timeout:30000});await p.locator('#fHouse').fill('Saphir');await p.locator('#fHero').fill('Ari');
  await p.locator('#creatorForm button[type=submit]').click();await p.locator('#hud').waitFor({state:'visible',timeout:30000});await p.locator('#game canvas').waitFor({state:'visible',timeout:30000});await p.waitForTimeout(800);
  const ids=await p.evaluate(async()=>{
    const G=CODEMARK,sc=CODEMARK_GAME().scene.getScene('world'),U=await import(new URL('js/ui.js',document.baseURI));
    G.S.gold=999999;G.S.prefs.fishPets=true;
    U.openPetShop(Object.keys(G.D.biz.shops).find(id=>G.D.biz.shops[id].pets==='fish'),'fish');
    const ids=G.petDefs('fish').map(f=>f.id);
    for(const id of ids)for(const suf of ['','_1','_2',...(id==='fish_pufferfish'?['_puff']:[])]){
      const key='fishpet_'+id+suf;if(!sc.textures.exists(key))throw Error('Missing '+key);
      const fr=sc.textures.get(key).get(),c=document.createElement('canvas');c.width=fr.cutWidth;c.height=fr.cutHeight;
      const cx=c.getContext('2d');cx.drawImage(fr.source.image,0,0);
      const d=cx.getImageData(0,0,c.width,c.height).data;let opaque=0;for(let j=3;j<d.length;j+=4)if(d[j]>100)opaque++;
      if(opaque<150)throw Error('Transparent '+key);
    }
    return ids;
  });
  assert.equal(ids.length,25);
  const previews=await p.locator('#sheet li:has([data-buy]) img').evaluateAll(async imgs=>{await Promise.all(imgs.map(i=>i.decode()));return imgs.map(i=>({w:i.naturalWidth,h:i.naturalHeight,src:i.src}));});
  assert.equal(previews.length,25);assert.ok(previews.every(i=>i.w>0&&i.h>0));assert.equal(new Set(previews.map(i=>i.src)).size,25);
  for(const id of ids){const row=p.locator('#sheet li').filter({has:p.locator('[data-buy="'+id+'"]')});assert.match(await row.innerText(),/Damage: [1-4]\/4/);await row.scrollIntoViewIfNeeded();await p.screenshot({path:'qa-fish/'+id+'-'+(phone?'phone':'desktop')+'.jpg',type:'jpeg',quality:89});}
  await p.locator('#sheet [data-buy="fish_pufferfish"]').click();
  assert.equal(await p.evaluate(()=>CODEMARK.petOutId('fish')),'fish_pufferfish');
  const visibility=await p.evaluate(()=>{
   const G=CODEMARK,sc=CODEMARK_GAME().scene.getScene('world'),old={...G.S.pos},sailing=G.S.boat.using;
   sc.updateFish(10);const land=!sc.fishSp?.visible;
   const h=G.fishSeaHomes().find(h=>h.id==='sea:sz_reef');G.S.pos={x:h.x*32+16,y:h.y*32+16};G.S.boat.using=true;sc.updateFish(100);const sea=!!sc.fishSp?.visible;
   G.S.pos=old;G.S.boat.using=sailing;sc.updateFish(110);return {land,sea};
  });
  assert.deepEqual(visibility,{land:true,sea:true});
  assert.deepEqual(errors,[]);await context.close();
 }
}finally{await browser.close();}
