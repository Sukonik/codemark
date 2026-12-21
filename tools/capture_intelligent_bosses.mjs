import {chromium} from 'playwright';import assert from 'node:assert/strict';import {mkdirSync} from 'node:fs';
const dir='docs/screenshots/v0.40.2';mkdirSync(dir,{recursive:true});const browser=await chromium.launch({headless:true});
try{for(const phone of [false,true]){
 const ctx=await browser.newContext({viewport:phone?{width:390,height:844}:{width:1100,height:760},isMobile:phone,hasTouch:phone}),p=await ctx.newPage(),errors=[];
 p.on('pageerror',e=>errors.push(e.message));await p.goto('http://127.0.0.1:8765/'+(phone?'m/':''),{waitUntil:'domcontentloaded'});
 await p.locator('#tNew').click({timeout:30000});await p.locator('#fHouse').fill('Saphir');await p.locator('#fHero').fill('Ari');await p.locator('#creatorForm button[type=submit]').click();await p.locator('#hud').waitFor({state:'visible',timeout:30000});await p.locator('#game canvas').waitFor({state:'visible',timeout:30000});
 await p.evaluate(async()=>{const ui=await import(new URL('js/ui.js',document.baseURI).href);ui.openMenu('addons');});
 await p.locator('input[data-addon="enemy-intelligence"]').check();
 await p.evaluate(async()=>{const ui=await import(new URL('js/ui.js',document.baseURI).href);ui.closeSheet();});
 for(const [id,kind,phase] of [['cinder_cavern','ash_golem','inhale'],['bleak_stone_barrow','rock_giant','slamWarn']]){
  await p.evaluate(([id,kind])=>{const sc=CODEMARK_GAME().scene.getScene('world'),S=CODEMARK.S,d=sc.dun.defs.find(a=>a.id===id);if(!d)throw Error('Dungeon unavailable: '+id);sc.dun.intro[kind]=true;S.pos.x=d.bossAt[0]*32+16;S.pos.y=d.bossAt[1]*32+16;sc.player.setPosition(S.pos.x,S.pos.y);},[id,kind]);
  await p.waitForFunction(k=>CODEMARK_GAME().scene.getScene('world').dun.boss?.kind===k,kind,{timeout:10000});
  await p.evaluate(()=>{const sc=CODEMARK_GAME().scene.getScene('world'),S=CODEMARK.S,b=sc.dun.boss,a=sc.dun.bossDungeon.arena;const left=b.x-a[0]*32,right=(a[2]+1)*32-b.x;S.pos.x=b.x+(right>left?1:-1)*Math.min(90,Math.max(left,right)-16);S.pos.y=b.y;sc.player.setPosition(S.pos.x,S.pos.y);sc.cameras.main.centerOn(S.pos.x,S.pos.y);b.bst.phaseAt=sc.time.now-10000;b.bst.nextSlam=0;});
  await p.waitForFunction(ph=>{const b=CODEMARK_GAME().scene.getScene('world').dun.boss;return b?.bst.phase===ph&&b.bossTell?.scene;},phase,{timeout:10000,polling:'raf'});
  await p.screenshot({path:dir+'/'+kind+'-'+(phone?'phone':'desktop')+'.jpg',type:'jpeg',quality:90});
 }
 assert.deepEqual(errors,[]);await ctx.close();
}}finally{await browser.close();}
