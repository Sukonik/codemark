import {chromium} from 'playwright';import assert from 'node:assert/strict';import {mkdirSync} from 'node:fs';
const version=process.argv[2],dir='docs/screenshots/'+version;mkdirSync(dir,{recursive:true});
const browser=await chromium.launch({headless:true});
try{for(const phone of [false,true]){
 const context=await browser.newContext({viewport:phone?{width:390,height:844}:{width:1100,height:760},isMobile:phone,hasTouch:phone});
 const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('http://127.0.0.1:8765/'+(phone?'m/':''),{waitUntil:'domcontentloaded'});
 await page.locator('#tNew').click({timeout:30000});await page.locator('#fHouse').fill('Saphir');await page.locator('#fHero').fill('Ari');
 await page.locator('#creatorForm button[type=submit]').click();await page.locator('#hud').waitFor({state:'visible',timeout:30000});await page.locator('#game canvas').waitFor({state:'visible',timeout:30000});
 await page.waitForTimeout(500);
 await page.evaluate(async()=>{const ui=await import(new URL('js/ui.js',document.baseURI).href);ui.openMenu('addons');});
 await page.locator('input[data-addon="enemy-intelligence"]').check();
 assert.equal(await page.evaluate(()=>CODEMARK.intelligenceOn()),true);
 await page.evaluate(async()=>{const ui=await import(new URL('js/ui.js',document.baseURI).href);ui.closeSheet();
 const sc=CODEMARK_GAME().scene.getScene('world'),S=CODEMARK.S;S.pos.x=45*32+16;S.pos.y=19*32+16;sc.player.setPosition(S.pos.x,S.pos.y);
 sc.qaPack=[];
 for(let i=0;i<4;i++){
  const n=sc.slimes.length;sc.trySpawn({enemy:'bandit',rect:[49,18,50,20],roam:8,max:99,rescue:'qa-pack',summon:true});
  if(sc.slimes.length>n){const m=sc.slimes.at(-1);m.minion=false;m.x=S.pos.x+((i%2)?60:30);m.y=S.pos.y-72+i*24;m.s.setPosition(m.x,m.y);m.cfg={...m.cfg,speed:12};m.hp=m.maxHp=m.cfg.hp;sc.qaPack.push(m);}
 }
 });
 assert.ok(await page.evaluate(()=>CODEMARK_GAME().scene.getScene('world').qaPack.length>=3));
 await page.waitForTimeout(700);
 await page.screenshot({path:dir+'/'+(phone?'phone':'desktop')+'.jpg',type:'jpeg',quality:90});assert.deepEqual(errors,[]);await context.close();
}}finally{await browser.close();}
