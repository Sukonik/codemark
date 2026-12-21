// Release evidence from the actual game, using fresh disposable browser contexts.
import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {mkdirSync} from 'node:fs';
const folder='docs/screenshots/v0.40';
mkdirSync(folder,{recursive:true});
const base='http://127.0.0.1:8765/';
const browser=await chromium.launch({headless:true});
try {
 for(const mobile of [false,true]){
  const suffix=mobile?'phone':'desktop';
  const context=await browser.newContext({viewport:mobile?{width:390,height:844}:{width:1100,height:760},isMobile:mobile,hasTouch:mobile});
  const p=await context.newPage(),errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  await p.goto(base+(mobile?'m/':''),{waitUntil:'domcontentloaded'});
  await p.locator('#tNew').click({timeout:30000});
  await p.locator('#fHouse').fill('Saphir');
  await p.locator('#fHero').fill('Ari');
  await p.locator('#creatorForm button[type=submit]').click();
  await p.locator('#hud').waitFor({state:'visible',timeout:30000});
  await p.locator('#game canvas').waitFor({state:'visible',timeout:30000});
  await p.waitForTimeout(700);
  assert.equal(await p.evaluate(()=>CODEMARK.intelligenceOn()),false);
  await p.evaluate(async()=>{ const ui=await import(new URL('js/ui.js',document.baseURI).href);ui.openMenu('addons');});
  const checkbox=p.locator('input[data-addon="enemy-intelligence"]');
  await checkbox.check();
  assert.equal(await p.evaluate(()=>CODEMARK.intelligenceOn()),true);
  await p.getByText('04 · Real Battles III: Enemy Intelligence',{exact:true}).scrollIntoViewIfNeeded();
  await p.screenshot({path:folder+'/addons-'+suffix+'.jpg',type:'jpeg',quality:85});
  await p.evaluate(async()=>{ const ui=await import(new URL('js/ui.js',document.baseURI).href);
    // A QA encounter journal, not a player save; displays actual implemented Bestiary fields.
    for(const id of ['slime','orange_slime','troll','dire_wolf','rot_hound','mire_archer','bandit','hireling','wild_boar'])CODEMARK.noteMob(id,'seen');
    ui.openMenu('bestiary');
  });
  await p.getByText(/With Enemy Intelligence: Defensive/).first().waitFor();
  await p.getByText(/With Enemy Intelligence: Defensive/).first().scrollIntoViewIfNeeded();
  await p.screenshot({path:folder+'/bestiary-'+suffix+'.jpg',type:'jpeg',quality:85});
  const spawned=await p.evaluate(async()=>{const ui=await import(new URL('js/ui.js',document.baseURI).href);ui.closeSheet();
   const sc=CODEMARK_GAME().scene.getScene('world'),S=CODEMARK.S;
   S.pos.x=45*32+16;S.pos.y=19*32+16;
   sc.player.setPosition(S.pos.x,S.pos.y);
   let n=0;
   for(const id of ['bandit','hireling','slime']){
     const count=sc.slimes.length;
     sc.trySpawn({enemy:id,rect:[49,18,50,20],roam:4,max:99,rescue:true,summon:true});
     if(sc.slimes.length>count)n++;
   }
   return n;
  });
  assert.ok(spawned>=1,'No actual battle enemies spawned in QA meadow');
  await p.waitForTimeout(650);
  await p.screenshot({path:folder+'/combat-'+suffix+'.jpg',type:'jpeg',quality:85});
  assert.deepEqual(errors,[]);
  await context.close();
 }
 console.log('Captured actual desktop and phone AddOns, Bestiary and battle meadow screenshots.');
}finally{await browser.close();}
