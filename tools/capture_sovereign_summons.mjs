import {chromium} from 'playwright';import assert from 'node:assert/strict';import {mkdirSync} from 'node:fs';
const dir='docs/screenshots/v0.40.5';mkdirSync(dir,{recursive:true});const browser=await chromium.launch({headless:true});
try{for(const phone of [false,true]){
 const ctx=await browser.newContext({viewport:phone?{width:390,height:844}:{width:1100,height:760},isMobile:phone,hasTouch:phone}),p=await ctx.newPage(),errors=[];
 p.on('pageerror',e=>errors.push(e.message));await p.goto('http://127.0.0.1:8765/'+(phone?'m/':''),{waitUntil:'domcontentloaded'});
 await p.locator('#tNew').click({timeout:30000});await p.locator('#fHouse').fill('Saphir');await p.locator('#fHero').fill('Ari');await p.locator('#creatorForm button[type=submit]').click();await p.locator('#hud').waitFor({state:'visible',timeout:30000});await p.locator('#game canvas').waitFor({state:'visible',timeout:30000});
 await p.evaluate(async()=>{const G=await import(new URL('js/state.js',document.baseURI).href),sc=CODEMARK_GAME().scene.getScene('world'),S=CODEMARK.S,d=G.dungeonDefs().find(d=>d.id==='drowned_quay');if(!d)throw Error('Dungeon not found');
 const [x0,y0,x1,y1]=d.arena, [bx,by]=d.bossAt;
 let pos=null;for(let y=y0+1;y<y1&&!pos;y++)for(let x=x0+1;x<x1&&!pos;x++){let px=x*32+16,py=y*32+16;if(Math.hypot(px-(bx*32+16),py-(by*32+16))>80&&sc.free(px,py,10,8))pos={x:px,y:py};}
 if(!pos)throw Error('Arena open tile missing');sc.qaOrigin={...S.pos};S.pos=pos;sc.player.setPosition(pos.x,pos.y);sc.cameras.main.centerOn(pos.x,pos.y);sc.dun.intro.salt_knight=true;S.hp=S.maxHp=10000;
 });
 await p.waitForFunction(()=>CODEMARK_GAME().scene.getScene('world').dun.boss?.kind==='salt_knight',{timeout:15000});
 await p.evaluate(()=>{const sc=CODEMARK_GAME().scene.getScene('world'),b=sc.dun.boss;const def={...b.cfg.dboss,sovereignSummons:{enabled:true,rewards:'none',cap:3,cooldownMs:3000,warnMs:1500,lifetimeMs:30000,zones:[[0,0,1,1]],waves:[{below:1,count:2,mobs:['ember_goat','argali_ram']}]}};b.cfg={...b.cfg,dboss:def};sc.qaOwner=b;});
 await p.waitForFunction(()=>!!CODEMARK_GAME().scene.getScene('world').qaOwner.summonState?.pending,{timeout:5000});
 await p.screenshot({path:dir+'/summon-warning-'+(phone?'phone':'desktop')+'.jpg',type:'jpeg',quality:90});
 await p.waitForFunction(()=>CODEMARK_GAME().scene.getScene('world').slimes.filter(m=>m.sovereignOwner===CODEMARK_GAME().scene.getScene('world').qaOwner).length>=1,{timeout:6000});
 await p.screenshot({path:dir+'/summon-wave-'+(phone?'phone':'desktop')+'.jpg',type:'jpeg',quality:90});
 await p.evaluate(async()=>{const sc=CODEMARK_GAME().scene.getScene('world'),S=CODEMARK.S,ds=await import(new URL('js/dungeon.js',document.baseURI).href);const adds=sc.slimes.filter(m=>m.sovereignOwner===sc.qaOwner);const before=JSON.stringify([S.gold,S.inv,S.stats.kills,S.stats.weaponKills,S.skills,S.bestiary]);sc.hurtSlime(adds[0],99999,0,0,'other');if(JSON.stringify([S.gold,S.inv,S.stats.kills,S.stats.weaponKills,S.skills,S.bestiary])!==before)throw Error('Summon death granted persistent rewards');ds.removeBoss(sc);if(sc.slimes.some(m=>m.sovereignOwner)||sc.qaOwner.summonState)throw Error('Summons leaked after boss removal');S.pos=sc.qaOrigin;sc.player.setPosition(S.pos.x,S.pos.y);});
 assert.deepEqual(errors,[]);await ctx.close();
}}finally{await browser.close();}
