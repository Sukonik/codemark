import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {mkdirSync} from 'node:fs';
mkdirSync('studio-qa',{recursive:true});
const browser=await chromium.launch({headless:true});
try{for(const phone of [false,true]){
 const ctx=await browser.newContext({viewport:phone?{width:390,height:844}:{width:1100,height:760},isMobile:phone,hasTouch:phone}),p=await ctx.newPage(),errors=[];
 p.on('pageerror',e=>errors.push(e.message));await p.goto('http://127.0.0.1:8765/'+(phone?'m/':''),{waitUntil:'domcontentloaded'});
 await p.locator('#tNew').click({timeout:30000});await p.locator('#fHouse').fill('Saphir');await p.locator('#fHero').fill('Ari');await p.locator('#creatorForm button[type=submit]').click();await p.locator('#hud').waitFor({state:'visible',timeout:30000});await p.locator('#game canvas').waitFor({state:'visible',timeout:30000});
 await p.evaluate(async()=>{const G=await import(new URL('js/state.js',document.baseURI).href),ui=await import(new URL('js/ui.js',document.baseURI).href);G.preferAddon('followers-and-household',true);G.meet('tova');G.meet('orrin');G.meet('annastasia');CODEMARK.S.followers.party=['tova','orrin'];CODEMARK_GAME().scene.getScene('world').ensureNpcArt('tova');ui.openMenu('followers');});
 const card=p.locator('[data-f="tova"]');assert.match(await card.locator('[data-a="wardrobe"]').innerText(), /^Wardrobe:/);await card.locator('[data-a="wardrobe"]').click();
 assert.match(await p.locator('[data-f="annastasia"] [data-a="outfit"]').innerText(), /^Wardrobe:/);
 await card.locator('[data-v="lilac"]').click();
 assert.equal(await p.evaluate(()=>CODEMARK.S.followers.wardrobe.tova.color),'#b497c5');
 const tex=()=>p.evaluate(()=>{const n=CODEMARK_GAME().scene.getScene('world').npcs.find(n=>n.id==='tova');return n.wardrobeKey;});
 assert.match(await tex(),/^v6_wardrobe_tova_/);
 const before=await tex();
 await card.locator('[data-wardrobe-color]').fill('#467293');
 assert.equal(await p.evaluate(()=>CODEMARK.S.followers.wardrobe.tova.color),'#467293');
 assert.notEqual(await tex(),before);
 assert.equal(await p.evaluate(k=>CODEMARK_GAME().scene.getScene('world').textures.exists(k),before),false);
 await card.locator('[data-wardrobe-color]').scrollIntoViewIfNeeded();
 await p.screenshot({path:'studio-qa/follower-wardrobe-'+(phone?'phone':'desktop')+'.png'});
 await card.locator('[data-v="original"]').click();
 assert.equal(await tex(),null);assert.equal(await p.evaluate(()=>CODEMARK.S.followers.wardrobe.tova),undefined);
 assert.deepEqual(errors,[]);await ctx.close();
}}finally{await browser.close();}
console.log('Follower wardrobe browser: desktop and phone, presets, custom textile changes, bounded texture cache and reset passed.');
