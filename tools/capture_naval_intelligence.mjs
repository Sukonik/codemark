import {chromium} from 'playwright';import assert from 'node:assert/strict';import {mkdirSync} from 'node:fs';
const dir='docs/screenshots/v0.40.3';mkdirSync(dir,{recursive:true});const browser=await chromium.launch({headless:true});
try{for(const phone of [false,true]){
 const ctx=await browser.newContext({viewport:phone?{width:390,height:844}:{width:1100,height:760},isMobile:phone,hasTouch:phone}),p=await ctx.newPage(),errors=[];
 p.on('pageerror',e=>errors.push(e.message));await p.goto('http://127.0.0.1:8765/'+(phone?'m/':''),{waitUntil:'domcontentloaded'});
 await p.locator('#tNew').click({timeout:30000});await p.locator('#fHouse').fill('Saphir');await p.locator('#fHero').fill('Ari');await p.locator('#creatorForm button[type=submit]').click();await p.locator('#hud').waitFor({state:'visible',timeout:30000});await p.locator('#game canvas').waitFor({state:'visible',timeout:30000});
 await p.evaluate(async()=>{const ui=await import(new URL('js/ui.js',document.baseURI).href);ui.openMenu('addons');});
 await p.locator('input[data-addon="enemy-intelligence"]').check();
 await p.evaluate(async()=>{const ui=await import(new URL('js/ui.js',document.baseURI).href);ui.closeSheet();});
 await p.evaluate(async()=>{const G=await import(new URL('js/state.js',document.baseURI).href),sc=CODEMARK_GAME().scene.getScene('world'),S=CODEMARK.S;sc.qaLanding={...S.pos};S.sea.krakenSeen=1;S.time.min=16*60;const rects=G.D.world.spawns.filter(q=>q.sea).map(q=>q.rect);let spot=null;
 for(const r of rects){for(let y=r[1]+5;y<r[3]-5&&!spot;y+=3)for(let x=r[0]+5;x<r[2]-5&&!spot;x+=3){const a=x*32+16,b=y*32+16;if(sc.freeWater(a,b,90,90)&&sc.freeWater(a-180,b,18,18)&&sc.freeWater(a+180,b,18,18)&&sc.freeWater(a,b+70,18,18)&&sc.freeWater(a,b-70,18,18))spot={x:a,y:b,tx:x,ty:y};}if(spot)break;}
 if(!spot)throw Error('Open sea QA region not found');sc.qaSpot=spot;S.boat.using='rowboat';sc.showBoat();S.pos.x=spot.x;S.pos.y=spot.y;sc.player.setPosition(spot.x,spot.y);sc.cameras.main.centerOn(spot.x,spot.y);sc.spawnAcc=0;});
 for(const kind of ['kraken','viper_skiff','cinder_shark','vault_guardian']){
  await p.evaluate(kind=>{const sc=CODEMARK_GAME().scene.getScene('world'),S=CODEMARK.S,z=sc.qaSpot;for(const m of [...sc.slimes])if(m.sea&&Math.hypot(m.x-z.x,m.y-z.y)<600)sc.removeMob(m);
  S.boat.using='rowboat';sc.showBoat();S.pos.x=z.x;S.pos.y=z.y;S.hp=S.maxHp;S.time.min=16*60;sc.player.setPosition(z.x,z.y);sc.cameras.main.centerOn(z.x,z.y);sc.spawnAcc=0;
  const n=sc.slimes.length;sc.trySeaSpawn({enemy:kind,sea:true,rect:[z.tx-12,z.ty-12,z.tx+12,z.ty+12],max:99});if(sc.slimes.length<=n)throw Error('QA sea spawn failed '+kind);
  const m=sc.slimes.at(-1),reach=m.cfg.reach||(m.cfg.sprite==='serpent'?38:26);m.x=z.x-reach*.85;m.y=z.y;m.s.setPosition(m.x,m.y);m.s.setAlpha(1);m.hitAt=-100000;m.navalHome=null;sc.qaNaval=m;sc.navalNext=0;},kind);
  try{await p.waitForFunction(kind=>{const a=CODEMARK_GAME().scene.getScene('world').navalCast;if(a?.owner.kind!==kind)return false;a.end=Infinity;return true;},kind,{timeout:10000,polling:'raf'});}catch(e){console.log('QA wait failure',kind,await p.evaluate(async()=>{const G=await import(new URL('js/state.js',document.baseURI).href),sc=CODEMARK_GAME().scene.getScene('world'),m=sc.qaNaval,S=CODEMARK.S;return {errors:undefined,mode:S.boat.using,intel:G.intelligenceOn(),pos:S.pos,spot:sc.qaSpot,mob:{kind:m.kind,x:m.x,y:m.y,hp:m.hp,home:m.navalHome,returning:m.navalReturning,calm:m.calmUntil,stun:m.stunUntil,hitAt:m.hitAt,active:m.s.active},cast:sc.navalCast?.owner.kind,water:sc.freeWater(S.pos.x,S.pos.y),time:sc.time.now};}),errors);throw e;}
  await p.screenshot({path:dir+'/'+kind+'-'+(phone?'phone':'desktop')+'.jpg',type:'jpeg',quality:90});
  const hp=await p.evaluate(()=>{const sc=CODEMARK_GAME().scene.getScene('world'),S=CODEMARK.S;S.pos.y=sc.qaSpot.y+72;sc.player.setPosition(S.pos.x,S.pos.y);if(!sc.navalCast)throw Error('Cast disappeared before controlled dodge');sc.navalCast.end=sc.time.now+50;return S.hp;});
  await p.waitForFunction(()=>!CODEMARK_GAME().scene.getScene('world').navalCast,{timeout:5000});
  assert.equal(await p.evaluate(()=>CODEMARK.S.hp),hp,'stepping away must dodge the locked warning');
  assert.equal(await p.evaluate(()=>CODEMARK.S.boat.using),'rowboat','dodge must not cause a knockout or end sailing');
 }
 await p.evaluate(()=>{const sc=CODEMARK_GAME().scene.getScene('world'),S=CODEMARK.S,m=sc.qaNaval;S.pos.x=sc.qaSpot.x;S.pos.y=sc.qaSpot.y;sc.player.setPosition(S.pos.x,S.pos.y);m.x=S.pos.x-30;m.y=S.pos.y;m.navalHome=null;m.navalReturning=false;m.hitAt=-100000;sc.navalNext=0;});
 await p.waitForFunction(()=>!!CODEMARK_GAME().scene.getScene('world').navalCast,{timeout:5000});
 await p.evaluate(()=>{const sc=CODEMARK_GAME().scene.getScene('world'),S=CODEMARK.S;sc.landBoat(true);S.pos.x=sc.qaLanding.x;S.pos.y=sc.qaLanding.y;sc.player.setPosition(S.pos.x,S.pos.y);});
 assert.equal(await p.evaluate(()=>!!CODEMARK_GAME().scene.getScene('world').navalCast),false);
 assert.deepEqual(errors,[]);await ctx.close();
}}finally{await browser.close();}
