import {chromium} from 'playwright';import assert from 'node:assert/strict';import {mkdirSync} from 'node:fs';
const dir='docs/screenshots/v0.40.4';mkdirSync(dir,{recursive:true});const browser=await chromium.launch({headless:true});
try{for(const phone of [false,true]){
 const ctx=await browser.newContext({viewport:phone?{width:390,height:844}:{width:1100,height:760},isMobile:phone,hasTouch:phone}),p=await ctx.newPage(),errors=[];
 p.on('pageerror',e=>errors.push(e.message));await p.goto('http://127.0.0.1:8765/'+(phone?'m/':''),{waitUntil:'domcontentloaded'});
 await p.locator('#tNew').click({timeout:30000});await p.locator('#fHouse').fill('Saphir');await p.locator('#fHero').fill('Ari');await p.locator('#creatorForm button[type=submit]').click();await p.locator('#hud').waitFor({state:'visible',timeout:30000});await p.locator('#game canvas').waitFor({state:'visible',timeout:30000});
 await p.evaluate(async()=>{const G=await import(new URL('js/state.js',document.baseURI).href),ui=await import(new URL('js/ui.js',document.baseURI).href);G.preferAddon('enemy-intelligence',true);ui.closeSheet();});
 for(const kind of ['dire_wolf','mossback_ogre','dune_wraith']){
  await p.evaluate(async(kind)=>{const G=await import(new URL('js/state.js',document.baseURI).href),L=await import(new URL('js/legendary-adversaries.js',document.baseURI).href),sc=CODEMARK_GAME().scene.getScene('world'),S=CODEMARK.S;
   L.clearLegend(sc);sc.legendNext=0;sc.spawnAcc=-1000000;
   let spot=null;for(let y=12;y<80&&!spot;y++)for(let x=40;x<85&&!spot;x++){const a=x*32+16,b=y*32+16;if(sc.free(a,b,12,8)&&sc.free(a-55,b,12,8)&&sc.free(a,b+90,12,8)&&sc.free(a,b-90,12,8))spot={x:a,y:b,tx:x,ty:y};}
   if(!spot)throw Error('Open land QA fixture missing');
   for(const m of [...sc.slimes])if(Math.hypot(m.x-spot.x,m.y-spot.y)<500)sc.removeMob(m);
   S.pos.x=spot.x;S.pos.y=spot.y;S.hp=S.maxHp;sc.player.setPosition(spot.x,spot.y);sc.cameras.main.centerOn(spot.x,spot.y);sc.qaSpot=spot;
   const cfg={...G.enemyDef(kind),speed:0,howl:null,stomp:null,burst:null},x=spot.x-55,y=spot.y,mv=sc.mobSprite(kind,x,y,cfg.sprite,0.9);
   const m={kind,cfg,sp:{enemy:kind,rect:[spot.tx-10,spot.ty-10,spot.tx+10,spot.ty+10],roam:4,max:1},x,y,s:mv.s,v6:mv.v6,base:mv.base,face:mv.face,hp:cfg.hp,hitAt:sc.time.now,dir:0,turn:0,stunUntil:0,tint:0,legend:L.LEGENDS[kind],legendAt:0};
   sc.slimes.push(m);sc.qaLegend=m;
  },kind);
  await p.waitForFunction(kind=>{const sc=CODEMARK_GAME().scene.getScene('world');if(sc.legendCast?.owner.kind!==kind)return false;sc.legendCast.end=Infinity;return true;},kind,{timeout:10000,polling:'raf'});
  await p.screenshot({path:dir+'/'+kind+'-'+(phone?'phone':'desktop')+'.jpg',type:'jpeg',quality:90});
  const hp=await p.evaluate(()=>{const sc=CODEMARK_GAME().scene.getScene('world'),S=CODEMARK.S;S.pos.y=sc.qaSpot.y+90;sc.player.setPosition(S.pos.x,S.pos.y);sc.legendCast.end=sc.time.now+50;return S.hp;});
  await p.waitForFunction(()=>CODEMARK_GAME().scene.getScene('world').legendCast?.phase==='gap',{timeout:5000});assert.equal(await p.evaluate(()=>CODEMARK.S.hp),hp);
  await p.waitForFunction(()=>{const a=CODEMARK_GAME().scene.getScene('world').legendCast;return a?.index===1&&a.phase==='warn';},{timeout:5000});
  await p.evaluate(()=>{const sc=CODEMARK_GAME().scene.getScene('world'),S=CODEMARK.S;S.pos.y=sc.qaSpot.y-90;sc.player.setPosition(S.pos.x,S.pos.y);sc.legendCast.end=sc.time.now+50;});
  await p.waitForFunction(()=>CODEMARK_GAME().scene.getScene('world').legendCast?.phase==='recover',{timeout:5000});assert.equal(await p.evaluate(()=>CODEMARK.S.hp),hp);
 }
 await p.evaluate(async()=>{const G=await import(new URL('js/state.js',document.baseURI).href);G.preferAddon('enemy-intelligence',false);});
 await p.waitForFunction(()=>!CODEMARK_GAME().scene.getScene('world').legendCast,{timeout:5000});assert.deepEqual(errors,[]);await ctx.close();
}}finally{await browser.close();}
