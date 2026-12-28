const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch();const out={};const errs=[];
for(const [name,vp,url] of [['desktop',{width:1280,height:800},'http://localhost:8000/?desktop'],['phone',{width:390,height:780},'http://localhost:8000/m/']]){
const p=await b.newPage({viewport:vp,deviceScaleFactor:name==='phone'?2:1});p.on('pageerror',e=>errs.push(name+': '+e.message));
await p.goto(url);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForSelector('#tImport');
const text=fs.readFileSync(process.argv[2]+'/s351k.json','utf8');
// two imports back to back: only one load runs
await p.evaluate(async t=>{const U=await import('/js/ui.js');window.__calls=0;const f=()=>new File([t],'a.json');window.__U=U;U.UI.handlers.onImport(f(),{title:true});U.UI.handlers.onImport(f(),{title:true});U.UI.handlers.onContinue&&0},text);
await p.waitForTimeout(500);
out[name+'_overlay']=await p.evaluate(()=>({title:document.querySelector('#loadTitle').textContent,detail:document.getElementById('loadDetail').textContent,clock:document.querySelector('.loadClock').textContent,indeterminate:document.querySelector('.loadBar').classList.contains('indeterminate')}));
await p.screenshot({path:`docs/screenshots/v0.46.36.10/loading-${name}.png`});
await p.waitForFunction(()=>{const sc=CODEMARK_GAME&&CODEMARK_GAME()&&CODEMARK_GAME().scene.getScene('world');return sc&&sc.ready&&document.getElementById('loadScreen').hidden},null,{timeout:40000});
out[name+'_loadedOnce']=await p.evaluate(()=>({hero:CODEMARK.S.hero,duplicateRejected:window.CODEMARK_BUSY_REJECTS}));
// duplicate while a world build is underway
await p.evaluate(async t=>{const U=await import('/js/ui.js');const f=()=>new File([t],'a.json');U.UI.handlers.onImport(f(),{});await new Promise(r=>setTimeout(r,150));U.UI.handlers.onImport(f(),{});U.UI.handlers.onContinue(JSON.parse(t).state);},text);
await p.waitForTimeout(600);out[name+'_dupDetail']=await p.evaluate(()=>({rejects:window.CODEMARK_BUSY_REJECTS,detail:document.getElementById('loadDetail').textContent}));
await p.screenshot({path:`docs/screenshots/v0.46.36.10/loading-building-${name}.png`});
await p.waitForFunction(()=>document.getElementById('loadScreen').hidden,null,{timeout:40000});
// retry after a world-build failure
await p.evaluate(()=>{const sc=CODEMARK_GAME().scene.getScene('world');window.__o=sc.buildFauna;sc.buildFauna=()=>{throw new Error('simulated')}});
await p.evaluate(async t=>{const U=await import('/js/ui.js');U.UI.handlers.onImport(new File([t],'a.json'),{})},text);
await p.waitForFunction(()=>document.getElementById('loadScreen').classList.contains('failed'),null,{timeout:40000});
out[name+'_failed']=await p.evaluate(()=>[...document.querySelectorAll('[data-load]:not([hidden])')].map(b=>b.textContent));
await p.evaluate(()=>{const sc=CODEMARK_GAME().scene.getScene('world');sc.buildFauna=window.__o});
await p.click('[data-load="retry"]');await p.waitForFunction(()=>{const sc=CODEMARK_GAME().scene.getScene('world');return sc.ready&&document.getElementById('loadScreen').hidden},null,{timeout:40000});out[name+'_retryWorked']=true;
// a failed import: Retry again after fixing nothing still reports, Return closes
await p.evaluate(async()=>{const U=await import('/js/ui.js');U.UI.handlers.onImport('{"x":',{})});await p.waitForFunction(()=>document.getElementById('loadScreen').classList.contains('failed'));
await p.evaluate(async()=>{const U=await import('/js/ui.js');U.UI.handlers.onImport('{"y":',{})});out[name+'_dupWhileFailedShowing']=await p.evaluate(()=>document.querySelector('.loadErrMsg').textContent);
await p.click('[data-load="retry"]');await p.waitForFunction(()=>document.getElementById('loadScreen').classList.contains('failed'));await p.click('[data-load="back"]');await p.waitForTimeout(300);out[name+'_closed']=await p.evaluate(()=>document.getElementById('loadScreen').hidden);
await p.close()}
console.log(JSON.stringify(out,null,1));console.log(errs.slice(0,3));await b.close()})();
