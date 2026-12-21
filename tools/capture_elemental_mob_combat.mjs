import {chromium} from 'playwright';import assert from 'node:assert/strict';import {mkdirSync} from 'node:fs';
const dir='docs/screenshots/'+(process.argv[2]||'v0.40.1.3');mkdirSync(dir,{recursive:true});const browser=await chromium.launch({headless:true});
try{for(const phone of [false,true]){
 const ctx=await browser.newContext({viewport:phone?{width:390,height:844}:{width:1100,height:760},isMobile:phone,hasTouch:phone}),p=await ctx.newPage(),errors=[];
 p.on('pageerror',e=>errors.push(e.message));await p.goto('http://127.0.0.1:8765/'+(phone?'m/':''),{waitUntil:'domcontentloaded'});
 await p.locator('#tNew').click({timeout:30000});await p.locator('#fHouse').fill('Saphir');await p.locator('#fHero').fill('Ari');await p.locator('#creatorForm button[type=submit]').click();await p.locator('#hud').waitFor({state:'visible',timeout:30000});await p.locator('#game canvas').waitFor({state:'visible',timeout:30000});
 await p.evaluate(async()=>{const ui=await import(new URL('js/ui.js',document.baseURI).href);ui.openMenu('addons');});
 await p.locator('input[data-addon="enemy-intelligence"]').check();
 await p.evaluate(async()=>{const ui=await import(new URL('js/ui.js',document.baseURI).href);ui.closeSheet();const sc=CODEMARK_GAME().scene.getScene('world'),S=CODEMARK.S;S.pos.x=45*32+16;S.pos.y=19*32+16;sc.player.setPosition(S.pos.x,S.pos.y);});
 await p.waitForTimeout(400);
 for(const element of ['fire','light','ice']){
  await p.evaluate(e=>{const sc=CODEMARK_GAME().scene.getScene('world'),S=CODEMARK.S;if(sc.qaElement){sc.removeMob(sc.qaElement);sc.qaElement=null;}const n=sc.slimes.length;sc.trySpawn({enemy:'bandit',rect:[49,18,50,20],roam:8,max:99,rescue:true,summon:true});if(sc.slimes.length<=n)throw Error('QA spawn failed');const m=sc.slimes.at(-1);m.minion=false;m.ad={cls:'advanced',element:e,mutations:['armored'],absolute:false};m.adNoted=true;m.hp=m.maxHp=m.cfg.hp;m.x=S.pos.x-32;m.y=S.pos.y-16;m.s.setPosition(m.x,m.y);m.cfg={...m.cfg,speed:0,damage:1};m.hitAt=sc.time.now;m.elementAt=0;sc.qaElement=m;},element);
  await p.waitForFunction(e=>CODEMARK_GAME().scene.getScene('world').elementalCast?.profile.element===e,element,{timeout:8000,polling:'raf'});
  await p.screenshot({path:dir+'/'+element+'-'+(phone?'phone':'desktop')+'.jpg',type:'jpeg',quality:90});
  await p.waitForFunction(()=>!CODEMARK_GAME().scene.getScene('world').elementalCast,{timeout:5000});
  if(process.argv[2]==='v0.40.1.4'&&element==='light'){await p.waitForFunction(()=>CODEMARK_GAME().scene.getScene('world').elementalImpact?.profile.element==='light',{timeout:2000});await p.screenshot({path:dir+'/impact-'+(phone?'phone':'desktop')+'.jpg',type:'jpeg',quality:90});}
 }
 assert.deepEqual(errors,[]);await ctx.close();
}}finally{await browser.close();}
