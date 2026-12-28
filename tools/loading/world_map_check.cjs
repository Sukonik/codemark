const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const out={};const errs=[];
const sizes=(process.env.SMALL?[['small-phone',320,640,1],['phone-large-text',390,780,1.4],['desktop-large-text',1280,800,1.5]]:[['desktop',1280,800,1],['laptop',1024,768,1],['tablet',768,1024,1],['narrow',600,900,1],['landscape-phone',844,390,1],['phone',390,780,1],['small-phone',320,640,1],['phone-large-text',390,780,1.4],['desktop-large-text',1280,800,1.5]]);
for(const [name,w,h,zoom] of sizes){
 const p=await b.newPage({viewport:{width:w,height:h},deviceScaleFactor:1});p.on('pageerror',e=>errs.push(name+': '+e.message));
 await p.goto(w<=700?'http://localhost:8000/m/':'http://localhost:8000/?desktop');await p.evaluate(()=>localStorage.clear());await p.reload();await p.click('#tNew');await p.click('#creatorForm .primary');
 await p.waitForFunction(()=>{const sc=CODEMARK_GAME&&CODEMARK_GAME()&&CODEMARK_GAME().scene.getScene('world');return sc&&sc.ready&&document.getElementById('loadScreen').hidden},null,{timeout:40000});
 await p.evaluate(async()=>{const S=CODEMARK.S;S.flags.campGiftSeen=true;document.getElementById('dialog').hidden=true;const U=await import('/js/ui.js'),WM=await import('/js/worldmap.js'),G=await import('/js/state.js');window.__U=U;window.__WM=WM;window.__G=G;S.worldmap.fog='1'.repeat(WM.cols()*WM.rowsN());for(const id of['kingsreach','lyceria','voltgard','yuhold','tidegate','kawayan','markmel_city','kjade','platinum','nanhai_harbor'])G.discover(id);U.openMenu('worldmap')});
 await p.waitForTimeout(900);await p.click('[data-wm="full"]');await p.waitForTimeout(700);
 if(zoom!==1)await p.evaluate(z=>{document.querySelector('#wmFull').style.zoom=z},zoom);
 for(let i=0;i<4;i++){await p.click('#wmFull [data-wm="zout"]');await p.waitForTimeout(120)}await p.waitForTimeout(400);
 const m=await p.evaluate(()=>{const R=e=>e.getBoundingClientRect(),hit=(a,b)=>a.left<b.right&&b.left<a.right&&a.top<b.bottom&&b.top<a.bottom;const ks=[...document.querySelectorAll('#wmFull .wmKd')],mk=[...document.querySelectorAll('#wmFull .wmMk')].filter(e=>!e.closest('.wmRegion')).map(R);let kk=0,km=0;for(let i=0;i<ks.length;i++){for(let j=i+1;j<ks.length;j++)if(hit(R(ks[i]),R(ks[j])))kk++;if(mk.some(q=>hit(R(ks[i]),q)))km++}
  const area=document.querySelector('#wmFull .wmAreaBtn'),find=document.querySelector('#wmFull .wmFind'),vw=innerWidth,vh=innerHeight;const ab=area&&R(area);return {kingdomChips:ks.length,chipChipOverlaps:kk,chipMarkerOverlaps:km,areaBtnVisible:!!ab&&ab.right<=vw*(1)&&ab.bottom<=vh&&ab.width>0,areaBtnText:area&&area.textContent,findWraps:find&&R(find).height>40,chipFont:getComputedStyle(ks[0].querySelector('b')).fontSize}});
 out[name]=m;
 if(name==='desktop'||name==='phone'||name==='landscape-phone'){
  // zoom in, select the Heron Passage (closed) then Melos Strait; open the gate and select again
  await p.click('#wmFull [data-wm="zin"]');await p.waitForTimeout(200);await p.click('#wmFull [data-wm="zin"]');await p.waitForTimeout(500);
  const sel=async(txt)=>{const ok=await p.evaluate(txt=>{const e=[...document.querySelectorAll('#wmFull .wmPassBtn')].find(x=>x.textContent.includes(txt));if(!e)return false;e.scrollIntoView({block:'center',inline:'center'});return true},txt);if(!ok)return null;await p.waitForTimeout(300);await p.evaluate(txt=>{[...document.querySelectorAll('#wmFull .wmPassBtn')].find(x=>x.textContent.includes(txt)).click()},txt);await p.waitForTimeout(400);return p.evaluate(()=>{const c=document.querySelector('#wmFull .wmPassCard');return c?c.innerText.replace(/\n+/g,' | '):null})};
  out[name+'_heronClosed']=await sel('Heron Passage');await p.screenshot({path:`docs/screenshots/v0.46.36.10/passage-closed-${name}.png`});
  out[name+'_strait']=await sel('Melos Strait');
  await p.evaluate(()=>{CODEMARK.S.flags.k9Open=true});out[name+'_heronOpen']=await sel('Heron Passage');await p.screenshot({path:`docs/screenshots/v0.46.36.10/passage-open-${name}.png`});
  await p.evaluate(()=>{CODEMARK.S.flags.k9Open=false});
  // Find Kingdom 8 and a discovered / undiscovered one
  await p.click('#wmFull [data-wm="find"][data-kid="Kingdom 8"]');await p.waitForTimeout(600);out[name+'_find8']=await p.evaluate(()=>{const c=document.querySelector('#wmFull .wmKindCard');return c?c.innerText.replace(/\n+/g,' | '):null});await p.screenshot({path:`docs/screenshots/v0.46.36.10/find-kingdom-${name}.png`});
  await p.click('#wmFull [data-wm="find"][data-kid="Kingdom 10"]');await p.waitForTimeout(500);out[name+'_find10']=await p.evaluate(()=>{const c=document.querySelector('#wmFull .wmKindCard');return c?c.innerText.replace(/\n+/g,' | '):null});
  await p.click('#wmFull .wmKindCard [data-wm="guidexy"]');await p.waitForTimeout(300);out[name+'_guide']=await p.evaluate(()=>!!document.querySelector('#wmFull .wmPin'));
 }
 await p.screenshot({path:`docs/screenshots/v0.46.36.10/map-${name}.png`});await p.close()}
console.log(JSON.stringify(out,null,1));console.log('errors',errs.slice(0,3));await b.close()})();
