import {chromium} from 'playwright';import assert from 'node:assert/strict';import {mkdirSync} from 'node:fs';
const dir='docs/screenshots/v0.40.3.2';mkdirSync(dir,{recursive:true});const browser=await chromium.launch({headless:true});
try{for(const phone of [false,true]){
 const ctx=await browser.newContext({viewport:phone?{width:390,height:844}:{width:1100,height:760},isMobile:phone,hasTouch:phone}),p=await ctx.newPage(),errors=[];
 p.on('pageerror',e=>errors.push(e.message));await p.goto('http://127.0.0.1:8765/'+(phone?'m/':''),{waitUntil:'domcontentloaded'});
 await p.locator('#tNew').click({timeout:30000});await p.locator('#fHouse').fill('Saphir');await p.locator('#fHero').fill('Ari');await p.locator('#creatorForm button[type=submit]').click();await p.locator('#hud').waitFor({state:'visible',timeout:30000});await p.locator('#game canvas').waitFor({state:'visible',timeout:30000});
 await p.evaluate(async()=>{const G=await import(new URL('js/state.js',document.baseURI).href),ui=await import(new URL('js/ui.js',document.baseURI).href);G.preferAddon('followers-and-household',true);G.meet('tova');G.meet('cass_tidelove');CODEMARK.S.followers.party=['tova','cass_tidelove'];ui.openMenu('followers');});
 const check=p.locator('[data-fauto]');await check.waitFor({timeout:10000});assert.equal(await check.isChecked(),true);
 assert.equal(await p.locator('[data-fs="pattern"][data-v="hold"]').getAttribute('aria-pressed'),'true');
 await check.uncheck();assert.equal(await p.evaluate(()=>CODEMARK.S.followers.settings.autoAttack),false);await check.check();
 await p.locator('[data-fs="pattern"][data-v="charge"]').click();assert.equal(await p.evaluate(()=>CODEMARK.S.followers.settings.pattern),'charge');
 await p.locator('[data-fs="pattern"][data-v="charge"]').scrollIntoViewIfNeeded();
 await p.screenshot({path:dir+'/combat-orders-'+(phone?'phone':'desktop')+'.jpg',type:'jpeg',quality:90});
 await p.evaluate(async()=>{const G=await import(new URL('js/state.js',document.baseURI).href),sc=CODEMARK_GAME().scene.getScene('world');for(const kind of ['mermaid','harmony_dugong']){const m={cfg:G.enemyDef(kind),hp:100,provoked:false};if(sc.allyHostile(m,{mode:'boat',now:G.nowMin(),hour:12}))throw Error('Peaceful target accepted: '+kind);m.provoked=true;if(!sc.allyHostile(m,{mode:'boat',now:G.nowMin(),hour:12}))throw Error('Provoked target rejected: '+kind);}const choices=G.followerWeapons('cass_tidelove');if(choices.length!==2)throw Error('Cass choices missing');for(const w of choices){G.chooseFollowerWeapon('cass_tidelove',w.id);if(G.followerWeapon('cass_tidelove').id!==w.id)throw Error('Weapon choice not saved');}});
 assert.deepEqual(errors,[]);await ctx.close();
}}finally{await browser.close();}
